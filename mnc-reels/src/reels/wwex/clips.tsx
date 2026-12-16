// Reel "Worldwide Express" (MNC). B-rolls diseñados para el panel superior de 1080×600
// (2.5 de 8 in de la pantalla, pedido de Lizy). Cada clip recibe `start` (s del reel) y
// calcula su tiempo T en segundos del reel, para sincronizar con las palabras de Manuel.
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../theme";

const { color, font } = theme;
export const PANEL_H = 600;
const FUENTE_AWS = "Fuente: AWS, caso Worldwide Express, 2026";
const A = (f: string) => staticFile(`reels/worldwide-express/${f}`);

// ---------- tiempo ----------
export const useT = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return start + frame / fps;
};
const useSp = (T: number) => {
  const { fps } = useVideoConfig();
  return (t0: number, preset: keyof typeof theme.spring = "suave") =>
    spring({ frame: Math.round((T - t0) * fps), fps, config: theme.spring[preset] });
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- piezas ----------
const Panel: React.FC<{ children: React.ReactNode; fuente?: string; T: number; end: number; start: number }> = ({
  children,
  fuente,
  T,
  end,
  start,
}) => {
  // entrada rápida (0.25 s) y salida (0.2 s) por opacidad + leve desplazamiento
  const inP = interpolate(T, [start, start + 0.25], [0, 1], { ...clamp, easing: theme.ease.out });
  const outP = interpolate(T, [end - 0.2, end], [1, 0], { ...clamp, easing: theme.ease.inOut });
  const p = Math.min(inP, outP);
  return (
    <AbsoluteFill style={{ height: PANEL_H }}>
      <AbsoluteFill style={{ opacity: p, transform: `translateY(${lerp(p, 24, 0)}px)` }}>{children}</AbsoluteFill>
      {fuente ? (
        <div
          style={{
            position: "absolute",
            top: 552,
            left: 40,
            right: 40,
            textAlign: "center",
            fontFamily: font.texto,
            fontSize: 22,
            color: color.gris,
            opacity: p,
          }}
        >
          {fuente}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Titulo: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 64, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: color.negro, letterSpacing: -1, ...style }}>
    {children}
  </div>
);

const Pill: React.FC<{ children: React.ReactNode; tono?: "negro" | "naranja" | "blanco"; size?: number; style?: React.CSSProperties }> = ({
  children,
  tono = "negro",
  size = 34,
  style,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      background: tono === "naranja" ? color.naranja : tono === "negro" ? color.negro : color.blanco,
      color: tono === "blanco" ? color.negro : color.blanco,
      border: tono === "blanco" ? theme.card.border : "none",
      fontFamily: font.texto,
      fontWeight: 700,
      fontSize: size,
      padding: `${size * 0.32}px ${size * 0.8}px`,
      borderRadius: 999,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: color.blanco, border: theme.card.border, borderRadius: theme.card.radius, boxSizing: "border-box", ...style }}>{children}</div>
);

// Foto real (wwex.com) a color, con paneo lento.
const Foto: React.FC<{ src: string; T: number; t0: number; t1: number; foco?: string; style?: React.CSSProperties }> = ({ src, T, t0, t1, foco = "50% 50%", style }) => {
  const z = interpolate(T, [t0, t1], [1.04, 1.14], clamp);
  return (
    <div style={{ overflow: "hidden", borderRadius: theme.card.radius, border: theme.card.border, boxSizing: "border-box", ...style }}>
      <Img src={A(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: foco, transform: `scale(${z})` }} />
    </div>
  );
};

// ---------- íconos (línea negra + acento naranja) ----------
export const Candado: React.FC<{ size?: number; cerrado?: number }> = ({ size = 120, cerrado = 1 }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{ overflow: "visible" }}>
    <g transform={`translate(0 ${-16 * (1 - cerrado)}) rotate(${-28 * (1 - cerrado)} 72 52)`}>
      <path d="M28 52 V36 a22 22 0 0 1 44 0 V52" fill="none" stroke={color.negro} strokeWidth="9" strokeLinecap="round" />
    </g>
    <rect x="12" y="50" width="76" height="60" rx="12" fill={color.naranja} stroke={color.negro} strokeWidth="6" />
    <circle cx="50" cy="76" r="7" fill={color.negro} />
    <rect x="47" y="78" width="6" height="16" rx="3" fill={color.negro} />
  </svg>
);

