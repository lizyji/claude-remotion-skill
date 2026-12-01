#!/usr/bin/env python3
"""Decisión de edición del reel "curso-ia" (¿Qué curso de IA tomar? Ninguno).

Llena broll, golpes, pasos, sfx, cortes (encuadre 100/112 %) y palabras clave de los
subtítulos en reels/curso-ia/reel.json. Los tiempos son del video YA recortado y empatan
con la palabra exacta de Manuel (ver work/palabras_raw.json → reel.json:palabras).

Uso:  python3 reels/curso-ia/editar.py
"""
import json, re, unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
REEL = AQUI / "reel.json"
L = "reels/curso-ia/logos/"
V = "reels/curso-ia/stock/"
MIXKIT = "Video: Mixkit (licencia libre) · mixkit.co"

r = json.loads(REEL.read_text(encoding="utf-8"))
FIN = r["duracion"]


def esc(id_, a, b, escena, fuente=None, **props):
    d = {"tipo": "escena", "id": id_, "start": a, "end": b, "escena": escena, "props": props}
    if fuente:
        d["fuente"] = fuente
    return d


broll = [
    # TOMA 1 · GANCHO
    esc("T1_B1_llamada-tio", 0.0, 1.95, "llamada", nombre="Tío"),
    esc("T1_B2_que-curso-tomo", 1.95, 3.5, "pregunta", pregunta="¿Qué curso tomo?", at=1.95, respuesta="Ninguno", atR=3.02),
    # TOMA 2 · LA HISTORIA
    esc("T2_B3a_me-marco", 3.5, 5.25, "llamada", nombre="Tío", contesta=4.5),
    esc("T2_B3b_me-quedo-atras", 5.25, 8.1, "burbujas", items=[
        {"quien": "Tío", "lado": "izq", "texto": "Siento que me estoy *quedando atrás*", "at": 5.28},
        {"quien": "Tío", "lado": "izq", "texto": "¿Por dónde me recomiendas *empezar*?", "at": 6.52},
    ]),
    esc("T2_B4_si-no-supiera-nada", 8.1, 13.1, "texto", gap=26, lineas=[
        {"texto": "Desde mi experiencia", "pill": "negro", "at": 8.71, "size": 42},
        {"texto": "Por dónde *empezaría*…", "at": 10.06, "size": 90},
        {"texto": "si no supiera *nada*", "at": 11.72, "size": 64, "c": "#4A4A4A"},
    ]),
    # TOMA 3 · LA RESPUESTA
    esc("T3_B5_curso-vs-construye", 13.1, 16.05, "versus", perdedor="Curso", ganador="Construye algo real", at=14.27),
    esc("T3_B6_aprendes-mas-rapido", 16.05, 18.65, "flecha", l1="Aprendes", l2="más rápido", at=16.23, at2=16.43,
        atFlecha=16.1, nota="que en cualquier curso", atNota=17.66),
    # TOMA 4 · EL MÉTODO (pasos 1–5)
    esc("T4_B7a_bajate-una-ia", 18.65, 22.3, "texto", gap=22, lineas=[
        {"texto": "Mi recomendación", "pill": "negro", "at": 19.29, "size": 42},
        {"texto": "Bájate *UNA* IA", "at": 20.34, "size": 112, "golpe": True},
        {"texto": "la más accesible para ti", "at": 21.43, "size": 50, "c": "#4A4A4A"},
    ]),
    esc("T4_B7b_logos-ia", 22.3, 25.3, "logos", fuente="Logos oficiales: claude.ai · gemini.google.com · chatgpt.com", items=[
        {"src": L + "claude.svg", "nombre": "Claude", "at": 22.39},
        {"src": L + "gemini.svg", "nombre": "Gemini", "at": 22.86},
        {"src": L + "chatgpt.svg", "nombre": "ChatGPT", "at": 23.36},
    ], una={"texto": "Una", "at": 24.62}),
    esc("T4_B8a_un-proyecto", 25.3, 27.6, "texto", gap=20, lineas=[
        {"texto": "Elige *UN* proyecto", "at": 26.13, "size": 100, "golpe": True},
        {"texto": "que siempre quisiste hacer", "at": 26.69, "size": 52, "c": "#4A4A4A"},
    ]),
    esc("T4_B8b_proyecto-ideas", 27.6, 31.6, "video", fuente=MIXKIT, video=V + "mixkit_48714.mp4", desde=2, pos="50% 30%", chips=[
        {"texto": "Un emprendimiento", "at": 27.73},
        {"texto": "Un sistema para tu negocio", "at": 28.73},
        {"texto": "Una idea guardada", "at": 30.13},
    ]),
    esc("T4_B9a_todo-el-contexto", 31.6, 35.4, "contexto", at=31.99, lleno=34.8, pills=[
        {"texto": "Todo el contexto", "at": 33.61},
        {"texto": "+ detalle", "at": 34.13, "tono": "negro"},
    ]),
    esc("T4_B9b_dile-todo", 35.4, 38.0, "video", fuente=MIXKIT, video=V + "mixkit_42652.mp4", desde=0.5, pos="50% 45%",
        titulo={"texto": "Dile *todo* lo que necesitas", "at": 35.85}),
    esc("T4_B9c_que-se-me-escapa", 38.0, 43.05, "escapa", texto="¿Qué se me está *escapando*?", at=38.31, atSignos=39.47,
        extra={"texto": "Tómalo en cuenta", "at": 41.61}),
    esc("T4_B10_ping-pong", 43.05, 44.75, "pingpong", titulo="*Ping-pong* con la IA", at=43.2, periodo=0.42),
    esc("T4_B11_a-ejecutar", 44.75, 47.2, "ejecutar", texto="A *ejecutar*", at=44.85,
        sorpresa={"texto": "Te vas a *sorprender*", "at": 46.31}),
    # TOMA 5 · EJEMPLO
    esc("T5_B12a_chat-ecommerce", 47.2, 52.25, "burbujas", titulo={"texto": "Ejemplo", "at": 47.3}, items=[
        {"quien": "Tú", "lado": "der", "tono": "negro", "texto": "Quiero hacer un *e-commerce*", "escribe": 48.25, "at": 48.71},
        {"lado": "der", "tono": "blanco", "texto": "+ todo el *contexto*", "at": 50.37, "size": 42},
        {"quien": "Tú", "lado": "der", "tono": "negro", "texto": "¿Qué *necesitas*?", "at": 51.35},
    ]),
    {"tipo": "lista", "id": "T5_B12b_plan", "start": 52.25, "end": 54.0, "titulo": "Te arma el plan:", "cada": 0.3,
     "items": ["Define tus productos", "Arma la página", "Conecta tu dominio", "Activa los pagos"]},
    esc("T5_B13_tienda-en-construccion", 54.0, 56.1, "tienda", at=54.05, cada=0.28),
    esc("T5_B14a_dudas", 56.1, 59.2, "dudas", titulo={"texto": "Van saliendo dudas", "at": 56.1}, items=[
        {"texto": "¿Dominio?", "at": 57.19},
        {"texto": "¿Pagos?", "at": 58.43},
    ]),
    esc("T5_B14b_pregunta-o-busca", 59.2, 62.9, "respuestas", fuente="Logo oficial: youtube.com", items=[
        {"texto": "Pregúntale a la *IA*", "at": 59.29},
        {"texto": "Busca ese video *puntual*", "at": 60.43, "logo": L + "youtube.svg", "atLogo": 62.15},
    ]),
    # TOMA 6 · LA CLAVE
    esc("T6_B15_tienes-un-norte", 62.9, 66.0, "norte", pill={"texto": "La clave", "at": 63.47}, atFija=64.55,
        texto="Tienes un *norte*", at=65.01),
    esc("T6_B16a_justo-lo-que-necesitas", 66.0, 69.3, "texto", gap=30, lineas=[
        {"texto": "Todo desde cero", "at": 66.23, "size": 74, "tachar": 67.15},
        {"texto": "Aprendes *justo lo que necesitas*", "at": 67.33, "size": 80},
    ]),
    esc("T6_B16b_sin-ser-programador", 69.3, 72.15, "texto", gap=34, lineas=[
        {"texto": "Para lograr tu *objetivo*", "at": 69.39, "size": 84},
        {"texto": "Sin ser programador", "pill": "naranja", "at": 70.95, "size": 60, "golpe": True, "rot": -3},
    ]),
    # TOMA 7 · CTA
    esc("T7_B17a_comenta-brujula", 72.15, 74.9, "comenta", palabra="BRÚJULA", at=72.65,
        extras=[{"texto": "Link a mi comunidad", "at": 74.35}]),
]

