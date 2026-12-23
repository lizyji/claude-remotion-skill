// Reel "Tu segundo cerebro para la IA" (dic 2026).
// Reglas de este pedido: gráficos y B-roll SOLO en la franja de arriba (2.5/8 de la pantalla = 600 px),
// nunca sobre la cara de Manuel, sin zoom a Manuel, tomas de su pantalla intactas (sin gráficos),
// 3 whoosh en todo el video y sin música.
// Los tiempos se escriben en segundos del archivo EN BRUTO; rt() los pasa al video ya recortado.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Img } from "remotion";
import { theme } from "./theme";
import iconos from "./cerebro-iconos.json";
import tramos from "../reels/cerebro/tramos.json";
import subs from "../reels/cerebro/subs.json";

const { color: C, font: F } = theme;
const FPS = 30;
export const PANEL_H = 600;
const R = "reels/cerebro/";

export const rt = (t: number) => {
  let acc = 0;
  for (const [a, b] of tramos as [number, number][]) {
    if (t < a) return acc;
    if (t <= b) return acc + t - a;
    acc += b - a;
  }
  return acc;
};
const VOZ_FIN = rt(1e9);
const TARJETA_FINAL = 2.0;
export const CEREBRO_FRAMES = Math.round((VOZ_FIN + TARJETA_FINAL) * FPS);

// Planos donde Manuel habla a cámara: [inicio, fin, desplazamiento hacia abajo en px].
// El desplazamiento (sin escala) deja el cabello justo debajo de la franja.
const PLANOS: [number, number, number][] = [
  [3.333, 5.3, 178], [5.3, 9.167, 152], [9.167, 13.8, 106], [16.133, 21, 182], [21, 26.133, 118], [26.133, 27.967, 76],
  [27.967, 30.633, 86], [30.633, 41.733, 114], [41.733, 52.767, 128], [52.767, 58.4, 124], [58.4, 60.067, 156],
  [60.067, 65.1, 100], [65.1, 68.133, 108], [96.767, 99.7, 76], [121.5, 126.233, 106], [143.467, 146.567, 100],
  [154.4, 160.233, 148], [164.5, 166.567, 112], [166.567, 169, 200],
];

// ───────── utilidades ─────────
const useT = () => useCurrentFrame() / FPS;
const E = (t: number, at: number, cfg: object = theme.spring.suave) =>
  t < at ? 0 : spring({ frame: Math.round((t - at) * FPS), fps: FPS, config: cfg });
const lin = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });

const Ico: React.FC<{ n: keyof typeof iconos; s: number; c?: string; w?: number }> = ({ n, s, c = C.negro, w = 2 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{ color: c, display: "block", flexShrink: 0 }}
    dangerouslySetInnerHTML={{ __html: (iconos[n] as string).replace(/stroke-width="2"/g, `stroke-width="${w}"`) }} />
);
const Logo: React.FC<{ f: string; s: number }> = ({ f, s }) => (
  <Img src={staticFile(`${R}logos/${f}.svg`)} style={{ width: s, height: s, objectFit: "contain", display: "block" }} />
);
const Pop: React.FC<{ p: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ p, children, style, y = 26 }) => (
  <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * y}px) scale(${0.86 + 0.14 * p})`, ...style }}>{children}</div>
);
const Tit: React.FC<{ s?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s = 76, c = C.negro, children, style }) => (
  <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: s, lineHeight: 1.05, letterSpacing: "-0.02em", color: c, ...style }}>{children}</div>
);
const N: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.naranja }}>{children}</span>;
const Tarjeta: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.blanco, border: theme.card.border, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{children}</div>
);
const Pill: React.FC<{ children: React.ReactNode; bg?: string; s?: number }> = ({ children, bg = C.naranja, s = 46 }) => (
  <div style={{ background: bg, color: C.blanco, fontFamily: F.texto, fontWeight: 600, fontSize: s, padding: "10px 32px", borderRadius: 999, whiteSpace: "nowrap", lineHeight: 1.25 }}>{children}</div>
);
// Zona útil: y 150–500 (arriba queda la interfaz de Instagram; abajo van los subtítulos)
const Zona: React.FC<{ bg?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg = C.verde, children, style }) => (
  <AbsoluteFill style={{ background: bg }}>
    <div style={{ position: "absolute", left: 60, right: 60, top: 150, height: 350, display: "flex", alignItems: "center", justifyContent: "center", gap: 40, ...style }}>{children}</div>
  </AbsoluteFill>
);
const col: React.CSSProperties = { flexDirection: "column", gap: 24 };

const Stock: React.FC<{ f: string; pill?: string; desde?: number; pos?: string; en?: number }> = ({ f, pill, desde = 0, pos = "50% 50%", en = 0.25 }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: C.negro }}>
      <OffthreadVideo muted src={staticFile(`${R}stock/${f}.mp4`)} startFrom={Math.round(desde * FPS)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.04 + t * 0.012})` }} />
      {pill ? <div style={{ position: "absolute", left: 0, right: 0, top: 396, display: "flex", justifyContent: "center" }}><Pop p={E(t, en)}><Pill>{pill}</Pill></Pop></div> : null}
    </AbsoluteFill>
  );
};

