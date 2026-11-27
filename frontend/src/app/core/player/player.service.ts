import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { assetUrl } from '../api';
import { Track } from '../models';
import { TrackService } from '../services/data.services';
import { ToastService } from '../services/toast.service';
import { YoutubeAdapter } from './youtube.adapter';

export type RepeatMode = 'off' | 'all' | 'one';
export type PlayerMode = 'cover' | 'lyrics';

const VOLUME_KEY = 'sakura-muse.volume';

/**
 * Motor de reprodução do site.
 *
 * - Faixas "file": tocadas em <audio>. Usamos DOIS elementos:
 *   • corsAudio  → crossOrigin="anonymous", ligado ao AnalyserNode (visualizador real);
 *   • plainAudio → sem CORS, usado quando o servidor do MP3 não envia
 *     Access-Control-Allow-Origin (o visualizador cai para ondas simuladas).
 *   Isso é necessário porque um elemento ligado ao Web Audio fica MUDO se a mídia não tiver CORS.
 * - Faixas "youtube": YoutubeAdapter (IFrame API).
 * - O tempo atual é atualizado via requestAnimationFrame para o karaokê ficar fluido.
 */
@Injectable({ providedIn: 'root' })
export class PlayerService {
  private trackService = inject(TrackService);
  private toast = inject(ToastService);

  readonly tracks = this.trackService.tracks;
  readonly index = signal(0);
  readonly current = computed<Track | null>(() => this.tracks()[this.index()] ?? null);

  readonly isPlaying = signal(false);
  readonly buffering = signal(false);
  readonly currentTime = signal(0);
  readonly duration = signal(0);
  readonly volume = signal(this.readVolume());
  readonly muted = signal(false);
  readonly shuffle = signal(false);
  readonly repeat = signal<RepeatMode>('all');
  readonly mode = signal<PlayerMode>('cover');
  /** Preenchimento progressivo (karaokê) na linha ativa das lyrics sincronizadas. */
  readonly karaoke = signal(true);
  /** true quando o visualizador está lendo o áudio de verdade. */
  readonly realAnalyser = signal(false);

  readonly progress = computed(() => {
    const d = this.duration();
    return d > 0 ? Math.min(1, this.currentTime() / d) : 0;
  });

  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private corsAudio = this.createAudio(true);
  private plainAudio = this.createAudio(false);
  private active: HTMLAudioElement | null = null;
  private corsBlocked = new Set<string>();
  private loadedId: string | null = null;
  private rafId = 0;
  /** Intenção do usuário de ouvir — usada para retomar após fallback de CORS. */
  private wantPlay = false;
  private yt = new YoutubeAdapter({
    onPlaying: (p) => this.setPlaying(p),
    onEnded: () => this.handleEnded(),
    onBuffering: (b) => this.buffering.set(b),
    onError: () => this.toast.error('Não consegui tocar esse vídeo', 'O YouTube recusou essa faixa. Pulando para a próxima.'),
  });

  constructor() {
    // Aplica volume/mudo sempre que mudarem
    effect(() => {
      const v = this.muted() ? 0 : this.volume();
      this.corsAudio.volume = v;
      this.plainAudio.volume = v;
      this.yt.setVolume(v);
      try {
        localStorage.setItem(VOLUME_KEY, String(this.volume()));
      } catch {
        /* ignore */
      }
    });

    // Carrega a primeira faixa (sem tocar) assim que a lista chegar
    effect(() => {
      const t = this.current();
      if (t && !this.loadedId) this.load(t, false);
    });

    this.setupMediaSession();
  }

  // ───────────── API pública ─────────────

  select(i: number, autoplay = true): void {
    const list = this.tracks();
    if (!list.length) return;
    const idx = ((i % list.length) + list.length) % list.length;
    this.index.set(idx);
    this.load(list[idx], autoplay);
  }

  async play(): Promise<void> {
    const t = this.current();
    if (!t) return;
    this.wantPlay = true;
    if (this.loadedId !== t.id) {
      this.load(t, true);
      return;
    }
    if (t.source === 'youtube') {
      this.yt.play();
      return;
    }
    await this.ensureAudioGraph();
    try {
      await this.active?.play();
    } catch {
      /* autoplay bloqueado: o usuário precisa clicar */
    }
  }

  pause(): void {
    this.wantPlay = false;
    if (this.current()?.source === 'youtube') this.yt.pause();
    else this.active?.pause();
  }

  toggle(): void {
    if (this.isPlaying()) this.pause();
    else void this.play();
  }

  next(auto = false): void {
    const list = this.tracks();
    if (!list.length) return;
    if (this.shuffle() && list.length > 1) {
      let r = this.index();
      while (r === this.index()) r = Math.floor(Math.random() * list.length);
      this.select(r);
      return;
    }
    const last = this.index() === list.length - 1;
    if (auto && last && this.repeat() === 'off') {
      this.pause();
      this.seek(0);
      return;
    }
    this.select(this.index() + 1);
  }

  prev(): void {
    // Comportamento clássico: se passou de 3s, volta ao início da faixa
    if (this.currentTime() > 3) {
      this.seek(0);
      return;
    }
    this.select(this.index() - 1);
  }

  seek(sec: number): void {
    const t = Math.max(0, Math.min(sec, this.duration() || sec));
    if (this.current()?.source === 'youtube') this.yt.seek(t);
    else if (this.active) this.active.currentTime = t;
    this.currentTime.set(t);
  }

