# Bloques de subtítulos curados a mano para el reel astra. *palabra* = naranja.
# Uso (desde scripts/):  python3 ../reels/astra/subs_manual.py
import json, re, sys
sys.path.insert(0, '.')
from comun import leer, escribir, norm
from pathlib import Path
B = """El nuevo *modelo*
que acaba de lanzar
*OpenAI*
hasta creó su propio
video de *lanzamiento*
Vean esta *locura*
Esto lo creó
la inteligencia *artificial*
Ahora no te vayas
porque te voy a explicar
las *cuatro* cosas
que creo que te van
a *interesar*
Lo *primero* es que
puede *ver* y *escuchar*
videos de verdad
Antes si le subías
un video a la *IA*
leía los *subtítulos*
un par de fotos sueltas
*perdiéndose* detalles
importantes
Ahora puede *escuchar*
el audio original
y lo va *conectando*
con lo que va pasando
en las *imágenes*
en *tiempo real*
Es decir que puede
notar el *tono*
de alguien en una reunión
detectar un *ruido*
antes de que algo falle
calcular cómo se mueve
un objeto en *3D*
Tiene modo *persistente*
para tareas muy largas
es decir
se puede quedar
*trabajando* incluso
durante más de *un día*
para resolver
problemas *complejos*
Más *inteligente*
en *ingeniería*
y diseños *3D*
Es más *rápido*
y te rinde mucho más
Es decir que
si lo usas desde *ChatGPT*
tienes alrededor
de *tres veces*
más *mensajes*
al modelo anterior
La verdad
te *recomiendo* mucho
ver el video
de *lanzamiento*
Para encontrarlo
simplemente buscas
esto en *Google*
y te metes
a la página *oficial*
de *OpenAI*
Cuando lo *pruebes*
ahí nos vas contando
qué te *parece*
Nos vemos"""
p = Path('../reels/astra/reel.json'); r = leer(p)
ws = r['palabras']; i = 0; subs = []
for linea in B.splitlines():
    toks = linea.split()
    keys = set()
    joined = re.findall(r'\*([^*]+)\*', linea)
    for j in joined: keys |= set(norm(x) for x in j.split())
    grupo = ws[i:i+len(toks)]
    plain = [t.strip('*') for t in toks]
    assert [norm(g['w']) for g in grupo] == [norm(t) for t in plain], (linea, [g['w'] for g in grupo])
    subs.append({"start": grupo[0]['start'], "end": grupo[-1]['end'],
                 "words": [{"w": t, "start": g['start'], **({"key": True} if norm(t) in keys else {})} for t, g in zip(plain, grupo)]})
    i += len(toks)
assert i == len(ws), (i, len(ws))
for a, b in zip(subs, subs[1:]):
    a['end'] = b['start'] if b['start'] - a['end'] < 0.6 else round(a['end'] + 0.25, 3)
subs[-1]['end'] = round(subs[-1]['end'] + 0.15, 3)
r['subs'] = subs; escribir(p, r)
print(len(subs), 'bloques; más largo:', max(len(" ".join(w['w'] for w in s['words'])) for s in subs))
