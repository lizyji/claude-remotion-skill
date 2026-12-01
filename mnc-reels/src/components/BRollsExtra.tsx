// B-rolls animados genéricos (íconos, horno, chat, personas, carpetas, reloj, capturas apiladas).
// Colores planos MNC únicamente. Los tiempos "en" son segundos RELATIVOS al inicio del clip.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { ConIA, Pildora, Tarjeta } from "./Base";

const { color, font } = theme;
const N = color.negro;
const O = color.naranja;

export const useAparece = (en: number, preset: keyof typeof theme.spring = "suave") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(en * fps), fps, config: theme.spring[preset] });
};

// ---------- Íconos de línea (negro + acento naranja) ----------
export const IconoFuego: React.FC<{ size?: number; on?: number }> = ({ size = 150, on = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 8 C58 28 78 38 78 62 A28 28 0 0 1 22 62 C22 46 32 38 36 26 C40 36 44 40 50 42 C48 30 48 18 50 8 Z" fill={on > 0.5 ? O : color.blanco} stroke={N} strokeWidth="5" strokeLinejoin="round" />
    <path d="M50 58 C55 64 62 68 62 76 A12 12 0 0 1 38 76 C38 68 46 64 50 58 Z" fill={on > 0.5 ? color.blanco : color.verde} stroke={N} strokeWidth="4.5" strokeLinejoin="round" />
  </svg>
);

export const IconoMaletin: React.FC<{ size?: number; on?: number }> = ({ size = 150, on = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M36 28 V20 A5 5 0 0 1 41 15 H59 A5 5 0 0 1 64 20 V28" fill="none" stroke={N} strokeWidth="5" />
    <rect x="12" y="28" width="76" height="56" rx="8" fill={on > 0.5 ? O : color.blanco} stroke={N} strokeWidth="5" />
    <path d="M12 52 H88" stroke={N} strokeWidth="5" />
    <rect x="42" y="45" width="16" height="14" rx="3" fill={color.blanco} stroke={N} strokeWidth="4.5" />
  </svg>
);

export const IconoPersona: React.FC<{ size?: number; fill?: string }> = ({ size = 70, fill = color.blanco }) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <circle cx="30" cy="18" r="11" fill={fill} stroke={N} strokeWidth="4" />
    <path d="M8 56 C8 40 18 33 30 33 C42 33 52 40 52 56 Z" fill={fill} stroke={N} strokeWidth="4" strokeLinejoin="round" />
  </svg>
);

export const IconoCarpeta: React.FC<{ size?: number; acento?: boolean }> = ({ size = 200, acento }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 100 80">
    <path d="M5 14 A6 6 0 0 1 11 8 H36 L44 16 H89 A6 6 0 0 1 95 22 V70 A6 6 0 0 1 89 76 H11 A6 6 0 0 1 5 70 Z" fill={acento ? O : color.blanco} stroke={N} strokeWidth="4.5" strokeLinejoin="round" />
    <path d="M5 30 H95" stroke={N} strokeWidth="4.5" />
  </svg>
);

export const IconoComentario: React.FC<{ size?: number }> = ({ size = 220 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M14 18 H86 A8 8 0 0 1 94 26 V64 A8 8 0 0 1 86 72 H44 L24 88 V72 H14 A8 8 0 0 1 6 64 V26 A8 8 0 0 1 14 18 Z" fill={O} stroke={N} strokeWidth="5" strokeLinejoin="round" />
    <circle cx="32" cy="45" r="5.5" fill={color.blanco} stroke={N} strokeWidth="3" />
    <circle cx="50" cy="45" r="5.5" fill={color.blanco} stroke={N} strokeWidth="3" />
    <circle cx="68" cy="45" r="5.5" fill={color.blanco} stroke={N} strokeWidth="3" />
  </svg>
);

// ---------- B2 · dos íconos que se encienden ----------
export const Iconos: React.FC<{ items: { icono: "fuego" | "maletin"; texto: string; en: number; apagado?: boolean }[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", gap: 48 }}>
      {items.map((it, i) => {
        const on = it.apagado ? 0 : spring({ frame: frame - Math.round(it.en * fps), fps, config: theme.spring.golpe });
        const lit = !it.apagado && frame >= Math.round(it.en * fps);
        const Ico = it.icono === "fuego" ? IconoFuego : IconoMaletin;
        return (
          <Tarjeta
            key={i}
            fondo={lit ? color.blanco : color.verde}
            style={{
              width: 420,
              height: 440,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 30,
              opacity: it.apagado ? 0.45 : 0.55 + 0.45 * Math.min(1, on),
              transform: `scale(${1 + 0.07 * Math.sin(Math.min(1, on) * Math.PI)})`,
              border: lit ? `5px solid ${N}` : theme.card.border,
            }}
          >
            <Ico size={190} on={lit ? 1 : 0} />
            <Pildora tono={lit ? "naranja" : "negro"} style={{ fontSize: 44 }}>{it.texto}</Pildora>
          </Tarjeta>
        );
      })}
    </div>
  );
};

// ---------- B3 · horno rotatorio genérico ----------
export const Horno: React.FC<{ etiqueta: string; en: number }> = ({ etiqueta, en }) => {
  const frame = useCurrentFrame();
  const pe = useAparece(en);
  const giro = (frame * 2.2) % 40; // anillos que avanzan = giro del cilindro
  const llama = 1 + 0.08 * Math.sin(frame / 2.5) + 0.05 * Math.sin(frame / 1.3);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <svg width={960} height={400} viewBox="0 0 960 400">
        {/* suelo */}
        <path d="M40 360 H920" stroke={N} strokeWidth="5" strokeLinecap="round" />
        {/* soportes */}
        {[240, 480, 720].map((x, i) => (
          <path key={i} d={`M${x - 40} 360 L${x - 20} ${270 - i * 40} H${x + 20} L${x + 40} 360 Z`} fill={color.blanco} stroke={N} strokeWidth="5" strokeLinejoin="round" />
        ))}
        {/* cilindro inclinado */}
        <g transform="rotate(-8 480 200)">
          <clipPath id="tubo">
            <rect x="110" y="150" width="740" height="110" rx="18" />
          </clipPath>
          <rect x="110" y="150" width="740" height="110" rx="18" fill={color.blanco} stroke={N} strokeWidth="6" />
          <g clipPath="url(#tubo)">
            {Array.from({ length: 22 }).map((_, i) => {
              const x = 110 + i * 40 - giro;
              return <path key={i} d={`M${x} 150 Q${x + 14} 205 ${x} 260`} stroke={color.gris} strokeWidth="4" fill="none" />;
            })}
          </g>
          {/* llantas */}
          {[240, 480, 720].map((x) => (
            <rect key={x} x={x - 18} y="140" width="36" height="130" rx="6" fill={N} />
          ))}
          {/* boca caliente + llama */}
          <ellipse cx="850" cy="205" rx="18" ry="55" fill={O} stroke={N} strokeWidth="5" />
          <g transform={`translate(870 205) scale(${llama} 1)`}>
            <path d="M0 -38 C40 -30 70 -10 80 0 C70 10 40 30 0 38 Z" fill={O} stroke={N} strokeWidth="5" strokeLinejoin="round" />
            <path d="M0 -16 C20 -12 34 -4 40 0 C34 4 20 12 0 16 Z" fill={color.blanco} />
          </g>
          {/* entrada de material */}
          <path d="M70 120 H140 L125 150 H85 Z" fill={color.blanco} stroke={N} strokeWidth="5" strokeLinejoin="round" />
        </g>
        {/* clínker saliendo */}
        {Array.from({ length: 6 }).map((_, i) => {
          const ph = ((frame / 30 + i / 6) % 1);
          return <circle key={i} cx={935 - (i % 2) * 14} cy={250 + ph * 100} r={9} fill={N} opacity={1 - ph * 0.4} />;
        })}
      </svg>
      <div style={{ opacity: pe, transform: `translateY(${interpolate(pe, [0, 1], [30, 0])}px) scale(${interpolate(pe, [0, 1], [0.9, 1])})` }}>
        <Tarjeta style={{ padding: "22px 40px" }}>
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: N }}>
            <span style={{ color: O }}>Clínker</span> = {etiqueta}
          </span>
        </Tarjeta>
      </div>
    </div>
  );
};

