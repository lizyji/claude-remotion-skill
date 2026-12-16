// Animaciones de B-roll para el formato "overlay" (panel superior de 600 px).
// Todo genérico y sin marcas, salvo logos oficiales cargados como imagen.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Check, Pildora } from "../components/Base";

const { color, font, card } = theme;
const neg = color.negro;

const useSp = (delay = 0, preset: keyof typeof theme.spring = "suave") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(delay * fps), fps, config: theme.spring[preset] });
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

const Caja: React.FC<{ w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode; fondo?: string }> = ({ w, h, style, children, fondo = color.blanco }) => (
  <div style={{ width: w, height: h, background: fondo, border: card.border, borderRadius: 24, boxSizing: "border-box", position: "relative", overflow: "hidden", ...style }}>{children}</div>
);

const Linea: React.FC<{ w: number; c?: string; h?: number; style?: React.CSSProperties }> = ({ w, c = "#C9CFC9", h = 12, style }) => (
  <div style={{ width: w, height: h, borderRadius: h, background: c, margin: "9px 0", ...style }} />
);

const Texto: React.FC<{ size?: number; c?: string; peso?: number; children: React.ReactNode; style?: React.CSSProperties; titulo?: boolean }> = ({ size = 40, c = neg, peso = 700, children, style, titulo }) => (
  <div style={{ fontFamily: titulo ? font.titulo : font.texto, fontWeight: peso, fontSize: size, color: c, lineHeight: 1.1, ...style }}>{children}</div>
);

// Ticket genérico: papel blanco con borde dentado, líneas grises y total oculto
export const Ticket: React.FC<{ w?: number; rot?: number; lupa?: number }> = ({ w = 190, rot = 0, lupa }) => {
  const h = w * 1.45;
  return (
    <div style={{ width: w, height: h, position: "relative", transform: `rotate(${rot}deg)` }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute" }}>
        <path
          d={`M3 3 H${w - 3} V${h - 14} ${Array.from({ length: 8 }, (_, i) => `L${w - 3 - ((i + 0.5) * (w - 6)) / 8} ${h - 3} L${w - 3 - ((i + 1) * (w - 6)) / 8} ${h - 14}`).join(" ")} Z`}
          fill={color.blanco}
          stroke={neg}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </svg>
      <div style={{ position: "absolute", left: w * 0.12, top: h * 0.08, width: w * 0.76 }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: w * 0.13, color: neg, textAlign: "center" }}>TICKET</div>
        <Linea w={w * 0.76} h={w * 0.05} c={lupa ? color.naranja : "#C9CFC9"} />
        <Linea w={w * 0.5} h={w * 0.05} />
        <Linea w={w * 0.66} h={w * 0.05} />
        <Linea w={w * 0.4} h={w * 0.05} />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: w * 0.06, fontFamily: font.texto, fontWeight: 800, fontSize: w * 0.1, color: neg }}>
          <span>TOTAL</span>
          <span>$ •••</span>
        </div>
      </div>
    </div>
  );
};

// B1 · foto de ticket que vuela a un chat
export const TicketAlChat: React.FC = () => {
  const vuelo = useSp(0.25);
  const burbuja = useSp(0.95, "golpe");
  return (
    <div style={{ position: "relative", width: 960, height: 400 }}>
      <Caja w={560} h={380} style={{ position: "absolute", right: 40, top: 10 }}>
        <div style={{ height: 70, borderBottom: card.border, display: "flex", alignItems: "center", padding: "0 26px", gap: 16 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: color.naranja }} />
          <Texto size={32}>Chat con tu bot</Texto>
        </div>
        <div style={{ position: "absolute", right: 30, bottom: 30, opacity: burbuja, transform: `scale(${lerp(burbuja, 0.6, 1)})`, transformOrigin: "right bottom" }}>
          <Pildora style={{ fontSize: 30 }}>Factúrame este ticket</Pildora>
        </div>
      </Caja>
      <div
        style={{
          position: "absolute",
          left: lerp(vuelo, 40, 560),
          top: lerp(vuelo, 30, 92),
          transform: `scale(${lerp(vuelo, 1.15, 0.62)}) rotate(${lerp(vuelo, -14, 0)}deg)`,
          transformOrigin: "left top",
        }}
      >
        <Ticket w={200} />
      </div>
    </div>
  );
};

