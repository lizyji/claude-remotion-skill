// Escenas del formato "partido" (panel superior de 600 px = 2.5 de 8 pulgadas).
// Cada escena vive en un lienzo de 1080×600. Contenido entre y≈120 y y≈500: debajo van los subtítulos.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import latam from "../data/latam.json";

const { color: C, font: F, ease } = theme;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BORDE = `3px solid ${C.negro}`;

// ── utilidades ──────────────────────────────────────────────
const useT = () => useCurrentFrame() / useVideoConfig().fps;
const useP = (delay = 0, preset: keyof typeof theme.spring = "suave") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay * fps, fps, config: theme.spring[preset] });
};
const useAvance = (a: number, b: number) => interpolate(useT(), [a, b], [0, 1], { ...clamp, easing: ease.inOut });

type S = React.CSSProperties;
const Entra: React.FC<{ d?: number; dy?: number; dx?: number; esc?: number; preset?: keyof typeof theme.spring; style?: S; children: React.ReactNode }> = ({
  d = 0, dy = 30, dx = 0, esc = 0.92, preset = "suave", style, children,
}) => {
  const p = useP(d, preset);
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p)}px) scale(${esc + (1 - esc) * p})`, ...style }}>
      {children}
    </div>
  );
};
const Titulo: React.FC<{ s?: number; c?: string; style?: S; children: React.ReactNode }> = ({ s = 76, c = C.negro, style, children }) => (
  <div style={{ fontFamily: F.titulo, fontWeight: 700, fontSize: s, lineHeight: 1.08, color: c, letterSpacing: "-0.01em", ...style }}>{children}</div>
);
const N: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.naranja }}>{children}</span>;
const Pildora: React.FC<{ bg?: string; s?: number; style?: S; children: React.ReactNode }> = ({ bg = C.negro, s = 38, style, children }) => (
  <div style={{ display: "inline-block", background: bg, color: C.blanco, fontFamily: F.texto, fontWeight: 600, fontSize: s, lineHeight: 1.15, padding: "0.36em 0.85em", borderRadius: 999, whiteSpace: "nowrap", ...style }}>{children}</div>
);
const Tarjeta: React.FC<{ style?: S; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: C.blanco, border: BORDE, borderRadius: 26, ...style }}>{children}</div>
);
const Tachado: React.FC<{ d: number; grosor?: number; children: React.ReactNode }> = ({ d, grosor = 10, children }) => {
  const p = useAvance(d, d + 0.35);
  return (
    <span style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap" }}>
      {children}
      <span style={{ position: "absolute", left: "-2%", top: "52%", height: grosor, width: `${104 * p}%`, background: C.naranja, borderRadius: grosor }} />
    </span>
  );
};
const Centro: React.FC<{ gap?: number; dir?: "row" | "column"; style?: S; children: React.ReactNode }> = ({ gap = 22, dir = "column", style, children }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top: 115, height: 390, display: "flex", flexDirection: dir, alignItems: "center", justifyContent: "center", gap, textAlign: "center", ...style }}>{children}</div>
);
const Fuente: React.FC<{ children: React.ReactNode; sobre?: boolean }> = ({ children, sobre }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 494, textAlign: "center" }}>
    <span style={{ fontFamily: F.texto, fontWeight: 400, fontSize: 24, color: C.gris, ...(sobre ? { background: C.verde, padding: "4px 18px", borderRadius: 20 } : {}) }}>{children}</span>
  </div>
);
const L: React.FC<{ d: string; p?: number; c?: string; w?: number }> = ({ d, p = 1, c = C.negro, w = 7 }) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />
);

// ── material real ───────────────────────────────────────────
type P = Record<string, any>;
const Stock: React.FC<P> = ({ src, texto, tacha, tono, desde = 0, dur }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: C.negro }}>
      <OffthreadVideo muted src={staticFile(src)} startFrom={Math.round(desde * 30)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1 + 0.05 * (t / (dur || 4))})` }} />
      {texto ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center" }}>
          <Entra d={0.2} preset="golpe">
            <Pildora bg={tono === "naranja" ? C.naranja : C.negro} s={44}>{tacha ? <Tachado d={tacha}>{texto}</Tachado> : texto}</Pildora>
          </Entra>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
// Captura real: foco animado de [x,y,escala] a [x,y,escala] (px del panel, ancho base 1080)
const Captura: React.FC<P> = ({ src, de, a, fondo = C.blanco, fuente, dur, marco }) => {
  const t = useT();
  const k = interpolate(t, [0, dur], [0, 1], { ...clamp, easing: ease.inOut });
  const [x, y, s] = [0, 1, 2].map((i) => de[i] + (a[i] - de[i]) * k);
  const img = <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, width: 1080, transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${s})` }} />;
  return (
    <AbsoluteFill style={{ background: marco ? C.verde : fondo, overflow: "hidden" }}>
      {marco ? (
        <Entra dy={40} style={{ position: "absolute", left: 40, right: 40, top: marco[0], height: marco[1] }}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", borderRadius: 24, border: BORDE, background: fondo }}>{img}</div>
        </Entra>
      ) : img}
      {fuente ? <Fuente sobre={!marco}>{fuente}</Fuente> : null}
    </AbsoluteFill>
  );
};
const Logo: React.FC<{ n: string; h: number }> = ({ n, h }) => <Img src={staticFile(`reels/aprovechar-ia/logos/${n}.svg`)} style={{ height: h, display: "block" }} />;

// ── animaciones ─────────────────────────────────────────────
const Persona: React.FC<{ x: number; y?: number; c?: string; s?: number }> = ({ x, y = 0, c = C.negro, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-92} r={34} fill={c} />
    <path d="M-52 22 V-6 a52 46 0 0 1 104 0 V22 Z" fill={c} />
  </g>
);

const EscCrece: React.FC = () => {
  const t = useT();
  return (
    <>
      <svg width={1080} height={600} style={{ position: "absolute" }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const h = (60 + i * 62) * interpolate(t, [0.15 + i * 0.12, 0.75 + i * 0.12], [0, 1], { ...clamp, easing: ease.out });
          return <rect key={i} x={630 + i * 80} y={490 - h} width={62} height={h} rx={10} fill={i === 4 ? C.naranja : C.negro} />;
        })}
        <L d="M640 360 L960 135" p={useAvance(0.9, 1.5)} c={C.naranja} w={9} />
        <L d="M905 135 H962 V190" p={useAvance(1.35, 1.65)} c={C.naranja} w={9} />
      </svg>
      <Entra d={0} dy={0} esc={0.9} preset="golpe" style={{ position: "absolute", left: 60, top: 165, width: 560 }}>
        <Titulo s={104}>Crece</Titulo><Titulo s={61} style={{ margin: "6px 0 10px" }}>profesionalmente</Titulo><Titulo s={104}>con la <N>IA</N></Titulo>
      </Entra>
    </>
  );
};
const EscCambios: React.FC = () => (
  <Centro gap={26}>
    <Entra><Pildora s={36}>El cambio ya empezó</Pildora></Entra>
    <Entra d={0.25} preset="golpe"><Titulo s={92}>¿Lo aprovechas</Titulo></Entra>
    <Entra d={0.7} preset="golpe"><Titulo s={92}><N>o te rebasa?</N></Titulo></Entra>
  </Centro>
);
const EscDicho: React.FC<P> = ({ t2 }) => (
  <Centro gap={24}>
    <Entra><Titulo s={68}>No te quita el trabajo la <N>IA</N>:</Titulo></Entra>
    <Entra d={t2} preset="golpe" style={{ background: C.naranja, borderRadius: 26, padding: "22px 40px" }}>
      <Titulo s={70} c={C.blanco}>te lo quita quien<br />la sabe usar</Titulo>
    </Entra>
  </Centro>
);
const EscCorreos: React.FC = () => (
  <Centro dir="row" gap={50}>
    <Entra>
      <svg width={250} height={190} viewBox="0 0 250 190"><rect x={6} y={6} width={238} height={178} rx={20} fill={C.blanco} stroke={C.negro} strokeWidth={7} /><path d="M14 22 L125 112 L236 22" fill="none" stroke={C.negro} strokeWidth={7} strokeLinejoin="round" /></svg>
    </Entra>
    <Entra d={0.2}><Titulo s={78} style={{ textAlign: "left" }}><Tachado d={0.4} grosor={12}>IA solo para</Tachado><br /><Tachado d={0.6} grosor={12}>correos</Tachado></Titulo></Entra>
  </Centro>
);
const EscRebasa: React.FC<P> = ({ t2 }) => {
  const k = useAvance(t2 - 0.2, t2 + 1);
  const yo = 420 + 60 * useAvance(0, 1);
  const otro = 180 + 640 * k;
  return (
    <>
      <svg width={1080} height={600} style={{ position: "absolute" }}>
        <line x1={60} x2={1020} y1={410} y2={410} stroke={C.negro} strokeWidth={6} strokeLinecap="round" />
        <Persona x={yo} y={384} c={C.gris} s={1.35} />
        <Persona x={otro} y={384} c={C.naranja} s={1.35} />
        <L d="M940 130 V400" p={useAvance(0.1, 0.5)} />
        <path d="M940 132 h86 l-22 28 l22 28 h-86 Z" fill={C.negro} />
      </svg>
      <div style={{ position: "absolute", left: yo - 140, width: 280, top: 428, textAlign: "center" }}><Pildora bg={C.gris} s={32}>Tú</Pildora></div>
      <div style={{ position: "absolute", left: otro - 200, width: 400, top: 428, textAlign: "center" }}><Pildora bg={C.naranja} s={32}>{k > 0.4 ? "Empezó antes" : "Sabe menos"}</Pildora></div>
    </>
  );
};
const EscPromesas: React.FC<P> = ({ ts }) => (
  <Centro dir="row" gap={24}>
    {["Cómo crecer", "Qué te falta", "Qué hacer esta semana"].map((x, i) => (
      <Entra key={i} d={ts[i]} preset="golpe" dy={60}>
        <Tarjeta style={{ width: 308, height: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: 20, padding: "26px 18px", boxSizing: "border-box" }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: C.naranja, display: "flex", alignItems: "center", justifyContent: "center" }}><Titulo s={48} c={C.blanco}>{i + 1}</Titulo></div>
          <Titulo s={46}>{x}</Titulo>
        </Tarjeta>
      </Entra>
    ))}
  </Centro>
);
const EscBarras: React.FC<P> = ({ t2 }) => {
  const a = useAvance(0.1, 0.7), b = useAvance(t2, t2 + 0.9);
  const H = 270;
  const barra = (x: number, k: number, v: number, c: string, anio: string) => (
    <>
      <div style={{ position: "absolute", left: x, width: 230, top: 440 - (H * v * k) / 35745, height: (H * v * k) / 35745, background: c, borderRadius: "14px 14px 0 0" }} />
      <Titulo s={62} c={c} style={{ position: "absolute", left: x - 60, width: 350, textAlign: "center", top: 440 - (H * v * k) / 35745 - 74, opacity: k > 0 ? 1 : 0 }}>{Math.round(v * k).toLocaleString("en-US")}</Titulo>
      <div style={{ position: "absolute", left: x - 60, width: 350, top: 447, textAlign: "center", fontFamily: F.texto, fontWeight: 600, fontSize: 30, color: C.negro }}>{anio}</div>
    </>
  );
  return (
    <>
      <Entra style={{ position: "absolute", left: 56, top: 165, width: 360 }}>
        <Titulo s={52}>Vacantes de Forward Deployed Engineer</Titulo>
      </Entra>
      <div style={{ position: "absolute", left: 440, right: 50, top: 440, height: 5, background: C.negro }} />
      {barra(480, a, 5833, C.negro, "ene–nov 2025")}
      {barra(765, b, 35745, C.naranja, "ene–nov 2026")}
      <Fuente>Fuente: FourWeekMBA, dic 2026</Fuente>
    </>
  );
};
const EscRadar: React.FC = () => {
  const t = useT();
  const p = useP(0.9, "golpe");
  return (
    <>
      <svg width={1080} height={600} style={{ position: "absolute" }}>
        <g transform="translate(300 310)">
          <circle r={185} fill={C.blanco} stroke={C.negro} strokeWidth={6} />
          <circle r={122} fill="none" stroke={C.negro} strokeWidth={4} />
          <circle r={60} fill="none" stroke={C.negro} strokeWidth={4} />
          <line x1={0} y1={0} x2={185 * Math.cos(t * 2.4 - 2.4)} y2={185 * Math.sin(t * 2.4 - 2.4)} stroke={C.naranja} strokeWidth={9} strokeLinecap="round" />
          <circle cx={78} cy={-68} r={22 * p} fill={C.naranja} stroke={C.negro} strokeWidth={5} />
          <circle cx={78} cy={-68} r={22 + 40 * ((t * 0.9) % 1)} fill="none" stroke={C.naranja} strokeWidth={5} opacity={p > 0.5 ? 1 - ((t * 0.9) % 1) : 0} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 540, top: 195, width: 500 }}>
        <Entra d={0.2}><Titulo s={70}>En el radar de la <N>dirección</N></Titulo></Entra>
      </div>
    </>
  );
};
const EscFDE: React.FC = () => (
  <Centro gap={26}>
    <Entra><Pildora s={36}>El puesto se llama</Pildora></Entra>
    <Entra d={0.35} preset="golpe"><Titulo s={104}>Forward Deployed<br /><N>Engineer</N></Titulo></Entra>
  </Centro>
);
const EscLogos: React.FC = () => (
  <>
    <Centro gap={30} style={{ height: 370 }}>
      <Entra><Titulo s={54}>Ya lo contratan</Titulo></Entra>
      <div style={{ display: "flex", gap: 24 }}>
        {([["palantir", 58], ["anthropic", 30], ["openai", 118]] as const).map(([n, h], i) => (
          <Entra key={n} d={0.15 + i * 0.25} preset="golpe"><Tarjeta style={{ width: 312, height: 180, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo n={n} h={h} /></Tarjeta></Entra>
        ))}
      </div>
    </Centro>
    <Fuente>Fuente: TechCrunch, 30 jul 2026</Fuente>
  </>
);
const EscBanco: React.FC<P> = ({ t3 }) => {
  const t = useT();
  const a = useP(0.1), b = useP(0.4), c = useP(t3, "golpe");
  // el banco se tambalea hasta que entra la tercera pata
  const giro = t < t3 ? 4 * Math.sin(t * 5) : 4 * Math.sin(t3 * 5) * Math.max(0, 1 - (t - t3) * 4);
  return (
    <>
      <svg width={1080} height={600} style={{ position: "absolute" }}>
        <g transform={`translate(290 0) rotate(${giro} 0 480)`}>
          <path d={`M-120 200 L${-120 - 40 * a} ${200 + 285 * a}`} stroke={C.negro} strokeWidth={30} strokeLinecap="round" />
          <path d={`M120 200 L${120 + 40 * b} ${200 + 285 * b}`} stroke={C.negro} strokeWidth={30} strokeLinecap="round" />
          {t >= t3 ? <path d={`M0 200 L0 ${200 + 285 * c}`} stroke={C.naranja} strokeWidth={34} strokeLinecap="round" /> : <path d="M0 230 V480" stroke={C.gris} strokeWidth={6} strokeDasharray="14 16" />}
          <rect x={-180} y={150} width={360} height={58} rx={26} fill={C.blanco} stroke={C.negro} strokeWidth={7} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 560, top: 170, width: 480 }}>
        <Entra><Titulo s={60}>{t < t3 ? "Este rol tiene 2 patas…" : "Hay una tercera:"}</Titulo></Entra>
        {t >= t3 ? <Entra d={t3 + 0.7} preset="golpe" style={{ marginTop: 26, background: C.naranja, borderRadius: 24, padding: "18px 28px" }}><Titulo s={56} c={C.blanco}>La que casi nadie trabaja</Titulo></Entra> : null}
      </div>
    </>
  );
};
const EscChecklist: React.FC = () => (
  <Centro gap={18} style={{ alignItems: "stretch", padding: "0 90px" }}>
    {["Entiende el negocio", "Construye con IA", "Tradúcelo a resultados"].map((x, i) => (
      <Entra key={x} d={i * 0.35} dx={-60} dy={0}>
        <Tarjeta style={{ display: "flex", alignItems: "center", gap: 28, padding: "16px 30px" }}>
          <div style={{ width: 62, height: 62, borderRadius: 14, border: BORDE, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}><Titulo s={36} c={C.naranja}>?</Titulo></div>
          <Titulo s={52}>{x}</Titulo>
        </Tarjeta>
      </Entra>
    ))}
  </Centro>
);
const EscPata: React.FC<P> = ({ n, l1, l2, logo }) => (
  <>
    <Entra preset="golpe" dy={0} esc={0.5} style={{ position: "absolute", left: 56, top: 165 }}>
      <div style={{ width: 270, height: 290, borderRadius: 34, background: C.naranja, border: BORDE, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <Titulo s={48} c={C.blanco}>Pata</Titulo><Titulo s={170} c={C.blanco} style={{ lineHeight: 0.95 }}>{n}</Titulo>
      </div>
    </Entra>
    <div style={{ position: "absolute", left: 370, right: 40, top: 165, height: 290, display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
      <Entra d={0.3} dx={50} dy={0}><Titulo s={78}>{l1}</Titulo></Entra>
      <Entra d={0.5} dx={50} dy={0}><Titulo s={78}><N>{l2}</N></Titulo></Entra>
      {logo ? <Entra d={0.9} style={{ marginTop: 22 }}><Logo n={logo} h={56} /></Entra> : null}
    </div>
  </>
);
const EscAreas: React.FC<P> = ({ t2 }) => {
  const t = useT();
  const xs = ["Ventas", "Compras", "Tu área", "Operación", "Finanzas", "Servicio"];
  return (
    <Centro gap={26}>
      <Entra><Titulo s={56}>{t < t2 ? "No nada más tu área" : <>El negocio <N>completo</N></>}</Titulo></Entra>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 300px)", gap: 18 }}>
        {xs.map((x, i) => {
          const on = i === 2 ? t < t2 || true : t > t2 + i * 0.1;
          return <Entra key={x} d={0.05 * i}><div style={{ height: 106, borderRadius: 22, border: BORDE, background: on ? (i === 2 ? C.naranja : C.negro) : C.blanco, display: "flex", alignItems: "center", justifyContent: "center" }}><Titulo s={42} c={on ? C.blanco : C.negro}>{x}</Titulo></div></Entra>;
        })}
      </div>
    </Centro>
  );
};
const EscLinea: React.FC<P> = ({ t2, t3 }) => {
  const a = useAvance(0.2, 1), b = useAvance(t2 - 0.3, t2);
  const hueco = useP(t3, "golpe");
  const t = useT();
  const pasos = [["Cliente pide", 150], ["Cotizas", 345], ["", 540], ["Entregas", 735], ["Se cobra", 930]] as const;
  return (
    <>
      <Entra style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center" }}>
        <Titulo s={56}>{t < t3 ? "Explícalo de principio a fin" : <>¿Te atoras? <N>Ahí te falta</N></>}</Titulo>
      </Entra>
      <svg width={1080} height={600} style={{ position: "absolute" }}>
        <L d="M150 310 H470" p={a} w={12} />
        <L d="M610 310 H930" p={b} w={12} />
        <path d="M478 310 H602" stroke={C.naranja} strokeWidth={10} strokeDasharray="6 20" strokeLinecap="round" opacity={t > t2 ? 1 : 0} />
        {pasos.map(([, x], i) => {
          const on = i < 2 ? a > (i ? 0.6 : 0) : b > (i === 4 ? 0.9 : i === 3 ? 0.4 : 0);
          return i === 2 ? null : <circle key={i} cx={x} cy={310} r={on ? 34 : 0} fill={i === 4 || i === 0 ? C.negro : C.blanco} stroke={C.negro} strokeWidth={8} />;
        })}
        <g transform={`translate(540 310) scale(${0.7 + 0.5 * hueco})`} opacity={b > 0 ? 1 : 0}>
          <circle r={48} fill={C.blanco} stroke={C.naranja} strokeWidth={9} strokeDasharray={t < t3 ? "14 12" : undefined} />
          <text textAnchor="middle" y={22} fontFamily="Readex Pro" fontWeight={700} fontSize={62} fill={C.naranja}>?</text>
        </g>
      </svg>
      {pasos.map(([n, x], i) => n && (i < 2 ? a > (i ? 0.6 : 0) : b > (i === 4 ? 0.9 : 0.4)) ? (
        <div key={n} style={{ position: "absolute", left: x - 130, width: 260, top: 372, textAlign: "center" }}><Titulo s={33}>{n}</Titulo></div>
      ) : null)}
    </>
  );
};
const EscGoogle: React.FC = () => {
  const txt = "cómo mapear un proceso";
  const n = Math.floor(interpolate(useT(), [0.35, 1.25], [0, txt.length], clamp));
  return (
    <Centro gap={34}>
      <Entra><div style={{ display: "flex", alignItems: "center", gap: 24 }}><Titulo s={56}>Busca en</Titulo><Logo n="google" h={92} /></div></Entra>
      <Entra d={0.15}><Tarjeta style={{ width: 900, height: 128, borderRadius: 26, display: "flex", alignItems: "center", padding: "0 44px", boxSizing: "border-box" }}><Titulo s={60} style={{ whiteSpace: "nowrap" }}>“{txt.slice(0, n)}{n === txt.length ? "”" : ""}</Titulo></Tarjeta></Entra>
    </Centro>
  );
};
const EscArtifact: React.FC = () => (
  <Centro gap={30}>
    <Entra><Logo n="claude" h={84} /></Entra>
    <Entra d={0.35} preset="golpe"><Titulo s={92}>Haz un <N>artifact</N></Titulo></Entra>
    <Entra d={1.2}><Pildora s={38}>que alguien sí use</Pildora></Entra>
  </Centro>
);
const Mini: React.FC<{ tit: string; flecha: string; children: React.ReactNode }> = ({ tit, flecha, children }) => (
  <>
    <div style={{ position: "absolute", left: 56, top: 165, width: 430, height: 300, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 }}>
      <Entra><Pildora s={42}>{tit}</Pildora></Entra>
      <Entra d={0.35} preset="golpe"><Titulo s={66}><N>→</N> {flecha}</Titulo></Entra>
    </div>
    <Entra d={0.2} dy={60} style={{ position: "absolute", left: 520, top: 130, width: 505 }}><Tarjeta style={{ height: 350, boxSizing: "border-box", padding: 24, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center" }}>{children}</Tarjeta></Entra>
  </>
);
const EscTablero: React.FC<P> = ({ t2 }) => (
  <Mini tit="Compras" flecha="tablero de qué pedir">
    {[["Producto A", 1], ["Producto B", 0], ["Producto C", 1], ["Producto D", 0]].map(([n, si], i) => (
      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 34, color: C.negro }}>{n}</div>
        <Entra d={si ? t2 : t2 + 0.5} preset="golpe" dy={0}><Pildora bg={si ? C.naranja : C.gris} s={29}>{si ? "Pedir" : "No pedir"}</Pildora></Entra>
      </div>
    ))}
  </Mini>
);
const EscCotizador: React.FC = () => (
  <Mini tit="Ventas" flecha="cotizador">
    {[0, 1, 2].map((i) => (
      <Entra key={i} d={0.25 + i * 0.12} dy={0} dx={30}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `3px solid ${C.verde}`, paddingBottom: 12 }}>
        <div style={{ fontFamily: F.texto, fontWeight: 600, fontSize: 34, color: C.negro }}>{["Servicio", "Cantidad", "Descuento"][i]}</div>
        <div style={{ width: [150, 90, 120][i], height: 24, borderRadius: 12, background: C.gris }} />
      </div></Entra>
    ))}
    <Entra d={0.7} preset="golpe"><div style={{ background: C.naranja, borderRadius: 18, padding: "14px 24px" }}><Titulo s={42} c={C.blanco} style={{ textAlign: "center" }}>Cotización lista</Titulo></div></Entra>
  </Mini>
);
const EscURL: React.FC = () => (
  <Centro gap={30}>
    <Entra><div style={{ display: "flex", alignItems: "center", gap: 24 }}><Titulo s={48} style={{ whiteSpace: "nowrap" }}>Entra a los casos de uso de</Titulo><Logo n="claude" h={50} /></div></Entra>
    <Entra d={0.25} preset="golpe"><Tarjeta style={{ padding: "34px 40px" }}><Titulo s={50} style={{ whiteSpace: "nowrap" }}>claude.com/<N>resources/use-cases</N></Titulo></Tarjeta></Entra>
  </Centro>
);
const EscEmpieza: React.FC = () => (
  <Centro gap={20}>
    <Entra preset="golpe"><Titulo s={92}>Empieza <N>hoy</N></Titulo></Entra>
    <Entra d={0.4}><Titulo s={52}>para que vayas conociendo</Titulo></Entra>
  </Centro>
);
const EscLograste: React.FC<P> = ({ t1, t2 }) => (
  <Centro gap={34}>
    <Entra><Titulo s={78} c={C.gris}><Tachado d={t1} grosor={12}>Lo que hiciste</Tachado></Titulo></Entra>
    <Entra d={t2} preset="golpe" style={{ background: C.naranja, borderRadius: 28, padding: "20px 48px" }}><Titulo s={96} c={C.blanco}>Lo que lograste</Titulo></Entra>
  </Centro>
);
const EscHice: React.FC<P> = ({ t1 }) => (
  <Centro>
    <Entra><Tarjeta style={{ padding: "48px 60px" }}><Titulo s={84}><Tachado d={t1} grosor={14}>“Hice un tablero”</Tachado></Titulo></Tarjeta></Entra>
  </Centro>
);
const EscAntes: React.FC<P> = ({ t2 }) => {
  const f = (d: number, a: string, w: number, c: string) => (
    <Entra d={d} dx={-60} dy={0}><Tarjeta style={{ width: 940, height: 150, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px" }}>
      <Titulo s={66} c={c}>{a}</Titulo>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}><div style={{ width: w, height: 9, background: c, marginBottom: 10, borderRadius: 5 }} /><Titulo s={66} c={c}>h/semana</Titulo></div>
    </Tarjeta></Entra>
  );
  return <Centro gap={26}>{f(0, "Antes:", 120, C.negro)}{f(t2, "Ahora:", 120, C.naranja)}</Centro>;
};
const EscGente: React.FC = () => {
  const t = useT();
  return (
    <>
      <Entra style={{ position: "absolute", left: 0, right: 0, top: 128, textAlign: "center" }}><Titulo s={58}>Que <N>más personas</N> se beneficien</Titulo></Entra>
      <svg width={1080} height={600} style={{ position: "absolute" }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const orden = Math.abs(i % 8 - 3.5) + (i > 7 ? 0.5 : 0);
          return <Persona key={i} x={135 + (i % 8) * 116} y={i > 7 ? 470 : 335} s={0.8} c={t > 0.5 + orden * 0.35 ? C.naranja : C.negro} />;
        })}
      </svg>
    </>
  );
};
const EscMapa: React.FC<P> = ({ t1 = 0.4 }) => {
  const t = useT();
  const k = 0.76;
  return (
    <>
      <svg width={1080} height={600} style={{ position: "absolute" }}>
        <g transform={`translate(640 108) scale(${k})`}>
          {latam.paises.map((d, i) => <path key={i} d={d} fill={C.negro} stroke={C.verde} strokeWidth={2} />)}
          {latam.ciudades.map(([x, y], i) => {
            const s = t - t1 - i * 0.11;
            const r = interpolate(s, [0, 0.18, 0.3], [0, 15, 11], clamp);
            const o = interpolate(s, [0, 0.7], [1, 0], clamp);
            return <g key={i}><circle cx={x} cy={y} r={11 + 32 * (1 - o)} fill="none" stroke={C.naranja} strokeWidth={4} opacity={s > 0 ? o : 0} /><circle cx={x} cy={y} r={r} fill={C.naranja} /></g>;
          })}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 60, top: 165, width: 580 }}>
        <Entra><Titulo s={74}>Digitalizar <N>Latinoamérica</N> más rápido</Titulo></Entra>
      </div>
    </>
  );
};
const EscGranito: React.FC<P> = ({ t1 }) => {
  const t = useT();
  const k = interpolate(t, [t1, t1 + 0.55], [0, 1], { ...clamp, easing: (x) => x * x });
  const pts: [number, number][] = [];
  for (let f = 0; f < 5; f++) for (let i = 0; i < 9 - f * 2; i++) pts.push([300 + (i - (8 - f * 2) / 2) * 44, 462 - f * 40]);
  return (
    <>
      <svg width={1080} height={600} style={{ position: "absolute" }}>
        {pts.slice(0, -1).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={20 * interpolate(t, [i * 0.02, i * 0.02 + 0.2], [0, 1], clamp)} fill={C.negro} />)}
        <circle cx={300} cy={120 + (302 - 120) * k} r={24} fill={C.naranja} stroke={C.negro} strokeWidth={5} />
      </svg>
      <Entra d={0.1} style={{ position: "absolute", left: 540, top: 215, width: 500 }}><Titulo s={78}>Mi <N>granito</N> de arena</Titulo></Entra>
    </>
  );
};
const EscCierre: React.FC = () => (
  <Centro gap={0}><Entra preset="golpe"><Titulo s={92}>Digitalizar<br /><N>Latinoamérica</N><br />más rápido</Titulo></Entra></Centro>
);

export const ESCENAS: Record<string, React.FC<any>> = {
  stock: Stock, captura: Captura, crece: EscCrece, cambios: EscCambios, dicho: EscDicho, correos: EscCorreos, rebasa: EscRebasa, promesas: EscPromesas,
  barras: EscBarras, radar: EscRadar, fde: EscFDE, logos: EscLogos, banco: EscBanco, checklist: EscChecklist, pata: EscPata, areas: EscAreas,
  linea: EscLinea, google: EscGoogle, artifact: EscArtifact, tablero: EscTablero, cotizador: EscCotizador, url: EscURL, empieza: EscEmpieza,
  lograste: EscLograste, hice: EscHice, antes: EscAntes, gente: EscGente, mapa: EscMapa, granito: EscGranito, cierre: EscCierre,
};
