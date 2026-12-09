// Animaciones a la medida para B-rolls ("tipo": "anim"). Genéricas: formularios, embudos,
// chats y textos con el estilo MNC (tarjetas blancas, borde negro, acentos naranja).
// Cada una vive dentro de un <Sequence>: frame 0 = inicio del clip. b.t = marcas (s) relativas.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import type { BRoll } from "../reel/types";
import { Pildora, Tarjeta } from "./Base";

const { color, font } = theme;
type AnimB = Extract<BRoll, { tipo: "anim" }>;

// ── utilidades ──────────────────────────────────────────────────────────────
const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sp = (at: number, cfg: keyof typeof theme.spring = "suave") =>
    spring({ frame: frame - Math.round(at * fps), fps, config: theme.spring[cfg] });
  const lin = (a: number, b: number, from = 0, to = 1) =>
    interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  return { frame, fps, t, sp, lin };
};

const Titulo: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 52, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: color.negro, ...style }}>{children}</div>
);

const Etiqueta: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 30, color: color.gris, marginBottom: 8, ...style }}>{children}</div>
);

const Campo: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      height: 74,
      border: theme.card.border,
      borderRadius: 16,
      background: color.blanco,
      display: "flex",
      alignItems: "center",
      padding: "0 24px",
      fontFamily: font.texto,
      fontWeight: 600,
      fontSize: 34,
      color: color.negro,
      boxSizing: "border-box",
      ...style,
    }}
  >
    {children}
  </div>
);

