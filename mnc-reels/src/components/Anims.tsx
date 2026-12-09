// Animaciones a la medida de un reel (B-roll tipo "anim"). Viven en el panel superior
// (960×620, y 200–820) y reciben sus marcas de tiempo en segundos relativos al inicio del clip.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Pildora, Tarjeta } from "./Base";

const { color, font } = theme;

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, t: frame / fps };
};
const pop = (frame: number, fps: number, at: number, preset: keyof typeof theme.spring = "suave") =>
  spring({ frame: frame - Math.round(at * fps), fps, config: theme.spring[preset] });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Ícono del video: aceituna plana en negro con pimiento naranja.
export const Aceituna: React.FC<{ size?: number; style?: React.CSSProperties; sinPimiento?: boolean }> = ({ size = 200, style, sinPimiento }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 200 160" style={style}>
    <g transform="rotate(-18 100 80)">
      <ellipse cx="100" cy="80" rx="82" ry="60" fill={color.negro} />
      <ellipse cx="72" cy="56" rx="22" ry="9" fill={color.gris} transform="rotate(-20 72 56)" />
      {sinPimiento ? null : (
        <ellipse cx="160" cy="80" rx="20" ry="26" fill={color.naranja} />
      )}
    </g>
  </svg>
);

const Titulo: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 60, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: color.negro, textAlign: "center", ...style }}>{children}</div>
);

const formato = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

