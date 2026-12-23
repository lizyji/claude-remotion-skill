// Formato "tercio superior": B-rolls y gráficos solo en los 600 px de arriba (2.5/8 de la pantalla),
// Manuel siempre al 100 % (sin zoom) y sus pantallas a cuadro completo, sin gráficos encima.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { ANIM } from "./animaciones";
import { Pop, TextoTachado } from "./piezas";

const { color, font, sub } = theme;
export const PANEL_H = 600;
const SUB_Y = 1590;

type Palabra = { w: string; start: number; key?: boolean };
type Bloque = { start: number; end: number; words: Palabra[] };
export type Clip = {
  id: string;
  start: number;
  end: number;
  video?: string;
  anim?: keyof typeof ANIM;
  beats?: number[]; // segundos absolutos: cuándo entra cada elemento
  paso?: string;
  texto?: string;
  textoEn?: number;
  tachadoEn?: number;
};
export type Tercio = {
  duracion: number;
  manuel: string;
  subs: Bloque[];
  clips: Clip[];
  sfx: { t: number; s: string; vol: number }[];
};

const Sub: React.FC<{ b: Bloque; t: number }> = ({ b, t }) => {
  const p = interpolate(t, [b.start, b.start + sub.popSec], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const linea = (stroke: boolean) => (
    <div style={{ position: stroke ? "absolute" : "relative", inset: 0, display: "flex", justifyContent: "center", whiteSpace: "nowrap", columnGap: "0.32em", fontFamily: font.texto, fontWeight: 800, fontSize: sub.size, lineHeight: 1.12 }}>
      {b.words.map((w, i) => (
        <span key={i} style={stroke ? { color: color.negro, WebkitTextStroke: `${sub.stroke * 2}px ${color.negro}`, strokeLinejoin: "round" } : { color: w.key ? color.naranja : color.blanco }}>
          {w.w}
        </span>
      ))}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: SUB_Y, transform: `translateY(-50%) scale(${interpolate(p, [0, 1], [0.8, 1])})`, opacity: p }}>
      <div style={{ position: "relative" }}>
        {linea(true)}
        {linea(false)}
      </div>
    </div>
  );
};

const Panel: React.FC<{ c: Clip }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const A = c.anim ? ANIM[c.anim] : null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: PANEL_H, overflow: "hidden", background: color.verde }}>
      {c.video ? <OffthreadVideo muted src={staticFile(c.video)} style={{ width: 1080, height: PANEL_H, display: "block" }} /> : null}
      {A ? <A t={t} b={(c.beats ?? []).map((x) => x - c.start)} /> : null}
      {c.paso ? (
        <div style={{ position: "absolute", left: 48, top: 132 }}>
          <Pop t={t} en={0.05}>
            <div style={{ background: color.naranja, color: color.blanco, border: "3px solid #141414", borderRadius: 18, padding: "8px 26px", fontFamily: font.titulo, fontWeight: 700, fontSize: 44 }}>{c.paso}</div>
          </Pop>
        </div>
      ) : null}
      {c.texto ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center" }}>
          <Pop t={t} en={(c.textoEn ?? c.start + 0.15) - c.start}>
            <div style={{ background: color.blanco, border: "4px solid #141414", borderRadius: 24, padding: "12px 34px", fontFamily: font.titulo, fontWeight: 700, fontSize: 58, color: color.negro, whiteSpace: "nowrap" }}>
              {c.tachadoEn ? <TextoTachado t={t} en={c.tachadoEn - c.start}>{c.texto}</TextoTachado> : c.texto}
            </div>
          </Pop>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: color.negro }} />
    </div>
  );
};

export const ReelTercio: React.FC<{ reel: Tercio }> = ({ reel }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const F = (s: number) => Math.round(s * fps);
  const s = reel.subs.find((b) => t >= b.start && t < b.end);
  return (
    <AbsoluteFill style={{ background: color.negro }}>
      <OffthreadVideo src={staticFile(reel.manuel)} style={{ width: 1080, height: 1920 }} />
      {reel.clips.map((c) => (
        <Sequence key={c.id} from={F(c.start)} durationInFrames={F(c.end) - F(c.start)} name={c.id}>
          <Panel c={c} />
        </Sequence>
      ))}
      {s ? <Sub b={s} t={t} /> : null}
      {reel.sfx.map((x, i) => (
        <Sequence key={i} from={F(x.t)}>
          <Audio src={staticFile(`sfx/${x.s}.wav`)} volume={x.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
