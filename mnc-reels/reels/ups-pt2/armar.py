#!/usr/bin/env python3
"""Arma broll / sfx / panel de reels/ups-pt2/reel.json sincronizado con las palabras de Manuel.
Uso: python3 reels/ups-pt2/armar.py   (después de scripts/preparar.py)"""
import json
from pathlib import Path

R = Path(__file__).parent / "reel.json"
RAIZ = Path(__file__).resolve().parents[2]
reel = json.loads(R.read_text())
P = reel["palabras"]
w = lambda i: P[i]["start"]  # inicio de la palabra i (ver índice con el listado de palabras)
FUENTE = "Fuente: UPS vía Quartz / Time, 2017"
FOTO = "Foto: Wikimedia Commons (CC BY)"

def anim(id, a, b, marcas=None, **kw):
    return {"tipo": "anim", "id": id, "start": round(a, 3), "end": round(b, 3),
            "marcas": {k: round(v - a, 3) for k, v in (marcas or {}).items()}, **kw}

D = reel["duracion"]
broll = [
    # TOMA 1 · gancho
    anim("ups-b1", 0.0, 2.95, {"senal": w(5)}, datos={"foto": "reels/ups-pt2/camion1.jpg"}, fuente=FOTO),
    anim("contador", 2.95, 5.95, {"cuenta": w(15) - 0.1, "etiqueta": w(18)},
         datos={"valor": 10_000_000, "etiqueta": "galones al año"}, fuente=FUENTE),
    # TOMA 2 · el problema
    anim("ups-b3", 6.0, 9.4, {"reloj": w(30) - 0.1, "gas": w(33)}),
    anim("ups-b3b", 9.4, 13.45, {"motor": w(43), "choque": w(49)}),
    anim("ups-b4", 13.45, 17.25, {"n2": w(52), "n3": w(54), "n4": w(55), "miles": w(55), "dias": w(58)}),
    # TOMA 3 · lo que hicieron
    anim("ups-b5", 17.3, 19.85, {"software": w(67)}, datos={"foto": "reels/ups-pt2/camion1.jpg", "foco": "70% 50%"}, fuente=FOTO),
    anim("ups-b6", 19.85, 24.3, {"evita": w(78)}),
    anim("ups-b6b", 24.3, 27.15, {"largo": w(95)}),
    anim("ups-b7a", 27.15, 28.65, fuente="Fuente: Time, 21 abr 2017 · time.com"),
    anim("ups-b7", 28.65, 33.42, {"galones": w(103) - 0.05, "paquetes": w(110) - 0.05}, fuente=FUENTE),
    # TOMA 4 · la regla vive en el sistema
    anim("ups-b8", 33.45, 35.6, {"nada": w(119)}, datos={"foto": "reels/ups-pt2/camion1.jpg", "foco": "35% 50%"}, fuente=FOTO),
    anim("ups-b9", 35.6, 39.3, {"letrero": w(132), "junta": w(136), "sistema": w(137)}),
    anim("ups-b9b", 39.3, 42.5, {"dias": w(144), "choferes": w(148)}),
    # TOMA 5 · tu negocio
    anim("ups-b10a", 42.5, 44.8, {"dinero": w(159)}),
    anim("ups-b10", 44.8, 50.35, {"r1": w(161), "r2": w(169), "r3": w(175)}),
    anim("ups-b10c", 50.35, 53.8, {"olvidar": w(195) - 0.3}),
    # TOMA 6 · cierre (el audio manda: Excel → sistema a la medida con IA → mejor época → CTA)
    anim("ups-b11a", 53.8, 59.5, {"hojas": w(199), "excel": w(205), "memoria": w(211)},
         datos={"logoExcel": "reels/ups-pt2/excel_logo.svg"} if (RAIZ / "public/reels/ups-pt2/excel_logo.svg").exists() else {}),
    anim("ups-b11b", 59.5, 63.45, {"sistema": w(215) + 0.2, "ia": w(221)}),
    anim("ups-b11c", 63.45, 67.6, {"modernizar": w(236), "automatizar": w(238), "negocio": w(239)}),
]
# Frase de cierre en el panel (no tapa a Manuel), palabras que se iluminan con su voz
ini = 67.6
lineas = [[242, 243, 244, 245], [246, 247, 248], [249, 250, 251, 252, 253]]
texto = {242: "Si", 243: "quieres", 244: "aprender", 245: "cómo", 246: "utilizar", 247: "inteligencia",
         248: "artificial,", 249: "esta", 250: "cuenta", 251: "es", 252: "para", 253: "ti."}
broll.append(anim("cierre-panel", ini, D, ocultaSubs=True, datos={"lineas": [
    [{"w": texto[i], "t": round(w(i) - ini, 3), **({"ia": True} if i in (247, 248) else {})} for i in l] for l in lineas]}))

# Whoosh SOLO 3 veces, repartidos (inicio toma 2, inicio toma 4, inicio del tramo final)
sfx = [{"t": round(t - 0.08, 3), "s": "whoosh"} for t in (6.0, 33.45, 63.45)]
pops = [w(5), w(49), w(55), w(67), w(78), w(119), w(132), w(137), w(161), w(169), w(175), w(205), w(226), w(236), w(238)]
sfx += [{"t": round(t, 3), "s": "pop"} for t in pops]
sfx += [{"t": round(t, 3), "s": "tick"} for t in (w(15) + 1.3, w(103) + 1.25, w(110) + 1.15, w(195))]

reel.update({
    "broll": broll, "golpes": [], "pasos": [], "sfx": sorted(sfx, key=lambda x: x["t"]),
    "panel": {"alto": 600, "fundido": 50, "subY": 612},  # 2.5 de 8 in = 600 px de 1920
    "zoomCortes": False, "whooshAuto": False,
})
reel.pop("musica", None)  # sin música de fondo
R.write_text(json.dumps(reel, ensure_ascii=False, indent=2))
print(f"{len(broll)} clips · {len(sfx)} sfx · {D} s")
