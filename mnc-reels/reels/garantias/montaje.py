#!/usr/bin/env python3
"""Arma reel.json del reel «garantías» (formato franja). Los tiempos de abajo son del video en
bruto y se re-mapean cuadro por cuadro al video ya recortado por preparar.py."""
import json, sys
from pathlib import Path
R = Path(__file__).resolve().parent
sys.path.insert(0, str(R.parent.parent / "scripts"))
import preparar as pr
from bloques import limpiar

pal = json.loads((R / "work/palabras_ok.json").read_text())
sil, total = pr.silencios(R / "raw/limpio.mov")
cor = []
for s, e in sil:
    a, b = (0.0 if s <= 0.05 else s + pr.PAD_DESPUES), (total if e >= total - 0.05 else e - pr.PAD_ANTES)
    if b - a >= pr.MIN_CORTE:
        cor += pr.restar(a, b, [(p["start"], p["end"]) for p in pal])
NF = 3277
# Cuadros quitados en cada corte, medidos en el video recortado (cambios de escena reales)
QUITADOS = [8, 5, 5]
fuera = {round(s * 30 + 0.5) + j for (s, _), q in zip(cor, QUITADOS) for j in range(q)}
queda = [i not in fuera for i in range(NF)]
acc = [0]
for q in queda:
    acc.append(acc[-1] + q)
m = lambda t: round(acc[min(NF, round(t * 30))] / 30, 4)

# Subtítulos: bloques por frase natural (≤ 24 caracteres); *palabra* = naranja. Siguen el audio.
SUBS = """¿Cómo crear|un *dashboard*|de *garantías*|con *inteligencia*|artificial|sin necesidad|de saber *programación*?
Con este *tablero*|rápidamente leímos|*200* reclamos|de garantía|y encontramos|que casi *la mitad*|son de la *misma falla*|y que *casi todos*|vienen de un solo|*proveedor*
Así que no te vayas|a perder el *video*|porque esto|puede *funcionarte*|para tu *negocio*|o *trabajo*|Aquí va|el *paso a paso*
Para hacer esto|lo *primero*|que necesitamos|son *dos Exceles*
El *primero* es|tener tu *base de datos*|puede ser en *Excel*|o bajarlo del *ERP*|con toda la parte|de *garantías* que tienes|Desde *cuándo* se creó|la garantía|el *modelo*|qué fue lo que dijo|exactamente el *cliente*|y el *estatus*
Y seguramente|esta *información*|ya la tienes en *Excel*|o en algún *sistema*|y la puedes *descargar*
Lo siguiente|que tenemos que tener|es los *Exceles*|de tus *lotes*|de fabricación|o de tus *entradas*|al *inventario*|en caso de que sea|de *distribución*
En este ejemplo|podemos *relacionar*|por el *lote* de fabricación|Este es el *Excel*|donde están|los *reclamos*|y aquí está el *lote*|de fabricación|del que provino|el *producto*|donde hay el *reclamo*
Entonces con esta|*información*|vamos a poder saber|*exactamente*|qué *lotes* son|los que *más reclamos*|tienen|y qué *proveedores*|son los que surten|los *productos*|de ese *lote*
Que tengas eso|te vas a ir a *Claude*|y vas a crear|un *nuevo proyecto*|Vas a poner *garantías*|y le vas a picar|en la *tuerquita* de acá
Aquí en *instrucciones*|vas a *pegar* lo siguiente|Es este *prompt*|que te voy a dejar yo|en los *comentarios*
Este te va a pedir|por los *archivos*|se los *subes*|Lo primero|que te va a hacer|va a ser un *reporte*
Ya que lo hayas|*revisado* después|le vas a pedir|que te cree un *artifact*
Miren nada más|esto ya quedó|totalmente *listo*|Y además lo puedes|*compartir*|con cualquier persona|de tu *equipo*|y se *actualiza*|en tiempo real
Claro si le vas|*actualizando* los Exceles
Ahora si quisieras|hacer esto de forma|totalmente *automática*|también se puede|Lo único que hay|que *automatizar*|es la *descarga*|de información del *ERP*
Algunas|*automatizaciones*|para que esto pueda|suceder en *tiempo real*
Espero te haya|*funcionado*|y dime qué otra cosa|te gustaría ver|cómo se *digitaliza*|o cómo puedes|*eficientarlo* con *Claude*|¡Nos vemos!"""
bl = [b for l in SUBS.split("\n") for b in l.split("|")]
n = lambda w: limpiar(w).strip("¿?¡!").lower()
subs, k = [], 0
for b in bl:
    key, ws, ini = False, [], k
    for w in b.split():
        a = w.startswith("*") or w.startswith("¿*")
        key = key or a
        txt = w.replace("*", "")
        assert n(txt) == n(pal[k]["w"]), (b, txt, pal[k])
        ws.append({"w": txt, **({"key": True} if key else {})})
        if w.rstrip("?!").endswith("*"):
            key = False
        k += 1
    tx = " ".join(x["w"] for x in ws)
    assert len(tx) <= 26, tx
    subs.append({"start": m(pal[ini]["start"]), "_f": m(pal[k - 1]["end"] + 0.2), "words": ws})
assert k == len(pal), (k, len(pal))
for a, b in zip(subs, subs[1:] + [None]):
    a["end"] = b["start"] if b and b["start"] - a["_f"] < 0.4 else a["_f"]
    del a["_f"]

# Tomas de cara y cuánto se recorre a Manuel hacia abajo (sin zoom) para que el panel no toque su pelo
TOMAS = [(5.3, 12.7, 0), (12.7, 18.2333, 44), (18.2333, 21.2, 36), (33, 37.3, 54), (56.6, 62.1333, 0),
         (90.2, 92.4333, 8), (92.4333, 96.0333, 24), (96.0333, 108.1667, 76), (108.1667, NF / 30, 48)]
