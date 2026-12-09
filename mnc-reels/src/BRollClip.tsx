import React from "react";
import { AbsoluteFill } from "remotion";
import { theme } from "./theme";
import type { BRoll, Golpe, Palabra } from "./reel/types";
import { BRollView } from "./components/BRolls";
import { GolpeView } from "./components/Golpes";

// B-roll suelto para entregar: panel de arriba (1080×960) sobre verde claro.
export const BRollClip: React.FC<{ b: BRoll }> = ({ b }) => (
  <AbsoluteFill style={{ background: theme.color.verde }}>
    <BRollView b={b} />
  </AbsoluteFill>
);

// Golpe suelto a pantalla completa (1080×1920), p. ej. B7 y la frase de firma B12.
export const GolpeClip: React.FC<{ g: Golpe; palabras: Palabra[]; offset: number }> = ({ g, palabras, offset }) => (
  <AbsoluteFill style={{ background: theme.color.verde }}>
    <GolpeView g={{ ...g, start: g.start - offset, end: g.end - offset }} palabras={palabras.map((p) => ({ ...p, start: p.start - offset, end: p.end - offset }))} />
  </AbsoluteFill>
);