// B2 · computadora en la nube abriendo un portal genérico
export const ComputadoraNube: React.FC = () => {
  const a = useSp(0.1);
  const b = useSp(0.6);
  const frame = useCurrentFrame();
  const carga = interpolate(frame, [24, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
      <svg width={220} height={150} viewBox="0 0 220 150" style={{ opacity: a, transform: `translateY(${lerp(a, 30, 0)}px)` }}>
        <path d="M55 130 H170 A40 40 0 0 0 165 52 A58 58 0 0 0 55 60 A36 36 0 0 0 55 130 Z" fill={color.blanco} stroke={neg} strokeWidth={6} strokeLinejoin="round" />
        <rect x="80" y="74" width="62" height="40" rx="6" fill="none" stroke={color.naranja} strokeWidth={6} />
        <path d="M100 124 H122" stroke={color.naranja} strokeWidth={6} strokeLinecap="round" />
      </svg>
      <Caja w={600} h={380} style={{ opacity: b, transform: `scale(${lerp(b, 0.85, 1)})` }}>
        <div style={{ height: 58, borderBottom: card.border, display: "flex", alignItems: "center", gap: 12, padding: "0 20px" }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 18, height: 18, borderRadius: 9, border: `3px solid ${neg}` }} />
          ))}
          <div style={{ flex: 1, height: 30, borderRadius: 15, background: color.verde, marginLeft: 12 }} />
        </div>
        <div style={{ padding: "30px 36px" }}>
          <Texto size={40} titulo>Portal de facturación</Texto>
          <div style={{ marginTop: 26, height: 22, borderRadius: 11, background: color.verde, overflow: "hidden" }}>
            <div style={{ width: `${carga * 100}%`, height: "100%", background: color.naranja }} />
          </div>
          <Linea w={420} style={{ marginTop: 28 }} />
          <Linea w={300} />
        </div>
      </Caja>
    </div>
  );
};

// B3 · factura PDF que llega a una bandeja de correo genérica
export const FacturaCorreo: React.FC = () => {
  const pdf = useSp(0.1);
  const cae = useSp(0.8);
  const fila = useSp(1.1, "golpe");
  return (
    <div style={{ position: "relative", width: 960, height: 400 }}>
      <Caja w={600} h={370} style={{ position: "absolute", left: 300, top: 20 }}>
        <div style={{ height: 66, borderBottom: card.border, display: "flex", alignItems: "center", padding: "0 26px" }}>
          <Texto size={32}>Bandeja de entrada</Texto>
        </div>
        <div style={{ padding: "16px 26px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 14px", borderRadius: 14, background: color.naranja, opacity: fila, transform: `scale(${lerp(fila, 0.8, 1)})` }}>
            <Texto size={30} c={color.blanco}>Tu factura está lista</Texto>
            <div style={{ marginLeft: "auto" }}>
              <Pildora tono="negro" style={{ fontSize: 24, padding: "6px 16px" }}>PDF</Pildora>
            </div>
          </div>
          {[380, 300, 420].map((w, i) => (
            <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 22 }}>
              <div style={{ width: 34, height: 34, borderRadius: 17, background: "#C9CFC9" }} />
              <Linea w={w} />
            </div>
          ))}
        </div>
      </Caja>
      <div
        style={{
          position: "absolute",
          left: lerp(cae, 40, 560),
          top: lerp(cae, 40, 80),
          opacity: pdf * (1 - cae * 0.9),
          transform: `scale(${lerp(cae, 1, 0.4)}) rotate(${lerp(pdf, -10, 0)}deg)`,
          transformOrigin: "left top",
        }}
      >
        <Pdf />
      </div>
    </div>
  );
};

