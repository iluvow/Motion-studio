import React from "react";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import { FONT } from "./fonts";
import { Paper, Shot } from "./layers";
import { emWidth, expoOut, hash, lastIndex, snapOut } from "./sync";
import type { Analysis, Line, SongConfig } from "./types";

export type SceneProps = {
  line: Line;
  li: number; // line index
  wordBase: number; // global index of the line's first word
  t: number; // song seconds
  cfg: SongConfig;
  a: Analysis;
};

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** frames since song-time s (can be negative) */
const since = (t: number, s: number, fps: number) => (t - s) * fps;
/** quantise to even frames → handmade "on twos" drift */
const twos = (f: number) => f - (((f % 2) + 2) % 2);

/* ------------------------------------------------------------------ VERSE */
// Editorial stack. Upcoming words wait as ghosts; each word inks in on its onset
// (weight 260→880, 14px settle, ~0.2 s) and is red while it is being sung.
export const Verse: React.FC<SceneProps> = ({ line, li, wordBase, t, cfg }) => {
  const { fps, width, height } = useVideoConfig();
  const P = cfg.palette;
  const dark = li % 2 === 1; // two backgrounds alternate line by line
  const bg = dark ? P.ink : P.paper;
  const fg = dark ? P.paper : P.ink;
  const vertical = height > width;
  const m = Math.round(width * 0.06);

  // rows: short words stack one per row (poster rhythm); long lines pack greedily
  const rows: number[][] = [];
  const maxRowEm = vertical ? 3.9 : 6.5;
  line.words.forEach((w, i) => {
    const last = rows[rows.length - 1];
    const lastEm = last ? emWidth(last.map((k) => line.words[k].text).join(" ")) : Infinity;
    const stack = line.words.length <= 5 && vertical;
    if (!last || stack || lastEm + emWidth(" " + w.text) > maxRowEm) rows.push([i]);
    else last.push(i);
  });
  const rowEm = Math.max(...rows.map((r) => emWidth(r.map((k) => line.words[k].text).join(" "))));
  const avail = width - 2 * m;
  const fontSize = Math.min(vertical ? 270 : 230, avail / Math.max(rowEm, 1.8));
  const lh = 0.98;
  const blockH = rows.length * fontSize * lh;

  const variant = li % 3; // composition changes every line, always on the grid
  const align = variant === 2 ? "right" : "left";
  const topY =
    variant === 0 ? height * 0.24 : variant === 1 ? height * 0.79 - blockH : Math.max(height * 0.3, height * 0.52 - blockH / 2);

  const lineAge = since(t, line.start, fps);
  const lineLen = (line.end - line.start) * fps;
  const drift = interpolate(twos(lineAge), [0, lineLen], [1, 1.022], CL);
  const sungIdx = lastIndex(line.words.map((w) => w.start), t);

  // small duotone inset on alternating lines, always opposite the text block
  const inset = li % 2 === 0 ? cfg.insets[(li / 2) % cfg.insets.length] : null;
  const insetTop = variant === 1 ? height * 0.13 + 40 : height * 0.66;
  const insetW = Math.round(width * 0.3);
  const insetH = Math.round(insetW * 0.72);

  return (
    <AbsoluteFill style={{ background: bg }}>
      {!dark && <Paper />}
      {inset && (
        <div
          style={{
            position: "absolute",
            right: m,
            top: insetTop,
            width: insetW,
            height: insetH,
            background: P.accent,
            overflow: "hidden",
            clipPath: `inset(0 0 ${interpolate(lineAge, [0, 6], [100, 0], { ...CL, easing: expoOut })}% 0)`,
          }}
        >
          <div style={{ position: "absolute", inset: 0, mixBlendMode: "multiply" }}>
            <Shot clip={inset} variant="bw" fromFrame={0} durFrames={Math.ceil(lineLen) + 2} />
          </div>
        </div>
      )}
      {inset && (
        <div
          style={{
            position: "absolute",
            right: m,
            top: insetTop + insetH + 12,
            width: insetW,
            fontFamily: FONT.mono,
            fontSize: Math.round(width * 0.016),
            letterSpacing: "0.05em",
            color: fg,
            opacity: 0.7,
            textTransform: "uppercase",
          }}
        >
          Fig. {String(li + 1).padStart(2, "0")} — {cfg.title}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: m,
          right: m,
          top: topY,
          textAlign: align,
          scale: String(drift),
          transformOrigin: align === "right" ? "100% 0%" : "0% 0%",
        }}
      >
        {rows.map((r, ri) => (
          <div key={ri} style={{ fontFamily: FONT.sans, fontSize, lineHeight: lh, letterSpacing: "-0.055em", whiteSpace: "nowrap" }}>
            {r.map((k, j) => {
              const w = line.words[k];
              const age = since(t, w.start, fps);
              const on = age >= 0;
              const wght = on ? interpolate(age, [0, 6], [260, 880], { ...CL, easing: expoOut }) : 260;
              const y = on ? interpolate(age, [0, 7], [14, 0], { ...CL, easing: expoOut }) : 14;
              const op = on ? interpolate(age, [0, 2], [0.2, 1], CL) : 0.17;
              const current = k === sungIdx && t < w.end;
              return (
                <span
                  key={k}
                  style={{
                    display: "inline-block",
                    fontVariationSettings: `"wght" ${wght.toFixed(0)}`,
                    translate: `0px ${y}px`,
                    opacity: op,
                    color: current ? P.accent : fg,
                    marginLeft: j ? "0.24em" : 0,
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: m,
          top: variant === 1 ? topY - fontSize * 0.5 : topY + blockH + fontSize * 0.25,
          fontFamily: FONT.mono,
          fontSize: Math.round(width * 0.017),
          letterSpacing: "0.06em",
          color: fg,
          opacity: 0.55,
          textTransform: "uppercase",
          width: avail,
          textAlign: align,
        }}
      >
        {String(wordBase + Math.max(0, sungIdx) + 1).padStart(3, "0")} / {line.words.length} words
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ DROP */
// Red field + 1-bit dithered footage cut on every sung word, one oversized word that
// overruns the frame, the whole line underneath as a reading strip, kick shake,
// 2-frame inversion on downbeats. Repeated words swap typeface + field (escalation).
export const Drop: React.FC<SceneProps & { prevText?: string }> = ({ line, li, wordBase, t, cfg, a }) => {
  const { fps, width, height } = useVideoConfig();
  const P = cfg.palette;
  const vertical = height > width;
  const m = Math.round(width * 0.06);
  const starts = line.words.map((w) => w.start);
  const wi = Math.max(0, lastIndex(starts, t));
  const w = line.words[wi];
  const age = since(t, w.start, fps);

  // repetition escalation: 0 = red/dither/sans, 1 = ink/serif/red type, 2 = paper/ink
  let rep = 0;
  for (let k = wi - 1; k >= 0 && line.words[k].text === w.text; k--) rep++;
  const treat = rep % 3;
  const field = treat === 1 ? P.ink : treat === 2 ? P.paper : P.accent;
  const typeColor = treat === 1 ? P.accent : treat === 2 ? P.ink : P.paper;
  const family = treat === 1 ? FONT.serifKo : FONT.sans;

  const clip = cfg.footage[(wordBase + wi + li) % cfg.footage.length];
  // scenes are mounted inside a per-line <Sequence>, so shot frames are relative to the line start
  const shotFrom = Math.round((w.start - line.start) * fps);
  const nextStart = line.words[wi + 1]?.start ?? line.end;
  const shotDur = Math.round((nextStart - w.start) * fps) + 1;

  // size: overrun the frame for long words, cap for 1–2 syllables
  const em = emWidth(w.text, -0.07);
  const fs = Math.min((width * (vertical ? 1.14 : 0.9)) / em, height * (vertical ? 0.36 : 0.62));
  const yC = [0.33, 0.5, 0.41, 0.6][(wordBase + wi) % 4] * height;
  const enterScale = interpolate(age, [0, 5], [1.1, 1], { ...CL, easing: snapOut });
  const enterX = interpolate(age, [0, 5], [width * 0.05, 0], { ...CL, easing: snapOut });

  // kick shake (stepped on twos so it reads as camera, not jelly)
  const kicks = a.onsets.kick.filter((k) => k.s > 0.55).map((k) => k.t);
  const ki = lastIndex(kicks, t);
  const kd = ki >= 0 ? t - kicks[ki] : 9;
  const amp = kd < 0.13 ? (1 - kd / 0.13) * width * 0.012 : 0;
  const sx = (hash(ki * 2.1) * 2 - 1) * amp;
  const sy = (hash(ki * 3.7 + 1) * 2 - 1) * amp;
  const shake = `${twos(sx)}px ${twos(sy)}px`;

  // downbeat strobe: invert 2 frames on bar lines inside the line (not on its first frame)
  const db = a.downbeats.filter((d) => d > line.start + 0.05 && d < line.end - 0.05);
  const strobe = db.some((d) => t >= d && t < d + 2 / fps);

  const strip = Math.round(width * (vertical ? 0.052 : 0.03));
  return (
    <AbsoluteFill style={{ background: field }}>
      <AbsoluteFill style={{ translate: shake, scale: "1.04" }}>
        {treat !== 2 && (
          <AbsoluteFill style={{ mixBlendMode: treat === 1 ? "screen" : "multiply", opacity: treat === 1 ? 0.28 : 1 }}>
            <Shot clip={clip} variant="dith" fromFrame={shotFrom} durFrames={shotDur} />
          </AbsoluteFill>
        )}
        <div
          style={{
            position: "absolute",
            left: -width * 0.035,
            top: yC - fs * 0.55,
            fontFamily: family,
            fontSize: fs,
            lineHeight: 1.1,
            fontVariationSettings: family === FONT.sans ? `"wght" 900` : undefined,
            letterSpacing: family === FONT.sans ? "-0.07em" : "-0.04em",
            color: typeColor,
            whiteSpace: "nowrap",
            scale: String(enterScale),
            translate: `${enterX}px 0px`,
            transformOrigin: "0% 50%",
          }}
        >
          {w.text}
        </div>
      </AbsoluteFill>
      {/* reading strip: the full line, words light up as sung */}
      <div
        style={{
          position: "absolute",
          left: m,
          bottom: height * (vertical ? 0.215 : 0.15),
          background: treat === 2 ? P.ink : P.paper,
          color: treat === 2 ? P.paper : P.ink,
          padding: `${strip * 0.14}px ${strip * 0.3}px`,
          fontFamily: FONT.sans,
          fontSize: strip,
          letterSpacing: "-0.03em",
          whiteSpace: "nowrap",
        }}
      >
        {line.words.map((x, k) => (
          <span
            key={k}
            style={{
              fontVariationSettings: `"wght" ${k <= wi ? 760 : 420}`,
              opacity: k <= wi ? 1 : 0.32,
              marginLeft: k ? "0.25em" : 0,
              color: k === wi && treat !== 2 ? P.accent : undefined,
            }}
          >
            {x.text}
          </span>
        ))}
      </div>
      {strobe && <AbsoluteFill style={{ background: "#fff", mixBlendMode: "difference" }} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ BREATH */
// The one slow moment: black, silhouette, Myeongjo, a gloss in italic. Nothing on the grid moves.
export const Breath: React.FC<SceneProps> = ({ line, t, cfg }) => {
  const { fps, width, height } = useVideoConfig();
  const P = cfg.palette;
  const lineAge = since(t, line.start, fps);
  const lineLen = (line.end - line.start) * fps;
  const push = interpolate(twos(lineAge), [0, lineLen], [1.0, 1.07], CL);
  const fs = Math.round(width * 0.096);
  return (
    <AbsoluteFill style={{ background: "#0A0A09" }}>
      <AbsoluteFill style={{ opacity: 0.6, scale: String(push) }}>
        <Shot clip={cfg.breath} variant="bw" fromFrame={0} durFrames={Math.ceil(lineLen) + 2} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: height * 0.46, textAlign: "center", color: P.paper }}>
        {line.words.map((w, k) => {
          const age = since(t, w.start, fps);
          return (
            <span
              key={k}
              style={{
                fontFamily: FONT.serifKo,
                fontSize: fs,
                letterSpacing: "-0.02em",
                opacity: interpolate(age, [0, 9], [0, 1], { ...CL, easing: expoOut }),
                marginLeft: k ? "0.3em" : 0,
                display: "inline-block",
                translate: `0px ${interpolate(age, [0, 12], [10, 0], { ...CL, easing: expoOut })}px`,
              }}
            >
              {w.text}
            </span>
          );
        })}
        {line.en && (
          <div
            style={{
              fontFamily: FONT.serifIt,
              fontSize: Math.round(fs * 0.46),
              marginTop: fs * 0.2,
              opacity: interpolate(since(t, line.start, fps), [6, 16], [0, 0.65], CL),
            }}
          >
            {line.en}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ TITLE (end card) */
export const Title: React.FC<SceneProps> = ({ line, t, cfg }) => {
  const { fps, width, height } = useVideoConfig();
  const P = cfg.palette;
  const m = Math.round(width * 0.06);
  const age = since(t, line.start, fps);
  const text = line.words.map((w) => w.text).join(" ");
  const fs = Math.min(((width - 2 * m) * 1.0) / emWidth(text, -0.06), height * 0.2);
  const rule = interpolate(age, [2, 16], [0, 1], { ...CL, easing: expoOut });
  const mono: React.CSSProperties = {
    fontFamily: FONT.mono,
    fontSize: Math.round(width * 0.019),
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  };
  return (
    <AbsoluteFill style={{ background: P.paper, color: P.ink }}>
      <Paper />
      <div
        style={{
          position: "absolute",
          left: m,
          top: height * 0.6 - fs,
          fontFamily: FONT.sans,
          fontSize: fs,
          lineHeight: 1,
          letterSpacing: "-0.06em",
          fontVariationSettings: `"wght" ${interpolate(age, [0, 6], [300, 900], { ...CL, easing: expoOut }).toFixed(0)}`,
          scale: String(interpolate(age, [0, 5], [1.05, 1], { ...CL, easing: snapOut })),
          transformOrigin: "0% 100%",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
      {line.en && (
        <div
          style={{
            position: "absolute",
            left: m,
            top: height * 0.6 + fs * 0.08,
            fontFamily: FONT.serifIt,
            fontSize: fs * 0.34,
            color: P.accent,
            opacity: interpolate(age, [4, 10], [0, 1], CL),
          }}
        >
          {line.en}
        </div>
      )}
      <div style={{ position: "absolute", left: m, top: height * 0.715, height: 2, width: (width - 2 * m) * rule, background: P.ink }} />
      <div style={{ position: "absolute", left: m, right: m, top: height * 0.73, display: "flex", justifyContent: "space-between", ...mono, opacity: interpolate(age, [8, 14], [0, 1], CL) }}>
        <span>{cfg.title}</span>
        <span>{cfg.artist}</span>
      </div>
      <div style={{ position: "absolute", left: m, right: m, top: height * 0.755, display: "flex", justifyContent: "space-between", ...mono, opacity: interpolate(age, [10, 16], [0, 0.55], CL) }}>
        <span>Lyric edit</span>
        <span>{cfg.code}</span>
      </div>
    </AbsoluteFill>
  );
};
