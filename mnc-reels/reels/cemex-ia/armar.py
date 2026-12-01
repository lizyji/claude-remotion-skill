#!/usr/bin/env python3
"""Decisión de edición del reel CEMEX (B-rolls, golpes, pasos, subtítulos a mano).
Corre después de scripts/preparar.py:  python3 reels/cemex-ia/armar.py"""
import json, re
from pathlib import Path

P = Path(__file__).parent / "reel.json"
r = json.loads(P.read_text())
W = r["palabras"]

# "un 7%": la transcripción estiró "7%" sobre la pausa; se fija su inicio real
for i, w in enumerate(W):
    if w["w"].startswith("7%") and w["start"] > 13.5:  # idempotente
        W[i - 1]["start"], W[i - 1]["end"] = W[i - 1]["start"] - 0.18, round(w["start"] - 0.76, 3)
        w["start"] = round(w["start"] - 0.76, 3)

# Subtítulos (índices de palabra, palabras clave en naranja). Siguen el audio.
B = [(0,3,[3]),(4,6,[5]),(7,10,[10]),(11,15,[12,15]),(16,20,[20]),(21,23,[]),(24,25,[25]),(26,29,[27]),
     (30,32,[32]),(33,35,[34]),(36,38,[38]),(39,41,[41]),(42,44,[44]),(45,46,[46]),(47,51,[51]),(52,54,[53,54]),
     (55,57,[57]),(58,60,[]),(61,63,[63]),(64,66,[65]),(67,69,[69]),(70,72,[71]),(73,75,[75]),(76,76,[76]),
     (77,79,[78]),(80,82,[82]),(83,85,[84]),(86,88,[]),(89,92,[92]),(93,95,[]),(96,99,[98]),(100,101,[]),
     (102,105,[105]),(106,110,[109]),(111,112,[112]),(113,116,[116]),(117,120,[120]),(121,122,[122]),
     (123,125,[]),(126,130,[130]),(131,133,[133]),(134,136,[136]),(137,139,[139]),(140,143,[143]),
     (144,147,[147]),(148,149,[149]),(150,153,[]),(154,158,[158])]
limpia = lambda s: re.sub(r"[.,;:]+$", "", s)
subs = []
for k, (a, b, keys) in enumerate(B):
    nxt = W[B[k + 1][0]]["start"] if k + 1 < len(B) else None
    fin = W[b]["end"] + 0.25
    if nxt is not None and nxt - W[b]["end"] < 0.6:
        fin = nxt
    subs.append({"start": W[a]["start"], "end": round(fin, 3),
                 "words": [{"w": limpia(W[i]["w"]), "start": W[i]["start"], **({"key": True} if i in keys else {})} for i in range(a, b + 1)]})
r["subs"] = subs

CEMNET = "Fuente: CemNet, 10 nov 2026 · cemnet.com"
MSFT = "Fuente: Microsoft, 12 feb 2026 · news.microsoft.com"
r["caraYFuente"] = 0.53
r["broll"] = [
    {"tipo": "logo", "start": 0.0, "end": 2.3, "src": "reels/cemex-ia/cemex-logo-negro.svg", "etiqueta": "Caso real · IA", "fuente": "Logo: cemex.com"},
    {"tipo": "iconos", "start": 2.3, "end": 4.62, "items": [{"icono": "fuego", "texto": "Horno", "en": 0.68}, {"icono": "maletin", "texto": "Dirección", "en": 1.44}]},
    {"tipo": "horno", "start": 4.66, "end": 8.3, "etiqueta": "la base del cemento", "en": 2.08},
    {"tipo": "captura", "start": 8.34, "end": 13.0, "src": "reels/cemex-ia/cemnet_titular.png", "fuente": CEMNET},
    {"tipo": "stats", "start": 13.04, "end": 16.98, "lineas": [{"grande": "+7%", "texto": "clínker", "en": 0.1}, {"grande": "0", "texto": "equipo nuevo", "en": 2.5, "tono": "negro"}], "fuente": CEMNET},
    {"tipo": "iconos", "start": 17.04, "end": 18.85, "items": [{"icono": "fuego", "texto": "Horno", "en": 0, "apagado": True}, {"icono": "maletin", "texto": "Dirección", "en": 1.46}]},
    {"tipo": "captura", "start": 18.88, "end": 21.1, "src": "reels/cemex-ia/microsoft_titular.png", "cabecera": "reels/cemex-ia/microsoft_cabecera.png", "fuente": MSFT},
    {"tipo": "tarjeta", "start": 21.14, "end": 23.96, "pildora": "LUCA Bot", "titulo": "Agente de IA conectado a sus cifras financieras", "fuente": MSFT},
    {"tipo": "personas", "start": 24.0, "end": 25.9, "valor": "~100", "etiqueta": "directivos", "fuente": MSFT},
    {"tipo": "chat", "start": 25.9, "end": 29.42, "pregunta": "¿Cómo van las ventas del mes?", "respuesta": "Así van este mes:", "en": 0.1},
    {"tipo": "dosfrases", "start": 29.46, "end": 34.93, "pildora": "El aprendizaje clave", "a": "La IA no inventó nada", "enA": 1.96, "b": "usó datos que ya tenía", "enB": 3.28},
    {"tipo": "carpetas", "start": 34.97, "end": 40.38, "titulo": "No necesitas ser CEMEX", "items": [{"texto": "Datos de tus máquinas", "en": 2.68}, {"texto": "Números de tu contabilidad", "en": 4.02}]},
    {"tipo": "reloj", "start": 40.41, "end": 43.6, "de": "3 días", "a": "minutos", "cambio": 2.0, "texto": "1 pregunta", "enTexto": 0.25},
]
r["nombres"] = ["T1_B1_logo_cemex", "T1_B2_horno_direccion", "T2_B3_horno_clinker", "T2_B4_titular_cemnet",
                "T2_B5_7pct_clinker", "T3_B6a_direccion", "T3_B6_titular_microsoft", "T3_B6b_luca_bot",
                "T3_B8_100_directivos", "T3_B7_chat_ventas", "T4_B9_aprendizaje", "T5_B10_carpetas", "T5_B11_reloj"]
r["golpes"] = [{"tipo": "pregunta", "start": 43.63, "end": r["duracion"], "texto": "¿Cuál sería la tuya?"}]
r["pasos"] = [{"start": 4.66, "end": 16.98, "n": 1}, {"start": 17.04, "end": 29.42, "n": 2}]
r["whoosh"] = [4.66, 18.88, 34.97]
r["sfx"] = []
r.pop("musica", None)  # sin música de fondo (pedido explícito)
r["portada"] = {"frase": "CEMEX ya usa IA en dos lugares que no te imaginas", "cuadro": 10.0}
P.write_text(json.dumps(r, ensure_ascii=False, indent=2))
print("ok", len(subs), "bloques")
