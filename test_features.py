"""
Jaanch Feature Verification Test Suite
"""
import unittest
import json
from backend.app import app
from backend.schemas import validate_and_normalize_result
from backend.prompts import (
    build_text_analysis_prompt,
    build_video_analysis_prompt,
    build_report_translation_prompt
)

class TestJaanchNewFeatures(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_routes_exist(self):
        # 1. Index route
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)

        # 2. Evidence page route
        res = self.client.get("/evidence")
        self.assertEqual(res.status_code, 200)

        # 3. Health check
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)

        # 4. Preset samples
        res = self.client.get("/api/samples")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn("samples", data)

    def test_schema_normalization_medical_science(self):
        sample_output = {
            "is_health_related": True,
            "overall_summary": "Garlic does not dissolve arterial plaque in 3 days.",
            "source_type": "text",
            "analysis_mode": "medical_science",
            "claims": [
                {
                    "claim": "Garlic and lemon juice cure heart blockage in 3 days",
                    "verdict": "misleading",
                    "confidence": "high",
                    "risk_severity": "critical",
                    "evidence_strength": "Insufficient",
                    "explanation": "No clinical evidence supports plaque dissolution with garlic juice.",
                    "why_conclusion": {
                        "assertion": "Garlic juice reverses arterial blockage in 3 days",
                        "evidence_considered": "Human cardiovascular trials and AHA guidelines",
                        "key_factor": "Lack of physiological mechanism for rapid plaque dissolution",
                        "summary": "Assigned misleading due to potential delay of essential cardiac care"
                    },
                    "sources": [
                        {
                            "title": "American Heart Association Cardiovascular Guidelines",
                            "organization": "AHA / WHO",
                            "source_type": "Clinical Guideline",
                            "url": "https://www.who.int/",
                            "description": "Evidence on atherosclerosis management",
                            "authority_level": "Highly Authoritative"
                        }
                    ],
                    "red_flags": ["Conspiracy framing against doctors", "Guaranteed 3-day timeline"],
                    "how_to_verify": ["Consult a cardiologist", "Check WHO/AHA guidelines"],
                    "safety_note": "Do not stop prescribed cardiac medication."
                }
            ],
            "whatsapp_reply": "Hello, this claim is misleading and medically dangerous."
        }

        normalized = validate_and_normalize_result(sample_output, source_type="text")
        self.assertEqual(normalized["analysis_mode"], "medical_science")
        self.assertEqual(len(normalized["claims"]), 1)
        c0 = normalized["claims"][0]
        self.assertEqual(c0["verdict"], "misleading")
        self.assertEqual(c0["verdict_label_en"], "Misleading")
        self.assertEqual(c0["evidence_strength"], "Insufficient")
        self.assertEqual(c0["confidence"], "High")
        self.assertEqual(c0["risk_severity"], "critical")
        self.assertIn("assertion", c0["why_conclusion"])
        self.assertEqual(len(c0["sources"]), 1)
        self.assertEqual(c0["sources"][0]["organization"], "AHA / WHO")

    def test_schema_normalization_ayurveda_mode(self):
        sample_ayurveda_output = {
            "is_health_related": True,
            "overall_summary": "Ashwagandha has classical Rasayana documentation for stress adaptogen support, but thyroid cure claims lack clinical proof.",
            "source_type": "text",
            "analysis_mode": "ayurveda",
            "claims": [
                {
                    "claim": "Ashwagandha cures thyroid disease in 5 days",
                    "verdict": "unsupported",
                    "confidence": "high",
                    "risk_severity": "moderate",
                    "evidence_strength": "Limited",
                    "explanation": "While Ashwagandha is recognized in traditional Ayurvedic texts as an adaptogen, there is no evidence it cures thyroid disease in 5 days.",
                    "why_conclusion": {
                        "assertion": "Permanent thyroid cure in 5 days",
                        "evidence_considered": "Classical Ayurvedic Rasayana texts and modern endocrine trials",
                        "key_factor": "Exaggerated timeline conflicting with classical and modern knowledge",
                        "summary": "Assigned unsupported because traditional use does not substantiate a 5-day disease cure"
                    },
                    "sources": [
                        {
                            "title": "Ayurvedic Pharmacopoeia of India / Ministry of AYUSH",
                            "organization": "Ministry of AYUSH",
                            "source_type": "Traditional Health Pharmacopoeia",
                            "url": "https://ayush.gov.in/",
                            "description": "Standardized monographs on Withania somnifera (Ashwagandha)",
                            "authority_level": "Government Source"
                        }
                    ],
                    "red_flags": ["Miracle 5-day timeline", "Absolute cure guarantee"],
                    "how_to_verify": ["Consult an endocrinologist and registered Ayurvedic practitioner"],
                    "safety_note": "Do not replace thyroid hormone replacement therapy without clinical consultation."
                }
            ],
            "whatsapp_reply": "Namaste, traditional texts recognize Ashwagandha for stress support, but thyroid cure in 5 days is unverified."
        }

        normalized = validate_and_normalize_result(sample_ayurveda_output, source_type="text")
        self.assertEqual(normalized["analysis_mode"], "ayurveda")
        c0 = normalized["claims"][0]
        self.assertEqual(c0["evidence_strength"], "Limited")
        self.assertEqual(c0["verdict"], "unsupported")
        self.assertEqual(c0["verdict_label_en"], "Unsupported")

    def test_video_analysis_schema(self):
        sample_video_output = {
            "is_health_related": True,
            "overall_summary": "Video presents an unverified weight loss smoothie claim.",
            "source_type": "video",
            "analysis_mode": "medical_science",
            "transcript": "Drink this green smoothie every morning and lose 10 kg in 3 days without exercise.",
            "extracted_text": "LOSE 10KG IN 3 DAYS! NO DIET NO EXERCISE",
            "video_metadata": {
                "detected_claims_count": 1
            },
            "claims": [
                {
                    "claim": "Green smoothie burns 10kg fat in 3 days without diet or exercise",
                    "timestamp": "00:08",
                    "verdict": "misleading",
                    "confidence": "high",
                    "risk_severity": "moderate",
                    "evidence_strength": "Insufficient",
                    "explanation": "Rapid loss of 10kg in 3 days is physiologically impossible and medically unsafe.",
                    "why_conclusion": {
                        "assertion": "Extreme fat loss in 3 days",
                        "evidence_considered": "Metabolic and dietary clinical guidelines",
                        "key_factor": "Defies human energy expenditure physics",
                        "summary": "Misleading metabolic claim"
                    },
                    "sources": [
                        {
                            "title": "WHO Healthy Diet & Weight Management Factsheet",
                            "organization": "World Health Organization (WHO)",
                            "source_type": "Public Health Guideline",
                            "url": "https://www.who.int/news-room/fact-sheets/detail/healthy-diet",
                            "description": "Sustainable weight management recommendations",
                            "authority_level": "Highly Authoritative"
                        }
                    ],
                    "red_flags": ["Extreme rapid weight loss guarantee", "No exercise required claim"],
                    "how_to_verify": ["Check clinical dietary recommendations"],
                    "safety_note": "Crash diets can cause electrolyte imbalance and dehydration."
                }
            ],
            "whatsapp_reply": "This video's 3-day weight loss claim is factually misleading."
        }

        normalized = validate_and_normalize_result(sample_video_output, source_type="video")
        self.assertEqual(normalized["source_type"], "video")
        self.assertEqual(normalized["transcript"], sample_video_output["transcript"])
        self.assertEqual(normalized["claims"][0]["timestamp"], "00:08")

    def test_dual_perspective_unified_contract(self):
        sample_dual_output = {
            "is_health_related": True,
            "overall_summary": "Ashwagandha provides traditional adaptogenic tonic benefits, but modern trials show specific cortisol modulation rather than instant anxiety cures.",
            "source_type": "text",
            "analysis_mode": "ayurveda",
            "claims": [
                {
                    "claim": "Ashwagandha root powder eliminates clinical anxiety and cures thyroid disease",
                    "verdict": "mixed",
                    "confidence": "high",
                    "risk_severity": "moderate",
                    "evidence_strength": "Moderate",
                    "explanation": "Classical texts document Rasayana tonic properties. Clinical trials support moderate cortisol reduction.",
                    "ayurvedic_perspective": {
                        "traditional_use": "Documented in Charaka Samhita as Rasayana and Balya herb.",
                        "classical_concept": "Rasayana & Dravya Guna",
                        "traditional_consensus": "Traditional adaptogen for stamina and mental fatigue."
                    },
                    "scientific_perspective": {
                        "clinical_evidence": "Randomized double-blind placebo trials show modest cortisol reduction.",
                        "trial_status": "Human RCTs for stress/anxiety; preliminary for thyroid.",
                        "evidence_limitations": "Does not permanently eliminate clinical anxiety or cure thyroid disease."
                    },
                    "sources": [
                        {
                            "title": "Ayurvedic Pharmacopoeia of India",
                            "organization": "Ministry of AYUSH",
                            "source_type": "Traditional Pharmacopoeia",
                            "source_category": "ayurvedic",
                            "url": "https://ayush.gov.in/",
                            "description": "Standardized monographs on Withania somnifera"
                        },
                        {
                            "title": "Efficacy of Ashwagandha in Adult Stress: An RCT",
                            "organization": "NIH PubMed / ICMR",
                            "source_type": "Peer-Reviewed RCT",
                            "source_category": "scientific",
                            "url": "https://pubmed.ncbi.nlm.nih.gov/",
                            "description": "60-day randomized controlled trial on serum cortisol"
                        }
                    ],
                    "red_flags": ["Absolute cure claim"],
                    "how_to_verify": ["Check AYUSH and PubMed clinical trial databases"],
                    "safety_note": "Do not discontinue prescribed thyroid medication."
                }
            ],
            "medical_science": {
                "overall_summary": "Modern medical evidence supports mild cortisol reduction from Ashwagandha in small trials, but permanent anxiety/thyroid cure claims are clinically unsupported.",
                "whatsapp_reply": "Clinical trials show modest stress reduction from Ashwagandha, but it cannot cure thyroid disease or replace psychiatric medication.",
                "claims": [
                    {
                        "claim": "Ashwagandha root powder eliminates clinical anxiety and cures thyroid disease",
                        "verdict": "mixed",
                        "confidence": "high",
                        "risk_severity": "moderate",
                        "evidence_strength": "Moderate",
                        "explanation": "Human trials indicate modest adaptogenic effects on salivary cortisol, but evidence is insufficient for full disease eradication."
                    }
                ]
            },
            "ayurveda": {
                "overall_summary": "Classical Ayurveda categorizes Ashwagandha as a Medhya Rasayana and Balya tonic for holistic balance, but 5-day disease eradication is not supported in classical texts.",
                "whatsapp_reply": "Classical Ayurvedic texts value Ashwagandha as a restorative tonic, but caution that it is not an instant cure for organic illnesses.",
                "claims": [
                    {
                        "claim": "Ashwagandha root powder eliminates clinical anxiety and cures thyroid disease",
                        "verdict": "well_supported",
                        "confidence": "high",
                        "risk_severity": "low",
                        "evidence_strength": "Strong",
                        "explanation": "Classical Dravya Guna and Charaka Samhita recognize Withania somnifera for Rasayana and Vata-Kapha pacification."
                    }
                ]
            },
            "whatsapp_reply": "Namaste, Ashwagandha is an authentic classical tonic, but modern medical supervision is essential for anxiety and thyroid management."
        }

        normalized = validate_and_normalize_result(sample_dual_output, source_type="text", analysis_mode="ayurveda")
        
        # 1. Top level validation
        self.assertEqual(normalized["analysis_mode"], "ayurveda")
        self.assertIn("medical_science", normalized)
        self.assertIn("ayurveda", normalized)

        # 2. Both sub-reports are non-null and structured
        med = normalized["medical_science"]
        ayur = normalized["ayurveda"]
        self.assertTrue(len(med["claims"]) > 0)
        self.assertTrue(len(ayur["claims"]) > 0)
        self.assertIn("overall_summary", med)
        self.assertIn("overall_summary", ayur)
        self.assertIn("whatsapp_reply", med)
        self.assertIn("whatsapp_reply", ayur)

        # 3. Mode content is genuinely distinct
        self.assertNotEqual(med["overall_summary"], ayur["overall_summary"])
        self.assertNotEqual(med["whatsapp_reply"], ayur["whatsapp_reply"])

        # 4. Safe object perspectives
        c0 = normalized["claims"][0]
        self.assertIsInstance(c0["ayurvedic_perspective"], dict)
        self.assertIsInstance(c0["scientific_perspective"], dict)
        self.assertIn("traditional_use", c0["ayurvedic_perspective"])
        self.assertIn("clinical_evidence", c0["scientific_perspective"])

if __name__ == "__main__":
    unittest.main()

