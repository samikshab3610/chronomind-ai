# ML Interface (Samiksha → Tanushree)

All ML code lives in `/ml` and is imported as plain Python functions.
There is no separate ML server. The ML code never touches the database.

## Setup for the backend

- Python 3.10 to 3.12. Install: `python -m pip install sentence-transformers numpy`
- `ml` must be importable: run the backend from the **repo root**
  (for example `uvicorn backend.main:app`) or add the repo root to `PYTHONPATH`.
- The model loads on the first call (a few seconds). Call `embed_text("warm up")`
  once at FastAPI startup so the first user request is not slow.

## Functions

### `embed_text(text) -> list[float]`
Returns 384 floats. Store with `json.dumps(...)` in `embedding_json`.
Raises `ValueError` if the text is blank -> return HTTP 400.

### `extract_memory_metadata(text, reference_year=None) -> dict`
```json
{"category": "Learning", "tags": ["Python"], "memory_date": "2026-10-03"}
```
Never raises. `memory_date` is `null` if no date is found. If the text has a day and
month but no year, the current year is assumed.
If the user supplied a date, category or tags in the app, use the user's values.

### `retrieve_memories(query, memories, top_k=5) -> list[dict]`
- `memories`: a list of dicts, each with `id`, `content`, and either `embedding`
  (list of 384 floats) or `embedding_json` (JSON string). Any other fields
  (`memory_date`, `category`, `tags`, ...) are passed through.
- Returns the best matches, highest score first. Each result has the original fields
  (without the embedding) plus `score` (0 to 1).
- `top_k` is capped between 1 and 10. Use 5 for /search and 8 for /reason.
- Memories with a missing or invalid embedding are skipped. No memories -> `[]`.
- Raises `ValueError` if the query is blank -> HTTP 400.
- `id` values must be unique across everything you pass in (memories + document chunks).

### `answer_from_memories(question, retrieved_memories) -> dict`
Pass the output of `retrieve_memories` straight in.
```json
{
  "answer": "Extractive summary (no LLM used). ...",
  "sources": [{"id": 1, "content": "..."}],
  "mode": "extractive_fallback"
}
```
- Uses only the retrieved text. Nothing is invented.
- Weak or no evidence -> `"I couldn't find information about that in your saved memories."`
  with `"sources": []`.
- Document sources also include `source_type`, `document_name` and `page` (page may be absent).
- `mode` is always `"extractive_fallback"` until an LLM is connected. The app must show it.
- Raises `ValueError` if the question is blank -> HTTP 400.

### `embed_document_chunks(document_id, document_name, pages) -> list[dict]`
- `pages`: `[{"page": 1, "text": "..."}, ...]`, or one plain string for TXT files.
  The backend extracts the text from PDF/DOCX/TXT first.
- Returns chunk dicts: `id` (text, like `"doc3-chunk2"`), `content`, `embedding`,
  `source_type`, `document_id`, `document_name`, `page`.
- Returns `[]` if there is no text (for example a scanned PDF) -> report
  "no extractable text".
- Store the chunks in the database. For search and reasoning, pass
  memories + chunks together to `retrieve_memories`.
- Chunk ids are text, so the API and the app must accept both numeric and text ids.

## Typical flows

- Save memory: `embed_text(content)` + `extract_memory_metadata(content)` -> store.
- /search: load memories (and chunks) -> `retrieve_memories(query, items, top_k=5)`.
- /reason: `retrieve_memories(question, items, top_k=8)` -> `answer_from_memories(question, results)`.
- Never send embeddings to the mobile app.

## Known limits

- Score cutoffs (0.30 per item, 0.40 for the best item) are tuned on 10 sample memories.
  They may change after more testing.
- Rule-based tags and categories cover a small keyword list.

## To confirm with Tanushree

1. Can the backend import `ml` (run from the repo root)?
2. Which table or column stores chunk embeddings?
3. What exact JSON shape does /search return?