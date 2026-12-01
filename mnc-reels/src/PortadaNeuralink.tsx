import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { theme } from "./theme";
import { NeuralinkMark } from "./components/Custom";

const { color, font } = theme;
const P = (f: string) => staticFile(`reels/neuralink/${f}`);

// Texto con contorno negro detrás (no se come el relleno)
const Contorno: React.FC<{ children: React.ReactNode; size: number; fill: string; stroke?: number; style?: React.CSSProperties }> = ({
  children, size, fill, stroke = 12, style,
}) => (
  <div style={{ position: "relative", fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.02, textAlign: "center", letterSpacing: -1, ...style }}>
    <div style={{ position: "absolute", inset: 0, color: color.negro, WebkitTextStroke: `${stroke * 2}px ${color.negro}` }}>{children}</div>
    <div style={{ position: "relative", color: fill }}>{children}</div>
  </div>
);

const Caja: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ background: color.naranja, color: color.blanco, fontFamily: font.titulo, fontWeight: 600, fontSize: 82, lineHeight: 1.08, padding: "4px 26px 10px", letterSpacing: -1 }}>
    {children}
  </div>
);

// Destello naranja (como en las portadas de referencia)
const Destello: React.FC<{ x: number; y: number; s: number; r?: number }> = ({ x, y, s, r = 0 }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)` }}>
    {Array.from({ length: 10 }).map((_, i) => (
      <line key={i} x1="0" y1="0" x2={46 * Math.cos((i * Math.PI) / 5)} y2={46 * Math.sin((i * Math.PI) / 5)} stroke={color.naranja} strokeWidth={i % 2 ? 7 : 11} strokeLinecap="round" />
    ))}
  </svg>
);

const Insignia: React.FC<{ x: number; y: number; d: number; r?: number; children: React.ReactNode }> = ({ x, y, d, r = 0, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: d, height: d, borderRadius: 999, background: color.blanco, border: `6px solid ${color.naranja}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${r}deg)`, overflow: "hidden" }}>
    {children}
  </div>
);

export const PortadaNeuralink: React.FC = () => (
  <AbsoluteFill style={{ background: color.negro, overflow: "hidden" }}>
    {/* Fondo: robot R1 de Neuralink (foto oficial), oscurecido */}
    <Img src={P("robot_r1.webp")} style={{ position: "absolute", width: 1700, left: -330, top: -40, opacity: 0.5 }} />
    <AbsoluteFill style={{ background: color.negro, opacity: 0.25 }} />

    {/* Chips N1 (material oficial) */}
    <Insignia x={740} y={480} d={300} r={8}><Img src={P("n1_implante.webp")} style={{ height: "88%" }} /></Insignia>
    <Insignia x={30} y={560} d={280} r={-10}><Img src={P("n1_chip.png")} style={{ width: "80%" }} /></Insignia>
    <Destello x={50} y={440} s={110} r={10} />
    <Destello x={880} y={900} s={90} r={-20} />

    {/* Manuel recortado */}
    <Img src={P("manuel_recorte.png")} style={{ position: "absolute", width: 1240, left: -80, top: -290 }} />

    {/* Firma */}
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", color: color.blanco, fontFamily: font.texto, fontWeight: 600, fontSize: 34, opacity: 0.85 }}>
      manuel<span style={{ fontSize: 16, fontWeight: 400 }}> &lt;no code&gt;</span>
    </div>

    {/* Arriba: símbolo oficial + "Neuralink:" */}
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
      <div style={{ filter: "drop-shadow(0 0 0 #141414)" }}>
        <NeuralinkMark h={118} fill={color.blanco} />
      </div>
      <Contorno size={160} fill={color.blanco} stroke={10}>Neuralink:</Contorno>
    </div>

    {/* Abajo: frase */}
    <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Caja>el chip cerebral</Caja>
      <Caja>de Elon Musk,</Caja>
      <Contorno size={104} fill={color.naranja} stroke={10} style={{ marginTop: 18, whiteSpace: "nowrap" }}>un paso más cerca</Contorno>
      <Contorno size={96} fill={color.blanco} stroke={10} style={{ marginTop: 4 }}>del mercado</Contorno>
    </div>
  </AbsoluteFill>
);