export const Pdf: React.FC<{ w?: number; etiqueta?: string }> = ({ w = 200, etiqueta = "FACTURA" }) => (
  <Caja w={w} h={w * 1.3} style={{ padding: w * 0.1 }}>
    <Pildora style={{ fontSize: w * 0.12, padding: `${w * 0.03}px ${w * 0.08}px` }}>PDF</Pildora>
    <Texto size={w * 0.12} style={{ marginTop: w * 0.08 }} titulo>
      {etiqueta}
    </Texto>
    <Linea w={w * 0.7} h={w * 0.05} />
    <Linea w={w * 0.5} h={w * 0.05} />
    <Linea w={w * 0.6} h={w * 0.05} />
  </Caja>
);

// Reloj con manecilla corriendo
const Reloj: React.FC<{ size?: number; vueltas?: number; acento?: string }> = ({ size = 220, vueltas = 2, acento = color.naranja }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const ang = (frame / Math.max(1, durationInFrames)) * 360 * vueltas;
  return (
    <svg width={size} height={size} viewBox="0 0 220 220">
      <circle cx="110" cy="120" r="88" fill={color.blanco} stroke={neg} strokeWidth={7} />
      <rect x="95" y="10" width="30" height="20" rx="5" fill={neg} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="110" y1="44" x2="110" y2="56" stroke={neg} strokeWidth={5} strokeLinecap="round" transform={`rotate(${i * 30} 110 120)`} />
      ))}
      <line x1="110" y1="120" x2="110" y2="58" stroke={acento} strokeWidth={8} strokeLinecap="round" transform={`rotate(${ang} 110 120)`} />
      <line x1="110" y1="120" x2="110" y2="82" stroke={neg} strokeWidth={8} strokeLinecap="round" transform={`rotate(${ang / 12} 110 120)`} />
      <circle cx="110" cy="120" r="9" fill={neg} />
      <span style={{ display: "none" }}>{fps}</span>
    </svg>
  );
};

// B4 · pila de tickets arrugados + reloj
export const TicketsReloj: React.FC = () => {
  const pila = [
    { x: 30, y: 60, r: -14, d: 0.05 },
    { x: 150, y: 40, r: 9, d: 0.2 },
    { x: 270, y: 70, r: -5, d: 0.35 },
    { x: 90, y: 120, r: 16, d: 0.5 },
    { x: 220, y: 130, r: -18, d: 0.65 },
  ];
  const r = useSp(0.4);
  const pill = useSp(1.0, "golpe");
  return (
    <div style={{ position: "relative", width: 960, height: 400 }}>
      {pila.map((t, i) => (
        <TicketCae key={i} {...t} />
      ))}
      <div style={{ position: "absolute", right: 120, top: 20, opacity: r, transform: `scale(${lerp(r, 0.7, 1)})` }}>
        <Reloj size={260} vueltas={3} />
      </div>
      <div style={{ position: "absolute", right: 130, top: 300, opacity: pill, transform: `scale(${lerp(pill, 0.6, 1)})` }}>
        <Pildora style={{ fontSize: 40 }}>Toma tiempo</Pildora>
      </div>
    </div>
  );
};
const TicketCae: React.FC<{ x: number; y: number; r: number; d: number }> = ({ x, y, r, d }) => {
  const p = useSp(d, "golpe");
  return (
    <div style={{ position: "absolute", left: x, top: lerp(p, y - 260, y), opacity: Math.min(1, p * 2) }}>
      <Ticket w={150} rot={r} />
    </div>
  );
};

// B5 · "5 minutos" en naranja con cronómetro
export const CincoMinutos: React.FC = () => {
  const a = useSp(0.05);
  const b = useSp(0.3, "golpe");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 46 }}>
      <div style={{ opacity: a, transform: `scale(${lerp(a, 0.6, 1)})` }}>
        <Reloj size={270} vueltas={1} />
      </div>
      <div style={{ opacity: b, transform: `scale(${lerp(b, 1.5, 1)})` }}>
        <Texto size={200} c={color.naranja} titulo style={{ lineHeight: 0.9 }}>
          5
        </Texto>
        <Texto size={86} c={color.naranja} titulo>
          minutos
        </Texto>
      </div>
    </div>
  );
};

