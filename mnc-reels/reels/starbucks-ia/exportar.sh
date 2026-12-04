#!/usr/bin/env bash
# Render final + B-rolls sueltos (nombrados por toma) + portada. Correr desde mnc-reels/.
set -e
S=starbucks-ia
python3 -c "import json;r=json.load(open('reels/$S/reel.json'));json.dump({'reel':r},open('reels/$S/props.json','w'),ensure_ascii=False)"
npx remotion render src/index.ts Reel out/$S.mp4 --codec h264 --crf 17 --props=reels/$S/props.json --concurrency=4 --log=error
python3 scripts/hoja_cuadros.py out/$S.mp4 --cada 1.0 --columnas 8
npx remotion still src/index.ts Portada out/${S}_portada.png --props=reels/$S/props.json --log=error
mkdir -p out/${S}_brolls
B=(T1_B1_switch T2_B2_logo_starbucks T2_B3_anaquel_conteo T2_B3b_conteo_a_mano T3_B4_conteo_mal T3_B4b_reacomodar T3_B5_titular_fortune T4_B7_cita T4_B7b_precision T5_B8a_leccion T5_B8_checklist)
for i in "${!B[@]}"; do
  python3 -c "import json;r=json.load(open('reels/$S/reel.json'));json.dump({'reel':r,'broll':$i},open('out/solo.json','w'),ensure_ascii=False)"
  npx remotion render src/index.ts BRollSolo out/${S}_brolls/${B[$i]}.mp4 --codec h264 --crf 18 --props=out/solo.json --log=error
done
G=(T4_B6_volo_la_cabeza T6_B9_se_revisa T6_B10_cierre)
for i in "${!G[@]}"; do
  python3 -c "import json;r=json.load(open('reels/$S/reel.json'));json.dump({'reel':r,'golpe':$i},open('out/solo.json','w'),ensure_ascii=False)"
  npx remotion render src/index.ts BRollSolo out/${S}_brolls/${G[$i]}.mp4 --codec h264 --crf 18 --props=out/solo.json --log=error
done
echo LISTO
