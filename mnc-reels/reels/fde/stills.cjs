// Cuadros de revisión del panel: node reels/fde/stills.cjs [filtro] [salida]
const path=require('path');const R=path.resolve(__dirname,'../..');
const {bundle}=require(R+'/node_modules/@remotion/bundler');const {selectComposition,renderStill,openBrowser}=require(R+'/node_modules/@remotion/renderer');
const fs=require('fs');const D=require('./escenas.json');const {execSync}=require('child_process');
(async()=>{const exe=execSync("find /opt/pw-browsers/ -name chrome-headless-shell -type f | head -1").toString().trim();
const s=await bundle({entryPoint:R+'/src/index.ts'});const out=process.argv[3]||'/tmp/stills';fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const br=await openBrowser('chrome',{browserExecutable:exe});const c=await selectComposition({serveUrl:s,id:'FdePanel',puppeteerInstance:br});
const re=new RegExp(process.argv[2]||'.');const q=[];D.escenas.forEach((e,i)=>{if(!re.test(e.id))return;const L=e.end-e.start;(e.tipo==='stock'?[.6]:[.45,.93]).forEach(k=>q.push([i,k,Math.floor((e.start+L*k)*30)]))});
const w=async()=>{while(q.length){const [i,k,f]=q.shift();await renderStill({composition:c,serveUrl:s,frame:f,output:`${out}/${String(i).padStart(2,'0')}_${k*100|0}.jpg`,imageFormat:'jpeg',scale:.5,puppeteerInstance:br})}};
await Promise.all([w(),w(),w(),w()]);await br.close({silent:true});console.log('ok')})()
