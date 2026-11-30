// 데모용 128 BPM EDM 트랙 합성기 (외부 의존성 없음)
// 사용: node scripts/make-demo-track.mjs  → public/songs/demo/audio.mp3
import { writeFileSync, mkdirSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const SR = 44100;
const BPM = 128;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
// 구간: intro 4 / groove 8 / build 4 / drop 8 / outro 2 (마디)
const SECTIONS = [
  { name: "intro", bars: 4 },
  { name: "groove", bars: 8 },
  { name: "build", bars: 4 },
  { name: "drop", bars: 8 },
  { name: "outro", bars: 2 },
];
const totalBars = SECTIONS.reduce((a, s) => a + s.bars, 0);
const duration = totalBars * BAR + 2;
const N = Math.ceil(duration * SR);
const out = new Float32Array(N);

let seed = 1234567;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296 * 2 - 1;
};

const add = (t0, len, fn) => {
  const s0 = Math.floor(t0 * SR);
  const n = Math.floor(len * SR);
  for (let i = 0; i < n && s0 + i < N; i++) out[s0 + i] += fn(i / SR, i);
};

const kick = (t0, g = 1) => {
  let ph = 0;
  add(t0, 0.45, (t) => {
    const f = 45 + 110 * Math.exp(-t * 30);
    ph += (2 * Math.PI * f) / SR;
    const click = t < 0.004 ? rand() * 0.5 : 0;
    return g * (Math.sin(ph) * Math.exp(-t * 7) + click) * 0.9;
  });
};
const snare = (t0, g = 1) => {
  let lp = 0;
  add(t0, 0.25, (t) => {
    const n = rand();
    lp += 0.35 * (n - lp);
    const noise = (n - lp) * Math.exp(-t * 16);
    const tone = Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 25);
    return g * (noise * 0.55 + tone * 0.35);
  });
};
const hat = (t0, g = 1, open = false) => {
  let lp = 0;
  add(t0, open ? 0.25 : 0.06, (t) => {
    const n = rand();
    lp += 0.6 * (n - lp);
    return g * (n - lp) * Math.exp(-t * (open ? 12 : 70)) * 0.28;
  });
};
const crash = (t0) => {
  let lp = 0;
  add(t0, 2.5, (t) => {
    const n = rand();
    lp += 0.5 * (n - lp);
    return (n - lp) * Math.exp(-t * 1.6) * 0.35;
  });
};
const note = (m) => 440 * Math.pow(2, (m - 69) / 12);
const bass = (t0, len, midi, g = 1) => {
  const f = note(midi);
  add(t0, len, (t) => {
    const ph = (t * f) % 1;
    const saw = 2 * ph - 1;
    const env = Math.min(1, t * 200) * Math.exp(-t * 3);
    return g * (saw * 0.25 + Math.sin(2 * Math.PI * f * t) * 0.35) * env;
  });
};
const pad = (t0, len, chord, g = 1) => {
  add(t0, len, (t) => {
    const env = Math.min(1, t / 0.4) * Math.min(1, (len - t) / 0.3);
    let s = 0;
    for (const m of chord) {
      const f = note(m);
      s += Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.003 * t);
    }
    return (g * s * env * 0.06);
  });
};
const lead = (t0, len, midi, g = 1) => {
  const f = note(midi);
  add(t0, len, (t) => {
    const ph = (t * f) % 1;
    const sq = ph < 0.5 ? 1 : -1;
    const env = Math.min(1, t * 80) * Math.exp(-t * 4);
    return g * sq * env * 0.09;
  });
};
const riser = (t0, len) => {
  let ph = 0;
  let lp = 0;
  add(t0, len, (t) => {
    const p = t / len;
    const f = 200 + 1800 * p * p;
    ph += (2 * Math.PI * f) / SR;
    const n = rand();
    lp += (0.05 + 0.9 * p) * (n - lp);
    return (Math.sin(ph) * 0.12 + (n - lp) * 0.25) * p * p;
  });
};

// 코드 진행 (Am - F - C - G)
const chords = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 55, 60, 64],
  [55, 59, 62],
];
const roots = [33, 29, 36, 31];
const melody = [69, 72, 76, 74, 72, 69, 67, 69];

let bar = 0;
for (const sec of SECTIONS) {
  for (let b = 0; b < sec.bars; b++, bar++) {
    const t = bar * BAR;
    const ci = bar % 4;
    const prog = b / sec.bars;
    if (sec.name === "intro") {
      pad(t, BAR, chords[ci], 1);
      for (let i = 0; i < 4; i++) hat(t + i * BEAT + BEAT / 2, 0.6);
    }
    if (sec.name === "groove") {
      pad(t, BAR, chords[ci], 0.8);
      for (let i = 0; i < 4; i++) {
        kick(t + i * BEAT);
        hat(t + i * BEAT + BEAT / 2, 0.8);
        bass(t + i * BEAT + BEAT / 2, BEAT / 2, roots[ci], 0.9);
      }
      snare(t + BEAT, 0.7);
      snare(t + 3 * BEAT, 0.7);
    }
    if (sec.name === "build") {
      pad(t, BAR, chords[ci], 0.6 + prog * 0.4);
      // 스네어 롤: 4분 → 8분 → 16분 → 32분
      const div = [1, 2, 4, 8][b];
      for (let i = 0; i < 4 * div; i++) snare(t + (i * BEAT) / div, 0.4 + 0.6 * ((b + i / (4 * div)) / 4));
      if (b < 2) for (let i = 0; i < 4; i++) kick(t + i * BEAT, 0.8);
    }
    if (sec.name === "drop") {
      if (b === 0) crash(t);
      pad(t, BAR, chords[ci], 1);
      for (let i = 0; i < 4; i++) {
        kick(t + i * BEAT, 1.1);
        hat(t + i * BEAT + BEAT / 2, 1, true);
        hat(t + i * BEAT + BEAT / 4, 0.5);
        hat(t + i * BEAT + (3 * BEAT) / 4, 0.5);
        bass(t + i * BEAT + BEAT / 2, BEAT / 2, roots[ci] + 12, 1.1);
      }
      snare(t + BEAT, 1);
      snare(t + 3 * BEAT, 1);
      for (let i = 0; i < 8; i++) lead(t + (i * BEAT) / 2, BEAT / 2, melody[(i + bar) % 8], 1);
    }
    if (sec.name === "outro") {
      if (b === 0) crash(t);
      pad(t, BAR * (b === 1 ? 2 : 1), chords[0], 1 - prog * 0.5);
      kick(t, 0.8);
    }
  }
}
riser(4 * BAR + 8 * BAR, 4 * BAR);

// 노멀라이즈 + 소프트 클립
let peak = 0;
for (let i = 0; i < N; i++) {
  out[i] = Math.tanh(out[i] * 1.2);
  peak = Math.max(peak, Math.abs(out[i]));
}
const pcm = Buffer.alloc(N * 2);
for (let i = 0; i < N; i++) pcm.writeInt16LE(Math.round((out[i] / peak) * 0.95 * 32767), i * 2);
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + pcm.length, 4);
header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(1, 22);
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(pcm.length, 40);

const dir = join("public", "songs", "demo");
mkdirSync(dir, { recursive: true });
const wav = join(dir, "audio.wav");
writeFileSync(wav, Buffer.concat([header, pcm]));
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-b:a", "192k", join(dir, "audio.mp3")]);
unlinkSync(wav);
console.log(`demo track: ${duration.toFixed(2)}s, ${BPM} BPM → ${join(dir, "audio.mp3")}`);
