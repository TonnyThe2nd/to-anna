/**
 * Services de dados — um por recurso da API.
 * Cada um expõe signals (dados + loading) e métodos que falam com o back.
 */
import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { api } from '../api';
import {
  Goal,
  GoalCreate,
  Message,
  MessageCreate,
  MessageReceipt,
  Quote,
  Stats,
  TimelineMoment,
  Track,
  TrackCreate,
} from '../models';

// ───────────── Faixas ─────────────
@Injectable({ providedIn: 'root' })
export class TrackService {
  private http = inject(HttpClient);
  readonly tracks = signal<Track[]>([]);
  readonly loading = signal(false);
  readonly loaded = signal(false);

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      this.tracks.set(await firstValueFrom(this.http.get<Track[]>(api('/api/tracks'))));
      this.loaded.set(true);
    } catch {
      /* toast já exibido pelo interceptor */
    } finally {
      this.loading.set(false);
    }
  }

  get(id: string): Promise<Track> {
    return firstValueFrom(this.http.get<Track>(api(`/api/tracks/${id}`)));
  }

  async create(track: TrackCreate): Promise<Track> {
    const created = await firstValueFrom(this.http.post<Track>(api('/api/tracks'), track));
    this.tracks.update((list) => [...list, created]);
    return created;
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(api(`/api/tracks/${id}`)));
    this.tracks.update((list) => list.filter((t) => t.id !== id));
  }
}

// ───────────── Frases ─────────────
@Injectable({ providedIn: 'root' })
export class QuoteService {
  private http = inject(HttpClient);
  readonly quotes = signal<Quote[]>([]);
  readonly loading = signal(false);

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      this.quotes.set(await firstValueFrom(this.http.get<Quote[]>(api('/api/quotes'))));
    } catch {
      /* interceptor */
    } finally {
      this.loading.set(false);
    }
  }

  random(): Promise<Quote> {
    return firstValueFrom(this.http.get<Quote>(api('/api/quotes/random')));
  }

  async create(text: string): Promise<Quote> {
    const q = await firstValueFrom(this.http.post<Quote>(api('/api/quotes'), { text }));
    this.quotes.update((list) => [...list, q]);
    return q;
  }
}

// ───────────── Recados ─────────────
@Injectable({ providedIn: 'root' })
export class MessageService {
  private http = inject(HttpClient);

  send(payload: MessageCreate): Promise<MessageReceipt> {
    return firstValueFrom(this.http.post<MessageReceipt>(api('/api/messages'), payload));
  }

  list(): Promise<Message[]> {
    return firstValueFrom(this.http.get<Message[]>(api('/api/messages')));
  }
}

// ───────────── Metas ─────────────
@Injectable({ providedIn: 'root' })
export class GoalService {
  private http = inject(HttpClient);
  readonly goals = signal<Goal[]>([]);
  readonly loading = signal(false);

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      this.goals.set(await firstValueFrom(this.http.get<Goal[]>(api('/api/goals'))));
    } catch {
      /* interceptor */
    } finally {
      this.loading.set(false);
    }
  }

  async create(goal: GoalCreate): Promise<Goal> {
    const g = await firstValueFrom(this.http.post<Goal>(api('/api/goals'), goal));
    this.goals.update((list) => [...list, g]);
    return g;
  }

  /** Atualização otimista: marca na hora e desfaz se o back recusar. */
  async toggle(goal: Goal): Promise<void> {
    const done = !goal.done;
    this.patchLocal(goal.id, { done });
    try {
      const updated = await firstValueFrom(this.http.patch<Goal>(api(`/api/goals/${goal.id}`), { done }));
      this.patchLocal(goal.id, updated);
    } catch (e) {
      this.patchLocal(goal.id, { done: goal.done });
      throw e;
    }
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.http.delete<void>(api(`/api/goals/${id}`)));
    this.goals.update((list) => list.filter((g) => g.id !== id));
  }

  private patchLocal(id: string, changes: Partial<Goal>): void {
    this.goals.update((list) => list.map((g) => (g.id === id ? { ...g, ...changes } : g)));
  }
}

// ───────────── Estatísticas ─────────────
@Injectable({ providedIn: 'root' })
export class StatsService {
  private http = inject(HttpClient);
  readonly stats = signal<Stats | null>(null);

  async load(): Promise<void> {
    try {
      this.stats.set(await firstValueFrom(this.http.get<Stats>(api('/api/stats'))));
    } catch {
      /* interceptor */
    }
  }

  async tick(): Promise<void> {
    this.stats.set(await firstValueFrom(this.http.post<Stats>(api('/api/stats/tick'), {})));
  }
}

// ───────────── Timeline ─────────────
@Injectable({ providedIn: 'root' })
export class TimelineService {
  private http = inject(HttpClient);
  readonly moments = signal<TimelineMoment[]>([]);
  readonly loading = signal(false);

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      this.moments.set(await firstValueFrom(this.http.get<TimelineMoment[]>(api('/api/timeline'))));
    } catch {
      /* interceptor */
    } finally {
      this.loading.set(false);
    }
  }
}
