"""
ForgeMind AI — Database Connections
PostgreSQL + ChromaDB + Neo4j
"""

import logging
from typing import Optional
import asyncpg
import chromadb
from neo4j import AsyncGraphDatabase
from config import settings

logger = logging.getLogger("forgemind.db")

# ─── PostgreSQL ───────────────────────────────────────────────────────────────
_pg_pool: Optional[asyncpg.Pool] = None

async def get_pg_pool() -> Optional[asyncpg.Pool]:
    global _pg_pool
    if _pg_pool is None:
        try:
            _pg_pool = await asyncpg.create_pool(
                settings.database_url,
                min_size=2,
                max_size=10,
                command_timeout=60,
            )
            logger.info("PostgreSQL connected.")
        except Exception as e:
            logger.warning(f"PostgreSQL unavailable (demo mode): {e}")
    return _pg_pool


# ─── ChromaDB ─────────────────────────────────────────────────────────────────
_chroma_client: Optional[chromadb.AsyncHttpClient] = None
_chroma_collection = None

async def get_chroma_collection():
    global _chroma_client, _chroma_collection
    if _chroma_collection is None:
        try:
            _chroma_client = chromadb.AsyncHttpClient(
                host=settings.chroma_host,
                port=settings.chroma_port,
            )
            _chroma_collection = await _chroma_client.get_or_create_collection(
                name=settings.chroma_collection,
                metadata={"hnsw:space": "cosine"},
            )
            logger.info("ChromaDB connected.")
        except Exception as e:
            logger.warning(f"ChromaDB unavailable (demo mode): {e}")
    return _chroma_collection


# ─── Neo4j ────────────────────────────────────────────────────────────────────
_neo4j_driver = None

async def get_neo4j_driver():
    global _neo4j_driver
    if _neo4j_driver is None:
        try:
            _neo4j_driver = AsyncGraphDatabase.driver(
                settings.neo4j_uri,
                auth=(settings.neo4j_user, settings.neo4j_password),
            )
            await _neo4j_driver.verify_connectivity()
            logger.info("Neo4j connected.")
        except Exception as e:
            logger.warning(f"Neo4j unavailable (demo mode): {e}")
    return _neo4j_driver


# ─── Init ─────────────────────────────────────────────────────────────────────
async def init_db():
    """Initialize all database connections and run migrations."""
    pool = await get_pg_pool()
    if pool:
        async with pool.acquire() as conn:
            await conn.execute("""
                CREATE TABLE IF NOT EXISTS documents (
                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                    filename TEXT NOT NULL,
                    original_name TEXT NOT NULL,
                    file_type TEXT NOT NULL,
                    file_size BIGINT,
                    upload_path TEXT,
                    status TEXT DEFAULT 'pending',
                    metadata JSONB DEFAULT '{}',
                    tags TEXT[] DEFAULT '{}',
                    chunk_count INT DEFAULT 0,
                    created_at TIMESTAMPTZ DEFAULT NOW(),
                    updated_at TIMESTAMPTZ DEFAULT NOW()
                );

                CREATE TABLE IF NOT EXISTS queries (
                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                    question TEXT NOT NULL,
                    answer TEXT,
                    sources JSONB DEFAULT '[]',
                    confidence FLOAT,
                    agent_trace JSONB DEFAULT '[]',
                    created_at TIMESTAMPTZ DEFAULT NOW()
                );

                CREATE TABLE IF NOT EXISTS incidents (
                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                    title TEXT NOT NULL,
                    equipment_id TEXT,
                    severity TEXT DEFAULT 'medium',
                    description TEXT,
                    root_cause TEXT,
                    corrective_actions JSONB DEFAULT '[]',
                    status TEXT DEFAULT 'open',
                    occurred_at TIMESTAMPTZ,
                    created_at TIMESTAMPTZ DEFAULT NOW()
                );
            """)
            logger.info("PostgreSQL schema initialized.")

    await get_chroma_collection()
    await get_neo4j_driver()
