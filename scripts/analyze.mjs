// 오디오 → 싱크 데이터(analysis.json) 분석기. 외부 의존성 없음(ffmpeg만 필요).
//
// 사용:
//   node scripts/analyze.mjs <곡폴더이름>          (public/songs/<이름>/audio.* 를 찾음)
//   node scripts/analyze.mjs <곡폴더이름> --bpm 128 (BPM을 알면 강제 지정 → 더 정확)
//   node scripts/analyze.mjs <곡폴더이름> --offset 0.05 (비트 그리드 미세 보정, 초)
//
// 출력: public/songs/<이름>/analysis.json
//   bpm, beats[], downbeats[], onsets.{kick,snare,hat}[{t,s}],
//   envelopes.{energy,low,mid,high} (ENV_RATE Hz), spectrum (SPEC_RATE Hz × SPEC_BANDS), sections[], drops[]
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const name = args[0];
if (!name) {
  console.error("사용법: node scripts/analyze.mjs <곡폴더이름> [--bpm N] [--offset 초]");
  process.exit(1);
}
const opt = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? Number(args[i + 1]) : undefined;
};
const forcedBpm = opt("--bpm");
const offset = opt("--offset") ?? 0;

const dir = join("public", "songs", name);
const audioFile = existsSync(dir) && readdirSync(dir).find((f) => /^audio\.(mp3|wav|m4a|aac|flac|ogg)$/i.test(f));
if (!audioFile) {
  console.error(`${dir}/audio.(mp3|wav|m4a|flac|ogg) 파일이 없습니다.`);
  process.exit(1);
}

// ---------- 디코드 ----------
const SR = 22050;
const raw = execFileSync(
  "ffmpeg",
  ["-loglevel", "error", "-i", join(dir, audioFile), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"],
  { maxBuffer: 1024 * 1024 * 1024 },
);
const x = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
const duration = x.length / SR;

// ---------- STFT ----------
const FFT = 1024;
const HOP = 256;
const FPS_ONSET = SR / HOP; // ≈ 86.13 프레임/초
const nFrames = Math.max(1, Math.floor((x.length - FFT) / HOP) + 1);
const nBins = FFT / 2;
const win = new Float32Array(FFT).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / FFT));

