#!/usr/bin/env python3
"""Arma reel.json de "aprovechar-ia": subtítulos y escenas ancladas a las palabras de Manuel."""
import json, os, re, sys
from pathlib import Path
os.environ["MNC_MAX_CAR"] = "23"
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent.parent / "scripts"))
from bloques import bloques, limpiar
from comun import duracion, escribir, leer, norm

R = "reels/aprovechar-ia/"
base = leer(AQUI / "work/base.json") if (AQUI / "work/base.json").exists() else leer(AQUI / "reel.json")
pal = base["palabras"]

def unir(frase, sep=" "):
    ks = frase.split(); i = 0
    while i <= len(pal) - len(ks):
        if [norm(p["w"]) for p in pal[i:i+len(ks)]] == [norm(k) for k in ks]:
            pal[i:i+len(ks)] = [{**pal[i], "w": sep.join(p["w"] for p in pal[i:i+len(ks)]), "end": pal[i+len(ks)-1]["end"]}]
        i += 1
plano = [(norm(x), p["start"], p["end"]) for p in pal for x in p["w"].split()]
def T(frase, n=1, fin=False):
    ks = [norm(k) for k in frase.split()]
    for i in range(len(plano) - len(ks) + 1):
        if [x[0] for x in plano[i:i+len(ks)]] == ks:
            n -= 1
            if n == 0: return plano[i+len(ks)-1][2] if fin else plano[i][1]
    sys.exit(f"No encuentro: {frase}")

for fr in ("Forward Deployed Engineer", "inteligencia artificial", "5 mil", "35 mil", "súper moda"): unir(fr)
for p in list(pal):
    if p["w"].startswith("los resultados"):
        i = pal.index(p); m = p["start"] + .12
        pal[i:i+1] = [{**p, "w": "los", "end": m}, {**p, "w": "resultados,", "start": m}]
subs = bloques(pal)
# palabras clave a mano (una por bloque); si el bloque no trae ninguna, queda la automática
CLAVE = set(map(norm, """profesionalmente directos empresas trabajo quitar alguien real correos escoger menos antes transición quédate crecer
habilidades faltan semana nuevo radar dirección anclaje entiende empresa soluciones tercera nadie cumples negocio completo área principio cliente cobra
atoras falta mapear siéntate persona construir lograr artifact claude compras pedir ventas cotizador escoge empezando conociendo traducirlo resultados
hiciste lograste tablero tomaba ahora número comunicar platicar conozco ayudar funcionando trabajamos funcionado muchas beneficiar digitalizar latinoamérica
rápido loco intentar granito personas oportunidades""".split())) | {"inteligencia artificial", "5 mil", "35 mil", "super moda", "forward deployed engineer", "academyclaudecom"}
for b in subs:
    hay = [w for w in b["words"] if norm(w["w"]) in CLAVE]
    if hay:
        for w in b["words"]: w.pop("key", None)
        hay[-1]["key"] = True
    elif len(b["words"]) > 1 and max(len(w["w"]) for w in b["words"]) < 8:
        for w in b["words"]: w.pop("key", None)

ST = lambda n: f"{R}stock/{n}.mp4"
E = []
def e(clip, id, t, **p): E.append(dict(clip=clip, id=id, start=t, p=p))
def rel(t, *a): return round(T(*a) - t, 2)

