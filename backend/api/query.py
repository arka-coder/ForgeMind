"""
ForgeMind AI — Query API
Streaming copilot endpoint using Server-Sent Events
"""

import logging
import json
import asyncio
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from schemas import QueryRequest
from agents.supervisor import run_pipeline
from database import get_chroma_collection, get_neo4j_driver
from config import settings

router = APIRouter()
logger = logging.getLogger("forgemind.api.query")


async def event_stream(request: QueryRequest):
    """Generate SSE events from the agent pipeline."""
    collection = await get_chroma_collection()
    neo4j = await get_neo4j_driver()

    try:
        async for event in run_pipeline(
            request=request,
            collection=collection,
            neo4j_driver=neo4j,
            gemini_key=settings.gemini_api_key,
        ):
            yield f"data: {json.dumps(event)}\n\n"
    except Exception as e:
        logger.error(f"Pipeline error: {e}")
        yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
    finally:
        yield "data: [DONE]\n\n"


@router.post("/stream")
async def stream_query(request: QueryRequest):
    """
    Streaming copilot endpoint.
    Returns SSE stream with agent steps + answer tokens + final response.
    """
    if not request.question.strip():
        raise HTTPException(400, "Question cannot be empty")

    return StreamingResponse(
        event_stream(request),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@router.post("/rca")
async def run_rca(equipment_id: str, failure_description: str):
    """Run Root Cause Analysis for a specific equipment failure."""
    from agents.rca_agent import run_rca as _run_rca
    result = await _run_rca(equipment_id, failure_description, gemini_key=settings.gemini_api_key)
    return result


@router.post("/compliance")
async def run_compliance():
    """Run compliance gap analysis."""
    from agents.compliance_agent import run_compliance_check
    result = await run_compliance_check(gemini_key=settings.gemini_api_key)
    return result
