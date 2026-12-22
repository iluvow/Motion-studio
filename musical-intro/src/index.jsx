import React from 'react';
import {registerRoot,Composition,staticFile,getStaticFiles} from 'remotion';
import './400.css';
import {Main,DUR} from './main';
import {Sample} from './sample';
import {Draft} from './draft/Draft';
import {Compare} from './draft/Compare';
import {Style} from './draft/Style';

const loadCast=async({props})=>{
  const has=getStaticFiles().some(f=>f.name==='cast.json');
  const cast=await (await fetch(staticFile(has?'cast.json':'cast.example.json'))).json();
  return {props:{...props,cast,actor:cast.dolores[0]}};
};
const size={width:1280,height:720,calculateMetadata:loadCast};
const C=({id,sec,fps,component,props})=>
  <Composition id={id} component={component} durationInFrames={Math.round(sec*fps)} fps={fps} defaultProps={{cast:null,...props}} {...size}/>;

registerRoot(()=><>
  <C id="Main" sec={DUR} fps={60} component={Main} props={{from:0,audio:true}}/>
  <C id="Dolores" sec={7.05} fps={60} component={Main} props={{from:15.93,audio:true}}/>
  <C id="DoloresOriginal" sec={5} fps={480} component={Sample} props={{actor:''}}/>
  <Composition id="Draft" component={Draft} durationInFrames={5} fps={1} defaultProps={{cast:null}} {...size}/>
  <Composition id="Compare" component={Compare} durationInFrames={3} fps={1} defaultProps={{cast:null}} {...size}/>
  <Composition id="Style" component={Style} durationInFrames={3} fps={1} defaultProps={{cast:null}} {...size}/>
  <C id="Render" sec={DUR} fps={480} component={Main} props={{from:0,audio:false}}/>
</>);
