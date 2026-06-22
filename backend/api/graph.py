"""
ForgeMind AI — Graph API
Knowledge graph data for React Flow visualization
"""

import logging
from fastapi import APIRouter, Query
from schemas import GraphResponse, GraphNode, GraphEdge
from database import get_neo4j_driver

router = APIRouter()
logger = logging.getLogger("forgemind.api.graph")

# Rich demo graph data for visualization
DEMO_GRAPH = GraphResponse(
    nodes=[
        GraphNode(id="eq-001", label="Pump P-101", type="Equipment",
                  properties={"status": "failed", "area": "Utilities", "criticality": "high", "tag": "P-101"}),
        GraphNode(id="eq-002", label="Pump P-102", type="Equipment",
                  properties={"status": "operational", "area": "Utilities", "criticality": "high", "tag": "P-102"}),
        GraphNode(id="eq-003", label="Motor M-101", type="Equipment",
                  properties={"status": "operational", "area": "Utilities", "criticality": "medium", "tag": "M-101"}),
        GraphNode(id="eq-004", label="Pressure Vessel PV-201", type="Equipment",
                  properties={"status": "overdue", "area": "Process", "criticality": "critical", "tag": "PV-201"}),
        GraphNode(id="eq-005", label="Compressor C-301", type="Equipment",
                  properties={"status": "operational", "area": "Process", "criticality": "high", "tag": "C-301"}),

        GraphNode(id="fail-001", label="Bearing Failure", type="Failure",
                  properties={"date": "2024-03-15", "severity": "critical", "downtime_hrs": 36}),
        GraphNode(id="fail-002", label="Seal Leak", type="Failure",
                  properties={"date": "2023-06-10", "severity": "medium", "downtime_hrs": 8}),
        GraphNode(id="fail-003", label="Vibration Anomaly", type="Failure",
                  properties={"date": "2024-01-22", "severity": "high", "downtime_hrs": 0}),
        GraphNode(id="fail-004", label="Lube Oil Degradation", type="Failure",
                  properties={"date": "2023-11-05", "severity": "medium", "downtime_hrs": 4}),

        GraphNode(id="rc-001", label="Inadequate Lubrication", type="RootCause",
                  properties={"category": "Maintenance", "preventable": True}),
        GraphNode(id="rc-002", label="Misalignment", type="RootCause",
                  properties={"category": "Installation", "preventable": True}),
        GraphNode(id="rc-003", label="Overload Operation", type="RootCause",
                  properties={"category": "Operations", "preventable": True}),

        GraphNode(id="insp-001", label="Inspection IR-2024-089", type="Inspection",
                  properties={"date": "2024-03-10", "inspector": "R. Kumar", "result": "amber"}),
        GraphNode(id="insp-002", label="Inspection IR-2024-011", type="Inspection",
                  properties={"date": "2024-01-15", "inspector": "S. Patel", "result": "amber"}),

        GraphNode(id="reg-001", label="OISD-STD-105", type="Regulation",
                  properties={"authority": "OISD", "section": "4.2.1 Rotating Equipment"}),
        GraphNode(id="reg-002", label="IS 14846", type="Regulation",
                  properties={"authority": "BIS", "section": "Centrifugal Pump Performance"}),
        GraphNode(id="reg-003", label="Factory Act 1948", type="Regulation",
                  properties={"authority": "Govt of India", "section": "Section 31"}),

        GraphNode(id="act-001", label="Replace Bearing Assembly", type="Action",
                  properties={"status": "in_progress", "due": "2024-03-25", "assignee": "Maintenance Team"}),
        GraphNode(id="act-002", label="Install Vibration Sensor", type="Action",
                  properties={"status": "planned", "due": "2024-04-15", "assignee": "Instrumentation"}),
        GraphNode(id="act-003", label="Update CMMS Schedule", type="Action",
                  properties={"status": "open", "due": "2024-03-30", "assignee": "Reliability Eng."}),

        GraphNode(id="doc-001", label="OEM Manual — SKF Bearings", type="Document",
                  properties={"type": "Manual", "indexed": True}),
        GraphNode(id="doc-002", label="Maintenance Work Order MW-2024", type="Document",
                  properties={"type": "WorkOrder", "indexed": True}),
    ],
    edges=[
        GraphEdge(source="eq-001", target="fail-001", relationship="HAS_FAILURE"),
        GraphEdge(source="eq-001", target="fail-002", relationship="HAS_FAILURE"),
        GraphEdge(source="eq-001", target="fail-003", relationship="HAS_FAILURE"),
        GraphEdge(source="eq-001", target="eq-003", relationship="DRIVEN_BY"),
        GraphEdge(source="fail-001", target="rc-001", relationship="CAUSED_BY"),
        GraphEdge(source="fail-001", target="rc-002", relationship="CAUSED_BY"),
        GraphEdge(source="fail-002", target="rc-001", relationship="CAUSED_BY"),
        GraphEdge(source="fail-003", target="rc-003", relationship="CAUSED_BY"),
        GraphEdge(source="rc-001", target="fail-004", relationship="LED_TO"),
        GraphEdge(source="insp-001", target="eq-001", relationship="INSPECTED"),
        GraphEdge(source="insp-002", target="eq-001", relationship="INSPECTED"),
        GraphEdge(source="insp-001", target="fail-003", relationship="DETECTED"),
        GraphEdge(source="reg-001", target="eq-001", relationship="GOVERNS"),
        GraphEdge(source="reg-001", target="eq-002", relationship="GOVERNS"),
        GraphEdge(source="reg-002", target="eq-001", relationship="APPLIES_TO"),
        GraphEdge(source="reg-003", target="eq-004", relationship="GOVERNS"),
        GraphEdge(source="fail-001", target="act-001", relationship="REQUIRES_ACTION"),
        GraphEdge(source="fail-003", target="act-002", relationship="REQUIRES_ACTION"),
        GraphEdge(source="rc-001", target="act-003", relationship="REQUIRES_ACTION"),
        GraphEdge(source="doc-001", target="eq-001", relationship="DOCUMENTS"),
        GraphEdge(source="doc-002", target="eq-001", relationship="DOCUMENTS"),
        GraphEdge(source="eq-004", target="reg-003", relationship="INSPECTED_BY"),
    ],
    total_nodes=20,
    total_edges=21,
)


