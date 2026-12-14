import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./theme";
import { ChatTarjeta, type ChatMsg } from "./components/ChatPopup";

// Secuencia independiente de testimonios: el chat real de la clase corre de fondo y los
// comentarios positivos (texto EXACTO de la transcripción del chat) aparecen en pop-up, se
// acumulan y se reacomodan hasta quedar todos juntos. Sin música ni textos: solo SFX de pop.
// Datos en reels/<slug>/testimonios.json.

export type Tarjeta = ChatMsg & {
  start: number; // s: entrada (y su pop)
  fila: number; // fila de la composición final (0 = arriba)
  col: "full" | "izq" | "der";
  W: number; // ancho base (px, antes de escalar)
  H: number; // alto base medido (px) para ese ancho
  dx?: number; // pequeño desplazamiento horizontal (px finales) para que no se vea rígido
};

export type TestimoniosData = {
  duracion: number;
  chat: { src: string };
  escala: number; // escala de la composición final
  maxZoom: number; // cuánto más grandes se ven cuando hay pocas tarjetas
  traslape: number; // px de borde que se enciman entre filas (sin tapar texto)
  gap: number; // separación horizontal entre tarjetas de media columna
  zona: { top: number; bottom: number; left: number; right: number }; // zonas seguras
  tarjetas: Tarjeta[];
  sfx: { t: number; s: string; v?: number }[];
};

const ease = (x: number) => Math.min(1, Math.max(0, x));

// Altura de cada fila y zoom objetivo cuando ya entraron las tarjetas [0..i]
const zoomObjetivo = (d: TestimoniosData, visibles: Tarjeta[]) => {
  const filas = new Map<number, Tarjeta[]>();
  visibles.forEach((c) => filas.set(c.fila, [...(filas.get(c.fila) ?? []), c]));
  const alto = [...filas.values()].reduce((a, cs) => a + Math.max(...cs.map((c) => c.H)) * d.escala, 0) - d.traslape * (filas.size - 1);
  const ancho = Math.max(
    ...[...filas.values()].map((cs) => (cs.length > 1 ? cs.reduce((a, c) => a + c.W, 0) * d.escala + d.gap : Math.max(...cs.map((c) => c.W)) * d.escala)),
  );
  const fitH = (d.zona.bottom - d.zona.top) / alto;
  const fitW = (d.zona.right - d.zona.left) / ancho;
  return Math.min(d.maxZoom, fitH, fitW);
};

export const Testimonios: React.FC<{ data: TestimoniosData }> = ({ data: d }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cs = d.tarjetas;

  // Zoom global: cambia suave en cada entrada (se "reacomodan" al llegar una nueva)
  const objetivos = cs.map((_, i) => zoomObjetivo(d, cs.slice(0, i + 1)));
  let k = objetivos[0];
  cs.forEach((c, i) => {
    if (i === 0) return;
    const p = spring({ frame: frame - Math.round(c.start * fps), fps, config: { damping: 22, stiffness: 140, mass: 0.8 } });
    k = k + (objetivos[i] - k) * p;
  });
  const S = d.escala * k;

  // Progreso de entrada de cada tarjeta (pop con rebote) y de su espacio en el layout (sin rebote)
  const pop = cs.map((c) => spring({ frame: frame - Math.round(c.start * fps), fps, config: { damping: 11, stiffness: 210, mass: 0.6 } }));
  const hueco = cs.map((c) => ease(interpolate(t, [c.start, c.start + 0.28], [0, 1], { easing: theme.ease.out, extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

  // Filas: alto actual = máximo de sus tarjetas (creciendo con su hueco)
  const nFilas = Math.max(...cs.map((c) => c.fila)) + 1;
  const altoFila = Array.from({ length: nFilas }, (_, f) => Math.max(0, ...cs.map((c, i) => (c.fila === f ? c.H * S * hueco[i] : 0))));
  const centro = (d.zona.top + d.zona.bottom) / 2;
  const avance = altoFila.map((h) => (h > 0.5 ? h - d.traslape * k * Math.min(1, h / 40) : 0));
  const ultima = altoFila.reduce((a, h, f) => (h > 0.5 ? f : a), 0);
  const total = avance.reduce((a, v) => a + v, 0) + d.traslape * k * Math.min(1, altoFila[ultima] / 40);
  let y = Math.max(d.zona.top, centro - total / 2);
  const yFila: number[] = [];
  avance.forEach((v, f) => {
    yFila[f] = y;
    y += v;
  });

  return (
    <AbsoluteFill style={{ background: theme.color.negro }}>
      {/* Chat real de la clase, corriendo todo el video (tratamiento ligero) */}
      <AbsoluteFill style={{ transform: `scale(${interpolate(t, [0, d.duracion], [1, 1.06])})` }}>
        <OffthreadVideo
          src={staticFile(d.chat.src)}
          muted
          style={{ width: 1080, height: 1920, objectFit: "cover", filter: "blur(2px) brightness(0.68) contrast(0.9)" }}
        />
      </AbsoluteFill>

      {cs.map((c, i) => {
        if (t < c.start) return null;
        const w = c.W * S;
        const x =
          c.col === "full" ? 540 - w / 2 + (c.dx ?? 0) * k : c.col === "izq" ? 540 - d.gap / 2 - w + (c.dx ?? 0) : 540 + d.gap / 2 + (c.dx ?? 0);
        const p = pop[i];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: yFila[c.fila],
              width: c.W,
              transformOrigin: "0 0",
              transform: `scale(${S})`,
            }}
          >
            <div
              style={{
                transformOrigin: "50% 50%",
                transform: `translateY(${(1 - p) * 60}px) scale(${interpolate(p, [0, 1], [0.55, 1])})`,
                opacity: ease((frame - Math.round(c.start * fps)) / 3),
                filter: `drop-shadow(0 ${10 + 10 * p}px ${18 + 18 * p}px rgba(0,0,0,0.45))`,
              }}
            >
              <ChatTarjeta m={c} ancho={c.W} />
            </div>
          </div>
        );
      })}

      {d.sfx.map((s, i) => (
        <Sequence key={`sfx${i}`} from={Math.round(s.t * fps)} durationInFrames={fps} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// Hoja para medir la altura real de cada tarjeta a su ancho base (se usa una vez al preparar)
export const MedidorTarjetas: React.FC<{ data: TestimoniosData }> = ({ data }) => (
  <AbsoluteFill style={{ background: "#FFFFFF" }}>
    {data.tarjetas.map((c, i) => (
      <div key={i} style={{ position: "absolute", left: 10, top: 10 + i * 520 }}>
        <ChatTarjeta m={c} ancho={c.W} />
      </div>
    ))}
  </AbsoluteFill>
);

// Un comentario suelto, como "screenshot" individual (PNG con fondo transparente fuera del panel)
export const ComentarioPNG: React.FC<{ data: TestimoniosData; i: number }> = ({ data, i }) => (
  <AbsoluteFill style={{ backgroundColor: "transparent" }}>
    <ChatTarjeta m={data.tarjetas[i]} ancho={data.tarjetas[i].W} />
  </AbsoluteFill>
);
