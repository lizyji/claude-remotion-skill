#!/usr/bin/env python3
"""Decisión de edición del reel de Expedia: B-rolls, golpes, subtítulos y SFX sincronizados
con las palabras reales de Manuel (reel.json → palabras, ya recortadas).

Uso:  python3 reels/expedia/armar.py
"""
import json, re, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts"))
from comun import leer, escribir, norm  # noqa: E402

P = RAIZ / "reels/expedia/reel.json"
reel = leer(P)
W = reel["palabras"]


def at(palabra, n=1, desde=0.0):
    """Inicio de la n-ésima aparición de `palabra` a partir del segundo `desde`."""
    k = 0
    for w in W:
        if w["start"] >= desde and norm(w["w"]) == norm(palabra):
            k += 1
            if k == n:
                return w["start"]
    raise SystemExit(f"no encontré {palabra!r} desde {desde}")


def fin(palabra, desde=0.0):
    for w in W:
        if w["start"] >= desde and norm(w["w"]) == norm(palabra):
            return w["end"]
    raise SystemExit(palabra)


FUENTE_DATO = "Fuente: Joe Megibow, Expedia, vía Silicon.com"
r2 = lambda x: round(x, 2)

# ── Marcas clave (segundos del video recortado) ─────────────────────────────
T = {
    "ganó": at("ganó"),
    "El": at("El", 1, 5),
    "banco_fin": fin("banco.", 11),
    "La": at("La", 1, 12),
    "Y": at("Y", 1, 16),
    "simplemente": at("simplemente"),
    "Lo": at("Lo", 1, 21),
    "Borraron": at("Borraron"),
    "director": at("director"),
    "No": at("No", 1, 31),
    "campaña": at("campaña"),
    "el_dinero": at("dinero") - 0.25,
    "En": at("En", 1, 40),
    "Estamos": at("Estamos"),
    "De": at("De", 1, 52),
    "Si": at("Si", 1, 55),
}

def rel(clip_start, *palabras):
    return [r2(p - clip_start) for p in palabras]

broll = []
def clip(nombre, anim, start, end, t=None, props=None, fuente=None):
    b = {"tipo": "anim", "anim": anim, "start": r2(start), "end": r2(end), "nombre": nombre}
    if t: b["t"] = t
    if props: b["props"] = props
    if fuente: b["fuente"] = fuente
    broll.append(b)

# TOMA 1 · GANCHO
s = 0.0
clip("T1_B1_formulario_goma", "formulario", s, T["ganó"] - 0.18, rel(s, at("borró") - 0.2, at("campo") - 0.2, at("formulario")))
s = T["ganó"] - 0.15
clip("T1_B2_12_millones", "cifra", s, T["El"] - 0.1, props={"valor": 12000000, "prefijo": "+$", "etiqueta": "al año", "size": 112}, fuente=FUENTE_DATO)
# TOMA 2 · EL PROBLEMA
s = T["El"] - 0.05
clip("T2_B3_empresa_banco", "formBanco", s, T["banco_fin"] + 0.25,
     rel(s, at("opcional"), at("banco") - 0.3, at("dirección") - 0.2, at("dirección", 2) - 0.1))
s = T["banco_fin"] + 0.3
clip("T2_B4_tarjeta_rechazada", "rechazo", s, T["Y"] - 0.05, rel(s, at("coincidía"), at("rechazaba"), at("venta")))
# TOMA 3 · LO QUE HICIERON
s = T["Y"]
clip("T3_B5_logo_expedia", "logoFoto", s, T["simplemente"] - 0.6,
     props={"foto": "reels/expedia/expedia_sede_seattle.jpg", "logo": "reels/expedia/expedia_logo.png"},
     fuente="Logo: Expedia Group · Foto: sede de Expedia en Seattle, T014y, CC BY-SA 4.0 (Wikimedia Commons)")
s = T["simplemente"] - 0.55
clip("T3_B5b_nadie_se_quejaba", "seIban", s, T["Lo"] - 0.05, rel(s, s + 0.15, at("iban.") - 0.3))
s = T["Lo"]
clip("T3_B6_embudo_hoyo", "embudo", s, T["Borraron"] - 0.05, rel(s, at("revisar"), at("paso", 1, 23)), props={"fase": "hoyo"})
s = T["Borraron"]
clip("T3_B6b_embudo_tapado", "embudo", s, T["director"] - 0.3, rel(s, s + 0.45, at("campo", 1, 26) + 0.4), props={"fase": "tapa"})
s = T["director"] - 0.25
clip("T3_B6c_contador_megibow", "datoMegibow", s, T["No"] - 0.05, rel(s, at("subió")), fuente=FUENTE_DATO)
# TOMA 4 · LO QUE ME VOLÓ LA CABEZA
g7 = (T["No"], T["campaña"] + 0.1)
s = g7[1]
clip("T4_B8_tachados", "tachados", s, T["el_dinero"],
     rel(s, at("campaña") + 0.25, at("descuento"), at("vendedor"), at("quitar") - 0.05))
s = T["el_dinero"] + 0.05
clip("T4_B8b_dinero_en_el_camino", "dineroCamino", s, T["En"] - 0.05, rel(s, at("cayendo") - 0.2))
# TOMA 5 · TU NEGOCIO
s = T["En"]
clip("T5_B9_campos_negocio_goma", "camposNegocio", s, T["Estamos"] - 0.05, rel(s, at("cotización"), at("pedido"), at("WhatsApp")))
s = T["Estamos"]
clip("T6_B11_hay_que_borrar", "hayQueBorrar", s, T["De"] - 0.05, rel(s, at("solucionar") - 0.4, at("todo", 1, 50) + 0.1))
s = T["De"]
clip("T5_B10_chat_ia", "chat", s, T["Si"] - 0.05, rel(s, s + 0.15, at("potencial") + 0.1))

