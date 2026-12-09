// Escenas a la medida (tipo "escena" en reel.json). Cada una vive dentro del panel (960 × 620)
// y usa tiempos ABSOLUTOS del reel (segundos del video recortado) para empatar con la palabra
// exacta de Manuel: en(t) = cuadros desde ese instante.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../theme";
import type { BRoll } from "../../reel/types";
import { Check, Pildora, Tarjeta } from "../Base";

const { color, font } = theme;
type EscenaB = Extract<BRoll, { tipo: "escena" }>;
export type EscenaProps = { dur: number; b: EscenaB };

const useEn = (b: EscenaB) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const en = (t: number) => frame - Math.round((t - b.start) * fps);
  const sp = (t: number, preset: keyof typeof theme.spring = "suave") => spring({ frame: en(t), fps, config: theme.spring[preset] });
  const lin = (t0: number, t1: number, a = 0, z = 1) =>
    interpolate(frame, [(t0 - b.start) * fps, (t1 - b.start) * fps], [a, z], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.out });
  return { frame, fps, en, sp, lin };
};

const Pop: React.FC<{ p: number; children: React.ReactNode; style?: React.CSSProperties; desde?: number }> = ({ p, children, style, desde = 0.6 }) => (
  <div style={{ opacity: Math.min(1, p * 1.4), transform: `scale(${interpolate(p, [0, 1], [desde, 1])})`, ...style }}>{children}</div>
);

const T: React.FC<{ size?: number; c?: string; w?: number; f?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  size = 56,
  c = color.negro,
  w = 700,
  f = font.titulo,
  children,
  style,
}) => <div style={{ fontFamily: f, fontWeight: w, fontSize: size, color: c, lineHeight: 1.1, ...style }}>{children}</div>;

const num = (n: number) => Math.round(n).toLocaleString("en-US");

// Revista dibujada (plana, línea negra + portada naranja). Genérica: no imita a Hemispheres.
const Revista: React.FC<{ w: number; rot?: number }> = ({ w, rot = 0 }) => {
  const h = w * 1.3;
  return (
    <div style={{ width: w, height: h, background: color.blanco, border: `${Math.max(2, w / 60)}px solid ${color.negro}`, borderRadius: w / 18, transform: `rotate(${rot}deg)`, overflow: "hidden", boxSizing: "border-box", position: "relative" }}>
      <div style={{ height: h * 0.42, background: color.naranja, borderBottom: `${Math.max(2, w / 60)}px solid ${color.negro}` }} />
      {[0.55, 0.66, 0.77].map((y, i) => (
        <div key={i} style={{ position: "absolute", left: w * 0.12, top: h * y, width: w * (i === 2 ? 0.45 : 0.76), height: Math.max(2, h * 0.045), background: color.gris, borderRadius: 99 }} />
      ))}
    </div>
  );
};