// Corrección con asterisco (toma 2)
export const Correccion: React.FC = () => {
  const a = useSp(0.05);
  return (
    <div style={{ opacity: a, transform: `translateY(${lerp(a, 30, 0)}px)` }}>
      <div style={{ width: 920, background: color.blanco, border: `4px solid ${color.naranja}`, borderRadius: 28, padding: "40px 46px", boxSizing: "border-box" }}>
        <Texto size={58} c={color.naranja} titulo>
          *Prueba gratis por tiempo limitado; después es de pago
        </Texto>
      </div>
    </div>
  );
};

// Logo real en tarjeta + píldora
export const LogoCard: React.FC<{ src: string; nombre: string; pildora?: string }> = ({ src, nombre, pildora }) => {
  const a = useSp(0.05);
  const b = useSp(0.5, "golpe");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
      <Img src={staticFile(src)} style={{ width: 300, height: 300, borderRadius: 66, border: card.border, opacity: a, transform: `scale(${lerp(a, 0.6, 1)})` }} />
      <div>
        <Texto size={92} titulo style={{ opacity: a }}>
          {nombre}
        </Texto>
        {pildora ? (
          <div style={{ marginTop: 22, opacity: b, transform: `scale(${lerp(b, 0.5, 1)})`, transformOrigin: "left center" }}>
            <Pildora style={{ fontSize: 44, padding: "14px 34px" }}>{pildora}</Pildora>
          </div>
        ) : null}
      </div>
    </div>
  );
};

// B13 · el bot revisa la dirección del ticket (lupa)
export const TicketLupa: React.FC = () => {
  const a = useSp(0.05);
  const l = useSp(0.5);
  const pill = useSp(1.2, "golpe");
  return (
    <div style={{ position: "relative", width: 960, height: 400 }}>
      <div style={{ position: "absolute", left: 120, top: 10, opacity: a, transform: `scale(${lerp(a, 0.8, 1)})` }}>
        <Ticket w={250} lupa={l} />
      </div>
      <svg width={180} height={180} viewBox="0 0 180 180" style={{ position: "absolute", left: lerp(l, 520, 250), top: lerp(l, 230, 20) }}>
        <circle cx="70" cy="70" r="52" fill="rgba(255,255,255,0.35)" stroke={neg} strokeWidth={9} />
        <line x1="108" y1="108" x2="160" y2="160" stroke={color.naranja} strokeWidth={16} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 520, top: 150, opacity: pill, transform: `scale(${lerp(pill, 0.6, 1)})`, transformOrigin: "left center" }}>
        <Texto size={54} titulo>
          Revisa el ticket
        </Texto>
        <Pildora style={{ marginTop: 16, fontSize: 34 }}>como un humano</Pildora>
      </div>
    </div>
  );
};

// B14a · el bot entra al portal (navegador genérico)
export const EntraPortal: React.FC = () => {
  const a = useSp(0.05);
  const frame = useCurrentFrame();
  const url = "portal de facturación".slice(0, Math.floor(interpolate(frame, [6, 30], [0, 22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const cursor = useSp(0.9);
  return (
    <Caja w={880} h={380} style={{ opacity: a, transform: `scale(${lerp(a, 0.85, 1)})` }}>
      <div style={{ height: 70, borderBottom: card.border, display: "flex", alignItems: "center", gap: 12, padding: "0 22px" }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 20, height: 20, borderRadius: 10, border: `3px solid ${neg}` }} />
        ))}
        <div style={{ flex: 1, height: 42, borderRadius: 21, background: color.verde, marginLeft: 14, display: "flex", alignItems: "center", padding: "0 22px" }}>
          <Texto size={28} peso={600} c={color.gris}>
            {url}
            <span style={{ color: color.naranja }}>|</span>
          </Texto>
        </div>
      </div>
      <div style={{ padding: "34px 40px", display: "flex", gap: 30 }}>
        <div>
          <Texto size={46} titulo>Solicita tu factura</Texto>
          <Linea w={460} style={{ marginTop: 24 }} />
          <Linea w={360} />
          <Linea w={400} />
        </div>
      </div>
      <svg width={56} height={56} viewBox="0 0 40 40" style={{ position: "absolute", left: lerp(cursor, 820, 560), top: lerp(cursor, 340, 250) }}>
        <path d="M6 4 L32 20 L20 23 L14 35 Z" fill={color.blanco} stroke={neg} strokeWidth={3} strokeLinejoin="round" />
      </svg>
    </Caja>
  );
};

