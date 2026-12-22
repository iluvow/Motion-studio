import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fill,Center,Card,Shots,Rays,Burst,Jump,Tag,ramp,tf,whip,out,back,hit,steps,alt,frac,wob} from '../lib';

const K='#111',W='#fdfdfd';
const Star=({x,y,s,r,c})=><path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} d="M0-100Q8-8 100 0Q8 8 0 100Q-8 8-100 0Q-8-8 0-100Z" fill={c}/>;
const Svg=({children})=><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}>{children}</svg>;

/* 흑백만 쓰는 무표정 개그: 흰 화면 → 반들반들 번쩍! */
export const Priest=({b,cast})=>{
  const N='대머리 신부',a=cast.priest[0],G='#ffd900';
  return <Shots b={b} kick={.15} list={[
    [0,q=><Fill bg={W}><Center style={{transform:tf(0,-560*(1-ramp(q,0,.35))-wob(q,12,3)*50,wob(frac(q))*7,1+hit(q)*.08)}}><Card base={N} color={K} w={400} h={440}/></Center></Fill>],
    /* 담백하게... */
    [2,q=><Fill bg={W}><Center><div style={{fontSize:84,color:K,letterSpacing:[60,4,30][Math.floor(q)%3]*ramp(frac(q),0,.4,.2,1,back)}}>{N}</div></Center></Fill>],
    /* 번쩍 */
    [4,q=><Fill bg={K}><Rays a={K} b="#2e2e2e" r={b*50} n={14}/><Svg><circle cx="640" cy={900-ramp(q,0,.45,0,1,back)*330} r={330+hit(q)*30} fill={W}/><path d="M470 400Q520 320 610 300" stroke="#cfcfcf" strokeWidth="26" strokeLinecap="round" fill="none"/>
      <Star x={790} y={350} s={ramp(q,.2,.5,0,1.7,back)*(.6+hit(q)*.9)} r={q*140} c={G}/><Star x={500} y={260} s={ramp(q,.5,.8,0,.9,back)*(.5+hit(q+.5))} r={-q*160} c={G}/></Svg>
      <Center style={{top:220}}><Jump text={N} b={q} size={170} color={K} stroke="20px #fff"/></Center></Fill>],
    [6,q=>{const m=Math.floor(q);return <Fill bg={alt(q,W,G)}><Rays a={alt(q,W,G)} b={alt(q,'#ececec','#fff08a')} r={b*30} n={12}/>
      <Center style={{gap:80}}><div style={{textAlign:'center'}}><Jump text={N} b={q} size={120} color={K}/><Tag bg={K} size={110} style={{display:'inline-block',transform:tf(0,0,wob(frac(q))*8-4,ramp(q,.2,.6,0,1,back))}}>{a}</Tag></div>
        <div style={{position:'relative',transform:tf(0,-hit(q)*50,(m%2?5:-5)+wob(frac(q))*6)}}>
          <svg width="420" height="120" style={{position:'absolute',left:5,top:-105-hit(q)*40,overflow:'visible'}}><ellipse cx="210" cy="60" rx={150+Math.sin(b*3)*14} ry="30" fill="none" stroke={K} strokeWidth="34"/><ellipse cx="210" cy="60" rx={150+Math.sin(b*3)*14} ry="30" fill="none" stroke={G} strokeWidth="18"/></svg>
          <Card base={a} color={K} w={370} h={430} zoom={1.05+hit(q)*.12}/></div></Center>
      <Svg><Star x={1110} y={150} s={.4+hit(q)*1.1} r={q*120} c={alt(q,G,W)}/></Svg></Fill>}],
  ]}/>;
};

