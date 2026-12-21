// Reel "fde" · variante sin zoom, sin música y con B-rolls solo en los 600 px de arriba.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import type { Reel } from "../reel/types";
import data from "../../reels/fde/reel.json";
import { ESCENAS, PANEL_H } from "./Escenas";

export const reel = data as unknown as Reel;
const W = reel.palabras;
const FPS = 30;
export const DUR = Math.round(reel.duracion * FPS);
const ini = (i: number) => (i === 0 ? 0 : Math.max(0, W[i].start - 0.06));
export const TRAMOS = ESCENAS.map((e, k) => {
  const a = Math.round(ini(e.desde) * FPS);
  const b = k + 1 < ESCENAS.length ? Math.round(ini(ESCENAS[k + 1].desde) * FPS) : DUR;
  return { id: e.id, from: a, dur: b - a };
});

const EscenaView: React.FC<{ k: number }> = ({ k }) => {
  const t = useCurrentFrame() / FPS;
  const t0 = TRAMOS[k].from / FPS;
  const e = ESCENAS[k];
  const Nodo = React.useMemo(() => (p: { t: number }) => <>{e.render({ t: p.t, w: (i) => Math.max(0, W[i].start - t0) })}</>, [e, t0]);
  return <AbsoluteFill style={{ width: 1080, height: PANEL_H, overflow: "hidden", background: theme.color.verde }}><Nodo t={t} /></AbsoluteFill>;
};

export const Panel: React.FC = () => (
  <AbsoluteFill style={{ height: PANEL_H, overflow: "hidden" }}>
    {ESCENAS.map((_, k) => (
      <Sequence key={k} from={TRAMOS[k].from} durationInFrames={TRAMOS[k].dur}><EscenaView k={k} /></Sequence>
    ))}
  </AbsoluteFill>
);

// Subtítulo en una línea sobre el pecho (y≈1560): nunca toca la cara
const SUB_Y = 1562;
let ctx: CanvasRenderingContext2D | null = null;
const ancho = (s: string) => {
  ctx = ctx ?? document.createElement("canvas").getContext("2d")!;
  ctx.font = "800 72px Poppins";
  return ctx.measureText(s).width + s.split(" ").length * 14;
};
const Sub: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const b = reel.subs.find((x) => t >= x.start && t < x.end);
  if (!b) return null;
  const size = 72 * Math.min(1, 960 / ancho(b.words.map((w) => w.w).join(" ")));
  const p = interpolate(t, [b.start, b.start + theme.sub.popSec], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const linea = (borde: boolean) => (
    <div style={{ position: borde ? "absolute" : "relative", inset: 0, display: "flex", justifyContent: "center", whiteSpace: "nowrap", columnGap: size * 0.36, fontFamily: theme.font.texto, fontWeight: 800, fontSize: size, lineHeight: 1.12 }}>
      {b.words.map((w, i) => (
        <span key={i} style={borde ? { color: theme.color.negro, WebkitTextStroke: `18px ${theme.color.negro}`, strokeLinejoin: "round" } : { color: w.key ? theme.color.naranja : theme.color.blanco }}>{w.w}</span>
      ))}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: SUB_Y, transform: `translateY(-50%) scale(${0.75 + 0.25 * p})`, opacity: p }}>
      <div style={{ position: "relative" }}>{linea(true)}{linea(false)}</div>
    </div>
  );
};

const VOL = { whoosh: 0.35, pop: 0.28, click: 0.3, tick: 0.3 };
export const Fde: React.FC = () => {
  const { height } = useVideoConfig();
  const mask = `linear-gradient(to bottom, #000 ${PANEL_H - 36}px, transparent ${PANEL_H}px)`;
  return (
    <AbsoluteFill style={{ background: theme.color.negro, height }}>
      <OffthreadVideo src={staticFile(reel.manuel)} style={{ width: 1080, height: 1920 }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: PANEL_H, WebkitMaskImage: mask, maskImage: mask }}><Panel /></div>
      <Sub />
      {ESCENAS.flatMap((e) => e.sfx ?? []).map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round((W[s.en].start - (s.s === "whoosh" ? 0.12 : 0)) * FPS))} durationInFrames={30} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={VOL[s.s]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
