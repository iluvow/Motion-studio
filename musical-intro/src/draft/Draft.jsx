/* 돌로레스 컷 시안 (정지 화면 5장, 프레임 번호 = 시안 번호) */
import React from 'react';
import {AbsoluteFill,Img,staticFile,getStaticFiles,useCurrentFrame,random} from 'remotion';
import {useFonts} from '../main';

const R='#d8102a',D='#4d000c',W='#fbfaf8';
const file=b=>getStaticFiles().find(f=>['jpg','png','webp'].some(x=>f.name.normalize('NFC')===`${b}.${x}`.normalize('NFC')))?.name;
const Abs=({x=0,y=0,w,h,children,style})=><div style={{position:'absolute',left:x,top:y,width:w,height:h,...style}}>{children}</div>;
const T=({x,y,size,color=R,children,style})=><Abs x={x} y={y} style={{fontSize:size,lineHeight:1,color,whiteSpace:'nowrap',...style}}>{children}</Abs>;
/* 포스터에서 원하는 부분만 잘라 쓰기. [sx,sy,sw] = 원본 픽셀 기준 */
const Poster=({x,y,w,h,crop:[sx,sy,sw],style,tint})=>{const k=w/sw;return <Abs x={x} y={y} w={w} h={h} style={{overflow:'hidden',...style}}>
  <Img src={staticFile(file('돌로레스'))} style={{position:'absolute',width:463*k,left:-sx*k,top:-sy*k,filter:tint?'grayscale(1) contrast(1.25)':undefined}}/>
  {tint&&<AbsoluteFill style={{background:tint,mixBlendMode:'multiply'}}/>}</Abs>};
const Photo=({name,w,h})=><div style={{width:w,height:h,overflow:'hidden'}}><Img src={staticFile(file(name))} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 30%',transform:'scale(1.3)',transformOrigin:'50% 36%',filter:'brightness(1.05)'}}/></div>;
/* 오른쪽 아래 고정 인물 칸 */
const Inset=({name,edge=R})=><Abs x={926} y={282} w={320} h={408}>
  <Abs x={14} y={14} w={320} h={408} style={{background:D}}/>
  <Abs style={{border:`8px solid ${edge}`,background:W}}><Photo name={name} w={304} h={392}/></Abs>
  <T x={-28} y={340} size={56} color={W} style={{background:R,padding:'8px 30px',border:`5px solid ${W}`}}>{name}</T></Abs>;
const Hatch=({x,y,w,h,c=R})=><Abs x={x} y={y} w={w} h={h} style={{background:`repeating-linear-gradient(60deg,${c} 0 5px,transparent 5px 12px)`}}/>;
const Cross=({x,y,n,c=R,gap=30,row})=><>{Array.from({length:n},(_,i)=><T key={i} x={x+(row?i*gap:0)} y={y+(row?0:i*gap)} size={30} color={c}>×</T>)}</>;
const Tiny=({x,y,w,rows,c=R,size=11})=><Abs x={x} y={y} w={w} style={{color:c,fontSize:size,lineHeight:1.35,overflow:'hidden',height:rows*size*1.35,wordBreak:'break-all'}}>{'소문은나부터듣지 돌로레스 DOLORES '.repeat(rows*5)}</Abs>;
const Wave=({x,y,n=34,c=R,h=60})=><>{Array.from({length:n},(_,i)=>{const v=8+random('w'+i)*h;return <Abs key={i} x={x+i*11} y={y-v/2} w={6} h={v} style={{background:c}}/>})}</>;
const Plus=({c=R})=><svg width="1280" height="720" style={{position:'absolute'}}>{Array.from({length:230},(_,i)=>{const x=random('x'+i)*1280,y=random('y'+i)*720,s=random('s'+i)>.9?9:3.5;return <path key={i} d={`M${x-s} ${y}h${s*2}M${x} ${y-s}v${s*2}`} stroke={c} strokeWidth={s/2.4}/>})}</svg>;

/* 1. 등장: 초대형 첫 글자 + 캐릭터 + 한 줄 소개 */
const S1=({a})=><>
  <T x={-90} y={-60} size={880} color={R}>돌</T>
  <Poster x={420} y={70} w={420} h={520} crop={[190,150,245]} style={{border:`10px solid ${W}`,boxShadow:`16px 16px 0 ${D}`}}/>
  <T x={880} y={48} size={52} color={D}>소문은</T><T x={880} y={104} size={52} color={D}>나부터 듣지</T>
  <Hatch x={880} y={176} w={360} h={30}/><Tiny x={880} y={218} w={360} rows={3}/>
  <Cross x={856} y={60} n={7}/><T x={40} y={640} size={44} color={W} style={{background:D,padding:'6px 20px'}}>DOLORES</T>
  <Inset name={a} edge={R}/></>;

/* 2. 원본의 입체 글자 링 */
const Ring=()=>{const u=[...'돌로레스·'],n=u.length*5;return <AbsoluteFill style={{perspective:1300,perspectiveOrigin:'40% 30%'}}>
  <div style={{position:'absolute',left:500,top:330,transformStyle:'preserve-3d',transform:'rotateX(-12deg)'}}>
    <svg width="1360" height="1360" style={{position:'absolute',left:-680,top:-680,overflow:'visible',transform:'translateY(105px) rotateX(90deg)'}}>
      <defs><pattern id="h" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="20" fill={R}/></pattern></defs>
      <circle cx="680" cy="680" r="320" fill="url(#h)" opacity=".5"/><circle cx="680" cy="680" r="440" fill="none" stroke={R} strokeWidth="36"/>
      <circle cx="680" cy="680" r="398" fill="none" stroke={R} strokeWidth="22" strokeDasharray="12 18"/><circle cx="680" cy="680" r="495" fill="none" stroke={R} strokeWidth="8" strokeDasharray="420 180"/></svg>
    {Array.from({length:n},(_,i)=>{const a=((i/n*360+18)%360+540)%360-180;if(Math.abs(a)<46)return null;
      return <div key={i} style={{position:'absolute',left:-70,top:-90,width:140,textAlign:'center',fontSize:112,lineHeight:'140px',color:D,transform:`rotateY(${a}deg) translateZ(390px)`}}>{u[i%u.length]}</div>})}
  </div></AbsoluteFill>};
