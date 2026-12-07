// B-rolls animados extra (genéricos, sin marcas falsas): versus chat/agente, laptop que se cierra,
// chat repetido con contador, "1 sola vez", gafete, computadora en la nube, texto en líneas y
// tarjeta de evento. Los tiempos "en" vienen en segundos ABSOLUTOS del reel; aquí se convierten
// a relativos al inicio del clip (frame 0 = b.start).
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import type { BRoll } from "../reel/types";
import { Check, Pildora, Tarjeta } from "./Base";

const { color, font } = theme;

// progreso de un resorte que arranca en el segundo absoluto `en`
const usePop = (b: { start: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (en: number, preset: keyof typeof theme.spring = "suave") =>
    spring({ frame: frame - Math.round((en - b.start) * fps), fps, config: theme.spring[preset] });
};
const golpeEscala = (p: number, desde = 1.5) => interpolate(p, [0, 1], [desde, 1]);
const aparece = (p: number, dy = 30): React.CSSProperties => ({
  opacity: Math.min(1, p * 1.4),
  transform: `translateY(${interpolate(p, [0, 1], [dy, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1])})`,
});

// ── Íconos de línea (negro con acento naranja) ─────────────────────────────
const IconoChat: React.FC<{ size?: number; tinta?: string }> = ({ size = 90, tinta = color.blanco }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <path d="M10 14h44a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H26l-12 10V46h-4a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4z" stroke={tinta} strokeWidth="4" strokeLinejoin="round" />
    <circle cx="22" cy="30" r="3" fill={tinta} />
    <circle cx="32" cy="30" r="3" fill={tinta} />
    <circle cx="42" cy="30" r="3" fill={tinta} />
  </svg>
);
const IconoEngrane: React.FC<{ size?: number; tinta?: string; giro?: number }> = ({ size = 90, tinta = color.blanco, giro = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" style={{ transform: `rotate(${giro}deg)` }}>
    <g stroke={tinta} strokeWidth="4" strokeLinecap="round">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1="32" y1="6" x2="32" y2="14" transform={`rotate(${a} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="17" />
      <circle cx="32" cy="32" r="7" />
    </g>
  </svg>
);
const IconoAgente: React.FC<{ size?: number }> = ({ size = 150 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <line x1="32" y1="6" x2="32" y2="14" stroke={color.negro} strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="32" cy="5" r="3" fill={color.naranja} />
    <rect x="12" y="14" width="40" height="32" rx="9" stroke={color.negro} strokeWidth="3.5" fill={color.blanco} />
    <circle cx="25" cy="29" r="4" fill={color.naranja} />
    <circle cx="39" cy="29" r="4" fill={color.naranja} />
    <path d="M25 38h14" stroke={color.negro} strokeWidth="3.5" strokeLinecap="round" />
    <path d="M18 52h28" stroke={color.negro} strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

// ── Laptop que se cierra ───────────────────────────────────────────────────
const Laptop: React.FC<{ cierre: number; ancho?: number }> = ({ cierre, ancho = 400 }) => {
  // cierre: 0 abierta → 1 cerrada. La tapa gira sobre la bisagra (abajo).
  const ang = interpolate(cierre, [0, 1], [0, 86]);
  const alto = ancho * 0.64;
  return (
    <div style={{ width: ancho, display: "flex", flexDirection: "column", alignItems: "center", perspective: 900 }}>
      <div
        style={{
          width: ancho * 0.86,
          height: alto,
          border: `6px solid ${color.negro}`,
          borderRadius: "22px 22px 4px 4px",
          background: color.negro,
          padding: 12,
          boxSizing: "border-box",
          transformOrigin: "50% 100%",
          transform: `rotateX(${ang}deg)`,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 10,
            background: interpolate(cierre, [0, 0.5], [1, 0], { extrapolateRight: "clamp" }) > 0.5 ? color.blanco : color.gris,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            padding: 22,
            boxSizing: "border-box",
          }}
        >
          {[0.8, 0.55, 0.7].map((w, i) => (
            <div key={i} style={{ height: 14, width: `${w * 100}%`, borderRadius: 7, background: i === 0 ? color.naranja : color.verde }} />
          ))}
        </div>
      </div>
      <div style={{ width: ancho, height: 26, background: color.blanco, border: `6px solid ${color.negro}`, borderRadius: "4px 4px 18px 18px", boxSizing: "border-box" }} />
    </div>
  );
};

// ── Nube con computadora adentro ───────────────────────────────────────────
const Nube: React.FC<{ pNube: number; pCompu: number; frame: number }> = ({ pNube, pCompu, frame }) => (
  <div style={{ position: "relative", width: 640, height: 400, ...aparece(pNube, 40) }}>
    <svg width={640} height={400} viewBox="0 0 320 200" style={{ position: "absolute", inset: 0 }}>
      <path
        d="M80 170 H250 a50 50 0 0 0 6 -99.6 A70 70 0 0 0 125 52 A48 48 0 0 0 62 92 a40 40 0 0 0 18 78 z"
        fill={color.blanco}
        stroke={color.negro}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
    <div
      style={{
        position: "absolute",
        left: 214,
        top: 140,
        width: 230,
        transform: `scale(${golpeEscala(pCompu, 0.3)})`,
        opacity: Math.min(1, pCompu * 2),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ width: 230, height: 140, border: `5px solid ${color.negro}`, borderRadius: 14, background: color.naranja, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <IconoEngrane size={80} giro={frame * 3} />
      </div>
      <div style={{ width: 16, height: 22, background: color.negro }} />
      <div style={{ width: 110, height: 10, borderRadius: 5, background: color.negro }} />
    </div>
  </div>
);

export const TIPOS_EXTRA = ["versus", "laptop", "chatRepetido", "unaVez", "gafete", "nube", "texto", "evento", "logoPildoras"] as const;

export const BRollExtra: React.FC<{ b: BRoll }> = ({ b }) => {
  const frame = useCurrentFrame();
  const pop = usePop(b);

  switch (b.tipo) {
    // B1 / B9a · "Chat → te responde" (gris) vs "Agente → trabaja" (naranja)
    case "versus": {
      const pi = pop(b.izq.en);
      const pd = pop(b.der.en, "golpe");
      const pt = b.titulo ? pop(b.start + 0.05) : 0;
      const lado = (l: { etiqueta: string; texto: string }, p: number, fondo: string, icono: React.ReactNode, golpe: boolean) => (
        <div
          style={{
            width: 440,
            height: 470,
            background: fondo,
            border: theme.card.border,
            borderRadius: theme.card.radius,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            opacity: Math.min(1, p * 1.5),
            transform: golpe ? `scale(${golpeEscala(p, 1.25)})` : `translateY(${interpolate(p, [0, 1], [40, 0])}px)`,
          }}
        >
          {icono}
          <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 84, color: color.blanco, lineHeight: 1 }}>{l.etiqueta}</div>
          <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, color: color.blanco, lineHeight: 1 }}>↓</div>
          <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 46, color: color.blanco, textAlign: "center", lineHeight: 1.15, padding: "0 20px" }}>{l.texto}</div>
        </div>
      );
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          {b.titulo ? <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 60, color: color.negro, ...aparece(pt) }}>{b.titulo}</div> : null}
          <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
            {lado(b.izq, pi, color.gris, <IconoChat />, false)}
            {lado(b.der, pd, color.naranja, <IconoEngrane giro={frame * 4} />, true)}
          </div>
        </div>
      );
    }

    // B2 · laptop que se cierra mientras el agente sigue palomeando tareas
    case "laptop": {
      const pl = pop(b.start + 0.05);
      const cierre = interpolate(frame, [(b.cierraEn - b.start) * 30, (b.cierraEn - b.start) * 30 + 12], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: theme.ease.inOut,
      });
      const pc = pop(b.start + 0.25);
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <div style={aparece(pl)}>
            <Laptop cierre={cierre} ancho={400} />
            <div style={{ textAlign: "center", marginTop: 22, fontFamily: font.texto, fontWeight: 600, fontSize: 36, color: color.gris, opacity: cierre }}>
              Laptop cerrada
            </div>
          </div>
          <Tarjeta style={{ width: 500, padding: "36px 34px", ...aparece(pc) }}>
            <Pildora style={{ marginBottom: 18, fontSize: 30 }}>Agente trabajando</Pildora>
            {b.items.map((it, i) => {
              const pi = pop(b.itemsEn[i], "golpe");
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "16px 0" }}>
                  <div style={{ width: 54, height: 54, borderRadius: 27, border: `3px solid ${color.negro}`, boxSizing: "border-box", position: "relative" }}>
                    <div style={{ position: "absolute", left: -2, top: -2 }}>
                      <Check p={Math.min(1, pi)} size={54} />
                    </div>
                  </div>
                  <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 38, color: pi > 0.5 ? color.negro : color.gris }}>{it}</span>
                </div>
              );
            })}
          </Tarjeta>
        </div>
      );
    }

    // B3 · chat genérico con el mismo mensaje repetido + contador "x5"
    case "chatRepetido": {
      const pv = pop(b.start + 0.02);
      const n = b.en.filter((t) => t <= b.start + frame / 30).length;
      const ult = b.en[Math.max(0, n - 1)];
      const pg = pop(ult, "golpe");
      const visibles = b.en.slice(0, Math.max(1, n));
      return (
        <div style={{ position: "relative", ...aparece(pv) }}>
          <div style={{ width: 860, height: 560, background: color.blanco, border: theme.card.border, borderRadius: theme.card.radius, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ height: 78, background: color.negro, display: "flex", alignItems: "center", padding: "0 28px", gap: 14 }}>
              <IconoChat size={46} />
              <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 32, color: color.blanco }}>Chat</span>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "flex-end", padding: "20px 30px", gap: 16, overflow: "hidden" }}>
              {visibles.map((t, i) => {
                const pb = pop(t, "rapido");
                return (
                  <div
                    key={i}
                    style={{
                      background: color.verde,
                      border: `3px solid ${color.negro}`,
                      borderRadius: "26px 26px 6px 26px",
                      padding: "14px 24px",
                      fontFamily: font.texto,
                      fontWeight: 600,
                      fontSize: 32,
                      color: color.negro,
                      maxWidth: 640,
                      flexShrink: 0,
                      opacity: i === 0 && n === 0 ? 0 : Math.min(1, pb * 1.5),
                      transform: `translateY(${interpolate(pb, [0, 1], [30, 0])}px) scale(${interpolate(pb, [0, 1], [0.85, 1])})`,
                      transformOrigin: "100% 100%",
                    }}
                  >
                    {b.mensaje}
                  </div>
                );
              })}
            </div>
          </div>
          {n > 0 ? (
            <div
              style={{
                position: "absolute",
                right: -24,
                top: -40,
                background: color.naranja,
                border: theme.card.border,
                borderRadius: 30,
                padding: "6px 30px",
                fontFamily: font.titulo,
                fontWeight: 700,
                fontSize: 96,
                color: color.blanco,
                transform: `scale(${golpeEscala(pg, 1.5)}) rotate(6deg)`,
              }}
            >
              x{n}
            </div>
          ) : null}
        </div>
      );
    }

    // B4 · "Le describes el trabajo" + "1 sola vez" en naranja
    case "unaVez": {
      const pt = pop(b.start + 0.05);
      const pu = pop(b.golpeEn, "golpe");
      return (
        <Tarjeta style={{ width: 900, textAlign: "center", padding: "50px 40px", ...aparece(pt) }}>
          <Pildora tono="negro" style={{ marginBottom: 22 }}>{b.pildora}</Pildora>
          <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 70, color: color.negro, lineHeight: 1.1 }}>{b.titulo}</div>
          <div
            style={{
              fontFamily: font.titulo,
              fontWeight: 700,
              fontSize: 150,
              color: color.naranja,
              lineHeight: 1.05,
              marginTop: 12,
              opacity: Math.min(1, pu * 2),
              transform: `scale(${golpeEscala(pu, 1.7)})`,
            }}
          >
            {b.golpe}
          </div>
        </Tarjeta>
      );
    }

    // B4b · gafete "Empleado nuevo"
    case "gafete": {
      const pg = pop(b.start + 0.05);
      const pp = pop(b.pildoraEn, "golpe");
      const balanceo = interpolate(pg, [0, 1], [-14, 0]) + 2 * Math.sin(frame / 14) * (1 - Math.min(1, frame / 60));
      return (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transformOrigin: "50% 0%", transform: `rotate(${balanceo}deg)`, opacity: Math.min(1, pg * 1.5) }}>
            <div style={{ width: 12, height: 70, background: color.naranja, border: `3px solid ${color.negro}` }} />
            <div style={{ width: 400, background: color.blanco, border: theme.card.border, borderRadius: 30, padding: "26px 0 34px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <div style={{ width: 90, height: 16, borderRadius: 8, border: `3px solid ${color.negro}` }} />
              <div style={{ width: 190, height: 190, borderRadius: 95, background: color.verde, border: theme.card.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <IconoAgente size={140} />
              </div>
              <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: color.negro }}>{b.nombre}</div>
              <div style={{ transform: `scale(${golpeEscala(pp, 1.6)})`, opacity: Math.min(1, pp * 2) }}>
                <Pildora style={{ fontSize: 36 }}>{b.pildora}</Pildora>
              </div>
            </div>
          </div>
          <Tarjeta style={{ width: 440, marginTop: 120, padding: "32px 30px", ...aparece(pop(b.start + 0.35)) }}>
            <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 40, color: color.negro, marginBottom: 14 }}>{b.notaTitulo}</div>
            {b.nota.map((l, i) => (
              <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", margin: "12px 0", ...aparece(pop(b.start + 0.55 + i * 0.3), 14) }}>
                <div style={{ width: 14, height: 14, borderRadius: 7, background: color.naranja, flexShrink: 0 }} />
                <span style={{ fontFamily: font.texto, fontWeight: 400, fontSize: 30, color: color.gris }}>{l}</span>
              </div>
            ))}
          </Tarjeta>
        </div>
      );
    }

    // B5 · computadora dentro de una nube
    case "nube": {
      const pn = pop(b.start + 0.05);
      const pc = pop(b.compuEn, "golpe");
      const pt = pop(b.textoEn);
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Nube pNube={pn} pCompu={pc} frame={frame} />
          <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 62, color: color.negro, textAlign: "center", lineHeight: 1.1, ...aparece(pt) }}>
            {b.texto} <span style={{ color: color.naranja }}>{b.resalta}</span>
          </div>
        </div>
      );
    }

    // B6 / B9 · animación de texto en líneas (la marcada con naranja entra con golpe)
    case "texto": {
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          {b.lineas.map((l, i) => {
            const p = pop(l.en, l.naranja ? "golpe" : "suave");
            return l.pildora ? (
              <div key={i} style={{ transform: `scale(${golpeEscala(p, 1.4)})`, opacity: Math.min(1, p * 2), marginTop: 18 }}>
                <Pildora tono="negro" style={{ fontSize: 42, padding: "14px 40px" }}>{l.t}</Pildora>
              </div>
            ) : (
              <div
                key={i}
                style={{
                  fontFamily: font.titulo,
                  fontWeight: 700,
                  fontSize: l.size ?? (l.naranja ? 150 : 84),
                  lineHeight: 1.04,
                  color: l.naranja ? color.naranja : color.negro,
                  textAlign: "center",
                  ...(l.naranja ? { opacity: Math.min(1, p * 2), transform: `scale(${golpeEscala(p, 1.6)})` } : aparece(p)),
                }}
              >
                {l.t}
              </div>
            );
          })}
          {b.checks ? (
            <div style={{ display: "flex", gap: 22, marginTop: 18 }}>
              {b.checks.map((t, i) => (
                <Check key={i} size={78} p={Math.min(1, pop(t, "golpe"))} />
              ))}
            </div>
          ) : null}
        </div>
      );
    }

    // B8 · tarjeta de evento
    case "evento": {
      const pt = pop(b.start + 0.05);
      return (
        <div style={{ width: 900, background: color.blanco, border: theme.card.border, borderRadius: theme.card.radius, overflow: "hidden", ...aparece(pt, 50) }}>
          <div style={{ background: color.naranja, borderBottom: theme.card.border, padding: "22px 40px", display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: color.blanco, opacity: 0.5 + 0.5 * Math.abs(Math.sin(frame / 8)) }} />
            <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: color.blanco }}>{b.titulo}</span>
          </div>
          <div style={{ padding: "30px 40px 40px" }}>
            <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 66, color: color.negro, lineHeight: 1.08 }}>{b.fecha}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 30 }}>
              {b.datos.map((d, i) => {
                const p = pop(d.en, "golpe");
                return (
                  <div key={i} style={{ transform: `scale(${golpeEscala(p, 1.5)})`, opacity: Math.min(1, p * 2) }}>
                    <Pildora tono={d.naranja ? "naranja" : "negro"} style={{ fontSize: 44, padding: "14px 34px" }}>{d.t}</Pildora>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // B7 · logo real + píldoras que entran con la frase
    case "logoPildoras": {
      const pl = pop(b.start + 0.05);
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          {b.arriba ? <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 66, color: color.negro, ...aparece(pl) }}>{b.arriba}</div> : null}
          <Tarjeta style={{ width: 760, display: "flex", justifyContent: "center", padding: "60px 40px", ...aparece(pop(b.logoEn), 40) }}>
            <Img src={staticFile(b.src)} style={{ width: 560, objectFit: "contain" }} />
          </Tarjeta>
          <div style={{ display: "flex", gap: 20 }}>
            {b.pildoras.map((d, i) => {
              const p = pop(d.en, "golpe");
              return (
                <div key={i} style={{ transform: `scale(${golpeEscala(p, 1.5)})`, opacity: Math.min(1, p * 2) }}>
                  <Pildora tono={d.naranja ? "naranja" : "negro"} style={{ fontSize: 42, padding: "14px 36px" }}>
                    {d.vivo ? <span style={{ display: "inline-block", width: 18, height: 18, borderRadius: 9, background: color.blanco, marginRight: 14, opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame / 7)) }} /> : null}
                    {d.t}
                  </Pildora>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    default:
      return null;
  }
};
