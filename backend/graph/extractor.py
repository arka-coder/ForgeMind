"""
ForgeMind AI — Graph Entity Extractor
Extracts equipment, failures, regulations, and relationships from text
then stores them in Neo4j
"""

import logging
import re
import asyncio
from typing import List, Dict, Any, Tuple

logger = logging.getLogger("forgemind.graph.extractor")

# ─── Entity patterns ──────────────────────────────────────────────────────────
PATTERNS = {
    "Equipment": [
        r"\b[A-Z]{1,3}-\d{2,4}\b",          # P-101, PV-201, C-301
        r"\bpump\s+[A-Z0-9-]+\b",
        r"\bcompressor\s+[A-Z0-9-]+\b",
        r"\bpressure\s+vessel\s+[A-Z0-9-]+\b",
        r"\bmotor\s+[A-Z0-9-]+\b",
    ],
    "Regulation": [
        r"\bOISD[-\s](?:STD|GDN)[-\s]\d+\b",
        r"\bFactory\s+Act\s+\d{4}\b",
        r"\bPESO\b",
        r"\bIS\s+\d{4,5}\b",
        r"\bOSHA\s+\d+\b",
    ],
    "Failure": [
        r"\bbearing\s+failure\b",
        r"\bseal\s+leak\b",
        r"\boverheat(?:ing)?\b",
        r"\bcavitation\b",
        r"\bvibration\s+(?:anomaly|issue|problem)\b",
        r"\blube\s+oil\s+(?:failure|degradation)\b",
    ],
    "Parameter": [
        r"\b\d+(?:\.\d+)?\s*mm/s\b",
        r"\b\d+(?:\.\d+)?\s*°C\b",
        r"\b\d+(?:\.\d+)?\s*bar\b",
        r"\b\d+(?:\.\d+)?\s*RPM\b",
    ],
}

RELATIONSHIP_MAP = {
    ("Equipment", "Failure"): "HAS_FAILURE",
    ("Failure", "Equipment"): "OCCURRED_IN",
    ("Failure", "Regulation"): "VIOLATES",
    ("Equipment", "Regulation"): "GOVERNED_BY",
    ("Failure", "Parameter"): "MEASURED_BY",
}


def extract_entities(text: str) -> List[Tuple[str, str]]:
    """Extract (entity_text, entity_type) from document text."""
    entities = []
    text_lower = text.lower()

    for entity_type, patterns in PATTERNS.items():
        for pattern in patterns:
            matches = re.findall(pattern, text, re.IGNORECASE)
            for match in matches:
                entities.append((match.strip(), entity_type))

    # Deduplicate while preserving order
    seen = set()
    unique = []
    for ent in entities:
        key = (ent[0].upper(), ent[1])
        if key not in seen:
            seen.add(key)
            unique.append(ent)

    return unique[:50]  # Limit to 50 entities per document


async def extract_and_store_entities(
    doc_id: str,
    text: str,
    metadata: Dict[str, Any],
    neo4j_driver,
) -> None:
    """Extract entities and relationships, store in Neo4j."""
    if not neo4j_driver:
        return

    entities = extract_entities(text)
    if not entities:
        return

    try:
        async with neo4j_driver.session() as session:
            # Create entity nodes
            for entity_text, entity_type in entities:
                await session.run(
                    f"""
                    MERGE (n:{entity_type} {{name: $name}})
                    ON CREATE SET n.created_at = datetime(), n.doc_id = $doc_id
                    ON MATCH SET n.last_seen = datetime()
                    """,
                    name=entity_text,
                    doc_id=doc_id,
                )

            # Create Document node
            await session.run(
                """
                MERGE (d:Document {id: $doc_id})
                ON CREATE SET d.name = $name, d.created_at = datetime()
                """,
                doc_id=doc_id,
                name=metadata.get("title", doc_id),
            )

            # Create relationships between co-occurring entities
            for i, (ent1, type1) in enumerate(entities[:10]):
                for ent2, type2 in entities[i+1:i+4]:
                    rel = RELATIONSHIP_MAP.get((type1, type2))
                    if rel:
                        await session.run(
                            f"""
                            MATCH (a:{type1} {{name: $ent1}})
                            MATCH (b:{type2} {{name: $ent2}})
                            MERGE (a)-[r:{rel}]->(b)
                            ON CREATE SET r.doc_id = $doc_id, r.created_at = datetime()
                            """,
                            ent1=ent1, ent2=ent2, doc_id=doc_id,
                        )

            # Link entities to source document
            for entity_text, entity_type in entities[:20]:
                await session.run(
                    f"""
                    MATCH (e:{entity_type} {{name: $name}})
                    MATCH (d:Document {{id: $doc_id}})
                    MERGE (d)-[:CONTAINS]->(e)
                    """,
                    name=entity_text,
                    doc_id=doc_id,
                )

        logger.info(f"Stored {len(entities)} entities for doc {doc_id} in Neo4j")
    except Exception as e:
        logger.warning(f"Neo4j entity storage failed: {e}")
