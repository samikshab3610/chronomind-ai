
import json

from backend.app.database import SessionLocal
from backend.app import models
from ml.embeddings import embed_text


def backfill_embeddings():
    db = SessionLocal()

    try:
        memories = (
            db.query(models.Memory)
            .filter(
                (models.Memory.embedding_json.is_(None))
                | (models.Memory.embedding_json == "")
            )
            .all()
        )

        print(f"Found {len(memories)} memories without embeddings.")

        updated = 0

        for memory in memories:
            embedding = embed_text(memory.content)

            memory.embedding_json = json.dumps(embedding)

            updated += 1

            print(f"Generated embedding for memory ID: {memory.id}")

        db.commit()

        print(f"\nSuccessfully updated {updated} memories.")

    except Exception as error:
        db.rollback()
        print("Backfill failed:", error)

    finally:
        db.close()


if __name__ == "__main__":
    backfill_embeddings()
