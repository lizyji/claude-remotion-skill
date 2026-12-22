"""Corrige la transcripción de este reel: frases fantasma, nombres y tiempos pegados a los silencios."""
import json, re, subprocess
from pathlib import Path
B = Path(__file__).parent
P = json.loads((B / "work/palabras_turbo.json").read_text())
P = [p for p in P if "Gracias" not in p["w"]]
err = subprocess.run(["ffmpeg", "-v", "info", "-i", str(B / "raw/dash.mov"), "-vn", "-af", "silencedetect=noise=-34dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
S = list(zip(map(float, re.findall(r"silence_start: ([\d.]+)", err)), map(float, re.findall(r"silence_end: ([\d.]+)", err))))
for i, p in enumerate(P):
    for s, e in S:
        if p["start"] < e and p["end"] > s:  # la palabra pisa un silencio: recórtala al lado con voz
            if p["end"] > e and p["end"] - e >= s - p["start"]: p["start"] = e
            elif s > p["start"]: p["end"] = s
    p["start"], p["end"] = round(p["start"], 3), round(max(p["end"], p["start"] + 0.05), 3)
FIX = {"artefact.": "artifact.", "actualizarle": "actualizar", "tecnologías": "tecnologías,", "tiempo": None}
out = []
for p in P:
    if p["w"] == "app" and out and out[-1]["w"] == "mini":
        out[-1].update(w="miniapp", end=p["end"]); continue
    if FIX.get(p["w"]): p["w"] = FIX[p["w"]]
    out.append(p)
txt = {i: p["w"] for i, p in enumerate(out)}
for i, p in enumerate(out):  # puntuación según el audio
    if p["w"] == "actuales.": p["w"] = "actuales"
    if p["w"] == "qué" and out[i+1]["w"] == "otra": p["w"] = "¿qué"
    if p["w"] == "digitalizáramos.": p["w"] = "digitalizáramos,"
    if p["w"] == "O" and out[i+1]["w"] == "qué": p["w"] = "o"
    if p["w"] == "negocio.": p["w"] = "negocio?"
    if p["w"] == "mínimo" and out[i+1]["w"] == "o": p["w"] = "mínimo,"
(B / "work/palabras_raw.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(len(out), [(p["w"], p["start"]) for p in out if any(abs(p["start"] - e) < .02 for _, e in S)])
