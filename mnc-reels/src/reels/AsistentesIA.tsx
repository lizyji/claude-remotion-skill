// Reel "Asistentes personales de IA" (Grok Bot, Muse, Claude Duet · 6 ingredientes).
// Reglas propias de este pedido (además de INSTRUCCIONES.md):
//  · La grabación ya trae tomas del monitor de Manuel: ahí NO se agregan gráficos ni se achica
//    la pantalla (solo subtítulos y el difuminado obligatorio de OMNA / datos reales).
//  · B-rolls solo en la franja superior: 2.5 de 8 in → 600 px de 1920. Nunca sobre la cara.
//  · Sin zoom a Manuel (sin 100/112 %), sin música, "whoosh" solo 3 veces.
import React from "react";
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "../theme";
import type { Reel as ReelData } from "../reel/types";
import { activo } from "../reel/tiempo";
import { Subtitulos } from "../components/Subtitulos";

const { color, font } = theme;
const FPS = 30;
const R = (p: string) => staticFile(`reels/asistentes-ia/${p}`);

// ── Geometría ────────────────────────────────────────────────────────────────
const PANEL_SOLIDO = 562; // panel verde sólido hasta aquí…
const PANEL_FIN = 606; // …y se funde hasta aquí (≈ 2.5 in de 8 in)
const ZONA = { top: 196, bottom: 560 }; // contenido del panel (debajo de la UI de Instagram)
const BAJA_MANUEL = 60; // Manuel baja 60 px (sin escalar) para que el panel no toque su cabello
const SUB_Y = 1492; // subtítulos sobre el pecho / la base del monitor, nunca sobre la cara

// Tramos donde se ve la cara de Manuel (frames del video recortado, por detección de escena)
const CARA: [number, number][] = [
  [132, 463],
  [750, 847],
  [1037, 1339],
  [1654, 1782],
  // El cierre (89.07–93.5 s) va sin panel: solo Manuel hablando.
];
const FIN_VOZ = 93.5; // fin del video de Manuel
const CIERRE: [number, number] = [93.5, 93.5]; // sin tarjeta final: termina con Manuel hablando
// "Ponle pausa": la pantalla de ideas se queda QUIETA (cuadro más nítido) 3.4 s
const PAUSA: [number, number] = [77.4, 80.8];

const enCara = (f: number) => CARA.some(([a, b]) => f >= a && f < b);

// ── Difuminado obligatorio sobre las tomas del monitor ──────────────────────
// [t, x, y, w, h] en px del lienzo; se interpola entre claves.
type Clave = [number, number, number, number, number];
const BLURS: { de: number; a: number; claves: Clave[] }[] = [
  // Lista de bots: "Prospección OMNA" y demás nombres (OMNA no puede salir)
  { de: 28.23, a: 30.0, claves: [[28.23, 310, 470, 330, 400], [28.7, 290, 480, 320, 380], [29.2, 290, 480, 340, 380], [29.7, 170, 420, 350, 420], [30.0, 170, 420, 350, 420]] },
  // Chat del "Jefe comercial": teléfonos, correos y empresas reales
  { de: 29.95, a: 31.6, claves: [[29.95, 40, 250, 1000, 1110], [31.6, 40, 250, 1000, 1110]] },
  { de: 31.55, a: 34.57, claves: [[31.55, 320, 520, 320, 400], [32.2, 310, 480, 360, 400], [32.7, 290, 490, 340, 390], [33.2, 250, 510, 340, 390], [33.7, 250, 480, 340, 400], [34.2, 230, 490, 340, 390], [34.57, 230, 490, 340, 390]] },
  // Bot templates: restos del chat con empresas reales arriba y abajo
  { de: 80.8, a: 83.9, claves: [[80.8, 0, 0, 1080, 230], [83.9, 0, 0, 1080, 230]] },
  { de: 80.8, a: 83.9, claves: [[80.8, 0, 1450, 1080, 240], [83.9, 0, 1450, 1080, 240]] },
];

