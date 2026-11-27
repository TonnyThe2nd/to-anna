"""Estatísticas e o contador "Dias que você me inspira"."""
from __future__ import annotations

from datetime import date

from fastapi import APIRouter, Depends

from ..auth import require_admin
from ..config import get_settings
from ..schemas import Stats
from ..storage import load_json, mutate_json

router = APIRouter(prefix="/api/stats", tags=["stats"])


def _since(stats: dict) -> date:
    """Prioridade: env SINCE_DATE > stats.json > padrão."""
    settings = get_settings()
    if settings.since_date_env:
        return settings.since_date_default()
    raw = stats.get("since_date")
    if raw:
        try:
            return date.fromisoformat(raw)
        except ValueError:
            pass
    return settings.since_date_default()


async def _build() -> dict:
    stats = await load_json("stats")
    since = _since(stats)
    # Conta o próprio dia de início (+1) e soma os "ticks" manuais do admin
    days = max(0, (date.today() - since).days + 1) + int(stats.get("extra_days", 0))
    messages = await load_json("messages")
    tracks = await load_json("tracks")
    goals = await load_json("goals")
    return {
        "days_inspired": days,
        "since_date": since,
        "total_messages": len(messages),
        "total_tracks": len(tracks),
        "total_goals_done": sum(1 for g in goals if g.get("done")),
    }


@router.get("", response_model=Stats)
async def get_stats() -> dict:
    return await _build()


@router.post("/tick", response_model=Stats, dependencies=[Depends(require_admin)])
async def tick() -> dict:
    def inc(stats: dict) -> None:
        stats["extra_days"] = int(stats.get("extra_days", 0)) + 1

    await mutate_json("stats", inc)
    return await _build()
