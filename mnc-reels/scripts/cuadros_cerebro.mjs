// Cuadros sueltos en paralelo: node scripts/cuadros_cerebro.mjs <Comp> <salida> <escala> t1 t2 …
import {bundle} from "@remotion/bundler"; import {renderStill,selectComposition,openBrowser} from "@remotion/renderer"; import fs from "fs";
const [comp,out,esc,...ts]=process.argv.slice(2); fs.mkdirSync(out,{recursive:true});
const exe=process.env.CHROME; const serveUrl=await bundle({entryPoint:"src/index.ts"});
const b=await openBrowser("chrome",{browserExecutable:exe}); const composition=await selectComposition({serveUrl,id:comp,puppeteerInstance:b,browserExecutable:exe});
const q=ts.map((t,i)=>[+t,i]); await Promise.all([0,1,2].map(async()=>{while(q.length){const [t,i]=q.shift();await renderStill({serveUrl,composition,puppeteerInstance:b,browserExecutable:exe,frame:Math.min(composition.durationInFrames-1,Math.round(t*30)),scale:+esc,imageFormat:"jpeg",output:`${out}/${String(i).padStart(3,"0")}.jpg`})}}));
await b.close({silent:true}); process.exit(0);
