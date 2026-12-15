// Reel "GPT-6.3 Astra" (dic 2026). Composición propia de este video porque el pedido trae reglas
// especiales que no cubre la plantilla general:
//  · Manuel SIN zoom (no hay 100/112 %) y nunca tapado: solo se desplaza hacia abajo, sin escalar.
//  · B-rolls y gráficos SOLO en los 3.5/8 de arriba de la pantalla (0–840 px).
//  · Cuando Manuel muestra su pantalla (0–15.9 s y 58.87–66.3 s) se respeta tal cual: sin gráficos.
//  · Sin música. "Whoosh" solo 3 veces.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../theme";
import type { Reel as ReelData, BloqueSub } from "../../reel/types";

const { color, font } = theme;
const FPS = 30;
export const PANEL_H = 840; // 3.5 in de 8 in → 1920 × 3.5 / 8
const BAJAR = 220; // desplazamiento de Manuel (sin escala) para que el panel no le tape la cabeza
const LOGO = "reels/astra/openai_wordmark.svg"; // logo oficial, sacado de openai.com

// Tramos donde Manuel muestra su pantalla (se respetan sin gráficos)
export const PANTALLAS: [number, number][] = [
  [0, 477 / FPS],
  [1766 / FPS, 1989 / FPS],
];
export const FIN_AUDIO = 69.3;
export const DURACION = 70.8; // + tarjeta final a pantalla completa (sin audio, no tapa a Manuel mientras habla)

export type ClipId = "B1" | "B3" | "B4" | "B5" | "B6" | "B7" | "B8" | "B9" | "B10" | "B11" | "B12" | "B13" | "B15";
export const CLIPS: { id: ClipId; start: number; end: number }[] = [
  { id: "B3", start: 477 / FPS, end: 19.0 },
  { id: "B4", start: 19.0, end: 21.36 },
  { id: "B5", start: 21.36, end: 26.68 },
  { id: "B6", start: 26.68, end: 31.98 },
  { id: "B7", start: 31.98, end: 35.38 },
  { id: "B8", start: 35.38, end: 37.82 },
  { id: "B9", start: 37.82, end: 40.04 },
  { id: "B10", start: 40.04, end: 47.6 },
  { id: "B11", start: 47.6, end: 50.52 },
  { id: "B12", start: 50.52, end: 1766 / FPS },
  { id: "B15", start: 1989 / FPS, end: FIN_AUDIO },
];

const SFX: { t: number; s: "whoosh" | "pop" | "click" | "tick"; v?: number }[] = [
  // whoosh: solo 3, repartidos (entrada del panel, punto 2, cierre)
  { t: 477 / FPS - 0.08, s: "whoosh" },
  { t: 40.04 - 0.08, s: "whoosh" },
  { t: 1989 / FPS - 0.08, s: "whoosh" },
  ...[16.1, 16.6, 17.1, 17.4].map((t) => ({ t, s: "tick" as const, v: 0.3 })),
  { t: 19.84, s: "pop" },
  { t: 20.12, s: "pop" },
  { t: 23.22, s: "pop" },
  { t: 24.5, s: "pop" },
  { t: 25.66, s: "click" },
  { t: 29.3, s: "pop" },
  { t: 33.7, s: "pop" },
  { t: 35.92, s: "pop" },
  { t: 38.6, s: "click" },
  { t: 44.0, s: "pop" },
  { t: 45.6, s: "tick" },
  { t: 47.7, s: "click" },
  { t: 51.12, s: "pop" },
  { t: 56.02, s: "tick" },
  { t: 1989 / FPS + 0.15, s: "pop" },
  { t: FIN_AUDIO + 0.05, s: "pop" },
];

const enPantalla = (t: number) => PANTALLAS.some(([a, b]) => t >= a && t < b);

// ───────────────────────── utilidades de animación ─────────────────────────
// Progreso de resorte desde un instante ABSOLUTO del reel (t0 = inicio del clip)
const useClip = (t0: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = t0 + frame / fps;
  const sp = (abs: number, preset: keyof typeof theme.spring = "suave") =>
    spring({ frame: frame - Math.round((abs - t0) * fps), fps, config: theme.spring[preset] });
  const lin = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { t, sp, lin, frame };
};

