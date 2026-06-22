"""
ForgeMind AI — Configuration
"""

from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import List
import os


class Settings(BaseSettings):
    # AI
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"

    # PostgreSQL
    database_url: str = "postgresql://forgemind:forgemind_secret@localhost:5432/forgemind"

    # ChromaDB
    chroma_host: str = "localhost"
    chroma_port: int = 8001
    chroma_collection: str = "forgemind_docs"

    # Neo4j
    neo4j_uri: str = "bolt://localhost:7687"
    neo4j_user: str = "neo4j"
    neo4j_password: str = "forgemind_neo4j"

    # Backend — store as plain string, parse in property below
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    # Stored as raw string to avoid pydantic-settings JSON-parsing List fields
    cors_origins_raw: str = "http://localhost:3000"

    # Storage
    upload_dir: str = "./uploads"
    max_upload_size_mb: int = 50

    # Embeddings
    embedding_model: str = "sentence-transformers/all-mpnet-base-v2"
    embedding_device: str = "cpu"

    # Demo mode (fallback when services unavailable)
    demo_mode: bool = False

    class Config:
        env_prefix = ""
        # Map CORS_ORIGINS → cors_origins_raw
        env_file = "../.env"
        env_file_encoding = "utf-8"
        extra = "ignore"
        # Allow custom mapping
        populate_by_name = True

    @property
    def cors_origins(self) -> List[str]:
        """Parse CORS_ORIGINS from comma-separated string."""
        raw = self.cors_origins_raw.strip().strip("[]")
        return [o.strip().strip("\"'") for o in raw.split(",") if o.strip()]

    def is_demo_mode(self) -> bool:
        """Auto-detect demo mode if no API key or DB is available."""
        return self.demo_mode or not self.gemini_api_key


settings = Settings()

# Ensure upload directory exists
os.makedirs(settings.upload_dir, exist_ok=True)
