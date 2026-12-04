#!/usr/bin/env python3
"""Decisión de edición del reel Starbucks IA. Corre DESPUÉS de preparar.py.

Escribe en reel.json: subtítulos afinados a mano (bloques por frase natural, palabras clave),
B-rolls B1–B10 sincronizados con las palabras exactas de Manuel, golpes, whoosh (solo 3) y portada.
Uso: python3 reels/starbucks-ia/editar.py
"""
import json
from pathlib import Path

P = Path(__file__).with_name("reel.json")
r = json.loads(P.read_text(encoding="utf-8"))
W = r["palabras"]
T = lambda i: W[i]["start"]  # inicio de la palabra i (segundos del video recortado)
E = lambda i: W[i]["end"]

# ── Subtítulos: (desde, hasta, índices clave) ─────────────────────────────────────────
BLOQUES = [
    (0, 3, [0]), (4, 7, [7]), (8, 12, [11, 12]), (13, 14, [14]),
    (15, 18, [18]), (19, 22, [21]), (23, 24, [24]), (25, 28, [26]), (29, 32, [32]),
    (33, 34, [34]), (35, 39, [39]),
    (40, 44, [44]), (45, 47, [47]), (48, 51, [51]),
    (52, 54, [54]), (55, 58, [58]), (59, 60, [60]),
    (61, 64, [64]), (65, 69, [69]), (70, 73, [73]), (74, 74, [74]), (75, 79, [79]),
    (80, 83, [83]), (84, 86, [86]), (87, 89, [89]),
    (90, 93, [93]), (94, 96, [96]), (97, 98, [98]), (99, 103, [101]),
    (104, 108, []), (109, 114, [112]),  # (oculto: golpe "voló la cabeza")
    (115, 119, [116]), (120, 123, [123]), (124, 127, [127]), (128, 129, [128]),
    (130, 133, [133]), (134, 137, [137]),
    (138, 139, [139]), (140, 142, [140, 142]), (143, 145, [144]), (146, 147, [147]),
    (148, 152, []), (153, 154, []), (155, 159, [159]), (160, 164, [164]), (165, 165, [165]),
    (166, 169, [168]), (170, 172, [170]), (173, 176, [174]),
    (177, 180, [177]), (181, 181, [181]), (182, 186, [186]),
    (187, 187, [187]), (188, 192, [190]), (193, 197, [197]),
    (198, 201, [201]), (202, 204, [203]), (205, 208, [208]),
    (209, 213, [210]), (214, 217, [217]),  # (oculto: golpe B9)
    (218, 222, []), (223, 228, [225]), (229, 233, []),  # (oculto: cierre)
]
limpia = lambda w: w.rstrip(".,;:")
subs = []
for j, (a, b, claves) in enumerate(BLOQUES):
    sig = T(BLOQUES[j + 1][0]) if j + 1 < len(BLOQUES) else None
    fin = E(b) + 0.25
    if sig is not None and sig - E(b) < 0.6:
        fin = sig
    subs.append({
        "start": round(T(a), 3),
        "end": round(fin, 3),
        "words": [{"w": limpia(W[i]["w"]), "start": W[i]["start"], **({"key": True} if i in claves else {})} for i in range(a, b + 1)],
    })
r["subs"] = subs

F_FORTUNE = "Fuente: Fortune / Reuters, mayo 2026"
SRC = "reels/starbucks-ia/"
cortes = lambda i: round(T(i) - 0.05, 3)  # cada clip entra justo antes de la palabra

