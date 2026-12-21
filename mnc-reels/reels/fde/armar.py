#!/usr/bin/env python3
"""Arma el reel FDE (formato pantalla partida). Uso: python3 reels/fde/armar.py [--sin-video]
Todos los tiempos de este archivo están en segundos del video EN BRUTO; aquí se re-mapean."""
import json, re, subprocess, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent; RAIZ = AQUI.parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
from comun import escribir, leer, norm, sh
from preparar import silencios, PAD_ANTES, PAD_DESPUES
from PIL import ImageFont

FPS, RAW, PUB = 30, AQUI / "raw/v.mov", RAIZ / "public/reels/fde"
COLA = 1.3  # tarjeta final "Bienvenido", ya sin Manuel hablando

# ---------- 1) cortes de silencio, cuantizados a cuadros ----------
sils, total = silencios(RAW)
FIN = 110.0
quitar = []
for s, e in sils:
    a = 0 if s <= .05 else round((s + PAD_DESPUES) * FPS); b = round((e - PAD_ANTES) * FPS)
    if b - a >= 2: quitar.append((a, b))
quedan, cur = [], 0
for a, b in quitar:
    if a > cur: quedan.append((cur, a))
    cur = b
quedan.append((cur, round(FIN * FPS)))
def nt(t):
    f = t * FPS
    return round(sum(min(max(f, a), b) - a for a, b in quedan) / FPS, 3)
dur = nt(FIN)

# ---------- 2) palabras corregidas a mano (audio manda) ----------
pal = leer(AQUI / "work/palabras_raw.json")
def en(t): return min(range(len(pal)), key=lambda i: abs(pal[i]["start"] - t))
def w(x, s, e): return {"w": x, "start": s, "end": e}
def cambia(t0, t1, nuevas):
    """Sustituye las palabras que empiezan en [t0, t1)."""
    global pal
    pal = [p for p in pal if p["start"] < t0] + nuevas + [p for p in pal if p["start"] >= t1]
cambia(8.6, 9.3, [w("Engineer,", 8.64, 9.3)])
cambia(10.6, 11.6, [w("600%", 10.66, 11.65)])
cambia(53.2, 53.6, [w("ERP,", 53.24, 53.6)])
cambia(58.8, 59.6, [w("pueda", 58.84, 59.06), w("confiar", 59.08, 59.56)])
cambia(63.2, 63.8, [w("5,800", 63.28, 63.8)])
cambia(67.3, 68.5, [w("35,000.", 67.38, 68.6)])
cambia(88.8, 90.6, [w("y", 88.9, 89), w("creo", 89.02, 89.3), w("que", 89.32, 89.4), w("se", 89.46, 89.54), w("está", 89.55, 89.62),
                    w("poniendo", 89.63, 89.95), w("de", 89.98, 90.08), w("moda", 90.1, 90.36), w("allá,", 90.38, 90.8)])
cambia(97.2, 97.3, [w("te", 97.14, 97.2), w("voy", 97.22, 97.35)])
cambia(99.2, 99.8, [w("FDE", 99.22, 99.55), w("y", 99.58, 99.64), w("qué", 99.66, 99.8)])
pal = [{"w": p["w"], "start": nt(p["start"]), "end": nt(p["end"])} for p in pal]

