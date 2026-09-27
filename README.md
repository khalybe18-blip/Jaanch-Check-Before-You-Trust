# Jaanch — AI Health Misinformation Verification Platform

Jaanch (जाँच) is an AI-assisted health claim verification platform. It evaluates health claims circulating on WhatsApp forwards, social media posts, medical infographics, and screenshots using established medical knowledge and consensus guidance from reputable public health authorities (WHO, ICMR, MoHFW, CDC, Cochrane Library).

---

## Key Features

1. **Multi-Claim Separation & Extraction**
   - Automatically isolates distinct, checkable health claims from forwarded text or screenshots (up to 5 claims max).
   - Strips viral greeting chains and forward requests.

2. **5-Point Graded Verdict Scale**
   - **Well Supported:** Backed by established medical science and broad health consensus.
   - **Mixed Evidence:** Inconclusive literature, partial efficacy under specific conditions, or active scientific debate.
   - **Unsupported:** Lacks credible peer-reviewed human clinical evidence.
   - **Misleading:** Factually incorrect, exaggerated beyond scientific reality, or promotes pseudoscientific myths.
   - **Needs Clinical Specialist:** Requires personalized evaluation by a licensed physician.

3. **Health Risk Severity Grading**
   - Evaluates potential harm if an assertion is followed.
   - **Low Clinical Risk:** Unlikely to cause physical harm.
   - **Moderate Clinical Risk:** Potential for improper self-care, delayed consultations, or undue worry.
   - **Critical Clinical Risk:** Plausible severe harm (e.g., stopping chemotherapy/insulin, ingesting toxic substances, delaying emergency triage).

4. **Multimodal Screenshot & Image Verification**
   - Direct in-memory visual inspection and optical character recognition using Gemini Multimodal AI.
   - Evaluates WhatsApp screenshots, infographics, posters, and flyers.
   - 100% ephemeral: images are processed in-memory and immediately discarded.

5. **Rhetorical Red Flag Identification**
   - Detects persuasion techniques such as miracle cure promises, conspiracy rhetoric ("doctors hide this"), artificial urgency, and lack of credible sources.

6. **Self-Verification Protocol**
   - Provides concrete, practical verification steps for non-technical readers.

7. **Safety Warnings & Guardrails**
   - Clear caution callouts for harmful advice.
   - Adheres to medical safety rules: does not diagnose, prescribe dosages, or replace licensed doctors.

8. **WhatsApp Communication Reply Template**
   - Generates polite, respectful, objective 2-4 sentence replies.
   - **Open in WhatsApp:** Pre-fills the generated response into WhatsApp via `wa.me` for one-click sharing by the user.

9. **Voice Input via Native Web Speech API**
   - Real-time speech-to-text supporting Indian English and Hindi accents.

10. **Prompt Injection & Adversarial Content Defense**
    - Treats all input messages and image text strictly as untrusted data to analyze.
    - Neutralizes instruction override attempts.

11. **Stateless Architecture**
    - Zero database, zero user accounts, zero tracking cookies, zero permanent disk storage.

---

## Technical Stack

- **Backend:** Python 3.11+, Flask 3.1, Flask-CORS, Pillow (PIL), `google-genai` / `google-generativeai`, `python-dotenv`.
- **Frontend:** Semantic HTML5, Vanilla CSS3 (Custom Design System with CSS Tokens), Vanilla JavaScript (ES6+).
- **Icons:** Pure SVG precision icons (Zero emojis).
- **AI Model:** Google Gemini (Default: `gemini-3.5-flash-lite`, with multi-tier fallback to `gemini-3.8-flash`, `gemini-3.7-flash`, `gemini-3.5-flash`, `gemini-flash-latest`).

---

## Directory Structure

```
jaanch_app/
├── backend/
│   ├── app.py              # Flask server, API endpoints, upload handling, CORS, static routes
│   ├── llm_service.py      # Abstracted LLM integration with multimodal in-memory processing
│   ├── prompts.py          # Clinical prompts, safety constraints, injection defense
│   └── schemas.py          # Data contract, enums, normalization, and validation rules
├── frontend/
│   ├── index.html          # Semantic single-page application interface
│   ├── style.css           # Enterprise healthcare CSS design system
│   └── app.js              # Speech recognition, Drag-and-Drop, SVG rendering, WhatsApp sharing
├── app.py                  # Production server launcher
├── requirements.txt        # Python package dependencies
├── .env.example            # Environment variables template
├── .env                    # Active environment configuration
└── README.md               # Documentation
```

