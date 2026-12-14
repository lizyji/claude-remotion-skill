import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";
import type { BloqueSub } from "./reel/types";
import { activo } from "./reel/tiempo";
import { Subtitulos } from "./components/Subtitulos";
import { ChatPopup, type ChatPop } from "./components/ChatPopup";
import { Pildora } from "./components/Base";

// Recap de clase: intro de Manuel → chat real de la clase de fondo con testimonios en pop-up → cierre.
// Datos en reels/<slug>/recap.json. Tiempos en segundos absolutos del reel.

const { color, font } = theme;
const dB = (x: number) => Math.pow(10, x / 20);

export type RecapData = {
  slug: string;
  duracion: number;
  intro: {
    src: string; // Manuel ya recortado y a −14 LUFS
    fin: number; // inicio de la transición al chat
    cortes: number[];
    subs: BloqueSub[];
    subY: number;
    titulo: { antes: string; clave: string; start: number; end: number };
    foco: [number, number]; // punto (px) hacia donde empuja el zoom lento
  };
  chat: { src: string; start: number; end: number; ancho: number };
  pops: ChatPop[];
  cierre: { start: number; linea1: string; linea2: string; pildora: string; firma: string };
  musica: { src: string; introDb: number; chatDb: number; cierreDb: number };
  sfx: { t: number; s: string; v?: number }[];
};

