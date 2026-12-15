// Piezas compartidas de las animaciones a la medida (panel superior de alto variable).
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../theme";

export const { color, font } = theme;
export const W = 1080;
// Zona útil del panel de 600 px: debajo de la UI de Instagram y arriba de los subtítulos
export const Y0 = 110;
export const Y1 = 470;

export type AnimProps = {
  dur: number; // frames
  m: Record<string, number>; // marcas en segundos relativos al inicio del clip
  datos: Record<string, unknown>;
  alto: number;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return {
    frame,
    fps,
    t,
    sp: (s: number, cfg: keyof typeof theme.spring = "suave") => spring({ frame: frame - Math.round(s * fps), fps, config: theme.spring[cfg] }),
    lin: (a: number, b: number, ease = theme.ease.inOut) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease }),
  };
};

export const mix = (p: number, a: number, b: number) => a + (b - a) * p;

// Entrada con golpe: opacidad + escala + subida
export const pop = (p: number, desde = 0.6, dy = 30): React.CSSProperties => ({
  opacity: Math.min(1, p * 1.4),
  transform: `translateY(${mix(p, dy, 0)}px) scale(${mix(p, desde, 1)})`,
});

export const Abs: React.FC<{ x?: number; y?: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  x = 0,
  y = 0,
  w,
  h,
  style,
  children,
}) => <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>;

export const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; fondo?: string }> = ({ style, children, fondo = color.blanco }) => (
  <div style={{ background: fondo, border: theme.card.border, borderRadius: 26, boxSizing: "border-box", ...style }}>{children}</div>
);

export const Pill: React.FC<{ children: React.ReactNode; tono?: "naranja" | "negro" | "blanco"; size?: number; style?: React.CSSProperties }> = ({
  children,
  tono = "naranja",
  size = 34,
  style,
}) => (
  <span
    style={{
      display: "inline-block",
      background: tono === "naranja" ? color.naranja : tono === "negro" ? color.negro : color.blanco,
      color: tono === "blanco" ? color.negro : color.blanco,
      border: tono === "blanco" ? theme.card.border : undefined,
      fontFamily: font.texto,
      fontWeight: 600,
      fontSize: size,
      padding: `${size * 0.3}px ${size * 0.8}px`,
      borderRadius: 999,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </span>
);

export const Titulo: React.FC<{ size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ size = 60, style, children }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: color.negro, ...style }}>{children}</div>
);

export const Naranja: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: color.naranja }}>{children}</span>;

// ───────── Íconos (líneas negras + acentos naranja) ─────────

