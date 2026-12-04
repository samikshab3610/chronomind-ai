from ml.embeddings import embed_text
from ml.metadata import extract_memory_metadata
from ml.retrieval import retrieve_memories
from ml.reasoning import answer_from_memories
from ml.sample_memories import SAMPLE_MEMORIES

# Build memories the way the backend will: content + embedding + date.
memories = []
for m in SAMPLE_MEMORIES:
    meta = extract_memory_metadata(m["content"], reference_year=2026)
    memories.append(dict(m, embedding=embed_text(m["content"]), memory_date=meta["memory_date"]))


def ask(question, top_k=8):
    retrieved = retrieve_memories(question, memories, top_k=top_k)
    print(f"\nQuestion: {question}")
    print("Top scores:", [(r["id"], r["score"]) for r in retrieved[:3]])
    result = answer_from_memories(question, retrieved)
    print(result["answer"])
    print("sources:", [s["id"] for s in result["sources"]], "| mode:", result["mode"])
    return result


# 1) Reasoning over several memories
r1 = ask("How did my technical learning progress from coding to cloud?")
assert len(r1["sources"]) >= 2, "Should use more than one memory"
assert r1["mode"] == "extractive_fallback"
assert "no LLM" in r1["answer"]

# 2) Insufficient evidence must not invent anything
r2 = ask("What was my exam score?")
assert r2["sources"] == [], "No evidence -> no sources"
assert "couldn't find" in r2["answer"]

# 2b) A weak-but-correct match (S3) must still be found
r3 = ask("What cloud storage service did I try?")
assert 5 in [s["id"] for s in r3["sources"]], "S3 memory (id 5) should be a source"

# 3) Edge cases
assert answer_from_memories("anything", [])["sources"] == []
assert answer_from_memories("anything", None)["sources"] == []
try:
    answer_from_memories("   ", [])
    raise AssertionError("Blank question should raise ValueError")
except ValueError:
    pass

print("\nALL TESTS PASSED")