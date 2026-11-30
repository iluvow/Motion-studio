import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import lyrics from './lyrics.json';
import beats from './beats.json';

// 레퍼런스(@bttxys 계열) 스타일 재현: 순검정 바탕 · 단단한 세리프 대문자 · 회색 예고 → 흰색 점등 + 얇은 보라 헤일로 · 줄 전환은 짧은 디밍
const LEAD = 1 / 30;
type W = {w: string; t: number; accent?: boolean};

const useFont = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    new FontFace('OS', `url(${staticFile('oldstd.woff2')})`).load().then((ff) => { document.fonts.add(ff); continueRender(h); });
  }, [h]);
};

const Line: React.FC<{words: W[]; t: number; opacity: number; kickGlow: number; size: number}> = ({words, t, opacity, kickGlow, size}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity}}>
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.06em 0.3em', width: '88%', fontFamily: 'OS, serif', fontWeight: 700, textTransform: 'uppercase', fontSize: size, lineHeight: 1.08, letterSpacing: '0.02em'}}>
      {words.map((w, i) => {
        const on = t - (w.t - LEAD);
        const lit = on >= 0;
        const k = lit ? interpolate(on, [0, 0.25], [0.55, 1], {extrapolateRight: 'clamp'}) : 0;   // 점등 0.25초
        const color = lit ? `rgb(${Math.round(150 + 105 * k)},${Math.round(150 + 105 * k)},${Math.round(150 + 105 * k)})` : '#5b5b60';  // 예고 단어는 짙은 회색
        const halo = lit ? k * (1 + 0.6 * kickGlow) : 0;
        const glitch = w.accent && lit && on < 0.1;  // 강조 단어만 처음 5프레임 슬라이스 글리치
        const base: React.CSSProperties = {display: 'inline-block', color, textShadow: lit ? `0 0 ${5 * halo}px #e6d4ff, 0 0 ${18 * halo}px #8a4dff99` : 'none', transform: 'scale(1,1.1)'};
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block'}}>
            <span style={{...base, opacity: glitch ? 0.0 : 1}}>{w.w}</span>
            {glitch && [0, 1, 2].map((s) => (
              <span key={s} style={{...base, position: 'absolute', left: 0, top: 0, transform: `translateX(${((s % 2) * 2 - 1) * (9 - on * 40)}px) scale(1,1.1)`, clipPath: `inset(${s * 33.3}% 0 ${(2 - s) * 33.3}% 0)`}}>{w.w}</span>
            ))}
          </span>
        );
      })}
    </div>
  </div>
);

export const Lyric: React.FC<{bg?: string | null}> = ({bg}) => {
  useFont();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const starts = lyrics.map((l) => l.words[0].t);
  let li = 0;
  starts.forEach((s, i) => { if (t >= s - LEAD) li = i; });
  const nextStart = li + 1 < lyrics.length ? starts[li + 1] - LEAD : 1e9;
  const lineOp = interpolate(t, [nextStart - 0.18, nextStart], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lastKick = [...beats.kicks].filter((k) => k <= t).pop();
  const kickGlow = lastKick === undefined ? 0 : Math.exp(-(t - lastKick) * 10);
  const size = 124;
  return (
    <AbsoluteFill style={{background: '#030206'}}>
      {bg && (
        <AbsoluteFill style={{transform: `scale(${1 + 0.06 * (frame / 450)})`}}>
          {/\.(png|jpe?g|webp)$/i.test(bg)
            ? <Img src={staticFile(bg)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.42) saturate(0.85)'}} />
            : <OffthreadVideo src={staticFile(bg)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.42) saturate(0.85)'}} />}
        </AbsoluteFill>
      )}
      {bg && <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 100%)'}} />}
      <Audio src={staticFile('track.wav')} />
      <Line words={lyrics[li].words as W[]} t={t} opacity={lineOp} kickGlow={kickGlow} size={size} />
    </AbsoluteFill>
  );
};
