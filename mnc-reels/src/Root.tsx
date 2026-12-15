import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import demo from "../reels/demo/reel.json";
import astra from "../reels/astra/reel.json";
import { AstraReel, DURACION as ASTRA_DUR, PANEL_H, PanelSuelto, type ClipId } from "./reels/astra/Astra";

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
    {/* Reel GPT-6.3 Astra (composición propia) y sus B-rolls sueltos (1080×840) */}
    <Composition id="Astra" component={AstraReel} defaultProps={{ reel: astra as ReelData }} fps={30} width={1080} height={1920} durationInFrames={Math.round(ASTRA_DUR * 30)} />
    <Composition
      id="AstraPanel"
      component={PanelSuelto}
      defaultProps={{ id: "B3" as ClipId, t0: 15.9, encabezado: true }}
      fps={30}
      width={1080}
      height={PANEL_H}
      durationInFrames={90}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round((props.dur ?? 3) * 30) })}
    />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
