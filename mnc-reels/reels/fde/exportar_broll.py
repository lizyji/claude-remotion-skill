#!/usr/bin/env python3
"""Corta out/fde_panel.mp4 en B-rolls sueltos (1080×600) y saca B12 del video de Manuel."""
import json, shutil, subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
R = Path(__file__).resolve().parents[2]; d = json.loads((R / "reels/fde/reel.json").read_text()); out = R / "out/broll"
shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True)
def corta(a):
    src, s, e, n = a
    f0, f1 = round(s * 30), round(e * 30)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(R / src), "-vf", f"trim=start_frame={f0}:end_frame={f1},setpts=PTS-STARTPTS", "-an", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", str(out / f"{n}.mp4")], check=True)
J = [("out/fde_panel.mp4", c["start"], c["end"], c["b"]) for c in d["clips"]] + [("public/reels/fde/manuel.mp4", *d["pantalla"], "T5_B12_google_noticias")]
with ThreadPoolExecutor(4) as x: list(x.map(corta, J))
print(len(J), "clips en", out)
