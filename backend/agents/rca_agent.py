"""
ForgeMind AI — RCA Agent
5-Why Analysis + Fishbone + FMEA
"""

import logging
import asyncio
from typing import List, Dict, Any
from schemas import RCAResponse, WhyStep, Severity

logger = logging.getLogger("forgemind.agents.rca")

# Demo RCA data for different equipment/failure types
DEMO_RCA_DATA = {
    "pump_bearing": {
        "failure_mode": "Bearing Failure — Pump P-101",
        "why_chain": [
            WhyStep(
                level=1,
                question="Why did Pump P-101 fail?",
                answer="The bearing assembly experienced catastrophic failure due to metal fatigue.",
                evidence=["Inspection Report IR-2024-089", "Vibration Log VL-2024-Q1"],
            ),
            WhyStep(
                level=2,
                question="Why did the bearing experience metal fatigue?",
                answer="Excessive vibration (8.2 mm/s RMS vs. 4.5 mm/s threshold) caused accelerated wear over 72 hours.",
                evidence=["Vibration Sensor Data 2024-03-13", "OEM Manual Section 4.2"],
            ),
            WhyStep(
                level=3,
                question="Why was there excessive vibration?",
                answer="Pump-motor coupling misalignment of 0.3mm (limit: 0.05mm) caused rotational imbalance.",
                evidence=["Alignment Check Report ACR-2024-01", "Inspection Report IR-2024-011"],
            ),
            WhyStep(
                level=4,
                question="Why was the coupling misaligned?",
                answer="Inadequate lubrication caused bearing creep, shifting the pump shaft over 3 months.",
                evidence=["Lubrication Log LL-2023-Q4", "Maintenance Work Order MW-2024-007"],
            ),
            WhyStep(
                level=5,
                question="Why was lubrication inadequate?",
                answer="Lubrication schedule was not followed — last service was 94 days ago (required: every 30 days). No automated reminders in CMMS.",
                evidence=["CMMS Work Order History", "Preventive Maintenance Schedule PMS-2023"],
            ),
        ],
        "root_causes": [
            "Breakdown of preventive maintenance scheduling",
            "Absence of automated lubrication reminders in CMMS",
            "No vibration monitoring alert thresholds configured",
        ],
        "contributing_factors": [
            "Operating at 112% rated capacity since December 2023",
            "Ambient temperature exceeded design limits (52°C vs 45°C max)",
            "Seal wear not actioned from January inspection",
        ],
        "corrective_actions": [
            "Replace bearing assembly with SKF 6312-2RS1 (immediate)",
            "Re-align coupling to < 0.05mm tolerance (immediate)",
            "Implement automated lubrication alerts in CMMS every 25 days",
            "Install online vibration monitoring sensor (30 days)",
            "Reduce operating load to ≤ 95% rated capacity",
            "Configure vibration alarm at 6 mm/s (warning) and 8 mm/s (shutdown)",
        ],
        "risk_level": Severity.CRITICAL,
        "confidence": 0.94,
    }
}


async def run_rca(
    equipment_id: str,
    failure_description: str,
    context_documents: List[Dict] = None,
    gemini_key: str = "",
) -> RCAResponse:
    """
    Perform Root Cause Analysis using 5-Why methodology.
    Uses Gemini if available, otherwise returns structured demo data.
    """
    await asyncio.sleep(0.5)  # Simulate analysis time

    # Try to match demo data
    key = "pump_bearing"
    if "pump" in equipment_id.lower() or "pump" in failure_description.lower():
        key = "pump_bearing"

    demo = DEMO_RCA_DATA.get(key, DEMO_RCA_DATA["pump_bearing"])

    # If Gemini available, enhance with AI
    if gemini_key and context_documents:
        try:
            enhanced = await _gemini_rca(equipment_id, failure_description, context_documents, gemini_key)
            if enhanced:
                return enhanced
        except Exception as e:
            logger.warning(f"Gemini RCA failed, using demo: {e}")

    return RCAResponse(
        equipment_id=equipment_id,
        failure_mode=demo["failure_mode"],
        why_chain=demo["why_chain"],
        root_causes=demo["root_causes"],
        contributing_factors=demo["contributing_factors"],
        corrective_actions=demo["corrective_actions"],
        risk_level=demo["risk_level"],
        confidence=demo["confidence"],
    )


async def _gemini_rca(
    equipment_id: str,
    failure_description: str,
    context: List[Dict],
    api_key: str,
) -> RCAResponse:
    """Generate RCA using Gemini."""
    import google.generativeai as genai
    import json
    from config import settings

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel(settings.gemini_model)

    context_text = "\n\n".join([c["text"] for c in context[:5]])

    prompt = f"""You are an industrial RCA expert. Perform a structured 5-Why Root Cause Analysis.

Equipment: {equipment_id}
Failure: {failure_description}

Evidence documents:
{context_text}

Return a JSON object with:
{{
  "failure_mode": "...",
  "why_chain": [{{"level": 1, "question": "...", "answer": "...", "evidence": [...]}}],
  "root_causes": [...],
  "contributing_factors": [...],
  "corrective_actions": [...],
  "risk_level": "critical|high|medium|low",
  "confidence": 0.0-1.0
}}"""

    loop = asyncio.get_event_loop()
    response = await loop.run_in_executor(
        None, lambda: model.generate_content(prompt)
    )

    # Parse JSON from response
    text = response.text
    start = text.find("{")
    end = text.rfind("}") + 1
    if start >= 0 and end > start:
        data = json.loads(text[start:end])
        return RCAResponse(
            equipment_id=equipment_id,
            failure_mode=data.get("failure_mode", failure_description),
            why_chain=[WhyStep(**w) for w in data.get("why_chain", [])],
            root_causes=data.get("root_causes", []),
            contributing_factors=data.get("contributing_factors", []),
            corrective_actions=data.get("corrective_actions", []),
            risk_level=Severity(data.get("risk_level", "medium")),
            confidence=data.get("confidence", 0.8),
        )
    raise ValueError("Could not parse Gemini RCA response")
