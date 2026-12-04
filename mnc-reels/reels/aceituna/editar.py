#!/usr/bin/env python3
"""Decisión de edición del reel "aceituna" (American Airlines). Corre después de preparar.py:
   python3 reels/aceituna/editar.py
Re-arma subtítulos a mano (cortes por frase natural) y llena broll, golpes, sfx y portada,
sincronizados con las palabras de Manuel (tiempos del video ya recortado)."""
import json, re
from pathlib import Path

P = Path(__file__).parent / "reel.json"
reel = json.loads(P.read_text())
pal = reel["palabras"]

# ── Subtítulos: bloques escritos a mano; *palabra = naranja ─────────────────────────
BLOQUES = """
*American Airlines | quitó una *aceituna | de cada ensalada | y se ahorró | *40 mil dólares | al año
En los años *80 | el que dirigía | la *aerolínea | Robert *Crandall | se obsesionó | con los *costos
Revisó hasta | la *comida | ingrediente | por *ingrediente | Y *decidió quitar | una *aceituna | de las ensaladas | de *primera clase
Una *aceituna | no es nada | pero *multiplícala | por cada *ensalada | de cada *vuelo | cada *día | de todo el año
Y te da unos | *40 mil dólares
Y a mí | esto es lo que | me *voló la cabeza
*Crandall | lo encontró | a *mano | revisando línea | por *línea
Hoy eso | lo va a hacer | la *IA | en *minutos
Tal cual | le pasas tu | lista de *costos | y le preguntas | ¿cuál es mi *aceituna?
En tu negocio | hay *aceitunas | el *empaque de más | la *suscripción | que nadie usa | el envío *urgente | que se volvió | *costumbre
Son *chiquitas | una por una | *enormes al año
Busca tu *aceituna | esta *semana
Y si todavía | no sabes cómo | implementar *IA | en tu negocio | esta cuenta | es para ti
"""
norm = lambda s: re.sub(r"[^a-z0-9ñ]", "", s.lower().translate(str.maketrans("áéíóúü", "aeiouu")))
subs, j = [], 0
for linea in BLOQUES.strip().splitlines():
    for bloque in linea.split("|"):
        toks = bloque.split()
        words = []
        for tk in toks:
            key = tk.startswith("*")
            tk = tk.lstrip("*")
            while norm(pal[j]["w"]) != norm(tk):
                raise SystemExit(f"No empata '{tk}' con '{pal[j]['w']}' @ {pal[j]['start']}")
            words.append({"w": pal[j]["w"].rstrip(",."), "start": pal[j]["start"], **({"key": True} if key else {})})
            j += 1
        subs.append({"start": words[0]["start"], "end": None, "words": words})
assert j == len(pal), f"sobran palabras: {pal[j:]}"
for i, s in enumerate(subs):
    s["end"] = round(subs[i + 1]["start"] if i + 1 < len(subs) else reel["duracion"], 3)
    s["start"] = round(max(0, s["start"] - 0.04), 3)
reel["subs"] = subs


def t(palabra, n=1):
    """Inicio de la n-ésima aparición de una palabra."""
    k = 0
    for p in pal:
        if norm(p["w"]) == norm(palabra):
            k += 1
            if k == n:
                return p["start"]
    raise SystemExit(f"no está: {palabra} #{n}")