# ---------- 3) subtítulos ----------
TEXTO = """Esto es la profesión / del *futuro* / y es algo que llevan / *buscando* tanto / *personas* / como *empresas* / mucho tiempo /
Y les voy a hablar / sobre los / *Forward Deployed* / *Engineer* / un rol que creció / 600% en solo un año / Así que *empecemos* /
Los *modelos* / de inteligencia artificial / están cada vez / más *disponibles* / para cualquier *negocio* / Es decir / *cualquiera* puede / abrir una *cuenta* hoy /
y utilizar los *modelos* / que están utilizando / las *empresas* / más *grandes* del mundo / Entonces la *diferencia* / entre dos negocios / ya no es quién tiene / el mejor *modelo* /
Es quién lo pone / a *trabajar* mejor / Y ese *último paso* / que mencioné / es donde realmente / está el *reto* / Es más *difícil* / de lo que suena / Porque para hacerlo bien /
*alguien* tiene / que *entender* / lo siguiente / Entender cómo *trabaja* / de verdad un *equipo* / Cómo realmente funciona / la *operación* / de un negocio / en el *día a día* /
Después *conectar* / los *agentes* / de inteligencia artificial / a los *sistemas* / que las empresas / ya utilizan / El *ERP* / los *correos* / el *WhatsApp* / cualquier sistema /
Y asegurarse / de que *funcione* bien / y que se pueda / *confiar* en ellos / Y vean esta *locura* / En *2025* / se publicaron / alrededor de *5,800* / vacantes / En los primeros / *11 meses* de 2026 /
ya van *35,000* / O sea / *6 veces más* / Y si no me creen / *búsquenlo* / ustedes mismos / para que lo vean / con sus *propios ojos* / Vean / simplemente busqué / esa palabra / y vean / en la sección de noticias / todo lo que me aparece /
Lo que yo quiero hacer / es apoyar / a que la *región* / se *digitalice* / más rápido / Y para mí la forma / de hacerlo / es *compartir* / lo que están haciendo / los países / más *avanzados* /
y creo que se está / poniendo de *moda* allá / Porque *eventualmente* / *vendrá* / Pero si yo les puedo / *acortar* esa *curva* / con mucho gusto / lo haré / Así que en esta cuenta / te voy a *compartir* / más sobre /
cómo *convertirte* / en un *FDE* / y qué cosas / están sucediendo / en *otros países* / que van más *adelante* / en la *carrera* / de la inteligencia / artificial / Para que *todos* / podamos aprovechar / las grandes / *oportunidades* / que se están *abriendo* / Así que / *bienvenido*"""
subs, k = [], 0
for linea in TEXTO.replace("\n", " ").split("/"):
    ws, key = [], False
    for tok in linea.split():
        if tok[0] == "*": key = True
        limpio = tok.strip("*"); p = pal[k]; k += 1
        assert norm(p["w"]) == norm(limpio), (p, tok)
        ws.append({"w": limpio, "start": p["start"], **({"key": True} if key else {})})
        if tok[-1] == "*": key = False
    subs.append({"start": ws[0]["start"], "end": pal[k - 1]["end"] + .25, "words": ws})
assert k == len(pal)
fnt = {s: ImageFont.truetype(str(RAIZ / "public/fonts/Poppins-ExtraBold.ttf"), s) for s in range(40, 71)}
p0, p1 = nt(74.667), nt(79.7)   # Manuel muestra su pantalla: sin gráficos ni subtítulos
out = []
for i, b in enumerate(subs):
    if i + 1 < len(subs): b["end"] = min(b["end"], subs[i + 1]["start"]) if subs[i + 1]["start"] - b["end"] < 0 else (subs[i + 1]["start"] if subs[i + 1]["start"] - b["end"] < .3 else b["end"])
    if b["start"] >= p0 - .1 and b["start"] < p1 - .1: continue
    if b["start"] < p0: b["end"] = min(b["end"], p0)
    if b["start"] < p1 < b["end"] : b["start"] = p1
    texto = " ".join(x["w"] for x in b["words"])
    b["size"] = next(s for s in range(68, 39, -1) if fnt[s].getlength(texto) + 14 * (len(b["words"]) - 1) <= 990)
    out.append(b)
c0, c1 = nt(10.66), nt(13.6)
subs = [b for b in out if not (c0 - .02 <= b["start"] < c1)]
for b in subs:
    if b["start"] < c0 < b["end"]: b["end"] = c0
subs.append({"start": c0, "end": c1, "size": 60, "correccion": True, "words": [w_ for w_ in pal if nt(11.6) <= w_["start"] < nt(13.5)]})
subs.sort(key=lambda b: b["start"])

