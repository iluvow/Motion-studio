import React,{useEffect,useState} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,interpolate,Easing,random,delayRender,continueRender,spring} from 'remotion';
import './400.css';
const NAME='돌로레스';
const C1='#e0162b', C2='#6d0018';
const ramp=(t,a,b,x,y,e=Easing.bezier(.16,1,.3,1))=>interpolate(t,[a,b],[x,y],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:e});
const grad={background:`linear-gradient(180deg,${C1} 25%,${C2} 95%)`,WebkitBackgroundClip:'text',color:'transparent'};
const Plus=({t,turn,tint})=>(
  <svg width="2200" height="1500" style={{position:'absolute',left:-460,top:-390,transform:`rotate(${turn*.03}deg)`}}>
    {Array.from({length:520},(_,i)=>{const col=i%26,row=Math.floor(i/26);const big=random('b'+i)>.86;
      const s=big?9:4;const x=col*86+(row%2)*43,y=((row*78-t*(big?34:14))%1560+1560)%1560;
      return <g key={i} transform={`translate(${x},${y}) rotate(${turn})`} fill={tint} opacity={big?.95:.6}><rect x={-s} y={-s/4.5} width={s*2} height={s/2.2}/><rect y={-s} x={-s/4.5} height={s*2} width={s/2.2}/></g>})}
  </svg>);
