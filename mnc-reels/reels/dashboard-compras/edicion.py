"""Decisión de edición de "Dashboard de compras". Tiempos en segundos del video EN BRUTO;
se pasan al recortado con work/quedan.json. Escribe superior.json y props.json."""
import json
from pathlib import Path
B = Path(__file__).parent
Q = json.loads((B / "work/quedan.json").read_text())
R = json.loads((B / "reel.json").read_text())
m = lambda t: round(round(sum(max(0, min(e, t) - s) for s, e in Q) * 30) / 30, 4)
P = "reels/dashboard-compras/"

# Subtítulos: una línea por bloque, *palabra clave* en naranja. Mismo orden y palabras que el audio.
SUBS = """¿Cómo crear un *dashboard* | para el área de *compras* | de tu *empresa* | con *Claude* | sin *programar?*
Esto te puede *ahorrar* | muchísimo *dinero* y tiempo | y funciona con los *Excel* | que ya tienes
Necesitas tu *Excel* | con las *salidas* del almacén | Tu *inventario* actual
Muy *importante* | que puedas saber | qué *producto* te surte | cada *proveedor* | y cuáles son los días | de *entrega* promedio | y cuál es el *empaque* mínimo | o cuánto te surte | como *mínimo*
Y por último | tus *órdenes* de compra | actuales | Con tu *fecha* | y tu *llegada* estimada
Esta es *información* | que puedes sacar | de tu *ERP* | y que muy probablemente | ya la *tengas* | porque la tienes | que *trabajar* | cada vez que haces *compras*
Bueno ya que tengas eso | vas a crear | un nuevo *proyecto* | en *Claude* | Y aquí en *instrucciones* | del proyecto vas a *pegar* | la siguiente *información*
Es prácticamente esto | yo te lo voy a dejar | en los *comentarios* | no tienes que *comentar* nada
Bueno con esto | ya vas a poder *chatear* | con esa *información* | Y lo *único* | que tienes que hacer | es *actualizar* los archivos | cada vez que *quieras* | que se *actualice* | prácticamente
Después dentro | de este mismo *chat* | vas a crear un *artifact* | Es eso simplemente | una *miniapp* | que funciona | dentro de *Claude*
Y sí la vas a poder | *compartir* | con otros miembros | de tu *equipo* | Literal un *prompt* | así como este | Tienes tu *tablero*
y aparte de aquí | puedes *automatizar* luego | un *montón* más de cosas | Inclusive conectar | el *ERP* | a este tipo de interfaces | para que todo esto suceda | en *tiempo* *real*
y tú tengas un *tablero* | que te da *visibilidad* | sobre todo esto | Y esto te lo digo | para que *veas* nada más | y *dimensiones* | el *potencial* | de lo que se puede hacer
con *inteligencia* *artificial* | Y de cómo este tipo | de *tecnologías* | ahorita que estás a *tiempo* | las puedes *utilizar* | como tu *ventaja* competitiva | O más bien para *crear* | tu ventaja *competitiva*
Espero te haya *funcionado* | y ¿qué otra *área* | te gustaría | que *digitalizáramos* | o qué tipo de *negocio?* | Nos vemos"""
limpia = lambda w: w.rstrip(".,;:")
W, i, subs = R["palabras"], 0, []
for b in SUBS.replace("\n", " | ").split("|"):
    ws = []
    for tok in b.split():
        w = tok.strip("*")
        assert limpia(W[i]["w"]) == w, (i, W[i]["w"], w)
        ws.append({"w": w, **({"key": True} if tok[0] == "*" else {})}); i += 1
    subs.append({"start": W[i - len(ws)]["start"], "end": W[i - 1]["end"], "words": ws})
assert i == len(W), (i, len(W))
for a, b in zip(subs, subs[1:]):
    a["end"] = b["start"] if b["start"] - a["end"] < 0.45 else round(a["end"] + 0.2, 3)
subs[-1]["end"] = R["duracion"]