# ---------- 4) clips del panel superior ----------
F1 = "Fuente: FourWeekMBA, 9 dic 2026"; FF = "Fuente: Fortune, 3 sep 2026"
V = lambda ini, b, id, desde=0, **k: dict(ini=ini, b=b, tipo="video", src=f"reels/fde/stock/{id}.mp4", desde=desde, **k)
C = lambda ini, b, tipo, **k: dict(ini=ini, b=b, tipo=tipo, **k)
clips = [
  C(0, "T1_B1_profesion_del_futuro", "gancho", src="reels/fde/stock/23158.mp4", desde=20, t=[0.3, 1.16, 1.72]),
  V(2.74, "T1_B1b_personas", 4844, 2, titulo="La buscan personas…"),
  V(4.5, "T1_B1c_empresas", 914, 3, titulo="…y empresas"),
  C(6.45, "T1_B2_forward_deployed_engineer", "fde", t=[7.6, 7.98, 8.64]),
  C(9.36, "T1_B3_x6_en_un_ano", "flecha", t=[9.5, 10.66], fuente=F1),
  C(13.7, "T1_B3b_palantir_karp", "persona", src="reels/fde/karp2.jpg", pos="50% 18%", nombre="Alex Karp", cargo="CEO de Palantir", logo="reels/fde/palantir.svg", titulo="Palantir creó este modelo de trabajo", fuente=FF + " · Foto: CC BY 2.0"),
  C(15.4, "T2_B4a_modelos_de_ia", "logos", titulo="Modelos de IA", logos=["openai", "anthropic", "gemini"], t=[15.7, 16.1, 16.6]),
  V(17.24, "T2_B4b_cualquier_negocio", 5903, 1, pildora="Disponibles", titulo="para cualquier negocio"),
  C(19.85, "T2_B4_abre_una_cuenta", "cuenta", t=[20.44, 20.9, 21.6]),
  C(21.98, "T2_B5a_openai_anthropic", "dupla", t=[22.0, 22.5], gente=[["reels/fde/altman.jpg", "50% 8%", "Sam Altman", "CEO de OpenAI"], ["reels/fde/amodei.jpg", "50% 20%", "Dario Amodei", "CEO de Anthropic"]], fuente="Fotos: Wikimedia Commons, CC BY 2.0"),
  V(23.7, "T2_B5_mismo_modelo", 49845, 2, pildora="Mismo modelo", titulo="que las empresas más grandes"),
  C(25.8, "T2_B6_dos_negocios", "negocios", t=[27.04, 28.36, 29.9, 30.9]),
  C(32.2, "T3_B7_el_reto", "escalera", t=[32.4, 32.7, 33.0, 33.3, 35.18]),
  V(36.0, "T3_B7b_mas_dificil", 39854, 3, titulo="Más difícil de lo que suena"),
  V(37.7, "T3_B7c_alguien", 41642, 1, pildora="Ahí entra el FDE", titulo="Alguien tiene que…"),
  V(40.64, "T3_B8_entender_la_operacion", 46680, 2, paso=1, titulo="Entender la operación"),
  V(42.98, "T3_B8b_operacion_almacen", 4705, 4, paso=1, titulo="Cómo funciona de verdad"),
  V(45.1, "T3_B8c_operacion_cocina", 15875, 0.5, paso=1, titulo="En el día a día"),
  V(47.2, "T3_B9a_agentes", 1728, 3, paso=2, titulo="Conectar agentes de IA"),
  C(50.2, "T3_B9_conectar_sistemas", "hub", paso=2, t=[50.3, 53.24, 53.82, 54.48, 55.06]),
  C(56.2, "T3_B10_que_funcione", "checks", paso=3, t=[56.44, 57.52]),
  V(58.4, "T3_B10b_confiar", 46755, 1.5, paso=3, titulo="Y se pueda confiar"),
  V(60.3, "T4_B11a_vean_esta_locura", 918, 1, pildora="El dato", titulo="Vacantes de FDE"),
  C(61.25, "T4_B11_vacantes_2025", "grafica", fase=0, t=[61.4, 63.28], fuente=F1),
  C(64.75, "T4_B11b_quien_contrata", "logos", titulo="Empresas con vacantes de FDE", logos=["openai", "anthropic", "google", "microsoft", "meta"], t=[64.85, 65.05, 65.25, 65.45, 65.65], fuente=FF),
  C(66.64, "T4_B11c_vacantes_2026", "grafica", fase=1, t=[66.7, 67.38, 69.42], fuente=F1),
  C(70.7, "T4_B11d_buscalo", "buscador", t=[70.9]),
  C(72.6, "T4_B11e_cita_fortune", "cita", texto="Uno de los empleos que más rápido crecen en Silicon Valley", medio="Fortune", fuente=FF + " · Titular traducido"),
  # 74.667–79.7: pantalla de Manuel (B12), intacta
  V(79.7, "T6_B13a_la_region", 2074, 4, titulo="Que la región…"),
  C(82.0, "T6_B13b_digitalizar", "mapa", modo="puntos", t=[82.2], titulo="se digitalice más rápido"),
  V(84.1, "T6_B14a_compartir", 46750, 2, titulo="Compartir lo que hacen…"),
  V(86.6, "T6_B14b_paises_avanzados", 4442, 1, titulo="los países más avanzados"),
  V(88.8, "T6_B14c_de_moda_alla", 4231, 3, titulo="Ya es tendencia allá"),
  C(91.02, "T6_B14_alla_aqui", "llegada", t=[91.1, 91.5, 91.9]),
  C(92.95, "T6_B13_acortar_la_curva", "mapa", modo="curva", t=[93.0, 93.74], titulo="Acortar la curva"),
  C(96.45, "T6_B15a_en_esta_cuenta", "encuenta", t=[96.6, 98.2, 99.2]),
  V(99.6, "T6_B15b_otros_paises", 23158, 40, titulo="Lo que pasa en otros países"),
  C(102.0, "T6_B15c_carrera_ia", "persona", src="reels/fde/ghodsi.jpg", pos="48% 60%", nombre="Ali Ghodsi", cargo="CEO de Databricks", titulo="Los que van adelante en la IA", fuente="Foto: Wikimedia Commons, CC BY-SA 4.0"),
  V(104.6, "T6_B15d_todos", 33407, 4, titulo="Para que todos podamos"),
  V(106.5, "T6_B15e_oportunidades", 32833, 3, titulo="aprovechar las oportunidades"),
  C(108.55, "T6_B15_bienvenido", "bienvenido", t=[109.0]),
]
CONT = {"T6_B13a_la_region"}
for i, c in enumerate(clips):
    ini = c.pop("ini"); c["start"] = nt(ini)
    c["end"] = dur if i + 1 == len(clips) else nt(clips[i + 1]["ini"])
    if c["b"] == "T4_B11e_cita_fortune": c["end"] = p0
    if "t" in c: c["t"] = [max(0, round(nt(x) - c["start"], 3)) for x in c["t"]]

