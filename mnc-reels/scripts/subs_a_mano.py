#!/usr/bin/env python3
"""Subtítulos cortados a mano: una línea por bloque, *palabra = naranja. Valida contra el audio.

Uso:  python3 scripts/subs_a_mano.py <slug>     (lee reels/<slug>/subs.txt, escribe reel.json)
"""
import sys
from comun import RAIZ, escribir, leer, norm
from bloques import MAX_CAR, limpiar

d = RAIZ / "reels" / sys.argv[1]
r = leer(d / "reel.json")
pal, subs, i = r["palabras"], [], 0
for linea in (d / "subs.txt").read_text(encoding="utf-8").split("\n"):
    toks = linea.split()
    if not toks:
        continue
    if len(linea.replace("*", "")) > MAX_CAR:
        print("AVISO, línea larga:", linea)
    ws = []
    for t in toks:
        p = pal[i]
        if norm(t) != norm(p["w"]):
            sys.exit(f"No coincide con el audio en la palabra {i}: '{t}' vs '{p['w']}' ({p['start']} s)")
        ws.append({"w": limpiar(t.lstrip("*")), "start": p["start"], **({"key": True} if t[0] == "*" else {})})
        i += 1
    subs.append({"start": ws[0]["start"], "end": pal[i - 1]["end"] + 0.25, "words": ws})
if i != len(pal):
    sys.exit(f"Faltan {len(pal) - i} palabras")
for a, b in zip(subs, subs[1:]):
    if b["start"] - a["end"] < 0.35:
        a["end"] = b["start"]
r["subs"] = subs
escribir(d / "reel.json", r)
print(len(subs), "bloques")
