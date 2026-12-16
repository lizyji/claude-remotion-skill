// Reel "Worldwide Express liberó $10M con agentes de IA" (MNC).
// Pedidos especiales de Lizy para este video (mandan sobre la plantilla general):
//  · B-rolls SOLO en los 600 px de arriba (2.5 de 8 in). Manuel a cuadro completo, sin zoom
//    y sin nada encima de su cara.
//  · Sin música. Whoosh solo 3 veces (inicio de toma 2, toma 3 y toma 5).
//  · Subtítulos en la unión panel/Manuel (y≈640), arriba de su cabeza.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../theme";
import { Subtitulos } from "../../components/Subtitulos";
import type { BloqueSub } from "../../reel/types";
import { B1, B2, B3, B4a, B4b, B5, B6, B7, B8a, B8b, B9a, B9b, Cierre, PANEL_H } from "./clips";

export const FIN_VOZ = 44.3; // termina "Es gratis." (la "s" final suena hasta ~44.2 s)
export const DURACION = 45.9;

type Clip = { id: string; nombre: string; start: number; end: number; C: React.FC<{ start: number; end: number }> };
export const CLIPS: Clip[] = [
  { id: "B1", nombre: "T1_B1_logo_15M_atorados", start: 0, end: 3.26, C: B1 },
  { id: "B2", nombre: "T1_B2_no_ventas_facturas", start: 3.26, end: 6.86, C: B2 },
  { id: "B3", nombre: "T2_B3_menos75", start: 6.86, end: 11.7, C: B3 },
  { id: "B4a", nombre: "T2_B4a_10M_liberados", start: 11.7, end: 14.5, C: B4a },
  { id: "B4b", nombre: "T2_B4b_tres_tarjetas", start: 14.5, end: 19.62, C: B4b },
  { id: "B5", nombre: "T3_B5_titular_AWS", start: 19.62, end: 22.58, C: B5 },
  { id: "B6", nombre: "T3_B6_tres_agentes", start: 22.58, end: 26.4, C: B6 },
  { id: "B7", nombre: "T3_B7_contador_10000", start: 26.4, end: 30.58, C: B7 },
  { id: "B8a", nombre: "T4_B8a_dinero_trabado", start: 30.58, end: 33.0, C: B8a },
  { id: "B8b", nombre: "T4_B8b_empieza_por_ahi", start: 33.0, end: 36.42, C: B8b },
  { id: "B9a", nombre: "T5_B9a_comunidad", start: 36.42, end: 40.96, C: B9a },
  { id: "B9b", nombre: "T5_B9b_comenta_brujula", start: 40.96, end: FIN_VOZ, C: B9b },
];

// Subtítulos: lo que se oye (no el guion). 1–2 palabras clave en naranja.
const S = (start: number, txt: string, keys: string[] = []): BloqueSub => ({
  start,
  end: 0,
  words: txt.split(" ").map((w) => ({ w, key: keys.some((k) => w.replace(/[.,¿?]/g, "") === k) })),
});
const SUBS_RAW: BloqueSub[] = [
  S(0.0, "Worldwide Express tenía", ["Worldwide", "Express"]),
  S(1.46, "15 millones de dólares", ["15", "millones"]),
  S(2.66, "atorados,", ["atorados"]),
  S(3.26, "no en ventas,", ["ventas"]),
  S(4.04, "en facturas", ["facturas"]),
  S(4.58, "que se trababan", ["trababan"]),
  S(5.3, "y no se podían cerrar.", ["cerrar"]),
  S(6.86, "A los 6 meses", ["6", "meses"]),
  S(8.02, "lograron bajarlo", ["bajarlo"]),
  S(8.8, "a 4 millones,", ["4", "millones"]),
  S(9.6, "un 75% menos.", ["75%"]),
  S(11.7, "Liberaron 10 millones", ["10", "millones"]),
  S(12.64, "de caja", ["caja"]),
  S(13.22, "de una sola vez.", []),
  S(14.56, "Además,", []),
  S(15.18, "más de un millón", ["millón"]),
  S(16.02, "de ahorro al año", ["ahorro"]),
  S(17.04, "y el cobro llegó", ["cobro"]),
  S(17.84, "4 semanas más rápido.", ["4", "semanas"]),
  S(19.66, "¿Cómo lo hicieron?", ["hicieron"]),
  S(20.42, "Pusieron agentes de IA", ["agentes", "IA"]),
  S(21.42, "a resolver", ["resolver"]),
  S(21.72, "esas excepciones,", ["excepciones"]),
  S(22.58, "esas facturas", ["facturas"]),
  S(23.2, "que se atoran.", ["atoran"]),
  S(23.76, "Al inicio,", []),
  S(25.06, "con la aprobación", ["aprobación"]),
  S(25.7, "de una persona,", ["persona"]),
  S(26.42, "llegaron a cerrar", ["cerrar"]),
  S(27.46, "unas 10,000 a la semana", ["10,000"]),
  S(28.76, "con menos de 1%", ["1%"]),
  S(29.82, "de error.", ["error"]),
  S(30.6, "Así que si en tu negocio", ["negocio"]),
  S(31.9, "el dinero", ["dinero"]),
  S(32.18, "se queda trabado", ["trabado"]),
  S(32.92, "en facturas,", ["facturas"]),
  S(33.76, "pedidos o aclaraciones,", ["pedidos", "aclaraciones"]),
  S(35.16, "empieza por ahí.", ["empieza"]),
  S(36.48, "Tengo una comunidad", ["comunidad"]),
  S(37.46, "donde vemos cómo hacer", []),
  S(38.14, "este tipo de cosas", ["cosas"]),
  S(38.88, "con enfoque de negocio,", ["negocio"]),
  S(40.08, "sin tecnicismo.", ["tecnicismo"]),
  S(40.98, "Comenta BRÚJULA", ["BRÚJULA"]),
  S(41.88, "para mandarte link", ["link"]),
  S(42.72, "de WhatsApp.", ["WhatsApp"]),
  S(43.34, "Es gratis.", ["gratis"]),
];
export const SUBS: BloqueSub[] = SUBS_RAW.map((b, i) => ({ ...b, end: i + 1 < SUBS_RAW.length ? SUBS_RAW[i + 1].start : FIN_VOZ }));