const Factura: React.FC<{ w?: number; rot?: number; style?: React.CSSProperties; sello?: React.ReactNode }> = ({ w = 170, rot = 0, style, sello }) => (
  <div style={{ position: "relative", width: w, height: w * 1.25, transform: `rotate(${rot}deg)`, ...style }}>
    <svg width={w} height={w * 1.25} viewBox="0 0 100 125">
      <path d="M6 4 H94 V121 L82 113 L70 121 L58 113 L46 121 L34 113 L22 121 L10 113 L6 117 Z" fill={color.blanco} stroke={color.negro} strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="16" y="16" width="36" height="9" rx="3" fill={color.naranja} />
      {[38, 52, 66].map((y) => (
        <rect key={y} x="16" y={y} width={y === 66 ? 46 : 68} height="5" rx="2.5" fill={color.gris} />
      ))}
      <rect x="16" y="84" width="68" height="3" fill={color.negro} />
      <rect x="54" y="93" width="30" height="8" rx="3" fill={color.negro} />
    </svg>
    {sello}
  </div>
);

const Agente: React.FC<{ size?: number }> = ({ size = 110 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <line x1="50" y1="8" x2="50" y2="22" stroke={color.negro} strokeWidth="5" strokeLinecap="round" />
    <circle cx="50" cy="8" r="6" fill={color.naranja} stroke={color.negro} strokeWidth="3" />
    <rect x="14" y="22" width="72" height="58" rx="18" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
    <circle cx="37" cy="48" r="7" fill={color.negro} />
    <circle cx="63" cy="48" r="7" fill={color.negro} />
    <path d="M38 64 Q50 72 62 64" fill="none" stroke={color.naranja} strokeWidth="5" strokeLinecap="round" />
    <rect x="4" y="40" width="10" height="20" rx="4" fill={color.negro} />
    <rect x="86" y="40" width="10" height="20" rx="4" fill={color.negro} />
  </svg>
);

const Palomita: React.FC<{ size?: number; p?: number }> = ({ size = 56, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 52 52" style={{ transform: `scale(${p})` }}>
    <circle cx="26" cy="26" r="23" fill={color.naranja} stroke={color.negro} strokeWidth="3" />
    <path d="M15 27 L23 35 L38 18" fill="none" stroke={color.blanco} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="40" strokeDashoffset={40 * (1 - p)} />
  </svg>
);

export const Brujula: React.FC<{ size?: number; giro?: number }> = ({ size = 160, giro = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="44" fill={color.blanco} stroke={color.negro} strokeWidth="6" />
    <circle cx="50" cy="50" r="34" fill="none" stroke={color.naranja} strokeWidth="3" strokeDasharray="4 6" />
    <g transform={`rotate(${giro} 50 50)`}>
      <path d="M50 16 L60 50 L50 50 Z" fill={color.naranja} stroke={color.negro} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M50 16 L40 50 L50 50 Z" fill={color.naranja} stroke={color.negro} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M50 84 L60 50 L40 50 Z" fill={color.blanco} stroke={color.negro} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
    <circle cx="50" cy="50" r="5" fill={color.negro} />
  </svg>
);

const Personas: React.FC<{ size?: number }> = ({ size = 130 }) => (
  <svg width={size * 1.5} height={size} viewBox="0 0 150 100">
    {[
      [30, 0.82],
      [120, 0.82],
      [75, 1],
    ].map(([cx, s], i) => (
      <g key={i} transform={`translate(${cx} ${100 - 100 * s}) scale(${s}) translate(${-cx} 0)`}>
        <circle cx={cx} cy="30" r="17" fill={i === 2 ? color.naranja : color.blanco} stroke={color.negro} strokeWidth="5" />
        <path d={`M${cx - 30} 96 a30 30 0 0 1 60 0 Z`} fill={color.blanco} stroke={color.negro} strokeWidth="5" strokeLinejoin="round" />
      </g>
    ))}
  </svg>
);

const LogoWWEX: React.FC<{ w: number }> = ({ w }) => (
  // Logo real de wwex.com, a color
  <Img src={A("wwex_logo.svg")} style={{ width: w }} />
);
const LogoAWS: React.FC<{ h: number }> = ({ h }) => <Img src={A("aws_logo_color.png")} style={{ height: h }} />;

// =====================================================================================
// TOMA 1
// B1 · logo real + foto real de Worldwide Express → "$15 millones atorados" con candado
export const B1: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const fase2 = 1.46; // "15 millones"
  const pLogo = sp(0.05, "golpe");
  const p2 = sp(fase2, "golpe");
  const sale1 = interpolate(T, [fase2 - 0.15, fase2 + 0.1], [1, 0], clamp);
  const pLock = sp(2.66, "golpe"); // "atorados"
  return (
    <Panel T={T} start={start} end={end} fuente={T < fase2 ? "Fuente: wwex.com" : FUENTE_AWS}>
      {/* fase 1: foto real + logo */}
      <AbsoluteFill style={{ opacity: sale1 }}>
        <Foto src="freight.jpg" T={T} t0={start} t1={fase2} foco="50% 60%" style={{ position: "absolute", left: 60, top: 150, width: 960, height: 390 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center" }}>
          <Card style={{ padding: "34px 52px", transform: `scale(${lerp(pLogo, 0.6, 1)})`, opacity: pLogo }}>
            <LogoWWEX w={560} />
          </Card>
        </div>
      </AbsoluteFill>
      {/* fase 2: $15 millones atorados */}
      {T >= fase2 - 0.1 ? (
        <AbsoluteFill style={{ opacity: p2 }}>
          <div style={{ position: "absolute", left: 60, top: 150, display: "flex", alignItems: "center", gap: 18 }}>
            <LogoWWEX w={300} />
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 205, display: "flex", alignItems: "center", gap: 34 }}>
            <div style={{ transform: `scale(${lerp(pLock, 0.3, 1)}) rotate(${lerp(pLock, -20, 0)}deg)`, opacity: pLock }}>
              <Candado size={150} cerrado={pLock} />
            </div>
            <div style={{ transform: `scale(${lerp(p2, 0.7, 1)})`, transformOrigin: "left center" }}>
              <Titulo size={118} style={{ color: color.naranja }}>$15 millones</Titulo>
              <div style={{ marginTop: 14, opacity: pLock }}>
                <Pill tono="negro" size={46}>atorados</Pill>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 482, fontFamily: font.texto, fontSize: 28, color: color.gris, textAlign: "left" }}>
            Facturas de fletes (empresa de logística en EE. UU.)
          </div>
        </AbsoluteFill>
      ) : null}
    </Panel>
  );
};

