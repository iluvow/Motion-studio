/* 원본의 색감·그래픽 문법 시안 (글자는 이름만): 0 돌로레스, 1 이사벨라, 2 카밀로 */
import React from 'react';
import {AbsoluteFill,Img,staticFile,getStaticFiles,useCurrentFrame,random} from 'remotion';
import {useFonts} from '../main';

const W='#fafbf8',K='#0e0c10';
const file=b=>getStaticFiles().find(f=>['jpg','png','webp'].some(x=>f.name.normalize('NFC')===`${b}.${x}`.normalize('NFC')))?.name;
const Abs=({x=0,y=0,w,h,children,style})=><div style={{position:'absolute',left:x,top:y,width:w,height:h,...style}}>{children}</div>;
const T=({x,y,size,color,children,style})=><Abs x={x} y={y} style={{fontSize:size,lineHeight:1,color,whiteSpace:'nowrap',...style}}>{children}</Abs>;
const Svg=({children})=><svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}>{children}</svg>;
/* 캐릭터 그림: crop=[원본x, 원본y, 원본폭]. clip 으로 모양을 냄 */
const Pic=({who,x,y,w,h,crop:[sx,sy,sw],style,nat=463})=>{const k=w/sw;return <Abs x={x} y={y} w={w} h={h} style={{overflow:'hidden',...style}}><Img src={staticFile(file(who))} style={{position:'absolute',width:nat*k,left:-sx*k,top:-sy*k}}/></Abs>};
const Inset=({name,c,edge=c})=><Abs x={950} y={310} w={290} h={370}>
  <Abs x={16} y={16} w={290} h={370} style={{background:`repeating-linear-gradient(60deg,${edge} 0 6px,transparent 6px 14px)`}}/>
  <Abs style={{border:`8px solid ${edge}`,background:W}}><div style={{width:274,height:354,overflow:'hidden'}}><Img src={staticFile(file(name))} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 30%',transform:'scale(1.3)',transformOrigin:'50% 36%',filter:'brightness(1.05)'}}/></div></Abs>
  <T x={-34} y={300} size={54} color={W} style={{background:c,padding:'8px 30px',border:`5px solid ${W}`}}>{name}</T></Abs>;
const Plus=({c,seed='p',n=260})=><Svg>{Array.from({length:n},(_,i)=>{const x=random(seed+'x'+i)*1280,y=random(seed+'y'+i)*720,s=random(seed+'s'+i)>.9?9:3.5;return <path key={i} d={`M${x-s} ${y}h${s*2}M${x} ${y-s}v${s*2}`} stroke={c} strokeWidth={s/2.4}/>})}</Svg>;
const X=({x,y,n,c,gap=28})=><>{Array.from({length:n},(_,i)=><T key={i} x={x} y={y+i*gap} size={30} color={c}>×</T>)}</>;
const Fly=({x,y,s,r,c})=><path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={c} d="M0 0C-8-30-46-34-40-8C-37 6-16 6 0 0C-22 6-32 30-12 28C-4 26 0 10 0 0ZM0 0C8-30 46-34 40-8C37 6 16 6 0 0C22 6 32 30 12 28C4 26 0 10 0 0Z"/>;
const Flower=({x,y,s,c,r=0})=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{[0,1,2,3,4,5].map(i=><ellipse key={i} cy="-34" rx="17" ry="31" fill={c} transform={`rotate(${i*60})`}/>)}<circle r="15" fill="none" stroke={c} strokeWidth="6"/></g>;