// Texto que se escribe letra por letra entre a y b (s)
const Escribe: React.FC<{ texto: string; a: number; b: number; cursor?: boolean }> = ({ texto, a, b, cursor = true }) => {
  const { t } = useT();
  const n = Math.round(interpolate(t, [a, b], [0, texto.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const parpadea = cursor && t >= a - 0.3 && Math.floor(t * 3) % 2 === 0;
  return (
    <span>
      {texto.slice(0, n)}
      <span style={{ color: color.naranja, opacity: parpadea ? 1 : 0 }}>|</span>
    </span>
  );
};

// La goma naranja: el elemento que se repite (gancho, toma 3, toma 5)
export const Goma: React.FC<{ x: number; y: number; rot?: number; s?: number; opacity?: number }> = ({ x, y, rot = -18, s = 1, opacity = 1 }) => (
  <svg
    width={190 * s}
    height={110 * s}
    viewBox="0 0 190 110"
    style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)`, opacity, zIndex: 10, overflow: "visible" }}
  >
    <rect x="6" y="18" width="178" height="74" rx="16" fill={color.naranja} stroke={color.negro} strokeWidth="5" />
    <rect x="112" y="18" width="72" height="74" rx="16" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
    <line x1="112" y1="30" x2="112" y2="80" stroke={color.negro} strokeWidth="5" />
    <line x1="30" y1="40" x2="88" y2="40" stroke={color.blanco} strokeWidth="6" strokeLinecap="round" opacity="0.7" />
  </svg>
);

// Raspaduras de goma (migajas) que salen al borrar
const Migajas: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x + i * 34 - 60,
          top: y + p * (40 + i * 14),
          width: 12,
          height: 8,
          borderRadius: 4,
          background: color.gris,
          opacity: p > 0 && p < 1 ? 0.6 * (1 - p) : 0,
          transform: `rotate(${i * 40}deg)`,
        }}
      />
    ))}
  </>
);

const XNaranja: React.FC<{ size: number; p: number }> = ({ size, p }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `scale(${p}) rotate(${interpolate(p, [0, 1], [-30, 0])}deg)` }}>
    <circle cx="50" cy="50" r="46" fill={color.naranja} stroke={color.negro} strokeWidth="5" />
    <path d="M32 32 L68 68 M68 32 L32 68" stroke={color.blanco} strokeWidth="11" strokeLinecap="round" />
  </svg>
);

const Persona: React.FC<{ size?: number; fill?: string }> = ({ size = 70, fill = color.blanco }) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <circle cx="30" cy="19" r="11" fill={fill} stroke={color.negro} strokeWidth="4" />
    <path d="M10 54 C10 38, 50 38, 50 54 Z" fill={fill} stroke={color.negro} strokeWidth="4" strokeLinejoin="round" />
  </svg>
);

const Carrito: React.FC<{ size?: number }> = ({ size = 220 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <path d="M10 22 H28 L40 80 H96 L106 38 H33" fill={color.blanco} stroke={color.negro} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="46" cy="96" r="8" fill={color.naranja} stroke={color.negro} strokeWidth="5" />
    <circle cx="88" cy="96" r="8" fill={color.naranja} stroke={color.negro} strokeWidth="5" />
  </svg>
);

const TarjetaCredito: React.FC<{ w?: number }> = ({ w = 360 }) => (
  <div style={{ width: w, height: w * 0.62, borderRadius: 26, background: color.negro, border: theme.card.border, position: "relative", boxSizing: "border-box" }}>
    <div style={{ position: "absolute", left: 34, top: 50, width: 70, height: 52, borderRadius: 10, background: color.naranja }} />
    <div style={{ position: "absolute", left: 34, bottom: 34, fontFamily: font.texto, fontWeight: 600, fontSize: 30, letterSpacing: 4, color: color.blanco }}>•••• 4821</div>
  </div>
);

const Fila: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 24, ...style }}>{children}</div>
);

// ── B1 · formulario genérico; la goma borra un campo ────────────────────────
// t: [goma entra, borra desde, borra hasta]
const Formulario: React.FC<{ b: AnimB }> = ({ b }) => {
  const [g0 = 0.5, e0 = 0.9, e1 = 1.6] = b.t ?? [];
  const { lin, sp } = useT();
  const borrado = lin(e0, e1); // 0→1 de izquierda a derecha
  const colapsa = lin(e1 + 0.15, e1 + 0.55);
  const gomaIn = sp(g0, "rapido");
  const gx = interpolate(borrado, [0, 1], [40, 600]);
  const gy = 236 + Math.sin(borrado * Math.PI * 6) * 12;
  const sale = lin(e1 + 0.1, e1 + 0.5);
  const campos = ["Nombre", "Empresa", "Dirección", "Tarjeta"];
  return (
    <Tarjeta style={{ width: 860, padding: "36px 48px", position: "relative" }}>
      <Titulo size={46} style={{ marginBottom: 18 }}>Formulario de compra</Titulo>
      {campos.map((c, i) => {
        const esE = i === 1;
        return (
          <div
            key={c}
            style={{
              height: esE ? 92 * (1 - colapsa) : 92,
              overflow: esE ? "hidden" : "visible",
              display: "flex",
              alignItems: "center",
              gap: 20,
              opacity: esE ? 1 - colapsa : 1,
            }}
          >
            <div style={{ width: 190, fontFamily: font.texto, fontWeight: 600, fontSize: 32, color: color.gris, clipPath: esE ? `inset(0 0 0 ${borrado * 100}%)` : undefined }}>
              {c}
            </div>
            <Campo style={{ flex: 1, height: 68, clipPath: esE ? `inset(0 0 0 ${Math.max(0, borrado * 140 - 40)}%)` : undefined }} />
          </div>
        );
      })}
      <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
        <Pildora style={{ fontSize: 36, padding: "14px 46px" }}>Comprar</Pildora>
      </div>
      <Goma x={gx} y={gy - interpolate(gomaIn, [0, 1], [260, 0]) - sale * 300} opacity={Math.min(gomaIn, 1 - sale)} />
      <Migajas x={gx + 60} y={300} p={borrado} />
    </Tarjeta>
  );
};

// ── B2 · cifra grande que cuenta ────────────────────────────────────────────
// props: { valor, prefijo, sufijo, etiqueta, size }
const Cifra: React.FC<{ b: AnimB }> = ({ b }) => {
  const { frame, fps } = useT();
  const pr = (b.props ?? {}) as { valor: number; prefijo?: string; sufijo?: string; etiqueta?: string; size?: number; pildora?: string };
  const cuenta = interpolate(frame, [4, 4 + fps * 1.2], [0, pr.valor], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const golpe = spring({ frame: frame - (4 + fps * 1.2), fps, config: theme.spring.golpe });
  const s = 1 + 0.1 * Math.sin(Math.min(1, golpe) * Math.PI);
  return (
    <Tarjeta style={{ width: 920, textAlign: "center", padding: "50px 30px" }}>
      {pr.pildora ? <Pildora tono="negro" style={{ marginBottom: 20 }}>{pr.pildora}</Pildora> : null}
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: pr.size ?? 140, color: color.naranja, lineHeight: 1, transform: `scale(${s})`, whiteSpace: "nowrap" }}>
        {pr.prefijo ?? ""}
        {Math.round(cuenta).toLocaleString("en-US")}
        {pr.sufijo ?? ""}
      </div>
      {pr.etiqueta ? <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, color: color.negro, marginTop: 16 }}>{pr.etiqueta}</div> : null}
    </Tarjeta>
  );
};

// ── B3 · "Empresa: Banco X" + "Dirección: la del banco" ─────────────────────
// t: [pill opcional, escribe banco, aparece dirección, escribe dirección]
const FormBanco: React.FC<{ b: AnimB }> = ({ b }) => {
  const [t1 = 1.7, t2 = 3.4, t3 = 5.2, t4 = 6.0] = b.t ?? [];
  const { sp, lin } = useT();
  const op = sp(t1, "golpe");
  const dir = sp(t3);
  const flecha = lin(t4 + 0.6, t4 + 1.0);
  return (
    <Tarjeta style={{ width: 880, padding: "40px 52px" }}>
      <Titulo size={46} style={{ marginBottom: 26 }}>Datos de compra</Titulo>
      <Fila style={{ marginBottom: 8 }}>
        <Etiqueta style={{ margin: 0 }}>Empresa</Etiqueta>
        <span style={{ transform: `scale(${op})`, display: "inline-block" }}>
          <Pildora tono="negro" style={{ fontSize: 26, padding: "6px 20px" }}>opcional</Pildora>
        </span>
      </Fila>
      <Campo style={{ marginBottom: 30 }}>
        <Escribe texto="Banco X" a={t2} b={t2 + 0.6} />
      </Campo>
      <div style={{ opacity: dir, transform: `translateY(${interpolate(dir, [0, 1], [30, 0])}px)` }}>
        <Etiqueta>Dirección</Etiqueta>
        <Campo style={{ borderColor: flecha > 0.5 ? color.naranja : color.negro }}>
          <Escribe texto="La del Banco X" a={t4} b={t4 + 0.8} />
        </Campo>
      </div>
      <div style={{ marginTop: 22, textAlign: "right", opacity: flecha, fontFamily: font.texto, fontWeight: 600, fontSize: 30, color: color.naranja }}>
        ⚠ No es la dirección de tu tarjeta
      </div>
    </Tarjeta>
  );
};

// ── B4 · tarjeta rechazada (X) → carrito vacío ──────────────────────────────
// t: [≠ no coincide, X rechazado, carrito vacío]
const Rechazo: React.FC<{ b: AnimB }> = ({ b }) => {
  const [t1 = 1.0, t2 = 2.2, t3 = 3.0] = b.t ?? [];
  const { sp, lin } = useT();
  const neq = sp(t1, "golpe");
  const x = sp(t2, "golpe");
  const cambio = lin(t3 - 0.1, t3 + 0.35);
  const carro = sp(t3 + 0.1, "golpe");
  return (
    <Tarjeta style={{ width: 900, height: 520, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - cambio, transform: `translateX(${-cambio * 200}px)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <Fila>
          <div style={{ position: "relative" }}>
            <TarjetaCredito w={330} />
            <div style={{ position: "absolute", right: -50, top: -50 }}>
              <XNaranja size={150} p={x} />
            </div>
          </div>
          <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 120, color: color.naranja, transform: `scale(${neq})`, margin: "0 14px" }}>≠</div>
          <div style={{ width: 230, padding: "22px 20px", border: theme.card.border, borderRadius: 18, fontFamily: font.texto, fontWeight: 600, fontSize: 28, lineHeight: 1.25, color: color.negro }}>
            Dirección:<br />
            <span style={{ color: color.gris }}>la del banco</span>
          </div>
        </Fila>
        <span style={{ opacity: x, transform: `scale(${x})` }}>
          <Pildora tono="negro" style={{ fontSize: 40 }}>Pago rechazado</Pildora>
        </span>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: carro, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${interpolate(carro, [0, 1], [0.7, 1])})` }}>
        <Carrito size={260} />
        <Pildora style={{ fontSize: 42, marginTop: 10 }}>Venta perdida</Pildora>
      </div>
    </Tarjeta>
  );
};

// ── B5 · foto real de la sede + logo oficial ────────────────────────────────
// props: { foto, logo }
const LogoFoto: React.FC<{ b: AnimB }> = ({ b }) => {
  const { frame, fps, sp } = useT();
  const pr = (b.props ?? {}) as { foto: string; logo: string };
  const dur = (b.end - b.start) * fps;
  const z = interpolate(frame, [0, dur], [1.04, 1.14]);
  const l = sp(0.25, "golpe");
  return (
    <div style={{ width: 960, height: 600, borderRadius: theme.card.radius, border: theme.card.border, overflow: "hidden", position: "relative", background: color.blanco }}>
      <Img src={staticFile(pr.foto)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center" }}>
        <div style={{ background: color.blanco, border: theme.card.border, borderRadius: 26, padding: "26px 44px", transform: `scale(${l})` }}>
          <Img src={staticFile(pr.logo)} style={{ height: 96 }} />
        </div>
      </div>
    </div>
  );
};

// ── B5b · nadie se quejaba: 0 quejas, los clientes se van ───────────────────
// t: [aparece "0 quejas", "se iban" (las personas salen)]
const SeIban: React.FC<{ b: AnimB }> = ({ b }) => {
  const [t1 = 0.4, t2 = 1.6] = b.t ?? [];
  const { sp, lin } = useT();
  const q = sp(t1, "golpe");
  return (
    <Tarjeta style={{ width: 900, padding: "44px 48px" }}>
      <Fila style={{ justifyContent: "space-between", marginBottom: 40 }}>
        <div>
          <Etiqueta>Quejas recibidas</Etiqueta>
          <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 150, lineHeight: 1, color: color.naranja, transform: `scale(${q})`, transformOrigin: "left center" }}>0</div>
        </div>
        <div style={{ width: 300, height: 170, border: theme.card.border, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font.texto, fontSize: 30, fontWeight: 600, color: color.gris, background: color.verde }}>
          Bandeja vacía
        </div>
      </Fila>
      <div style={{ position: "relative", height: 120, borderTop: `3px dashed ${color.gris}` }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const sale = lin(t2 + i * 0.22, t2 + i * 0.22 + 0.7);
          return (
            <div key={i} style={{ position: "absolute", top: 18, left: 20 + i * 120 + sale * 520, opacity: 1 - sale }}>
              <Persona size={90} fill={i % 2 ? color.blanco : color.naranja} />
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 0, top: 26 }}>
          <Pildora tono="negro" style={{ fontSize: 30 }}>Salida →</Pildora>
        </div>
      </div>
    </Tarjeta>
  );
};

// ── B6 · embudo de compra con un hoyo en "Pago" ─────────────────────────────
// props: { fase: "hoyo" | "tapa" }
// hoyo: t: [lupa llega a Pago, etiqueta "aquí se caían"]
// tapa: t: [goma borra "Empresa", parche tapa el hoyo]
const PASOS = ["Búsqueda", "Elegir hotel", "Datos de compra", "Pago"];
const Embudo: React.FC<{ b: AnimB }> = ({ b }) => {
  const { t, sp, lin } = useT();
  const fase = ((b.props ?? {}) as { fase?: string }).fase ?? "hoyo";
  const [t1 = 1.4, t2 = 2.4] = b.t ?? [];
  const lupa = fase === "hoyo" ? sp(t1) : 0;
  const etq = fase === "hoyo" ? sp(t2, "golpe") : 0;
  const borra = fase === "tapa" ? lin(t1, t1 + 0.6) : 0;
  const parche = fase === "tapa" ? sp(t2, "golpe") : 0;
  const tapado = parche > 0.6;
  const W = [820, 690, 560, 430];
  // bolitas (compradores) que caen por el hoyo o pasan al final
  const bolas = Array.from({ length: 8 }, (_, i) => {
    const ciclo = ((t * 0.9 + i / 8) % 1 + 1) % 1;
    return { i, ciclo };
  });
  return (
    <div style={{ width: 920, height: 600, position: "relative" }}>
      {PASOS.map((p, i) => {
        const esPago = i === 3;
        const entra = sp(0.08 * i);
        return (
          <div
            key={p}
            style={{
              position: "absolute",
              left: (920 - W[i]) / 2,
              top: 20 + i * 118,
              width: W[i],
              height: 96,
              background: esPago && !tapado ? color.blanco : esPago ? color.naranja : color.blanco,
              border: theme.card.border,
              borderRadius: 22,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: font.titulo,
              fontWeight: 700,
              fontSize: 44,
              color: esPago && tapado ? color.blanco : color.negro,
              opacity: entra,
              transform: `translateY(${interpolate(entra, [0, 1], [30, 0])}px)`,
              boxSizing: "border-box",
            }}
          >
            {p}
            {/* el hoyo: muesca en el lado derecho de "Pago" */}
            {esPago ? (
              <div
                style={{
                  position: "absolute",
                  right: -3,
                  top: 18,
                  width: 46,
                  height: 56,
                  background: color.verde,
                  borderTop: theme.card.border,
                  borderBottom: theme.card.border,
                  borderLeft: theme.card.border,
                  borderRadius: "14px 0 0 14px",
                  transform: `scaleX(${1 - parche})`,
                  transformOrigin: "right center",
                }}
              />
            ) : null}
          </div>
        );
      })}
      {/* bolitas: bajan por el lado derecho del embudo; en "Pago" salen por el hoyo */}
      {bolas.map(({ i, ciclo }) => {
        const y = 40 + ciclo * 520;
        const fila = Math.min(3, Math.max(0, Math.floor((y - 20) / 118)));
        const xBorde = 460 + W[fila] / 2 - 46;
        const cae = !tapado && y > 395;
        const x = cae ? 460 + W[3] / 2 + (y - 395) * 1.4 : xBorde;
        const top = cae ? 395 + (y - 395) * 1.3 : Math.min(y, 470);
        const op = cae
          ? interpolate(y, [395, 560], [1, 0], { extrapolateRight: "clamp" })
          : interpolate(y, [440, 480], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x - 14, top, width: 28, height: 28, borderRadius: 14, background: color.naranja, border: `3px solid ${color.negro}`, opacity: op, zIndex: 3 }}
          />
        );
      })}
      {fase === "hoyo" ? (
        <>
          <svg width="150" height="150" viewBox="0 0 100 100" style={{ position: "absolute", left: interpolate(lupa, [0, 1], [300, 700]), top: interpolate(lupa, [0, 1], [10, 330]), zIndex: 5, opacity: Math.min(1, lupa * 2) }}>
            <circle cx="42" cy="42" r="28" fill="rgba(255,255,255,0.35)" stroke={color.negro} strokeWidth="7" />
            <path d="M63 63 L88 88" stroke={color.naranja} strokeWidth="12" strokeLinecap="round" />
          </svg>
          <div style={{ position: "absolute", left: 40, top: 500, transform: `scale(${etq})`, transformOrigin: "left center", zIndex: 6 }}>
            <Pildora tono="negro" style={{ fontSize: 34 }}>Aquí se caían</Pildora>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 40, top: 500, opacity: 1 - borra, clipPath: `inset(0 0 0 ${borra * 100}%)`, zIndex: 6 }}>
            <Pildora tono="negro" style={{ fontSize: 34 }}>Campo “Empresa”</Pildora>
          </div>
          <Goma x={interpolate(borra, [0, 1], [10, 300])} y={480 - (1 - sp(t1 - 0.4, "rapido")) * 300 - lin(t1 + 0.7, t1 + 1.0) * 400} opacity={1 - lin(t1 + 0.7, t1 + 1.0)} />
          <div style={{ position: "absolute", right: 20, top: 500, transform: `scale(${parche})`, zIndex: 6 }}>
            <Pildora style={{ fontSize: 34 }}>✓ Compra completa</Pildora>
          </div>
        </>
      )}
    </div>
  );
};

// ── B6c · el dato con su fuente: Joe Megibow (plan B: tarjeta, sin foto) ─────
// t: [cuenta]
const DatoMegibow: React.FC<{ b: AnimB }> = ({ b }) => {
  const [t1 = 1.2] = b.t ?? [];
  const { frame, fps, sp } = useT();
  const quien = sp(0.1);
  const cuenta = interpolate(frame, [t1 * fps, (t1 + 0.9) * fps], [0, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  const golpe = spring({ frame: frame - Math.round((t1 + 0.9) * fps), fps, config: theme.spring.golpe });
  const s = 1 + 0.1 * Math.sin(Math.min(1, golpe) * Math.PI);
  return (
    <Tarjeta style={{ width: 920, padding: "40px 40px", textAlign: "center" }}>
      <div style={{ opacity: quien, transform: `translateY(${interpolate(quien, [0, 1], [20, 0])}px)` }}>
        <Fila style={{ justifyContent: "center", gap: 18 }}>
          <div style={{ width: 84, height: 84, borderRadius: 42, background: color.verde, border: theme.card.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Persona size={60} />
          </div>
          <div style={{ textAlign: "left" }}>
            <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 44, color: color.negro }}>Joe Megibow</div>
            <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 28, color: color.gris }}>Director de analítica · Expedia</div>
          </div>
        </Fila>
      </div>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 116, color: color.naranja, lineHeight: 1.05, marginTop: 26, transform: `scale(${s})`, whiteSpace: "nowrap" }}>
        +${Math.round(cuenta)} millones
      </div>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 52, color: color.negro }}>de utilidad al año</div>
    </Tarjeta>
  );
};

// ── B8 · "Campaña · Descuento · Vendedor" tachados → "Quitar lo que estorba" ─
// t: [tacha 1, tacha 2, tacha 3, aparece "Quitar lo que estorba"]
const Tachados: React.FC<{ b: AnimB }> = ({ b }) => {
  const [a = 0.2, c = 1.0, d = 1.8, q = 2.6] = b.t ?? [];
  const { sp, lin } = useT();
  const items: [string, number][] = [["Campaña", a], ["Descuento", c], ["Vendedor nuevo", d]];
  const qu = sp(q, "golpe");
  return (
    <div style={{ width: 920, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      {items.map(([w, at], i) => {
        const e = sp(at - 0.35);
        const tacha = lin(at, at + 0.3);
        return (
          <div key={w} style={{ position: "relative", opacity: e * (1 - 0.45 * tacha), transform: `scale(${interpolate(e, [0, 1], [0.8, 1])})` }}>
            <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 92, color: color.negro, lineHeight: 1.15 }}>{w}</div>
            <div style={{ position: "absolute", left: -14, top: "52%", height: 14, borderRadius: 7, background: color.naranja, width: `calc(${tacha * 100}% + ${tacha * 28}px)`, transform: `rotate(${i % 2 ? 2 : -2}deg)` }} />
          </div>
        );
      })}
      <div
        style={{
          marginTop: 18,
          background: color.naranja,
          border: theme.card.border,
          borderRadius: 28,
          padding: "20px 44px",
          fontFamily: font.titulo,
          fontWeight: 700,
          fontSize: 76,
          color: color.blanco,
          opacity: Math.min(1, qu * 1.5),
          transform: `scale(${interpolate(qu, [0, 1], [1.5, 1])})`,
        }}
      >
        Quitar lo que estorba
      </div>
    </div>
  );
};

// ── B8b · el dinero ya estaba ahí… se les caía en el camino ─────────────────
// t: [empiezan a caer]
const DineroCamino: React.FC<{ b: AnimB }> = ({ b }) => {
  const [t1 = 2.4] = b.t ?? [];
  const { t, sp } = useT();
  const sub = sp(t1, "golpe");
  const HUECO = [430, 540];
  return (
    <Tarjeta style={{ width: 920, height: 560, position: "relative", overflow: "hidden", padding: "40px 44px" }}>
      <Titulo size={58}>El dinero ya estaba ahí…</Titulo>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 50, color: color.naranja, marginTop: 6, opacity: sub, transform: `translateX(${interpolate(sub, [0, 1], [-30, 0])}px)` }}>
        …se caía en el camino
      </div>
      {/* camino con un hueco */}
      <div style={{ position: "absolute", left: 40, top: 380, width: HUECO[0] - 40, height: 16, background: color.negro, borderRadius: 8 }} />
      <div style={{ position: "absolute", left: HUECO[1], top: 380, width: 880 - HUECO[1], height: 16, background: color.negro, borderRadius: 8 }} />
      {Array.from({ length: 6 }, (_, i) => {
        const x = ((t * 230 + i * 150) % 900) + 10;
        const enHueco = x > HUECO[0] - 10 && t > t1 - 0.3;
        const caida = enHueco ? (x - (HUECO[0] - 10)) * 1.6 : 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: enHueco ? HUECO[0] + 10 + Math.min(40, caida * 0.1) : x,
              top: 316 + caida,
              width: 62,
              height: 62,
              borderRadius: 31,
              background: color.naranja,
              border: `4px solid ${color.negro}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: font.titulo,
              fontWeight: 700,
              fontSize: 34,
              color: color.blanco,
              transform: `rotate(${x * 1.2}deg)`,
            }}
          >
            $
          </div>
        );
      })}
    </Tarjeta>
  );
};

