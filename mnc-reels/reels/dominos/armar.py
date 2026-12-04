#!/usr/bin/env python3
"""Arma reels/dominos/reel.json: subtítulos, B-rolls, golpes, SFX y portada,
anclados a las palabras EXACTAS de Manuel (tiempos del video ya recortado).

Uso:  python3 reels/dominos/armar.py
"""
import json, re, unicodedata
from pathlib import Path

R = Path(__file__).with_name("reel.json")
reel = json.loads(R.read_text())
P = reel["palabras"]


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9%]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


TOK = [norm(p["w"]) for p in P]


def idx(frase, desde=0.0):
    """Índice de la primera palabra de `frase` (secuencia exacta) a partir de `desde` s."""
    q = [norm(x) for x in frase.split()]
    for i in range(len(TOK) - len(q) + 1):
        if P[i]["start"] >= desde - 0.05 and TOK[i:i + len(q)] == q:
            return i
    raise SystemExit(f"No encontré: {frase!r} desde {desde}")


def t(frase, desde=0.0):
    return round(P[idx(frase, desde)]["start"], 3)


def fin(frase, desde=0.0):
    i = idx(frase, desde) + len(frase.split()) - 1
    return round(P[i]["end"], 3)


# ---------- subtítulos (siguen el audio; * = palabra clave en naranja) ----------
BLOQUES = """
Domino's* le puso | una cámara con IA* | a cada pizza* | antes de salir | y en un mes | su calificación* | de calidad | subió un 15%*
Todos hemos recibido | esa pizza* | con todo el queso* | de un lado, | sin la mitad* | de los ingredientes, | chueca* | y en cuanto te llega | ya es tarde,* | el cliente ya se enojó.*
En Australia* | y Nueva Zelanda* | Domino's puso | un sistema* que revisa | cada pizza | antes de que salga,* | los ingredientes,* | cómo están repartidos* | y el tamaño* | contra cómo debería* | de verse. | Y si no pasa,* | se vuelve a hacer* | y además al cliente | le llega la foto* | de su pizza.
Y a mí esto | es lo que me voló | la cabeza,* | no le dijeron a nadie, | fíjate más,* | pusieron un revisor* | que nunca se cansa* | justo antes | de la puerta.* | Y en el primer mes* | la calidad subió un 15%.*
¿Qué sale | de tu negocio* | sin que nadie | lo revise?* | ¿Una cotización* | con el precio mal?* | ¿Un pedido incompleto?* | ¿Una factura* | con el RFC equivocado?*
Hoy hay muchas formas | de poder subir | nuestros estándares* | de calidad* | sin que tome | mucho esfuerzo.*
"""
frases = [b.strip() for linea in BLOQUES.strip().splitlines() for b in linea.split("|") if b.strip()]
subs, j = [], 0
for f in frases:
    ws = f.split()
    words = []
    for w in ws:
        key = w.endswith("*")
        w = w.rstrip("*")
        assert norm(w) == TOK[j], (w, P[j]["w"], j)
        words.append({"w": w, **({"key": True} if key else {})})
        j += 1
    subs.append({"start": P[j - len(ws)]["start"], "end": P[j - 1]["end"], "words": words})
for a, b in zip(subs, subs[1:]):  # cada bloque dura hasta el siguiente si el hueco es corto
    if b["start"] - a["end"] < 0.5:
        a["end"] = b["start"]
    else:
        a["end"] = round(a["end"] + 0.25, 3)
subs[-1]["end"] = round(subs[-1]["end"] + 0.25, 3)
reel["subs"] = subs

# ---------- anclas ----------
T2 = t("Todos hemos")
T3 = t("En Australia")
T4 = t("Y a mí")
T5 = t("Qué sale")
T6 = t("Si todavía")
DUR = reel["duracion"]
rel = lambda base, *xs: [round(x - base, 3) for x in xs]

RD = "Fuente: Restaurant Dive, 16 jul 2019 · restaurantdive.com"
DOM = "Fuente: Domino's Australia, campaña DOM Pizza Checker, may 2019"
ELEVEN = "Fuente: Domino's Australia · comercial DOM Pizza Checker (Elevencom), 2019"

b1_end = t("su calificación")
b2_end = t("y en cuanto", T2)
b4a_end = t("un sistema", T3)
b5 = t("los ingredientes", T3)
b6 = t("y además", T3)
b8 = t("no le dijeron", T4)
b8b = t("Y en el primer", T4)
b9 = t("Una cotización", T5)
b10 = t("Hoy hay")
b11 = t("sin que tome", b10)

