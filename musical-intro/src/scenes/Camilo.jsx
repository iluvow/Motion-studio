import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fill,Center,Card,Letters,ramp,tf,whip,back,BEAT} from '../lib';

const Y='#ffc21c',K='#111014',W='#fcfbf7';
const Dial=({t,color})=><svg width="1280" height="720" style={{position:'absolute'}}>
  <g transform={`translate(640 360) rotate(${t*30})`} fill="none" stroke={color}>
    <circle r="290" strokeWidth="14" strokeDasharray="4 14"/>
    <circle r="320" strokeWidth="4" strokeDasharray="300 90 40 90"/>
    {Array.from({length:14},(_,i)=><line key={i} x1="0" y1="-336" x2="0" y2={-350-i*3} strokeWidth="10" transform={`rotate(${i*6})`}/>)}
  </g>
</svg>;
export const Camilo=({t,dur,cast})=>{
  const actors=cast.camilo;
  // 파동 시점: 원본 그림 → 배역 이름 → 배우1 → 배우2
  const marks=[0,3*BEAT,6*BEAT,10*BEAT].slice(0,2+actors.length);
  const layer=(i)=>{
    const local=t-marks[i],dark=i%2===1,fg=dark?W:K;
    return <Fill bg={dark?K:W}>
      <Dial t={t} color={i>1?Y:fg}/>
      <Center style={{transform:tf(0,0,0,1+local*.02)}}>
        {i===0&&<Card base="카밀로" k={ramp(t,.05,.6,0,1,back)} color={Y} w={440} h={440} t={t}/>}
        {i===1&&<Letters text="카밀로" t={local} at={.08} size={220} color={W}/>}
        {i>1&&<div style={{display:'flex',alignItems:'center',gap:80}}>
          <Letters text="카밀로" t={local} at={.1} size={110} color={fg} style={{transform:tf(0,0,-6)}}/>
          <Card base={actors[i-2]} label={actors[i-2]} k={ramp(local,.08,.7,0,1,back)} color={Y} w={340} h={410} tilt={i%2?-4:4} t={local}/>
        </div>}
      </Center>
    </Fill>;
  };
  let n=0;while(n<marks.length-1&&t>=marks[n+1])n++;
  const k=n?ramp(t,marks[n],marks[n]+.45,0,1,whip):1;
  const leave=ramp(t,dur-.3,dur,0,1,whip);
  return <Fill bg={K}><AbsoluteFill style={{transform:tf(0,0,0,1-leave*.9),opacity:1-leave}}>
    {k<1&&layer(n-1)}
    <AbsoluteFill style={{clipPath:`circle(${k*760}px at 50% 50%)`}}>{layer(n)}</AbsoluteFill>
    {k<1&&<svg width="1280" height="720" style={{position:'absolute'}}>
      {[0,70,150].map((d,i)=><circle key={i} cx="640" cy="360" r={Math.max(0,k*900-d)} fill="none" stroke={Y} strokeWidth={(1-k)*(34-i*9)}/>)}
    </svg>}
  </AbsoluteFill></Fill>;
};