BRIT = "Fuente: Britannica · britannica.com"
reel["broll"] = [
    # TOMA 1 · Gancho
    {"tipo": "logo", "start": 0.0, "end": 1.82, "src": "reels/aceituna/logo_aa.png", "etiqueta": "Años 80",
     "fuente": "Logo: American Airlines (1967–2013) · Wikimedia Commons"},
    {"tipo": "anim", "nombre": "aceitunaDinero", "start": 1.82, "end": 5.4,
     "en": [t("aceituna"), t("40"), t("al")], "fuente": BRIT},
    # TOMA 2 · La historia
    {"tipo": "imagen", "start": 5.4, "end": 7.66, "src": "reels/aceituna/avion_aa_1980.jpg", "zoom": [1.0, 1.1], "foco": [45, 55],
     "fuente": "Foto: Jon Proctor, oct 1980 · Wikimedia Commons (GFDL)"},
    {"tipo": "persona", "start": 7.66, "end": 9.9, "src": "reels/aceituna/crandall.png", "nombre": "Robert Crandall",
     "cargo": "dirigía American Airlines", "fuente": "Foto: The Wings Club · Wikimedia Commons (CC BY 3.0)"},
    {"tipo": "anim", "nombre": "ensalada", "start": 9.9, "end": 16.0,
     "en": [10.15, 10.55, 10.95, 11.35, 11.8, t("quitar") + 0.1, t("primera")]},
    # TOMA 3 · La matemática
    {"tipo": "anim", "nombre": "multiplicacion", "start": 16.0, "end": 23.12,
     "en": [t("aceituna", 3), t("ensalada", 2), t("vuelo"), t("dia"), t("40", 2)], "fuente": BRIT},
    # TOMA 4 · (golpe "me voló la cabeza" en golpes) → a mano → IA → lista de costos
    {"tipo": "anim", "nombre": "aMano", "start": 25.02, "end": 27.64,
     "en": [t("crandall", 2), t("mano"), t("linea", 2) + 0.15]},
    {"tipo": "anim", "nombre": "iaMinutos", "start": 27.64, "end": 30.28,
     "en": [27.72, t("ia"), t("minutos")], "fuente": "Logo: Claude (Anthropic) · Wikimedia Commons"},
    {"tipo": "anim", "nombre": "listaCostos", "start": 30.28, "end": 33.7,
     "en": [30.45, t("lista"), t("preguntas"), t("¿cual")]},
    # TOMA 5 · Tu negocio
    {"tipo": "anim", "nombre": "tresAceitunas", "start": 33.7, "end": 39.48,
     "en": [33.8, t("empaque"), t("suscripcion"), t("envio")]},
    # B10 (plan B: no llegó la grabación de Claude) → chiquitas / enormes
    {"tipo": "anim", "nombre": "chiquitasEnormes", "start": 39.48, "end": 41.9,
     "en": [39.58, t("chiquitas"), t("una", 4), t("una", 5), t("enormes")]},
]

reel["golpes"] = [
    {"tipo": "texto", "start": 23.12, "end": 25.02, "arriba": "Esto me voló", "grande": "la cabeza"},
    {"tipo": "texto", "start": 41.9, "end": 43.3, "grande": "Busca tu aceituna", "abajo": "esta semana",
     "enAbajo": t("semana"), "icono": "aceituna", "sinSalida": True},
    {"tipo": "cierre", "start": 43.3, "end": reel["duracion"]},
]

# Sonido: sin música. Whoosh SOLO 3 veces, repartidos: entrada a la historia, "me voló la
# cabeza" y "Busca tu aceituna". El resto son pops/ticks sutiles automáticos.
reel.pop("musica", None)
reel["whooshAuto"] = False
reel["sfx"] = [{"t": 5.32, "s": "whoosh"}, {"t": 23.04, "s": "whoosh"}, {"t": 41.82, "s": "whoosh"}]
reel["pasos"] = []
reel["caraYFuente"] = 0.54  # la cara de Manuel cae a ~54 % de la altura en el bruto
reel["portada"] = {"frase": "Una aceituna le ahorró $40,000 al año", "cuadro": 16.3, "foto": "reels/aceituna/portada_foto.jpg", "zoom": 1.0, "resaltar": ["$40,000"], "icono": "aceituna"}

P.write_text(json.dumps(reel, ensure_ascii=False, indent=1))
print(f"{len(subs)} bloques · {len(reel['broll'])} B-rolls · {len(reel['golpes'])} golpes")
