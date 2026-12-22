import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Fill,Center,Card,ramp,tf,whip,out,back} from '../lib';

/* 담백한 컷: 원본 그림 → 글씨 → 사진 */
const Plain=({t,dur,name,actor,a,b})=>{
  const show=(at,end)=>({opacity:ramp(t,at,at+.22)*(1-ramp(t,end-.18,end,0,1,whip)),transform:tf(0,ramp(t,at,at+.5,34,0)+ramp(t,end-.18,end,0,-30,whip),0,1+(t-at)*.02)});
  return <Fill bg="#fcfbfd">
    <Center style={show(.02,a)}><Card base={name} k={ramp(t,.02,.5)} color="#222" w={400} h={420} tilt={0}/></Center>
    <Center style={show(a,b)}><div style={{fontSize:96,color:'#161616',letterSpacing:ramp(t,a,a+1,22,6)}}>{name}</div></Center>
    <Center style={{...show(b,dur+1),flexDirection:'row',gap:80}}>
      <div style={{fontSize:72,color:'#161616',letterSpacing:4}}>{name}</div>
      <Card base={actor} label={actor} k={ramp(t,b,b+.55)} color="#222" w={340} h={410} tilt={0}/>
    </Center>
  </Fill>;
};
export const Priest=({t,dur,cast})=><Plain t={t} dur={dur} name="대머리 신부" actor={cast.priest[0]} a={1.1} b={2.3}/>;
export const Fish=({t,dur,cast})=><Plain t={t} dur={dur} name="물고기 주인" actor={cast.fish[0]} a={.65} b={1.35}/>;

/* 마무리 개그: 화면을 꽉 채운 글씨 → 사진 → 점점 쪼그라들며 끝 */
export const Belly=({t,cast})=>{
  const actor=cast.belly[0];
  const big=ramp(t,.75,1.3,4.5,1);
  const shrink=ramp(t,2.75,3.05,1,.28,whip);
  return <Fill bg="#000">
    {t<.75&&<Center><Card base="배나온 남자" k={ramp(t,0,.45,0,1,back)} color="#8a8a8a" w={420} h={440} tilt={0} t={t}/></Center>}
    {t>=.75&&t<1.85&&<Center style={{color:'#fff',fontSize:210,lineHeight:1.12,transform:tf(0,0,0,big+(t-.75)*.06)}}><div>배나온</div><div>남자</div></Center>}
    {t>=1.85&&<Center style={{flexDirection:'row',gap:70,transform:tf(0,0,0,ramp(t,1.85,2.3,1.6,1)*shrink),opacity:1-ramp(t,3.25,3.55)}}>
      <Card base={actor} label={actor} k={ramp(t,1.85,2.4,0,1,back)} color="#8a8a8a" w={340} h={420} tilt={0}/>
      <div style={{color:'#fff',fontSize:120,textAlign:'center',lineHeight:1.15}}><div>배나온</div><div>남자</div></div>
    </Center>}
    <div style={{position:'absolute',right:36,bottom:28,color:'#fff',fontSize:30,opacity:ramp(t,2.2,2.7)*.85}}>곡: polinosis</div>
  </Fill>;
};