# Panel: solo en las ventanas en que Manuel está a cuadro. (id, tipo, inicio, fin, extras); "t" en bruto.
V = [
 [("T1_B1_titulo", "titulo", 4.9, 6.12, dict(t=[5.45])),
  ("T1_B2_ahorro", "video", 6.12, 7.3, dict(src="stock/dinero.mp4", texto="Ahorra *dinero* y *tiempo*", t=[6.2])),
  ("T1_B2_excel-a-tablero", "excel", 7.3, 9.3, dict(t=[7.84]))],
 [("T2_B4_sale-de-tu-erp", "erp", 27.5333, 29.5, dict(t=[28.55])),
  ("T2_B3_checklist", "checklist", 29.5, 31.45, {}),
  ("T2_extra_compras", "video", 31.45, 33.1667, dict(src="stock/montacargas.mp4", texto="Cada vez que haces *compras*", t=[31.76]))],
 [("T3_B6_logo-claude", "logo", 46.6667, 48.0, {}),
  ("T3_B7_actualiza-archivos", "video", 48.0, 50.3, dict(src="pantalla-excel.mp4", texto="*Actualiza* los archivos y listo", t=[48.26])),
  ("T3_B5_comentarios", "comentarios", 50.3, 52.0667, {})],
 [("T4_B9_artifact-miniapp", "artifact", 55.0333, 57.0, dict(t=[56.2])),
  ("T4_B9_tablero", "video", 57.0, 58.3, dict(src="pantalla-tablero.mp4", texto="Funciona dentro de *Claude*", t=[57.1])),
  ("T4_B9_compartela", "video", 58.3, 59.75, dict(src="stock/colegas.mp4", texto="*Compártela* con tu equipo", t=[58.95])),
  ("T4_B9_equipo", "equipo", 59.75, 61.2333, {})],
 [("T5_B11_erp-a-tablero", "erpvivo", 67.9, 70.6, dict(t=[69.4])),
  ("T5_B11_tiempo-real", "tiemporeal", 70.6, 72.0, dict(t=[71.2])),
  ("T5_B10_tablero", "video", 72.0, 73.0, dict(src="pantalla-tablero2.mp4")),
  ("T5_extra_visibilidad", "video", 73.0, 74.7, dict(src="stock/junta.mp4", texto="*Visibilidad* sobre todo", t=[73.05])),
  ("T5_extra_almacen", "video", 74.7, 76.7, dict(src="stock/almacen.mp4")),
  ("T5_extra_potencial", "video", 76.7, 78.55, dict(src="stock/presenta.mp4", texto="Dimensiona el *potencial*", t=[76.9])),
  ("T5_extra_ia", "ia", 78.55, 80.2, dict(t=[78.66, 79.2])),
  ("T5_extra_tecnologias", "video", 80.2, 82.0, dict(src="stock/oficina.mp4", texto="Este tipo de *tecnologías*", t=[80.95])),
  ("T5_extra_a-tiempo", "reloj", 82.0, 83.5, dict(t=[82.6])),
  ("T5_B12_ventaja", "ventaja", 83.5, 85.5, dict(t=[84.04, 84.4])),
  ("T5_B12_crear-ventaja", "crear", 85.5, 88.15, dict(t=[86.3, 86.88])),
  ("T6_extra_funciono", "video", 88.15, 89.3, dict(src="stock/sonrie.mp4")),
  ("T6_B13_que-area", "cierre", 89.3, 94, dict(t=[90.4, 91.0, 91.6, 92.1]))],
]
panel, sfx = [], []
for v in V:
    for k, (id_, tipo, a, b, x) in enumerate(v):
        a_, x = m(a), dict(x)
        b_ = m(b) if b < 94 else R["duracion"]
        if "src" in x: x["src"] = P + x["src"]
        if "t" in x:
            x["t"] = [round(m(t) - a_, 3) for t in x["t"]]
            sfx += [{"t": round(a_ + t, 3), "s": "pop"} for t in x["t"]]
        if tipo == "checklist": sfx += [{"t": round(a_ + 0.3 + j * 0.22, 3), "s": "tick"} for j in range(4)]
        if tipo in ("logo", "comentarios", "equipo"): sfx.append({"t": round(a_ + 0.15, 3), "s": "pop"})
        panel.append(dict(id=id_, tipo=tipo, start=a_, end=b_, **x, **({"primero": True} if k == 0 else {}), **({"ultimo": True} if k == len(v) - 1 else {})))
# Whoosh: exactamente 3 en todo el video (gancho, mitad y cierre)
sfx += [{"t": m(t), "s": "whoosh"} for t in (4.9, 46.6667, 89.3)]
assert sum(s["s"] == "whoosh" for s in sfx) == 3
out = dict(slug=R["slug"], duracion=R["duracion"], manuel=R["manuel"], subY=1570, subs=subs, panel=panel, sfx=sfx)
(B / "superior.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
(B / "work/props.json").write_text(json.dumps({"superior": out}, ensure_ascii=False))
print("subs", len(subs), "más corto", min(round(s["end"] - s["start"], 2) for s in subs), "| más largo (car.)", max(len(" ".join(w["w"] for w in s["words"])) for s in subs), "| clips", len(panel))
for c in panel: print(f'{c["start"]:6.2f}–{c["end"]:6.2f} {c["end"]-c["start"]:.2f}s {c["id"]}')
