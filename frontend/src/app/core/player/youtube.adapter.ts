/**
 * Adaptador mínimo para tocar faixas com source = "youtube" via IFrame Player API.
 * O vídeo fica num contêiner invisível; o player do site controla tudo.
 * (Sem acesso ao áudio bruto, o visualizador usa ondas simuladas nessas faixas.)
 */

/* Tipos mínimos da API do YouTube — evita depender de @types/youtube. */
interface YTPlayer {
  loadVideoById(id: string): void;
  cueVideoById(id: string): void;
  playVideo(): void;
  pauseVideo(): void;
  stopVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  setVolume(v: number): void;
  getCurrentTime(): number;
  getDuration(): number;
}
interface YTNamespace {
  Player: new (el: HTMLElement, opts: unknown) => YTPlayer;
}
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export interface YoutubeCallbacks {
  onPlaying(playing: boolean): void;
  onEnded(): void;
  onBuffering(b: boolean): void;
  onError(): void;
}

/** Extrai o ID de 11 caracteres de vários formatos de URL do YouTube. */
export function youtubeId(url: string): string | null {
  const m =
    url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) ?? url.match(/^([\w-]{11})$/);
  return m ? m[1] : null;
}

let apiPromise: Promise<YTNamespace> | null = null;

function loadApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT!);
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => {
      apiPromise = null;
      reject(new Error('Falha ao carregar a API do YouTube'));
    };
    document.head.appendChild(s);
  });
  return apiPromise;
}

export class YoutubeAdapter {
  private player: YTPlayer | null = null;
  private ready: Promise<YTPlayer> | null = null;
  private volume = 80;

  constructor(private cb: YoutubeCallbacks) {}

  private ensure(): Promise<YTPlayer> {
    this.ready ??= loadApi().then(
      (YT) =>
        new Promise<YTPlayer>((resolve) => {
          const host = document.createElement('div');
          host.setAttribute('aria-hidden', 'true');
          // O YouTube exige no mínimo 200x200: o player existe, mas fica invisível e sem cliques
          host.style.cssText = 'position:fixed;width:200px;height:200px;left:0;bottom:0;opacity:0.01;pointer-events:none;z-index:-1;';
          const inner = document.createElement('div');
          host.appendChild(inner);
          document.body.appendChild(host);
          const p = new YT.Player(inner, {
            width: 200,
            height: 200,
            playerVars: { controls: 0, disablekb: 1, playsinline: 1, rel: 0 },
            events: {
              onReady: () => {
                p.setVolume(this.volume);
                this.player = p;
                resolve(p);
              },
              // -1 não iniciado, 0 fim, 1 tocando, 2 pausado, 3 buffering, 5 carregado
              onStateChange: (e: { data: number }) => {
                this.cb.onBuffering(e.data === 3);
                if (e.data === 1) this.cb.onPlaying(true);
                if (e.data === 2) this.cb.onPlaying(false);
                if (e.data === 0) {
                  this.cb.onPlaying(false);
                  this.cb.onEnded();
                }
              },
              onError: () => this.cb.onError(),
            },
          });
        }),
    );
    return this.ready;
  }

  async load(url: string, autoplay: boolean): Promise<void> {
    const id = youtubeId(url);
    if (!id) {
      this.cb.onError();
      return;
    }
    try {
      const p = await this.ensure();
      if (autoplay) p.loadVideoById(id);
      else p.cueVideoById(id);
    } catch {
      this.cb.onError();
    }
  }

  // Se a API ainda estiver carregando, a ação é executada assim que o player ficar pronto
  play(): void {
    if (this.player) this.player.playVideo();
    else void this.ready?.then((p) => p.playVideo());
  }

  pause(): void {
    if (this.player) this.player.pauseVideo();
    else void this.ready?.then((p) => p.pauseVideo());
  }

  stop(): void {
    this.player?.stopVideo();
    this.cb.onPlaying(false);
  }

  seek(sec: number): void {
    this.player?.seekTo(sec, true);
  }

  setVolume(v01: number): void {
    this.volume = Math.round(v01 * 100);
    this.player?.setVolume(this.volume);
  }

  currentTime(): number {
    return this.player?.getCurrentTime() ?? 0;
  }

  duration(): number {
    return this.player?.getDuration() ?? 0;
  }
}
