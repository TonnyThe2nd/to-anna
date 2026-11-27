/**
 * Services de dados — tudo vem de arquivos estáticos em public/data/,
 * publicados junto com o site no GitHub Pages. Sem servidor: carrega na hora.
 *
 * Para editar músicas, frases, metas etc., altere os JSONs em frontend/public/data/.
 */
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { dataUrl } from '../api';
import { Goal, Quote, SiteContent, Stats, StatsConfig, TimelineMoment, Track } from '../models';
import { SITE } from '../../data/site-texts';

/** Cache simples: cada arquivo é baixado uma única vez por visita. */
@Injectable({ providedIn: 'root' })
export class StaticDataService {
  private http = inject(HttpClient);
  private cache = new Map<string, Promise<unknown>>();

  get<T>(file: string): Promise<T> {
    let p = this.cache.get(file) as Promise<T> | undefined;
    if (!p) {
      p = firstValueFrom(this.http.get<T>(dataUrl(file)));
      // Em caso de erro, permite tentar de novo depois
      p.catch(() => this.cache.delete(file));
      this.cache.set(file, p);
    }
    return p;
  }
}

/** Fábrica de um recurso "lista + loading" sobre um arquivo JSON. */
abstract class ListResource<T> {
  protected data = inject(StaticDataService);
  protected abstract file: string;
  readonly items = signal<T[]>([]);
  readonly loading = signal(false);
  readonly loaded = signal(false);

  async load(): Promise<void> {
    if (this.loaded()) return;
    this.loading.set(true);
    try {
      this.items.set(await this.data.get<T[]>(this.file));
      this.loaded.set(true);
    } catch {
      /* o interceptor mostra o toast */
    } finally {
      this.loading.set(false);
    }
  }
}

// ───────────── Faixas ─────────────
@Injectable({ providedIn: 'root' })
export class TrackService extends ListResource<Track> {
  protected file = 'tracks.json';
  readonly tracks = this.items;
}

// ───────────── Frases ─────────────
@Injectable({ providedIn: 'root' })
export class QuoteService extends ListResource<Quote> {
  protected file = 'quotes.json';
  readonly quotes = this.items;
}

// ───────────── Metas ─────────────
@Injectable({ providedIn: 'root' })
export class GoalService extends ListResource<Goal> {
  protected file = 'goals.json';
  readonly goals = this.items;
}

// ───────────── Timeline ─────────────
@Injectable({ providedIn: 'root' })
export class TimelineService extends ListResource<TimelineMoment> {
  protected file = 'timeline.json';
  readonly moments = computed(() => [...this.items()].sort((a, b) => a.number - b.number));
}

// ───────────── Textos dinâmicos (respostas do recado, fallback das lyrics) ─────────────
@Injectable({ providedIn: 'root' })
export class ContentService {
  private data = inject(StaticDataService);

  async get(): Promise<SiteContent> {
    try {
      return await this.data.get<SiteContent>('content.json');
    } catch {
      return { messageReplies: [], lyricsFallback: [] };
    }
  }

  /** Sorteia um item da lista, com um padrão caso ela esteja vazia. */
  pick(list: string[] | undefined, fallback: string): string {
    return list?.length ? list[Math.floor(Math.random() * list.length)] : fallback;
  }
}

// ───────────── Estatísticas (calculadas no navegador) ─────────────
@Injectable({ providedIn: 'root' })
export class StatsService {
  private data = inject(StaticDataService);
  private tracks = inject(TrackService);
  private goals = inject(GoalService);
  private quotes = inject(QuoteService);
  private config = signal<StatsConfig | null>(null);

  /** Dias desde since_date (contando o próprio dia) + extra_days. */
  readonly stats = computed<Stats | null>(() => {
    const cfg = this.config();
    if (!cfg) return null;
    const since = cfg.since_date || SITE.sinceDate;
    const [y, m, d] = since.split('-').map(Number);
    const start = new Date(y, m - 1, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.max(0, Math.round((today.getTime() - start.getTime()) / 86_400_000) + 1);
    return {
      days_inspired: days + (cfg.extra_days || 0),
      since_date: since,
      total_quotes: this.quotes.items().length,
      total_tracks: this.tracks.items().length,
      total_goals_done: this.goals.items().filter((g) => g.done).length,
    };
  });

  async load(): Promise<void> {
    void this.tracks.load();
    void this.goals.load();
    void this.quotes.load();
    try {
      this.config.set(await this.data.get<StatsConfig>('stats.json'));
    } catch {
      this.config.set({ since_date: SITE.sinceDate, extra_days: 0 });
    }
  }
}
