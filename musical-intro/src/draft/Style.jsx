/* 원본의 색감·그래픽 문법 + 엔칸토 소재 시안: 0 돌로레스, 1 이사벨라, 2 카밀로 */
import React from 'react';
import {AbsoluteFill,Img,staticFile,getStaticFiles,useCurrentFrame,random} from 'remotion';
import {useFonts} from '../main';

const W='#fafbf8',K='#0e0c10';
const file=b=>getStaticFiles().find(f=>['jpg','png','webp'].some(x=>f.name.normalize('NFC')===`${b}.${x}`.normalize('NFC')))?.name;
const Abs=({x=0,y=0,w,h,children,style})=><div style={{position:'absolute',left:x,top:y,width:w,height:h,...style}}>{children}</div>;
const T=({x,y,size,color,children,style})=><Abs x={x} y={y} style={{fontSize:size,lineHeight:1,color,whiteSpace:'nowrap',...style}}>{children}</Abs>;
const Svg=({children})=><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}>{children}</svg>;
const arch=(x,y,w,h)=>`M${x} ${y+h}V${y+w/2}A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2}V${y+h}Z`;
/* 문 모양 창 안의 캐릭터. crop=[원본x, 원본y, 원본폭] */
const Door=({who,x,y,w,h,crop:[sx,sy,sw],c,nat=463})=>{const k=w/sw;return <>
  <Svg><path d={arch(x-22,y-22,w+44,h+22)} fill="none" stroke={c} strokeWidth="16"/><path d={arch(x-44,y-44,w+88,h+44)} fill="none" stroke={c} strokeWidth="4"/><path d={arch(x-60,y-60,w+120,h+60)} fill="none" stroke={c} strokeWidth="10" strokeDasharray="5 13"/></Svg>
  <Abs x={x} y={y} w={w} h={h} style={{overflow:'hidden',borderRadius:`${w/2}px ${w/2}px 0 0`}}><Img src={staticFile(file(who))} style={{position:'absolute',width:nat*k,left:-sx*k,top:-sy*k}}/></Abs>
  <Abs x={x-70} y={y+h} w={w+140} h={26} style={{background:c}}/><Abs x={x-100} y={y+h+36} w={w+200} h={18} style={{background:c}}/>
  <Abs x={x-70} y={y+h+66} w={w+140} h={24} style={{background:`repeating-linear-gradient(60deg,${c} 0 6px,transparent 6px 14px)`}}/></>};
const Inset=({name,c,edge=c})=><Abs x={950} y={310} w={290} h={370}>
  <Abs x={16} y={16} w={290} h={370} style={{background:`repeating-linear-gradient(60deg,${edge} 0 6px,transparent 6px 14px)`}}/>
  <Abs style={{border:`8px solid ${edge}`,background:W}}><div style={{width:274,height:354,overflow:'hidden'}}><Img src={staticFile(file(name))} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 30%',transform:'scale(1.3)',transformOrigin:'50% 36%',filter:'brightness(1.05)'}}/></div></Abs>
  <T x={-34} y={300} size={54} color={W} style={{background:c,padding:'8px 30px',border:`5px solid ${W}`}}>{name}</T></Abs>;
const Plus=({c,seed='p',n=260})=><Svg>{Array.from({length:n},(_,i)=>{const x=random(seed+'x'+i)*1280,y=random(seed+'y'+i)*720,s=random(seed+'s'+i)>.9?9:3.5;return <path key={i} d={`M${x-s} ${y}h${s*2}M${x} ${y-s}v${s*2}`} stroke={c} strokeWidth={s/2.4}/>})}</Svg>;
const X=({x,y,n,c,gap=28})=><>{Array.from({length:n},(_,i)=><T key={i} x={x} y={y+i*gap} size={30} color={c}>×</T>)}</>;
const Fly=({x,y,s,r,c})=><path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={c} d="M0 0C-8-30-46-34-40-8C-37 6-16 6 0 0C-22 6-32 30-12 28C-4 26 0 10 0 0ZM0 0C8-30 46-34 40-8C37 6 16 6 0 0C22 6 32 30 12 28C4 26 0 10 0 0Z"/>;
const Flower=({x,y,s,c,r=0})=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{[0,1,2,3,4,5].map(i=><ellipse key={i} cy="-34" rx="17" ry="31" fill={c} transform={`rotate(${i*60})`}/>)}<circle r="15" fill="none" stroke={c} strokeWidth="6"/></g>;

