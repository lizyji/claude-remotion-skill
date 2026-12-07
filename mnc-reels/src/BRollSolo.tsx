import React from "react";
import { AbsoluteFill } from "remotion";
import { theme } from "./theme";
import type { Reel } from "./reel/types";
import { BRollView } from "./components/BRolls";

// Un B-roll suelto en 1080×960 (la mitad de arriba del reel), fondo verde claro plano.
export const BRollSolo: React.FC<{ reel: Reel; i: number }> = ({ reel, i }) => (
  <AbsoluteFill style={{ background: theme.color.verde }}>
    <BRollView b={reel.broll[i]} />
  </AbsoluteFill>
);
