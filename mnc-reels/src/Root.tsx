import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import { BRollSuelto, ReelFranja, type Franja } from "./franja/ReelFranja";
import garantias from "../reels/garantias/reel.json";
import demo from "../reels/demo/reel.json";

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
    <Composition
      id="ReelFranja"
      component={ReelFranja}
      defaultProps={{ reel: garantias as unknown as Franja }}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={300}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.reel.duracion * 30) })}
    />
    <Composition
      id="BRollFranja"
      component={BRollSuelto}
      defaultProps={{ escenas: (garantias as unknown as Franja).escenas }}
      fps={30}
      width={1080}
      height={600}
      durationInFrames={300}
      calculateMetadata={({ props: { escenas: e } }) => ({ durationInFrames: Math.round(e[e.length - 1].end * 30) - Math.round(e[0].start * 30) })}
    />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
