import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import dataEn from './strobe.json';
import kicksEn from './kicks2.json';
import dataKo from './strobe_ko.json';
import kicksKo from './kicks_ko.json';
import dataBi from './strobe_bi.json';
import dataSong from './strobe_song.json';
import dataBitter from './strobe_bitter.json';
import kicksBitter from './kicks_bitter.json';
import kicksSong from './kicks_song.json';

// 레퍼런스: 흑↔백 반전 스트로브 타이포 (작은 문장 쌓기 → 거대한 단어 펀치 → ♪ 간주 → 반복)
const LEAD = 1 / 30;
const EMOJI_START = 11.48;   // 7번째 줄 시작
const EMOJI_FRAMES = 50;     // 10fps 루프
type Ev = {t: number; kind: string; en?: string; ko?: string; ru?: string; flip?: boolean; style?: string; words?: {w: string; t: number}[]};
const isCyr = (s?: string) => !!s && /[\u0400-\u04FF]/.test(s);
const isKo = (s?: string) => !!s && /[가-힣]/.test(s) && true;

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      new FontFace('Anton', `url(${staticFile('anton.woff2')})`).load(),
      new FontFace('PB', `url(${staticFile('pret-bold.woff2')})`).load(),
      new FontFace('PX', `url(${staticFile('pret-xbold.woff2')})`).load(),
      new FontFace('PK', `url(${staticFile('pret-black.woff2')})`).load(),
      new FontFace('Osw', `url(${staticFile('osw-lat.woff2')})`, {unicodeRange: 'U+0000-00FF'}).load(),
      new FontFace('Osw', `url(${staticFile('osw-cyr.woff2')})`, {unicodeRange: 'U+0400-04FF'}).load(),
      new FontFace('Int', `url(${staticFile('int-lat.woff2')})`, {unicodeRange: 'U+0000-00FF'}).load(),
      new FontFace('Int', `url(${staticFile('int-cyr.woff2')})`, {unicodeRange: 'U+0400-04FF'}).load(),
    ]).then((fs) => { fs.forEach((f) => document.fonts.add(f)); continueRender(h); });
  }, [h]);
};

