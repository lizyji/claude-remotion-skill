import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Subtitulos } from "../components/Subtitulos";
import { activo } from "../reel/tiempo";
import { ESCENAS, Panel, presencia, reel, w } from "./escenas";
import { color } from "./piezas";

const BAJA = 150; // px que baja la toma (sin escalar) para que el panel no tape a Manuel

// Exactamente 3 whoosh (inicio de toma 2, paso 1 y paso 2); el resto, toques discretos. Sin música.
const SFX: [number, "whoosh" | "pop" | "tick" | "click" | "bass", number][] = [
  ...ESCENAS.filter((e) => e.barrido).map((e): [number, "whoosh", number] => [w(e.i) - 0.1, "whoosh", 0.4]),
  [w(25), "pop", 0.22],
  [w(65), "pop", 0.22],
  [w(82), "pop", 0.25], [w(84), "pop", 0.25], [w(87), "pop", 0.25],
  [w(102) + 0.6, "tick", 0.4],
  [w(161), "click", 0.4],
  [w(196), "pop", 0.25],
  [w(214), "click", 0.4],
  [w(247), "tick", 0.35],
  [w(312), "click", 0.4],
  [w(332) + 0.15, "tick", 0.4], [w(336) + 0.15, "tick", 0.4], [w(340) + 0.15, "tick", 0.4],
];

export const FDE: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const f = (s: number) => Math.round(s * fps);
  const m = presencia(t);
  const sube = (1 - m) * 610;
  const subY = 400 + 200 * m; // sin panel, el subtítulo va sobre el techo, arriba del pelo
  const bloque = activo(reel.subs, t);
  return (
    <AbsoluteFill style={{ background: color.verde }}>
      <Sequence durationInFrames={f(reel.duracion)}>
        <OffthreadVideo src={staticFile(reel.manuel)} style={{ position: "absolute", left: 0, top: BAJA * m, width: 1080, height: 1920 }} />
      </Sequence>
      <AbsoluteFill style={{ transform: `translateY(${-sube}px)` }}><Panel /></AbsoluteFill>
      <div style={{ position: "absolute", top: 597 - sube, left: 0, right: 0, height: 6, background: color.negro }} />
      {bloque ? <div style={{ position: "absolute", left: 0, right: 0, top: subY - 960, height: 1920 }}><Subtitulos bloque={bloque} t={t} /></div> : null}
      {SFX.map(([s, n, v], i) => (
        <Sequence key={i} from={Math.max(0, f(s))} durationInFrames={20} layout="none"><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
