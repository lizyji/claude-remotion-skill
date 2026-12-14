import React from "react";
import { Composition, Still, getInputProps } from "remotion";
import { Reel } from "./Reel";
import { Portada } from "./Portada";
import type { Reel as ReelData } from "./reel/types";
import demo from "../reels/demo/reel.json";
import { Recap, type RecapData } from "./Recap";
import recapDemo from "../reels/recap-grokbot/recap.json";
import { ComentarioPNG, MedidorTarjetas, Testimonios, type TestimoniosData } from "./Testimonios";
import testimoniosDemo from "../reels/recap-grokbot/testimonios.json";

// Elige el reel con:  --props='{"reel": <contenido de reels/<slug>/reel.json>}'
// o, más cómodo:      npm run render -- --props=reels/<slug>/props.json out/<slug>.mp4
const inputReel = (getInputProps() as { reel?: ReelData }).reel;
const reel = (inputReel ?? demo) as ReelData;
const inputRecap = (getInputProps() as { recap?: RecapData }).recap;
const recap = (inputRecap ?? recapDemo) as RecapData;
const inputTest = (getInputProps() as { testimonios?: TestimoniosData }).testimonios;
const testimonios = (inputTest ?? testimoniosDemo) as TestimoniosData;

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
    <Composition
      id="Testimonios"
      component={Testimonios}
      defaultProps={{ data: testimonios }}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={Math.round(testimonios.duracion * 30)}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.data.duracion * 30) })}
    />
    <Still id="MedidorTarjetas" component={MedidorTarjetas} defaultProps={{ data: testimonios }} width={1300} height={5200} />
    <Still
      id="ComentarioPNG"
      component={ComentarioPNG}
      defaultProps={{ data: testimonios, i: 0 }}
      width={1240}
      height={400}
      calculateMetadata={({ props }) => ({ width: props.data.tarjetas[props.i].W, height: props.data.tarjetas[props.i].H })}
    />
    <Still id="Portada" component={Portada} defaultProps={{ reel }} width={1080} height={1920} />
  </>
);
