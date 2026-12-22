import React,{useLayoutEffect,useRef} from 'react';
import {Fill,ramp,whip} from '../lib';

const ROWS=20,PAD=64;
export const Opening=({t,cast})=>{
  const ref=useRef(null),src=useRef(null);
  useLayoutEffect(()=>{
    if(!src.current){ // 제목을 저해상도로 그려 도트 배열을 만든다
      const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
      g.font=`${ROWS}px "Do Hyeon"`;const w=Math.ceil(g.measureText(cast.title).width);
      c.width=w;c.height=ROWS+2;g.font=`${ROWS}px "Do Hyeon"`;g.textBaseline='middle';g.fillStyle='#fff';g.fillText(cast.title,0,ROWS/2+1);
      src.current={w,d:g.getImageData(0,0,w,c.height).data,h:c.height};
    }
    const {w,d,h}=src.current,g=ref.current.getContext('2d');
    const fit=Math.min(1100/w,22);
    const cell=ramp(t,0,2.1,46,fit);                  // 크게 → 전체 제목
    const center=ramp(t,0,2.1,-6,w/2);                // 왼쪽부터 훑기
    g.fillStyle='#050000';g.fillRect(0,0,1280,720);
    const cols=Math.ceil(640/cell)+1,rows=Math.ceil(360/cell)+1;
    for(let y=-rows;y<=rows;y++)for(let x=-cols-1;x<=cols;x++){
      const fx=center+x,cx=Math.floor(fx),cy=Math.floor(h/2)+y;
      const on=cx>=0&&cx<w&&cy>=0&&cy<h&&d[(cy*w+cx)*4+3]>110;
      const px=640+(cx-center+.5)*cell,py=360+(y+.5)*cell;
      g.beginPath();g.arc(px,py,cell*.41,0,7);
      g.fillStyle=on?'#ff3214':'#2a0602';
      g.shadowColor='#ff2000';g.shadowBlur=on?cell*.7:0;g.fill();
    }
  });
  const z=ramp(t,2.6,3,1,7,whip);
  return <Fill bg="#050000"><canvas ref={ref} width={1280} height={720} style={{transform:`scale(${z})`,opacity:ramp(t,0,.2)}}/></Fill>;
};
