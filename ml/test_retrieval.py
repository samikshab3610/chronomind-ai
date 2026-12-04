from ml.embeddings import embed_text
from ml.retrieval import retrieve_memories
from ml.sample_memories import SAMPLE_MEMORIES

# Simulate what Tanushree's backend will pass in: memories WITH embeddings.
memories = [dict(m, embedding=embed_text(m["content"])) for m in SAMPLE_MEMORIES]
# One memory with NO embedding, to prove it is skipped without crashing.
memories.append({"id": 99, "content": "A memory with no embedding yet.", "embedding": None})


def show(query, expected_id):
    results = retrieve_memories(query, memories, top_k=3)
    print(f"\nQuery: {query}")
    for r in results:
        print(f"  id={r['id']:>2}  score={r['score']:.3f}  {r['content']}")
    ids = [r["id"] for r in results]
    assert expected_id in ids, f"Expected id {expected_id} in top 3, got {ids}"
    assert 99 not in ids, "Memory without embedding must be skipped"


show("What cloud storage service did I try?", expected_id=5)
show("When did I begin studying programming?", expected_id=1)

assert retrieve_memories("anything", []) == [], "Empty memories must return []"

try:
    retrieve_memories("   ", memories)
    raise AssertionError("Blank query should raise ValueError")
except ValueError:
    pass

print("\nALL TESTS PASSED")