"""
ForgeMind AI — Documents API
Upload, list, search, and delete documents
"""

import logging
import uuid
import os
import shutil
from pathlib import Path
from typing import Optional, List
from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks, Query
from fastapi.responses import JSONResponse

from config import settings
from schemas import DocumentUploadResponse, DocumentMetadata, DocumentListResponse, DocumentStatus
from services.document_service import document_service
from rag.ingest import ingest_document
from graph.extractor import extract_and_store_entities
from database import get_pg_pool, get_chroma_collection, get_neo4j_driver

router = APIRouter()
logger = logging.getLogger("forgemind.api.documents")

ALLOWED_TYPES = {
    "application/pdf": ".pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
    "application/vnd.ms-excel": ".xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
    "text/csv": ".csv",
    "text/plain": ".txt",
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/tiff": ".tiff",
}

# In-memory store for demo mode
_demo_documents: List[dict] = [
    {
        "id": "demo-001", "filename": "pump_p101_inspection.pdf",
        "original_name": "Pump P-101 Inspection Report 2024.pdf",
        "file_type": "pdf", "file_size": 2457600, "status": "indexed",
        "tags": ["pump", "inspection", "P-101"], "chunk_count": 47,
        "created_at": "2024-03-15T10:30:00Z", "metadata": {"author": "John Smith", "pages": 12},
    },
    {
        "id": "demo-002", "filename": "oisd_105_standard.pdf",
        "original_name": "OISD-STD-105 Rotating Equipment.pdf",
        "file_type": "pdf", "file_size": 1843200, "status": "indexed",
        "tags": ["regulation", "OISD", "rotating-equipment"], "chunk_count": 89,
        "created_at": "2024-01-10T09:00:00Z", "metadata": {"author": "OISD", "pages": 45},
    },
    {
        "id": "demo-003", "filename": "maintenance_work_orders_q1.xlsx",
        "original_name": "Maintenance Work Orders Q1 2024.xlsx",
        "file_type": "xlsx", "file_size": 524288, "status": "indexed",
        "tags": ["maintenance", "work-orders", "Q1-2024"], "chunk_count": 124,
        "created_at": "2024-04-01T08:00:00Z", "metadata": {"rows": 312, "sheets": 3},
    },
    {
        "id": "demo-004", "filename": "safety_procedures_sop_001.pdf",
        "original_name": "SOP-001 Hot Work Permit Procedure.pdf",
        "file_type": "pdf", "file_size": 716800, "status": "indexed",
        "tags": ["SOP", "safety", "hot-work"], "chunk_count": 23,
        "created_at": "2024-02-20T14:00:00Z", "metadata": {"version": "Rev 4", "pages": 8},
    },
    {
        "id": "demo-005", "filename": "pid_plant_layout.pdf",
        "original_name": "P&ID Drawing — Utilities Block.pdf",
        "file_type": "pdf", "file_size": 5242880, "status": "indexed",
        "tags": ["P&ID", "drawing", "utilities"], "chunk_count": 18,
        "created_at": "2024-03-01T11:00:00Z", "metadata": {"revision": "R3", "area": "Utilities"},
    },
]


