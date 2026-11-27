import { Injectable, inject } from '@angular/core';
import { Lyrics, LyricLine, Track } from '../models';
import { ContentService } from './data.services';

const DEFAULT_FALLBACK = 'Deixe a melodia te guiar por essa pétala de som…';

/** Monta as lyrics de uma faixa (vêm embutidas no tracks.json) e interpreta LRC. */
@Injectable({ providedIn: 'root' })
export class LyricsService {
  private content = inject(ContentService);
  private cache = new Map<string, Lyrics>();

  async get(track: Track): Promise<Lyrics> {
    const cached = this.cache.get(track.id);
    if (cached) return cached;
    const c = await this.content.get();
    const result: Lyrics = {
      lrc: track.lrc,
      plainLyrics: track.plainLyrics,
      fallback: this.content.pick(c.lyricsFallback, DEFAULT_FALLBACK),
    };
    this.cache.set(track.id, result);
    return result;
  }

  /**
   * Interpreta LRC. Aceita várias marcas na mesma linha ([00:12.00][01:30.00]texto),
   * frações com 2 ou 3 dígitos e aplica [offset:ms] se existir.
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
