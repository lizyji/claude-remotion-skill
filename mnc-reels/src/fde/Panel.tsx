// Panel superior (1080×600 = 2.5 de 8 in) del reel "fde". Los tiempos salen de las palabras de Manuel.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { theme } from "../theme";
import reel from "../../reels/fde/reel.json";
import mapa from "./mapa.json";

const C = theme.color;
const FPS = 30;
const W = reel.palabras;
export const at = (i: number) => W[i].start;
const R = (p: string) => staticFile(`reels/fde/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Resorte que arranca en el segundo absoluto `t`; `ini` es el inicio del clip.
const Ini = React.createContext(0);
const useP = (t: number, golpe = false) => {
  const f = useCurrentFrame() + Math.round(React.useContext(Ini) * FPS);
  return spring({ frame: f - Math.round(t * FPS), fps: FPS, config: golpe ? theme.spring.golpe : theme.spring.suave });
};

const Pop: React.FC<{ t: number; golpe?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({ t, golpe, style, children }) => {
  const p = useP(t, golpe);
  return <div style={{ ...style, opacity: Math.min(1, p * 1.5), transform: `translateY(${interpolate(p, [0, 1], [26, 0])}px) scale(${interpolate(p, [0, 1], [0.86, 1])})` }}>{children}</div>;
};
const T: React.FC<{ s?: number; c?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ s = 64, c = C.negro, style, children }) => (
  <div style={{ fontFamily: theme.font.titulo, fontWeight: 700, fontSize: s, lineHeight: 1.08, color: c, letterSpacing: "-0.01em", ...style }}>{children}</div>
);
const N: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.naranja }}>{children}</span>;
const Pill: React.FC<{ naranja?: boolean; s?: number; children: React.ReactNode }> = ({ naranja, s = 40, children }) => (
  <span style={{ display: "inline-block", background: naranja ? C.naranja : C.negro, color: C.blanco, fontFamily: theme.font.titulo, fontWeight: 700, fontSize: s, lineHeight: 1.1, padding: "14px 30px 16px", borderRadius: 60, whiteSpace: "nowrap" }}>{children}</span>
);
const Fuente: React.FC<{ claro?: boolean; children: React.ReactNode }> = ({ claro, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 524, textAlign: "center" }}>
    <span style={{ fontFamily: theme.font.texto, fontWeight: 600, fontSize: 22, color: claro ? C.blanco : C.gris, background: claro ? C.negro : "none", padding: claro ? "4px 14px" : 0, borderRadius: 10 }}>{children}</span>
  </div>
);
const Zona: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top: 126, height: 392, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{children}</div>
);
const card: React.CSSProperties = { background: C.blanco, border: theme.card.border, borderRadius: 26 };

const Vid: React.FC<{ v: string; style?: React.CSSProperties }> = ({ v, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>
      <OffthreadVideo src={R(`v/${v}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + f * 0.0005})` }} />
    </div>
  );
};
const Foto: React.FC<{ src: string; pos?: string; style?: React.CSSProperties }> = ({ src, pos = "50% 50%", style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>
      <Img src={R(`img/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.02 + f * 0.0009})` }} />
    </div>
  );
};
const Logo: React.FC<{ l: string; s?: number }> = ({ l, s = 90 }) => <Img src={R(`logo/${l}.svg`)} style={{ width: s, height: s, objectFit: "contain" }} />;
// Etiqueta sobre video, abajo a la izquierda
const Tag: React.FC<{ t: number; naranja?: boolean; s?: number; b?: number; children: React.ReactNode }> = ({ t, naranja, s = 46, b = 66, children }) => (
  <Pop t={t} style={{ position: "absolute", left: 46, bottom: b }}><Pill s={s} naranja={naranja}>{children}</Pill></Pop>
);
const Num: React.FC<{ n: number; s?: number }> = ({ n, s = 120 }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.2, background: C.naranja, border: theme.card.border, color: C.blanco, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: theme.font.titulo, fontWeight: 700, fontSize: s * 0.62, flex: "none" }}>{n}</div>
);
const NumEsq: React.FC<{ n: number }> = ({ n }) => <div style={{ position: "absolute", left: 46, top: 130 }}><Num n={n} s={84} /></div>;
const Palomita: React.FC<{ t: number; s?: number }> = ({ t, s = 130 }) => {
  const p = useP(t);
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ transform: `scale(${Math.min(1.1, p)})`, flex: "none" }}>
      <circle cx="50" cy="50" r="46" fill={C.naranja} stroke={C.negro} strokeWidth="3" />
      <path d="M28 52 L44 68 L74 34" fill="none" stroke={C.blanco} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="80" strokeDashoffset={80 * (1 - Math.min(1, p))} />
    </svg>
  );
};

/* ───────── Clips ───────── */
const Reloj = () => {
  const f = useCurrentFrame();
  const tach = useP(at(13));
  return (
    <Zona style={{ gap: 50 }}>
      <Pop t={0} style={{ flex: "none" }}>
        <svg width="300" height="300" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="82" fill={C.blanco} stroke={C.negro} strokeWidth="9" />
          {[0, 90, 180, 270].map((a) => <line key={a} x1="100" y1="28" x2="100" y2="40" stroke={C.negro} strokeWidth="8" strokeLinecap="round" transform={`rotate(${a} 100 100)`} />)}
          <line x1="100" y1="100" x2="100" y2="48" stroke={C.negro} strokeWidth="9" strokeLinecap="round" transform={`rotate(${f * 5} 100 100)`} />
          <line x1="100" y1="100" x2="132" y2="100" stroke={C.negro} strokeWidth="9" strokeLinecap="round" transform={`rotate(${f * 0.6} 100 100)`} />
          <line x1="28" y1="172" x2="172" y2="28" stroke={C.naranja} strokeWidth="17" strokeLinecap="round" strokeDasharray="205" strokeDashoffset={205 * (1 - Math.min(1, tach))} />
        </svg>
      </Pop>
      <div>
        <Pop t={0}><T s={50} style={{ whiteSpace: "nowrap" }}>No es el típico video de</T></Pop>
        <Pop t={at(10)} golpe><T s={72} style={{ marginTop: 14, whiteSpace: "nowrap" }}>“dame <N>2 minutos</N>”</T></Pop>
      </div>
    </Zona>
  );
};

const Mapa = () => {
  const p = useP(at(40));
  const f = useCurrentFrame();
  const pulso = (f % 30) / 30;
  return (
    <>
      <svg width="520" height="600" viewBox="0 0 520 600" style={{ position: "absolute", left: 10, top: 0 }}>
        {(mapa as { n: string; t: string; d: string }[]).map((m) => (
          <path key={m.n} d={m.d} fill={m.t === "la" ? C.gris : C.blanco} stroke={m.t === "la" ? C.verde : C.negro} strokeWidth={m.t === "la" ? 1 : 2} opacity={m.t === "la" ? Math.min(1, 0.25 + p) : 1} />
        ))}
        <circle cx="169" cy="122" r={14 + pulso * 34} fill="none" stroke={C.naranja} strokeWidth="5" opacity={1 - pulso} />
        <circle cx="169" cy="122" r="16" fill={C.naranja} stroke={C.negro} strokeWidth="3" />
      </svg>
      <div style={{ position: "absolute", left: 480, top: 146, width: 560 }}>
        <Pop t={at(40)}><T s={58}>¿Y en Latinoamérica?</T></Pop>
        <Pop t={at(45)} style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 10 }}>
          <T s={76} style={{ width: 380 }}>Nadie habla de esto</T>
          <T s={260} c={C.naranja} style={{ lineHeight: 0.9 }}>?</T>
        </Pop>
      </div>
    </>
  );
};

const Barras = () => {
  const f = useCurrentFrame() + Math.round(at(49) * FPS);
  const crece = (t: number) => interpolate(f, [t * FPS, t * FPS + 26], [0, 1], { ...clamp, easing: theme.ease.out });
  const a = crece(at(61) - 0.1), b = crece(at(71) - 0.1);
  const H = 268;
  const barra = (x: number, h: number, v: number, val: number, anio: string, col: string, t: number) => (
    <>
      <div style={{ position: "absolute", left: x, bottom: 128, width: 190, height: Math.max(4, h * v), background: col, border: theme.card.border, borderRadius: "14px 14px 0 0" }} />
      <div style={{ position: "absolute", left: x + 210, bottom: 128, opacity: v > 0 ? 1 : 0 }}>
        <T s={t} c={col === C.naranja ? C.naranja : C.negro}>{Math.round(val * v).toLocaleString("en-US")}</T>
      </div>
      <T s={40} style={{ position: "absolute", left: x, width: 190, textAlign: "center", bottom: 80 }}>{anio}</T>
    </>
  );
  return (
    <>
      <Pop t={at(49)} style={{ position: "absolute", left: 60, top: 134 }}><Pill>Vacantes de este rol</Pill></Pop>
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 125, height: 4, background: C.negro }} />
      {barra(90, (H * 5833) / 35745, a, 5833, "2025", C.negro, 78)}
      {barra(570, H, b, 35745, "2026", C.naranja, 78)}
      <Fuente>ene-nov de cada año · Fuente: FourWeekMBA, dic 2026</Fuente>
    </>
  );
};

const Seis = () => {
  const p = useP(at(77), true);
  return (
    <>
      <Zona style={{ gap: 40 }}>
        <Pop t={at(73)} golpe><T s={300} c={C.naranja} style={{ lineHeight: 1 }}>6x</T></Pop>
        <div>
          <Pop t={at(75)}><T s={76} style={{ whiteSpace: "nowrap" }}>6 veces más<br />vacantes</T></Pop>
          <Pop t={at(77)}><T s={46} c={C.gris} style={{ marginTop: 14 }}>5,833 → 35,745</T></Pop>
        </div>
        <svg width="150" height="260" viewBox="0 0 100 170" style={{ flex: "none", transform: `translateY(${(1 - p) * 120}px)`, opacity: Math.min(1, p) }}>
          <path d="M50 8 L94 62 L66 62 L66 162 L34 162 L34 62 L6 62 Z" fill={C.naranja} stroke={C.negro} strokeWidth="5" strokeLinejoin="round" />
        </svg>
      </Zona>
      <Fuente>ene-nov de cada año · Fuente: FourWeekMBA, dic 2026</Fuente>
    </>
  );
};

const Mitades = () => {
  const p = useP(at(96));
  return (
    <>
      <Vid v="26" />
      <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 600, overflow: "hidden", borderLeft: `6px solid ${C.naranja}`, transform: `translateX(${(1 - p) * 560}px)` }}><Vid v="160" /></div>
      <Pop t={at(94)} style={{ position: "absolute", left: 40, bottom: 66 }}><Pill>Empresas</Pill></Pop>
      <Pop t={at(96)} style={{ position: "absolute", left: 586, bottom: 66 }}><Pill naranja>Personas</Pill></Pop>
    </>
  );
};

const Lideres = () => {
  const G: [string, string, string, string, string, number][] = [
    ["amodei.jpg", "50% 22%", "anthropic", "Dario Amodei", "Anthropic", at(99)],
    ["altman.jpg", "50% 0%", "openai", "Sam Altman", "OpenAI", at(102)],
    ["karp.jpg", "50% 25%", "palantir", "Alex Karp", "Palantir", at(105)],
  ];
  return (
    <>
      <div style={{ position: "absolute", left: 45, right: 45, top: 126, display: "flex", gap: 24 }}>
        {G.map(([src, pos, l, n, e, t]) => (
          <Pop key={n} t={t} style={{ ...card, flex: 1, height: 390, overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 278, overflow: "hidden" }}>
              <Img src={R(`img/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, ...(src === "altman.jpg" ? { transform: "scale(2.1)", transformOrigin: "46% 12%" } : {}) }} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 108, background: C.blanco, borderTop: theme.card.border, display: "flex", alignItems: "center", gap: 14, padding: "0 16px" }}>
              <Logo l={l} s={52} />
              <div><T s={31} style={{ whiteSpace: "nowrap" }}>{n}</T><div style={{ fontFamily: theme.font.texto, fontWeight: 600, fontSize: 25, color: C.gris }}>{e}</div></div>
            </div>
          </Pop>
        ))}
      </div>
      <Fuente>Fotos: TechCrunch, S. Jurvetson, UK Government · CC BY 2.0</Fuente>
    </>
  );
};

