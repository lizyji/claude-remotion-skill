// Reel "Claude Duet ya está en México" (dic 2026).
// Composición propia porque las notas del pedido cambian el layout base:
//   · Manuel a cuadro completo, SIN zoom (no se alterna 100/112 %) y sin taparle la cara.
//   · B-rolls y gráficos SOLO en la franja superior (2.5 de 8 in → y 0–600).
//   · Cuando Manuel muestra su pantalla (grabada en la toma), no hay panel ni gráficos.
//   · Whoosh solo 3 veces; sin música.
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
import { activo } from "../reel/tiempo";
import { Subtitulos } from "../components/Subtitulos";
import { Check, Pildora, Tarjeta } from "../components/Base";

const { color, font } = theme;

// ---------- geometría de este reel ----------
export const PANEL_H = 600; // 2.5 in de 8 in
const SOLIDO = 560; // el panel es sólido hasta aquí y se funde hasta PANEL_H
const TOP = 205; // debajo de la UI de Instagram
const FUENTE_Y = 528;
const SUB_Y = 1515; // subtítulos debajo de la barbilla (la cara va de ~y 600 a ~y 1440)
const LOGOS = "reels/claude-duet/logos";

// Tramos (s, video recortado) donde Manuel muestra su pantalla: se respetan sin gráficos.
export const PANTALLAS: [number, number][] = [
  [5.133, 8.1],
  [30.7, 40.933],
];
export const CIERRE = { start: 48.16, end: 49.9 }; // tarjeta final a pantalla completa
const WHOOSH = [8.1, 30.7, 48.16]; // solo 3 en todo el video

type Clip = { id: string; nombre: string; start: number; end: number; C: React.FC<{ s: number }> };

// ---------- piezas ----------
const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, t: frame / fps };
};

// Entrada con resorte a los `at` segundos del clip
const useIn = (at: number, preset: keyof typeof theme.spring = "suave") => {
  const { frame, fps } = useT();
  return spring({ frame: frame - Math.round(at * fps), fps, config: theme.spring[preset] });
};

const Sube: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; golpe?: boolean }> = ({
  at,
  children,
  style,
  golpe,
}) => {
  const p = useIn(at, golpe ? "golpe" : "suave");
  return (
    <div
      style={{
        opacity: Math.min(1, p * 1.4),
        transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px) scale(${interpolate(p, [0, 1], [golpe ? 0.5 : 0.9, 1])})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Titulo: React.FC<{ children: React.ReactNode; size?: number; c?: string; style?: React.CSSProperties }> = ({
  children,
  size = 64,
  c = color.negro,
  style,
}) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: c, letterSpacing: -1, ...style }}>
    {children}
  </div>
);

const Texto: React.FC<{ children: React.ReactNode; size?: number; c?: string; peso?: number; style?: React.CSSProperties }> = ({
  children,
  size = 32,
  c = color.negro,
  peso = 600,
  style,
}) => <div style={{ fontFamily: font.texto, fontWeight: peso, fontSize: size, lineHeight: 1.2, color: c, ...style }}>{children}</div>;

// Logo oficial en blanco y negro (el guion lo pide así), sin redibujar.
const Logo: React.FC<{ src: string; size: number; style?: React.CSSProperties }> = ({ src, size, style }) => (
  <Img
    src={staticFile(`${LOGOS}/${src}`)}
    style={{ width: size, height: size, objectFit: "contain", filter: "grayscale(1) contrast(1.15)", ...style }}
  />
);

const LogoCard: React.FC<{ src: string; nombre: string; de?: string; at: number; size?: number; activa?: boolean; tenue?: boolean }> = ({
  src,
  nombre,
  de,
  at,
  size = 96,
  activa,
  tenue,
}) => {
  const p = useIn(at, "golpe");
  return (
    <div
      style={{
        opacity: Math.min(1, p * 1.5) * (tenue ? 0.55 : 1),
        transform: `scale(${interpolate(p, [0, 1], [0.4, 1])})`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div
        style={{
          background: color.blanco,
          border: `${activa ? 5 : 3}px solid ${activa ? color.naranja : color.negro}`,
          borderRadius: 26,
          padding: 16,
          display: "flex",
        }}
      >
        <Logo src={src} size={size} />
      </div>
      <Texto size={28} peso={800} style={{ fontFamily: font.titulo, fontWeight: 700 }}>
        {nombre}
      </Texto>
      {de ? (
        <Texto size={22} c={color.gris} peso={400} style={{ marginTop: -8 }}>
          {de}
        </Texto>
      ) : null}
    </div>
  );
};

const Fuente: React.FC<{ texto: string }> = ({ texto }) => (
  <div
    style={{
      position: "absolute",
      top: FUENTE_Y,
      left: 40,
      right: 40,
      textAlign: "center",
      fontFamily: font.texto,
      fontSize: 22,
      color: color.gris,
    }}
  >
    {texto}
  </div>
);

// Área útil del panel
const Area: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      position: "absolute",
      top: TOP,
      left: 50,
      right: 50,
      height: FUENTE_Y - TOP - 12,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      ...style,
    }}
  >
    {children}
  </div>
);

