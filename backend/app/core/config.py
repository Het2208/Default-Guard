"""Core configuration and settings for DefaultGuard application."""

import os
from typing import List, Union
import json
from pathlib import Path
from pydantic import field_validator
from pydantic_settings import BaseSettings

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent.parent
BACKEND_ROOT = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    PROJECT_NAME: str = "DefaultGuard"
    API_V1_STR: str = "/api/v1"
    
    # Database (supports Render PostgreSQL or local SQLite)
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        f"sqlite:///{BACKEND_ROOT}/defaultguard.db"
    )
    
    # Model configuration
    MODEL_PATH: str = os.getenv(
        "MODEL_PATH",
        str(PROJECT_ROOT / "balanced_random_forest.pkl")
    )
    
    # Classification threshold
    CLASSIFICATION_THRESHOLD: float = float(os.getenv("CLASSIFICATION_THRESHOLD", "0.5"))
    
    # CORS (Strict production origins; defaults to localhost, supports comma-separated or JSON list via env)
    BACKEND_CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://default-guard.vercel.app",
        "https://loan-default-prediction.vercel.app"
    ]

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            v_stripped = v.strip()
            if v_stripped.startswith("[") and v_stripped.endswith("]"):
                try:
                    return json.loads(v_stripped)
                except Exception:
                    pass
            return [origin.strip() for origin in v.split(",") if origin.strip()]
        elif isinstance(v, list):
            return [str(origin).strip() for origin in v if str(origin).strip()]
        return v
    
    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
