// Reel "Alaska Airlines · Flyways" (Manuel NoCode).
// Notas del pedido que mandan sobre la plantilla general:
//  · Panel de B-roll SOLO en los 600 px de arriba (2.5 de 8 in). Manuel ocupa el resto, sin zoom
//    ni desplazamiento y sin nada encima de su cara.
//  · Whoosh solo 3 veces en todo el video. Sin música.
//  · Material real: fotos oficiales de la sala de prensa de Alaska, captura real del artículo,
//    imágenes oficiales de Flyways (Air Space Intelligence) y stock real con licencia libre (Mixkit).
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";
import type { Reel as ReelData } from "../reel/types";
import { FRASE_CIERRE } from "../reel/types";
import { activo } from "../reel/tiempo";
import { Subtitulos } from "../components/Subtitulos";
import { Pildora, useEntradaSalida } from "../components/Base";

const { color, font } = theme;
const R = "reels/alaska/";

// ── Geometría del panel (600 px) ────────────────────────────────────────────
const PANEL_SOLIDO = 588; // verde sólido hasta aquí…
const PANEL_FIN = 636; // …fundido hacia Manuel hasta aquí (la cabeza empieza en y≈600)
const AREA = { left: 40, top: 116, width: 1000, height: 432 };
const FUENTE_Y = 556;
const SUB_Y = 650; // subtítulos sobre la unión panel / Manuel (encima del cabello, nunca la cara)
export const COLA = 1.5; // s de frase de cierre a pantalla completa DESPUÉS de que Manuel termina

const FUENTE_ALASKA = "Fuente: Alaska Airlines, 9 ago 2024 · news.alaskaair.com";
const FUENTE_FOTO = "Foto: sala de prensa de Alaska Airlines · news.alaskaair.com";
const FUENTE_ASI = "Imagen: Air Space Intelligence vía Alaska Airlines, 9 ago 2024";

// ── Utilidades ──────────────────────────────────────────────────────────────
const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, t: frame / fps };
};
// progreso de resorte de un elemento que entra en el segundo `s` del clip
const useSp = (s: number, preset: keyof typeof theme.spring = "suave") => {
  const { frame, fps } = useT();
  return spring({ frame: frame - Math.round(s * fps), fps, config: theme.spring[preset] });
};
const lin = (t: number, a: number, b: number, from = 0, to = 1, ease = theme.ease.inOut) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

const Caja: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; fondo?: string }> = ({ children, style, fondo = color.blanco }) => (
  <div
    style={{
      position: "relative",
      width: AREA.width,
      height: AREA.height,
      borderRadius: theme.card.radius,
      border: theme.card.border,
      overflow: "hidden",
      background: fondo,
      boxSizing: "border-box",
      ...style,
    }}
  >
    {children}
  </div>
);

const Foto: React.FC<{ src: string; z?: [number, number]; foco?: [number, number]; dur: number }> = ({ src, z = [1.02, 1.12], foco = [50, 50], dur }) => {
  const { t } = useT();
  const s = lin(t, 0, dur, z[0], z[1]);
  return (
    <Img
      src={staticFile(R + src)}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})`, transformOrigin: `${foco[0]}% ${foco[1]}%` }}
    />
  );
};

const Clip: React.FC<{ src: string; desde?: number; dur: number; foco?: [number, number] }> = ({ src, desde = 0, dur, foco = [50, 50] }) => {
  const { t, fps } = useT();
  const s = lin(t, 0, dur, 1.0, 1.06);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `scale(${s})` }}>
      <OffthreadVideo
        src={staticFile(R + src)}
        muted
        startFrom={Math.round(desde * fps)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${foco[0]}% ${foco[1]}%` }}
      />
    </div>
  );
};

// Etiqueta que entra con resorte en el segundo `en` del clip
const Etiqueta: React.FC<{ en: number; children: React.ReactNode; tono?: "negro" | "naranja"; style?: React.CSSProperties; size?: number }> = ({
  en,
  children,
  tono = "naranja",
  style,
  size = 38,
}) => {
  const p = useSp(en, "golpe");
  return (
    <div style={{ position: "absolute", opacity: Math.min(1, p * 1.4), transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, ...style }}>
      <Pildora tono={tono} style={{ fontSize: size, padding: "12px 30px", border: `3px solid ${color.negro}` }}>
        {children}
      </Pildora>
    </div>
  );
};

const Titulo: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 64, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.08, color: color.negro, ...style }}>{children}</div>
);
const N: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: color.naranja }}>{children}</span>;

// ── Íconos simples (línea negra + acento naranja) ───────────────────────────
const Avion: React.FC<{ x: number; y: number; rot?: number; s?: number; fill?: string; op?: number }> = ({ x, y, rot = 0, s = 1, fill = color.negro, op = 1 }) => (
  <path
    d="M0,-16 C2,-16 3,-12 3,-6 L16,2 L16,6 L3,2 L2,10 L7,14 L7,17 L0,15 L-7,17 L-7,14 L-2,10 L-3,2 L-16,6 L-16,2 L-3,-6 C-3,-12 -2,-16 0,-16 Z"
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
    fill={fill}
    opacity={op}
  />
);