// Red de nodos (mapa de notas)
const NODOS: [number, number][] = [[0, 0], [-150, -70], [-120, 80], [140, -80], [160, 60], [20, -130], [10, 130], [-260, 0], [270, -10], [-230, -120], [250, 120], [-220, 125], [240, -130]];
const Red: React.FC<{ t: number; w: number; h: number; vivo?: number }> = ({ t, w, h, vivo = -1 }) => (
  <svg width={w} height={h} viewBox="-320 -170 640 340">
    {NODOS.slice(1).map(([x, y], i) => {
      const o = NODOS[i < 6 ? 0 : [1, 3, 1, 4, 2, 3][i - 6]];
      const p = lin(t, i * 0.06, i * 0.06 + 0.4);
      return <line key={i} x1={o[0]} y1={o[1]} x2={o[0] + (x - o[0]) * p} y2={o[1] + (y - o[1]) * p} stroke={vivo === i + 1 ? C.naranja : C.gris} strokeWidth={vivo === i + 1 ? 7 : 4} />;
    })}
    {NODOS.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={(i === 0 ? 30 : 15) * E(t, i * 0.06)} fill={i === 0 || vivo === i ? C.naranja : C.negro} />
    ))}
  </svg>
);

const Cabeza: React.FC<{ s: number; children?: React.ReactNode; c?: string }> = ({ s, children, c }) => (
  <div style={{ position: "relative", width: s, height: s }}>
    <Ico n="m-head-outline" s={s} c={c} />
    <div style={{ position: "absolute", left: s * 0.27, top: s * 0.2 }}>{children}</div>
  </div>
);

const Usb: React.FC<{ c: string }> = ({ c }) => (
  <svg width={210} height={96} viewBox="0 0 210 96"><rect x={3} y={6} width={136} height={84} rx={18} fill={c} /><rect x={139} y={20} width={64} height={56} rx={5} fill={C.blanco} stroke={C.negro} strokeWidth={6} /><rect x={158} y={32} width={26} height={10} fill={C.negro} /><rect x={158} y={54} width={26} height={10} fill={C.negro} /><circle cx={40} cy={48} r={11} fill={C.blanco} /></svg>
);

// ───────── clips ─────────
// Dentro de cada clip, k(x) convierte un segundo del bruto a segundos locales del clip.
type Clip = { id: string; a: number; b: number; el: React.FC<{ k: (x: number) => number }>; pops?: number[] };

