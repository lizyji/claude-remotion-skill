// Clips del panel superior (1080×600). Colores planos MNC. El borde de abajo (y > 565) lo ocupan los subtítulos.
import React from "react";
import { Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import latam from "./latam.json";

const { color, font } = theme;
export const PANEL_H = 600;
export type Clip = {
  b: string; tipo: string; start: number; end: number; t?: number[]; src?: string; desde?: number; titulo?: string; pildora?: string; paso?: number;
  fuente?: string; logos?: string[]; pos?: string; nombre?: string; cargo?: string; logo?: string; gente?: string[][]; fase?: number; texto?: string; medio?: string; modo?: string;
};

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useP = (at = 0, cfg: { damping: number; stiffness: number; mass: number } = theme.spring.suave) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(at * fps), fps, config: cfg });
};
const useT = () => useCurrentFrame() / useVideoConfig().fps;

const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: x, top: y, ...extra });
const titulo = (size: number, c: string = color.negro): React.CSSProperties => ({ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.05, letterSpacing: "-0.02em", color: c });
const card: React.CSSProperties = { background: color.blanco, border: `3px solid ${color.negro}`, borderRadius: 26 };

const Entra: React.FC<{ at?: number; style?: React.CSSProperties; children?: React.ReactNode; golpe?: boolean; dy?: number }> = ({ at = 0, style, children, golpe, dy = 24 }) => {
  const p = useP(at, golpe ? theme.spring.golpe : theme.spring.suave);
  return <div style={{ ...style, opacity: Math.min(1, p * 1.4), transform: golpe ? `scale(${0.7 + 0.3 * p})` : `translateY(${(1 - p) * dy}px)` }}>{children}</div>;
};
const Pildora: React.FC<{ children: React.ReactNode; naranja?: boolean; size?: number }> = ({ children, naranja, size = 34 }) => (
  <div style={{ display: "inline-block", background: naranja ? color.naranja : color.negro, color: color.blanco, fontFamily: font.texto, fontWeight: 600, fontSize: size, lineHeight: 1, padding: "13px 24px 12px", borderRadius: 99, whiteSpace: "nowrap" }}>{children}</div>
);
const Fuente: React.FC<{ x?: string; sobreVideo?: boolean }> = ({ x, sobreVideo }) =>
  x ? <div style={{ position: "absolute", left: 40, bottom: 34, fontFamily: font.texto, fontSize: 21, lineHeight: 1, color: color.gris, ...(sobreVideo ? { background: color.blanco, padding: "7px 12px", borderRadius: 8 } : {}) }}>{x}</div> : null;
const Paso: React.FC<{ n?: number }> = ({ n }) =>
  n ? <div style={abs(44, 150, { width: 100, height: 100, borderRadius: 22, background: color.naranja, border: `3px solid ${color.negro}`, display: "flex", alignItems: "center", justifyContent: "center", ...titulo(64, color.blanco) })}>{n}</div> : null;
const Check: React.FC<{ s?: number; p?: number }> = ({ s = 90, p = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill={color.naranja} /><path d="M27 52 L44 68 L74 34" fill="none" stroke={color.blanco} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, p)} /></svg>
);
const Bot: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" fill="none" stroke={color.negro} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M50 10 V24" /><circle cx="50" cy="9" r="5" fill={color.naranja} stroke="none" /><rect x="16" y="24" width="68" height="54" rx="14" fill={color.blanco} /><circle cx="37" cy="48" r="6" fill={color.naranja} stroke="none" /><circle cx="63" cy="48" r="6" fill={color.naranja} stroke="none" /><path d="M38 64 H62 M6 44 V58 M94 44 V58" /></svg>
);
const Vid: React.FC<{ c: Clip }> = ({ c }) => {
  const { fps } = useVideoConfig();
  return <OffthreadVideo muted src={staticFile(c.src!)} startFrom={Math.round((c.desde ?? 0) * fps)} style={{ position: "absolute", inset: 0, width: 1080, height: PANEL_H, objectFit: "cover" }} />;
};

