"""Semantic retrieval for ChronoMind AI (embeddings + cosine similarity)."""

import json

from ml.embeddings import embed_text, EMBEDDING_DIM
from ml.similarity import cosine_similarity

MAX_TOP_K = 10
DEFAULT_TOP_K = 5


def _get_vector(memory):
    """Return the memory's embedding as a list, or None if missing/invalid."""
    embedding = memory.get("embedding")
    if embedding is None:
        raw = memory.get("embedding_json")
        if raw:
            try:
                embedding = json.loads(raw)
            except (TypeError, ValueError):
                return None
    if not isinstance(embedding, (list, tuple)) or len(embedding) != EMBEDDING_DIM:
        return None
    return embedding


def retrieve_memories(query, memories, top_k=DEFAULT_TOP_K):
    """Return the top_k memories most similar to `query`, best first.

    Each result is a copy of the memory dict (without the embedding)
    plus a "score" key. Returns [] if there are no usable memories.
    Raises ValueError if the query is blank.
    """
    if not isinstance(query, str) or not query.strip():
        raise ValueError("retrieve_memories needs a non-empty query.")
    if not memories:
        return []

    try:
        top_k = int(top_k)
    except (TypeError, ValueError):
        top_k = DEFAULT_TOP_K
    top_k = max(1, min(top_k, MAX_TOP_K))

    query_vector = embed_text(query)

    scored = []
    for memory in memories:
        vector = _get_vector(memory)
        if vector is None:
            continue  # skip memories with missing or invalid embeddings
        item = {k: v for k, v in memory.items() if k not in ("embedding", "embedding_json")}
        item["score"] = round(cosine_similarity(query_vector, vector), 4)
        scored.append(item)

    scored.sort(key=lambda m: m["score"], reverse=True)
    return scored[:top_k]