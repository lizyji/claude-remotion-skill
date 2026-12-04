import React from "react";
import { AbsoluteFill } from "remotion";
import { theme } from "./theme";
import type { Reel } from "./reel/types";
import { BRollView } from "./components/BRolls";
import { GolpeView } from "./components/Golpes";

// B-roll suelto para la entrega: { reel, broll: i } → panel 1080×960 · { reel, golpe: i } → 1080×1920
export type SoloProps = { reel: Reel; broll?: number; golpe?: number };

export const BRollSolo: React.FC<SoloProps> = ({ reel, broll, golpe }) => (
  <AbsoluteFill style={{ background: theme.color.verde }}>
    {broll !== undefined ? <BRollView b={reel.broll[broll]} /> : null}
    {golpe !== undefined ? <GolpeView g={reel.golpes[golpe]} palabras={reel.palabras} /> : null}
  </AbsoluteFill>
);

export const metaSolo = ({ props }: { props: SoloProps }) => {
  const x = props.broll !== undefined ? props.reel.broll[props.broll] : props.reel.golpes[props.golpe ?? 0];
  const end = x.tipo === "cierre" ? props.reel.duracion : x.end;
  return {
    durationInFrames: Math.max(1, Math.round((end - x.start) * 30)),
    width: 1080,
    height: props.broll !== undefined ? 960 : 1920,
  };
};