const Pop: React.FC<{ p: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ p, children, style, y = 40 }) => (
  <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${interpolate(p, [0, 1], [y, 0])}px) scale(${interpolate(p, [0, 1], [0.86, 1])})`, ...style }}>
    {children}
  </div>
);

const Titulo: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 62, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.08, color: color.negro, textAlign: "center", letterSpacing: -1, ...style }}>
    {children}
  </div>
);

const Pill: React.FC<{ children: React.ReactNode; tono?: "naranja" | "negro" | "gris"; size?: number; style?: React.CSSProperties }> = ({ children, tono = "naranja", size = 34, style }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      background: tono === "naranja" ? color.naranja : tono === "negro" ? color.negro : color.gris,
      color: color.blanco,
      fontFamily: font.texto,
      fontWeight: 600,
      fontSize: size,
      padding: `${size * 0.32}px ${size * 0.85}px`,
      borderRadius: 999,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </span>
);

const Num: React.FC<{ n: number; p: number }> = ({ n, p }) => (
  <div
    style={{
      width: 96,
      height: 96,
      borderRadius: 22,
      background: color.naranja,
      border: theme.card.border,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: font.titulo,
      fontWeight: 700,
      fontSize: 60,
      color: color.blanco,
      flexShrink: 0,
      transform: `scale(${p}) rotate(${interpolate(p, [0, 1], [-10, 0])}deg)`,
    }}
  >
    {n}
  </div>
);

const Card: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties; fondo?: string }> = ({ children, style, fondo = color.blanco }) => (
  <div style={{ background: fondo, border: theme.card.border, borderRadius: theme.card.radius, boxSizing: "border-box", ...style }}>{children}</div>
);

// Texto pequeño abajo del panel ("En Codex y la API", "En planes de pago…")
const Nota: React.FC<{ texto: string; p: number }> = ({ texto, p }) => (
  <div style={{ position: "absolute", top: 722, left: 40, right: 40, textAlign: "center", fontFamily: font.texto, fontSize: 27, fontWeight: 600, color: color.gris, opacity: p }}>
    {texto}
  </div>
);

// Zona de contenido del panel (debajo de la UI de Instagram, arriba de los subtítulos)
const Zona: React.FC<{ children: React.ReactNode; top?: number; style?: React.CSSProperties }> = ({ children, top = 300, style }) => (
  <div style={{ position: "absolute", top, left: 50, right: 50, height: 720 - top, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, ...style }}>
    {children}
  </div>
);

// ───────────────────────── íconos de línea (negro + acento naranja) ─────────────────────────
const SW = 6;
const Ojo: React.FC<{ s?: number }> = ({ s = 120 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M6 50 C24 20 76 20 94 50 C76 80 24 80 6 50 Z" fill={color.blanco} stroke={color.negro} strokeWidth={SW} strokeLinejoin="round" />
    <circle cx="50" cy="50" r="16" fill={color.naranja} stroke={color.negro} strokeWidth={SW} />
    <circle cx="50" cy="50" r="5" fill={color.negro} />
  </svg>
);
const Oido: React.FC<{ s?: number }> = ({ s = 120 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M30 40 C30 18 50 8 64 12 C82 17 86 38 76 52 C70 61 62 62 60 72 C58 84 50 92 40 90 C33 89 29 84 28 78" fill="none" stroke={color.negro} strokeWidth={SW} strokeLinecap="round" />
    <path d="M44 42 C44 32 52 26 60 29 C67 32 68 42 62 48" fill="none" stroke={color.naranja} strokeWidth={SW} strokeLinecap="round" />
    <path d="M86 30 C92 40 92 56 86 66" fill="none" stroke={color.naranja} strokeWidth={5} strokeLinecap="round" />
  </svg>
);
const Play: React.FC<{ s?: number }> = ({ s = 140 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="44" fill={color.naranja} stroke={color.negro} strokeWidth={SW} />
    <path d="M40 31 L70 50 L40 69 Z" fill={color.blanco} stroke={color.negro} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);
const Comentario: React.FC<{ s?: number }> = ({ s = 140 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M14 22 Q14 12 24 12 L76 12 Q86 12 86 22 L86 60 Q86 70 76 70 L42 70 L24 88 L26 70 L24 70 Q14 70 14 60 Z" fill={color.naranja} stroke={color.negro} strokeWidth={SW} strokeLinejoin="round" />
    <circle cx="34" cy="41" r="5" fill={color.blanco} />
    <circle cx="50" cy="41" r="5" fill={color.blanco} />
    <circle cx="66" cy="41" r="5" fill={color.blanco} />
  </svg>
);
const Rayo: React.FC<{ s?: number }> = ({ s = 90 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M58 6 L22 56 L48 56 L40 94 L78 40 L52 40 Z" fill={color.naranja} stroke={color.negro} strokeWidth={SW} strokeLinejoin="round" />
  </svg>
);
const Persona: React.FC<{ s?: number; acento?: boolean }> = ({ s = 110, acento }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx="50" cy="34" r="17" fill={acento ? color.naranja : color.blanco} stroke={color.negro} strokeWidth={SW} />
    <path d="M18 92 C18 66 34 58 50 58 C66 58 82 66 82 92" fill={color.blanco} stroke={color.negro} strokeWidth={SW} strokeLinecap="round" />
  </svg>
);

// Encabezado fijo del panel: logo real de OpenAI + nombre del modelo (Manuel nunca lo dice)
const Encabezado: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ position: "absolute", top: 214, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [-20, 0])}px)` }}>
    <Img src={staticFile(LOGO)} style={{ height: 40 }} />
    <Pill tono="negro" size={28}>
      GPT-6.3 Astra
    </Pill>
  </div>
);