# TOMA 1
e("T1_B1_crece", "crece", 0)
e("T1_B1_crece", "cambios", T("para crecer") - .2)
t = T("Porque seamos") - .1; e("T1_B1_crece", "stock", t, src=ST("junta"), texto="Todas las empresas")
e("T1_B1_crece", "stock", T("viendo cómo") - .05, src=ST("estadisticas"), texto="¿Cómo usamos la IA?", tono="naranja")
t = T("El dicho") - .1; e("T1_B2_dicho", "dicho", t, t2=rel(t, "te lo va"))
e("T1_B2_dicho", "stock", T("es totalmente") - .9, src=ST("enfocado"), texto="Quien la sabe usar", tono="naranja")
t = T("Así que si"); e("T1_B3_correos", "stock", t - .15, src=ST("laptop"))
e("T1_B3_correos", "correos", T("para hacer correos") - .2)
t = T("van a escoger"); e("T1_B3_correos", "rebasa", t, t2=rel(t, "pero que empezó"))
e("T1_B3_correos", "stock", T("apoyar en toda") - .5, src=ST("equipo"), texto="Apoya en la transición")
t = T("Así que mejor") - .1; e("T1_B4_promesas", "stock", t, src=ST("oficina"), texto="Quédate", tono="naranja")
t = T("cómo crecer") - .25; e("T1_B4_promesas", "promesas", t, ts=[.1, rel(t, "qué habilidades"), rel(t, "qué hacer")])
# TOMA 2
t = T("Un puesto nuevo") - .1
e("T2_B5_vacantes", "captura", t, src=R + "cap_tc.png", de=[0, 40, 1], a=[-430, -190, 1.4], fondo="#141414", fuente="Fuente: TechCrunch, 30 jul 2026")
t = T("pasó de") - .1; e("T2_B5_vacantes", "barras", t, t2=rel(t, "a 35 mil"))
e("T2_B5_vacantes", "radar", T("entonces probablemente"))
e("T2_B5_vacantes", "stock", T("o pronto va") , src=ST("presenta"), texto="Pronto lo verá tu dirección")
e("T2_B5_vacantes", "captura", T("y ese es"), src=R + "cap_fortune.png", de=[20, 8, 1.0], a=[0, 0, 1.06], marco=[120, 368], fuente="Fuente: Fortune, 3 sep 2026")
e("T2_B6_fde", "fde", T("El puesto se") - .1)
e("T2_B6_fde", "logos", T("y es prácticamente") )
t = T("que entiende cómo"); e("T2_B6_fde", "stock", t, src=ST("explica"), texto="Entiende la empresa")
e("T2_B6_fde", "stock", T("construye soluciones") - .1, src=ST("codigo"), texto="Construye con IA", tono="naranja")
t = T("De hecho") - .1; e("T2_B7_banco", "captura", t, src=R + "cap_palantir_lista.png", de=[0, -70, .93], a=[0, -330, .93], marco=[120, 368], fondo="#F5F5F5", fuente="Fuente: Palantir, vacantes, 23 dic 2026")
t = T("este rol tiene") - .2; e("T2_B7_banco", "banco", t, t3=rel(t, "hay una tercera"))
e("T2_B7_banco", "checklist", T("Vamos con las") - .05)
# TOMA 3
e("T3_B8_pata1", "pata", T("Lo primero es") - .05, n=1, l1="Entiende el", l2="negocio completo")
t = T("no nada más") - .1; e("T3_B8_pata1", "areas", t, t2=1.0)
t = T("explica de principio") - .5; e("T3_B8_pata1", "linea", t, t2=rel(t, "hasta que se le"), t3=rel(t, "Si te atoras"))
t = T("y busca en"); e("T3_B9_mapea", "google", t)
e("T3_B9_mapea", "stock", T("mapear un proceso") + .75, src=ST("platica"), texto="30 min con esa persona", tono="naranja")
# TOMA 4
e("T4_B10_pata2", "pata", T("La segunda es") - .05, n=2, l1="Construye", l2="con IA", logo="claude")
e("T4_B10_pata2", "stock", T("o por lo menos"), src=ST("pizarron"), texto="¿Qué se puede lograr?")
e("T4_B10_pata2", "artifact", T("Vamos a empezar") - .1)
e("T4_B10_pata2", "stock", T("Si estás en compras") - .3, src=ST("almacen2"), texto="Compras")
t = T("haz un tablero") - .05; e("T4_B10_pata2", "tablero", t, t2=rel(t, "qué pedir"))
e("T4_B10_pata2", "cotizador", T("Si estás en ventas") - .05)
e("T4_B11_casos_de_uso", "url", T("Y si no sabes") - .05)
t = T("academy.claude.com") + .2
e("T4_B11_casos_de_uso", "captura", t, src=R + "cap_usecases.png", de=[0, 0, 1], a=[0, -720, 1])
e("T4_B11_casos_de_uso", "captura", T("y escoge uno"), src=R + "cap_usecases_sales.png", de=[0, 0, 1], a=[0, -330, 1])
e("T4_B11_casos_de_uso", "empieza", T("Sigue empezando") - .1)
# TOMA 5
e("T5_B12_pata3", "pata", T("La tercera que") - .1, n=3, l1="Tradúcelo a", l2="resultados")
e("T5_B12_pata3", "stock", T("es aprende a") + .3, src=ST("estadisticas"), desde=2, texto="Que se note en números", tono="naranja")
t = T("La clave aquí") - .1; e("T5_B12_pata3", "lograste", t, t1=rel(t, "lo que hiciste") + .1, t2=rel(t, "lo que lograste"))
t = T("En lugar de") - .1; e("T5_B12_pata3", "hice", t, t1=rel(t, "tablero con"))
t = T("dile esto") - .05; e("T5_B13_antes_ahora", "antes", t, t2=rel(t, "y ahora toma"))
e("T5_B13_antes_ahora", "stock", T("Mídelo en") - .1, src=ST("reloj"), texto="Con tu número real", tono="naranja")
e("T5_B13_antes_ahora", "stock", T("Si tú logras") - .05, src=ST("presenta"), desde=1, texto="Comunica resultados")
e("T5_B13_antes_ahora", "stock", T("te aseguro"), src=ST("explica"), desde=2, texto="Querrán platicar contigo", tono="naranja")
# TOMA 6
e("T6_B14_latam", "stock", T("Esto ya le") - .15, src=ST("llegan"), texto="Ya está pasando")
e("T6_B14_latam", "stock", T("mi intención aquí") - .05, src=ST("colegas"), texto="La intención: ayudar", tono="naranja")
e("T6_B14_latam", "stock", T("lo que veo que") - .2, src=ST("preguntas"), texto="Lo que funciona en empresas")
e("T6_B14_latam", "gente", T("Lo que me ha") + .9)
e("T6_B14_latam", "mapa", T("y podamos digitalizar") - .1, t1=.6)
e("T6_B15_digitalizar", "stock", T("Y tírenme de") - .1, src=ST("zocalo"))
t = T("yo voy a") - .1; e("T6_B15_digitalizar", "granito", t, t1=rel(t, "granito de arena"))
e("T6_B15_digitalizar", "stock", T("para que más personas") , src=ST("bellasartes"), texto="Más oportunidades")
e("T6_B15_digitalizar", "cierre", T("oportunidades") - .1)

