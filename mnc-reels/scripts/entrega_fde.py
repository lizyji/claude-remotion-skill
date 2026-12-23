#!/usr/bin/env python3
"""Corta out/panel.mp4 en los 12 B-rolls (B1–B12) nombrados por toma. Uso: python3 scripts/entrega_fde.py"""
import re
from concurrent.futures import ThreadPoolExecutor
from comun import RAIZ, leer, sh
NOMBRES = dict(B1="T1_B1_empresa_tradicional", B2="T1_B2_lleva_la_ia", B3="T1_B3_alguien_de_fuera", B4="T2_B4_vacantes_fde", B5="T2_B5_dos_patas", B6="T3_B6_paso1_claude",
               B7="T3_B7_casos_de_uso", B8="T3_B8_en_semanas", B9="T4_B9_aliado", B10="T4_B10_dueno_del_proyecto", B11="T5_B11_crecer_desde_adentro", B12="T5_B12_dudas")
r = leer(RAIZ / "reels/fde/reel.json")
ini = {}
for b, i in re.findall(r'\{ id: "(B\d+)", i: (\d+)', (RAIZ / "src/fde/escenas.tsx").read_text()):
    ini.setdefault(b, round(r["palabras"][int(i)]["start"] * 30))
ini["B1"] = 0
ks = list(ini); fin = [ini[k] for k in ks[1:]] + [round(r["duracion"] * 30)]
d = RAIZ / "out/broll"; d.mkdir(parents=True, exist_ok=True)
def corta(x):
    k, b = x
    sh(["ffmpeg", "-y", "-v", "error", "-i", str(RAIZ / "out/panel.mp4"), "-vf", f"trim=start_frame={ini[k]}:end_frame={b},setpts=PTS-STARTPTS", "-an", "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-pix_fmt", "yuv420p", str(d / f"{NOMBRES[k]}.mp4")])
with ThreadPoolExecutor(3) as e:
    list(e.map(corta, zip(ks, fin)))
print(*sorted(p.name for p in d.iterdir()), sep="\n")