export const Strobe: React.FC<{variant?: 'en' | 'ko' | 'bi' | 'song' | 'bitter'; silent?: boolean; cover?: boolean}> = ({variant = 'en', silent = false, cover = false}) => {
  useFonts();
  const data = variant === 'bitter' ? dataBitter : variant === 'song' ? dataSong : variant === 'bi' ? dataBi : variant === 'ko' ? dataKo : dataEn;
  const kicks = variant === 'bitter' ? kicksBitter : variant === 'song' ? kicksSong : variant === 'en' ? kicksEn : kicksKo;
  const events = data.events as Ev[];
  const frame = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const t = frame / fps;
  const tt = t + LEAD;

  let idx = -1;
  events.forEach((e, i) => { if (tt >= e.t) idx = i; });
  const ev = idx >= 0 ? events[idx] : null;
  const since = ev ? tt - ev.t : 0;
  const flips = events.slice(0, idx + 1).filter((e) => e.flip !== false).length;
  const litN = ev?.kind === 'card' ? ev.words!.filter((w) => tt >= w.t).length : 0;
  // 카드: A(후렴)=항상 검정, B(문장)=항상 흰색, C(3박 펀치)=켜지는 박자마다 반전. 그 외는 flip 규칙
  const dark = ev?.kind === 'card' ? (ev.style === 'A' ? true : ev.style === 'B' ? false : litN % 2 === 1) : flips % 2 === 1;

  const lastKick = [...kicks.kicks].filter((k) => k <= t).pop();
  const dk = lastKick === undefined ? 9 : t - lastKick;
  // 배경: 검정은 거의 순검정, 흰색은 킥마다 눌렸다 올라오는 불규칙한 밝기 (레퍼런스의 흰 배경 플리커)
  const lum = ev ? (dark ? 3 : 250 - 38 * Math.exp(-dk * 11) - 14 * hash(frame)) : interpolate(t, [0, 0.57], [0, 150], {extrapolateRight: 'clamp'});
  const fg = dark ? '#fff' : '#000';
  const glow = dark ? 'none' : '0 0 40px rgba(255,255,255,0.95), 0 0 90px rgba(255,255,255,0.7)';

  const main = ev?.kind === 'giant' || ev?.kind === 'small' || ev?.kind === 'big' ? (ev.ru ?? ev.en ?? ev.ko ?? '') : '';
  const koMain = isKo(main);
  const cyr = isCyr(main);
  const hasSub = !!ev?.ko && !!(ev?.en || ev?.ru);
  let body: React.ReactNode = null;
  if (ev?.kind === 'giant') {
    body = <div style={{fontFamily: koMain ? 'PK' : cyr ? 'Osw' : 'Anton', fontSize: H * (koMain ? 1.15 : 1.25), lineHeight: 1, color: fg, opacity: 0.88, textTransform: cyr ? 'uppercase' : 'lowercase', whiteSpace: 'nowrap', transform: 'translateX(-10%)'}}>{main}</div>;
  } else if (ev?.kind === 'small') {
    const sz = H * 0.05;
    body = (
      <div style={{textAlign: 'center', color: fg, width: '88%', lineHeight: 1.3, wordBreak: 'keep-all'}}>
        <div style={{fontFamily: cyr ? 'Int' : 'PB', fontSize: sz * (koMain ? 1.15 : 1), letterSpacing: '-0.01em'}}>{main}</div>
        {hasSub && <div style={{fontFamily: 'PB', fontSize: sz * 1.02, marginTop: sz * 0.6, opacity: 0.92}}>{ev.ko}</div>}
      </div>
    );
  } else if (ev?.kind === 'big') {
    const n = koMain ? [...main].reduce((a, c) => a + (c === ' ' ? 0.35 : 0.98), 0) : main.length * 0.52;
    const size = Math.min(H * (W > H ? (koMain ? 0.5 : 0.62) : 0.3), (W * 0.8) / n);
    const pop = interpolate(since, [0, 0.1], [1.06, 1], {extrapolateRight: 'clamp'});
    body = (
      <div style={{textAlign: 'center', color: fg, transform: `scale(${pop})`}}>
        <div style={{fontFamily: koMain ? 'PK' : cyr ? 'Osw' : 'Anton', fontSize: size, lineHeight: 1.05, textTransform: 'uppercase', textShadow: glow, letterSpacing: koMain ? '-0.05em' : '0.005em'}}>{main}</div>
        {hasSub && <div style={{fontFamily: 'PX', fontSize: H * (W > H ? 0.075 : 0.04), marginTop: H * 0.025, opacity: 0.9, textShadow: glow}}>{ev.ko}</div>}
      </div>
    );
  } else if (ev?.kind === 'card') {
    const words = ev.words!;
    const st = ev.style!;
    const isB = st === 'B';
    const chars = words.reduce((a, w) => a + w.w.length, 0) + (words.length - 1) * 0.6;
    const size = isB ? H * (W > H ? 0.085 : 0.042) : Math.min(H * (W > H ? 0.3 : 0.14), (W * 0.84) / (chars * 0.62));
    const koSize = H * (W > H ? 0.065 : 0.034);
    body = (
      <div style={{textAlign: 'center', color: fg, width: '90%'}}>
        <div style={{display: 'flex', flexWrap: isB ? 'wrap' : 'nowrap', whiteSpace: 'nowrap', justifyContent: 'center', gap: `0 ${isB ? 0.28 : 0.22}em`, fontFamily: isB ? 'Int' : 'Osw', fontSize: size, lineHeight: isB ? 1.25 : 1.05, textTransform: isB ? 'lowercase' : 'uppercase'}}>
          {words.map((w, i) => {
            const on = tt - w.t;
            const lit = on >= 0;
            const pop = lit ? interpolate(on, [0, 0.08], [1.08, 1], {extrapolateRight: 'clamp'}) : 1;
            return <span key={i} style={{display: 'inline-block', opacity: lit ? 1 : 0.22, transform: `scale(${pop})`, textShadow: lit && !isB ? glow : 'none'}}>{w.w}</span>;
          })}
        </div>
        <div style={{fontFamily: 'PX', fontSize: koSize, marginTop: H * (W > H ? 0.045 : 0.025), opacity: 0.95, textShadow: isB ? 'none' : glow}}>{ev.ko}</div>
      </div>
    );
  } else if (ev?.kind === 'note') {
    const sz = interpolate(since, [0, 0.12], [H * 0.2, H * 0.06], {extrapolateRight: 'clamp'});
    body = <div style={{fontFamily: 'PB', fontSize: sz, color: fg, letterSpacing: '0.35em', paddingLeft: '0.35em'}}>♪♪♪</div>;
  }

  return (
    <AbsoluteFill style={{background: `rgb(${lum},${lum},${lum})`, alignItems: 'center', justifyContent: 'center'}}>
      {!silent && <Audio volume={(f) => variant === 'bitter' ? interpolate(f / fps, [52.5, 54], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1} src={staticFile(variant === 'bitter' ? 'bitter.wav' : variant === 'song' ? 'song.wav' : variant === 'en' ? 'track2.wav' : 'track_ko.wav')} />}
      {body}
      {cover && (
        <Img src={staticFile('cover.png')} style={{position: 'absolute', bottom: H * 0.06, left: '50%', width: Math.min(H * 0.22, W * 0.3), transform: 'translateX(-50%)', borderRadius: 6, boxShadow: dark ? '0 0 0 1px rgba(255,255,255,0.25)' : '0 0 0 1px rgba(0,0,0,0.25)'}} />
      )}
      {variant === 'song' && tt >= EMOJI_START && (
        <Img src={staticFile(`emoji/${Math.floor((tt - EMOJI_START) * 10) % EMOJI_FRAMES}.png`)}
          style={{position: 'absolute', bottom: H * 0.06, left: '50%', width: W * 0.3, transform: 'translateX(-50%)'}} />
      )}
    </AbsoluteFill>
  );
};