const interpClave = (claves: Clave[], t: number) => {
  const i = Math.max(0, claves.findIndex((c, k) => t < (claves[k + 1]?.[0] ?? Infinity)));
  const a = claves[i];
  const b = claves[Math.min(i + 1, claves.length - 1)];
  const u = b[0] === a[0] ? 0 : Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  return a.slice(1).map((v, k) => v + (b[k + 1] - v) * u);
};

const Difuminados: React.FC<{ t: number }> = ({ t }) => (
  <>
    {BLURS.filter((b) => t >= b.de && t < b.a).map((b, i) => {
      const [x, y, w, h] = interpClave(b.claves, t);
      return (
        <div
          key={i}
          style={{
            position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 26,
            backdropFilter: "blur(22px)", WebkitBackdropFilter: "blur(22px)",
          }}
        />
      );
    })}
  </>
);

// ── Utilidades de animación ─────────────────────────────────────────────────
const useT = () => useCurrentFrame() / FPS; // segundos dentro del <Sequence>
const usePop = (inicio: number, preset: keyof typeof theme.spring = "golpe") => {
  const frame = useCurrentFrame();
  return spring({ frame: frame - Math.round(inicio * FPS), fps: FPS, config: theme.spring[preset] });
};
const Pop: React.FC<{ en: number; children: React.ReactNode; style?: React.CSSProperties; desde?: number }> = ({
  en, children, style, desde = 30,
}) => {
  const p = usePop(en);
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * desde}px) scale(${0.85 + 0.15 * p})`, ...style }}>
      {children}
    </div>
  );
};
const Abs: React.FC<{ children: React.ReactNode; style: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", ...style }}>{children}</div>
);

const Pill: React.FC<{ children: React.ReactNode; tono?: "negro" | "naranja" | "blanco"; size?: number; style?: React.CSSProperties }> = ({
  children, tono = "negro", size = 30, style,
}) => (
  <span
    style={{
      display: "inline-flex", alignItems: "center", gap: 12,
      background: tono === "blanco" ? color.blanco : tono === "naranja" ? color.naranja : color.negro,
      color: tono === "blanco" ? color.negro : color.blanco,
      border: tono === "blanco" ? `3px solid ${color.negro}` : "none",
      fontFamily: font.texto, fontWeight: 600, fontSize: size, padding: "10px 26px", borderRadius: 999, whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </span>
);

const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; fondo?: string }> = ({ children, style, fondo = color.blanco }) => (
  <div style={{ background: fondo, border: `3px solid ${color.negro}`, borderRadius: 26, boxSizing: "border-box", ...style }}>{children}</div>
);

const Fuente: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: font.texto, fontSize: 22, color: color.gris, ...style }}>{children}</div>
);

// ── B-rolls (cada uno vive en su <Sequence>; los tiempos son absolutos del reel) ──
// Las funciones reciben t0 = inicio del clip para convertir tiempos de palabras.

// T2 · B2 · logos reales en blanco y negro
const B2Logos: React.FC<{ t0: number }> = ({ t0 }) => {
  const marcas = [
    { en: 5.62, logo: "real/grok-logo.svg", h: 78, nombre: "Grok Bot", fuente: "xAI · grok.com" },
    { en: 6.62, logo: "real/muse-logo.svg", h: 96, nombre: "Muse", fuente: "Meta · muse.ai" },
    { en: 8.1, logo: "real/duet-app-icon.svg", h: 104, gris: true /* en color, por pedido */, nombre: "Claude Duet", fuente: "Anthropic · claude.com" },
  ];
  return (
    <>
      <Abs style={{ top: ZONA.top + 6, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Pop en={0.05}><Pill>Asistentes personales de IA</Pill></Pop>
      </Abs>
      <Abs style={{ top: 286, left: 60, right: 60, display: "flex", gap: 30 }}>
        {marcas.map((m) => (
          <Pop key={m.nombre} en={m.en - t0} style={{ flex: 1 }} desde={50}>
            <Card style={{ height: 262, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
              <div style={{ height: 104, display: "flex", alignItems: "center" }}>
                <Img src={R(m.logo)} style={{ height: m.h, filter: "gris" in m ? "none" : "grayscale(1) brightness(0)", borderRadius: 22, border: "gris" in m ? `2px solid ${color.negro}` : "none" }} />
              </div>
              <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 40, color: color.negro }}>{m.nombre}</div>
              <Fuente>{m.fuente}</Fuente>
            </Card>
          </Pop>
        ))}
      </Abs>
    </>
  );
};

// T2 · B3 · ¿En qué es diferente a un chat normal?
const B3Pregunta: React.FC<{ t0: number }> = ({ t0 }) => {
  const q = usePop(11.62 - t0);
  return (
    <Abs style={{ top: ZONA.top, height: ZONA.bottom - ZONA.top, left: 60, right: 60, display: "flex", alignItems: "center", justifyContent: "center", gap: 36 }}>
      <Pop en={0.05}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 70, lineHeight: 1.08, color: color.negro }}>
          ¿En qué es diferente
          <br />a un <span style={{ background: color.blanco, border: `3px solid ${color.negro}`, borderRadius: 18, padding: "0 16px" }}>chat normal</span>?
        </div>
      </Pop>
      <div
        style={{
          fontFamily: font.titulo, fontWeight: 700, fontSize: 250, lineHeight: 1, color: color.naranja,
          transform: `scale(${0.4 + 0.6 * q}) rotate(${(1 - q) * -25}deg)`, opacity: Math.min(1, q * 2),
        }}
      >
        ?
      </div>
    </Abs>
  );
};

// T2 · B3b · "te explico qué es y por qué te podría aportar valor" (b-roll de stock, Pexels)
const B3Valor: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useT();
  return (
    <>
      <OffthreadVideo
        src={R("real/pexels-5983649-hombre-celular.mp4")} muted startFrom={30}
        style={{ position: "absolute", top: 0, left: 0, width: 1080, height: PANEL_FIN, objectFit: "cover", objectPosition: "50% 30%", transform: `scale(${1.02 + t * 0.01})` }}
      />
      <Abs style={{ top: 300, left: 60, display: "flex", flexDirection: "column", gap: 18 }}>
        <Pop en={13.38 - t0}><Pill tono="blanco" size={36}><b style={{ color: color.naranja }}>1</b> Qué es</Pill></Pop>
        <Pop en={14.9 - t0}><Pill tono="blanco" size={36}><b style={{ color: color.naranja }}>2</b> Por qué te aporta valor</Pill></Pop>
      </Abs>
      <Abs style={{ top: 520, right: 40 }}>
        <Pill tono="blanco" size={20} style={{ padding: "6px 16px", border: "none" }}>Video: Pexels</Pill>
      </Abs>
    </>
  );
};

// T3 · B7 · te contacta si tiene una duda o cuando ya acabó (b-roll de stock, Pexels)
const Notif: React.FC<{ texto: string; check?: boolean }> = ({ texto, check }) => (
  <Card style={{ width: 470, padding: "18px 24px", display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ width: 62, height: 62, borderRadius: 18, background: check ? color.naranja : color.negro, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {check ? (
        <svg width="36" height="36" viewBox="0 0 36 36"><path d="M8 19 L15 26 L29 11" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      ) : (
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 40, color: color.blanco }}>?</span>
      )}
    </div>
    <div>
      <div style={{ fontFamily: font.texto, fontSize: 22, color: color.gris }}>Tu asistente · ahora</div>
      <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: 36, color: color.negro, lineHeight: 1.1 }}>{texto}</div>
    </div>
  </Card>
);
const B7Contacta: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useT();
  return (
    <>
      <OffthreadVideo
        src={R("real/pexels-7279035-mensaje-celular.mp4")} muted startFrom={120}
        style={{ position: "absolute", top: 0, left: 0, width: 1080, height: PANEL_FIN, objectFit: "cover", objectPosition: "50% 78%", transform: `scale(${1.0 + t * 0.012})` }}
      />
      <Abs style={{ top: 232, right: 30, display: "flex", flexDirection: "column", gap: 16 }}>
        <Pop en={26.25 - t0} desde={-30}><Notif texto="Tengo una duda" /></Pop>
        <Pop en={27.0 - t0} desde={-30}><Notif texto="Ya terminé" check /></Pop>
      </Abs>
      <Abs style={{ top: 520, left: 40 }}>
        <Pill tono="blanco" size={20} style={{ padding: "6px 16px", border: "none" }}>Video: Pexels</Pill>
      </Abs>
    </>
  );
};

// T4 · B10 · jerarquía: jefe → especialistas que se hablan entre sí
const Corona: React.FC = () => (
  <svg width="46" height="40" viewBox="0 0 46 40">
    <path d="M4 34 L8 10 L18 22 L23 6 L28 22 L38 10 L42 34 Z" fill={color.naranja} stroke={color.negro} strokeWidth="3" strokeLinejoin="round" />
  </svg>
);
const Bot: React.FC<{ c?: string }> = ({ c = color.negro }) => (
  <svg width="40" height="40" viewBox="0 0 40 40">
    <rect x="5" y="9" width="30" height="24" rx="8" fill="none" stroke={c} strokeWidth="3.5" />
    <circle cx="15" cy="21" r="3" fill={c} /><circle cx="25" cy="21" r="3" fill={c} />
    <path d="M20 9 V3" stroke={c} strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);
const B10Equipo: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useT() + t0;
  const lineas = usePop(38.1 - t0, "suave");
  const esp = ["Ventas", "Correo", "Agenda"];
  const xs = [60, 400, 740];
  const charla = t >= 39.35;
  return (
    <>
      <Abs style={{ top: ZONA.top + 4, left: 60, right: 60, display: "flex", justifyContent: "center", gap: 18 }}>
        <Pop en={0.05}><Pill>Agentes de IA</Pill></Pop>
        <Pop en={36.05 - t0}><Pill tono="naranja">con jerarquía</Pill></Pop>
      </Abs>
      {/* Conectores jefe → especialistas */}
      <svg width={1080} height={600} style={{ position: "absolute", top: 0, left: 0 }}>
        {xs.map((x, i) => {
          const x2 = x + 140;
          return (
            <path key={i} d={`M540 372 C540 410, ${x2} 400, ${x2} 448`} fill="none" stroke={color.negro} strokeWidth="4"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lineas} opacity={lineas > 0.01 ? 1 : 0} />
          );
        })}
        {/* Mensajes entre especialistas */}
        {charla ? [0, 1].map((i) => {
          const u = ((t - 39.35) * 0.9 + i * 0.5) % 1;
          const xa = xs[i] + 280, xb = xs[i + 1];
          return (
            <g key={i}>
              <line x1={xa} y1={490} x2={xb} y2={490} stroke={color.negro} strokeWidth="3" strokeDasharray="6 8" />
              <circle cx={xa + (xb - xa) * (i === 0 ? u : 1 - u)} cy={490} r={9} fill={color.naranja} stroke={color.negro} strokeWidth="2.5" />
            </g>
          );
        }) : null}
      </svg>
      <Abs style={{ top: 282, left: 380, width: 320 }}>
        <Pop en={37.35 - t0}>
          <Card fondo={color.negro} style={{ height: 90, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <Corona />
            <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 44, color: color.blanco }}>Jefe</span>
          </Card>
        </Pop>
      </Abs>
      {esp.map((e, i) => (
        <Abs key={e} style={{ top: 448, left: xs[i], width: 280 }}>
          <Pop en={38.15 - t0 + i * 0.12}>
            <Card style={{ height: 84, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <Bot />
              <div style={{ lineHeight: 1.05 }}>
                <div style={{ fontFamily: font.texto, fontSize: 20, color: color.gris }}>Especialista</div>
                <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: 30, color: color.negro }}>{e}</div>
              </div>
            </Card>
          </Pop>
        </Abs>
      ))}
    </>
  );
};

// T4 · B10b · "Tú solo miras, si quieres"
const B10Ojo: React.FC<{ t0: number }> = ({ t0 }) => {
  const frame = useCurrentFrame();
  const p = usePop(0.05);
  const parpadeo = frame % 54 < 4 ? 0.15 : 1;
  const mira = Math.sin(frame / 14) * 14;
  return (
    <Abs style={{ top: ZONA.top, height: ZONA.bottom - ZONA.top, left: 60, right: 60, display: "flex", alignItems: "center", justifyContent: "center", gap: 48 }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * p})`, opacity: p }}>
        <svg width="260" height="170" viewBox="0 0 260 170">
          <g transform={`translate(130 85) scale(1 ${parpadeo}) translate(-130 -85)`}>
            <path d="M10 85 Q130 -30 250 85 Q130 200 10 85 Z" fill={color.blanco} stroke={color.negro} strokeWidth="7" strokeLinejoin="round" />
            <circle cx={130 + mira} cy="85" r="40" fill={color.naranja} stroke={color.negro} strokeWidth="6" />
            <circle cx={130 + mira} cy="85" r="15" fill={color.negro} />
          </g>
        </svg>
      </div>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 66, lineHeight: 1.08, color: color.negro }}>
        <Pop en={0.1}>Tú solo miras,</Pop>
        <Pop en={43.4 - t0}><span style={{ color: color.naranja }}>si quieres.</span></Pop>
      </div>
    </Abs>
  );
};

