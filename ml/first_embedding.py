from sentence_transformers import SentenceTransformer

print("Loading model (first run downloads it, please wait)...")
model = SentenceTransformer("all-MiniLM-L6-v2")

text = "ChronoMind stores memories."
vector = model.encode(text)

print("Type :", type(vector))
print("Shape:", vector.shape)
print("First 5 numbers:", vector[:5])