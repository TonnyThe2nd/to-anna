import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { api } from '../api';
import { Lyrics, LyricLine, Track } from '../models';

const DEFAULT_FALLBACK = 'Deixe a melodia te guiar por essa pétala de som…';

/** Busca e interpreta letras (LRC sincronizado ou texto puro). */
@Injectable({ providedIn: 'root' })
export class LyricsService {
  private http = inject(HttpClient);
  private cache = new Map<string, Lyrics>();

  /**
   * Retorna as lyrics de uma faixa. Se a faixa já trouxer lrc/plainLyrics embutidos,
   * ainda assim consulta o endpoint (uma vez) para obter a frase poética de fallback.
   */
  async get(track: Track): Promise<Lyrics> {
    const cached = this.cache.get(track.id);
    if (cached) return cached;
    let result: Lyrics = { lrc: track.lrc, plainLyrics: track.plainLyrics, fallback: DEFAULT_FALLBACK };
    try {
      const remote = await firstValueFrom(this.http.get<Lyrics>(api(`/api/tracks/${track.id}/lyrics`)));
      result = {
        lrc: remote.lrc ?? track.lrc,
        plainLyrics: remote.plainLyrics ?? track.plainLyrics,
        fallback: remote.fallback || DEFAULT_FALLBACK,
      };
    } catch {
      /* offline: usa o que veio embutido na faixa */
    }
    this.cache.set(track.id, result);
    return result;
  }

  /**
   * Interpreta LRC. Aceita várias marcas na mesma linha ([00:12.00][01:30.00]texto),
   * frações com 2 ou 3 dígitos e ignora metadados ([ar:], [ti:], [offset:] é aplicado).
   */
  parseLrc(lrc: string | null | undefined): LyricLine[] {
    if (!lrc) return [];
    const lines: LyricLine[] = [];
    let offset = 0;
    const stamp = /\[(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;

    for (const raw of lrc.split(/\r?\n/)) {
      const off = raw.match(/^\[offset:\s*([+-]?\d+)\]/i);
      if (off) {
        offset = Number(off[1]) / 1000;
        continue;
      }
      const times: number[] = [];
      let m: RegExpExecArray | null;
      stamp.lastIndex = 0;
      let lastIndex = 0;
      while ((m = stamp.exec(raw)) !== null) {
        const frac = m[3] ? Number(m[3]) / Math.pow(10, m[3].length) : 0;
        times.push(Number(m[1]) * 60 + Number(m[2]) + frac);
        lastIndex = stamp.lastIndex;
      }
      if (!times.length) continue;
      const text = raw.slice(lastIndex).trim();
      for (const t of times) lines.push({ time: Math.max(0, t + offset), text });
    }
    return lines.sort((a, b) => a.time - b.time);
  }
}
