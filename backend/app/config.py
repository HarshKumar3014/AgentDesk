import os
from pydantic import model_validator
from pydantic_settings import BaseSettings

# Project root = two levels up from this file (backend/app/config.py → root)
_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
# Data lives under backend/ (one level up from app/), regardless of CWD
_BACKEND = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
_ENV_FILE = os.path.join(_ROOT, ".env")


class Settings(BaseSettings):
    # LLM backend: "ollama" or "groq"
    llm_backend: str = "ollama"

    # Ollama
    ollama_base_url: str = "http://localhost:11434"
    llm_model: str = "llama3:latest"
    embed_model: str = "nomic-embed-text"

    # Groq (used when llm_backend="groq")
    groq_api_key: str = ""
    groq_model: str = "llama-3.1-8b-instant"

    # ChromaDB (local, in-process)
    chroma_path: str = "./data/chroma"
    chroma_collection: str = "incidents"

    # SQLite
    db_path: str = "./data/incidents.db"

    # Mock ServiceNow Table API base (used by ServiceNowClient)
    servicenow_base_url: str = "http://localhost:8000"
    servicenow_user: str = "admin"
    servicenow_password: str = "admin"

    # Governance thresholds
    grounding_threshold: float = 0.6
    auto_resolve_max_urgency: int = 2

    # Dataset
    hf_dataset: str = "HugBor/servicenow_incidents_25k_slm4"
    dataset_sample_size: int = 25000

    @model_validator(mode="after")
    def _anchor_paths(self):
        # Resolve relative data paths against backend/ so CWD doesn't matter
        if not os.path.isabs(self.db_path):
            self.db_path = os.path.normpath(os.path.join(_BACKEND, self.db_path))
        if not os.path.isabs(self.chroma_path):
            self.chroma_path = os.path.normpath(os.path.join(_BACKEND, self.chroma_path))
        return self

    class Config:
        env_file = _ENV_FILE
        env_file_encoding = "utf-8"


settings = Settings()
