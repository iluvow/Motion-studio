import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fill,Center,Card,Picture,Rays,Dots,Wall,Burst,Jump,Tag,ramp,tf,whip,out,back,hit,steps,frac,wob} from '../lib';

const Y='#ffc400',K='#15121c',W='#fffaf0',G='#00b873',V='#7a3cff',N='카밀로';
const PAL=[[Y,K,V],[K,Y,G],[G,W,K],[W,K,Y],[V,Y,W]];
/* 변신 테마: 매 박자 원형 파동이 화면을 갈아엎고 배우·색·모양이 바뀐다 */
export const Camilo=({b,cast})=>{
  const A=cast.camilo,who=i=>A[i%A.length];
  const scene=n=>{ // n번째 박자의 화면
    const q=b-n,[bg,fg,ac]=PAL[n%PAL.length],k=ramp(q,0,.45,0,1,back);
    const big=<Center style={{transform:tf(0,0,(n%2?8:-8)+wob(q)*8,.6+.4*k+q*.05)}}><Jump text={N} b={Math.max(0,b)} size={340} color={fg} stroke={`18px ${bg}`}/></Center>;
    let body;
    if(n<2)body=<Center style={{transform:tf(0,0,n?-6:6,.5+.5*k+q*.05)}}><Card base={N} color={fg} w={440} h={470}/></Center>;
    else if(n<4)body=<><Wall text={N} color={ac} size={120} x={b*260} r={n%2?12:-12}/>{big}</>;
    else if(n<6||n===12||n===13)body=<Center style={{transform:tf(0,0,q*4,1+q*.12)}}> {/* 화면 가득 얼굴 교대 */}
      <Picture base={who(n)} w={1400} h={820} color={K} zoom={1+hit(b)*.1}/><Tag bg={bg} fg={fg} size={170} style={{position:'absolute',transform:tf(n%2?-250:250,190,n%2?-8:8,k)}}>{who(n)}</Tag></Center>;
    else if(n<12){const i=n<9?0:1,s=i?-1:1; // 세 박자씩 한 명 소개
      body=<><Rays a={bg} b={ac} r={b*35} n={7}/><Center style={{gap:70,flexDirection:i?'row-reverse':'row'}}>
        <div style={{transform:tf(0,0,s*(n%2?8:-6)+wob(q)*8,.75+.25*k)}}><Card base={who(i)} color={K} w={380} h={450} zoom={1.05+hit(b)*.15}/></div>
        <div style={{textAlign:'center'}}><Jump text={N} b={Math.max(0,b)} size={150} color="#fff" stroke={`22px ${K}`}/><Tag bg={K} fg={Y} size={116} style={{display:'inline-block',transform:tf(0,0,-6*s+wob(q)*6,1+hit(b)*.12)}}>{who(i)}</Tag></div></Center></>;
    }else body=<><Rays a={Y} b={V} r={b*50} n={8}/><Center style={{gap:50}}>{A.map((x,i)=><div key={x} style={{textAlign:'center',transform:tf(0,(i%2?1:-1)*Math.sin(b*Math.PI)*50,(i%2?6:-6))}}><Card base={x} color={K} w={330} h={400}/><Tag bg={K} fg={Y} size={76} style={{marginTop:-30,position:'relative'}}>{x}</Tag></div>)}</Center></>;
    return <Fill bg={bg}><Dots color={ac} size={90} r={.1+.18*hit(b)} x={b*120} y={b*60}/>{body}<Burst q={q} seed={'c'+n} n={26} color={[ac,fg]} shape="circle"/></Fill>;
  };
  const n=Math.max(0,Math.floor(b)),q=b-n,k=ramp(q,0,.5,0,1,out),[ox,oy]=[[640,360],[200,150],[1080,560],[1080,150],[200,560]][n%5];
  return <AbsoluteFill>
    {n>0&&q<.5&&<AbsoluteFill style={{transform:tf(0,0,0,1+k*.3)}}>{scene(n-1)}</AbsoluteFill>}
    <AbsoluteFill style={{clipPath:n&&q<.5?`circle(${k*1500}px at ${ox}px ${oy}px)`:undefined}}>{scene(n)}</AbsoluteFill>
    <svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}>{[0,110,240].map((d,i)=><circle key={i} cx={ox} cy={oy} r={Math.max(0,k*1500-d)} fill="none" stroke={[W,Y,V][i]} strokeWidth={(1-k)*90+4} opacity={q<.5&&n?1:0}/>)}</svg>
  </AbsoluteFill>;
};
