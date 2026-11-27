import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { assetUrl } from '../core/api';
import { PlayerService } from '../core/player/player.service';
import { TrackService } from '../core/services/data.services';
import { IconComponent } from '../shared/icon/icon.component';
import { RevealDirective } from '../shared/reveal.directive';
import { LyricsComponent } from './lyrics/lyrics.component';
import { fmtTime } from './time';
import { TrackListComponent } from './track-list/track-list.component';
import { VisualizerComponent } from './visualizer/visualizer.component';

/**
 * Player premium: capa flutuante + controles + visualizador + lyrics + lista de faixas.
 * Dois modos: "capa grande + controles" (padrão) e "lyrics em tela cheia".
 */
@Component({
  selector: 'app-player',
  imports: [IconComponent, LyricsComponent, VisualizerComponent, TrackListComponent, RevealDirective],
  templateUrl: './player.component.html',
  styleUrl: './player.component.scss',
  host: { '(document:keydown)': 'onKey($event)' },
})
export class PlayerComponent {
  protected player = inject(PlayerService);
  protected trackService = inject(TrackService);
  protected drawerOpen = signal(false);
  protected fmt = fmtTime;

  protected cover = computed(() => assetUrl(this.player.current()?.coverUrl));
  protected pct = computed(() => this.player.progress() * 100);
  protected volPct = computed(() => (this.player.muted() ? 0 : this.player.volume()) * 100);
  protected repeatLabel = computed(
    () => ({ off: 'Repetir: desligado', all: 'Repetir: todas', one: 'Repetir: esta faixa' })[this.player.repeat()],
  );

  constructor() {
    void this.trackService.load();

    // Trava a rolagem da página enquanto as lyrics estão em tela cheia
    effect(() => {
      document.body.style.overflow = this.player.mode() === 'lyrics' ? 'hidden' : '';
    });
    inject(DestroyRef).onDestroy(() => {
      document.body.style.overflow = '';
      this.player.mode.set('cover');
    });
  }

  onSeek(e: Event): void {
    this.player.seekRatio(Number((e.target as HTMLInputElement).value) / 1000);
  }

  onVolume(e: Event): void {
    this.player.setVolume(Number((e.target as HTMLInputElement).value) / 100);
  }

  /** Atalhos no modo tela cheia: espaço (play/pause), ←/→ (±5s), ESC (sair). */
  onKey(e: KeyboardEvent): void {
    if (this.player.mode() !== 'lyrics') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'Escape') this.player.mode.set('cover');
    else if (e.key === ' ') {
      e.preventDefault();
      this.player.toggle();
    } else if (e.key === 'ArrowRight') this.player.seek(this.player.currentTime() + 5);
    else if (e.key === 'ArrowLeft') this.player.seek(this.player.currentTime() - 5);
  }
}
