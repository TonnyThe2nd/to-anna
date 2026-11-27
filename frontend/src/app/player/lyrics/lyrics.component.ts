import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Lyrics, LyricLine } from '../../core/models';
import { PlayerService } from '../../core/player/player.service';
import { LyricsService } from '../../core/services/lyrics.service';

/**
 * Lyrics sincronizadas.
 *
 * - LRC: a linha ativa fica no CENTRO vertical (translateY calculado após o render),
 *   com rosa sakura, escala 1.08, glow e preenchimento karaokê da esquerda para a direita.
 *   Linhas anteriores sobem esmaecendo; as próximas descem ganhando opacidade.
 * - Texto puro: rolagem suave proporcional ao progresso da faixa (pausada se o usuário rolar).
 * - Sem letra: frase poética de fallback vinda do back.
 */
@Component({
  selector: 'app-lyrics',
  templateUrl: './lyrics.component.html',
  styleUrl: './lyrics.component.scss',
  host: { '[class.full]': "variant() === 'full'" },
})
export class LyricsComponent {
  /** 'panel' = painel ao lado da capa; 'full' = tela cheia. */
  readonly variant = input<'panel' | 'full'>('panel');

  protected player = inject(PlayerService);
  private lyricsService = inject(LyricsService);

  protected lyrics = signal<Lyrics | null>(null);
  protected loading = signal(false);
  protected lines = computed<LyricLine[]>(() => this.lyricsService.parseLrc(this.lyrics()?.lrc));
  protected synced = computed(() => this.lines().length > 0);
  protected plain = computed(() => (this.lyrics()?.plainLyrics ?? '').split(/\r?\n/));
  protected hasPlain = computed(() => !this.synced() && !!this.lyrics()?.plainLyrics?.trim());

  /** Índice da linha ativa (busca binária; leve antecipação de 150ms para soar natural). */
  protected active = computed(() => {
    const lines = this.lines();
    const t = this.player.currentTime() + 0.15;
    let lo = 0;
    let hi = lines.length - 1;
    let ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (lines[mid].time <= t) {
        ans = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    return ans;
  });

  /** Progresso 0–1 dentro da linha ativa — alimenta o efeito karaokê. */
  protected lineProgress = computed(() => {
    const i = this.active();
    const lines = this.lines();
    if (i < 0) return 0;
    const start = lines[i].time;
    const end = lines[i + 1]?.time ?? Math.max(start + 4, this.player.duration());
    return Math.max(0, Math.min(1, (this.player.currentTime() - start) / Math.max(0.1, end - start)));
  });

  private viewport = viewChild<ElementRef<HTMLElement>>('viewport');
  private list = viewChild<ElementRef<HTMLElement>>('list');
  private plainBox = viewChild<ElementRef<HTMLElement>>('plainBox');
  private userScrolledAt = 0;
  private resizeTick = signal(0);

  constructor() {
    // Busca as lyrics sempre que a faixa muda
    effect(() => {
      const track = this.player.current();
      this.lyrics.set(null);
      if (!track) return;
      this.loading.set(true);
      void this.lyricsService.get(track).then((l) => {
        if (this.player.current()?.id === track.id) this.lyrics.set(l);
        this.loading.set(false);
      });
    });

    // Centraliza a linha ativa: mede o <li> depois do render e move a lista
    afterRenderEffect(() => {
      const i = this.active();
      this.resizeTick();
      const vp = this.viewport()?.nativeElement;
      const ul = this.list()?.nativeElement;
      if (!vp || !ul) return;
      const li = ul.children[Math.max(0, i)] as HTMLElement | undefined;
      if (!li) return;
      const offset = vp.clientHeight / 2 - (li.offsetTop + li.offsetHeight / 2);
      ul.style.transform = `translate3d(0, ${offset}px, 0)`;
    });

    // Texto puro: rola de acordo com o progresso, a menos que o usuário tenha rolado há pouco
    afterRenderEffect(() => {
      const p = this.player.progress();
      const box = this.plainBox()?.nativeElement;
      if (!box || Date.now() - this.userScrolledAt < 4000) return;
      // Atribuição direta a cada frame = rolagem contínua e suave (sem "trancos")
      const max = box.scrollHeight - box.clientHeight;
      box.scrollTop = max * p;
    });

    // Recalcula a centralização ao redimensionar
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const ro = new ResizeObserver(() => this.resizeTick.update((n) => n + 1));
      ro.observe(document.body);
      destroyRef.onDestroy(() => ro.disconnect());
    });
  }

  protected seekTo(line: LyricLine): void {
    this.player.seek(line.time);
    if (!this.player.isPlaying()) void this.player.play();
  }

  protected markUserScroll(): void {
    this.userScrolledAt = Date.now();
  }

  protected isInstrumental(text: string): boolean {
    return !text || /^[♪♫\s.…]+$/.test(text);
  }

  protected dist(i: number): number {
    const a = this.active();
    return Math.min(8, Math.abs(i - (a < 0 ? 0 : a)));
  }
}