// ───────────────────────── B-rolls ─────────────────────────
// B1 · Gancho (entregable suelto; en el video el gancho es la pantalla real de Manuel)
const B1: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp } = useClip(t0);
  return (
    <Zona top={230}>
      <Pop p={sp(t0)}>
        <Img src={staticFile(LOGO)} style={{ height: 72 }} />
      </Pop>
      <Pop p={sp(t0 + 0.3, "golpe")}>
        <Titulo size={118}>
          GPT-6.3 <span style={{ color: color.naranja }}>Astra</span>
        </Titulo>
      </Pop>
      <Pop p={sp(t0 + 1.4)}>
        <Pill size={38}>Hizo su propio video de lanzamiento</Pill>
      </Pop>
    </Zona>
  );
};

// B3 · Contador "4 cosas que te interesan"
const B3: React.FC<{ t0: number }> = ({ t0 }) => {
  const { t, sp } = useClip(t0);
  const n = t < 16.1 ? 1 : t < 16.6 ? 2 : t < 17.1 ? 3 : 4;
  const golpe = sp([16.1, 16.6, 17.1, 17.4][n - 1] ?? t0, "golpe");
  return (
    <Zona>
      <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 250, lineHeight: 1, color: color.naranja, WebkitTextStroke: `4px ${color.negro}`, transform: `scale(${interpolate(golpe, [0, 1], [1.25, 1])})` }}>
          {n}
        </div>
        <Pop p={sp(t0 + 0.1)}>
          <Titulo size={72} style={{ textAlign: "left" }}>
            cosas que
            <br />
            te interesan
          </Titulo>
        </Pop>
      </div>
    </Zona>
  );
};

// B4 · Punto 1 con íconos de ojo y oído
const B4: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp } = useClip(t0);
  return (
    <Zona>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <Num n={1} p={sp(t0, "golpe")} />
        <Pop p={sp(t0 + 0.1)}>
          <Titulo size={58} style={{ textAlign: "left" }}>
            Ve y escucha
            <br />
            videos de verdad
          </Titulo>
        </Pop>
      </div>
      <div style={{ display: "flex", gap: 60 }}>
        <Pop p={sp(19.84, "golpe")}>
          <Card style={{ padding: 18, display: "flex", alignItems: "center", gap: 10 }}>
            <Ojo s={110} />
            <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 36, paddingRight: 14 }}>ve</span>
          </Card>
        </Pop>
        <Pop p={sp(20.12, "golpe")}>
          <Card style={{ padding: 18, display: "flex", alignItems: "center", gap: 10 }}>
            <Oido s={110} />
            <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 36, paddingRight: 14 }}>escucha</span>
          </Card>
        </Pop>
      </div>
    </Zona>
  );
};

// Fotograma genérico (paisaje simple) para B5/B6
const Foto: React.FC<{ w: number; h: number; gris?: boolean; rot?: number; borde?: string }> = ({ w, h, gris, rot = 0, borde }) => {
  const c = gris ? color.gris : color.negro;
  return (
    <div style={{ width: w, height: h, background: color.blanco, border: `3px solid ${borde ?? c}`, borderRadius: 14, transform: `rotate(${rot}deg)`, overflow: "hidden", position: "relative", opacity: gris ? 0.9 : 1 }}>
      <svg width="100%" height="100%" viewBox="0 0 100 70" preserveAspectRatio="none">
        <circle cx="74" cy="20" r="8" fill={gris ? "#BDBDBD" : color.naranja} />
        <path d="M0 70 L30 34 L52 56 L66 44 L100 70 Z" fill={gris ? "#9A9A9A" : color.negro} />
      </svg>
    </div>
  );
};

