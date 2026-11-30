import React, { useMemo } from "react";
import { AbsoluteFill, CalculateMetadataFunction, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFonts } from "./fonts";
import { Grain, Meta } from "./layers";
import { Breath, Drop, SceneProps, Title, Verse } from "./scenes";
import { resolveStyles } from "./sync";
import type { Analysis, LineStyle, LyricEditProps, SongConfig, WordsJson } from "./types";

loadFonts();

export const calculateLyricMetadata: CalculateMetadataFunction<LyricEditProps> = async ({ props }) => {
  const base = `songs/${props.song}`;
  const get = async (f: string) => {
    const r = await fetch(staticFile(`${base}/${f}`));
    if (!r.ok) throw new Error(`${base}/${f}: ${r.status}`);
    return r.json();
  };
  const [config, words, analysis] = (await Promise.all([get("song.json"), get("words.json"), get("analysis.json")])) as [
    SongConfig,
    WordsJson,
    Analysis,
  ];
  const fps = 30;
  return {
    fps,
    durationInFrames: Math.round((config.end - config.start + config.tail) * fps),
    props: { ...props, config, words, analysis },
  };
};

const SCENES: Record<LineStyle, React.FC<SceneProps>> = { verse: Verse, drop: Drop, breath: Breath, title: Title };

/** Mounted per line inside a Sequence: converts the local frame to song time. */
const LineScene: React.FC<SceneProps & { from: number; style: LineStyle }> = ({ from, style, ...p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = p.cfg.start + (from + f) / fps;
  const S = SCENES[style];
  const dark = style === "drop" || style === "breath" || (style === "verse" && p.li % 2 === 1);
  return (
    <AbsoluteFill>
      <S {...p} t={t} />
      <Meta
        t={t}
        cfg={p.cfg}
        a={p.a}
        color={style === "drop" ? p.cfg.palette.ink : dark ? p.cfg.palette.paper : p.cfg.palette.ink}
        accent={style === "drop" ? p.cfg.palette.paper : p.cfg.palette.accent}
        label={style === "breath" ? "Rest" : undefined}
      />
    </AbsoluteFill>
  );
};

export const LyricEdit: React.FC<LyricEditProps> = ({ song, config, words, analysis }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cfg = config!;
  const a = analysis!;
  const lines = useMemo(
    () => (words?.lines ?? []).filter((l) => l.end > cfg.start && l.start < cfg.end),
    [words, cfg],
  );
  const styles = useMemo(() => resolveStyles(lines, a, cfg), [lines, a, cfg]);
  const wordBase = useMemo(() => {
    let n = 0;
    return lines.map((l) => {
      const b = n;
      n += l.words.length;
      return b;
    });
  }, [lines]);

  const toFrame = (s: number) => Math.round((s - cfg.start) * fps);
  const endFrame = toFrame(cfg.end);
  const total = Math.round((cfg.end - cfg.start + cfg.tail) * fps);

  // white flash into each drop that follows a non-drop line (3 frames, decaying)
  const flashes = lines
    .map((l, i) => (styles[i] === "drop" && styles[i - 1] !== "drop" ? toFrame(l.start) : null))
    .filter((x): x is number => x !== null);
  const flash = flashes.reduce((acc, f0) => Math.max(acc, interpolate(frame - f0, [0, 1, 3], [1, 0.75, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (frame >= f0 ? 1 : 0)), 0);

  return (
    <AbsoluteFill style={{ background: cfg.palette.ink }}>
      <Audio
        src={staticFile(`songs/${song}/${cfg.audio}`)}
        trimBefore={Math.round(cfg.start * fps)}
        volume={(f) => interpolate(f, [endFrame, endFrame + Math.round(0.35 * fps)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      {lines.map((l, i) => {
        const from = Math.max(0, toFrame(l.start));
        const to = i + 1 < lines.length ? toFrame(lines[i + 1].start) : total;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)} name={`${i + 1} ${styles[i]} · ${l.text}`} premountFor={fps}>
            <LineScene from={from} style={styles[i]} line={l} li={i} wordBase={wordBase[i]} t={0} cfg={cfg} a={a} />
          </Sequence>
        );
      })}
      <Grain />
      {flash > 0 && <AbsoluteFill style={{ background: cfg.palette.paper, opacity: flash }} />}
    </AbsoluteFill>
  );
};