/* 돌로레스: 흰 바탕 + 빨강. 문 + 퍼지는 음파 */
const Dolores=({a})=>{const C='#d8102a',D='#5c0013';return <>
  <Abs w={1280} h={720} style={{background:W}}/><Plus c={C}/>
  <Svg>{[300,370,440].map((r,i)=><g key={r} fill="none" stroke={C} strokeWidth={14-i*4} strokeDasharray={i===1?'26 16':undefined}><path d={`M${330-r*.82} ${410-r*.57}A${r} ${r} 0 0 0 ${330-r*.82} ${410+r*.57}`}/><path d={`M${330+r*.82} ${410-r*.57}A${r} ${r} 0 0 1 ${330+r*.82} ${410+r*.57}`}/></g>)}
    <ellipse cx="330" cy="690" rx="420" ry="74" fill="none" stroke={C} strokeWidth="24"/><ellipse cx="330" cy="690" rx="360" ry="56" fill="none" stroke={C} strokeWidth="14" strokeDasharray="10 16"/></Svg>
  <Door who="돌로레스" x={160} y={100} w={340} h={490} crop={[200,158,215]} c={C}/>
  <T x={560} y={66} size={46} color={D} style={{letterSpacing:14}}>소문은 나부터 듣지</T>
  <Abs x={562} y={124} w={660} h={8} style={{background:C}}/>
  <T x={548} y={142} size={196} color="transparent" style={{background:`linear-gradient(180deg,${C} 25%,${D} 92%)`,WebkitBackgroundClip:'text'}}>돌로레스</T>
  <T x={564} y={352} size={52} color={C} style={{letterSpacing:20}}>DOLORES</T>
  <Abs x={564} y={424} w={330} h={34} style={{background:`repeating-linear-gradient(60deg,${C} 0 6px,transparent 6px 14px)`}}/>
  <Abs x={564} y={476} w={330} style={{fontSize:11,lineHeight:1.4,color:C,height:92,overflow:'hidden',wordBreak:'break-all'}}>{'돌로레스 DOLORES 소문은나부터듣지 '.repeat(30)}</Abs>
  <Svg>{Array.from({length:30},(_,i)=>{const h=10+random('wv'+i)*80;return <rect key={i} x={566+i*11} y={630-h/2} width="6" height={h} fill={C}/>})}<Fly x={520} y={70} s={.9} r={-20} c={C}/><Fly x={1220} y={60} s={.7} r={24} c={C}/></Svg>
  <X x={912} y={380} n={11} c={C}/><Inset name={a} c={C}/></>};

/* 이사벨라: 보라. 원본 9~16초의 이름 벽지 + 원근 + 꽃 */
const Isabela=({a})=>{const C='#6a1bb5',D='#2c0754';return <>
  <Abs w={1280} h={720} style={{background:W}}/>
  <Abs w={1280} h={720} style={{perspective:800,overflow:'hidden'}}><Abs x={-500} y={-260} w={2300} h={1200} style={{transform:'rotateY(24deg) rotateZ(-9deg)'}}>
    {Array.from({length:9},(_,r)=><T key={r} x={(r%2)*-190} y={r*132} size={104} color={C} style={{opacity:.2}}>{'이사벨라  '.repeat(7)}</T>)}</Abs></Abs>
  <Abs x={520} y={0} w={760} h={720} style={{background:C,clipPath:'polygon(22% 0,100% 0,100% 100%,0 100%)'}}/>
  <Door who="이사벨라" x={120} y={110} w={440} h={460} crop={[38,135,330]} c={C}/>
  <T x={626} y={60} size={176} color={W}>이사벨라</T>
  <T x={650} y={258} size={52} color={W} style={{letterSpacing:24}}>뭘 해도 완벽</T>
  <Abs x={648} y={326} w={280} h={4} style={{background:W}}/><T x={650} y={346} size={34} color={W} style={{letterSpacing:14}}>ISABELA</T>
  <Svg><Flower x={620} y={650} s={1.9} c={C}/><Flower x={690} y={560} s={.9} c={W} r={20}/><Flower x={86} y={96} s={1.5} c={C} r={10}/><Flower x={790} y={660} s={1.4} c={W} r={30}/><Flower x={1236} y={40} s={1} c={W}/>
    <Fly x={580} y={360} s={1} r={16} c={C}/><Fly x={860} y={470} s={1.2} r={-18} c={W}/></Svg>
  <X x={914} y={420} n={9} c={W}/><Inset name={a} c={D} edge={W}/></>};

/* 카밀로: 흑백 반전 파동 + 노랑 */
const Camilo=({a})=>{const Y='#ffb800';return <>
  <Abs w={1280} h={720} style={{background:K}}/>
  <Svg><circle cx="360" cy="380" r="560" fill={W}/><circle cx="360" cy="380" r="470" fill={K}/><circle cx="360" cy="380" r="385" fill={W}/>
    <g transform="translate(360 380)" fill="none" stroke={K}><circle r="340" strokeWidth="18" strokeDasharray="5 15"/><circle r="368" strokeWidth="5" strokeDasharray="300 80 40 80"/>{Array.from({length:18},(_,i)=><line key={i} y1="-390" y2={-400-i*4} stroke={Y} strokeWidth="14" transform={`rotate(${i*5-70})`}/>)}</g>
    <path d="M-20 150L180 190 240 170 420 232 520 224 700 300 860 290 1060 380 1300 372" fill="none" stroke={Y} strokeWidth="5"/></Svg>
  <Door who="카밀로" x={200} y={130} w={330} h={455} crop={[232,205,205]} c={Y}/>
  <T x={620} y={64} size={48} color={W} style={{letterSpacing:12,background:K,padding:'6px 14px'}}>유쾌한 변신술사</T>
  <T x={606} y={136} size={230} color={W} style={{WebkitTextStroke:`18px ${K}`,paintOrder:'stroke fill',textShadow:`10px 10px 0 ${Y}`}}>카밀로</T>
  <T x={634} y={390} size={46} color={K} style={{background:Y,padding:'4px 18px',letterSpacing:16}}>CAMILO</T>
  <Svg><Fly x={600} y={530} s={1.3} r={-14} c={Y}/><Fly x={760} y={620} s={.8} r={20} c={Y}/><Fly x={1210} y={90} s={.9} r={18} c={Y}/></Svg>
  <Plus c={Y} seed="c" n={90}/><X x={914} y={400} n={10} c={Y}/><Inset name={a} c={K} edge={Y}/></>};

export const Style=({cast})=>{
  const f=useCurrentFrame();
  if(!useFonts()||!cast)return null;
  const [S,a]=[[Dolores,cast.dolores[0]],[Isabela,cast.isabela[0]],[Camilo,cast.camilo[0]]][f];
  return <AbsoluteFill style={{fontFamily:'Do Hyeon',overflow:'hidden'}}><S a={a}/></AbsoluteFill>;
};
