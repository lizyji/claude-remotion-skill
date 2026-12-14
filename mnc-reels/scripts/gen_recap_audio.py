#!/usr/bin/env python3
"""Música instrumental original + kit de SFX para reels tipo "recap" (sintetizados aquí:
sin derechos de terceros, aptos para publicar).

Uso:  python3 scripts/gen_recap_audio.py --slug recap-grokbot --dur 20.3 --drop 7.9 [--bpm 120]

  · La música va en public/reels/<slug>/musica.wav. El "drop" (entra batería y bajo) cae en
    --drop, que además queda en tiempo fuerte: los pops del reel se alinean a esa rejilla.
  · SFX en public/sfx/recap/: pop1..pop6 (escala ascendente, para acumulación), tick1..tick4,
    whoosh, bop (cierre).
"""
import argparse, wave
from pathlib import Path
import numpy as np

SR = 48000
RAIZ = Path(__file__).resolve().parent.parent


def guardar(p, x, estereo=False):
    p.parent.mkdir(parents=True, exist_ok=True)
    x = np.clip(x, -1, 1)
    data = (x * 32767).astype(np.int16)
    with wave.open(str(p), "w") as w:
        w.setnchannels(2 if estereo else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def env_ad(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def lp(x, a):  # filtro paso bajo de un polo
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc)
        y[i] = acc
    return y


def nota(f):
    return 440.0 * 2 ** ((f - 69) / 12)


# ───────────────────────── SFX ─────────────────────────
def sfx():
    out = RAIZ / "public" / "sfx" / "recap"
    rng = np.random.default_rng(7)
    # pop: cuerpo senoidal con glissando corto hacia arriba y caída, + transitorio de click
    for i, semis in enumerate([0, 2, 4, 7, 9, 12]):
        n = int(0.16 * SR)
        t = np.arange(n) / SR
        base = 520 * 2 ** (semis / 12)
        f = base * (0.75 + 0.55 * (1 - np.exp(-t / 0.012))) * (1 - 0.18 * t / 0.16)
        ph = 2 * np.pi * np.cumsum(f) / SR
        cuerpo = np.sin(ph) * env_ad(n, 0.002, 0.045)
        arm = 0.25 * np.sin(2 * ph) * env_ad(n, 0.001, 0.02)
        click = lp(rng.standard_normal(n), 0.5) * env_ad(n, 0.0003, 0.003) * 0.5
        guardar(out / f"pop{i + 1}.wav", 0.8 * (cuerpo + arm + click))
    # tick digital suave
    for i, f0 in enumerate([2400, 2700, 3000, 3400]):
        n = int(0.06 * SR)
        t = np.arange(n) / SR
        x = np.sin(2 * np.pi * f0 * t) * env_ad(n, 0.0005, 0.010)
        x += 0.4 * np.sin(2 * np.pi * f0 * 1.5 * t) * env_ad(n, 0.0003, 0.005)
        guardar(out / f"tick{i + 1}.wav", 0.45 * x)
    # whoosh: ruido con barrido de filtro, sube y se corta
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    y = np.empty(n)
    acc = acc2 = 0.0
    for k in range(n):
        u = t[k] / t[-1]
        a = 0.02 + 0.35 * u ** 1.6
        acc += a * (noise[k] - acc)
        acc2 += a * (acc - acc2)
        y[k] = acc - acc2 * 0.6
    e = (t / t[-1]) ** 2.2 * np.exp(-np.maximum(0, t - 0.45) / 0.03)
    guardar(out / "whoosh.wav", 0.9 * y * e / np.max(np.abs(y * e)))
    # bop grave para el cierre
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    f = 180 * (1 + 0.6 * np.exp(-t / 0.01))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.08)
    guardar(out / "bop.wav", 0.85 * x)
    print("SFX →", out)


