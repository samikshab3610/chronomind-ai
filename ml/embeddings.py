"""Text embeddings for ChronoMind AI (all-MiniLM-L6-v2, 384 dimensions)."""

import os

os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

from sentence_transformers import SentenceTransformer

MODEL_NAME = "all-MiniLM-L6-v2"
EMBEDDING_DIM = 384

_model = None  # loaded once, then reused


def _get_model():
    """Load the model on first use only (loading is slow)."""
    global _model
    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)
    return _model


def embed_text(text):
    """Return the embedding of `text` as a plain list of 384 floats.

    Raises ValueError if text is not a string or is empty/blank.
    """
    if not isinstance(text, str) or not text.strip():
        raise ValueError("embed_text needs a non-empty string.")
    vector = _get_model().encode(text.strip())
    return [float(x) for x in vector]