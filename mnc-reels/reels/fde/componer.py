#!/usr/bin/env python3
"""panel (0-600 px) + Manuel sin zoom (bajado 40 px) + subtítulos + SFX + tarjeta final. Uso: python3 reels/fde/componer.py"""
import json, subprocess
from pathlib import Path
R = Path(__file__).resolve().parents[2]; D = R/"reels/fde"; O = R/"out/fde"
E = json.load(open(D/"escenas.json")); FIN = E["duracion"]; TOT = FIN + E["cierre"]
VOL = dict(whoosh=.5, pop=.28, tick=.45)
inp = ["-i", R/"public/reels/fde/manuel.mp4", "-i", O/"panel.mp4", "-i", O/"cierre.mp4"]
kinds = sorted({s for _, s in E["sfx"]})
for k in kinds: inp += ["-i", R/f"public/sfx/{k}.wav"]
fc = ["[0:v]crop=1080:1880:0:0,pad=1080:1920:0:40,setsar=1,fps=30[m]",
      # fundido corto del panel hacia Manuel (últimos 26 px), sin línea dura
      "color=c=white:s=1080x600:r=30,format=gray,geq=lum='if(lt(Y,574),255,255*(600-Y)/26)',trim=end_frame=1,loop=-1:1[mk]",
      "[1:v]fps=30,format=yuva420p[p0];[p0][mk]alphamerge[p]",
      f"[m][p]overlay=0:0:eof_action=repeat:shortest=0,trim=0:{FIN},ass={D/'subs.ass'}:fontsdir={R/'public/fonts'},format=yuv420p,setpts=PTS-STARTPTS[a]",
      "[2:v]fps=30,format=yuv420p,setsar=1[c];[a][c]concat=n=2:v=1:a=0[v]"]
mixs = ["[voz]"]; fc.append(f"[0:a]apad,atrim=0:{TOT}[voz]")
for i, k in enumerate(kinds):
    ts = [t for t, s in E["sfx"] if s == k]
    fc.append(f"[{3+i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={VOL[k]},asplit={len(ts)}" + "".join(f"[{k}{j}]" for j in range(len(ts))))
    for j, t in enumerate(ts):
        fc.append(f"[{k}{j}]adelay={int(t*1000)}:all=1[{k}d{j}]"); mixs.append(f"[{k}d{j}]")
fc.append("".join(mixs) + f"amix=inputs={len(mixs)}:normalize=0:duration=first,alimiter=limit=0.89:level=false[au]")
subprocess.run(["ffmpeg","-v","error","-y",*map(str,inp),"-filter_complex",";".join(fc),"-map","[v]","-map","[au]","-t",str(TOT),"-r","30",
  "-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-c:a","aac","-b:a","256k","-ar","48000","-movflags","+faststart",str(O/"fde_reel_final.mp4")], check=True)