const Video: React.FC<{ c: Clip }> = ({ c }) => (
  <>
    <Vid c={c} />
    <Paso n={c.paso} />
    <div style={{ position: "absolute", left: 40, bottom: 58, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10 }}>
      {c.pildora ? <Entra at={0.05}><Pildora naranja>{c.pildora}</Pildora></Entra> : null}
      {c.titulo ? <Entra at={0.12} style={{ ...card, padding: "15px 26px 18px", ...titulo(52) }}>{c.titulo}</Entra> : null}
    </div>
  </>
);

const Gancho: React.FC<{ c: Clip }> = ({ c }) => (
  <>
    <Vid c={c} />
    <div style={{ position: "absolute", inset: 0, background: color.negro, opacity: 0.62 }} />
    <div style={abs(0, 172, { width: 1080, textAlign: "center" })}>
      <div style={titulo(96, color.blanco)}>La profesión</div>
      <Entra at={c.t![1]} golpe style={{ marginTop: 14 }}><span style={{ ...titulo(142, color.blanco), background: color.naranja, padding: "0 40px 16px", borderRadius: 30, display: "inline-block" }}>del futuro</span></Entra>
    </div>
  </>
);

const FDE: React.FC<{ c: Clip }> = ({ c }) => (
  <>
    <Entra style={abs(60, 142)}><Pildora naranja>El rol</Pildora></Entra>
    {["Forward", "Deployed", "Engineer"].map((w, i) => (
      <Entra key={w} at={c.t![i]} golpe style={abs(60, 205 + i * 108, { transformOrigin: "0 50%", ...titulo(112) })}>{w}</Entra>
    ))}
    <Entra at={c.t![2] + 0.15} golpe style={abs(690, 235, { ...card, background: color.negro, width: 320, height: 240, display: "flex", alignItems: "center", justifyContent: "center", ...titulo(136, color.naranja) })}>FDE</Entra>
  </>
);

const Flecha: React.FC<{ c: Clip }> = ({ c }) => {
  const t = useT();
  const k = interpolate(t, [c.t![0], c.t![0] + 1.3], [0, 1], { ...cl, easing: theme.ease.inOut });
  return (
    <>
      <svg width={1080} height={600} style={abs(0, 0)}>
        <path d="M70 455 H600" stroke={color.negro} strokeWidth="5" strokeLinecap="round" />
        <path d="M80 430 C 260 425, 400 380, 545 175" fill="none" stroke={color.naranja} strokeWidth="26" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
        <g opacity={k > 0.97 ? 1 : 0}><path d="M484 182 L560 152 L574 234" fill="none" stroke={color.naranja} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" /></g>
      </svg>
      <Entra style={abs(60, 142)}><Pildora>Vacantes de FDE</Pildora></Entra>
      <Entra at={c.t![1]} golpe style={abs(640, 165, { width: 400 })}>
        <div style={titulo(210, color.naranja)}>x6</div>
        <div style={{ ...titulo(58), marginTop: 0 }}>en un año</div>
      </Entra>
    </>
  );
};

const Persona: React.FC<{ c: Clip }> = ({ c }) => (
  <>
    <Img src={staticFile(c.src!)} style={abs(0, 0, { width: 470, height: 600, objectFit: "cover", objectPosition: c.pos, borderRight: `3px solid ${color.negro}` })} />
    <div style={abs(515, 150, { width: 530 })}>
      {c.logo ? <Entra at={0.05} style={{ ...card, padding: "20px 26px", display: "inline-block", marginBottom: 18 }}><Img src={staticFile(c.logo)} style={{ height: 50, width: 208, objectFit: "contain", display: "block" }} /></Entra> : null}
      <Entra at={0.12} style={titulo(c.logo ? 52 : 66)}>{c.titulo}</Entra>
      <Entra at={0.25} style={{ marginTop: 18, fontFamily: font.texto, fontSize: 28, color: color.gris, lineHeight: 1.25 }}><b style={{ fontWeight: 800, color: color.negro }}>{c.nombre}</b><br />{c.cargo}</Entra>
    </div>
    {c.fuente ? <div style={abs(515, 520, { fontFamily: font.texto, fontSize: 18, color: color.gris, width: 540, lineHeight: 1.2 })}>{c.fuente}</div> : null}
  </>
);