// B5 · "Antes": video → subtítulos + 3 fotos sueltas (todo en gris)
const B5: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp, lin } = useClip(t0);
  const flecha = lin(22.4, 22.9);
  return (
    <Zona top={290}>
      <Pop p={sp(t0)}>
        <Pill tono="gris" size={36}>
          Antes
        </Pill>
      </Pop>
      <div style={{ display: "flex", alignItems: "center", gap: 26, height: 220 }}>
        <Pop p={sp(t0 + 0.2)}>
          <div style={{ width: 250, height: 170, background: color.gris, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", border: `3px solid ${color.negro}` }}>
            <svg width="70" height="70" viewBox="0 0 100 100">
              <path d="M34 22 L78 50 L34 78 Z" fill={color.blanco} />
            </svg>
          </div>
        </Pop>
        <svg width="80" height="40" viewBox="0 0 80 40" style={{ opacity: flecha }}>
          <path d={`M4 20 L${4 + 64 * flecha} 20`} stroke={color.gris} strokeWidth="7" strokeLinecap="round" />
          <path d="M56 8 L72 20 L56 32" fill="none" stroke={color.gris} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" opacity={flecha > 0.9 ? 1 : 0} />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 400 }}>
          <Pop p={sp(23.22, "golpe")}>
            <div style={{ background: color.blanco, border: `3px solid ${color.gris}`, borderRadius: 14, padding: "12px 18px", fontFamily: font.texto, fontWeight: 600, fontSize: 28, color: color.gris }}>
              “…solo subtítulos…”
            </div>
          </Pop>
          <div style={{ display: "flex", gap: 14 }}>
            {[24.5, 24.75, 25.0].map((a, i) => (
              <Pop key={i} p={sp(a, "golpe")}>
                <Foto w={118} h={84} gris rot={[-6, 4, -3][i]} />
              </Pop>
            ))}
          </div>
        </div>
      </div>
      <Pop p={sp(25.66)}>
        <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 34, color: color.gris, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 40 }}>✕</span> se pierden detalles
        </div>
      </Pop>
    </Zona>
  );
};

// Onda de audio
const Onda: React.FC<{ frame: number; n?: number; w?: number; h?: number; tono?: string; fase?: number }> = ({ frame, n = 30, w = 860, h = 110, tono = color.naranja, fase = 0 }) => (
  <div style={{ width: w, height: h, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
    {Array.from({ length: n }).map((_, i) => {
      const a = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.9 + frame / 4 + fase) * Math.cos(i * 0.37 - frame / 7));
      return <div key={i} style={{ width: (w / n) * 0.55, height: h * a, background: tono, borderRadius: 99 }} />;
    })}
  </div>
);

// B6 · "Ahora": onda de audio + fotogramas conectados con líneas naranjas, en tiempo real
const B6: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp, lin, frame } = useClip(t0);
  const lineas = lin(29.3, 29.9);
  const xs = [150, 383, 616, 849].map((x) => x - 50);
  const vivo = Math.floor(frame / 12) % 2 === 0;
  return (
    <Zona top={292} style={{ gap: 12 }}>
      <Pop p={sp(t0)}>
        <Pill size={36}>Ahora</Pill>
      </Pop>
      <Pop p={sp(27.86)}>
        <Onda frame={frame} h={90} />
      </Pop>
      <svg width="980" height="40" viewBox="0 0 980 54" preserveAspectRatio="none">
        {xs.map((x, i) => (
          <path key={i} d={`M${x} 0 L${x} ${54 * Math.min(1, Math.max(0, lineas * 4 - i))}`} stroke={color.naranja} strokeWidth="6" strokeLinecap="round" />
        ))}
      </svg>
      <div style={{ display: "flex", gap: 33 }}>
        {[0, 1, 2, 3].map((i) => (
          <Pop key={i} p={sp(28.6 + i * 0.12, "golpe")}>
            <Foto w={196} h={122} borde={color.negro} />
          </Pop>
        ))}
      </div>
      <Pop p={sp(31.0, "golpe")}>
        <Pill tono="negro" size={32}>
          <span style={{ width: 18, height: 18, borderRadius: 99, background: vivo ? color.naranja : color.gris, display: "inline-block" }} />
          en tiempo real
        </Pill>
      </Pop>
    </Zona>
  );
};

const Etiqueta: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 28, color: color.gris }}>Ejemplo {n} de 3</div>
);

// B7 · Reunión genérica con indicador "tono: molesto"
const B7: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp, frame } = useClip(t0);
  return (
    <Zona top={290} style={{ gap: 18 }}>
      <Pop p={sp(t0)}>
        <Etiqueta n={1} />
      </Pop>
      <Pop p={sp(t0 + 0.1)}>
        <Card style={{ width: 820, height: 270, display: "flex", alignItems: "flex-end", justifyContent: "space-around", padding: "0 40px 0", position: "relative", overflow: "visible" }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: "relative", transform: `translateY(${i === 1 ? 4 * Math.sin(frame / 3) : 0}px)` }}>
              <Persona s={170} acento={i === 1} />
            </div>
          ))}
          <div style={{ position: "absolute", left: 30, right: 30, bottom: 26, height: 10, background: color.negro, borderRadius: 9 }} />
          <div style={{ position: "absolute", top: -30, left: 380, transform: `scale(${sp(33.7, "golpe")})`, transformOrigin: "bottom left" }}>
            <Pill tono="naranja" size={36}>
              tono: molesto
            </Pill>
          </div>
        </Card>
      </Pop>
      <Pop p={sp(34.4)}>
        <Titulo size={44}>Nota el tono en una reunión</Titulo>
      </Pop>
    </Zona>
  );
};

