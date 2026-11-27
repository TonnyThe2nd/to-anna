"""Ponto de entrada da API Sakura Muse."""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .routers import goals, messages, quotes, stats, timeline, tracks
from .storage import init_storage


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Seed automático: no Render free o disco é efêmero, então a cada boot
    # os JSONs ausentes são recriados a partir de app/data.
    init_storage()
    yield


settings = get_settings()

app = FastAPI(
    title="Sakura Muse API",
    description="API do site-tributo Sakura Muse — sem banco de dados, só JSON e carinho.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-Admin-Key"],
)


@app.get("/health", tags=["health"])
async def health() -> dict:
    return {"status": "ok"}


for r in (tracks, quotes, messages, goals, stats, timeline):
    app.include_router(r.router)