// B2 · "No en ventas → en facturas" con una pila de facturas trabadas
export const B2: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const pV = sp(start);
  const tacha = interpolate(T, [3.55, 3.85], [0, 1], clamp); // "ventas"
  const pF = sp(4.2, "golpe"); // "facturas"
  const traba = T > 4.84 ? Math.sin((T - 4.84) * 38) * interpolate(T, [4.84, 5.3, 6.3], [6, 3, 0], clamp) : 0; // "trababan"
  const pX = sp(5.9, "golpe"); // "no se podían cerrar"
  return (
    <Panel T={T} start={start} end={end}>
      <div style={{ position: "absolute", left: 60, top: 175, width: 330, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: pV }}>
        <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 34, color: color.gris }}>No en…</div>
        <div style={{ position: "relative" }}>
          <Pill tono="blanco" size={50}>Ventas</Pill>
          <div style={{ position: "absolute", left: -10, top: "50%", height: 9, width: `${tacha * 112}%`, background: color.naranja, borderRadius: 5, transform: "rotate(-8deg)" }} />
        </div>
      </div>
      <svg width="120" height="60" viewBox="0 0 120 60" style={{ position: "absolute", left: 390, top: 268, opacity: pF }}>
        <path d="M6 30 H100 M80 10 L104 30 L80 50" fill="none" stroke={color.negro} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 530, top: 150, width: 490, height: 400, opacity: pF, transform: `scale(${lerp(pF, 0.7, 1)})` }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, textAlign: "center" }}>
          <Pill tono="naranja" size={40}>en facturas</Pill>
        </div>
        {[-14, 8, -4].map((r, i) => (
          <Factura key={i} w={150} rot={r + traba * (i % 2 ? 1 : -1)} style={{ position: "absolute", left: 60 + i * 95, top: 90 + (i === 1 ? -10 : 10) }} />
        ))}
        <div style={{ position: "absolute", left: 175, top: 170, transform: `scale(${pX})` }}>
          <Candado size={120} />
        </div>
      </div>
    </Panel>
  );
};

