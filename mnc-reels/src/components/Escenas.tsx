// Escenas animadas genéricas para el panel de B-roll. Estilo MNC: tarjetas blancas con borde negro,
// íconos de líneas negras con acentos naranja, colores planos. Nunca imitan la interfaz de un producto real.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Check, Pildora, Tarjeta } from "./Base";

const { color, font } = theme;

const useP = (delaySec: number, preset: keyof typeof theme.spring = "suave") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(delaySec * fps), fps, config: theme.spring[preset] });
};

const Pop: React.FC<{ p: number; children: React.ReactNode; style?: React.CSSProperties; desde?: number }> = ({ p, children, style, desde = 0.5 }) => (
  <div style={{ opacity: Math.min(1, p * 1.4), transform: `scale(${interpolate(p, [0, 1], [desde, 1])})`, ...style }}>{children}</div>
);

const H: React.FC<{ size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size = 60, children, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: color.negro, textAlign: "center", ...style }}>{children}</div>
);

// ───────────────────────── Íconos ─────────────────────────

// Agente genérico: cabeza de robot de líneas negras, antena con punto naranja.
export const Agente: React.FC<{ size?: number; relleno?: "blanco" | "naranja" }> = ({ size = 120, relleno = "blanco" }) => {
  const naranja = relleno === "naranja";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <line x1="50" y1="10" x2="50" y2="24" stroke={color.negro} strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="9" r="6.5" fill={naranja ? color.blanco : color.naranja} stroke={color.negro} strokeWidth="3.5" />
      <rect x="5" y="44" width="9" height="20" rx="3" fill={color.negro} />
      <rect x="86" y="44" width="9" height="20" rx="3" fill={color.negro} />
      <rect x="14" y="24" width="72" height="60" rx="17" fill={naranja ? color.naranja : color.blanco} stroke={color.negro} strokeWidth="5" />
      <circle cx="37" cy="50" r="6.5" fill={naranja ? color.blanco : color.negro} />
      <circle cx="63" cy="50" r="6.5" fill={naranja ? color.blanco : color.negro} />
      <path d="M38 67 Q50 74 62 67" fill="none" stroke={naranja ? color.blanco : color.negro} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
};

const IconoHerramienta: React.FC<{ icono: "correo" | "calendario" | "hoja"; size?: number }> = ({ icono, size = 120 }) => {
  const k = { stroke: color.negro, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {icono === "correo" ? (
        <>
          <rect x="12" y="24" width="76" height="54" rx="8" fill={color.blanco} {...k} />
          <path d="M14 28 L50 56 L86 28" fill="none" {...k} />
          <circle cx="82" cy="26" r="9" fill={color.naranja} stroke={color.negro} strokeWidth="3.5" />
        </>
      ) : icono === "calendario" ? (
        <>
          <rect x="14" y="20" width="72" height="66" rx="9" fill={color.blanco} {...k} />
          <path d="M14 38 H86" {...k} />
          <rect x="16.5" y="22.5" width="67" height="13" rx="6" fill={color.naranja} />
          <path d="M32 12 V26 M68 12 V26" {...k} />
          {[0, 1, 2].map((c) => [0, 1].map((r) => <rect key={`${c}${r}`} x={28 + c * 17} y={50 + r * 16} width="9" height="9" rx="2" fill={c === 2 && r === 1 ? color.naranja : color.negro} />))}
        </>
      ) : (
        <>
          <rect x="14" y="16" width="72" height="70" rx="8" fill={color.blanco} {...k} />
          <rect x="16.5" y="18.5" width="67" height="14" rx="6" fill={color.naranja} />
          <path d="M14 34 H86 M14 51 H86 M14 68 H86 M38 34 V86 M62 34 V86" {...k} strokeWidth={4} />
        </>
      )}
    </svg>
  );
};

// ───────────────────────── Escenas ─────────────────────────

