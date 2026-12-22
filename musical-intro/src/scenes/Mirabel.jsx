import React from 'react';
import {Fill,Center,Card,Shots,Rays,Dots,Wall,Burst,Jump,Tag,ramp,tf,back,hit,steps,alt,frac,wob} from '../lib';

const C='#009aa6',D='#003c46',L='#c9fff6',P='#ff5d8f',N='미라벨';
/* 원형으로 도는 글자 고리 */
const TextRing=({r,rot,size,color})=>{const n=Math.floor(6.283*r/(size*.95)/3)*3;
  return <div style={{position:'absolute',left:640,top:360,transform:`rotate(${rot}deg)`}}>{Array.from({length:n},(_,i)=><div key={i} style={{position:'absolute',left:-size/2,top:-size/2,width:size,textAlign:'center',fontSize:size,lineHeight:1,color,transform:`rotate(${i/n*360}deg) translateY(${-r}px)`}}>{N[i%3]}</div>)}</div>};
export const Mirabel=({b,cast})=>{
  const a=cast.mirabel[0];
  return <Shots b={b} list={[
    [0,q=><Fill bg={C}><Rays a={C} b={D} r={b*40}/><Burst q={frac(q)} seed={'m'+Math.floor(q)} color={[L,P]}/>
      <Center style={{transform:tf(0,0,-720*(1-ramp(q,0,.9))+steps(q)*8-4,.2+.8*ramp(q,0,.6,0,1,back)+hit(q)*.1)}}><Card base={N} color={D} w={440} h={470}/></Center></Fill>],
    /* 한 글자씩 화면 가득 회전 착지 */
    ...[0,1,2].map(i=>[2+i,q=><Fill bg={[P,D,L][i]}><Dots color={[D,C,C][i]} size={70} r={.12+.2*hit(q)} x={q*200}/>
      <Center style={{transform:tf(0,0,(i%2?1:-1)*(200*(1-ramp(q,0,.55))-8-q*9),1.6-.6*ramp(q,0,.5)+q*.12)}}><div style={{fontSize:680,lineHeight:1,color:[L,P,D][i]}}>{N[i]}</div></Center></Fill>]),
    [5,q=><Fill bg={C}><Wall text={N} color={D} size={150} x={q*420} r={-14}/>
      <Center style={{transform:tf(0,0,360*steps(q,.6),1+hit(q)*.3)}}><div style={{fontSize:330,color:L,WebkitTextStroke:`26px ${D}`,paintOrder:'stroke fill'}}>{N}</div></Center></Fill>],
    /* 서로 반대로 도는 글자 고리 */
    [7,q=><Fill bg={alt(q,L,D)}>{[90,200,320,450,590,740].map((r,i)=><TextRing key={r} r={r*(1+hit(q)*.12)} size={74+i*9} color={[P,C,alt(q,D,L)][i%3]} rot={(i%2?1:-1)*(steps(q,.6)*40+q*10)}/>)}</Fill>],
    [10,q=>{const m=Math.floor(q);return <Fill bg={C}><Rays a={alt(q,C,P)} b={alt(q,D,L)} r={-b*45} n={10}/><Burst q={frac(q)} seed={'p'+m} color={[L,'#fff']}/>
      <Center style={{gap:70}}>
        <div style={{transform:tf(0,m%2*-26,360*(1-ramp(q,0,.7))+(m%2?7:-7)+wob(frac(q))*6,1+hit(q)*.12)}}><Card base={a} color={D} w={380} h={450} zoom={1.05+hit(q)*.15}/></div>
        <div style={{transform:tf(0,0,m%2?-6:5)}}><Jump text={N} b={q} size={170} color="#fff" stroke={`22px ${D}`}/><Tag bg={P} size={110} style={{transform:tf(0,0,wob(frac(q))*-8,ramp(q,.25,.8,0,1,back))}}>{a}</Tag></div>
      </Center></Fill>}],
    /* 마지막 두 박: 사진 자체가 바퀴처럼 */
    [13,q=><Fill bg={P}><Rays a={P} b={C} r={b*60} n={8}/><Center style={{transform:tf(0,0,steps(q,.6)*90+q*20,1+hit(q)*.15)}}>
      {[0,1,2,3].map(i=><div key={i} style={{position:'absolute',transform:`rotate(${i*90}deg) translateY(-300px)`}}><Card base={a} color={D} w={270} h={310}/></div>)}</Center>
      <Center><Tag bg={D} size={150} style={{transform:tf(0,0,-6,1+hit(q)*.25)}}>{a}</Tag></Center></Fill>],
  ]}/>;
};
