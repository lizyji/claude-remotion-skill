// Animaciones planas a la medida (estilo MNC). Cada una vive dentro de un <Sequence>:
// frame 0 = inicio del clip. `m` = marcas (segundos relativos al inicio del clip) para
// sincronizar la entrada de cada elemento con la palabra exacta de Manuel.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Check, Pildora, Tarjeta } from "./Base";

const { color, font } = theme;
const N = color.negro, O = color.naranja, G = color.gris, W = color.blanco, V = color.verde;

const useP = (sec: number, preset: keyof typeof theme.spring = "suave") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(sec * fps), fps, config: theme.spring[preset] });
};
const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};
const pop = (p: number, dy = 30): React.CSSProperties => ({
  opacity: Math.min(1, p * 1.4),
  transform: `translateY(${interpolate(p, [0, 1], [dy, 0])}px) scale(${interpolate(p, [0, 1], [0.85, 1])})`,
});
const T: React.FC<{ s?: number; c?: string; w?: number; f?: "t" | "x"; style?: React.CSSProperties; children: React.ReactNode }> = ({
  s = 48, c = N, w = 700, f = "t", style, children,
}) => (
  <div style={{ fontFamily: f === "t" ? font.titulo : font.texto, fontWeight: w, fontSize: s, color: c, lineHeight: 1.12, ...style }}>{children}</div>
);

// Símbolo oficial de Neuralink (SVG de neuralink.com)
export const NeuralinkMark: React.FC<{ h?: number; fill?: string }> = ({ h = 60, fill = N }) => (
  <svg height={h} viewBox="0 0 56 35" style={{ width: (h * 56) / 35 }}>
    <path fill={fill} fillRule="evenodd" d="M30.8777 22.4886H0.705078L22.5011 2.28693C24.3585 0.565492 27.0293 -0.000275522 29.47 0.809903C31.9102 1.62058 33.6439 3.6498 33.994 6.10498L37.476 30.5019C37.5803 31.2306 38.0767 31.8049 38.8036 32.0367C39.5305 32.2696 40.2868 32.0946 40.8255 31.572L50.1712 22.4886H39.4676L39.1096 20.2688H55.7051L42.4717 33.131C41.6499 33.9302 40.5593 34.3566 39.4367 34.3566C38.9823 34.3566 38.5221 34.2862 38.073 34.1429C36.5143 33.6455 35.4074 32.3656 35.1842 30.8031L31.7021 6.40672C31.4673 4.75921 30.3499 3.45166 28.7127 2.90802C27.0759 2.36337 25.3548 2.72899 24.108 3.88365L6.42923 20.2688H30.5522L30.8777 22.4886Z" />
  </svg>
);

// ---------- T1 · B2: "Aprobado: el último gran paso"
const Aprobado: React.FC<{ m: number[] }> = ({ m }) => {
  const a = useP(0.05, "golpe"), b = useP(m[0] ?? 0.5, "golpe"), c = useP(m[1] ?? 1.2, "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ ...pop(a), display: "flex", alignItems: "center", gap: 18 }}>
        <Check p={a} size={92} />
        <T s={92}>Aprobado:</T>
      </div>
      <T s={104} c={O} style={{ ...pop(b), textAlign: "center", transform: `scale(${interpolate(b, [0, 1], [1.5, 1])})` }}>
        el último gran paso
      </T>
      <div style={{ ...pop(c), display: "flex", alignItems: "center", gap: 16 }}>
        <Pildora tono="negro">antes de vender</Pildora>
        <NeuralinkMark h={44} />
      </div>
    </div>
  );
};

// ---------- T2: FDA (logo oficial) + "el regulador de salud de EE. UU."
const FDA: React.FC<{ m: number[] }> = ({ m }) => {
  const a = useP(0.05, "golpe"), b = useP(m[0] ?? 0.6), c = useP(m[1] ?? 2);
  return (
    <Tarjeta style={{ width: 900, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, padding: "48px 40px" }}>
      <div style={{ ...pop(a), display: "flex", alignItems: "center", gap: 34 }}>
        <Img src={staticFile("reels/neuralink/fda_logo.svg")} style={{ height: 170 }} />
      </div>
      <T s={46} w={600} f="x" style={{ ...pop(b), textAlign: "center" }}>El regulador de salud de Estados Unidos</T>
      <div style={pop(c)}>
        <Pildora>Aprobó: estudio “pivotal”</Pildora>
      </div>
    </Tarjeta>
  );
};

