from ml.metadata import extract_memory_metadata
from ml.sample_memories import SAMPLE_MEMORIES

for m in SAMPLE_MEMORIES:
    meta = extract_memory_metadata(m["content"], reference_year=2026)
    print(f"id={m['id']:>2}  {meta['memory_date']}  {meta['category']:<10}  {meta['tags']}")

first = extract_memory_metadata(SAMPLE_MEMORIES[0]["content"], reference_year=2026)
assert first["category"] == "Learning"
assert "Python" in first["tags"]
assert first["memory_date"] == "2026-10-03"

s3 = extract_memory_metadata(SAMPLE_MEMORIES[4]["content"], reference_year=2026)
assert "S3" in s3["tags"] and "cloud storage" in s3["tags"]

# Explicit year in the text wins over reference_year
assert extract_memory_metadata("On 12 March 2025 I went to a wedding.", 2026)["memory_date"] == "2025-03-12"

# Impossible date -> None (no invented date)
assert extract_memory_metadata("On 31 February I did something.", 2026)["memory_date"] is None

# No date -> None
assert extract_memory_metadata("I like tea.", 2026)["memory_date"] is None

# Bad input never crashes
for bad in (None, "", "   ", 123):
    assert extract_memory_metadata(bad) == {"category": "General", "tags": [], "memory_date": None}

print("ALL TESTS PASSED")