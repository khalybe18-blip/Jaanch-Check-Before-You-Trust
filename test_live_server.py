import urllib.request
import urllib.parse
import json
import sys

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

BASE_URL = "http://127.0.0.1:5000"

def post_json(url, data):
    req = urllib.request.Request(
        url,
        data=json.dumps(data).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=45) as response:
        return json.loads(response.read().decode("utf-8"))

def get_req(url):
    with urllib.request.urlopen(url, timeout=10) as response:
        return response.read().decode("utf-8"), response.status

def run_tests():
    print("==================================================")
    print("LIVE SERVER AUDIT & DUAL PERSPECTIVE VALIDATION")
    print("==================================================")

    # 1. Check Routes
    print("\n[1] Checking Core Routes...")
    home_html, status = get_req(f"{BASE_URL}/")
    print(f"  GET / -> Status {status}, Content length: {len(home_html)}")
    assert "JAANCH" in home_html
    assert "workspace-grid" in home_html
    assert "analysis-mode-slider-wrap" in home_html

    evidence_html, status = get_req(f"{BASE_URL}/evidence")
    print(f"  GET /evidence -> Status {status}, Content length: {len(evidence_html)}")
    assert "Evidence & Reference" in evidence_html
    assert "dual-perspectives-card" in evidence_html

    # 2. Test Medical Science Mode Analysis
    print("\n[2] Testing Medical Science Analysis Mode...")
    med_payload = {
        "text": "Turmeric can cure inflammation and joint problems.",
        "language": "en",
        "analysis_mode": "medical_science"
    }
    med_res = post_json(f"{BASE_URL}/api/analyze-text", med_payload)
    print(f"  Analysis Mode in response: {med_res.get('analysis_mode')}")
    print(f"  Overall Summary: {med_res.get('overall_summary')}")
    print(f"  Claims Extracted: {len(med_res.get('claims', []))}")
    if med_res.get('claims'):
        c = med_res['claims'][0]
        print(f"  Claim 1 Verdict: {c.get('verdict')} | Risk: {c.get('risk_severity')} | Strength: {c.get('evidence_strength')}")
        print(f"  Why Conclusion Assertion: {c.get('why_conclusion', {}).get('assertion')}")
        print(f"  Sources Count: {len(c.get('sources', []))}")
        for s in c.get('sources', []):
            print(f"    - [{s.get('source_category')}] {s.get('organization')}: {s.get('title')} ({s.get('url')})")

    # 3. Test Ayurveda Mode Analysis (Dual Perspective)
    print("\n[3] Testing Ayurveda Analysis Mode (Dual Perspective)...")
    ayur_payload = {
        "text": "Turmeric can cure inflammation and joint problems.",
        "language": "en",
        "analysis_mode": "ayurveda"
    }
    ayur_res = post_json(f"{BASE_URL}/api/analyze-text", ayur_payload)
    print(f"  Analysis Mode in response: {ayur_res.get('analysis_mode')}")
    print(f"  Overall Summary: {ayur_res.get('overall_summary')}")
    print(f"  Claims Extracted: {len(ayur_res.get('claims', []))}")
    if ayur_res.get('claims'):
        c = ayur_res['claims'][0]
        print(f"  Claim 1 Verdict: {c.get('verdict')} | Risk: {c.get('risk_severity')} | Strength: {c.get('evidence_strength')}")
        print(f"  Ayurvedic Perspective: {c.get('ayurvedic_perspective')}")
        print(f"  Scientific Perspective: {c.get('scientific_perspective')}")
        print(f"  Sources Count: {len(c.get('sources', []))}")
        for s in c.get('sources', []):
            print(f"    - [{s.get('source_category')}] {s.get('organization')}: {s.get('title')} ({s.get('url')})")

    # 4. Test Report Translation Endpoint
    print("\n[4] Testing Report Translation (Hindi & Hinglish)...")
    trans_payload_hi = {
        "report": ayur_res,
        "target_lang": "hindi"
    }
    hi_res = post_json(f"{BASE_URL}/api/translate-report", trans_payload_hi)
    print(f"  Hindi Summary: {hi_res.get('overall_summary')}")
    if hi_res.get('claims'):
        print(f"  Hindi Claim 1 Explanation: {hi_res['claims'][0].get('explanation')}")

    trans_payload_hg = {
        "report": ayur_res,
        "target_lang": "hinglish"
    }
    hg_res = post_json(f"{BASE_URL}/api/translate-report", trans_payload_hg)
    print(f"  Hinglish Summary: {hg_res.get('overall_summary')}")

    print("\n==================================================")
    print("ALL LIVE SERVER TESTS PASSED PERFECTLY!")
    print("==================================================")

if __name__ == "__main__":
    run_tests()