// ── B9 · tres "campos" de un negocio con la goma encima ─────────────────────
// t: [campo 1, campo 2, campo 3] (la goma borra cada uno ~1 s después)
const CamposNegocio: React.FC<{ b: AnimB }> = ({ b }) => {
  const [a = 1.6, c = 3.2, d = 5.0] = b.t ?? [];
  const { sp, lin } = useT();
  const filas: [string, string, number][] = [
    ["Cotización", "sin respuesta", a],
    ["Pedido", "pide demasiados datos", c],
    ["WhatsApp", "tarda un día", d],
  ];
  const tit = sp(0.05);
  // posición de la goma: sigue al campo que toca borrar
  const idx = filas.reduce((acc, [, , at], i) => (lin(at + 0.5, at + 0.6) > 0 ? i : acc), -1);
  const gomaOn = idx >= 0 ? 1 : 0;
  return (
    <Tarjeta style={{ width: 900, padding: "36px 44px", position: "relative" }}>
      <div style={{ opacity: tit, marginBottom: 20 }}>
        <Pildora tono="negro">En tu negocio</Pildora>
      </div>
      {filas.map(([k, v, at], i) => {
        const e = sp(at);
        const borra = lin(at + 0.7, at + 1.3);
        return (
          <div key={k} style={{ position: "relative", height: 118, opacity: e, transform: `translateX(${interpolate(e, [0, 1], [50, 0])}px)` }}>
            <Campo style={{ height: 96, fontSize: 36, justifyContent: "flex-start", gap: 14, borderStyle: borra > 0.95 ? "dashed" : "solid" }}>
              <span style={{ clipPath: `inset(0 0 0 ${borra * 100}%)`, display: "flex", gap: 14, whiteSpace: "nowrap" }}>
                <span style={{ fontFamily: font.titulo, fontWeight: 700 }}>{k}</span>
                <span style={{ color: color.gris }}>{v}</span>
              </span>
            </Campo>
            {i === idx ? (
              <Goma x={interpolate(borra, [0, 1], [20, 640])} y={-6 + Math.sin(borra * Math.PI * 5) * 8} s={0.9} opacity={gomaOn} />
            ) : null}
          </div>
        );
      })}
    </Tarjeta>
  );
};

