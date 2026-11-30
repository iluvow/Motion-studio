import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import lyrics from './lyrics.json';
import beats from './beats.json';

const ACCENT = '#ff3d6e';
const DROP = 4.0;
const LEAD = 1 / 30; // 소리보다 1프레임 먼저 (리서치 가설: 체감 싱크)

type W = {w: string; t: number; accent?: boolean};

const useFont = () => {
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const f = new FontFace('Anton', `url(${staticFile('anton.woff2')})`);
    f.load().then((ff) => { document.fonts.add(ff); continueRender(h); });
  }, [h]);
};

export const Lyric: React.FC = () => {
  useFont();
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const tall = height > width;

  // 현재 줄
  const starts = lyrics.map((l) => l.words[0].t);
  let li = 0;
  starts.forEach((s, i) => { if (t >= s - LEAD) li = i; });
  const line = lyrics[li];

  // 배경: 인트로는 검정, 드롭부터 줄마다 검정 ↔ 진빨강 교대 (하드컷)
  const dropLine = starts.findIndex((s) => s >= DROP);
  const bg = t < DROP ? '#050505' : (li - dropLine) % 2 === 0 ? '#0b0b0d' : '#3a0813';

  // 킥 줌 펀치
  const lastKick = [...beats.kicks].filter((k) => k <= t).pop();
  const dk = lastKick === undefined ? 9 : t - lastKick;
  const punch = lastKick === undefined ? 0 : 0.035 * Math.exp(-dk * 13);

  // 드롭 플래시 (0.07초 흰색 → 0.2초 감쇠)
  const df = t - DROP;
  const flash = df >= 0 && df < 0.3 ? interpolate(df, [0, 0.07, 0.3], [1, 0.9, 0], {extrapolateRight: 'clamp'}) : 0;
  // 라이저 구간 미세 떨림 없이 비네트만 강화
  const rise = interpolate(t, [3, 4], [0, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const base = tall ? 200 : 190;
  return (
    <AbsoluteFill style={{background: bg, fontFamily: 'Anton, Impact, sans-serif'}}>
      <Audio src={staticFile('track.wav')} />
      <AbsoluteFill style={{transform: `scale(${1 + punch})`, alignItems: 'center', justifyContent: 'center'}}>
        <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', gap: '0.12em 0.28em', width: '88%', textTransform: 'uppercase', fontSize: base, lineHeight: 1.02, letterSpacing: 2}}>
          {(line.words as W[]).map((w, i) => {
            const on = t - (w.t - LEAD);
            const lit = on >= 0;
            const pop = lit ? interpolate(on, [0, 0.13], [1.16, 1], {extrapolateRight: 'clamp'}) : 1;
            const glow = lit ? interpolate(on, [0, 0.35, 0.9], [1, 0.55, 0.3], {extrapolateRight: 'clamp'}) : 0;
            const op = lit ? interpolate(on, [0, 0.07], [0.5, 1], {extrapolateRight: 'clamp'}) : 0.26; // 아직 안 부른 단어는 흐리게 미리 보임
            const size = w.accent ? 1.42 : 1;
            const col = w.accent && lit ? ACCENT : '#fff';
            return (
              <span key={i} style={{display: 'inline-block', fontSize: `${size}em`, opacity: op, color: col, transform: `scale(${pop})`, transformOrigin: '50% 70%',
                textShadow: lit ? `0 0 ${28 * glow}px ${w.accent ? ACCENT : '#c9a6ff'}, 0 0 ${70 * glow}px ${w.accent ? ACCENT : '#7a4dff'}88` : 'none'}}>
              {w.w}</span>
            );
          })}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,${0.55 + rise}) 100%)`, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', bottom: tall ? 300 : 34, width: '100%', textAlign: 'center', fontFamily: 'sans-serif', fontSize: 22, letterSpacing: 6, color: '#fff', opacity: 0.35}}>
        ORIGINAL DEMO · 120 BPM
      </div>
    </AbsoluteFill>
  );
};