const rev = new Uint32Array(FFT);
for (let i = 0, bits = Math.log2(FFT); i < FFT; i++) {
  let r = 0;
  for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
  rev[i] = r;
}
const re = new Float64Array(FFT);
const im = new Float64Array(FFT);
const fft = () => {
  for (let i = 0; i < FFT; i++) {
    const j = rev[i];
    if (j > i) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let size = 2; size <= FFT; size <<= 1) {
    const half = size >> 1;
    const step = (-2 * Math.PI) / size;
    for (let i = 0; i < FFT; i += size) {
      for (let k = 0; k < half; k++) {
        const c = Math.cos(step * k);
        const s = Math.sin(step * k);
        const a = i + k;
        const b = a + half;
        const tr = re[b] * c - im[b] * s;
        const ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
};

const hz = (bin) => (bin * SR) / FFT;
const bandOf = (lo, hi) => [Math.max(1, Math.floor((lo * FFT) / SR)), Math.min(nBins - 1, Math.ceil((hi * FFT) / SR))];
const BANDS = { low: bandOf(30, 150), mid: bandOf(150, 3000), snare: bandOf(1500, 6000), high: bandOf(6000, 11000) };

// 시각화용 로그 스펙트럼 밴드
const SPEC_BANDS = 32;
const specEdges = Array.from({ length: SPEC_BANDS + 1 }, (_, i) =>
  Math.round((40 * Math.pow(11000 / 40, i / SPEC_BANDS) * FFT) / SR),
);

const bandEnergy = {};
const bandFlux = {};
for (const k of Object.keys(BANDS)) {
  bandEnergy[k] = new Float32Array(nFrames);
  bandFlux[k] = new Float32Array(nFrames);
}
const totalFlux = new Float32Array(nFrames);
const rms = new Float32Array(nFrames);
const spec = new Float32Array(nFrames * SPEC_BANDS);
let prevMag = new Float32Array(nBins);

for (let f = 0; f < nFrames; f++) {
  const o = f * HOP;
  let sq = 0;
  for (let i = 0; i < FFT; i++) {
    const v = x[o + i] || 0;
    sq += v * v;
    re[i] = v * win[i];
    im[i] = 0;
  }
  rms[f] = Math.sqrt(sq / FFT);
  fft();
  const mag = new Float32Array(nBins);
  for (let b = 0; b < nBins; b++) mag[b] = Math.log1p(1000 * Math.hypot(re[b], im[b]));
  let tf = 0;
  for (let b = 1; b < nBins; b++) tf += Math.max(0, mag[b] - prevMag[b]);
  totalFlux[f] = tf;
  for (const [k, [lo, hi]] of Object.entries(BANDS)) {
    let e = 0;
    let fl = 0;
    for (let b = lo; b <= hi; b++) {
      e += mag[b];
      fl += Math.max(0, mag[b] - prevMag[b]);
    }
    bandEnergy[k][f] = e / (hi - lo + 1);
    bandFlux[k][f] = fl / (hi - lo + 1);
  }
  for (let s = 0; s < SPEC_BANDS; s++) {
    const lo = Math.max(1, specEdges[s]);
    const hi = Math.max(lo, specEdges[s + 1]);
    let e = 0;
    for (let b = lo; b <= hi; b++) e += mag[b];
    spec[f * SPEC_BANDS + s] = e / (hi - lo + 1);
  }
  prevMag = mag;
}
void hz;

// ---------- 유틸 ----------
const percentile = (arr, p) => {
  const s = Array.from(arr).sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(p * s.length))] || 1e-9;
};
const normalize = (arr, p = 0.98) => {
  const m = percentile(arr, p);
  return arr.map((v) => Math.min(1, v / m));
};
const smooth = (arr, r) => {
  const out = new Float32Array(arr.length);
  let acc = 0;
  for (let i = 0; i < arr.length + r; i++) {
    if (i < arr.length) acc += arr[i];
    if (i - 2 * r - 1 >= 0) acc -= arr[i - 2 * r - 1];
    const c = i - r;
    if (c >= 0 && c < arr.length) out[c] = acc / (Math.min(arr.length - 1, c + r) - Math.max(0, c - r) + 1);
  }
  return out;
};
const r3 = (v) => Math.round(v * 1000) / 1000;

// ---------- 온셋 검출 (대역별 kick / snare / hat) ----------
const pickPeaks = (flux, { minGap, k = 1.4, floor = 0.08 }) => {
  const n = normalize(flux, 0.995);
  const W = Math.round(0.4 * FPS_ONSET);
  const peaks = [];
  let last = -1e9;
  for (let i = 1; i < n.length - 1; i++) {
    if (n[i] < n[i - 1] || n[i] < n[i + 1]) continue;
    let sum = 0;
    let cnt = 0;
    for (let j = Math.max(0, i - W); j <= Math.min(n.length - 1, i + W); j++) {
      sum += n[j];
      cnt++;
    }
    const thr = Math.max(floor, (sum / cnt) * k);
    if (n[i] > thr && (i - last) / FPS_ONSET >= minGap) {
      peaks.push({ t: r3((i * HOP + FFT / 2) / SR + offset), s: r3(n[i]) });
      last = i;
    }
  }
  return peaks;
};
const onsets = {
  kick: pickPeaks(bandFlux.low, { minGap: 0.12, k: 1.8, floor: 0.2 }),
  snare: pickPeaks(bandFlux.snare, { minGap: 0.06, k: 1.6, floor: 0.15 }),
  hat: pickPeaks(bandFlux.high, { minGap: 0.05, k: 1.5, floor: 0.12 }),
  all: pickPeaks(totalFlux, { minGap: 0.05, k: 1.5, floor: 0.1 }),
};

// ---------- 템포 추정 ----------
const onsetEnv = (() => {
  const n = normalize(totalFlux, 0.995);
  const lowN = normalize(bandFlux.low, 0.995);
  const m = smooth(n, Math.round(FPS_ONSET * 0.5));
  return n.map((v, i) => Math.max(0, v - m[i]) + 0.5 * lowN[i]);
})();

let bpm;
if (forcedBpm) bpm = forcedBpm;
else {
  let best = 0;
  let bestBpm = 120;
  for (let b = 70; b <= 190; b += 0.25) {
    const lag = (60 / b) * FPS_ONSET;
    let ac = 0;
    // 1배, 2배, 4배 lag 공명 합산 (선형 보간)
    for (const mult of [1, 2, 4]) {
      const L = lag * mult;
      const li = Math.floor(L);
      const fr = L - li;
      let s = 0;
      for (let i = 0; i + li + 1 < onsetEnv.length; i++) s += onsetEnv[i] * (onsetEnv[i + li] * (1 - fr) + onsetEnv[i + li + 1] * fr);
      ac += s / mult;
    }
    // 120~130 근처 선호 (로그 가우시안)
    const w = Math.exp(-0.5 * Math.pow(Math.log2(b / 125) / 0.9, 2));
    if (ac * w > best) {
      best = ac * w;
      bestBpm = b;
    }
  }
  bpm = Math.round(bestBpm * 10) / 10;
}
const period = (60 / bpm) * FPS_ONSET;

// ---------- 비트 트래킹 (Ellis DP) ----------
const beatsIdx = (() => {
  const n = onsetEnv.length;
  const score = new Float64Array(n);
  const back = new Int32Array(n).fill(-1);
  const tight = 100;
  for (let i = 0; i < n; i++) {
    let best = -Infinity;
    let bi = -1;
    const lo = Math.max(0, Math.round(i - 2 * period));
    const hi = Math.round(i - period / 2);
    for (let j = lo; j <= hi; j++) {
      const v = score[j] - tight * Math.pow(Math.log((i - j) / period), 2);
      if (v > best) {
        best = v;
        bi = j;
      }
    }
    score[i] = onsetEnv[i] + (bi >= 0 ? best : 0);
    back[i] = bi;
  }
  // 끝 부분 최고점에서 역추적
  let end = n - 1;
  let mx = -Infinity;
  for (let i = Math.max(0, n - Math.round(period)); i < n; i++) if (score[i] > mx) ((mx = score[i]), (end = i));
  const out = [];
  for (let i = end; i >= 0; i = back[i]) out.push(i);
  return out.reverse();
})();

// 일정 그리드로 정규화: 트래킹 결과에 선형회귀 → 템포가 일정한 곡에서 지터 제거
let beats = beatsIdx.map((i) => (i * HOP + FFT / 2) / SR);
if (beats.length > 8) {
  const idx = beats.map((_, i) => i);
  const mi = idx.reduce((a, b) => a + b) / idx.length;
  const mt = beats.reduce((a, b) => a + b) / beats.length;
  let num = 0;
  let den = 0;
  for (let i = 0; i < beats.length; i++) {
    num += (idx[i] - mi) * (beats[i] - mt);
    den += (idx[i] - mi) ** 2;
  }
  const slope = num / den;
  const icpt = mt - slope * mi;
  const resid = beats.map((t, i) => Math.abs(t - (icpt + slope * i)));
  const avgResid = resid.reduce((a, b) => a + b) / resid.length;
  // 잔차가 작으면(고정 템포) 그리드로 스냅하고 곡 전체로 확장
  if (avgResid < 0.03) {
    bpm = Math.round((60 / slope) * 100) / 100;
    let t0 = icpt;
    while (t0 - slope >= -0.02) t0 -= slope;
    // 미세 위상 정렬: 반 박 오프셋 포함, 저역(킥) 플럭스가 최대가 되는 위상 탐색
    const fluxAtT = (arr, t) => {
      const i = Math.round((t * SR - FFT / 2) / HOP);
      return i >= 0 && i < arr.length ? arr[i] : 0;
    };
    const lowN = normalize(bandFlux.low, 0.995);
    const totN = normalize(totalFlux, 0.995);
    let bestShift = 0;
    let bestS = -Infinity;
    for (let sh = -0.5; sh < 0.5; sh += 0.005) {
      let s = 0;
      for (let t = t0 + sh * slope; t < duration; t += slope) s += 2 * fluxAtT(lowN, t) + fluxAtT(totN, t);
      if (s > bestS) ((bestS = s), (bestShift = sh));
    }
    t0 += bestShift * slope;
    while (t0 - slope >= -0.02) t0 -= slope;
    while (t0 < -0.02) t0 += slope;
    beats = [];
    for (let t = t0; t < duration; t += slope) beats.push(t);
  }
}
beats = beats.map((t) => r3(Math.max(0, t + offset)));

// ---------- 다운비트 (마디 첫 박) ----------
const lowAt = (t) => {
  const i = Math.round(((t - offset) * SR - FFT / 2) / HOP);
  let m = 0;
  for (let j = Math.max(0, i - 2); j <= Math.min(nFrames - 1, i + 2); j++) m = Math.max(m, bandFlux.low[j] + bandEnergy.low[j] * 0.05);
  return m;
};
const snareAt = (t) => {
  const i = Math.round(((t - offset) * SR - FFT / 2) / HOP);
  let m = 0;
  for (let j = Math.max(0, i - 2); j <= Math.min(nFrames - 1, i + 2); j++) m = Math.max(m, bandFlux.snare[j]);
  return m;
};
// 다운비트 위상: 화성/에너지 변화가 마디 시작에 몰리는 위상 선택 (+ 백비트 스네어 패턴)
const novelty = smooth(normalize(totalFlux), 2);
const novAt = (t) => novelty[Math.max(0, Math.min(nFrames - 1, Math.round(((t - offset) * SR - FFT / 2) / HOP)))];
let bestPhase = 0;
let bestScore = -Infinity;
for (let p = 0; p < 4; p++) {
  let s = 0;
  for (let i = 0; i < beats.length; i++) {
    const pos = (i - p + 400) % 4;
    if (pos === 0) s += lowAt(beats[i]) * 0.5 + novAt(beats[i]);
    if (pos === 1 || pos === 3) s += snareAt(beats[i]) * 0.5;
  }
  if (s > bestScore) ((bestScore = s), (bestPhase = p));
}
const downbeats = beats.filter((_, i) => (i - bestPhase + 400) % 4 === 0);

// ---------- 엔벨로프 (60Hz) ----------
const ENV_RATE = 60;
const resample = (arr, rate) => {
  const n = Math.floor(duration * rate);
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    const f = Math.min(arr.length - 1, Math.max(0, ((i / rate) * SR - FFT / 2) / HOP));
    const a = Math.floor(f);
    const b = Math.min(arr.length - 1, a + 1);
    out[i] = arr[a] + (arr[b] - arr[a]) * (f - a);
  }
  return out;
};
const q = (arr) => arr.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000);
const energyRaw = smooth(normalize(rms, 0.99), Math.round(FPS_ONSET * 0.08));
const envelopes = {
  rate: ENV_RATE,
  energy: q(resample(energyRaw, ENV_RATE)),
  low: q(resample(smooth(normalize(bandEnergy.low, 0.99), 3), ENV_RATE)),
  mid: q(resample(smooth(normalize(bandEnergy.mid, 0.99), 3), ENV_RATE)),
  high: q(resample(smooth(normalize(bandEnergy.high, 0.99), 3), ENV_RATE)),
};

