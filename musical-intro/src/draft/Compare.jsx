/* 방향 비교 시안: 프레임 0=A 마법의 문, 1=B 스크랩북, 2=C 무대 */
import React from 'react';
import {AbsoluteFill,Img,staticFile,getStaticFiles,useCurrentFrame,random} from 'remotion';
import {useFonts} from '../main';

const file=b=>getStaticFiles().find(f=>['jpg','png','webp'].some(x=>f.name.normalize('NFC')===`${b}.${x}`.normalize('NFC')))?.name;
const Abs=({x=0,y=0,w,h,children,style})=><div style={{position:'absolute',left:x,top:y,width:w,height:h,...style}}>{children}</div>;
const T=({x,y,size,color,children,style})=><Abs x={x} y={y} style={{fontSize:size,lineHeight:1,color,whiteSpace:'nowrap',...style}}>{children}</Abs>;
const Poster=({w,h,crop:[sx,sy,sw]})=>{const k=w/sw;return <div style={{width:w,height:h,overflow:'hidden',position:'relative'}}><Img src={staticFile(file('돌로레스'))} style={{position:'absolute',width:463*k,left:-sx*k,top:-sy*k}}/></div>};
const Photo=({name,w,h})=><div style={{width:w,height:h,overflow:'hidden'}}><Img src={staticFile(file(name))} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 30%',transform:'scale(1.3)',transformOrigin:'50% 36%',filter:'brightness(1.05)'}}/></div>;
const Svg=({children})=><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}>{children}</svg>;

/* ---------- A. 마법의 문 ---------- */
const arch=(x,y,w,h)=>`M${x} ${y+h}V${y+w/2}A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2}V${y+h}Z`;
const Fly=({x,y,s,r})=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="#ffe27a" style={{filter:'drop-shadow(0 0 10px #ffb31f)'}}><path d="M0 0C-8-30-46-34-40-8C-37 6-16 6 0 0C-22 6-32 30-12 28C-4 26 0 10 0 0Z"/><path d="M0 0C8-30 46-34 40-8C37 6 16 6 0 0C22 6 32 30 12 28C4 26 0 10 0 0Z"/></g>;
const glow={textShadow:'0 0 10px #fff2b0,0 0 26px #ffb72e,0 0 60px #ff8a00'};
const A=({a})=><>
  <Abs w={1280} h={720} style={{background:'radial-gradient(ellipse at 30% 55%,#7a1d14 0,#2a0710 45%,#0d0208 100%)'}}/>
  <Svg>{Array.from({length:14},(_,i)=><path key={i} d={`M350 420L${350+Math.cos(i/14*6.283)*1500} ${420+Math.sin(i/14*6.283)*1500}L${350+Math.cos((i+.35)/14*6.283)*1500} ${420+Math.sin((i+.35)/14*6.283)*1500}Z`} fill="#ffb347" opacity=".07"/>)}
    <path d={arch(110,70,480,700)} fill="#3b0d0a" stroke="#ffc94d" strokeWidth="14" style={{filter:'drop-shadow(0 0 30px #ff9d00)'}}/>
    <path d={arch(142,106,416,664)} fill="#ffb21f"/>
    {/* 열린 문짝 */}
    <path d="M142 314L60 250V790L142 720Z" fill="#8c2a14" stroke="#ffc94d" strokeWidth="6"/><path d="M558 314L640 250V790L558 720Z" fill="#8c2a14" stroke="#ffc94d" strokeWidth="6"/></Svg>
  <Abs x={142} y={106} w={416} h={614} style={{borderRadius:'208px 208px 0 0',overflow:'hidden'}}><Poster w={416} h={614} crop={[200,152,218]}/></Abs>
  <T x={650} y={120} size={210} color="#fffbe8" style={glow}>돌로레스</T>
  <T x={662} y={66} size={46} color="#ffd36b" style={{letterSpacing:6}}>소문은 나부터 듣지</T>
  <T x={668} y={342} size={52} color="#ffd36b" style={{letterSpacing:6,opacity:.85}}>DOLORES</T>
  <Svg><path d="M660 334Q780 358 910 330" stroke="#ffd36b" strokeWidth="5" fill="none" strokeLinecap="round"/>
    <Fly x={626} y={96} s={1.1} r={-18}/><Fly x={720} y={520} s={1.6} r={14}/><Fly x={840} y={620} s={.8} r={-25}/><Fly x={1210} y={80} s={.9} r={22}/><Fly x={90} y={180} s={.9} r={30}/>
    {Array.from({length:150},(_,i)=><circle key={i} cx={random('ax'+i)*1280} cy={random('ay'+i)*720} r={random('ar'+i)>.93?5:1.8} fill="#ffdf8a" opacity={.35+random('ao'+i)*.65}/>)}</Svg>
  <Abs x={940} y={300} w={300} h={392} style={{border:'9px solid #ffc94d',borderRadius:'150px 150px 0 0',overflow:'hidden',boxShadow:'0 0 34px #ff9d00'}}><Photo name={a} w={282} h={374}/></Abs>
  <T x={968} y={632} size={58} color="#3b0d0a" style={{background:'linear-gradient(#ffe38a,#ffb21f)',padding:'8px 40px',borderRadius:40,boxShadow:'0 0 20px #ff9d00'}}>{a}</T>