/* 돌로레스: 흰 바탕 + 빨강. 비스듬한 그림 면 + 이름 뒤의 링 */
const Dolores=({a})=>{const C='#d8102a',D='#5c0013';return <>
  <Abs w={1280} h={720} style={{background:W}}/><Plus c={C}/>
  <Svg><g fill="none" stroke={C} transform="translate(880 250)"><ellipse rx="440" ry="120" strokeWidth="30"/><ellipse rx="385" ry="98" strokeWidth="18" strokeDasharray="12 18"/><ellipse rx="495" ry="142" strokeWidth="8" strokeDasharray="420 180"/></g>
    <path d="M560 0H600L480 720H440Z" fill={C}/><path d="M625 0H638L518 720H505Z" fill={C}/></Svg>
  <Pic who="돌로레스" x={0} y={0} w={540} h={720} crop={[196,150,240]} style={{clipPath:'polygon(0 0,100% 0,78% 100%,0 100%)'}}/>
  <T x={520} y={130} size={200} color={D} style={{WebkitTextStroke:`18px ${W}`,paintOrder:'stroke fill',textShadow:`12px 12px 0 ${C}`}}>돌로레스</T>
  <Svg>{Array.from({length:30},(_,i)=>{const h=12+random('wv'+i)*120;return <rect key={i} x={560+i*11} y={580-h/2} width="6" height={h} fill={C}/>})}</Svg>
  <X x={912} y={380} n={11} c={C}/><Inset name={a} c={C}/></>};

/* 이사벨라: 흰 바탕 + 보라. 이름 벽지 + 원형 그림 + 꽃 */
const Isabela=({a})=>{const C='#6a1bb5',D='#2c0754';return <>
  <Abs w={1280} h={720} style={{background:C}}/>
  <Abs w={1280} h={720} style={{overflow:'hidden'}}><Abs x={-300} y={-200} style={{transform:'rotate(-10deg)'}}>
    {Array.from({length:11},(_,r)=><T key={r} x={(r%2)*-190} y={r*112} size={96} color={W} style={{opacity:.16}}>{'이사벨라  '.repeat(7)}</T>)}</Abs></Abs>
  <Svg><g fill="none" stroke={W}><circle cx="330" cy="370" r="300" strokeWidth="18"/><circle cx="330" cy="370" r="328" strokeWidth="4"/><circle cx="330" cy="370" r="350" strokeWidth="12" strokeDasharray="5 15"/></g></Svg>
  <Pic who="이사벨라" x={50} y={90} w={560} h={560} crop={[52,140,335]} style={{borderRadius:'50%'}}/>
  <T x={540} y={84} size={200} color={W} style={{WebkitTextStroke:`20px ${D}`,paintOrder:'stroke fill'}}>이사벨라</T>
  <Svg><Flower x={610} y={620} s={2} c={W}/><Flower x={730} y={520} s={1} c={W} r={20}/><Flower x={70} y={70} s={1.5} c={W} r={10}/><Flower x={800} y={660} s={1.3} c={W} r={30}/><Flower x={1240} y={30} s={1.1} c={W}/></Svg>
  <X x={914} y={360} n={11} c={W}/><Inset name={a} c={D} edge={W}/></>};

/* 카밀로: 검정 + 노랑. 흑백 파동 + 세로로 꽉 찬 그림 */
const Camilo=({a})=>{const Y='#ffb800';return <>
  <Abs w={1280} h={720} style={{background:K}}/>
  <Svg><circle cx="760" cy="360" r="620" fill={W}/><circle cx="760" cy="360" r="510" fill={K}/><circle cx="760" cy="360" r="400" fill={W}/><circle cx="760" cy="360" r="290" fill={K}/>
    <g transform="translate(760 360)" fill="none" stroke={Y}><circle r="330" strokeWidth="18" strokeDasharray="5 15"/><circle r="356" strokeWidth="6" strokeDasharray="300 80 40 80"/></g></Svg>
  <Pic who="카밀로" x={0} y={0} w={500} h={720} crop={[232,205,200]}/>
  <Abs x={500} w={16} h={720} style={{background:Y}}/><Abs x={532} w={6} h={720} style={{background:Y}}/>
  <T x={560} y={110} size={250} color={W} style={{WebkitTextStroke:`26px ${K}`,paintOrder:'stroke fill',textShadow:`14px 14px 0 ${Y}`}}>카밀로</T>
  <Plus c={Y} seed="c" n={90}/><X x={914} y={400} n={10} c={Y}/><Inset name={a} c={K} edge={Y}/></>};

export const Style=({cast})=>{
  const f=useCurrentFrame();
  if(!useFonts()||!cast)return null;
  const [S,a]=[[Dolores,cast.dolores[0]],[Isabela,cast.isabela[0]],[Camilo,cast.camilo[0]]][f];
  return <AbsoluteFill style={{fontFamily:'Do Hyeon',overflow:'hidden'}}><S a={a}/></AbsoluteFill>;
};
