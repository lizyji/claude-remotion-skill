#!/usr/bin/env python3
"""Monta el reel "fde": Manuel sin zoom + panel de 600 px arriba + subtítulos en el pecho + SFX + tarjeta final.

Uso:  python3 scripts/montar_fde.py            (requiere out/fde/panel.mp4 y out/fde/cierre.mp4)
      python3 scripts/montar_fde.py --subs     (solo imprime los subtítulos)
Sin música. Whoosh exactamente 3 veces.
"""
import subprocess, sys, wave
import numpy as np
from comun import RAIZ, leer, norm
from bloques import limpiar

SR, PANEL, SUB_Y = 48000, 600, 1572
r = leer(RAIZ / "reels/fde/reel.json")
W, DUR = r["palabras"], r["duracion"]
at = lambda i: W[i]["start"]

CLAVES = set()


def bloques():
    """Bloques revisados a mano en reels/fde/subs.txt (una línea por bloque, *clave* en naranja)."""
    grupos, i = [], 0
    for linea in (RAIZ / "reels/fde/subs.txt").read_text(encoding="utf-8").split("\n"):
        if not linea.strip():
            continue
        g, naranja = [], False
        for w in linea.split():
            naranja = naranja or w.startswith("*")
            assert norm(w) == norm(W[i]["w"]), f"subs.txt no coincide con el audio: {w!r} vs {W[i]['w']!r} ({at(i):.1f}s)"
            if naranja:
                CLAVES.add(i)
            if w.endswith("*"):
                naranja = False
            g.append(i)
            i += 1
        grupos.append(g)
    assert i == len(W), "faltan palabras en subs.txt"
    return grupos


def ass(path):
    t = lambda s: f"{int(s//3600)}:{int(s%3600//60):02d}:{s%60:05.2f}"
    out = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2", "ScaledBorderAndShadow: yes", "",
           "[V4+ Styles]",
           "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding",
           "Style: S,Poppins ExtraBold,122,&H00FFFFFF,&H00FFFFFF,&H00141414,&H00141414,0,0,0,0,100,100,0,0,1,8,0,5,20,20,0,1", "",
           "[Events]", "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
    G = bloques()
    for k, g in enumerate(G):
        ini = at(g[0])
        fin = min(at(G[k + 1][0]) if k + 1 < len(G) else DUR, W[g[-1]]["end"] + 0.5)
        txt = " ".join((r"{\c&H2366FD&}" + limpiar(W[i]["w"]) + r"{\c&HFFFFFF&}") if i in CLAVES else limpiar(W[i]["w"]) for i in g)
        out.append(f"Dialogue: 0,{t(ini)},{t(fin)},S,,0,0,0,," + rf"{{\pos(540,{SUB_Y})\fscx72\fscy72\t(0,140,\fscx100\fscy100)}}" + txt)
    path.write_text("\n".join(out), encoding="utf-8")
    return G


# Efectos: (segundo, archivo, volumen). Whoosh solo en 3 momentos: el dato, el perfil y el cierre.
WHOOSH = [at(49), at(184), at(302)]
SFX = ([(t - 0.08, "whoosh", 0.32) for t in WHOOSH]
       + [(at(i), "pop", 0.22) for i in (29, 45, 96, 102, 105, 113, 173, 195, 201, 220, 251, 294, 317, 319, 321, 323, 344, 356, 360)]
       + [(at(i), "tick", 0.22) for i in (13, 61, 71, 149, 150, 152, 289)]
       + [(at(i), "bass", 0.30) for i in (73, 280)]
       + [(DUR, "pop", 0.25)])


def lee_wav(p):
    with wave.open(str(p)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        a = a.reshape(-1, w.getnchannels()).mean(axis=1)
        if w.getframerate() != SR:
            a = np.interp(np.arange(0, len(a) * SR / w.getframerate()) * w.getframerate() / SR, np.arange(len(a)), a)
    return a


# Remotion entrega yuvj420p bt601; se convierte explícito a bt709 para conservar los hex de marca.
BT709 = "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:range=tv:color_primaries=bt709:color_trc=bt709"


def main():
    out, work = RAIZ / "out/fde", RAIZ / "reels/fde/work"
    G = ass(work / "subs.ass")
    if "--subs" in sys.argv:
        for g in G:
            print(f"{at(g[0]):6.2f} ", " ".join(f"*{limpiar(W[i]['w'])}*" if i in CLAVES else limpiar(W[i]["w"]) for i in g))
        return
    n = round((DUR + 2.0) * SR)
    fx = np.zeros(n, np.float32)
    for t, s, v in SFX:
        a = lee_wav(RAIZ / f"public/sfx/{s}.wav") * v
        i = max(0, round(t * SR))
        a = a[: n - i]
        fx[i:i + len(a)] += a
    with wave.open(str(work / "sfx.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(fx, -1, 1) * 32767).astype(np.int16).tobytes())
    nf = round(DUR * 30)
    # Borde inferior del panel: fundido corto dentro de los mismos 600 px.
    fc = (f"color=white:s=1080x{PANEL}:r=30,format=gray,geq=lum='if(lt(Y,568),255,255*(599-Y)/31)',trim=end_frame=1,loop=-1:1,setpts=N/30/TB[m];"
          f"[1:v]{BT709}[p0];[p0][m]alphamerge[p];")
    fc += (f"[0:v]trim=end_frame={nf},setpts=PTS-STARTPTS,fps=30[a];[a][p]overlay=0:0:shortest=1[b];"
           f"[b]ass={work}/subs.ass:fontsdir={RAIZ}/public/fonts,format=yuv420p,setsar=1[c];"
           f"[2:v]{BT709},setsar=1,fps=30[d];[c][d]concat=n=2:v=1[v];"
           f"[0:a]aresample={SR},apad[va];[va][3:a]amix=inputs=2:duration=shortest:normalize=0,alimiter=limit=0.89:level=0[x]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(RAIZ / "public" / r["manuel"]), "-i", str(out / "panel.mp4"), "-i", str(out / "cierre.mp4"),
                    "-i", str(work / "sfx.wav"), "-filter_complex", fc, "-map", "[v]", "-map", "[x]", "-r", "30", "-c:v", "libx264", "-crf", "21",
                    "-preset", "veryfast", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", str(out / "fde_final.mp4")], check=True)


if __name__ == "__main__":
    main()
