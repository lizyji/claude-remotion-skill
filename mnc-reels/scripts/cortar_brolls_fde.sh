#!/usr/bin/env bash
# Corta out/fde/panel.mp4 en un MP4 por clip (nombres de CLIPS en src/fde/Panel.tsx).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out/fde/brolls
python3 - <<'P' | xargs -P 4 -L 1 bash -c 'ffmpeg -nostdin -y -v error -ss "$1" -t "$2" -i out/fde/panel.mp4 -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:range=tv:color_primaries=bt709:color_trc=bt709" -an -c:v libx264 -crf 17 -preset veryfast -movflags +faststart "out/fde/brolls/$0.mp4"'
import json, re
r = json.load(open("reels/fde/reel.json")); W = r["palabras"]
C = [(m[1], 0 if m[2] == "0" else W[int(m[3])]["start"] - (0.1 if m[4] else 0))
     for m in re.finditer(r'\{ id: "([^"]+)", t: (0|at\((\d+)\)( - 0\.1)?),', open("src/fde/Panel.tsx").read())]
C.append(("fin", W[373]["start"]))  # "Nos vemos" va sin b-roll
for (n, a), (_, b) in zip(C, C[1:]):
    a, b = round(a * 30), round(b * 30)
    print(n, f"{a/30:.4f}", f"{(b-a)/30:.4f}")
P