</>;

/* ---------- B. 스크랩북 ---------- */
const torn=(seed,n=14,j=2.2)=>`polygon(${[...Array(n)].map((_,i)=>`${i/(n-1)*100}% ${random(seed+'t'+i)*j}%`).join(',')},${[...Array(n)].map((_,i)=>`${100-i/(n-1)*100}% ${100-random(seed+'b'+i)*j}%`).join(',')})`;
const Paper=({x,y,w,h,r=0,bg='#fffdf6',seed,children})=><Abs x={x} y={y} w={w} h={h} style={{transform:`rotate(${r}deg)`,filter:'drop-shadow(6px 9px 6px rgba(60,30,0,.35))'}}><div style={{width:'100%',height:'100%',background:bg,clipPath:torn(seed),position:'relative'}}>{children}</div></Abs>;
const Tape=({x,y,r,w=130})=><Abs x={x} y={y} w={w} h={38} style={{transform:`rotate(${r}deg)`,background:'rgba(255,226,120,.82)',clipPath:torn('tp'+x,8,9)}}/>;
const B=({a})=>{const L=[['돌','#e0162b','#fff',-8],['로','#fffdf6','#161616',6],['레','#161616','#ffd23f',-4],['스','#ffd23f','#e0162b',9]];return <>
  <Abs w={1280} h={720} style={{background:'#c9a273',backgroundImage:'repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 2px,transparent 2px 5px),repeating-linear-gradient(90deg,rgba(80,40,0,.05) 0 2px,transparent 2px 7px)'}}/>
  <Paper x={-30} y={470} w={860} h={280} r={-3} bg="#2f6f73" seed="g"/><Paper x={770} y={-30} w={560} h={300} r={4} bg="#f4ead5" seed="n"><div style={{position:'absolute',inset:30,backgroundImage:'repeating-linear-gradient(transparent 0 33px,#9bb6d6 33px 36px)'}}/></Paper>
  <Paper x={70} y={190} w={420} h={500} r={-6} seed="p"><div style={{position:'absolute',left:24,top:24}}><Poster w={372} h={420} crop={[182,150,255]}/></div></Paper>
  <Tape x={205} y={180} r={5} w={160}/>
  {L.map(([c,bg,fg,r],i)=><Paper key={c} x={60+i*178} y={34+(i%2)*26} w={170} h={196} r={r} bg={bg} seed={c}><div style={{fontSize:160,lineHeight:'190px',textAlign:'center',color:fg}}>{c}</div></Paper>)}
  <Paper x={500} y={330} w={400} h={170} r={5} seed="q"><div style={{textAlign:'center',fontSize:60,lineHeight:1.15,paddingTop:16,color:'#161616'}}>소문은<br/><span style={{color:'#e0162b'}}>나부터</span> 듣지!</div></Paper><Tape x={640} y={316} r={-7}/>
  <Svg><g fill="none" stroke="#161616" strokeWidth="9" strokeLinecap="round"><path d="M520 560q90 60 250 10"/><path d="M738 540l34 30-42 24"/><path d="M930 300q-20-60 20-100M966 312q-4-44 30-70M900 278q-34-40-14-90"/></g>
    <path transform="translate(560 640) rotate(-12)" d="M0-52L15-17 52-16 23 8 33 45 0 24-33 45-23 8-52-16-15-17Z" fill="#ffd23f" stroke="#fff" strokeWidth="9"/></Svg>
  <Paper x={916} y={268} w={330} h={436} r={4} seed="i"><div style={{position:'absolute',left:20,top:20}}><Photo name={a} w={290} h={320}/></div><div style={{position:'absolute',bottom:18,width:'100%',textAlign:'center',fontSize:64,color:'#161616'}}>{a}</div></Paper>
  <Tape x={1020} y={258} r={-4} w={150}/>
</>};