const clips: Clip[] = [
  { id: "T1_B1_segundo-cerebro", a: 3.333, b: 5.3, pops: [3.45, 3.95], el: ({ k }) => {
    const t = useT();
    return <Zona><Pop p={E(t, 0)}><Ico n="brain" s={240} c={C.naranja} w={1.5} /></Pop>
      <div><Pop p={E(t, 0.08)}><Tit s={74} style={{ whiteSpace: "nowrap" }}>Tu segundo<br />cerebro<N> para la IA</N></Tit></Pop>
        <div style={{ display: "flex", gap: 34, marginTop: 24, alignItems: "center" }}>
          {["c_claude-icon", "c_openai-icon", "googlegemini"].map((f, i) => <Pop key={f} p={E(t, k(3.95) + i * 0.1)}><Logo f={f} s={74} /></Pop>)}
        </div></div></Zona>;
  } },
  { id: "T1_B1b_no-te-lo-saltes", a: 5.3, b: 7.05, pops: [6.15], el: ({ k }) => {
    const t = useT(); const p = E(t, k(6.15), theme.spring.golpe);
    return <Zona bg={C.negro}><Pop p={E(t, 0)}><div style={{ position: "relative" }}><Ico n="skip-forward" s={230} c={C.blanco} />
      <div style={{ position: "absolute", left: -20, top: 108, width: 270 * p, height: 18, background: C.naranja, borderRadius: 9, transform: "rotate(-38deg)", transformOrigin: "50% 50%" }} /></div></Pop>
      <Pop p={E(t, 0.1)}><Tit s={92} c={C.blanco}>No te saltes<br /><N>este video</N></Tit></Pop></Zona>;
  } },
  { id: "T1_B1c_stock-persona-laptop", a: 7.05, b: 9.167, el: () => <Stock f="lentes" pos="50% 30%" /> },
  { id: "T1_B2_sin-conocimientos-tecnicos", a: 9.167, b: 11.4, pops: [9.6, 10.35], el: ({ k }) => {
    const t = useT(); const p = lin(t, k(10.35), k(10.35) + 0.3);
    return <Zona style={col}><Pop p={E(t, k(9.5), theme.spring.golpe)}><div style={{ display: "flex", gap: 24, alignItems: "center" }}><div style={{ background: C.naranja, borderRadius: 24, padding: 12 }}><Ico n="check" s={96} c={C.blanco} w={3} /></div><Tit s={130}>Fácil</Tit></div></Pop>
      <Pop p={E(t, k(9.92))}><div style={{ display: "flex", gap: 22, alignItems: "center" }}><div style={{ position: "relative" }}><Ico n="code-xml" s={92} c={C.gris} /><div style={{ position: "absolute", left: -8, top: 40, height: 12, width: 108 * p, background: C.naranja, transform: "rotate(-35deg)" }} /></div><Tit s={60}>Sin conocimientos técnicos</Tit></div></Pop></Zona>;
  } },
  { id: "T1_B2b_stock-sonrisa", a: 11.4, b: 13.8, el: () => <Stock f="risa" pos="50% 25%" /> },

  { id: "T2_B3_usb-a-la-IA", a: 16.133, b: 21, pops: [17.7, 19.2, 20.0], el: ({ k }) => {
    const t = useT(); const con = E(t, k(17.6)); const via = lin(t, k(18.96), k(19.75)); const fin = E(t, k(19.8), theme.spring.golpe);
    // el USB (con el conector hacia la cabeza) se conecta, se llena y luego viaja a Claude
    const x = t < k(18.9) ? interpolate(con, [0, 1], [560, 285]) : interpolate(via, [0, 1], [285, 545]);
    const gira = interpolate(via, [0, 0.45], [-1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return <Zona><div style={{ position: "relative", width: 960, height: 350 }}>
      <div style={{ position: "absolute", left: 0, top: 0 }}><Cabeza s={330}><Ico n="brain" s={140} c={C.naranja} w={2} /></Cabeza></div>
      <div style={{ position: "absolute", left: x, top: 85, opacity: E(t, 0.3), transform: `scaleX(${gira})` }}><Usb c={via > 0 ? C.naranja : C.negro} /></div>
      <div style={{ position: "absolute", right: 0, top: 30, opacity: E(t, k(18.7)), transform: `scale(${0.85 + 0.15 * fin})` }}><Tarjeta style={{ width: 210, height: 210, borderWidth: 4, borderColor: fin > 0.2 ? C.naranja : C.negro }}><Logo f="c_claude-icon" s={140} /></Tarjeta></div>
      <div style={{ position: "absolute", left: 330, right: 0, top: 268 }}><Tit s={52} style={{ whiteSpace: "nowrap", opacity: E(t, k(17.1)) }}>{t < k(18.96) ? <>Un <N>USB</N> a tu cabeza</> : <>Se lo pasas <N>a la IA</N></>}</Tit></div>
    </div></Zona>;
  } },
  { id: "T2_B4a_stock-te-conociera", a: 21, b: 22.35, el: () => <Stock f="enfocado" pos="50% 20%" pill="¿Y si la IA te conociera?" en={0.15} /> },
  { id: "T2_B4b_lista", a: 22.35, b: 27.95, pops: [22.5, 23.46, 24.7, 26.4], el: ({ k }) => <Lista ts={[22.35, 23.4, 24.6, 25.78].map(k)} /> },
  { id: "T2_B4c_herramientas", a: 27.95, b: 29.2, pops: [28.1, 28.5], el: () => {
    const t = useT();
    return <Zona style={col}><Pop p={E(t, 0)}><Tit s={64}>Tus <N>herramientas</N></Tit></Pop><div style={{ display: "flex", gap: 22 }}>
      {["c_google-gmail", "c_google-calendar", "c_google-drive", "c_slack-icon", "c_notion-icon", "c_whatsapp-icon"].map((f, i) => <Pop key={f} p={E(t, 0.08 + i * 0.07)}><Tarjeta style={{ width: 140, height: 140 }}><Logo f={f} s={86} /></Tarjeta></Pop>)}</div></Zona>;
  } },
  { id: "T2_B4d_lista-completa", a: 29.2, b: 30.633, pops: [29.4], el: ({ k }) => <Lista ts={[-9, -9, -9, -9, -9, k(29.3)]} /> },
  { id: "T2_B5a_stock-indicacion", a: 30.633, b: 33.7, el: () => <Stock f="manos" /> },
  { id: "T2_B5b_sin-pimponear", a: 33.7, b: 36.72, pops: [34.2, 34.7, 35.1], el: ({ k }) => {
    const t = useT(); const x = lin(t, k(35.76), k(36.1));
    const B: React.FC<{ d: number; der?: boolean; c: string }> = ({ d, der, c }) => <Pop p={E(t, d)} style={{ alignSelf: der ? "flex-end" : "flex-start" }}><div style={{ background: der ? C.blanco : C.gris, color: der ? C.negro : C.blanco, border: theme.card.border, borderRadius: 26, padding: "10px 26px", fontFamily: F.texto, fontWeight: 600, fontSize: 36 }}>{c}</div></Pop>;
    return <Zona style={{ gap: 50 }}><div style={{ position: "relative", width: 440, display: "flex", flexDirection: "column", gap: 14 }}>
      <B d={k(33.85)} der c="No, así no" /><B d={k(34.3)} c="¿Y así?" /><B d={k(34.7)} der c="Tampoco…" /><B d={k(35.1)} c="¿Ahora sí?" />
      <div style={{ position: "absolute", left: 0, top: 130, width: 440 * x, height: 16, background: C.naranja, borderRadius: 8, transform: "rotate(-22deg)" }} /></div>
      <Pop p={E(t, 0.15)}><Tit s={78}>Sin <N>corregirla</N><br />tantas veces</Tit></Pop></Zona>;
  } },
  { id: "T2_B5c_un-post", a: 36.72, b: 39.14, pops: [38.0, 38.3, 38.6], el: ({ k }) => {
    const t = useT();
    return <Zona bg={C.blanco} style={col}><Pop p={E(t, 0)}><Tit s={76}>¿Quieres hacer <N>un post</N>?</Tit></Pop><div style={{ display: "flex", gap: 40 }}>
      {["instagram", "c_linkedin-icon", "c_youtube-icon"].map((f, i) => <Pop key={f} p={E(t, k(37.7) + i * 0.2, theme.spring.golpe)}><Logo f={f} s={140} /></Pop>)}</div></Zona>;
  } },
  { id: "T2_B5d_sin-dar-contexto", a: 39.14, b: 41.733, pops: [40.05, 41.0], el: ({ k }) => {
    const t = useT(); const ls = [380, 340, 390, 300, 360];
    return <Zona style={{ gap: 50 }}><Tarjeta style={{ width: 440, height: 320, flexDirection: "column", alignItems: "flex-start", gap: 26, padding: "0 24px" }}>
      {ls.map((w, i) => { const p = lin(t, k(39.7) + i * 0.13, k(39.7) + i * 0.13 + 0.25); return <div key={i} style={{ position: "relative", width: w * lin(t, i * 0.05, i * 0.05 + 0.2), height: 24, background: C.gris, borderRadius: 6, opacity: 1 }}><div style={{ position: "absolute", left: -8, top: 7, height: 10, width: (w + 16) * p, background: C.naranja, borderRadius: 5 }} /></div>; })}</Tarjeta>
      <Pop p={E(t, 0.1)}><Tit s={80}>Sin dar<br /><N>contexto</N><br />cada vez</Tit></Pop></Zona>;
  } },

  { id: "T3_B6a_stock-delegar", a: 41.733, b: 44, el: () => <Stock f="equipo" pos="50% 40%" pill="Le delegas más" en={0.8} /> },
  { id: "T3_B6b_mas-importantes", a: 44, b: 46.9, pops: [44.2, 45.0, 45.6], el: ({ k }) => {
    const t = useT();
    return <Zona style={{ alignItems: "flex-end", gap: 24 }}>{([["Tareas", 150, k(44.08)], ["Entregables", 235, k(44.98)], ["Proyectos", 330, k(45.6)]] as [string, number, number][]).map(([n, h, d], i) => { const p = E(t, d); return <div key={n} style={{ width: 300, height: h * p, background: i === 2 ? C.naranja : i ? C.negro : C.gris, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><Tit s={46} c={C.blanco}>{n}</Tit></div>; })}</Zona>;
  } },
  { id: "T3_B6c_mas-tiempo", a: 46.9, b: 48.1, pops: [47.0], el: () => {
    const t = useT();
    return <Zona bg={C.negro}><svg width={280} height={280} viewBox="-100 -100 200 200"><circle r={88} fill={C.blanco} stroke={C.naranja} strokeWidth={12} /><line y2={-62} stroke={C.negro} strokeWidth={9} strokeLinecap="round" transform={`rotate(${t * 420})`} /><line y2={-42} stroke={C.naranja} strokeWidth={11} strokeLinecap="round" transform={`rotate(${60 + t * 60})`} /></svg>
      <Pop p={E(t, 0.05)}><Tit s={96} c={C.blanco}>Por <N>más<br />tiempo</N></Tit></Pop></Zona>;
  } },
  { id: "T3_B6d_en-un-solo-jalon", a: 48.1, b: 53.98, pops: [49.56, 50.42, 50.86, 52.14, 53.1], el: ({ k }) => {
    const t = useT(); const j = E(t, k(53.05), theme.spring.golpe);
    const xs: [string, string, number][] = [["c_file-type-powerpoint", "Presentación", 49.5], ["googleslides", "Deck", 50.35], ["c_google-gmail", "Correo", 50.8], ["c_file-type-excel", "Excel", 52.05]];
    return <Zona style={{ ...col, gap: 20 }}><Pop p={t < k(53.05) ? E(t, 0.05) : 0.4 + 0.6 * j}><Tit s={64}>{t < k(53.05) ? <>Muchas cosas <N>en simultáneo</N></> : <>En <N>un solo jalón</N></>}</Tit></Pop>
      <div style={{ display: "flex", gap: 22 - 14 * j }}>{xs.map(([f, n, d]) => { const p = E(t, k(d), theme.spring.golpe); return <Tarjeta key={n} style={{ width: 222, height: 232, flexDirection: "column", gap: 16, borderColor: j > 0.3 ? C.naranja : C.negro, borderWidth: j > 0.3 ? 6 : 3, background: p > 0.05 ? C.blanco : C.verde }}><div style={{ transform: `scale(${p})` }}><Logo f={f} s={112} /></div><div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 28, color: C.negro, opacity: Math.min(1, p) }}>{n}</div></Tarjeta>; })}</div></Zona>;
  } },
  { id: "T3_B6e_corriendo-solo", a: 53.98, b: 55.56, pops: [54.4], el: () => {
    const t = useT();
    return <Zona style={{ ...col, gap: 26 }}><Pop p={E(t, 0)}><Tit s={64}>Lo dejas <N>corriendo</N></Tit></Pop>{[1, 0.8, 0.62].map((v, i) => <div key={i} style={{ width: 900, height: 52, border: theme.card.border, background: C.blanco, borderRadius: 30, overflow: "hidden" }}><div style={{ width: `${100 * v * lin(t, i * 0.08, 1.7)}%`, height: "100%", background: i === 1 ? C.negro : C.naranja }} /></div>)}</Zona>;
  } },
  { id: "T3_B6f_stock-resultado", a: 55.56, b: 57.7, el: () => <Stock f="colegas" pos="50% 25%" /> },
  { id: "T3_B6g_lo-que-tienes-en-la-cabeza", a: 57.7, b: 60.067, pops: [57.9, 59.3], el: ({ k }) => {
    const t = useT(); const p = E(t, k(59.15), theme.spring.golpe);
    return <Zona style={{ gap: 44 }}><Pop p={E(t, 0)}><Tarjeta style={{ width: 220, height: 270, flexDirection: "column", gap: 18 }}><Ico n="file-text" s={130} c={C.naranja} /><Tit s={32}>Resultado</Tit></Tarjeta></Pop><Tit s={130} c={C.naranja} style={{ transform: `scale(${p})` }}>=</Tit><Pop p={E(t, 0.3)}><Cabeza s={320}><Ico n="lightbulb" s={140} c={C.naranja} w={2} /></Cabeza></Pop></Zona>;
  } },
  { id: "T3_B7a_con-vs-sin-cerebro", a: 60.067, b: 65.1, pops: [61.2, 63.0, 63.9], el: ({ k }) => {
    const t = useT(); const c = E(t, k(61.0)); const s = E(t, k(62.9)); const d = E(t, k(63.8), theme.spring.golpe);
    const lado = (p: number, con: boolean) => <div style={{ width: 468, height: 270, borderRadius: 26, border: theme.card.border, background: con ? C.naranja : C.blanco, opacity: Math.min(1, p * 1.3), transform: `translateX(${(1 - p) * (con ? -60 : 60)}px) scale(${con ? 1 + 0.03 * d : 1 - 0.06 * d})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <Ico n="brain" s={100} c={con ? C.blanco : C.gris} /><Tit s={56} c={con ? C.blanco : C.gris}>{con ? "Con cerebro" : "Sin cerebro"}</Tit><div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 32, color: con ? C.blanco : C.gris }}>{con ? "Ya tiene tu contexto" : "Empiezas de cero"}</div></div>;
    return <Zona style={{ ...col, gap: 18 }}><Pop p={t < k(63.8) ? E(t, 0.05) : 0.4 + 0.6 * d}><Tit s={58}>{t < k(63.8) ? "La diferencia…" : <>es <N>abismal</N></>}</Tit></Pop><div style={{ display: "flex", gap: 24 }}>{lado(c, true)}{lado(s, false)}</div></Zona>;
  } },
  { id: "T3_B7b_stock-no-te-quedes-atras", a: 65.1, b: 66.36, el: () => <Stock f="teclado" /> },
  { id: "T3_B7c_sacale-ventaja", a: 66.36, b: 68.133, pops: [66.5], el: () => {
    const t = useT(); const carril = (n: string, v: number, c: string) => <div style={{ width: 940, height: 96, borderRadius: 50, border: theme.card.border, background: C.blanco, position: "relative" }}><div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 300 + 630 * v * lin(t, 0.05, 1.4), background: c, borderRadius: 46, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 34, boxSizing: "border-box" }}><Tit s={42} c={C.blanco}>{n}</Tit></div></div>;
    return <Zona style={{ ...col, gap: 24 }}><Pop p={E(t, 0)}><Tit s={64}>Sácale <N>ventaja</N></Tit></Pop>{carril("Tú", 1, C.naranja)}{carril("Tu competencia", 0.32, C.gris)}</Zona>;
  } },

  { id: "T5_B10_comenta-CEREBRO", a: 96.767, b: 99.7, pops: [97.35, 97.7], el: ({ k }) => <Comenta t0={k(97.2)} t1={k(97.65)} pie="y te paso la guía con las 4 skills" t2={k(98.2)} /> },
  { id: "T5_B12_CLAUDE-md-el-mapa", a: 121.5, b: 126.233, pops: [121.7, 123.7, 124.2, 125.1], el: ({ k }) => {
    const t = useT(); const v = t < k(123.6) ? -1 : t < k(124.6) ? 3 : t < k(125.2) ? 11 : 10;
    return <Zona bg={C.verde} style={{ gap: 30 }}><Red t={t} w={560} h={340} vivo={v} /><div><Pop p={E(t, 0.1)}><Tit s={66}><N>CLAUDE.md</N><br />es el mapa</Tit></Pop><Pop p={E(t, k(123.6))} style={{ marginTop: 22 }}><div style={{ display: "flex", gap: 14, alignItems: "center" }}><Ico n="search" s={54} c={C.naranja} w={3} /><div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 34, color: C.negro, lineHeight: 1.15 }}>La IA ubica<br />cada cosa</div></div></Pop></div></Zona>;
  } },
  { id: "T6_B13_obsidian-opcional", a: 143.467, b: 146.567, pops: [144.1, 145.3], el: ({ k }) => {
    const t = useT();
    return <Zona style={{ gap: 56 }}><Pop p={E(t, 0)}><Logo f="obsidian" s={260} /></Pop><div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}><Pop p={E(t, 0.08)}><Tit s={92}>Obsidian</Tit></Pop><Pop p={E(t, k(143.9), theme.spring.golpe)}><Pill s={52}>Opcional</Pill></Pop><Pop p={E(t, k(145.05))}><div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 38, color: C.gris }}>Solo es una representación</div></Pop></div></Zona>;
  } },
  { id: "T7_B14_operador-optimizador", a: 154.4, b: 157.12, pops: [154.6, 154.9, 156.4], el: ({ k }) => {
    const t = useT(); const c = (n: string, i: "refresh-cw" | "sparkles", d: number) => <Pop p={E(t, d)}><Tarjeta style={{ width: 455, height: 146, gap: 24 }}><Ico n={i} s={84} c={C.naranja} w={2.4} /><div><div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 32, color: C.gris }}>Skill</div><Tit s={50}>{n}</Tit></div></Tarjeta></Pop>;
    return <Zona style={{ ...col, gap: 18 }}><Pop p={E(t, 0)}><Tit s={62}>Mantenlo <N>vivo</N></Tit></Pop><div style={{ display: "flex", gap: 30 }}>{c("Operador", "refresh-cw", 0.15)}{c("Optimizador", "sparkles", 0.4)}</div><Pop p={E(t, k(155.7))}><Pill s={36} bg={C.negro}>Todo está en la guía</Pill></Pop></Zona>;
  } },
  { id: "T7_B14b_youtube", a: 157.12, b: 160.233, pops: [158.3], el: ({ k }) => {
    const t = useT();
    return <Zona bg={C.blanco} style={{ gap: 56 }}><Pop p={E(t, k(157.6), theme.spring.golpe)}><Logo f="c_youtube-icon" s={330} /></Pop><Pop p={E(t, 0.1)}><Tit s={84}>¿Quieres<br /><N>videos</N> en<br />YouTube?</Tit></Pop></Zona>;
  } },
  { id: "T7_B15a_brujula-ia", a: 164.5, b: 166.567, pops: [164.8, 165.7], el: ({ k }) => {
    const t = useT();
    return <Zona style={{ gap: 50 }}><Pop p={E(t, 0)}><Logo f="c_whatsapp-icon" s={260} /></Pop><div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}><Pop p={E(t, 0.06)}><Tit s={74}>Comunidad<br /><N>Brújula IA</N></Tit></Pop><Pop p={E(t, k(165.5), theme.spring.golpe)}><Pill s={46} bg={C.negro}>Link en la bio</Pill></Pop></div></Zona>;
  } },
  { id: "T7_B15b_comenta-CEREBRO", a: 166.567, b: 168.76, pops: [166.8], el: () => <Comenta t0={0} t1={0.2} pie="y te paso la guía" t2={0.9} /> },
];

const LISTA: [keyof typeof iconos, string][] = [["pen-line", "Forma de escribir"], ["heart", "Principios y valores"], ["target", "Planes y metas"], ["folder-kanban", "Proyectos activos"], ["wrench", "Herramientas"], ["message-circle", "Forma de comunicarte"]];
function Lista({ ts }: { ts: number[] }) {
  const t = useT();
  const ult = ts.filter((x) => t >= x).length - 1;
  return <Zona style={{ flexWrap: "wrap", gap: 18, alignContent: "center" }}>{LISTA.map(([i, n], j) => {
    const p = j < ts.length ? E(t, ts[j]) : 0; const on = j === ult;
    return <div key={n} style={{ width: 470, height: 104, borderRadius: 24, border: p > 0.05 ? theme.card.border : `3px dashed ${C.gris}`, background: p > 0.05 ? (on ? C.naranja : C.blanco) : C.verde, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", boxSizing: "border-box", transform: `scale(${p > 0 ? 0.92 + 0.08 * p : 1})` }}>
      {p > 0.05 ? <><Ico n={i} s={54} c={on ? C.blanco : C.naranja} w={2.4} /><div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 31, whiteSpace: "nowrap", color: on ? C.blanco : C.negro }}>{n}</div></> : null}</div>;
  })}</Zona>;
}
function Comenta({ t0, t1, t2, pie }: { t0: number; t1: number; t2: number; pie: string }) {
  const t = useT();
  return <Zona bg={C.naranja} style={{ ...col, gap: 8 }}><Pop p={E(t, t0)}><Tit s={72} c={C.blanco}>Comenta</Tit></Pop><Pop p={E(t, t1, theme.spring.golpe)}><Tit s={170} c={C.blanco}>CEREBRO</Tit></Pop><Pop p={E(t, t2)}><div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 42, color: C.blanco }}>{pie}</div></Pop></Zona>;
}

const fr = (t: number) => Math.round(rt(t) * FPS);

// Franja de 1080×600 con todos los B-rolls en su tiempo (también se exporta sola para los clips sueltos)
export const FranjaCerebro: React.FC = () => (
  <AbsoluteFill>
    {clips.map((c) => {
      const a = fr(c.a), base = a / FPS; const El = c.el;
      return <Sequence key={c.id} name={c.id} from={a} durationInFrames={fr(c.b) - a}><El k={(x) => rt(x) - base} /></Sequence>;
    })}
  </AbsoluteFill>
);
export const listaClips = () => clips.map((c) => ({ id: c.id, a: fr(c.a) / FPS, b: fr(c.b) / FPS }));

type Sub = { a: number; b: number; w: [string, boolean][] };
const Subs: React.FC<{ s: Sub; t: number; y: number }> = ({ s, t, y }) => {
  const p = interpolate(t, [s.a, s.a + 0.14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const capa = (borde: boolean) => <div style={{ position: borde ? "absolute" : "relative", inset: 0, display: "flex", justifyContent: "center", columnGap: 30, fontFamily: F.texto, fontWeight: 800, fontSize: 64, lineHeight: 1.1, whiteSpace: "nowrap" }}>
    {s.w.map(([w, key], i) => <span key={i} style={borde ? { color: C.negro, WebkitTextStroke: `16px ${C.negro}`, strokeLinejoin: "round" } : { color: key ? C.naranja : C.blanco }}>{w}</span>)}</div>;
  return <div style={{ position: "absolute", left: 0, right: 0, top: y, transform: `translateY(-50%) scale(${0.8 + 0.2 * p})`, opacity: p }}><div style={{ position: "relative" }}>{capa(true)}{capa(false)}</div></div>;
};

export const Cerebro: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const { durationInFrames } = useVideoConfig();
  const finVoz = Math.round(VOZ_FIN * FPS);
  const plano = PLANOS.find(([a, b]) => f >= fr(a) && f < fr(b));
  const s = (subs as Sub[]).find((x) => t >= x.a && t < x.b);
  const pops = clips.flatMap((c) => c.pops ?? []);
  const whoosh = [rt(3.333) - 0.1, rt(96.767) - 0.1, VOZ_FIN - 0.1]; // exactamente 3
  const cierre = f - finVoz;
  return (
    <AbsoluteFill style={{ background: C.negro }}>
      <Sequence durationInFrames={finVoz}>
        <OffthreadVideo src={staticFile(`${R}manuel.mp4`)} style={{ position: "absolute", left: 0, top: plano ? plano[2] : 0, width: 1080, height: 1920 }} />
      </Sequence>
      {/* Mismo primer plano, con el evento de calendario de la barra de menú difuminado (datos de cliente) */}
      <Sequence durationInFrames={100}><OffthreadVideo muted src={staticFile(`${R}intro.mp4`)} style={{ width: 1080, height: 1920 }} /></Sequence>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: PANEL_H, overflow: "hidden", WebkitMaskImage: "linear-gradient(to bottom,#000 575px,transparent 600px)", maskImage: "linear-gradient(to bottom,#000 575px,transparent 600px)" }}><FranjaCerebro /></div>
      {s && f < finVoz ? <Subs s={s} t={t} y={plano ? 545 : 1560} /> : null}
      {cierre >= 0 ? <AbsoluteFill style={{ background: C.verde, alignItems: "center", justifyContent: "center", gap: 34 }}>
        <Pop p={E(cierre / FPS, 0)}><Ico n="brain" s={250} c={C.naranja} w={1.6} /></Pop>
        <Pop p={E(cierre / FPS, 0.05)}><Tit s={110}>Comenta</Tit></Pop>
        <Pop p={E(cierre / FPS, 0.15, theme.spring.golpe)}><Tit s={200}>CEREBRO</Tit></Pop>
        <Pop p={E(cierre / FPS, 0.4)} style={{ textAlign: "center" }}><div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 48, color: C.negro, lineHeight: 1.35 }}>Comunidad Brújula IA:<br />link en la bio</div></Pop>
      </AbsoluteFill> : null}
      {whoosh.map((w, i) => <Sequence key={`w${i}`} from={Math.round(w * FPS)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} /></Sequence>)}
      {pops.map((p, i) => <Sequence key={`p${i}`} from={fr(p)} durationInFrames={Math.min(20, durationInFrames - fr(p))}><Audio src={staticFile(`sfx/${i % 3 === 1 ? "click" : "pop"}.wav`)} volume={0.22} /></Sequence>)}
    </AbsoluteFill>
  );
};
