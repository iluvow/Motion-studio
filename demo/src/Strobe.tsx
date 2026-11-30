import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import data from './strobe.json';
import kicks from './kicks2.json';

// 레퍼런스: 흑↔백 반전 스트로브 타이포 (작은 문장 쌓기 → 거대한 단어 펀치 → ♪ 간주 → 반복)
const LEAD = 1 / 30;
type Ev = {t: number; kind: string; en?: string; ko?: string};
const events = data.events as Ev[];

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      new FontFace('Anton', `url(${staticFile('anton.woff2')})`).load(),
      new FontFace('PB', `url(${staticFile('pret-bold.woff2')})`).load(),
      new FontFace('PX', `url(${staticFile('pret-xbold.woff2')})`).load(),
    ]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(h); });
  }, [h]);
};

export const Strobe: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const t = frame / fps;
  const tt = t + LEAD;

  let idx = -1;
  events.forEach((e, i) => { if (tt >= e.t) idx = i; });
  const ev = idx >= 0 ? events[idx] : null;
  const since = ev ? tt - ev.t : 0;
  const dark = idx % 2 === 0;                       // 이벤트마다 극성 반전 (첫 이벤트 = 검정)

  const lastKick = [...kicks.kicks].filter((k) => k <= t).pop();
  const dk = lastKick === undefined ? 9 : t - lastKick;
  // 배경: 검정은 거의 순검정, 흰색은 킥마다 눌렸다 올라오는 불규칙한 밝기 (레퍼런스의 흰 배경 플리커)
  const lum = ev ? (dark ? 3 : 250 - 38 * Math.exp(-dk * 11) - 14 * hash(frame)) : interpolate(t, [0, 0.57], [0, 150], {extrapolateRight: 'clamp'});
  const fg = dark ? '#fff' : '#000';
  const glow = dark ? 'none' : '0 0 40px rgba(255,255,255,0.95), 0 0 90px rgba(255,255,255,0.7)';

  let body: React.ReactNode = null;
  if (ev?.kind === 'giant') {
    body = <div style={{fontFamily: 'Anton', fontSize: H * 1.25, lineHeight: 1, color: fg, opacity: 0.88, textTransform: 'lowercase', whiteSpace: 'nowrap', transform: 'translateX(-14%)'}}>{ev.en}</div>;
  } else if (ev?.kind === 'small') {
    const sz = H * 0.05;
    body = (
      <div style={{textAlign: 'center', color: fg}}>
        <div style={{fontFamily: 'PB', fontSize: sz, letterSpacing: '-0.01em'}}>{ev.en}</div>
        {ev.ko && <div style={{fontFamily: 'PB', fontSize: sz * 0.92, marginTop: sz * 0.55, opacity: 0.8}}>{ev.ko}</div>}
      </div>
    );
  } else if (ev?.kind === 'big') {
    const n = ev.en!.length;
    const size = Math.min(H * (W > H ? 0.62 : 0.3), (W * 0.8) / (n * 0.52));
    const pop = interpolate(since, [0, 0.1], [1.06, 1], {extrapolateRight: 'clamp'});
    body = (
      <div style={{textAlign: 'center', color: fg, transform: `scale(${pop})`}}>
        <div style={{fontFamily: 'Anton', fontSize: size, lineHeight: 1, textTransform: 'uppercase', textShadow: glow, letterSpacing: '0.005em'}}>{ev.en}</div>
        {ev.ko && <div style={{fontFamily: 'PX', fontSize: H * (W > H ? 0.075 : 0.04), marginTop: H * 0.025, opacity: 0.9, textShadow: glow}}>{ev.ko}</div>}
      </div>
    );
  } else if (ev?.kind === 'note') {
    const sz = interpolate(since, [0, 0.12], [H * 0.2, H * 0.06], {extrapolateRight: 'clamp'});
    body = <div style={{fontFamily: 'PB', fontSize: sz, color: fg, letterSpacing: '0.35em', paddingLeft: '0.35em'}}>♪♪♪</div>;
  }

  return (
    <AbsoluteFill style={{background: `rgb(${lum},${lum},${lum})`, alignItems: 'center', justifyContent: 'center'}}>
      <Audio src={staticFile('track2.wav')} />
      {body}
    </AbsoluteFill>
  );
};
