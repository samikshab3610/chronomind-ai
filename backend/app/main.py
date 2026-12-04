import json
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app import models


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="ChronoMind AI Backend",
    description="Personal memory assistant API: save, search and reason over memories.",
    version="0.1.0",
)
# CORS configuration for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081",
        "http://127.0.0.1:8081",
        "http://localhost:19006",
        "http://127.0.0.1:19006",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request model for creating a memory
class MemoryCreate(BaseModel):
    content: str = Field(min_length=1)
    memory_date: Optional[str] = None
    category: Optional[str] = None
    tags: list[str] = Field(default_factory=list)


# Response model
class MemoryResponse(BaseModel):
    id: int
    content: str
    created_at: datetime
    memory_date: Optional[str]
    category: Optional[str]
    tags: list[str]


# Health response
class HealthResponse(BaseModel):
    status: str


# Health API
@app.get("/health", response_model=HealthResponse, tags=["System"])
async def health_check() -> HealthResponse:
    return HealthResponse(status="ok")


# Save Memory API
@app.post(
    "/memories",
    response_model=MemoryResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Memories"],
)
def create_memory(
    memory: MemoryCreate,
    db: Session = Depends(get_db),
):
    # Remove unnecessary spaces
    content = memory.content.strip()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Memory content cannot be empty."
        )

    # Create database object
    new_memory = models.Memory(
        content=content,
        memory_date=memory.memory_date,
        category=memory.category,
        tags_json=json.dumps(memory.tags),
    )

    # Save memory to database
    db.add(new_memory)
    db.commit()
    db.refresh(new_memory)

    # Return saved memory
    return MemoryResponse(
        id=new_memory.id,
        content=new_memory.content,
        created_at=new_memory.created_at,
        memory_date=new_memory.memory_date,
        category=new_memory.category,
        tags=json.loads(new_memory.tags_json),
    )
    # Get All Memories API
@app.get("/memories", tags=["Memories"])
def get_memories(db: Session = Depends(get_db)):
    memories = (
        db.query(models.Memory)
        .order_by(models.Memory.created_at.desc())
        .all()
    )

    return {
        "items": [
            {
                "id": memory.id,
                "content": memory.content,
                "created_at": memory.created_at,
                "memory_date": memory.memory_date,
                "category": memory.category,
                "tags": json.loads(memory.tags_json or "[]"),
            }
            for memory in memories
        ]
    }
    # Search request model
class SearchRequest(BaseModel):
    query: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=10)


# Memory Search API
@app.post("/search", tags=["Search"])
def search_memories(
    request: SearchRequest,
    db: Session = Depends(get_db),
):
    query_words = set(request.query.lower().split())

    memories = db.query(models.Memory).all()

    results = []

    for memory in memories:
        content_words = set(memory.content.lower().split())

        matching_words = query_words.intersection(content_words)

        if matching_words:
            score = len(matching_words) / len(query_words)

            results.append({
                "id": memory.id,
                "content": memory.content,
                "score": round(score, 2),
                "memory_date": memory.memory_date
            })

    results.sort(key=lambda item: item["score"], reverse=True)

    return {
        "results": results[:request.top_k]
    }
    # Reasoning request model
class ReasonRequest(BaseModel):
    question: str = Field(min_length=1)
    top_k: int = Field(default=8, ge=1, le=10)


# AI Reasoning API
@app.post("/reason", tags=["Reasoning"])
def reason_over_memories(
    request: ReasonRequest,
    db: Session = Depends(get_db),
):
    # Get saved memories
    memories = (
        db.query(models.Memory)
        .order_by(models.Memory.created_at.desc())
        .limit(request.top_k)
        .all()
    )

    if not memories:
        return {
            "answer": "I could not find any saved memories to answer this question.",
            "sources": [],
            "mode": "extractive_fallback"
        }

    # Prepare source memories
    sources = [
        {
            "id": memory.id,
            "content": memory.content
        }
        for memory in memories
    ]

    # Basic extractive fallback
    answer = "Based on your saved memories: " + " ".join(
        memory.content for memory in memories
    )

    return {
        "answer": answer,
        "sources": sources,
        "mode": "extractive_fallback"
    }