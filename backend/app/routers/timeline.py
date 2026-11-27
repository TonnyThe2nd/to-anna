"""Momentos da seção "O que eu sinto"."""
from __future__ import annotations

from fastapi import APIRouter

from ..schemas import TimelineMoment
from ..storage import load_json

router = APIRouter(prefix="/api/timeline", tags=["timeline"])


@router.get("", response_model=list[TimelineMoment])
async def list_moments() -> list[dict]:
    moments = await load_json("timeline")
    return sorted(moments, key=lambda m: m["number"])