// ── B10 · chat genérico (sin logo de ninguna IA) ────────────────────────────
// t: [escribe pregunta, responde]
const Chat: React.FC<{ b: AnimB }> = ({ b }) => {
  const [t1 = 0.2, t2 = 1.6] = b.t ?? [];
  const { t, sp } = useT();
  const preg = "¿En qué paso se me caen las ventas?";
  const burbuja = sp(t1);
  const resp = sp(t2 + 0.6);
  const puntos = t > t2 && t < t2 + 0.6;
  return (
    <Tarjeta style={{ width: 900, height: 560, padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ height: 92, borderBottom: theme.card.border, display: "flex", alignItems: "center", gap: 18, padding: "0 30px", background: color.verde }}>
        <div style={{ width: 54, height: 54, borderRadius: 27, background: color.negro, display: "flex", alignItems: "center", justifyContent: "center", color: color.naranja, fontSize: 32 }}>✦</div>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 36 }}>Asistente de IA</div>
      </div>
      <div style={{ flex: 1, padding: "30px 30px", display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ alignSelf: "flex-end", maxWidth: 640, background: color.naranja, color: color.blanco, border: theme.card.border, borderRadius: "28px 28px 6px 28px", padding: "22px 30px", fontFamily: font.texto, fontWeight: 600, fontSize: 38, lineHeight: 1.25, opacity: burbuja, transform: `scale(${interpolate(burbuja, [0, 1], [0.85, 1])})`, transformOrigin: "right bottom" }}>
          <Escribe texto={preg} a={t1 + 0.1} b={t2 - 0.2} cursor={false} />
        </div>
        {puntos ? (
          <div style={{ alignSelf: "flex-start", background: color.blanco, border: theme.card.border, borderRadius: 26, padding: "18px 26px", display: "flex", gap: 10 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 16, height: 16, borderRadius: 8, background: color.gris, opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 6 + i)) }} />
            ))}
          </div>
        ) : null}
        <div style={{ alignSelf: "flex-start", maxWidth: 680, background: color.blanco, border: theme.card.border, borderRadius: "28px 28px 28px 6px", padding: "22px 30px", fontFamily: font.texto, fontWeight: 400, fontSize: 34, lineHeight: 1.3, color: color.negro, opacity: resp, transform: `scale(${interpolate(resp, [0, 1], [0.85, 1])})`, transformOrigin: "left bottom" }}>
          Revisemos tus cotizaciones y chats <b>paso por paso</b>.
        </div>
      </div>
    </Tarjeta>
  );
};