// =====================================================================================
// TOMA 2
// B3 · barra que baja de $15M a $4M con "−75%"
export const B3: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const pIn = sp(start);
  const baja = interpolate(T, [8.7, 9.3], [0, 1], { ...clamp, easing: theme.ease.inOut }); // "a 4 millones"
  const p75 = sp(9.85, "golpe"); // "75 %"
  const pMeses = sp(7.56, "golpe"); // "6 meses"
  const W = 900;
  const w = lerp(baja, W, (W * 4) / 15);
  const valor = lerp(baja, 15, 4);
  return (
    <Panel T={T} start={start} end={end} fuente={FUENTE_AWS}>
      <div style={{ position: "absolute", left: 90, top: 155, display: "flex", alignItems: "center", gap: 20, opacity: pIn }}>
        <Titulo size={50}>Facturas atoradas</Titulo>
        <div style={{ transform: `scale(${pMeses})` }}>
          <Pill tono="negro" size={32}>en 6 meses</Pill>
        </div>
      </div>
      {/* barra fantasma del valor original */}
      <div style={{ position: "absolute", left: 90, top: 260, width: W, height: 140, borderRadius: 24, border: `3px dashed ${color.gris}`, boxSizing: "border-box", opacity: baja * 0.8 }} />
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 260,
          width: w * pIn,
          height: 140,
          borderRadius: 24,
          background: color.negro,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingRight: 30,
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 74, color: color.blanco }}>${Math.round(valor)}M</div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 420, fontFamily: font.texto, fontSize: 30, color: color.gris, opacity: pIn }}>
        $15M → $4M
      </div>
      <div style={{ position: "absolute", right: 70, top: 400, transform: `scale(${lerp(p75, 0.2, 1)}) rotate(-4deg)`, opacity: Math.min(1, p75 * 2) }}>
        <div style={{ background: color.naranja, border: theme.card.border, borderRadius: 26, padding: "8px 36px", fontFamily: font.titulo, fontWeight: 700, fontSize: 96, color: color.blanco, lineHeight: 1.1 }}>
          −75%
        </div>
      </div>
    </Panel>
  );
};

// B4a · "$10M liberados": el candado se abre y salen los billetes (caja liberada)
const Billete: React.FC<{ w?: number }> = ({ w = 120 }) => (
  <svg width={w} height={w * 0.55} viewBox="0 0 120 66">
    <rect x="3" y="3" width="114" height="60" rx="10" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
    <circle cx="60" cy="33" r="16" fill="none" stroke={color.naranja} strokeWidth="5" />
    <text x="60" y="44" textAnchor="middle" fontFamily="Readex Pro" fontWeight="700" fontSize="30" fill={color.negro}>$</text>
  </svg>
);
export const B4a: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const p = sp(start + 0.25, "golpe"); // "10 millones"
  const abre = interpolate(T, [12.2, 12.6], [1, 0], { ...clamp, easing: theme.ease.out }); // el candado se abre
  const pCaja = sp(12.9); // "caja"
  const pVez = sp(13.5, "golpe"); // "de una sola vez"
  const billetes = [
    [-150, -40, -18],
    [130, -70, 14],
    [-90, -150, -8],
    [80, -170, 22],
    [0, -120, 4],
    [170, 30, 30],
    [-190, 50, -28],
  ];
  return (
    <Panel T={T} start={start} end={end} fuente={FUENTE_AWS}>
      <div style={{ position: "absolute", left: 90, top: 210, width: 360, height: 320 }}>
        {billetes.map(([dx, dy, r], i) => {
          const q = interpolate(T, [12.45 + i * 0.07, 13.1 + i * 0.07], [0, 1], { ...clamp, easing: theme.ease.out });
          const flota = 6 * Math.sin(T * 3 + i);
          return (
            <div key={i} style={{ position: "absolute", left: 120 + dx * q, top: 150 + dy * q + flota, transform: `rotate(${r * q}deg) scale(${lerp(q, 0.3, 1)})`, opacity: q }}>
              <Billete w={120} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 105, top: 90, transform: `scale(${lerp(p, 0.4, 1)})`, opacity: p }}>
          <Candado size={150} cerrado={abre} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 520, top: 160, width: 520 }}>
        <Titulo size={150} style={{ color: color.naranja, transform: `scale(${lerp(p, 0.5, 1)})`, transformOrigin: "left center", opacity: p }}>
          $10M
        </Titulo>
        <Titulo size={60} style={{ marginTop: 6, opacity: pCaja }}>
          liberados de caja
        </Titulo>
        <div style={{ marginTop: 26, transform: `scale(${pVez})`, transformOrigin: "left center" }}>
          <Pill tono="negro" size={36}>de una sola vez</Pill>
        </div>
      </div>
    </Panel>
  );
};

