import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { theme } from "../theme";
const { color, font } = theme;

export const useP = () => {
  const { fps } = useVideoConfig();
  return (t: number, en: number, preset: keyof typeof theme.spring = "suave") =>
    t < en ? 0 : spring({ frame: (t - en) * fps, fps, config: theme.spring[preset] });
};
export const lin = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });

export const Pop: React.FC<{ t: number; en: number; children: React.ReactNode; style?: React.CSSProperties; y?: number; golpe?: boolean }> = ({ t, en, children, style, y = 30, golpe }) => {
  const p = useP()(t, en, golpe ? "golpe" : "suave");
  return <div style={{ opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * y}px) scale(${0.85 + 0.15 * p})`, ...style }}>{children}</div>;
};
export const TextoTachado: React.FC<{ t: number; en: number; children: React.ReactNode }> = ({ t, en, children }) => (
  <span style={{ position: "relative" }}>
    {children}
    <span style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 12, borderRadius: 6, background: color.naranja, transformOrigin: "left", transform: `rotate(-2deg) scaleX(${lin(t, en, en + 0.35)})` }} />
  </span>
);
export const T: React.FC<{ s?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s = 56, c = color.negro, children, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: s, lineHeight: 1.12, color: c, whiteSpace: "nowrap", ...style }}>{children}</div>
);
export const Caja: React.FC<{ children?: React.ReactNode; fondo?: string; style?: React.CSSProperties }> = ({ children, fondo = color.blanco, style }) => (
  <div style={{ background: fondo, border: "4px solid #141414", borderRadius: 26, boxSizing: "border-box", ...style }}>{children}</div>
);
// Hoja de cálculo genérica (sin marca)
export const Hoja: React.FC<{ w?: number; filas?: number; cols?: number; marcadas?: number[] }> = ({ w = 300, filas = 5, cols = 4, marcadas = [6, 9, 15] }) => (
  <div style={{ width: w, background: color.blanco, border: "4px solid #141414", borderRadius: 16, overflow: "hidden", boxSizing: "border-box" }}>
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols},1fr)` }}>
      {Array.from({ length: filas * cols }).map((_, i) => (
        <div key={i} style={{ height: w * 0.135, boxSizing: "border-box", borderRight: (i + 1) % cols ? "2px solid #4A4A4A" : 0, borderBottom: i < (filas - 1) * cols ? "2px solid #4A4A4A" : 0, background: i < cols ? color.negro : marcadas.includes(i) ? color.naranja : color.blanco, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: `${40 + ((i * 17) % 35)}%`, height: 8, borderRadius: 4, background: i < cols || marcadas.includes(i) ? color.blanco : color.gris }} />
        </div>
      ))}
    </div>
  </div>
);
// Sistema genérico: tablero simple con barras
export const Sistema: React.FC<{ w?: number; p?: number }> = ({ w = 380, p = 1 }) => (
  <div style={{ width: w, background: color.blanco, border: "4px solid #141414", borderRadius: 20, overflow: "hidden", boxSizing: "border-box" }}>
    <div style={{ height: w * 0.12, background: color.naranja, borderBottom: "4px solid #141414" }} />
    <div style={{ display: "flex", gap: w * 0.04, padding: w * 0.05, alignItems: "flex-end", height: w * 0.44, boxSizing: "border-box" }}>
      {[0.45, 0.7, 0.55, 0.95, 0.8].map((h, i) => (
        <div key={i} style={{ flex: 1, height: `${h * 100 * Math.min(1, p)}%`, background: i === 3 ? color.naranja : color.negro, borderRadius: 6 }} />
      ))}
    </div>
  </div>
);
export const Flecha: React.FC<{ p?: number; w?: number; c?: string }> = ({ p = 1, w = 110, c = color.naranja }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 110 66" style={{ flexShrink: 0 }}>
    <path d="M8 33 H98 M72 9 L98 33 L72 57" fill="none" stroke={c} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="170" strokeDashoffset={170 * (1 - Math.min(1, p))} />
  </svg>
);
export const Persona: React.FC<{ c?: string; h?: number; brazo?: number }> = ({ c = color.gris, h = 200, brazo = 0 }) => (
  <svg width={h * 0.72} height={h} viewBox="0 0 144 200" style={{ overflow: "visible" }}>
    {brazo > 0 ? <path d={`M104 118 L${104 + 26 * brazo} ${118 - 78 * brazo}`} stroke={c} strokeWidth="26" strokeLinecap="round" /> : null}
    <circle cx="72" cy="42" r="36" fill={c} />
    <path d="M12 200 V150 Q12 92 72 92 Q132 92 132 150 V200 Z" fill={c} />
  </svg>
);
export const BaseDatos: React.FC<{ h?: number; c?: string; linea?: string }> = ({ h = 170, c = color.blanco, linea = color.negro }) => (
  <svg width={h * 0.86} height={h} viewBox="0 0 172 200">
    <path d="M8 36 V164 C8 182 43 194 86 194 C129 194 164 182 164 164 V36" fill={c} stroke={linea} strokeWidth="9" />
    <path d="M8 79 C8 97 43 109 86 109 C129 109 164 97 164 79 M8 122 C8 140 43 152 86 152 C129 152 164 140 164 122" fill="none" stroke={linea} strokeWidth="9" />
    <ellipse cx="86" cy="36" rx="78" ry="28" fill={c} stroke={linea} strokeWidth="9" />
  </svg>
);
export const Palomita: React.FC<{ s?: number; p?: number }> = ({ s = 60, p = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 60 60" style={{ flexShrink: 0, transform: `scale(${p})` }}>
    <circle cx="30" cy="30" r="27" fill={color.naranja} />
    <path d="M17 31 L26 40 L44 21" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Archivo: React.FC<{ nombre: string; s?: number }> = ({ nombre, s = 34 }) => (
  <Caja style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 24px", borderRadius: 18 }}>
    <svg width={s * 1.2} height={s * 1.2} viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="5" fill="#fff" stroke="#141414" strokeWidth="4" /><path d="M3 15 H37 M3 26 H37 M16 3 V37" stroke="#141414" strokeWidth="3" /></svg>
    <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: s, color: color.negro, whiteSpace: "nowrap" }}>{nombre}</span>
  </Caja>
);
