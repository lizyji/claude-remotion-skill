// Animaciones propias del reel "Doritos / Frito-Lay + Augury".
// Íconos planos (línea negra + acento naranja) y ondas. Nada que finja ser de Frito-Lay.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";
import { theme } from "../../theme";
import { Pildora, Tarjeta } from "../../components/Base";

const { color, font } = theme;
const N = color.negro;
const O = color.naranja;
const B = color.blanco;
const G = color.gris;
const LW = 7; // grosor de línea de íconos

// Tiempo del clip y resortes a partir de un segundo dado
const useClip = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sp = (at: number, cfg: keyof typeof theme.spring = "suave") => spring({ frame: frame - Math.round(at * fps), fps, config: theme.spring[cfg] });
  const lin = (a: number, b: number, from = 0, to = 1) => interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { t, frame, fps, sp, lin };
};

const Pop: React.FC<{ p: number; children: React.ReactNode; style?: React.CSSProperties; from?: number }> = ({ p, children, style, from = 0.6 }) => (
  <div style={{ opacity: Math.min(1, p * 1.5), transform: `scale(${interpolate(p, [0, 1], [from, 1])})`, ...style }}>{children}</div>
);

const Titulo: React.FC<{ children: React.ReactNode; size?: number; c?: string; style?: React.CSSProperties }> = ({ children, size = 60, c = N, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: c, textAlign: "center", ...style }}>{children}</div>
);

// ---------- Íconos ----------
const gearPath = (r: number, teeth = 10, depth = 0.22) => {
  const pts: string[] = [];
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r * (1 - depth);
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
};

const Engrane: React.FC<{ r?: number; rot?: number; acento?: boolean }> = ({ r = 120, rot = 0, acento = true }) => (
  <g transform={`rotate(${rot})`}>
    <path d={gearPath(r)} fill={B} stroke={N} strokeWidth={LW} strokeLinejoin="round" />
    <circle r={r * 0.36} fill={acento ? O : B} stroke={N} strokeWidth={LW} />
  </g>
);

const Oreja: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path
      d="M-4,-70 C40,-74 66,-40 64,-4 C62,22 44,34 34,50 C26,64 22,84 0,86 C-18,88 -28,74 -28,60"
      fill={B}
      stroke={N}
      strokeWidth={LW}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M-4,-70 C-40,-66 -52,-34 -44,-8" fill="none" stroke={N} strokeWidth={LW} strokeLinecap="round" />
    <path d="M-6,-36 C18,-38 34,-20 32,0 C30,14 20,18 12,26" fill="none" stroke={O} strokeWidth={LW} strokeLinecap="round" />
  </g>
);

const Persona: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = B }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle cy={-46} r={22} fill={c} stroke={N} strokeWidth={6} />
    <path d="M-34,30 C-34,-4 -18,-16 0,-16 C18,-16 34,-4 34,30 Z" fill={c} stroke={N} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

// Onda: amplitud y "rareza" (0 = senoidal limpia, 1 = picos irregulares)
const ondaPath = (w: number, h: number, t: number, rareza: number, amp = 1) => {
  const pts: string[] = [];
  for (let x = 0; x <= w; x += 6) {
    const u = x / w;
    const env = Math.sin(u * Math.PI); // se apaga en los bordes
    const limpio = Math.sin(u * 14 * Math.PI - t * 9);
    const raro = Math.sin(u * 47 + t * 23) * 0.9 + Math.sin(u * 91 - t * 31) * 0.7 + (Math.sin(u * 13 + t * 5) > 0.6 ? 1.4 : 0);
    const y = (limpio * (1 - rareza) + raro * rareza) * (h / 2) * 0.8 * amp * env;
    pts.push(`${x},${(h / 2 - y).toFixed(1)}`);
  }
  return `M${pts.join("L")}`;
};