// B15 · íconos Aerolíneas · Restaurantes · Gasolineras (aparecen cuando Manuel los dice)
export const Iconos: React.FC<{ t: number[] }> = ({ t }) => {
  const items: [string, React.ReactNode][] = [
    [
      "Aerolíneas",
      <path key="a" d="M20 58 L50 48 L72 20 L82 24 L70 46 L96 40 L102 30 L108 32 L104 50 L108 68 L102 70 L96 60 L70 56 L80 78 L70 82 L50 58 L20 52 Z" fill="none" stroke={neg} strokeWidth={5} strokeLinejoin="round" />,
    ],
    [
      "Restaurantes",
      <g key="r" fill="none" stroke={neg} strokeWidth={6} strokeLinecap="round">
        <path d="M40 18 V48 M30 18 V40 Q30 50 40 50 Q50 50 50 40 V18 M40 50 V100" />
        <path d="M84 100 V18 Q66 30 66 58 H84" stroke={color.naranja} />
      </g>,
    ],
    [
      "Gasolineras",
      <g key="g" fill="none" stroke={neg} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        <rect x="24" y="20" width="48" height="80" rx="6" />
        <rect x="34" y="32" width="28" height="20" rx="3" stroke={color.naranja} />
        <path d="M72 50 H84 V86 Q84 94 92 94 Q100 94 100 86 V44 L90 34" />
      </g>,
    ],
  ];
  return (
    <div style={{ display: "flex", gap: 30 }}>
      {items.map(([nombre, icono], i) => (
        <IconoCard key={nombre} delay={t[i]} nombre={nombre}>
          {icono}
        </IconoCard>
      ))}
    </div>
  );
};
const IconoCard: React.FC<{ delay: number; nombre: string; children: React.ReactNode }> = ({ delay, nombre, children }) => {
  const p = useSp(delay, "golpe");
  return (
    <div style={{ opacity: Math.min(1, p * 1.4), transform: `scale(${lerp(p, 0.4, 1)})` }}>
      <Caja w={290} h={330} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
        <svg width={150} height={150} viewBox="0 0 120 120">
          {children}
        </svg>
        <Texto size={38}>{nombre}</Texto>
        <Check p={p} size={50} />
      </Caja>
    </div>
  );
};