// B8 · Máquina genérica con onda de sonido y alerta "ruido raro"
const B8: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp, frame } = useClip(t0);
  const giro = frame * 6;
  const alerta = sp(35.92, "golpe");
  return (
    <Zona top={290} style={{ gap: 18 }}>
      <Pop p={sp(t0)}>
        <Etiqueta n={2} />
      </Pop>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Pop p={sp(t0 + 0.1)}>
          <Card style={{ width: 280, height: 240, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="170" height="170" viewBox="0 0 100 100" style={{ transform: `rotate(${giro}deg)` }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <rect key={i} x="44" y="4" width="12" height="20" rx="3" fill={color.negro} transform={`rotate(${i * 45} 50 50)`} />
              ))}
              <circle cx="50" cy="50" r="30" fill={color.blanco} stroke={color.negro} strokeWidth={SW} />
              <circle cx="50" cy="50" r="10" fill={color.naranja} stroke={color.negro} strokeWidth={4} />
            </svg>
          </Card>
        </Pop>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <Pop p={sp(35.6)}>
            <Onda frame={frame} n={14} w={380} h={90} tono={alerta > 0.5 ? color.naranja : color.negro} />
          </Pop>
          <div style={{ transform: `scale(${alerta}) rotate(${2 * Math.sin(frame / 2) * alerta}deg)` }}>
            <Pill size={36}>
              <svg width="38" height="38" viewBox="0 0 100 100">
                <path d="M50 8 L94 88 L6 88 Z" fill={color.blanco} stroke={color.negro} strokeWidth={6} strokeLinejoin="round" />
                <rect x="45" y="36" width="10" height="28" rx="4" fill={color.negro} />
                <circle cx="50" cy="75" r="6" fill={color.negro} />
              </svg>
              ruido raro
            </Pill>
          </div>
        </div>
      </div>
      <Pop p={sp(36.8)}>
        <Titulo size={44}>Lo detecta antes de la falla</Titulo>
      </Pop>
    </Zona>
  );
};

// Cubo 3D (CSS 3D)
const Cubo: React.FC<{ s: number; rx: number; ry: number; caraNaranja?: boolean }> = ({ s, rx, ry, caraNaranja = true }) => {
  const caras: [string, string][] = [
    [`translateZ(${s / 2}px)`, caraNaranja ? color.naranja : color.blanco],
    [`rotateY(180deg) translateZ(${s / 2}px)`, color.blanco],
    [`rotateY(90deg) translateZ(${s / 2}px)`, color.blanco],
    [`rotateY(-90deg) translateZ(${s / 2}px)`, color.blanco],
    [`rotateX(90deg) translateZ(${s / 2}px)`, color.verde],
    [`rotateX(-90deg) translateZ(${s / 2}px)`, color.verde],
  ];
  return (
    <div style={{ width: s, height: s, position: "relative", transformStyle: "preserve-3d", transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>
      {caras.map(([tr, bg], i) => (
        <div key={i} style={{ position: "absolute", inset: 0, background: bg, border: `4px solid ${color.negro}`, boxSizing: "border-box", transform: tr, backfaceVisibility: "hidden" }} />
      ))}
    </div>
  );
};

// B9 · Cubo 3D que recorre una trayectoria marcada con una flecha
const B9: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp, lin, frame } = useClip(t0);
  const k = lin(38.4, 39.9);
  const ease = 1 - Math.pow(1 - k, 3);
  // curva cuadrática P0 → P2 con control P1
  const P0 = [110, 250], P1 = [450, -40], P2 = [800, 210];
  const x = (1 - ease) ** 2 * P0[0] + 2 * (1 - ease) * ease * P1[0] + ease ** 2 * P2[0];
  const y = (1 - ease) ** 2 * P0[1] + 2 * (1 - ease) * ease * P1[1] + ease ** 2 * P2[1];
  const dibujo = lin(38.0, 38.6);
  return (
    <Zona top={290} style={{ gap: 6 }}>
      <Pop p={sp(t0)}>
        <Etiqueta n={3} />
      </Pop>
      <div style={{ position: "relative", width: 960, height: 290, perspective: 900 }}>
        <svg width="960" height="290" viewBox="0 0 960 290" style={{ position: "absolute", inset: 0 }}>
          <path d={`M${P0[0]} ${P0[1]} Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`} fill="none" stroke={color.naranja} strokeWidth="7" strokeDasharray="18 14" strokeLinecap="round" pathLength={1000} strokeDashoffset={0} opacity={dibujo} />
          <path d={`M${P2[0] - 34} ${P2[1] - 40} L${P2[0] + 6} ${P2[1] + 6} L${P2[0] - 48} ${P2[1] + 12}`} fill="none" stroke={color.naranja} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity={dibujo} />
        </svg>
        <div style={{ position: "absolute", left: x - 55, top: y - 55, transformStyle: "preserve-3d" }}>
          <Cubo s={110} rx={-22 + frame * 1.5} ry={30 + frame * 4} />
        </div>
      </div>
      <Pop p={sp(38.9)}>
        <Titulo size={44}>Calcula cómo se mueve en 3D</Titulo>
      </Pop>
    </Zona>
  );
};