  seekRatio(ratio: number): void {
    this.seek(ratio * this.duration());
  }

  setVolume(v: number): void {
    this.volume.set(Math.max(0, Math.min(1, v)));
    if (v > 0) this.muted.set(false);
  }

  toggleMute(): void {
    this.muted.update((m) => !m);
  }

  toggleShuffle(): void {
    this.shuffle.update((s) => !s);
  }

  /** off → all → one → off */
  cycleRepeat(): void {
    this.repeat.update((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'));
  }

  toggleMode(): void {
    this.mode.update((m) => (m === 'cover' ? 'lyrics' : 'cover'));
  }

  /** Preenche `buf` com o espectro atual. Retorna false se não houver áudio real disponível. */
  frequencyData(buf: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || this.active !== this.corsAudio || !this.isPlaying()) return false;
    this.analyser.getByteFrequencyData(buf);
    return true;
  }

  // ───────────── Internos ─────────────

  private load(track: Track, autoplay: boolean): void {
    this.loadedId = track.id;
    this.wantPlay = autoplay;
    this.currentTime.set(0);
    this.duration.set(track.durationSec || 0);
    this.corsAudio.pause();
    this.plainAudio.pause();
    this.updateMediaSession(track);

    if (track.source === 'youtube') {
      this.active = null;
      this.realAnalyser.set(false);
      void this.yt.load(track.audioUrl, autoplay);
      if (autoplay) this.startClock();
      return;
    }

    this.yt.stop();
    const url = assetUrl(track.audioUrl);
    const el = this.corsBlocked.has(url) ? this.plainAudio : this.corsAudio;
    this.active = el;
    this.realAnalyser.set(el === this.corsAudio);
    el.src = url;
    el.load();
    if (autoplay) void this.play();
  }

  private createAudio(cors: boolean): HTMLAudioElement {
    const el = new Audio();
    el.preload = 'metadata';
    if (cors) el.crossOrigin = 'anonymous';

    el.addEventListener('loadedmetadata', () => {
      if (el === this.active && isFinite(el.duration)) this.duration.set(el.duration);
    });
    el.addEventListener('play', () => el === this.active && this.setPlaying(true));
    el.addEventListener('pause', () => el === this.active && this.setPlaying(false));
    el.addEventListener('waiting', () => el === this.active && this.buffering.set(true));
    el.addEventListener('playing', () => el === this.active && this.buffering.set(false));
    el.addEventListener('ended', () => el === this.active && this.handleEnded());
    el.addEventListener('error', () => el === this.active && this.handleError(el));
    return el;
  }

  /** Se o MP3 não tiver CORS, recarrega no elemento "plain" mantendo a intenção de tocar. */
  private handleError(el: HTMLAudioElement): void {
    const t = this.current();
    if (!t || !el.src) return;
    if (el === this.corsAudio && !this.corsBlocked.has(el.src)) {
      this.corsBlocked.add(el.src);
      this.load(t, this.wantPlay);
      return;
    }
    this.setPlaying(false);
    this.toast.error('Essa faixa não quis tocar', `Não consegui carregar “${t.title}”. Confira a URL do áudio.`);
  }

  private handleEnded(): void {
    if (this.repeat() === 'one') {
      this.seek(0);
      void this.play();
    } else {
      this.next(true);
    }
  }

  private setPlaying(p: boolean): void {
    this.isPlaying.set(p);
    if (p) this.startClock();
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = p ? 'playing' : 'paused';
  }

  /** Relógio em rAF: mais suave que o evento timeupdate (~4x por segundo). */
  private startClock(): void {
    cancelAnimationFrame(this.rafId);
    const tick = () => {
      const t = this.current();
      if (t?.source === 'youtube') {
        this.currentTime.set(this.yt.currentTime());
        const d = this.yt.duration();
        if (d) this.duration.set(d);
      } else if (this.active) {
        this.currentTime.set(this.active.currentTime);
      }
      if (this.isPlaying() || this.buffering()) this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  /** O AudioContext só pode nascer depois de um gesto do usuário. */
  private async ensureAudioGraph(): Promise<void> {
    if (this.active !== this.corsAudio) return;
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
        const source = this.ctx.createMediaElementSource(this.corsAudio);
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.82;
        source.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      } catch {
        this.ctx = null;
        this.analyser = null;
        this.realAnalyser.set(false);
        return;
      }
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }

  private readVolume(): number {
    try {
      const v = Number(localStorage.getItem(VOLUME_KEY));
      return Number.isFinite(v) && v > 0 && v <= 1 ? v : 0.8;
    } catch {
      return 0.8;
    }
  }

  // Controles na tela de bloqueio / fones Bluetooth
  private setupMediaSession(): void {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    ms.setActionHandler('play', () => void this.play());
    ms.setActionHandler('pause', () => this.pause());
    ms.setActionHandler('nexttrack', () => this.next());
    ms.setActionHandler('previoustrack', () => this.prev());
    ms.setActionHandler('seekto', (d) => d.seekTime != null && this.seek(d.seekTime));
  }

  private updateMediaSession(t: Track): void {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.title,
      artist: t.artist,
      album: 'Sakura Muse',
      artwork: t.coverUrl ? [{ src: assetUrl(t.coverUrl), sizes: '512x512' }] : [],
    });
  }
}
