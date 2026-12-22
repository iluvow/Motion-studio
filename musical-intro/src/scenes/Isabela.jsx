import React from 'react';
import {Fill,Center,Card,Picture,Shots,Rays,Stripes,Wall,Burst,Jump,Tag,ramp,tf,back,out,hit,steps,alt,frac,wob} from '../lib';

const C='#f0287f',D='#5b0a3a',L='#ffe1ee',G='#a6e22e',N='이사벨라';
const Flower=({x,y,s,r,c})=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{[0,1,2,3,4,5].map(i=><ellipse key={i} cy="-34" rx="20" ry="32" fill={c} transform={`rotate(${i*60})`}/>)}<circle r="17" fill={G}/></g>;
/* 박자마다 가장자리에 꽃이 팡 */
const Garden=({q})=><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}>{Array.from({length:18},(_,i)=>{const k=ramp(q-i%3*.33-Math.floor(i/6)*.3,0,.45,0,1,back),x=(i*263)%1300,y=i%2?20+(i*37)%90:620+(i*41)%90;
  return <Flower key={i} x={x} y={y} s={k*(1.1+(i%4)*.35+hit(q)*.3)} r={q*60*(i%2?1:-1)} c={i%3?'#fff':D}/>})}</svg>;
const Frames=({q,color,speed=.55,w=10,rot=0})=><Center>{Array.from({length:9},(_,i)=>{const z=frac(i/9+q*speed/3),s=Math.pow(z,2.2)*2.6;
  return <div key={i} style={{position:'absolute',width:1000,height:580,border:`${w/Math.max(.15,s)}px solid ${color}`,transform:tf(0,0,rot*(1-z),s)}}/>})}</Center>;
/* 1 → 4 → 16 → 64 로 불어나는 복제 */
const Clone=({k,q,fg,render})=>{const n=2**k,s=1/n;return <div style={{position:'absolute',inset:0}}>{Array.from({length:n*n},(_,i)=>{const x=i%n,y=Math.floor(i/n),p=ramp(q-((x+y)/n)*.18,0,.35,0,1,back);
  return <div key={i} style={{position:'absolute',left:(x+.5)*1280/n-640,top:(y+.5)*720/n-360,width:1280,height:720,display:'flex',alignItems:'center',justifyContent:'center',transform:tf(0,0,(1-p)*((x+y)%2?90:-90)+q*((x+y)%2?5:-5),Math.max(0,s*p)),color:fg,whiteSpace:'nowrap'}}>{render}</div>})}</div>};
export const Isabela=({b,cast})=>{
  const a=cast.isabela[0];
  return <Shots b={b} list={[
    [0,q=><Fill bg={C}><Frames q={q*2} color={L} rot={30} w={14}/><Garden q={q}/>
      <Center style={{transform:tf(0,-700*(1-ramp(q,0,.4))+wob(q,14)*60,wob(frac(q))*10,1+hit(q)*.1)}}><Card base={N} color={D} w={440} h={470}/></Center></Fill>],
    ...[0,1,2,3].map(k=>[2+k,q=><Fill bg={[L,C,D,G][k]}><Clone k={k} q={q} fg={[C,'#fff',L,D][k]} render={<span style={{fontSize:330}}>{N}</span>}/></Fill>]),
    /* 액자 터널 */
    [6,q=><Fill bg={alt(q,D,C)}><Frames q={q*1.6} color={alt(q,C,L)} rot={steps(q)*45+60} w={26}/>
      <Center style={{transform:tf(0,0,[-9,8,-5][Math.floor(q)%3]+q*2,1+hit(q)*.45)}}><Jump text={N} b={q} size={270} color="#fff" stroke={`24px ${D}`}/></Center></Fill>],
    /* 위아래로 갈라져 엇갈림 */
    [9,q=>{const m=steps(q,.5);return <Fill bg={L}>{[0,1,2,3,4].map(i=><div key={i} style={{position:'absolute',left:-300,width:1900,top:i*150-20,height:151,overflow:'hidden',background:(i+Math.floor(q))%2?C:L}}>
      <div style={{position:'absolute',whiteSpace:'nowrap',fontSize:150,lineHeight:'150px',color:(i+Math.floor(q))%2?L:C,transform:`translateX(${(i%2?-1:1)*(m*330+q*120)-700}px)`}}>{Array(7).fill(N).join(' ')}</div></div>)}</Fill>}],
    /* 사진도 복제 */
    [11,q=><Fill bg={C}><Stripes a={C} b={D} x={q*120}/><Clone k={1} q={q} render={<Card base={a} color={D} w={820} h={520} zoom={1.1}/>}/></Fill>],
    [12,q=>{const m=Math.floor(q);return <Fill bg={alt(q,G,L)}><Rays a={alt(q,G,L)} b={alt(q,L,C)} r={b*30} n={9}/><Garden q={q}/>
      <Center style={{gap:60}}><div style={{textAlign:'center',transform:tf(0,0,m%2?5:-6)}}><Jump text={N} b={q} size={150} color={C} stroke="22px #fff"/><Tag bg={D} size={110} style={{display:'inline-block',transform:tf(0,0,wob(frac(q))*8,ramp(q,.2,.7,0,1,back))}}>{a}</Tag></div>
        <div style={{position:'relative',transform:tf(0,m%2*-24,(m%2?-6:6)+wob(frac(q))*6,1+hit(q)*.12)}}>
          {[3,2,1].map(i=><div key={i} style={{position:'absolute',inset:-14*i-hit(q)*40*i,border:`6px solid ${i%2?C:D}`,transform:`rotate(${i*4*(m%2?1:-1)}deg)`}}/>)}
          <Card base={a} color={D} w={370} h={440} zoom={1.05+hit(q)*.15}/></div></Center></Fill>}],
  ]}/>;
};
