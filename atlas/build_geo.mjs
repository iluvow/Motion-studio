import {createRequire} from 'module';
import fs from 'fs';
const require = createRequire('/tmp/geo2/');
const shapefile = require('shapefile');
const tj = require('topojson-client');
const ts = require('topojson-server');
const tsi = require('topojson-simplify');
const [,, SHP, DBF, WORLD50, WORLD110, OUT, MINW] = process.argv;
const minW = parseFloat(MINW||'5e-8');
const src = await shapefile.open(SHP, DBF);
const EAST = new Set(['Sumida Ku','Koto Ku','Edogawa Ku','Katsushika Ku']);
const feats = [];
while (true) {
  const r = await src.read(); if (r.done) break;
  const p = r.value.properties;
  let unit = p.nam.replace(/ (Ken|To|Fu|Do)$/,'').toLowerCase().replace(' ','');
  if (p.nam === 'Tokyo To' && EAST.has(p.laa)) unit = 'east_tokyo';
  feats.push({type:'Feature', properties:{unit}, geometry:r.value.geometry});
}
function simplifyTopo(topo, w){ let t = tsi.presimplify(topo); return tsi.simplify(t, w); }
let topo = ts.topology({m:{type:'FeatureCollection',features:feats}}, 1e5);
topo = simplifyTopo(topo, minW);
const units = {};
for (const g of topo.objects.m.geometries) { (units[g.properties.unit] ||= []).push(g); }
const round = (c, d) => Array.isArray(c[0]) ? c.map(x=>round(x,d)) : [Math.round(c[0]*10**d)/10**d, Math.round(c[1]*10**d)/10**d];
const outU = Object.entries(units).map(([id,gs]) => { const m = tj.merge(topo, gs); return {id, g:{type:m.type, coordinates: round(m.coordinates,2)}}; });
const w110 = JSON.parse(fs.readFileSync(WORLD110)), w50 = JSON.parse(fs.readFileSync(WORLD50));
const detail = new Set(['156','643','496','158','408','410','704','608','418','116','764','104','458']);
const skip = new Set(['392']);
function countries(topoW, ids, inc){
  return topoW.objects.countries.geometries.filter(g=>{const id=String(g.id).padStart(3,'0'); return !skip.has(id) && (inc ? ids.has(id) : !ids.has(id));});
}
const A = countries(w110, detail, false);
const B = countries(w50, detail, true);
const world = [];
function addFeat(topoW, g){ const f = tj.feature(topoW, g); world.push({id:String(g.id).padStart(3,'0'), n:g.properties.name, g:{type:f.geometry.type, coordinates: round(f.geometry.coordinates,2)}}); }
A.forEach(g=>addFeat(w110,g));
let b50 = tsi.simplify(tsi.presimplify(w50), 2e-7);
B.forEach(g=>{ const gg = b50.objects.countries.geometries.find(x=>x.id===g.id && x.properties.name===g.properties.name); addFeat(b50, gg); });
// merge Koreas
const k = b50.objects.countries.geometries.filter(g=>['408','410'].includes(String(g.id)));
const km = tj.merge(b50, k);
const idx = world.findIndex(x=>x.id==='408'); world.splice(world.findIndex(x=>x.id==='410'),1);
world[world.findIndex(x=>x.id==='408')] = {id:'KOR', n:'Korea', g:{type:km.type, coordinates: round(km.coordinates,2)}};
const ER=JSON.parse(fs.readFileSync(new URL('./eras.json',import.meta.url)));
const lines=ER.eras.map(e=>{const st=u=>{if(e.x&&e.x[u])return e.x[u];for(const g in ER.groups)if(ER.groups[g].includes(u))return e.m[g];return '?';};
 const m=tj.mesh(topo, topo.objects.m, (a,b)=> a!==b && st(a.properties.unit)!==st(b.properties.unit));
 return {k:'l',id:e.id,g:{type:m.type,coordinates:round(m.coordinates,2)}};});
const recs = [...outU.map(u=>({k:'u',id:u.id,g:u.g})), ...world.map(w=>({k:'w',id:w.id,n:w.n,g:w.g})), ...lines];
fs.writeFileSync(OUT, '[\n'+recs.map(r=>JSON.stringify(r)).join(',\n')+'\n]');
console.log('units', outU.length, 'world', world.length, 'bytes', fs.statSync(OUT).size);
