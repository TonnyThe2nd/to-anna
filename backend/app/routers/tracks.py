"""Faixas do player + lyrics (LRC sincronizado ou texto puro)."""
from __future__ import annotations

import random
import uuid

from fastapi import APIRouter, Depends, HTTPException, Response, status

from ..auth import require_admin
from ..schemas import Lyrics, Track, TrackCreate
from ..storage import load_json, mutate_json

router = APIRouter(prefix="/api/tracks", tags=["tracks"])


async def _find(track_id: str) -> dict:
    tracks = await load_json("tracks")
    for t in tracks:
        if t["id"] == track_id:
            return t
    raise HTTPException(status.HTTP_404_NOT_FOUND, "Faixa não encontrada.")


@router.get("", response_model=list[Track])
async def list_tracks() -> list[dict]:
    return await load_json("tracks")


@router.get("/{track_id}", response_model=Track)
async def get_track(track_id: str) -> dict:
    return await _find(track_id)


@router.get("/{track_id}/lyrics", response_model=Lyrics)
async def get_lyrics(track_id: str) -> dict:
    track = await _find(track_id)
    content = await load_json("content")
    fallbacks = content.get("lyricsFallback") or ["Deixe a melodia te guiar por essa pétala de som…"]
    return {
        "lrc": track.get("lrc"),
        "plainLyrics": track.get("plainLyrics"),
        "fallback": random.choice(fallbacks),
    }


@router.post("", response_model=Track, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
async def create_track(payload: TrackCreate) -> dict:
    new = {"id": f"trk-{uuid.uuid4().hex[:8]}", **payload.model_dump(by_alias=True)}

    def add(tracks: list) -> dict:
        tracks.append(new)
        return new

    return await mutate_json("tracks", add)


@router.delete(
    "/{track_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_model=None,
    response_class=Response,
    dependencies=[Depends(require_admin)],
)
async def delete_track(track_id: str) -> Response:
    def remove(tracks: list) -> bool:
        before = len(tracks)
        tracks[:] = [t for t in tracks if t["id"] != track_id]
        return len(tracks) != before

    if not await mutate_json("tracks", remove):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Faixa não encontrada.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
