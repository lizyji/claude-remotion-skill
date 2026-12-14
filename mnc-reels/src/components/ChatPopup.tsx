import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

// Mensaje real del chat de Google Meet, recreado en alta resolución para que sea legible en móvil.
// Conserva la apariencia original (panel oscuro, avatar, nombre, hora y burbuja gris) y el texto
// EXACTO del mensaje. No se reescribe ni se inventa nada: el texto va tal cual en `texto`.

// Colores del chat de Meet en modo oscuro (se conservan para que se lea como testimonio real)
const MEET = {
  panel: "#2A2B2E",
  burbuja: "#3F4044",
  nombre: "#E8EAED",
  hora: "#9AA0A6",
  texto: "#F1F3F4",
};

export type ChatMsg = {
  nombre: string;
  hora: string; // "7:55 p.m."
  texto: string; // texto EXACTO del mensaje
  avatar?: string; // imagen recortada de la grabación (public/)
  inicial?: { letra: string; color: string }; // avatar de inicial de Meet
  resalta?: string; // fragmento del texto que se subraya en naranja (debe existir tal cual)
};

export type ChatPop = ChatMsg & {
  start: number; // s (absoluto en el reel): entrada del pop (y su SFX)
  resaltaEn?: number; // s (absoluto): cuándo se subraya `resalta`
  top: number; // px: posición final (sin encimarse con los demás)
  left: number; // px
  desdeY: number; // px: de dónde "se desprende" (altura del mensaje en el chat de fondo)
  lado?: -1 | 1; // pequeña variación de entrada
};

const Avatar: React.FC<{ m: ChatMsg; size: number }> = ({ m, size }) =>
  m.avatar ? (
    <Img src={staticFile(m.avatar)} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
  ) : (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: m.inicial?.color ?? theme.color.gris,
        color: "#FFFFFF",
        fontFamily: theme.font.texto,
        fontWeight: 600,
        fontSize: size * 0.48,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {m.inicial?.letra}
    </div>
  );

// Tarjeta estática (sirve también para portada o stills)
export const ChatTarjeta: React.FC<{ m: ChatMsg; ancho: number; resaltado?: number }> = ({ m, ancho, resaltado = 0 }) => {
  const partes = m.resalta && m.texto.includes(m.resalta) ? m.texto.split(m.resalta) : [m.texto];
  return (
    <div
      style={{
        width: ancho,
        boxSizing: "border-box",
        background: MEET.panel,
        borderRadius: 30,
        padding: "26px 30px 30px 26px",
        display: "flex",
        gap: 20,
        alignItems: "flex-start",
        fontFamily: theme.font.texto,
      }}
    >
      <div style={{ marginTop: 34 }}>
        <Avatar m={m} size={68} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, margin: "0 0 10px 6px" }}>
          <span style={{ color: MEET.nombre, fontWeight: 600, fontSize: 30 }}>{m.nombre}</span>
          <span style={{ color: MEET.hora, fontWeight: 400, fontSize: 25 }}>{m.hora}</span>
        </div>
        <div
          style={{
            background: MEET.burbuja,
            borderRadius: 28,
            padding: "18px 26px 20px",
            color: MEET.texto,
            fontSize: 35,
            lineHeight: 1.34,
            fontWeight: 400,
          }}
        >
          {partes.length === 2 ? (
            <>
              {partes[0]}
              <span
                style={{
                  backgroundImage: `linear-gradient(${theme.color.naranja}, ${theme.color.naranja})`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "0 92%",
                  backgroundSize: `${resaltado * 100}% 0.16em`,
                  WebkitBoxDecorationBreak: "clone",
                  boxDecorationBreak: "clone",
                  fontWeight: resaltado > 0.5 ? 600 : 400,
                }}
              >
                {m.resalta}
              </span>
              {partes[1]}
            </>
          ) : (
            m.texto
          )}
        </div>
      </div>
    </div>
  );
};

// Pop-up: el mensaje se "desprende" del chat de fondo (pequeño, a la altura donde está en la
// grabación), crece y se acomoda en su lugar. Misma animación para todos, con variaciones leves.
export const ChatPopup: React.FC<{ pop: ChatPop; ancho: number; salida?: number }> = ({ pop, ancho, salida = 1e9 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f0 = Math.round(pop.start * fps);
  if (frame < f0) return null;
  const p = spring({ frame: frame - f0, fps, config: { damping: 13, stiffness: 190, mass: 0.7 } });
  const aparece = interpolate(frame - f0, [0, 3], [0, 1], { extrapolateRight: "clamp" });
  const r = pop.resaltaEn !== undefined ? interpolate(t, [pop.resaltaEn, pop.resaltaEn + 0.22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out }) : 0;
  const bump = pop.resaltaEn !== undefined ? 1 + 0.025 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - pop.resaltaEn) / 0.25))) : 1;
  const sal = interpolate(t, [salida, salida + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const dx = (540 - (pop.left + ancho / 2)) * (1 - p) + (pop.lado ?? 1) * 30 * (1 - p);
  const dy = (pop.desdeY - pop.top - 120) * (1 - p) - sal * 260;
  const s = interpolate(p, [0, 1], [0.45, 1]) * bump;
  return (
    <div
      style={{
        position: "absolute",
        left: pop.left,
        top: pop.top,
        transform: `translate(${dx}px, ${dy}px) scale(${s})`,
        transformOrigin: "50% 50%",
        opacity: aparece * (1 - sal),
        filter: `drop-shadow(0 ${8 + 14 * p}px ${14 + 26 * p}px rgba(0,0,0,${0.25 + 0.3 * p}))`,
      }}
    >
      <ChatTarjeta m={pop} ancho={ancho} resaltado={r} />
    </div>
  );
};
