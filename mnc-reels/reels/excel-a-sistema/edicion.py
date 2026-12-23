"""Decisión de edición: subtítulos a mano (siguen el audio), clips y efectos → reel.json"""
import json, sys
from pathlib import Path
D = Path(__file__).parent; r = json.loads((D / "reel.json").read_text())
SUBS = """Te voy a *enseñar|a convertir el *Excel|que más *odias|de tu trabajo|a un *sistema|creado con|inteligencia *artificial|que se puede actualizar|en *tiempo *real
Y si crees|que solamente esto|es para *ingenieros|te estás *descartando|tú solito|y alguien|de tu misma *oficina|que probablemente|no *programa|sí lo va a *intentar|y a esa *persona|es a la que|la van a buscar|para *oportunidades|Así que *quédate|que te enseño
El primer *paso|es escoger el *Excel|que más *odias|Puede ser|el de *garantías|el de *compras|el de *ventas|el que tú quieras|Ese que llenan|entre *varios|y nadie sabe|su última *versión|yo voy a usar|el de *inventarios
Después se lo vas|a subir a *Claude|y se lo vas a *explicar|como si lo explicaras|a alguien|que está entrando *hoy|a trabajar|a la *empresa|¿Quién lo *llena?|¿Qué es lo que|se *mueve|todos los días?|¿Qué es lo que|te *urge saber?|Y si no sabes|cómo explicárselo|dile que te haga|*preguntas
Después ya que|lo tenga *claro|le vas a pedir|que te construya|un *artifact|es prácticamente|una mini *app|que vive dentro|de *Claude|Y el *truco|y lo que|no se te puede ir|es pedirle|que lo haga|en una *base de *datos|*compartida|Si no|nada más|se va a ver *bonito|pero va a ser algo|que solamente|va a funcionar|en tu *computadora
Después|el siguiente paso|es *probarlo|Asegúrate|de que todo *funcione|Si algo no te gusta|o le quieres|*agregar algo|ahí mismo|en el *chat|le dices *literal|qué es lo que|quieres *agregar|o qué es lo que|te gustaría *cambiar|Después de ahí|pruébalo|una *semana|junto con el *Excel|para asegurar|que todo|esté *cuadrando|y que funcione|*correctamente
Luego ahí tiene|el botón de *Share|para que lo puedas|*compartir|con quien tú quieres|Y ya que lo tengas|listo y *funcionando|me *cuentas|qué tanto *tiempo|lograste *ahorrar|con esto|Y ya sabes|que si quieres|más *tutoriales|y tipo|de este contenido|esta *cuenta|es para *ti|Nos vemos""".replace("\n", "|").split("|")
W = r["palabras"]; i = 0; subs = []
n = lambda s: s.lower().strip(".,;:¿?¡!*")
for b in SUBS:
    ws = []
    for tok in b.split():
        assert n(tok) == n(W[i]["w"]), (b, tok, W[i])
        ws.append({"w": tok.strip("*"), "start": W[i]["start"], **({"key": True} if "*" in tok else {})}); i += 1
    subs.append({"start": ws[0]["start"], "end": W[i - 1]["end"], "words": ws})
assert i == len(W), (i, len(W))
for a, b in zip(subs, subs[1:]):
    a["end"] = b["start"] if b["start"] - a["end"] < 0.45 else a["end"] + 0.1
