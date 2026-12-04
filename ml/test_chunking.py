from ml.chunking import chunk_text, embed_document_chunks
from ml.embeddings import embed_text
from ml.metadata import extract_memory_metadata
from ml.retrieval import retrieve_memories
from ml.reasoning import answer_from_memories
from ml.sample_memories import SAMPLE_MEMORIES

# 1) chunk_text
chunks = chunk_text("ChronoMind saves memories. " * 100)
print("chunks:", len(chunks), "lengths:", [len(c) for c in chunks])
assert len(chunks) > 1
assert all(len(c) <= 800 for c in chunks)
assert chunk_text("   ") == []
assert chunk_text("short text") == ["short text"]

# 2) embed_document_chunks
pages = [
    {"page": 1, "text": "Project notes. The goal is to help users save personal memories and search them by meaning. The mobile app is built with React Native and Expo."},
    {"page": 2, "text": "The backend uses FastAPI with a SQLite database. The ML module creates embeddings with all-MiniLM-L6-v2 and ranks results using cosine similarity."},
    {"page": 3, "text": "Testing plan: use ten demo memories and check that search results and reasoning answers show their sources."},
]
doc_chunks = embed_document_chunks(1, "notes.pdf", pages)
print("document chunks:", [(c["id"], c["page"]) for c in doc_chunks])
assert len(doc_chunks) == 3
assert len(doc_chunks[0]["embedding"]) == 384
assert doc_chunks[1]["page"] == 2 and doc_chunks[1]["document_name"] == "notes.pdf"
assert embed_document_chunks(1, "empty.pdf", [{"page": 1, "text": "   "}]) == []
assert embed_document_chunks(2, "a.txt", "Plain text content.")[0]["page"] is None

# 3) Memories + document chunks searched together
memories = []
for m in SAMPLE_MEMORIES:
    meta = extract_memory_metadata(m["content"], reference_year=2026)
    memories.append(dict(m, embedding=embed_text(m["content"]), memory_date=meta["memory_date"]))
everything = memories + doc_chunks


def ask(question):
    retrieved = retrieve_memories(question, everything, top_k=8)
    print(f"\nQuestion: {question}")
    print("Top scores:", [(r["id"], r["score"]) for r in retrieved[:3]])
    result = answer_from_memories(question, retrieved)
    print(result["answer"])
    print("sources:", [s["id"] for s in result["sources"]])
    return result


r = ask("Which database does the backend use?")
assert any(s.get("document_name") == "notes.pdf" and s.get("page") == 2 for s in r["sources"])

r = ask("What cloud storage service did I try?")
assert 5 in [s["id"] for s in r["sources"]]

r = ask("What was my exam score?")
assert r["sources"] == []

print("\nALL TESTS PASSED")