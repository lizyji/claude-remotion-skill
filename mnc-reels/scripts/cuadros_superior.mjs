// Cuadros fijos del formato "franja superior": node scripts/cuadros_superior.mjs <props.json> <salida/> [t1,t2,...]
// Sin tiempos: un cuadro cerca del final de cada clip del panel.
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill, openBrowser } from "@remotion/renderer";
import fs from "fs";
import path from "path";
const [props, out, ts] = process.argv.slice(2);
const inputProps = JSON.parse(fs.readFileSync(props, "utf8"));
const exe = process.env.CHROME || undefined;
const S = inputProps.superior;
const T = ts ? ts.split(",").map((t) => [t, +t]) : S.panel.map((c, i) => [`${String(i).padStart(2, "0")}_${c.id}`, c.end - 0.15]);
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable: exe });
const composition = await selectComposition({ serveUrl, id: "ReelSuperior", inputProps, puppeteerInstance, browserExecutable: exe });
let k = 0;
await Promise.all([0, 1, 2].map(async () => {
  while (k < T.length) {
    const [n, t] = T[k++];
    await renderStill({ composition, serveUrl, inputProps, frame: Math.min(composition.durationInFrames - 1, Math.round(t * 30)), output: path.join(out, `${n}.jpeg`), imageFormat: "jpeg", scale: 0.5, puppeteerInstance, browserExecutable: exe });
  }
}));
await puppeteerInstance.close({ silent: true });
