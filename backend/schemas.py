"""
ForgeMind AI — Pydantic Schemas
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum
import uuid


# ─── Enums ────────────────────────────────────────────────────────────────────
class DocumentStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    INDEXED = "indexed"
    FAILED = "failed"


class Severity(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class AgentStatus(str, Enum):
    IDLE = "idle"
    RUNNING = "running"
    DONE = "done"
    ERROR = "error"


# ─── Documents ────────────────────────────────────────────────────────────────
class DocumentUploadResponse(BaseModel):
    id: str
    filename: str
    status: DocumentStatus
    message: str


class DocumentMetadata(BaseModel):
    id: str
    filename: str
    original_name: str
    file_type: str
    file_size: int
    status: DocumentStatus
    tags: List[str] = []
    chunk_count: int = 0
    created_at: datetime
    metadata: Dict[str, Any] = {}


class DocumentListResponse(BaseModel):
    documents: List[DocumentMetadata]
    total: int


# ─── Query / RAG ──────────────────────────────────────────────────────────────
class QueryRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=2000)
    context_window: int = Field(default=5, ge=1, le=20)
    include_graph: bool = True
    session_id: Optional[str] = None


class SourceCitation(BaseModel):
    doc_id: str
    doc_name: str
    chunk_text: str
    page_number: Optional[int] = None
    relevance_score: float
    section: Optional[str] = None


class AgentStep(BaseModel):
    agent: str
    status: AgentStatus
    input: Optional[str] = None
    output: Optional[str] = None
    duration_ms: Optional[int] = None


class ExplainabilityCard(BaseModel):
    confidence: float
    reasoning: str
    evidence: List[SourceCitation]
    related_incidents: List[str] = []
    applicable_regulations: List[str] = []
    failure_patterns: List[str] = []


class QueryResponse(BaseModel):
    answer: str
    sources: List[SourceCitation]
    agent_trace: List[AgentStep]
    explainability: ExplainabilityCard
    query_id: str
    processing_time_ms: int


# ─── Knowledge Graph ──────────────────────────────────────────────────────────
class GraphNode(BaseModel):
    id: str
    label: str
    type: str  # Equipment, Failure, Regulation, Inspection, Person
    properties: Dict[str, Any] = {}


class GraphEdge(BaseModel):
    source: str
    target: str
    relationship: str
    properties: Dict[str, Any] = {}


class GraphResponse(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]
    total_nodes: int
    total_edges: int


# ─── RCA ──────────────────────────────────────────────────────────────────────
class WhyStep(BaseModel):
    level: int
    question: str
    answer: str
    evidence: List[str] = []


class RCAResponse(BaseModel):
    equipment_id: str
    failure_mode: str
    why_chain: List[WhyStep]
    root_causes: List[str]
    contributing_factors: List[str]
    corrective_actions: List[str]
    risk_level: Severity
    confidence: float


# ─── Compliance ───────────────────────────────────────────────────────────────
class ComplianceItem(BaseModel):
    regulation: str
    standard: str
    status: str  # compliant, non_compliant, gap, unknown
    evidence: List[str] = []
    gaps: List[str] = []
    corrective_actions: List[str] = []
    severity: Severity


class ComplianceResponse(BaseModel):
    overall_score: float
    items: List[ComplianceItem]
    missing_documents: List[str]
    audit_ready: bool
    last_checked: datetime
