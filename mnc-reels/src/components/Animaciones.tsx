// Animaciones a la medida (B-roll tipo "anim"). Cada una vive dentro del <Sequence> de su
// B-roll: frame 0 = b.start. "en" trae los tiempos (s del reel) de cada elemento, sincronizados
// con las palabras de Manuel. Solo colores planos MNC.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Pildora, Tarjeta } from "./Base";

const { color, font } = theme;

// ── Ícono de la aceituna: plana en negro con detalle naranja (pimiento) ──────────────
export const Aceituna: React.FC<{ size?: number; style?: React.CSSProperties; sinPimiento?: boolean }> = ({ size = 160, style, sinPimiento }) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 160 125" style={style}>
    <g transform="rotate(-18 80 66)">
      <ellipse cx="80" cy="66" rx="62" ry="46" fill={color.negro} />
      {sinPimiento ? null : (
        <>
          <ellipse cx="124" cy="60" rx="17" ry="15" fill={color.naranja} stroke={color.negro} strokeWidth="5" />
          <path d="M118 56 q6 -6 12 2" stroke={color.blanco} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
      <path d="M44 44 q14 -14 34 -14" stroke={color.blanco} strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.9" />
    </g>
  </svg>
);

// Progreso de un elemento que entra en el segundo "t" del reel
const usePop = (t: number | undefined, start: number, preset: keyof typeof theme.spring = "golpe") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (t === undefined) return 1;
  return spring({ frame: frame - Math.round((t - start) * fps), fps, config: theme.spring[preset] });
};
const ahora = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return start + frame / fps;
};
const pesos = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

const T: React.FC<{ size?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ size = 56, c = color.negro, children, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.08, color: c, ...style }}>{children}</div>
);
const Txt: React.FC<{ size?: number; c?: string; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size = 40, c = color.negro, w = 600, children, style }) => (
  <div style={{ fontFamily: font.texto, fontWeight: w, fontSize: size, lineHeight: 1.2, color: c, ...style }}>{children}</div>
);

type P = { start: number; en: number[] };