// B1 · íconos de agentes que aparecen en formación, uno tras otro, y "marchan"
export const Formacion: React.FC<{ filas?: number; columnas?: number }> = ({ filas = 3, columnas = 5 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = 150;
  const orden: [number, number][] = [];
  for (let r = 0; r < filas; r++) for (let c = 0; c < columnas; c++) orden.push([r, c]);
  const centro = [Math.floor(filas / 2), Math.floor(columnas / 2)];
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${columnas}, ${size}px)`, gap: "34px 30px" }}>
      {orden.map(([r, c], i) => {
        const p = spring({ frame: frame - 2 - i * 2, fps, config: theme.spring.golpe });
        const paso = Math.sin((frame - i * 2) / 3.2) * 6 * Math.min(1, p);
        const jefe = r === centro[0] && c === centro[1];
        return (
          <Pop key={i} p={p} desde={0.2} style={{ transform: `translateY(${interpolate(p, [0, 1], [-60, 0]) + paso}px) scale(${interpolate(p, [0, 1], [0.2, 1])})` }}>
            <Agente size={size} relleno={jefe ? "naranja" : "blanco"} />
          </Pop>
        );
      })}
    </div>
  );
};

// B2 · titular + logo real (blanco y negro) + píldora
export const TitularLogo: React.FC<{ logo: string; titulo: string; pildora?: string }> = ({ logo, titulo, pildora }) => {
  const a = useP(0, "suave");
  const b = useP(0.18, "golpe");
  const c = useP(0.45, "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
      <Pop p={a} desde={0.8}>
        <Img src={staticFile(logo)} style={{ width: 380 }} />
      </Pop>
      <Pop p={b} desde={1.3}>
        <H size={92}>{titulo}</H>
      </Pop>
      {pildora ? (
        <Pop p={c} desde={0.4}>
          <Pildora style={{ fontSize: 56, padding: "16px 46px" }}>{pildora}</Pildora>
        </Pop>
      ) : null}
    </div>
  );
};

// B4 · laptop que se cierra + palomitas que siguen apareciendo
export const Laptop: React.FC<{ titulo: string; resalta?: string; checks: string[] }> = ({ titulo, resalta, checks }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = useP(0, "suave");
  const cierre = interpolate(frame, [0.25 * fps, 0.75 * fps], [1, 0.07], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const partes = resalta ? titulo.split(resalta) : [titulo];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 46, width: 960 }}>
      <Pop p={t0} desde={0.9}>
        <H size={64}>
          {partes[0]}
          {resalta ? <span style={{ color: color.naranja }}>{resalta}</span> : null}
          {partes[1] ?? ""}
        </H>
      </Pop>
      <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
        <svg width="340" height="260" viewBox="0 0 340 260">
          {/* pantalla: se "acuesta" hasta quedar cerrada */}
          <g transform={`translate(0 ${200 - 180 * cierre}) scale(1 ${cierre})`}>
            <rect x="40" y="0" width="260" height="180" rx="14" fill={color.blanco} stroke={color.negro} strokeWidth="7" />
            <rect x="62" y="22" width="216" height="136" rx="6" fill={color.verde} opacity={cierre} />
          </g>
          <path d="M14 204 H326 L306 232 H34 Z" fill={color.blanco} stroke={color.negro} strokeWidth="7" strokeLinejoin="round" />
          <rect x="140" y="204" width="60" height="9" rx="4" fill={color.naranja} />
        </svg>
        <Tarjeta style={{ padding: "28px 36px", display: "flex", flexDirection: "column", gap: 18, opacity: Math.min(1, spring({ frame: frame - Math.round(0.75 * fps), fps, config: theme.spring.suave }) * 1.5) }}>
          {checks.map((c, i) => {
            const p = spring({ frame: frame - Math.round((0.9 + i * 0.7) * fps), fps, config: theme.spring.golpe });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.5), transform: `translateX(${interpolate(p, [0, 1], [30, 0])}px)` }}>
                <Check p={p} size={54} />
                <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 38, color: color.negro, whiteSpace: "nowrap" }}>{c}</span>
              </div>
            );
          })}
        </Tarjeta>
      </div>
    </div>
  );
};

// B6 · organigrama: agente jefe arriba, especialistas abajo
export const Organigrama: React.FC<{ jefe: string; especialistas: string[] }> = ({ jefe, especialistas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pj = useP(0, "golpe");
  const linea = interpolate(frame, [0.45 * fps, 0.9 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const W = 960;
  const n = especialistas.length;
  const xs = especialistas.map((_, i) => (W / n) * (i + 0.5));
  return (
    <div style={{ position: "relative", width: W, height: 600 }}>
      <svg width={W} height={600} style={{ position: "absolute", inset: 0 }}>
        {xs.map((x, i) => {
          const d = `M ${W / 2} 210 V 285 H ${x} V 360`;
          return <path key={i} d={d} fill="none" stroke={color.naranja} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - linea} />;
        })}
      </svg>
      <Pop p={pj} desde={0.6} style={{ position: "absolute", left: W / 2 - 230, top: 0, width: 460 }}>
        <Tarjeta fondo={color.naranja} style={{ padding: "22px 30px", display: "flex", alignItems: "center", gap: 22, justifyContent: "center" }}>
          <Agente size={120} />
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 58, color: color.blanco }}>{jefe}</span>
        </Tarjeta>
      </Pop>
      {especialistas.map((e, i) => {
        const p = spring({ frame: frame - Math.round((0.9 + i * 0.2) * fps), fps, config: theme.spring.golpe });
        return (
          <Pop key={i} p={p} desde={0.4} style={{ position: "absolute", left: xs[i] - 145, top: 360, width: 290 }}>
            <Tarjeta style={{ padding: "22px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <Agente size={104} />
              <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 42, color: color.negro }}>{e}</span>
            </Tarjeta>
          </Pop>
        );
      })}
    </div>
  );
};

// B7 · el agente se conecta con íconos genéricos de herramientas (líneas naranjas)
export const Conexiones: React.FC<{ herramientas: { icono: "correo" | "calendario" | "hoja"; etiqueta: string }[] }> = ({ herramientas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 960;
  const n = herramientas.length;
  const xs = herramientas.map((_, i) => (W / n) * (i + 0.5));
  const pa = useP(0, "golpe");
  const ag = { x: W / 2, y: 120 };
  return (
    <div style={{ position: "relative", width: W, height: 600 }}>
      <svg width={W} height={600} style={{ position: "absolute", inset: 0 }}>
        {xs.map((x, i) => {
          const pr = interpolate(frame, [(0.35 + i * 0.15) * fps, (0.85 + i * 0.15) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
          const x2 = x, y2 = 380;
          const pulso = ((frame / fps - 0.9 - i * 0.15) * 1.4) % 1;
          return (
            <g key={i}>
              <line x1={ag.x} y1={ag.y + 90} x2={ag.x + (x2 - ag.x) * pr} y2={ag.y + 90 + (y2 - ag.y - 90) * pr} stroke={color.naranja} strokeWidth="8" strokeLinecap="round" />
              {frame / fps > 0.9 + i * 0.15 ? (
                <circle cx={ag.x + (x2 - ag.x) * pulso} cy={ag.y + 90 + (y2 - ag.y - 90) * pulso} r="12" fill={color.blanco} stroke={color.negro} strokeWidth="4" />
              ) : null}
            </g>
          );
        })}
      </svg>
      <Pop p={pa} desde={0.5} style={{ position: "absolute", left: ag.x - 105, top: ag.y - 105 }}>
        <div style={{ width: 210, height: 210, borderRadius: 999, background: color.blanco, border: theme.card.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Agente size={150} relleno="naranja" />
        </div>
      </Pop>
      {herramientas.map((h, i) => {
        const p = spring({ frame: frame - Math.round((0.75 + i * 0.15) * fps), fps, config: theme.spring.golpe });
        return (
          <Pop key={i} p={p} desde={0.4} style={{ position: "absolute", left: xs[i] - 130, top: 360, width: 260 }}>
            <Tarjeta style={{ padding: "18px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <IconoHerramienta icono={h.icono} size={120} />
              <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 38, color: color.negro }}>{h.etiqueta}</span>
            </Tarjeta>
          </Pop>
        );
      })}
    </div>
  );
};

// B8 · pregunta con signo de interrogación naranja gigante
export const Pregunta: React.FC<{ texto: string }> = ({ texto }) => {
  const frame = useCurrentFrame();
  const q = useP(0, "golpe");
  const t = useP(0.25, "suave");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: 960 }}>
      <Pop p={q} desde={1.8}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 330, lineHeight: 0.95, color: color.naranja, transform: `rotate(${Math.sin(frame / 7) * 5}deg)` }}>?</div>
      </Pop>
      <Pop p={t} desde={0.9}>
        <H size={70}>{texto}</H>
      </Pop>
    </div>
  );
};

// B10 · etiqueta "Para darte ideas, no para copiar" + casos de uso que van apareciendo
export const Ideas: React.FC<{ titulo: string; etiqueta: string; items: string[]; cada?: number }> = ({ titulo, etiqueta, items, cada = 0.45 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = useP(0, "suave");
  const e = useP(0.35, "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28, width: 960 }}>
      <Pop p={t} desde={0.9}>
        <H size={58}>{titulo}</H>
      </Pop>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 455px)", gap: 18 }}>
        {items.map((it, i) => {
          const p = spring({ frame: frame - Math.round((0.5 + i * cada) * fps), fps, config: theme.spring.golpe });
          return (
            <Pop key={i} p={p} desde={0.5}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, background: color.blanco, border: theme.card.border, borderRadius: 22, padding: "12px 18px" }}>
                <Agente size={66} />
                <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 34, color: color.negro, whiteSpace: "nowrap" }}>{it}</span>
              </div>
            </Pop>
          );
        })}
      </div>
      <Pop p={e} desde={1.4}>
        <Pildora tono="negro" style={{ fontSize: 44, padding: "14px 40px" }}>
          {etiqueta}
        </Pildora>
      </Pop>
    </div>
  );
};

// B11 · "Clase en vivo" con la fecha vieja tachada y la corrección en naranja
export const Correccion: React.FC<{ pildora: string; tachado: string; nuevo: string; detalle?: string }> = ({ pildora, tachado, nuevo, detalle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = useP(0, "golpe");
  const b = useP(0.25, "suave");
  const raya = interpolate(frame, [0.6 * fps, 0.9 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const c = useP(1.0, "golpe");
  const d = useP(1.5, "suave");
  const punto = 0.55 + 0.45 * Math.abs(Math.sin(frame / 9));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, width: 960 }}>
      <Pop p={a} desde={0.5}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 18, background: color.negro, color: color.blanco, fontFamily: font.texto, fontWeight: 600, fontSize: 50, padding: "14px 40px", borderRadius: 999 }}>
          <span style={{ width: 24, height: 24, borderRadius: 99, background: color.naranja, opacity: punto }} />
          {pildora}
        </span>
      </Pop>
      <Pop p={b} desde={0.9} style={{ position: "relative" }}>
        <H size={84} style={{ color: color.gris }}>{tachado}</H>
        <div style={{ position: "absolute", left: -10, top: "52%", height: 10, borderRadius: 6, background: color.negro, width: `calc(${raya * 100}% + 20px)` }} />
      </Pop>
      <Pop p={c} desde={1.7}>
        <H size={124} style={{ color: color.naranja }}>{nuevo}</H>
      </Pop>
      {detalle ? (
        <Pop p={d} desde={0.9}>
          <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 46, color: color.negro }}>{detalle}</div>
        </Pop>
      ) : null}
    </div>
  );
};

// B12 (panel) y golpe CTA (pantalla completa): "Comenta GROK"
export const Cta: React.FC<{ antes: string; palabra: string; sub?: string; escala?: number }> = ({ antes, palabra, sub, escala = 1 }) => {
  const frame = useCurrentFrame();
  const a = useP(0, "suave");
  const b = useP(0.15, "golpe");
  const c = useP(0.5, "suave");
  const respira = 1 + 0.015 * Math.sin(frame / 6);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 * escala }}>
      <Pop p={a} desde={0.9}>
        <H size={120 * escala}>{antes}</H>
      </Pop>
      <Pop p={b} desde={1.8}>
        <div style={{ position: "relative", background: color.blanco, border: `${4 * escala}px solid ${color.negro}`, borderRadius: 40 * escala, padding: `${4 * escala}px ${56 * escala}px ${14 * escala}px`, transform: `scale(${respira})` }}>
          <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 230 * escala, lineHeight: 1.05, color: color.naranja }}>{palabra}</div>
          {/* colita del globo de comentario */}
          <svg width={70 * escala} height={56 * escala} viewBox="0 0 70 56" style={{ position: "absolute", left: 70 * escala, bottom: -50 * escala }}>
            <path d="M2 0 L14 52 L60 0" fill={color.blanco} stroke={color.negro} strokeWidth="4" strokeLinejoin="round" />
            <rect x="0" y="-6" width="66" height="8" fill={color.blanco} />
          </svg>
        </div>
      </Pop>
      {sub ? (
        <Pop p={c} desde={0.9} style={{ marginTop: 34 * escala }}>
          <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 46 * escala, color: color.negro, textAlign: "center" }}>{sub}</div>
        </Pop>
      ) : null}
    </div>
  );
};
