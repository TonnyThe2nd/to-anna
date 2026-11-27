// Modelos espelhando o contrato da API FastAPI.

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

export type TrackCreate = Omit<Track, 'id'>;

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

export interface MessageCreate {
  name: string;
  message: string;
}

export interface Message extends MessageCreate {
  id: string;
  createdAt: string;
}

export interface MessageReceipt {
  id: string;
  reply: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  done: boolean;
  doneAt: string | null;
}

export interface GoalCreate {
  title: string;
  description: string;
}

export interface TimelineMoment {
  id: string;
  number: number;
  title: string;
  text: string;
}

export interface Stats {
  days_inspired: number;
  since_date: string;
  total_messages: number;
  total_tracks: number;
  total_goals_done: number;
}

export interface Quality {
  id: string;
  icon: string;
  title: string;
  short: string;
  long: string[];
}