# ---------- 5) sonido: 3 whoosh en todo el video; pops suaves en elementos ----------
sfx = [{"t": round(nt(x) - .1, 3), "s": "whoosh", "v": .4} for x in (15.4, 47.2, 79.7)]
for c in clips:
    if c["tipo"] in ("logos", "hub", "checks", "negocios", "escalera"):
        sfx += [{"t": round(c["start"] + x, 3), "s": "pop", "v": .22} for x in c["t"]]
sfx += [{"t": nt(21.6), "s": "click", "v": .4}, {"t": nt(10.66), "s": "tick", "v": .3}, {"t": nt(69.42), "s": "tick", "v": .35}, {"t": dur, "s": "bass", "v": .4}]

escribir(AQUI / "reel.json", dict(slug="fde", formato="partida", duracion=round(dur + COLA, 3), finVoz=dur, manuel="reels/fde/manuel.mp4",
         pantalla=[p0, p1], subs=subs, clips=clips, sfx=sfx))
print(f"bruto {total:.1f}s → {dur:.1f}s + cierre {COLA}s · {len(clips)} clips · {len(quedan)-1} cortes · pantalla {p0}–{p1}")
if "-v" in sys.argv:
    for b in subs: print(f'{b["start"]:6.2f}-{b["end"]:6.2f} {b["size"]} ' + " ".join(("*" + x["w"] + "*") if x.get("key") else x["w"] for x in b["words"]))

if "--sin-video" not in sys.argv:
    PUB.mkdir(parents=True, exist_ok=True)
    n = len(quedan)
    fc = f"[0:v]split={n}" + "".join(f"[v{i}]" for i in range(n)) + f";[0:a]aresample=48000,asplit={n}" + "".join(f"[a{i}]" for i in range(n)) + ";"
    for i, (a, b) in enumerate(quedan):
        d = (b - a) / FPS
        fc += f"[v{i}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[x{i}];[a{i}]atrim={a/FPS:.6f}:{b/FPS:.6f},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={d-.008:.4f}:d=0.008[y{i}];"
    fc += "".join(f"[x{i}][y{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][a]"
    tmp = AQUI / "work/recortado.mkv"
    sh(["ffmpeg", "-y", "-v", "error", "-i", str(RAW), "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-r", "30", "-c:v", "libx264", "-g", "15", "-crf", "14", "-preset", "veryfast", "-c:a", "pcm_s16le", str(tmp)])
    r = sh(["ffmpeg", "-v", "info", "-i", str(tmp), "-vn", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).stderr
    m = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
    ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000"
    sh(["ffmpeg", "-y", "-v", "error", "-i", str(tmp), "-c:v", "copy", "-af", ln, "-c:a", "aac", "-b:a", "256k", str(PUB / "manuel.mp4")])
    print(sh(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,duration", "-of", "csv=p=0", str(PUB / "manuel.mp4")]).stdout)
