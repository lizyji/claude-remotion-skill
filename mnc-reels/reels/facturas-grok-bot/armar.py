#!/usr/bin/env python3
"""Arma reel_overlay.json (formato overlay) a partir de reel.json (palabras ya re-mapeadas).

Uso:  python3 reels/facturas-grok-bot/armar.py
"""
import json, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent.parent / "scripts"))
import bloques as B  # noqa: E402
from comun import norm  # noqa: E402

B.MAX_CAR = 21  # una sola línea a 66 px

r = json.loads((AQUI / "reel.json").read_text(encoding="utf-8"))
P = r["palabras"]
DUR_M = r["duracion"]


def w(txt, desde=0.0, fin=False):
    """inicio (o fin) de la primera palabra que coincide después de `desde`."""
    for p in P:
        if p["start"] >= desde - 0.01 and norm(p["w"]) == norm(txt):
            return round(p["end"] if fin else p["start"], 3)
    raise SystemExit(f"no encontré {txt!r} después de {desde}")


# Tramos (tiempos del video recortado; cortes de escena detectados en el bruto y re-mapeados)
SEG = [
    (0.0, 5.13, "pantalla"),
    (5.13, 25.5, "cara"),
    (25.5, 31.44, "pantalla"),
    (31.44, 34.14, "cara"),
    (34.14, 66.75, "pantalla"),
    (66.75, DUR_M, "cara"),
]

t_real = w("realmente", 15)
t_hacer = w("hacer", 18)
t_no = w("no", t_real)
t_esto = w("esto", t_no, fin=True)
t_tal = w("tal", 66)
t_se = w("se", 70)
t_lo = w("lo", t_se)
t_aero = w("aerolineas", 70)
t_rest = w("restaurantes", 70)
t_gas = w("gasolinerias", 70)
t_llena = w("llena", 74)
t_solicita = w("solicita", t_llena)
t_me = w("me", t_solicita)
t_guarda = w("guarda", t_me)
t_prueba = w("pruebalo", 80)
t_espero = w("espero", t_prueba)

broll = [
    {"id": "T1_B1_ticket_al_chat", "start": 5.13, "end": w("el", 7) if False else 7.34, "anim": "ticketChat"},
    {"id": "T1_B2_computadora_nube", "start": 7.34, "end": 10.12, "anim": "computadoraNube"},
    {"id": "T1_B3_factura_correo", "start": 10.12, "end": 12.90, "anim": "facturaCorreo"},
    {"id": "T2_B4_tickets_reloj", "start": 12.90, "end": 16.74, "anim": "ticketsReloj"},
    {"id": "T2_B5_cinco_minutos", "start": 16.74, "end": t_real - 0.05, "anim": "cincoMinutos"},
    {"id": "T2_correccion_asterisco", "start": t_real - 0.05, "end": 25.5, "anim": "correccion"},
    {"id": "T3_B6_logo_grok_bot", "start": 31.44, "end": 34.14, "anim": "logo",
     "props": {"src": "reels/facturas-grok-bot/logos/grokbot.png", "nombre": "Grok Bot", "pildora": "Mi favorita"}},
    {"id": "T5_B13_revisa_ticket", "start": 66.75, "end": t_se - 0.05, "anim": "ticketLupa"},
    {"id": "T5_B14a_entra_portal", "start": t_se - 0.05, "end": t_lo - 0.05, "anim": "entraPortal"},
    {"id": "T5_B15_iconos", "start": t_lo - 0.05, "end": t_llena - 0.05, "anim": "iconos",
     "props": {"t": [round(x - (t_lo - 0.05), 2) for x in (t_aero, t_rest, t_gas)]}},
    {"id": "T5_B14b_formulario", "start": t_llena - 0.05, "end": t_me - 0.05, "anim": "formulario",
     "props": {"boton": round(t_solicita - (t_llena - 0.05) + 0.3, 2)}},
    {"id": "T5_B16_correo_drive", "start": t_me - 0.05, "end": t_prueba - 0.05, "anim": "correoDrive",
     "props": {"aDrive": round(t_guarda - (t_me - 0.05), 2)}},
    {"id": "T6_pruebalo", "start": t_prueba - 0.05, "end": t_espero - 0.05, "anim": "pruebalo"},
    {"id": "T6_B17_pregunta", "start": t_espero - 0.05, "end": DUR_M, "anim": "pregunta"},
]