// ── T1 · B1: revista en báscula, la lectura baja 1 oz ───────────────────────────
const Bascula: React.FC<EscenaProps> = ({ b }) => {
  const { sp, lin } = useEn(b);
  const caida = sp(b.start + 0.15, "golpe");
  const sube = lin(b.start + 0.25, b.start + 1.0, 0, 7.85);
  const baja = lin(1.85, 2.45, 0, 1);
  const lectura = sube - baja;
  const menos = sp(1.88, "golpe");
  return (
    <Tarjeta style={{ width: 920, height: 600, display: "flex", flexDirection: "column", alignItems: "center", padding: "34px 40px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Img src={staticFile("reels/united/united_logo.svg")} style={{ width: 300 }} />
        <Pildora tono="negro" style={{ fontSize: 30 }}>Revista de a bordo</Pildora>
      </div>
      <div style={{ position: "relative", width: 840, flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
        <div style={{ transform: `translateY(${interpolate(caida, [0, 1], [-260, 0])}px)`, opacity: Math.min(1, caida * 3), marginBottom: -4 }}>
          <Revista w={160} rot={-4} />
        </div>
        {/* plato */}
        <div style={{ width: 460, height: 28, background: color.negro, borderRadius: 14 }} />
        {/* base con pantalla */}
        <div style={{ width: 400, height: 120, background: color.blanco, border: `4px solid ${color.negro}`, borderTop: "none", borderRadius: "0 0 30px 30px", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: color.negro, borderRadius: 14, padding: "8px 26px", minWidth: 250, textAlign: "center" }}>
            <T size={58} c={baja > 0.02 ? color.naranja : color.blanco} style={{ fontVariantNumeric: "tabular-nums" }}>
              {lectura.toFixed(2)} oz
            </T>
          </div>
        </div>
        <Pop p={menos} style={{ position: "absolute", right: 30, top: 70 }}>
          <div style={{ background: color.naranja, border: `3px solid ${color.negro}`, borderRadius: 24, padding: "10px 26px", transform: "rotate(6deg)" }}>
            <T size={84} c={color.blanco}>−1 oz</T>
          </div>
        </Pop>
      </div>
    </Tarjeta>
  );
};

// Pila AA dibujada (línea negra, tapa naranja)
const Pila: React.FC<{ h: number }> = ({ h }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ width: h * 0.16, height: h * 0.07, background: color.negro, borderRadius: "6px 6px 0 0" }} />
    <div style={{ width: h * 0.38, height: h, border: `5px solid ${color.negro}`, borderRadius: 16, overflow: "hidden", background: color.blanco, boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
      <div style={{ height: "30%", background: color.naranja, borderBottom: `5px solid ${color.negro}` }} />
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <T size={h * 0.17}>AA</T>
      </div>
    </div>
  </div>
);

// ── T2 · B2: 1 oz = 28 g ≈ una pila ───────────────────────────────────────────
const OnzaPila: React.FC<EscenaProps> = ({ b }) => {
  const { sp } = useEn(b);
  const a = sp(b.start + 0.05, "golpe");
  const g = sp(7.35, "golpe");
  const p = sp(8.95, "golpe");
  const caja = (children: React.ReactNode) => (
    <div style={{ width: 250, height: 250, background: color.blanco, border: theme.card.border, borderRadius: theme.card.radius, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>{children}</div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Pop p={a}>{caja(<T size={104}>1 oz</T>)}</Pop>
        <Pop p={g}><T size={90}>=</T></Pop>
        <Pop p={g}>{caja(<T size={104} c={color.naranja}>28 g</T>)}</Pop>
        <Pop p={p}><T size={90}>≈</T></Pop>
        <Pop p={p}>{caja(<Pila h={190} />)}</Pop>
      </div>
      <Pop p={p} desde={0.9}>
        <Pildora tono="negro" style={{ fontSize: 40 }}>lo que pesa una pila</Pildora>
      </Pop>
    </div>
  );
};

// ── T2 · B3: la revista se multiplica: asientos → aviones → vuelos → todos los días ──
const ETAPAS = [
  { t: 12.9, n: 6, label: "× asientos" },
  { t: 13.4, n: 30, label: "× aviones" },
  { t: 14.15, n: 90, label: "× vuelos" },
  { t: 14.55, n: 216, label: "× todos los días" },
];
const Multiplica: React.FC<EscenaProps> = ({ b, dur }) => {
  const { en, fps, sp } = useEn(b);
  const etapa = [...ETAPAS].reverse().find((e) => en(e.t) >= 0) ?? ETAPAS[0];
  const ei = ETAPAS.indexOf(etapa);
  const n = etapa.n;
  const cols = [6, 10, 15, 24][ei];
  const W = 840;
  const celda = W / cols;
  const prev = ei > 0 ? ETAPAS[ei - 1].n : 0;
  return (
    <Tarjeta style={{ width: 920, height: 600, padding: "30px 40px", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: W, height: 400, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center" }}>
        {Array.from({ length: n }).map((_, i) => {
          const nueva = i >= prev;
          const p = nueva ? spring({ frame: en(etapa.t) - Math.floor(((i - prev) / Math.max(1, n - prev)) * 8), fps, config: theme.spring.rapido }) : 1;
          return (
            <div key={i} style={{ width: celda, height: celda * 1.3, display: "flex", alignItems: "center", justifyContent: "center", opacity: p, transform: `scale(${p})` }}>
              <Revista w={celda * 0.72} />
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 24, flexWrap: "wrap", justifyContent: "center" }}>
        {ETAPAS.map((e, i) => {
          const p = sp(e.t, "golpe");
          return en(e.t) >= 0 ? (
            <Pop key={i} p={p}>
              <Pildora tono={i === ei ? "naranja" : "negro"} style={{ fontSize: 34 }}>{e.label}</Pildora>
            </Pop>
          ) : null;
        })}
      </div>
    </Tarjeta>
  );
};

// ── T3 · B4: avión real de United (foto) + "−11 lb por vuelo" ──────────────────
const Avion: React.FC<EscenaProps> = ({ b, dur }) => {
  const { frame, sp } = useEn(b);
  const z = interpolate(frame, [0, dur], [1.02, 1.12], { extrapolateRight: "clamp", easing: theme.ease.inOut });
  const p = sp(16.9, "golpe");
  return (
    <div style={{ width: 960, height: 600, borderRadius: theme.card.radius, border: theme.card.border, overflow: "hidden", position: "relative", background: color.blanco }}>
      <Img src={staticFile(b.src ?? "")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "40% 50%" }} />
      <Pop p={p} style={{ position: "absolute", left: 30, bottom: 30 }}>
        <div style={{ background: color.naranja, border: `3px solid ${color.negro}`, borderRadius: 24, padding: "12px 30px" }}>
          <T size={72} c={color.blanco}>−11 lb por vuelo</T>
        </div>
      </Pop>
    </div>
  );
};

// ── T3 · B5: la cuenta (1 oz × asientos × vuelos = 11 lb → 170,000 galones) ──
const Cuenta: React.FC<EscenaProps> = ({ b }) => {
  const { sp, lin } = useEn(b);
  const chips = ["1 oz", "asientos", "vuelos"];
  const r2 = sp(18.85, "golpe");
  const r3 = sp(19.6);
  const r4 = sp(21.05, "golpe");
  const gal = lin(21.05, 22.2, 0, 170000);
  const chip = (txt: string, naranja = false) => (
    <div style={{ background: naranja ? color.naranja : color.blanco, border: theme.card.border, borderRadius: 20, padding: "8px 22px" }}>
      <T size={52} c={naranja ? color.blanco : color.negro}>{txt}</T>
    </div>
  );
  return (
    <Tarjeta style={{ width: 920, height: 600, padding: "34px 40px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {chips.map((c, i) => {
          const p = sp(b.start + 0.05 + i * 0.18, "golpe");
          return (
            <React.Fragment key={i}>
              {i > 0 ? <Pop p={p}><T size={52}>×</T></Pop> : null}
              <Pop p={p}>{chip(c, i === 0)}</Pop>
            </React.Fragment>
          );
        })}
      </div>
      <Pop p={r2}>
        <T size={62} style={{ whiteSpace: "nowrap" }}>
          = <span style={{ color: color.naranja }}>11 lb</span> menos por vuelo
        </T>
      </Pop>
      <Pop p={r3} desde={0.9}>
        <T size={40} f={font.texto} w={600} c={color.gris}>menos peso → menos combustible</T>
      </Pop>
      <Pop p={r4}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <T size={120} c={color.naranja} style={{ fontVariantNumeric: "tabular-nums" }}>{num(gal)}</T>
          <T size={44} style={{ whiteSpace: "nowrap" }}>galones al año</T>
        </div>
      </Pop>
    </Tarjeta>
  );
};

// Íconos de línea (negro + acento naranja)
const IconoAvion: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 64 64" fill="none" stroke={color.negro} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
    <path d="M30 6c2-2 6-2 6 2v16l20 12v6l-20-6v12l6 5v4l-10-3-10 3v-4l6-5V36L8 42v-6l20-12V8c0-1 1-2 2-2z" fill={color.blanco} />
    <path d="M30 14h6" stroke={color.naranja} />
  </svg>
);
const IconoMotor: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 64 64" fill="none" stroke={color.negro} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
    <circle cx="32" cy="32" r="22" fill={color.blanco} />
    <circle cx="32" cy="32" r="6" fill={color.naranja} />
    <path d="M32 26V12M37 35l12 7M27 35l-12 7" />
  </svg>
);
const IconoPapel: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 64 64" fill="none" stroke={color.negro} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
    <path d="M14 6h26l12 12v40H14z" fill={color.blanco} />
    <path d="M40 6v12h12" />
    <path d="M22 30h22M22 39h22M22 48h14" stroke={color.naranja} />
  </svg>
);

// ── T4 · B7: aviones nuevos / motores nuevos tachados → papel más ligero ──────
const Tachados: React.FC<EscenaProps> = ({ b }) => {
  const { sp, lin } = useEn(b);
  const filas = [
    { t: 28.95, tacha: 29.75, txt: "Aviones nuevos", Icono: IconoAvion },
    { t: 30.55, tacha: 30.95, txt: "Motores nuevos", Icono: IconoMotor },
    { t: 31.35, tacha: null, txt: "Papel más ligero", Icono: IconoPapel },
  ];
  return (
    <Tarjeta style={{ width: 920, height: 430, padding: "40px 50px" }}>
      {filas.map((f, i) => {
        const p = sp(f.t);
        const k = f.tacha ? lin(f.tacha, f.tacha + 0.3) : 0;
        const ok = f.tacha === null;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, margin: "18px 0", opacity: Math.min(1, p * 1.4), transform: `translateX(${interpolate(p, [0, 1], [50, 0])}px)` }}>
            <f.Icono s={96} />
            <div style={{ position: "relative" }}>
              <T size={66} style={{ whiteSpace: "nowrap" }} c={ok ? color.naranja : k > 0.5 ? color.gris : color.negro}>{f.txt}</T>
              {!ok ? <div style={{ position: "absolute", left: -6, top: "52%", height: 10, width: `${k * 104}%`, background: color.negro, borderRadius: 9 }} /> : null}
            </div>
            {ok ? <Check p={p} size={80} /> : null}
          </div>
        );
      })}
    </Tarjeta>
  );
};

// ── T4 · B7b: "Poquito × volumen = mucho" ──────────────────────────────────────
const Poquito: React.FC<EscenaProps> = ({ b, dur }) => {
  const { sp, frame } = useEn(b);
  const a = sp(32.75, "golpe");
  const x = sp(33.4, "golpe");
  const v = x;
  const m = sp(35.7, "golpe");
  const respira = 1 + 0.012 * Math.sin(frame / 6);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <Pop p={a}><T size={130}>Poquito</T></Pop>
      <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
        <Pop p={x}><T size={130} c={color.gris}>×</T></Pop>
        <Pop p={v}><T size={130}>volumen</T></Pop>
      </div>
      <Pop p={m} desde={1.6}>
        <div style={{ background: color.naranja, border: theme.card.border, borderRadius: 30, padding: "4px 44px 14px", transform: `scale(${respira})` }}>
          <T size={140} c={color.blanco}>= mucho</T>
        </div>
      </Pop>
    </div>
  );
};

// ── T5 · B8: tres cambios chiquitos × 12 meses (ejemplo ilustrativo) ─────────
const CAMBIOS = [
  { t: 38.6, txt: "−$8 de empaque", sub: "por pedido", x12: 44.25, total: "$115,200", unidad: "al año", tt: 46.15 },
  { t: 40.4, txt: "−2 min", sub: "por pedido", x12: 44.6, total: "480 h", unidad: "al año", tt: 46.7 },
  { t: 42.1, txt: "−1 envío urgente", sub: "a la semana", x12: 44.95, total: "52 envíos", unidad: "al año", tt: 47.25 },
];
const Cambios: React.FC<EscenaProps> = ({ b }) => {
  const { sp } = useEn(b);
  return (
    <Tarjeta style={{ width: 940, padding: "26px 36px 30px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <Pildora tono="negro" style={{ fontSize: 28, padding: "8px 22px" }}>Ejemplo ilustrativo</Pildora>
        <T size={30} f={font.texto} w={600} c={color.gris}>1,200 pedidos al mes</T>
      </div>
      {CAMBIOS.map((c, i) => {
        const p = sp(c.t);
        const x = sp(c.x12, "golpe");
        const tot = sp(c.tt, "golpe");
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 136, borderTop: i ? `2px solid ${color.verde}` : "none", opacity: Math.min(1, p * 1.4), transform: `translateX(${interpolate(p, [0, 1], [50, 0])}px)` }}>
            <div>
              <T size={54}>{c.txt}</T>
              <T size={32} f={font.texto} w={400} c={color.gris}>{c.sub}</T>
            </div>
            <div style={{ position: "relative", width: 330, height: 110, display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
              <Pop p={x} style={{ position: "absolute", right: 0, opacity: Math.min(1, x * 1.4) * (1 - tot) }}>
                <Pildora tono="negro" style={{ fontSize: 36 }}>× 12 meses</Pildora>
              </Pop>
              <Pop p={tot} desde={1.5} style={{ position: "absolute", right: 0, textAlign: "right" }}>
                <T size={60} c={color.naranja}>{c.total}</T>
                <T size={30} f={font.texto} w={600}>{c.unidad}</T>
              </Pop>
            </div>
          </div>
        );
      })}
    </Tarjeta>
  );
};

// ── T5 · B10 (plan B): logo real de Claude ─────────────────────────────────────
const ClaudeIA: React.FC<EscenaProps> = ({ b }) => {
  const { sp } = useEn(b);
  const p = sp(50.3, "golpe");
  return (
    <Tarjeta style={{ width: 840, padding: "60px 50px", display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
      <Img src={staticFile("reels/united/claude_logo.svg")} style={{ width: 560 }} />
      <Pop p={p}>
        <Pildora style={{ fontSize: 44 }}>Apóyate con la IA</Pildora>
      </Pop>
    </Tarjeta>
  );
};

// ── T5 · B10 (plan B): el prompt del guion + el resultado de la cuenta ─────────
const PROMPT = "Vendo 1,200 pedidos al mes. Si cada pedido me cuesta 8 pesos menos de empaque, ¿cuánto me ahorro al año?";
const Prompt: React.FC<EscenaProps> = ({ b }) => {
  const { lin, sp } = useEn(b);
  const n = Math.round(lin(b.start + 0.2, b.start + 1.5, 0, PROMPT.length));
  const r = sp(52.4, "golpe");
  return (
    <Tarjeta style={{ width: 920, padding: "38px 44px" }}>
      <Pildora tono="negro" style={{ fontSize: 30, marginBottom: 22 }}>La cuenta que le pides a la IA</Pildora>
      <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 42, lineHeight: 1.35, color: color.negro, minHeight: 230 }}>
        {PROMPT.slice(0, n)}
        <span style={{ color: color.naranja, opacity: n < PROMPT.length ? 1 : 0 }}>|</span>
      </div>
      <Pop p={r} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 10 }}>
        <T size={44}>=</T>
        <div style={{ background: color.naranja, border: theme.card.border, borderRadius: 22, padding: "6px 26px" }}>
          <T size={64} c={color.blanco}>$115,200 al año</T>
        </div>
      </Pop>
    </Tarjeta>
  );
};

