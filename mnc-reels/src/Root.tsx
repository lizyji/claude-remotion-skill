import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import demo from "../reels/demo/reel.json";
import { Recap, type RecapData } from "./Recap";
import recapDemo from "../reels/recap-grokbot/recap.json";

// Elige el reel con:  --props='{"reel": <contenido de reels/<slug>/reel.json>}'
// o, más cómodo:      npm run render -- --props=reels/<slug>/props.json out/<slug>.mp4
const inputReel = (getInputProps() as { reel?: ReelData }).reel;
const reel = (inputReel ?? demo) as ReelData;
const inputRecap = (getInputProps() as { recap?: RecapData }).recap;
const recap = (inputRecap ?? recapDemo) as RecapData;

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
      id="Recap"
      component={Recap}
      defaultProps={{ recap }}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={Math.round(recap.duracion * 30)}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.recap.duracion * 30) })}
    />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