// B1 · La aceituna que se convierte en "$40,000 al año"
const AceitunaDinero: React.FC<P> = ({ start, en }) => {
  const t = ahora(start);
  const pOliva = usePop(en[0], start);
  const pCambio = usePop(en[1], start, "suave");
  const pAnio = usePop(en[2], start);
  const cuenta = interpolate(t, [en[1], en[1] + 0.9], [0, 40000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  return (
    <div style={{ width: 960, height: 560, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", opacity: 1 - pCambio, transform: `scale(${pOliva * (1 - pCambio * 0.8)}) rotate(${pCambio * 160}deg)` }}>
        <Aceituna size={420} />
      </div>
      <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", opacity: pCambio, transform: `scale(${interpolate(pCambio, [0, 1], [0.3, 1])})` }}>
        <T size={200} c={color.naranja}>{pesos(cuenta)}</T>
        <div style={{ opacity: pAnio, transform: `scale(${pAnio})`, marginTop: 20 }}>
          <Pildora tono="negro" style={{ fontSize: 52, padding: "14px 44px" }}>al año</Pildora>
        </div>
      </div>
    </div>
  );
};

// B3 · Ensalada con su lista de ingredientes; la aceituna desaparece
const INGREDIENTES = ["Lechuga", "Jitomate", "Pepino", "Crutones", "Aceituna"];
const Ensalada: React.FC<P> = ({ start, en }) => {
  const t = ahora(start);
  const pQuita = usePop(en[5], start, "suave");
  const pClase = usePop(en[6], start);
  const pBowl = usePop(start + 0.05, start, "suave");
  const oliva = INGREDIENTES.length - 1;
  return (
    <div style={{ width: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <div style={{ opacity: pClase, transform: `scale(${pClase})`, height: 70 }}>
        <Pildora style={{ fontSize: 38 }}>Ensalada de primera clase</Pildora>
      </div>
      <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
        {/* Tazón dibujado */}
        <div style={{ position: "relative", width: 400, height: 330 }}>
        <svg width={400} height={330} viewBox="0 0 400 330" style={{ transform: `scale(${pBowl})` }}>
          {/* hojas */}
          {[[110, 140], [170, 115], [240, 120], [295, 145], [200, 150]].map(([x, y], i) => (
            <path key={i} d={`M${x - 46} ${y + 30} Q${x - 20} ${y - 40} ${x + 46} ${y + 10} Q${x} ${y + 40} ${x - 46} ${y + 30}Z`} fill={color.blanco} stroke={color.negro} strokeWidth="5" />
          ))}
          {/* jitomates */}
          <circle cx="150" cy="150" r="24" fill={color.naranja} stroke={color.negro} strokeWidth="5" />
          <circle cx="262" cy="160" r="20" fill={color.naranja} stroke={color.negro} strokeWidth="5" />
          {/* pepino */}
          <circle cx="205" cy="135" r="20" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
          <circle cx="205" cy="135" r="8" fill={color.gris} />
          {/* tazón */}
          <path d="M30 170 H370 Q360 300 200 310 Q40 300 30 170Z" fill={color.blanco} stroke={color.negro} strokeWidth="7" />
          <path d="M70 200 H330" stroke={color.naranja} strokeWidth="7" strokeLinecap="round" />
        </svg>
        {/* la aceituna sale volando del tazón */}
        <div
          style={{
            position: "absolute",
            left: 140,
            top: 40,
            opacity: 1 - pQuita,
            transform: `translate(${pQuita * 60}px, ${-pQuita * 160}px) rotate(${pQuita * 90}deg) scale(${1 - pQuita * 0.5})`,
          }}
        >
          <Aceituna size={110} />
        </div>
        </div>
        <Tarjeta style={{ width: 470, padding: "26px 34px" }}>
          <Txt size={30} c={color.gris} w={600} style={{ marginBottom: 6 }}>Ingredientes</Txt>
          {INGREDIENTES.map((it, i) => {
            const p = usePop(en[i], start, "suave");
            const esOliva = i === oliva;
            const tachado = esOliva ? interpolate(t, [en[5], en[5] + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
            return (
              <div key={it} style={{ display: "flex", alignItems: "center", gap: 14, height: 64, opacity: p * (1 - tachado * 0.55), transform: `translateX(${(1 - p) * 40}px)` }}>
                <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 30, color: color.gris, width: 34 }}>{i + 1}.</span>
                <span style={{ position: "relative", fontFamily: font.texto, fontWeight: 600, fontSize: 42, color: esOliva ? color.naranja : color.negro }}>
                  {it}
                  <span style={{ position: "absolute", left: -6, top: "52%", height: 7, width: `${tachado * 108}%`, background: color.naranja, borderRadius: 4 }} />
                </span>
                {esOliva ? <Aceituna size={60} /> : null}
              </div>
            );
          })}
        </Tarjeta>
      </div>
    </div>
  );
};

// B4 · 1 aceituna × ensaladas × vuelos × 365 = $40,000
const Multiplicacion: React.FC<P> = ({ start, en }) => {
  const t = ahora(start);
  const filas: { op: string; txt: React.ReactNode }[] = [
    { op: "", txt: <>1 aceituna</> },
    { op: "×", txt: <>cada ensalada</> },
    { op: "×", txt: <>cada vuelo</> },
    { op: "×", txt: <><span style={{ color: color.naranja }}>365</span> días</> },
  ];
  const pTotal = usePop(en[4], start);
  const cuenta = interpolate(t, [en[4], en[4] + 0.7], [0, 40000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  return (
    <Tarjeta style={{ width: 900, padding: "30px 50px" }}>
      {filas.map((f, i) => {
        const p = usePop(en[i], start);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, height: 84, opacity: Math.min(1, p * 1.4), transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`, transformOrigin: "left center" }}>
            <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, color: color.naranja, width: 50, textAlign: "center" }}>{f.op}</span>
            {i === 0 ? <Aceituna size={84} /> : null}
            <T size={58}>{f.txt}</T>
          </div>
        );
      })}
      <div style={{ height: 5, background: color.negro, borderRadius: 3, margin: "12px 0 10px", transform: `scaleX(${Math.min(1, pTotal)})`, transformOrigin: "left" }} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 18, opacity: Math.min(1, pTotal * 1.5), transform: `scale(${interpolate(pTotal, [0, 1], [1.4, 1])})`, transformOrigin: "left center" }}>
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, color: color.naranja, width: 50, textAlign: "center" }}>=</span>
        <T size={120} c={color.naranja}>{pesos(cuenta)}</T>
        <Txt size={40}>al año</Txt>
      </div>
    </Tarjeta>
  );
};

// B6a · Crandall lo encontró a mano, renglón por renglón
const AMano: React.FC<P> = ({ start, en }) => {
  const t = ahora(start);
  const N = 6;
  const avance = interpolate(t, [en[1], en[2]], [0, N - 0.01], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fila = Math.floor(avance);
  const pTitulo = usePop(en[0], start);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ opacity: pTitulo, transform: `scale(${pTitulo})` }}>
        <Pildora tono="negro" style={{ fontSize: 38 }}>Años 80 · a mano</Pildora>
      </div>
      <Tarjeta style={{ width: 860, padding: "26px 40px", position: "relative" }}>
        {Array.from({ length: N }).map((_, i) => {
          const hecho = i < fila || (i === fila && avance - fila > 0.6);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, height: 62, borderBottom: i < N - 1 ? `2px solid ${color.verde}` : "none" }}>
              <div style={{ height: 16, width: [380, 300, 420, 260, 350, 310][i], background: i === fila ? color.negro : color.gris, opacity: i === fila ? 1 : 0.45, borderRadius: 8 }} />
              <div style={{ flex: 1 }} />
              <div style={{ height: 16, width: 110, background: color.gris, opacity: 0.45, borderRadius: 8 }} />
              <svg width="44" height="44" viewBox="0 0 44 44" style={{ opacity: hecho ? 1 : 0 }}>
                <path d="M8 23 L18 33 L37 12" fill="none" stroke={color.naranja} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          );
        })}
        {/* lápiz que baja renglón por renglón */}
        <svg width="90" height="90" viewBox="0 0 90 90" style={{ position: "absolute", left: 440, top: 6 + Math.min(avance, N - 1) * 62, transform: `rotate(${-8 + 8 * Math.sin(t * 18)}deg)` }}>
          <path d="M10 80 L22 50 L70 2 L88 20 L40 68 Z" fill={color.blanco} stroke={color.negro} strokeWidth="5" strokeLinejoin="round" />
          <path d="M10 80 L22 50 L40 68 Z" fill={color.naranja} stroke={color.negro} strokeWidth="5" strokeLinejoin="round" />
        </svg>
      </Tarjeta>
    </div>
  );
};

// B6b · Hoy lo hace la IA en minutos (logo real de Claude)
const IAMinutos: React.FC<P> = ({ start, en }) => {
  const t = ahora(start);
  const pLogo = usePop(en[0], start, "suave");
  const pIA = usePop(en[1], start);
  const pMin = usePop(en[2], start);
  const giro = interpolate(t, [en[2], en[2] + 0.9], [0, 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  return (
    <Tarjeta style={{ width: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, padding: "44px 40px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
        <Img src={staticFile("reels/aceituna/claude.svg")} style={{ width: 170, height: 170, transform: `scale(${pLogo}) rotate(${(1 - pLogo) * -90}deg)` }} />
        <T size={110} style={{ opacity: pLogo }}>
          Hoy: <span style={{ display: "inline-block", opacity: Math.min(1, pIA * 1.5), transform: `scale(${interpolate(pIA, [0, 1], [1.6, 1])})` }}>la <span style={{ color: color.naranja }}>IA</span></span>
        </T>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: pMin, transform: `scale(${pMin})` }}>
        <svg width="84" height="84" viewBox="0 0 84 84">
          <circle cx="42" cy="46" r="32" fill={color.blanco} stroke={color.negro} strokeWidth="6" />
          <rect x="34" y="4" width="16" height="9" rx="3" fill={color.negro} />
          <line x1="42" y1="46" x2={42 + 22 * Math.sin((giro * Math.PI) / 180)} y2={46 - 22 * Math.cos((giro * Math.PI) / 180)} stroke={color.naranja} strokeWidth="6" strokeLinecap="round" />
        </svg>
        <Pildora style={{ fontSize: 54, padding: "12px 42px" }}>en minutos</Pildora>
      </div>
    </Tarjeta>
  );
};

// B6c · Lista de costos (ejemplo ilustrativo) que se recorre sola; se iluminan 3 renglones chiquitos
const COSTOS: [string, number, boolean][] = [
  ["Renta del local", 18000, false],
  ["Nómina", 64000, false],
  ["Envío urgente", 180, true],
  ["Publicidad", 9500, false],
  ["Suscripción software", 29, true],
  ["Luz e internet", 3200, false],
  ["Empaque extra", 6, true],
  ["Proveedores", 41000, false],
  ["Envío urgente", 180, true],
  ["Contabilidad", 4500, false],
  ["Suscripción software", 29, true],
  ["Mantenimiento", 2300, false],
  ["Empaque extra", 6, true],
  ["Papelería", 900, false],
];
const ListaCostos: React.FC<P> = ({ start, en }) => {
  const t = ahora(start);
  const scroll = interpolate(t, [en[0], en[2]], [0, 6 * 66], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const luz = interpolate(t, [en[2], en[2] + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pPreg = usePop(en[3], start);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <Tarjeta style={{ width: 900, height: 470, padding: "18px 36px", overflow: "hidden", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 50, borderBottom: `3px solid ${color.negro}` }}>
          <Txt size={32} w={800}>Mis costos del mes</Txt>
          <Txt size={22} c={color.gris} w={400}>ejemplo ilustrativo</Txt>
        </div>
        <div style={{ height: 396, overflow: "hidden" }}>
        <div style={{ transform: `translateY(${-scroll}px)` }}>
          {COSTOS.map(([n, v, chico], i) => {
            const on = chico ? luz : 0;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  height: 66,
                  padding: "0 16px",
                  margin: "0 -16px",
                  borderRadius: 12,
                  background: on ? `rgba(253,102,35,${on})` : "transparent",
                  borderBottom: `2px solid ${color.verde}`,
                }}
              >
                <Txt size={34} w={600} c={on > 0.5 ? color.blanco : color.negro}>{n}</Txt>
                <Txt size={34} w={800} c={on > 0.5 ? color.blanco : color.negro}>{pesos(v)}</Txt>
              </div>
            );
          })}
        </div>
        </div>
      </Tarjeta>
      <div style={{ opacity: pPreg, transform: `scale(${interpolate(pPreg, [0, 1], [1.5, 1])})` }}>
        <Pildora tono="negro" style={{ fontSize: 48, padding: "12px 40px", fontFamily: font.titulo, fontWeight: 700 }}>
          ¿Cuál es tu <span style={{ color: color.naranja }}>aceituna</span>?
        </Pildora>
      </div>
    </div>
  );
};

// B7 · Tres aceitunas con etiqueta
const TresAceitunas: React.FC<P> = ({ start, en }) => {
  const pTit = usePop(en[0], start, "suave");
  const items = ["empaque de más", "suscripción sin usar", "envío urgente"];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
      <T size={70} style={{ opacity: pTit, transform: `translateY(${(1 - pTit) * 30}px)`, textAlign: "center" }}>
        En tu negocio hay <span style={{ color: color.naranja }}>aceitunas</span>
      </T>
      <div style={{ display: "flex", gap: 28 }}>
        {items.map((it, i) => {
          const p = usePop(en[i + 1], start);
          return (
            <div key={it} style={{ width: 296, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 50}px) scale(${interpolate(p, [0, 1], [0.6, 1])})` }}>
              <Aceituna size={190} />
              <div
                style={{
                  background: color.blanco,
                  border: theme.card.border,
                  borderRadius: 22,
                  padding: "14px 18px",
                  textAlign: "center",
                  fontFamily: font.texto,
                  fontWeight: 600,
                  fontSize: 36,
                  lineHeight: 1.15,
                  color: color.negro,
                  minHeight: 100,
                  width: "100%",
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {it}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// B10 (plan B) · Chiquitas una por una… enormes al año
const ChiquitasEnormes: React.FC<P> = ({ start, en }) => {
  const pGrande = usePop(en[4], start, "golpe");
  const n = 4;
  return (
    <div style={{ width: 960, height: 560, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", display: "flex", gap: 40, alignItems: "center", opacity: 1 - pGrande }}>
        {Array.from({ length: n }).map((_, i) => {
          const p = usePop(en[i], start);
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${p}) translateX(${pGrande * (1.5 - i) * 120}px)` }}>
              <Aceituna size={120} />
              <Txt size={34} c={color.gris}>{pesos(6)}</Txt>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: Math.min(1, pGrande * 1.4), transform: `scale(${interpolate(pGrande, [0, 1], [0.2, 1])})` }}>
        <Aceituna size={360} />
        <T size={96}>
          <span style={{ color: color.naranja }}>Enormes</span> al año
        </T>
      </div>
    </div>
  );
};

export const ANIMACIONES: Record<string, React.FC<P>> = {
  aceitunaDinero: AceitunaDinero,
  ensalada: Ensalada,
  multiplicacion: Multiplicacion,
  aMano: AMano,
  iaMinutos: IAMinutos,
  listaCostos: ListaCostos,
  tresAceitunas: TresAceitunas,
  chiquitasEnormes: ChiquitasEnormes,
};
