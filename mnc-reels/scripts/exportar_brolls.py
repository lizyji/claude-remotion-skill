#!/usr/bin/env python3
"""Corta los B-rolls sueltos (nombrados por toma) a partir del render del panel.

Uso:
  npx remotion render src/index.ts Panel out/<slug>_panel.mp4 --muted --props=reels/<slug>/props.json
  python3 scripts/exportar_brolls.py <slug>

Cada B-roll con "id" en reel.json → out/<slug>_brolls/<id>.mp4 (1080×960).
Los golpes a pantalla completa (cta) se cortan del render final (1080×1920) como <slug>_brolls/<id>.mp4
si traen "id"; si no, como T?_golpe_<tipo>.mp4.
"""
import sys
from pathlib import Path
from comun import RAIZ, leer, sh

slug = sys.argv[1]
reel = leer(RAIZ / "reels" / slug / "reel.json")
out = RAIZ / "out" / f"{slug}_brolls"
out.mkdir(parents=True, exist_ok=True)
panel = RAIZ / "out" / f"{slug}_panel.mp4"
final = RAIZ / "out" / f"{slug}.mp4"


def cortar(src, a, b, dst):
    sh(["ffmpeg", "-y", "-v", "error", "-ss", f"{a:.3f}", "-i", str(src), "-t", f"{b - a:.3f}", "-an",
        "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-pix_fmt", "yuv420p", str(dst)])
    print(f"→ {dst.relative_to(RAIZ)}  ({b - a:.1f} s)")


for b in reel["broll"]:
    if b.get("id"):
        cortar(panel, b["start"], b["end"], out / f"{b['id']}.mp4")
for g in reel["golpes"]:
    cortar(final, g["start"], g["end"], out / f"{g.get('id') or 'golpe_' + g['tipo']}.mp4")
