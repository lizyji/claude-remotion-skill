// Clips sueltos para la entrega: cada B-roll del panel (1080×960) y cada golpe a pantalla completa.
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { theme } from "./theme";
import type { Reel } from "./reel/types";
import { BRollView } from "./components/BRolls";
import { GolpeView } from "./components/Golpes";

// El panel del reel vive en y≈200–860; aquí se recorre 100 px hacia arriba para centrarlo en 960.
export const BRollSuelto: React.FC<{ reel: Reel; i: number }> = ({ reel, i }) => {
  const b = reel.broll[i];
  return (
    <AbsoluteFill style={{ background: theme.color.verde, overflow: "hidden" }}>
      <AbsoluteFill style={{ top: -80, height: 1920 }}>
        <BRollView b={b} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const GolpeSuelto: React.FC<{ reel: Reel; i: number }> = ({ reel, i }) => {
  const g = reel.golpes[i];
  return (
    <AbsoluteFill style={{ background: theme.color.verde }}>
      <Sequence from={0}>
        <GolpeView g={g} palabras={reel.palabras} />
      </Sequence>
    </AbsoluteFill>
  );
};
