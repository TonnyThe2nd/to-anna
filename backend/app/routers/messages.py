"""Recados deixados pelos visitantes. Criar é público; ler exige X-Admin-Key."""
from __future__ import annotations

import random
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, status

from ..auth import require_admin
from ..schemas import Message, MessageCreate, MessageReceipt
from ..storage import load_json, mutate_json

router = APIRouter(prefix="/api/messages", tags=["messages"])

MAX_MESSAGES = 2000  # teto simples para o arquivo não crescer sem limite


@router.get("", response_model=list[Message], dependencies=[Depends(require_admin)])
async def list_messages() -> list[dict]:
    messages = await load_json("messages")
    return sorted(messages, key=lambda m: m["createdAt"], reverse=True)


@router.post("", response_model=MessageReceipt, status_code=status.HTTP_201_CREATED)
async def create_message(payload: MessageCreate) -> dict:
    new = {
        "id": f"m-{uuid.uuid4().hex[:10]}",
        "name": payload.name.strip(),
        "message": payload.message.strip(),
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }

    def add(messages: list) -> None:
        messages.append(new)
        if len(messages) > MAX_MESSAGES:
            del messages[: len(messages) - MAX_MESSAGES]

    await mutate_json("messages", add)

    content = await load_json("content")
    replies = content.get("messageReplies") or ["Seu recado pousou aqui como pétala em água calma."]
    reply = random.choice(replies).replace("{nome}", new["name"])
    return {"id": new["id"], "reply": reply}
