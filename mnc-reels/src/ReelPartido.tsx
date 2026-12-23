// Formato "partido": gráficos SOLO en la franja superior (2.5 de 8 pulgadas = 600 px) y Manuel
// abajo, sin zoom y sin nada encima de la cara. Sin música. Efectos de sonido explícitos en reel.sfx.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";
import { activo } from "./reel/tiempo";
import { ESCENAS } from "./components/Escenas";
import { Subtitulos } from "./components/Subtitulos";
import type { ReelPartido as Datos } from "./reel/types";

const { color, font } = theme;
export const PANEL_H = 600;
const VOL = { whoosh: 0.3, pop: 0.22, click: 0.3, tick: 0.3, bass: 0.35 } as const;

export const Panel: React.FC<{ reel: Datos }> = ({ reel }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{ height: PANEL_H, overflow: "hidden", background: color.verde }}>
      {reel.escenas.map((e, i) => {
        const Esc = ESCENAS[e.id];
        const dur = f(e.end) - f(e.start);
        return (
          <Sequence key={i} from={f(e.start)} durationInFrames={dur} style={{ height: PANEL_H, overflow: "hidden", background: color.verde }}>
            <Esc {...e.p} dur={dur / fps} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: color.verde, alignItems: "center", justifyContent: "center" }}>
      {["Digitalizar", "Latinoamérica", "más rápido"].map((x, i) => {
        const p = spring({ frame: frame - i * 5, fps, config: theme.spring.suave });
        return <div key={x} style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 136, lineHeight: 1.12, color: color.negro, opacity: p, transform: `translateY(${40 * (1 - p)}px)` }}>{x}</div>;
      })}
    </AbsoluteFill>
  );
};

export const ReelPartido: React.FC<{ reel: Datos }> = ({ reel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = (s: number) => Math.round(s * fps);
  const bloque = activo(reel.subs, t);
  // Salida de la franja: sube y Manuel regresa a su encuadre original (se mueve, no hay zoom)
  const k = reel.soloManuelDesde === undefined ? 0 : interpolate(t, [reel.soloManuelDesde, reel.soloManuelDesde + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const mascara = `linear-gradient(to bottom, #000 ${PANEL_H - 45}px, transparent ${PANEL_H}px)`;
  return (
    <AbsoluteFill style={{ background: color.verde }}>
      <Sequence durationInFrames={f(reel.finVoz)}>
        {/* Manuel: escala 1 siempre; solo se baja para que la franja no le toque la cara */}
        <OffthreadVideo src={staticFile(reel.manuel)} style={{ position: "absolute", left: 0, top: reel.bajarManuel * (1 - k), width: 1080, height: 1920 }} />
        {k < 1 ? <AbsoluteFill style={{ height: PANEL_H, transform: `translateY(${-PANEL_H * k}px)`, WebkitMaskImage: mascara, maskImage: mascara }}><Panel reel={reel} /></AbsoluteFill> : null}
        {bloque ? <Subtitulos bloque={bloque} t={t} y={reel.subY - 130 * k} unaLinea /> : null}
      </Sequence>
      {reel.duracion > reel.finVoz ? <Sequence from={f(reel.finVoz)}><Final /></Sequence> : null}
      {(reel.sfx ?? []).map((s, i) => (
        <Sequence key={i} from={f(s.t)} durationInFrames={f(1)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={VOL[s.s]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
