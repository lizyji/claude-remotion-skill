import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
const props = JSON.parse(fs.readFileSync(process.argv[2]));
const frames = process.argv[3].trim().split(/\s+/).map(Number);
const comp = process.argv[4] || 'Reel';
const serveUrl = await bundle({entryPoint: process.cwd()+'/src/index.ts'});
const composition = await selectComposition({serveUrl, id: comp, inputProps: props});
for (const f of frames) {
  await renderStill({serveUrl, composition, frame: f, output: `${process.env.OUTDIR||"out/stills"}/${comp}_${String(f).padStart(4,'0')}.png`, inputProps: props, scale: comp==='Reel'?0.5:1});
  console.log('ok', f);
}