V = lambda x: f"reels/excel-a-sistema/br/{x}.mp4"
C = [
 dict(id="T1_B1_excel_a_sistema", start=0, end=3.633, anim="transforma", beats=[1.72, 2.72]),
 dict(id="T1_B2_solo_ingenieros", start=8.1, end=10.967, video=V("programadores"), texto="¿Solo para ingenieros?", textoEn=8.8, tachadoEn=10.15),
 dict(id="T1_B2_te_descartas", start=10.967, end=13.1, video=V("frustrado"), texto="Te descartas tú solito", textoEn=11.6),
 dict(id="T1_B3_si_lo_intenta", start=13.1, end=17.6, anim="siluetas", beats=[13.4, 15.02, 16.6]),
 dict(id="T1_B3_oportunidades", start=17.6, end=21.167, video=V("oportunidad"), texto="Oportunidades", textoEn=20.0),
 dict(id="T1_B3_te_enseno", start=21.167, end=23.433, anim="flujo"),
 dict(id="T2_B4_areas", start=26.467, end=30.333, anim="etiquetas", beats=[27.1, 28.1, 28.82, 29.4], paso="Paso 1"),
 dict(id="T2_B4_archivos", start=30.333, end=33.05, anim="archivos"),
 dict(id="T2_B4_inventarios", start=33.05, end=34.9, video=V("inventario"), texto="Inventarios", textoEn=33.9),
 dict(id="T3_B5_subelo", start=34.9, end=36.7, anim="subir", beats=[35.8], paso="Paso 2"),
 dict(id="T3_B5_explicaselo", start=36.7, end=38.6, video=V("chat"), texto="Explícaselo"),
 dict(id="T3_B5_alguien_nuevo", start=38.6, end=40.867, video=V("nuevo"), texto="Como a alguien nuevo"),
 dict(id="T3_B5_preguntas", start=40.867, end=44.867, anim="preguntas", beats=[40.95, 41.84, 43.28]),
 dict(id="T3_B5_no_sabes_como", start=44.867, end=46.5, video=V("teclea"), texto="¿No sabes cómo?"),
 dict(id="T3_B5_tip", start=46.5, end=48.267, anim="tip", beats=[47.1]),
 dict(id="T4_B6_pidelo", start=48.267, end=50.0, video=V("prompt"), paso="Paso 3"),
 dict(id="T4_B6_artifact", start=50.0, end=52.567, video=V("tablero"), texto="Pídele un artifact", textoEn=50.6),
 dict(id="T4_B6_miniapp", start=52.567, end=56.333, anim="miniapp", beats=[52.75, 53.92]),
 dict(id="T4_B7_truco", start=56.333, end=61.533, anim="truco", beats=[56.75, 59.3, 60.24]),
 dict(id="T4_B7_sin_con", start=61.533, end=65.9, anim="sincon", beats=[61.55, 63.9]),
 dict(id="T5_B8_pruebalo", start=68.033, end=69.85, video=V("escaner"), paso="Paso 4", texto="Pruébalo"),
 dict(id="T5_B8_no_te_gusta", start=69.85, end=71.5, video=V("dos"), texto="¿Algo no te gusta?"),
 dict(id="T5_B8_en_el_chat", start=71.5, end=73.15, video=V("respuesta"), texto="Pídelo en el chat"),
 dict(id="T5_B8_cambios", start=73.15, end=75.867, anim="cambios", beats=[73.64, 74.6]),
 dict(id="T5_B9_semana", start=75.867, end=78.6, anim="calendario", beats=[77.05], paso="Paso 5"),
 dict(id="T5_B9_cuadra", start=78.6, end=81.667, anim="cuadra", beats=[79.2, 79.6]),
 dict(id="T6_B10_share", start=81.667, end=83.933, video=V("share"), texto="Botón Share", textoEn=82.6),
 dict(id="T6_B11_equipo", start=86.733, end=88.45, video=V("choca"), texto="Listo y funcionando", textoEn=87.4),
 dict(id="T6_B11_cuanto_tiempo", start=88.45, end=91.267, anim="tiempo", beats=[88.6, 90.1]),
 dict(id="T6_B11_tutoriales", start=91.267, end=94.35, anim="tutoriales", beats=[92.2]),
 dict(id="T6_B11_cierre", start=94.35, end=r["duracion"], anim="cierre", beats=[94.45, 94.66, 94.97, 95.38, 95.59]),
]
# Correcciones de Lizy (v2): Manuel solo, sin panel, en 0:00-0:23, en el B-roll de 0:40, en el truco y desde 1:08
QUITAR = {"T3_B5_alguien_nuevo", "T4_B7_truco"}
C = [c for c in C if 23.5 < c["start"] < 68 and c["id"] not in QUITAR]
# Whoosh: SOLO 3 en todo el video, sobre cambios visibles (sale la pantalla, sale el panel, entra la pantalla de Share)
X = [dict(t=t, s="whoosh", vol=.45) for t in (8.0, 56.25, 83.85)]
pop = [1.72, 2.72, 16.6, 20.0, 27.1, 28.1, 28.82, 29.4, 32.08, 33.9, 36.3, 40.95, 41.84, 43.28, 50.6, 60.24, 61.7, 63.9, 73.64, 74.6, 79.6, 82.6, 90.1]
X += [dict(t=t, s="pop", vol=.22) for t in pop] + [dict(t=10.15, s="click", vol=.3)] + [dict(t=77.05 + i * .17, s="tick", vol=.2) for i in range(7)]
# Los demás efectos solo suenan si su gráfico sigue en pantalla
X = [x for x in X if x["s"] == "whoosh" or any(c["start"] <= x["t"] < c["end"] for c in C)]
assert sum(x["s"] == "whoosh" for x in X) == 3
r.update(subs=subs, clips=C, sfx=X, broll=[], golpes=[]); (D / "reel.json").write_text(json.dumps(r, ensure_ascii=False, indent=1))
print(len(subs), "subs", len(C), "clips", "máx", max(len(" ".join(w["w"] for w in s["words"])) for s in subs))
