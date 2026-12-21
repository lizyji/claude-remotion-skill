#!/usr/bin/env python3
"""Corta el panel superior (1080×600) del render final en los 15 B-rolls B1–B15."""
import json,re,subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
R=Path(__file__).resolve().parents[2]; r=json.loads((R/"reels/fde/reel.json").read_text()); W=r["palabras"]
e=re.findall(r'\{ desde: (\d+), id: "([^"]+)"',(R/"src/fde/Escenas.tsx").read_text())
ini=[0 if int(i)==0 else round((W[int(i)]["start"]-.06)*30) for i,_ in e]+[round(r["duracion"]*30)]
T={}
for k,(_,n) in enumerate(e): T[n]=(T.get(n,(ini[k],))[0],ini[k+1])
out=R/"out/fde/brolls"; out.mkdir(parents=True,exist_ok=True)
def f(x):
    n,(a,b)=x
    subprocess.run(["ffmpeg","-y","-v","error","-ss",f"{a/30:.4f}","-i",str(R/"out/fde/reel_final.mp4"),"-frames:v",str(b-a),"-an","-vf","crop=1080:564:0:0,pad=1080:564","-c:v","libx264","-crf","17","-preset","fast","-pix_fmt","yuv420p",str(out/f"{n}.mp4")],check=True)
with ThreadPoolExecutor(3) as p: list(p.map(f,T.items()))
for n,(a,b) in T.items(): print(f"{n}  {a/30:.1f}–{b/30:.1f}s")