# ───────────────────────── Música ─────────────────────────
def musica(slug, dur, drop, bpm):
    beat = 60 / bpm
    n = int(dur * SR) + SR
    L = np.zeros(n)
    R = np.zeros(n)
    rng = np.random.default_rng(3)

    def add(x, t0, pan=0.0, g=1.0):
        i = int(round(t0 * SR))
        if i >= n or i + len(x) <= 0:
            return
        if i < 0:
            x, i = x[-i:], 0
        x = x[: n - i]
        L[i : i + len(x)] += x * g * (1 - pan) / 1.0
        R[i : i + len(x)] += x * g * (1 + pan) / 1.0

    # Progresión I–V–vi–IV en Re mayor (cálida, positiva), un acorde por compás
    acordes = [[62, 66, 69, 74], [57, 61, 64, 69], [59, 62, 66, 71], [55, 59, 62, 67]]
    bajos = [38, 33, 35, 31]
    compas = 4 * beat
    # Rejilla: compás 0 empieza en el drop. Arrancamos compases antes para cubrir el intro.
    k0 = -int(np.ceil(drop / compas)) - 1
    k1 = int(np.ceil((dur - drop) / compas)) + 1
    for k in range(k0, k1):
        t0 = drop + k * compas
        ac = acordes[k % 4]
        post = t0 >= drop - 1e-6
        # pad suave (dos osciladores desafinados, ataque lento)
        m = int(compas * SR * 1.05)
        tt = np.arange(m) / SR
        pad = np.zeros(m)
        for f in ac:
            for d in (0.997, 1.003):
                pad += np.sin(2 * np.pi * nota(f) * d * tt + rng.random() * 6)
        pad *= np.minimum(1, tt / 0.35) * np.minimum(1, (compas * 1.05 - tt) / 0.25) / (len(ac) * 2)
        add(pad, t0, 0, 0.22 if post else 0.30)
        # pluck arpegiado en corcheas
        patron = [0, 2, 1, 3, 2, 1, 3, 2]
        for j, ix in enumerate(patron):
            f = nota(ac[ix] + 12)
            m2 = int(0.35 * SR)
            t2 = np.arange(m2) / SR
            x = (np.sin(2 * np.pi * f * t2) + 0.3 * np.sin(4 * np.pi * f * t2)) * env_ad(m2, 0.002, 0.09)
            add(x, t0 + j * beat / 2, 0.3 if j % 2 else -0.3, 0.16 if post else 0.13)
        if post:
            # bajo en corcheas
            for j in range(8):
                f = nota(bajos[k % 4])
                m3 = int(beat / 2 * SR)
                t3 = np.arange(m3) / SR
                x = np.tanh(2.2 * np.sin(2 * np.pi * f * t3)) * env_ad(m3, 0.004, 0.16) * np.minimum(1, (beat / 2 - t3) / 0.02)
                add(x, t0 + j * beat / 2, 0, 0.20)
            # bombo en cada tiempo
            for j in range(4):
                m4 = int(0.3 * SR)
                t4 = np.arange(m4) / SR
                f = 50 + 110 * np.exp(-t4 / 0.03)
                x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(m4, 0.001, 0.12)
                add(x, t0 + j * beat, 0, 0.55)
            # palmas en 2 y 4
            for j in (1, 3):
                m5 = int(0.2 * SR)
                x = lp(rng.standard_normal(m5), 0.6) - lp(rng.standard_normal(m5), 0.05)
                x *= env_ad(m5, 0.001, 0.05)
                add(x, t0 + j * beat, 0.1, 0.16)
            # hi-hat en semicorcheas (acento en contratiempo)
            for j in range(16):
                m6 = int(0.05 * SR)
                x = rng.standard_normal(m6)
                x = x - lp(x, 0.4)
                x *= env_ad(m6, 0.0005, 0.012)
                add(x, t0 + j * beat / 4, -0.2 if j % 2 else 0.2, 0.10 if j % 4 == 2 else 0.05)

    # "riser" suave de ruido en el compás antes del drop
    m = int(compas * SR)
    tt = np.arange(m) / SR
    rs = rng.standard_normal(m)
    rs = lp(rs, 0.08) * (tt / tt[-1]) ** 3
    add(rs, drop - compas, 0, 0.25)

    st = np.stack([L, R], axis=1)[: int(dur * SR)]
    # fade de salida 1.6 s
    fo = int(1.6 * SR)
    st[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
    st /= np.max(np.abs(st)) / 0.89
    p = RAIZ / "public" / "reels" / slug / "musica.wav"
    guardar(p, st.reshape(-1), estereo=True)
    print("Música →", p)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", required=True)
    ap.add_argument("--dur", type=float, required=True)
    ap.add_argument("--drop", type=float, required=True)
    ap.add_argument("--bpm", type=float, default=120)
    a = ap.parse_args()
    sfx()
    musica(a.slug, a.dur, a.drop, a.bpm)
