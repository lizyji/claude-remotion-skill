#!/usr/bin/env python3
"""Arma broll, golpes, sfx, subtítulos y portada del reel American Airlines sobre reel.json
(tiempos del video ya recortado). Re-ejecutable después de scripts/preparar.py."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "scripts"))
from comun import norm

P = Path(__file__).with_name("reel.json")
r = json.loads(P.read_text())
# palabras fusionadas por las correcciones ("implementar IA") → una por token
W = []
for p in r["palabras"]:
    partes = p["w"].split()
    d = (p["end"] - p["start"]) / len(partes)
    W += [{**p, "w": w, "start": round(p["start"] + k * d, 3), "end": round(p["start"] + (k + 1) * d, 3)} for k, w in enumerate(partes)]
r["palabras"] = W

def at(texto, desde=0.0):
    """inicio de la primera palabra que empata con texto a partir de 'desde'"""
    for p in W:
        if p["start"] >= desde - 0.01 and norm(p["w"]) == norm(texto):
            return p["start"]
    raise SystemExit(f"no encontré {texto!r} después de {desde}")

L = "reels/american-airlines/"
BRIT = "Fuente: Britannica, 2024 · britannica.com"
WIKI = "Fuente: Wikipedia (Robert Crandall) · wikipedia.org"

t_anios = at("En", 4.9)
t_robert = at("Robert")
t_revis = at("Revisó")
t_una = at("Una", 15)
t_voló = at("Y", 22.7)
t_crand2 = at("Crandall", 24)
t_hoy = at("Hoy")
t_tal = at("Tal")
t_en_neg = at("En", 33)
t_son = at("Son")
t_busca = at("Busca")
t_cierre = at("Y", 43)
FIN = round(W[-1]["end"] + 1.4, 2)

rel = lambda w, base, desde=None: round(at(w, desde if desde is not None else base) - base, 2)

broll = [
    {"id": "T1_B1_aceituna_40mil", "tipo": "anim", "nombre": "gancho", "start": 0.0, "end": t_anios,
     "props": {"logo": L + "logo_aa.svg", "tOliva": rel("aceituna", 0), "tCifra": rel("40", 0) - 0.05}, "fuente": BRIT},
    {"id": "T2_B2_american_anios80", "tipo": "anim", "nombre": "anios80", "start": t_anios, "end": t_robert - 0.05,
     "props": {"logo": L + "logo_aa.svg"}},
    {"id": "T2_B2b_robert_crandall", "tipo": "anim", "nombre": "crandall", "start": t_robert - 0.05, "end": t_revis,
     "props": {"tObsesion": rel("costos", t_robert - 0.05)}, "fuente": WIKI},
    {"id": "T2_B3_ensalada", "tipo": "anim", "nombre": "ensalada", "start": t_revis, "end": t_una,
     "props": {"items": ["Lechuga", "Jitomate", "Pepino", "1 aceituna"],
               "tItems": [rel("comida", t_revis), rel("ingrediente", t_revis), rel("por", t_revis), rel("ingrediente", t_revis, at("por", t_revis))],
               "tQuitar": rel("quitar", t_revis)}},
    {"id": "T3_B4_multiplicacion", "tipo": "anim", "nombre": "multiplicacion", "start": t_una, "end": t_voló,
     "props": {"pasos": [{"txt": "1 aceituna", "t": 0.1}, {"txt": "ensaladas", "t": rel("ensalada", t_una)},
                         {"txt": "vuelos", "t": rel("vuelo", t_una)}, {"txt": "365 días", "t": rel("día", t_una)}],
               "tTotal": rel("40", t_una) - 0.05}, "fuente": BRIT},
    {"id": "T4_B6a_lista_a_mano", "tipo": "anim", "nombre": "listaCostos", "start": t_crand2 - 0.05, "end": t_hoy, "props": {"modo": "mano"}},
    {"id": "T4_B6b_lista_con_ia", "tipo": "anim", "nombre": "listaCostos", "start": t_hoy, "end": t_tal, "props": {"modo": "ia"}},
    {"id": "T4_B6c_cual_es_tu_aceituna", "tipo": "anim", "nombre": "listaCostos", "start": t_tal, "end": t_en_neg,
     "props": {"modo": "pregunta", "tPregunta": rel("¿Cuál", t_tal)}},
    {"id": "T5_B7_tres_aceitunas", "tipo": "anim", "nombre": "tresAceitunas", "start": t_en_neg, "end": t_son,
     "props": {"etiquetas": ["empaque de más", "suscripción sin usar", "envío urgente"],
               "tEtiquetas": [rel("empaque", t_en_neg), rel("suscripción", t_en_neg), rel("envío", t_en_neg)]}},
    {"id": "T5_B10_prompt_claude_planB", "tipo": "anim", "nombre": "promptClaude", "start": t_son, "end": t_busca - 0.05,
     "props": {"logo": L + "logo_claude.svg",
               "prompt": "Te adjunto mi lista de costos. ¿Cuál es mi aceituna? Dime los 5 gastos chiquitos que más se repiten y cuánto suman al año."}},
]
golpes = [
    {"id": "T4_B5_me_volo_la_cabeza", "tipo": "frase", "start": t_voló, "end": t_crand2 - 0.05, "arriba": "Esto me voló", "abajo": "la cabeza"},
    {"id": "T6_B8_busca_tu_aceituna", "tipo": "frase", "start": t_busca - 0.05, "end": t_cierre - 0.03, "arriba": "Busca tu", "abajo": "aceituna", "icono": "aceituna"},
    {"id": "T6_B9_frase_cierre", "tipo": "cierre", "start": t_cierre - 0.03, "end": FIN},
]

# SFX: whoosh solo 3 veces, repartidos (inicio de la historia, "me voló la cabeza", "busca tu aceituna")
sfx = [{"t": round(t_anios - 0.1, 2), "s": "whoosh"}, {"t": round(t_voló - 0.1, 2), "s": "whoosh"}, {"t": round(t_busca - 0.15, 2), "s": "whoosh"}]
b1 = broll[0]["props"]; sfx += [{"t": b1["tOliva"], "s": "pop"}, {"t": b1["tCifra"] + 0.9, "s": "tick"}]
b = broll[3]; sfx += [{"t": round(b["start"] + x, 2), "s": "pop"} for x in b["props"]["tItems"]] + [{"t": round(b["start"] + b["props"]["tQuitar"], 2), "s": "click"}]
b = broll[4]; sfx += [{"t": round(b["start"] + p["t"], 2), "s": "pop"} for p in b["props"]["pasos"]] + [{"t": round(b["start"] + b["props"]["tTotal"] + 0.8, 2), "s": "tick"}]
b = broll[7]; sfx += [{"t": round(b["start"] + 0.3, 2), "s": "click"}, {"t": round(b["start"] + b["props"]["tPregunta"], 2), "s": "pop"}]
b = broll[8]; sfx += [{"t": round(b["start"] + x, 2), "s": "pop"} for x in b["props"]["tEtiquetas"]]
b = broll[2]; sfx += [{"t": round(b["start"] + 0.1, 2), "s": "pop"}]

# Subtítulos: bloques por frase natural (≤5 palabras / 24 car.), según el audio.
GRUPOS = [
    "American Airlines quitó", "una aceituna", "de cada ensalada", "y se ahorró 40 mil", "dólares al año.",
    "En los años 80,", "el que dirigía", "la aerolínea,", "Robert Crandall,", "se obsesionó", "con los costos.",
    "Revisó hasta la comida", "ingrediente por ingrediente.", "Y decidió quitar", "una aceituna", "de las ensaladas", "de primera clase.",
    "Una aceituna no es nada,", "pero multiplícala", "por cada ensalada", "de cada vuelo,", "cada día,", "de todo el año.",
    "Y te da unos", "40 mil dólares.",
    "Y a mí,", "esto es lo que me", "voló la cabeza.",
    "Crandall lo encontró", "a mano,", "revisando", "línea por línea.", "Hoy, eso lo haría", "la IA en minutos.",
    "Tal cual,", "le pasas tu lista", "de costos", "y le preguntas", "¿Cuál es mi aceituna?",
    "En tu negocio", "hay aceitunas.", "El empaque de más,", "la suscripción", "que nadie usa,", "el envío urgente", "que se volvió costumbre.",
    "Son chiquitas", "una por una,", "enormes al año.",
    "Busca tu aceituna esta semana.",
    "Y si todavía no sabes cómo implementar IA en tu negocio, esta cuenta es para ti.",
]
CLAVE = {"aceituna", "40", "ensalada", "80", "Crandall", "costos", "ingrediente", "quitar", "primera", "nada", "multiplícala",
         "vuelo", "día", "año", "mano", "línea", "IA", "lista", "preguntas", "aceituna?", "negocio", "aceitunas", "empaque",
         "suscripción", "nadie", "urgente", "costumbre", "chiquitas", "enormes", "dólares", "ahorró", "dirigía", "aerolínea", "Robert", "comida", "ensaladas", "clase"}
limpia = lambda w: re.sub(r"[.,;:]+$", "", w)
subs, i = [], 0
for g in GRUPOS:
    n = len(g.split())
    ws = W[i:i + n]
    assert [norm(x["w"]) for x in ws] == [norm(x) for x in g.split()], (g, [x["w"] for x in ws])
    i += n
    keys, ks = 0, []
    for x in ws:
        k = limpia(x["w"]) in CLAVE and keys < (2 if n >= 4 else 1)
        keys += k
        ks.append({"w": limpia(x["w"]), "start": x["start"], **({"key": True} if k else {})})
    subs.append({"start": ws[0]["start"], "end": ws[-1]["end"], "words": ks})
assert i == len(W), (i, len(W))
for j, s in enumerate(subs):
    sig = subs[j + 1]["start"] if j + 1 < len(subs) else None
    s["end"] = round(sig if sig is not None and sig - s["end"] < 0.6 else s["end"] + 0.25, 3)

r.update({"broll": broll, "golpes": golpes, "sfx": sfx, "subs": subs, "whooshAuto": False, "duracion": FIN,
          "caraYFuente": 0.53, "portada": {"cuadro": 0}})
r.pop("musica", None)
P.write_text(json.dumps(r, ensure_ascii=False, indent=1))
for x in broll + golpes:
    print(f'{x["start"]:6.2f}–{x["end"]:6.2f}  {x["id"]}')
print("duración", FIN, "| whoosh en", [s["t"] for s in sfx if s["s"] == "whoosh"])