// ---------- Captura real (opcional cabecera del medio arriba) ----------
export const Captura: React.FC<{ src: string; cabecera?: string; ancho?: number }> = ({ src, cabecera, ancho = 960 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = interpolate(frame, [0, fps * 4], [1, 1.05], { extrapolateRight: "clamp", easing: theme.ease.inOut });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      {cabecera ? (
        <div style={{ background: color.blanco, border: theme.card.border, borderRadius: 18, padding: "14px 26px" }}>
          <Img src={staticFile(cabecera)} style={{ height: 56, display: "block" }} />
        </div>
      ) : null}
      <div style={{ width: ancho, borderRadius: theme.card.radius, border: theme.card.border, overflow: "hidden", background: color.blanco }}>
        <Img src={staticFile(src)} style={{ width: "100%", display: "block", transform: `scale(${z})` }} />
      </div>
    </div>
  );
};

// ---------- Números grandes que entran uno tras otro ----------
export const Stats: React.FC<{ lineas: { grande: string; texto: string; en: number; tono?: "naranja" | "negro" }[] }> = ({ lineas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 30, alignItems: "center" }}>
      {lineas.map((l, i) => {
        const p = spring({ frame: frame - Math.round(l.en * fps), fps, config: theme.spring.golpe });
        return (
          <Tarjeta
            key={i}
            style={{
              width: 880,
              display: "flex",
              alignItems: "center",
              gap: 36,
              padding: "26px 48px",
              opacity: Math.min(1, p * 1.4),
              transform: `scale(${interpolate(p, [0, 1], [1.35, 1])})`,
            }}
          >
            <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 170, lineHeight: 1, color: l.tono === "negro" ? N : O }}>{l.grande}</span>
            <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, lineHeight: 1.05, color: N }}>{l.texto}</span>
          </Tarjeta>
        );
      })}
    </div>
  );
};