---

## Installation & Setup (Windows)

### 1. Clone or Navigate to Directory
```powershell
cd "d:\Akshat imp\jaanch_app"
```

### 2. Install Dependencies
```powershell
pip install -r requirements.txt
```

### 3. Configure API Key
Create or edit your `.env` file in the project root:
```ini
GEMINI_API_KEY=your_google_gemini_api_key_here
PORT=5000
```

---

## Running the Application

### Start the Flask Server
```powershell
python app.py
```

Output:
```
=======================================================
  JAANCH — Health Misinformation Checker
  Server active at: http://localhost:5000
=======================================================
```

Open your browser and navigate to:
**`http://localhost:5000`**

---

## API Documentation

### 1. Health Check
- **Endpoint:** `GET /api/health`
- **Response:**
```json
{
  "status": "healthy",
  "service": "Jaanch Clinical Verification API",
  "llm_configured": true,
  "message": "Ready to evaluate health claims."
}
```

### 2. Evaluation Benchmarks
- **Endpoint:** `GET /api/samples`
- **Response:** Returns predefined sample health claims for instant evaluation.

### 3. Text & Message Analysis
- **Endpoint:** `POST /api/analyze-text`
- **Request Body (JSON):**
```json
{
  "text": "Drinking hot turmeric water cures cancer in 7 days. Diabetic patients should stop insulin.",
  "language": "same"
}
```
- **Language options:** `"same"`, `"english"`, `"hindi"`

### 4. Multimodal Image Analysis
- **Endpoint:** `POST /api/analyze-image`
- **Request:** `multipart/form-data`
  - `image`: Image file (PNG, JPG, WEBP, max 10 MB)
  - `language`: `"same"` | `"english"` | `"hindi"`

---

## Structured Output Contract (JSON)

Both text and image endpoints return the identical standardized schema:

```json
{
  "is_health_related": true,
  "overall_summary": "Executive clinical summary of findings.",
  "source_type": "text | image",
  "extracted_text": "Extracted text from image or analyzed message.",
  "claims_count": 1,
  "claims": [
    {
      "claim": "Specific health claim assertion",
      "verdict": "well_supported | mixed | unsupported | misleading | needs_expert",
      "verdict_label_en": "Misleading",
      "verdict_label_hi": "भ्रामक",
      "verdict_color": "#DC2626",
      "verdict_icon_type": "x-circle",
      "confidence": "high | medium | low",
      "risk_severity": "low | medium | critical",
      "risk_severity_label_en": "Critical Clinical Risk",
      "risk_severity_label_hi": "गंभीर जोखिम (खतरा)",
      "risk_severity_color": "#B91C1C",
      "risk_severity_icon_type": "alert-octagon",
      "explanation": "Detailed medical explanation.",
      "what_evidence_says": "Summary of clinical trial and authority consensus.",
      "red_flags": ["miracle cure assertions", "fear appeals"],
      "how_to_verify": ["Consult official clinical databases"],
      "safety_note": "Crucial clinical precaution if danger is present."
    }
  ],
  "whatsapp_reply": "Respectful response template to share back."
}
```

---

## Safety & Security Protocols

1. **Server-Side Key Isolation:** API keys remain strictly on the backend.
2. **Ephemeral Image Handling:** Uploaded images are held temporarily in RAM as byte streams and discarded immediately after generation.
3. **Payload Sanitization:** 10 MB maximum request size limit with MIME-type verification.
4. **XSS Protection:** Client-side HTML escaping before rendering LLM generated responses.
5. **Prompt Injection Defense:** Strict separation of instructions from untrusted message payloads.

---

## Regulatory & Medical Disclaimer

Jaanch is an algorithmic verification tool designed for public health transparency and is **not a licensed medical practitioner**. It does not provide individual medical diagnosis, prescribe therapeutic regimens, or determine clinical dosages. Assessments reflect established clinical consensus at the time of evaluation. Never ignore professional clinical advice or delay seeking emergency medical care based on information from this platform.
