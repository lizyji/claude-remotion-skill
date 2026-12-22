#!/usr/bin/env python3
"""Portada 1080×1920 · Portadas Reels MNC – ESTILO 1."""
from pathlib import Path
import subprocess
R = Path(__file__).resolve().parent; W = R / "work"; F = R.parent.parent / "public/fonts"; OUT = R.parent.parent / "out"
hoja = '<path d="M20 8 H62 L82 28 V92 H20 Z"/><path d="M62 8 V28 H82"/><path d="M33 44 H69 M33 60 H69 M33 76 H69"/>'
tab = '<rect x="6" y="12" width="88" height="64" rx="8"/><path d="M50 76 V92 M30 92 H70"/>'
def st(p, extra, x, y, s, r):
    n = 100 / s
    return f'''<svg style="left:{x}px;top:{y}px;transform:rotate({r}deg)" width="{s}" height="{s}" viewBox="0 0 100 100" overflow="visible" stroke-linecap="round" stroke-linejoin="round">
<g fill="#fff" stroke="#fff" stroke-width="{32*n}">{p}</g><g fill="#fff" stroke="#050505" stroke-width="{12*n}">{p}</g>{extra}</svg>'''
html = f'''<!DOCTYPE html><meta charset="utf-8"><style>
@font-face{{font-family:Poppins;font-weight:800;src:url(file://{F}/Poppins-ExtraBold.ttf)}}
@font-face{{font-family:'Readex Pro';font-weight:100 900;src:url(file://{F}/ReadexPro.ttf)}}
*{{margin:0;box-sizing:border-box}}body{{width:1080px;height:1920px;position:relative;overflow:hidden;background:#ddd}}
.f{{position:absolute;inset:-20px;width:1120px;height:1960px;object-fit:cover;filter:blur(1.5px) brightness(.9)}}
.m{{position:absolute;left:0;top:92px;width:1080px}}svg{{position:absolute;overflow:visible}}
.t{{position:absolute;top:325px;left:0;width:1080px;display:flex;flex-direction:column;align-items:center;font:800 112px/1 Poppins;letter-spacing:-.02em;color:#050505}}
.g{{display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 10px 24px rgba(0,0,0,.28))}}
.b{{background:#fff;border-radius:36px;padding:18px 40px 26px;white-space:nowrap}}.b+.b{{margin-top:-16px}}
.o{{background:#FD5B02;color:#fff;font-size:124px}}.n{{margin-top:-16px;z-index:2}}.tag{{margin-top:-10px;z-index:3;background:#fff;border:6px solid #050505;border-radius:999px;padding:14px 44px 20px;font:700 84px/1 'Readex Pro';letter-spacing:-.02em}}u{{text-decoration:none;position:relative;display:inline-block}}
</style><img class=f src="file://{W}/fondo_a.png"><img class=m src="file://{W}/manuel_limpio.png">
{st(hoja,'<rect x="33" y="24" width="18" height="9" fill="#FD5B02"/>',66,1130,158,-7)}
{st(tab,'<g><rect x="22" y="48" width="12" height="18" fill="#050505"/><rect x="43" y="38" width="12" height="28" fill="#050505"/><rect x="64" y="25" width="12" height="41" fill="#FD5B02"/></g>',866,1130,146,6)}
<div class=t><div class=g><div class=b>Dashboard de</div><div class=b>garantías</div></div>
<div class="g n"><div class="b o" id=o>hecho con <u>IA<svg style="left:-4px;bottom:-16px" width="108%" height="22" viewBox="0 0 160 22" preserveAspectRatio="none" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M5 13 C40 4 80 6 110 10 S145 13 155 6"/></svg></u></div></div>
<div class="g tag">Sin programar</div></div>
<svg style="left:0;top:0" width="1080" height="1920" stroke-linecap="round" fill="none"><g stroke="#fff" stroke-width="26"><path id=r d="M962 370 L968 341 M982 388 L1004 366 M986 416 L1006 412"/></g><g stroke="#FD5B02" stroke-width="14"><path d="M962 370 L968 341 M982 388 L1004 366 M986 416 L1006 412"/></g></svg>'''
(W / "portada.html").write_text(html)
js = f'''const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1080,height:1920}}}});await p.goto('file://{W}/portada.html');await p.evaluate(()=>document.fonts.ready);
console.log(JSON.stringify(await p.$$eval('.b,.tag',e=>e.map(x=>{{const r=x.getBoundingClientRect();return [r.left,r.right,r.top,r.bottom].map(Math.round)}}))));await p.screenshot({{path:'{OUT}/portada.png'}});await b.close()}})()'''
(W / "portada.js").write_text(js)
print(subprocess.run(["node", str(W / "portada.js")], capture_output=True, text=True))
