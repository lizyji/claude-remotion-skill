#!/usr/bin/env python3
"""Subtítulos de este reel: igual que scripts/bloques.py + cortes y palabras clave a mano."""
import json, sys, re
from pathlib import Path
R=Path(__file__).resolve().parents[2]; sys.path.insert(0,str(R/"scripts"))
from bloques import bloques, limpiar
p=R/"reels/fde/reel.json"; r=json.loads(p.read_text()); W=r["palabras"]
CORTE=[4, 7, 10, 11, 15, 18, 20, 21, 24, 28, 32, 33, 39, 43, 47, 52, 54, 57, 59, 62, 66, 71, 74, 76, 79, 82, 84, 87, 90, 93, 96, 99, 101, 104, 106, 108, 110, 113, 118, 123, 124, 127, 130, 134, 137, 140, 145, 148, 152, 155, 157, 161, 163, 167, 171, 173, 177, 180, 184, 189, 192, 194, 198, 200, 201, 206, 209, 213, 216, 219, 224, 227, 232, 235, 238, 242, 245, 249, 253, 257, 260, 263, 266, 269, 271, 276, 280, 283, 287, 291, 292, 294, 296, 299, 303, 306, 310, 314, 317, 322, 324, 329, 332, 334, 337, 340, 346, 349, 352, 355, 359, 362, 364, 366, 371, 374, 377, 380, 383, 386, 388, 389, 393, 396, 399, 405, 408, 411, 416, 420, 423, 427, 431]
CLAVE={3,9,10,20,25,31,41,53,58,61,63,65,71,73,75,83,86,88,91,95,97,100,107,109,117,120,123,128,131,133,136,139,145,150,154,156,160,162,165,170,172,176,179,183,188,193,195,199,200,205,209,213,218,226,230,235,236,237,241,244,247,248,252,256,258,261,265,270,279,286,290,295,298,302,304,305,309,316,321,323,330,332,335,339,347,351,354,358,363,365,371,372,373,378,382,385,388,392,393,398,404,407,412,415,422,424,431,434}
L=set(CORTE); subs=[]; grupos=[]; cur=[]
for i in range(len(W)):
    if i in L and cur: grupos.append(cur); cur=[]
    cur.append(i)
grupos.append(cur)
for j,g in enumerate(grupos):
    txt=" ".join(limpiar(W[i]["w"]) for i in g)
    if len(txt)>26: print("largo:",g[0],txt)
    sig=W[grupos[j+1][0]]["start"] if j+1<len(grupos) else r["duracion"]
    fin=min(sig,W[g[-1]]["end"]+.5)
    subs.append({"start":W[g[0]]["start"],"end":round(fin,3),"words":[{"w":limpiar(W[i]["w"]),"start":W[i]["start"],**({"key":True} if i in CLAVE else {})} for i in g]})
    if not any("key" in w for w in subs[-1]["words"]): print("sin clave:",g[0],txt)
r["subs"]=subs; r["broll"]=[];r["golpes"]=[]; p.write_text(json.dumps(r,ensure_ascii=False,indent=1))
print(len(subs),r["duracion"])