S = "reels/garantias/stock/"
E = [  # id, tipo, inicio, extras   (cada escena termina donde empieza la siguiente de su toma)
 [("T1_B1a_tablero-equipo", "stock", 5.3, dict(src=S + "junta.mp4", desde=1.6, y=18, texto="Tablero de garantías")),
  ("T1_B2a_200-reclamos", "reclamos200", 6.7, {}),
  ("T1_B2b_misma-falla", "pastel", 8.6, dict(h=[9.98])),
  ("T1_B3a_proveedor", "proveedor", 10.68, dict(h=[11.72])),
  ("T1_B1b_sin-programar", "sinprogramar", 12.7, {}),
  ("T1_B3b_negocio", "stock", 14.6, dict(src=S + "almacen.mp4", desde=1, y=20, texto="Para tu negocio o trabajo")),
  ("T1_B3c_paso-a-paso", "pasos", 16.62, {}),
  ("T2_B4a_captura", "stock", 18.2333, dict(src=S + "teclado.mp4", desde=1, y=55)),
  ("T2_B4b_dos-excel", "dosexcel", 19.6, {}), 21.2],
 [("T2_B5a_columnas", "columnas", 33, {}), ("T2_B5b_descargar", "sistema", 34.9, {}), 37.3],
 [("T3_B7a_lotes", "stock", 56.6, dict(src=S + "montacargas.mp4", desde=1, y=45, texto="¿Qué lote falla más?")),
  ("T3_B7b_proveedores", "stock", 58.4, dict(src=S + "bodega.mp4", desde=2, y=40, texto="¿Qué proveedor lo surte?")),
  ("T3_B7c_relacion", "relacion", 60.0, {}), 62.1333],
 [("T5_B11_se-actualiza", "actualiza", 90.2, {}),
  ("T6_B12a_operacion", "stock", 92.4333, dict(src=S + "fabrica.mp4", desde=1, y=50)),
  ("T6_B12b_automatica", "switch", 93.7, dict(h=[94.32])),
  ("T6_B12c_erp", "erp", 95.8, dict(h=[96.7, 98.4])),
  ("T6_B12d_automatizaciones", "stock", 99.55, dict(src=S + "resultados.mp4", desde=1.5, y=22)),
  ("T6_B12e_tiempo-real", "vivo", 100.75, dict(h=[101.6])),
  ("T6_B13a_equipo", "stock", 102.42, dict(src=S + "equipo.mp4", desde=1, y=25)),
  ("T6_B13b_pregunta", "pregunta", 103.75, {}),
  ("T6_B13c_claude", "claude", 106.36, dict(src="reels/garantias/claude.svg")), NF / 30]]
esc = []
for g in E:
    for x, y in zip(g, g[1:]):
        a, b = x[2], (y if isinstance(y, (int, float)) else y[2])
        d = dict(x[3])
        h = d.pop("h", None)
        e = {"id": x[0], "tipo": x[1], "start": m(a), "end": m(b), **d}
        if h:
            e["hitos"] = [round(m(v) - m(a), 3) for v in h]
        esc.append(e)
# Pedido de Lizy: fuera los B-rolls del 0:14 y 0:18, y nada de gráficos desde 1:32 (toma 6): solo Manuel y subtítulos
FUERA = {"T1_B3b_negocio", "T2_B4a_captura"}
LIMPIO = 92.4333  # tiempo en bruto; 1:32 en el video final
esc = [e for e in esc if e["id"] not in FUERA and e["start"] < m(LIMPIO)]
fin = m(NF / 30)
by = {e["id"]: e for e in esc}
at = lambda i, d=0.0: round(by[i]["start"] + d, 3)
# Solo 3 whoosh en todo el video; lo demás, efectos cortos y suaves
sfx = [{"t": at("T1_B1a_tablero-equipo"), "s": "whoosh", "v": 0.32}, {"t": at("T3_B7a_lotes"), "s": "whoosh", "v": 0.32}, {"t": at("T5_B11_se-actualiza"), "s": "whoosh", "v": 0.32}]
P = lambda i, *ds, s="pop", v=0.16: sfx.extend({"t": at(i, d), "s": s, "v": v} for d in ds)
P("T1_B2a_200-reclamos", 0.72, s="tick", v=0.3); P("T1_B2b_misma-falla", by["T1_B2b_misma-falla"]["hitos"][0]); P("T1_B3a_proveedor", by["T1_B3a_proveedor"]["hitos"][0])
P("T1_B1b_sin-programar", 0.35); P("T1_B3c_paso-a-paso", 0.12, 0.34, 0.56, s="tick", v=0.25); P("T2_B4b_dos-excel", 0.05, 0.35)
P("T2_B5a_columnas", 0.12, 0.38, 0.64, 0.9, s="tick", v=0.22); P("T2_B5b_descargar", 0.9); P("T3_B7c_relacion", 0.78)
P("T5_B11_se-actualiza", 0.7)
out = {"slug": "garantias", "duracion": fin, "finVideo": fin, "manuel": "reels/garantias/manuel.mp4",
       "tomas": [{"start": m(a), "end": m(b), **({"baja": 0, "limpia": True} if a >= LIMPIO else {"baja": d})} for a, b, d in TOMAS], "escenas": esc, "sfx": sorted(sfx, key=lambda s: s["t"]), "subs": subs}
(R / "reel.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
print("fin", fin, "dur", out["duracion"], "cortes", [(round(a, 2), round(b, 2)) for a, b in cor], "whoosh", sum(s["s"] == "whoosh" for s in sfx))
for e in esc: print(e["id"], e["start"], round(e["end"] - e["start"], 2), e.get("hitos", ""))