/* 물속에서 파닥파닥 */
export const Fish=({b,cast})=>{
  const N='물고기 주인',a=cast.fish[0],B='#0aa5ff',D='#063a66';
  const Sea=({c})=><Svg><rect x="-300" y="-200" width="1900" height="1200" fill={c}/>
    {[0,1,2].map(j=><path key={j} fill={['#4cc3ff',B,'#0782d6'][j]} d={`M-300 1000V${200+j*190}${Array.from({length:39},(_,i)=>`L${-300+i*50} ${200+j*190+Math.sin(i*.8+b*(4+j)*(j%2?-1:1))*(34+hit(b)*40)}`).join('')}V1000Z`}/>)}
    {Array.from({length:26},(_,i)=>{const y=760-((i*137+b*(240+i*13))%900);return <circle key={i} cx={(i*211)%1280+Math.sin(b*4+i)*24} cy={y} r={10+(i*7)%30} fill="none" stroke="#fff" strokeWidth="7"/>})}</Svg>;
  const Koi=({x,y,s,c,d=1})=><g transform={`translate(${x} ${y}) scale(${s*d} ${s}) rotate(${Math.sin(b*9+x)*9})`}><path d="M-90 0Q-20-70 90 0Q-20 70-90 0Z" fill={c}/><path d={`M-75 0L-150 ${-48+Math.sin(b*16)*26}L-150 ${48+Math.sin(b*16)*26}Z`} fill={c}/><circle cx="48" cy="-9" r="9" fill="#fff"/><circle cx="51" cy="-9" r="5" fill={D}/></g>;
  return <Shots b={b} kick={.25} list={[
    [0,q=><Fill bg={W}><Sea c={W}/><Center style={{transform:tf(0,-90*Math.abs(Math.sin(q*Math.PI*2)),Math.sin(q*Math.PI*4)*20,1)}}><Card base={N} color={D} w={420} h={430}/></Center></Fill>],
    [1,q=><Fill bg={B}><Sea c="#bfeaff"/><Svg>{Array.from({length:11},(_,i)=><Koi key={i} x={((i*190+b*(560+i*40))%1900)-300} y={60+(i*173)%640} s={.8+(i%3)*.5} c={['#ff7a1a','#fff','#ffcf33'][i%3]}/>)}</Svg>
      <Center style={{transform:tf(-900+900*ramp(q,0,.5,0,1,back),0,0)}}>{[...N].map((c,i)=><span key={i} style={{fontSize:210,whiteSpace:'pre',color:'#fff',WebkitTextStroke:`24px ${D}`,paintOrder:'stroke fill',display:'inline-block',transform:tf(0,Math.sin(b*7-i*.9)*56,Math.cos(b*7-i*.9)*16)}}>{c}</span>)}</Center></Fill>],
    [3,q=><Fill bg={B}><Sea c={alt(q,'#fff','#ffe27a')}/><Center style={{gap:70}}>
      <div style={{transform:tf(0,-hit(q)*60,(Math.floor(q)%2?14:-14)+Math.sin(q*Math.PI*4)*7)}}><Card base={a} color={D} w={370} h={430}/></div>
      <div style={{textAlign:'center'}}><Jump text={N} b={q} size={120} color="#fff" stroke={`22px ${D}`}/><Tag bg={D} size={110} style={{display:'inline-block',transform:tf(0,0,wob(frac(q))*10,ramp(q,.1,.5,0,1,back))}}>{a}</Tag></div></Center>
      <Svg>{[0,1,2].map(i=><Koi key={i} x={1500-((b*620+i*640)%1900)} y={[45,665,700][i]} s={1.1} d={-1} c={['#ff7a1a','#ffcf33','#fff'][i]}/>)}</Svg></Fill>],
  ]}/>;
};

/* 배가 점점 부풀다 → 펑 → 바람 빠져 날아감 */
export const Belly=({b,cast})=>{
  const a=cast.belly[0];
  const grow=[1,1.7,2.7,4.1],m=Math.max(0,Math.min(3,Math.floor(b-1))),g=m?grow[m-1]+(grow[m]-grow[m-1])*ramp(b-1-m,0,.5,0,1,back):1;
  const danger=ramp(b,3.5,5,0,1,x=>x);
  return <Fill bg="#000">
    {b<1&&<Center style={{transform:tf(0,0,wob(b)*8,ramp(b,0,.4,.2,1,back))}}><Card base="배나온 남자" color="#666" w={420} h={450}/></Center>}
    {/* "배" 가 부풀며 나머지 글자를 화면 밖으로 밀어냄 */}
    {b>=1&&b<5&&<><Rays a="#000" b={`rgba(160,20,20,${danger*.7})`} r={b*30} n={10}/><Center style={{fontSize:170,color:'#fff'}}>
      <div style={{position:'relative',zIndex:1,transform:tf(danger*Math.sin(b*70)*16,0,danger*Math.sin(b*55)*6,g*1.12+wob(frac(b))*.15*g,g+wob(frac(b)+.1)*-.12*g),color:`rgb(255,${255-danger*165},${255-danger*190})`,WebkitTextStroke:'6px #000',paintOrder:'stroke fill',lineHeight:1,margin:`0 ${(g-1)*78}px`}}>배</div>
      <Jump text="나온 남자" b={b} size={170} color="#fff" style={{transform:tf(ramp(b,3,4.2)*500,0,(g-1)*7)}}/></Center></>}
    {b>=5&&b<6&&<><Fill bg="#fff"/><Burst q={(b-5)*1.1} seed="pop" n={90} reach={1300} color={['#ff4a30','#000','#ffcf33']}/><Center style={{transform:tf(0,0,-8,3-1.9*ramp(b,5,5.4)+(b-5)*.1)}}><div style={{fontSize:520,color:'#ff4a30',WebkitTextStroke:'40px #000',paintOrder:'stroke fill'}}>펑!</div></Center></>}
    {b>=6&&(()=>{const q=b-6,fly=ramp(q,2.2,3.1,0,1,x=>x),y=Math.max(0,1-fly),w=wob(frac(Math.min(q,1.99)),14,4);
      return <><Center style={{gap:80,opacity:q<3.1?1:0,transform:tf(Math.sin(fly*13)*430*Math.sin(fly*Math.PI),Math.cos(fly*17)*230*Math.sin(fly*Math.PI),fly*1300,Math.max(.001,y*(1+w*.28)),Math.max(.001,y*(1-w*.28)))}}>
        <div style={{transformOrigin:'50% 100%',transform:tf(0,0,0,1.12-.12*ramp(q,0,.5),.4+.6*ramp(q,0,.5,0,1,back))}}><Card base={a} color="#777" w={350} h={430}/></div>
        <div style={{textAlign:'center',color:'#fff',fontSize:130,lineHeight:1.12}}>배나온<br/>남자<br/><Tag bg="#fff" fg="#000" size={100} style={{display:'inline-block'}}>{a}</Tag></div></Center>
        <div style={{position:'absolute',right:64,bottom:50,color:'#fff',fontSize:36,opacity:ramp(q,.6,1.1)}}>곡: polinosis</div></>})()}
  </Fill>;
};