const Dupla: React.FC<{ c: Clip }> = ({ c }) => (
  <>
    {c.gente!.map(([src, pos, n, cargo], i) => (
      <Entra key={n} at={i * 0.25} dy={60} style={abs(i * 540, 0, { width: 540, height: 600, overflow: "hidden", borderLeft: i ? `4px solid ${color.negro}` : undefined })}>
        <Img src={staticFile(src)} style={{ position: "absolute", width: "100%", height: i ? "100%" : "175%", objectFit: "cover", objectPosition: pos }} />
        <div style={{ position: "absolute", left: 24, bottom: 78, ...card, padding: "10px 20px 12px", ...titulo(34) }}>{n}<div style={{ fontFamily: font.texto, fontWeight: 400, fontSize: 24, letterSpacing: 0, color: color.gris, marginTop: 4 }}>{cargo}</div></div>
      </Entra>
    ))}
    <Fuente x={c.fuente} sobreVideo />
  </>
);

const Logos: React.FC<{ c: Clip }> = ({ c }) => {
  const n = c.logos!.length, filas = n > 3 ? [c.logos!.slice(0, 3), c.logos!.slice(3)] : [c.logos!];
  const h = filas.length > 1 ? 120 : 190;
  let i = -1;
  return (
    <>
      <Entra style={abs(0, 142, { width: 1080, textAlign: "center", ...titulo(54) })}>{c.titulo}</Entra>
      <div style={abs(50, filas.length > 1 ? 232 : 258, { width: 980, display: "flex", flexDirection: "column", gap: 20 })}>
        {filas.map((fila, r) => (
          <div key={r} style={{ display: "flex", gap: 20, justifyContent: "center" }}>
            {fila.map((l) => { i++; return (
              <Entra key={l} at={c.t![i]} golpe style={{ ...card, width: 313, height: h, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Img src={staticFile(`reels/fde/${l}.svg`)} style={{ width: 232, height: h * 0.46, objectFit: "contain" }} />
              </Entra>); })}
          </div>
        ))}
      </div>
      <Fuente x={c.fuente} />
    </>
  );
};

const Cuenta: React.FC<{ c: Clip }> = ({ c }) => {
  const t = useT();
  const [, , click] = c.t!;
  const k = interpolate(t, [click - 0.7, click - 0.05], [0, 1], { ...cl, easing: theme.ease.inOut });
  const hecho = t >= click;
  const ap = Math.abs(t - click) < 0.1 ? 0.95 : 1;
  return (
    <>
      <Entra style={abs(60, 175, { width: 460, ...titulo(76) })}>Cualquiera abre una cuenta <span style={{ color: color.naranja }}>hoy</span></Entra>
      <Entra at={0.15} style={abs(560, 150, { ...card, width: 460, height: 380, padding: 34, boxSizing: "border-box" })}>
        <div style={titulo(36)}>Crear cuenta</div>
        {["Nombre", "Correo"].map((x) => <div key={x} style={{ marginTop: 18, height: 62, border: `3px solid ${color.gris}`, borderRadius: 14, padding: "0 18px", display: "flex", alignItems: "center", fontFamily: font.texto, fontSize: 26, color: color.gris }}>{x}</div>)}
        <div style={{ marginTop: 22, height: 74, borderRadius: 16, background: hecho ? color.negro : color.naranja, transform: `scale(${ap})`, display: "flex", alignItems: "center", justifyContent: "center", ...titulo(34, color.blanco) }}>{hecho ? "¡Listo!" : "Registrarme"}</div>
      </Entra>
      <svg width={64} height={64} viewBox="0 0 24 24" style={abs(interpolate(k, [0, 1], [1000, 850]), interpolate(k, [0, 1], [300, 455]))}><path d="M4 2 L20 12 L12.5 13.5 L9 21 Z" fill={color.negro} stroke={color.blanco} strokeWidth="1.6" strokeLinejoin="round" /></svg>
    </>
  );
};

const Tienda: React.FC<{ gana?: boolean; brillo: number }> = ({ gana, brillo }) => (
  <svg width={250} height={210} viewBox="0 0 250 210" stroke={color.negro} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
    <rect x="28" y="76" width="194" height="126" fill={color.blanco} /><path d="M18 34 H232 L242 80 H8 Z" fill={gana && brillo ? color.naranja : color.blanco} /><path d="M66 34 L58 80 M125 34 V80 M184 34 L192 80" />
    <rect x="48" y="106" width="80" height="58" fill={gana && brillo ? color.naranja : color.verde} /><rect x="152" y="106" width="48" height="96" fill={color.verde} /><circle cx="164" cy="156" r="3" />
  </svg>
);
const Negocios: React.FC<{ c: Clip }> = ({ c }) => {
  const t = useT(); const [a, m, g, k] = c.t!; const pk = useP(k, theme.spring.golpe); const gana = t >= g;
  return (
    <>
      <div style={abs(0, 142, { width: 1080, textAlign: "center", ...titulo(gana ? 54 : 58) })}>
        {gana ? <Entra at={g}>Gana quien lo pone a <span style={{ color: color.naranja }}>trabajar mejor</span></Entra> : <Entra at={0}>{t >= m ? "Mismo modelo" : "Dos negocios"}</Entra>}
      </div>
      {[0, 1].map((i) => (
        <Entra key={i} at={Math.max(0, a - 1) + i * 0.25} golpe style={abs(180 + i * 440, 232, { width: 280, textAlign: "center" })}>
          <div style={{ opacity: gana && !i ? 0.35 : 1 }}><Tienda gana={!!i} brillo={t >= k ? 1 : 0} />
            <Entra at={m} style={{ marginTop: 8 }}><Pildora size={28}>Mismo modelo de IA</Pildora></Entra></div>
        </Entra>
      ))}
      {t >= k ? <div style={abs(850, 205, { transform: `scale(${pk})` })}><Check s={120} p={pk} /></div> : null}
    </>
  );
};

const Escalera: React.FC<{ c: Clip }> = ({ c }) => {
  const t = useT();
  return (
    <>
      <Entra style={abs(60, 150, { ...titulo(66) })}>El último paso</Entra>
      {t >= c.t![4] ? <Entra at={c.t![4]} golpe style={abs(60, 232, { transformOrigin: "0 50%", ...titulo(112, color.naranja) })}>es el reto</Entra> : null}
      {[0, 1, 2, 3].map((i) => {
        const p = useP(c.t![i]); const h = [70, 140, 215, 340][i]; const ult = i === 3;
        return <div key={i} style={abs(150 + i * 200, 540 - h * p, { width: 196, height: h * p, boxSizing: "border-box", background: ult ? color.naranja : color.blanco, border: `3px solid ${color.negro}`, borderRadius: "14px 14px 0 0", textAlign: "center", paddingTop: 10, overflow: "hidden", ...titulo(44, ult ? color.blanco : color.negro) })}>{ult ? "?" : i + 1}</div>;
      }).filter((_, i) => i !== -1)}
    </>
  );
};

const Icono: React.FC<{ k: string }> = ({ k }) => (
  <svg width={84} height={84} viewBox="0 0 100 100" fill="none" stroke={color.negro} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
    {k === "ERP" ? <><ellipse cx="50" cy="22" rx="34" ry="12" fill={color.naranja} /><path d="M16 22 V78 C16 94, 84 94, 84 78 V22 M16 50 C16 66, 84 66, 84 50" /></>
      : k === "Correo" ? <><rect x="10" y="22" width="80" height="58" rx="8" /><path d="M12 28 L50 56 L88 28" stroke={color.naranja} /></>
      : k === "WhatsApp" ? <><path d="M14 16 H86 V68 H48 L28 86 V68 H14 Z" /><path d="M32 36 H68 M32 50 H56" stroke={color.naranja} /></>
      : <><rect x="14" y="14" width="30" height="30" rx="6" /><rect x="56" y="14" width="30" height="30" rx="6" /><rect x="14" y="56" width="30" height="30" rx="6" /><path d="M71 58 V86 M57 72 H85" stroke={color.naranja} /></>}
  </svg>
);
const Hub: React.FC<{ c: Clip }> = ({ c }) => {
  const t = useT();
  return (
    <>
      <Paso n={2} />
      <Entra style={abs(168, 170, { ...titulo(51) })}>Conectar agentes a tus sistemas</Entra>
      <svg width={1080} height={600} style={abs(0, 0)}>
        {[0, 1, 2, 3].map((i) => { const k = interpolate(t, [c.t![i + 1] - 0.15, c.t![i + 1] + 0.25], [0, 1], cl); const x = 385 + i * 172;
          return <path key={i} d={`M150 500 H${x} V${470}`} fill="none" stroke={color.naranja} strokeWidth="7" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />; })}
      </svg>
      <Entra at={c.t![0]} golpe style={abs(60, 285, { ...card, width: 205, height: 235, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...titulo(30) })}><Bot s={130} />Agente IA</Entra>
      {["ERP", "Correo", "WhatsApp", "Otros"].map((k, i) => {
        const on = t >= c.t![i + 1];
        return <Entra key={k} at={0.3 + i * 0.12} style={abs(305 + i * 183, 285, { ...card, borderColor: on ? color.naranja : color.negro, borderWidth: on ? 7 : 3, boxSizing: "border-box", width: 170, height: 190, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, ...titulo(28) })}><Icono k={k} />{k}</Entra>;
      })}
    </>
  );
};

const Checks: React.FC<{ c: Clip }> = ({ c }) => {
  const p = useP(c.t![1], theme.spring.golpe);
  return (
    <>
      <Paso n={3} />
      <Entra style={abs(168, 150, { ...titulo(96) })}>Que funcione <span style={{ color: color.naranja }}>bien</span></Entra>
      <Entra at={c.t![0]} style={abs(168, 295, { ...card, width: 744, height: 225, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 34, padding: "0 40px" })}>
        <Bot s={150} />
        <div style={{ flex: 1 }}>{[1, 0.7, 0.85].map((x, i) => <div key={i} style={{ height: 22, width: `${x * 100}%`, background: i === 1 ? color.naranja : color.verde, border: `3px solid ${color.negro}`, borderRadius: 12, margin: "14px 0" }} />)}</div>
        <div style={{ transform: `scale(${p})` }}><Check s={130} p={p} /></div>
      </Entra>
    </>
  );
};

const Grafica: React.FC<{ c: Clip }> = ({ c }) => {
  const t = useT(); const MAX = 680; const b25 = (MAX * 5833) / 35745;
  const f0 = c.fase === 0;
  const g1 = f0 ? interpolate(t, [c.t![0], c.t![1] + 0.4], [0, 1], { ...cl, easing: theme.ease.out }) : 1;
  const g2 = f0 ? 0 : interpolate(t, [c.t![0], c.t![1] + 0.6], [0, 1], { ...cl, easing: theme.ease.inOut });
  const num = (n: number) => Math.round(n).toLocaleString("en-US");
  const fila = (y: number, anio: string, w: number, n: number, col: string) => (
    <>
      <div style={abs(50, y + 6, { width: 170, ...titulo(54) })}>{anio}<div style={{ fontFamily: font.texto, fontWeight: 400, fontSize: 24, letterSpacing: 0, color: color.gris }}>ene–nov</div></div>
      <div style={abs(205, y, { width: Math.max(8, w), height: 104, background: col, border: `3px solid ${color.negro}`, borderRadius: "6px 18px 18px 6px", boxSizing: "border-box" })} />
      <div style={abs(205 + (w > 400 ? 26 : w + 20), y + 18, titulo(64, w > 400 ? color.blanco : color.negro))}>{num(n)}</div>
    </>
  );
  return (
    <>
      <div style={abs(50, 142, titulo(44))}>Vacantes de Forward Deployed Engineer</div>
      {fila(222, "2025", b25 * g1, 5833 * g1, color.gris)}
      {f0 ? null : fila(372, "2026", MAX * g2, 35745 * g2, color.naranja)}
      {!f0 && t >= c.t![2] - 0.05 ? <Entra at={c.t![2] - 0.05} golpe style={abs(560, 226, { background: color.negro, borderRadius: 24, padding: "14px 32px 20px", ...titulo(66, color.naranja) })}>6 veces más</Entra> : null}
      <Fuente x={c.fuente} />
    </>
  );
};

const Buscador: React.FC<{ c: Clip }> = ({ c }) => {
  const t = useT(); const q = "forward deployed engineer"; const n = Math.floor(interpolate(t, [0.25, 1.5], [0, q.length], cl));
  return (
    <>
      <Entra style={abs(0, 175, { width: 1080, textAlign: "center", ...titulo(76) })}>Búscalo <span style={{ color: color.naranja }}>tú mismo</span></Entra>
      <Entra at={0.1} style={abs(70, 320, { ...card, borderRadius: 70, width: 940, height: 130, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 26, padding: "0 40px" })}>
        <svg width={60} height={60} viewBox="0 0 24 24" fill="none" stroke={color.naranja} strokeWidth="3" strokeLinecap="round"><circle cx="10" cy="10" r="7" /><path d="M15.5 15.5 L21 21" /></svg>
        <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 50, color: color.negro, whiteSpace: "nowrap" }}>{q.slice(0, n)}<span style={{ opacity: Math.floor(t * 3) % 2 ? 0 : 1, color: color.naranja }}>|</span></span>
      </Entra>
    </>
  );
};

