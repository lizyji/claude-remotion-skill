import React from "react";
import { theme } from "../theme";
const { color } = theme;
type P = { s?: number; acento?: string };
const N = color.negro, B = color.blanco, O = color.naranja;

// Íconos genéricos (sin marcas): línea negra con acento naranja
const Svg: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" fill="none" stroke={N} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: "block" }}>
    {children}
  </svg>
);
export const Hoja: React.FC<P> = ({ s = 120, acento = O }) => (
  <Svg s={s}>
    <path d="M20 8 H62 L82 28 V92 H20 Z" fill={B} />
    <path d="M62 8 V28 H82" />
    <rect x="31" y="42" width="40" height="11" fill={acento} stroke="none" />
    <path d="M31 42 H71 V80 H31 Z M31 53 H71 M31 66 H71 M49 42 V80" strokeWidth={4} />
  </Svg>
);
export const Camion: React.FC<P> = ({ s = 120, acento = O }) => (
  <Svg s={s}>
    <rect x="4" y="26" width="56" height="44" rx="4" fill={acento} />
    <path d="M60 40 H78 L95 56 V70 H60 Z" fill={B} />
    <path d="M70 48 H77 L85 56 H70 Z" strokeWidth={3.5} />
    <circle cx="24" cy="74" r="9" fill={B} />
    <circle cx="77" cy="74" r="9" fill={B} />
  </Svg>
);
export const Sistema: React.FC<P> = ({ s = 120, acento = O }) => (
  <Svg s={s}>
    <path d="M16 22 V78 C16 87 31 93 50 93 C69 93 84 87 84 78 V22" fill={B} />
    <ellipse cx="50" cy="22" rx="34" ry="14" fill={acento} />
    <path d="M16 41 C16 50 31 56 50 56 C69 56 84 50 84 41 M16 60 C16 69 31 75 50 75 C69 75 84 69 84 60" />
  </Svg>
);
export const Descarga: React.FC<P & { dy?: number }> = ({ s = 120, acento = O, dy = 0 }) => (
  <Svg s={s}>
    <g transform={`translate(0 ${dy})`} stroke={acento} strokeWidth={9}>
      <path d="M50 12 V58 M31 41 L50 60 L69 41" />
    </g>
    <path d="M14 64 V88 H86 V64" strokeWidth={7} />
  </Svg>
);
export const Tablero: React.FC<P & { h?: number[] }> = ({ s = 120, acento = O, h = [18, 34, 26, 44] }) => (
  <Svg s={s}>
    <rect x="6" y="12" width="88" height="66" rx="7" fill={B} />
    {h.map((v, i) => (
      <rect key={i} x={19 + i * 17} y={69 - v} width="11" height={Math.max(0, v)} fill={i === 3 ? acento : N} stroke="none" />
    ))}
    <path d="M50 78 V92 M32 92 H68" />
  </Svg>
);
export const Reclamo: React.FC<P> = ({ s = 120, acento = O }) => (
  <Svg s={s}>
    <path d="M12 14 H88 V68 H50 L32 87 V68 H12 Z" fill={B} />
    <path d="M50 27 V44" stroke={acento} strokeWidth={9} />
    <path d="M50 57 V57.5" stroke={acento} strokeWidth={10} />
  </Svg>
);
export const Lote: React.FC<P> = ({ s = 120, acento = O }) => (
  <Svg s={s}>
    <path d="M50 8 L90 27 V72 L50 92 L10 72 V27 Z" fill={B} />
    <path d="M10 27 L50 47 L90 27 M50 47 V92" />
    <path d="M30 17.5 L70 37.5 V52" stroke={acento} strokeWidth={7} />
  </Svg>
);
