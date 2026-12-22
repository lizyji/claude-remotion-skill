import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import { PanelSuelto, ReelSuperior, type ReelSuperiorData } from "./ReelSuperior";
import type { Reel as ReelData } from "./reel/types";
import demo from "../reels/demo/reel.json";

// Elige el reel con:  --props='{"reel": <contenido de reels/<slug>/reel.json>}'
// o, más cómodo:      npm run render -- --props=reels/<slug>/props.json out/<slug>.mp4
const props = getInputProps() as { reel?: ReelData; superior?: ReelSuperiorData };
const superior: ReelSuperiorData = props.superior ?? { slug: "", duracion: 1, manuel: "", subs: [], panel: [], sfx: [] };
const inputReel = props.reel;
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
    {/* Formato "franja superior": --props='{"superior": <reels/<slug>/superior.json>}' */}
    <Composition id="ReelSuperior" component={ReelSuperior} defaultProps={{ reel: superior }} fps={30} width={1080} height={1920} durationInFrames={Math.round(superior.duracion * 30)} />
    <Composition id="PanelSuelto" component={PanelSuelto} defaultProps={{ reel: superior }} fps={30} width={1080} height={600} durationInFrames={Math.round(superior.duracion * 30)} />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
