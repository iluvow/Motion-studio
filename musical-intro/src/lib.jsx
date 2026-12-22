import React from 'react';
import {AbsoluteFill,Img,staticFile,getStaticFiles,interpolate,Easing} from 'remotion';

export const BEAT=.4155;
export const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'};
export const out=Easing.bezier(.16,1,.3,1);      // 빠르게 들어와 부드럽게 멎기
export const whip=Easing.bezier(.8,0,.15,1);     // 휙 감았다가 착지
export const back=Easing.bezier(.2,1.5,.4,1);    // 살짝 튕김
export const ramp=(t,a,b,x=0,y=1,e=out)=>interpolate(t,[a,b],[x,y],{...clamp,easing:e});
/* keys: [[time,[v...]], ...]  각 time을 중심으로 d초 동안 다음 포즈로 이동 */
export const pose=(t,keys,d=.38,e=whip)=>{
  let v=keys[0][1].slice();
  for(let i=1;i<keys.length;i++){const k=ramp(t,keys[i][0]-d*.5,keys[i][0]+d*.5,0,1,e);
    v=v.map((x,j)=>x+(keys[i][1][j]-keys[i-1][1][j])*k)}
  return v;
};
export const tf=(x=0,y=0,r=0,s=1)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
export const Fill=({bg,children,style})=><AbsoluteFill style={{background:bg,overflow:'hidden',...style}}>{children}</AbsoluteFill>;
export const Center=({children,style})=><AbsoluteFill style={{display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',whiteSpace:'nowrap',...style}}>{children}</AbsoluteFill>;

export const findImage=(base)=>getStaticFiles().find(f=>['jpg','jpeg','png','webp'].some(x=>f.name.normalize('NFC')===`${base}.${x}`.normalize('NFC')));
/* public/ 에 파일이 있으면 그림, 없으면 넣을 파일 이름을 알려주는 자리표시 */
export const Picture=({base,w,h,color,zoom=1})=>{
  const file=findImage(base);
  return <div style={{width:w,height:h,overflow:'hidden',position:'relative',background:`repeating-linear-gradient(45deg,${color}22 0 14px,#fff 14px 28px)`}}>
    {file?<Img src={staticFile(file.name)} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${zoom})`}}/>
    :<Center style={{color,fontSize:30,gap:8,textAlign:'center'}}><div style={{fontSize:56}}>{base}</div><div>public/{base}.jpg</div></Center>}
  </div>;
};
/* 액자 + 이름표. k: 0→1 등장 */
export const Card=({base,label,k,color,w=380,h=460,tilt=-3,t=0})=>(
  <div style={{position:'relative',transform:tf(0,(1-k)*90,tilt+(1-k)*-14,.6+.4*k+t*.012),opacity:ramp(k,0,.3)}}>
    <div style={{position:'absolute',inset:0,background:color,transform:`translate(${22*k}px,${22*k}px)`}}/>
    <div style={{position:'relative',border:`10px solid ${color}`,background:'#fff'}}><Picture base={base} w={w} h={h} color={color} zoom={1.02+t*.015}/></div>
    {label&&<div style={{position:'absolute',left:'50%',bottom:-38,transform:`translateX(-50%) scale(${Math.max(0,k*2-1)})`,background:color,color:'#fff',fontSize:52,padding:'6px 40px',whiteSpace:'nowrap',border:'5px solid #fff'}}>{label}</div>}
  </div>
);
/* 글자가 하나씩 튀어 들어옴 */
export const Letters=({text,t,at=0,size,color,stroke,gap=.05,style})=>(
  <div style={{display:'flex',fontSize:size,lineHeight:1.15,color,whiteSpace:'pre',...style}}>
    {[...text].map((c,i)=>{const k=ramp(t,at+i*gap,at+i*gap+.42,0,1,back);
      return <span key={i} style={{display:'inline-block',opacity:Math.min(1,Math.max(0,k*3)),transform:tf(0,(1-k)*size*.6,(1-k)*(i%2?24:-24),.4+.6*k),WebkitTextStroke:stroke,paintOrder:'stroke fill'}}>{c}</span>})}
  </div>
);