golpes = [
    {"tipo": "cta", "id": "T7_B17b_comenta-brujula-pantalla-completa", "start": 74.9, "end": FIN, "palabra": "BRÚJULA",
     "lineas": [{"texto": "Clases gratis cada semana", "at": 75.23}, {"texto": "Guarda este video", "at": 76.91}]},
]

pasos = [
    {"start": 19.98, "end": 25.3, "n": 1},
    {"start": 25.3, "end": 31.6, "n": 2},
    {"start": 31.6, "end": 38.0, "n": 3},
    {"start": 38.0, "end": 43.05, "n": 4},
    {"start": 43.05, "end": 47.2, "n": 5},
]

# SFX: solo 3 whoosh en todo el video (inicio del método, ejemplo y CTA); pops/ticks sutiles.
sfx = [{"t": t, "s": "whoosh", "vol": 0.4} for t in (18.58, 47.12, 74.82)]
for t in (3.02, 14.27, 22.39, 22.86, 23.36, 27.73, 28.73, 30.13, 33.61, 34.13, 38.31, 46.31, 48.71, 50.37, 51.35,
          52.6, 52.9, 53.2, 53.5, 57.19, 58.43, 59.29, 60.43, 67.33, 70.95, 72.65, 76.91):
    sfx.append({"t": t, "s": "pop", "vol": 0.35})