const Nube: React.FC<{ x: number; y: number; s?: number; p?: number; rayo?: boolean }> = ({ x, y, s = 1, p = 1, rayo = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s * interpolate(p, [0, 1], [0.4, 1])})`} opacity={Math.min(1, p * 1.3)}>
    {rayo ? <path d="M-6,22 L-22,58 L-4,52 L-14,86 L18,40 L0,44 L10,22 Z" fill={color.naranja} stroke={color.negro} strokeWidth={3} strokeLinejoin="round" /> : null}
    <path
      d="M-70,20 C-92,20 -92,-12 -66,-14 C-66,-44 -26,-52 -14,-28 C-4,-58 46,-56 46,-20 C74,-24 82,20 54,20 Z"
      fill={color.blanco}
      stroke={color.negro}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </g>
);

const Pin: React.FC<{ x: number; y: number; letra: string; p?: number }> = ({ x, y, letra, p = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${p})`}>
    <circle r={26} fill={color.negro} />
    <text y={10} textAnchor="middle" fontFamily="Readex Pro" fontWeight={700} fontSize={28} fill={color.blanco}>
      {letra}
    </text>
  </g>
);

// ── Mapa (estilo UPS: verde claro + ruta naranja) ───────────────────────────
// Tiempos en segundos relativos al clip. Las capas se encienden según lo que dice Manuel.
type MapaProps = {
  dur: number;
  chips?: { en: number; txt: string; x: number; y: number }[];
  viento?: number; // segundo en que entra cada capa (undefined = no aparece)
  tormenta?: number;
  trafico?: number;
  caos?: number; // todo se vuelve confuso
  ordenar?: number; // capas se ordenan (solo B6)
  alterna?: number; // aparece la ruta naranja alternativa
  rutaRecta?: number; // se dibuja la ruta recta
  capasDesde?: boolean; // capas ya visibles desde el inicio (continuidad entre clips)
};
const A = { x: 150, y: 250 };
const B = { x: 850, y: 190 };
const ALT = "M150,250 C330,400 640,380 850,190";