// ---------- 스펙트럼 (30Hz × 32밴드, 0~99 정수) ----------
const SPEC_RATE = 30;
const specN = Math.floor(duration * SPEC_RATE);
const specMax = new Float32Array(SPEC_BANDS);
for (let s = 0; s < SPEC_BANDS; s++) {
  const col = new Float32Array(nFrames);
  for (let f = 0; f < nFrames; f++) col[f] = spec[f * SPEC_BANDS + s];
  specMax[s] = percentile(col, 0.995);
}
const specMin = percentile(spec, 0.1);
const spectrum = [];
for (let i = 0; i < specN; i++) {
  const f = Math.min(nFrames - 1, Math.max(0, Math.round(((i / SPEC_RATE) * SR - FFT / 2) / HOP)));
  const row = [];
  for (let s = 0; s < SPEC_BANDS; s++) {
    const v = (spec[f * SPEC_BANDS + s] - specMin) / Math.max(1e-6, specMax[s] - specMin);
    row.push(Math.round(Math.min(1, Math.max(0, v)) ** 1.5 * 99));
  }
  spectrum.push(row);
}

// ---------- 구간(섹션) & 드롭 ----------
const barTimes = downbeats.length > 1 ? downbeats : beats.filter((_, i) => i % 4 === 0);
const avgOver = (env, a, b) => {
  const ia = Math.floor(a * ENV_RATE);
  const ib = Math.max(ia + 1, Math.floor(b * ENV_RATE));
  let s = 0;
  for (let i = ia; i < ib && i < env.length; i++) s += env[i];
  return s / (ib - ia);
};
const barLen = (60 / bpm) * 4;
const bars = barTimes.map((t, i) => {
  const end = barTimes[i + 1] ?? Math.min(duration, t + barLen);
  return {
    start: t,
    end,
    energy: avgOver(envelopes.energy, t, end),
    low: avgOver(envelopes.low, t, end),
    hits: onsets.kick.filter((o) => o.t >= t && o.t < end).length,
  };
});
const eMax = Math.max(...bars.map((b) => b.energy), 1e-6);
const lowMax = Math.max(...bars.map((b) => b.low), 1e-6);
const level = (b) => {
  const v = (b.energy / eMax) * 0.6 + (b.low / lowMax) * 0.4;
  return v > 0.78 ? "high" : v > 0.5 ? "mid" : "low";
};
// 4마디 단위(프레이즈)로 레벨 결정 → 짧은 흔들림 방지
const sections = [];
for (let i = 0; i < bars.length; i += 4) {
  const group = bars.slice(i, i + 4);
  const counts = { low: 0, mid: 0, high: 0 };
  group.forEach((b) => counts[level(b)]++);
  const lv = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  const start = group[0].start;
  const end = group[group.length - 1].end;
  const prev = sections[sections.length - 1];
  if (prev && prev.level === lv) prev.end = r3(end);
  else sections.push({ start: r3(i === 0 ? 0 : start), end: r3(end), level: lv });
}
if (sections.length) sections[sections.length - 1].end = r3(duration);

