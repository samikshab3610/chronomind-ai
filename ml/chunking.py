"""Document chunking + embeddings for ChronoMind AI."""

from ml.embeddings import embed_text

CHUNK_SIZE = 800
CHUNK_OVERLAP = 150


def chunk_text(text, chunk_size=CHUNK_SIZE, overlap=CHUNK_OVERLAP):
    """Split text into overlapping chunks, never cutting a word in half.

    Returns [] for empty or blank text.
    """
    if not isinstance(text, str):
        return []
    text = " ".join(text.split())
    if not text:
        return []

    chunks = []
    start = 0
    n = len(text)
    while start < n:
        end = min(start + chunk_size, n)
        if end < n:
            space = text.rfind(" ", start + chunk_size // 2, end)
            if space != -1:
                end = space
        piece = text[start:end].strip()
        if piece:
            chunks.append(piece)
        if end >= n:
            break
        start = max(end - overlap, start + 1)
        while start < n and text[start - 1] != " ":
            start += 1  # begin the next chunk at the start of a word
    return chunks


def embed_document_chunks(document_id, document_name, pages):
    """Chunk and embed a document.

    pages: list of {"page": int or None, "text": str}, or one plain string (TXT).
    Returns a list of chunk dicts (with 384-number "embedding") that can be
    passed straight to retrieve_memories. Returns [] if there is no text
    (for example a scanned PDF with no text layer).
    """
    if isinstance(pages, str):
        pages = [{"page": None, "text": pages}]

    chunks = []
    counter = 0
    for page in pages or []:
        page_number = page.get("page")
        for piece in chunk_text(page.get("text") or ""):
            counter += 1
            chunks.append({
                "id": f"doc{document_id}-chunk{counter}",
                "content": piece,
                "embedding": embed_text(piece),
                "source_type": "document",
                "document_id": document_id,
                "document_name": document_name,
                "page": page_number,
            })
    return chunks