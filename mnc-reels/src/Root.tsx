import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import demo from "../reels/demo/reel.json";
import { CLIPS, DURACION, WWEXClip, WWEXReel } from "./reels/wwex/Reel";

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
    <Composition id="WWEX" component={WWEXReel} fps={30} width={1080} height={1920} durationInFrames={Math.round(DURACION * 30)} />
    {CLIPS.map((c) => (
      <Composition
        key={c.id}
        id={`WWEX-${c.id}`}
        component={WWEXClip}
        defaultProps={{ id: c.id }}
        fps={30}
        width={1080}
        height={600}
        durationInFrames={Math.round((c.end - c.start) * 30)}
      />
    ))}
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
