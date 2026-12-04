#!/usr/bin/env python3
"""Corta los 12 B-rolls sueltos (nombrados por toma) del render sin subtítulos.

  python3 reels/dominos/exportar_brolls.py out/dominos_panel.mp4 out/dominos_brolls/

Panel = mitad de arriba 1080×960. Los golpes a pantalla completa (B7, B12) salen en 1080×1920.
"""
import json, subprocess, sys
from pathlib import Path

reel = json.loads(Path(__file__).with_name("reel.json").read_text())
src, dst = Path(sys.argv[1]), Path(sys.argv[2])
dst.mkdir(parents=True, exist_ok=True)
B = reel["broll"]
G = {g["tipo"]: g for g in reel["golpes"]}
n = lambda nombre: next(b for b in B if b.get("nombre") == nombre)
ix = lambda tipo, k=0: [b for b in B if b["tipo"] == tipo][k]

CLIPS = [  # (archivo, inicio, fin, pantalla completa)
    ("T1_B1_pizza_camara_15", 0.0, ix("contador")["end"], False),
    ("T2_B2_pizza_mal_hecha", n("B2PizzaMal")["start"], n("B2PizzaMal")["end"], False),
    ("T2_B3_ya_es_tarde", n("B3Tarde")["start"], n("B3Tarde")["end"], False),
    ("T3_B4_logo_dominos", ix("logo")["start"], ix("imagen", 0)["end"], False),
    ("T3_B5_revision", n("B5Revision")["start"], n("B5Revision")["end"], False),
    ("T3_B6_celular_foto", n("B6Celular")["start"], n("B6Celular")["end"], False),
    ("T4_B7_me_volo_la_cabeza", G["frase"]["start"], G["frase"]["end"], True),
    ("T4_B8_revisor_puerta_15", n("B8Tachado")["start"], ix("imagen", 1)["end"], False),
    ("T5_B9_cotizacion_pedido_factura", ix("tarjeta")["start"], n("B9Documentos")["end"], False),
    ("T5_B10_revisado_planB", n("B10Revisado")["start"], n("B10Revisado")["end"], False),
    ("T6_B11_revisa_antes", n("B11Revisa")["start"], n("B11Revisa")["end"], False),
    ("T6_B12_frase_firma", G["cierre"]["start"], reel["duracion"], True),
]
for nombre, a, b, full in CLIPS:
    vf = [] if full else ["-vf", "crop=1080:960:0:0"]
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", str(src), *vf,
                    "-an", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", str(dst / f"{nombre}.mp4")], check=True)
    print(f"{nombre}.mp4  {a:.2f}-{b:.2f}")
