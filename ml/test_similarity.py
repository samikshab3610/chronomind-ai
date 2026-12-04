from ml.embeddings import embed_text
from ml.similarity import cosine_similarity

similar_1 = "I started learning Python."
similar_2 = "I began studying programming."
unrelated = "The pizza at the party was delicious."

v1 = embed_text(similar_1)
v2 = embed_text(similar_2)
v3 = embed_text(unrelated)

score_similar = cosine_similarity(v1, v2)
score_unrelated = cosine_similarity(v1, v3)
score_same = cosine_similarity(v1, v1)

print(f"similar   : {score_similar:.3f}  ({similar_1} <-> {similar_2})")
print(f"unrelated : {score_unrelated:.3f}  ({similar_1} <-> {unrelated})")
print(f"same text : {score_same:.3f}")

assert abs(score_same - 1.0) < 1e-6, "Same text should score 1.0"
assert score_similar > score_unrelated, "Similar pair should beat unrelated pair"
assert cosine_similarity([], v1) == 0.0, "Empty vector should give 0.0"

print("ALL TESTS PASSED")