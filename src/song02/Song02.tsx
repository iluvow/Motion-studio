import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { F, loadFonts } from "./fonts";
import {
  FPS, HitLine, INK, KoUnit, PAPER, PERIOD_AT, RED, Rows, RuWord, SCENES, Scene, SmallLine, WHIP, X_AT,
} from "./cues";

loadFonts();

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.17, 0.8, 0.23, 1);
const snapOut = Easing.bezier(0.05, 0.9, 0.1, 1);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** frames since time s */
const fr = (t: number, s: number) => (t - s) * FPS;
const tc = (t: number) => {
  const m = Math.floor(t / 60);
  return `${String(m).padStart(2, "0")}:${(t - m * 60).toFixed(1).padStart(4, "0")}`;
};

const COLORS = {
  ink: { bg: INK, fg: PAPER, hot: RED },
  paper: { bg: PAPER, fg: INK, hot: RED },
  red: { bg: RED, fg: PAPER, hot: INK },
} as const;

/* -------------------------------------------------------------------------------- meta */
const Meta: React.FC<{ t: number; fg: string; label: string }> = ({ t, fg, label }) => (
  <div
    style={{
      position: "absolute", left: 72, right: 72, top: 44, display: "flex", justifyContent: "space-between",
      fontFamily: F.mono, fontSize: 19, letterSpacing: "0.06em", textTransform: "uppercase", color: fg, opacity: 0.8,
    }}
  >
    <span>MS—02</span>
    <span>{label}</span>
    <span>{tc(Math.max(0, t))}</span>
  </div>
);

