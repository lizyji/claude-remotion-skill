#!/usr/bin/env python3
"""Corta los B-rolls sueltos de un render, nombrados por toma (T#_B#_nombre.mp4).

Uso:  python3 scripts/exportar_brolls.py out/<slug>.mp4 reels/<slug>/brolls.json
brolls.json: [{"id": "T2_B2_logos", "start": 4.4, "end": 9.32, "panel": true}, ...]
  panel=true  → recorta solo la franja superior (alto "alto", 606 px por defecto)
  panel=false → cuadro completo 1080×1920 (tomas de pantalla de Manuel, cierre)
Salida: out/<slug>_brolls/
"""
import json, sys
from pathlib import Path
from comun import sh

video, plan = Path(sys.argv[1]), json.loads(Path(sys.argv[2]).read_text())
dst = video.with_name(video.stem + "_brolls")
dst.mkdir(exist_ok=True)
for b in plan:
    vf = f"crop=1080:{b.get('alto', 606)}:0:0" if b.get("panel") else "null"
    sh(["ffmpeg", "-y", "-v", "error", "-ss", str(b["start"]), "-to", str(b["end"]), "-i", str(video),
        "-vf", vf, "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-an", str(dst / f"{b['id']}.mp4")])
    print("→", dst / f"{b['id']}.mp4")
