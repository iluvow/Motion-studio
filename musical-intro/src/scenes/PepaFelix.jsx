import React from 'react';
import {AbsoluteFill,random} from 'remotion';
import {Fill,Center,Card,Shots,Rays,Burst,Jump,Tag,ramp,tf,back,whip,hit,steps,alt,frac,wob} from '../lib';

const O='#ff8a00',Y='#ffd000',D='#4a1d00',W='#fffaf0',S='#3d5a80',R='#bfe3ff',P='페파',F='펠릭스';
const Cloud=({x,y,s,c,b,face})=>{const h=hit(b);return <g transform={`translate(${x} ${y+h*24}) scale(${s*(1+h*.22)} ${s*(1-h*.2)})`} fill={c}><circle cx="-60" cy="10" r="45"/><circle r="70"/><circle cx="70" cy="14" r="50"/><rect x="-105" y="10" width="225" height="55" rx="27"/>
  {face&&<g stroke={D} strokeWidth="9" strokeLinecap="round" fill="none"><path d="M-42 -8l26 12M42 -8l-26 12"/><path d={`M-20 40q20 ${-22-h*20} 40 0`}/></g>}</g>};
const Rain=({b,text})=><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}>{Array.from({length:text?34:90},(_,i)=>{const x=random('x'+i)*1500-60,y=(random('y'+i)*1000+b*(430+random('v'+i)*260))%1000-140;
  return text?<text key={i} x={x} y={y} fontSize={60+random('s'+i)*90} fill={i%2?R:W} transform={`rotate(${12+Math.sin(b*3+i)*14} ${x} ${y})`}>{text}</text>:<line key={i} x1={x} y1={y} x2={x-26} y2={y+80} stroke={R} strokeWidth="9" strokeLinecap="round"/>})}</svg>;
const Bolt=({q,x=640,s=1})=>q<.45?<svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}><path transform={`translate(${x} -40) scale(${s*1.5})`} d="M40 0L-60 260H20L-50 520L120 200H30L110 0Z" fill={Y} stroke={D} strokeWidth="12" opacity={frac(q*7)<.6||q<.2?1:.2}/></svg>:null;
/* 비 오는 쪽(페파) */
const Storm=({b,children,x=640})=><Fill bg={S}><Rain b={b}/><Bolt q={frac(b)} x={x+alt(b,-190,190)}/><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}><Cloud x={x-230} y={90} s={1.5} c={W} b={b}/><Cloud x={x+220} y={70} s={1.8} c="#dce6f2" b={b} face/></svg>{children}</Fill>;
/* 해 뜬 쪽(펠릭스) */
const Sunny=({b,children})=><Fill bg={O}><Rays a={O} b={Y} r={b*36} n={10}/>{children}</Fill>;
/* 기울어진 경계선으로 두 세계가 밀고 당긴다. p: 왼쪽 비율 */
const Split=({p,lean,l,r})=>{const a=1280*p+lean,z=1280*p-lean;return <AbsoluteFill><AbsoluteFill>{r}</AbsoluteFill><AbsoluteFill style={{clipPath:`polygon(-300px -200px,${a+lean*.55}px -200px,${z-lean*.55}px 920px,-300px 920px)`}}>{l}</AbsoluteFill>
  <svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}><line x1={a+lean*.55} y1="-200" x2={z-lean*.55} y2="920" stroke="#fff" strokeWidth="22"/></svg></AbsoluteFill>};
