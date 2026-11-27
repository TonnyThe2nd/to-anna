"""Importa letras para frontend/public/data/tracks.json.

Uso (na pasta backend/):
    python scripts/import_lyrics.py letras.json

O arquivo pode ser uma lista de músicas ou {"musicas": [...]}. Cada item:
    {
      "titulo": "Into You",
      "letra_sincronizada": [{"tempo": "00:03.89", "texto": "..."}],  -> vira `lrc`
      "letra": "linha 1\\nlinha 2"                                     -> vira `plainLyrics`
    }
A faixa é encontrada pelo título (sem diferenciar maiúsculas/acentos).
Campos nulos são ignorados, então nada já existente é apagado.

Opções:
    --offset-ms N   adianta (+) ou atrasa (-) todas as linhas sincronizadas,
                    útil quando o vídeo do YouTube tem introdução.
"""
from __future__ import annotations

import argparse
import io
import json
import re
import sys
import unicodedata
from pathlib import Path

# O site é estático: as faixas vivem em frontend/public/data/tracks.json
TRACKS = Path(__file__).resolve().parents[2] / "frontend" / "public" / "data" / "tracks.json"
TIME = re.compile(r"^(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?$")


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", s.lower())


def to_seconds(t: str) -> float:
    m = TIME.match(t.strip())
    if not m:
        raise ValueError(f"tempo inválido: {t!r}")
    frac = int(m[3]) / 10 ** len(m[3]) if m[3] else 0
    return int(m[1]) * 60 + int(m[2]) + frac


def fmt(sec: float) -> str:
    sec = max(0.0, sec)
    return f"{int(sec // 60):02d}:{sec % 60:05.2f}"


def build_lrc(lines: list[dict], offset_ms: int) -> tuple[str, float]:
    out, last = [], 0.0
    for item in lines:
        t = to_seconds(item["tempo"]) + offset_ms / 1000
        last = max(last, t)
        out.append(f"[{fmt(t)}]{str(item.get('texto', '')).strip()}")
    return "\n".join(out), last


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("arquivo")
    ap.add_argument("--offset-ms", type=int, default=0)
    args = ap.parse_args()

    data = json.load(io.open(args.arquivo, encoding="utf-8"))
    songs = data.get("musicas", []) if isinstance(data, dict) else data
    tracks = json.load(io.open(TRACKS, encoding="utf-8"))
    by_title = {norm(t["title"]): t for t in tracks}

    for song in songs:
        title = song.get("titulo", "")
        track = by_title.get(norm(title))
        if not track:
            print(f"  ?  {title}: nenhuma faixa com esse título em tracks.json")
            continue
        notes = []
        synced = song.get("letra_sincronizada")
        if synced:
            track["lrc"], last = build_lrc(synced, args.offset_ms)
            dur = track.get("durationSec") or 0
            cover = f" — cobre até {fmt(last)[:5]} de {fmt(dur)[:5]}" if dur else ""
            notes.append(f"LRC com {len(synced)} linhas{cover}")
        plain = song.get("letra")
        if plain:
            track["plainLyrics"] = plain.strip()
            notes.append(f"texto com {len(plain.strip().splitlines())} linhas")
        print(f"  {'ok' if notes else '--'} {track['title']}: {', '.join(notes) or 'sem letra no arquivo'}")

    io.open(TRACKS, "w", encoding="utf-8").write(json.dumps(tracks, ensure_ascii=False, indent=2) + "\n")
    print("tracks.json atualizado. Faça commit e push para publicar.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
