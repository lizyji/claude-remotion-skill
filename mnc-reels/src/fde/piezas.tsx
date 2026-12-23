// Piezas gráficas del reel "fde": planas, colores de marca, pensadas para un panel de 1080×600.
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export const { color, font } = theme;
export const W = 1080;
export const H = 600; // 2.5 in de 8 in ≈ 31 % del alto
const B = `4px solid ${color.negro}`;

// Progreso de entrada con resorte a partir de `seg` (segundos dentro de la escena)
export const usePop = (seg: number, tipo: "suave" | "golpe" = "suave") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(seg * fps), fps, config: tipo === "golpe" ? { damping: 12, stiffness: 210, mass: 0.6 } : { damping: 17, stiffness: 170, mass: 0.7 } });
};
export const useTramo = (a: number, b: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame / fps, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.3, 0, 0.1, 1) });
};
const op = (p: number) => Math.min(1, Math.max(0, p * 1.6));

export const Fondo: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: color.verde }}>{children}</AbsoluteFill>;

// Texto con partes *naranja*
export const T: React.FC<{ children: string }> = ({ children }) => (
  <>
    {children.split(/(\*[^*]+\*)/g).map((s, i) =>
      s.startsWith("*") ? (
        <span key={i} style={{ color: color.naranja }}>
          {s.slice(1, -1)}
        </span>
      ) : (
        <React.Fragment key={i}>{s}</React.Fragment>
      ),
    )}
  </>
);

