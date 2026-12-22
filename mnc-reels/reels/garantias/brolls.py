#!/usr/bin/env python3
"""Exporta los B-rolls sueltos a out/brolls/: animaciones y stock (1080×600) + tomas de pantalla (1080×1920)."""
import json, subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parent; RAIZ = R.parent.parent; O = RAIZ / "out/brolls"; O.mkdir(parents=True, exist_ok=True)
bundle, chrome = sys.argv[1:3]
reel = json.loads((R / "reel.json").read_text())
PANT = [("T1_B0_tablero-gancho", 0, 5.3), ("T2_B4_excel-reclamos", 21.2, 33), ("T3_B6a_excel-lotes", 37.3, 44.4667), ("T3_B6b_columna-lote", 44.4667, 53.1), ("T3_B6c_proveedores", 53.1, 56.6),
        ("T4_B8_proyecto-prompt", 62.0667, 75.5667), ("T5_B9_reporte", 75.5667, 81), ("T5_B10_tablero-artifact", 81, 85.0667), ("T5_B11_compartir", 85.0667, 89.6)]
for n, a, b in PANT:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-t", str(round(b - a, 3)), "-i", str(RAIZ / "public" / reel["manuel"]), "-an", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", str(O / f"{n}.mp4")], check=True)
for e in reel["escenas"]:
    p = R / "work/props.json"; p.write_text(json.dumps({"escenas": [e]}))
    subprocess.run(["npx", "remotion", "render", bundle, "BRollFranja", str(O / f"{e['id']}.mp4"), f"--props={p}", "--codec=h264", "--crf=17", "--muted", "--log=error", f"--browser-executable={chrome}"], check=True, cwd=RAIZ)
print(len(list(O.glob("*.mp4"))))