// Señal "no vuelta a la izquierda" en negro y naranja. p: 0→1 dibuja la diagonal.
export const SenalNoIzq: React.FC<{ size?: number; p?: number }> = ({ size = 260, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <rect x="4" y="4" width="112" height="112" rx="18" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
    <path d="M70 98 V58 Q70 44 56 44 H40" fill="none" stroke={color.negro} strokeWidth="11" strokeLinecap="round" />
    <path d="M24 44 L44 30 L44 58 Z" fill={color.negro} />
    <circle cx="60" cy="60" r="44" fill="none" stroke={color.naranja} strokeWidth="9" />
    <line x1="29" y1="29" x2={29 + 62 * p} y2={29 + 62 * p} stroke={color.naranja} strokeWidth="9" strokeLinecap="round" />
  </svg>
);

// Cerebro (memoria) con diagonal naranja que lo tacha (p: 0→1)
export const MemoriaTachada: React.FC<{ size?: number; p?: number }> = ({ size = 110, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <g fill={color.blanco} stroke={color.negro} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M49 20 C40 12 24 16 24 30 C14 33 12 48 20 54 C14 62 20 76 32 76 C36 84 46 84 49 78 Z" />
      <path d="M51 20 C60 12 76 16 76 30 C86 33 88 48 80 54 C86 62 80 76 68 76 C64 84 54 84 51 78 Z" />
      <path d="M30 42 C36 40 40 44 40 50 M70 42 C64 40 60 44 60 50 M32 62 C38 60 42 64 40 68 M68 62 C62 60 58 64 60 68" fill="none" strokeWidth="4" />
    </g>
    <line x1="14" y1="14" x2={14 + 72 * p} y2={14 + 72 * p} stroke={color.naranja} strokeWidth="9" strokeLinecap="round" opacity={p > 0.01 ? 1 : 0} />
  </svg>
);

export const Reloj: React.FC<{ size?: number; ang: number }> = ({ size = 120, ang }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="54" r="38" fill={color.blanco} stroke={color.negro} strokeWidth="6" />
    <rect x="42" y="6" width="16" height="9" rx="3" fill={color.negro} />
    <path d={`M50 54 L50 26 A28 28 0 ${((ang % 360) + 360) % 360 > 180 ? 1 : 0} 1 ${50 + 28 * Math.sin((ang * Math.PI) / 180)} ${54 - 28 * Math.cos((ang * Math.PI) / 180)} Z`} fill={color.naranja} opacity={0.9} />
    <line x1="50" y1="54" x2={50 + 30 * Math.sin((ang * Math.PI) / 180)} y2={54 - 30 * Math.cos((ang * Math.PI) / 180)} stroke={color.negro} strokeWidth="6" strokeLinecap="round" />
    <circle cx="50" cy="54" r="5" fill={color.negro} />
  </svg>
);

// Bomba de gasolina con barra de nivel (nivel 0–1)
export const Gasolina: React.FC<{ size?: number; nivel: number }> = ({ size = 120, nivel }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x="16" y="12" width="46" height="78" rx="6" fill={color.blanco} stroke={color.negro} strokeWidth="6" />
    <rect x="24" y={22 + 56 * (1 - nivel)} width="30" height={56 * nivel} rx="3" fill={color.naranja} />
    <path d="M62 34 H72 Q80 34 80 42 V72 Q80 80 86 80" fill="none" stroke={color.negro} strokeWidth="6" strokeLinecap="round" />
    <line x1="8" y1="90" x2="70" y2="90" stroke={color.negro} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

// Camión de reparto genérico (vista lateral, sin marca)
export const CamionLado: React.FC<{ w?: number }> = ({ w = 220 }) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 160 100">
    <rect x="6" y="14" width="104" height="62" rx="6" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
    <path d="M110 34 H136 L152 56 V76 H110 Z" fill={color.blanco} stroke={color.negro} strokeWidth="5" strokeLinejoin="round" />
    <path d="M116 40 H132 L142 54 H116 Z" fill={color.naranja} />
    <rect x="6" y="56" width="104" height="8" fill={color.naranja} />
    <circle cx="34" cy="80" r="12" fill={color.negro} />
    <circle cx="126" cy="80" r="12" fill={color.negro} />
    <circle cx="34" cy="80" r="4" fill={color.blanco} />
    <circle cx="126" cy="80" r="4" fill={color.blanco} />
  </svg>
);

// Camión visto desde arriba (para mapas). Apunta hacia arriba; rota con `rot`.
export const CamionArriba: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-15" y="-30" width="30" height="60" rx="5" fill={color.blanco} stroke={color.negro} strokeWidth="4" />
    <rect x="-15" y="-30" width="30" height="16" rx="5" fill={color.naranja} stroke={color.negro} strokeWidth="4" />
  </g>
);

export const Palomita: React.FC<{ size?: number; p?: number; tono?: "naranja" | "negro" }> = ({ size = 56, p = 1, tono = "naranja" }) => (
  <svg width={size} height={size} viewBox="0 0 52 52" style={{ transform: `scale(${Math.max(0, p)})`, flexShrink: 0 }}>
    <circle cx="26" cy="26" r="23" fill={tono === "naranja" ? color.naranja : color.negro} stroke={color.negro} strokeWidth="3" />
    <path d="M15 27 L23 35 L38 18" fill="none" stroke={color.blanco} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" strokeDashoffset={40 * (1 - Math.min(1, p))} />
  </svg>
);

export const Tache: React.FC<{ size?: number; p?: number }> = ({ size = 56, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 52 52" style={{ transform: `scale(${Math.max(0, p)})`, flexShrink: 0 }}>
    <circle cx="26" cy="26" r="23" fill={color.blanco} stroke={color.negro} strokeWidth="3" />
    <path d="M17 17 L35 35 M35 17 L17 35" stroke={color.naranja} strokeWidth="6" strokeLinecap="round" />
  </svg>
);
