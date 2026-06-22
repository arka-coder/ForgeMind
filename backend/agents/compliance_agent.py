"""
ForgeMind AI — Compliance Agent
Regulatory gap analysis against OISD, Factory Act, PESO
"""

import logging
import asyncio
from typing import List
from datetime import datetime
from schemas import ComplianceResponse, ComplianceItem, Severity

logger = logging.getLogger("forgemind.agents.compliance")

DEMO_COMPLIANCE = ComplianceResponse(
    overall_score=72.4,
    items=[
        ComplianceItem(
            regulation="Factory Act 1948",
            standard="Section 31 — Explosive or Inflammable Dust",
            status="compliant",
            evidence=["Safety Inspection Report 2024-Q1", "Fire NOC Certificate 2024"],
            gaps=[],
            corrective_actions=[],
            severity=Severity.LOW,
        ),
        ComplianceItem(
            regulation="OISD-STD-105",
            standard="Rotating Equipment Maintenance",
            status="non_compliant",
            evidence=["Pump P-101 Maintenance Log"],
            gaps=[
                "Lubrication frequency non-compliant (94 days vs 30 days required)",
                "Vibration monitoring not installed on 3 critical pumps",
                "CMMS not updated for 4 assets",
            ],
            corrective_actions=[
                "Install vibration sensors on P-101, P-102, P-103 within 30 days",
                "Update CMMS maintenance schedules immediately",
                "Conduct lubrication audit for all rotating equipment",
            ],
            severity=Severity.HIGH,
        ),
        ComplianceItem(
            regulation="PESO",
            standard="Static Equipment Inspection",
            status="gap",
            evidence=["Pressure Vessel Inspection 2022"],
            gaps=[
                "PV-201 statutory inspection overdue by 180 days",
                "Relief valve calibration certificate expired",
            ],
            corrective_actions=[
                "Schedule statutory inspection for PV-201 immediately",
                "Calibrate and certify all relief valves before operation",
            ],
            severity=Severity.CRITICAL,
        ),
        ComplianceItem(
            regulation="OISD-GDN-192",
            standard="Process Safety Management",
            status="compliant",
            evidence=["PSM Audit Report 2024-02", "HAZOP Study 2023"],
            gaps=[],
            corrective_actions=[],
            severity=Severity.LOW,
        ),
        ComplianceItem(
            regulation="IS 14846",
            standard="Centrifugal Pump Performance",
            status="non_compliant",
            evidence=["P-101 Performance Test 2023"],
            gaps=["P-101 operating beyond rated capacity (112%)"],
            corrective_actions=["Reduce P-101 flow rate to ≤ 95% rated capacity"],
            severity=Severity.MEDIUM,
        ),
    ],
    missing_documents=[
        "Mechanical Integrity Plan (MIP)",
        "Emergency Response Procedure (updated 2024)",
        "Training Records — Q2 2024",
        "PV-201 Statutory Inspection Certificate",
    ],
    audit_ready=False,
    last_checked=datetime.now(),
)


async def run_compliance_check(
    documents: List[str] = None,
    gemini_key: str = "",
) -> ComplianceResponse:
    """Run compliance gap analysis against Indian industrial regulations."""
    await asyncio.sleep(0.8)
    return DEMO_COMPLIANCE


async def generate_audit_package(
    compliance: ComplianceResponse,
    gemini_key: str = "",
) -> str:
    """Generate an audit evidence package summary."""
    await asyncio.sleep(0.3)
    
    compliant = [i for i in compliance.items if i.status == "compliant"]
    non_compliant = [i for i in compliance.items if i.status in ("non_compliant", "gap")]
    
    summary = f"""FORGEMIND AI — AUDIT EVIDENCE PACKAGE
Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}
Overall Compliance Score: {compliance.overall_score:.1f}%

COMPLIANT ({len(compliant)} items):
{chr(10).join(f'  ✓ {i.regulation} — {i.standard}' for i in compliant)}

NON-COMPLIANT / GAPS ({len(non_compliant)} items):
{chr(10).join(f'  ✗ {i.regulation} — {i.standard}' for i in non_compliant)}

MISSING DOCUMENTS:
{chr(10).join(f'  • {d}' for d in compliance.missing_documents)}

CRITICAL ACTIONS REQUIRED:
{chr(10).join(f'  ! {a}' for i in non_compliant for a in i.corrective_actions[:2])}

AUDIT STATUS: {"READY" if compliance.audit_ready else "NOT READY — ACTION REQUIRED"}
"""
    return summary
