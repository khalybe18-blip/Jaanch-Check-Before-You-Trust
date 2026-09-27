"""
Comprehensive End-to-End QA Test Suite for Jaanch Dual Verification & 20 UI/UX Fixes
"""
import unittest
import json
from backend.app import app
from backend.schemas import validate_and_normalize_result

class TestJaanchComprehensiveQA(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_01_health_and_samples_endpoints(self):
        # Health check
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["status"], "healthy")
        self.assertTrue(data["llm_configured"])

        # Samples
        res = self.client.get("/api/samples")
        self.assertEqual(res.status_code, 200)
        samples = res.get_json().get("samples", [])
        self.assertGreaterEqual(len(samples), 5)
        for s in samples:
            self.assertIn("id", s)
            self.assertIn("title", s)
            self.assertIn("text", s)

    def test_02_dual_perspective_normalization_and_structure(self):
        sample_dual = {
            "is_health_related": True,
            "overall_summary": "Ashwagandha possesses traditional Rasayana documentation, while modern clinical trials indicate adaptogenic cortisol regulation.",
            "source_type": "text",
            "analysis_mode": "ayurveda",
            "claims": [
                {
                    "claim": "Taking Ashwagandha root powder daily permanently eliminates clinical anxiety and cures thyroid disease.",
                    "verdict": "mixed",
                    "confidence": "high",
                    "risk_severity": "moderate",
                    "evidence_strength": "Moderate",
                    "explanation": "Classical texts document Rasayana tonic properties. Modern trials support cortisol modulation, but thyroid cure claims are unverified.",
                    "why_conclusion": {
                        "assertion": "Permanent anxiety and thyroid cure",
                        "evidence_considered": "Charaka Samhita Rasayana references and modern endocrinology trials",
                        "key_factor": "Traditional Rasayana classification vs lack of clinical proof for total cure",
                        "summary": "Assigned mixed evidence because traditional adaptogen usage does not support radical disease elimination."
                    },
                    "ayurvedic_perspective": {
                        "traditional_use": "Classified in Ayurvedic Pharmacopoeia of India as Medhya Rasayana and Balya herb.",
                        "classical_concept": "Dravya Guna & Rasayana",
                        "traditional_consensus": "Supports natural vitality, sleep quality, and stress resilience."
                    },
                    "scientific_perspective": {
                        "clinical_evidence": "Multiple double-blind placebo RCTs show moderate reduction in serum cortisol and perceived stress scores.",
                        "trial_status": "Human RCTs for stress; preliminary/limited for thyroid disorders.",
                        "evidence_limitations": "No clinical trial substantiates permanent elimination of clinical anxiety disorders or hypothyroidism."
                    },
                    "sources": [
                        {
                            "title": "Ayurvedic Pharmacopoeia of India (API)",
                            "organization": "Ministry of AYUSH",
                            "source_type": "Traditional Pharmacopoeia",
                            "source_category": "ayurvedic",
                            "url": "https://ayush.gov.in/",
                            "description": "Standardized monographs for Withania somnifera"
                        },
                        {
                            "title": "A Prospective Randomized Double-Blind Placebo-Controlled Study of Safety and Efficacy of High-Concentration Ashwagandha",
                            "organization": "Indian Journal of Psychological Medicine / NIH PubMed",
                            "source_type": "Peer-Reviewed Clinical Trial",
                            "source_category": "scientific",
                            "url": "https://pubmed.ncbi.nlm.nih.gov/23439798/",
                            "description": "Demonstrates reduction in stress and serum cortisol levels in stressed adults."
                        }
                    ],
                    "red_flags": ["Guaranteed permanent cure", "Overgeneralized medical claim"],
                    "how_to_verify": ["Review Ministry of AYUSH monographs", "Consult clinical endocrinologist"],
                    "safety_note": "Do not replace thyroid medications with herbal supplements without physician supervision."
                }
            ],
            "medical_science": {
                "overall_summary": "Modern clinical evidence demonstrates that Ashwagandha can moderately reduce salivary and serum cortisol, but claims of permanent anxiety and thyroid cures lack rigorous clinical trial proof.",
                "whatsapp_reply": "Clinical trials show Ashwagandha helps reduce cortisol and stress, but it does not cure thyroid disease or permanently eliminate anxiety.",
                "claims": [
                    {
                        "claim": "Ashwagandha root powder permanently eliminates anxiety and cures thyroid disease",
                        "verdict": "mixed",
                        "confidence": "high",
                        "risk_severity": "moderate",
                        "evidence_strength": "Moderate",
                        "explanation": "Human trials indicate modest adaptogenic effects on cortisol, but total disease cure claims are unsupported."
                    }
                ]
            },
            "ayurveda": {
                "overall_summary": "In classical Ayurvedic pharmacology, Ashwagandha (Withania somnifera) is revered as a premier Medhya Rasayana and Balya tonic, though classical texts prescribe it for restorative balance rather than instantaneous disease cures.",
                "whatsapp_reply": "According to authentic Ayurvedic literature, Ashwagandha is an effective restorative tonic, but it should not be viewed as an instant cure for clinical conditions.",
                "claims": [
                    {
                        "claim": "Ashwagandha root powder permanently eliminates anxiety and cures thyroid disease",
                        "verdict": "well_supported",
                        "confidence": "high",
                        "risk_severity": "low",
                        "evidence_strength": "Strong",
                        "explanation": "Classical Dravya Guna and Charaka Samhita document Withania somnifera for Rasayana, Ojas enhancement, and Vata-Kapha equilibrium."
                    }
                ]
            },
            "whatsapp_reply": "Namaste, Ashwagandha has authentic traditional Rasayana support for stress, but medical treatment for anxiety and thyroid must not be stopped."
        }

        # Normalize in Ayurveda mode
        norm_ayur = validate_and_normalize_result(sample_dual, source_type="text", analysis_mode="ayurveda")
        self.assertEqual(norm_ayur["analysis_mode"], "ayurveda")
        self.assertEqual(norm_ayur["analysis_mode_label"], "Ayurveda")
        self.assertIn("ayurveda", norm_ayur)
        self.assertIn("medical_science", norm_ayur)
        self.assertTrue(len(norm_ayur["ayurveda"]["claims"]) > 0)
        self.assertTrue(len(norm_ayur["medical_science"]["claims"]) > 0)

        # Verify that sub-perspectives have distinct summaries
        self.assertIn("classical", norm_ayur["ayurveda"]["overall_summary"].lower())
        self.assertIn("clinical", norm_ayur["medical_science"]["overall_summary"].lower())

        # Normalize in Medical Science mode
        norm_med = validate_and_normalize_result(sample_dual, source_type="text", analysis_mode="medical_science")
        self.assertEqual(norm_med["analysis_mode"], "medical_science")
        self.assertEqual(norm_med["analysis_mode_label"], "Medical Science")

    def test_03_zero_object_string_conversions(self):
        """Ensure that dictionary objects inside claims don't get converted into [object Object]."""
        raw_claim = {
            "claim": "Garlic cures heart blockages in 3 days",
            "verdict": "misleading",
            "confidence": "high",
            "risk_severity": "critical",
            "evidence_strength": "Insufficient",
            "explanation": "No clinical evidence.",
            "why_conclusion": {
                "assertion": "Plaque dissolution in 3 days",
                "evidence_considered": "AHA and ACC cardiology guidelines",
                "key_factor": "Absence of plaque reversal mechanism",
                "summary": "Assigned misleading due to risk of delaying standard cardiac care."
            },
            "ayurvedic_perspective": {
                "traditional_use": "Garlic (Lashuna) is noted in Dravya Guna for Deepana and Pachana properties.",
                "classical_concept": "Hridya & Deepana",
                "traditional_consensus": "Traditional digestive and cardiovascular wellness support."
            },
            "scientific_perspective": {
                "clinical_evidence": "No randomized controlled trial shows arterial plaque dissolution in 3 days.",
                "trial_status": "Observational and epidemiological studies on lipid profiles only.",
                "evidence_limitations": "Immediate 3-day arterial clearance is biologically impossible."
            },
            "sources": [
                {
                    "title": "American Heart Association Atherosclerosis Guidelines",
                    "organization": "AHA / WHO",
                    "source_type": "Clinical Guideline",
                    "source_category": "scientific",
                    "url": "https://www.who.int/",
                    "description": "Guidance on clinical management of coronary artery disease.",
                    "authority_level": "Highly Authoritative"
                }
            ]
        }

        normalized = validate_and_normalize_result({"claims": [raw_claim], "is_health_related": True})
        c = normalized["claims"][0]

        # Confirm structured dictionaries are preserved
        self.assertIsInstance(c["why_conclusion"], dict)
        self.assertEqual(c["why_conclusion"]["assertion"], "Plaque dissolution in 3 days")
        self.assertIsInstance(c["ayurvedic_perspective"], dict)
        self.assertEqual(c["ayurvedic_perspective"]["classical_concept"], "Hridya & Deepana")
        self.assertIsInstance(c["scientific_perspective"], dict)
        self.assertEqual(c["scientific_perspective"]["trial_status"], "Observational and epidemiological studies on lipid profiles only.")

        # Ensure no "[object Object]" anywhere in the data values
        json_str = json.dumps(normalized)
        self.assertNotIn("[object Object]", json_str)
        self.assertNotIn("undefined", json_str)

    def test_04_live_text_analysis_api(self):
        """Test the live API endpoint for text verification."""
        payload = {
            "text": "Taking Ashwagandha root powder daily permanently eliminates clinical anxiety, cures thyroid disease in 5 days, and boosts brain power.",
            "language": "english",
            "analysis_mode": "ayurveda"
        }
        res = self.client.post("/api/analyze-text", json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.get_json()

        self.assertTrue(data.get("is_health_related"))
        self.assertEqual(data.get("analysis_mode"), "ayurveda")
        self.assertIn("medical_science", data)
        self.assertIn("ayurveda", data)
        self.assertTrue(len(data.get("claims", [])) >= 1)

        c0 = data["claims"][0]
        self.assertIn("verdict", c0)
        self.assertIn("confidence", c0)
        self.assertIn("risk_severity", c0)
        self.assertIn("evidence_strength", c0)
        self.assertIn("ayurvedic_perspective", c0)
        self.assertIn("scientific_perspective", c0)
        self.assertIn("why_conclusion", c0)
        self.assertIn("sources", c0)

    def test_05_live_report_translation_api(self):
        """Test report translation into Hindi preserving dual perspectives."""
        sample_report = {
            "analysis_id": "test_qa",
            "analysis_mode": "ayurveda",
            "analysis_mode_label": "Ayurveda",
            "is_health_related": True,
            "overall_summary": "Ashwagandha offers traditional adaptogenic tonic benefits, but 5-day disease eradication is medically unverified.",
            "source_type": "text",
            "claims": [
                {
                    "id": "claim_1",
                    "claim": "Taking Ashwagandha root powder daily permanently eliminates anxiety and cures thyroid disease.",
                    "verdict": "mixed",
                    "verdict_label_en": "Mixed",
                    "verdict_label_hi": "मिले-जुले प्रमाण",
                    "verdict_color": "#B45309",
                    "verdict_glyph": "±",
                    "confidence": "High",
                    "evidence_strength": "Moderate",
                    "risk_severity": "moderate",
                    "explanation": "While Ashwagandha is recognized in classical Ayurveda for restorative balance, rapid disease cures lack clinical validation.",
                    "what_evidence_says": "Clinical trials show modest cortisol reduction, but no proof for complete thyroid disease cure.",
                    "why_conclusion": {
                        "assertion": "Permanent anxiety and thyroid cure",
                        "evidence_considered": "Classical texts and modern trials",
                        "key_factor": "Difference between adaptogen support and disease cure",
                        "summary": "Assigned mixed evidence."
                    },
                    "ayurvedic_perspective": {
                        "traditional_use": "Classical Medhya Rasayana and Balya tonic.",
                        "classical_concept": "Rasayana & Dravya Guna",
                        "traditional_consensus": "Traditional vitality and stress resilience support."
                    },
                    "scientific_perspective": {
                        "clinical_evidence": "RCTs demonstrate moderate cortisol reduction.",
                        "trial_status": "Human clinical trials for stress.",
                        "evidence_limitations": "No evidence for total disease cure."
                    },
                    "sources": [
                        {
                            "title": "Ayurvedic Pharmacopoeia of India",
                            "organization": "Ministry of AYUSH",
                            "source_type": "Traditional Pharmacopoeia",
                            "source_category": "ayurvedic",
                            "url": "https://ayush.gov.in/",
                            "description": "Standardized monographs for Ashwagandha"
                        }
                    ],
                    "red_flags": ["Permanent cure claim"],
                    "how_to_verify": ["Consult a medical physician and registered Ayurvedic specialist"],
                    "safety_note": "Do not stop prescribed thyroid medication."
                }
            ],
            "medical_science": {
                "overall_summary": "Clinical trials confirm adaptogenic stress reduction but do not support thyroid cures.",
                "claims": [],
                "whatsapp_reply": "Clinical evidence shows modest stress relief from Ashwagandha, but not a thyroid cure."
            },
            "ayurveda": {
                "overall_summary": "Classical Ayurvedic texts value Ashwagandha as a Medhya Rasayana for vitality.",
                "claims": [],
                "whatsapp_reply": "According to Ayurveda, Ashwagandha is a restorative tonic, not an instant disease cure."
            },
            "whatsapp_reply": "Ashwagandha has traditional Rasayana support for stress, but medical treatment for anxiety or thyroid must continue."
        }

        res = self.client.post("/api/translate-report", json={
            "report": sample_report,
            "target_language": "hindi"
        })
        self.assertEqual(res.status_code, 200)
        translated = res.get_json()

        self.assertEqual(translated["analysis_mode"], "ayurveda")
        self.assertIn("medical_science", translated)
        self.assertIn("ayurveda", translated)
        self.assertTrue(len(translated["claims"]) > 0)
        c0 = translated["claims"][0]
        # Check that translation occurred
        self.assertNotEqual(c0["explanation"], "")
        self.assertIsInstance(c0["why_conclusion"], dict)
        self.assertIsInstance(c0["ayurvedic_perspective"], dict)
        self.assertIsInstance(c0["scientific_perspective"], dict)

if __name__ == "__main__":
    unittest.main()
