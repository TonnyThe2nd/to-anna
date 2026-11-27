import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Message, TrackCreate, TrackSource } from '../../core/models';
import { AdminService } from '../../core/services/admin.service';
import { GoalService, MessageService, QuoteService, StatsService, TrackService } from '../../core/services/data.services';
import { ToastService } from '../../core/services/toast.service';
import { IconComponent } from '../../shared/icon/icon.component';

/** Painel de administração (rota /#/admin, protegida pelo adminGuard). */
@Component({
  selector: 'app-admin',
  imports: [FormsModule, DatePipe, RouterLink, IconComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent {
  protected admin = inject(AdminService);
  protected tracks = inject(TrackService);
  protected quotes = inject(QuoteService);
  protected goals = inject(GoalService);
  protected stats = inject(StatsService);
  private messagesSvc = inject(MessageService);
  private toast = inject(ToastService);
  private router = inject(Router);

  protected messages = signal<Message[]>([]);
  protected loadingMessages = signal(false);

  // Formulários
  protected newQuote = signal('');
  protected newGoal = { title: signal(''), description: signal('') };
  protected newTrack = {
    title: signal(''),
    artist: signal(''),
    coverUrl: signal(''),
    audioUrl: signal(''),
    source: signal<TrackSource>('file'),
    durationSec: signal(0),
    lrc: signal(''),
    plainLyrics: signal(''),
  };

  constructor() {
    void this.tracks.load();
    void this.quotes.load();
    void this.goals.load();
    void this.stats.load();
    void this.loadMessages();
  }

  async loadMessages(): Promise<void> {
    this.loadingMessages.set(true);
    try {
      this.messages.set(await this.messagesSvc.list());
    } catch {
      /* interceptor */
    } finally {
      this.loadingMessages.set(false);
    }
  }

  async addQuote(): Promise<void> {
    const text = this.newQuote().trim();
    if (text.length < 3) return;
    try {
      await this.quotes.create(text);
      this.newQuote.set('');
      this.toast.success('Frase adicionada', 'Mais uma pétala na roda.');
    } catch {
      /* interceptor */
    }
  }

  async addGoal(): Promise<void> {
    const title = this.newGoal.title().trim();
    if (title.length < 2) return;
    try {
      await this.goals.create({ title, description: this.newGoal.description().trim() });
      this.newGoal.title.set('');
      this.newGoal.description.set('');
      this.toast.success('Meta criada', 'Que ela vire hábito.');
    } catch {
      /* interceptor */
    }
  }

  async removeGoal(id: string): Promise<void> {
    if (!confirm('Remover esta meta?')) return;
    try {
      await this.goals.remove(id);
    } catch {
      /* interceptor */
    }
  }

  async addTrack(): Promise<void> {
    const t = this.newTrack;
    const payload: TrackCreate = {
      title: t.title().trim(),
      artist: t.artist().trim(),
      coverUrl: t.coverUrl().trim(),
      audioUrl: t.audioUrl().trim(),
      source: t.source(),
      durationSec: Number(t.durationSec()) || 0,
      lrc: t.lrc().trim() || null,
      plainLyrics: t.plainLyrics().trim() || null,
    };
    if (!payload.title || !payload.artist || !payload.audioUrl) return;
    try {
      await this.tracks.create(payload);
      for (const s of [t.title, t.artist, t.coverUrl, t.audioUrl, t.lrc, t.plainLyrics]) s.set('');
      t.source.set('file');
      t.durationSec.set(0);
      this.toast.success('Faixa adicionada', 'Já está tocando na lista do player.');
    } catch {
      /* interceptor */
    }
  }

  async removeTrack(id: string): Promise<void> {
    if (!confirm('Remover esta faixa?')) return;
    try {
      await this.tracks.remove(id);
    } catch {
      /* interceptor */
    }
  }

  async tick(): Promise<void> {
    try {
      await this.stats.tick();
      this.toast.success('+1 dia de inspiração', 'Contador atualizado.');
    } catch {
      /* interceptor */
    }
  }

  logout(): void {
    this.admin.clear();
    void this.router.navigateByUrl('/');
  }
}