// SFX: 3 whoosh en total + pops/ticks sutiles cuando aparece un dato
const WHOOSH = [6.78, 19.54, 36.34];
const POPS = [0.1, 1.5, 2.7, 4.22, 9.85, 11.95, 15.6, 17.84, 19.8, 22.8, 23.35, 23.9, 29.34, 33.1, 33.78, 34.46, 35.18, 37.0, 41.42, 43.4];
const TICKS = [27.95];

const SUB_Y = 640;

export const WWEXReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = (s: number) => Math.round(s * fps);
  const bloque = t < FIN_VOZ ? SUBS.find((b) => t >= b.start && t < b.end) : undefined;
  const vozVol = (fr: number) => interpolate(fr / fps, [FIN_VOZ - 0.1, FIN_VOZ], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: theme.color.verde }}>
      {/* Manuel: cuadro completo, sin zoom ni reencuadre */}
      <Sequence durationInFrames={f(FIN_VOZ) + 6} layout="none">
        <OffthreadVideo src={staticFile("reels/worldwide-express/manuel.mp4")} volume={vozVol} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      </Sequence>

      {/* Panel verde claro de 600 px con un fundido corto hacia Manuel */}
      <AbsoluteFill
        style={{
          height: PANEL_H + 24,
          background: theme.color.verde,
          WebkitMaskImage: `linear-gradient(to bottom, #000 ${PANEL_H - 10}px, transparent ${PANEL_H + 24}px)`,
          maskImage: `linear-gradient(to bottom, #000 ${PANEL_H - 10}px, transparent ${PANEL_H + 24}px)`,
        }}
      />
      {CLIPS.map((c) => (
        <Sequence key={c.id} from={f(c.start)} durationInFrames={f(c.end) - f(c.start)} layout="none">
          <c.C start={c.start} end={c.end} />
        </Sequence>
      ))}

      {bloque ? <Subtitulos bloque={bloque} t={t} y={SUB_Y} /> : null}

      <Sequence from={f(FIN_VOZ)} layout="none">
        <Cierre start={FIN_VOZ} />
      </Sequence>

      {WHOOSH.map((s, i) => (
        <Sequence key={`w${i}`} from={f(s)} durationInFrames={f(1)} layout="none">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} />
        </Sequence>
      ))}
      {POPS.map((s, i) => (
        <Sequence key={`p${i}`} from={f(s)} durationInFrames={f(0.6)} layout="none">
          <Audio src={staticFile("sfx/pop.wav")} volume={0.22} />
        </Sequence>
      ))}
      {TICKS.map((s, i) => (
        <Sequence key={`t${i}`} from={f(s)} durationInFrames={f(0.6)} layout="none">
          <Audio src={staticFile("sfx/tick.wav")} volume={0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// B-roll suelto (1080×600) para la carpeta de entrega
export const WWEXClip: React.FC<{ id: string }> = ({ id }) => {
  const c = CLIPS.find((x) => x.id === id)!;
  return (
    <AbsoluteFill style={{ background: theme.color.verde }}>
      <c.C start={c.start} end={c.end} />
    </AbsoluteFill>
  );
};
