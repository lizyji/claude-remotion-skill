import React from "react";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { theme } from "./theme";
import type { Reel } from "./reel/types";
import { BRollView } from "./components/BRolls";
import { GolpeView } from "./components/Golpes";

// Un B-roll suelto para la entrega: panel 1080×960 (B-roll) o 1080×1920 (golpe a pantalla completa).
// El contenido del panel vive en y 200–850 del lienzo vertical: aquí se centra en el clip de 960.
export type ClipProps = { reel: Reel; kind: "broll" | "golpe"; i: number };

export const Clip: React.FC<ClipProps> = ({ reel, kind, i }) => {
  const { durationInFrames } = useVideoConfig();
  if (kind === "golpe") {
    const g = reel.golpes[i];
    return (
      <AbsoluteFill style={{ background: theme.color.verde }}>
        <GolpeView g={{ ...g, end: g.start + durationInFrames / 30 }} palabras={reel.palabras} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: theme.color.verde }}>
      <div style={{ position: "absolute", left: 0, top: -50, width: 1080, height: 1920 }}>
        <Sequence from={0} durationInFrames={durationInFrames} layout="none">
          <BRollView b={reel.broll[i]} />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

export const clipMeta = ({ props }: { props: ClipProps }) => {
  const x = props.kind === "golpe" ? props.reel.golpes[props.i] : props.reel.broll[props.i];
  return {
    durationInFrames: Math.max(1, Math.round((x.end - x.start) * 30)),
    width: 1080,
    height: props.kind === "golpe" ? 1920 : 960,
  };
};
