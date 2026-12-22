import React,{useLayoutEffect,useRef} from 'react';
import {random} from 'remotion';
import {Fill,ramp,whip,steps,hit,frac,back} from '../lib';

const ROWS=18;
/* 도트 전광판: 글자가 박자마다 꽂힘 → 전체 제목 출렁 → 반전 → 빨려들기 */
export const Opening=({b,cast})=>{
  const ref=useRef(null),src=useRef(null);
  useLayoutEffect(()=>{
    if(!src.current){
      const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),font=`${ROWS}px "Do Hyeon"`;
      g.font=font;const w=Math.ceil(g.measureText(cast.title).width);
      c.width=w;c.height=ROWS+2;g.font=font;g.textBaseline='middle';g.fillStyle='#fff';g.fillText(cast.title,0,ROWS/2+1);
      src.current={w,d:g.getImageData(0,0,w,c.height).data,h:c.height};
    }
    const {w,d,h}=src.current,g=ref.current.getContext('2d'),fit=Math.min(1180/w,24);
    const zo=ramp(b,3.75,4.3,0,1,whip),crash=ramp(b,6.2,7,0,1,whip);
    const cell=(34+(fit-34)*zo)*(1+crash*9)*(1+hit(b)*.05);
    const scan=(steps(Math.max(0,b+.2),.6,back)+.35)/4.4*w;       // 네 번에 나눠 휙휙 훑기
    const center=scan+(w/2-scan)*zo;
    const inv=(b>=5&&b<6);
    g.fillStyle='#080000';g.fillRect(0,0,1280,720);
    const cols=Math.ceil(640/cell)+1,rows=Math.ceil(360/cell)+2,n=Math.floor(b*4);
    for(let y=-rows;y<=rows;y++)for(let x=-cols-1;x<=cols;x++){
      const cx=Math.floor(center+x),wave=b>=4?Math.round(Math.sin(cx*.16+b*5)*3*Math.exp(-frac(b)*3)):0,cy=Math.floor(h/2)+y+wave;
      let on=cx>=0&&cx<w&&cy>=0&&cy<h&&d[(cy*w+cx)*4+3]>110;if(inv)on=!on;
      const ring=Math.abs(Math.hypot(x,y)*cell-frac(b)*1000)<70;    // 박자마다 퍼지는 불빛 고리
      const px=640+(cx-center+.5)*cell,py=360+(y+.5)*cell;
      g.beginPath();g.arc(px,py,cell*(on?.46:.36+(ring?.08:0)),0,7);
      g.fillStyle=on?(inv?'#e02408':'#ff4a22'):ring?'#8c1606':random('n'+cx+'_'+y+'_'+n)>.93?'#5c0e04':'#240502';
      g.fill();
    }
    if(b>6.6){g.fillStyle=`rgba(255,74,34,${ramp(b,6.6,7)})`;g.fillRect(0,0,1280,720)}
  });
  return <Fill bg="#080000"><canvas ref={ref} width={1280} height={720}/></Fill>;
};