// B14b · llena datos fiscales (enmascarados) y solicita la factura
export const Formulario: React.FC<{ boton: number }> = ({ boton }) => {
  const a = useSp(0.05);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const campos = ["RFC", "Razón social", "Código postal", "Correo"];
  const clic = useSp(boton, "golpe");
  return (
    <Caja w={900} h={400} style={{ opacity: a, padding: "28px 40px", transform: `scale(${lerp(a, 0.9, 1)})` }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 30, rowGap: 18 }}>
        {campos.map((c, i) => {
          const n = Math.floor(interpolate(frame, [fps * (0.2 + i * 0.35), fps * (0.6 + i * 0.35)], [0, 9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
          return (
            <div key={c}>
              <Texto size={26} peso={600} c={color.gris}>
                {c}
              </Texto>
              <div style={{ height: 62, border: card.border, borderRadius: 14, marginTop: 8, display: "flex", alignItems: "center", padding: "0 18px", fontFamily: font.texto, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: neg }}>
                {"•".repeat(n)}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 28 }}>
        <div style={{ background: color.naranja, color: color.blanco, fontFamily: font.texto, fontWeight: 700, fontSize: 34, padding: "14px 34px", borderRadius: 999, border: card.border, transform: `scale(${1 - 0.08 * Math.sin(Math.min(1, clic) * Math.PI)})` }}>
          Solicitar factura
        </div>
        <div style={{ opacity: clic }}>
          <Check p={clic} size={60} />
        </div>
      </div>
    </Caja>
  );
};

// B16 · la factura llega al correo (Gmail) y se guarda en Drive (logos oficiales)
export const CorreoDrive: React.FC<{ aDrive: number }> = ({ aDrive }) => {
  const a = useSp(0.05);
  const v1 = useSp(0.3);
  const v2 = useSp(aDrive);
  const x = lerp(v1, 0, 230) + lerp(v2, 0, 300);
  return (
    <div style={{ position: "relative", width: 960, height: 400 }}>
      <div style={{ position: "absolute", left: 300, top: 40, opacity: a }}>
        <Caja w={250} h={250} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile("reels/facturas-grok-bot/logos/gmail.png")} style={{ width: 160 }} />
        </Caja>
        <Texto size={34} style={{ textAlign: "center", marginTop: 14 }}>Correo</Texto>
      </div>
      <div style={{ position: "absolute", left: 640, top: 40, opacity: a }}>
        <Caja w={250} h={250} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile("reels/facturas-grok-bot/logos/drive.png")} style={{ width: 160 }} />
        </Caja>
        <Texto size={34} style={{ textAlign: "center", marginTop: 14 }}>Carpeta “Facturas”</Texto>
      </div>
      <div style={{ position: "absolute", left: 60 + x, top: 60 + Math.sin(v1 * Math.PI) * -40 + Math.sin(v2 * Math.PI) * -40, transform: `scale(${lerp(v1, 1, 0.8)})` }}>
        <Pdf w={170} />
      </div>
    </div>
  );
};

// Pruébalo tú mismo
export const Pruebalo: React.FC = () => {
  const a = useSp(0.05, "golpe");
  const b = useSp(0.5);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
      <Img src={staticFile("reels/facturas-grok-bot/logos/grokbot.png")} style={{ width: 230, height: 230, borderRadius: 52, border: card.border, opacity: b }} />
      <div style={{ opacity: a, transform: `scale(${lerp(a, 1.3, 1)})`, transformOrigin: "left center" }}>
        <Texto size={88} titulo>Pruébalo</Texto>
        <Texto size={88} titulo c={color.naranja}>tú mismo</Texto>
      </div>
    </div>
  );
};

// B17 · pregunta final con ícono de comentario naranja
export const Comentario: React.FC<{ size?: number }> = ({ size = 160 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M14 18 H86 Q92 18 92 24 V66 Q92 72 86 72 H44 L24 88 V72 H14 Q8 72 8 66 V24 Q8 18 14 18 Z" fill={color.naranja} stroke={neg} strokeWidth={4} strokeLinejoin="round" />
    <circle cx="32" cy="45" r="5" fill={color.blanco} />
    <circle cx="50" cy="45" r="5" fill={color.blanco} />
    <circle cx="68" cy="45" r="5" fill={color.blanco} />
  </svg>
);

export const Pregunta: React.FC<{ grande?: boolean }> = ({ grande }) => {
  const a = useSp(0.05, "golpe");
  const b = useSp(0.35);
  return (
    <div style={{ display: "flex", flexDirection: grande ? "column" : "row", alignItems: "center", gap: grande ? 50 : 36, textAlign: grande ? "center" : "left" }}>
      <div style={{ opacity: a, transform: `scale(${lerp(a, 0.4, 1)}) rotate(${lerp(a, -12, 0)}deg)` }}>
        <Comentario size={grande ? 260 : 170} />
      </div>
      <div style={{ opacity: b, transform: `translateY(${lerp(b, 30, 0)}px)` }}>
        <Texto size={grande ? 104 : 70} titulo style={{ maxWidth: grande ? 920 : 700 }}>
          ¿Qué tickets facturarías primero?
        </Texto>
        <Texto size={grande ? 52 : 38} peso={600} c={color.gris} style={{ marginTop: 22 }}>
          Cuéntame en los comentarios
        </Texto>
      </div>
    </div>
  );
};
