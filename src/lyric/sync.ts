// Time helpers: everything is expressed in *song seconds* and converted at the edge.
import { Easing } from "remotion";
import type { Analysis, Line, LineStyle, SongConfig } from "./types";

/** House easing: fast attack, long settle — what pro type animation uses instead of ease-in-out. */
export const expoOut = Easing.bezier(0.16, 1, 0.3, 1);
export const snapOut = Easing.bezier(0.05, 0.9, 0.1, 1);

/** index of last element <= t (binary search), -1 if none */
export const lastIndex = (arr: number[], t: number) => {
  let lo = 0;
  let hi = arr.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] <= t) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return ans;
};

export const envAt = (env: number[], rate: number, t: number) => {
  const i = t * rate;
  const a = Math.max(0, Math.min(env.length - 1, Math.floor(i)));
  const b = Math.min(env.length - 1, a + 1);
  return env[a] + (env[b] - env[a]) * (i - Math.floor(i));
};

/** Pick a line's treatment from the music when the data doesn't say. */
export const resolveStyles = (lines: Line[], a: Analysis, cfg: SongConfig): LineStyle[] => {
  const mean = (l: Line) => {
    let s = 0;
    let n = 0;
    for (let t = l.start; t < l.end; t += 0.05) {
      s += envAt(a.envelopes.high, a.envelopes.rate, t) * 0.6 + envAt(a.envelopes.energy, a.envelopes.rate, t) * 0.4;
      n++;
    }
    return n ? s / n : 0;
  };
  const vals = lines.map(mean);
  const sorted = [...vals].sort((x, y) => x - y);
  const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  const hi = q(0.62);
  const lo = q(0.15);
  return lines.map((l, i) => {
    if (l.style) return l.style;
    if (l.end >= cfg.end - 0.01 && i === lines.length - 1) return "title";
    if (vals[i] >= hi) return "drop";
    if (vals[i] <= lo && l.words.length <= 3) return "breath";
    return "verse";
  });
};

/** Rough advance width (em) of a string in Pretendard heavy with tight tracking. */
export const emWidth = (s: string, tracking = -0.055) => {
  let w = 0;
  for (const ch of s) {
    const c = ch.codePointAt(0) ?? 0;
    if (c >= 0xac00 && c <= 0xd7a3) w += 0.93; // Hangul syllable
    else if (ch === " ") w += 0.26;
    else if (/[.,!?'’"]/.test(ch)) w += 0.3;
    else if (/[A-Z0-9]/.test(ch)) w += 0.66;
    else w += 0.55;
    w += tracking;
  }
  return w;
};

/** deterministic pseudo random in [0,1) */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