// T5 · B13 · Skills = prompts que se guardan para siempre → resultado similar
const Prompt: React.FC<{ rot: number }> = ({ rot }) => (
  <Card style={{ width: 200, height: 130, padding: "18px 20px", transform: `rotate(${rot}deg)` }}>
    <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: 24, color: color.negro, marginBottom: 10 }}>Prompt</div>
    {[150, 120, 140].map((w, i) => (
      <div key={i} style={{ width: w, height: 10, borderRadius: 5, background: i === 1 ? color.naranja : "#C9CFC9", marginBottom: 10 }} />
    ))}
  </Card>
);
const Flecha: React.FC<{ p: number }> = ({ p }) => (
  <svg width="70" height="40" viewBox="0 0 70 40" style={{ opacity: p }}>
    <path d="M4 20 H58 M44 8 L60 20 L44 32" fill="none" stroke={color.negro} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>
);
const B13Skills: React.FC<{ t0: number }> = ({ t0 }) => {
  const f1 = usePop(56.3 - t0, "suave");
  const f2 = usePop(58.1 - t0, "suave");
  return (
    <>
      <Abs style={{ top: ZONA.top + 4, left: 60, right: 60, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <Pop en={0.05}><Pill tono="naranja" size={34}>3 · Skills</Pill></Pop>
        <Pop en={55.6 - t0}><span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 40, color: color.negro }}>= prompts que se guardan</span></Pop>
      </Abs>
      <Abs style={{ top: 300, left: 40, right: 40, height: 230, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
        {/* Pila de prompts */}
        <div style={{ position: "relative", width: 240, height: 200 }}>
          {[-7, 4, -1].map((r, i) => (
            <div key={i} style={{ position: "absolute", left: 10 + i * 8, top: 22 + i * 8 }}>
              <Pop en={55.65 - t0 + i * 0.12}><Prompt rot={r} /></Pop>
            </div>
          ))}
        </div>
        <Flecha p={f1} />
        <Pop en={56.35 - t0}>
          <Card fondo={color.negro} style={{ width: 220, height: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <svg width="90" height="70" viewBox="0 0 90 70">
              <path d="M6 14 Q6 6 14 6 H34 L42 15 H76 Q84 15 84 23 V60 Q84 66 76 66 H14 Q6 66 6 58 Z" fill="none" stroke={color.blanco} strokeWidth="5" strokeLinejoin="round" />
            </svg>
            <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: 28, color: color.blanco }}>Guardados</div>
            <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 30, color: color.naranja }}>para siempre</div>
          </Card>
        </Pop>
        <Flecha p={f2} />
        <Pop en={58.2 - t0}>
          <Card style={{ width: 290, height: 200, padding: "20px 22px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 12 }}>
            <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: 30, color: color.negro, lineHeight: 1.1 }}>Resultado muy similar</div>
            <div style={{ display: "flex", gap: 10 }}>
              {[0, 1, 2].map((i) => (
                <Pop key={i} en={58.45 - t0 + i * 0.14}>
                  <svg width="54" height="54" viewBox="0 0 52 52"><circle cx="26" cy="26" r="23" fill={color.naranja} stroke={color.negro} strokeWidth="2.5" /><path d="M15 27 L23 35 L38 18" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Pop>
              ))}
            </div>
          </Card>
        </Pop>
      </Abs>
    </>
  );
};