// B4b · tres tarjetas: $10M liberados · +$1M al año · Cobro 4 semanas antes
export const B4b: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const cards: { t: number; big: string; txt: string }[] = [
    { t: start, big: "$10M", txt: "liberados" },
    { t: 15.6, big: "+$1M", txt: "de ahorro al año" }, // "un millón"
    { t: 17.84, big: "4 sem.", txt: "Cobro 4 semanas antes" }, // "4 semanas"
  ];
  return (
    <Panel T={T} start={start} end={end} fuente={FUENTE_AWS}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 165, display: "flex", gap: 24, justifyContent: "center" }}>
        {cards.map((c, i) => {
          const p = sp(c.t, "golpe");
          const nuevo = interpolate(T, [c.t, c.t + 0.5, c.t + 1.4], [0, 1, 0], clamp);
          return (
            <Card
              key={i}
              style={{
                width: 316,
                height: 350,
                padding: "34px 24px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 18,
                opacity: Math.min(1, p * 1.5),
                transform: `translateY(${lerp(p, 60, 0)}px) scale(${lerp(p, 0.8, 1) + nuevo * 0.04})`,
                background: i === 2 && T > c.t ? color.blanco : color.blanco,
              }}
            >
              <Palomita size={60} p={p} />
              <Titulo size={i === 2 ? 66 : 82} style={{ color: color.naranja, textAlign: "center", whiteSpace: "nowrap" }}>
                {c.big}
              </Titulo>
              <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 30, color: color.negro, textAlign: "center", lineHeight: 1.2, textWrap: "balance" } as React.CSSProperties}>{c.txt}</div>
            </Card>
          );
        })}
      </div>
    </Panel>
  );
};

// =====================================================================================
// TOMA 3
// B5 · titular real del caso de AWS (captura del blog, sin barra del navegador)
export const B5: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const p = sp(start);
  const z = interpolate(T, [start, end], [1, 1.06], clamp);
  return (
    <Panel T={T} start={start} end={end} fuente="Fuente: AWS Machine Learning Blog, 30 oct 2026 · aws.amazon.com">
      <div style={{ position: "absolute", left: 60, top: 150, display: "flex", alignItems: "center", gap: 22, opacity: p }}>
        <LogoAWS h={64} />
        <Pill tono="naranja" size={30}>Caso real</Pill>
      </div>
      <Card
        style={{
          position: "absolute",
          left: 60,
          top: 240,
          width: 960,
          padding: 22,
          overflow: "hidden",
          transform: `translateY(${lerp(p, 40, 0)}px) scale(${z})`,
          opacity: p,
        }}
      >
        <Img src={A("aws_titular.png")} style={{ width: "100%", display: "block" }} />
      </Card>
    </Panel>
  );
};

