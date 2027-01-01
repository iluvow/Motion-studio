// node r.js page w n fps outdir [times]   (E=길이 env, DSF=배율 env)
const {chromium}=require('playwright'),fs=require('fs');const[,,pg,w,n,fps,out,ts]=process.argv,E=+process.env.E;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:+(process.env.DSF||1)});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/'+pg);await p.waitForSelector('body[data-ready="1"]',{state:'attached',timeout:45000});fs.mkdirSync(out,{recursive:true});
if(ts){for(const t of ts.split(',')){await p.evaluate(t=>step(t),+t);await p.screenshot({path:`${out}/t${t}.png`})}}
else for(let f=+w;f<Math.round(E*fps);f+=+n){const q=`${out}/f${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(q)&&fs.statSync(q).size>999)continue;await p.evaluate(t=>step(t),f/fps);await p.screenshot({path:q,type:'jpeg',quality:97})}
await b.close()})();
