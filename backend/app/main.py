import json
from io import BytesIO
from contextlib import asynccontextmanager

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from pypdf import PdfReader
from docx import Document as DocxDocument

from backend.app.database import Base, engine, get_db
from backend.app import models

from ml.embeddings import embed_text
from ml.metadata import extract_memory_metadata
from ml.retrieval import retrieve_memories
from ml.reasoning import answer_from_memories
from ml.chunking import embed_document_chunks


# ==========================================
# DATABASE SETUP
# ==========================================

Base.metadata.create_all(bind=engine)


# ==========================================
# LOAD ML MODEL AT STARTUP
# ==========================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    embed_text("warm up")
    yield


app = FastAPI(
    title="ChronoMind AI Backend",
    lifespan=lifespan
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081",
        "http://127.0.0.1:8081",
        "http://localhost:19006",
        "http://127.0.0.1:19006",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# REQUEST MODELS
# ==========================================

class MemoryCreate(BaseModel):
    content: str = Field(min_length=1)
    memory_date: str | None = None
    category: str | None = None
    tags: list[str] = Field(default_factory=list)


class SearchRequest(BaseModel):
    query: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=10)


class ReasonRequest(BaseModel):
    question: str = Field(min_length=1)
    top_k: int = Field(default=8, ge=1, le=10)


# ==========================================
# HEALTH API
# ==========================================

@app.get("/health")
def health():
    return {"status": "ok"}


# ==========================================
# CREATE MEMORY API
# ==========================================

@app.post("/memories")
def create_memory(
    request: MemoryCreate,
    db: Session = Depends(get_db)
):

    content = request.content.strip()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Content cannot be empty"
        )

    try:
        # Extract metadata
        metadata = extract_memory_metadata(content)

        # Generate embedding
        embedding = embed_text(content)

        memory_date = (
            request.memory_date
            if request.memory_date is not None
            else metadata["memory_date"]
        )

        category = (
            request.category
            if request.category is not None
            else metadata["category"]
        )

        tags = request.tags or metadata["tags"]

        # Create memory record
        memory = models.Memory(
            content=content,
            memory_date=memory_date,
            category=category,
            tags_json=json.dumps(tags),
            embedding_json=json.dumps(embedding)
        )

        db.add(memory)
        db.commit()
        db.refresh(memory)

        return {
            "id": memory.id,
            "content": memory.content,
            "created_at": memory.created_at,
            "memory_date": memory.memory_date,
            "category": memory.category,
            "tags": tags
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to save memory."
        )


# ==========================================
# GET ALL MEMORIES API
# ==========================================

@app.get("/memories")
def get_memories(
    db: Session = Depends(get_db)
):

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
                "tags": json.loads(
                    memory.tags_json or "[]"
                )
            }
            for memory in memories
        ]
    }


# ==========================================
# GET ALL SEARCHABLE DATA
# MEMORIES + DOCUMENT CHUNKS
# ==========================================

def get_all_searchable_data(db: Session):

    searchable_data = []

    # Get saved memories
    memories = db.query(models.Memory).all()

    for memory in memories:

        searchable_data.append({
            "id": memory.id,
            "content": memory.content,
            "embedding_json": memory.embedding_json,
            "memory_date": memory.memory_date,
            "category": memory.category,
            "tags": json.loads(
                memory.tags_json or "[]"
            ),
            "source_type": "memory"
        })

    # Get uploaded document chunks
    document_chunks = (
        db.query(models.DocumentChunk).all()
    )

    for chunk in document_chunks:

        searchable_data.append({
            "id": chunk.id,
            "content": chunk.content,
            "embedding_json": chunk.embedding_json,
            "source_type": "document",
            "document_id": chunk.document_id,
            "document_name": chunk.document_name,
            "page": chunk.page
        })

    return searchable_data


# ==========================================
# SEMANTIC MEMORY SEARCH API
# ==========================================

@app.post("/search")
def search_memories(
    request: SearchRequest,
    db: Session = Depends(get_db)
):

    memory_data = get_all_searchable_data(db)

    try:

        results = retrieve_memories(
            request.query,
            memory_data,
            request.top_k
        )

        return {
            "results": results
        }

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# ==========================================
# MEMORY REASONING API
# ==========================================

@app.post("/reason")
def reason_about_memories(
    request: ReasonRequest,
    db: Session = Depends(get_db)
):

    memory_data = get_all_searchable_data(db)

    try:

        retrieved = retrieve_memories(
            request.question,
            memory_data,
            request.top_k
        )

        answer = answer_from_memories(
            request.question,
            retrieved
        )

        return answer

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# ==========================================
# DOCUMENT UPLOAD API
# SUPPORTS PDF, DOCX AND TXT
# ==========================================

@app.post("/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    filename = file.filename or ""

    extension = filename.lower().rsplit(".", 1)[-1]

    if extension not in ["pdf", "docx", "txt"]:

        raise HTTPException(
            status_code=400,
            detail="Only PDF, DOCX and TXT files are supported."
        )

    try:

        file_content = await file.read()

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        # ----------------------------------
        # EXTRACT TEXT FROM PDF
        # ----------------------------------

        if extension == "pdf":

            pdf = PdfReader(
                BytesIO(file_content)
            )

            pages = [
                {
                    "page": page_number,
                    "text": page.extract_text() or ""
                }
                for page_number, page in enumerate(
                    pdf.pages,
                    start=1
                )
            ]

        # ----------------------------------
        # EXTRACT TEXT FROM DOCX
        # ----------------------------------

        elif extension == "docx":

            document = DocxDocument(
                BytesIO(file_content)
            )

            text = "\n".join(
                paragraph.text
                for paragraph in document.paragraphs
            )

            pages = text

        # ----------------------------------
        # EXTRACT TEXT FROM TXT
        # ----------------------------------

        else:

            text = file_content.decode("utf-8-sig")

            pages = text

        # ----------------------------------
        # CHECK EXTRACTED TEXT
        # ----------------------------------

        if isinstance(pages, list):

            has_text = any(
                page["text"].strip()
                for page in pages
            )

        else:

            has_text = bool(pages.strip())

        if not has_text:

            raise HTTPException(
                status_code=400,
                detail="No readable text found in the document."
            )

        # ----------------------------------
        # CREATE DOCUMENT RECORD
        # ----------------------------------

        new_document = models.Document(
            document_name=filename,
            file_type=extension
        )

        db.add(new_document)

        # Get document ID without committing yet
        db.flush()

        # ----------------------------------
        # GENERATE CHUNKS AND EMBEDDINGS
        # USING SAMIKSHA'S ML CODE
        # ----------------------------------

        chunks = embed_document_chunks(
            new_document.id,
            filename,
            pages
        )

        # ----------------------------------
        # SAVE DOCUMENT CHUNKS IN DATABASE
        # ----------------------------------

        for chunk in chunks:

            document_chunk = models.DocumentChunk(
                id=chunk["id"],
                document_id=new_document.id,
                content=chunk["content"],
                embedding_json=json.dumps(
                    chunk["embedding"]
                ),
                source_type="document",
                document_name=filename,
                page=chunk["page"]
            )

            db.add(document_chunk)

        # Save document and chunks together
        db.commit()

        return {
            "message": "Document uploaded successfully",
            "document_id": new_document.id,
            "document_name": filename,
            "total_chunks": len(chunks)
        }

    except HTTPException:

        db.rollback()
        raise

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Document processing failed."
        )

    finally:

        await file.close()