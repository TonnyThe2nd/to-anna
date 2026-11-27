"""Metas — o checklist de quem quer evoluir à altura do seu sorriso."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status

from ..auth import require_admin
from ..schemas import Goal, GoalCreate, GoalUpdate
from ..storage import load_json, mutate_json

router = APIRouter(prefix="/api/goals", tags=["goals"])


@router.get("", response_model=list[Goal])
async def list_goals() -> list[dict]:
    return await load_json("goals")


@router.post("", response_model=Goal, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
async def create_goal(payload: GoalCreate) -> dict:
    new = {
        "id": f"g-{uuid.uuid4().hex[:8]}",
        "title": payload.title.strip(),
        "description": payload.description.strip(),
        "done": False,
        "doneAt": None,
    }

    def add(goals: list) -> dict:
        goals.append(new)
        return new

    return await mutate_json("goals", add)


@router.patch("/{goal_id}", response_model=Goal, dependencies=[Depends(require_admin)])
async def update_goal(goal_id: str, payload: GoalUpdate) -> dict:
    changes = payload.model_dump(exclude_unset=True)

    def apply(goals: list) -> dict | None:
        for g in goals:
            if g["id"] != goal_id:
                continue
            if "title" in changes and changes["title"] is not None:
                g["title"] = changes["title"].strip()
            if "description" in changes and changes["description"] is not None:
                g["description"] = changes["description"].strip()
            if "done" in changes and changes["done"] is not None:
                g["done"] = changes["done"]
                g["doneAt"] = datetime.now(timezone.utc).isoformat() if changes["done"] else None
            return g
        return None

    updated = await mutate_json("goals", apply)
    if updated is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Meta não encontrada.")
    return updated


@router.delete(
    "/{goal_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_model=None,
    response_class=Response,
    dependencies=[Depends(require_admin)],
)
async def delete_goal(goal_id: str) -> Response:
    def remove(goals: list) -> bool:
        before = len(goals)
        goals[:] = [g for g in goals if g["id"] != goal_id]
        return len(goals) != before

    if not await mutate_json("goals", remove):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Meta não encontrada.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