// B1 · Gancho: logo de American Airlines → una aceituna → "$40,000 al año"
const Gancho: React.FC<{ logo: string; tOliva: number; tCifra: number }> = ({ logo, tOliva, tCifra }) => {
  const { frame, fps, t } = useT();
  const pl = pop(frame, fps, 0);
  const po = pop(frame, fps, tOliva, "golpe");
  const pc = pop(frame, fps, tCifra, "golpe");
  const cuenta = interpolate(t, [tCifra, tCifra + 0.9], [0, 40000], { ...clamp, easing: theme.ease.out });
  const subeOliva = interpolate(pc, [0, 1], [0, 1]);
  return (
    <div style={{ position: "relative", width: 960, height: 620 }}>
      <div style={{ position: "absolute", top: 10, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: pl, transform: `scale(${interpolate(pl, [0, 1], [0.8, 1])})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, background: color.blanco, border: theme.card.border, borderRadius: 999, padding: "16px 36px" }}>
          <Img src={staticFile(logo)} style={{ height: 70 }} />
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 46, color: color.negro }}>American Airlines</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: interpolate(subeOliva, [0, 1], [200, 150]),
          display: "flex",
          justifyContent: "center",
          opacity: po,
          transform: `scale(${interpolate(po, [0, 1], [0.3, 1]) * interpolate(subeOliva, [0, 1], [1, 0.55])}) rotate(${interpolate(po, [0, 1], [-30, 0])}deg)`,
        }}
      >
        <Aceituna size={330} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: pc, transform: `scale(${interpolate(pc, [0, 1], [1.5, 1])})` }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 190, lineHeight: 1, color: color.naranja }}>{formato(cuenta)}</div>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, color: color.negro, marginTop: 6 }}>al año</div>
      </div>
    </div>
  );
};

// B2 · Plan B: tarjeta de texto "American Airlines · años 80"
const Anios80: React.FC<{ logo: string; tCrandall?: number }> = ({ logo }) => {
  const { frame, fps } = useT();
  const a = pop(frame, fps, 0.05);
  const b = pop(frame, fps, 0.45, "golpe");
  return (
    <Tarjeta style={{ width: 900, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, padding: "54px 48px" }}>
      <Img src={staticFile(logo)} style={{ height: 170, opacity: a, transform: `scale(${interpolate(a, [0, 1], [0.7, 1])})` }} />
      <Titulo size={74} style={{ opacity: a }}>American Airlines</Titulo>
      <div style={{ opacity: b, transform: `scale(${interpolate(b, [0, 1], [1.6, 1])})` }}>
        <Pildora style={{ fontSize: 56, padding: "14px 44px", fontFamily: font.titulo, fontWeight: 700 }}>años 80</Pildora>
      </div>
    </Tarjeta>
  );
};

// B2b · Robert Crandall (sin foto: plan B, tarjeta de texto)
const Crandall: React.FC<{ tObsesion: number }> = ({ tObsesion }) => {
  const { frame, fps } = useT();
  const a = pop(frame, fps, 0.05);
  const b = pop(frame, fps, tObsesion, "golpe");
  return (
    <Tarjeta style={{ width: 900, padding: "54px 56px", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <Pildora tono="negro" style={{ opacity: a }}>Dirigía American Airlines</Pildora>
      <Titulo size={96} style={{ opacity: a, transform: `translateY(${interpolate(a, [0, 1], [30, 0])}px)` }}>Robert Crandall</Titulo>
      <div style={{ opacity: b, transform: `scale(${interpolate(b, [0, 1], [0.6, 1])})`, display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 44, color: color.gris }}>Obsesionado con los</span>
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: color.naranja }}>costos</span>
      </div>
    </Tarjeta>
  );
};

// B3 · Ensalada con su lista de ingredientes; la aceituna desaparece
const Ensalada: React.FC<{ items: string[]; tItems: number[]; tQuitar: number }> = ({ items, tItems, tQuitar }) => {
  const { frame, fps, t } = useT();
  const pb = pop(frame, fps, 0);
  const q = pop(frame, fps, tQuitar, "rapido");
  const tacha = interpolate(t, [tQuitar, tQuitar + 0.35], [0, 1], clamp);
  const sale = interpolate(t, [tQuitar + 0.15, tQuitar + 0.8], [0, 1], { ...clamp, easing: theme.ease.inOut });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 36, width: 960, justifyContent: "center" }}>
      {/* Tazón */}
      <div style={{ position: "relative", width: 400, height: 400, opacity: pb, transform: `scale(${interpolate(pb, [0, 1], [0.8, 1])})` }}>
        <svg width={400} height={400} viewBox="0 0 400 400">
          {/* hojas */}
          {[[110, 190, -20], [170, 160, 10], [240, 165, -5], [290, 195, 25], [200, 200, 0], [140, 215, 15], [260, 215, -15]].map(([x, y, r], i) => {
            const pi = pop(frame, fps, 0.1 + i * 0.05);
            return (
              <ellipse key={i} cx={x} cy={y} rx={52 * pi} ry={30 * pi} transform={`rotate(${r} ${x} ${y})`} fill={color.verde} stroke={color.negro} strokeWidth={5} />
            );
          })}
          {/* jitomates */}
          {[[150, 180], [255, 185]].map(([x, y], i) => {
            const pi = pop(frame, fps, (tItems[1] ?? 0.6) + i * 0.1, "golpe");
            return <circle key={i} cx={x} cy={y} r={26 * pi} fill={color.naranja} stroke={color.negro} strokeWidth={5} />;
          })}
          {/* pepino */}
          {[[205, 170], [120, 205]].map(([x, y], i) => {
            const pi = pop(frame, fps, (tItems[2] ?? 0.9) + i * 0.1, "golpe");
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={22 * pi} fill={color.blanco} stroke={color.negro} strokeWidth={5} />
                <circle cx={x} cy={y} r={8 * pi} fill={color.gris} />
              </g>
            );
          })}
          {/* tazón */}
          <path d="M40 210 Q200 230 360 210 Q350 340 200 350 Q50 340 40 210 Z" fill={color.blanco} stroke={color.negro} strokeWidth={8} strokeLinejoin="round" />
          <path d="M150 352 L250 352" stroke={color.negro} strokeWidth={8} strokeLinecap="round" />
        </svg>
        {/* la aceituna */}
        {(() => {
          const pi = pop(frame, fps, tItems[items.length - 1] ?? 1.5, "golpe");
          return (
            <div
              style={{
                position: "absolute",
                left: 200 - 55,
                top: 130 - interpolate(sale, [0, 1], [0, 240]),
                opacity: pi * (1 - sale),
                transform: `scale(${pi * interpolate(sale, [0, 1], [1, 0.4])}) rotate(${interpolate(sale, [0, 1], [0, 140])}deg)`,
              }}
            >
              <Aceituna size={110} />
            </div>
          );
        })()}
      </div>
      {/* Lista de ingredientes */}
      <Tarjeta style={{ width: 470, padding: "34px 38px", opacity: pb }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 38, color: color.negro, marginBottom: 14 }}>Ensalada · 1.ª clase</div>
        {items.map((it, i) => {
          const pi = pop(frame, fps, tItems[i] ?? 0.4 + i * 0.4);
          const esOliva = i === items.length - 1;
          return (
            <div
              key={i}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: 16,
                margin: "12px 0",
                opacity: pi * (esOliva ? interpolate(q, [0, 1], [1, 0.75]) : 1),
                transform: `translateX(${interpolate(pi, [0, 1], [30, 0])}px)`,
              }}
            >
              <div style={{ width: 22, height: 22, borderRadius: 999, background: esOliva ? color.naranja : color.negro }} />
              <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 40, color: esOliva ? color.naranja : color.negro }}>{it}</span>
              {esOliva ? (
                <div style={{ position: "absolute", left: 0, top: "52%", height: 7, width: `${tacha * 100}%`, background: color.negro, borderRadius: 4 }} />
              ) : null}
            </div>
          );
        })}
      </Tarjeta>
    </div>
  );
};

// B4 · 1 aceituna × ensaladas × vuelos × 365 = $40,000
const Multiplicacion: React.FC<{ pasos: { txt: string; t: number }[]; tTotal: number }> = ({ pasos, tTotal }) => {
  const { frame, fps, t } = useT();
  const pt = pop(frame, fps, tTotal, "golpe");
  const cuenta = interpolate(t, [tTotal, tTotal + 0.8], [0, 40000], { ...clamp, easing: theme.ease.out });
  const subir = interpolate(pt, [0, 1], [0, 1]);
  return (
    <div style={{ position: "relative", width: 960, height: 620 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: interpolate(subir, [0, 1], [110, 20]),
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "26px 18px",
          transform: `scale(${interpolate(subir, [0, 1], [1, 0.82])})`,
        }}
      >
        {pasos.map((p, i) => {
          const pi = pop(frame, fps, p.t, "golpe");
          return (
            <React.Fragment key={i}>
              {i > 0 ? (
                <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 80, color: color.naranja, opacity: pi, transform: `scale(${pi})` }}>×</span>
              ) : null}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  background: color.blanco,
                  border: theme.card.border,
                  borderRadius: 26,
                  padding: "18px 30px",
                  opacity: pi,
                  transform: `scale(${interpolate(pi, [0, 1], [0.5, 1])})`,
                }}
              >
                {i === 0 ? <Aceituna size={78} /> : null}
                <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 58, color: color.negro }}>{p.txt}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", opacity: pt, transform: `scale(${interpolate(pt, [0, 1], [1.5, 1])})` }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 170, lineHeight: 1, color: color.naranja }}>= {formato(cuenta)}</div>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: color.negro, marginTop: 8 }}>al año</div>
      </div>
    </div>
  );
};

// B5b / B6 · Lista de costos (ejemplo ilustrativo)
const FILAS: [string, string, boolean][] = [
  ["Renta de oficina", "$18,000", false],
  ["Nómina", "$96,000", false],
  ["Empaque extra por pedido", "$0.80", true],
  ["Software de diseño", "$1,200", false],
  ["Publicidad en redes", "$9,500", false],
  ["Suscripción sin usar", "$29", true],
  ["Contabilidad", "$4,800", false],
  ["Luz e internet", "$2,400", false],
  ["Envío urgente", "$14", true],
  ["Papelería", "$600", false],
  ["Mantenimiento", "$1,900", false],
  ["Capacitación", "$3,000", false],
];
const ListaCostos: React.FC<{ modo: "mano" | "ia" | "pregunta"; tPregunta?: number }> = ({ modo, tPregunta = 1.6 }) => {
  const { frame, fps, t } = useT();
  const filaH = 66;
  const lista = [...FILAS, ...FILAS, ...FILAS];
  // desplazamiento: lento a mano, rápido con IA, quieto (en las 3 filas) al preguntar
  const scroll =
    modo === "mano" ? t * 70 : modo === "ia" ? interpolate(t, [0, 2.4], [0, filaH * 24], { ...clamp, easing: theme.ease.inOut }) : filaH * 2 - 10;
  const lupaFila = Math.floor((t * 70 + 140) / filaH);
  const resalta = modo === "pregunta" ? interpolate(t, [0.25, 0.7], [0, 1], clamp) : modo === "ia" ? interpolate(t, [2.0, 2.5], [0, 1], clamp) : 0;
  const pq = pop(frame, fps, tPregunta, "golpe");
  const etiqueta = modo === "mano" ? "A mano · línea por línea" : modo === "ia" ? "Con IA · en minutos" : null;
  const progreso = modo === "ia" ? interpolate(t, [0.1, 2.3], [0, 1], { ...clamp, easing: theme.ease.inOut }) : 0;
  return (
    <div style={{ position: "relative", width: 960, height: 620 }}>
      <Tarjeta style={{ position: "absolute", left: 60, top: 0, width: 840, height: 560, padding: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "22px 36px", borderBottom: theme.card.border, background: color.blanco, position: "relative", zIndex: 2 }}>
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 36, color: color.negro }}>Mi lista de costos</span>
          <span style={{ fontFamily: font.texto, fontWeight: 400, fontSize: 24, color: color.gris, alignSelf: "center" }}>ejemplo ilustrativo</span>
        </div>
        <div style={{ position: "relative", transform: `translateY(${-scroll}px)` }}>
          {lista.map(([c, v, chico], i) => {
            const on = chico ? resalta : 0;
            const lupa = modo === "mano" && i === lupaFila;
            return (
              <div
                key={i}
                style={{
                  height: filaH,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0 36px",
                  borderBottom: `2px solid ${color.verde}`,
                  background: on > 0 ? `rgba(253,102,35,${0.9 * on})` : lupa ? color.verde : color.blanco,
                }}
              >
                <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 32, color: on > 0.5 ? color.blanco : color.negro }}>{c}</span>
                <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 32, color: on > 0.5 ? color.blanco : color.gris }}>{v}</span>
              </div>
            );
          })}
        </div>
        {modo === "mano" ? (
          // lupa que baja renglón por renglón
          <svg width={110} height={110} viewBox="0 0 110 110" style={{ position: "absolute", right: 40, top: 120 + ((t * 70 + 140) % filaH) * 0 }}>
            <circle cx="45" cy="45" r="30" fill="none" stroke={color.negro} strokeWidth="9" />
            <line x1="67" y1="67" x2="98" y2="98" stroke={color.naranja} strokeWidth="12" strokeLinecap="round" />
          </svg>
        ) : null}
        {modo === "ia" ? (
          <div style={{ position: "absolute", left: 0, bottom: 0, height: 14, width: `${progreso * 100}%`, background: color.naranja }} />
        ) : null}
      </Tarjeta>
      {etiqueta ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", opacity: pop(frame, fps, 0.15) }}>
          <Pildora tono={modo === "ia" ? "naranja" : "negro"} style={{ fontSize: 40, padding: "14px 38px" }}>
            {etiqueta}
          </Pildora>
        </div>
      ) : null}
      {modo === "pregunta" ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", opacity: pq, transform: `scale(${interpolate(pq, [0, 1], [1.5, 1])})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: color.negro, borderRadius: 999, padding: "16px 44px" }}>
            <Aceituna size={70} />
            <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: color.blanco }}>
              ¿Cuál es tu <span style={{ color: color.naranja }}>aceituna</span>?
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
};

