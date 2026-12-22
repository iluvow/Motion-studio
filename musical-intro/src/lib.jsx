import React from 'react';
import {AbsoluteFill,Img,staticFile,getStaticFiles,interpolate,Easing,random} from 'remotion';

/* 145 BPM. 모든 동작은 초가 아니라 박자(b) 단위 */
export const BEAT=60/145,PHASE=.206;
export const toBeat=t=>(t-PHASE)/BEAT;
const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'};
export const out=Easing.bezier(.08,1,.2,1);
export const whip=Easing.bezier(.8,0,.15,1);
export const back=Easing.bezier(.2,1.9,.35,1);
export const ramp=(t,a,b,x=0,y=1,e=out)=>interpolate(t,[a,b],[x,y],{...clamp,easing:e});
export const frac=b=>b-Math.floor(b);
export const hit=(b,k=6)=>b<0?0:Math.exp(-frac(b)*k);              // 박자마다 1 → 0
export const steps=(b,d=.55,e=out)=>Math.floor(b)+ramp(frac(b),0,d,0,1,e); // 박자마다 한 칸씩 휙
export const wob=(q,f=16,k=5)=>q<0?0:Math.exp(-q*k)*Math.sin(q*f);  // 출렁
export const alt=(b,a,c)=>Math.floor(b)%2?c:a;
export const tf=(x=0,y=0,r=0,s=1,sy=s)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${s},${sy})`;

/* list: [[시작박자, (지역박자)=>JSX], ...] : 컷 안의 샷을 하드컷으로 이어붙임 */
export const Shots=({b,list,kick=.4})=>{
  let i=0;while(i<list.length-1&&b>=list[i+1][0])i++;
  const q=b-list[i][0],k=Math.exp(-Math.max(0,q)*7);
  return <AbsoluteFill style={{transform:tf(0,0,(i%2?1:-1)*k*7,1+k*kick)}}>{list[i][1](q)}</AbsoluteFill>;
};
export const Fill=({bg,children,style})=><AbsoluteFill style={{background:bg,overflow:'hidden',...style}}>{children}</AbsoluteFill>;
export const Center=({children,style})=><AbsoluteFill style={{display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'row',whiteSpace:'nowrap',...style}}>{children}</AbsoluteFill>;
/* 화면 밖까지 넉넉한 배경판 */
const Bleed=({style,children})=><div style={{position:'absolute',left:-500,top:-600,width:2280,height:1920,...style}}>{children}</div>;
export const Rays=({a,b,r=0,n=12})=><Bleed style={{background:`repeating-conic-gradient(from ${r*.35}deg at 50% 50%,${a} 0 ${180/n}deg,${b} ${180/n}deg ${360/n}deg)`}}/>;
export const Stripes=({a,b,x=0,w=60,deg=60})=><Bleed style={{background:`repeating-linear-gradient(${deg}deg,${a} ${x%(2*w)-2*w}px ${x%(2*w)-w}px,${b} ${x%(2*w)-w}px ${x%(2*w)}px)`}}/>;
export const Dots=({color,size=40,r=.3,x=0,y=0})=><Bleed style={{backgroundImage:`radial-gradient(${color} ${r*size}px,transparent ${r*size+1}px)`,backgroundSize:`${size}px ${size}px`,backgroundPosition:`${x}px ${y}px`}}/>;
export const Wall=({text,color,size=130,x=0,r=-10,gap=.35,outline})=>{
  const rows=Math.ceil(1700/(size*1.1)),cols=Math.ceil(3600/(size*(text.length+gap)))+1,w=size*(.86*text.length+gap);
  return <div style={{position:'absolute',left:-1000,top:-500,transform:`rotate(${r}deg)`,transformOrigin:'1640px 860px',color:outline?'transparent':color,WebkitTextStroke:outline?`3px ${color}`:undefined,fontSize:size,lineHeight:1.1,whiteSpace:'nowrap'}}>
    {Array.from({length:rows},(_,i)=><div key={i} style={{transform:`translateX(${(i%2?1:-1)*((x*.5)%w)-(i%2?w:0)}px)`}}>{Array.from({length:cols},(_,j)=><span key={j} style={{display:'inline-block',width:w}}>{text}</span>)}</div>)}
  </div>;
};
/* 박자마다 사방으로 튀는 조각 */
export const Burst=({q,color,seed='',n=40,x=640,y=360,reach=900,shape='rect'})=>{
  if(q<0||q>1.2)return null;const k=ramp(q,0,1.1);
  return <svg width="1280" height="720" style={{position:'absolute',overflow:'visible'}}>{Array.from({length:n},(_,i)=>{
    const a=random(seed+'a'+i)*6.283,d=90+k*reach*(.35+.65*random(seed+'d'+i)),s=(10+random(seed+'s'+i)*34)*(1-k);
    return <g key={i} fill={Array.isArray(color)?color[i%color.length]:color} transform={`translate(${x+Math.cos(a)*d},${y+Math.sin(a)*d+q*q*130}) rotate(${a*57.3+q*300})`}>
      {shape==='circle'?<circle r={s*.6}/>:<rect x={-s} y={-s/4} width={s*2} height={s/2}/>}</g>})}</svg>;
};
/* 글자마다 따로 튀는 제목. b가 바뀔 때마다 파도 */
export const Jump=({text,b,size,color,amp=.22,stroke,squash=.25,style})=><div style={{display:'flex',fontSize:size,lineHeight:1.1,color,whiteSpace:'pre',...style}}>
  {[...text].map((c,i)=>{const q=frac(b)-i*.07,w=q<0?0:Math.exp(-q*5)*Math.sin(Math.min(q*9,Math.PI*3));
    return <span key={i} style={{display:'inline-block',transformOrigin:'50% 90%',transform:tf(0,-Math.abs(w)*size*amp*2,w*(i%2?14:-14),1-w*squash*.5,1+w*squash),WebkitTextStroke:stroke,paintOrder:'stroke fill'}}>{c}</span>})}</div>;

const findImage=base=>getStaticFiles().find(f=>['jpg','jpeg','png','webp'].some(x=>f.name.normalize('NFC')===`${base}.${x}`.normalize('NFC')));
/* public/ 에 파일이 있으면 그림, 없으면 넣을 파일 이름을 알려주는 자리표시 */
export const Picture=({base,w,h,color='#333',zoom=1})=>{
  const file=findImage(base);
  return <div style={{width:w,height:h,overflow:'hidden',position:'relative',background:'#fff',flexShrink:0}}>
    {file?<Img src={staticFile(file.name)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 25%',transform:`scale(${zoom})`}}/>
    :<><svg viewBox="0 0 100 120" preserveAspectRatio="xMidYMax slice" width={w} height={h} style={{transform:`scale(${zoom})`}}><rect width="100" height="120" fill={color} opacity=".18"/><circle cx="50" cy="46" r="20" fill={color} opacity=".55"/><path d="M12 120q0-46 38-46t38 46z" fill={color} opacity=".55"/></svg>
      <div style={{position:'absolute',left:0,right:0,top:h*.05,textAlign:'center',color,fontSize:w*.08,whiteSpace:'nowrap'}}>{base}.jpg</div></>}
  </div>;
};
export const Card=({base,w=400,h=480,color,edge='#fff',zoom=1,off=20})=><div style={{position:'relative',flexShrink:0}}>
  <div style={{position:'absolute',inset:0,background:color,transform:`translate(${off}px,${off}px)`}}/>
  <div style={{position:'relative',border:`12px solid ${edge}`,boxShadow:`0 0 0 6px ${color}`}}><Picture base={base} w={w} h={h} color={color} zoom={zoom}/></div></div>;
export const Tag=({children,bg,fg='#fff',size=90,style})=><div style={{background:bg,color:fg,fontSize:size,lineHeight:1.1,padding:'8px 36px',whiteSpace:'nowrap',...style}}>{children}</div>;