// Íconos de línea negra con acento naranja
const Campana: React.FC<{ size: number; on: number }> = ({ size, on }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 14 C33 14 26 28 26 42 L26 60 L18 70 L82 70 L74 60 L74 42 C74 28 67 14 50 14 Z" fill={color.blanco} stroke={color.negro} strokeWidth="5" strokeLinejoin="round" />
    <path d="M40 76 Q50 88 60 76" fill="none" stroke={color.negro} strokeWidth="5" strokeLinecap="round" />
    <circle cx="74" cy="24" r={11 * on} fill={color.naranja} stroke={color.negro} strokeWidth={on > 0 ? 3 : 0} />
  </svg>
);
const Laptop: React.FC<{ size: number; cierre: number }> = ({ size, cierre }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 120 96">
    <g style={{ transformOrigin: "60px 74px", transform: `scaleY(${1 - cierre * 0.8})` }}>
      <rect x="18" y="14" width="84" height="60" rx="6" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
      <rect x="28" y="24" width="64" height="40" rx="3" fill={color.verde} />
    </g>
    <path d="M6 74 L114 74 L106 86 L14 86 Z" fill={color.blanco} stroke={color.negro} strokeWidth="5" strokeLinejoin="round" />
  </svg>
);
const BotonAprobar: React.FC<{ p: number; w?: number }> = ({ p, w = 250 }) => (
  <div
    style={{
      width: w,
      height: 76,
      borderRadius: 999,
      background: p > 0.5 ? color.naranja : color.negro,
      color: color.blanco,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      fontFamily: font.texto,
      fontWeight: 800,
      fontSize: 32,
      transform: `scale(${1 - 0.08 * Math.sin(Math.min(1, p) * Math.PI)})`,
    }}
  >
    {p > 0.5 ? <Check size={40} p={1} /> : null}
    {p > 0.5 ? "Aprobado" : "Aprobar"}
  </div>
);
const Icono: React.FC<{ tipo: "campana" | "check" | "laptop" | "aprobar"; size: number }> = ({ tipo, size }) =>
  tipo === "campana" ? (
    <Campana size={size} on={1} />
  ) : tipo === "laptop" ? (
    <Laptop size={size} cierre={0} />
  ) : tipo === "check" ? (
    <Check size={size * 0.8} p={1} />
  ) : (
    <div style={{ width: size * 1.1, height: size * 0.5, borderRadius: 999, background: color.naranja, border: theme.card.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={size * 0.36} height={size * 0.36} viewBox="0 0 52 52">
        <path d="M12 27 L22 37 L40 16" fill="none" stroke={color.blanco} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );

const Tarea: React.FC<{ texto: string; at: number; checkAt: number }> = ({ texto, at, checkAt }) => {
  const p = useIn(at);
  const c = useIn(checkAt, "golpe");
  return (
    <div
      style={{
        opacity: p,
        transform: `translateX(${interpolate(p, [0, 1], [40, 0])}px)`,
        display: "flex",
        alignItems: "center",
        gap: 16,
        background: color.blanco,
        border: theme.card.border,
        borderRadius: 18,
        padding: "10px 22px",
      }}
    >
      {c > 0.02 ? (
        <Check size={42} p={Math.min(1, c)} />
      ) : (
        <div style={{ width: 42, height: 42, borderRadius: 999, border: `3px solid ${color.negro}`, boxSizing: "border-box" }} />
      )}
      <Texto size={30} style={{ textDecoration: c > 0.6 ? "line-through" : "none", color: c > 0.6 ? color.gris : color.negro }}>
        {texto}
      </Texto>
    </div>
  );
};

// ---------- B-rolls (tiempos `s` = inicio del clip, en s del reel) ----------
const B1: React.FC<{ s: number }> = () => (
  <Area style={{ flexDirection: "column", gap: 4 }}>
    <Sube at={0}>
      <Titulo size={56}>Si ya pagas Claude</Titulo>
    </Sube>
    <Sube at={0.25} golpe>
      <Titulo size={170} c={color.naranja} style={{ letterSpacing: -4 }}>
        $0 extra
      </Titulo>
    </Sube>
  </Area>
);

const B2: React.FC<{ s: number }> = ({ s }) => {
  const sello = useIn(3.0 - s + 0.0, "golpe");
  return (
    <>
      <Area style={{ gap: 40 }}>
        <Sube at={0} golpe>
          <Logo src="claude_duet.svg" size={250} />
        </Sube>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-start" }}>
          <Sube at={0.15}>
            <Titulo size={76}>Claude Duet</Titulo>
          </Sube>
          <div
            style={{
              opacity: Math.min(1, sello * 1.5),
              transform: `scale(${interpolate(sello, [0, 1], [1.8, 1])}) rotate(-5deg)`,
              transformOrigin: "left center",
            }}
          >
            <Pildora style={{ fontSize: 44, fontFamily: font.titulo, fontWeight: 700, padding: "12px 34px", border: theme.card.border }}>
              Ya en México
            </Pildora>
          </div>
          <Sube at={3.6 - s}>
            <Texto size={23} peso={600} c={color.gris} style={{ maxWidth: 520 }}>
              Incluido en Pro, Max, Ultra y Team · usa los límites de tu plan
            </Texto>
          </Sube>
        </div>
      </Area>
      <Fuente texto="Fuente: Anthropic, 10 dic 2026 · claude.com" />
    </>
  );
};

const B3a: React.FC<{ s: number }> = () => (
  <Area style={{ flexDirection: "column", gap: 22 }}>
    <Sube at={0}>
      <Pildora tono="negro">En 10 segundos</Pildora>
    </Sube>
    <Sube at={0.2} golpe>
      <Titulo size={88}>
        ¿Qué es <span style={{ color: color.naranja }}>Claude Duet</span>?
      </Titulo>
    </Sube>
  </Area>
);

const B3: React.FC<{ s: number }> = ({ s }) => (
  <>
    <Area style={{ flexDirection: "column", gap: 22 }}>
      <Sube at={0}>
        <Titulo size={50}>
          La respuesta de <span style={{ color: color.naranja }}>Anthropic</span> a…
        </Titulo>
      </Sube>
      <div style={{ display: "flex", gap: 54, alignItems: "flex-start" }}>
        <LogoCard src="grok.png" nombre="Grok Bot" de="xAI" at={12.53 - s} />
        <LogoCard src="meta.svg" nombre="Muse" de="Meta" at={13.29 - s} />
        <LogoCard src="openai.svg" nombre="dots" de="OpenAI" at={13.71 - s} />
      </div>
    </Area>
    <Fuente texto="Logos: grok.com · about.fb.com · openai.com" />
  </>
);

const B4: React.FC<{ s: number }> = ({ s }) => {
  const pill = useIn(17.95 - s, "golpe");
  return (
    <>
      <Area style={{ flexDirection: "column", gap: 18 }}>
        <Sube at={0.6}>
          <Titulo size={46}>
            Asistentes personales <span style={{ color: color.naranja }}>proactivos</span>
          </Titulo>
        </Sube>
        <div style={{ display: "flex", gap: 30, alignItems: "flex-start" }}>
          <LogoCard src="grok.png" nombre="Grok Bot" at={-1} size={70} tenue />
          <LogoCard src="meta.svg" nombre="Muse" at={-1} size={70} tenue />
          <LogoCard src="openai.svg" nombre="dots" at={-1} size={70} tenue />
          <div style={{ position: "relative" }}>
            <LogoCard src="claude_duet.svg" nombre="Claude Duet" at={0.25} size={70} activa />
            <div
              style={{
                position: "absolute",
                top: -26,
                left: "50%",
                transform: `translateX(-50%) scale(${pill}) rotate(4deg)`,
                whiteSpace: "nowrap",
              }}
            >
              <Pildora style={{ fontSize: 22, padding: "6px 16px" }}>La respuesta de Anthropic</Pildora>
            </div>
          </div>
        </div>
      </Area>
      <Fuente texto="Logos oficiales: grok.com · about.fb.com · openai.com · claude.com" />
    </>
  );
};

const Fila: React.FC<{ icono: React.ReactNode; titulo: React.ReactNode; texto: string }> = ({ icono, titulo, texto }) => (
  <Area style={{ gap: 46 }}>
    {icono}
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 560 }}>
      <Sube at={0.1}>
        <Titulo size={80}>{titulo}</Titulo>
      </Sube>
      <Sube at={0.35}>
        <Texto size={34}>{texto}</Texto>
      </Sube>
    </div>
  </Area>
);

