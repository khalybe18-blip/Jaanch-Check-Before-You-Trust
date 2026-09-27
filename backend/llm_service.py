"""
Jaanch - LLM Service Layer
Provides robust, stateless integration for text and multimodal image analysis using Gemini.
Strictly validates all outputs against the Jaanch Clinical Contract.
"""

import os
import io
import re
import json
import logging
from typing import Dict, Any, Optional
from dotenv import load_dotenv
from PIL import Image

# Load environment variables
_root_env_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".env"))
if os.path.exists(_root_env_path):
    load_dotenv(dotenv_path=_root_env_path)
else:
    load_dotenv()


# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("jaanch.llm_service")

# Candidate models ordered by low-latency availability and performance
CANDIDATE_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
    "gemini-3.5-flash",
    "gemini-3.8-flash",
    "gemini-3.7-flash",
    "gemini-3.6-flash",
    "gemini-pro-latest"
]

# Check SDK availability
GOOGLE_GENAI_AVAILABLE = False
GENAI_LEGACY_AVAILABLE = False

try:
    from google import genai
    from google.genai import types as genai_types
    GOOGLE_GENAI_AVAILABLE = True
except ImportError:
    pass

try:
    import google.generativeai as genai_legacy
    GENAI_LEGACY_AVAILABLE = True
except ImportError:
    pass

from backend.schemas import validate_and_normalize_result
from backend.prompts import build_text_analysis_prompt, build_image_analysis_prompt


def get_api_key() -> str:
    """Retrieve the API key from environment variables."""
    key = os.environ.get("GEMINI_API_KEY") or os.environ.get("LLM_API_KEY") or ""
    return key.strip()


def extract_json_from_response(raw_text: str) -> dict:
    """Safely extract and parse JSON from LLM output, handling markdown fences and whitespace."""
    if not raw_text:
        raise ValueError("Empty response received from clinical reasoning engine.")

    text = raw_text.strip()
    
    # Strip markdown formatting if present
    text = re.sub(r"^```json\s*", "", text, flags=re.IGNORECASE)
    text = re.sub(r"^```\s*", "", text, flags=re.IGNORECASE)
    text = re.sub(r"\s*```$", "", text, flags=re.IGNORECASE)
    text = text.strip()

    # Direct JSON parse attempt
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Regex search for the outermost valid JSON object
    match = re.search(r"(\{.*\})", text, flags=re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1))
        except json.JSONDecodeError:
            pass

    raise ValueError(f"Could not parse valid clinical JSON from LLM response. Snippet: {text[:200]}")