// B10 · Punto 2: modo persistente, reloj que da más de una vuelta
const B10: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp, lin, frame } = useClip(t0);
  const vuelta = lin(40.6, 46.6); // 0→1 = 1.35 vueltas
  const ang = vuelta * 1.35 * 360;
  const R = 92;
  const C = 2 * Math.PI * R;
  const primera = Math.min(1, vuelta * 1.35);
  const segunda = Math.max(0, vuelta * 1.35 - 1);
  const dia = sp(45.6, "golpe");
  return (
    <>
      <Zona top={286} style={{ gap: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Num n={2} p={sp(t0, "golpe")} />
          <Pop p={sp(t0 + 0.1)}>
            <Titulo size={60}>Modo persistente</Titulo>
          </Pop>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
          <Pop p={sp(t0 + 0.3)}>
            <svg width="240" height="240" viewBox="0 0 240 240">
              <circle cx="120" cy="120" r={R + 16} fill={color.blanco} stroke={color.negro} strokeWidth="6" />
              <circle cx="120" cy="120" r={R} fill="none" stroke={color.naranja} strokeWidth="12" strokeDasharray={`${C * primera} ${C}`} transform="rotate(-90 120 120)" strokeLinecap="round" />
              <circle cx="120" cy="120" r={R - 22} fill="none" stroke={color.negro} strokeWidth="8" strokeDasharray={`${(C * (R - 22) / R) * segunda} ${C}`} transform="rotate(-90 120 120)" strokeLinecap="round" />
              <line x1="120" y1="120" x2="120" y2="58" stroke={color.negro} strokeWidth="8" strokeLinecap="round" transform={`rotate(${ang} 120 120)`} />
              <line x1="120" y1="120" x2="120" y2="40" stroke={color.naranja} strokeWidth="5" strokeLinecap="round" transform={`rotate(${frame * 18} 120 120)`} />
              <circle cx="120" cy="120" r="9" fill={color.negro} />
            </svg>
          </Pop>
          <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
            <Pop p={sp(41.6)}>
              <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 36, color: color.negro }}>Tareas muy largas</div>
            </Pop>
            <Pop p={sp(44.0, "golpe")}>
              <Pill size={40}>+1 día trabajando</Pill>
            </Pop>
            <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 44, color: color.negro, opacity: sp(45.0), display: "flex", gap: 14, alignItems: "center" }}>
              <span>Día 1</span>
              <span style={{ color: color.naranja }}>→</span>
              <span style={{ display: "inline-block", transform: `scale(${dia})`, color: color.naranja }}>Día 2</span>
            </div>
          </div>
        </div>
      </Zona>
      <Nota texto="En Codex y la API (no en el chat normal)" p={sp(t0 + 0.8)} />
    </>
  );
};

// Pieza 3D girando (engrane con grosor, capas en Z)
const Engrane3D: React.FC<{ frame: number; s?: number }> = ({ frame, s = 230 }) => {
  const capas = 9;
  return (
    <div style={{ width: s, height: s, position: "relative", transformStyle: "preserve-3d", transform: `rotateX(${-18 + 6 * Math.sin(frame / 20)}deg) rotateY(${frame * 3.2}deg)` }}>
      {Array.from({ length: capas }).map((_, i) => {
        const z = (i - (capas - 1) / 2) * 6;
        const cara = i === 0 || i === capas - 1;
        return (
          <svg key={i} width={s} height={s} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, transform: `translateZ(${z}px)` }}>
            {Array.from({ length: 10 }).map((_, k) => (
              <rect key={k} x="44" y="3" width="12" height="16" rx="2" fill={cara ? color.naranja : color.negro} stroke={color.negro} strokeWidth={cara ? 2.5 : 0} transform={`rotate(${k * 36} 50 50)`} />
            ))}
            <circle cx="50" cy="50" r="33" fill={cara ? color.naranja : color.negro} stroke={color.negro} strokeWidth={cara ? 3 : 0} />
            <circle cx="50" cy="50" r="12" fill={color.verde} stroke={color.negro} strokeWidth={3} />
          </svg>
        );
      })}
    </div>
  );
};

