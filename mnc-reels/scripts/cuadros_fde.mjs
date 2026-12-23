// Cuadros fijos de FDE para revisar sin renderizar todo: node scripts/cuadros_fde.mjs <dir> <escala> t1 t2 ...
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill, openBrowser } from "@remotion/renderer";
import path from "path";
const [dir, esc, ...ts] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const b = await openBrowser("chrome", { browserExecutable: process.env.CHROME });
const composition = await selectComposition({ serveUrl, id: "FDE", puppeteerInstance: b, browserExecutable: process.env.CHROME });
const cola = ts.map(Number);
await Promise.all([0, 1, 2, 3].map(async () => {
  for (let t; (t = cola.shift()) !== undefined; )
    await renderStill({ serveUrl, composition, frame: Math.min(composition.durationInFrames - 1, Math.round(t * 30)), output: `${dir}/${t.toFixed(2).padStart(6, "0")}.png`, scale: Number(esc), puppeteerInstance: b, browserExecutable: process.env.CHROME });
}));
await b.close({ silent: true });
