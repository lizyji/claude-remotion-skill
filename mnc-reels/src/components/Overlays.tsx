// Elementos encima del video de Manuel a pantalla completa, sin fondo verde.
// Contorno blanco nítido (sombras sin desenfoque) para que no se pierdan sobre el video.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import type { Overlay } from "../reel/types";
import { Cta } from "./Escenas";

export const contornoBlanco = (px: number) =>
  [[px, 0], [-px, 0], [0, px], [0, -px], [px, px], [-px, px], [px, -px], [-px, -px]]
    .map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${theme.color.blanco})`)
    .join(" ");

export const OverlayView: React.FC<{ o: Overlay }> = ({ o }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.round((o.end - o.start) * fps);
  const enter = spring({ frame, fps, config: theme.spring.golpe });
  const exit = interpolate(frame, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p = o.end >= 49 ? enter : Math.min(enter, exit); // el CTA final no se va
  const y = o.y ?? (o.tipo === "logo" ? 520 : 560);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        display: "flex",
        justifyContent: "center",
        transform: `translateY(-50%) scale(${interpolate(p, [0, 1], [0.6, 1])})`,
        opacity: Math.min(1, p * 1.4),
      }}
    >
      {o.tipo === "logo" ? (
        <Img src={staticFile(o.src)} style={{ width: o.ancho ?? 620, filter: contornoBlanco(5) }} />
      ) : (
        <div style={{ filter: contornoBlanco(5) }}>
          <Cta antes={o.antes} palabra={o.palabra} sub={o.sub} escala={1} />
        </div>
      )}
    </div>
  );
};