// 빌드업 감지: high 직전의 low/mid 섹션 중, 에너지/스네어 밀도가 상승하는 구간
const drops = [];
sections.forEach((s, i) => {
  if (s.level === "high" && i > 0 && sections[i - 1].level !== "high") {
    drops.push(s.start);
    const prev = sections[i - 1];
    const snareDensity = (a, b) => onsets.snare.filter((o) => o.t >= a && o.t < b).length / Math.max(0.1, b - a);
    const half = (prev.start + prev.end) / 2;
    if (snareDensity(half, prev.end) > snareDensity(prev.start, half) * 1.3) prev.build = true;
  }
});
sections.forEach((s, i) => {
  s.label =
    s.level === "high" ? "drop" : s.build ? "build" : i === 0 ? "intro" : i === sections.length - 1 ? "outro" : s.level === "mid" ? "verse" : "break";
  delete s.build;
});

const result = {
  version: 1,
  source: audioFile,
  duration: r3(duration),
  bpm,
  beats,
  downbeats,
  onsets,
  envelopes,
  spectrum: { rate: SPEC_RATE, bands: SPEC_BANDS, data: spectrum },
  sections,
  drops: drops.map(r3),
};
const outPath = join(dir, "analysis.json");
writeFileSync(outPath, JSON.stringify(result));
console.log(`✔ ${outPath}`);
console.log(`  길이 ${duration.toFixed(1)}s · BPM ${bpm} · 비트 ${beats.length} · 마디 ${downbeats.length}`);
console.log(`  kick ${onsets.kick.length} · snare ${onsets.snare.length} · hat ${onsets.hat.length}`);
console.log(`  섹션: ${sections.map((s) => `${s.label}(${s.start.toFixed(1)}–${s.end.toFixed(1)})`).join(" → ")}`);
console.log(`  드롭: ${drops.map((d) => d.toFixed(2) + "s").join(", ") || "없음"}`);