golpes = [
    {"tipo": "texto", "start": r2(g7[0]), "end": r2(g7[1]), "arriba": "Esto me", "abajo": "voló la cabeza", "nombre": "T4_B7_me_volo_la_cabeza"},
    {"tipo": "cierre", "start": r2(T["Si"]), "end": reel["duracion"], "nombre": "T6_B12_frase_firma"},
]

# ── Subtítulos (siguen el audio). *palabra* = naranja ───────────────────────
BLOQUES = """*Expedia* borró|un solo *campo*|de su *formulario*|de compra|y ganó *12 millones*|de dólares más al año
El campo decía *"Empresa"*|y era *opcional*|pero mucha gente|ponía ahí|el nombre de su *banco*|y luego en *dirección*|ponían la dirección|del *banco*
La tarjeta no *coincidía*|y el pago se *rechazaba*|y la venta se *perdía*
Y *nadie* lo reportó|los clientes|no se *quejaban*|simplemente *se iban*
Lo *encontraron* porque|se pusieron a *revisar*|en qué *paso exacto*|se caían las compras
*Borraron* el campo|y según su director|de *analítica*|la *utilidad* subió|de un día para otro
No fue una *campaña*|ni un *descuento*|ni un *vendedor* nuevo|Fue *quitar* algo|el *dinero* ya estaba ahí|solamente se les estaba|*cayendo* en el camino
En tu *negocio* pasa igual|la *cotización*|que nunca se contesta|el *pedido* que pide|demasiados datos|el *WhatsApp* que tarda|un día en contestarse
Estamos en|la *mejor época*|para *solucionar*|todo ese tipo de cosas|De verdad no saben|el *potencial* que tiene|la inteligencia|*artificial*
Si quieres aprender|cómo resolver todo|ese tipo de cosas|con inteligencia artificial|esta cuenta es para ti"""

limpia = lambda w: re.sub(r'[.,;:]+$', "", w)
subs, i = [], 0
for b in BLOQUES.replace("\n", "|").split("|"):
    toks = b.split()
    keys, words = set(), []
    for k, tk in enumerate(toks):
        if tk.startswith("*") or tk.endswith("*"):
            keys.add(k)
        words.append(tk.strip("*"))
    grupo = []
    for k, tk in enumerate(words):
        w = W[i]
        if norm(w["w"]) != norm(tk):
            raise SystemExit(f"subs desfasados: {tk!r} vs {w['w']!r} @ {w['start']}")
        grupo.append({"w": limpia(w["w"]).replace('"', "“", 1).replace('"', "”") if '"' in w["w"] else limpia(w["w"]), "start": w["start"], **({"key": True} if k in keys else {})})
        i += 1
    subs.append({"start": grupo[0]["start"], "end": W[i - 1]["end"] + 0.25, "words": grupo})
assert i == len(W), (i, len(W))
for a, b in zip(subs, subs[1:]):
    if b["start"] - a["end"] < 0.35:
        a["end"] = b["start"]
    a["end"] = round(a["end"], 3)

# ── SFX: solo 3 whoosh en todo el video (toma 3, golpe "me voló la cabeza", cierre) ─
sfx = [
    {"t": r2(T["Y"] - 0.12), "s": "whoosh"},
    {"t": r2(g7[0] - 0.1), "s": "whoosh"},
    {"t": r2(T["Si"] - 0.1), "s": "whoosh"},
    # pops / ticks sutiles en elementos clave
    {"t": r2(at("campo") + 0.1), "s": "click"},
    {"t": r2(T["ganó"] + 1.2), "s": "tick"},
    {"t": r2(at("opcional")), "s": "pop"},
    {"t": r2(at("rechazaba")), "s": "pop"},
    {"t": r2(at("venta")), "s": "click"},
    {"t": r2(at("revisar")+0.3), "s": "pop"},
    {"t": r2(at("campo", 1, 26) + 0.4), "s": "pop"},
    {"t": r2(at("subió") + 0.9), "s": "tick"},
    {"t": r2(at("campaña") + 0.25), "s": "tick"},
    {"t": r2(at("descuento")), "s": "tick"},
    {"t": r2(at("vendedor")), "s": "tick"},
    {"t": r2(at("quitar") - 0.05), "s": "pop"},
    {"t": r2(at("cotización")), "s": "pop"},
    {"t": r2(at("pedido")), "s": "pop"},
    {"t": r2(at("WhatsApp")), "s": "pop"},
    {"t": r2(at("todo", 1, 50) + 0.1), "s": "pop"},
    {"t": r2(at("potencial") + 0.7), "s": "pop"},
]

reel.update({
    "broll": broll,
    "golpes": golpes,
    "pasos": [],
    "subs": subs,
    "sfx": sfx,
    "whooshAuto": False,
    "caraYFuente": 0.56,
    "portada": {"cuadro": 0},
})
reel.pop("musica", None)  # sin música de fondo (pedido explícito)
escribir(P, reel)
for b in broll:
    print(f'{b["start"]:6.2f}–{b["end"]:6.2f}  {b["nombre"]}  t={b.get("t")}')
for g in golpes:
    print(f'{g["start"]:6.2f}–{g["end"]:6.2f}  golpe {g["nombre"]}')
