// Registro de animaciones a la medida. Cada reel puede sumar su archivo de escenas aquí.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { BRoll } from "../../reel/types";
import { color, font, type AnimProps } from "./comun";
import { ESCENAS_UPS } from "./ups";

const ESCENAS: Record<string, React.FC<AnimProps>> = { ...ESCENAS_UPS };

export const AnimView: React.FC<{ b: Extract<BRoll, { tipo: "anim" }>; alto: number }> = ({ b, alto }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.round((b.end - b.start) * fps);
  const Escena = ESCENAS[b.id];
  // Entrada/salida cortas: el panel nunca se queda vacío entre clips contiguos
  const op = interpolate(frame, [0, 5, dur - 4, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: alto, opacity: op, overflow: "hidden" }}>
      {Escena ? (
        <Escena dur={dur} m={b.marcas ?? {}} datos={b.datos ?? {}} alto={alto} />
      ) : (
        <div style={{ fontFamily: font.titulo, fontSize: 48, color: color.gris, padding: 200 }}>[Escena desconocida: {b.id}]</div>
      )}
      {b.fuente ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: alto - 122, textAlign: "center", fontFamily: font.texto, fontSize: 24, color: color.gris }}>
          <span style={{ background: "rgba(229,234,229,0.92)", padding: "2px 12px", borderRadius: 8 }}>{/^(Fuente|Foto)/.test(b.fuente) ? b.fuente : `Fuente: ${b.fuente}`}</span>
        </div>
      ) : null}
    </div>
  );
};
