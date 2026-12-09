// Exporta cada B-roll de un reel como clip suelto: out/<slug>_brolls/<nombre>.mp4
// Panel: 1080×960. Golpes (texto, cierre): 1080×1920.
// Uso: node scripts/exportar_brolls.mjs reels/<slug>/reel.json
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const reel = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const outDir = path.resolve(`out/${reel.slug}_brolls`);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });

const trabajos = [
  ...reel.broll.map((b, i) => ({ id: "BRoll", nombre: b.nombre ?? `B${i + 1}`, props: { b } })),
  ...reel.golpes.map((g, i) => ({ id: "Golpe", nombre: g.nombre ?? `golpe${i + 1}`, props: { g, palabras: reel.palabras, offset: g.start } })),
];
for (const t of trabajos) {
  const inputProps = { reel, ...t.props };
  const composition = await selectComposition({ serveUrl, id: t.id, inputProps });
  const outputLocation = path.join(outDir, `${t.nombre}.mp4`);
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, outputLocation, inputProps, muted: true, concurrency: 3 });
  console.log("→", path.relative(process.cwd(), outputLocation));
}
