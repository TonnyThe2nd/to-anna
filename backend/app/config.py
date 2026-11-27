"""Configuração lida de variáveis de ambiente (com suporte a arquivo .env local)."""
from __future__ import annotations

import os
from datetime import date
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

# Carrega backend/.env quando existir (útil em desenvolvimento local)
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

# Pasta com os JSONs versionados no repositório — funcionam como SEED
SEED_DIR = Path(__file__).resolve().parent / "data"


class Settings:
    def __init__(self) -> None:
        self.admin_api_key: str = os.getenv("ADMIN_API_KEY", "")
        raw_origins = os.getenv("CORS_ORIGINS", "http://localhost:4200,http://127.0.0.1:4200")
        self.cors_origins: list[str] = [o.strip().rstrip("/") for o in raw_origins.split(",") if o.strip()]
        self.since_date_env: str | None = os.getenv("SINCE_DATE") or None
        # DATA_DIR permite apontar para um disco persistente; por padrão grava ao lado do seed
        self.data_dir: Path = Path(os.getenv("DATA_DIR", str(SEED_DIR)))

    def since_date_default(self) -> date:
        if self.since_date_env:
            try:
                return date.fromisoformat(self.since_date_env)
            except ValueError:
                pass
        return date(2026, 1, 1)


@lru_cache
def get_settings() -> Settings:
    return Settings()
