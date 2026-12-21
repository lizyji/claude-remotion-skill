#!/usr/bin/env python3
"""Línea de tiempo del reel FDE: escenas y SFX en segundos del BRUTO -> escenas.json y subs.ass (tiempo ya recortado)."""
import json, re, sys, unicodedata
from pathlib import Path
D = Path(__file__).parent
R = json.load(open(D / "reel.json"))
Q = R["quedan"]

def T(t):
    a = 0
    for s, e in Q:
        if t <= s: return round(a, 3)
        if t <= e: return round(a + t - s, 3)
        a += e - s
    return round(a, 3)

# (inicio en bruto, id de B-roll, tipo, props). marcas "m" = instantes (bruto) en que entra cada elemento.
E = [
 (0.0,  "T1_B1a_dos_caminos", "caminos", dict(m=[0, 2.3], foco="op")),
 (3.45, "T1_B1b_no_te_saltes", "stock", dict(src="33034", txt="No te saltes *este video*")),
 (5.2,  "T1_B1c_amenaza", "caminos", dict(m=[5.1, 6.7], foco="am")),
 (7.6,  "T2_B2a_todo_lo_que_pasa", "stock", dict(src="4401", txt="Todo está *cambiando*")),
 (10.6, "T2_B2b_mundo_incierto", "brujula", dict(m=[11.74, 12.2])),
 (13.2, "T2_B2c_decisiones", "stock", dict(src="15753", txt="¿Por dónde *abrir camino*?")),
 (15.3, "T2_B2d_mas_dificil", "stock", dict(src="41576", txt="Cada vez *más difícil*")),
 (17.3, "T2_B3a_barrera_baja", "barrera", dict(m=[17.7, 19.26, 20.14])),
 (20.6, "T2_B3b_cualquiera", "stock", dict(src="41643", txt="Cualquiera hace software *con IA*")),
 (24.1, "T2_B4a_ya_tienes_software", "software", dict(m=[24.8, 25.9])),
 (26.6, "T2_B4b_amenazados", "stock", dict(src="8843", txt="*Amenazados* por los cambios")),
 (29.1, "T2_B5a_negocio_tradicional", "stock", dict(src="41228", txt="Negocio *tradicional*")),
 (30.82,"T2_B5b_quien_llega_primero", "carrera", dict(m=[31.0, 32.88])),
 (35.75,"T3_B6a_implementar_ia", "stock", dict(src="42666", txt="Implementar *IA* en negocios")),
 (39.12,"T3_B6b_oceano_rojo", "oceano", dict(m=[39.7, 41.4])),
 (42.7, "T3_B7a_hace_unos_meses", "stock", dict(src="39854", txt="Hace *unos meses*…")),
 (45.9, "T3_B7b_hacia_donde", "donde", dict(m=[46.4, 46.96])),
 (49.3, "T3_B7c_mejores_decisiones", "stock", dict(src="21629", txt="¿La *mejor decisión*?")),
 (52.85,"T4_B8a_conociendo_empresas", "stock", dict(src="46680", txt="Fui conociendo *empresas*…")),
 (56.15,"T4_B8b_palantir_logo", "palantir", dict(m=[56.32])),
 (57.6, "T4_B8c_palantir_real", "palvideo", dict(src="aip")),
 (59.05,"T4_B9a_FDE", "fde", dict(m=[60.38, 61.02, 61.44, 62.06])),
 (62.75,"T4_B9b_titular_techcrunch", "tc", {}),
 (64.4, "T4_B10_un_cliente_a_fondo", "clientes", dict(m=[65.04, 65.84, 66.98])),
 (68.1, "T4_B10b_ayudarlos_integral", "stock", dict(src="23303", txt="Ayudarlos de *forma integral*")),
 (71.55,"T4_B10c_nuevo_mundo", "stock", dict(src="47258", txt="El mundo *después de la IA*")),
 (74.65,"T5_B11_lista_1", "lista", dict(titulo="¿Qué significa?", items=["Entender la operación","Sistemas a la medida con\u00a0IA","Integrar lo que ya tienen"], m=[76.03,78.21,81.61], srcs=["4705","41641","23375"])),
 (83.3, "T5_B12_lista_2", "lista", dict(titulo="Y además…", items=["Capacitar a toda la empresa","Estrategia","Ir de la mano"], m=[83.39,86.4,88.4], srcs=["22961","21225","46755"])),
 (90.1, "T6_B13a_buen_cliente", "stock", dict(src="8909", txt="Un muy *buen cliente*")),
 (92.7, "T6_B13b_escalera", "escalera", dict(m=[92.8,93.9,95.5,96.9])),
 (97.6, "T6_B13c_mejores_negociaciones", "stock", dict(src="241", txt="Mejores *negociaciones*")),
 (100.4,"T6_B13d_acuerdos", "escalera", dict(m=[0,0,0,101.2], final=True)),
 (103.2,"T6_B14a_raices", "arbol", dict(m=[103.4,104.67,106.63])),
 (107.5,"T6_B14b_otro_ritmo", "stock", dict(src="22033", txt="La industria va *a otro ritmo*")),
 (111.4,"T6_B15a_estrategico", "stock", dict(src="23550", txt="Te vuelves *estratégico*")),
 (115.2,"T6_B15b_lo_nuevo", "nuevo", dict(m=[115.37,116.9,117.75])),
 (118.95,"T6_B15c_no_acostumbrada", "stock", dict(src="20770", txt="Lo hacían *de otra forma*")),
 (122.0,"T7_B16a_ha_funcionado", "stock", dict(src="33031", txt="A mí me ha *funcionado*")),
 (125.4,"T7_B16b_tres_palomitas", "lista", dict(titulo="Mi resultado", items=["Aprendo como nunca","Más tranquilo","Una industria a fondo"], m=[126.15,129.3,133.1], srcs=["1741","21249","23237"])),
 (136.6,"T7_B16c_abrir_puertas", "stock", dict(src="34002", txt="Me va a *abrir puertas*")),
 (138.95,"T7_B17a_investiga_el_rol", "rol", dict(m=[139.3,140.21,140.9])),
 (141.8,"T7_B17b_que_opinas", "opinas", dict(m=[142.0,142.9])),
]
FIN = round(R["duracion"], 3)
CIERRE = 2.0
esc = []
for i, (t, id_, tipo, p) in enumerate(E):
    ini = T(t); fin = T(E[i+1][0]) if i + 1 < len(E) else FIN
    p = dict(p)
    if "m" in p: p["m"] = [round(T(x) - ini, 3) for x in p["m"]]
    esc.append(dict(id=id_, tipo=tipo, start=ini, end=fin, **p))