const Mapa: React.FC<MapaProps> = ({ chips = [], viento, tormenta, trafico, caos, ordenar, alterna, rutaRecta = 0.15, capasDesde }) => {
  const { t, frame } = useT();
  const on = (s?: number) => (s === undefined ? 0 : capasDesde ? 1 : lin(t, s, s + 0.45, 0, 1, theme.ease.out));
  const pRuta = lin(t, rutaRecta, rutaRecta + 0.9, 0, 1, theme.ease.out);
  const pV = on(viento);
  const pT = on(tormenta);
  const pTr = on(trafico);
  const pC = caos === undefined ? 0 : lin(t, caos, caos + 0.6);
  const pO = ordenar === undefined ? 0 : lin(t, ordenar, ordenar + 0.7);
  const pAlt = alterna === undefined ? 0 : lin(t, alterna, alterna + 1.1, 0, 1, theme.ease.out);
  const capaOp = 1 - 0.75 * pO;
  const temblor = (k: number) => pC * (1 - pO) * 7 * Math.sin(frame / 2.3 + k * 1.7);
  const largoRecta = Math.hypot(B.x - A.x, B.y - A.y);
  const largoAlt = 900;

  // avión que recorre la ruta alterna
  const posAlt = (u: number) => {
    const P = [A, { x: 330, y: 400 }, { x: 640, y: 380 }, B];
    const m = 1 - u;
    const x = m ** 3 * P[0].x + 3 * m * m * u * P[1].x + 3 * m * u * u * P[2].x + u ** 3 * P[3].x;
    const y = m ** 3 * P[0].y + 3 * m * m * u * P[1].y + 3 * m * u * u * P[2].y + u ** 3 * P[3].y;
    const dx = -3 * m * m * P[0].x + 3 * (m * m - 2 * m * u) * P[1].x + 3 * (2 * m * u - u * u) * P[2].x + 3 * u * u * P[3].x;
    const dy = -3 * m * m * P[0].y + 3 * (m * m - 2 * m * u) * P[1].y + 3 * (2 * m * u - u * u) * P[2].y + 3 * u * u * P[3].y;
    return { x, y, rot: (Math.atan2(dy, dx) * 180) / Math.PI + 90 };
  };
  const uAvion = alterna === undefined ? 0 : lin(t, alterna + 0.4, alterna + 2.6, 0, 1);
  const av = posAlt(uAvion);

  const trafico0 = [
    [260, 120, 120], [420, 300, -60], [600, 110, 200], [720, 300, 30], [330, 210, 80], [540, 250, -120],
    [800, 330, -30], [680, 170, 150], [230, 330, 10], [880, 280, -150], [470, 150, 60], [380, 360, 100],
  ];

  return (
    <Caja fondo={color.blanco}>
      <svg width={AREA.width - 6} height={AREA.height - 6} viewBox="0 0 1000 432" style={{ position: "absolute", inset: 0 }}>
        {/* tierra */}
        <path
          d="M60,140 C110,70 300,52 430,84 C540,46 720,50 840,96 C925,122 975,182 952,252 C934,312 866,338 800,368 C700,410 600,392 520,398 C424,406 326,386 244,356 C152,324 66,298 46,224 C38,196 44,164 60,140 Z"
          fill={color.verde}
          stroke={color.gris}
          strokeWidth={3}
        />
        <path d="M760,52 C800,30 870,36 880,64 C860,80 790,80 760,52 Z" fill={color.verde} stroke={color.gris} strokeWidth={3} />

        {/* viento: flechas grises que corren */}
        <g opacity={pV * capaOp}>
          {Array.from({ length: 12 }).map((_, i) => {
            const fila = i % 4;
            const x0 = ((i * 173 + frame * (6 + fila)) % 1100) - 60;
            const y0 = 90 + fila * 85 + temblor(i);
            return (
              <g key={i} transform={`translate(${x0} ${y0}) rotate(${-8 + pC * 30 * Math.sin(i)})`}>
                <path d="M0,0 L70,0 M54,-12 L70,0 L54,12" stroke={color.gris} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
        </g>

        {/* ruta recta (original) */}
        <line
          x1={A.x}
          y1={A.y}
          x2={B.x}
          y2={B.y}
          stroke={pO > 0 ? color.gris : color.naranja}
          strokeWidth={pO > 0 ? 6 : 9}
          strokeLinecap="round"
          strokeDasharray={pO > 0 ? "4 16" : `${largoRecta}`}
          strokeDashoffset={pO > 0 ? 0 : largoRecta * (1 - pRuta)}
        />

        {/* tormenta en medio de la ruta */}
        {tormenta !== undefined ? <Nube x={505 + temblor(3)} y={175 + temblor(5)} s={1.05} p={pT} /> : null}

        {/* tráfico: muchos aviones */}
        <g opacity={pTr * capaOp}>
          {trafico0.map(([x, y, r], i) => {
            const d = ((frame * 1.4 + i * 30) % 120) - 60;
            const rad = ((r - 90) * Math.PI) / 180;
            return <Avion key={i} x={x + Math.cos(rad) * d + temblor(i)} y={y + Math.sin(rad) * d + temblor(i + 2)} rot={r} s={1.15} fill={color.negro} />;
          })}
        </g>

        {/* caos: signos de pregunta */}
        <g opacity={pC * (1 - pO)}>
          {[
            [300, 120], [640, 330], [860, 110], [180, 360], [470, 380],
          ].map(([x, y], i) => (
            <text key={i} x={x + temblor(i)} y={y} fontFamily="Readex Pro" fontWeight={700} fontSize={64} fill={color.naranja} stroke={color.negro} strokeWidth={2}>
              ?
            </text>
          ))}
        </g>

        {/* ruta alterna en naranja */}
        {alterna !== undefined ? (
          <>
            <path d={ALT} fill="none" stroke={color.negro} strokeWidth={15} strokeLinecap="round" strokeDasharray={largoAlt} strokeDashoffset={largoAlt * (1 - pAlt)} />
            <path d={ALT} fill="none" stroke={color.naranja} strokeWidth={9} strokeLinecap="round" strokeDasharray={largoAlt} strokeDashoffset={largoAlt * (1 - pAlt)} />
            {uAvion > 0 ? <Avion x={av.x} y={av.y} rot={av.rot} s={1.6} fill={color.naranja} /> : null}
          </>
        ) : null}

        <Pin x={A.x} y={A.y} letra="A" />
        <Pin x={B.x} y={B.y} letra="B" />
        {rutaRecta !== undefined && pO === 0 && pRuta > 0.98 && alterna === undefined && viento === undefined ? (
          <Avion x={A.x + (B.x - A.x) * lin(t, 1.0, 3.0)} y={A.y + (B.y - A.y) * lin(t, 1.0, 3.0)} rot={85} s={1.6} fill={color.negro} />
        ) : null}
      </svg>
      {chips.map((c, i) => (
        <Etiqueta key={i} en={c.en} tono="negro" size={34} style={{ left: c.x, top: c.y }}>
          {c.txt}
        </Etiqueta>
      ))}
    </Caja>
  );
};

// ── Clips del panel ─────────────────────────────────────────────────────────
type ClipDef = { id: string; start: number; end: number; fuente?: string; render: (dur: number) => React.ReactNode };

const Contador: React.FC = () => {
  const { t } = useT();
  const v = lin(t, 0.15, 1.6, 0, 1200000, theme.ease.out);
  const golpe = useSp(1.6, "golpe");
  const s = 1 + 0.07 * Math.sin(Math.min(1, golpe) * Math.PI);
  return (
    <Caja>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 300, overflow: "hidden", borderRight: theme.card.border }}>
        <Foto src="combustible1.jpg" dur={4} foco={[30, 50]} />
      </div>
      <div style={{ position: "absolute", left: 300, right: 0, top: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 132, color: color.naranja, lineHeight: 1, transform: `scale(${s})`, fontVariantNumeric: "tabular-nums" }}>
          {Math.round(v).toLocaleString("en-US")}
        </div>
        <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: 52, color: color.negro, marginTop: 12 }}>galones de combustible</div>
        <div style={{ marginTop: 22 }}>
          <Etiqueta en={1.9} tono="negro" size={36} style={{ position: "relative" }}>
            ahorrados en un año
          </Etiqueta>
        </div>
      </div>
    </Caja>
  );
};

