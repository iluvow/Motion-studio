// Hand-authored cue sheet for Song 02. Times are seconds in the 24 s source audio.
// Russian word times come from public/songs/song-02/words.json (forced alignment);
// refrain words are snapped to vocal onsets. Korean eojeol times follow the plan
// (research/song02-plan.md): each eojeol lands on the vocal time of its meaning-matched Russian word.
import words from "../../public/songs/song-02/words.json";

export const FPS = 30;
export const AUDIO_END = 23.97;
export const TOTAL_SECONDS = 25.0;

export type RuWord = { text: string; t: number };
export type KoUnit = { text: string; t: number; swell?: number }; // swell: seconds over which weight keeps growing

export const INK = "#0E0D0C";
export const PAPER = "#EDEAE3";
export const RED = "#E2341C";

const ru = (line: number): RuWord[] => words.lines[line - 1].words.map((w) => ({ text: w.text, t: w.start }));
const ruWith = (line: number, over: Record<number, number>): RuWord[] =>
  ru(line).map((w, i) => (over[i] !== undefined ? { ...w, t: over[i] } : w));

export type Rows = KoUnit[][];

export type SmallLine = {
  kind: "rant" | "plea" | "refrain";
  /** hard-cut time (a few frames before the first word) */
  cut: number;
  /** end of this scene (next scene's cut) */
  end: number;
  bg: "ink" | "paper" | "red";
  ru: RuWord[];
  rows: Rows;
  size: number;
  weight?: number;
  /** refrain index 0..3 */
  refrain?: number;
  /** red-highlight: indexes (flat order) that stay red once sung (refrain "찌질해" etc.) */
  hotFlat?: number[];
};

export type HitLine = {
  kind: "hits";
  cut: number;
  end: number;
  ru: RuWord[];
  small: Rows; // pre-hit Korean (large, centred); becomes a small top row once the giant word lands
  hits: [number, number, number];
  giant: [string, string, string];
  stamp: string;
  lineIdx: number;
  faintX?: boolean;
};

export type Scene = SmallLine | HitLine;

// ---- A: rant (ink) --------------------------------------------------------------------------
const L1: SmallLine = {
  kind: "rant", cut: 0.46, end: 3.24, bg: "ink", size: 128,
  ru: ru(1),
  rows: [
    [{ text: "아", t: 0.56 }, { text: "ㅆㅂ", t: 0.56 }, { text: "걔", t: 1.8 }, { text: "때문에", t: 1.8 }],
    [{ text: "진짜", t: 2.3 }, { text: "돌아버리겠어", t: 2.56 }],
  ],
};
const L2: SmallLine = {
  kind: "rant", cut: 3.24, end: 5.34, bg: "ink", size: 156,
  ru: ru(2),
  rows: [
    [{ text: "나", t: 3.44 }, { text: "이제", t: 3.44 }, { text: "걔랑", t: 3.92 }],
    [{ text: "같이", t: 4.18 }, { text: "못", t: 4.66 }, { text: "있겠어", t: 4.66 }],
  ],
};
const L3: SmallLine = {
  kind: "rant", cut: 5.34, end: 7.92, bg: "ink", size: 232,
  ru: ru(3),
  rows: [
    [{ text: "진짜", t: 5.44 }, { text: "너무", t: 5.54 }],
    [{ text: "지쳐", t: 5.54, swell: 0.9 }],
  ],
};

// ---- B: plea (paper) --------------------------------------------------------------------------
const L4: SmallLine = {
  kind: "plea", cut: 7.92, end: 9.08, bg: "paper", size: 124, weight: 560,
  ru: ru(4),
  rows: [
    [{ text: "너", t: 8.02 }, { text: "지금", t: 8.02 }, { text: "나", t: 8.12 }, { text: "데리러", t: 8.12 }],
    [{ text: "와줄", t: 8.8 }, { text: "수", t: 8.8 }, { text: "있어", t: 8.8 }],
  ],
};
const L5: SmallLine = {
  kind: "plea", cut: 9.08, end: 10.34, bg: "paper", size: 132, weight: 560,
  ru: ru(5),
  rows: [
    [{ text: "제발", t: 9.18 }, { text: "나", t: 9.5 }, { text: "여기서", t: 10.14 }, { text: "좀", t: 10.14 }],
    [{ text: "데리고", t: 10.24 }, { text: "나가", t: 10.24 }, { text: "줘", t: 10.38 }],
  ],
};
const L6: SmallLine = {
  kind: "plea", cut: 10.34, end: 11.73, bg: "paper", size: 132, weight: 560,
  ru: ru(6),
  rows: [
    [{ text: "아", t: 10.44 }, { text: "나", t: 10.44 }, { text: "진짜", t: 10.5 }],
    [{ text: "더는", t: 10.96 }, { text: "못", t: 10.96 }, { text: "버텨", t: 10.96 }],
  ],
};

