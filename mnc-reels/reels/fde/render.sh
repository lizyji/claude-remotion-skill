#!/bin/bash
# Render completo del reel FDE: panel + cierre + composición + 42 clips sueltos
set -e; cd "$(dirname "$0")/../.."; mkdir -p out/fde/B-rolls
B=$(find /opt/pw-browsers/ -name chrome-headless-shell -type f 2>/dev/null | head -1)
A="--muted --codec h264 --x264-preset veryfast --crf 15 --color-space bt709 --log=error ${B:+--browser-executable=$B}"
python3 reels/fde/linea.py
npx remotion render src/index.ts FdeCierre out/fde/cierre.mp4 $A
npx remotion render src/index.ts FdePanel out/fde/panel.mp4 --concurrency 4 $A
python3 reels/fde/componer.py
python3 - <<'P' | xargs -P3 -L1 ffmpeg -v error -y
import json
for e in json.load(open('reels/fde/escenas.json'))['escenas']:
    a=round(e['start']*30)/30; n=round(e['end']*30)-round(e['start']*30)
    print(f"-ss {a:.4f} -i out/fde/panel.mp4 -frames:v {n} -an -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p out/fde/B-rolls/{e['id']}.mp4")
P
cp out/fde/cierre.mp4 out/fde/B-rolls/T7_B17c_cierre_pantalla_completa.mp4