// ── B11 · "A veces hay que borrar" (la goma borra "agregar") ────────────────
// t: [goma borra "agregar", aparece "borrar"]
const HayQueBorrar: React.FC<{ b: AnimB }> = ({ b }) => {
  const [t1 = 1.0, t2 = 2.0] = b.t ?? [];
  const { sp, lin } = useT();
  const intro = sp(0.05);
  const borra = lin(t1, t1 + 0.7);
  const nuevo = sp(t2, "golpe");
  const gIn = sp(t1 - 0.4, "rapido");
  const gOut = lin(t1 + 0.75, t1 + 1.05);
  return (
    <div style={{ width: 920, height: 520, position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 80, color: color.negro, opacity: intro }}>A veces hay que</div>
      <div style={{ position: "relative", height: 200, width: 920, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ position: "absolute", fontFamily: font.titulo, fontWeight: 700, fontSize: 150, color: color.gris, clipPath: `inset(0 0 0 ${borra * 100}%)` }}>agregar</div>
        <div style={{ position: "absolute", fontFamily: font.titulo, fontWeight: 700, fontSize: 180, color: color.naranja, opacity: Math.min(1, nuevo * 1.5), transform: `scale(${interpolate(nuevo, [0, 1], [1.6, 1])})` }}>borrar</div>
        <Goma x={interpolate(borra, [0, 1], [120, 640])} y={40 - (1 - gIn) * 300 - gOut * 300} s={1.2} opacity={Math.min(gIn, 1 - gOut)} />
      </div>
    </div>
  );
};

const ANIMS: Record<string, React.FC<{ b: AnimB }>> = {
  formulario: Formulario,
  cifra: Cifra,
  formBanco: FormBanco,
  rechazo: Rechazo,
  logoFoto: LogoFoto,
  seIban: SeIban,
  embudo: Embudo,
  datoMegibow: DatoMegibow,
  tachados: Tachados,
  dineroCamino: DineroCamino,
  camposNegocio: CamposNegocio,
  chat: Chat,
  hayQueBorrar: HayQueBorrar,
};

export const Anim: React.FC<{ b: AnimB }> = ({ b }) => {
  const C = ANIMS[b.anim];
  return C ? <C b={b} /> : <div>anim desconocida: {b.anim}</div>;
};
