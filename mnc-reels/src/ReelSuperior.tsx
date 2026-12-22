import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { activo } from "./reel/tiempo";
import { SubtituloLinea } from "./components/Subtitulos";
import { PANEL_H, PanelSuperior, type ClipPanel } from "./components/PanelSuperior";
import type { BloqueSub } from "./reel/types";

// Formato "franja superior": Manuel a cuadro completo, sin zoom ni reencuadre, y gráficos
// solo en la franja de arriba (2.5 de 8 in = 600 px). Cuando Manuel muestra su pantalla no
// hay panel. Subtítulos bajo la barbilla. Sin música; los SFX van explícitos en `sfx`.
export type ReelSuperiorData = {
  slug: string;
  duracion: number;
  manuel: string;
  subs: BloqueSub[];
  panel: ClipPanel[];
  sfx: { t: number; s: "whoosh" | "pop" | "click" | "tick"; v?: number }[];
  subY?: number;
};

const VOL = { whoosh: 0.32, pop: 0.22, click: 0.25, tick: 0.25 };

export const ReelSuperior: React.FC<{ reel: ReelSuperiorData }> = ({ reel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const bloque = activo(reel.subs, t);
  return (
    <AbsoluteFill style={{ background: "#141414" }}>
      <OffthreadVideo src={staticFile(reel.manuel)} style={{ width: 1080, height: 1920 }} />
      <PanelSuperior clips={reel.panel} />
      {bloque ? <SubtituloLinea bloque={bloque} t={t} y={reel.subY ?? 1570} /> : null}
      {reel.sfx.map((s, i) => (
        <Sequence key={i} from={Math.round(s.t * fps)} durationInFrames={fps} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v ?? VOL[s.s]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// Solo la franja (1080×600), para entregar los B-rolls sueltos.
export const PanelSuelto: React.FC<{ reel: ReelSuperiorData }> = ({ reel }) => (
  <AbsoluteFill style={{ background: "#E5EAE5", height: PANEL_H }}>
    <PanelSuperior clips={reel.panel} suelto />
  </AbsoluteFill>
);