const Barra55: React.FC<{ titulo?: boolean }> = () => {
  const { t } = useT();
  const v = lin(t, 1.35, 2.6, 0, 55, theme.ease.out);
  const golpe = useSp(2.6, "golpe");
  const s = 1 + 0.08 * Math.sin(Math.min(1, golpe) * Math.PI);
  return (
    <Caja style={{ padding: "40px 56px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <Titulo size={54}>Encontró una ruta mejor en</Titulo>
      <div style={{ display: "flex", alignItems: "baseline", gap: 24, marginTop: 10 }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 150, color: color.naranja, lineHeight: 1, transform: `scale(${s})`, transformOrigin: "left center" }}>
          {Math.round(v)}%
        </div>
        <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: 54, color: color.negro }}>de los vuelos</div>
      </div>
      <div style={{ marginTop: 22, height: 54, borderRadius: 999, border: theme.card.border, background: color.verde, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${v}%`, background: color.naranja, borderRight: v > 0 ? theme.card.border : undefined }} />
        <div style={{ position: "absolute", left: "50%", top: -4, bottom: -4, borderLeft: `3px dashed ${color.negro}` }} />
      </div>
    </Caja>
  );
};

const Cabeza: React.FC = () => {
  const a = useSp(0.05, "suave");
  const b = useSp(0.45, "golpe");
  const { frame } = useT();
  const resp = 1 + 0.012 * Math.sin(frame / 5);
  return (
    <Caja fondo={color.verde} style={{ border: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <svg width={1000} height={432} viewBox="0 0 1000 432" style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const ang = (i / 14) * Math.PI * 2;
          const r0 = 150 + 60 * b;
          const r1 = r0 + 70 * b;
          return (
            <line key={i} x1={500 + Math.cos(ang) * r0 * 1.9} y1={216 + Math.sin(ang) * r0} x2={500 + Math.cos(ang) * r1 * 1.9} y2={216 + Math.sin(ang) * r1} stroke={i % 2 ? color.naranja : color.negro} strokeWidth={10} strokeLinecap="round" opacity={b} />
          );
        })}
      </svg>
      <Titulo size={86} style={{ opacity: a, transform: `translateY(${interpolate(a, [0, 1], [30, 0])}px)` }}>
        Esto me voló
      </Titulo>
      <Titulo size={150} style={{ color: color.naranja, opacity: Math.min(1, b * 1.5), transform: `scale(${interpolate(b, [0, 1], [1.7, 1]) * resp})`, lineHeight: 1 }}>
        la cabeza
      </Titulo>
    </Caja>
  );
};

const Tacha: React.FC<{ p: number }> = ({ p }) => (
  <svg width={56} height={56} viewBox="0 0 56 56" style={{ transform: `scale(${p})`, flexShrink: 0 }}>
    <circle cx={28} cy={28} r={25} fill={color.blanco} stroke={color.negro} strokeWidth={3} />
    <path d="M18 18 L38 38 M38 18 L18 38" stroke={color.naranja} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

const IaSugiere: React.FC = () => {
  const a = useSp(0.0);
  const l1 = useSp(0.35);
  const l2 = useSp(1.45);
  const sg = useSp(2.25, "golpe");
  const fila = (p: number, txt: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: p, transform: `translateX(${interpolate(p, [0, 1], [40, 0])}px)` }}>
      <Tacha p={p} />
      <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 46, color: color.negro, textDecoration: "line-through", textDecorationColor: color.naranja, textDecorationThickness: 5 }}>{txt}</span>
    </div>
  );
  return (
    <Caja style={{ display: "flex", alignItems: "center", padding: "0 56px", gap: 48 }}>
      <div style={{ width: 230, height: 230, borderRadius: 40, background: color.naranja, border: theme.card.border, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${a})`, flexShrink: 0 }}>
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 130, color: color.blanco }}>IA</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {fila(l1, "No vuela el avión")}
        {fila(l2, "No decide sola")}
        <div style={{ opacity: Math.min(1, sg * 1.4), transform: `scale(${interpolate(sg, [0, 1], [1.5, 1])})`, transformOrigin: "left center", marginTop: 6 }}>
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 84, color: color.negro }}>
            IA: <N>sugiere</N>
          </span>
        </div>
      </div>
    </Caja>
  );
};

