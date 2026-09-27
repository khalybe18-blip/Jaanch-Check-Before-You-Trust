"""
Jaanch - Data Schemas & Validation
Defines strict schemas, enums, and normalization logic for clinical health claim analysis.
"""

from enum import Enum
from typing import List, Optional, Dict, Any


class VerdictEnum(str, Enum):
    WELL_SUPPORTED = "well_supported"
    MIXED = "mixed"
    UNSUPPORTED = "unsupported"
    MISLEADING = "misleading"
    NEEDS_EXPERT = "needs_expert"


class ConfidenceEnum(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class RiskSeverityEnum(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    CRITICAL = "critical"


class SourceTypeEnum(str, Enum):
    TEXT = "text"
    IMAGE = "image"


# Display metadata for verdicts (pure professional labels and color tokens, no emojis)
VERDICT_CONFIG = {
    VerdictEnum.WELL_SUPPORTED.value: {
        "en": "Well Supported",
        "hi": "प्रमाण से समर्थित",
        "color": "#15803D",
        "bg": "#F0FDF4",
        "border": "#86EFAC",
        "icon_type": "check-circle"
    },
    VerdictEnum.MIXED.value: {
        "en": "Mixed Evidence",
        "hi": "मिले-जुले प्रमाण",
        "color": "#B45309",
        "bg": "#FFFBEB",
        "border": "#FDE68A",
        "icon_type": "scale"
    },
    VerdictEnum.UNSUPPORTED.value: {
        "en": "Unsupported",
        "hi": "प्रमाण नहीं मिलता",
        "color": "#C2410C",
        "bg": "#FFF7ED",
        "border": "#FDBA74",
        "icon_type": "help-circle"
    },
    VerdictEnum.MISLEADING.value: {
        "en": "Misleading",
        "hi": "भ्रामक",
        "color": "#DC2626",
        "bg": "#FEF2F2",
        "border": "#FCA5A5",
        "icon_type": "x-circle"
    },
    VerdictEnum.NEEDS_EXPERT.value: {
        "en": "Needs Clinical Specialist",
        "hi": "विशेषज्ञ से पूछें",
        "color": "#4338CA",
        "bg": "#EEF2FF",
        "border": "#C7D2FE",
        "icon_type": "user-check"
    }
}

# Display metadata for risk severity (pure clinical risk categorization)
RISK_SEVERITY_CONFIG = {
    RiskSeverityEnum.LOW.value: {
        "en": "Low Clinical Risk",
        "hi": "कम जोखिम",
        "description": "Unlikely to cause significant immediate physical or clinical harm if believed.",
        "color": "#059669",
        "bg": "#ECFDF5",
        "border": "#6EE7B7",
        "icon_type": "shield-check"
    },
    RiskSeverityEnum.MEDIUM.value: {
        "en": "Moderate Clinical Risk",
        "hi": "मध्यम जोखिम",
        "description": "Could lead to inappropriate self-treatment, delay in regular clinical care, or unnecessary worry.",
        "color": "#D97706",
        "bg": "#FFFBEB",
        "border": "#FCD34D",
        "icon_type": "alert-triangle"
    },
    RiskSeverityEnum.CRITICAL.value: {
        "en": "Critical Clinical Risk",
        "hi": "गंभीर जोखिम (खतरा)",
        "description": "Plausible serious medical harm: e.g., discontinuing prescribed medication, delaying urgent care, or toxic ingestion.",
        "color": "#B91C1C",
        "bg": "#FEF2F2",
        "border": "#F87171",
        "icon_type": "alert-octagon"
    }
}


def normalize_enum(value: Any, valid_enum: type, default_val: str) -> str:
    """Normalizes string inputs to match exact enum values gracefully."""
    if not value or not isinstance(value, str):
        return default_val
    clean_val = value.strip().lower().replace(" ", "_").replace("-", "_")
    valid_values = [e.value for e in valid_enum]
    if clean_val in valid_values:
        return clean_val
    
    # Fuzzy keyword mapping
    for v in valid_values:
        if v in clean_val or clean_val in v:
            return v
    return default_val


def validate_and_normalize_result(raw_data: Dict[str, Any], source_type: str = "text") -> Dict[str, Any]:
    """
    Strictly validates and normalizes LLM output into the Jaanch Result Contract.
    Guarantees that the frontend always receives clean, valid JSON with expected types.
    """
    if not isinstance(raw_data, dict):
        raw_data = {}

    is_health_related = bool(raw_data.get("is_health_related", True))
    overall_summary = str(raw_data.get("overall_summary", "")).strip()
    extracted_text = str(raw_data.get("extracted_text", "")).strip()
    whatsapp_reply = str(raw_data.get("whatsapp_reply", "")).strip()

    raw_claims = raw_data.get("claims", [])
    if not isinstance(raw_claims, list):
        raw_claims = []

    normalized_claims = []
    if is_health_related:
        for item in raw_claims:
            if not isinstance(item, dict):
                continue
            
            claim_text = str(item.get("claim", "")).strip()
            if not claim_text:
                continue

            verdict = normalize_enum(item.get("verdict"), VerdictEnum, VerdictEnum.NEEDS_EXPERT.value)
            confidence = normalize_enum(item.get("confidence"), ConfidenceEnum, ConfidenceEnum.MEDIUM.value)
            risk_severity = normalize_enum(item.get("risk_severity"), RiskSeverityEnum, RiskSeverityEnum.LOW.value)

            explanation = str(item.get("explanation", "")).strip()
            what_evidence_says = str(item.get("what_evidence_says", "")).strip()
            safety_note = str(item.get("safety_note", "")).strip()

            red_flags = item.get("red_flags", [])
            if not isinstance(red_flags, list):
                red_flags = [str(red_flags)] if red_flags else []
            red_flags = [str(f).strip() for f in red_flags if str(f).strip()]

            how_to_verify = item.get("how_to_verify", [])
            if not isinstance(how_to_verify, list):
                how_to_verify = [str(how_to_verify)] if how_to_verify else []
            how_to_verify = [str(h).strip() for h in how_to_verify if str(h).strip()]

            # Determine verdict and risk metadata for frontend consumption
            v_meta = VERDICT_CONFIG.get(verdict, VERDICT_CONFIG[VerdictEnum.NEEDS_EXPERT.value])
            r_meta = RISK_SEVERITY_CONFIG.get(risk_severity, RISK_SEVERITY_CONFIG[RiskSeverityEnum.LOW.value])

            normalized_claims.append({
                "claim": claim_text,
                "verdict": verdict,
                "verdict_label_en": v_meta["en"],
                "verdict_label_hi": v_meta["hi"],
                "verdict_color": v_meta["color"],
                "verdict_icon_type": v_meta["icon_type"],
                "confidence": confidence,
                "risk_severity": risk_severity,
                "risk_severity_label_en": r_meta["en"],
                "risk_severity_label_hi": r_meta["hi"],
                "risk_severity_color": r_meta["color"],
                "risk_severity_icon_type": r_meta["icon_type"],
                "explanation": explanation,
                "what_evidence_says": what_evidence_says,
                "red_flags": red_flags,
                "how_to_verify": how_to_verify,
                "safety_note": safety_note
            })

    # If no claims were extracted but marked as health related, adjust message
    if is_health_related and not normalized_claims:
        if not overall_summary:
            overall_summary = "No specific verifiable medical or dietary claims were detected in the input."
        is_health_related = False

    # Enforce maximum 5 claims
    normalized_claims = normalized_claims[:5]

    return {
        "is_health_related": is_health_related,
        "overall_summary": overall_summary or ("No verifiable health claim found." if not is_health_related else "Analysis complete."),
        "source_type": source_type if source_type in ["text", "image"] else "text",
        "extracted_text": extracted_text,
        "claims_count": len(normalized_claims),
        "claims": normalized_claims,
        "whatsapp_reply": whatsapp_reply
    }
