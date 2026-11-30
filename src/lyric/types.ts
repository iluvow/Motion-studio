// Data contracts. words.json is produced by tools/lyricsync (vocal songs) or
// scripts/placeholder-lyrics.mjs (beat-timed placeholder for instrumentals).

export type Word = { text: string; start: number; end: number; conf?: number | null };

export type LineStyle = "verse" | "drop" | "breath" | "title";

export type Line = {
  text: string;
  start: number;
  end: number;
  words: Word[];
  /** optional manual override; otherwise chosen from the music's energy */
  style?: LineStyle;
  /** optional small secondary line (translation / gloss) */
  en?: string;
};

export type WordsJson = { audio?: string; engine?: string; lines: Line[] };

export type Analysis = {
  duration: number;
  bpm: number;
  beats: number[];
  downbeats: number[];
  onsets: { kick: { t: number; s: number }[]; snare: { t: number; s: number }[] };
  envelopes: { rate: number; energy: number[]; low: number[]; high: number[] };
};

export type Clip = { id: string; in: number; pos: number };

export type SongConfig = {
  title: string;
  artist: string;
  code: string;
  audio: string;
  /** excerpt in song seconds */
  start: number;
  end: number;
  /** seconds of held last frame + audio fade after `end` */
  tail: number;
  palette: { paper: string; ink: string; accent: string };
  footage: Clip[];
  insets: Clip[];
  breath: Clip;
};

export type LyricEditProps = {
  song: string;
  /** filled by calculateMetadata */
  config?: SongConfig;
  words?: WordsJson;
  analysis?: Analysis;
};