// ============ B1 · Engrane con oreja que "escucha" ============
export const B1Oreja: React.FC<{ dur: number }> = () => {
  const { t, sp } = useClip();
  const pg = sp(0.05, "golpe");
  const po = sp(0.9, "golpe");
  return (
    <svg width={960} height={600} viewBox="-480 -300 960 600">
      {/* ondas de sonido entrando hacia la oreja (desde la derecha) */}
      {[0, 1, 2, 3].map((i) => {
        const fase = ((t * 0.9 + i / 4) % 1);
        const x = interpolate(fase, [0, 1], [420, 210]);
        const op = Math.sin(fase * Math.PI) * Math.min(1, po * 1.4);
        return (
          <path key={i} d={`M${x},-80 Q${x - 46},0 ${x},80`} fill="none" stroke={i % 2 ? N : O} strokeWidth={9} strokeLinecap="round" opacity={op} />
        );
      })}
      <g transform={`translate(-60,20) scale(${pg})`}>
        <Engrane r={170} rot={t * 30} />
      </g>
      <g transform={`translate(120,-60) rotate(${interpolate(po, [0, 1], [-30, 0])}) scale(${po * 1.25})`}>
        <Oreja />
      </g>
    </svg>
  );
};

// ============ B2 · 0 paros sorpresa ============
export const B2Cero: React.FC<{ dur: number }> = () => {
  const { sp, frame } = useClip();
  const g = sp(0.15, "golpe");
  const a = sp(0.9);
  const b = sp(1.4);
  return (
    <Tarjeta style={{ width: 900, textAlign: "center", padding: "30px 48px 40px" }}>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 290, lineHeight: 1, color: O, transform: `scale(${interpolate(g, [0, 1], [1.6, 1]) * (1 + 0.012 * Math.sin(frame / 5))})` }}>0</div>
      <Titulo size={72} style={{ marginTop: -6 }}>paros sorpresa</Titulo>
      <div style={{ display: "flex", gap: 20, justifyContent: "center", marginTop: 26 }}>
        <Pop p={a}><Pildora tono="negro">en 1 año</Pildora></Pop>
        <Pop p={b}><Pildora>plantas piloto</Pildora></Pop>
      </div>
    </Tarjeta>
  );
};

// ============ B3a · Lo más caro ============
const Llave: React.FC = () => (
  <svg width={110} height={110} viewBox="-55 -55 110 110">
    <path d="M-30,32 L12,-10" stroke={N} strokeWidth={16} strokeLinecap="round" />
    <path d="M12,-10 m-14,-14 a26,26 0 1,1 28,28 l10,-22 l-14,-14 z" fill={B} stroke={N} strokeWidth={LW} strokeLinejoin="round" />
  </svg>
);
const Alto: React.FC = () => (
  <svg width={110} height={110} viewBox="-55 -55 110 110">
    <path d={Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return `${i ? "L" : "M"}${(Math.cos(a) * 48).toFixed(1)},${(Math.sin(a) * 48).toFixed(1)}`; }).join("") + "Z"} fill={O} stroke={N} strokeWidth={LW} strokeLinejoin="round" />
    <rect x={-24} y={-7} width={48} height={14} rx={4} fill={B} />
  </svg>
);
export const B3Caro: React.FC<{ dur: number; t2: number; tTacha: number }> = ({ t2, tTacha }) => {
  const { sp, lin } = useClip();
  const r1 = sp(0.1);
  const tacha = lin(tTacha, tTacha + 0.35);
  const r2 = sp(t2, "golpe");
  const Fila: React.FC<{ icon: React.ReactNode; texto: string; precio: string; caro?: boolean }> = ({ icon, texto, precio, caro }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 26, background: B, border: theme.card.border, borderRadius: 28, padding: "22px 30px", width: 900, boxSizing: "border-box", borderColor: caro ? O : N, borderWidth: caro ? 6 : 3 }}>
      {icon}
      <div style={{ flex: 1, fontFamily: font.titulo, fontWeight: 700, fontSize: 50, color: N, lineHeight: 1.1 }}>{texto}</div>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: caro ? 74 : 54, color: caro ? O : G }}>{precio}</div>
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 34, alignItems: "center" }}>
      <Pop p={r1} from={0.85}>
        <div style={{ position: "relative", opacity: interpolate(tacha, [0, 1], [1, 0.55]) }}>
          <Fila icon={<Llave />} texto="Arreglar una máquina" precio="$" />
          <div style={{ position: "absolute", left: 150, top: "50%", height: 8, width: 520 * tacha, background: N, borderRadius: 4 }} />
        </div>
      </Pop>
      <Pop p={r2} from={1.25}>
        <Fila icon={<Alto />} texto="Que se pare sin avisar" precio="$$$$" caro />
      </Pop>
    </div>
  );
};

