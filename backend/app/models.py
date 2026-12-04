from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import func

from backend.app.database import Base

from io import BytesIO
from fastapi import UploadFile, File
from pypdf import PdfReader
from docx import Document as DocxDocument

from ml.chunking import embed_document_chunks


class Memory(Base):
    __tablename__ = "memories"

    id = Column(Integer, primary_key=True, index=True)

    content = Column(Text, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    memory_date = Column(String, nullable=True)

    category = Column(String, nullable=True)

    tags_json = Column(Text, nullable=True)

    embedding_json = Column(Text, nullable=True)
    # Document table
class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)

    document_name = Column(String, nullable=False)

    file_type = Column(String, nullable=False)

    uploaded_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


# Document chunks table
class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(String, primary_key=True)

    document_id = Column(
        Integer,
        ForeignKey("documents.id"),
        nullable=False
    )

    content = Column(Text, nullable=False)

    embedding_json = Column(Text, nullable=True)

    source_type = Column(String, default="document")

    document_name = Column(String, nullable=False)

    page = Column(Integer, nullable=True)