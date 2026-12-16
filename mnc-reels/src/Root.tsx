import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import demo from "../reels/demo/reel.json";
import { BrollSuelto, ReelOverlay, type BrollOv, type ReelOv } from "./overlay/ReelOverlay";
import facturas from "../reels/facturas-grok-bot/reel_overlay.json";

// Elige el reel con:  --props='{"reel": <contenido de reels/<slug>/reel.json>}'
// o, más cómodo:      npm run render -- --props=reels/<slug>/props.json out/<slug>.mp4
const inputReel = (getInputProps() as { reel?: ReelData }).reel;
const reel = (inputReel ?? demo) as ReelData;

export const Root: React.FC = () => (
  <>
    <Composition
      id="Reel"
      component={Reel}
      defaultProps={{ reel }}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={Math.round(reel.duracion * 30)}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.reel.duracion * 30) })}
    />
    {/* Formato overlay: Manuel intacto a cuadro completo, B-rolls solo en los 600 px de arriba */}
    <Composition
      id="ReelOverlay"
      component={ReelOverlay}
      defaultProps={{ reel: (getInputProps() as { reel?: ReelOv }).reel ?? (facturas.reel as unknown as ReelOv) }}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={Math.round(facturas.reel.duracion * 30)}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.reel.duracion * 30) })}
    />
    <Composition
      id="BrollSuelto"
      component={BrollSuelto}
      defaultProps={{ b: (getInputProps() as { b?: BrollOv }).b ?? (facturas.reel.broll[0] as BrollOv) }}
      fps={30}
      width={1080}
      height={600}
      durationInFrames={90}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round((props.b.end - props.b.start) * 30) })}
    />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
