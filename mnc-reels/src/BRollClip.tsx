// Un B-roll suelto a 1080×960 (mitad de arriba), para la carpeta de B-rolls de la entrega.
// i < broll.length → B-roll del panel; si no, golpe (i - broll.length) recortado a la mitad de arriba.
import React from "react";
import { AbsoluteFill } from "remotion";
import { theme } from "./theme";
import type { Reel } from "./reel/types";
import { BRollView } from "./components/BRolls";
import { GolpeView } from "./components/Golpes";

export const BRollClip: React.FC<{ reel: Reel; i: number }> = ({ reel, i }) => {
  const b = reel.broll[i];
  if (b) {
    return (
      <AbsoluteFill style={{ background: theme.color.verde }}>
        <BRollView b={b} />
      </AbsoluteFill>
    );
  }
  const g = reel.golpes[i - reel.broll.length];
  return (
    <AbsoluteFill style={{ background: theme.color.verde, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: -480, width: 1080, height: 1920 }}>
        <GolpeView g={g} palabras={reel.palabras} />
      </div>
    </AbsoluteFill>
  );
};