@router.get("/", response_model=GraphResponse)
async def get_graph(
    entity_type: str = Query(None),
    equipment_id: str = Query(None),
    limit: int = Query(100, ge=1, le=500),
):
    """Get knowledge graph data for visualization."""
    driver = await get_neo4j_driver()

    if driver:
        try:
            async with driver.session() as session:
                result = await session.run(
                    """MATCH (n)-[r]->(m)
                       RETURN n, r, m LIMIT $limit""",
                    limit=limit,
                )
                # Convert to our schema
                records = await result.data()
                if records:
                    return _neo4j_to_graph(records)
        except Exception as e:
            logger.warning(f"Neo4j query failed, returning demo data: {e}")

    # Filter demo data
    graph = DEMO_GRAPH
    if entity_type:
        filtered_nodes = [n for n in graph.nodes if n.type == entity_type]
        node_ids = {n.id for n in filtered_nodes}
        filtered_edges = [e for e in graph.edges if e.source in node_ids or e.target in node_ids]
        return GraphResponse(
            nodes=filtered_nodes,
            edges=filtered_edges,
            total_nodes=len(filtered_nodes),
            total_edges=len(filtered_edges),
        )

    return graph


@router.get("/stats")
async def get_graph_stats():
    """Graph statistics for dashboard."""
    return {
        "total_nodes": DEMO_GRAPH.total_nodes,
        "total_edges": DEMO_GRAPH.total_edges,
        "node_types": {
            "Equipment": 5, "Failure": 4, "RootCause": 3,
            "Inspection": 2, "Regulation": 3, "Action": 3, "Document": 2,
        },
        "critical_equipment": 2,
        "open_failures": 3,
        "pending_actions": 3,
    }


def _neo4j_to_graph(records) -> GraphResponse:
    """Convert Neo4j records to GraphResponse."""
    nodes_dict = {}
    edges = []

    for record in records:
        n = record.get("n", {})
        m = record.get("m", {})
        r = record.get("r", {})

        if n and n.element_id not in nodes_dict:
            nodes_dict[n.element_id] = GraphNode(
                id=n.element_id,
                label=list(n.labels)[0] if n.labels else "Node",
                type=list(n.labels)[0] if n.labels else "Unknown",
                properties=dict(n),
            )
        if m and m.element_id not in nodes_dict:
            nodes_dict[m.element_id] = GraphNode(
                id=m.element_id,
                label=list(m.labels)[0] if m.labels else "Node",
                type=list(m.labels)[0] if m.labels else "Unknown",
                properties=dict(m),
            )
        if r:
            edges.append(GraphEdge(
                source=r.start_node.element_id,
                target=r.end_node.element_id,
                relationship=r.type,
                properties=dict(r),
            ))

    nodes = list(nodes_dict.values())
    return GraphResponse(nodes=nodes, edges=edges, total_nodes=len(nodes), total_edges=len(edges))