// ── T6 · B9: "Nada es poquito si lo haces mil veces" ───────────────────────────
const Nada: React.FC<EscenaProps> = ({ b }) => {
  const { sp, lin, frame } = useEn(b);
  const a = sp(53.9, "golpe");
  const c = sp(54.95, "golpe");
  const k = lin(54.95, 55.45, 1, 1000);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <Pop p={a}>
        <T size={120} style={{ textAlign: "center" }}>
          Nada es <span style={{ color: color.naranja }}>poquito</span>
        </T>
      </Pop>
      <Pop p={c}>
        <div style={{ background: color.negro, borderRadius: 30, padding: "6px 44px 16px", transform: `scale(${1 + 0.01 * Math.sin(frame / 6)})` }}>
          <T size={140} c={color.blanco} style={{ fontVariantNumeric: "tabular-nums" }}>
            × {num(k)}
          </T>
        </div>
      </Pop>
    </div>
  );
};

// ── T3: captura real del titular (Fox News) + traducción ──────────────────────
const Titular: React.FC<EscenaProps> = ({ b, dur }) => {
  const { frame, sp } = useEn(b);
  const z = interpolate(frame, [0, dur], [1, 1.05], { extrapolateRight: "clamp", easing: theme.ease.inOut });
  const tr = sp(b.start + 0.5);
  return (
    <Tarjeta style={{ width: 940, padding: "34px 30px", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <Pildora tono="negro" style={{ fontSize: 30 }}>Fox News · 21 ene 2018</Pildora>
      <Img src={staticFile(b.src ?? "")} style={{ width: 880, transform: `scale(${z})` }} />
      <Pop p={tr} desde={0.9}>
        <T size={38} f={font.texto} w={600} c={color.gris} style={{ textAlign: "center", padding: "0 20px" }}>
          “United ahorra 170,000 galones de combustible al imprimir su revista en <span style={{ color: color.naranja }}>papel más ligero</span>”
        </T>
      </Pop>
    </Tarjeta>
  );
};

export const ESCENAS: Record<string, React.FC<EscenaProps>> = {
  bascula: Bascula,
  onzaPila: OnzaPila,
  multiplica: Multiplica,
  avion: Avion,
  cuenta: Cuenta,
  tachados: Tachados,
  poquito: Poquito,
  cambios: Cambios,
  claude: ClaudeIA,
  prompt: Prompt,
  nada: Nada,
  titular: Titular,
};
