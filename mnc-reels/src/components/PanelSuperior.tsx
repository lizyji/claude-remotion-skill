import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Check, Pildora } from "./Base";

const { color, font } = theme;

export const PANEL_H = 600; // 2.5 de 8 in → 31.25 % de 1920
const TOP = 176; // debajo de la barra de Instagram
const BOTTOM = 566;
const SOLAPE = 10; // cuadros que el clip anterior sigue vivo debajo del que entra

// `t`: instantes internos (s desde el inicio del clip) en que entra cada elemento.
export type ClipPanel = {
  id: string;
  start: number;
  end: number;
  tipo:
    | "titulo" | "video" | "excel" | "erp" | "checklist" | "logo" | "comentarios" | "artifact"
    | "equipo" | "erpvivo" | "tiemporeal" | "ia" | "reloj" | "ventaja" | "crear" | "cierre";
  t?: number[];
  src?: string;
  texto?: string; // *palabra* = naranja
  pildora?: string;
  primero?: boolean; // abre ventana: baja desde arriba
  ultimo?: boolean; // cierra ventana: termina exacto en el corte a pantalla
};

const useP = (seg = 0, cfg: keyof typeof theme.spring = "suave") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(seg * fps), fps, config: theme.spring[cfg] });
};

const Pop: React.FC<{ at?: number; cfg?: keyof typeof theme.spring; de?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at = 0, cfg = "suave", de = 0.8, style, children }) => {
  const p = useP(at, cfg);
  return <div style={{ opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 26}px) scale(${interpolate(p, [0, 1], [de, 1])})`, ...style }}>{children}</div>;
};

const Rico: React.FC<{ texto: string; claro?: boolean }> = ({ texto }) => (
  <>
    {texto.split(/(\*[^*]+\*)/g).map((x, i) => (x.startsWith("*") ? <span key={i} style={{ color: color.naranja }}>{x.slice(1, -1)}</span> : <React.Fragment key={i}>{x}</React.Fragment>))}
  </>
);

const T: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 76, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.02em", color: color.negro, textAlign: "center", whiteSpace: "nowrap", ...style }}>{children}</div>
);

const Zona: React.FC<{ children: React.ReactNode; fila?: boolean; gap?: number }> = ({ children, fila, gap = 26 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: TOP, height: BOTTOM - TOP, display: "flex", flexDirection: fila ? "row" : "column", alignItems: "center", justifyContent: "center", gap }}>{children}</div>
);

// ── Íconos genéricos: línea negra, acento naranja ─────────────────────────────
const L = { fill: "none", stroke: color.negro, strokeWidth: 8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const N = { ...L, stroke: color.naranja };
const Ico: React.FC<{ s?: number; children: React.ReactNode }> = ({ s = 200, children }) => <svg width={s} height={s} viewBox="0 0 200 200" style={{ display: "block", overflow: "visible" }}>{children}</svg>;

const Hoja: React.FC<{ s?: number }> = ({ s }) => (
  <Ico s={s}>
    <rect x="28" y="16" width="144" height="168" rx="16" {...L} fill={color.blanco} />
    <rect x="50" y="44" width="100" height="24" fill={color.naranja} />
    <path d="M50 44H150V156H50ZM50 68H150M50 97H150M50 126H150M84 44V156M117 44V156" {...L} strokeWidth={6} />
  </Ico>
);
const Tablero: React.FC<{ s?: number; g?: number }> = ({ s, g = 1 }) => (
  <Ico s={s}>
    <rect x="8" y="26" width="184" height="148" rx="16" {...L} fill={color.blanco} />
    <rect x="26" y="46" width="42" height="28" rx="6" fill={color.negro} />
    <rect x="79" y="46" width="42" height="28" rx="6" fill={color.naranja} />
    <rect x="132" y="46" width="42" height="28" rx="6" fill={color.negro} />
    {[34, 58, 44, 68].map((h, i) => <rect key={i} x={32 + i * 37} y={156 - h * g} width="24" height={h * g} rx="4" fill={i === 3 ? color.naranja : color.negro} />)}
  </Ico>
);
const Sistema: React.FC<{ s?: number; pulso?: number }> = ({ s, pulso = 0 }) => (
  <Ico s={s}>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x="24" y={20 + i * 56} width="152" height="46" rx="12" {...L} fill={color.blanco} />
        <circle cx="50" cy={43 + i * 56} r="8" fill={Math.floor(pulso) % 3 === i ? color.naranja : color.negro} />
        <path d={`M78 ${43 + i * 56}H150`} {...L} strokeWidth={6} />
      </g>
    ))}
  </Ico>
);
const Persona: React.FC<{ s?: number; n?: boolean }> = ({ s, n }) => (
  <Ico s={s}><circle cx="100" cy="66" r="36" {...L} fill={n ? color.naranja : color.blanco} /><path d="M32 176C32 132 62 118 100 118S168 132 168 176Z" {...L} fill={color.blanco} /></Ico>
);
const Flecha: React.FC<{ at: number; w?: number }> = ({ at, w = 120 }) => {
  const p = useP(at);
  return <svg width={w} height="60" viewBox={`0 0 ${w} 60`} style={{ overflow: "visible" }}><path d={`M6 30H${w - 10}M${w - 34} 8L${w - 10} 30L${w - 34} 52`} {...N} strokeWidth={11} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={p > 0.02 ? 1 : 0} /></svg>;
};

// ── Clips ─────────────────────────────────────────────────────────────────────
const Titulo: React.FC<{ c: ClipPanel }> = ({ c }) => {
  const u = useP((c.t?.[0] ?? 0.4) + 0.15);
  return (
    <Zona gap={20}>
      <Pop><T size={100}>Dashboard<br />de compras</T></Pop>
      <Pop at={c.t?.[0] ?? 0.4} cfg="golpe" de={1.3}>
        <T size={84} style={{ color: color.naranja }}>sin programar</T>
        <svg width="560" height="20" viewBox="0 0 560 20" style={{ display: "block", margin: "6px auto 0" }}><path d="M6 12C150 4 380 4 554 11" {...L} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - u} opacity={u > 0.02 ? 1 : 0} /></svg>
      </Pop>
    </Zona>
  );
};

// Video real (stock o grabación de Manuel) a todo lo ancho de la franja + rótulo plano
const Video: React.FC<{ c: ClipPanel }> = ({ c }) => (
  <>
    <OffthreadVideo src={staticFile(c.src!)} muted style={{ width: 1080, height: PANEL_H, objectFit: "cover" }} />
    {c.texto ? (
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 52, display: "flex", justifyContent: "center" }}>
        <Pop at={c.t?.[0] ?? 0.15} cfg="suave">
          <T size={62} style={{ background: color.negro, color: color.blanco, padding: "14px 36px 20px", borderRadius: 24 }}><Rico texto={c.texto} /></T>
        </Pop>
      </div>
    ) : null}
  </>
);

const Excel: React.FC<{ c: ClipPanel }> = ({ c }) => {
  const g = useP(0.75);
  return (
    <Zona gap={14}>
      <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
        <Pop at={0.05}><Hoja s={236} /></Pop><Flecha at={0.35} w={150} /><Pop at={0.5} cfg="golpe"><Tablero s={260} g={g} /></Pop>
      </div>
      <Pop at={c.t?.[0] ?? 0.2}><T size={62}>Con los Excel <span style={{ color: color.naranja }}>que ya tienes</span></T></Pop>
    </Zona>
  );
};

const Erp: React.FC<{ c: ClipPanel }> = ({ c }) => {
  const f = useCurrentFrame();
  return (
    <Zona fila gap={56}>
      <Pop><Sistema s={280} pulso={f / 6} /></Pop>
      <Pop at={c.t?.[0] ?? 0.4}><T size={92} style={{ textAlign: "left" }}>Sale de<br />tu <span style={{ color: color.naranja }}>ERP</span></T></Pop>
    </Zona>
  );
};

const ITEMS: [string, string][] = [["Salidas de almacén", "por mes"], ["Inventario actual", "existencias"], ["Proveedores", "entrega y mínimo"], ["Órdenes de compra", "fecha y llegada"]];
const Checklist: React.FC = () => (
  <Zona>
    <div style={{ display: "grid", gridTemplateColumns: "470px 470px", gap: 20 }}>
      {ITEMS.map(([a, b], i) => (
        <Pop key={i} at={0.04 + i * 0.13}>
          <div style={{ background: color.blanco, border: theme.card.border, borderRadius: 24, height: 168, display: "flex", alignItems: "center", gap: 16, padding: "0 18px" }}>
            <Palomita at={0.3 + i * 0.22} />
            <div>
              <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 35, lineHeight: 1.15, color: color.negro, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{a}</div>
              <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 32, color: color.gris, whiteSpace: "nowrap" }}>{b}</div>
            </div>
          </div>
        </Pop>
      ))}
    </div>
  </Zona>
);
const Palomita: React.FC<{ at: number }> = ({ at }) => <div style={{ width: 62, flexShrink: 0 }}><Check size={62} p={Math.min(1, useP(at, "golpe"))} /></div>;

const Logo: React.FC<{ c: ClipPanel }> = ({ c }) => (
  <Zona gap={40}>
    <Pop><Img src={staticFile("reels/dashboard-compras/claude-logo.svg")} style={{ height: 150 }} /></Pop>
    <Pop at={c.t?.[0] ?? 0.25}><T size={66}>Chatea con <span style={{ color: color.naranja }}>tu información</span></T></Pop>
  </Zona>
);

const Comentarios: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Zona fila gap={44}>
      <Pop cfg="golpe"><Ico s={250}><path d="M20 34H180V140H96L56 176V140H20Z" {...L} fill={color.naranja} />{[62, 100, 138].map((x, i) => <circle key={x} cx={x} cy={87 - Math.max(0, Math.sin(f / 4 - i)) * 8} r="10" fill={color.blanco} />)}</Ico></Pop>
      <Pop at={0.2}><T size={80} style={{ textAlign: "left" }}>Te lo dejo en<br /><span style={{ color: color.naranja }}>comentarios</span></T></Pop>
    </Zona>
  );
};

const Artifact: React.FC<{ c: ClipPanel }> = ({ c }) => {
  const g = useP(0.35);
  return (
    <Zona fila gap={50}>
      <Pop><Tablero s={290} g={g} /></Pop>
      <div>
        <Pop at={0.1}><T size={88} style={{ textAlign: "left" }}>Artifact =</T></Pop>
        <Pop at={c.t?.[0] ?? 0.6} cfg="golpe" de={1.2}><T size={104} style={{ textAlign: "left", color: color.naranja }}>miniapp</T></Pop>
        <Pop at={(c.t?.[0] ?? 0.6) + 0.25} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14 }}>
          <T size={44} style={{ color: color.gris }}>dentro de</T><Img src={staticFile("reels/dashboard-compras/claude-logo.svg")} style={{ height: 52 }} />
        </Pop>
      </div>
    </Zona>
  );
};

const Equipo: React.FC = () => (
  <Zona gap={18}>
    <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
      <Pop><Tablero s={230} /></Pop><Flecha at={0.15} w={120} />
      {[0, 1, 2].map((i) => <Pop key={i} at={0.3 + i * 0.12} cfg="golpe"><Persona s={150} n={i === 1} /></Pop>)}
    </div>
    <Pop at={0.2}><T size={64}>Todos ven <span style={{ color: color.naranja }}>el mismo tablero</span></T></Pop>
  </Zona>
);

const ErpVivo: React.FC<{ c: ClipPanel }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = c.t?.[0] ?? 0.9;
  const g = useP(at + 0.6);
  const on = f / fps > at + 0.3;
  return (
    <Zona gap={10}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Pop at={0.05}><Sistema s={230} pulso={f / 5} /></Pop>
        <svg width="260" height="60" style={{ overflow: "visible" }}>
          <path d="M8 30H252" stroke={color.negro} strokeWidth="6" strokeDasharray="4 18" strokeLinecap="round" />
          {on ? [0, 1, 2].map((i) => { const x = ((f * 7 + i * 87) % 260); return <circle key={i} cx={x} cy="30" r="13" fill={color.naranja} />; }) : null}
        </svg>
        <Pop at={at} cfg="golpe"><Tablero s={250} g={g} /></Pop>
      </div>
      <Pop at={0.25}><T size={66}>Conecta tu <span style={{ color: color.naranja }}>ERP</span> al tablero</T></Pop>
    </Zona>
  );
};

const TiempoReal: React.FC<{ c: ClipPanel }> = ({ c }) => {
  const f = useCurrentFrame();
  const pul = (f % 24) / 24;
  const alto = (i: number) => 70 + 46 * Math.sin(f / 7 + i * 1.3) + i * 12;
  return (
    <Zona gap={34}>
      <svg width="860" height="190" style={{ overflow: "visible" }}>
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 88} y={190 - alto(i)} width="62" height={alto(i)} rx="8" fill={i % 3 === 2 ? color.naranja : color.negro} />)}
      </svg>
      <Pop at={c.t?.[0] ?? 0.5} cfg="golpe" de={1.25} style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <svg width="70" height="70" viewBox="0 0 70 70" style={{ overflow: "visible" }}><circle cx="35" cy="35" r={16 + 24 * pul} fill="none" stroke={color.naranja} strokeWidth="6" opacity={1 - pul} /><circle cx="35" cy="35" r="17" fill={color.naranja} /></svg>
        <T size={96}>En tiempo real</T>
      </Pop>
    </Zona>
  );
};

const Ia: React.FC<{ c: ClipPanel }> = ({ c }) => (
  <Zona gap={6}>
    <Pop><T size={58} style={{ color: color.gris }}>El potencial de la</T></Pop>
    <Pop at={c.t?.[0] ?? 0.2} cfg="golpe" de={1.2}><T size={124} style={{ color: color.naranja }}>inteligencia</T></Pop>
    <Pop at={c.t?.[1] ?? 0.6} cfg="golpe" de={1.2}><T size={124}>artificial</T></Pop>
  </Zona>
);

const Reloj: React.FC<{ c: ClipPanel }> = ({ c }) => {
  const f = useCurrentFrame();
  return (
    <Zona fila gap={54}>
      <Pop cfg="golpe"><Ico s={270}><circle cx="100" cy="100" r="82" {...L} fill={color.blanco} /><path d="M100 28V40M100 160V172M28 100H40M160 100H172" {...L} strokeWidth={6} /><path d="M100 100V52" {...N} strokeWidth={10} transform={`rotate(${f * 9} 100 100)`} /><path d="M100 100H132" {...L} strokeWidth={10} transform={`rotate(${f * 0.75 - 60} 100 100)`} /><circle cx="100" cy="100" r="8" fill={color.negro} /></Ico></Pop>
      <Pop at={c.t?.[0] ?? 0.15}><T size={100} style={{ textAlign: "left" }}>Estás<br /><span style={{ color: color.naranja }}>a tiempo</span></T></Pop>
    </Zona>
  );
};

const Ventaja: React.FC<{ c: ClipPanel }> = ({ c }) => {
  const b = [useP(0.05), useP(0.15), useP(0.25), useP(c.t?.[0] ?? 0.6, "golpe")];
  const h = [90, 120, 105, 300];
  return (
    <Zona fila gap={54}>
      <svg width="380" height="330" style={{ overflow: "visible" }}>
        {h.map((x, i) => <rect key={i} x={i * 96} y={330 - x * b[i]} width="74" height={x * b[i]} rx="10" fill={i === 3 ? color.naranja : color.negro} />)}
        <path d="M-10 330H390" {...L} />
      </svg>
      <div>
        <Pop at={0.3}><T size={62} style={{ textAlign: "left" }}>Tu</T></Pop>
        <Pop at={c.t?.[0] ?? 0.6} cfg="golpe" de={1.2}><T size={104} style={{ textAlign: "left", color: color.naranja }}>ventaja</T></Pop>
        <Pop at={(c.t?.[1] ?? 0.9)}><T size={78} style={{ textAlign: "left" }}>competitiva</T></Pop>
      </div>
    </Zona>
  );
};

const Crear: React.FC<{ c: ClipPanel }> = ({ c }) => {
  const f = useCurrentFrame();
  const p = useP(c.t?.[1] ?? 1.2, "suave");
  return (
    <AbsoluteFill style={{ background: color.naranja }}>
      <Zona gap={8}>
        <Pop at={c.t?.[0] ?? 0.6} cfg="golpe" de={1.25}><T size={128} style={{ color: color.blanco }}>Créala</T></Pop>
        <Pop at={c.t?.[1] ?? 1.2}><T size={78}>tu ventaja competitiva</T></Pop>
        <svg width="840" height="24" style={{ overflow: "visible" }}><path d="M6 14C220 2 600 2 834 13" {...L} strokeWidth={10} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={p > 0.02 ? 1 : 0} transform={`translate(0 ${Math.sin(f / 12) * 2})`} /></svg>
      </Zona>
    </AbsoluteFill>
  );
};

const AREAS: [string, React.ReactNode][] = [
  ["Ventas", <><path d="M24 160L78 104L112 134L172 58" {...L} /><path d="M128 54H174V100" {...N} /></>],
  ["Finanzas", <><circle cx="100" cy="100" r="78" {...L} fill={color.blanco} /><path d="M126 70C116 56 76 56 76 80C76 106 126 94 126 120C126 144 84 144 74 128M100 46V154" {...N} /></>],
  ["Almacén", <><path d="M22 60L100 22L178 60V142L100 180L22 142Z" {...L} fill={color.blanco} /><path d="M22 60L100 98L178 60M100 98V180" {...L} /><path d="M61 41L139 79" {...N} /></>],
  ["RR. HH.", <><circle cx="72" cy="66" r="32" {...L} fill={color.blanco} /><path d="M14 168C14 126 40 114 72 114S130 126 130 168Z" {...L} fill={color.blanco} /><circle cx="142" cy="76" r="24" {...N} /><path d="M148 116C174 118 188 134 188 162H156" {...N} /></>],
];
const Cierre: React.FC<{ c: ClipPanel }> = ({ c }) => (
  <Zona gap={26}>
    <Pop><T size={68}>¿Qué área <span style={{ color: color.naranja }}>digitalizamos</span><br />después?</T></Pop>
    <div style={{ display: "flex", gap: 18 }}>
      {AREAS.map(([n, ico], i) => (
        <Pop key={n} at={c.t?.[i] ?? 0.4 + i * 0.4} cfg="golpe">
          <div style={{ width: 222, height: 196, background: color.blanco, border: theme.card.border, borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Ico s={104}>{ico}</Ico>
            <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 34, color: color.negro }}>{n}</div>
          </div>
        </Pop>
      ))}
    </div>
  </Zona>
);

const VISTAS: Record<ClipPanel["tipo"], React.FC<{ c: ClipPanel }>> = {
  titulo: Titulo, video: Video, excel: Excel, erp: Erp, checklist: Checklist, logo: Logo, comentarios: Comentarios, artifact: Artifact,
  equipo: Equipo, erpvivo: ErpVivo, tiemporeal: TiempoReal, ia: Ia, reloj: Reloj, ventaja: Ventaja, crear: Crear, cierre: Cierre,
};

const Clip: React.FC<{ c: ClipPanel; i: number; suelto?: boolean }> = ({ c, i, suelto }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  // el primero baja desde arriba; los demás empujan alternando lado
  const tr = suelto ? "none" : c.primero ? `translateY(${(p - 1) * PANEL_H}px)` : `translateX(${(1 - p) * (i % 2 ? 1080 : -1080)}px)`;
  const Vista = VISTAS[c.tipo];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: PANEL_H, overflow: "hidden", background: color.verde, transform: tr }}>
      <Vista c={c} />
      {c.pildora ? <div style={{ position: "absolute", top: TOP, left: 0, right: 0, textAlign: "center" }}><Pop at={0.1}><Pildora tono="negro">{c.pildora}</Pildora></Pop></div> : null}
    </div>
  );
};

export const PanelSuperior: React.FC<{ clips: ClipPanel[]; suelto?: boolean }> = ({ clips, suelto }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  // único fundido permitido: el borde inferior de la franja hacia Manuel
  const mask = suelto ? undefined : `linear-gradient(to bottom, #000 ${PANEL_H - 28}px, transparent ${PANEL_H}px)`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: PANEL_H, overflow: "hidden", WebkitMaskImage: mask, maskImage: mask }}>
      {clips.map((c, i) => (
        <Sequence key={c.id} from={f(c.start)} durationInFrames={f(c.end) - f(c.start) + (c.ultimo || suelto ? 0 : SOLAPE)} layout="none">
          <Clip c={c} i={i} suelto={suelto} />
        </Sequence>
      ))}
    </div>
  );
};
