# Reel FDE · "La profesión del futuro"

Formato pantalla partida (`src/partida/`): panel de 600 px arriba (2.5 de 8 in), Manuel abajo sin zoom.

## Rehacer
1. Grabación en `raw/v.mov`; palabras en `work/palabras_raw.json` (`scripts/transcribir.py`).
2. `python3 reels/fde/armar.py` → recorta pausas, normaliza a −14 LUFS y escribe `reel.json`.
3. `npx remotion render src/index.ts Partida out/fde.mp4` y `PartidaPanel out/fde_panel.mp4`.
4. `python3 reels/fde/exportar_broll.py`. Portada: `portada.html`.

## Material real
- Vacantes 5,833 → 35,745: FourWeekMBA, 9 dic 2026 (cifras del guion; el sitio devolvió 403).
- Empresas con vacantes, origen en Palantir y titular: Fortune, 3 sep 2026 (titular traducido).
- Logos: Wikimedia Commons (OpenAI, Anthropic, Gemini, Google, Microsoft, Meta, Palantir).
- Fotos, Wikimedia Commons: Alex Karp (CC BY 2.0, AI Summit 2023), Sam Altman (CC BY 2.0, TED 2025),
  Dario Amodei (TechCrunch Disrupt 2023, CC BY 2.0), Ali Ghodsi (CC BY-SA 4.0, Data + AI Summit 2026).
- Stock: Mixkit, licencia gratuita. IDs en `reel.json` (`stock/<id>.mp4`).