export const Titulo: React.FC<{ children: string; en?: number; size?: number; top?: number; left?: number; width?: number; align?: "left" | "center" }> = ({ children, en = 0, size = 76, top, left = 60, width = 960, align = "center" }) => {
  const p = usePop(en);
  return (
    <div style={{ position: "absolute", top, left, width, textAlign: align, fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.02em", color: color.negro, opacity: op(p), transform: `translateY(${(1 - p) * 36}px)` }}>
      <T>{children}</T>
    </div>
  );
};

export const Caja: React.FC<{ x: number; y: number; w: number; h: number; en?: number; fondo?: string; children?: React.ReactNode; desde?: [number, number]; style?: React.CSSProperties }> = ({ x, y, w, h, en = 0, fondo = color.blanco, children, desde = [0, 50], style }) => {
  const p = usePop(en);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: fondo, border: B, borderRadius: 28, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", opacity: op(p), transform: `translate(${(1 - p) * desde[0]}px, ${(1 - p) * desde[1]}px)`, ...style }}>
      {children}
    </div>
  );
};

export const Txt: React.FC<{ children: string; size?: number; c?: string; w?: number; style?: React.CSSProperties }> = ({ children, size = 40, c = color.negro, w = 600, style }) => (
  <div style={{ fontFamily: font.texto, fontWeight: w, fontSize: size, lineHeight: 1.15, color: c, textAlign: "center", ...style }}>
    <T>{children}</T>
  </div>
);

export const Fuente: React.FC<{ children: string }> = ({ children }) => (
  <div style={{ position: "absolute", top: 508, left: 40, right: 40, textAlign: "center", fontFamily: font.texto, fontSize: 24, color: color.gris }}>{children}</div>
);

// Video real de stock a todo el panel + etiqueta (tarjeta blanca) abajo, sin tapar caras
export const Stock: React.FC<{ id: string; desde?: number; texto?: string; en?: number; pildora?: string; vel?: number }> = ({ id, desde = 0, texto, en = 0.1, pildora, vel = 1 }) => {
  const { fps } = useVideoConfig();
  const p = usePop(en);
  return (
    <AbsoluteFill style={{ background: color.negro }}>
      <OffthreadVideo muted src={staticFile(`reels/fde/stock/${id}.mp4`)} startFrom={Math.round(desde * fps)} playbackRate={vel} style={{ width: W, height: H, objectFit: "cover" }} />
      {texto ? (
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 66, display: "flex", justifyContent: "center", opacity: op(p), transform: `translateY(${(1 - p) * 60}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, background: color.blanco, border: B, borderRadius: 26, padding: pildora ? "14px 34px 14px 16px" : "16px 38px" }}>
            {pildora ? <span style={{ background: color.naranja, color: color.blanco, fontFamily: font.titulo, fontWeight: 700, fontSize: 38, borderRadius: 16, padding: "10px 22px", whiteSpace: "nowrap" }}>{pildora}</span> : null}
            <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 48, letterSpacing: "-0.02em", color: color.negro, whiteSpace: "nowrap" }}>
              <T>{texto}</T>
            </span>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Logo: React.FC<{ src: string; h: number; w?: number }> = ({ src, h, w }) => <Img src={staticFile(`reels/fde/logos/${src}`)} style={{ height: h, width: w, objectFit: "contain" }} />;

export const Persona: React.FC<{ size?: number; c?: string; maletin?: boolean }> = ({ size = 200, c = color.negro, maletin }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{ overflow: "visible" }}>
    <circle cx="50" cy="28" r="22" fill={c} stroke={color.negro} strokeWidth="3" />
    <path d="M8 118 V96 C8 70 26 58 50 58 C74 58 92 70 92 96 V118 Z" fill={c} stroke={color.negro} strokeWidth="3" strokeLinejoin="round" />
    {maletin ? (
      <g stroke={color.negro} strokeWidth="3.5">
        <path d="M80 88 v-8 h18 v8" fill="none" />
        <rect x="68" y="88" width="42" height="29" rx="4" fill={color.blanco} />
        <path d="M68 101 H110" />
      </g>
    ) : null}
  </svg>
);

export const Palomita: React.FC<{ size?: number; p?: number }> = ({ size = 64, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 52 52" style={{ flexShrink: 0, transform: `scale(${p})` }}>
    <circle cx="26" cy="26" r="24" fill={color.naranja} stroke={color.negro} strokeWidth="3" />
    <path d="M15 27 L23 35 L38 18" fill="none" stroke={color.blanco} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const tr = { fill: "none", stroke: color.negro, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export const Icono: React.FC<{ n: "lampara" | "chat" | "gente" | "edificio" | "carpeta" | "lista" | "libro" | "bandera"; size?: number; on?: number }> = ({ n, size = 120, on = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", flexShrink: 0 }}>
    {n === "lampara" ? (
      <g {...tr}>
        <path d="M50 14 C31 14 20 28 20 43 C20 56 30 61 35 72 H65 C70 61 80 56 80 43 C80 28 69 14 50 14Z" fill={on > 0.5 ? color.naranja : color.blanco} />
        <path d="M37 82 H63 M42 92 H58" />
        <g stroke={color.naranja} opacity={on}>
          <path d="M50 -4 V3 M4 43 H10 M90 43 H96 M16 10 L21 15 M84 10 L79 15" />
        </g>
      </g>
    ) : null}
    {n === "chat" ? (
      <g {...tr}>
        <path d="M12 18 H88 V70 H46 L28 88 V70 H12Z" fill={color.blanco} />
        <path d="M30 38 H70 M30 52 H56" stroke={color.naranja} />
      </g>
    ) : null}
    {n === "gente" ? (
      <g {...tr}>
        <circle cx="26" cy="34" r="11" fill={color.blanco} />
        <circle cx="74" cy="34" r="11" fill={color.blanco} />
        <path d="M6 82 V72 C6 58 16 53 26 53 M94 82 V72 C94 58 84 53 74 53" />
        <circle cx="50" cy="30" r="14" fill={color.naranja} />
        <path d="M24 86 V76 C24 60 36 53 50 53 C64 53 76 60 76 76 V86Z" fill={color.blanco} />
      </g>
    ) : null}
    {n === "edificio" ? (
      <g {...tr}>
        <path d="M18 92 V14 H64 V92 M64 40 H86 V92 M8 92 H94" fill={color.blanco} />
        <path d="M32 30 H50 M32 46 H50 M32 62 H50" stroke={color.naranja} />
        <path d="M36 92 V78 H48 V92" />
      </g>
    ) : null}
    {n === "carpeta" ? (
      <g {...tr}>
        <path d="M8 24 H38 L47 35 H92 V84 H8Z" fill={color.naranja} />
      </g>
    ) : null}
    {n === "lista" ? (
      <g {...tr}>
        <rect x="18" y="12" width="64" height="78" rx="8" fill={color.blanco} />
        <path d="M32 34 l5 5 l9 -10 M32 60 l5 5 l9 -10" stroke={color.naranja} />
        <path d="M56 36 H70 M56 62 H70" />
      </g>
    ) : null}
    {n === "libro" ? (
      <g {...tr}>
        <path d="M50 26 C40 16 24 15 8 18 V80 C24 77 40 78 50 88 C60 78 76 77 92 80 V18 C76 15 60 16 50 26Z" fill={color.blanco} />
        <path d="M50 26 V88" />
        <path d="M20 36 C27 35 33 36 38 39 M20 52 C27 51 33 52 38 55" stroke={color.naranja} />
      </g>
    ) : null}
    {n === "bandera" ? (
      <g {...tr}>
        <path d="M24 92 V12 H80 L68 32 L80 52 H24" fill={color.naranja} />
      </g>
    ) : null}
  </svg>
);