// B11 · Punto 3: ingeniería y diseño 3D
const B11: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp, frame } = useClip(t0);
  return (
    <Zona top={286} style={{ gap: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Num n={3} p={sp(t0, "golpe")} />
        <Pop p={sp(t0 + 0.1)}>
          <Titulo size={54} style={{ textAlign: "left" }}>
            Mejor en ingeniería
            <br />y diseño 3D
          </Titulo>
        </Pop>
      </div>
      <Pop p={sp(t0 + 0.3)}>
        <div style={{ perspective: 900, height: 250, display: "flex", alignItems: "center" }}>
          <Engrane3D frame={frame} />
        </div>
      </Pop>
    </Zona>
  );
};

// B12 · Punto 4: más rápido y ~3x más mensajes (barra que se triplica)
const B12: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp, lin } = useClip(t0);
  const triple = sp(56.02, "suave");
  const anchoBase = 220;
  const barra = (ancho: number, tono: string) => <div style={{ height: 64, width: ancho, background: tono, border: theme.card.border, borderRadius: 16 }} />;
  return (
    <>
      <Zona top={286} style={{ gap: 26 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Num n={4} p={sp(t0, "golpe")} />
          <Pop p={sp(t0 + 0.1)}>
            <Titulo size={56}>Más rápido</Titulo>
          </Pop>
          <Pop p={sp(51.12, "golpe")}>
            <Rayo s={86} />
          </Pop>
        </div>
        <Pop p={sp(53.9)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 900 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 250, fontFamily: font.texto, fontWeight: 600, fontSize: 28, color: color.gris, textAlign: "right" }}>Modelo anterior</div>
              {barra(anchoBase, color.gris)}
              <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 40, color: color.gris }}>1x</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 250, fontFamily: font.texto, fontWeight: 600, fontSize: 28, color: color.negro, textAlign: "right" }}>GPT-6.3 Astra</div>
              {barra(anchoBase * (1 + 2 * triple) * (0.4 + 0.6 * lin(54.0, 54.6)), color.naranja)}
              <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 44, color: color.naranja, opacity: triple }}>~3x</div>
            </div>
          </div>
        </Pop>
        <Pop p={sp(56.6, "golpe")}>
          <Pill tono="negro" size={36}>
            ~3x más mensajes en ChatGPT
          </Pill>
        </Pop>
      </Zona>
      <Nota texto="En planes de pago de ChatGPT" p={sp(54.2)} />
    </>
  );
};

// B13 · "Mira el video de lanzamiento" (entregable suelto; en el video va la pantalla real de Manuel)
const B13: React.FC<{ t0: number }> = ({ t0 }) => {
  const { sp, frame } = useClip(t0);
  return (
    <Zona top={260}>
      <div style={{ transform: `scale(${sp(t0, "golpe") * (1 + 0.03 * Math.sin(frame / 5))})` }}>
        <Play s={180} />
      </div>
      <Pop p={sp(t0 + 0.3)}>
        <Titulo size={70}>
          Mira el video
          <br />
          de <span style={{ color: color.naranja }}>lanzamiento</span>
        </Titulo>
      </Pop>
    </Zona>
  );
};

// B15 · "¿Ya lo probaste? Cuéntanos en los comentarios"
const Cierre: React.FC<{ t0: number; grande?: boolean }> = ({ t0, grande }) => {
  const { sp, frame } = useClip(t0);
  const k = grande ? 1.2 : 1;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 * k }}>
      <div style={{ transform: `scale(${sp(t0 + 0.05, "golpe")}) rotate(${3 * Math.sin(frame / 6)}deg)` }}>
        <Comentario s={130 * k} />
      </div>
      <Pop p={sp(t0 + 0.15)}>
        <Titulo size={78 * k}>¿Ya lo probaste?</Titulo>
      </Pop>
      <Pop p={sp(t0 + 0.4)}>
        <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 44 * k, color: color.negro, textAlign: "center" }}>
          Cuéntanos en los <span style={{ color: color.naranja }}>comentarios</span>
        </div>
      </Pop>
    </div>
  );
};
const B15: React.FC<{ t0: number }> = ({ t0 }) => (
  <Zona top={250}>
    <Cierre t0={t0} />
  </Zona>
);

const COMPONENTES: Record<ClipId, React.FC<{ t0: number }>> = { B1, B3, B4, B5, B6, B7, B8, B9, B10, B11, B12, B13, B15 };