// ---------- B7 · chat genérico con gráfica ----------
export const Chat: React.FC<{ pregunta: string; en: number; respuesta: string }> = ({ pregunta, en, respuesta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pq = spring({ frame: frame - Math.round(en * fps), fps, config: theme.spring.suave });
  const tResp = en + 0.9;
  const escribiendo = frame >= Math.round((en + 0.35) * fps) && frame < Math.round(tResp * fps);
  const pr = spring({ frame: frame - Math.round(tResp * fps), fps, config: theme.spring.suave });
  const barras = [0.45, 0.6, 0.52, 0.74, 0.9];
  return (
    <Tarjeta style={{ width: 920, padding: "30px 34px", display: "flex", flexDirection: "column", gap: 22 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, borderBottom: `3px solid ${color.verde}`, paddingBottom: 18 }}>
        <div style={{ width: 54, height: 54, borderRadius: 999, background: O, border: theme.card.border, display: "flex", alignItems: "center", justifyContent: "center", color: color.blanco, fontFamily: font.titulo, fontWeight: 700, fontSize: 24 }}>IA</div>
        <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 34, color: N }}>Agente de finanzas</span>
      </div>
      <div style={{ alignSelf: "flex-end", opacity: pq, transform: `translateY(${interpolate(pq, [0, 1], [24, 0])}px)` }}>
        <div style={{ background: N, color: color.blanco, fontFamily: font.texto, fontWeight: 600, fontSize: 40, padding: "18px 30px", borderRadius: "28px 28px 6px 28px" }}>{pregunta}</div>
      </div>
      <div style={{ alignSelf: "flex-start", minHeight: 250 }}>
        {escribiendo ? (
          <div style={{ background: color.verde, border: theme.card.border, borderRadius: "28px 28px 28px 6px", padding: "20px 30px", display: "flex", gap: 12 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 16, height: 16, borderRadius: 99, background: N, opacity: 0.3 + 0.7 * Math.abs(Math.sin(frame / 4 + i)) }} />
            ))}
          </div>
        ) : pr > 0.01 ? (
          <div style={{ opacity: pr, transform: `translateY(${interpolate(pr, [0, 1], [24, 0])}px)`, background: color.verde, border: theme.card.border, borderRadius: "28px 28px 28px 6px", padding: "20px 30px", width: 560 }}>
            <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 34, color: N, marginBottom: 16 }}>{respuesta}</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 150, borderBottom: `4px solid ${N}`, paddingLeft: 6 }}>
              {barras.map((h, i) => {
                const pb = spring({ frame: frame - Math.round((tResp + 0.2 + i * 0.1) * fps), fps, config: theme.spring.suave });
                return <div key={i} style={{ width: 70, height: 150 * h * pb, background: i === barras.length - 1 ? O : color.blanco, border: theme.card.border, borderBottom: "none", borderRadius: "10px 10px 0 0" }} />;
              })}
            </div>
          </div>
        ) : null}
      </div>
    </Tarjeta>
  );
};