const Cita: React.FC<{ c: Clip }> = ({ c }) => (
  <>
    <Entra style={abs(60, 145, { ...card, width: 960, height: 370, boxSizing: "border-box", padding: "38px 46px" })}>
      <Pildora naranja size={30}>{c.medio}</Pildora>
      <div style={{ ...titulo(62), marginTop: 26 }}>“{c.texto}”</div>
    </Entra>
    <Fuente x={c.fuente} />
  </>
);

const Mapa: React.FC<{ c: Clip }> = ({ c }) => {
  const t = useT(); const curva = c.modo === "curva";
  const k = curva ? interpolate(t, [c.t![1], c.t![1] + 0.7], [0, 1], { ...cl, easing: theme.ease.inOut }) : 0;
  const k0 = curva ? interpolate(t, [0, 0.7], [0, 1], cl) : 0;
  return (
    <>
      <svg width={1080} height={600} style={abs(0, 0)}>
        <g transform="translate(60 118) scale(0.95)">
          {latam.paises.map((d, i) => <path key={i} d={d} fill={color.blanco} stroke={color.negro} strokeWidth="2.5" strokeLinejoin="round" />)}
          {latam.puntos.map(([x, y], i) => { const r = interpolate(t, [0.15 + i * 0.18, 0.4 + i * 0.18], [0, 1], { ...cl, easing: theme.ease.out }); return <g key={i}><circle cx={x} cy={y} r={13 * r} fill={color.naranja} stroke={color.negro} strokeWidth="3" /></g>; })}
        </g>
        {curva ? <>
          <path d="M905 250 C 1040 560, 560 590, 375 400" fill="none" stroke={color.gris} strokeWidth="7" strokeDasharray="4 18" strokeLinecap="round" opacity={k0 * (1 - 0.55 * k)} />
          <path d="M690 235 C 590 240, 480 275, 385 345" fill="none" stroke={color.naranja} strokeWidth="20" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
          {k > 0.96 ? <path d="M398 290 L378 350 L442 352" fill="none" stroke={color.naranja} strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </> : null}
      </svg>
      {curva ? <>
        <Entra style={abs(700, 165, { ...card, background: color.negro, padding: "18px 26px 20px", ...titulo(36, color.blanco) })}>Países más<br />avanzados</Entra>
        <Entra at={c.t![1]} golpe style={abs(520, 330, { ...titulo(80), width: 520 })}><span style={{ color: color.naranja }}>Acortar</span><br />la curva</Entra>
      </> : <Entra style={abs(520, 215, { width: 500, ...titulo(84) })}>Que se <span style={{ color: color.naranja }}>digitalice</span> más rápido</Entra>}
    </>
  );
};

const Llegada: React.FC<{ c: Clip }> = ({ c }) => {
  const t = useT(); const k = interpolate(t, [c.t![1] - 0.1, c.t![2] + 0.1], [0, 1], { ...cl, easing: theme.ease.inOut });
  return (
    <>
      <Entra style={abs(0, 145, { width: 1080, textAlign: "center", ...titulo(50) })}>Lo que hacen los países más avanzados</Entra>
      <Entra at={0.05} golpe style={abs(60, 275, { ...card, width: 300, height: 200, display: "flex", alignItems: "center", justifyContent: "center", ...titulo(96) })}>Allá</Entra>
      <svg width={360} height={120} style={abs(368, 315)}><path d="M20 60 H320" stroke={color.naranja} strokeWidth="22" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />{k > 0.95 ? <path d="M276 18 L326 60 L276 102" fill="none" stroke={color.naranja} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" /> : null}</svg>
      <Entra at={c.t![2]} golpe style={abs(720, 275, { ...card, background: color.naranja, width: 300, height: 200, display: "flex", alignItems: "center", justifyContent: "center", ...titulo(96, color.blanco) })}>Aquí</Entra>
    </>
  );
};

const EnCuenta: React.FC<{ c: Clip }> = ({ c }) => (
  <>
    <Entra style={abs(60, 148)}><Pildora size={38}>En esta cuenta · @manuelnocode</Pildora></Entra>
    <Entra at={c.t![1]} style={abs(60, 240, titulo(92))}>Cómo convertirte</Entra>
    <Entra at={c.t![2] - 0.1} golpe style={abs(60, 350, { transformOrigin: "0 50%", display: "flex", alignItems: "center", gap: 28, ...titulo(150) })}>en <span style={{ background: color.naranja, color: color.blanco, borderRadius: 28, padding: "0 36px 14px" }}>FDE</span></Entra>
  </>
);
const Bienvenido: React.FC<{ c: Clip }> = ({ c }) => (
  <>
    <Entra style={abs(0, 170, { width: 1080, textAlign: "center", ...titulo(50, color.gris) })}>Cómo convertirte en FDE</Entra>
    <Entra at={c.t![0]} golpe style={abs(0, 270, { width: 1080, textAlign: "center", ...titulo(170) })}>Bienvenido</Entra>
  </>
);

const TIPOS: Record<string, React.FC<{ c: Clip }>> = { video: Video, gancho: Gancho, fde: FDE, flecha: Flecha, persona: Persona, dupla: Dupla, logos: Logos, cuenta: Cuenta, negocios: Negocios, escalera: Escalera, hub: Hub, checks: Checks, grafica: Grafica, buscador: Buscador, cita: Cita, mapa: Mapa, llegada: Llegada, encuenta: EnCuenta, bienvenido: Bienvenido };
export const ClipView: React.FC<{ c: Clip }> = ({ c }) => {
  const X = TIPOS[c.tipo];
  return <div style={{ position: "absolute", inset: 0, background: color.verde, overflow: "hidden" }}><X c={c} /></div>;
};
