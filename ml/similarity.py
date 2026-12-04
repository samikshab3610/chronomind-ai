"""Cosine similarity for ChronoMind AI."""

import numpy as np


def cosine_similarity(query_vector, memory_vector):
    """Return cosine similarity (float between -1 and 1).

    Returns 0.0 if either vector is empty or has zero length.
    Raises ValueError if the two vectors have different sizes.
    """
    a = np.asarray(query_vector, dtype=float)
    b = np.asarray(memory_vector, dtype=float)

    if a.size == 0 or b.size == 0:
        return 0.0
    if a.shape != b.shape:
        raise ValueError(f"Vector size mismatch: {a.shape} vs {b.shape}")

    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0

    return float(np.dot(a, b) / (norm_a * norm_b))