// Formato "overlay": Manuel a cuadro completo, sin zoom ni movimiento. Los B-rolls viven SOLO en
// los 600 px de arriba (2.5 de 8 in) y SOLO mientras se ve a Manuel: cuando Manuel enseña su
// pantalla no se agrega ningún gráfico. Sin música; whoosh solo donde lo marque reel.sfx.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { useEntradaSalida } from "../components/Base";
import * as A from "./Anims";

const { color, font, sub } = theme;
export const PANEL_H = 600;

export type Segmento = { start: number; end: number; tipo: "cara" | "pantalla" };
export type BrollOv = { start: number; end: number; anim: string; props?: Record<string, unknown>; id?: string };
export type ReelOv = {
  slug: string;
  duracion: number;
  duracionManuel: number;
  manuel: string;
  segmentos: Segmento[];
  subs: { start: number; end: number; words: { w: string; key?: boolean; start?: number; tachado?: boolean; asterisco?: boolean }[] }[];
  broll: BrollOv[];
  sfx: { t: number; s: string; vol?: number }[];
  subY: { cara: number; pantalla: number };
  cierre?: { start: number };
};

const ANIMS: Record<string, React.FC<any>> = {
  ticketChat: A.TicketAlChat,
  computadoraNube: A.ComputadoraNube,
  facturaCorreo: A.FacturaCorreo,
  ticketsReloj: A.TicketsReloj,
  cincoMinutos: A.CincoMinutos,
  correccion: A.Correccion,
  logo: A.LogoCard,
  ticketLupa: A.TicketLupa,
  entraPortal: A.EntraPortal,
  iconos: A.Iconos,
  formulario: A.Formulario,
  correoDrive: A.CorreoDrive,
  pruebalo: A.Pruebalo,
  pregunta: A.Pregunta,
};

const Panel: React.FC<{ visible: number }> = ({ visible }) => (
  <AbsoluteFill
    style={{
      height: PANEL_H + 40,
      background: color.verde,
      opacity: visible,
      WebkitMaskImage: `linear-gradient(to bottom, #000 ${PANEL_H - 30}px, transparent ${PANEL_H + 40}px)`,
      maskImage: `linear-gradient(to bottom, #000 ${PANEL_H - 30}px, transparent ${PANEL_H + 40}px)`,
    }}
  />
);

export const BrollItem: React.FC<{ b: BrollOv }> = ({ b }) => {
  const { fps } = useVideoConfig();
  const dur = Math.round((b.end - b.start) * fps);
  const p = useEntradaSalida(dur);
  const Comp = ANIMS[b.anim];
  // área útil del panel: y 120–560 (debajo de la barra de Instagram)
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 430, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(1, p * 1.3) }}>
      <div style={{ transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px) scale(1.12)` }}>{Comp ? <Comp {...(b.props ?? {})} /> : null}</div>
    </div>
  );
};

const Sub: React.FC<{ bloque: ReelOv["subs"][number]; t: number; y: number }> = ({ bloque, t, y }) => {
  const p = interpolate(t, [bloque.start, bloque.start + sub.popSec], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const size = 70;
  const capa = (stroke: boolean) => (
    <div
      style={{
        position: stroke ? "absolute" : "relative",
        inset: 0,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: sub.wordGap,
        fontFamily: font.texto,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.12,
      }}
    >
      {bloque.words.map((w, i) => (
        <span key={i} style={{ position: "relative" }}>
          <span style={stroke ? { color: color.negro, WebkitTextStroke: `${sub.stroke * 2}px ${color.negro}` } : { color: w.key ? color.naranja : color.blanco }}>{w.w}</span>
          {w.asterisco ? <span style={stroke ? { color: color.negro, WebkitTextStroke: `${sub.stroke * 2}px ${color.negro}` } : { color: color.naranja }}>*</span> : null}
          {w.tachado ? (
            <span
              style={{
                position: "absolute",
                left: -6,
                right: w.asterisco ? 30 : -6,
                top: "54%",
                height: stroke ? 22 : 9,
                marginTop: stroke ? -11 : -4.5,
                background: stroke ? color.negro : color.naranja,
                borderRadius: 6,
              }}
            />
          ) : null}
        </span>
      ))}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 24, right: 24, top: y, transform: `translateY(-50%) scale(${interpolate(p, [0, 1], [0.7, 1])})`, opacity: p }}>
      <div style={{ position: "relative" }}>
        {capa(true)}
        {capa(false)}
      </div>
    </div>
  );
};

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const p = 1 + 0 * frame;
  return (
    <AbsoluteFill style={{ background: color.verde, opacity: p, alignItems: "center", justifyContent: "center" }}>
      <A.Pregunta grande />
    </AbsoluteFill>
  );
};

export const ReelOverlay: React.FC<{ reel: ReelOv }> = ({ reel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = (s: number) => Math.round(s * fps);
  const seg = reel.segmentos.find((s) => t >= s.start && t < s.end);
  const enCara = seg?.tipo === "cara";
  const enCierre = reel.cierre && t >= reel.cierre.start;
  // panel visible solo en tramos de cara con B-roll activo (rampa de 0.25 s)
  let vis = 0;
  for (const b of reel.broll) {
    const up = Math.min(1, Math.max(0, (t - b.start + 0.25) / 0.25));
    const down = Math.min(1, Math.max(0, (b.end - t) / 0.25));
    vis = Math.max(vis, Math.min(up, down));
  }
  const bloque = reel.subs.find((s) => t >= s.start && t < s.end);

  return (
    <AbsoluteFill style={{ background: color.verde }}>
      <Sequence durationInFrames={f(reel.duracionManuel)} layout="none">
        <OffthreadVideo src={staticFile(reel.manuel)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      </Sequence>

      <Panel visible={vis} />
      {reel.broll.map((b, i) => (
        <Sequence key={i} from={f(b.start)} durationInFrames={Math.max(1, f(b.end) - f(b.start))} layout="none">
          <BrollItem b={b} />
        </Sequence>
      ))}

      {bloque && !enCierre ? <Sub bloque={bloque} t={t} y={enCara ? reel.subY.cara : reel.subY.pantalla} /> : null}

      {reel.cierre ? (
        <Sequence from={f(reel.cierre.start)} layout="none">
          <Cierre />
        </Sequence>
      ) : null}

      {reel.sfx.map((s, i) => (
        <Sequence key={`sfx${i}`} from={Math.max(0, f(s.t))} durationInFrames={f(1.2)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.vol ?? (s.s === "whoosh" ? 0.35 : 0.3)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// B-roll suelto (entrega): un solo clip sobre el panel verde claro, 1080×600
export const BrollSuelto: React.FC<{ b: BrollOv }> = ({ b }) => {
  const { fps } = useVideoConfig();
  const b0 = { ...b, start: 0, end: b.end - b.start };
  return (
    <AbsoluteFill style={{ background: color.verde }}>
      <Sequence durationInFrames={Math.round(b0.end * fps)} layout="none">
        <BrollItem b={b0} />
      </Sequence>
    </AbsoluteFill>
  );
};