const Flecha: React.FC<{ c: string; x: number; y: number }> = ({ c, x, y }) => (
  <g transform={`translate(${x} ${y})`}><path d="M0 -20 H150 V-52 L230 0 L150 52 V20 H0 Z" fill={c} stroke={C.negro} strokeWidth="5" strokeLinejoin="round" /></g>
);
const Copia = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 100], [0, 400], { ...clamp, easing: theme.ease.inOut });
  const x2 = interpolate(f, [16, 104], [-260, 400], { ...clamp, easing: theme.ease.inOut });
  return (
    <>
      <Pop t={at(113)} style={{ position: "absolute", left: 0, right: 0, top: 140, textAlign: "center" }}><T s={92}>Copia lo que <N>funciona</N></T></Pop>
      <svg width="1080" height="280" style={{ position: "absolute", top: 260 }}>
        <line x1="60" x2="1020" y1="226" y2="226" stroke={C.negro} strokeWidth="5" strokeDasharray="22 18" strokeDashoffset={-f * 4} />
        <Flecha c={C.naranja} x={350 + x} y={130} />
        <Flecha c={C.blanco} x={70 + x2} y={130} />
      </svg>
    </>
  );
};

const Mismo = () => {
  const NEG: [string, string, number][] = [["112", "Cafetería", at(149)], ["118", "Taller", at(150)], ["113", "Tienda", at(152)]];
  return (
    <>
      <div style={{ position: "absolute", left: 50, right: 50, top: 128, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Pop t={at(134)}><T s={50} style={{ whiteSpace: "nowrap" }}>Mismo modelo para <N>todos</N></T></Pop>
        <div style={{ display: "flex", gap: 14 }}>
          {(["claude", "openai", "googlegemini"] as const).map((l, i) => (
            <Pop key={l} t={at(143) + i * 0.18} golpe style={{ ...card, borderRadius: 20, width: 88, height: 88, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo l={l} s={54} /></Pop>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 240, display: "flex", gap: 22 }}>
        {NEG.map(([v, n], i) => (
          <Pop key={v} t={at(134) + 0.35 + i * 0.3} style={{ ...card, flex: 1, height: 300, overflow: "hidden", position: "relative" }}>
            <Vid v={v} />
            <div style={{ position: "absolute", left: 14, bottom: 14 }}><Pill s={30}>{n}</Pill></div>
            <Pop t={NEG[i][2]} golpe style={{ position: "absolute", right: 14, top: 14 }}><Palomita t={NEG[i][2]} s={78} /></Pop>
          </Pop>
        ))}
      </div>
    </>
  );
};

const Gana = () => (
  <Zona style={{ gap: 44 }}>
    <Palomita t={at(174)} s={230} />
    <div>
      <Pop t={at(173)} golpe><T s={120}>Gana</T></Pop>
      <Pop t={at(176)}><T s={66} style={{ marginTop: 6 }}>quien lo pone a <N>trabajar mejor</N></T></Pop>
    </div>
  </Zona>
);

const Persona: React.FC<{ x: number; c: string; laptop?: boolean; flip?: boolean }> = ({ x, c, laptop, flip }) => (
  <g transform={`translate(${x} 0)`}>
    <circle cx="0" cy="62" r="46" fill={C.blanco} stroke={C.negro} strokeWidth="7" />
    <path d="M-86 236 C-86 150 -50 124 0 124 C50 124 86 150 86 236 Z" fill={c} stroke={C.negro} strokeWidth="7" strokeLinejoin="round" />
    {laptop ? <path d="M-150 232 H-66 L-84 172 H-168 Z" fill={C.blanco} stroke={C.negro} strokeWidth="6" strokeLinejoin="round" /> : <path d="M-10 126 L10 126 L6 146 L14 196 L0 212 L-14 196 L-6 146 Z" fill={C.naranja} stroke={C.negro} strokeWidth="5" strokeLinejoin="round" />}
  </g>
);
const Mesa = () => {
  const a = useP(at(193)), b = useP(at(195));
  return (
    <>
      <Pop t={at(193)} style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center" }}><T s={58}>En la <N>misma mesa</N></T></Pop>
      <svg width="1080" height="330" viewBox="0 0 1080 330" style={{ position: "absolute", top: 212 }}>
        <g transform={`translate(${(1 - a) * -300} 0)`}><Persona x={330} c={C.gris} /></g>
        <g transform={`translate(${(1 - b) * 300} 0)`}><Persona x={750} c={C.naranja} laptop /></g>
        <rect x="150" y="234" width="780" height="26" rx="10" fill={C.negro} />
        <rect x="210" y="260" width="20" height="70" fill={C.negro} /><rect x="850" y="260" width="20" height="70" fill={C.negro} />
      </svg>
      <Pop t={at(193)} style={{ position: "absolute", left: 54, top: 262 }}><Pill s={34}>Dueño</Pill></Pop>
      <Pop t={at(195)} style={{ position: "absolute", right: 34, top: 262 }}><Pill s={34} naranja>Ingeniero</Pill></Pop>
    </>
  );
};

const Rasgo: React.FC<{ n: number; t: number; t2: number; a: React.ReactNode; b: React.ReactNode; icono: React.ReactNode }> = ({ n, t, t2, a, b, icono }) => (
  <Zona>
    <Pop t={t} style={{ ...card, width: 980, height: 350, padding: "0 44px", display: "flex", alignItems: "center", gap: 36 }}>
      <Num n={n} s={130} />
      <div style={{ flex: 1 }}><T s={60}>{a}</T><Pop t={t2}><T s={44} c={C.naranja} style={{ marginTop: 10 }}>{b}</T></Pop></div>
      {icono}
    </Pop>
  </Zona>
);
const IcoNegocio = () => {
  const p = useP(at(206));
  return (
    <svg width="190" height="190" viewBox="0 0 190 190">
      <circle cx="82" cy="82" r="66" fill={C.verde} stroke={C.negro} strokeWidth="9" />
      <line x1="132" y1="132" x2="178" y2="178" stroke={C.negro} strokeWidth="16" strokeLinecap="round" />
      {[34, 54, 76].map((h, i) => <rect key={i} x={48 + i * 26} y={118 - h * Math.min(1, p)} width="18" height={h * Math.min(1, p)} fill={i === 2 ? C.naranja : C.negro} />)}
    </svg>
  );
};
const IcoSistema = () => {
  const p = Math.min(1, useP(at(229)));
  const f = useCurrentFrame();
  const n: [number, number][] = [[30, 40], [30, 150], [160, 40], [160, 150]];
  return (
    <svg width="190" height="190" viewBox="0 0 190 190">
      {n.map(([x, y], i) => <line key={i} x1="95" y1="95" x2={95 + (x - 95) * p} y2={95 + (y - 95) * p} stroke={C.negro} strokeWidth="8" strokeDasharray="12 8" strokeDashoffset={-f} />)}
      {n.map(([x, y], i) => <rect key={i} x={x - 24} y={y - 24} width="48" height="48" rx="12" fill={C.blanco} stroke={C.negro} strokeWidth="7" transform={`translate(${(95 - x) * (1 - p)} ${(95 - y) * (1 - p)})`} />)}
      <circle cx="95" cy="95" r="40" fill={C.naranja} stroke={C.negro} strokeWidth="7" />
      <text x="95" y="110" textAnchor="middle" fontFamily={theme.font.titulo} fontWeight="700" fontSize="42" fill={C.blanco}>IA</text>
    </svg>
  );
};
const Traduce = () => {
  const p = Math.min(1, useP(at(255)));
  return (
    <>
      <div style={{ position: "absolute", left: 50, top: 132, display: "flex", alignItems: "center", gap: 24 }}>
        <Num n={3} s={100} /><Pop t={at(251)}><T s={52} style={{ whiteSpace: "nowrap" }}>Traduce lo técnico a <N>resultados</N></T></Pop>
      </div>
      <Pop t={at(253)} style={{ position: "absolute", left: 50, top: 262, width: 420, height: 250, ...{ background: C.negro, borderRadius: 26 }, padding: 34, boxSizing: "border-box" }}>
        {[[0, 190], [40, 260], [80, 170], [40, 220], [0, 120]].map(([x, w], i) => <div key={i} style={{ marginLeft: x, width: w, height: 18, borderRadius: 9, background: i % 2 ? C.naranja : C.verde, marginBottom: 20 }} />)}
      </Pop>
      <svg width="140" height="120" viewBox="0 0 140 120" style={{ position: "absolute", left: 470, top: 326, opacity: p }}><path d={`M20 60 H${20 + 84 * p} M${74 * p + 6} 26 L${84 * p + 26} 60 L${74 * p + 6} 94`} fill="none" stroke={C.naranja} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <Pop t={at(256)} style={{ position: "absolute", left: 610, top: 262, width: 420, height: 250, ...card, boxSizing: "border-box" }}>
        <svg width="414" height="244" viewBox="0 0 414 244">
          {[60, 96, 132, 180].map((h, i) => <rect key={i} x={48 + i * 84} y={212 - h * p} width="58" height={h * p} rx="6" fill={i === 3 ? C.naranja : C.negro} />)}
          <line x1="30" x2="384" y1="214" y2="214" stroke={C.negro} strokeWidth="6" strokeLinecap="round" />
        </svg>
      </Pop>
    </>
  );
};

const FDE = () => (
  <>
    <div style={{ position: "absolute", left: 40, right: 40, top: 136, display: "flex", gap: 16, justifyContent: "center" }}>
      {["Consultor", "Construye con IA", "Traduce"].map((x, i) => (
        <Pop key={x} t={at(275) + i * 0.25} style={{ ...card, borderRadius: 60, padding: "12px 26px 12px 14px", display: "flex", alignItems: "center", gap: 14 }}><Num n={i + 1} s={52} /><T s={36} style={{ whiteSpace: "nowrap" }}>{x}</T></Pop>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center" }}>
      <Pop t={at(280)} golpe><T s={106} c={C.naranja}>= Forward</T></Pop>
      <Pop t={at(281)} golpe><T s={106} c={C.naranja} style={{ whiteSpace: "nowrap" }}>Deployed Engineer</T></Pop>
    </div>
  </>
);

const Sueldo = () => {
  const f = useCurrentFrame() + Math.round(at(283) * FPS);
  const v = interpolate(f, [at(286) * FPS, at(289) * FPS + 6], [0, 280000], { ...clamp, easing: theme.ease.out });
  return (
    <>
      <Zona style={{ flexDirection: "column", gap: 8 }}>
        <Pop t={at(283)} style={{ display: "flex", alignItems: "center", gap: 22 }}><T s={54}>Desde</T></Pop>
        <T s={168} c={C.naranja} style={{ lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{(Math.round(v / 1000) * 1000).toLocaleString("en-US")} <span style={{ fontSize: 84 }}>USD</span></T>
        <Pop t={at(290)}><T s={50}>al año de base</T></Pop>
        <Pop t={at(291)} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 6 }}><T s={36} c={C.gris}>en empresas como</T><Logo l="anthropic" s={50} /><T s={40}>Anthropic</T></Pop>
      </Zona>
      <Fuente>Fuente: ofertas publicadas de Anthropic, 2026</Fuente>
    </>
  );
};
const Vacante = () => {
  const p = Math.min(1, useP(at(295)));
  return (
    <>
      <Pop t={at(293) - 0.1} style={{ position: "absolute", left: 50, top: 132, width: 690, height: 380, ...card, background: "#FAF9F5", overflow: "hidden", boxSizing: "border-box", padding: "26px 24px" }}>
        <Img src={R("img/v_top.png")} style={{ width: 636, display: "block" }} />
        <div style={{ height: 3, background: C.negro, margin: "24px 0" }} />
        <div style={{ position: "relative", width: 636, height: 160, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 4, top: 74, height: 62, width: 590 * p, background: C.naranja, opacity: 0.35, borderRadius: 8 }} />
          <Img src={R("img/v_sal.png")} style={{ width: 1330, display: "block", mixBlendMode: "multiply" }} />
        </div>
      </Pop>
      <Pop t={at(294)} golpe style={{ position: "absolute", left: 770, top: 210, width: 270, textAlign: "center" }}><T s={150} c={C.naranja} style={{ lineHeight: 0.9 }}>+</T><T s={64}>más bonos</T></Pop>
      <Fuente>Vacante real · Fuente: Anthropic, dic 2026 · job-boards.greenhouse.io</Fuente>
    </>
  );
};

const Lampara = () => {
  const on = Math.min(1, useP(at(318) - 0.15, true));
  return (
    <>
      <Zona style={{ gap: 56 }}>
        <svg width="250" height="330" viewBox="0 0 200 260" style={{ flex: "none" }}>
          {[-60, -30, 0, 30, 60].map((a) => <line key={a} x1="100" y1={8 + 14 * (1 - on)} x2="100" y2="28" transform={`rotate(${a} 100 112)`} stroke={C.naranja} strokeWidth="9" strokeLinecap="round" opacity={on} />)}
          <path d="M62 178 C62 158 40 146 40 108 A60 60 0 0 1 160 108 C160 146 138 158 138 178 Z" fill={on > 0.3 ? C.naranja : C.blanco} stroke={C.negro} strokeWidth="8" strokeLinejoin="round" />
          <path d="M82 176 L82 130 L100 146 L118 130 L118 176" fill="none" stroke={C.negro} strokeWidth="6" strokeLinejoin="round" />
          <rect x="66" y="184" width="68" height="16" rx="8" fill={C.negro} /><rect x="72" y="206" width="56" height="16" rx="8" fill={C.negro} /><rect x="84" y="228" width="32" height="14" rx="7" fill={C.negro} />
        </svg>
        <div><Pop t={at(310)}><T s={70}>Los dueños no dimensionan</T></Pop><Pop t={at(317)} golpe><T s={112} c={C.naranja} style={{ marginTop: 8 }}>el potencial</T></Pop></div>
      </Zona>
    </>
  );
};

const Titular: React.FC<{ img: string; t: number; w: number; bg: string; style: React.CSSProperties }> = ({ img, t, w, bg, style }) => (
  <Pop t={t} golpe style={{ position: "absolute", border: theme.card.border, borderRadius: 22, overflow: "hidden", background: bg, ...style }}><Img src={R(`img/${img}`)} style={{ width: w, display: "block" }} /></Pop>
);
const Titulares = () => (
  <>
    <Titular img="t_semafor.png" t={at(319)} w={570} bg="#F8F4D7" style={{ left: 40, top: 136 }} />
    <Titular img="t_tc.png" t={at(321)} w={550} bg="#0A8935" style={{ left: 60, top: 270 }} />
    <Titular img="t_fortune.png" t={at(323)} w={400} bg="#fff" style={{ left: 640, top: 200 }} />
    <Fuente>Fuente: Semafor, jul 2025 · TechCrunch, jul 2026 · Fortune, sep 2026</Fuente>
  </>
);

const Logos = () => {
  const L = [["anthropic", "Anthropic"], ["openai", "OpenAI"], ["palantir", "Palantir"], ["google", "Google"], ["microsoft", "Microsoft"], ["meta", "Meta"]];
  return (
    <>
      <Pop t={at(331) - 0.1} style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center" }}><T s={52}>Ya <N>contratan</N> este rol</T></Pop>
      <div style={{ position: "absolute", left: 60, right: 60, top: 206, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 }}>
        {L.map(([l, n], i) => (
          <Pop key={l} t={at(331) + 0.1 + i * 0.16} golpe style={{ ...card, height: 140, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}><Logo l={l} s={66} /><T s={38}>{n}</T></Pop>
        ))}
      </div>
      <Fuente>Fuente: Fortune, 3 sep 2026</Fuente>
    </>
  );
};

const Oportunidades = () => {
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: 600, overflow: "hidden" }}><Vid v="15" /></div>
      <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 600, overflow: "hidden", borderLeft: `6px solid ${C.naranja}` }}><Vid v="132" /></div>
      <Pop t={at(344)} style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center" }}><Pill naranja s={76}>Oportunidades</Pill></Pop>
      <Pop t={at(347)} style={{ position: "absolute", left: 40, bottom: 66 }}><Pill s={42}>para negocios</Pill></Pop>
      <Pop t={at(350)} style={{ position: "absolute", left: 586, bottom: 66 }}><Pill s={42}>y personas</Pill></Pop>
    </>
  );
};

const Share: React.FC<{ s: number; t: number }> = ({ s, t }) => {
  const p = Math.min(1, useP(t));
  return (
    <svg width={s} height={s} viewBox="0 0 200 200" style={{ flex: "none" }}>
      <path d={`M56 100 L${56 + 90 * p} ${100 - 54 * p} M56 100 L${56 + 90 * p} ${100 + 54 * p}`} stroke={C.negro} strokeWidth="13" strokeLinecap="round" />
      <circle cx="52" cy="100" r="33" fill={C.naranja} stroke={C.negro} strokeWidth="8" />
      {[46, 154].map((y) => <circle key={y} cx={148} cy={y} r={33 * p} fill={C.naranja} stroke={C.negro} strokeWidth={8 * p} />)}
    </svg>
  );
};
const Opinas = () => <Zona><Pop t={at(352)} golpe><T s={150}>¿Qué <N>opinas</N>?</T></Pop></Zona>;
const Comparte = () => (
  <Zona style={{ gap: 40 }}>
    <Share s={270} t={at(360)} />
    <div><Pop t={at(358)} golpe><T s={112} c={C.naranja}>Compártelo</T></Pop><Pop t={at(361)}><T s={54} style={{ marginTop: 10 }}>con quien debería saberlo</T></Pop></div>
  </Zona>
);

/* ───────── Línea de tiempo ───────── */
type Clip = { id: string; t: number; el: React.ReactNode; panel?: boolean };
export const CLIPS: Clip[] = [
  { id: "T1_B1a_reloj", t: 0, el: <Reloj /> },
  { id: "T1_B1b_te_funciona", t: at(15), el: <><Vid v="132" /><Tag t={at(20)}>Te puede funcionar mucho</Tag></> },
  { id: "T1_B2a_nuevo_rol", t: at(27), el: <><Vid v="29" /><Tag t={at(29)} naranja s={56}>Nuevo rol de moda en EE. UU.</Tag></> },
  { id: "T1_B2b_mapa", t: at(40), el: <Mapa /> },
  { id: "T2_B3a_barras", t: at(49), el: <Barras /> },
  { id: "T2_B3b_6_veces", t: at(73), el: <Seis /> },
  { id: "T3_B4a_empresas_personas", t: at(88), el: <Mitades /> },
  { id: "T3_B4b_lideres_ia", t: at(99), el: <Lideres /> },
  { id: "T3_B4c_copia", t: at(112), el: <Copia /> },
  { id: "T3_B4d_ventajas", t: at(125), el: <><Vid v="8" /><Tag t={at(127)}>Aprovecha las ventajas</Tag></> },
  { id: "T3_B5a_mismo_modelo", t: at(134), el: <Mismo /> },
  { id: "T3_B5b_openai", t: at(154), el: <><Foto src="openai.jpg" pos="50% 40%" /><Tag t={at(157)} b={92}>Lo mismo que usan las más grandes</Tag><Fuente claro>Oficinas de OpenAI, San Francisco · Foto: Coolcaesar, CC BY 4.0</Fuente></> },
  { id: "T3_B5c_google", t: at(162), el: <><Foto src="google.jpg" /><Tag t={0} b={92}>Lo mismo que usan las más grandes</Tag><Fuente claro>Campus de Google, Mountain View · Foto: Austin McKinley, CC BY 3.0</Fuente></> },
  { id: "T3_B6_gana", t: at(170), el: <Gana /> },
  { id: "T4_B7a_dueno", t: at(184), el: <><Vid v="118" /><Tag t={at(189)}>Dueño de empresa tradicional</Tag></> },
  { id: "T4_B7b_misma_mesa", t: at(193), el: <Mesa /> },
  { id: "T4_B8a_consultor", t: at(201), el: <Rasgo n={1} t={at(201)} t2={at(205)} a="Consultor" b="con visión de negocio" icono={<IcoNegocio />} /> },
  { id: "T4_B8b_entiende", t: at(209), el: <><Vid v="3" /><NumEsq n={1} /><Tag t={at(211)}>Entiende el problema a fondo</Tag></> },
  { id: "T4_B9a_sistemas_ia", t: at(220), el: <Rasgo n={2} t={at(220)} t2={at(231)} a="Construye sistemas con IA" b="dentro de la operación" icono={<IcoSistema />} /> },
  { id: "T4_B9b_operacion", t: at(233), el: <><Vid v="120" /><NumEsq n={2} /><Tag t={at(241)}>Dentro de la operación</Tag></> },
  { id: "T4_B9c_equipo", t: at(246), el: <><Vid v="4" /><NumEsq n={2} /><Tag t={at(247)}>En equipo con el director</Tag></> },
  { id: "T4_B10a_traduce", t: at(251), el: <Traduce /> },
  { id: "T4_B10b_resultados", t: at(259), el: <><Vid v="7" /><NumEsq n={3} /><Tag t={at(268)} naranja>Habla de resultados</Tag></> },
  { id: "T4_B11_fde", t: at(275), el: <FDE /> },
  { id: "T5_B12a_sueldo", t: at(283), el: <Sueldo /> },
  { id: "T5_B12b_vacante_real", t: at(293) - 0.1, el: <Vacante /> },
  { id: "T6_B13a_duenos", t: at(302), el: <><Vid v="112" /><Tag t={at(306)}>Quieren implementar IA</Tag></> },
  { id: "T6_B13b_potencial", t: at(310), el: <Lampara /> },
  { id: "T6_B13c_titulares", t: at(319), el: <Titulares /> },
  { id: "T6_B13d_ya_contratan", t: at(331) - 0.1, el: <Logos /> },
  { id: "T6_B14_oportunidades", t: at(342), el: <Oportunidades /> },
  { id: "T6_B15a_que_opinas", t: at(352), el: <Opinas /> },
  { id: "T6_B15b_comparte", t: at(358), el: <Comparte /> },
  { id: "T6_B15c_con_quien", t: at(365), el: <><Vid v="77" /><Tag t={at(366)} naranja s={48}>Con quien debería saberlo</Tag></> },
];
export const DUR = reel.duracion;

export const Panel: React.FC = () => (
  <AbsoluteFill style={{ background: C.verde }}>
    {CLIPS.map((c, i) => {
      const a = Math.round(c.t * FPS), b = Math.round((CLIPS[i + 1]?.t ?? DUR + 1) * FPS);
      return (
        <Sequence key={c.id} from={a} durationInFrames={b - a}>
          <Ini.Provider value={a / FPS}><AbsoluteFill style={{ background: C.verde, overflow: "hidden" }}>{c.el}</AbsoluteFill></Ini.Provider>
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

// Tarjeta final a pantalla completa (entra cuando Manuel ya terminó de hablar).
export const Cierre: React.FC = () => (
  <AbsoluteFill style={{ background: C.verde, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
    <Pop t={0} golpe><T s={150}>¿Qué opinas?</T></Pop>
    <div style={{ margin: "60px 0" }}><Share s={340} t={0.2} /></div>
    <Pop t={0.35}><T s={104} c={C.naranja}>Compártelo</T><T s={64} style={{ marginTop: 14 }}>con quien debería saberlo</T></Pop>
  </AbsoluteFill>
);
