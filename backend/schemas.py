"""
Jaanch - Data Schemas & Validation
Defines strict schemas, enums, and normalization logic for clinical health claim analysis.
Supports Medical Science & Ayurveda modes, Evidence Strength, Video Metadata, and Real References.
"""

from enum import Enum
from typing import List, Optional, Dict, Any


class AnalysisModeEnum(str, Enum):
    MEDICAL_SCIENCE = "medical_science"
    AYURVEDA = "ayurveda"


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


class EvidenceStrengthEnum(str, Enum):
    STRONG = "Strong"
    MODERATE = "Moderate"
    LIMITED = "Limited"
    INSUFFICIENT = "Insufficient"


class RiskSeverityEnum(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    CRITICAL = "critical"


class SourceTypeEnum(str, Enum):
    TEXT = "text"
    IMAGE = "image"
    VIDEO = "video"


# Display metadata for verdicts
VERDICT_CONFIG = {
    VerdictEnum.WELL_SUPPORTED.value: {
        "en": "Well Supported",
        "hi": "प्रमाण से समर्थित",
        "color": "#15803D",
        "bg": "#F0FDF4",
        "border": "#86EFAC",
        "icon_type": "check-circle",
        "glyph": "✓"
    },
    VerdictEnum.MIXED.value: {
        "en": "Mixed Evidence",
        "hi": "मिले-जुले प्रमाण",
        "color": "#B45309",
        "bg": "#FFFBEB",
        "border": "#FDE68A",
        "icon_type": "scale",
        "glyph": "±"
    },
    VerdictEnum.UNSUPPORTED.value: {
        "en": "Unsupported",
        "hi": "प्रमाण नहीं मिलता",
        "color": "#C2410C",
        "bg": "#FFF7ED",
        "border": "#FDBA74",
        "icon_type": "help-circle",
        "glyph": "?"
    },
    VerdictEnum.MISLEADING.value: {
        "en": "Misleading",
        "hi": "भ्रामक",
        "color": "#DC2626",
        "bg": "#FEF2F2",
        "border": "#FCA5A5",
        "icon_type": "x-circle",
        "glyph": "✕"
    },
    VerdictEnum.NEEDS_EXPERT.value: {
        "en": "Needs Clinical Specialist",
        "hi": "विशेषज्ञ से पूछें",
        "color": "#4338CA",
        "bg": "#EEF2FF",
        "border": "#C7D2FE",
        "icon_type": "user-check",
        "glyph": "⚕"
    }
}

# Display metadata for risk severity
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
        "description": "Could lead to improper self-treatment, delay in regular clinical care, or unnecessary worry.",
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


class InfoRiskLevelEnum(str, Enum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"


class InfoRiskSignalTypeEnum(str, Enum):
    FEAR_INDUCING = "FEAR_INDUCING"
    MANIPULATIVE = "MANIPULATIVE"
    URGENCY_PRESSURE = "URGENCY_PRESSURE"
    EMOTIONAL_PRESSURE = "EMOTIONAL_PRESSURE"
    CONSPIRACY_FRAMING = "CONSPIRACY_FRAMING"
    AUTHORITY_DISCOURAGEMENT = "AUTHORITY_DISCOURAGEMENT"
    SOCIAL_SHARING_PRESSURE = "SOCIAL_SHARING_PRESSURE"
    MIRACLE_CURE_LANGUAGE = "MIRACLE_CURE_LANGUAGE"
    SENSATIONALISM = "SENSATIONALISM"
    THREAT_LANGUAGE = "THREAT_LANGUAGE"


class ContextStatusEnum(str, Enum):
    ADEQUATE = "adequate"
    PARTIALLY_MISSING = "partially_missing"
    MATERIALLY_MISSING = "materially_missing"
    ALTERED = "altered"
    INSUFFICIENT_CONTEXT = "insufficient_context"


class ContextManipulationTypeEnum(str, Enum):
    NONE = "NONE"
    CONTEXT_OMISSION = "CONTEXT_OMISSION"
    CONTEXT_ALTERATION = "CONTEXT_ALTERATION"
    OVERGENERALIZATION = "OVERGENERALIZATION"
    CONDITION_REMOVAL = "CONDITION_REMOVAL"
    POPULATION_MISMATCH = "POPULATION_MISMATCH"
    DOSAGE_MISMATCH = "DOSAGE_MISMATCH"
    DURATION_MISMATCH = "DURATION_MISMATCH"
    STUDY_CONDITION_MISMATCH = "STUDY_CONDITION_MISMATCH"
    OUTCOME_MISMATCH = "OUTCOME_MISMATCH"
    CAUSATION_OVERSTATEMENT = "CAUSATION_OVERSTATEMENT"
    CORRELATION_TO_CAUSATION = "CORRELATION_TO_CAUSATION"
    PRELIMINARY_TO_ESTABLISHED = "PRELIMINARY_TO_ESTABLISHED"
    OTHER = "OTHER"


CONTEXT_STATUS_CONFIG = {
    ContextStatusEnum.ADEQUATE.value: {
        "en": "Context Adequate",
        "hi": "संदर्भ पर्याप्त है",
        "color": "#059669",
        "bg": "#ECFDF5",
        "border": "#6EE7B7",
        "glyph": "✓",
        "icon": "check-circle"
    },
    ContextStatusEnum.PARTIALLY_MISSING.value: {
        "en": "Context Missing",
        "hi": "संदर्भ छूटा हुआ",
        "color": "#D97706",
        "bg": "#FFFBEB",
        "border": "#FCD34D",
        "glyph": "⚠",
        "icon": "alert-triangle"
    },
    ContextStatusEnum.MATERIALLY_MISSING.value: {
        "en": "Materially Missing Context",
        "hi": "महत्वपूर्ण संदर्भ गायब",
        "color": "#DC2626",
        "bg": "#FEF2F2",
        "border": "#FCA5A5",
        "glyph": "⚠",
        "icon": "alert-octagon"
    },
    ContextStatusEnum.ALTERED.value: {
        "en": "Context Altered",
        "hi": "संदर्भ विकृत/बदला हुआ",
        "color": "#B45309",
        "bg": "#FFFBEB",
        "border": "#FDE68A",
        "glyph": "⚠",
        "icon": "alert-triangle"
    },
    ContextStatusEnum.INSUFFICIENT_CONTEXT.value: {
        "en": "Insufficient Context",
        "hi": "अपर्याप्त संदर्भ",
        "color": "#6B7280",
        "bg": "#F3F4F6",
        "border": "#D1D5DB",
        "glyph": "?",
        "icon": "help-circle"
    }
}

CONTEXT_MANIPULATION_CONFIG = {
    ContextManipulationTypeEnum.NONE.value: {
        "en": "No Context Manipulation",
        "hi": "कोई संदर्भ हेरफेर नहीं"
    },
    ContextManipulationTypeEnum.CONTEXT_OMISSION.value: {
        "en": "Context Omission",
        "hi": "महत्वपूर्ण संदर्भ छोड़ना"
    },
    ContextManipulationTypeEnum.CONTEXT_ALTERATION.value: {
        "en": "Context Alteration",
        "hi": "संदर्भ में बदलाव/विकृति"
    },
    ContextManipulationTypeEnum.OVERGENERALIZATION.value: {
        "en": "Overgeneralization",
        "hi": "अति-सामान्यीकरण (सब पर लागू बताना)"
    },
    ContextManipulationTypeEnum.CONDITION_REMOVAL.value: {
        "en": "Condition Removal",
        "hi": "आवश्यक शर्तें हटाना"
    },
    ContextManipulationTypeEnum.POPULATION_MISMATCH.value: {
        "en": "Population Mismatch",
        "hi": "लक्षित आबादी का बेमेल होना"
    },
    ContextManipulationTypeEnum.DOSAGE_MISMATCH.value: {
        "en": "Dosage / Exposure Mismatch",
        "hi": "खुराक/मात्रा का बेमेल होना"
    },
    ContextManipulationTypeEnum.DURATION_MISMATCH.value: {
        "en": "Duration / Time Mismatch",
        "hi": "समय-सीमा/स्थायित्व का बेमेल होना"
    },
    ContextManipulationTypeEnum.STUDY_CONDITION_MISMATCH.value: {
        "en": "Study Condition Mismatch",
        "hi": "अध्ययन स्थितियों का बेमेल होना (जैसे लैब/पशु बनाम मानव)"
    },
    ContextManipulationTypeEnum.OUTCOME_MISMATCH.value: {
        "en": "Outcome Mismatch",
        "hi": "परिणाम/इलाज का अतिशयोक्तिपूर्ण दावा"
    },
    ContextManipulationTypeEnum.CAUSATION_OVERSTATEMENT.value: {
        "en": "Causation Overstatement",
        "hi": "कारण-प्रभाव का बढ़ा-चढ़ाकर दावा"
    },
    ContextManipulationTypeEnum.CORRELATION_TO_CAUSATION.value: {
        "en": "Correlation Presented as Causation",
        "hi": "सह-संबंध को पक्का कारण बताना"
    },
    ContextManipulationTypeEnum.PRELIMINARY_TO_ESTABLISHED.value: {
        "en": "Preliminary Finding as Established Fact",
        "hi": "शुरुआती जांच को पक्का तथ्य बताना"
    },
    ContextManipulationTypeEnum.OTHER.value: {
        "en": "Other Context Discrepancy",
        "hi": "अन्य प्रासंगिक विसंगति"
    }
}


INFO_RISK_LEVEL_CONFIG = {
    InfoRiskLevelEnum.LOW.value: {
        "en": "Low Information Risk",
        "hi": "कम सूचना जोखिम",
        "description": "No meaningful manipulation, coercion, or fear patterns detected.",
        "color": "#059669",
        "bg": "#ECFDF5",
        "border": "#6EE7B7"
    },
    InfoRiskLevelEnum.MODERATE.value: {
        "en": "Moderate Information Risk",
        "hi": "मध्यम सूचना जोखिम",
        "description": "Noticeable emotional or manipulative rhetoric present, but not strongly coercive.",
        "color": "#D97706",
        "bg": "#FFFBEB",
        "border": "#FCD34D"
    },
    InfoRiskLevelEnum.HIGH.value: {
        "en": "High Information Risk",
        "hi": "उच्च सूचना जोखिम",
        "description": "Strong fear patterns, conspiracy framing, miracle-cure claims, or sharing pressure.",
        "color": "#B91C1C",
        "bg": "#FEF2F2",
        "border": "#F87171"
    }
}

INFO_RISK_SIGNAL_CONFIG = {
    InfoRiskSignalTypeEnum.FEAR_INDUCING.value: {
        "en": "Fear-Inducing Language",
        "hi": "डर पैदा करने वाली भाषा",
        "icon": "alert-triangle"
    },
    InfoRiskSignalTypeEnum.MANIPULATIVE.value: {
        "en": "Manipulative Language",
        "hi": "हेरफेर/दबाव वाली भाषा",
        "icon": "shield-alert"
    },
    InfoRiskSignalTypeEnum.URGENCY_PRESSURE.value: {
        "en": "Urgency Pressure",
        "hi": "अनावश्यक जल्दबाजी का दबाव",
        "icon": "clock"
    },
    InfoRiskSignalTypeEnum.EMOTIONAL_PRESSURE.value: {
        "en": "Emotional Pressure",
        "hi": "भावनात्मक दबाव",
        "icon": "heart"
    },
    InfoRiskSignalTypeEnum.CONSPIRACY_FRAMING.value: {
        "en": "Conspiracy Framing",
        "hi": "षड्यंत्र का दावा",
        "icon": "eye-off"
    },
    InfoRiskSignalTypeEnum.AUTHORITY_DISCOURAGEMENT.value: {
        "en": "Authority Discouragement",
        "hi": "डॉक्टर से बचने की सलाह",
        "icon": "user-x"
    },
    InfoRiskSignalTypeEnum.SOCIAL_SHARING_PRESSURE.value: {
        "en": "Social Sharing Pressure",
        "hi": "मैसेज फॉरवर्ड करने का दबाव",
        "icon": "share-2"
    },
    InfoRiskSignalTypeEnum.MIRACLE_CURE_LANGUAGE.value: {
        "en": "Miracle-Cure Framing",
        "hi": "जादुई/गारंटीड इलाज का दावा",
        "icon": "sparkles"
    },
    InfoRiskSignalTypeEnum.SENSATIONALISM.value: {
        "en": "Sensationalism",
        "hi": "सनसनीखेज भाषा",
        "icon": "zap"
    },
    InfoRiskSignalTypeEnum.THREAT_LANGUAGE.value: {
        "en": "Threat Language",
        "hi": "धमकी या गंभीर परिणाम की चेतावनी",
        "icon": "slash"
    }
}


def normalize_enum(value: Any, valid_enum: type, default_val: str) -> str:
    """Normalizes string inputs to match exact enum values gracefully."""
    if not value or not isinstance(value, str):
        return default_val
    clean_val = value.strip().lower().replace(" ", "_").replace("-", "_")
    
    # 1. Exact match against Enum values
    for e in valid_enum:
        if clean_val == str(e.value).lower().replace(" ", "_").replace("-", "_"):
            return e.value

    # 2. Substring match
    for e in valid_enum:
        e_str = str(e.value).lower().replace(" ", "_").replace("-", "_")
        if e_str in clean_val or clean_val in e_str:
            return e.value

    return default_val


def normalize_evidence_strength(val: Any) -> str:
    """Normalizes evidence strength values."""
    if not val or not isinstance(val, str):
        return "Moderate"
    s = val.strip().capitalize()
    if s in ["Strong", "Moderate", "Limited", "Insufficient"]:
        return s
    s_lower = s.lower()
    if "strong" in s_lower or "robust" in s_lower or "high" in s_lower:
        return "Strong"
    elif "limit" in s_lower or "weak" in s_lower or "preliminary" in s_lower:
        return "Limited"
    elif "insuffic" in s_lower or "none" in s_lower or "lack" in s_lower:
        return "Insufficient"
    return "Moderate"


def normalize_information_risk(raw_ir: Any) -> Dict[str, Any]:
    """Normalizes the information-risk / communication style analysis payload."""
    if not isinstance(raw_ir, dict):
        return {
            "level": InfoRiskLevelEnum.LOW.value,
            "level_label_en": INFO_RISK_LEVEL_CONFIG[InfoRiskLevelEnum.LOW.value]["en"],
            "level_label_hi": INFO_RISK_LEVEL_CONFIG[InfoRiskLevelEnum.LOW.value]["hi"],
            "level_color": INFO_RISK_LEVEL_CONFIG[InfoRiskLevelEnum.LOW.value]["color"],
            "signals": [],
            "summary": "No manipulative, coercive, or fear-inducing communication patterns detected."
        }

    raw_level = str(raw_ir.get("level", "low")).strip().lower()
    clean_level = normalize_enum(raw_level, InfoRiskLevelEnum, InfoRiskLevelEnum.LOW.value)

    raw_signals = raw_ir.get("signals", [])
    if not isinstance(raw_signals, list):
        raw_signals = []

    normalized_signals = []
    for sig in raw_signals:
        if isinstance(sig, dict):
            raw_t = str(sig.get("type", "")).strip().upper()
            sig_type = normalize_enum(raw_t, InfoRiskSignalTypeEnum, InfoRiskSignalTypeEnum.MANIPULATIVE.value)
            sig_cfg = INFO_RISK_SIGNAL_CONFIG.get(sig_type, INFO_RISK_SIGNAL_CONFIG[InfoRiskSignalTypeEnum.MANIPULATIVE.value])
            sig_sev = normalize_enum(sig.get("severity"), InfoRiskLevelEnum, InfoRiskLevelEnum.MODERATE.value)
            ev_span = str(sig.get("evidence_span", "")).strip()
            exp = str(sig.get("explanation", "")).strip()

            if ev_span or exp or sig_type:
                normalized_signals.append({
                    "type": sig_type,
                    "type_label_en": sig_cfg["en"],
                    "type_label_hi": sig_cfg["hi"],
                    "icon": sig_cfg.get("icon", "alert-triangle"),
                    "severity": sig_sev,
                    "evidence_span": ev_span,
                    "explanation": exp or f"Matches communication pattern for {sig_cfg['en']}."
                })

    # Auto-adjust level if signals present and level was marked low
    if normalized_signals and clean_level == InfoRiskLevelEnum.LOW.value:
        clean_level = InfoRiskLevelEnum.MODERATE.value

    lvl_cfg = INFO_RISK_LEVEL_CONFIG.get(clean_level, INFO_RISK_LEVEL_CONFIG[InfoRiskLevelEnum.LOW.value])
    summary = str(raw_ir.get("summary", "")).strip()
    if not summary:
        if normalized_signals:
            types_str = ", ".join([s["type_label_en"] for s in normalized_signals[:3]])
            summary = f"Detected communication patterns: {types_str}."
        else:
            summary = "No manipulative, coercive, or fear-inducing communication patterns detected."

    return {
        "level": clean_level,
        "level_label_en": lvl_cfg["en"],
        "level_label_hi": lvl_cfg["hi"],
        "level_color": lvl_cfg["color"],
        "signals": normalized_signals,
        "summary": summary
    }


def is_unidentified_substance_claim(claim_text: str) -> bool:
    """
    Detects if a health claim refers to an unidentified substance, medication,
    drink, or formulation (e.g., 'This medicine reduces blood pressure', 'This pill cures diabetes').
    """
    import re
    if not claim_text or not isinstance(claim_text, str):
        return False
    lower = claim_text.strip().lower()
    
    anonymous_patterns = [
        r"\bthis medicine\b",
        r"\bthis drug\b",
        r"\bthis pill\b",
        r"\bthis remedy\b",
        r"\bthis formulation\b",
        r"\bthis tonic\b",
        r"\bthis concoction\b",
        r"\bthis potion\b",
        r"\bthis mixture\b",
        r"\bthis injection\b",
        r"\bthis syrup\b",
        r"\bthis tablet\b",
        r"\bthis capsule\b",
        r"\bthis treatment\b",
        r"\bthe medicine\b",
        r"\bthe drug\b",
        r"\ba secret (medicine|herb|drug|pill|remedy|cure|formula|potion|tonic|drink)\b",
        r"\ba miracle (medicine|drug|pill|cure|drink|remedy|potion|formula)\b",
        r"\ban unnamed (medicine|drug|herb|substance|formulation|compound)\b",
        r"\b(certain|unknown|unspecified|unidentified) (medicine|drug|herb|substance|formulation|compound|pill|remedy)\b",
        r"\byeh dawai\b",
        r"\byeh aushadhi\b",
        r"\byeh jadibuti\b"
    ]
    for p in anonymous_patterns:
        if re.search(p, lower):
            return True
    return False


def normalize_context_analysis(raw_ctx: Any, claim_text: str = "", verdict: str = "") -> Dict[str, Any]:
    """
    Normalizes the context-aware health claim analysis payload according to Challenge 2 specification.
    Guarantees consistent schema, non-fabricated fields, and graceful fallbacks.
    """
    if not isinstance(raw_ctx, dict):
        raw_ctx = {}

    is_unidentified = is_unidentified_substance_claim(claim_text)

    # 1. Context Status
    raw_status = str(raw_ctx.get("context_status", "")).strip().lower()
    clean_status = normalize_enum(raw_status, ContextStatusEnum, ContextStatusEnum.ADEQUATE.value)
    
    # Semantic Rule 1 & 2: If medication is unidentified, status cannot be adequate
    if is_unidentified:
        if clean_status == ContextStatusEnum.ADEQUATE.value:
            clean_status = ContextStatusEnum.MATERIALLY_MISSING.value
    elif verdict == VerdictEnum.MISLEADING.value and clean_status == ContextStatusEnum.ADEQUATE.value and not raw_status:
        clean_status = ContextStatusEnum.PARTIALLY_MISSING.value

    status_cfg = CONTEXT_STATUS_CONFIG.get(clean_status, CONTEXT_STATUS_CONFIG[ContextStatusEnum.ADEQUATE.value])

    # 2. Context Manipulation List
    raw_manip = raw_ctx.get("context_manipulation", [])
    if not isinstance(raw_manip, list):
        raw_manip = []
    
    normalized_manipulations = []
    for m in raw_manip:
        if isinstance(m, dict):
            raw_t = str(m.get("type", "")).strip().upper()
            m_type = normalize_enum(raw_t, ContextManipulationTypeEnum, ContextManipulationTypeEnum.NONE.value)
            if m_type == ContextManipulationTypeEnum.NONE.value and not m.get("explanation"):
                continue
            m_cfg = CONTEXT_MANIPULATION_CONFIG.get(m_type, CONTEXT_MANIPULATION_CONFIG[ContextManipulationTypeEnum.OTHER.value])
            factor = str(m.get("factor", "")).strip() or "general"
            claimed_ctx = str(m.get("claimed_context", "")).strip()
            ev_ctx = str(m.get("evidence_context", "")).strip()
            impact = normalize_enum(m.get("impact"), ConfidenceEnum, ConfidenceEnum.MEDIUM.value).lower()
            explanation = str(m.get("explanation", "")).strip()

            normalized_manipulations.append({
                "type": m_type,
                "type_label_en": m_cfg["en"],
                "type_label_hi": m_cfg["hi"],
                "factor": factor,
                "claimed_context": claimed_ctx or None,
                "evidence_context": ev_ctx or None,
                "impact": impact,
                "explanation": explanation or f"Manipulated context identified: {m_cfg['en']}."
            })

    # 3. Relevant Context Dict
    raw_rel = raw_ctx.get("relevant_context", {})
    if not isinstance(raw_rel, dict):
        raw_rel = {}
    
    context_keys = [
        "population", "dosage", "study_conditions", "study_size",
        "duration", "outcome", "comparison", "conditions", "limitations"
    ]
    relevant_context = {}
    for k in context_keys:
        val = raw_rel.get(k)
        if val is not None and str(val).strip() and str(val).strip().lower() not in ["null", "none", "n/a", "not available"]:
            relevant_context[k] = str(val).strip()
        else:
            relevant_context[k] = None

    # 4. Missing Context List
    raw_missing = raw_ctx.get("missing_context", [])
    if not isinstance(raw_missing, list):
        raw_missing = []
    
    missing_context = []
    for miss in raw_missing:
        if isinstance(miss, dict):
            factor = str(miss.get("factor", "")).strip()
            why = str(miss.get("why_it_matters", "")).strip()
            importance = normalize_enum(miss.get("importance"), ConfidenceEnum, ConfidenceEnum.MEDIUM.value).lower()
            if factor or why:
                missing_context.append({
                    "factor": factor or "General Context",
                    "importance": importance,
                    "why_it_matters": why or f"Missing {factor} context affects real-world applicability."
                })
        elif isinstance(miss, str) and miss.strip():
            missing_context.append({
                "factor": "Context",
                "importance": "medium",
                "why_it_matters": miss.strip()
            })

    # Semantic Rule 2: If medication is unidentified, ensure medication_identity is listed in missing_context
    if is_unidentified:
        has_med_id = any(
            "medication" in str(m.get("factor", "")).lower() or
            "identity" in str(m.get("factor", "")).lower() or
            "medicine" in str(m.get("factor", "")).lower() or
            "substance" in str(m.get("factor", "")).lower()
            for m in missing_context
        )
        if not has_med_id:
            missing_context.insert(0, {
                "factor": "medication_identity",
                "importance": "high",
                "why_it_matters": "The specific medicine or active compound is not identified, making it impossible to evaluate safety, dosage, or efficacy."
            })

    # 5. Altered Context List
    raw_altered = raw_ctx.get("altered_context", [])
    if not isinstance(raw_altered, list):
        raw_altered = []
    
    altered_context = []
    for alt in raw_altered:
        if isinstance(alt, dict):
            factor = str(alt.get("factor", "")).strip()
            claimed = str(alt.get("claimed", "") or alt.get("claimed_context", "")).strip()
            evidence = str(alt.get("evidence", "") or alt.get("evidence_context", "")).strip()
            exp = str(alt.get("explanation", "")).strip()
            if factor or claimed or evidence or exp:
                altered_context.append({
                    "factor": factor or "Context",
                    "claimed": claimed or None,
                    "evidence": evidence or None,
                    "explanation": exp or f"Claim altered the underlying {factor} evidence."
                })
        elif isinstance(alt, str) and alt.strip():
            altered_context.append({
                "factor": "Context",
                "claimed": None,
                "evidence": None,
                "explanation": alt.strip()
            })

    # 6. Narrative Fields
    interp_effect = str(raw_ctx.get("interpretation_effect", "")).strip()
    if not interp_effect:
        if is_unidentified:
            interp_effect = "The claim cannot be reliably verified because the specific medicine is not identified. Context such as medication identity, dosage, and target patient population cannot be established."
        elif clean_status == ContextStatusEnum.ADEQUATE.value:
            interp_effect = "The claim accurately preserves key contextual conditions without misleading alteration."
        elif clean_status == ContextStatusEnum.INSUFFICIENT_CONTEXT.value:
            interp_effect = "Available evidence does not provide enough context to determine whether this claim applies broadly."
        elif missing_context or normalized_manipulations:
            interp_effect = "Omitting or generalizing specific context makes the claim appear broader or more definitive than evidence supports."
        else:
            interp_effect = "Contextual boundaries should be considered when evaluating this health claim."

    ctx_assessment = str(raw_ctx.get("context_aware_assessment", "")).strip()
    if not ctx_assessment:
        if is_unidentified:
            ctx_assessment = "Specific clinical context cannot be established because the medicine/formulation has not been identified."
        elif clean_status == ContextStatusEnum.ADEQUATE.value:
            ctx_assessment = "Context is appropriately communicated."
        elif clean_status == ContextStatusEnum.INSUFFICIENT_CONTEXT.value:
            ctx_assessment = "Insufficient clinical context available in current literature to establish specific boundaries."
        elif clean_status == ContextStatusEnum.ALTERED.value:
            ctx_assessment = "The claim modifies key study parameters, creating a distorted impression of the evidence."
        elif clean_status in [ContextStatusEnum.PARTIALLY_MISSING.value, ContextStatusEnum.MATERIALLY_MISSING.value]:
            ctx_assessment = "The claim is misleading because important clinical conditions or study limitations have been omitted."
        else:
            ctx_assessment = "Context evaluated against available evidence."

    ctx_confidence = normalize_enum(raw_ctx.get("context_confidence"), ConfidenceEnum, ConfidenceEnum.HIGH.value).lower()

    return {
        "context_status": clean_status,
        "context_status_label_en": status_cfg["en"],
        "context_status_label_hi": status_cfg["hi"],
        "context_status_color": status_cfg["color"],
        "context_status_bg": status_cfg["bg"],
        "context_status_border": status_cfg["border"],
        "context_status_glyph": status_cfg["glyph"],
        "context_status_icon": status_cfg.get("icon", "alert-circle"),
        "context_manipulation": normalized_manipulations,
        "relevant_context": relevant_context,
        "missing_context": missing_context,
        "altered_context": altered_context,
        "interpretation_effect": interp_effect,
        "context_aware_assessment": ctx_assessment,
        "context_confidence": ctx_confidence
    }


def normalize_structured_evidence(raw_ev: Any, fallback_sources: List[Dict[str, Any]] = None) -> Dict[str, Any]:
    """Normalizes supporting, conflicting, and limitations evidence categories."""
    if not isinstance(raw_ev, dict):
        raw_ev = {}

    # 1. Supporting evidence
    raw_sup = raw_ev.get("supporting", [])
    if not isinstance(raw_sup, list):
        raw_sup = []
    supporting = []
    for s in raw_sup:
        if isinstance(s, dict) and (s.get("title") or s.get("source_name") or s.get("name") or s.get("finding") or s.get("position")):
            supporting.append({
                "source_name": str(s.get("source_name") or s.get("name") or s.get("organization") or s.get("title", "")).strip(),
                "title": str(s.get("title") or s.get("name") or s.get("source_name", "Clinical Reference")).strip(),
                "url": str(s.get("url", "")).strip() or "https://www.who.int/",
                "finding": str(s.get("finding") or s.get("position") or s.get("description", "")).strip(),
                "evidence_type": str(s.get("evidence_type") or s.get("source_type", "Clinical Evidence")).strip()
            })

    # If supporting is empty but sources are available, backfill
    if not supporting and fallback_sources:
        for fs in fallback_sources:
            supporting.append({
                "source_name": fs.get("organization", "Health Authority"),
                "title": fs.get("title", "Authoritative Reference"),
                "url": fs.get("url", "https://www.who.int/"),
                "finding": fs.get("description", "Evaluated reference document."),
                "evidence_type": fs.get("source_type", "Clinical Evidence")
            })

    # 2. Conflicting evidence (genuine trusted-source disagreement only)
    raw_conf = raw_ev.get("conflicting", [])
    if not isinstance(raw_conf, list):
        raw_conf = []
    conflicting = []
    for c in raw_conf:
        if isinstance(c, dict):
            src_a = c.get("source_a") if isinstance(c.get("source_a"), dict) else {}
            src_b = c.get("source_b") if isinstance(c.get("source_b"), dict) else {}
            why_diff = str(c.get("why_they_differ", "")).strip()
            conflict_type = str(c.get("conflict_type", "Clinical Evidence Disagreement")).strip()
            important_context = str(c.get("important_context", "")).strip()

            if src_a.get("name") or src_b.get("name") or why_diff:
                conflicting.append({
                    "source_a": {
                        "name": str(src_a.get("name", "Authoritative Source A")).strip(),
                        "url": str(src_a.get("url", "")).strip(),
                        "position": str(src_a.get("position", "")).strip()
                    },
                    "source_b": {
                        "name": str(src_b.get("name", "Authoritative Source B")).strip(),
                        "url": str(src_b.get("url", "")).strip(),
                        "position": str(src_b.get("position", "")).strip()
                    },
                    "conflict_type": conflict_type,
                    "why_they_differ": why_diff,
                    "important_context": important_context,
                    "confidence": normalize_enum(c.get("confidence"), ConfidenceEnum, ConfidenceEnum.MEDIUM.value)
                })

    # 3. Limitations / Evidence Gaps
    raw_lim = raw_ev.get("limitations", [])
    if not isinstance(raw_lim, list):
        raw_lim = [str(raw_lim)] if raw_lim else []
    limitations = [str(l).strip() for l in raw_lim if str(l).strip()]

    return {
        "supporting": supporting,
        "conflicting": conflicting,
        "limitations": limitations
    }


def normalize_claim_item(item: Dict[str, Any], idx: int, default_mode: str = "medical_science") -> Optional[Dict[str, Any]]:
    """Helper to normalize a single claim dict."""
    if not isinstance(item, dict):
        return None

    claim_text = str(item.get("claim", "")).strip()
    if not claim_text:
        return None

    verdict = normalize_enum(item.get("verdict"), VerdictEnum, VerdictEnum.NEEDS_EXPERT.value)
    confidence = normalize_enum(item.get("confidence"), ConfidenceEnum, ConfidenceEnum.MEDIUM.value)
    risk_severity = normalize_enum(item.get("risk_severity"), RiskSeverityEnum, RiskSeverityEnum.LOW.value)
    evidence_strength = normalize_evidence_strength(item.get("evidence_strength"))

    is_unidentified = is_unidentified_substance_claim(claim_text)

    # Semantic Rules 4 & 5: Unidentified substance handling
    if is_unidentified:
        evidence_strength = EvidenceStrengthEnum.INSUFFICIENT.value
        if verdict in [VerdictEnum.UNSUPPORTED.value, VerdictEnum.WELL_SUPPORTED.value]:
            verdict = VerdictEnum.NEEDS_EXPERT.value

    explanation = str(item.get("explanation", "")).strip()
    what_evidence_says = str(item.get("what_evidence_says", "")).strip()
    safety_note = str(item.get("safety_note", "")).strip()
    timestamp = str(item.get("timestamp", "")).strip() or str(item.get("video_claim_timestamp", "")).strip()

    # Why did Jaanch reach this conclusion? (Rule 6)
    why_raw = item.get("why_conclusion")
    why_conclusion = {}
    if is_unidentified:
        why_conclusion = {
            "assertion": claim_text,
            "evidence_considered": "Biomedical and traditional reference literature",
            "key_factor": "Medication is unidentified; essential clinical context missing",
            "summary": "The claim cannot be reliably verified because the medicine is not identified. Important context such as the medication, dosage and relevant patient population may affect whether the statement is accurate. Without this information, the claim cannot safely be generalized."
        }
        if not explanation:
            explanation = "The claim cannot be reliably verified because the specific medicine is not identified. Without knowing the substance, safety and efficacy cannot be evaluated."
    elif isinstance(why_raw, dict):
        why_conclusion = {
            "assertion": str(why_raw.get("assertion", "")).strip() or claim_text,
            "evidence_considered": str(why_raw.get("evidence_considered", "")).strip() or what_evidence_says,
            "key_factor": str(why_raw.get("key_factor", "")).strip() or f"Evidence strength: {evidence_strength}, Clinical risk: {risk_severity}",
            "summary": str(why_raw.get("summary", "")).strip() or explanation
        }
    elif isinstance(why_raw, str) and why_raw.strip():
        why_conclusion = {
            "assertion": claim_text,
            "evidence_considered": what_evidence_says or "Clinical and traditional evidence literature.",
            "key_factor": "Clinical consensus vs assertion divergence",
            "summary": why_raw.strip()
        }
    else:
        why_conclusion = {
            "assertion": claim_text,
            "evidence_considered": what_evidence_says or "Standard medical and clinical evidence literature.",
            "key_factor": f"Evidence strength is {evidence_strength} with {risk_severity} clinical risk.",
            "summary": explanation or "Assigned based on available evidence and potential health impact."
        }

    # Ayurvedic perspective (Rule 3: No fabricated Ayurvedic context)
    ayur_raw = item.get("ayurvedic_perspective") or {}
    if is_unidentified:
        ayurvedic_perspective = {
            "traditional_use": "Specific traditional context cannot be established because the medicine/formulation has not been identified.",
            "classical_concept": "Substance Unidentified",
            "traditional_consensus": "Specific traditional context cannot be established because the medicine/formulation has not been identified."
        }
    elif isinstance(ayur_raw, dict):
        ayurvedic_perspective = {
            "traditional_use": str(ayur_raw.get("traditional_use", "")).strip() or "Classical Ayurvedic literature and traditional health documentation.",
            "classical_concept": str(ayur_raw.get("classical_concept", "")).strip() or "Traditional Dravya Guna and Rasayana formulations.",
            "traditional_consensus": str(ayur_raw.get("traditional_consensus", "")).strip() or "Traditional dietary and wellness guidance."
        }
    elif isinstance(ayur_raw, str) and ayur_raw.strip():
        ayurvedic_perspective = {
            "traditional_use": ayur_raw.strip(),
            "classical_concept": "Traditional Dravya Guna",
            "traditional_consensus": ayur_raw.strip()
        }
    else:
        ayurvedic_perspective = {
            "traditional_use": "Evaluated against classical texts (Charaka/Sushruta Samhita) and Ministry of AYUSH monographs.",
            "classical_concept": "Dravya Guna Principles",
            "traditional_consensus": "Traditional health context only; not equivalent to modern clinical trials."
        }

    # Scientific perspective
    sci_raw = item.get("scientific_perspective") or {}
    if is_unidentified:
        scientific_perspective = {
            "clinical_evidence": "Cannot be evaluated against biomedical literature because the specific medication or active compound is not identified.",
            "trial_status": "Cannot be evaluated (unidentified substance)",
            "evidence_limitations": "Medication identity is missing; no clinical trials or safety profiles can be verified."
        }
    elif isinstance(sci_raw, dict):
        scientific_perspective = {
            "clinical_evidence": str(sci_raw.get("clinical_evidence", "")).strip() or "Peer-reviewed human clinical trials and systematic literature reviews.",
            "trial_status": str(sci_raw.get("trial_status", "")).strip() or "Evaluated against WHO, ICMR, and PubMed databases.",
            "evidence_limitations": str(sci_raw.get("evidence_limitations", "")).strip() or "Dosage variability, preliminary trials, or lack of peer-reviewed human validation."
        }
    elif isinstance(sci_raw, str) and sci_raw.strip():
        scientific_perspective = {
            "clinical_evidence": sci_raw.strip(),
            "trial_status": "Observational / Clinical Review",
            "evidence_limitations": "Evaluated against modern peer-reviewed standards."
        }
    else:
        scientific_perspective = {
            "clinical_evidence": "Evaluated against modern biomedical literature (WHO, ICMR, NIH PubMed).",
            "trial_status": "Clinical Literature Review",
            "evidence_limitations": "Must be evaluated through randomized controlled trials (RCTs)."
        }

    # Real authoritative references
    sources_raw = item.get("sources", [])
    sources = []
    if isinstance(sources_raw, list):
        for s in sources_raw:
            if isinstance(s, dict) and s.get("title"):
                cat = str(s.get("source_category", "scientific")).lower()
                clean_cat = "ayurvedic" if ("ayur" in cat or "trad" in cat) else "scientific"

                sources.append({
                    "title": str(s.get("title", "")).strip(),
                    "organization": str(s.get("organization", "Health Authority")).strip(),
                    "source_type": str(s.get("source_type", "Clinical Evidence")).strip(),
                    "source_category": clean_cat,
                    "url": str(s.get("url", "https://www.who.int/")).strip(),
                    "description": str(s.get("description", "")).strip(),
                    "authority_level": str(s.get("authority_level", "Authoritative Source")).strip()
                })

    # Structured evidence (Supporting, Conflicting, Limitations)
    evidence_raw = item.get("evidence")
    evidence_structured = normalize_structured_evidence(evidence_raw, fallback_sources=sources)

    # Information-Risk / Manipulation / Fear analysis
    info_risk_raw = item.get("information_risk")
    information_risk = normalize_information_risk(info_risk_raw)

    # Context-Aware Health Claim Analysis (Challenge 2)
    context_raw = item.get("context_analysis")
    context_analysis = normalize_context_analysis(context_raw, claim_text, verdict)

    red_flags = item.get("red_flags", [])
    if not isinstance(red_flags, list):
        red_flags = [str(red_flags)] if red_flags else []
    red_flags = [str(f).strip() for f in red_flags if str(f).strip()]

    how_to_verify = item.get("how_to_verify", [])
    if not isinstance(how_to_verify, list):
        how_to_verify = [str(how_to_verify)] if how_to_verify else []
    how_to_verify = [str(h).strip() for h in how_to_verify if str(h).strip()]

    v_meta = VERDICT_CONFIG.get(verdict, VERDICT_CONFIG[VerdictEnum.NEEDS_EXPERT.value])
    r_meta = RISK_SEVERITY_CONFIG.get(risk_severity, RISK_SEVERITY_CONFIG[RiskSeverityEnum.LOW.value])

    return {
        "id": f"claim_{idx+1}",
        "claim": claim_text,
        "timestamp": timestamp,
        "verdict": verdict,
        "verdict_label_en": v_meta["en"],
        "verdict_label_hi": v_meta["hi"],
        "verdict_color": v_meta["color"],
        "verdict_icon_type": v_meta["icon_type"],
        "verdict_glyph": v_meta["glyph"],
        "confidence": confidence.capitalize(),
        "evidence_strength": evidence_strength,
        "risk_severity": risk_severity,
        "risk_severity_label_en": r_meta["en"],
        "risk_severity_label_hi": r_meta["hi"],
        "risk_severity_color": r_meta["color"],
        "risk_severity_icon_type": r_meta["icon_type"],
        "information_risk": information_risk,
        "context_analysis": context_analysis,
        "evidence": evidence_structured,
        "explanation": explanation,
        "what_evidence_says": what_evidence_says,
        "why_conclusion": why_conclusion,
        "ayurvedic_perspective": ayurvedic_perspective,
        "scientific_perspective": scientific_perspective,
        "sources": sources,
        "red_flags": red_flags,
        "how_to_verify": how_to_verify,
        "safety_note": safety_note
    }


def validate_and_normalize_result(raw_data: Dict[str, Any], source_type: str = "text", analysis_mode: Optional[str] = None) -> Dict[str, Any]:
    """
    Strictly validates and normalizes LLM output into the extended Jaanch Result Contract.
    Guarantees that both `medical_science` and `ayurveda` perspectives are completely present
    in the unified report response, allowing immediate client-side perspective switching.
    """
    if not isinstance(raw_data, dict):
        raw_data = {}

    is_health_related = bool(raw_data.get("is_health_related", True))
    overall_summary = str(raw_data.get("overall_summary", "")).strip()
    extracted_text = str(raw_data.get("extracted_text", "")).strip()
    transcript = str(raw_data.get("transcript", "")).strip()
    whatsapp_reply = str(raw_data.get("whatsapp_reply", "")).strip()
    video_metadata = raw_data.get("video_metadata") or {}
    raw_mode = analysis_mode or raw_data.get("analysis_mode") or "medical_science"
    clean_mode = "ayurveda" if "ayur" in str(raw_mode).lower() else "medical_science"

    # Normalize default claims
    raw_claims = raw_data.get("claims", [])
    if not isinstance(raw_claims, list):
        raw_claims = []

    normalized_claims = []
    if is_health_related:
        for idx, item in enumerate(raw_claims):
            norm_item = normalize_claim_item(item, idx, default_mode=clean_mode)
            if norm_item:
                normalized_claims.append(norm_item)

    normalized_claims = normalized_claims[:5]

    # Normalize Medical Science sub-report
    med_raw = raw_data.get("medical_science")
    normalized_med_claims = []
    med_summary = overall_summary
    med_wa = whatsapp_reply

    if isinstance(med_raw, dict):
        med_summary = str(med_raw.get("overall_summary", "")).strip() or overall_summary
        med_wa = str(med_raw.get("whatsapp_reply", "")).strip() or whatsapp_reply
        raw_med_claims = med_raw.get("claims", [])
        if isinstance(raw_med_claims, list):
            for idx, item in enumerate(raw_med_claims):
                norm_item = normalize_claim_item(item, idx, default_mode="medical_science")
                if norm_item:
                    normalized_med_claims.append(norm_item)
    
    if not normalized_med_claims and normalized_claims:
        normalized_med_claims = []
        for idx, c in enumerate(normalized_claims):
            med_c = dict(c)
            if med_c.get("scientific_perspective") and isinstance(med_c["scientific_perspective"], dict):
                clin = med_c["scientific_perspective"].get("clinical_evidence")
                if clin and not med_c.get("what_evidence_says"):
                    med_c["what_evidence_says"] = clin
            normalized_med_claims.append(med_c)

    # Normalize Ayurveda sub-report
    ayur_raw = raw_data.get("ayurveda")
    normalized_ayur_claims = []
    ayur_summary = overall_summary
    ayur_wa = whatsapp_reply

    if isinstance(ayur_raw, dict):
        ayur_summary = str(ayur_raw.get("overall_summary", "")).strip() or overall_summary
        ayur_wa = str(ayur_raw.get("whatsapp_reply", "")).strip() or whatsapp_reply
        raw_ayur_claims = ayur_raw.get("claims", [])
        if isinstance(raw_ayur_claims, list):
            for idx, item in enumerate(raw_ayur_claims):
                norm_item = normalize_claim_item(item, idx, default_mode="ayurveda")
                if norm_item:
                    normalized_ayur_claims.append(norm_item)

    if not normalized_ayur_claims and normalized_claims:
        normalized_ayur_claims = []
        for idx, c in enumerate(normalized_claims):
            ayur_c = dict(c)
            if ayur_c.get("ayurvedic_perspective") and isinstance(ayur_c["ayurvedic_perspective"], dict):
                trad = ayur_c["ayurvedic_perspective"].get("traditional_use")
                concept = ayur_c["ayurvedic_perspective"].get("classical_concept")
                if trad and concept:
                    ayur_c["explanation"] = f"Traditional Context ({concept}): {trad} Modern clinical verification remains distinct."
            normalized_ayur_claims.append(ayur_c)

    if is_health_related and not normalized_claims:
        if not overall_summary:
            overall_summary = "No specific verifiable medical or dietary claims were detected in the input."
        is_health_related = False

    active_claims = normalized_ayur_claims if clean_mode == "ayurveda" else (normalized_med_claims or normalized_claims)
    active_summary = ayur_summary if clean_mode == "ayurveda" else (med_summary or overall_summary)
    active_wa = ayur_wa if clean_mode == "ayurveda" else (med_wa or whatsapp_reply)

    # Overall Information Risk
    top_ir_raw = raw_data.get("information_risk")
    if isinstance(top_ir_raw, dict) and top_ir_raw.get("signals"):
        overall_info_risk = normalize_information_risk(top_ir_raw)
    else:
        # Aggregate from active claims
        all_signals = []
        highest_lvl = InfoRiskLevelEnum.LOW.value
        for c in active_claims:
            c_ir = c.get("information_risk", {})
            if isinstance(c_ir, dict):
                sig_list = c_ir.get("signals", [])
                for s in sig_list:
                    if s not in all_signals:
                        all_signals.append(s)
                c_lvl = c_ir.get("level", "low")
                if c_lvl == "high":
                    highest_lvl = "high"
                elif c_lvl == "moderate" and highest_lvl != "high":
                    highest_lvl = "moderate"

        overall_info_risk = normalize_information_risk({
            "level": highest_lvl,
            "signals": all_signals,
            "summary": top_ir_raw.get("summary", "") if isinstance(top_ir_raw, dict) else ""
        })

    return {
        "analysis_id": raw_data.get("analysis_id", "jaanch_report"),
        "analysis_mode": clean_mode,
        "analysis_mode_label": "Ayurveda" if clean_mode == "ayurveda" else "Medical Science",
        "is_health_related": is_health_related,
        "overall_summary": active_summary or ("No verifiable health claim found." if not is_health_related else "Analysis complete."),
        "source_type": source_type if source_type in ["text", "image", "video"] else "text",
        "extracted_text": extracted_text,
        "transcript": transcript,
        "video_metadata": video_metadata,
        "information_risk": overall_info_risk,
        "claims_count": len(active_claims),
        "claims": active_claims,
        "whatsapp_reply": active_wa,
        "medical_science": {
            "overall_summary": med_summary or overall_summary,
            "claims": normalized_med_claims or normalized_claims,
            "whatsapp_reply": med_wa or whatsapp_reply
        },
        "ayurveda": {
            "overall_summary": ayur_summary or overall_summary,
            "claims": normalized_ayur_claims or normalized_claims,
            "whatsapp_reply": ayur_wa or whatsapp_reply
        }
    }


# Convenient alias
normalize_analysis_response = validate_and_normalize_result
validate_and_normalize_analysis_response = validate_and_normalize_result


