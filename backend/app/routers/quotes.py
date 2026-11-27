"""Frases rotativas sobre a presença dela (escritas para ela, em segunda pessoa)."""
from __future__ import annotations

import random
import uuid

from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import require_admin
from ..schemas import Quote, QuoteCreate
from ..storage import load_json, mutate_json

router = APIRouter(prefix="/api/quotes", tags=["quotes"])


@router.get("", response_model=list[Quote])
async def list_quotes() -> list[dict]:
    return await load_json("quotes")


# Declarada antes de qualquer rota com parâmetro para não ser capturada como {id}
@router.get("/random", response_model=Quote)
async def random_quote() -> dict:
    quotes = await load_json("quotes")
    if not quotes:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Nenhuma frase cadastrada ainda.")
    return random.choice(quotes)


@router.post("", response_model=Quote, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
async def create_quote(payload: QuoteCreate) -> dict:
    new = {"id": f"q-{uuid.uuid4().hex[:8]}", "text": payload.text.strip()}

    def add(quotes: list) -> dict:
        quotes.append(new)
        return new

    return await mutate_json("quotes", add)