// ============ B3b · La línea se detiene ============
const Caja: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},0)`}>
    <rect x={-34} y={-70} width={68} height={60} rx={8} fill={B} stroke={N} strokeWidth={6} />
    <path d="M-34,-48 L34,-48" stroke={O} strokeWidth={6} />
  </g>
);
export const B3Linea: React.FC<{ dur: number; tAlto: number; tGente: number }> = ({ tAlto, tGente }) => {
  const { t, sp, frame } = useClip();
  // las cajas avanzan y frenan en seco en tAlto
  const pos = Math.min(t, tAlto) * 260;
  const parado = t >= tAlto;
  const blink = parado ? (Math.floor(frame / 6) % 2 === 0 ? 1 : 0.25) : 0.15;
  const pPill = sp(tAlto, "golpe");
  const pGente = sp(tGente);
  return (
    <svg width={960} height={600} viewBox="-480 -300 960 600">
      {/* luz de alerta */}
      <g transform="translate(0,-210)">
        <rect x={-14} y={30} width={28} height={50} fill={B} stroke={N} strokeWidth={6} />
        <circle r={44} fill={O} opacity={blink} stroke={N} strokeWidth={6} />
      </g>
      {/* banda */}
      <g transform="translate(0,40)">
        <clipPath id="banda"><rect x={-430} y={-120} width={860} height={140} /></clipPath>
        <g clipPath="url(#banda)">
          {Array.from({ length: 8 }, (_, i) => {
            const x = ((i * 150 + pos) % 1200) - 600;
            return <Caja key={i} x={x} />;
          })}
        </g>
        <rect x={-440} y={-8} width={880} height={34} rx={17} fill={B} stroke={N} strokeWidth={6} />
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i} transform={`translate(${-360 + i * 120},9) rotate(${pos * 1.4})`}>
            <circle r={11} fill={B} stroke={N} strokeWidth={5} />
            <path d="M-11,0 L11,0" stroke={N} strokeWidth={4} />
          </g>
        ))}
        <rect x={-300} y={26} width={18} height={70} fill={N} />
        <rect x={282} y={26} width={18} height={70} fill={N} />
      </g>
      {/* gente esperando */}
      <g opacity={Math.min(1, pGente * 1.4)} transform={`translate(0,${interpolate(pGente, [0, 1], [30, 0])})`}>
        <Persona x={-330} y={225} s={0.95} />
        <Persona x={-240} y={232} s={0.85} />
        <Persona x={330} y={225} s={0.95} />
        <Persona x={240} y={232} s={0.85} />
      </g>
      <g transform={`translate(0,214) scale(${pPill})`} opacity={Math.min(1, pPill * 1.5)}>
        <rect x={-200} y={-38} width={400} height={76} rx={38} fill={O} stroke={N} strokeWidth={4} />
        <text textAnchor="middle" y={13} fontFamily="Poppins" fontWeight={800} fontSize={38} fill={B}>LÍNEA DETENIDA</text>
      </g>
    </svg>
  );
};

// ============ B4 · Reloj + pedido TARDE + cliente enojado ============
const Reloj: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <circle r={92} fill={B} stroke={N} strokeWidth={LW} />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d="M0,-78 L0,-66" stroke={N} strokeWidth={5} transform={`rotate(${i * 30})`} />
    ))}
    <path d="M0,0 L0,-44" stroke={N} strokeWidth={9} strokeLinecap="round" transform={`rotate(${t * 40})`} />
    <path d="M0,0 L0,-68" stroke={O} strokeWidth={7} strokeLinecap="round" transform={`rotate(${t * 480})`} />
    <circle r={9} fill={N} />
  </g>
);
const Cara: React.FC<{ p: number }> = ({ p }) => (
  <g>
    <circle r={84} fill={B} stroke={N} strokeWidth={LW} />
    <circle cx={-28} cy={-14} r={9} fill={N} />
    <circle cx={28} cy={-14} r={9} fill={N} />
    <path d={`M-44,${-44 + 6 * p} L-14,${-30 - 4 * p}`} stroke={N} strokeWidth={8} strokeLinecap="round" />
    <path d={`M44,${-44 + 6 * p} L14,${-30 - 4 * p}`} stroke={N} strokeWidth={8} strokeLinecap="round" />
    <path d={`M-30,${44} Q0,${44 - 30 * p} 30,44`} fill="none" stroke={N} strokeWidth={8} strokeLinecap="round" />
    {/* vapor de enojo */}
    <g opacity={p}>
      <path d="M78,-80 q14,-10 4,-26 q-10,-16 6,-28" fill="none" stroke={O} strokeWidth={7} strokeLinecap="round" />
      <path d="M100,-62 q14,-10 4,-26 q-10,-16 6,-28" fill="none" stroke={O} strokeWidth={7} strokeLinecap="round" />
    </g>
  </g>
);
export const B4Tarde: React.FC<{ dur: number; tCliente: number }> = ({ tCliente }) => {
  const { t, sp } = useClip();
  const pr = sp(0.0);
  const pd = sp(0.1);
  const sello = sp(0.35, "golpe");
  const pc = sp(tCliente, "golpe");
  return (
    <svg width={960} height={600} viewBox="-480 -300 960 600">
      <g transform={`translate(-320,-20) scale(${pr})`}>
        <Reloj t={t + 2} />
      </g>
      {/* pedido */}
      <g transform={`translate(0,-10) scale(${pd})`}>
        <rect x={-130} y={-170} width={260} height={330} rx={22} fill={B} stroke={N} strokeWidth={LW} />
        <text x={-96} y={-112} fontFamily="Readex Pro" fontWeight={700} fontSize={40} fill={N}>PEDIDO</text>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={-96} y={-80 + i * 46} width={i % 2 ? 140 : 192} height={14} rx={7} fill={G} opacity={0.5} />
        ))}
        <g transform={`translate(10,40) rotate(-14) scale(${interpolate(sello, [0, 1], [2.2, 1])})`} opacity={Math.min(1, sello * 2)}>
          <rect x={-150} y={-52} width={300} height={104} rx={14} fill="none" stroke={O} strokeWidth={10} />
          <text textAnchor="middle" y={26} fontFamily="Readex Pro" fontWeight={800} fontSize={76} fill={O}>TARDE</text>
        </g>
      </g>
      <g transform={`translate(320,0) scale(${pc})`} opacity={Math.min(1, pc * 1.5)}>
        <Cara p={Math.min(1, pc)} />
        <text textAnchor="middle" y={150} fontFamily="Poppins" fontWeight={600} fontSize={36} fill={N}>cliente</text>
      </g>
    </svg>
  );
};

// ============ B5 · Onda estable que se deforma: "ruido raro" ============
export const B5Ruido: React.FC<{ dur: number; tRaro: number; tVibro: number; tNadie: number }> = ({ tRaro, tVibro, tNadie }) => {
  const { t, sp, lin } = useClip();
  const rareza = lin(tRaro - 0.15, tRaro + 0.3);
  const temblor = t > tVibro ? Math.sin(t * 70) * 7 : 0;
  const pRaro = sp(tRaro, "golpe");
  const pVibro = sp(tVibro, "golpe");
  const pNadie = sp(tNadie);
  return (
    <Tarjeta style={{ width: 920, padding: "34px 30px", textAlign: "center" }}>
      <div style={{ display: "flex", gap: 18, justifyContent: "center", height: 70 }}>
        <Pop p={pRaro}><Pildora>ruido raro</Pildora></Pop>
        <Pop p={pVibro}><Pildora tono="negro">vibró distinto</Pildora></Pop>
      </div>
      <svg width={840} height={240} style={{ transform: `translateX(${temblor}px)` }}>
        <path d={ondaPath(840, 240, t, rareza, 1 + 0.35 * rareza)} fill="none" stroke={rareza > 0.5 ? O : N} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div style={{ height: 110, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Pop p={pNadie} from={0.85}>
          <Titulo size={56}>…pero <span style={{ color: O }}>nadie</span> la estaba escuchando</Titulo>
        </Pop>
      </div>
    </Tarjeta>
  );
};

// ============ B6 · Frito-Lay · PepsiCo → + Augury ============
export const B6Logos: React.FC<{ dur: number; tPepsi: number; tAugury: number }> = ({ tPepsi, tAugury }) => {
  const { sp } = useClip();
  const a = sp(0.05, "golpe");
  const b = sp(tPepsi, "golpe");
  const c = sp(tAugury, "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <Tarjeta style={{ width: 940, display: "flex", alignItems: "center", justifyContent: "space-around", padding: "28px 30px" }}>
        <Pop p={a}><Img src={staticFile("reels/doritos/fritolay_logo_crop.png")} style={{ height: 196, borderRadius: 18 }} /></Pop>
        <Pop p={b}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 32, color: G }}>es de</span>
            <Img src={staticFile("reels/doritos/pepsico_logo.png")} style={{ width: 380 }} />
          </div>
        </Pop>
      </Tarjeta>
      <Pop p={c} from={0.4}>
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 96, color: O }}>+</span>
          <Tarjeta style={{ padding: "26px 46px", display: "flex", alignItems: "center" }}>
            <Img src={staticFile("reels/doritos/augury_logo.svg")} style={{ height: 150 }} />
          </Tarjeta>
          <Pildora tono="negro">sensores + IA</Pildora>
        </div>
      </Pop>
    </div>
  );
};

// ============ B8 · Onda sana → algo cambió → alerta ============
export const B8Alerta: React.FC<{ dur: number; tCambio: number; tAlerta: number }> = ({ tCambio, tAlerta }) => {
  const { t, sp, lin } = useClip();
  const rareza = lin(tCambio - 0.1, tCambio + 0.35);
  const pa = sp(0.1);
  const pb = sp(tCambio, "golpe");
  const pn = sp(tAlerta, "golpe");
  const sacude = t > tAlerta ? Math.sin((t - tAlerta) * 40) * 6 * Math.max(0, 1 - (t - tAlerta) * 2) : 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Tarjeta style={{ width: 920, padding: "28px 30px 18px", textAlign: "center" }}>
        <div style={{ height: 72, position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, opacity: 1 - rareza }}>
            <Pop p={pa}><Pildora tono="negro">así suena sana ✓</Pildora></Pop>
          </div>
          <div style={{ position: "absolute", inset: 0, opacity: rareza }}>
            <Pop p={pb}><Pildora>algo cambió</Pildora></Pop>
          </div>
        </div>
        <svg width={860} height={200}>
          <path d={ondaPath(860, 200, t, rareza, 1 + 0.3 * rareza)} fill="none" stroke={rareza > 0.5 ? O : N} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </Tarjeta>
      <div style={{ height: 190, marginTop: 20 }}>
        <div
          style={{
            opacity: Math.min(1, pn * 1.5),
            transform: `translateY(${interpolate(pn, [0, 1], [-60, 0])}px) translateX(${sacude}px)`,
            display: "flex",
            alignItems: "center",
            gap: 24,
            background: B,
            border: `5px solid ${O}`,
            borderRadius: 28,
            padding: "22px 34px",
            width: 800,
            boxSizing: "border-box",
          }}
        >
          <svg width={92} height={92} viewBox="-46 -46 92 92">
            <circle r={44} fill={O} />
            <path d="M-20,14 L-20,-4 C-20,-18 -10,-26 0,-26 C10,-26 20,-18 20,-4 L20,14 L26,20 L-26,20 Z" fill={B} stroke={B} strokeWidth={3} strokeLinejoin="round" />
            <circle cy={28} r={6} fill={B} />
          </svg>
          <div>
            <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 30, color: G }}>Alerta · antes de que falle</div>
            <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: N, lineHeight: 1.1 }}>Revisar motor 3</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ B11 · Mapa: 36 sitios EE. UU./Canadá + 2 Reino Unido ============
const PAISES = new Set(["840", "124", "826", "484", "372"]); // EE. UU., Canadá, Reino Unido, México, Irlanda (contexto)
type Geo = GeoJSON.FeatureCollection<GeoJSON.Geometry, { name: string }>;
const geo = feature(world as never, (world as never as { objects: { countries: never } }).objects.countries) as unknown as Geo;
const W = 900, H = 470;
const proy = geoMercator().fitExtent(
  [[10, 10], [W - 10, H - 10]],
  { type: "MultiPoint", coordinates: [[-126, 24], [2, 24], [-126, 58], [2, 58]] } as never,
);
const camino = geoPath(proy);
// Puntos ILUSTRATIVOS (no son ubicaciones reales de plantas): repartidos en EE. UU. y Canadá
const PUNTOS_NA: [number, number][] = [
  [-122, 37.5], [-118.2, 34], [-112, 33.4], [-104.9, 39.7], [-97, 32.8], [-95.4, 29.8], [-96.8, 33.2], [-90, 35.1], [-87.6, 41.8], [-86, 39.8],
  [-84.4, 33.7], [-81.7, 41.5], [-83, 42.3], [-80.8, 35.2], [-77, 38.9], [-75.2, 40], [-73.9, 40.8], [-71, 42.4], [-93.3, 45], [-90.2, 38.6],
  [-94.6, 39.1], [-82.5, 27.9], [-81.4, 28.5], [-85.7, 38.2], [-86.8, 36.2], [-89.4, 43.1], [-111.9, 40.8], [-122.6, 45.5], [-117.4, 47.7], [-106.6, 35.1],
  [-98.5, 29.4], [-79.4, 43.7], [-73.6, 45.5], [-114.1, 51], [-123.1, 49.3], [-97.1, 49.9],
];
const PUNTOS_UK: [number, number][] = [[-1.5, 53], [-2.6, 51.5]];
export const B11Mapa: React.FC<{ dur: number; tUK: number }> = ({ tUK }) => {
  const { t, sp } = useClip();
  const pm = sp(0.0);
  const pt = sp(0.2);
  const pUK = sp(tUK, "golpe");
  const ratio = Math.min(1, Math.max(0, (t - 0.25) / 1.4));
  const visibles = Math.round(ratio * PUNTOS_NA.length);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <Tarjeta style={{ padding: "8px 10px", position: "relative", width: 920, height: 470 + 20, boxSizing: "border-box" }}>
        <svg width={W} height={H} style={{ opacity: pm }}>
          {geo.features.filter((f) => PAISES.has(String((f as { id?: string }).id))).map((f, i) => (
            <path key={i} d={camino(f) ?? ""} fill={["840", "124", "826"].includes(String((f as { id?: string }).id)) ? color.verde : B} stroke={N} strokeWidth={2.2} strokeLinejoin="round" />
          ))}
          {PUNTOS_NA.slice(0, visibles).map((c, i) => {
            const [x, y] = proy(c) ?? [0, 0];
            return <circle key={i} cx={x} cy={y} r={9} fill={O} stroke={N} strokeWidth={2.5} />;
          })}
          {PUNTOS_UK.map((c, i) => {
            const [x, y] = proy(c) ?? [0, 0];
            return <circle key={i} cx={x} cy={y} r={9 * pUK} fill={O} stroke={N} strokeWidth={2.5} />;
          })}
        </svg>
        <div style={{ position: "absolute", left: 26, bottom: 22, opacity: pt, display: "flex", alignItems: "baseline", gap: 10, background: B, borderRadius: 18, padding: "4px 12px" }}>
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 92, color: O, lineHeight: 1 }}>{visibles}</span>
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 40, color: N, lineHeight: 1.05 }}>sitios en<br />EE. UU. y Canadá</span>
        </div>
        <div style={{ position: "absolute", right: 22, top: 22 }}>
          <Pop p={pUK}><Pildora tono="negro">+ 2 en Reino Unido</Pildora></Pop>
        </div>
      </Tarjeta>
    </div>
  );
};

// ============ B12b · Mismas máquinas → más producción ============
export const B12Mismas: React.FC<{ dur: number; tAntes: number }> = ({ tAntes }) => {
  const { t, sp, lin } = useClip();
  const p1 = sp(0.0);
  const barra = lin(0.3, 1.2);
  const pa = sp(tAntes, "golpe");
  return (
    <Tarjeta style={{ width: 920, padding: "34px 40px", textAlign: "center" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Pop p={p1}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <svg width={330} height={170} viewBox="-165 -85 330 170">
              {[-105, 0, 105].map((x, i) => (
                <g key={i} transform={`translate(${x},0)`}><Engrane r={46} rot={t * 50 * (i % 2 ? -1 : 1)} acento={false} /></g>
              ))}
            </svg>
            <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 46, color: N }}>Mismas máquinas</span>
          </div>
        </Pop>
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 90, color: N }}>→</span>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 20, height: 230 }}>
          <div style={{ width: 80, height: 120, background: G, borderRadius: 12, border: theme.card.border }} />
          <div style={{ width: 80, height: 120 + 100 * barra, background: O, borderRadius: 12, border: theme.card.border }} />
        </div>
      </div>
      <Titulo size={58} style={{ marginTop: 10 }}>
        más <span style={{ color: O }}>producción</span>
      </Titulo>
      <div style={{ height: 80, marginTop: 14, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Pop p={pa}><Pildora tono="negro">solo enterándose antes</Pildora></Pop>
      </div>
    </Tarjeta>
  );
};

// ============ B12c · "La IA no hizo las papas. Les avisó a tiempo." ============
export const B12Papas: React.FC<{ dur: number; t2: number }> = ({ t2 }) => {
  const { sp, frame } = useClip();
  const p1 = sp(0.05);
  const p2 = sp(t2, "golpe");
  return (
    <Tarjeta style={{ width: 940, padding: "60px 50px", textAlign: "center" }}>
      <Pop p={p1} from={0.85}>
        <Titulo size={82}>La <span style={{ color: O }}>IA</span> no hizo las papas.</Titulo>
      </Pop>
      <div style={{ height: 30 }} />
      <Pop p={p2} from={1.5}>
        <Titulo size={96} style={{ transform: `scale(${1 + 0.01 * Math.sin(frame / 5)})` }}>
          Les <span style={{ color: O }}>avisó a tiempo.</span>
        </Titulo>
      </Pop>
    </Tarjeta>
  );
};

// ============ Cierre de Manuel (audio): fábricas + "encantados de escucharte" ============
const Fabrica: React.FC = () => (
  <svg width={200} height={170} viewBox="0 0 200 170">
    <path d="M10,160 L10,80 L60,50 L60,80 L110,50 L110,80 L160,50 L160,20 L190,20 L190,160 Z" fill={B} stroke={N} strokeWidth={LW} strokeLinejoin="round" />
    <rect x={35} y={110} width={30} height={26} fill={O} stroke={N} strokeWidth={5} />
    <rect x={85} y={110} width={30} height={26} fill={O} stroke={N} strokeWidth={5} />
    <rect x={135} y={110} width={30} height={26} fill={O} stroke={N} strokeWidth={5} />
  </svg>
);
export const B13Fabricas: React.FC<{ dur: number; tFab: number }> = ({ tFab }) => {
  const { sp } = useClip();
  const p1 = sp(0.05);
  const p2 = sp(tFab, "golpe");
  return (
    <Tarjeta style={{ width: 920, padding: "44px 44px", display: "flex", alignItems: "center", gap: 36 }}>
      <Pop p={p2}><Fabrica /></Pop>
      <div>
        <Pop p={p1} from={0.85} style={{ transformOrigin: "left center" }}>
          <Pildora tono="negro" style={{ marginBottom: 18 }}>Nosotros</Pildora>
          <Titulo size={60} style={{ textAlign: "left" }}>
            Ya lo estamos implementando con <span style={{ color: O }}>fábricas</span>
          </Titulo>
        </Pop>
      </div>
    </Tarjeta>
  );
};
export const B14Escuchar: React.FC<{ dur: number; t2: number }> = ({ t2 }) => {
  const { sp } = useClip();
  const p1 = sp(0.05);
  const p2 = sp(t2, "golpe");
  return (
    <Tarjeta style={{ width: 900, padding: "50px 50px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Pop p={p1}>
        <svg width={150} height={130} viewBox="0 0 150 130">
          <path d="M14,14 L136,14 L136,92 L64,92 L34,118 L38,92 L14,92 Z" fill={O} stroke={N} strokeWidth={LW} strokeLinejoin="round" />
          {[48, 75, 102].map((x) => <circle key={x} cx={x} cy={53} r={8} fill={B} />)}
        </svg>
      </Pop>
      <Titulo size={60} style={{ marginTop: 16 }}>¿Te interesa algo así?</Titulo>
      <Pop p={p2} from={1.3}>
        <Titulo size={72} c={O} style={{ marginTop: 14 }}>Encantados de escucharte</Titulo>
      </Pop>
    </Tarjeta>
  );
};