// ---------- T2 · B4: línea de 3 pasos
const Pasos3: React.FC<{ m: number[] }> = ({ m }) => {
  const t = useT();
  const pasos = [
    { txt: "Pruebas iniciales", est: "ok" },
    { txt: "Estudio pivotal", est: "aqui" },
    { txt: "Permiso para vender", est: "pend" },
  ];
  const ps = [useP(m[0] ?? 0.1), useP(m[1] ?? 0.8, "golpe"), useP(m[2] ?? 1.6)];
  const linea = interpolate(t, [m[0] ?? 0.1, (m[2] ?? 1.6) + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pulso = 1 + 0.05 * Math.sin(t * 6);
  return (
    <Tarjeta style={{ width: 940, padding: "40px 40px 44px" }}>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between" }}>
        <div style={{ position: "absolute", top: 58, left: 130, right: 130, height: 8, background: V, borderRadius: 4 }} />
        <div style={{ position: "absolute", top: 58, left: 130, width: `calc(${linea} * (100% - 260px))`, height: 8, background: N, borderRadius: 4 }} />
        {pasos.map((p, i) => (
          <div key={i} style={{ ...pop(ps[i]), width: 270, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, zIndex: 1 }}>
            <div
              style={{
                width: 124, height: 124, borderRadius: 999, border: theme.card.border,
                background: p.est === "ok" ? W : p.est === "aqui" ? O : V,
                display: "flex", alignItems: "center", justifyContent: "center",
                transform: p.est === "aqui" ? `scale(${pulso})` : undefined,
              }}
            >
              {p.est === "ok" ? <Check size={96} p={ps[i]} /> : p.est === "aqui" ? (
                <svg width="56" height="56" viewBox="0 0 56 56"><path d="M16 8 L46 28 L16 48 Z" fill={W} stroke={N} strokeWidth="3" strokeLinejoin="round" /></svg>
              ) : (
                <T s={64} c={G}>…</T>
              )}
            </div>
            <T s={38} w={700} c={p.est === "pend" ? G : N} style={{ textAlign: "center" }}>{p.txt}</T>
            {p.est === "aqui" ? <Pildora style={{ fontSize: 30, padding: "8px 22px" }}>aquí van</Pildora> : <div style={{ height: 52 }} />}
          </div>
        ))}
      </div>
    </Tarjeta>
  );
};

// ---------- T2 · B5: sello "Es un estudio · No está a la venta"
const Sello: React.FC<{ m: number[] }> = ({ m }) => {
  const a = useP(0.05, "golpe"), b = useP(m[0] ?? 0.9, "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
      <div style={{ ...pop(a), background: W, border: `6px solid ${N}`, borderRadius: 26, padding: "22px 50px", transform: `rotate(-3deg) scale(${interpolate(a, [0, 1], [1.6, 1])})` }}>
        <T s={84}>Es un estudio</T>
      </div>
      <div style={{ opacity: Math.min(1, b * 1.4), border: `8px solid ${O}`, borderRadius: 26, padding: "18px 44px", transform: `rotate(4deg) scale(${interpolate(b, [0, 1], [1.8, 1])})`, background: W }}>
        <T s={70} c={O} style={{ textTransform: "uppercase", letterSpacing: 1, whiteSpace: "nowrap" }}>No está a la venta</T>
      </div>
    </div>
  );
};

// ---------- T3: implante dentro del cráneo, por fuera no se ve (diagrama plano)
const Craneo: React.FC<{ m: number[] }> = ({ m }) => {
  const a = useP(0.05), b = useP(m[0] ?? 0.6, "golpe"), c = useP(m[1] ?? 2.2), d = useP(m[2] ?? 2.8);
  return (
    <Tarjeta style={{ width: 940, display: "flex", alignItems: "center", gap: 40, padding: "40px 48px" }}>
      <svg width="330" height="400" viewBox="0 0 330 400" style={pop(a)}>
        {/* cabeza (piel) */}
        <ellipse cx="165" cy="175" rx="135" ry="160" fill={V} stroke={N} strokeWidth="6" />
        <rect x="115" y="320" width="100" height="70" rx="20" fill={V} stroke={N} strokeWidth="6" />
        <ellipse cx="165" cy="175" rx="135" ry="160" fill={V} stroke="none" />
        {/* cráneo */}
        <ellipse cx="165" cy="180" rx="108" ry="130" fill="none" stroke={G} strokeWidth="5" strokeDasharray="14 10" />
        {/* implante dentro, a ras del cráneo */}
        <g style={{ transform: `scale(${b})`, transformOrigin: "165px 60px" }}>
          <rect x="133" y="48" width="64" height="24" rx="12" fill={O} stroke={N} strokeWidth="4" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${145 + i * 10} 72 q ${i % 2 ? 6 : -6} 25 0 ${40 + (i % 3) * 8}`} stroke={O} strokeWidth="3" fill="none" />
          ))}
        </g>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={pop(b)}><Pildora>Implante N1</Pildora></div>
        <T s={52} style={pop(c)}>Dentro del cráneo</T>
        <div style={{ ...pop(d), display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="66" height="44" viewBox="0 0 66 44">
            <path d="M3 22 Q33 -6 63 22 Q33 50 3 22 Z" fill="none" stroke={N} strokeWidth="4" />
            <circle cx="33" cy="22" r="8" fill={N} />
            <line x1="8" y1="40" x2="58" y2="4" stroke={O} strokeWidth="6" strokeLinecap="round" />
          </svg>
          <T s={44} c={G} w={600} f="x">Por fuera no se ve</T>
        </div>
      </div>
    </Tarjeta>
  );
};

// ---------- T3: "64 hilos · 1,024 electrodos"
const Hilos: React.FC<{ m: number[] }> = ({ m }) => {
  const t = useT();
  const a = useP(0.05, "golpe"), b = useP(m[0] ?? 1.0, "golpe");
  const dib = interpolate(t, [0.1, 1.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const n64 = Math.round(interpolate(t, [0.1, 0.9], [0, 64], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out }));
  const n1024 = Math.round(interpolate(t, [m[0] ?? 1, (m[0] ?? 1) + 0.8], [0, 1024], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out }));
  return (
    <Tarjeta style={{ width: 940, display: "flex", alignItems: "center", gap: 30, padding: "36px 44px" }}>
      <svg width="300" height="420" viewBox="0 0 300 420">
        <rect x="90" y="10" width="120" height="44" rx="22" fill={N} />
        {Array.from({ length: 16 }).map((_, i) => {
          const x = 100 + i * 6.6;
          const ex = 20 + i * 17.5;
          return (
            <path key={i} d={`M${x} 54 C ${x} 160, ${ex} 200, ${ex} 400`} stroke={i % 4 === 0 ? O : N} strokeWidth="2.5" fill="none"
              pathLength={1} strokeDasharray="1" strokeDashoffset={1 - dib} />
          );
        })}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={pop(a)}>
          <T s={150} c={O} style={{ lineHeight: 1 }}>{n64}</T>
          <T s={50}>hilos finísimos</T>
        </div>
        <div style={{ ...pop(b), marginTop: 10 }}>
          <T s={96} style={{ lineHeight: 1 }}>{n1024.toLocaleString("en-US")}</T>
          <T s={44} c={G} w={600} f="x">electrodos</T>
        </div>
      </div>
    </Tarjeta>
  );
};

// ---------- T3 · B7: cerebro → señal → cursor
const CerebroCursor: React.FC<{ m: number[] }> = ({ m }) => {
  const t = useT();
  const a = useP(0.05), b = useP(m[0] ?? 0.9), c = useP(m[1] ?? 1.8);
  const fase = (t * 260) % 1000;
  const cx = interpolate(t, [(m[1] ?? 1.8) + 0.2, (m[1] ?? 1.8) + 1.4], [70, 210], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const cy = interpolate(t, [(m[1] ?? 1.8) + 0.2, (m[1] ?? 1.8) + 1.4], [150, 70], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const Box: React.FC<{ p: number; label: string; children: React.ReactNode }> = ({ p, label, children }) => (
    <div style={{ ...pop(p), display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      {children}
      <Pildora tono="negro" style={{ fontSize: 30, padding: "8px 22px" }}>{label}</Pildora>
    </div>
  );
  const Flecha: React.FC<{ p: number }> = ({ p }) => (
    <svg width="90" height="40" viewBox="0 0 90 40" style={{ opacity: p, marginBottom: 60 }}>
      <line x1="4" y1="20" x2={4 + 70 * p} y2="20" stroke={N} strokeWidth="6" strokeLinecap="round" />
      <path d="M66 6 L86 20 L66 34" fill="none" stroke={N} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.8 ? 1 : 0} />
    </svg>
  );
  return (
    <Tarjeta style={{ width: 960, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "44px 30px" }}>
      <Box p={a} label="Piensas">
        {/* cerebro plano (icono de líneas) */}
        <svg width="190" height="160" viewBox="0 0 190 160">
          <path d="M95 18 C70 0 30 10 30 45 C5 55 8 95 30 105 C30 140 75 150 95 130 C115 150 160 140 160 105 C182 95 185 55 160 45 C160 10 120 0 95 18 Z" fill={V} stroke={N} strokeWidth="6" />
          <path d="M95 20 L95 128 M55 50 q20 10 40 0 M95 80 q25 12 45 -4 M45 90 q20 -12 50 0" stroke={N} strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle cx="128" cy="50" r="12" fill={O} stroke={N} strokeWidth="3" style={{ transform: `scale(${1 + 0.25 * Math.sin(t * 8)})`, transformOrigin: "128px 50px" }} />
        </svg>
      </Box>
      <Flecha p={b} />
      <Box p={b} label="Señal">
        <svg width="180" height="160" viewBox="0 0 180 160">
          <path
            d="M0 80 L30 80 L42 40 L56 125 L70 20 L84 135 L98 60 L110 80 L180 80"
            fill="none" stroke={O} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"
            strokeDasharray="300 1000" strokeDashoffset={-fase + 300}
          />
          <path d="M0 80 L180 80" stroke={N} strokeWidth="2" opacity="0.25" />
        </svg>
      </Box>
      <Flecha p={c} />
      <Box p={c} label="Cursor">
        <svg width="250" height="190" viewBox="0 0 250 190">
          <rect x="6" y="6" width="238" height="150" rx="14" fill={W} stroke={N} strokeWidth="6" />
          <rect x="95" y="158" width="60" height="22" fill={N} />
          <circle cx="210" cy="60" r="18" fill={O} opacity={cx > 190 ? 1 : 0.35} />
          <path d={`M${cx} ${cy} l0 34 l9 -9 l8 17 l6 -3 l-8 -16 l13 0 Z`} fill={N} stroke={W} strokeWidth="2" />
        </svg>
      </Box>
    </Tarjeta>
  );
};

// Persona en silla de ruedas (icono de líneas)
const SillaIcon: React.FC<{ size?: number }> = ({ size = 230 }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <circle cx="92" cy="30" r="20" fill={V} stroke={N} strokeWidth="6" />
    <path d="M90 55 L90 115 L140 115 L160 165" fill="none" stroke={N} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M90 75 L130 85" stroke={N} strokeWidth="10" strokeLinecap="round" />
    <circle cx="95" cy="145" r="45" fill="none" stroke={O} strokeWidth="8" />
    <path d="M60 60 L60 120" stroke={N} strokeWidth="6" strokeLinecap="round" />
  </svg>
);
const Tachado: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "relative", width: 96, height: 96 }}>
    {children}
    <svg width="96" height="96" style={{ position: "absolute", inset: 0 }}><line x1="10" y1="86" x2="86" y2="10" stroke={O} strokeWidth="8" strokeLinecap="round" /></svg>
  </div>
);

// ---------- T4 · B8a: para quién (parálisis severa)
const Paralisis: React.FC<{ m: number[] }> = ({ m }) => {
  const a = useP(0.05), b = useP(m[0] ?? 0.8), c = useP(m[1] ?? 2.0), d = useP(m[2] ?? 3.0);
  return (
    <Tarjeta style={{ width: 940, display: "flex", alignItems: "center", gap: 36, padding: "40px 44px" }}>
      <div style={pop(a)}><SillaIcon /></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={pop(b)}><Pildora>Parálisis severa</Pildora></div>
        <div style={{ ...pop(c), display: "flex", alignItems: "center", gap: 18 }}>
          <Tachado>
            <svg width="96" height="96" viewBox="0 0 96 96"><path d="M30 86 L30 46 Q30 38 37 38 Q44 38 44 46 L44 22 Q44 14 51 14 Q58 14 58 22 L58 44 L58 28 Q58 20 65 20 Q72 20 72 28 L72 64 Q72 86 52 86 Z" fill={V} stroke={N} strokeWidth="5" strokeLinejoin="round" /></svg>
          </Tachado>
          <T s={42} w={600} f="x">Ya no mueve las manos</T>
        </div>
        <div style={{ ...pop(d), display: "flex", alignItems: "center", gap: 18 }}>
          <Tachado>
            <svg width="96" height="96" viewBox="0 0 96 96"><path d="M12 18 H84 V64 H44 L26 80 V64 H12 Z" fill={V} stroke={N} strokeWidth="5" strokeLinejoin="round" /></svg>
          </Tachado>
          <T s={42} w={600} f="x">A veces ni hablar</T>
        </div>
      </div>
    </Tarjeta>
  );
};

// ---------- T4 · B8b: computadora y celular "con el pensamiento"
const Dispositivos: React.FC<{ m: number[] }> = ({ m }) => {
  const t = useT();
  const a = useP(0.05), b = useP(m[0] ?? 1.2), c = useP(m[1] ?? 2.0), d = useP(m[2] ?? 3.2, "golpe");
  const onL = interpolate(t, [(m[0] ?? 1.2) + 0.2, (m[0] ?? 1.2) + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const onP = interpolate(t, [(m[1] ?? 2) + 0.2, (m[1] ?? 2) + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ondas = (t * 1.5) % 1;
  return (
    <Tarjeta style={{ width: 940, padding: "36px 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 40 }}>
        <div style={pop(a)}>
          <svg width="150" height="150" viewBox="0 0 150 150">
            <circle cx="75" cy="70" r="52" fill={V} stroke={N} strokeWidth="6" />
            {[0, 1, 2].map((i) => {
              const r = 60 + ((ondas + i / 3) % 1) * 30;
              return <circle key={i} cx="75" cy="70" r={r} fill="none" stroke={O} strokeWidth="4" opacity={1 - ((ondas + i / 3) % 1)} />;
            })}
          </svg>
        </div>
        <svg width="330" height="220" viewBox="0 0 330 220" style={pop(b)}>
          <rect x="35" y="10" width="260" height="165" rx="14" fill={onL > 0.5 ? W : N} stroke={N} strokeWidth="6" />
          <rect x="55" y="30" width="220" height="125" rx="6" fill={onL > 0.5 ? V : N} />
          <rect x="75" y="50" width={120 * onL} height="18" rx="9" fill={O} />
          <rect x="75" y="82" width={170 * onL} height="14" rx="7" fill={G} opacity="0.5" />
          <rect x="75" y="106" width={140 * onL} height="14" rx="7" fill={G} opacity="0.5" />
          <path d="M5 190 H325 L305 210 H25 Z" fill={N} />
        </svg>
        <svg width="120" height="210" viewBox="0 0 120 210" style={pop(c)}>
          <rect x="6" y="6" width="108" height="198" rx="20" fill={onP > 0.5 ? W : N} stroke={N} strokeWidth="6" />
          <rect x="18" y="26" width="84" height="150" rx="6" fill={onP > 0.5 ? V : N} />
          <circle cx="60" cy="80" r={22 * onP} fill={O} />
          <rect x="32" y="120" width={56 * onP} height="12" rx="6" fill={G} opacity="0.5" />
        </svg>
      </div>
      <div style={{ ...pop(d), transform: `scale(${interpolate(d, [0, 1], [1.4, 1])})` }}>
        <T s={60}>Con el <span style={{ color: O }}>pensamiento</span></T>
      </div>
    </Tarjeta>
  );
};

// ---------- T4 · B10: tarjeta de cita de Brad Smith
const CitaBrad: React.FC<{ m: number[] }> = ({ m }) => {
  const a = useP(0.05), b = useP(m[0] ?? 0.5), c = useP(m[1] ?? 1.2);
  const palabras = "Neuralink me dio libertad, esperanza y una forma más rápida de comunicarme.".split(" ");
  const t = useT();
  return (
    <Tarjeta style={{ ...pop(a), width: 950, padding: "40px 48px", position: "relative" }}>
      <T s={150} c={O} style={{ position: "absolute", top: -14, left: 30, lineHeight: 1 }}>“</T>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 54, lineHeight: 1.18, color: N, marginTop: 56 }}>
        {palabras.map((w, i) => {
          const paso = m[1] ?? 0.16;
          const on = interpolate(t, [(m[0] ?? 0.5) + i * paso, (m[0] ?? 0.5) + i * paso + 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const clave = /libertad|esperanza/.test(w);
          return <span key={i} style={{ opacity: 0.15 + 0.85 * on, color: clave ? O : N }}>{w} </span>;
        })}
      </div>
      <div style={{ ...pop(c), display: "flex", alignItems: "center", gap: 20, marginTop: 28 }}>
        <Img src={staticFile("reels/neuralink/brad_foto.webp")} style={{ width: 92, height: 92, borderRadius: 999, objectFit: "cover", border: theme.card.border }} />
        <div>
          <T s={38}>Brad Smith</T>
          <T s={28} c={G} w={400} f="x">Primer participante con ELA</T>
        </div>
      </div>
      <div style={{ opacity: b }} />
    </Tarjeta>
  );
};

// ---------- T5 · B12a: línea de tiempo
const Timeline: React.FC<{ m: number[] }> = ({ m }) => {
  const t = useT();
  const hitos = [
    { f: "Ene 2024", d: "Primer paciente" },
    { f: "2025", d: "Canadá y Reino Unido" },
    { f: "Nov 2026", d: "Estudio pivotal" },
  ];
  const ps = [useP(m[0] ?? 0.3, "golpe"), useP(m[1] ?? 1.6, "golpe"), useP(m[2] ?? 3.0, "golpe")];
  const linea = interpolate(t, [m[0] ?? 0.3, (m[2] ?? 3) + 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Tarjeta style={{ width: 940, padding: "40px 46px" }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 34 }}>
        <div style={{ position: "absolute", left: 34, top: 36, bottom: 36, width: 8, background: V, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 34, top: 36, height: `calc(${linea} * (100% - 72px))`, width: 8, background: N, borderRadius: 4 }} />
        {hitos.map((h, i) => (
          <div key={i} style={{ ...pop(ps[i], 0), display: "flex", alignItems: "center", gap: 34, transform: `translateX(${interpolate(ps[i], [0, 1], [40, 0])}px)` }}>
            <div style={{ width: 76, height: 76, borderRadius: 999, background: i === 2 ? O : W, border: theme.card.border, zIndex: 1, flexShrink: 0, transform: `scale(${ps[i]})` }} />
            <div>
              <T s={64} c={i === 2 ? O : N}>{h.f}</T>
              <T s={38} c={G} w={600} f="x">{h.d}</T>
            </div>
          </div>
        ))}
      </div>
    </Tarjeta>
  );
};

// Banderas en ícono plano con colores de marca (sin azules)
const Bandera: React.FC<{ pais: "us" | "ca" | "uk" }> = ({ pais }) => (
  <svg width="150" height="100" viewBox="0 0 150 100" style={{ borderRadius: 10, border: theme.card.border, background: W }}>
    {pais === "us" ? (
      <>
        {[0, 2, 4, 6].map((i) => <rect key={i} x="0" y={i * 14.3} width="150" height="14.3" fill={O} />)}
        <rect x="0" y="0" width="64" height="57" fill={N} />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={14 + c * 18} cy={13 + r * 16} r="4" fill={W} />))}
      </>
    ) : pais === "ca" ? (
      <>
        <rect x="0" y="0" width="38" height="100" fill={O} />
        <rect x="112" y="0" width="38" height="100" fill={O} />
        <path d="M75 18 L82 36 L94 30 L90 52 L102 48 L96 62 L80 64 L80 82 L70 82 L70 64 L54 62 L48 48 L60 52 L56 30 L68 36 Z" fill={O} />
      </>
    ) : (
      <>
        <rect width="150" height="100" fill={N} />
        <path d="M0 0 L150 100 M150 0 L0 100" stroke={W} strokeWidth="18" />
        <path d="M0 0 L150 100 M150 0 L0 100" stroke={O} strokeWidth="6" />
        <path d="M75 0 V100 M0 50 H150" stroke={W} strokeWidth="30" />
        <path d="M75 0 V100 M0 50 H150" stroke={O} strokeWidth="16" />
      </>
    )}
  </svg>
);

// ---------- T5 · B12b: contador 0 → 30+ personas + 3 países
const Contador30: React.FC<{ m: number[] }> = ({ m }) => {
  const t = useT();
  const a = useP(0.05, "golpe");
  const n = Math.round(interpolate(t, [0.1, (m[0] ?? 1.0)], [0, 30], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out }));
  const g = useP(m[0] ?? 1.0, "golpe");
  const fl = [useP(m[1] ?? 1.6), useP((m[1] ?? 1.6) + 0.25), useP((m[1] ?? 1.6) + 0.5)];
  const ya = useP(m[2] ?? 99, "golpe");
  const pais = [["us", "EE. UU."], ["ca", "Canadá"], ["uk", "Reino Unido"]] as const;
  return (
    <Tarjeta style={{ width: 940, padding: "36px 40px", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ ...pop(a), display: "flex", alignItems: "baseline", gap: 24 }}>
        <T s={190} c={O} style={{ lineHeight: 1, transform: `scale(${1 + 0.1 * Math.sin(Math.min(1, g) * Math.PI)})` }}>{n}{n >= 30 ? "+" : ""}</T>
        <T s={60}>personas</T>
      </div>
      <div style={{ display: "flex", gap: 40, marginTop: 30 }}>
        {pais.map(([p, nom], i) => (
          <div key={p} style={{ ...pop(fl[i]), display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Bandera pais={p} />
            <T s={30} w={600} f="x">{nom}</T>
          </div>
        ))}
      </div>
      <div style={{ ...pop(ya), marginTop: 26 }}>
        <Pildora>Ya en la prueba antes de vender</Pildora>
      </div>
    </Tarjeta>
  );
};

// ---------- T6 · B13a: no con todo el mundo → con quien más lo necesita
const Multitud: React.FC<{ m: number[] }> = ({ m }) => {
  const t = useT();
  const a = useP(0.05);
  const elige = interpolate(t, [m[1] ?? 3, (m[1] ?? 3) + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tacha = interpolate(t, [m[0] ?? 1.6, (m[0] ?? 1.6) + 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pill = useP(m[2] ?? 5, "golpe");
  const elegidos = new Set([8, 9, 14]);
  return (
    <Tarjeta style={{ width: 940, padding: "34px 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ ...pop(a), position: "relative" }}>
        <T s={48} c={G}>Todo el mundo</T>
        <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 7, background: O, transform: `scaleX(${tacha})`, transformOrigin: "left" }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 90px)", gap: "10px 8px" }}>
        {Array.from({ length: 24 }).map((_, i) => {
          const sel = elegidos.has(i);
          const p = spring({ frame: Math.round((t - 0.1 - i * 0.03) * 30), fps: 30, config: theme.spring.rapido });
          const fill = sel ? (elige > 0.5 ? O : G) : G;
          return (
            <svg key={i} width="90" height="90" viewBox="0 0 90 90" style={{ opacity: (sel ? 1 : 1 - 0.65 * elige) * p, transform: `scale(${(sel ? 1 + 0.25 * elige : 1) * p})` }}>
              <circle cx="45" cy="26" r="16" fill={fill} />
              <path d="M17 84 Q17 48 45 48 Q73 48 73 84 Z" fill={fill} />
            </svg>
          );
        })}
      </div>
      <div style={{ ...pop(pill), display: "flex", gap: 16 }}>
        <Pildora>Quien más lo necesita</Pildora>
        <Pildora tono="negro">Beneficio enorme</Pildora>
      </div>
    </Tarjeta>
  );
};

// ---------- T6 · B13b: diana "Empieza donde más duele"
const Diana: React.FC<{ m: number[] }> = ({ m }) => {
  const t = useT();
  const a = useP(0.05, "golpe");
  const dardo = useP(m[0] ?? 2.6, "golpe");
  const txt = useP(m[0] ?? 2.6, "golpe");
  const otro = useP(m[1] ?? 4.0);
  const haz = useP(m[2] ?? 99, "golpe");
  const tacha = interpolate(t, [(m[1] ?? 4) + 0.5, (m[1] ?? 4) + 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 34, width: 960 }}>
      <svg width="400" height="400" viewBox="0 0 400 400" style={pop(a)}>
        {[180, 135, 90].map((r, i) => <circle key={r} cx="200" cy="200" r={r} fill={i % 2 ? V : W} stroke={N} strokeWidth="6" />)}
        <circle cx="200" cy="200" r="45" fill={O} stroke={N} strokeWidth="6" style={{ transform: `scale(${1 + 0.15 * Math.sin(Math.min(1, dardo) * Math.PI)})`, transformOrigin: "200px 200px" }} />
        <g style={{ transform: `translate(${interpolate(dardo, [0, 1], [180, 0])}px, ${interpolate(dardo, [0, 1], [-180, 0])}px)`, opacity: Math.min(1, dardo * 2) }}>
          <line x1="200" y1="200" x2="330" y2="70" stroke={N} strokeWidth="10" strokeLinecap="round" />
          <path d="M330 70 L355 70 L330 45 Z M330 70 L330 95 L305 70 Z" fill={N} />
        </g>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 34, flex: 1 }}>
        <div style={{ ...pop(haz), alignSelf: "flex-start" }}><Pildora tono="negro">Haz lo mismo</Pildora></div>
        <div style={{ ...pop(txt), transform: `scale(${interpolate(txt, [0, 1], [1.3, 1])})`, transformOrigin: "left" }}>
          <T s={70}>Empieza donde</T>
          <T s={82} c={O}>más duele</T>
        </div>
        <div style={{ ...pop(otro), position: "relative", alignSelf: "flex-start" }}>
          <T s={38} c={G} w={600} f="x">donde crees que<br />mejor se ve</T>
          <div style={{ position: "absolute", left: -6, right: -6, top: "50%", height: 6, background: G, transform: `scaleX(${tacha})`, transformOrigin: "left" }} />
        </div>
      </div>
    </div>
  );
};

export const CUSTOM: Record<string, React.FC<{ m: number[] }>> = {
  aprobado: Aprobado,
  fda: FDA,
  pasos3: Pasos3,
  sello: Sello,
  craneo: Craneo,
  hilos: Hilos,
  cerebroCursor: CerebroCursor,
  paralisis: Paralisis,
  dispositivos: Dispositivos,
  citaBrad: CitaBrad,
  timeline: Timeline,
  contador30: Contador30,
  multitud: Multitud,
  diana: Diana,
};
