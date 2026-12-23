# Subtítulos a mano: "/" separa bloques, *palabra* en naranja. Verifica que coincidan con las palabras del audio.
import json,re
T="""¿Cómo hacer / tu *segundo* *cerebro* / para utilizar con *Claude* / o cualquier / *inteligencia* artificial? / Te pido / no te vayas a *saltar* / este video / que de verdad / no tienes una *idea* / de cómo esto / puede *ayudarte* / Va a estar *fácil* / no necesitas nada / de *conocimientos* técnicos / y te *aseguro* / que me lo vas / a *agradecer* / al final del video
Lo primero / que tiene que quedar / *claro* / es para qué *funciona* / Imagínate que pudieras / conectarte un *USB* / a la *cabeza* / y luego pasárselo / a la *inteligencia* / *artificial* / Entonces imagínate / que *conociera* / tu forma de *escribir* / tus *principios* / y *valores* / tus *planes* y metas / tus *proyectos* activos / las *herramientas* / que utilizas / y tu forma / de *comunicarte* / Ahora / lo que *lograrías* con esto / es que cada vez / que le des / una *indicación* / no tengas / que *pimponear* tanto / con ella / para poderla *corregir* / O que cada vez / que quieras hacer / un *post* / o lo que sea / no tuvieras que darle / todo el *contexto* previo / porque ya lo *sabe*
Y eso por *naturaleza* / provoca que cada vez / le podamos *delegar* / cosas más *importantes* / y por más *tiempo* / Es decir / muchas cosas / en *simultáneo* / tipo hazme / la *presentación* / el *deck* / el *correo* / y el *Excel* / En un solo *jalón* / y dejarlo *corriendo* / por más tiempo / sabiendo / que el *resultado* / casi *siempre* va a ser / el que tenemos / en la *cabeza* / La *diferencia* / de alguien que utilice / esta *estructura* / por utilizar *Claude* / a alguien que no / es *abismal* / Así que / no te quedes *atrás* / y sácale *ventaja* / a tu *competencia*
Ahora sí / vamos a *armarlo* / lo importante / Primero vamos a ver / el *setup* / cómo *mantenerlo* vivo / y cómo *optimizarlo* / Para el setup / son *tres* *pasos* / Lo *primero* / que tienes que hacer / es *conectar* / todas tus *herramientas* / Luego entrar al *Code* / y pedirle que te diga / lo que *sabe* de ti / y luego instalar / la siguiente *skill* / Para conectarle / tus herramientas / te vas a *Connectors* / Y para abrir / el *Code* / dentro de la *aplicación* / descargada / en tu *escritorio* / simplemente / le *picas* ahí / Y es como el *chat* / pero nada más / cambia esa cosa
Y para el *skill* / yo creé esta *guía* / súper *detallada* / paso a paso / donde están / *cuatro* *skills* / que vas a necesitar / Solamente / comenta *CEREBRO* / y te lo *paso* / con mucho gusto / Al final / la vas a encontrar / y vas a picar / a esta que dice *setup* / Literal la *bajas* / y se la pegas al *chat* / Y te va a empezar / a *entrevistar* / y luego va a escribir / tu *cerebro* / Va a crear / una *carpeta* / en tu escritorio / que se llama *cerebro* / en donde va a meter / a muchos / de esos *archivos* / que dicen *.md* / ¿Qué son? / Simplemente / *notas* cortas / en un archivo de *texto* / y tiene una cosa / que es el *CLAUDE.md* / que es un *mapa* / Que funciona / simplemente / para que la *inteligencia* / *artificial* / sepa *ubicar* / dónde está / cada una de las *cosas* / Con esto ya está / totalmente *listo* / el setup
Ahora / si lo quieres *ver* / como te lo enseñé yo / que se ve / como un *mapita* / y como lo vemos / en muchos videos / Simplemente / vas a *Obsidian* / a buscar en *internet* / la *descargas* / y ya luego la pones / como *Open* *folder* / *as* *a* *vault* / Y te va a aparecer / ya como tu *cerebro* / así / Eso no es *obligatorio* / simplemente / es como / una *representación*
Lo siguiente es / ahora / ¿cómo lo mantienes / *vivo* y *actualizado?* / Y para esto / hay dos *skills* / que también están / en esa *guía* / que es / la del *operador* / y la del *optimizador* / Que se me acaba / el *tiempo* / y todo eso / lo vas a poder ver / en la *guía* / Y luego / voy a subir videos / a *YouTube* / si eso les funcionaría / y así / Igual tengo / una *comunidad* / de *WhatsApp* / que se llama / *Brújula* *IA* / donde doy *clases* / de repente / *Link* para meterse / está en la *biografía* / Y espero / que les haya *funcionado* / Nos *vemos*"""
P=json.load(open('reels/cerebro/reel.json'))['palabras']
n=lambda s:re.sub(r'[^\wáéíóúñü.]','',s.lower()).strip('.')
i=0;out=[]
for b in re.split(r'[/\n]',T):
    ws=b.split();g=[]
    for w in ws:
        k=w.startswith('*');c=w.replace('*','')
        assert n(c)==n(P[i]['w']),(i,c,P[i]['w'],P[i]['start'])
        g.append((c,k,P[i]));i+=1
    out.append({'a':g[0][2]['start'],'b':g[-1][2]['end']+.25,'w':[[c,k] for c,k,_ in g]})
assert i==len(P),(i,len(P))
for x,y in zip(out,out[1:]):
    if y['a']-x['b']<.35: x['b']=y['a']
for x in out: x['a']=round(x['a'],3);x['b']=round(x['b'],3)
json.dump(out,open('reels/cerebro/subs.json','w'),ensure_ascii=False)
print(len(out),max(len(' '.join(w for w,_ in x['w'])) for x in out),[ ' '.join(w for w,_ in x['w']) for x in out if x['b']-x['a']<.22])