// Clip dentro del panel: entra y sale con un fundido corto
const ClipPanel: React.FC<{ id: ClipId; start: number; end: number }> = ({ id, start, end }) => {
  const frame = useCurrentFrame();
  const dur = Math.round((end - start) * FPS);
  const sal = interpolate(frame, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const C = COMPONENTES[id];
  return (
    <AbsoluteFill style={{ opacity: sal }}>
      <C t0={start} />
    </AbsoluteFill>
  );
};

// Panel suelto (entregable B#), 1080×840, fondo verde claro
export const PanelSuelto: React.FC<{ id: ClipId; t0: number; encabezado?: boolean; dur?: number }> = ({ id, t0, encabezado = true }) => {
  const C = COMPONENTES[id];
  return (
    <AbsoluteFill style={{ background: color.verde }}>
      {encabezado ? <Encabezado p={1} /> : null}
      <C t0={t0} />
    </AbsoluteFill>
  );
};

// ───────────────────────── subtítulos ─────────────────────────
const Sub: React.FC<{ bloque: BloqueSub; t: number; bottom: number }> = ({ bloque, t, bottom }) => {
  const p = interpolate(t, [bloque.start, bloque.start + theme.sub.popSec], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const size = 64;
  const linea = (stroke: boolean) => (
    <div
      style={{
        position: stroke ? "absolute" : "relative",
        inset: 0,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: `calc(0.14em + ${theme.sub.stroke * 2}px)`,
        fontFamily: font.texto,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.1,
        textAlign: "center",
      }}
    >
      {bloque.words.map((w, i) => (
        <span key={i} style={stroke ? { color: color.negro, WebkitTextStroke: `${theme.sub.stroke * 2}px ${color.negro}` } : { color: w.key ? color.naranja : color.blanco }}>
          {w.w}
        </span>
      ))}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 24, right: 24, bottom: 1920 - bottom, transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`, transformOrigin: "50% 100%", opacity: p }}>
      <div style={{ position: "relative" }}>
        {linea(true)}
        {linea(false)}
      </div>
    </div>
  );
};

// Crédito pequeño sobre las pantallas de Manuel (sin tapar contenido)
const Credito: React.FC<{ texto: string }> = ({ texto }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1548, textAlign: "center", fontFamily: font.texto, fontWeight: 600, fontSize: 26, color: color.blanco, textShadow: `0 0 6px ${color.negro}, 0 0 3px ${color.negro}` }}>{texto}</div>
);

// ───────────────────────── reel completo ─────────────────────────
export const AstraReel: React.FC<{ reel: ReelData }> = ({ reel }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const f = (s: number) => Math.round(s * fps);
  const pantalla = enPantalla(t);
  const finAudio = t >= FIN_AUDIO;
  const bloque = reel.subs.find((s) => t >= s.start && t < s.end);
  const enPanel = !pantalla && !finAudio;
  const pEnc = spring({ frame: frame - f(PANTALLAS[0][1]), fps, config: theme.spring.suave });

  return (
    <AbsoluteFill style={{ background: color.verde }}>
      {/* Manuel: sin zoom. En sus pantallas va tal cual; cuando habla a cámara solo se baja (sin escalar) */}
      <AbsoluteFill>
        <OffthreadVideo
          src={staticFile(reel.manuel)}
          style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${pantalla || finAudio ? 0 : BAJAR}px)` }}
        />
      </AbsoluteFill>

      {/* Panel de B-roll: solo 0–840 px (3.5 de 8 in) */}
      {enPanel ? (
        <AbsoluteFill
          style={{
            height: PANEL_H,
            background: color.verde,
            WebkitMaskImage: `linear-gradient(to bottom, #000 ${PANEL_H - 40}px, transparent ${PANEL_H}px)`,
            maskImage: `linear-gradient(to bottom, #000 ${PANEL_H - 40}px, transparent ${PANEL_H}px)`,
          }}
        />
      ) : null}
      {t >= PANTALLAS[0][1] && t < PANTALLAS[1][0] ? <Encabezado p={pEnc} /> : null}
      {CLIPS.map((c) => (
        <Sequence key={c.id} from={f(c.start)} durationInFrames={f(c.end) - f(c.start)} layout="none">
          <ClipPanel {...c} />
        </Sequence>
      ))}

      {/* Créditos sobre las pantallas reales de Manuel */}
      {t < PANTALLAS[0][1] ? <Credito texto="Video: OpenAI, 11 dic 2026" /> : null}
      {t >= PANTALLAS[1][0] && t < 62.1 ? <Credito texto="Fuente: OpenAI · openai.com" /> : null}

      {/* Subtítulos: en el borde inferior del panel; sobre las pantallas, abajo para no tapar el contenido */}
      {bloque && !finAudio ? <Sub bloque={bloque} t={t} bottom={pantalla ? 1520 : PANEL_H - 2} /> : null}

      {/* Tarjeta final a pantalla completa (después de "Nos vemos") */}
      <Sequence from={f(FIN_AUDIO)}>
        <AbsoluteFill style={{ background: color.verde, alignItems: "center", justifyContent: "center" }}>
          <Cierre t0={FIN_AUDIO} grande />
        </AbsoluteFill>
      </Sequence>

      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.t))} durationInFrames={f(1.2)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={s.v ?? (s.s === "whoosh" ? 0.35 : 0.4)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
