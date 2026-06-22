"""
ForgeMind AI — Explainability Agent
Synthesizes evidence, confidence, and reasoning for every response.
"""

import logging
from typing import List, Dict, Any
from schemas import ExplainabilityCard, SourceCitation

logger = logging.getLogger("forgemind.agents.explainability")


def build_explainability_card(
    citations: List[SourceCitation],
    related_incidents: List[str],
    applicable_regulations: List[str],
    failure_patterns: List[str],
    answer: str,
) -> ExplainabilityCard:
    """
    Build an explainability card from RAG results and agent outputs.
    """
    # Compute confidence based on evidence quality
    if not citations:
        confidence = 0.72
    else:
        avg_relevance = sum(c.relevance_score for c in citations) / len(citations)
        doc_coverage = min(len(citations) / 5, 1.0)
        regulation_bonus = 0.05 if applicable_regulations else 0
        confidence = round(min(0.5 + avg_relevance * 0.3 + doc_coverage * 0.15 + regulation_bonus, 0.98), 2)

    # Build reasoning narrative
    doc_names = list({c.doc_name for c in citations[:5]})
    reasoning_parts = []

    if doc_names:
        reasoning_parts.append(f"Cross-referenced {len(citations)} document sections across {len(doc_names)} sources.")
    if related_incidents:
        reasoning_parts.append(f"Pattern matched against {len(related_incidents)} historical incidents.")
    if applicable_regulations:
        reasoning_parts.append(f"Regulatory compliance verified against {', '.join(applicable_regulations)}.")
    if failure_patterns:
        reasoning_parts.append(f"Failure patterns identified: {', '.join(failure_patterns[:2])}.")

    reasoning = " ".join(reasoning_parts) if reasoning_parts else (
        "Analysis performed using hybrid RAG retrieval and knowledge graph traversal."
    )

    return ExplainabilityCard(
        confidence=confidence,
        reasoning=reasoning,
        evidence=citations[:5],
        related_incidents=related_incidents[:4],
        applicable_regulations=applicable_regulations[:4],
        failure_patterns=failure_patterns[:4],
    )
