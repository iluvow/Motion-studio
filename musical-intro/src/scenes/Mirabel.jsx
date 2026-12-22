import React from 'react';
import {Fill,Center,Card,Letters,ramp,pose,tf,whip,out,back,BEAT} from '../lib';

const C='#008f9c',BG='#f8fbfb';
export const Mirabel=({t,dur,cast})=>{
  // 회전 착지: 2박마다 한 바퀴씩 감기
  const [r,s]=pose(t,[[0,[-200,.3]],[.2,[6,1]],[2*BEAT+1,[368,1.15]],[4*BEAT+1,[352,1]],[6*BEAT+1,[726,1.05]]],.42);
  const box=ramp(t,3.55,3.95,0,1,whip),card=ramp(t,3.8,4.4,0,1,back),leave=ramp(t,dur-.3,dur,0,1,whip);
  return <Fill bg={BG}>
    <Center style={{transform:tf(0,0,leave*90,1+leave*2),opacity:1-leave}}>
      {t<1.35&&<Center style={{transform:tf(ramp(t,1.05,1.35,0,-1400,whip),0,0,1)}}><Card base="미라벨" k={ramp(t,.05,.6,0,1,back)} color={C} w={460} h={460} t={t}/></Center>}
      {t>=1.2&&t<3.9&&<Center><div style={{transform:tf(0,0,r+Math.max(0,t-1.2)*3,s+(t-1.2)*.05)}}><Letters text="미라벨" t={t} at={1.2} size={230} color={C}/></div></Center>}
      {t>=3.55&&<>
        <div style={{position:'absolute',left:0,top:0,width:640*box,height:720,background:C}}/>
        <div style={{position:'absolute',left:640*box-640,top:560,width:640,height:160,background:`repeating-linear-gradient(60deg,#fff 0 8px,transparent 8px 20px)`,backgroundPositionX:t*60}}/>
        <div style={{position:'absolute',left:662,top:0,color:C,fontSize:44,lineHeight:'48px'}}>{Array.from({length:15},(_,i)=><div key={i} style={{opacity:ramp(t,3.8+i*.04,3.95+i*.04)}}>×</div>)}</div>
        <Center style={{width:640}}><Letters text="미라벨" t={t} at={3.75} size={170} color="#fff" style={{transform:tf(0,-30,-5,1+(t-3.7)*.03)}}/></Center>
        <Center style={{left:640,width:640}}><Card base={cast.mirabel[0]} label={cast.mirabel[0]} k={card} color={C} tilt={4} t={t-3.8}/></Center>
      </>}
    </Center>
  </Fill>;
};