reel["broll"] = [
    # TOMA 1 · gancho
    {"tipo": "anim", "nombre": "B1PizzaCamara", "start": 0.0, "end": b1_end, "marcas": rel(0, t("IA"))},
    {"tipo": "contador", "start": b1_end, "end": T2, "valor": 15, "prefijo": "+", "sufijo": "%", "etiqueta": "calidad en 1 mes", "fuente": RD},
    # TOMA 2 · el problema
    {"tipo": "anim", "nombre": "B2PizzaMal", "start": T2, "end": b2_end, "marcas": rel(T2, t("queso", T2), t("sin la mitad", T2), t("chueca", T2))},
    {"tipo": "anim", "nombre": "B3Tarde", "start": b2_end, "end": T3, "marcas": rel(b2_end, t("ya es tarde", b2_end), t("el cliente", b2_end))},
    # TOMA 3 · lo que hicieron
    {"tipo": "logo", "start": T3, "end": b4a_end, "src": "reels/dominos/dominos_logo.svg", "etiqueta": "Australia y Nueva Zelanda", "fuente": "Fuente: Domino's Pizza Enterprises"},
    {"tipo": "imagen", "start": b4a_end, "end": b5, "src": "reels/dominos/dom_tienda.jpg", "foco": [60, 40], "zoom": [1.0, 1.1], "fuente": DOM, "pildora": "DOM Pizza Checker", "pildoraEn": 0.5},
    {"tipo": "anim", "nombre": "B5Revision", "start": b5, "end": b6, "fuente": RD,
     "marcas": rel(b5, t("ingredientes", b5 - 0.1) + 0.3, t("repartidos", b5), t("tamaño", b5), t("contra", b5), t("se vuelve", b5))},
    {"tipo": "anim", "nombre": "B6Celular", "start": b6, "end": T4, "fuente": ELEVEN, "marcas": rel(b6, t("la foto", b6) - 0.2)},
    # TOMA 4 · lo que me voló la cabeza (B7 = golpe a pantalla completa)
    {"tipo": "anim", "nombre": "B8Tachado", "start": b8, "end": b8b, "marcas": rel(b8, fin("fíjate más", b8), t("pusieron", b8), t("nunca se cansa", b8))},
    {"tipo": "imagen", "start": b8b, "end": T5, "src": "reels/dominos/restaurantdive_titular.png", "fit": "contain", "alto": 420, "zoom": [1.0, 1.04], "fuente": RD, "pildora": "+15% en 1 mes", "pildoraEn": round(t("15%", b8b) - b8b, 3)},
    # TOMA 5 · tu negocio
    {"tipo": "tarjeta", "start": T5, "end": b9, "pildora": "Tu negocio", "titulo": "¿Qué sale sin que nadie lo revise?"},
    {"tipo": "anim", "nombre": "B9Documentos", "start": b9, "end": b10, "marcas": rel(b9, b9, t("Un pedido", b9), t("Una factura", b9))},
    {"tipo": "anim", "nombre": "B10Revisado", "start": b10, "end": b11, "marcas": rel(b10, t("muchas", b10), t("subir", b10), t("estándares", b10))},
    {"tipo": "anim", "nombre": "B11Revisa", "start": b11, "end": T6, "marcas": rel(b11, t("esfuerzo", b11))},
]

reel["golpes"] = [
    {"tipo": "frase", "start": T4, "end": round(fin("la cabeza", T4) + 0.1, 3), "arriba": "Esto me voló", "abajo": "la cabeza"},
    {"tipo": "cierre", "start": T6, "end": DUR},
]
reel["pasos"] = []
reel["caraYFuente"] = 0.6  # la cara de Manuel queda a ~60% de alto en su toma
# Sin música (pedido explícito). Whoosh solo 3 veces: inicio de la historia, "me voló la cabeza" y cierre.
reel.pop("musica", None)
reel["whoosh"] = "manual"
reel["sfx"] = [{"t": round(T3 - 0.08, 3), "s": "whoosh"}, {"t": round(T4 - 0.08, 3), "s": "whoosh"}, {"t": round(T6 - 0.08, 3), "s": "whoosh"}]
# Portada: frase PROPUESTA (falta confirmar con Lizy; se cambia aquí y se re-renderiza el still)
reel["portada"] = {"frase": "Domino's revisa cada pizza con IA", "cuadro": 31.5, "pildora": "+15% de calidad en 1 mes"}

R.write_text(json.dumps(reel, ensure_ascii=False, indent=1))
for b in reel["broll"]:
    print(f'{b["start"]:6.2f}-{b["end"]:6.2f} ({b["end"]-b["start"]:.1f}s) {b.get("nombre", b["tipo"])}')
for g in reel["golpes"]:
    print(f'{g["start"]:6.2f}-{g["end"]:6.2f} golpe {g["tipo"]}')
print("subs:", len(subs), " sfx:", reel["sfx"])