# Subtítulos: bloques de ≤21 caracteres; la frase corregida va en su propio bloque
subs = B.bloques(P)
nuevos = []
for s in subs:
    if s["start"] < t_esto and s["end"] > t_hacer + 0.05:
        continue
    nuevos.append(s)
frase = [p for p in P if t_hacer - 0.01 <= p["start"] < t_esto]
grupos = [["hacer", "y", "realmente"], ["no", "tienes", "que", "pagar", "nada"], ["porque", "con", "las", "cuentas"], ["gratuitas", "tienes"], ["suficiente", "crédito"], ["para", "hacer", "esto"]]
i = 0
for g in grupos:
    ws = frase[i:i + len(g)]
    assert [norm(x["w"]) for x in ws] == [norm(x) for x in g], ([x["w"] for x in ws], g)
    i += len(g)
    words = [{"w": x["w"].rstrip(".,"), "start": x["start"]} for x in ws]
    if g[0] == "no":
        for x in words:
            x["tachado"] = True
        words[-1]["asterisco"] = True
    elif g[0] == "gratuitas":
        words[0]["key"] = True
    elif g[0] == "hacer":
        pass
    nuevos.append({"start": ws[0]["start"], "end": ws[-1]["end"] + 0.12, "words": words})
nuevos.sort(key=lambda s: s["start"])
for a, b in zip(nuevos, nuevos[1:]):
    if b["start"] - a["end"] < 0.6:
        a["end"] = b["start"]
# "y" del final de "hacer y" queda con el bloque anterior; revisa a mano
# Palabras clave manuales
CLAVE = {"tickets", "factura", "facture?", "5", "grok", "facturas", "constancia", "drive", "computadora", "portal", "humano", "gratuitas", "aerolíneas", "restaurantes", "gasolinerías", "pruébalo", "correo", "fiscales"}
for s in nuevos:
    if any(x.get("tachado") for x in s["words"]):
        continue
    hay = False
    for x in s["words"]:
        x.pop("key", None)
        if not hay and norm(x["w"]) in {norm(c) for c in CLAVE}:
            x["key"] = True
            hay = True

sfx = [
    {"t": 5.05, "s": "whoosh"},
    {"t": 34.08, "s": "whoosh"},
    {"t": 66.68, "s": "whoosh"},
    {"t": 16.74 + 0.35, "s": "tick", "vol": 0.3},
    {"t": t_real, "s": "pop", "vol": 0.25},
    {"t": 31.5, "s": "pop", "vol": 0.25},
    {"t": t_aero, "s": "pop", "vol": 0.25},
    {"t": t_rest, "s": "pop", "vol": 0.25},
    {"t": t_gas, "s": "pop", "vol": 0.25},
    {"t": t_solicita + 0.3, "s": "click", "vol": 0.3},
    {"t": t_espero, "s": "pop", "vol": 0.25},
]

ov = {
    "slug": r["slug"],
    "duracionManuel": DUR_M,
    "duracion": round(DUR_M + 2.0, 3),
    "manuel": r["manuel"],
    "segmentos": [{"start": a, "end": b, "tipo": c} for a, b, c in SEG],
    "subs": nuevos,
    "broll": broll,
    "sfx": sfx,
    "subY": {"cara": 606, "pantalla": 1575},
    "cierre": {"start": DUR_M},
}
(AQUI / "reel_overlay.json").write_text(json.dumps({"reel": ov}, ensure_ascii=False, indent=1), encoding="utf-8")
for s in nuevos:
    print(f'{s["start"]:6.2f}-{s["end"]:6.2f} ' + " ".join(("~" + x["w"] + "~") if x.get("tachado") else ("*" + x["w"] + "*") if x.get("key") else x["w"] for x in s["words"]))
for b in broll:
    print(f'{b["start"]:6.2f}-{b["end"]:6.2f} {b["id"]}')