// ---------- B8 · ~100 directivos con íconos de personas ----------
export const Personas: React.FC<{ valor: string; etiqueta: string; n?: number }> = ({ valor, etiqueta, n = 20 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = spring({ frame: frame - 3, fps, config: theme.spring.golpe });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 26, transform: `scale(${interpolate(g, [0, 1], [1.4, 1])})`, opacity: Math.min(1, g * 1.5) }}>
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 190, color: O, lineHeight: 1 }}>{valor}</span>
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 80, color: N }}>{etiqueta}</span>
      </div>
      <Tarjeta style={{ display: "grid", gridTemplateColumns: "repeat(10, 72px)", gap: "10px 12px", padding: "26px 34px" }}>
        {Array.from({ length: n }).map((_, i) => {
          const p = spring({ frame: frame - 8 - i * 1.2, fps, config: theme.spring.rapido });
          return (
            <div key={i} style={{ transform: `scale(${p})` }}>
              <IconoPersona size={72} fill={i % 7 === 3 ? O : color.blanco} />
            </div>
          );
        })}
      </Tarjeta>
    </div>
  );
};

// ---------- B9 · frase en dos golpes ----------
export const DosFrases: React.FC<{ pildora?: string; a: string; enA: number; b: string; enB: number }> = ({ pildora, a, enA, b, enB }) => {
  const pa = useAparece(enA, "golpe");
  const pb = useAparece(enB, "golpe");
  const st = (p: number): React.CSSProperties => ({ opacity: Math.min(1, p * 1.4), transform: `scale(${interpolate(p, [0, 1], [1.25, 1])})` });
  return (
    <Tarjeta style={{ width: 940, padding: "48px 50px", display: "flex", flexDirection: "column", alignItems: "center", gap: 22, textAlign: "center" }}>
      {pildora ? <Pildora tono="negro" style={{ fontSize: pa > 0.01 ? 34 : 52, padding: pa > 0.01 ? "12px 30px" : "18px 44px" }}>{pildora}</Pildora> : null}
      {pa > 0.01 ? <div style={{ ...st(pa), fontFamily: font.titulo, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: O }}>
        <ConIA texto={a} />
      </div> : null}
      {pb > 0.01 ? <div style={{ ...st(pb), fontFamily: font.titulo, fontWeight: 700, fontSize: 120, lineHeight: 1, color: N }}>↓</div> : null}
      {pb > 0.01 ? <div style={{ ...st(pb), fontFamily: font.titulo, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: O }}>{b}</div> : null}
    </Tarjeta>
  );
};

