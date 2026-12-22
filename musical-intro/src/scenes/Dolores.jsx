import React from 'react';
import {AbsoluteFill,random,Easing} from 'remotion';
import {Fill,Center,Card,Letters,ramp,pose,tf,whip,back,BEAT} from '../lib';

const C='#e0162b',C2='#6d0018',BG='#fbfbfd';
const grad={background:`linear-gradient(180deg,${C} 25%,${C2} 95%)`,WebkitBackgroundClip:'text',color:'transparent'};
const Plus=({t})=><svg width="1600" height="1100" style={{position:'absolute',left:-160,top:-190,transform:`rotate(${t*1.2}deg)`}}>
  {Array.from({length:420},(_,i)=>{const big=random('b'+i)>.9,s=big?9:3.5,x=random('x'+i)*1600,y=(((random('y'+i)*1100-t*(big?30:14))%1100)+1100)%1100;
    return <path key={i} d={`M${x-s} ${y}h${s*2}M${x} ${y-s}v${s*2}`} stroke={C} strokeWidth={s/2.2} opacity={big?.95:.55}/>})}
</svg>;
const Ring=({t,spin})=>{
  const grow=ramp(t,0,.9);
  const unit=[...'돌로레스·'],N=unit.length*5,R=390;
  return <AbsoluteFill style={{perspective:1300,perspectiveOrigin:'50% 30%'}}>
    <div style={{position:'absolute',left:640,top:360,transformStyle:'preserve-3d',transform:'rotateX(-9deg)'}}>
      <svg width="1360" height="1360" style={{position:'absolute',left:-680,top:-680,overflow:'visible',transform:`translateY(105px) rotateX(90deg) scale(${grow})`}}>
        <defs><pattern id="s" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform={`translate(${t*30},0) rotate(35)`}><rect width="8" height="20" fill={C}/></pattern></defs>
        <circle cx="680" cy="680" r="330" fill="url(#s)" opacity={.55}/>
        <circle cx="680" cy="680" r="440" fill="none" stroke={C} strokeWidth="38"/>
        <circle cx="680" cy="680" r="398" fill="none" stroke={C} strokeWidth="22" strokeDasharray="12 18" strokeDashoffset={-t*70}/>
        <circle cx="680" cy="680" r="495" fill="none" stroke={C} strokeWidth="8" strokeDasharray="420 180" strokeDashoffset={t*220}/>
      </svg>
      {Array.from({length:N},(_,i)=>{const a=((i/N*360+spin)%360+540)%360-180;
        return <div key={i} style={{position:'absolute',left:-70,top:-92,width:140,textAlign:'center',fontSize:118,lineHeight:'140px',opacity:ramp(Math.abs(a),34,56,0,1,Easing.linear)*grow,transform:`rotateY(${a}deg) translateZ(${R*grow}px)`,...grad}}>{unit[i%unit.length]}</div>})}
    </div>
  </AbsoluteFill>;
};
export const Dolores=({t,dur,cast})=>{
  const [x,y,r,s]=pose(t,[[0,[0,0,0,1]],[1.25+6*BEAT-.4,[120,30,19,1.5]]],.5);
  const spin=t*24+pose(t,[[0,[0]],[1.25+2*BEAT,[72]],[1.25+4*BEAT,[144]]],.5)[0];
  const photo=ramp(t,4.75,5.15,0,1,whip),card=ramp(t,4.9,5.55,0,1,back),leave=ramp(t,dur-.3,dur,0,1,whip);
  const intro=ramp(t,1,1.4,0,1,whip);
  return <Fill bg={BG}><AbsoluteFill style={{transform:tf(leave*-1360)}}>
    {t<5.2&&<AbsoluteFill style={{transform:tf(photo*-1400,0,0,1)}}>
      <Plus t={t}/>
      {t>=1&&<AbsoluteFill style={{transform:tf(x,y,r,s*(.7+.3*intro)+t*.008),opacity:intro}}>
        <Ring t={t-1} spin={spin}/>
        <Center style={{top:-10}}><div style={{display:'flex'}}>
          {[...'돌로레스'].map((c,i)=>{const k=ramp(t,1.1+i*.06,1.55+i*.06,0,1,back);
            return <div key={i} style={{position:'relative',fontSize:204,transform:tf(0,(1-k)*-200,(1-k)*(i%2?30:-30),.5+.5*k),opacity:Math.min(1,Math.max(0,k*2))}}>
              <div style={{position:'absolute',WebkitTextStroke:'14px '+BG,color:BG}}>{c}</div>
              <div style={{position:'relative',...grad}}>{c}</div></div>})}
        </div></Center>
      </AbsoluteFill>}
      {t<1.4&&<Center style={{transform:tf(0,0,intro*40,1-intro),opacity:1-intro}}><Card base="돌로레스" k={ramp(t,.05,.55,0,1,back)} color={C} w={460} h={460} t={t}/></Center>}
    </AbsoluteFill>}
    {t>=4.75&&<AbsoluteFill style={{transform:tf((1-photo)*1400)}}>
      <Plus t={t}/>
      <Center style={{width:700}}><Letters text="돌로레스" t={t} at={5} size={150} color={C} stroke={`12px ${BG}`} style={{transform:tf(20,0,-6,1+(t-5)*.025)}}/></Center>
      <Center style={{left:650,width:560}}><Card base={cast.dolores[0]} label={cast.dolores[0]} k={card} color={C2} w={360} h={430} tilt={4} t={t-5}/></Center>
    </AbsoluteFill>}
  </AbsoluteFill></Fill>;
};
