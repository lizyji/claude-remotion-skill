#!/usr/bin/env bash
# Renderiza los B-rolls sueltos nombrados por toma → out/aceituna_brolls/
set -e
cd "$(dirname "$0")/../.."
O=out/aceituna_brolls; mkdir -p $O
B=(T1_B1a_logo_american_airlines T1_B1_aceituna_40000 T2_B2_avion_aa_1980 T2_B2b_robert_crandall T2_B3_ensalada T3_B4_multiplicacion T4_B6a_a_mano T4_B6b_ia_en_minutos T4_B6c_lista_de_costos T5_B7_tres_aceitunas T5_B10_planB_chiquitas_enormes)
for i in "${!B[@]}"; do
  python3 -c "import json;r=json.load(open('reels/aceituna/reel.json'));json.dump({'reel':r,'i':$i},open('reels/aceituna/work/props_i.json','w'))"
  npx remotion render src/index.ts BRollSuelto "$O/${B[$i]}.mp4" --codec h264 --crf 18 --concurrency=3 --muted --props=reels/aceituna/work/props_i.json >/dev/null 2>&1
  echo "${B[$i]}"
done
G=(T4_B5_me_volo_la_cabeza T6_B8_busca_tu_aceituna T6_B9_frase_cierre)
for i in "${!G[@]}"; do
  python3 -c "import json;r=json.load(open('reels/aceituna/reel.json'));json.dump({'reel':r,'i':$i},open('reels/aceituna/work/props_i.json','w'))"
  npx remotion render src/index.ts GolpeSuelto "$O/${G[$i]}.mp4" --codec h264 --crf 18 --concurrency=3 --muted --props=reels/aceituna/work/props_i.json >/dev/null 2>&1
  echo "${G[$i]}"
done
