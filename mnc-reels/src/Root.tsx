import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import demo from "../reels/demo/reel.json";
import duet from "../reels/claude-duet/reel.json";
import { ClaudeDuet, ClaudeDuetBRolls, CIERRE, PANEL_H } from "./reels/ClaudeDuet";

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
    <Composition id="ClaudeDuet" component={ClaudeDuet} defaultProps={{ reel: duet as unknown as ReelData }} fps={30} width={1080} height={1920} durationInFrames={Math.round(CIERRE.end * 30)} />
    <Composition id="ClaudeDuetBRolls" component={ClaudeDuetBRolls} fps={30} width={1080} height={PANEL_H} durationInFrames={Math.round((CIERRE.end + 3) * 30)} />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
