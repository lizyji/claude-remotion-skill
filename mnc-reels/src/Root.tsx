import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import { Partida, type PartidaData } from "./partida/Partida";
import fde from "../reels/fde/reel.json";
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
    {/* Formato pantalla partida (reels/<slug>/reel.json con "formato": "partida") */}
    <Composition id="Partida" component={Partida} defaultProps={{ reel: fde as unknown as PartidaData }} fps={30} width={1080} height={1920}
      durationInFrames={300} calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.reel.duracion * 30) })} />
    <Composition id="PartidaPanel" component={Partida} defaultProps={{ reel: fde as unknown as PartidaData, soloPanel: true }} fps={30} width={1080} height={600}
      durationInFrames={300} calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.reel.finVoz * 30) })} />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
