import React from 'react';
import {AbsoluteFill,random} from 'remotion';
import {Fill,Center,Card,Letters,ramp,tf,whip,back} from '../lib';

const O='#ff9f00',D='#c45a00',W='#fffaf0';
const Cloud=({x,y,s,color})=><g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
  <circle cx="-60" cy="10" r="45"/><circle r="70"/><circle cx="70" cy="14" r="50"/><rect x="-105" y="10" width="225" height="55" rx="27"/></g>;
const Weather=({t,color,rain,lift=0})=><svg width="640" height="720" style={{position:'absolute'}}>
  {rain&&Array.from({length:46},(_,i)=>{const x=random('x'+i)*720,y=((random('y'+i)*820+t*(520+random('v'+i)*260))%820)-60;
    return <line key={i} x1={x} y1={y} x2={x-14} y2={y+46} stroke={color} strokeWidth="6" strokeLinecap="round" opacity=".6"/>})}
  <Cloud x={160+Math.sin(t*1.4)*30} y={110-lift*90} s={1.15-lift*.4} color={color}/>
  <Cloud x={500-Math.sin(t*1.1)*36} y={60-lift*70} s={.8-lift*.3} color={color}/>
  {!rain&&<g transform={`translate(520 600) rotate(${t*25})`} fill="none" stroke={color} strokeWidth="14"><circle r="70"/><circle r="110" strokeDasharray="20 38" strokeWidth="34"/></g>}
</svg>;
const Half=({t,side,name,actor,bg,fg})=>{
  const i=side==='l'?0:1;
  const inK=ramp(t,i*.12,.55+i*.12,0,1,whip);
  const flip=ramp(t,3.4+i*.15,3.85+i*.15,0,1,whip);   // 이름 → 배우 사진
  return <div style={{position:'absolute',left:i*640,top:0,width:640,height:720,overflow:'hidden',background:bg,transform:`translateY(${(1-inK)*(i?720:-720)}px)`}}>
    <Weather t={t+i*3} color={i?'#ffd27a':'#fff'} rain={!i} lift={flip}/>
    {t<1.8&&<Center style={{transform:tf(0,ramp(t,1.45,1.8,0,i?800:-800,whip))}}><Card base={name} k={ramp(t,.3+i*.15,.9+i*.15,0,1,back)} color={i?O:D} w={380} h={420} tilt={i?3:-3} t={t}/></Center>}
    {t>=1.5&&<Center style={{transform:tf(0,-flip*740)}}><Letters text={name} t={t} at={1.6+i*.2} size={190} color={fg} style={{transform:tf(0,0,i?5:-5,1+(t-1.6)*.04)}}/></Center>}
    {t>=3.4&&<Center style={{transform:tf(0,(1-flip)*740)}}>
      <Letters text={name} t={t} at={3.8} size={96} color={fg} style={{marginBottom:6}}/>
      <Card base={actor} label={actor} k={ramp(t,3.6+i*.2,4.25+i*.2,0,1,back)} color={i?O:D} w={330} h={390} tilt={i?3:-3} t={t-3.6}/>
    </Center>}
  </div>;
};
export const PepaFelix=({t,dur,cast})=>{
  const leave=ramp(t,dur-.35,dur,0,1,whip);
  return <Fill bg={W}><AbsoluteFill style={{opacity:1-leave*.2}}>
    <AbsoluteFill style={{transform:tf(-leave*660)}}><Half t={t} side="l" name="페파" actor={cast.pepa[0]} bg={O} fg="#fff"/></AbsoluteFill>
    <AbsoluteFill style={{transform:tf(leave*660)}}><Half t={t} side="r" name="펠릭스" actor={cast.felix[0]} bg={W} fg={O}/></AbsoluteFill>
  </AbsoluteFill></Fill>;
};
