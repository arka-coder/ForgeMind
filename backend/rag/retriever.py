"""
ForgeMind AI — Hybrid Retriever
Dense (vector) + Sparse (BM25) hybrid search with cross-encoder reranking
"""

import logging
from typing import List, Dict, Any, Optional
from schemas import SourceCitation

logger = logging.getLogger("forgemind.rag.retriever")


# ─── BM25 Sparse Retrieval ────────────────────────────────────────────────────
class BM25Retriever:
    """Simple BM25 over stored documents for sparse retrieval."""

    def __init__(self):
        self._corpus: List[str] = []
        self._meta: List[Dict] = []
        self._bm25 = None

    def build(self, corpus: List[str], meta: List[Dict]):
        self._corpus = corpus
        self._meta = meta
        try:
            from rank_bm25 import BM25Okapi
            tokenized = [doc.lower().split() for doc in corpus]
            self._bm25 = BM25Okapi(tokenized)
        except ImportError:
            logger.warning("rank_bm25 not installed, sparse retrieval disabled")

    def retrieve(self, query: str, k: int = 10) -> List[Dict]:
        if not self._bm25 or not self._corpus:
            return []
        tokenized_query = query.lower().split()
        scores = self._bm25.get_scores(tokenized_query)
        top_k_idx = sorted(range(len(scores)), key=lambda i: scores[i], reverse=True)[:k]
        return [
            {"text": self._corpus[i], "meta": self._meta[i], "score": float(scores[i])}
            for i in top_k_idx
        ]


bm25_retriever = BM25Retriever()


# ─── Dense + Hybrid Retrieval ─────────────────────────────────────────────────
async def hybrid_retrieve(
    query: str,
    collection,
    k: int = 10,
    dense_weight: float = 0.7,
) -> List[Dict[str, Any]]:
    """
    Hybrid retrieval: dense (ChromaDB) + sparse (BM25).
    Falls back to dense-only if BM25 unavailable.
    """
    results = []

    # Dense retrieval via ChromaDB
    if collection is not None:
        try:
            from rag.ingest import embedding_model
            query_embedding = embedding_model.embed([query])[0]
            chroma_results = await collection.query(
                query_embeddings=[query_embedding],
                n_results=min(k, 10),
                include=["documents", "metadatas", "distances"],
            )
            for doc, meta, dist in zip(
                chroma_results["documents"][0],
                chroma_results["metadatas"][0],
                chroma_results["distances"][0],
            ):
                results.append({
                    "text": doc,
                    "meta": meta,
                    "dense_score": 1.0 - dist,
                    "sparse_score": 0.0,
                    "source": "dense",
                })
        except Exception as e:
            logger.warning(f"Dense retrieval failed: {e}")

    # Sparse retrieval
    sparse_results = bm25_retriever.retrieve(query, k=k)
    for sr in sparse_results:
        # Check if already in results (merge)
        existing = next(
            (r for r in results if r["text"][:100] == sr["text"][:100]), None
        )
        if existing:
            existing["sparse_score"] = sr["score"]
            existing["source"] = "hybrid"
        else:
            results.append({
                "text": sr["text"],
                "meta": sr["meta"],
                "dense_score": 0.0,
                "sparse_score": sr["score"],
                "source": "sparse",
            })

    # Normalize and combine scores
    max_sparse = max((r["sparse_score"] for r in results), default=1.0) or 1.0
    for r in results:
        r["combined_score"] = (
            dense_weight * r["dense_score"]
            + (1 - dense_weight) * (r["sparse_score"] / max_sparse)
        )

    results.sort(key=lambda x: x["combined_score"], reverse=True)
    return results[:k]


# ─── Cross-Encoder Reranker ───────────────────────────────────────────────────
async def rerank(query: str, candidates: List[Dict], top_k: int = 5) -> List[Dict]:
    """Cross-encoder reranking for precision."""
    if not candidates:
        return []

    try:
        import asyncio
        from sentence_transformers import CrossEncoder

        model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
        pairs = [(query, c["text"]) for c in candidates]

        loop = asyncio.get_event_loop()
        scores = await loop.run_in_executor(None, model.predict, pairs)

        for c, score in zip(candidates, scores):
            c["rerank_score"] = float(score)

        candidates.sort(key=lambda x: x.get("rerank_score", 0), reverse=True)
    except Exception as e:
        logger.warning(f"Reranking skipped: {e}")

    return candidates[:top_k]


def format_citations(results: List[Dict]) -> List[SourceCitation]:
    """Convert retrieval results to SourceCitation objects."""
    citations = []
    for r in results:
        meta = r.get("meta", {})
        citations.append(SourceCitation(
            doc_id=meta.get("doc_id", "unknown"),
            doc_name=meta.get("doc_name", "Unknown Document"),
            chunk_text=r["text"][:400],
            page_number=int(meta.get("page_number", 1)) if meta.get("page_number") else None,
            relevance_score=round(r.get("rerank_score", r.get("combined_score", 0.0)), 3),
            section=meta.get("section"),
        ))
    return citations
