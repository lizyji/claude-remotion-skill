// Formato "pantalla partida": panel superior de 600 px (2.5 de 8 in) para B-roll y gráficos,
// Manuel abajo sin zoom y sin nada encima. Mientras muestra su pantalla, el video va intacto.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Clip, ClipView, PANEL_H } from "./Clips";

const { color, font } = theme;
const DY = 120; // baja a Manuel para que el panel no le toque el pelo (traslación, no zoom)

type Sub = { start: number; end: number; size: number; correccion?: boolean; words: { w: string; key?: boolean; start: number }[] };
export type PartidaData = {
  slug: string; formato: "partida"; duracion: number; finVoz: number; manuel: string;
  pantalla: [number, number]; solo?: [number, number]; subs: Sub[]; clips: Clip[]; sfx: { t: number; s: string; v: number }[];
};

const Trazo: React.FC<{ size: number; grosor?: number; children: React.ReactNode }> = ({ size, grosor = 0.24, children }) => (
  <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: size, lineHeight: 1.1, whiteSpace: "nowrap", color: color.blanco, WebkitTextStroke: `${size * grosor}px ${color.negro}`, paintOrder: "stroke fill", strokeLinejoin: "round", wordSpacing: "0.12em", textAlign: "center" }}>
    {children}
  </div>
);

const Subtitulo: React.FC<{ s: Sub; t: number; base: number }> = ({ s, t, base }) => {
  const p = interpolate(t, [s.start, s.start + 0.14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const dicho = s.words.filter((w) => t >= w.start - 0.05);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 1920 - base, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: "50% 100%", opacity: p }}>
      {s.correccion ? (
        <>
          <Trazo size={76} grosor={0.17}>
            <span style={{ position: "relative", display: "inline-block", letterSpacing: "0.05em", marginRight: 14 }}>
              600%
              <span style={{ position: "absolute", left: -10, right: -6, top: "44%", height: 9, border: `3px solid ${color.negro}`, borderRadius: 8, background: color.naranja, transform: `rotate(-5deg) scaleX(${interpolate(t, [s.start + 0.3, s.start + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`, transformOrigin: "0 50%" }} />
            </span>{" "}
            <span style={{ color: color.naranja }}>*6 veces más</span>
          </Trazo>
          <div style={{ height: 72 }}>{dicho.length ? <Trazo size={58}>{dicho.map((w) => w.w.replace(/[.,]$/, "")).join(" ")}</Trazo> : null}</div>
        </>
      ) : (
        <Trazo size={s.size}>
          {s.words.map((w, i) => (
            <span key={i} style={{ color: w.key ? color.naranja : color.blanco }}>{w.w}{i < s.words.length - 1 ? " " : ""}</span>
          ))}
        </Trazo>
      )}
    </div>
  );
};

const Panel: React.FC<{ d: PartidaData }> = ({ d }) => {
  const { fps } = useVideoConfig();
  const f = (x: number) => Math.round(x * fps);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: PANEL_H, overflow: "hidden", background: color.verde }}>
      {d.clips.map((c) => (
        <Sequence key={c.b} from={f(c.start)} durationInFrames={Math.max(1, f(c.end) - f(c.start))} layout="none" name={c.b}>
          <ClipView c={c} />
        </Sequence>
      ))}
    </div>
  );
};

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame + 3, fps, config: theme.spring.golpe });
  return (
    <AbsoluteFill style={{ background: color.verde, alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 172, letterSpacing: "-0.03em", color: color.negro, transform: `scale(${0.85 + 0.15 * p})` }}>Bienvenido</div>
      <div style={{ width: 620 * Math.min(1, p), height: 16, borderRadius: 8, background: color.naranja, marginTop: 14 }} />
    </AbsoluteFill>
  );
};

export const Partida: React.FC<{ reel: PartidaData; soloPanel?: boolean }> = ({ reel: d, soloPanel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = (x: number) => Math.round(x * fps);
  const enPantalla = frame >= f(d.pantalla[0]) && frame < f(d.pantalla[1]);
  const solo = !!d.solo && frame >= f(d.solo[0]) && frame < f(d.solo[1]); // Manuel a cuadro completo, sin panel
  const sub = d.subs.find((s) => t >= s.start && t < s.end);
  if (soloPanel) return <Panel d={d} />;
  return (
    <AbsoluteFill style={{ background: color.verde }}>
      <Sequence durationInFrames={f(d.finVoz)} layout="none">
        <OffthreadVideo src={staticFile(d.manuel)} style={{ position: "absolute", left: 0, top: enPantalla || solo ? 0 : DY, width: 1080, height: 1920 }} />
      </Sequence>
      {enPantalla || solo ? null : <Panel d={d} />}
      {sub && !enPantalla && t < d.finVoz ? <Subtitulo s={sub} t={t} base={solo ? 470 : 668} /> : null}
      <Sequence from={f(d.finVoz)}><Cierre /></Sequence>
      {d.sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.t))} durationInFrames={fps} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