/* ---------- C. 무대 ---------- */
const Curtain=({x,w,flip})=><Abs x={x} y={0} w={w} h={720} style={{background:'repeating-linear-gradient(90deg,#4d0410 0,#b30f27 38px,#e22a3e 52px,#8e0a1c 78px,#4d0410 96px)',borderRadius:flip?'0 0 0 60%':'0 0 60% 0',boxShadow:'0 0 50px #000'}}/>;
const C=({a})=><>
  <Abs w={1280} h={720} style={{background:'#140a16'}}/>
  <Svg><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d0" stopOpacity=".55"/><stop offset="1" stopColor="#fff6d0" stopOpacity=".08"/></linearGradient></defs>
    <rect x="0" y="600" width="1280" height="120" fill="#6b3a1c"/>{Array.from({length:14},(_,i)=><path key={i} d={`M${i*100} 600L${(i*100-640)*1.3+640} 720`} stroke="#3f1f0d" strokeWidth="3"/>)}
    <path d="M300 -20H420L700 660H120Z" fill="url(#s)"/><ellipse cx="410" cy="650" rx="290" ry="42" fill="#fff6d0" opacity=".45"/></Svg>
  <Abs x={240} y={260} w={340} h={390} style={{border:'10px solid #ffd766',boxShadow:'0 20px 30px rgba(0,0,0,.5)'}}><Poster w={320} h={370} crop={[190,160,240]}/></Abs>
  <Curtain x={-60} w={230}/><Curtain x={1170} w={170} flip/>
  <Abs w={1280} h={54} style={{background:'#8e0a1c'}}/><Svg>{Array.from({length:17},(_,i)=><circle key={i} cx={i*80} cy="50" r="40" fill="#8e0a1c" stroke="#ffd766" strokeWidth="5"/>)}</Svg>
  <T x={175} y={100} size={150} color="#ffd766" style={{textShadow:'0 6px 0 #a8640a,0 12px 0 #5e3300,0 22px 30px #000',letterSpacing:10}}>돌로레스</T>
  <T x={720} y={135} size={50} color="#fff" style={{letterSpacing:3}}>소문은 나부터 듣지</T>
  <Svg>{[[640,120],[1120,210],[120,470],[690,470],[830,560]].map(([x,y],i)=><path key={i} transform={`translate(${x} ${y}) scale(${.22+(i%3)*.08})`} d="M0-100Q8-8 100 0Q8 8 0 100Q-8 8-100 0Q-8-8 0-100Z" fill="#fff3b0"/>)}</Svg>
  <Abs x={892} y={238} w={316} h={404} style={{background:'#ffd766',boxShadow:'0 20px 40px #000'}}/>
  <Abs x={908} y={254}><Photo name={a} w={284} h={372}/></Abs>
  <Svg>{Array.from({length:36},(_,i)=>{const p=i<10?[900+i*33.3,246]:i<18?[1200,246+(i-9)*43]:i<28?[1200-(i-18)*33.3,634]:[900,634-(i-27)*43];return <circle key={i} cx={p[0]} cy={p[1]} r="7" fill="#fffbe0" style={{filter:'drop-shadow(0 0 6px #ffc400)'}}/>})}</Svg>
  <T x={950} y={608} size={60} color="#3a1400" style={{background:'#ffd766',padding:'6px 34px',border:'5px solid #fff3b0'}}>{a}</T>
</>;

export const Compare=({cast})=>{
  const f=useCurrentFrame();
  if(!useFonts()||!cast)return null;
  const S=[A,B,C][f];
  return <AbsoluteFill style={{fontFamily:'Do Hyeon',overflow:'hidden'}}><S a={cast.dolores[0]}/></AbsoluteFill>;
};