const PersonaDecide: React.FC<{ dur: number }> = ({ dur }) => {
  const p = useSp(0.7, "golpe");
  return (
    <Caja>
      <Foto src="asi_despachador.jpg" dur={dur} z={[1.05, 1.18]} foco={[75, 30]} />
      <div
        style={{
          position: "absolute",
          left: 28,
          bottom: 28,
          background: color.blanco,
          border: theme.card.border,
          borderRadius: 24,
          padding: "16px 32px",
          opacity: Math.min(1, p * 1.4),
          transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`,
          transformOrigin: "left bottom",
        }}
      >
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 72, color: color.negro }}>
          Persona: <N>decide</N>
        </span>
      </div>
    </Caja>
  );
};

const NadieVeia: React.FC = () => {
  const { t } = useT();
  const v = lin(t, 0.1, 1.0, 0, 55, theme.ease.out);
  const a = useSp(0.0);
  const b = useSp(1.45);
  const c = useSp(2.2, "golpe");
  return (
    <Caja style={{ display: "flex", alignItems: "center", padding: "0 50px", gap: 40 }}>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 190, color: color.naranja, lineHeight: 1, opacity: a, flexShrink: 0 }}>{Math.round(v)}%</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <Titulo size={58} style={{ opacity: b, transform: `translateY(${interpolate(b, [0, 1], [24, 0])}px)` }}>
          una opción mejor
        </Titulo>
        <Titulo size={58} style={{ opacity: Math.min(1, c * 1.4), transform: `scale(${interpolate(c, [0, 1], [1.3, 1])})`, transformOrigin: "left center" }}>
          que <N>nadie</N> veía
        </Titulo>
      </div>
    </Caja>
  );
};

// íconos de negocio
const IcoCamion = () => (
  <svg width={84} height={60} viewBox="0 0 84 60">
    <rect x={3} y={8} width={48} height={34} rx={5} fill={color.blanco} stroke={color.negro} strokeWidth={4} />
    <path d="M51 18 H68 L80 32 V42 H51 Z" fill={color.naranja} stroke={color.negro} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={20} cy={48} r={8} fill={color.blanco} stroke={color.negro} strokeWidth={4} />
    <circle cx={64} cy={48} r={8} fill={color.blanco} stroke={color.negro} strokeWidth={4} />
  </svg>
);
const IcoPersona = () => (
  <svg width={84} height={60} viewBox="0 0 84 60">
    <circle cx={42} cy={18} r={12} fill={color.naranja} stroke={color.negro} strokeWidth={4} />
    <path d="M18 56 C18 38 66 38 66 56" fill={color.blanco} stroke={color.negro} strokeWidth={4} strokeLinecap="round" />
  </svg>
);
const IcoCaja = () => (
  <svg width={84} height={60} viewBox="0 0 84 60">
    <path d="M42 4 L72 16 L72 46 L42 58 L12 46 L12 16 Z" fill={color.blanco} stroke={color.negro} strokeWidth={4} strokeLinejoin="round" />
    <path d="M12 16 L42 28 L72 16 M42 28 V58" fill="none" stroke={color.negro} strokeWidth={4} strokeLinejoin="round" />
    <path d="M27 10 L57 22" stroke={color.naranja} strokeWidth={6} />
  </svg>
);

const ComoSiempre: React.FC = () => {
  const { t } = useT();
  const filas = [
    { ico: <IcoCamion />, txt: "Reparto", en: 0.05 },
    { ico: <IcoPersona />, txt: "Visitas", en: 0.25 },
    { ico: <IcoCaja />, txt: "Compras", en: 0.45 },
  ];
  const sello = useSp(0.6, "golpe");
  const flecha = lin(t, 2.3, 3.0, 0, 1, theme.ease.out);
  const mejor = useSp(4.75, "golpe");
  const mitad = useSp(3.45);
  return (
    <Caja style={{ padding: "26px 34px", display: "flex", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 470 }}>
        {filas.map((f, i) => {
          const p = spring({ frame: useCurrentFrame() - Math.round(f.en * 30), fps: 30, config: theme.spring.suave });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, background: color.verde, border: theme.card.border, borderRadius: 22, padding: "10px 18px", opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-40, 0])}px)` }}>
              {f.ico}
              <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 46, color: color.negro, flex: 1 }}>{f.txt}</span>
              <span style={{ opacity: sello, transform: `scale(${interpolate(sello, [0, 1], [1.6, 1])}) rotate(-4deg)`, fontFamily: font.texto, fontWeight: 600, fontSize: 24, color: color.blanco, background: color.gris, borderRadius: 999, padding: "6px 14px", whiteSpace: "nowrap" }}>
                como siempre
              </span>
            </div>
          );
        })}
      </div>
      <svg width={150} height={120} viewBox="0 0 150 120" style={{ margin: "0 10px" }}>
        <path d="M10 60 H112" stroke={color.naranja} strokeWidth={14} strokeLinecap="round" strokeDasharray={110} strokeDashoffset={110 * (1 - flecha)} />
        <path d="M92 32 L130 60 L92 88" fill="none" stroke={color.naranja} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={flecha > 0.85 ? 1 : 0} />
      </svg>
      <div
        style={{
          flex: 1,
          height: 330,
          borderRadius: 26,
          border: `4px solid ${color.naranja}`,
          background: color.blanco,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          opacity: flecha,
        }}
      >
        <div style={{ opacity: mitad, fontFamily: font.texto, fontWeight: 600, fontSize: 30, color: color.gris, textAlign: "center" }}>¿en la mitad de los casos?</div>
        <div style={{ transform: `scale(${interpolate(mejor, [0, 1], [0.85, 1]) * (1 + 0.06 * Math.sin(Math.min(1, mejor) * Math.PI))})`, fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: color.naranja, textAlign: "center", lineHeight: 1.05 }}>
          ¿opción
          <br />
          mejor?
        </div>
      </div>
    </Caja>
  );
};

