import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fill,Center,Card,Letters,ramp,pose,tf,whip,back,BEAT} from '../lib';

const C='#e8388a',BG='#fff9fc';
const Wall=({t})=><div style={{position:'absolute',left:-900,top:-700,width:3100}}>
  {Array.from({length:11},(_,r)=><div key={r} style={{display:'flex',gap:90,height:200,color:C,fontSize:150,whiteSpace:'nowrap',transform:`translateX(${(r%2?1:-1)*(t*110)-(r%2?500:0)}px)`}}>
    {Array.from({length:9},(_,i)=><span key={i}>이사벨라</span>)}</div>)}
</div>;
export const Isabela=({t,dur,cast})=>{
  const [x,y,r,s]=pose(t,[[0,[0,0,0,1.5]],[1.5,[0,0,11,1]],[1.5+2*BEAT,[-260,90,-9,1.35]],[1.5+4*BEAT,[180,-60,8,.75]],[1.5+6*BEAT,[0,0,0,.45]]]);
  const frame=ramp(t,4.35,4.75,0,1,whip),card=ramp(t,4.55,5.2,0,1,back),leave=ramp(t,dur-.3,dur,0,1,whip);
  return <Fill bg={BG}><AbsoluteFill style={{transform:tf(0,leave*-760)}}>
    {t<1.5&&<Center><Card base="이사벨라" k={ramp(t,.05,.6,0,1,back)} color={C} w={460} h={460} tilt={3} t={t}/></Center>}
    {t>=1.2&&t<4.75&&<AbsoluteFill style={{background:BG,clipPath:`circle(${ramp(t,1.2,1.7,0,100,whip)}% at 50% 50%)`}}>
      <AbsoluteFill style={{transform:tf(x,y,r,s+(t-1.2)*.03)}}><Wall t={t}/></AbsoluteFill></AbsoluteFill>}
    {t>=4.35&&<AbsoluteFill style={{background:C,clipPath:`inset(${(1-frame)*50}% 0)`}}>
      {[0,1,2].map(i=>{const k=ramp(t,4.5+i*.12,5.1+i*.12);return <div key={i} style={{position:'absolute',left:110-i*28,top:110-i*28,right:110-i*28,bottom:110-i*28,border:`${6-i}px solid #fff`,opacity:(1-i*.25)*k,transform:tf(0,0,(1-k)*(i+1)*8,1.2-.2*k)}}/>})}
      <Center style={{width:700}}><Letters text="이사벨라" t={t} at={4.65} size={150} color="#fff" style={{transform:tf(20,0,-6,1+(t-4.6)*.025)}}/></Center>
      <Center style={{left:650,width:560}}><Card base={cast.isabela[0]} label={cast.isabela[0]} k={card} color="#8e0f4e" w={360} h={430} tilt={4} t={t-4.6}/></Center>
    </AbsoluteFill>}
  </AbsoluteFill></Fill>;
};