// B6 · tres agentes revisando facturas
export const B6: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const agentes = ["Empata la factura", "Revisa el precio", "Revisa cargos extra"];
  return (
    <Panel T={T} start={start} end={end} fuente={FUENTE_AWS}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", opacity: sp(start) }}>
        <Pill tono="negro" size={32}>3 agentes de IA</Pill>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 225, display: "flex", gap: 24, justifyContent: "center" }}>
        {agentes.map((a, i) => {
          const t0 = start + 0.2 + i * 0.55;
          const p = sp(t0, "golpe");
          const check = sp(t0 + 1.5, "rapido");
          const scan = ((T - t0) * 1.6) % 1;
          return (
            <Card key={i} style={{ width: 316, height: 310, padding: "22px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: Math.min(1, p * 1.5), transform: `translateY(${lerp(p, 50, 0)}px)` }}>
              <div style={{ position: "relative", height: 140, width: 220 }}>
                <div style={{ position: "absolute", left: 0, top: 8 }}>
                  <Agente size={120} />
                </div>
                <div style={{ position: "absolute", right: 0, top: 0 }}>
                  <Factura w={92} rot={6} />
                  {check < 0.5 ? <div style={{ position: "absolute", left: 4, right: 4, top: 10 + scan * 95, height: 5, background: color.naranja, borderRadius: 3 }} /> : null}
                </div>
                <div style={{ position: "absolute", right: -12, bottom: -6 }}>
                  <Palomita size={54} p={check} />
                </div>
              </div>
              <div style={{ fontFamily: font.texto, fontWeight: 700, fontSize: 30, color: color.negro, textAlign: "center", lineHeight: 1.15 }}>{a}</div>
            </Card>
          );
        })}
      </div>
    </Panel>
  );
};

// B7 · contador "Hoy: 10,000 por semana · <1% de error"
export const B7: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const n = interpolate(T, [start + 0.2, 27.95], [0, 10000], { ...clamp, easing: theme.ease.out });
  const golpe = sp(27.95, "golpe");
  const pErr = sp(29.34, "golpe"); // "1 %"
  return (
    <Panel T={T} start={start} end={end} fuente={FUENTE_AWS}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: sp(start) }}>
        <Pill tono="negro" size={34}>Hoy</Pill>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 215, textAlign: "center" }}>
        <Titulo size={168} style={{ color: color.naranja, transform: `scale(${1 + 0.08 * Math.sin(Math.PI * Math.min(1, golpe))})`, fontVariantNumeric: "tabular-nums" }}>
          {Math.round(n).toLocaleString("en-US")}
        </Titulo>
        <Titulo size={52} style={{ marginTop: 4 }}>facturas por semana</Titulo>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", transform: `scale(${pErr})` }}>
        <Pill tono="naranja" size={36}>&lt;1% de error</Pill>
      </div>
    </Panel>
  );
};

