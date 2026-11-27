// Modelos dos arquivos JSON em public/data/.

export type TrackSource = 'file' | 'youtube';

export interface Track {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  audioUrl: string;
  source: TrackSource;
  lrc?: string | null;
  plainLyrics?: string | null;
  durationSec: number;
}

export interface Lyrics {
  lrc?: string | null;
  plainLyrics?: string | null;
  fallback: string;
}

/** Uma linha de LRC já interpretada. */
export interface LyricLine {
  time: number; // segundos
  text: string;
}

export interface Quote {
  id: string;
  text: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  done: boolean;
  doneAt: string | null;
}

export interface TimelineMoment {
  id: string;
  number: number;
  title: string;
  text: string;
}

/** Conteúdo de public/data/stats.json. */
export interface StatsConfig {
  since_date: string | null;
  extra_days: number;
}

/** Estatísticas calculadas no navegador. */
export interface Stats {
  days_inspired: number;
  since_date: string;
  total_quotes: number;
  total_tracks: number;
  total_goals_done: number;
}

/** Conteúdo de public/data/content.json. */
export interface SiteContent {
  messageReplies: string[];
  lyricsFallback: string[];
}

export interface Quality {
  id: string;
  icon: string;
  title: string;
  short: string;
  long: string[];
}
