// Builds a beat-timed placeholder words.json for an instrumental, so the lyric edit
// can be designed and reviewed before the real (vocal) song + aligned words arrive.
// Output format is identical to tools/lyricsync (lines[].words[] with start/end, seconds).
//
//   node scripts/placeholder-lyrics.mjs driving-ambition
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const song = process.argv[2] ?? "driving-ambition";
const dir = join("public", "songs", song);
const a = JSON.parse(readFileSync(join(dir, "analysis.json"), "utf8"));

// Excerpt starts on beat index 50 (21.50 s, first hit of the 2-bar intro phrases).
const B0 = 50;
const spb = 60 / a.bpm;
// (bar, beat) inside the excerpt → seconds on the analysed beat grid; beat may be fractional (8ths)
const at = (bar, beat) => {
  const idx = B0 + (bar - 1) * 4 + (beat - 1);
  const i = Math.floor(idx);
  return a.beats[i] + (idx - i) * spb;
};

// [style, [[bar, beat, word], ...], english?]
// Intro bars hit on beats 1–4 of odd bars and breathe on even bars (see analysis grid).
const script = [
  ["verse", [[1, 1, "숨을"], [1, 2, "고르고"], [1, 3, "눈을"], [1, 4, "감아"]]],
  ["verse", [[3, 1, "심장이"], [3, 2, "먼저"], [3, 3, "박자를"], [3, 4, "세"]]],
  ["verse", [[5, 1, "넘어져도"], [5, 2, "괜찮아"], [5, 4, "다시"], [6, 1, "일어서"]]],
  ["verse", [[7, 1, "수없이"], [7, 2, "맞아도"], [7, 3, "나는"], [7, 4, "여기"]]],
  ["verse", [[9, 1, "한"], [9, 2, "번"], [9, 3, "더"], [10, 1, "한 번 더"]]],
  ["verse", [[11, 1, "소리를"], [11, 2, "높여"], [11, 3, "숨을"], [11, 4, "참아"]]],
  ["breath", [[12, 3, "지금."]], "now."],
  // DROP (bar 13 = 42.07 s)
  ["drop", [[13, 1, "부딪쳐"], [13, 3, "흔들려도"], [14, 1, "멈추지"], [14, 3, "마"]]],
  ["drop", [[15, 1, "내가"], [15, 3, "정한"], [16, 1, "박자로"], [16, 3, "간다"]]],
  ["drop", [[17, 1, "끝까지"], [17, 3, "끝까지"], [18, 1, "끝까지"], [18, 3, "가"]]],
  ["drop", [[19, 1, "쓰러져도"], [19, 3, "다시"], [20, 1, "일어나"]]],
  ["verse", [[21, 1, "빛이"], [21, 3, "꺼져도"], [22, 1, "나는"], [22, 3, "보여"]]],
  ["verse", [[23, 1, "내"], [23, 2, "앞에"], [23, 3, "놓인"], [24, 1, "길이"]]],
  ["drop", [[25, 1, "하나"], [25, 2, "둘"], [25, 3, "셋"], [25, 4, "넷"], [26, 1, "숨"], [26, 3, "쉬어"]]],
  ["drop", [[27, 1, "지금"], [27, 2, "이"], [27, 3, "순간"], [28, 1, "전부"], [28, 2, "걸어"], [28, 3, "걸어"], [28, 4, "걸어"]]],
  ["title", [[29, 1, "끝까지."]], "to the end."],
];

const END = at(30, 1); // 71.22 s
const flat = script.flatMap(([style, ws], li) => ws.map(([bar, beat, text]) => ({ li, t: at(bar, beat), text })));
const lines = script.map(([style, ws, en], li) => {
  const words = ws.map(([bar, beat, text]) => {
    const t = at(bar, beat);
    const next = flat.find((w) => w.t > t + 1e-6);
    // a word lasts until the next sung word, but never longer than a bar (rests stay rests)
    const end = Math.min(next ? next.t : END, t + 4 * spb);
    return { text, start: +t.toFixed(3), end: +end.toFixed(3) };
  });
  const nextLine = script[li + 1];
  const lineEnd = nextLine ? at(nextLine[1][0][0], nextLine[1][0][1]) : END;
  return {
    text: words.map((w) => w.text).join(" "),
    start: words[0].start,
    end: +lineEnd.toFixed(3),
    style,
    ...(en ? { en } : {}),
    words,
  };
});

const out = { audio: "audio.mp3", engine: "placeholder-beats", lines };
writeFileSync(join(dir, "words.json"), JSON.stringify(out, null, 1));
console.log(`✔ ${join(dir, "words.json")} — ${lines.length} lines, ${flat.length} words, ends ${END.toFixed(2)} s`);