// =====================================================================================
// TOMA 4
// B8a · "¿Dónde se queda trabado tu dinero?"
export const B8a: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const p = sp(start, "golpe");
  const pLock = sp(32.5, "golpe"); // "trabado"
  return (
    <Panel T={T} start={start} end={end}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 170, display: "flex", alignItems: "center", gap: 40, justifyContent: "center" }}>
        <div style={{ position: "relative", width: 230, height: 230, transform: `scale(${lerp(p, 0.6, 1)})`, opacity: p }}>
          <svg width="230" height="150" viewBox="0 0 230 150" style={{ position: "absolute", top: 30 }}>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${10 + i * 12} ${40 - i * 18})`}>
                <rect width="180" height="96" rx="12" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
                <circle cx="90" cy="48" r="22" fill="none" stroke={color.naranja} strokeWidth="5" />
                <text x="90" y="60" textAnchor="middle" fontFamily="Readex Pro" fontWeight="700" fontSize="34" fill={color.negro}>
                  $
                </text>
              </g>
            ))}
          </svg>
          <div style={{ position: "absolute", right: -16, bottom: 0, transform: `scale(${pLock})` }}>
            <Candado size={100} cerrado={pLock} />
          </div>
        </div>
        <Titulo size={64} style={{ width: 560, opacity: p }}>
          ¿Dónde se queda <span style={{ color: color.naranja }}>trabado</span> tu dinero?
        </Titulo>
      </div>
    </Panel>
  );
};

// B8b · Facturas · Pedidos · Aclaraciones → "Empieza por ahí"
export const B8b: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const tags: [string, number][] = [
    ["Facturas", 33.1],
    ["Pedidos", 33.78],
    ["Aclaraciones", 34.46],
  ];
  const pE = sp(35.18, "golpe"); // "empieza por ahí"
  return (
    <Panel T={T} start={start} end={end}>
      <div style={{ position: "absolute", left: 30, right: 30, top: 175, display: "flex", gap: 22, justifyContent: "center" }}>
        {tags.map(([txt, t0]) => {
          const p = sp(t0, "golpe");
          return (
            <div key={txt} style={{ transform: `scale(${p}) translateY(${lerp(p, 30, 0)}px)` }}>
              <Pill tono="blanco" size={44}>
                {txt}
              </Pill>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 320, display: "flex", justifyContent: "center", transform: `scale(${lerp(pE, 0.4, 1)})`, opacity: Math.min(1, pE * 2) }}>
        <Titulo size={120} style={{ color: color.naranja }}>
          Empieza por ahí
        </Titulo>
      </div>
    </Panel>
  );
};

// =====================================================================================
// TOMA 5
// B9a · Comunidad gratis · enfoque de negocios · sin tecnicismos
export const B9a: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const p = sp(start + 0.05, "golpe"); // "Tengo una comunidad"
  const pills: [string, number][] = [
    ["enfoque de negocios", 39.24],
    ["sin tecnicismos", 40.08],
  ];
  return (
    <Panel T={T} start={start} end={end}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 160, display: "flex", alignItems: "center", gap: 36, justifyContent: "center" }}>
        <div style={{ transform: `scale(${lerp(p, 0.5, 1)})`, opacity: p }}>
          <Personas size={150} />
        </div>
        <div style={{ opacity: p }}>
          <Titulo size={80}>Comunidad</Titulo>
          <Titulo size={80} style={{ color: color.naranja }}>
            gratis
          </Titulo>
        </div>
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, top: 400, display: "flex", gap: 22, justifyContent: "center" }}>
        {pills.map(([txt, t0], i) => {
          const q = sp(t0, "golpe");
          return (
            <div key={txt} style={{ transform: `scale(${q})` }}>
              <Pill tono={i === 0 ? "negro" : "naranja"} size={36}>
                {txt}
              </Pill>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};

// B9b · "Comenta BRÚJULA" gigante con brújula naranja
export const B9b: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const T = useT(start);
  const sp = useSp(T);
  const p = sp(start, "golpe");
  const pB = sp(41.42, "golpe"); // "brújula"
  const pG = sp(43.4, "golpe"); // "gratis"
  const giro = interpolate(T, [start, start + 1.2], [-200, 0], { ...clamp, easing: theme.ease.out }) + 6 * Math.sin(T * 3);
  return (
    <Panel T={T} start={start} end={end}>
      <div style={{ position: "absolute", left: 50, right: 50, top: 150, display: "flex", alignItems: "center", gap: 30, justifyContent: "center" }}>
        <div style={{ transform: `scale(${lerp(p, 0.3, 1)})`, opacity: p }}>
          <Brujula size={200} giro={giro} />
        </div>
        <div>
          <Titulo size={84} style={{ opacity: p }}>
            Comenta
          </Titulo>
          <Titulo size={128} style={{ color: color.naranja, transform: `scale(${lerp(pB, 0.5, 1)})`, transformOrigin: "left center", opacity: Math.min(1, pB * 2) }}>
            BRÚJULA
          </Titulo>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center", gap: 18, opacity: p }}>
        <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 30, color: color.gris }}>Comunidad gratis · enfoque de negocios · sin tecnicismos</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", transform: `scale(${pG}) rotate(-3deg)` }}>
        <Pill tono="negro" size={36}>Link de WhatsApp · Es gratis</Pill>
      </div>
    </Panel>
  );
};

// Cierre a pantalla completa (después de que Manuel termina de hablar: no le tapa la cara)
export const Cierre: React.FC<{ start: number }> = ({ start }) => {
  const T = useT(start);
  const sp = useSp(T);
  const p = sp(start, "golpe");
  const pB = sp(start + 0.2, "golpe");
  return (
    <AbsoluteFill style={{ background: color.verde, alignItems: "center", justifyContent: "center", opacity: interpolate(T, [start, start + 0.15], [0, 1], clamp) }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30, marginTop: -60 }}>
        <div style={{ transform: `scale(${lerp(p, 0.4, 1)})` }}>
          <Brujula size={300} giro={interpolate(T, [start, start + 1], [-120, 0], { ...clamp, easing: theme.ease.out })} />
        </div>
        <Titulo size={120} style={{ textAlign: "center" }}>
          Comenta
        </Titulo>
        <Titulo size={190} style={{ color: color.naranja, transform: `scale(${lerp(pB, 0.5, 1)})` }}>
          BRÚJULA
        </Titulo>
        <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 40, color: color.negro, marginTop: 10 }}>Comunidad gratis · enfoque de negocios</div>
      </div>
    </AbsoluteFill>
  );
};
