// Formato "franja": los gráficos y B-rolls viven SOLO en los 600 px de arriba (2.5 de 8 in).
// Manuel nunca lleva zoom ni queda tapado; las tomas donde muestra su pantalla van limpias.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import type { BloqueSub } from "../reel/types";
import { CierrePregunta, EscenaView, type Escena } from "./Escenas";
import { Subtitulos } from "../components/Subtitulos";

export const ALTO = 600;
export type Franja = {
  slug: string;
  duracion: number; // incluye el cierre
  finVideo: number;
  manuel: string;
  subs: BloqueSub[];
  tomas: { start: number; end: number; baja: number; limpia?: boolean }[]; // tomas de cara; baja = px que se recorre a Manuel; limpia = sin panel, subs en el pecho
  escenas: Escena[];
  sfx: { t: number; s: string; v?: number }[];
};

export const ReelFranja: React.FC<{ reel: Franja }> = ({ reel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (frame + 0.01) / fps;
  const f = (s: number) => Math.round(s * fps);
  const toma = reel.tomas.find((x) => frame >= f(x.start) && frame < f(x.end));
  const conPanel = reel.escenas.some((e) => frame >= f(e.start) && frame < f(e.end));
  const bloque = reel.subs.find((s) => t >= s.start && t < s.end);
  const fade = `linear-gradient(to bottom, #000 ${ALTO - 36}px, transparent ${ALTO}px)`;
  return (
    <AbsoluteFill style={{ background: theme.color.verde }}>
      <Sequence durationInFrames={f(reel.finVideo)}>
        {/* tira de arriba al recorrerlo: el mismo techo en espejo (se ve solo cuando no hay panel) */}
        <OffthreadVideo src={staticFile(reel.manuel)} style={{ position: "absolute", top: toma ? toma.baja : 0, width: 1080, height: 1920 }} />
        {toma?.baja && !conPanel ? (
          <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: toma.baja + 6, overflow: "hidden" }}>
            <OffthreadVideo muted src={staticFile(reel.manuel)} style={{ position: "absolute", top: toma.baja + 12 - 1920, width: 1080, height: 1920, transform: "scaleY(-1)" }} />
          </div>
        ) : null}
      </Sequence>
      {reel.escenas.map((e) => (
        <Sequence key={e.id} from={f(e.start)} durationInFrames={f(e.end) - f(e.start)} layout="none">
          <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: ALTO, WebkitMaskImage: fade, maskImage: fade }}>
            <EscenaView e={e} />
          </div>
        </Sequence>
      ))}
      {bloque && t < reel.finVideo ? <Subtitulos bloque={bloque} t={t} y={toma ? (toma.limpia ? 1600 : 546) : 1560} size={toma && !toma.limpia ? 60 : 64} /> : null}
      {reel.duracion > reel.finVideo ? <Sequence from={f(reel.finVideo)}><CierrePregunta /></Sequence> : null}
      {reel.sfx.map((s, i) => (
        <Sequence key={i} from={f(s.t)} durationInFrames={f(1)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v ?? 0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// Un B-roll suelto (1080×600) para la entrega
export const BRollSuelto: React.FC<{ escenas: Escena[] }> = ({ escenas }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const t0 = f(escenas[0].start);
  return (
    <AbsoluteFill>
      {escenas.map((e) => (
        <Sequence key={e.id} from={f(e.start) - t0} durationInFrames={f(e.end) - f(e.start)}><EscenaView e={e} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
