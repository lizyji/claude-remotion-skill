import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import { Panel, PANEL_H, ReelPartido } from "./ReelPartido";
import type { ReelPartido as PartidoData } from "./reel/types";
import aprovechar from "../reels/aprovechar-ia/reel.json";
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
    {/* Formato "partido": franja de 600 px arriba + Manuel sin zoom */}
    <Composition
      id="ReelPartido"
      component={ReelPartido}
      defaultProps={{ reel: (inputReel ?? aprovechar) as unknown as PartidoData }}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={300}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.reel.duracion * 30) })}
    />
    {/* Solo la franja, sin subtítulos: de aquí se cortan los B-rolls sueltos */}
    <Composition
      id="PanelPartido"
      component={Panel}
      defaultProps={{ reel: (inputReel ?? aprovechar) as unknown as PartidoData }}
      fps={30}
      width={1080}
      height={PANEL_H}
      durationInFrames={300}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.reel.finVoz * 30) })}
    />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
