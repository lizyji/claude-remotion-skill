import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import { Cerebro, FranjaCerebro, CEREBRO_FRAMES, PANEL_H } from "./Cerebro";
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
    <Composition id="Cerebro" component={Cerebro} fps={30} width={1080} height={1920} durationInFrames={CEREBRO_FRAMES} />
    <Composition id="CerebroBrolls" component={FranjaCerebro} fps={30} width={1080} height={PANEL_H} durationInFrames={CEREBRO_FRAMES} />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
