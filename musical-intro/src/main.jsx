import React,{useEffect,useState} from 'react';
import {AbsoluteFill,Html5Audio,staticFile,getStaticFiles,useCurrentFrame,useVideoConfig,delayRender,continueRender} from 'remotion';
import {Opening} from './scenes/Opening';
import {Mirabel} from './scenes/Mirabel';
import {Isabela} from './scenes/Isabela';
import {Dolores} from './scenes/Dolores';
import {Camilo} from './scenes/Camilo';
import {PepaFelix} from './scenes/PepaFelix';
import {Priest,Fish,Belly} from './scenes/Ending';

export const DUR=46.1;
const CUTS=[[0,Opening],[3,Mirabel],[9,Isabela],[16,Dolores],[23,Camilo],[29,PepaFelix],[36,Priest],[40,Fish],[42.5,Belly],[DUR]];

const useFonts=()=>{
  const [ready,setReady]=useState(false);
  const [h]=useState(()=>delayRender('fonts'));
  useEffect(()=>{Promise.all([...document.fonts].map(f=>f.load())).then(()=>{setReady(true);continueRender(h)})},[h]);
  return ready;
};

export const Main=({cast,from,audio})=>{
  const f=useCurrentFrame(),{fps}=useVideoConfig(),t=f/fps+from;
  if(!useFonts()||!cast)return null;
  let i=0;while(i<CUTS.length-2&&t>=CUTS[i+1][0])i++;
  const [start,Scene]=CUTS[i],dur=CUTS[i+1][0]-start;
  const hasAudio=audio&&getStaticFiles().some(x=>x.name==='reference.mp4');
  return <AbsoluteFill style={{fontFamily:'Do Hyeon',background:'#000'}}>
    <Scene t={t-start} dur={dur} cast={cast}/>
    {hasAudio&&<Html5Audio src={staticFile('reference.mp4')} trimBefore={Math.round(from*fps)}/>}
  </AbsoluteFill>;
};