# ── B-rolls ───────────────────────────────────────────────────────────────────────────
r["broll"] = [
    # T1 · B1 — switch ON → OFF + "9 meses" (gancho)
    {"tipo": "switch", "start": 0.0, "end": cortes(15), "titulo": "IA de inventario", "logo": SRC + "starbucks_logo.png",
     "pildoraEn": T(11), "pildora": "9 meses", "apagar": T(14), "fuente": F_FORTUNE},
    # T2 · B2 — logo real de Starbucks ("La idea era buenísima")
    {"tipo": "logo", "start": cortes(15), "end": cortes(23), "src": SRC + "starbucks_logo.png", "etiqueta": "La idea: que la IA contara el inventario",
     "fuente": "Fuente: Starbucks, logo oficial · stories.starbucks.com"},
    # T2 · B3 — anaquel con tablet que cuenta ("la leche, los jarabes y todo lo de la bodega… avisara")
    {"tipo": "anaquel", "start": cortes(23), "end": cortes(40), "modo": "contando",
     "t": {"leche": T(24), "jarabes": T(26), "bodega": T(32) - 0.3, "tablet": T(28), "escaneo": T(30), "aviso": T(34)}},
    # T2 · B3b — "La meta era no contar nada a mano al final del turno"
    {"tipo": "amano", "start": cortes(40), "end": cortes(52), "pildora": "La meta", "titulo": "Nada de contar a mano",
     "tachar": T(43), "etiqueta": "al final del turno", "etiquetaEn": T(49)},
    # T3 · B4 — números equivocados + flechas (momento clave)
    {"tipo": "anaquel", "start": cortes(52), "end": cortes(80), "modo": "mal",
     "t": {"leche12": T(53), "jarabes0": T(58), "flecha1": T(61), "flecha2": T(70)}, "fuente": F_FORTUNE},
    # T3 · B4b — "había que reacomodar toda la bodega"
    {"tipo": "anaquel", "start": cortes(80), "end": cortes(90), "modo": "reacomodar",
     "t": {"aviso": T(84), "mueve1": T(86), "mueve2": T(87) + 0.2}, "fuente": F_FORTUNE},
    # T3 · B5 — titular real de Fortune ("en mayo Starbucks la retiró")
    {"tipo": "imagen", "start": cortes(90), "end": round(T(104) - 0.02, 3), "src": SRC + "fortune_titular.png", "fit": "contain",
     "zoom": [1.0, 1.1], "foco": [35, 55], "fuente": "Fuente: Fortune, 28 may 2026 (vía Reuters) · fortune.com"},
    # T4 · B7 — tarjeta de cita (traducción libre)
    {"tipo": "citaAutor", "start": round(E(114) + 0.06, 3), "end": cortes(130),
     "texto": "Empezó no muy preciso y se fue haciendo menos preciso.", "autor": "Encargado de tienda, vía Fortune",
     "fuente": "Fuente: Fortune, 28 may 2026 · traducción libre"},
    # T4 · B7b — línea de precisión que va bajando
    {"tipo": "linea", "start": cortes(130), "end": cortes(148), "etiquetaY": "Precisión", "etiquetaX": "Tiempo →",
     "meta": "lo que esperabas", "marcas": [{"en": T(134), "txt": "No falló un día"}, {"en": T(144), "txt": "Nadie lo medía"}]},
    # T5 · contraste ("no es para que no uses IA, es para que la uses bien")
    {"tipo": "contraste", "start": cortes(148), "end": cortes(166), "pildora": "La lección", "no": "No uses IA", "noEn": T(153),
     "si": "Úsala bien", "siEn": T(160)},
    # T5 · B8 — checklist que se palomea
    {"tipo": "checklist", "start": cortes(166), "end": round(E(208) + 0.35, 3), "titulo": "Antes de soltarle algo a la IA:",
     "items": [
         {"txt": "Empieza chico", "sub": "una tienda o un producto", "en": T(170), "check": T(177)},
         {"txt": "Compara cada semana", "sub": "contra tu conteo a mano", "en": T(170) + 0.35, "check": T(187)},
         {"txt": "Corrige a tiempo", "sub": "antes de que te cueste", "en": T(170) + 0.7, "check": T(202)},
     ]},
]

# ── Golpes a pantalla completa ────────────────────────────────────────────────────────
r["golpes"] = [
    # T4 · B6 — "Y a mí esto es lo que me voló la cabeza" con golpe de zoom
    {"tipo": "texto", "start": round(T(104) - 0.02, 3), "end": round(E(114) + 0.06, 3),
     "lineas": [{"txt": "Esto me", "en": T(107), "size": 120}, {"txt": "*voló la cabeza*", "en": T(112), "size": 150}]},
    # T6 · B9 — "La IA no se suelta por soltar, se revisa."
    {"tipo": "texto", "start": round(T(209) - 0.05, 3), "end": round(T(218) - 0.05, 3),
     "lineas": [{"txt": "La *IA* no se suelta", "en": T(209), "size": 112}, {"txt": "por soltar.", "en": T(214), "size": 112},
                {"txt": "Se *revisa*.", "en": T(216), "size": 168}]},
    # T6 · B10 — frase de firma fija
    {"tipo": "cierre", "start": round(T(218) - 0.05, 3), "end": r["duracion"]},
]
r["pasos"] = []

# ── Sonido: sin música; whoosh SOLO 3 veces, repartidos (inicio T2 · golpe T4 · cierre T6) ──
r.pop("musica", None)
r["whoosh"] = [round(T(15) - 0.05, 3), round(T(104) - 0.02, 3), round(T(209) - 0.05, 3)]
r["sfx"] = [
    {"t": T(11), "s": "pop"},        # "9 meses"
    {"t": T(14), "s": "click"},      # switch → OFF
    {"t": T(30) + 0.3, "s": "tick"}, # conteo de la tablet
    {"t": T(34), "s": "pop"},        # ¡Pedir leche!
    {"t": T(43), "s": "click"},      # tacha el conteo a mano
    {"t": T(53), "s": "pop"},        # "12"
    {"t": T(58), "s": "pop"},        # "0"
    {"t": T(61), "s": "click"},      # pide de menos
    {"t": T(70), "s": "click"},      # pide de más
    {"t": T(86), "s": "pop"},        # reacomodar
    {"t": E(114) + 0.1, "s": "pop"}, # cita
    {"t": T(144), "s": "pop"},       # nadie lo medía
    {"t": T(160), "s": "tick"},      # úsala bien
    {"t": T(177), "s": "tick"}, {"t": T(187), "s": "tick"}, {"t": T(202), "s": "tick"},  # palomitas
]

r["caraYFuente"] = 0.57
r.setdefault("portada", {"cuadro": 3.5})
P.write_text(json.dumps(r, ensure_ascii=False, indent=2), encoding="utf-8")
for b in r["broll"]:
    print(f'{b["start"]:6.2f}–{b["end"]:6.2f}  {b["tipo"]}')
for g in r["golpes"]:
    print(f'{g["start"]:6.2f}–{g["end"]:6.2f}  GOLPE {g["tipo"]}')
print("whoosh:", r["whoosh"])
