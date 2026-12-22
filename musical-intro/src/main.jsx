import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Html5Audio,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,delayRender,continueRender} from 'remotion';
import {toBeat,hit,tf} from './lib';
import {Opening} from './scenes/Opening';
import {Mirabel} from './scenes/Mirabel';
import {Isabela} from './scenes/Isabela';
import {Dolores} from './scenes/Dolores';
import {Camilo} from './scenes/Camilo';
import {PepaFelix} from './scenes/PepaFelix';
import {Priest,Fish,Belly} from './scenes/Ending';

export const DUR=46.1;
/* 시작 박자. 초로는 약 0 / 3.1 / 9.3 / 15.9 / 23.0 / 29.2 / 35.8 / 39.9 / 42.4 */
const CUTS=[[-1,Opening],[7,Mirabel],[22,Isabela],[38,Dolores],[55,Camilo],[70,PepaFelix],[86,Priest],[96,Fish],[102,Belly]];

export const useFonts=()=>{
  const [ready,setReady]=useState(false);
  const [h]=useState(()=>delayRender('fonts'));
  useEffect(()=>{Promise.all([...document.fonts].map(f=>f.load())).then(()=>{setReady(true);continueRender(h)})},[h]);
  return ready;
};

export const Main=({cast,from,audio})=>{
  const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps+from,B=toBeat(t);
  if(!useFonts()||!cast)return null;
  let i=0;while(i<CUTS.length-1&&B>=CUTS[i+1][0])i++;
  const [start,Scene]=CUTS[i];
  const punch=B<102?hit(B,8):0,dir=Math.floor(B)%2?1:-1;
  const hasAudio=audio&&getStaticFiles().some(x=>x.name==='reference.mp4');
  return <AbsoluteFill style={{fontFamily:'Do Hyeon',background:'#000',overflow:'hidden'}}>
    {/* 매 박자 카메라 펀치 */}
    <AbsoluteFill style={{transform:tf(dir*punch*10,-punch*8,dir*punch*1.3,1.05+punch*.07)}}><Scene b={B-Math.max(0,start)} cast={cast}/></AbsoluteFill>
    {hasAudio&&<Html5Audio src={staticFile('reference.mp4')} trimBefore={Math.round(from*fps)}/>}
  </AbsoluteFill>;
};