export const PepaFelix=({b,cast})=>{
  const p=cast.pepa[0],f=cast.felix[0];
  const half=(x,kids,s=1,r=0)=><Center style={{left:x,width:640,flexDirection:'column',transform:tf(0,0,r,s)}}>{kids}</Center>;
  const swing=(q,amp)=>{const m=Math.floor(q),v=i=>i%2?-1:1;return amp*(v(m-1)+(v(m)-v(m-1))*ramp(frac(q),0,.5,0,1,back))};
  return <Shots b={b} kick={.25} list={[
    [0,q=><Split p={.5} lean={swing(q,110)} l={<Storm b={b} x={300}>{half(0,<Card base={P} color={D} w={370} h={420}/>,ramp(q,0,.4,.2,1,back)+hit(q)*.1,-6+wob(frac(q))*9)}</Storm>} r={<Sunny b={b}>{half(640,<Card base={F} color={D} w={370} h={420}/>,ramp(q,.35,.8,0,1,back)+hit(q)*.1,6-wob(frac(q))*9)}</Sunny>}/>],
    /* 이름이 번갈아 화면을 밀어냄 */
    [2,q=>{const u=.5+swing(q,.3);return <Split p={u} lean={swing(q,-90)} l={<Storm b={b} x={420}><Center style={{left:0,width:1280*u,transform:tf(0,60,-8,.35+u*.95)}}><Jump text={P} b={q} size={330} color="#fff" stroke={`24px ${D}`}/></Center></Storm>} r={<Sunny b={b}><Center style={{left:1280*u,width:1280*(1-u),transform:tf(0,0,8,.3+(1-u)*.85)}}><Jump text={F} b={q} size={280} color={D} stroke="24px #fff"/></Center></Sunny>}/>}],
    /* 글자 비 */
    [6,q=><Fill bg={alt(q,S,'#22344d')}><Rain b={b*1.2}/><Rain b={b*1.3} text={P}/><Bolt q={frac(q)} x={alt(q,300,900)} s={1.2}/><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}><Cloud x={640+Math.sin(q*3)*120} y={300} s={3.4} c={W} b={q} face/></svg></Fill>],
    /* 해가 구름을 날려버림 */
    [8,q=><Fill bg={Y}><Rays a={Y} b={O} r={b*60} n={12}/><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}><Cloud x={640+ramp(q,0,.5)*1300} y={300-ramp(q,0,.5)*300} s={3.4} c={W} b={1} face/></svg><Burst q={frac(q)} seed={'s'+Math.floor(q)} color={[W,D]}/>
      <Center style={{transform:tf(0,0,steps(q)*-8+4,ramp(q,0,.45,.1,1,back)+hit(q)*.12)}}><Jump text={F} b={q} size={360} color={D} stroke="30px #fff"/></Center></Fill>],
    /* 사진: 번갈아 앞으로 */
    [10,q=>{const u=.5+swing(q,.17),m=Math.floor(q);return <Split p={u} lean={swing(q,70)}
      l={<Storm b={b} x={330}><Center style={{left:0,width:1280*u,flexDirection:'column',transform:tf(0,m%2?20:0,-5+wob(frac(q))*6,.62+u*.75)}}><Card base={p} color={D} w={300} h={350} zoom={1.05+hit(q)*.12}/><Tag bg={D} size={84} style={{marginTop:-34,position:'relative'}}>{p}</Tag><div style={{fontSize:80,color:'#fff',WebkitTextStroke:`14px ${D}`,paintOrder:'stroke fill'}}>{P}</div></Center></Storm>}
      r={<Sunny b={b}><Center style={{left:1280*u,width:1280*(1-u),flexDirection:'column',transform:tf(0,m%2?0:20,5-wob(frac(q))*6,.62+(1-u)*.75)}}><Card base={f} color={D} w={300} h={350} zoom={1.05+hit(q)*.12}/><Tag bg={D} size={84} style={{marginTop:-34,position:'relative'}}>{f}</Tag><div style={{fontSize:80,color:D,WebkitTextStroke:'14px #fff',paintOrder:'stroke fill'}}>{F}</div></Center></Sunny>}/>}],
    /* 둘이 한 화면에서 방방 */
    [14,q=><Fill bg={O}><Rays a={O} b={alt(q,S,Y)} r={-b*70} n={9}/><Rain b={b}/><Center style={{gap:90}}>{[p,f].map((x,i)=><div key={x} style={{transform:tf(0,-Math.abs(Math.sin((q+i*.5)*Math.PI))*110+50,(i?1:-1)*(6+wob(frac(q))*10))}}><Card base={x} color={D} w={360} h={430}/></div>)}</Center><Burst q={frac(q)} seed={'z'+Math.floor(q)} color={[W,Y]}/></Fill>],
  ]}/>;
};