class LLMService:
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or get_api_key()
        self.client_configured = False
        self._init_clients()

    def _init_clients(self):
        if not self.api_key:
            return
        
        if GOOGLE_GENAI_AVAILABLE:
            try:
                self.genai_client = genai.Client(api_key=self.api_key)
                self.client_configured = True
            except Exception as e:
                logger.warning(f"Could not initialize google.genai Client: {e}")

        if GENAI_LEGACY_AVAILABLE:
            try:
                genai_legacy.configure(api_key=self.api_key)
                self.client_configured = True
            except Exception as e:
                logger.warning(f"Could not configure google.generativeai: {e}")

    def is_configured(self) -> bool:
        if not self.client_configured:
            self.api_key = get_api_key()
            self._init_clients()
        return bool(self.api_key and self.client_configured)

    def _generate_text(self, prompt: str) -> str:
        """Invokes LLM with fallback candidate models."""
        if not self.is_configured():
            raise ValueError("GEMINI_API_KEY / LLM_API_KEY is not configured on the server.")

        last_err = None

        # 1. Try google.genai modern SDK
        if GOOGLE_GENAI_AVAILABLE and hasattr(self, "genai_client"):
            for model_name in CANDIDATE_MODELS:
                try:
                    logger.info(f"Invoking google.genai with model: {model_name}")
                    config = genai_types.GenerateContentConfig(
                        temperature=0.1,
                        response_mime_type="application/json"
                    )
                    response = self.genai_client.models.generate_content(
                        model=model_name,
                        contents=prompt,
                        config=config
                    )
                    if response and response.text:
                        return response.text
                except Exception as e:
                    logger.warning(f"google.genai model {model_name} failed: {e}")
                    last_err = e
                    continue

        # 2. Fallback to google.generativeai legacy SDK
        if GENAI_LEGACY_AVAILABLE:
            for model_name in CANDIDATE_MODELS:
                try:
                    logger.info(f"Invoking google.generativeai legacy with model: {model_name}")
                    model = genai_legacy.GenerativeModel(model_name)
                    response = model.generate_content(
                        prompt,
                        generation_config=genai_legacy.types.GenerationConfig(
                            temperature=0.1,
                            response_mime_type="application/json"
                        )
                    )
                    if response and response.text:
                        return response.text
                except Exception as e:
                    logger.warning(f"google.generativeai model {model_name} failed: {e}")
                    last_err = e
                    continue

        raise RuntimeError(f"All candidate clinical reasoning models failed. Last error: {last_err}")

    def _generate_multimodal(self, pil_image: Image.Image, prompt: str) -> str:
        """Invokes Multimodal LLM with fallback candidate models using in-memory image."""
        if not self.is_configured():
            raise ValueError("GEMINI_API_KEY / LLM_API_KEY is not configured on the server.")

        last_err = None

        # 1. Try google.genai modern SDK
        if GOOGLE_GENAI_AVAILABLE and hasattr(self, "genai_client"):
            for model_name in CANDIDATE_MODELS:
                try:
                    logger.info(f"Invoking multimodal google.genai with model: {model_name}")
                    config = genai_types.GenerateContentConfig(
                        temperature=0.1,
                        response_mime_type="application/json"
                    )
                    response = self.genai_client.models.generate_content(
                        model=model_name,
                        contents=[pil_image, prompt],
                        config=config
                    )
                    if response and response.text:
                        return response.text
                except Exception as e:
                    logger.warning(f"Multimodal google.genai model {model_name} failed: {e}")
                    last_err = e
                    continue

        # 2. Fallback to google.generativeai legacy SDK
        if GENAI_LEGACY_AVAILABLE:
            for model_name in CANDIDATE_MODELS:
                try:
                    logger.info(f"Invoking multimodal google.generativeai with model: {model_name}")
                    model = genai_legacy.GenerativeModel(model_name)
                    response = model.generate_content(
                        [pil_image, prompt],
                        generation_config=genai_legacy.types.GenerationConfig(
                            temperature=0.1,
                            response_mime_type="application/json"
                        )
                    )
                    if response and response.text:
                        return response.text
                except Exception as e:
                    logger.warning(f"Multimodal legacy model {model_name} failed: {e}")
                    last_err = e
                    continue

        raise RuntimeError(f"All candidate multimodal models failed. Last error: {last_err}")

    def analyze_text(self, text: str, language: str = "same") -> Dict[str, Any]:
        """
        Analyzes health claims inside raw text messages against clinical evidence.
        Stateless, memory-only execution.
        """
        if not text or not text.strip():
            raise ValueError("Input message text cannot be empty.")

        prompt = build_text_analysis_prompt(text.strip(), language)
        raw_response = self._generate_text(prompt)
        parsed_json = extract_json_from_response(raw_response)
        return validate_and_normalize_result(parsed_json, source_type="text")

    def analyze_image(self, image_bytes: bytes, mime_type: str = "image/jpeg", language: str = "same") -> Dict[str, Any]:
        """
        Performs genuine multimodal OCR and clinical verification on an uploaded image.
        Processes image in memory without persistent disk storage.
        """
        if not image_bytes:
            raise ValueError("Uploaded image payload contains 0 bytes.")

        try:
            pil_image = Image.open(io.BytesIO(image_bytes))
            if pil_image.mode not in ("RGB", "L"):
                pil_image = pil_image.convert("RGB")
        except Exception as e:
            raise ValueError(f"Invalid or corrupted image format: {e}")

        prompt = build_image_analysis_prompt(language)
        raw_response = self._generate_multimodal(pil_image, prompt)
        parsed_json = extract_json_from_response(raw_response)
        return validate_and_normalize_result(parsed_json, source_type="image")


# Global service instance
llm_service = LLMService()