// B7 · Tres aceitunas con etiqueta
const TresAceitunas: React.FC<{ etiquetas: string[]; tEtiquetas: number[] }> = ({ etiquetas, tEtiquetas }) => {
  const { frame, fps } = useT();
  const pt = pop(frame, fps, 0);
  return (
    <div style={{ width: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
      <Titulo size={62} style={{ opacity: pt, transform: `translateY(${interpolate(pt, [0, 1], [30, 0])}px)` }}>
        En tu negocio hay <span style={{ color: color.naranja }}>aceitunas</span>
      </Titulo>
      <div style={{ display: "flex", gap: 22, justifyContent: "center", alignItems: "flex-start" }}>
        {etiquetas.map((e, i) => {
          const pi = pop(frame, fps, tEtiquetas[i], "golpe");
          return (
            <div key={i} style={{ width: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: pi, transform: `translateY(${interpolate(pi, [0, 1], [60, 0])}px) scale(${interpolate(pi, [0, 1], [0.5, 1])})` }}>
              <Aceituna size={200} />
              <div style={{ background: color.naranja, color: color.blanco, fontFamily: font.texto, fontWeight: 600, fontSize: 34, lineHeight: 1.15, borderRadius: 26, padding: "12px 20px", textAlign: "center", border: theme.card.border }}>
                {e}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// B10 (plan B) · El prompt para Claude, como tarjeta de cita (no simula la pantalla de Claude)
const PromptClaude: React.FC<{ logo: string; prompt: string }> = ({ logo, prompt }) => {
  const { frame, fps, t } = useT();
  const a = pop(frame, fps, 0.05);
  const n = Math.round(interpolate(t, [0.3, 2.0], [0, prompt.length], clamp));
  return (
    <Tarjeta style={{ width: 920, padding: "44px 50px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 24, opacity: a }}>
        <Img src={staticFile(logo)} style={{ height: 64 }} />
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 44, color: color.negro }}>Pregúntale a Claude</span>
      </div>
      <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 42, lineHeight: 1.3, color: color.negro, minHeight: 280 }}>
        “{prompt.slice(0, n)}
        {n < prompt.length ? <span style={{ color: color.naranja }}>|</span> : "”"}
      </div>
    </Tarjeta>
  );
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ANIMS: Record<string, React.FC<any>> = {
  gancho: Gancho,
  anios80: Anios80,
  crandall: Crandall,
  ensalada: Ensalada,
  multiplicacion: Multiplicacion,
  listaCostos: ListaCostos,
  tresAceitunas: TresAceitunas,
  promptClaude: PromptClaude,
};