fin = round(duracion(AQUI.parent.parent / "public" / R / "manuel.mp4"), 3)
for a, b in zip(E, E[1:] + [dict(start=fin)]):
    a["start"] = round(a["start"], 3); a["end"] = round(b["start"], 3)
    assert a["end"] - a["start"] > .9, a

# Sonido: SOLO 3 whoosh (inicio del rol, pata 2 y cierre); el resto, pop/tick/click suaves
sfx = [{"t": round(T(f) - .15, 2), "s": "whoosh"} for f in ("Un puesto nuevo", "La segunda es", "Esto ya le")]
for x in E:
    p, s = x["p"], x["start"]
    if x["id"] == "stock" and p.get("texto"): sfx.append({"t": s + .2, "s": "pop"})
    if x["id"] in ("dicho", "rebasa", "tablero", "antes"): sfx.append({"t": s + p["t2"], "s": "pop"})
    if x["id"] == "promesas": sfx += [{"t": s + q, "s": "pop"} for q in p["ts"]]
    if x["id"] == "barras": sfx.append({"t": s + p["t2"] + .9, "s": "tick"})
    if x["id"] in ("banco", "linea"): sfx.append({"t": s + p["t3"], "s": "click"})
    if x["id"] == "pata": sfx.append({"t": s + .05, "s": "click"})
    if x["id"] == "lograste": sfx.append({"t": s + p["t2"], "s": "pop"})
    if x["id"] == "logos": sfx += [{"t": s + .15 + i * .25, "s": "pop"} for i in range(3)]
    if x["id"] in ("fde", "artifact", "url", "crece"): sfx.append({"t": s + .3, "s": "pop"})
    if x["id"] == "granito": sfx.append({"t": s + p["t1"] + .55, "s": "tick"})
sfx.append({"t": fin + .05, "s": "pop"})
for x in sfx: x["t"] = round(x["t"], 2)

escribir(AQUI / "reel.json", {**{k: base[k] for k in ("slug", "manuel", "cortes")}, "duracion": round(fin + 2.2, 3), "finVoz": fin,
    "bajarManuel": 100, "subY": 572, "palabras": pal, "subs": subs, "escenas": E, "sfx": sorted(sfx, key=lambda x: x["t"])})
for x in E: print(f'{x["start"]:7.2f} {x["end"]-x["start"]:5.2f} {x["clip"]:22} {x["id"]:10} {x["p"].get("texto","")}')
print(len(E), "escenas;", max(len(" ".join(w["w"] for w in b["words"])) for b in subs), "car. máx")
print(" | ".join(" ".join(("*"+w["w"]+"*") if w.get("key") else w["w"] for w in b["words"]) for b in subs))
