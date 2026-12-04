"""Evidence-only answers for ChronoMind AI (extractive fallback, no LLM)."""

MIN_RELEVANCE_SCORE = 0.30  # a memory below this is never used as evidence
MIN_TOP_SCORE = 0.40        # the BEST memory must reach this, else "not enough evidence"
MAX_EVIDENCE = 8
MAX_QUOTE_CHARS = 300
FALLBACK_MODE = "extractive_fallback"
INSUFFICIENT_MESSAGE = "I couldn't find information about that in your saved memories."


def _shorten(text):
    text = " ".join(str(text).split())
    if len(text) <= MAX_QUOTE_CHARS:
        return text
    return text[:MAX_QUOTE_CHARS].rstrip() + "..."


def _insufficient():
    return {"answer": INSUFFICIENT_MESSAGE, "sources": [], "mode": FALLBACK_MODE}


def answer_from_memories(question, retrieved_memories,
                         min_score=MIN_RELEVANCE_SCORE,
                         min_top_score=MIN_TOP_SCORE):
    """Answer using ONLY the retrieved memories/document chunks. Never invents facts.

    Returns {"answer": str, "sources": [{"id", "content", ...}], "mode": str}.
    mode is "extractive_fallback": this version does NOT use an LLM.
    Raises ValueError if the question is blank.
    """
    if not isinstance(question, str) or not question.strip():
        raise ValueError("answer_from_memories needs a non-empty question.")

    candidates = [m for m in (retrieved_memories or []) if m.get("content")]
    best_score = max(((m.get("score") or 0.0) for m in candidates), default=0.0)

    if best_score < min_top_score:
        return _insufficient()

    evidence = [m for m in candidates if (m.get("score") or 0.0) >= min_score]
    evidence.sort(key=lambda m: m["score"], reverse=True)
    evidence = evidence[:MAX_EVIDENCE]
    if not evidence:
        return _insufficient()

    # Time order when every item has a date; otherwise best score first.
    if all(m.get("memory_date") for m in evidence):
        evidence.sort(key=lambda m: m["memory_date"])

    lines = []
    for m in evidence:
        if m.get("document_name"):
            page = f", page {m['page']}" if m.get("page") is not None else ""
            label = f" ({m['document_name']}{page})"
        elif m.get("memory_date"):
            label = f" ({m['memory_date']})"
        else:
            label = ""
        lines.append(f"- [{m['id']}]{label} {_shorten(m['content'])}")

    answer = (
        "Extractive summary (no LLM used). "
        "These saved memories are related to your question:\n" + "\n".join(lines)
    )

    sources = []
    for m in evidence:
        source = {"id": m["id"], "content": m["content"]}
        for key in ("source_type", "document_name", "page"):
            if m.get(key) is not None:
                source[key] = m[key]
        sources.append(source)

    return {"answer": answer, "sources": sources, "mode": FALLBACK_MODE}