# Solo 3 whoosh: gancho→mundo incierto, revelación del FDE, resultado de Manuel.
sfx = [(T(7.6)-.12,"whoosh"), (T(59.05)-.12,"whoosh"), (T(122.0)-.12,"whoosh")]
for e in esc:
    k = {"caminos":[1],"brujula":[1],"barrera":[2],"software":[1],"carrera":[1],"oceano":[1],"donde":[1],"palantir":[0],"fde":[0,3],"clientes":[1,2],
         "lista":[0,1,2],"escalera":[3] if e.get("final") else [0,1,2,3],"arbol":[1],"nuevo":[1],"rol":[1],"opinas":[1]}.get(e["tipo"], [])
    for j in k: sfx.append((e["start"]+e["m"][j], "tick" if e["tipo"]=="lista" else "pop"))
sfx.append((FIN, "pop"))
assert sum(s=="whoosh" for _, s in sfx) == 3
json.dump(dict(duracion=FIN, cierre=CIERRE, escenas=esc, sfx=[[round(max(0,a),3),b] for a,b in sorted(sfx)]), open(D/"escenas.json","w"), ensure_ascii=False, indent=1)

# Subtítulos: | separa bloques, *palabra* en naranja, ~ = palabra dicha que no se muestra (nombre por confirmar)
SUBS = """Haciendo *esto | creo que puedes | encontrar muchísimas | *oportunidades | así que no te saltes | *este *video | porque si no | se pueden convertir | en una *amenaza
Creo que muchos | coincidirán que | con todo lo que | está pasando en | *inteligencia *artificial | estamos en un momento | en donde el mundo | es muy *incierto
Y tomar *decisiones | de por dónde abrirte | *caminos | cada vez se está | haciendo *más *difícil
Si quieres *emprender | haciendo un *software | pues las *barreras | de entrada ya son | muy *bajas | porque *cualquiera | puede hacer tu software | con inteligencia *artificial
Las personas que ya | tienen *software | seguramente también | están bastante | *amenazadas | por todos los *cambios | que están viendo
Igual con *negocios | *tradicionales | quien tome la *delantera | ahorita va a tener | una *ventaja competitiva | respecto a los que | empiecen *más *tarde
Y bueno en mi caso | que yo me dedicaba | a implementar | *inteligencia *artificial | en negocios | ahorita es un | *océano *rojo | en donde todo el mundo | se dedica a *lo *mismo | que yo
Y te cuento esto porque | yo hace *unos *meses | estaba justamente | en ese momento | en donde *no *sabía | hacia dónde irme | cuál era el | *mejor *camino | y las *mejores | *decisiones | que quería tomar
Y poco a poco | fui *conociendo | lo que hacían | empresas como | ~ ~ | *Palantir | y ese tipo de empresas
Y encontré un término | que se llama *FDE | *Forward *Deployed | *Engineer | que prácticamente es | en lugar de tener | *muchos clientes | métete a *profundidad | con *un *cliente
Y ayúdalos de | *forma *integral | a poder evolucionar | a este *nuevo *mundo | que viene después de la | *inteligencia *artificial
¿Qué *significa esto? | Desde *entender bien | su *operación | hacerle los *sistemas | *a *la *medida | que ellos necesitan | con inteligencia *artificial | *integrar los sistemas | que ellos ya tienen | *capacitar | a toda su empresa | ayudarlos | en la parte *estratégica | e ir muy *de *la *mano | con ellos
La *clave aquí es | buscar un muy | *buen *cliente | e ir generando | muy buenos *resultados | Por lo tanto | tienes *confianza | por lo tanto | puedes acceder | a mucho mejores | *negociaciones con ellos | inclusive *acuerdos | *por *resultados | y así
De cierta forma | lo que haces es que | haces *raíz | dentro de una *industria | que no necesariamente | va a *evolucionar | al ritmo que | las *tecnologías | están evolucionando
Sí se tienen | que *adaptar | pero te vuelves | un asset | súper *estratégico | para este tipo | de empresas | porque tú traes | todo *lo *nuevo | que está generando | con una industria | mucho más *tradicional | que no están | *acostumbrados | a hacer las cosas | de esa forma
Y a mí me ha | *funcionado increíble | y se los comparto | con mucho gusto
Ahorita estoy | *aprendiendo | como *nunca antes | viviendo mucho | *más *tranquilo | y sin toda esa | *incertidumbre | y conociendo | *a *profundidad | un solo tipo de | modelo de negocio | o *industria | que sé que me va | a *abrir *puertas | en el futuro
Entonces | los dejo por ahí | *investiguen *el *rol | y pónganme aquí | en los *comentarios | *qué *opinan"""
n = lambda s: re.sub(r"[^\w]", "", s).lower()
W = R["palabras"]; i = 0; bl = []
for b in re.split(r"[|\n]", SUBS):
    ws = b.split(); g = []
    for w in ws:
        if w != "~" and n(w) != n(W[i]["w"]): sys.exit(f"subs≠audio: {w!r} vs {W[i]}")
        g.append((w, W[i])); i += 1
    bl.append(g)