const S2=({a})=><><Plus/><Ring/>
  <T x={85} y={220} size={220} style={{WebkitTextStroke:`16px ${W}`,paintOrder:'stroke fill'}}>돌로레스</T>
  <Poster x={1010} y={36} w={220} h={220} crop={[235,185,180]} style={{borderRadius:'50%',border:`10px solid ${R}`}}/>
  <Inset name={a}/></>;

/* 3. 벽지 반복 + 눈 클로즈업 띠 */
const S3=({a})=><><Abs w={1280} h={720} style={{background:R}}/>
  {Array.from({length:9},(_,r)=><T key={r} x={-260+(r%2)*170-r*30} y={r*92-20} size={88} color={r%2?D:W} style={{transform:'rotate(-8deg)',opacity:r%2?.9:.28}}>{'돌로레스 '.repeat(6)}</T>)}
  <Abs x={-60} y={150} w={1400} h={330} style={{transform:'rotate(-8deg)',borderTop:`14px solid ${W}`,borderBottom:`14px solid ${W}`,overflow:'hidden'}}>
    <Poster x={0} y={0} w={1400} h={330} crop={[248,284,155]} tint="#ff5a5a"/></Abs>
  <T x={40} y={500} size={190} color={W} style={{transform:'rotate(-8deg)',WebkitTextStroke:`22px ${D}`,paintOrder:'stroke fill'}}>돌로레스</T>
  <Inset name={a} edge={W}/></>;

/* 4. 원본 주황 구간식 편집 디자인 */
const S4=({a})=><><Abs w={1280} h={720} style={{background:W}}/>
  <Abs w={1280} h={64} style={{background:R}}/><T x={40} y={10} size={44} color={W} style={{letterSpacing:54}}>소문은나부터듣지</T>
  <T x={40} y={92} size={330}>돌</T><T x={336} y={100} size={150} color={W} style={{background:R,padding:'0 14px'}}>로</T>
  <T x={336} y={262} size={150}>레스</T>
  <Tiny x={40} y={440} w={600} rows={5}/><Wave x={46} y={580} n={54} h={90}/>
  <Hatch x={40} y={650} w={600} h={30}/><Cross x={660} y={90} n={20}/>
  <Poster x={700} y={88} w={360} h={480} crop={[188,140,248]}/><Abs x={700} y={88} w={350} h={470} style={{border:`5px solid ${R}`,transform:'translate(20px,20px)'}}/>
  <Abs x={1102} y={88} w={144} h={168} style={{background:R}}/><T x={1114} y={96} size={60} color={W}>#3</T><Tiny x={1114} y={168} w={120} rows={5} c={W}/>
  <svg width="1280" height="720" style={{position:'absolute'}}>{[18,34,52].map(r=><circle key={r} cx="1174" cy="200" r={r} fill="none" stroke={W} strokeWidth="6" strokeDasharray="30 14" opacity=".0"/>)}
    {[30,55,80].map(r=><path key={r} d={`M${780-r} ${640-r*.55}Q${780-r*1.5} 640 ${780-r} ${640+r*.55}M${780+r} ${640-r*.55}Q${780+r*1.5} 640 ${780+r} ${640+r*.55}`} fill="none" stroke={R} strokeWidth="9"/>)}<circle cx="780" cy="640" r="14" fill={R}/></svg>
  <Inset name={a}/></>;

/* 5. 마지막 1~2박: 인물 칸이 화면 전체로 */
const S5=({a})=><><Abs w={1280} h={720} style={{background:D}}/>
  {Array.from({length:7},(_,r)=><T key={r} x={-200+(r%2)*140} y={r*104} size={100} color={R} style={{opacity:.55}}>{(a+' · ').repeat(8)}</T>)}
  <Abs x={392} y={46} w={480} h={628}><Abs x={20} y={20} w={496} h={628} style={{background:R}}/><Abs style={{border:`8px solid ${W}`}}><Photo name={a} w={480} h={612}/></Abs></Abs>
  <T x={52} y={96} size={120} color={W} style={{writingMode:'vertical-rl',letterSpacing:14}}>돌로레스</T>
  <T x={710} y={540} size={130} color={W} style={{background:R,padding:'10px 34px'}}>{a}</T>
  <Poster x={1080} y={40} w={160} h={160} crop={[235,185,180]} style={{borderRadius:'50%',border:`7px solid ${W}`}}/>
  <Cross x={240} y={96} n={16} c={W}/></>;

export const Draft=({cast})=>{
  const f=useCurrentFrame();
  if(!useFonts()||!cast)return null;
  const S=[S1,S2,S3,S4,S5][f];
  return <AbsoluteFill style={{background:W,fontFamily:'Do Hyeon',overflow:'hidden'}}><S a={cast.dolores[0]}/></AbsoluteFill>;
};