// T7 · B19a · resumen de los 6 ingredientes (Integraciones en naranja)
const INGREDIENTES = ["Personalidad y función", "Memoria", "Skills", "Rutinas", "Integraciones", "Permisos"];
const Chip: React.FC<{ n: number; texto: string; ancho: number; alto: number; size: number }> = ({ n, texto, ancho, alto, size }) => {
  const nar = n === 5;
  return (
    <Card fondo={nar ? color.naranja : color.blanco} style={{ width: ancho, height: alto, display: "flex", alignItems: "center", gap: 14, padding: "0 18px" }}>
      <div style={{ width: alto * 0.62, height: alto * 0.62, borderRadius: 14, flexShrink: 0, background: nar ? color.blanco : color.negro, color: nar ? color.naranja : color.blanco, fontFamily: font.titulo, fontWeight: 700, fontSize: size * 1.1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {n}
      </div>
      <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: size, lineHeight: 1.05, color: nar ? color.blanco : color.negro }}>{texto}</div>
    </Card>
  );
};
const B19Resumen: React.FC = () => (
  <>
    <Abs style={{ top: ZONA.top + 2, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <Pop en={0.05}><Pill size={32}>Los 6 ingredientes</Pill></Pop>
    </Abs>
    <Abs style={{ top: 284, left: 45, right: 45, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
      {INGREDIENTES.map((x, i) => (
        <Pop key={x} en={0.25 + i * 0.16}><Chip n={i + 1} texto={x} ancho={318} alto={124} size={25} /></Pop>
      ))}
    </Abs>
  </>
);

// B19 · cierre a pantalla completa: fondo verde claro, texto negro
const Cierre: React.FC = () => (
  <AbsoluteFill style={{ background: color.verde }}>
    <Abs style={{ top: 330, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <Pop en={0.05}><Pill size={36}>Los 6 ingredientes</Pill></Pop>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, marginTop: 10 }}>
        {INGREDIENTES.map((x, i) => (
          <Pop key={x} en={0.1 + i * 0.07}><Chip n={i + 1} texto={x} ancho={455} alto={110} size={32} /></Pop>
        ))}
      </div>
    </Abs>
    <Abs style={{ top: 1080, left: 60, right: 60, textAlign: "center" }}>
      <Pop en={0.55}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 118, lineHeight: 1.02, color: color.negro }}>
          ¿Cuál armarías
          <br />primero<span style={{ color: color.naranja }}>?</span>
        </div>
      </Pop>
    </Abs>
  </AbsoluteFill>
);

// ── Plan de B-rolls (solo en tramos con la cara de Manuel) ───────────────────
const PLAN: { id: string; start: number; end: number; C: React.FC<{ t0: number }> }[] = [
  { id: "T2_B2_logos", start: 4.4, end: 9.32, C: B2Logos },
  { id: "T2_B3_chat-normal", start: 9.32, end: 12.12, C: B3Pregunta },
  { id: "T2_B3b_que-es-y-valor", start: 12.12, end: 15.433, C: B3Valor },
  { id: "T3_B7_te-contacta", start: 25.0, end: 28.233, C: B7Contacta },
  { id: "T4_B10_jefe-especialistas", start: 34.567, end: 41.67, C: B10Equipo },
  { id: "T4_B10b_tu-solo-miras", start: 41.67, end: 44.633, C: B10Ojo },
  { id: "T5_B13_skills", start: 55.133, end: 59.4, C: B13Skills },
];

// Efectos: "whoosh" SOLO 3 veces; pops/ticks sutiles en apariciones clave. Sin música.
const SFX: { t: number; s: "whoosh" | "pop" | "click" | "tick"; v?: number }[] = [
  { t: 4.33, s: "whoosh" },
  { t: 5.62, s: "pop" }, { t: 6.62, s: "pop" }, { t: 8.1, s: "pop" },
  { t: 11.62, s: "pop" },
  { t: 26.25, s: "pop" }, { t: 27.0, s: "tick" },
  { t: 34.5, s: "whoosh" },
  { t: 37.35, s: "pop" }, { t: 38.15, s: "click" },
  { t: 58.45, s: "tick" },
  { t: 77.35, s: "whoosh" },
];

// ── Composición ─────────────────────────────────────────────────────────────
export const AsistentesIA: React.FC<{ reel: ReelData }> = ({ reel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = (s: number) => Math.round(s * fps);
  const cara = enCara(frame);
  const enCierre = t >= CIERRE[0];
  const bloque = activo(reel.subs, t);
  const pausa = t >= PAUSA[0] && t < PAUSA[1];

  return (
    <AbsoluteFill style={{ background: color.negro }}>
      {/* Manuel (cara o su monitor) a tamaño real; en tramos de cara baja 60 px, sin escalar */}
      <Sequence durationInFrames={f(FIN_VOZ)}>
        <OffthreadVideo
          src={staticFile(reel.manuel)}
          style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 1920, transform: `translateY(${cara ? BAJA_MANUEL : 0}px)` }}
        />
      </Sequence>

      {/* "Ponle pausa": pantalla de ideas QUIETA y legible */}
      {pausa ? <Img src={R("pausa_ideas.png")} style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 1920 }} /> : null}


      {/* Panel superior (2.5 in) solo mientras se ve la cara */}
      {cara && !enCierre ? (
        <div
          style={{
            position: "absolute", top: 0, left: 0, width: 1080, height: PANEL_FIN, background: color.verde,
            WebkitMaskImage: `linear-gradient(to bottom, #000 ${PANEL_SOLIDO}px, transparent ${PANEL_FIN}px)`,
            maskImage: `linear-gradient(to bottom, #000 ${PANEL_SOLIDO}px, transparent ${PANEL_FIN}px)`,
          }}
        />
      ) : null}
      {PLAN.map(({ id, start, end, C }) => (
        <Sequence key={id} from={f(start)} durationInFrames={f(end) - f(start)} layout="none">
          <div
            style={{
              position: "absolute", top: 0, left: 0, width: 1080, height: PANEL_FIN, overflow: "hidden",
              WebkitMaskImage: `linear-gradient(to bottom, #000 ${PANEL_SOLIDO}px, transparent ${PANEL_FIN}px)`,
              maskImage: `linear-gradient(to bottom, #000 ${PANEL_SOLIDO}px, transparent ${PANEL_FIN}px)`,
            }}
          >
            <C t0={start} />
          </div>
        </Sequence>
      ))}

      {/* Subtítulos (siguen el audio); ocultos en el cierre */}
      {bloque && !enCierre ? <Subtitulos bloque={bloque} t={t} y={SUB_Y} /> : null}

      {SFX.map((s, i) => (
        <Sequence key={i} from={f(s.t)} durationInFrames={f(1.2)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v ?? (s.s === "whoosh" ? 0.32 : 0.35)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const ASISTENTES_DURACION = CIERRE[1];
export const ASISTENTES_PLAN = PLAN.map(({ id, start, end }) => ({ id, start, end }));