/* ------------------------------------------------------------------------------- Russian row */
const RuRow: React.FC<{
  t: number; words: RuWord[]; fg: string; hot: string;
  style: React.CSSProperties; serif?: boolean;
}> = ({ t, words, fg, hot, style, serif }) => {
  const current = words.reduce((c, w, i) => (w.t <= t ? i : c), -1);
  return (
    <div style={{ position: "absolute", ...style }}>
      {words.map((w, i) => {
        const a = fr(t, w.t);
        const on = a >= 0;
        const p = easeOut(Math.min(1, Math.max(0, a / 4)));
        const isHot = i === current && t - w.t < 0.5;
        return (
          <span
            key={i}
            style={{
              display: "inline-block", marginRight: serif ? "0.28em" : "0.3em",
              opacity: on ? lerp(0.4, 1, p) : 0, translate: `0px ${on ? lerp(14, 0, p) : 14}px`,
              color: isHot ? hot : fg,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/* ---------------------------------------------------------------------- Korean unit rows */
const KoRows: React.FC<{
  t: number; rows: KoUnit[][]; size: number; fg: string; hot: string; weight: number;
  family: string; hotFlat?: Set<string>; top: number; lineHeight?: number;
}> = ({ t, rows, size, fg, hot, weight, family, hotFlat, top, lineHeight = 1.08 }) => {
  const times = rows.flat().map((u) => u.t);
  const tcur = times.filter((x) => x <= t).reduce((m, x) => Math.max(m, x), -1);
  return (
    <div style={{ position: "absolute", left: 72, top, fontFamily: family, fontSize: size, lineHeight, letterSpacing: "-0.04em", whiteSpace: "nowrap" }}>
      {rows.map((row, ri) => (
        <div key={ri}>
          {row.map((u, k) => {
            const a = fr(t, u.t) + 3; // starts moving 3 frames before the vocal
            const p = easeOut(Math.min(1, Math.max(0, a / 6)));
            const shown = a >= 0;
            let w = lerp(380, weight, p);
            const inSwell = u.swell !== undefined && t >= u.t && t < u.t + u.swell;
            if (u.swell !== undefined) {
              const q = Math.min(1, Math.max(0, (t - u.t) / u.swell));
              w = lerp(380, 920, q);
            }
            const sung = u.t === tcur && t - u.t < 0.7;
            const isHotFixed = hotFlat?.has(u.text) && shown;
            const color = isHotFixed || sung || inSwell ? hot : fg;
            // "줘" drifts out of frame a little after landing (asking to be taken away)
            const nudge = u.text === "줘" ? interpolate(fr(t, u.t), [6, 14], [0, 10], CL) : 0;
            return (
              <span
                key={k}
                style={{
                  display: "inline-block", marginRight: k < row.length - 1 ? "0.2em" : 0,
                  fontVariationSettings: `"wght" ${Math.round(w)}`,
                  translate: `${nudge}px ${shown ? lerp(36, 0, p) : 36}px`,
                  filter: shown && p < 1 ? `blur(${lerp(3, 0, p).toFixed(2)}px)` : undefined,
                  opacity: shown ? lerp(0.55, 1, p) : 0.08,
                  color,
                }}
              >
                {u.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------------ small-line scenes */
const SmallScene: React.FC<{ s: SmallLine; t: number }> = ({ s, t }) => {
  const c = COLORS[s.bg];
  const plea = s.kind === "plea";
  const refrain = s.kind === "refrain";
  const drift = lerp(1, 0.97, (t - s.cut) / Math.max(0.5, s.end - s.cut));
  const family = refrain && s.refrain === 1 ? F.krSerif : F.kr;
  const weight = refrain ? 800 : s.weight ?? 800;
  const hotFlat = refrain ? new Set(["찌질해"]) : undefined;
  const label = plea ? "Rest" : refrain ? `Refrain ${(s.refrain ?? 0) + 1}/4` : "";
  const barW = plea ? interpolate(t, [7.92, 11.73], [0, 936], CL) : 0;

  // vertically centred group: Russian row (grows upward) + Korean block
  const koH = s.rows.length * s.size * 1.08;
  const ruH = plea ? 130 : refrain ? 60 : 92;
  const gap = plea ? 50 : 56;
  const total = koH + gap + ruH;
  const groupTop = (1080 - total) / 2;
  const koTop = groupTop + ruH + gap;
  const ruBottom = 1080 - (koTop - gap);

  return (
    <AbsoluteFill style={{ background: c.bg }}>
      <AbsoluteFill style={{ scale: String(drift), transformOrigin: "40% 50%" }}>
        <RuRow
          t={t} words={s.ru} fg={c.fg} hot={c.hot} serif={plea}
          style={
            plea
              ? { left: 72, bottom: ruBottom, width: 936, fontFamily: F.ruSerif, fontSize: 56, lineHeight: 1.15, opacity: 0.88 }
              : { left: 72, bottom: ruBottom, width: 960, fontFamily: F.ru, fontWeight: 500, fontSize: 40, letterSpacing: "0.02em", textTransform: "uppercase", lineHeight: 1.15 }
          }
        />
        <KoRows
          t={t} rows={s.rows} size={s.size} fg={c.fg} hot={c.hot} weight={weight} family={family}
          hotFlat={hotFlat} top={koTop}
        />
        {s.refrain === 3 && <RedX t={t} />}
      </AbsoluteFill>
      {plea && (
        <>
          <div style={{ position: "absolute", left: 72, top: 900, height: 4, width: 936, background: c.fg, opacity: 0.15 }} />
          <div style={{ position: "absolute", left: 72, top: 900, height: 4, width: barW, background: RED }} />
        </>
      )}
      <Meta t={t} fg={c.fg} label={label} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------ X mark */
const RedX: React.FC<{ t: number; faint?: boolean; fade?: number }> = ({ t, faint, fade = 1 }) => {
  const a = fr(t, X_AT);
  const p1 = faint ? 1 : Math.min(1, Math.max(0, a / 2));
  const p2 = faint ? 1 : Math.min(1, Math.max(0, (a - 2) / 2));
  if (!faint && a < 0) return null;
  const len = 1020; // diagonal length approximation
  const common = { stroke: RED, strokeWidth: 34, strokeLinecap: "butt" as const, strokeDasharray: len };
  return (
    <svg width={1080} height={1080} style={{ position: "absolute", inset: 0, opacity: faint ? 0.26 * fade : 1 }}>
      <line x1={110} y1={190} x2={940} y2={760} {...common} strokeDashoffset={len * (1 - p1)} />
      <line x1={940} y1={170} x2={130} y2={780} {...common} strokeDashoffset={len * (1 - p2)} />
    </svg>
  );
};

/* ------------------------------------------------------------------------------- hit scenes */
const GLYPH = 0.84; // approx. ink width per Hangul glyph (em) at -0.07em tracking, weight 900
const widthEm = (w: string) => [...w].filter((c) => c !== " ").length * GLYPH + [...w].filter((c) => c === " ").length * 0.26;

const HitScene: React.FC<{ s: HitLine; t: number }> = ({ s, t }) => {
  const [h1, h2, h3] = s.hits;
  const phase = t < h1 ? 0 : t < h2 ? 1 : t < h3 ? 2 : 3;
  const dark = phase === 0 || phase === 3;
  const bg = dark ? INK : PAPER;
  const fg = dark ? PAPER : INK;
  const giantStr = phase === 0 ? "" : s.giant[phase === 3 ? 2 : phase - 1];
  const stack = giantStr.includes(" "); // third hit with two words: stacked, bigger than any single beat
  const words = giantStr ? giantStr.split(" ") : [];
  const textColor = phase === 2 ? RED : fg;
  const hitAge = phase === 0 ? 99 : fr(t, [h1, h2, h3][Math.min(2, phase - 1)]);
  const maxEm = giantStr ? Math.max(...words.map(widthEm)) : 1;
  const size = giantStr ? Math.min(stack ? 262 : 480, Math.floor(900 / maxEm)) : 300;
  const scale = giantStr ? interpolate(hitAge, [0, phase === 2 ? 5 : 6], [1.12, 1], { ...CL, easing: snapOut }) : 1;
  const ghostOn = giantStr && hitAge < 3;
  const centreY = stack ? 566 : 480;
  const blockH = stack ? words.length * size * 0.98 : size;
  const top = centreY - blockH / 2;

  // stepped camera shake on the hit frames
  const shakeOn = giantStr && hitAge >= 0 && hitAge < 3;
  const seed = Math.round(t * FPS);
  const sx = shakeOn ? (hash(seed * 2.1) * 2 - 1) * 12 : 0;
  const sy = shakeOn ? (hash(seed * 3.7 + 1) * 2 - 1) * 9 : 0;

  const showPeriod = s.lineIdx === 14 && t >= PERIOD_AT;
  const periodAge = fr(t, PERIOD_AT);
  const label = phase === 0 ? "" : `Hit ${Math.min(3, phase)}/3`;

  // pre-hit Korean: large and centred; after the first hit it jumps to a small row at the top
  const flat: Rows = [s.small.flat()];
  const preW = Math.max(...s.small.map((r) => r.map((u) => u.text).join(" ")).map(widthEm));
  const preSize = Math.min(190, Math.floor(900 / (preW / GLYPH * 0.93 || 1)));
  const preH = s.small.length * preSize * 1.08;

  const giantStyle: React.CSSProperties = {
    position: "absolute", left: "50%", top, fontFamily: F.kr, fontWeight: 900, fontSize: size, letterSpacing: "-0.07em",
    whiteSpace: "nowrap", color: textColor, translate: "-50% 0px", textAlign: "center", lineHeight: 0.98,
  };
  const renderGiant = (extra?: React.CSSProperties) => (
    <div style={{ ...giantStyle, ...extra }}>
      {stack
        ? words.map((w, i) => (
            <div key={i}>
              {w}
              {s.lineIdx === 14 && i === words.length - 1 && (
                <span
                  style={{
                    display: "inline-block", color: RED, visibility: showPeriod ? "visible" : "hidden",
                    transform: `scale(${interpolate(periodAge, [0, 4], [1.9, 1], { ...CL, easing: snapOut })})`, transformOrigin: "30% 80%",
                  }}
                >
                  .
                </span>
              )}
            </div>
          ))
        : giantStr}
    </div>
  );

  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill style={{ translate: `${sx}px ${sy}px` }}>
        {s.faintX && phase < 3 && <RedX t={t} faint fade={phase === 0 ? 1 : 0.55} />}
        {phase === 0 ? (
          <KoRows t={t} rows={s.small} size={preSize} fg={fg} hot={RED} weight={800} family={F.kr} top={500 - preH / 2} />
        ) : (
          <KoRows t={t} rows={flat} size={72} fg={fg} hot={RED} weight={700} family={F.kr} top={150} lineHeight={1.1} />
        )}
        {giantStr && (
          <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
            {ghostOn && renderGiant({ filter: "blur(14px)", opacity: 0.32, transform: "scale(1.1) translateX(-34px)" })}
            {renderGiant({ transform: `scale(${scale})` })}
          </div>
        )}
        {/* Russian line above the stamps; chant stamps lit one per hit */}
        <RuRow
          t={t} words={s.ru} fg={fg} hot={RED}
          style={{ left: 72, bottom: 190, width: 936, fontFamily: F.ru, fontWeight: 500, fontSize: 34, letterSpacing: "0.03em", textTransform: "uppercase", opacity: 0.8 }}
        />
        <div style={{ position: "absolute", left: 72, bottom: 96, display: "flex", gap: 26, fontFamily: F.ru, fontWeight: 700, fontSize: 70, letterSpacing: "0.02em", color: fg }}>
          {s.hits.map((h, i) => {
            const a = fr(t, h);
            return (
              <span key={i} style={{ opacity: a >= 0 ? 1 : 0.18, transform: `scale(${a >= 0 ? interpolate(a, [0, 4], [1.25, 1], { ...CL, easing: snapOut }) : 1})`, transformOrigin: "50% 80%" }}>
                {s.stamp}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
      <Meta t={t} fg={fg} label={label} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------------------- whip transition */
const Whip: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const q = interpolate(t, [WHIP.from, WHIP.to], [0, 1], CL);
  const e = q * q;
  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="whip" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={`${(e * 30).toFixed(1)} ${(e * 5).toFixed(1)}`} />
        </filter>
      </svg>
      <AbsoluteFill
        style={{
          transform: `translate(${-320 * e}px, ${-100 * e}px) rotate(${-18 * e}deg)`, transformOrigin: "40% 50%",
          filter: q > 0 ? "url(#whip)" : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
    </>
  );
};

/* ------------------------------------------------------------------------------------ root */
export const Song02: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  let scene: Scene | null = null;
  for (const s of SCENES) if (s.cut <= t + 1e-9) scene = s;

  const inPlea = scene !== null && scene.kind === "plea" && t >= WHIP.from;
  const body = !scene ? (
    <AbsoluteFill style={{ background: INK }} />
  ) : scene.kind === "hits" ? (
    <HitScene s={scene} t={t} />
  ) : (
    <SmallScene s={scene} t={t} />
  );

  const lightScene = scene !== null && scene.kind === "plea";

  return (
    <AbsoluteFill style={{ background: INK }}>
      <Audio src={staticFile("songs/song-02/audio.wav")} />
      {inPlea ? <Whip t={t}>{body}</Whip> : body}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile("textures/grain.png")})`, backgroundSize: "384px",
          mixBlendMode: lightScene ? "multiply" : "screen", opacity: lightScene ? 0.1 : 0.05, pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