async def _process_document_background(
    doc_id: str, file_path: str, file_type: str, original_name: str
):
    """Background task: parse → embed → index → graph."""
    logger.info(f"Processing document {doc_id}...")
    try:
        # Parse
        result = await document_service.process(file_path, file_type)
        result["metadata"]["file_type"] = file_type
        result["metadata"]["original_name"] = original_name

        # Get DB connections
        collection = await get_chroma_collection()
        neo4j = await get_neo4j_driver()

        # Ingest into ChromaDB
        chunk_count = await ingest_document(doc_id, result["text"], result["metadata"], result["pages"], collection)

        # Extract entities → Neo4j
        if neo4j and result["text"]:
            await extract_and_store_entities(doc_id, result["text"], result["metadata"], neo4j)

        # Update DB
        pool = await get_pg_pool()
        if pool:
            async with pool.acquire() as conn:
                await conn.execute(
                    """UPDATE documents SET status=$1, chunk_count=$2, metadata=$3, updated_at=NOW()
                       WHERE id=$4""",
                    "indexed", chunk_count, result["metadata"], doc_id,
                )
        logger.info(f"Document {doc_id} indexed: {chunk_count} chunks")

    except Exception as e:
        logger.error(f"Document processing failed {doc_id}: {e}")
        pool = await get_pg_pool()
        if pool:
            async with pool.acquire() as conn:
                await conn.execute(
                    "UPDATE documents SET status='failed', updated_at=NOW() WHERE id=$1", doc_id
                )


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
):
    """Upload and queue a document for processing."""
    # Validate
    if file.content_type not in ALLOWED_TYPES and not any(
        file.filename.endswith(ext) for ext in ALLOWED_TYPES.values()
    ):
        raise HTTPException(400, f"Unsupported file type: {file.content_type}")

    # Check size
    content = await file.read()
    size_mb = len(content) / (1024 * 1024)
    if size_mb > settings.max_upload_size_mb:
        raise HTTPException(413, f"File too large: {size_mb:.1f}MB (max {settings.max_upload_size_mb}MB)")

    # Save file
    doc_id = str(uuid.uuid4())
    ext = Path(file.filename).suffix.lower() or ".pdf"
    safe_filename = f"{doc_id}{ext}"
    file_path = os.path.join(settings.upload_dir, safe_filename)

    with open(file_path, "wb") as f:
        f.write(content)

    # Store in DB
    pool = await get_pg_pool()
    if pool:
        async with pool.acquire() as conn:
            await conn.execute(
                """INSERT INTO documents (id, filename, original_name, file_type, file_size, upload_path, status)
                   VALUES ($1, $2, $3, $4, $5, $6, $7)""",
                doc_id, safe_filename, file.filename, ext.lstrip("."), len(content), file_path, "processing",
            )
    else:
        # Demo mode: add to in-memory store
        _demo_documents.append({
            "id": doc_id, "filename": safe_filename, "original_name": file.filename,
            "file_type": ext.lstrip("."), "file_size": len(content), "status": "processing",
            "tags": [], "chunk_count": 0, "created_at": "2024-06-22T00:00:00Z", "metadata": {},
        })

    # Queue background processing
    background_tasks.add_task(
        _process_document_background, doc_id, file_path, ext.lstrip("."), file.filename
    )

    return DocumentUploadResponse(
        id=doc_id,
        filename=file.filename,
        status=DocumentStatus.PROCESSING,
        message="Document queued for processing. Chunking, embedding, and indexing in progress.",
    )


@router.get("/", response_model=DocumentListResponse)
async def list_documents(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
):
    """List all documents with optional search."""
    pool = await get_pg_pool()

    if pool:
        async with pool.acquire() as conn:
            if search:
                rows = await conn.fetch(
                    """SELECT * FROM documents WHERE original_name ILIKE $1
                       ORDER BY created_at DESC LIMIT $2 OFFSET $3""",
                    f"%{search}%", limit, skip,
                )
            else:
                rows = await conn.fetch(
                    "SELECT * FROM documents ORDER BY created_at DESC LIMIT $1 OFFSET $2",
                    limit, skip,
                )
            total = await conn.fetchval("SELECT COUNT(*) FROM documents")
        docs = [dict(r) for r in rows]
    else:
        # Demo mode
        docs = _demo_documents
        if search:
            docs = [d for d in docs if search.lower() in d["original_name"].lower()]
        total = len(docs)
        docs = docs[skip:skip + limit]

    return DocumentListResponse(
        documents=[DocumentMetadata(**d) for d in docs],
        total=total or len(docs),
    )


@router.delete("/{doc_id}")
async def delete_document(doc_id: str):
    """Delete a document from all stores."""
    pool = await get_pg_pool()
    if pool:
        async with pool.acquire() as conn:
            row = await conn.fetchrow("SELECT * FROM documents WHERE id=$1", doc_id)
            if not row:
                raise HTTPException(404, "Document not found")
            # Remove file
            if row["upload_path"] and os.path.exists(row["upload_path"]):
                os.remove(row["upload_path"])
            await conn.execute("DELETE FROM documents WHERE id=$1", doc_id)
    return {"message": "Document deleted successfully"}