const B=[.33,.73,1.15,1.57,1.97,2.39,2.8,3.22,3.63,4.04,4.46,4.88];
export const Sample=({actor:ACTOR})=>{
  const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps;
  const [h]=useState(()=>delayRender());
  useEffect(()=>{document.fonts.load('100px "Do Hyeon"',NAME+ACTOR+'·').then(()=>continueRender(h))},[h,ACTOR]);
  const n=B.filter(b=>b<=t).length, since=n?t-B[n-1]:9;
  const hit=Math.exp(-since*13), wob=Math.exp(-since*7)*Math.sin(since*34);
  const sp=(at,d=12,k=190)=>spring({frame:(t-at)*fps,fps,config:{damping:d,stiffness:k,mass:.7}});
  /* camera poses: x,y,rotate,scale,tilt */
  const P=[[0,0,-5,1,-8],[0,8,5,1.04,-13],[-170,-20,24,1.5,-18],[120,0,-13,1.2,-4],[0,0,0,.92,-28],[190,70,-27,1.6,-10],[0,0,4,1.08,-9]];
  const T=[0,1.15,1.97,2.8,3.22,3.63,4.46];
  let c=P[0].slice();
  for(let i=1;i<P.length;i++){const k=spring({frame:(t-T[i]+.07)*fps,fps,config:{damping:13,stiffness:170,mass:.8}});c=c.map((v,j)=>v+(P[i][j]-P[i-1][j])*k)}
  let [x,y,rot,sc,tilt]=c;
  x+=Math.sin(t*3.1)*18; y+=Math.cos(t*4.3)*12; rot+=Math.sin(t*2.3)*2.5+wob*3; sc+=t*.012+hit*.09;
  const spin=-300*(1-sp(0,18,60))+t*55+B.reduce((s,b)=>s+38*sp(b,14,160),0);
  const ringIn=sp(0,9,130);
  const R=390, unit=(NAME+'·').split(''), N=unit.length*5;
  const inv=(n===7||n===10)&&since<.1;
  const bg=inv?C1:'#fbfbfd', fg=inv?'#fff':C1;
  const ink=inv?{color:'#fff'}:grad;
  const tag=sp(.73,10,200);
  return (<AbsoluteFill style={{background:bg,fontFamily:'Do Hyeon',overflow:'hidden'}}>
    <Plus t={t*5+n*1.6+1.6*sp(B[Math.max(0,n-1)])} turn={t*90+n*45} tint={fg}/>
    <AbsoluteFill style={{transform:`translate(${x}px,${y}px) rotate(${rot}deg) scale(${sc})`}}>
      <AbsoluteFill style={{perspective:1300,perspectiveOrigin:'50% 30%'}}>
        <div style={{position:'absolute',left:640,top:360,transformStyle:'preserve-3d',transform:`rotateX(${tilt}deg) rotateZ(${wob*4}deg)`}}>
          <svg width="1360" height="1360" style={{position:'absolute',left:-680,top:-680,overflow:'visible',transform:`translateY(105px) rotateX(90deg) rotate(${spin*.6}deg) scale(${ringIn*(1+hit*.13)})`}}>
            <defs><pattern id="s" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform={`translate(${t*70},0) rotate(35)`}><rect width="9" height="20" fill={fg}/></pattern></defs>
            <circle cx="680" cy="680" r="330" fill="url(#s)" opacity={.75}/>
            <circle cx="680" cy="680" r="440" fill="none" stroke={fg} strokeWidth={40+hit*30}/>
            <circle cx="680" cy="680" r="398" fill="none" stroke={fg} strokeWidth="26" strokeDasharray="12 18" strokeDashoffset={-t*260}/>
            <circle cx="680" cy="680" r="495" fill="none" stroke={fg} strokeWidth="9" strokeDasharray="420 180" strokeDashoffset={t*900}/>
            {B.map(b=>{const d=t-b;return d>0&&d<.5?<circle key={b} cx="680" cy="680" r={440+520*ramp(d,0,.5,0,1)} fill="none" stroke={fg} strokeWidth={22*(1-d*2)}/>:null})}
          </svg>
          {Array.from({length:N},(_,i)=>{const a=((i/N*360+spin)%360+540)%360-180;
            const o=ramp(Math.abs(a),38,54,0,1,Easing.linear);
            const up=Math.sin(t*9-i*.55)*14;
            return <div key={i} style={{position:'absolute',left:-70,top:-92,width:140,textAlign:'center',fontSize:118,lineHeight:'140px',opacity:o*Math.min(1,ringIn),transform:`rotateY(${a}deg) translateZ(${R*ringIn}px) translateY(${up}px)`,...ink}}>{unit[i%unit.length]}</div>})}
        </div>
      </AbsoluteFill>
      <div style={{position:'absolute',width:'100%',top:245,display:'flex',justifyContent:'center',fontSize:204}}>
        {NAME.split('').map((ch,i)=>{const k=sp(.04+i*.07,9,210);
          const j=B.reduce((s,b)=>{const d=t-b-i*.035;return d>0?s+Math.exp(-d*9)*Math.sin(d*24):s},0);
          return <div key={i} style={{position:'relative',opacity:Math.min(1,k*3),transform:`translateY(${(1-k)*-260-j*48}px) rotate(${(1-k)*(i%2?50:-50)+j*(i%2?9:-9)}deg) scale(${1+(1-k)*1.4+j*.08},${1+(1-k)*1.4-j*.1})`}}>
            <div style={{position:'absolute',WebkitTextStroke:'14px '+bg,color:bg,filter:'drop-shadow(0 10px 0 rgba(70,0,20,.3))'}}>{ch}</div>
            <div style={{position:'relative',...ink}}>{ch}</div></div>})}
      </div>
      <div style={{position:'absolute',left:640,top:505,transform:`translateX(-50%) scale(${tag*(1+hit*.14)}) rotate(${(1-tag)*-25-wob*7}deg)`,background:inv?'#fff':C2,color:inv?C2:'#fff',fontSize:52,padding:'6px 42px',whiteSpace:'nowrap',border:'5px solid '+bg}}>{ACTOR}</div>
    </AbsoluteFill>
    <svg width="1280" height="720" style={{position:'absolute'}}>
      {n>0&&since<.45&&Array.from({length:34},(_,i)=>{const an=random('a'+n+i)*6.283,d=330+random('d'+n+i)*130+ramp(since,0,.45,0,1)*330,s=(8+random('z'+i)*20)*(1-since/.45);
        return <rect key={i} x={-s} y={-s/4} width={s*2.4} height={s/2} fill={fg} transform={`translate(${640+Math.cos(an)*d*1.3},${360+Math.sin(an)*d*.8}) rotate(${an*57.3})`}/>})}
    </svg>
  </AbsoluteFill>);
};