for t in (24.62, 41.61, 44.85, 65.01, 75.23):
    sfx.append({"t": t, "s": "tick", "vol": 0.4})
for p in pasos:
    sfx.append({"t": p["start"], "s": "click", "vol": 0.35})

# Encuadre 100/112 %: cortes reales de silencio + inicios de frase (punch-in)
punch = [3.48, 13.12, 18.66, 31.59, 35.41, 38.05, 43.09, 45.49, 48.19, 52.27, 54.59, 58.89, 62.89, 66.03, 70.05, 72.17]
cortes_reales = r.get("cortes_silencio", r["cortes"])
r["cortes_silencio"] = cortes_reales
r["cortes"] = sorted(set([round(c, 3) for c in cortes_reales] + punch))

# Palabras clave de subtítulos (1–2 por bloque, en naranja)
CLAVE = """ninguno curso atrás empezar experiencia nada construye real rápido una accesible proyecto emprendimiento
sistema negocio guardada contexto detalle realidad busque escapando pimponeas ejecutar sorprender ejemplo e-commerce
necesitas plan construir dudas dominio pagos youtube clave norte justo objetivo programador brújula comunidad gratis
guarda tío claude""".split()


def n(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z\-]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


CLAVE = {n(c) for c in CLAVE}
for b in r["subs"]:
    hits = [w for w in b["words"] if n(w["w"]) in CLAVE]
    if hits:
        for w in b["words"]:
            w.pop("key", None)
        for w in hits[:2]:
            w["key"] = True
    # bloques sin palabra clave clara: sin naranja (mejor que resaltar un relleno)
    elif any(n(w["w"]) in {"que", "las", "se", "vas", "y", "cual", "dijo", "voy"} for w in b["words"] if w.get("key")):
        for w in b["words"]:
            w.pop("key", None)

r.update({
    "broll": broll,
    "golpes": golpes,
    "pasos": pasos,
    "sfx": sfx,
    "sfxAuto": False,
    "caraYFuente": 0.5,
    "portada": {"frase": "¿Qué curso de IA tomar? Ninguno.", "naranja": ["Ninguno"], "cuadro": 16.933, "imagen": "reels/curso-ia/portada_cuadro.png", "propuesta": True},
})
r.pop("musica", None)  # sin música de fondo (pedido explícito)
REEL.write_text(json.dumps(r, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"OK · {len(broll)} B-rolls · duración {FIN:.2f} s")
