import React from 'react';
import {AbsoluteFill,random} from 'remotion';
import {Fill,Center,Card,Shots,Rays,Wall,Burst,Jump,Tag,ramp,tf,back,hit,steps,alt,frac,wob} from '../lib';

const C='#e0162b',D='#5a0014',W='#fff6f4',Y='#ffd23f',N='돌로레스';
/* 소리처럼 퍼지는 파동 */
const Waves=({b,color,w=26})=><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}>{[0,1,2,3].map(i=>{const z=(frac(b)+i)/4;return <circle key={i} cx="640" cy="360" r={z*980} fill="none" stroke={color} strokeWidth={w*(1-z)+2} strokeDasharray={i%2?'60 26':undefined} transform={`rotate(${b*40*(i%2?1:-1)} 640 360)`}/>})}</svg>;
/* 3D 글자 링. children 은 링 한가운데 */
const Ring=({b,tilt,spin,ink,floor,layers=[0],R=430,size=140,center})=>{
  const unit=[...(N+'·')],n=unit.length*5;
  const letters=front=>layers.map((h,l)=>Array.from({length:n},(_,i)=>{const a=((i/n*360+spin*(l%2?-1:1))%360+540)%360-180;
    if((Math.abs(a)<90)!==front)return null;
    const j=Math.max(0,Math.sin(b*6.283-i*.8))*26;
    return <div key={l+'_'+i} style={{position:'absolute',left:-80,top:-80,width:160,textAlign:'center',fontSize:size,lineHeight:'160px',color:front?ink:floor,transform:`rotateX(${tilt}deg) translateY(${h-j}px) rotateY(${a}deg) translateZ(${R}px)`}}>{unit[i%unit.length]}</div>}));
  const persp={perspective:1200,perspectiveOrigin:'50% 40%'};
  return <><AbsoluteFill style={persp}><div style={{position:'absolute',left:640,top:360,transformStyle:'preserve-3d'}}>
      <svg width="1400" height="1400" style={{position:'absolute',left:-700,top:-700,overflow:'visible',transform:`rotateX(${tilt}deg) translateY(110px) rotateX(90deg) rotate(${b*70}deg) scale(${1+hit(b)*.18})`}}>
        <circle cx="700" cy="700" r="500" fill="none" stroke={floor} strokeWidth="44"/><circle cx="700" cy="700" r="600" fill="none" stroke={ink} strokeWidth="60" strokeDasharray="22 40"/><circle cx="700" cy="700" r="250" fill="none" stroke={floor} strokeWidth="260" strokeDasharray="40 58" opacity=".5"/></svg>
      {letters(false)}</div></AbsoluteFill>
    {center}
    <AbsoluteFill style={persp}><div style={{position:'absolute',left:640,top:360,transformStyle:'preserve-3d'}}>{letters(true)}</div></AbsoluteFill></>;
};
export const Dolores=({b,cast})=>{
  const a=cast.dolores[0];
  const spin=q=>steps(q,.6)*72+q*30;
  const title=(q,size,fg,st)=><Center><Jump text={N} b={q} size={size} color={fg} stroke={`24px ${st}`}/></Center>;
  return <Shots b={b} list={[
    [0,q=><Fill bg={C}><Rays a={C} b={D} r={b*30} n={9}/><Waves b={q} color={Y}/><Burst q={frac(q)} seed={'d'+Math.floor(q)} color={[W,Y]}/>
      <Center style={{transform:tf(wob(frac(q),40,5)*50,0,wob(frac(q),34,5)*9,2.4-1.4*ramp(q,0,.4)+hit(q)*.12)}}><Card base={N} color={D} w={440} h={470}/></Center></Fill>],
    [2,q=><Fill bg={W}><Waves b={q} color={C} w={12}/><AbsoluteFill style={{transform:tf(0,40,(steps(q)%2?5:-5),.55+.5*ramp(q,0,.5,0,1,back))}}><Ring b={q} tilt={-16-hit(q)*14} spin={spin(q)} ink={C} floor="#f59aa4"/>{title(q,230,D,W)}</AbsoluteFill></Fill>],
    /* 반전 + 기울기 + 링 2단 역회전 */
    [6,q=><Fill bg={C}><Waves b={q} color={D} w={60}/><AbsoluteFill style={{transform:tf(alt(q,90,-90),alt(q,20,-20),alt(q,19,-17)+q*3,1.3+hit(q)*.18)}}><Ring b={q} tilt={-24} spin={spin(q)} ink={Y} floor={D} layers={[-110,90]} size={120}/>{title(q,210,'#fff',D)}</AbsoluteFill></Fill>],
    /* 링 속을 위에서 내려다보며 소용돌이 */
    [9,q=><Fill bg={alt(q,D,W)}><AbsoluteFill style={{transform:tf(0,0,steps(q,.6)*90+q*25,1.1+q*.12)}}><Ring b={q} tilt={-68} spin={spin(q)*1.6} ink={alt(q,Y,C)} floor={C} layers={[-190,0,190]} size={130} R={390}/></AbsoluteFill></Fill>],
    /* 한 글자씩 귀를 때리듯 */
    [11,q=>{const m=Math.min(3,Math.floor(q*2)),r=frac(q*2);return <Fill bg={C}><Wall text={N} color={D} size={110} x={q*700} r={9}/><Center style={{transform:tf((m-1.5)*150,0,(m%2?14:-14),2.2-1.1*ramp(r,0,.5))}}><div style={{fontSize:560,color:Y,WebkitTextStroke:`30px ${D}`,paintOrder:'stroke fill'}}>{N[m]}</div></Center></Fill>}],
    /* 사진을 링이 감싸고 돈다 */
    [13,q=>{const m=Math.floor(q);return <Fill bg={alt(q,W,Y)}><Rays a={alt(q,W,Y)} b={alt(q,'#ffd9d6','#ffe89a')} r={b*30} n={9}/><Waves b={q} color={C} w={20}/>
      <AbsoluteFill style={{transform:tf(0,30,m%2?4:-4)}}><Ring b={q} tilt={-14-hit(q)*10} spin={spin(q)} ink={C} floor="#f0808c" R={500} size={130}
        center={<Center style={{top:-120,transform:tf(0,-hit(q)*30,wob(frac(q))*8,1+hit(q)*.12)}}><Card base={a} color={D} w={330} h={390} zoom={1.05+hit(q)*.15}/></Center>}/></AbsoluteFill>
      <Tag bg={D} size={104} style={{position:'absolute',right:50,top:60,transform:tf(0,0,7+wob(frac(q))*8,ramp(q,.2,.7,0,1,back)*(1+hit(q)*.15))}}>{a}</Tag></Fill>}],
  ]}/>;
};
