"""Modelos Pydantic v2. Os JSONs usam camelCase para casar com o front Angular."""
from __future__ import annotations

from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    """Aceita e devolve camelCase (coverUrl), mas permite snake_case no Python."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


# ───────────── Faixas ─────────────
class TrackBase(CamelModel):
    title: str = Field(min_length=1, max_length=120)
    artist: str = Field(min_length=1, max_length=120)
    cover_url: str = Field(default="", max_length=2048)
    audio_url: str = Field(min_length=1, max_length=2048)
    source: Literal["file", "youtube"] = "file"
    lrc: str | None = None
    plain_lyrics: str | None = None
    duration_sec: int = Field(default=0, ge=0)


class TrackCreate(TrackBase):
    pass


class Track(TrackBase):
    id: str


class Lyrics(CamelModel):
    lrc: str | None = None
    plain_lyrics: str | None = None
    fallback: str


# ───────────── Frases ─────────────
class QuoteCreate(CamelModel):
    text: str = Field(min_length=3, max_length=400)


class Quote(QuoteCreate):
    id: str


# ───────────── Recados ─────────────
class MessageCreate(CamelModel):
    name: str = Field(min_length=1, max_length=60)
    message: str = Field(min_length=2, max_length=1000)


class Message(MessageCreate):
    id: str
    created_at: datetime


class MessageReceipt(CamelModel):
    id: str
    reply: str


# ───────────── Metas ─────────────
class GoalCreate(CamelModel):
    title: str = Field(min_length=2, max_length=160)
    description: str = Field(default="", max_length=600)


class GoalUpdate(CamelModel):
    title: str | None = Field(default=None, min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=600)
    done: bool | None = None


class Goal(GoalCreate):
    id: str
    done: bool = False
    done_at: datetime | None = None


# ───────────── Timeline "O que eu sinto" ─────────────
class TimelineMoment(CamelModel):
    id: str
    number: int
    title: str
    text: str


# ───────────── Estatísticas ─────────────
class Stats(BaseModel):
    """Mantido em snake_case conforme o contrato pedido: { days_inspired, ... }."""

    days_inspired: int
    since_date: date
    total_messages: int
    total_tracks: int
    total_goals_done: int