assert i == len(W), (i, len(W))
bl2 = [g for g in bl]
def ts(t): return f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
out = ["[Script Info]","ScriptType: v4.00+","PlayResX: 1080","PlayResY: 1920","WrapStyle: 0","ScaledBorderAndShadow: yes","","[V4+ Styles]",
"Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
"Style: S,Poppins ExtraBold,124,&H00FFFFFF,&H00FFFFFF,&H00141414,&H00141414,0,0,0,0,100,100,0,0,1,9,0,5,40,40,0,1","","[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for j, g in enumerate(bl2):
    if g[0][0] == "~": continue
    a = g[0][1]["start"]; z = g[-1][1]["end"] + .25
    if j + 1 < len(bl2):
        nx = bl2[j+1][0][1]["start"]
        if nx - g[-1][1]["end"] < .6: z = nx
    z = min(z, FIN)
    txt = "\\h ".join((r"{\c&H2366FD&}%s{\c&HFFFFFF&}" % w[1:]) if w[0] == "*" else w for w, _ in g)
    out.append(f"Dialogue: 0,{ts(a)},{ts(z)},S,,0,0,0,,{{\\pos(540,1560)\\fscx70\\fscy70\\t(0,140,\\fscx100\\fscy100)}}{txt}")
open(D/"subs.ass","w").write("\n".join(out)+"\n")
print(len(esc), "escenas,", len(out)-15, "subtítulos,", FIN, "s; más larga:", max((round(e["end"]-e["start"],1), e["id"]) for e in esc))
