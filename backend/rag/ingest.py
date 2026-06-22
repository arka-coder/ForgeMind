"""
ForgeMind AI — RAG Ingestion Pipeline
Semantic chunking + embedding + ChromaDB indexing
"""

import logging
import uuid
import asyncio
from typing import List, Dict, Any
from config import settings

logger = logging.getLogger("forgemind.rag.ingest")


def semantic_chunk(text: str, chunk_size: int = 512, overlap: int = 64) -> List[str]:
    """
    Semantic chunking: split on sentence boundaries, then merge to target size.
    """
    import re
    # Split on sentence boundaries
    sentences = re.split(r'(?<=[.!?])\s+', text)
    
    chunks = []
    current_chunk = []
    current_length = 0

    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue

        words = len(sentence.split())
        if current_length + words > chunk_size and current_chunk:
            chunks.append(" ".join(current_chunk))
            # Keep overlap
            overlap_words = []
            overlap_count = 0
            for s in reversed(current_chunk):
                overlap_count += len(s.split())
                overlap_words.insert(0, s)
                if overlap_count >= overlap:
                    break
            current_chunk = overlap_words
            current_length = overlap_count

        current_chunk.append(sentence)
        current_length += words

    if current_chunk:
        chunks.append(" ".join(current_chunk))

    return [c for c in chunks if len(c.strip()) > 30]


class EmbeddingModel:
    """Lazy-loaded sentence transformer."""

    def __init__(self):
        self._model = None

    def _load(self):
        if self._model is None:
            try:
                from sentence_transformers import SentenceTransformer
                self._model = SentenceTransformer(settings.embedding_model)
                logger.info(f"Embedding model loaded: {settings.embedding_model}")
            except ImportError:
                logger.warning("sentence-transformers not installed")
        return self._model

    def embed(self, texts: List[str]) -> List[List[float]]:
        model = self._load()
        if model is None:
            # Return zero vectors as fallback
            return [[0.0] * 768 for _ in texts]
        embeddings = model.encode(texts, show_progress_bar=False, batch_size=32)
        return embeddings.tolist()


embedding_model = EmbeddingModel()


async def ingest_document(
    doc_id: str,
    text: str,
    metadata: Dict[str, Any],
    pages: List[Dict[str, Any]],
    collection=None,
) -> int:
    """
    Chunk, embed, and index a document into ChromaDB.
    Returns number of chunks indexed.
    """
    if not text.strip():
        logger.warning(f"Document {doc_id} has no text, skipping")
        return 0

    # Chunk the text
    chunks = semantic_chunk(text)
    logger.info(f"Document {doc_id}: {len(chunks)} chunks")

    # Generate embeddings (run in thread pool to avoid blocking)
    loop = asyncio.get_event_loop()
    embeddings = await loop.run_in_executor(None, embedding_model.embed, chunks)

    # Prepare ChromaDB records
    ids = [f"{doc_id}_{i}" for i in range(len(chunks))]
    metas = [
        {
            "doc_id": doc_id,
            "chunk_index": i,
            "doc_name": metadata.get("title", "Unknown"),
            "file_type": metadata.get("file_type", ""),
            **{k: str(v) for k, v in metadata.items() if isinstance(v, (str, int, float, bool))},
        }
        for i in range(len(chunks))
    ]

    if collection is None:
        logger.warning(f"No ChromaDB collection — skipping vector storage for {doc_id}")
        return len(chunks)

    try:
        # ChromaDB batch upsert
        await collection.upsert(
            ids=ids,
            documents=chunks,
            embeddings=embeddings,
            metadatas=metas,
        )
        logger.info(f"Indexed {len(chunks)} chunks for document {doc_id}")
    except Exception as e:
        logger.error(f"ChromaDB upsert failed: {e}")

    return len(chunks)