const B5: React.FC<{ s: number }> = ({ s }) => {
  const { t } = useT();
  const on = useIn(19.05 - s, "golpe");
  const ring = Math.sin(t * 22) * 14 * Math.max(0, 1 - Math.abs(t - (19.05 - s) - 0.3) * 1.4);
  return (
    <Fila
      icono={
        <Sube at={0} golpe>
          <div style={{ transform: `rotate(${ring}deg)`, transformOrigin: "50% 15%" }}>
            <Campana size={230} on={Math.min(1, on)} />
          </div>
        </Sube>
      }
      titulo={
        <>
          Te <span style={{ color: color.naranja }}>avisa</span>
        </>
      }
      texto="lo que necesita tu atención"
    />
  );
};

const B6: React.FC<{ s: number }> = ({ s }) => (
  <Area style={{ gap: 40 }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <Sube at={0}>
        <Titulo size={66}>
          Completa <span style={{ color: color.naranja }}>tareas</span>
        </Titulo>
      </Sube>
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Tarea texto="Resumir correos" at={0.05} checkAt={21.4 - s} />
      <Tarea texto="Agendar reunión" at={0.15} checkAt={21.85 - s} />
      <Tarea texto="Preparar propuesta" at={0.25} checkAt={22.3 - s} />
    </div>
  </Area>
);

const B7: React.FC<{ s: number }> = ({ s }) => {
  const cierre = useIn(23.6 - s);
  return (
    <Area style={{ gap: 40 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <Laptop size={250} cierre={Math.min(1, cierre)} />
        <Sube at={0}>
          <Titulo size={66}>
            Trabaja <span style={{ color: color.naranja }}>sin ti</span>
          </Titulo>
        </Sube>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Tarea texto="Investigar" at={24.0 - s} checkAt={24.4 - s} />
        <Tarea texto="Redactar borrador" at={24.3 - s} checkAt={24.8 - s} />
      </div>
    </Area>
  );
};

const B8: React.FC<{ s: number }> = ({ s }) => {
  const { t } = useT();
  const tap = interpolate(t, [27.3 - s, 27.6 - s], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Area style={{ gap: 40 }}>
      <Sube at={0} golpe>
        <Tarjeta style={{ padding: "26px 30px", display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
          <Texto size={28} c={color.gris}>
            ¿Lo hago?
          </Texto>
          <BotonAprobar p={tap} />
        </Tarjeta>
      </Sube>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 470 }}>
        <Sube at={0.15}>
          <Titulo size={66}>
            Te <span style={{ color: color.naranja }}>consulta</span>
          </Titulo>
        </Sube>
        <Sube at={0.35}>
          <Texto size={34}>lo importante antes de actuar</Texto>
        </Sube>
      </div>
    </Area>
  );
};

const B8b: React.FC<{ s: number }> = () => {
  const items: { tipo: "campana" | "check" | "laptop" | "aprobar"; label: string }[] = [
    { tipo: "campana", label: "Te avisa" },
    { tipo: "check", label: "Hace tareas" },
    { tipo: "laptop", label: "Trabaja sin ti" },
    { tipo: "aprobar", label: "Te consulta" },
  ];
  return (
    <Area style={{ flexDirection: "column", gap: 22 }}>
      <div style={{ display: "flex", gap: 34, alignItems: "flex-end" }}>
        {items.map((it, i) => (
          <Sube key={i} at={0.05 + i * 0.22} golpe style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 200 }}>
            <div style={{ height: 120, display: "flex", alignItems: "center" }}>
              <Icono tipo={it.tipo} size={110} />
            </div>
            <Texto size={26} peso={800} style={{ textAlign: "center" }}>
              {it.label}
            </Texto>
          </Sube>
        ))}
      </div>
      <Sube at={1.5 - 0} golpe>
        <Titulo size={64}>
          Una <span style={{ color: color.naranja }}>maravilla</span>
        </Titulo>
      </Sube>
    </Area>
  );
};

const B11: React.FC<{ s: number }> = () => (
  <>
  <Fuente texto="Fuente: Anthropic, 10 dic 2026 · claude.com" />
  <Area style={{ flexDirection: "column", gap: 26 }}>
    <div style={{ display: "flex", gap: 70 }}>
      {[
        { l: "Web", i: <Laptop size={150} cierre={0} /> },
        {
          l: "Celular",
          i: (
            <svg width={150} height={120} viewBox="0 0 120 96">
              <rect x="40" y="4" width="40" height="86" rx="9" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
              <circle cx="60" cy="80" r="4" fill={color.naranja} />
            </svg>
          ),
        },
        {
          l: "Mac",
          i: (
            <svg width={150} height={120} viewBox="0 0 120 96">
              <rect x="12" y="6" width="96" height="62" rx="6" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
              <path d="M50 68 L46 86 L74 86 L70 68" fill="none" stroke={color.negro} strokeWidth="5" strokeLinejoin="round" />
              <rect x="22" y="16" width="76" height="42" rx="3" fill={color.verde} />
            </svg>
          ),
        },
      ].map((x, k) => (
        <Sube key={k} at={0.1 + k * 0.4} golpe style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          {x.i}
          <Titulo size={44}>{x.l}</Titulo>
        </Sube>
      ))}
    </div>
  </Area>
  </>
);

const B12: React.FC<{ s: number }> = ({ s }) => {
  const q = useIn(45.74 - s, "golpe");
  return (
    <Area style={{ gap: 36 }}>
      <LogoCard src="grok.png" nombre="Grok Bot" at={42.78 - s} size={130} />
      <Sube at={43.18 - s} golpe>
        <Titulo size={80}>vs.</Titulo>
      </Sube>
      <LogoCard src="claude_duet.svg" nombre="Claude Duet" at={44.96 - s} size={130} />
      <div
        style={{
          fontFamily: font.titulo,
          fontWeight: 700,
          fontSize: 230,
          color: color.naranja,
          WebkitTextStroke: `6px ${color.negro}`,
          paintOrder: "stroke fill",
          marginLeft: -10,
          opacity: Math.min(1, q * 1.5),
          transform: `scale(${interpolate(q, [0, 1], [0.3, 1])}) rotate(${interpolate(q, [0, 1], [-25, 8])}deg)`,
        }}
      >
        ?
      </div>
    </Area>
  );
};

const B13panel: React.FC<{ s: number }> = () => (
  <Area>
    <Sube at={0} golpe>
      <Titulo size={84}>
        Te cuento <span style={{ color: color.naranja }}>cómo me va</span>
      </Titulo>
    </Sube>
  </Area>
);

export const CLIPS: Clip[] = [
  { id: "B1", nombre: "T1_B1_cero_extra", start: 0, end: 2.06, C: B1 },
  { id: "B2", nombre: "T1_B2_duet_ya_en_mexico", start: 2.06, end: 5.133, C: B2 },
  { id: "B3a", nombre: "T2_B3a_que_es", start: 8.1, end: 10.29, C: B3a },
  { id: "B3", nombre: "T2_B3_logos_grok_muse_dots", start: 10.29, end: 15.15, C: B3 },
  { id: "B4", nombre: "T2_B4_llega_claude_duet", start: 15.15, end: 18.49, C: B4 },
  { id: "B5", nombre: "T3_B5_te_avisa", start: 18.49, end: 21.06, C: B5 },
  { id: "B6", nombre: "T3_B6_completa_tareas", start: 21.06, end: 23.15, C: B6 },
  { id: "B7", nombre: "T3_B7_trabaja_sin_ti", start: 23.15, end: 25.4, C: B7 },
  { id: "B8", nombre: "T3_B8_te_consulta", start: 25.4, end: 28.0, C: B8 },
  { id: "B8b", nombre: "T3_B8b_cuatro_iconos", start: 28.0, end: 30.7, C: B8b },
  { id: "B12", nombre: "T5_B12_grok_vs_duet", start: 40.933, end: 46.42, C: B12 },
  { id: "B13", nombre: "T5_B13_te_cuento", start: 46.42, end: CIERRE.start, C: B13panel },
];
// B11 no entra en el video (su tramo es la pantalla de Manuel); se entrega suelto.
export const B11_SUELTO: Clip = { id: "B11", nombre: "T4_B11_web_celular_mac", start: 0, end: 3, C: B11 };

// ---------- capas ----------
const enPantalla = (t: number) => PANTALLAS.some(([a, b]) => t >= a && t < b);

const ClipView: React.FC<{ c: Clip }> = ({ c }) => {
  const { frame, fps } = useT();
  const dur = Math.round((c.end - c.start) * fps);
  const out = interpolate(frame, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <c.C s={c.start} />
    </AbsoluteFill>
  );
};

export const PanelFondo: React.FC<{ opacidad: number }> = ({ opacidad }) => (
  <AbsoluteFill
    style={{
      height: PANEL_H,
      background: color.verde,
      opacity: opacidad,
      WebkitMaskImage: `linear-gradient(to bottom, #000 ${SOLIDO}px, transparent ${PANEL_H}px)`,
      maskImage: `linear-gradient(to bottom, #000 ${SOLIDO}px, transparent ${PANEL_H}px)`,
    }}
  />
);

export const Clips: React.FC<{ clips: Clip[] }> = ({ clips }) => {
  const { fps } = useVideoConfig();
  const f = (x: number) => Math.round(x * fps);
  return (
    <>
      {clips.map((c) => (
        <Sequence key={c.id} from={f(c.start)} durationInFrames={f(c.end) - f(c.start)} layout="none">
          <ClipView c={c} />
        </Sequence>
      ))}
    </>
  );
};

const opacidadPanel = (t: number) => {
  // panel visible fuera de las pantallas de Manuel, con rampas de 0.2 s
  let o = 1;
  for (const [a, b] of [...PANTALLAS, [CIERRE.start, 999] as [number, number]]) {
    if (t >= a && t < b) o = 0;
    else o = Math.min(o, Math.min(1, t < a ? (a - t) / 0.2 : (t - b) / 0.2));
  }
  return Math.max(0, Math.min(1, o));
};

const Cierre: React.FC = () => {
  const p = useIn(0.05, "golpe");
  return (
    <AbsoluteFill style={{ background: color.verde, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: Math.min(1, p * 1.5), textAlign: "center" }}>
        <Titulo size={130} style={{ lineHeight: 1.0 }}>
          Te cuento
          <br />
          cómo me va
        </Titulo>
      </div>
    </AbsoluteFill>
  );
};

const SFX: { t: number; s: string; v?: number }[] = [
  ...WHOOSH.map((t) => ({ t: t - 0.08, s: "whoosh", v: 0.35 })),
  { t: 0.3, s: "pop" },
  { t: 3.0, s: "pop" },
  { t: 12.53, s: "pop" },
  { t: 13.29, s: "pop" },
  { t: 13.71, s: "pop" },
  { t: 15.4, s: "pop" },
  { t: 21.4, s: "tick" },
  { t: 21.85, s: "tick" },
  { t: 22.3, s: "tick" },
  { t: 27.3, s: "click" },
  { t: 45.74, s: "pop" },
];

export const ClaudeDuet: React.FC<{ reel: ReelData }> = ({ reel }) => {
  const { frame, fps } = useT();
  const t = frame / fps;
  const f = (x: number) => Math.round(x * fps);
  const bloque = activo(reel.subs, t);
  return (
    <AbsoluteFill style={{ background: color.negro }}>
      {/* Manuel a cuadro completo, sin zoom */}
      <Sequence from={0} durationInFrames={f(reel.duracion)}>
        <OffthreadVideo src={staticFile(reel.manuel)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      </Sequence>

      {/* Panel superior (y 0–600) solo fuera de las pantallas de Manuel */}
      <PanelFondo opacidad={opacidadPanel(t)} />
      <Clips clips={CLIPS} />

      {/* Subtítulos debajo de la cara; ocultos en el cierre */}
      {bloque && t < CIERRE.start ? <Subtitulos bloque={bloque} t={t} y={SUB_Y} /> : null}

      {/* Cierre a pantalla completa, cuando Manuel ya terminó de hablar */}
      <Sequence from={f(CIERRE.start)}>
        <Cierre />
      </Sequence>

      {SFX.map((x, i) => (
        <Sequence key={i} from={Math.max(0, f(x.t))} durationInFrames={f(1.2)} layout="none">
          <Audio src={staticFile(`sfx/${x.s}.wav`)} volume={x.v ?? 0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// Solo la franja de B-rolls (1080×600), para entregar los clips sueltos
export const ClaudeDuetBRolls: React.FC = () => {
  const { fps } = useVideoConfig();
  const fin = 49.9;
  return (
    <AbsoluteFill style={{ background: color.verde }}>
      <Clips clips={CLIPS} />
      <Sequence from={Math.round(fin * fps)} layout="none">
        <ClipView c={B11_SUELTO} />
      </Sequence>
    </AbsoluteFill>
  );
};
