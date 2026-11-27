"""Persistência simples em arquivos JSON.

- Na inicialização, cada coleção é carregada para a memória.
- Se o arquivo não existir em DATA_DIR, ele é criado a partir do seed (app/data).
- Cada escrita grava o arquivo inteiro de forma atômica (arquivo temporário + replace).
- Um asyncio.Lock por coleção evita condições de corrida entre requisições simultâneas.
"""
from __future__ import annotations

import asyncio
import json
import os
import shutil
import tempfile
from copy import deepcopy
from pathlib import Path
from typing import Any, Awaitable, Callable, TypeVar

from .config import SEED_DIR, get_settings

T = TypeVar("T")

COLLECTIONS = ("tracks", "quotes", "messages", "goals", "stats", "timeline", "content")

# Valores usados apenas se nem o arquivo de dados nem o seed existirem
_EMPTY: dict[str, Any] = {
    "tracks": [],
    "quotes": [],
    "messages": [],
    "goals": [],
    "stats": {"since_date": None, "extra_days": 0},
    "timeline": [],
    "content": {},
}

_cache: dict[str, Any] = {}
_locks: dict[str, asyncio.Lock] = {}


def _path(name: str) -> Path:
    return get_settings().data_dir / f"{name}.json"


def _read_file(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as fh:
        return json.load(fh)


def _write_file(path: Path, data: Any) -> None:
    """Escrita atômica: evita JSON corrompido se o processo morrer no meio."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=f".{path.stem}-", suffix=".json", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False, indent=2)
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def _ensure_seeded(name: str) -> Path:
    """Garante que o arquivo exista em DATA_DIR, copiando do seed quando preciso."""
    target = _path(name)
    if target.exists():
        return target
    seed = SEED_DIR / f"{name}.json"
    target.parent.mkdir(parents=True, exist_ok=True)
    if seed.exists() and seed.resolve() != target.resolve():
        shutil.copyfile(seed, target)
    else:
        _write_file(target, deepcopy(_EMPTY[name]))
    return target


def init_storage() -> None:
    """Chamado no startup: cria/semeia os arquivos e carrega tudo para a memória."""
    for name in COLLECTIONS:
        path = _ensure_seeded(name)
        try:
            _cache[name] = _read_file(path)
        except (json.JSONDecodeError, OSError):
            # Arquivo corrompido: volta para o seed para o site nunca ficar fora do ar
            seed = SEED_DIR / f"{name}.json"
            _cache[name] = _read_file(seed) if seed.exists() else deepcopy(_EMPTY[name])
            _write_file(path, _cache[name])
        _locks[name] = asyncio.Lock()


def _lock(name: str) -> asyncio.Lock:
    if name not in _locks:
        _locks[name] = asyncio.Lock()
    return _locks[name]


async def load_json(name: str) -> Any:
    """Retorna uma CÓPIA dos dados da coleção (quem chama pode alterar à vontade)."""
    async with _lock(name):
        if name not in _cache:
            _cache[name] = _read_file(_ensure_seeded(name))
        return deepcopy(_cache[name])


async def save_json(name: str, data: Any) -> None:
    """Substitui a coleção inteira na memória e no disco."""
    async with _lock(name):
        _cache[name] = deepcopy(data)
        await asyncio.to_thread(_write_file, _path(name), data)


async def mutate_json(name: str, fn: Callable[[Any], T | Awaitable[T]]) -> T:
    """Leitura-modificação-escrita atômica sob o mesmo lock.

    `fn` recebe uma cópia mutável dos dados, altera-a e retorna um resultado qualquer.
    """
    async with _lock(name):
        if name not in _cache:
            _cache[name] = _read_file(_ensure_seeded(name))
        data = deepcopy(_cache[name])
        result = fn(data)
        if asyncio.iscoroutine(result):
            result = await result
        _cache[name] = data
        await asyncio.to_thread(_write_file, _path(name), data)
        return result  # type: ignore[return-value]