// ---------- B10 · "No necesitas ser CEMEX" + dos carpetas ----------
export const Carpetas: React.FC<{ titulo: string; items: { texto: string; en: number }[] }> = ({ titulo, items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pt = useAparece(0.1, "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 78, color: N, transform: `scale(${interpolate(pt, [0, 1], [1.3, 1])})`, opacity: Math.min(1, pt * 1.4) }}>
        {titulo.split(/(CEMEX)/).map((s, i) => (s === "CEMEX" ? <span key={i} style={{ color: O }}>CEMEX</span> : s))}
      </div>
      <div style={{ display: "flex", gap: 40 }}>
        {items.map((it, i) => {
          const p = spring({ frame: frame - Math.round(it.en * fps), fps, config: theme.spring.golpe });
          return (
            <Tarjeta key={i} style={{ width: 430, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, padding: "30px 26px", opacity: Math.min(1, p * 1.4), transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) scale(${interpolate(p, [0, 1], [0.85, 1])})` }}>
              <IconoCarpeta size={190} acento={i === 1} />
              <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 40, color: N, textAlign: "center", lineHeight: 1.15 }}>{it.texto}</div>
            </Tarjeta>
          );
        })}
      </div>
    </div>
  );
};

// ---------- B11 · reloj "3 días" → "minutos" ----------
export const Reloj: React.FC<{ de: string; a: string; cambio: number; texto: string; enTexto: number }> = ({ de, a, cambio, texto, enTexto }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const vueltas = interpolate(t, [0, cambio], [0, 6], { extrapolateRight: "clamp", easing: theme.ease.inOut });
  const pc = spring({ frame: frame - Math.round(cambio * fps), fps, config: theme.spring.golpe });
  const ptx = useAparece(enTexto, "golpe");
  const despues = t >= cambio;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 46 }}>
        <svg width={250} height={250} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill={color.blanco} stroke={N} strokeWidth="5" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1="50" y1="10" x2="50" y2="16" stroke={N} strokeWidth="3" transform={`rotate(${i * 30} 50 50)`} />
          ))}
          <line x1="50" y1="50" x2="50" y2="28" stroke={N} strokeWidth="5" strokeLinecap="round" transform={`rotate(${vueltas * 30} 50 50)`} />
          <line x1="50" y1="50" x2="50" y2="18" stroke={O} strokeWidth="4" strokeLinecap="round" transform={`rotate(${vueltas * 360} 50 50)`} />
          <circle cx="50" cy="50" r="5" fill={N} />
        </svg>
        <div style={{ position: "relative", width: 480, height: 180 }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", fontFamily: font.titulo, fontWeight: 700, fontSize: 130, color: N, opacity: despues ? 1 - pc : 1 }}>
            {de}
            {!despues ? null : <div style={{ position: "absolute", left: 0, top: "50%", height: 12, background: O, width: `${100 * Math.min(1, pc * 2)}%` }} />}
          </div>
          {despues ? (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", fontFamily: font.titulo, fontWeight: 700, fontSize: 130, color: O, opacity: pc, transform: `scale(${interpolate(pc, [0, 1], [1.4, 1])})` }}>{a}</div>
          ) : null}
        </div>
      </div>
      <div style={{ opacity: Math.min(1, ptx * 1.4), transform: `scale(${interpolate(ptx, [0, 1], [1.3, 1])})` }}>
        <Tarjeta style={{ padding: "24px 44px" }}>
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 66, color: N }}>
            Empieza por <span style={{ color: O }}>{texto}</span>
          </span>
        </Tarjeta>
      </div>
    </div>
  );
};