const Titulo: React.FC<{ d: RecapData["intro"]["titulo"] }> = ({ d }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - Math.round(d.start * fps), fps, config: theme.spring.suave });
  const out = interpolate(frame / fps, [d.end - 0.25, d.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 250,
        left: 70,
        right: 70,
        textAlign: "center",
        fontFamily: font.titulo,
        fontWeight: 700,
        fontSize: 78,
        lineHeight: 1.12,
        color: color.blanco,
        opacity: p * out,
        transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})`,
        textShadow: "0 4px 24px rgba(0,0,0,0.55)",
      }}
    >
      {d.antes} <span style={{ color: color.naranja }}>{d.clave}</span>
    </div>
  );
};

const Cierre: React.FC<{ c: RecapData["cierre"] }> = ({ c }) => {
  const frame = useCurrentFrame(); // relativo al inicio del cierre
  const { fps } = useVideoConfig();
  const entra = interpolate(frame, [0, 9], [0, 1], { extrapolateRight: "clamp", easing: theme.ease.out });
  const a = spring({ frame: frame - 6, fps, config: theme.spring.golpe });
  const b = spring({ frame: frame - 20, fps, config: theme.spring.suave });
  const pil = spring({ frame: frame - 30, fps, config: theme.spring.golpe });
  const firma = spring({ frame: frame - 42, fps, config: theme.spring.suave });
  return (
    <AbsoluteFill style={{ background: color.verde, transform: `translateY(${(1 - entra) * 1920}px)` }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", padding: "0 80px", textAlign: "center" }}>
        <div
          style={{
            fontFamily: font.titulo,
            fontWeight: 700,
            fontSize: 112,
            lineHeight: 1.05,
            color: color.negro,
            opacity: Math.min(1, a * 1.4),
            transform: `scale(${interpolate(a, [0, 1], [1.35, 1])})`,
          }}
        >
          {c.linea1}
        </div>
        <div
          style={{
            marginTop: 56,
            fontFamily: font.titulo,
            fontWeight: 500,
            fontSize: 50,
            lineHeight: 1.25,
            whiteSpace: "nowrap",
            color: color.gris,
            opacity: b,
            transform: `translateY(${interpolate(b, [0, 1], [30, 0])}px)`,
          }}
        >
          {c.linea2}
        </div>
        <div style={{ marginTop: 30, opacity: Math.min(1, pil * 1.5), transform: `scale(${interpolate(pil, [0, 1], [0.6, 1])})` }}>
          <Pildora style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 76, padding: "16px 52px" }}>{c.pildora}</Pildora>
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 1440,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: firma,
          transform: `translateY(${interpolate(firma, [0, 1], [24, 0])}px)`,
        }}
      >
        <Pildora tono="negro" style={{ fontSize: 36, padding: "12px 34px" }}>
          {c.firma}
        </Pildora>
      </div>
    </AbsoluteFill>
  );
};

export const Recap: React.FC<{ recap: RecapData }> = ({ recap }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const f = (s: number) => Math.round(s * fps);
  const { intro, chat, cierre } = recap;

  // Intro: empuje lento hacia Manuel + encuadre alterno 100/107 % en cada corte de silencio
  const nCortes = intro.cortes.filter((c) => c <= t).length;
  const push = interpolate(t, [0, intro.fin], [1, 1.16], { extrapolateRight: "clamp" });
  const tr = interpolate(t, [intro.fin - 0.15, intro.fin + 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const introScale = push * (nCortes % 2 ? 1.07 : 1) * (1 + 0.35 * tr);
  const bloque = t < intro.fin ? activo(intro.subs, t) : undefined;

  // Chat de fondo: entra con escala y sigue corriendo (tratamiento ligero para legibilidad)
  const chatIn = interpolate(t, [intro.fin - 0.15, intro.fin + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const chatPush = interpolate(t, [chat.start, chat.end], [1, 1.06]);

  // Música: baja bajo la voz de Manuel, sube en los testimonios, se apaga al final
  const vol = (fr: number) => {
    const s = fr / fps;
    const g = s < intro.fin ? recap.musica.introDb : s < cierre.start ? recap.musica.chatDb : recap.musica.cierreDb;
    const rampa = interpolate(s, [intro.fin - 0.4, intro.fin], [dB(recap.musica.introDb), dB(recap.musica.chatDb)], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const v = s >= intro.fin - 0.4 && s < intro.fin ? rampa : dB(g);
    return v * interpolate(fr, [0, f(0.3)], [0, 1], { extrapolateRight: "clamp" }) * interpolate(fr, [durationInFrames - f(0.6), durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };

  return (
    <AbsoluteFill style={{ background: color.negro }}>
      {/* 1 · Intro de Manuel (con su voz) */}
      <Sequence from={0} durationInFrames={f(intro.fin + 0.3)}>
        <AbsoluteFill style={{ opacity: 1 - tr }}>
          <OffthreadVideo
            src={staticFile(intro.src)}
            style={{
              width: 1080,
              height: 1920,
              objectFit: "cover",
              transformOrigin: `${intro.foco[0]}px ${intro.foco[1]}px`,
              transform: `scale(${introScale})`,
            }}
          />
        </AbsoluteFill>
        <Titulo d={intro.titulo} />
        {bloque ? <Subtitulos bloque={bloque} t={t} y={intro.subY} /> : null}
      </Sequence>

      {/* 2 · Chat real de la clase, corriendo de fondo */}
      <Sequence from={f(chat.start)} durationInFrames={f(chat.end - chat.start)}>
        <AbsoluteFill style={{ opacity: chatIn, transform: `scale(${(1 + 0.12 * (1 - chatIn)) * chatPush})` }}>
          <OffthreadVideo
            src={staticFile(chat.src)}
            muted
            style={{ width: 1080, height: 1920, objectFit: "cover", filter: "blur(2px) brightness(0.68) contrast(0.9)" }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* 3 · Testimonios en pop-up (se acumulan; salen hacia arriba al cierre) */}
      {t >= chat.start && t < cierre.start + 0.5 ? (
        <AbsoluteFill>
          {recap.pops.map((p, i) => (
            <ChatPopup key={i} pop={p} ancho={chat.ancho} salida={cierre.start - 0.15 + i * 0.03} />
          ))}
        </AbsoluteFill>
      ) : null}

      {/* 4 · Cierre */}
      <Sequence from={f(cierre.start)}>
        <Cierre c={cierre} />
      </Sequence>

      {/* Audio */}
      <Audio src={staticFile(recap.musica.src)} volume={vol} />
      {recap.sfx.map((s, i) => (
        <Sequence key={`sfx${i}`} from={f(s.t)} durationInFrames={f(1)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
