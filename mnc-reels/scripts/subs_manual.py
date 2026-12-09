#!/usr/bin/env python3
"""Arma los subtítulos a mano desde reels/<slug>/subs.txt (una línea = un bloque; [palabra] = naranja).
Empata cada palabra con reel.json → palabras, en orden. Uso: python3 scripts/subs_manual.py <slug>"""
import re, sys
from comun import RAIZ, escribir, leer, norm

slug = sys.argv[1]
reel_p = RAIZ / "reels" / slug / "reel.json"
reel = leer(reel_p)
pal = reel["palabras"]
lineas = [l.strip() for l in (RAIZ / "reels" / slug / "subs.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
subs, i = [], 0
for l in lineas:
    toks = re.findall(r"\[[^\]]+\]|[^\s\[\]]+", l)
    words = []
    for tk in toks:
        key = tk.startswith("[")
        txt = tk.strip("[]")
        # pega puntuación que quedó fuera del corchete
        if not key and words and re.fullmatch(r"[.,;:?!]+", txt):
            words[-1]["w"] += txt
            continue
        if norm(pal[i]["w"]) != norm(txt):
            sys.exit(f"No empata: '{txt}' vs '{pal[i]['w']}' (palabra {i})")
        w = {"w": txt, "start": pal[i]["start"], "end": pal[i]["end"]}
        if key:
            w["key"] = True
        words.append(w)
        i += 1
    subs.append({"start": words[0]["start"], "end": words[-1]["end"], "words": words})
if i != len(pal):
    sys.exit(f"Sobran palabras sin subtítulo desde la {i}: {pal[i]['w']}")
for a, b in zip(subs, subs[1:]):
    a["end"] = round(b["start"] if b["start"] - a["end"] < 0.6 else a["end"] + 0.3, 3)
subs[-1]["end"] = round(subs[-1]["end"] + 0.3, 3)
for s in subs:
    for w in s["words"]:
        w.pop("end", None)
        # sin puntuación final en pantalla (estilo MNC), salvo en medio
        w["w"] = w["w"].rstrip(".,;:")
reel["subs"] = subs
escribir(reel_p, reel)
print(f"{len(subs)} bloques; máx {max(len(' '.join(w['w'] for w in s['words'])) for s in subs)} caracteres")
