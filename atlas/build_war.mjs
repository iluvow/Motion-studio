import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire(process.env.GEO_DEPS||"/tmp/geo2/");
const shapefile = require('shapefile'), tj = require('topojson-client'), ts = require('topojson-server'), tsi = require('topojson-simplify');
const SHP=(process.env.GEO_DEPS||'/tmp/geo2/')+'node_modules/jpn-atlas/build/polbnda_jpn.shp', DBF=SHP.replace('.shp','.dbf');
const PREF = new Set(['Ibaraki','Tochigi','Gunma','Saitama','Chiba','Tokyo','Kanagawa','Yamanashi','Nagano','Niigata','Fukushima','Yamagata','Toyama','Ishikawa','Fukui','Gifu','Shizuoka','Aichi','Mie','Shiga','Kyoto','Osaka','Hyogo','Nara','Wakayama']);
const EAST = new Set(['Sumida Ku','Koto Ku','Edogawa Ku','Katsushika Ku']);
const src = await shapefile.open(SHP, DBF);
const feats=[], meta=[];
while(true){
  const r = await src.read(); if(r.done) break;
  const p=r.value.properties; const pf=p.nam.replace(/ (Ken|To|Fu|Do)$/,'').replace(' ','');
  if(!PREF.has(pf)) continue;
  const g=r.value.geometry; const polys = g.type==='Polygon'?[g.coordinates]:g.coordinates;
  // centroid of largest polygon bbox
  let best=null,ba=-1; for(const pl of polys){const o=pl[0];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const c of o){x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);y0=Math.min(y0,c[1]);y1=Math.max(y1,c[1]);}const a=(x1-x0)*(y1-y0);if(a>ba){ba=a;best=[(x0+x1)/2,(y0+y1)/2];}}
  if(pf==='Tokyo' && best[1]<34.6) continue; // Izu/Ogasawara islands
  const id=feats.length;
  feats.push({type:'Feature',properties:{i:id},geometry:g});
  meta.push({p:pf.toLowerCase(),n:p.laa.replace(/ (Shi|Ku|Machi|Cho|Mura|Gun|Son)$/,''),la:best[1],lo:best[0],east:pf==='Tokyo'&&EAST.has(p.laa)});
}
console.error('munis',feats.length);
let topo=ts.topology({m:{type:'FeatureCollection',features:feats}},1e5);
topo=tsi.simplify(tsi.presimplify(topo),+process.argv[2]||2e-6);
const geoms=topo.objects.m.geometries;
const R=(c)=>Array.isArray(c[0])?c.map(R):[Math.round(c[0]*1000)/1000,Math.round(c[1]*1000)/1000];
const polys=geoms.map(g=>{const f=tj.feature(topo,g);return R(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates);});
// arcs -> pairs
const owners=new Map();
function walk(a,fn){ if(typeof a==='number'){fn(a<0?~a:a);} else a.forEach(x=>walk(x,fn)); }
geoms.forEach((g,i)=>walk(g.arcs,ai=>{ if(!owners.has(ai)) owners.set(ai,new Set()); owners.get(ai).add(i); }));
const edges=[]; const adj=meta.map(()=>new Set());
for(const [ai,s] of owners){ const a=[...s]; if(a.length!==2) continue; const f=tj.feature(topo,{type:'LineString',arcs:[ai]}); edges.push({a:a[0],b:a[1],l:R(f.geometry.coordinates)}); adj[a[0]].add(a[1]); adj[a[1]].add(a[0]); }
// ---- ownership
const N0=new Set(['ibaraki','tochigi','gunma','niigata','fukushima','yamagata']);
const base=m=>m.east?'s':(N0.has(m.p)?'n':'s');
const S={}; // states: fn(m)->owner
const wrap=(f)=>m=>f(m)||base(m);
S.base=base;
S.d49=m=>{ if(m.p==='saitama'&&m.la>36.10)return'n'; if(m.p==='chiba'&&m.la>35.85)return'n'; return base(m);};
S.c50=m=>{ if(m.p==='chiba')return'n'; if(m.p==='saitama'&&m.la>36.10)return'n'; return base(m);};
S.e50=m=>{ if(m.east)return'n'; return S.c50(m);};
S.h50=m=>{ if(m.east||m.p==='chiba')return'n'; return base(m);};
S.b51=m=>{ if(m.p==='chiba'&&m.la>35.70&&m.lo>140.30)return's'; if(m.p==='ibaraki'&&m.la<35.99&&m.lo>140.25)return's'; return S.h50(m);};
S.p65a=m=>{ if(m.p==='saitama'&&m.la>36.10)return'n'; return S.h50(m);};
S.p65b=m=>{ if(m.p==='saitama'&&m.la>35.97)return'n'; if(m.p==='nagano'&&m.la>36.25&&m.lo>138.35)return'n'; return S.h50(m);};
S.bo67=m=>{ if(m.p==='chiba'&&m.lo<140.0&&m.la<35.62)return's'; return S.h50(m);};
// Kinki / Hokuriku layer on top of h50
const kk=(fn)=>m=>fn(m)||S.h50(m);
const R0=m=>(m.p==='osaka'||(m.p==='hyogo'&&m.lo>135.2&&m.la<34.85)||(m.p==='kyoto'&&m.la<34.95))?'r':null;
const R1=m=>(m.p==='osaka'||m.p==='shiga'||m.p==='nara'||(m.p==='kyoto'&&m.la<35.2)||(m.p==='wakayama'&&m.la>33.9)||(m.p==='hyogo'&&m.lo>134.9&&m.la<35.0))?'r':null;
const R2=m=>(m.p==='osaka'||(m.p==='kyoto'&&m.la<35.1)||(m.p==='hyogo'&&m.lo>135.2&&m.la<34.85)||(m.p==='shiga'&&m.lo>136.0&&m.la>35.3))?'r':null;
const R3=m=>(m.p==='osaka'||(m.p==='kyoto'&&m.la<34.98&&m.lo>135.65))?'r':null;
const R4=m=>m.p==='osaka'?'r':null;
const WAK=m=>(m.p==='fukui'&&m.lo<136.0&&m.la<35.7)||(m.p==='kyoto'&&m.la>35.25)?'n':null;
S.k03=kk(R0);
S.k06=kk(R1);
S.h08=kk(m=>R1(m)||(m.p==='toyama'?'n':null));
S.h09=kk(m=>R1(m)||(m.p==='toyama'||m.p==='ishikawa')?(R1(m)||'n'):null);
S.h11=kk(m=>R1(m)||(['toyama','ishikawa','fukui'].includes(m.p)?'n':null));
S.c67a=kk(m=>R2(m)||(m.p==='fukui'?'n':null)||(m.p==='kyoto'&&m.la>35.25?'n':null));
S.c67b=kk(m=>R2(m)||WAK(m));
S.k68=kk(m=>R3(m)||WAK(m));
S.k69=kk(m=>R4(m)||WAK(m));
S.k70=kk(m=>WAK(m));
S.e74=m=>S.h50(m);
const KF=[
 [1949.17,'base'],[1949.62,'base'],
 [1949.92,'d49'],[1950.17,'c50'],[1950.38,'e50'],[1950.46,'h50'],
 [1951.25,'h50'],[1951.55,'b51'],[1951.62,'h50'],[1965.20,'h50'],
 [1965.62,'p65a'],[1965.95,'p65b'],[1966.12,'h50'],
 [1966.20,'h50'],[1966.25,'k03'],[1966.45,'k06'],
 [1966.55,'k06'],[1966.65,'h08'],[1966.75,'h09'],[1966.88,'h11'],
 [1967.05,'h11'],[1967.25,'c67a'],[1967.45,'bo67'===1?'':'c67a'],[1967.60,'c67b'],[1967.75,'c67b'],
 [1968.50,'k68'],[1969.50,'k69'],[1970.12,'k69'],[1970.15,'k70'],[1973.5,'k70'],[1974.35,'e74']
].filter(k=>k[1]);
// Boso 1967 attempt sits over Kinki states: handle as flag layer
const bo=m=>(m.p==='chiba'&&m.lo<140.0&&m.la<35.62);
const stateAt=(name,m,boso)=>{ if(boso&&bo(m))return's'; return S[name](m); };
// 1967 Boso attempt: separate keyframes merged into kk states
const KF2=[];
for(const [t,s] of KF){ KF2.push([t,s,false]); if(Math.abs(t-1967.25)<1e-6){ KF2.push([1967.33,s,false]); KF2.push([1967.38,s,true]); KF2.push([1967.50,s,true]); } if(Math.abs(t-1967.60)<1e-6){} }
// insert boso revert: after the true frames, revert at 1967.58
let KFX=[]; for(const k of KF2) KFX.push(k);
KFX=KFX.filter(k=>true).sort((a,b)=>a[0]-b[0]);
// ensure revert exists
const lastTrue=KFX.map((k,i)=>k[2]?i:-1).filter(i=>i>=0).pop();
KFX.splice(lastTrue+1,0,[1967.58,KFX[lastTrue][1],false]);
// remove the original c67a frame at 1967.45 (duplicate of hold)
const frames=KFX.filter(k=>!(Math.abs(k[0]-1967.45)<1e-6));
const own=frames.map(([t,s,b])=>meta.map(m=>stateAt(s,m,b)));
const n=meta.length; const tl=meta.map((_,i)=>[]); const init=own[0].slice();
let flips=0;
for(let k=1;k<frames.length;k++){
  const ta=frames[k-1][0], tb=frames[k][0]; const prev=own[k-1], cur=own[k];
  const ch=[]; for(let i=0;i<n;i++) if(prev[i]!==cur[i]) ch.push(i);
  if(!ch.length) continue;
  const chs=new Set(ch);
  const dist=new Map(); const q=[];
  for(const i of ch){ for(const j of adj[i]){ if(!chs.has(j)&&prev[j]===cur[i]){ dist.set(i,0); q.push(i); break; } } }
  if(!q.length){ // seed from nearest by owner presence anywhere
    for(const i of ch){ for(const j of adj[i]){ if(prev[j]===cur[i]){dist.set(i,0);q.push(i);break;} } }
  }
  if(!q.length){ q.push(ch[0]); dist.set(ch[0],0); }
  for(let h=0;h<q.length;h++){ const i=q[h]; for(const j of adj[i]) if(chs.has(j)&&!dist.has(j)){dist.set(j,dist.get(i)+1);q.push(j);} }
  let md=0; for(const i of ch){ if(!dist.has(i)) dist.set(i,0); md=Math.max(md,dist.get(i)); }
  for(const i of ch){ const f=(dist.get(i)+((i*37)%10)/25)/(md+1); const t=ta+(tb-ta)*(0.04+0.9*Math.min(1,f)); tl[i].push([Math.round(t*1000)/1000,cur[i]]); flips++; }
}
for(const a of tl) a.sort((x,y)=>x[0]-y[0]);
console.error('flips',flips,'edges',edges.length);
const arcs=topo.arcs.map((_,ai)=>{const f=tj.feature(topo,{type:'LineString',arcs:[ai]});const o=owners.get(ai)?[...owners.get(ai)]:[];return {c:R(f.geometry.coordinates),a:o[0],b:o.length>1?o[1]:-1};});
fs.writeFileSync('war_geo.json', JSON.stringify({m:meta.map((m,i)=>({n:m.n,p:m.p,c:[m.lo,m.la],r:geoms[i].arcs,o:init[i],t:tl[i]})),a:arcs}));
