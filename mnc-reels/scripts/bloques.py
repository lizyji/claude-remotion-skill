#!/usr/bin/env python3
"""Agrupa palabras en bloques de subtítulos MNC.

Reglas: máx. 5 palabras / 24 caracteres, corte por frase natural (puntuación o pausa),
ninguna línea termina en artículo, preposición o conjunción, 1 palabra clave (naranja)
por bloque. La palabra clave es una sugerencia: revísala en reel.json ("key": true).

Uso suelto:  python3 scripts/bloques.py reels/<slug>/reel.json   (re-genera "subs")
"""
import os, re, sys
from pathlib import Path
from comun import escribir, leer, norm

# MNC_MAX_CAR permite bloques más cortos (p. ej. subtítulos a una sola línea)
MAX_PAL, MAX_CAR, PAUSA = 5, int(os.environ.get("MNC_MAX_CAR", 24)), 0.45
NO_FINAL = set("el la los las lo un una unos unas de del a al en con por para sin sobre entre hasta desde hacia y e o u ni que mi mis tu tus su sus se me te le les nos como pero si muy más mas tan cada este esta estos estas ese esa".split())
CLAVES = {"ia", "claude", "airtable", "make", "chatgpt", "grok", "bot", "gratis", "automatizar", "automatice", "automatizacion", "dinero", "clientes", "jugada", "negocio"}


def limpiar(w):
    return re.sub(r"[.,;:]+$", "", w)


def elegir_clave(ws):
    for w in ws:  # números, %, $
        if re.search(r"\d", w["w"]):
            return w
    for w in ws:
        if norm(w["w"]) in CLAVES:
            return w
    largas = [w for w in ws if len(norm(w["w"])) >= 6 and norm(w["w"]) not in NO_FINAL]
    return max(largas, key=lambda w: len(w["w"])) if largas else None


def costo(g, sig):
    """Costo de un bloque: penaliza cortes feos (artículo al final, palabra suelta, puntuación en medio)."""
    texto = " ".join(limpiar(x["w"]) for x in g)
    if len(g) > 1 and (len(" ".join(x["w"] for x in g).split()) > MAX_PAL or len(texto) > MAX_CAR):
        return 1e6
    c = 3 + abs(len(texto) - 17) * 0.12
    if sig is not None and norm(g[-1]["w"]) in NO_FINAL and not re.search(r"[.,;:?!]$", g[-1]["w"]):
        c += 7
    if len(texto) < 7:
        c += 4
    if g[-1]["end"] - g[0]["start"] < 0.45:
        c += 2
    for x, y in zip(g, g[1:]):
        if re.search(r"[.?!;:]$", x["w"]):
            c += 12
        elif x["w"].endswith(","):
            c += 4
        if y["start"] - x["end"] > PAUSA:
            c += 8
    if re.search(r"[.,;:?!]$", g[-1]["w"]):
        c -= 2
    return c


def bloques(palabras):
    # programación dinámica: la mejor partición completa, no la primera que cabe
    n = len(palabras)
    mejor, de = [0.0] + [float("inf")] * n, [0] * (n + 1)
    for j in range(1, n + 1):
        for i in range(max(0, j - MAX_PAL), j):
            c = mejor[i] + costo(palabras[i:j], palabras[j] if j < n else None)
            if c < mejor[j]:
                mejor[j], de[j] = c, i
    grupos, j = [], n
    while j:
        grupos.insert(0, palabras[de[j]:j])
        j = de[j]

    subs = []
    for j, g in enumerate(grupos):
        clave = elegir_clave(g)
        sig = grupos[j + 1][0]["start"] if j + 1 < len(grupos) else None
        fin = g[-1]["end"] + 0.25
        if sig is not None and sig - g[-1]["end"] < 0.6:
            fin = sig
        subs.append({
            "start": round(g[0]["start"], 3),
            "end": round(fin, 3),
            "words": [{"w": limpiar(w["w"]), "start": w["start"], **({"key": True} if w is clave else {})} for w in g],
        })
    return subs


if __name__ == "__main__":
    p = Path(sys.argv[1])
    r = leer(p)
    r["subs"] = bloques(r["palabras"])
    escribir(p, r)
    for s in r["subs"]:
        print(f'{s["start"]:6.2f}  ' + " ".join(("*" + w["w"] + "*") if w.get("key") else w["w"] for w in s["words"]))