const SugiereDecides: React.FC = () => {
  const a = useSp(0.05);
  const b = useSp(1.45, "golpe");
  return (
    <Caja fondo={color.verde} style={{ border: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <Titulo size={104} style={{ opacity: a, transform: `translateY(${interpolate(a, [0, 1], [30, 0])}px)` }}>
        La <N>IA</N> sugiere.
      </Titulo>
      <Titulo size={124} style={{ opacity: Math.min(1, b * 1.4), transform: `scale(${interpolate(b, [0, 1], [1.6, 1])})` }}>
        Tú <span style={{ background: color.naranja, color: color.blanco, borderRadius: 24, padding: "0 22px", border: theme.card.border }}>decides.</span>
      </Titulo>
    </Caja>
  );
};

// Frase de firma: palabras que se iluminan según las dice Manuel
const Firma: React.FC<{ palabras: { w: string; start: number }[]; t0: number; size: number; ancho: number }> = ({ palabras, t0, size, ancho }) => {
  const { t } = useT();
  const frase = FRASE_CIERRE.split(" ");
  return (
    <div style={{ width: ancho, textAlign: "center", fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.12 }}>
      {frase.map((w, i) => {
        const ts = palabras[i]?.start ?? 0;
        const lit = palabras.length === 0 ? 1 : lin(t + t0, ts - 0.05, ts + 0.12);
        const esIA = w.replace(/[^A-Za-z]/g, "") === "IA";
        return (
          <span key={i} style={{ color: esIA ? color.naranja : color.negro, opacity: 0.25 + 0.75 * lit }}>
            {w}{" "}
          </span>
        );
      })}
    </div>
  );
};

// ── Composición ─────────────────────────────────────────────────────────────
export const Alaska: React.FC<{ reel: ReelData }> = ({ reel }) => {
  const { frame, fps } = useT();
  const t = frame / fps;
  const f = (s: number) => Math.round(s * fps);
  const D = reel.duracion; // fin del habla de Manuel (video recortado)

  // palabras de la frase de cierre (desde "si todavía…")
  const idx = reel.palabras.findIndex((p, i) => p.w.toLowerCase() === "si" && reel.palabras[i + 1]?.w === "todavía");
  const pFirma = idx >= 0 ? reel.palabras.slice(idx).flatMap((p) => (p.w === "implementar IA" ? [{ w: "implementar", start: p.start }, { w: "IA", start: p.start + 0.25 }] : [{ w: p.w, start: p.start }])) : [];

  const clips: ClipDef[] = [
    // TOMA 1 · GANCHO
    {
      id: "T1_B1_avion_alaska", start: 0, end: 1.9, fuente: FUENTE_FOTO,
      render: (d) => (
        <Caja>
          <Foto src="avion_nubes.jpg" dur={d} z={[1.0, 1.1]} foco={[55, 50]} />
          <div style={{ position: "absolute", left: 24, top: 24, background: color.blanco, border: theme.card.border, borderRadius: 22, padding: "14px 24px" }}>
            <Img src={staticFile(R + "logo_alaska.png")} style={{ height: 92, display: "block" }} />
          </div>
        </Caja>
      ),
    },
    {
      id: "T1_B1_ruta_ia", start: 1.9, end: 3.75, fuente: FUENTE_FOTO,
      render: (d) => <RutaSobreFoto dur={d} />,
    },
    { id: "T1_B2_contador_galones", start: 3.75, end: 7.2, fuente: FUENTE_ALASKA, render: () => <Contador /> },

    // TOMA 2 · EL PROBLEMA
    {
      id: "T2_B3_despachador", start: 7.2, end: 8.85, fuente: FUENTE_FOTO,
      render: (d) => (
        <Caja>
          <Foto src="dispatch.jpg" dur={d} z={[1.05, 1.15]} foco={[60, 55]} />
          <Etiqueta en={0.9} style={{ left: 26, top: 26 }}>Alguien decide la ruta</Etiqueta>
        </Caja>
      ),
    },
    {
      id: "T2_B3_mapa_ruta_recta", start: 8.85, end: 12.1,
      render: (d) => (
        <Mapa
          dur={d}
          chips={[
            { en: 0.6, txt: "¿Por dónde?", x: 30, y: 26 },
            { en: 1.3, txt: "¿A qué altura?", x: 330, y: 26 },
            { en: 2.0, txt: "¿Mal clima?", x: 690, y: 26 },
          ]}
        />
      ),
    },
    {
      id: "T2_B4_capas_viento_tormenta_trafico", start: 12.1, end: 15.3,
      render: (d) => <Mapa dur={d} rutaRecta={-5} viento={0.3} tormenta={0.85} trafico={1.5} caos={2.0} />,
    },
    {
      id: "T2_B4_nadie_ve_todo", start: 15.3, end: 18.25, fuente: FUENTE_FOTO,
      render: (d) => (
        <Caja>
          <Foto src="noc2.jpg" dur={d} z={[1.04, 1.16]} foco={[40, 40]} />
          <Etiqueta en={0.5} tono="negro" style={{ left: 26, bottom: 26 }}>Demasiado al mismo tiempo</Etiqueta>
        </Caja>
      ),
    },

    // TOMA 3 · LO QUE HICIERON
    {
      id: "T3_B5_titular_alaska", start: 18.25, end: 20.6, fuente: FUENTE_ALASKA,
      render: (d) => <Titular dur={d} />,
    },
    {
      id: "T3_B5_flyways_lee_datos", start: 20.6, end: 24.3, fuente: FUENTE_ASI,
      render: (d) => (
        <Caja>
          <Foto src="asi_ruta.jpg" dur={d} z={[1.08, 1.2]} foco={[50, 45]} />
          <Etiqueta en={0.4} tono="negro" size={34} style={{ left: 22, top: 22 }}>Clima</Etiqueta>
          <Etiqueta en={1.3} tono="negro" size={34} style={{ left: 200, top: 22 }}>Vientos</Etiqueta>
          <Etiqueta en={2.1} tono="negro" size={34} style={{ left: 410, top: 22 }}>Turbulencia</Etiqueta>
          <Etiqueta en={3.1} tono="negro" size={34} style={{ left: 690, top: 22 }}>Tráfico</Etiqueta>
        </Caja>
      ),
    },
    {
      id: "T3_B6_ruta_alterna_naranja", start: 24.3, end: 28.5,
      render: (d) => (
        <>
          <Mapa dur={d} rutaRecta={-5} viento={0} tormenta={0} trafico={0} capasDesde ordenar={0.1} alterna={0.5} />
          <Etiqueta en={0.9} style={{ left: 30, top: 26 }}>Sugiere al despachador</Etiqueta>
          <Etiqueta en={2.75} tono="negro" style={{ right: 30, bottom: 26 }}>Ruta sugerida</Etiqueta>
        </>
      ),
    },
    { id: "T3_B7_barra_55", start: 28.5, end: 32.45, fuente: FUENTE_ALASKA, render: () => <Barra55 /> },

    // TOMA 4 · LO QUE ME VOLÓ LA CABEZA
    { id: "T4_B8_me_volo_la_cabeza", start: 32.45, end: 34.0, render: () => <Cabeza /> },
    { id: "T4_B9_ia_sugiere", start: 34.0, end: 36.95, render: () => <IaSugiere /> },
    { id: "T4_B9_persona_decide", start: 36.95, end: 38.35, fuente: FUENTE_ASI, render: (d) => <PersonaDecide dur={d} /> },
    { id: "T4_B9_55_nadie_veia", start: 38.35, end: 42.05, fuente: FUENTE_ALASKA, render: () => <NadieVeia /> },

    // TOMA 5 · TU NEGOCIO
    {
      id: "T5_B10_tu_negocio", start: 42.05, end: 43.5,
      render: (d) => (
        <Caja>
          <Clip src="stock_4705.mp4" dur={d} desde={2} foco={[50, 40]} />
          <Etiqueta en={0.15} style={{ left: 26, top: 26 }} size={44}>¿Y tu negocio?</Etiqueta>
        </Caja>
      ),
    },
    {
      id: "T5_B10_reparto", start: 43.5, end: 45.45,
      render: (d) => (
        <Caja>
          <Clip src="stock_31136.mp4" dur={d} desde={1} foco={[50, 35]} />
          <Etiqueta en={0.6} style={{ left: 26, top: 26 }}>Ruta de repartidores</Etiqueta>
        </Caja>
      ),
    },
    {
      id: "T5_B10_visitas", start: 45.45, end: 47.5,
      render: (d) => (
        <Caja>
          <Clip src="stock_8909.mp4" dur={d} desde={4} foco={[50, 45]} />
          <Etiqueta en={0.5} style={{ left: 26, top: 26 }}>Visitas de vendedores</Etiqueta>
        </Caja>
      ),
    },
    {
      id: "T5_B10_proveedores", start: 47.5, end: 49.4,
      render: (d) => (
        <Caja>
          <Clip src="stock_23011.mp4" dur={d} desde={3} foco={[60, 50]} />
          <Etiqueta en={0.2} style={{ left: 26, top: 26 }}>¿A qué proveedor?</Etiqueta>
        </Caja>
      ),
    },
    { id: "T5_B10_como_siempre_opcion_mejor", start: 49.4, end: 55.05, render: () => <ComoSiempre /> },

    // TOMA 6 · CIERRE
    { id: "T6_B11_ia_sugiere_tu_decides", start: 55.05, end: 57.12, render: () => <SugiereDecides /> },
    {
      id: "T6_B12_frase_firma", start: 57.12, end: D,
      render: () => (
        <Caja fondo={color.verde} style={{ border: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Firma palabras={pFirma} t0={57.12} size={70} ancho={960} />
        </Caja>
      ),
    },
  ];

  const enCierre = t >= 57.12;
  const bloque = enCierre ? undefined : activo(reel.subs, t);
  const cola = t >= D;

  // SFX: whoosh SOLO 3 veces (inicio del problema, "me voló la cabeza", cierre); pops/ticks sutiles
  const whoosh = [7.12, 32.37, 54.97];
  const pops = [0.1, 3.85, 5.65, 9.45, 10.15, 10.85, 12.42, 12.96, 13.62, 18.35, 21.0, 21.9, 22.7, 23.7, 25.2, 31.1, 34.4, 35.5, 36.3, 37.65, 40.6, 43.95, 45.95, 47.7, 50.0, 54.3, 56.55];
  const ticks = [5.35, 31.1];

  return (
    <AbsoluteFill style={{ background: color.verde }}>
      {/* Manuel: video completo, sin zoom ni desplazamiento */}
      {!cola ? (
        <AbsoluteFill>
          <OffthreadVideo src={staticFile(reel.manuel)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
        </AbsoluteFill>
      ) : null}

      {/* Panel verde claro de 600 px que se funde hacia Manuel */}
      <AbsoluteFill
        style={{
          height: PANEL_FIN,
          background: color.verde,
          WebkitMaskImage: `linear-gradient(to bottom, #000 ${PANEL_SOLIDO}px, transparent ${PANEL_FIN}px)`,
          maskImage: `linear-gradient(to bottom, #000 ${PANEL_SOLIDO}px, transparent ${PANEL_FIN}px)`,
        }}
      />

      {clips.map((c) => (
        <Sequence key={c.id} from={f(c.start)} durationInFrames={Math.max(1, f(c.end) - f(c.start))} layout="none" name={c.id}>
          <PanelClip c={c} />
        </Sequence>
      ))}

      {bloque && !cola ? <Subtitulos bloque={bloque} t={t} y={SUB_Y} /> : null}

      {/* Frase de cierre fija a pantalla completa, después de que Manuel termina de hablar */}
      <Sequence from={f(D)} durationInFrames={f(COLA) + 2}>
        <CierreCompleto />
      </Sequence>

      {whoosh.map((s, i) => (
        <Sequence key={`w${i}`} from={f(s)} durationInFrames={f(1.2)} layout="none">
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.32} />
        </Sequence>
      ))}
      {pops.map((s, i) => (
        <Sequence key={`p${i}`} from={f(s)} durationInFrames={f(0.6)} layout="none">
          <Audio src={staticFile("sfx/pop.wav")} volume={0.22} />
        </Sequence>
      ))}
      {ticks.map((s, i) => (
        <Sequence key={`t${i}`} from={f(s)} durationInFrames={f(0.6)} layout="none">
          <Audio src={staticFile("sfx/tick.wav")} volume={0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// Exportable: un clip suelto a 1080×600 (para la carpeta de B-rolls)
export const PanelClip: React.FC<{ c: ClipDef }> = ({ c }) => {
  const { fps } = useVideoConfig();
  const dur = Math.round((c.end - c.start) * fps);
  const p = useEntradaSalida(dur, 0, "rapido");
  return (
    <>
      <div style={{ position: "absolute", ...AREA, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.94, 1])})` }}>{c.render(c.end - c.start)}</div>
      {c.fuente ? (
        <div style={{ position: "absolute", top: FUENTE_Y, left: 40, right: 40, textAlign: "center", fontFamily: font.texto, fontSize: 22, color: color.gris, opacity: p }}>
          {c.fuente}
        </div>
      ) : null}
    </>
  );
};

const RutaSobreFoto: React.FC<{ dur: number }> = ({ dur }) => {
  const { t } = useT();
  const p = lin(t, 0.15, 1.3, 0, 1, theme.ease.out);
  const L = 1150;
  return (
    <Caja>
      <Foto src="avion_despegue.jpg" dur={dur} z={[1.12, 1.2]} foco={[60, 45]} />
      <svg width={1000} height={432} viewBox="0 0 1000 432" style={{ position: "absolute", inset: 0 }}>
        <path d="M40,380 C260,120 520,420 960,70" fill="none" stroke={color.negro} strokeWidth={16} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
        <path d="M40,380 C260,120 520,420 960,70" fill="none" stroke={color.naranja} strokeWidth={10} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} />
      </svg>
      <Etiqueta en={0.1} style={{ left: 26, top: 26 }}>La IA sugiere la ruta</Etiqueta>
    </Caja>
  );
};

const Titular: React.FC<{ dur: number }> = ({ dur }) => {
  const { t } = useT();
  const z = lin(t, 0, dur, 1.0, 1.06);
  const subr = lin(t, 0.6, 1.3, 0, 1, theme.ease.out);
  return (
    <Caja style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
      <div style={{ width: 940, transform: `scale(${z})`, position: "relative" }}>
        <Img src={staticFile(R + "titular.png")} style={{ width: 940, display: "block" }} />
        <div style={{ position: "absolute", left: 30, bottom: 6, height: 8, width: `${60 * subr}%`, background: color.naranja, borderRadius: 4 }} />
      </div>
      <Etiqueta en={1.55} style={{ position: "relative" }} size={40}>
        Flyways · Air Space Intelligence
      </Etiqueta>
    </Caja>
  );
};

const CierreCompleto: React.FC = () => {
  const { frame } = useT();
  const p = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: theme.ease.out });
  return (
    <AbsoluteFill style={{ background: color.verde, opacity: p, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${interpolate(p, [0, 1], [1.05, 1])})` }}>
        <Firma palabras={[]} t0={0} size={96} ancho={900} />
      </div>
    </AbsoluteFill>
  );
};

export const CLIPS_ALASKA_ANCHO = 1080;
