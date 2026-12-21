// B-rolls del reel "fde": panel superior de 1080×600 (2.5 in de una pantalla de 8 in).
// Cada escena arranca en una palabra (índice en reel.palabras), no en un segundo fijo.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

const { color, font } = theme;
export const PANEL_H = 600;
const R = "reels/fde/";
const CENTRO_Y = 335; // centro útil: libra la barra de Instagram y el fundido de abajo

// t = segundos desde el inicio de la escena; w(i) = segundo (relativo a la escena) de la palabra i
export type Ctx = { t: number; w: (i: number) => number };

export const useP = (desde: number, tipo: keyof typeof theme.spring = "suave") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(desde * fps), fps, config: theme.spring[tipo] });
};
const Sale: React.FC<{ en?: number; dy?: number; tipo?: "suave" | "golpe"; style?: React.CSSProperties; children: React.ReactNode }> = ({ en = 0, dy = 40, tipo = "suave", style, children }) => {
  const p = useP(en, tipo);
  return <div style={{ opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * dy}px) scale(${0.86 + 0.14 * p})`, ...style }}>{children}</div>;
};

const Clip: React.FC<{ id: string | number }> = ({ id }) => (
  <OffthreadVideo src={staticFile(`${R}clips/${id}.mp4`)} muted style={{ width: 1080, height: 600, objectFit: "cover" }} />
);
const Foto: React.FC<{ src: string; pos?: string; dir?: 1 | -1 }> = ({ src, pos = "50% 50%", dir = 1 }) => {
  const f = useCurrentFrame();
  const z = 1.04 + Math.min(f, 200) * 0.0006;
  return <Img src={staticFile(`${R}img/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z}) translateX(${dir * f * 0.05}px)` }} />;
};
const Pill: React.FC<{ children: React.ReactNode; naranja?: boolean; size?: number }> = ({ children, naranja, size = 54 }) => (
  <div style={{ display: "inline-block", background: naranja ? color.naranja : color.negro, color: color.blanco, fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.1, padding: `${size * 0.26}px ${size * 0.6}px ${size * 0.32}px`, borderRadius: 999, whiteSpace: "nowrap" }}>{children}</div>
);
// Etiqueta sobre video/foto real
const Etiqueta: React.FC<{ en?: number; naranja?: boolean; size?: number; children: React.ReactNode }> = ({ en = 0.15, naranja, size, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 412, display: "flex", justifyContent: "center" }}>
    <Sale en={en}><Pill naranja={naranja} size={size}>{children}</Pill></Sale>
  </div>
);
const Tarjeta: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: color.blanco, border: theme.card.border, borderRadius: 28, ...style }}>{children}</div>
);
const Fuente: React.FC<{ children: string; claro?: boolean }> = ({ children, claro }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 518, textAlign: "center", fontFamily: font.texto, fontWeight: 600, fontSize: 24, color: color.gris }}>
    <span style={claro ? { background: color.blanco, padding: "4px 16px", borderRadius: 10 } : undefined}>{children}</span>
  </div>
);
const Credito: React.FC<{ children: string; lado?: "l" | "r" }> = ({ children, lado = "l" }) => (
  <div style={{ position: "absolute", [lado === "l" ? "left" : "right"]: 24, top: 528, fontFamily: font.texto, fontWeight: 600, fontSize: 17, color: color.blanco, background: color.negro, padding: "3px 12px", borderRadius: 8 }}>{children}</div>
);
const Plano: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: color.verde, height: PANEL_H }}>
    <div style={{ position: "absolute", left: 50, right: 50, top: CENTRO_Y, transform: "translateY(-50%)", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>{children}</div>
  </AbsoluteFill>
);
const Tit: React.FC<{ size?: number; c?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ size = 92, c = color.negro, style, children }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.02em", color: c, ...style }}>{children}</div>
);
const N: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: color.naranja }}>{children}</span>;
// Logos oficiales, en blanco y negro
export type Marca = "openai" | "anthropic" | "accenture" | "mckinsey" | "bcg" | "capgemini";
const ANCHO: Record<Marca, number> = { openai: 1, anthropic: 1.05, accenture: 0.9, mckinsey: 1, bcg: 0.52, capgemini: 0.98 };
const Logo: React.FC<{ m: Marca; w: number }> = ({ m, w }) => (
  <Img src={staticFile(`${R}logos/${m}.svg`)} style={{ width: w * ANCHO[m], filter: "brightness(0)", display: "block" }} />
);
const LogoCard: React.FC<{ m: Marca; w?: number; h?: number }> = ({ m, w = 380, h = 130 }) => (
  <Tarjeta style={{ width: w, height: h, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo m={m} w={w * 0.72} /></Tarjeta>
);
const Tachado: React.FC<{ en: number; children: React.ReactNode }> = ({ en, children }) => {
  const p = useP(en, "rapido");
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <span style={{ position: "absolute", left: -10, right: -10, top: "56%", height: "0.09em", borderRadius: 6, background: color.naranja, transform: `scaleX(${p})`, transformOrigin: "left" }} />
    </span>
  );
};
// Dos mitades (fotos reales) con su logo; la segunda entra con su palabra
type Lado = { foto: string; pos?: string; m?: Marca; nombre?: string; cargo?: string; credito: string };
const Dupla: React.FC<{ a: Lado; b: Lado; enB: number }> = ({ a, b, enB }) => {
  const p = useP(enB, "suave");
  const lado = (l: Lado, i: number) => (
    <div style={{ position: "absolute", left: i ? 543 : 0, top: 0, width: 537, height: 600, overflow: "hidden", transform: i ? `translateX(${(1 - p) * 540}px)` : undefined }}>
      <Foto src={l.foto} pos={l.pos} dir={i ? -1 : 1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: l.m ? 385 : 400, display: "flex", justifyContent: "center" }}>
        <Sale en={(i ? enB : 0) + 0.1}>
          {l.m ? <LogoCard m={l.m} w={400} h={120} /> : (
            <Tarjeta style={{ padding: "12px 28px 14px", textAlign: "center" }}>
              <Tit size={42}>{l.nombre}</Tit>
              <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 26, color: color.gris }}>{l.cargo}</div>
            </Tarjeta>
          )}
        </Sale>
      </div>
      <Credito lado={i ? "r" : "l"}>{l.credito}</Credito>
    </div>
  );
  return <AbsoluteFill style={{ background: color.verde }}>{lado(a, 0)}{lado(b, 1)}</AbsoluteFill>;
};

// Frase que se ilumina palabra por palabra conforme Manuel la dice
const Ilumina: React.FC<{ t: number; partes: { x: string; en: number; n?: boolean }[]; size: number }> = ({ t, partes, size }) => (
  <Tit size={size} style={{ lineHeight: 1.18 }}>
    {partes.map((p, i) => (
      <span key={i} style={{ color: t >= p.en ? (p.n ? color.naranja : color.negro) : color.gris, opacity: t >= p.en ? 1 : 0.3 }}>{p.x} </span>
    ))}
  </Tit>
);

export type Escena = {
  desde: number; // índice de palabra
  id: string; // toma_broll, para exportar los clips sueltos
  sfx?: { en: number; s: "whoosh" | "pop" | "click" | "tick" }[]; // en = índice de palabra
  render: (c: Ctx) => React.ReactNode;
};

const Barras: React.FC<Ctx> = ({ t, w }) => {
  const a = useP(w(256), "suave");
  const b = interpolate(t, [w(262), w(262) + 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const MAX = 300;
  const val = Math.round(35745 * b).toLocaleString("en-US");
  const barra = (h: number, c: string) => <div style={{ width: 210, height: h, background: c, borderRadius: "14px 14px 0 0" }} />;
  const num = (s: string, c: string, o: number) => <Tit size={60} c={c} style={{ opacity: o, marginBottom: 4 }}>{s}</Tit>;
  return (
    <AbsoluteFill style={{ background: color.verde, height: PANEL_H }}>
      <div style={{ position: "absolute", left: 60, top: 180, width: 390 }}>
        <Tit size={50}>Vacantes de Forward Deployed Engineer</Tit>
        <div style={{ marginTop: 22, opacity: b }}><Pill naranja size={46}>6 veces más</Pill></div>
      </div>
      <div style={{ position: "absolute", left: 470, right: 50, top: 100, height: 370, display: "flex", alignItems: "flex-end", justifyContent: "space-around", borderBottom: `4px solid ${color.negro}` }}>
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>{num("5,833", color.negro, a)}{barra(MAX * (5833 / 35745) * a, color.negro)}</div>
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>{num(val, color.naranja, b > 0 ? 1 : 0)}{barra(MAX * b, color.naranja)}</div>
      </div>
      <div style={{ position: "absolute", left: 470, right: 50, top: 476, display: "flex", justifyContent: "space-around", fontFamily: font.titulo, fontWeight: 700, fontSize: 32, color: color.negro }}>
        <span style={{ width: 210, textAlign: "center" }}>2025</span><span style={{ width: 210, textAlign: "center" }}>2026</span>
      </div>
      <Fuente>Fuente: FourWeekMBA, dic 2026 · ene–nov</Fuente>
    </AbsoluteFill>
  );
};

const Ingresos: React.FC<Ctx> = ({ w }) => {
  const p = useP(w(71), "suave");
  return (
    <AbsoluteFill style={{ background: color.verde, height: PANEL_H }}>
      <div style={{ position: "absolute", left: 50, top: 175, display: "flex", flexDirection: "column", gap: 26 }}>
        <Sale><LogoCard m="openai" w={370} h={140} /></Sale>
        <Sale en={0.12}><LogoCard m="anthropic" w={370} h={140} /></Sale>
      </div>
      <svg width="270" height="150" style={{ position: "absolute", left: 435, top: 250 }}>
        <line x1={250} x2={250 - 195 * p} y1={96} y2={96} stroke={color.naranja} strokeWidth={16} strokeLinecap="round" />
        <path d="M62 60 L22 96 L62 132" fill="none" stroke={color.naranja} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.8 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", left: 420, width: 300, top: 222, textAlign: "center", opacity: p }}><Tit size={50} c={color.naranja}>Ingresos</Tit></div>
      <div style={{ position: "absolute", right: 50, top: 175 }}>
        <Sale en={0.2}>
          <Tarjeta style={{ width: 300, height: 306, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
            <svg width="150" height="140" viewBox="0 0 150 140" fill="none" stroke={color.negro} strokeWidth={7} strokeLinejoin="round">
              <path d="M12 132 V58 L50 80 V58 L88 80 V20 H112 V132 Z" /><path d="M112 62 H138 V132 H112" /><path d="M30 104 H44 M60 104 H74" stroke={color.naranja} strokeWidth={10} />
            </svg>
            <Tit size={46}>Empresas</Tit>
          </Tarjeta>
        </Sale>
      </div>
    </AbsoluteFill>
  );
};

const Noventa: React.FC<Ctx> = ({ t, w }) => {
  const g = useP(w(117), "golpe");
  const n = Math.round(interpolate(t, [w(117) - 0.1, w(117) + 0.6], [0, 95], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <AbsoluteFill style={{ background: color.verde, height: PANEL_H }}>
      <div style={{ position: "absolute", left: 50, top: 190, width: 520 }}>
        <Tit size={230} c={color.naranja} style={{ lineHeight: 0.95, transform: `scale(${0.7 + 0.3 * g})`, transformOrigin: "left center" }}>{n}%</Tit>
        <Sale en={w(120)}><Tit size={50} style={{ marginTop: 8 }}>de los pilotos de IA fallaban</Tit></Sale>
      </div>
      <div style={{ position: "absolute", right: 56, top: 178, width: 400, display: "grid", gridTemplateColumns: "repeat(10,1fr)", gap: 8 }}>
        {Array.from({ length: 100 }, (_, i) => <div key={i} style={{ height: 25, borderRadius: 6, background: i < n ? color.naranja : color.negro }} />)}
      </div>
      <Fuente>Fuente: MIT, 2025</Fuente>
    </AbsoluteFill>
  );
};

const Cierre: React.FC<{ t: number; partes: { x: string; en: number; n?: boolean }[] }> = (p) => <Plano><Ilumina t={p.t} size={88} partes={p.partes} /></Plano>;

export const ESCENAS: Escena[] = [
  // TOMA 1 · Gancho
  { desde: 0, id: "T1_B1_como_adaptar", sfx: [{ en: 1, s: "pop" }], render: () => (
    <AbsoluteFill><Clip id={23237} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 215 }}>
        <Sale tipo="golpe"><Tarjeta style={{ padding: "22px 30px 30px", textAlign: "center" }}><Tit size={92}>¿Cómo adaptar tu empresa a la <N>IA</N>?</Tit></Tarjeta></Sale>
      </div>
    </AbsoluteFill>) },
  { desde: 11, id: "T1_B1_como_adaptar", render: () => <AbsoluteFill><Clip id={15596} /></AbsoluteFill> },
  { desde: 18, id: "T1_B2_industria_tradicional", render: () => <AbsoluteFill><Clip id={47755} /><Etiqueta>Empresas tradicionales</Etiqueta></AbsoluteFill> },
  { desde: 21, id: "T1_B2_industria_tradicional", sfx: [{ en: 25, s: "pop" }], render: ({ w }) => <AbsoluteFill><Clip id={34612} /><Etiqueta en={w(23)} naranja size={84}>+10 años</Etiqueta></AbsoluteFill> },
  { desde: 28, id: "T1_B2_industria_tradicional", render: () => <AbsoluteFill><Clip id={47295} /><Etiqueta size={50}>+10 años · industria tradicional</Etiqueta></AbsoluteFill> },
  { desde: 33, id: "T1_B3_es_lo_que_funciona", sfx: [{ en: 41, s: "click" }, { en: 53, s: "pop" }], render: ({ w }) => (
    <Plano>
      <Sale><Tit size={80}>No es <Tachado en={w(41)}>opinión</Tachado>:</Tit></Sale>
      <Sale en={w(47)} tipo="golpe"><Tit size={116} style={{ marginTop: 16 }}>es lo que <N>funciona</N></Tit></Sale>
    </Plano>) },
  // TOMA 2 · A quién le conviene
  { desde: 54, id: "T2_B4_ingresos_empresas", sfx: [{ en: 54, s: "whoosh" }], render: ({ w }) => <AbsoluteFill><Clip id={46680} /><Etiqueta en={w(56)}>La mayoría del ingreso…</Etiqueta></AbsoluteFill> },
  { desde: 62, id: "T2_B4_ingresos_empresas", render: ({ w }) => (
    <Dupla enB={w(65)} a={{ foto: "openai_hq.jpg", m: "openai", credito: "Foto: Coolcaesar · CC BY 4.0" }} b={{ foto: "anthropic_hq.jpg", m: "anthropic", pos: "42% 50%", credito: "Foto: DSIT · CC BY 2.0" }} />) },
  { desde: 68, id: "T2_B4_ingresos_empresas", sfx: [{ en: 71, s: "pop" }], render: (c) => <Ingresos {...c} /> },
  { desde: 76, id: "T2_B4_ingresos_empresas", render: () => (
    <Dupla enB={0.08} a={{ foto: "altman.jpg", pos: "50% 4%", nombre: "Sam Altman", cargo: "OpenAI", credito: "Foto: S. Jurvetson · CC BY 2.0" }} b={{ foto: "amodei.jpg", pos: "44% 30%", nombre: "Dario Amodei", cargo: "Anthropic", credito: "Foto: TechCrunch · CC BY 2.0" }} />) },
  { desde: 84, id: "T2_B4_ingresos_empresas", render: () => <AbsoluteFill><Clip id={13327} /><Etiqueta>Les conviene que tú uses IA</Etiqueta></AbsoluteFill> },
  { desde: 90, id: "T2_B4_ingresos_empresas", render: ({ w }) => <AbsoluteFill><Clip id={8843} /><Etiqueta en={w(96)} naranja>Nadie sabía cómo</Etiqueta></AbsoluteFill> },
  // TOMA 3 · El problema
  { desde: 101, id: "T3_B5_95_por_ciento_MIT", sfx: [{ en: 107, s: "pop" }], render: ({ w }) => <AbsoluteFill><Foto src="mit.jpg" pos="50% 62%" /><Etiqueta en={w(105)}>Estudio del MIT</Etiqueta><Credito>Foto: Madcoverboy · CC BY-SA 3.0</Credito></AbsoluteFill> },
  { desde: 113, id: "T3_B5_95_por_ciento_MIT", sfx: [{ en: 118, s: "tick" }], render: (c) => <Noventa {...c} /> },
  { desde: 124, id: "T3_B6_dinero_sobre_la_mesa", render: ({ w }) => (
    <AbsoluteFill><Clip id={36897} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, display: "flex", justifyContent: "center" }}><Sale en={w(127)}><Pill naranja size={56}>Un problema grande</Pill></Sale></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, display: "flex", justifyContent: "center", gap: 36 }}><Sale en={w(131)}><LogoCard m="openai" /></Sale><Sale en={w(131) + 0.12}><LogoCard m="anthropic" /></Sale></div>
    </AbsoluteFill>) },
  { desde: 134, id: "T3_B6_dinero_sobre_la_mesa", render: ({ w }) => <AbsoluteFill><Clip id={47017} /><Etiqueta en={w(136)}>Dinero sobre la mesa</Etiqueta></AbsoluteFill> },
  { desde: 140, id: "T3_B6_dinero_sobre_la_mesa", render: ({ w }) => <AbsoluteFill><Clip id={18302} /><Etiqueta en={w(141)} naranja size={50}>Dinero que no se está cobrando</Etiqueta></AbsoluteFill> },
  // TOMA 4 · Lo que dijo OpenAI
  { desde: 148, id: "T4_B7_cita_openai", render: ({ w }) => (
    <AbsoluteFill><Foto src="openai_hq.jpg" pos="50% 40%" dir={-1} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}><Sale en={w(150)}><LogoCard m="openai" w={540} h={170} /></Sale></div>
      <Credito>Foto: Coolcaesar · CC BY 4.0</Credito>
    </AbsoluteFill>) },
  { desde: 155, id: "T4_B7_cita_openai", sfx: [{ en: 155, s: "pop" }], render: ({ t, w }) => (
    <Plano>
      <Tarjeta style={{ width: 980, padding: "26px 40px 32px", marginTop: -8 }}>
        <Ilumina t={t} size={50} partes={[
          { x: "“El límite", en: w(155), n: true }, { x: "para que las empresas", en: w(157) }, { x: "saquen valor de la IA", en: w(161) },
          { x: "no es la inteligencia del modelo;", en: w(167), n: true },
          { x: "es cómo se construyen y operan los agentes", en: w(173) }, { x: "en sus organizaciones”", en: w(180) },
        ]} />
      </Tarjeta>
      <div style={{ position: "absolute", top: "100%", marginTop: 14, fontFamily: font.texto, fontWeight: 600, fontSize: 24, color: color.gris }}>Fuente: OpenAI, feb 2026</div>
    </Plano>) },
  { desde: 173, id: "T4_B7_cita_openai", render: ({ t, w }) => (
    <AbsoluteFill><Clip id={23200} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 212 }}>
        <Sale><Tarjeta style={{ padding: "20px 34px 28px", textAlign: "center" }}>
          <Ilumina t={t} size={60} partes={[{ x: "“…es cómo se construyen y operan los agentes", en: w(174), n: true }, { x: "en sus organizaciones”", en: w(180) }]} />
        </Tarjeta></Sale>
      </div>
      <Fuente claro>Fuente: OpenAI, feb 2026</Fuente>
    </AbsoluteFill>) },
  // TOMA 5 · Lo que hicieron
  { desde: 184, id: "T5_B8_consultoras", render: () => (
    <AbsoluteFill><Plano><Sale><Img src={staticFile(`${R}img/techcrunch.png`)} style={{ width: 800, border: theme.card.border, borderRadius: 28, display: "block" }} /></Sale></Plano><Fuente>Fuente: TechCrunch, 23 feb 2026</Fuente></AbsoluteFill>) },
  { desde: 188, id: "T5_B8_consultoras", render: () => <AbsoluteFill><Clip id={46755} /><Etiqueta naranja>Se aliaron</Etiqueta></AbsoluteFill> },
  { desde: 192, id: "T5_B8_consultoras", sfx: [{ en: 193, s: "pop" }], render: () => (
    <Plano><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
      {(["accenture", "mckinsey", "bcg", "capgemini"] as Marca[]).map((m, i) => <Sale key={m} en={i * 0.12}><LogoCard m={m} w={450} h={160} /></Sale>)}
    </div></Plano>) },
  { desde: 198, id: "T5_B8_consultoras", render: ({ w }) => (
    <AbsoluteFill><Clip id={23116} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}><Sale en={w(199)} tipo="golpe"><LogoCard m="accenture" w={560} h={200} /></Sale></div>
    </AbsoluteFill>) },
  { desde: 200, id: "T5_B8_consultoras", render: () => (
    <AbsoluteFill><Foto src="mckinsey.jpg" pos="50% 74%" />
      <div style={{ position: "absolute", right: 60, top: 230 }}><Sale en={0.05} tipo="golpe"><LogoCard m="mckinsey" w={500} h={170} /></Sale></div>
      <Credito>Foto: J. Michalski · CC BY-SA 2.0</Credito>
    </AbsoluteFill>) },
  { desde: 203, id: "T5_B8_consultoras", render: () => (
    <Dupla enB={0.08} a={{ foto: "bcg.jpg", pos: "50% 8%", m: "bcg", credito: "Foto: A. Suresh · CC BY 4.0" }} b={{ foto: "capgemini.jpg", pos: "58% 60%", m: "capgemini", credito: "Foto: Like tears in rain · CC BY-SA 4.0" }} />) },
  { desde: 206, id: "T5_B9_ingeniero_con_cliente", render: ({ w }) => <AbsoluteFill><Clip id={41643} /><Etiqueta en={w(211)}>Sus propios ingenieros</Etiqueta></AbsoluteFill> },
  { desde: 214, id: "T5_B9_ingeniero_con_cliente", sfx: [{ en: 215, s: "pop" }], render: () => <AbsoluteFill><Clip id={46677} /><Etiqueta naranja>Ingeniero + cliente</Etiqueta></AbsoluteFill> },
  { desde: 219, id: "T5_B9_ingeniero_con_cliente", render: () => <AbsoluteFill><Clip id={13231} /></AbsoluteFill> },
  { desde: 227, id: "T5_B10_forward_deployed_engineer", sfx: [{ en: 235, s: "whoosh" }], render: ({ w }) => (
    <Plano>
      <Sale><Pill size={42}>Un término nuevo</Pill></Sale>
      <div style={{ height: 22 }} />
      <Sale en={w(235)} tipo="golpe"><Tit size={124} c={color.naranja} style={{ lineHeight: 1 }}>Forward</Tit></Sale>
      <Sale en={w(236)} tipo="golpe"><Tit size={92} c={color.naranja}>Deployed Engineer</Tit></Sale>
    </Plano>) },
  { desde: 238, id: "T5_B11_vacantes", render: () => <AbsoluteFill><Clip id={23158} /><Etiqueta>Un rol en crecimiento</Etiqueta></AbsoluteFill> },
  { desde: 245, id: "T5_B11_vacantes", sfx: [{ en: 247, s: "tick" }], render: ({ w }) => (
    <AbsoluteFill><Plano>
      <Sale en={w(246)} tipo="golpe"><Tit size={210} c={color.naranja} style={{ lineHeight: 0.95 }}>+6 veces</Tit></Sale>
      <Sale en={w(250)}><Tit size={72} style={{ marginTop: 20 }}>de 2025 a 2026</Tit></Sale>
    </Plano><Fuente>Fuente: FourWeekMBA, dic 2026</Fuente></AbsoluteFill>) },
  { desde: 253, id: "T5_B11_vacantes", sfx: [{ en: 258, s: "tick" }, { en: 263, s: "pop" }], render: (c) => <Barras {...c} /> },
  // TOMA 6 · Qué es
  { desde: 266, id: "T6_B12_negocio_tecnico_facil", render: ({ w }) => <AbsoluteFill><Clip id={4547} /><Etiqueta en={w(275)}>Dentro de tu operación</Etiqueta></AbsoluteFill> },
  { desde: 280, id: "T6_B12_negocio_tecnico_facil", render: ({ w }) => <AbsoluteFill><Clip id={4705} /><Etiqueta en={w(282)}>Entiende tu negocio</Etiqueta></AbsoluteFill> },
  { desde: 287, id: "T6_B12_negocio_tecnico_facil", render: () => <AbsoluteFill><Clip id={23243} /><Etiqueta>Habla contigo</Etiqueta></AbsoluteFill> },
  { desde: 292, id: "T6_B12_negocio_tecnico_facil", sfx: [{ en: 295, s: "pop" }, { en: 298, s: "pop" }, { en: 304, s: "pop" }], render: ({ w }) => (
    <Plano>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Sale en={w(293)}><Tarjeta style={{ padding: "24px 44px 32px" }}><Tit size={76}>Negocio</Tit></Tarjeta></Sale>
        <Sale en={w(296)}><Tit size={90} c={color.naranja}>+</Tit></Sale>
        <Sale en={w(297)}><Tarjeta style={{ padding: "24px 44px 32px" }}><Tit size={76}>Técnico</Tit></Tarjeta></Sale>
      </div>
      <Sale en={w(302)}><div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 26 }}><Tit size={90} c={color.naranja}>+</Tit><Pill naranja size={76}>Lenguaje fácil</Pill></div></Sale>
    </Plano>) },
  { desde: 310, id: "T6_B13_proveedor_aliado", sfx: [{ en: 317, s: "click" }, { en: 323, s: "pop" }], render: ({ w }) => (
    <Plano>
      <Sale><Tit size={96} c={color.gris}><Tachado en={w(316) + 0.15}>Proveedor</Tachado></Tit></Sale>
      <Sale en={w(319)} tipo="golpe"><Tit size={170} c={color.naranja} style={{ marginTop: 14, lineHeight: 1 }}>Aliado</Tit></Sale>
    </Plano>) },
  { desde: 324, id: "T6_B13_proveedor_aliado", render: ({ w }) => <AbsoluteFill><Clip id={46750} /><Etiqueta en={w(331)} naranja>Ventaja competitiva con IA</Etiqueta></AbsoluteFill> },
  // TOMA 7 · Experiencia y recomendación
  { desde: 340, id: "T7_B14_antes_ahora", render: () => <AbsoluteFill><Clip id={8932} /></AbsoluteFill> },
  { desde: 355, id: "T7_B14_antes_ahora", render: ({ w }) => <AbsoluteFill><Clip id={45923} /><Etiqueta en={w(357)} size={50}>Antes: agencia por proyectos</Etiqueta></AbsoluteFill> },
  { desde: 364, id: "T7_B14_antes_ahora", sfx: [{ en: 365, s: "click" }, { en: 371, s: "pop" }], render: ({ w }) => (
    <Plano>
      <Tit size={56} c={color.gris}><Tachado en={0.1}>Antes: agencia por proyectos</Tachado></Tit>
      <Sale en={w(366)}><div style={{ margin: "26px 0 14px" }}><Pill size={48}>Ahora</Pill></div></Sale>
      <Sale en={w(370)} tipo="golpe"><Tit size={96} c={color.naranja} style={{ lineHeight: 1 }}>Forward Deployed Engineer</Tit></Sale>
    </Plano>) },
  { desde: 374, id: "T7_B14_antes_ahora", render: ({ w }) => <AbsoluteFill><Clip id={5683} /><Etiqueta en={w(377)}>La mejor experiencia</Etiqueta></AbsoluteFill> },
  { desde: 383, id: "T7_B14_antes_ahora", sfx: [{ en: 387, s: "pop" }], render: ({ w }) => <AbsoluteFill><Clip id={32833} /><Etiqueta en={w(385)} naranja size={62}>Clientes felices</Etiqueta></AbsoluteFill> },
  { desde: 389, id: "T7_B14_antes_ahora", render: () => <AbsoluteFill><Clip id={8909} /></AbsoluteFill> },
  { desde: 396, id: "T7_B14_antes_ahora", sfx: [{ en: 401, s: "pop" }], render: ({ w }) => (
    <Plano><Sale en={w(399)} tipo="golpe"><Tit size={150}>Esa es la <N>clave</N></Tit></Sale></Plano>) },
  { desde: 405, id: "T7_B15_dedicado_100", sfx: [{ en: 405, s: "whoosh" }], render: ({ t, w }) => (
    <Cierre t={t} partes={[{ x: "Alguien", en: w(405) }, { x: "dedicado", en: w(409) }, { x: "100%", en: w(411), n: true }, { x: "a tu empresa", en: w(413) }]} />) },
  { desde: 416, id: "T7_B15_dedicado_100", render: ({ w }) => <AbsoluteFill><Clip id={23303} /><Etiqueta en={w(420)}>Con ese perfil</Etiqueta></AbsoluteFill> },
  { desde: 423, id: "T7_B15_dedicado_100", render: () => <AbsoluteFill><Clip id={12892} /><Etiqueta naranja>O capacita a alguien</Etiqueta></AbsoluteFill> },
  { desde: 427, id: "T7_B15_dedicado_100", sfx: [{ en: 427, s: "pop" }], render: () => (
    <Plano>
      <Sale><Tit size={84}>Alguien dedicado <N>100%</N> a tu empresa</Tit></Sale>
      <Sale en={0.7}><Tit size={60} c={color.gris} style={{ marginTop: 14 }}>(o capacítalo)</Tit></Sale>
    </Plano>) },
];