// ---- C: hook ----------------------------------------------------------------------------------
const refrainRows = (t: [number, number, number]): Rows => [
  [{ text: "걔", t: t[0] }, { text: "남친", t: t[1] }],
  [{ text: "진짜", t: t[2] }, { text: "찌질해", t: t[2] }],
];

const R1: SmallLine = {
  kind: "refrain", refrain: 0, cut: 11.73, end: 12.58, bg: "ink", size: 176,
  ru: ruWith(7, { 2: 12.09, 3: 12.48 }),
  rows: refrainRows([11.9, 12.09, 12.48]),
};
const H8: HitLine = {
  kind: "hits", lineIdx: 8, cut: 12.58, end: 14.84, ru: ru(8),
  small: [[{ text: "와", t: 12.68 }, { text: "너", t: 13.12 }, { text: "다리", t: 13.5 }, { text: "진짜", t: 13.7 }]],
  hits: [13.98, 14.35, 14.72], giant: ["예쁘다", "예쁘다", "예쁘다"], stamp: "ТОП",
};
const R2: SmallLine = {
  kind: "refrain", refrain: 1, cut: 14.84, end: 15.68, bg: "ink", size: 168,
  ru: ru(9),
  rows: refrainRows([14.9, 15.18, 15.56]),
};
const H10: HitLine = {
  kind: "hits", lineIdx: 10, cut: 15.68, end: 17.99, ru: ru(10),
  small: [[{ text: "와", t: 15.78 }, { text: "가슴", t: 16.78 }]],
  hits: [16.98, 17.3, 17.71], giant: ["장난", "아니네", "장난 아니네"], stamp: "ХОП",
};
const R3: SmallLine = {
  kind: "refrain", refrain: 2, cut: 17.99, end: 18.62, bg: "red", size: 176,
  ru: ruWith(11, { 0: 18.09, 2: 18.46 }),
  rows: refrainRows([18.09, 18.2, 18.46]),
};
const H12: HitLine = {
  kind: "hits", lineIdx: 12, cut: 18.62, end: 20.85, ru: ru(12),
  small: [[{ text: "엉덩이", t: 19.22 }, { text: "좀", t: 19.44 }]],
  hits: [19.8, 20.35, 20.73], giant: ["흔들어", "봐", "흔들어 봐"], stamp: "ОП",
};
const R4: SmallLine = {
  kind: "refrain", refrain: 3, cut: 20.85, end: 21.72, bg: "ink", size: 176,
  ru: ruWith(13, { 1: 21.1, 2: 21.49 }),
  rows: refrainRows([20.92, 21.1, 21.49]),
};
const H14: HitLine = {
  kind: "hits", lineIdx: 14, cut: 21.72, end: TOTAL_SECONDS, ru: ru(14),
  small: [[{ text: "그래도", t: 21.8 }, { text: "걔가", t: 22.08 }], [{ text: "그렇게", t: 22.36 }, { text: "좋다며", t: 22.6 }]],
  hits: [22.97, 23.33, 23.71], giant: ["그래", "알았어", "그래 알았어"], stamp: "ОК", faintX: true,
};

export const SCENES: Scene[] = [L1, L2, L3, L4, L5, L6, R1, H8, R2, H10, R3, H12, R4, H14];

/** Whip-out of the plea section into the hook. */
export const WHIP = { from: 11.52, to: 11.73 };
/** The red X is drawn over refrain 4 at the word "лох". */
export const X_AT = 21.56;
/** End card: red period after the audio has ended. */
export const PERIOD_AT = 24.1;
