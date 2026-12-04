// Animaciones genéricas en dibujo plano (colores MNC, sin degradados) para el panel de B-roll.
// Todos los tiempos que llegan en el B-roll son ABSOLUTOS (segundos del reel recortado);
// aquí se convierten a relativos al inicio del clip (frame 0 = b.start).
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Check, ConIA, Pildora, Tarjeta } from "./Base";

const { color, font } = theme;

// Progreso 0→1 de un resorte que arranca en el segundo absoluto `en`
const useResorte = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (en: number | undefined, preset: keyof typeof theme.spring = "suave") =>
    en === undefined ? 0 : spring({ frame: frame - Math.round((en - start) * fps), fps, config: theme.spring[preset] });
};
const useT = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return start + frame / fps;
};

// ───────────────────────────── Switch ON → OFF ─────────────────────────────
export const Switch: React.FC<{ start: number; titulo: string; logo?: string; apagar: number; pildora?: string; pildoraEn?: number }> = ({
  start,
  titulo,
  logo,
  apagar,
  pildora,
  pildoraEn,
}) => {
  const r = useResorte(start);
  const off = r(apagar, "golpe");
  const pp = r(pildoraEn, "golpe");
  const encendido = 1 - Math.min(1, off);
  const knobX = interpolate(off, [0, 1], [190, 0]);
  const track = off > 0.5 ? color.gris : color.naranja;
  const sacude = off > 0 && off < 1.05 ? Math.sin(off * Math.PI * 3) * 6 * (1 - Math.min(1, off)) : 0;
  return (
    <Tarjeta style={{ width: 920, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, padding: "46px 40px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {logo ? <Img src={staticFile(logo)} style={{ width: 86, height: 86 }} /> : null}
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: color.negro }}>
          <ConIA texto={titulo} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 40, transform: `translateX(${sacude}px)` }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, color: color.gris, opacity: 0.35 + 0.65 * Math.min(1, off) }}>OFF</div>
        <div style={{ width: 380, height: 190, borderRadius: 999, background: track, border: theme.card.border, position: "relative", boxSizing: "border-box" }}>
          <div
            style={{
              position: "absolute",
              top: 12,
              left: 12 + knobX,
              width: 160,
              height: 160,
              borderRadius: 999,
              background: color.blanco,
              border: theme.card.border,
              boxSizing: "border-box",
            }}
          />
        </div>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, color: color.naranja, opacity: 0.35 + 0.65 * encendido }}>ON</div>
      </div>
      {pildora ? (
        <div style={{ height: 96, display: "flex", alignItems: "center" }}>
          <Pildora tono="negro" style={{ fontSize: 58, padding: "14px 44px", fontFamily: font.titulo, fontWeight: 700, transform: `scale(${interpolate(pp, [0, 1], [1.8, 1])})`, opacity: Math.min(1, pp * 1.6) }}>
            <span style={{ color: color.naranja }}>{pildora.split(" ")[0]}</span> {pildora.split(" ").slice(1).join(" ")}
          </Pildora>
        </div>
      ) : null}
    </Tarjeta>
  );
};

// ───────────────────────────── Anaquel + tablet ─────────────────────────────
type Modo = "contando" | "mal" | "reacomodar";
export type AnaquelProps = {
  start: number;
  end: number;
  modo: Modo;
  t?: Record<string, number>; // tiempos absolutos de cada evento (ver abajo)
};

const Carton: React.FC<{ x: number; base: number; o: number; s: number }> = ({ x, base, o, s }) => (
  <g opacity={o} transform={`translate(${x + 33} ${base}) scale(${s}) translate(${-33} 0)`}>
    <polygon points="0,-104 10,-128 56,-128 66,-104" fill={color.blanco} stroke={color.negro} strokeWidth={3} strokeLinejoin="round" />
    <rect x={0} y={-104} width={66} height={104} fill={color.blanco} stroke={color.negro} strokeWidth={3} />
    <rect x={0} y={-70} width={66} height={28} fill={color.naranja} stroke={color.negro} strokeWidth={3} />
    <rect x={24} y={-136} width={18} height={10} fill={color.negro} />
  </g>
);
// fantasma: "la IA no la ve" → solo contorno gris punteado (sin transparencias que tiñan el naranja)
const Botella: React.FC<{ x: number; base: number; o: number; s: number; fantasma?: boolean }> = ({ x, base, o, s, fantasma }) => {
  const st = fantasma ? { stroke: color.gris, strokeWidth: 3, strokeDasharray: "7 6" } : { stroke: color.negro, strokeWidth: 3 };
  const relleno = fantasma ? color.blanco : color.gris;
  return (
    <g opacity={o} transform={`translate(${x + 22} ${base}) scale(${s}) translate(${-22} 0)`}>
      <rect x={16} y={-146} width={12} height={22} fill={fantasma ? color.blanco : color.negro} {...(fantasma ? st : {})} />
      <rect x={10} y={-126} width={24} height={18} rx={4} fill={relleno} {...st} />
      <rect x={0} y={-110} width={44} height={110} rx={10} fill={relleno} {...st} />
      <rect x={0} y={-80} width={44} height={36} fill={fantasma ? color.blanco : color.naranja} {...st} />
    </g>
  );
};
const Caja: React.FC<{ x: number; base: number; o: number; s: number }> = ({ x, base, o, s }) => (
  <g opacity={o} transform={`translate(${x + 40} ${base}) scale(${s}) translate(${-40} 0)`}>
    <rect x={0} y={-84} width={80} height={84} fill={color.verde} stroke={color.negro} strokeWidth={3} />
    <rect x={32} y={-84} width={16} height={30} fill={color.blanco} stroke={color.negro} strokeWidth={3} />
  </g>
);
const Badge: React.FC<{ x: number; y: number; txt: string; p: number; tono?: "naranja" | "negro"; sacude?: number }> = ({ x, y, txt, p, tono = "negro", sacude = 0 }) => (
  <g transform={`translate(${x + sacude} ${y}) scale(${p})`} opacity={Math.min(1, p * 1.5)}>
    <rect x={-58} y={-34} width={116} height={68} rx={34} fill={tono === "naranja" ? color.naranja : color.negro} />
    <text x={0} y={14} textAnchor="middle" fontFamily="Readex Pro" fontWeight={700} fontSize={42} fill={color.blanco}>
      {txt}
    </text>
  </g>
);

export const Anaquel: React.FC<AnaquelProps> = ({ start, end, modo, t = {} }) => {
  const r = useResorte(start);
  const now = useT(start);
  const frame = useCurrentFrame();
  const at = (k: string, d = start) => t[k] ?? d;

  // Reales: 3 leches, 3 cajas, 8 jarabes
  const yaHay = modo !== "contando";
  const pLeche = yaHay ? 1 : r(at("leche"));
  const pJarabe = yaHay ? 1 : r(at("jarabes"));
  const pCaja = yaHay ? 1 : r(at("bodega"));

  // Barrido del escaneo (solo "contando")
  const scan = modo === "contando" ? interpolate(now, [at("escaneo"), at("escaneo") + 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const scanX = 20 + scan * 580;
  const visto = (x: number) => (modo === "contando" ? (scanX > x ? 1 : 0) : 1);
  const pBadge = (x: number, k: number) =>
    modo === "contando" ? spring({ frame: frame - Math.round((at("escaneo") + ((x - 20) / 580) * 0.9 - start) * 30) - k, fps: 30, config: theme.spring.golpe }) * visto(x) : 1;

  // Números (mal: 12 donde hay 3 · 0 donde hay 8)
  const malLeche = modo === "mal" ? r(at("leche12"), "golpe") : 0;
  const malJarabe = modo === "mal" ? r(at("jarabes0"), "golpe") : 0;
  const nLeche = malLeche > 0.05 ? "12" : "3";
  const nJarabe = malJarabe > 0.05 ? "0" : "8";
  const sacudeL = malLeche > 0.05 ? Math.sin(frame * 1.7) * 5 * Math.max(0, 1 - (now - at("leche12")) / 0.6) : 0;
  const sacudeJ = malJarabe > 0.05 ? Math.sin(frame * 1.7) * 5 * Math.max(0, 1 - (now - at("jarabes0")) / 0.6) : 0;
  const fantasma = modo === "mal" && malJarabe > 0.3;

  // Reacomodar: leches ↔ cajas cambian de lugar, jarabes se aprietan
  const sw = modo === "reacomodar" ? Math.min(1, r(at("mueve1"))) : 0;
  const sw2 = modo === "reacomodar" ? Math.min(1, r(at("mueve2"))) : 0;
  const lecheX = (i: number) => interpolate(sw, [0, 1], [40 + i * 80, 320 + i * 90]);
  const cajaX = (i: number) => interpolate(sw, [0, 1], [310 + i * 100, 30 + i * 92]);
  const lift = (p: number) => -Math.sin(p * Math.PI) * 60;
  const botX = (i: number) => interpolate(sw2, [0, 1], [40 + i * 68, 90 + i * 58]);

  // Tablet (entra en "contando"; en "mal" sale cuando llegan las flechas)
  const pTab = modo === "contando" ? r(at("tablet")) : modo === "mal" ? 1 - Math.min(1, r(at("flecha1"))) : 1;
  const pAviso = r(at("aviso", end + 10), "golpe");
  const pF1 = modo === "mal" ? r(at("flecha1"), "golpe") : 0;
  const pF2 = modo === "mal" ? r(at("flecha2"), "golpe") : 0;
  const pRe = modo === "reacomodar" ? r(at("aviso"), "golpe") : 0;

  const filas: [string, string, boolean][] = [
    ["Leche", modo === "mal" ? nLeche : "3", modo === "mal" && malLeche > 0.05],
    ["Jarabes", modo === "mal" ? nJarabe : "8", modo === "mal" && malJarabe > 0.05],
    ["Cajas", "3", false],
  ];

  return (
    <Tarjeta style={{ width: 940, height: 600, padding: 0, position: "relative", overflow: "hidden" }}>
      <svg width={936} height={596} viewBox="0 0 936 596">
        {/* anaquel */}
        <rect x={14} y={40} width={8} height={500} fill={color.negro} />
        <rect x={598} y={40} width={8} height={500} fill={color.negro} />
        <rect x={14} y={262} width={592} height={10} fill={color.negro} />
        <rect x={14} y={530} width={592} height={10} fill={color.negro} />
        {/* fila 1: leches + cajas */}
        {[0, 1, 2].map((i) => (
          <Carton key={`l${i}`} x={lecheX(i)} base={262 + lift(sw) * (i % 2 ? 1 : 0.7)} o={Math.min(1, pLeche)} s={interpolate(pLeche, [0, 1], [0.4, 1])} />
        ))}
        {[0, 1, 2].map((i) => (
          <Caja key={`c${i}`} x={cajaX(i)} base={262 + lift(sw) * (i % 2 ? 0.7 : 1)} o={Math.min(1, pCaja)} s={interpolate(pCaja, [0, 1], [0.4, 1])} />
        ))}
        {/* fila 2: 8 jarabes */}
        {Array.from({ length: 8 }).map((_, i) => (
          <Botella key={`b${i}`} x={botX(i)} base={530 + lift(sw2) * (i % 2 ? 0.5 : 0.3)} o={Math.min(1, pJarabe)} s={interpolate(pJarabe, [0, 1], [0.4, 1])} fantasma={fantasma} />
        ))}
        {/* "no veía las botellas": ojo tachado */}
        {modo === "mal" && malJarabe > 0.05 ? (
          <g transform={`translate(300 430) scale(${Math.min(1, malJarabe)})`}>
            <ellipse cx={0} cy={0} rx={64} ry={38} fill={color.blanco} stroke={color.negro} strokeWidth={5} />
            <circle cx={0} cy={0} r={18} fill={color.negro} />
            <line x1={-70} y1={44} x2={70} y2={-44} stroke={color.naranja} strokeWidth={10} strokeLinecap="round" />
          </g>
        ) : null}
        {/* barrido del escaneo */}
        {modo === "contando" && scan > 0 && scan < 1 ? <rect x={scanX - 3} y={30} width={6} height={520} fill={color.naranja} /> : null}
        {/* números sobre cada producto (no en reacomodar) */}
        {modo !== "reacomodar" ? (
          <>
            <Badge x={145} y={90} txt={nLeche} p={Math.min(1.2, pBadge(145, 0)) * (modo === "mal" ? interpolate(malLeche, [0, 0.5, 1], [1, 1.25, 1]) : 1)} tono={modo === "mal" && malLeche > 0.05 ? "naranja" : "negro"} sacude={sacudeL} />
            <Badge x={450} y={130} txt="3" p={Math.min(1.2, pBadge(450, 2))} />
            <Badge x={300} y={330} txt={nJarabe} p={Math.min(1.2, pBadge(300, 1)) * (modo === "mal" ? interpolate(malJarabe, [0, 0.5, 1], [1, 1.25, 1]) : 1)} tono={modo === "mal" && malJarabe > 0.05 ? "naranja" : "negro"} sacude={sacudeJ} />
          </>
        ) : null}
        {/* flechas de reacomodo */}
        {modo === "reacomodar" && sw > 0.02 && sw < 0.98 ? (
          <path d="M120 150 C 200 60, 320 60, 400 150" fill="none" stroke={color.naranja} strokeWidth={8} strokeLinecap="round" strokeDasharray="8 16" />
        ) : null}

        {/* tablet */}
        <g opacity={Math.min(1, pTab)} transform={`translate(${interpolate(pTab, [0, 1], [260, 0])} 0)`}>
          <rect x={642} y={70} width={266} height={420} rx={30} fill={color.negro} />
          <rect x={658} y={96} width={234} height={368} rx={14} fill={color.blanco} />
          <text x={775} y={140} textAnchor="middle" fontFamily="Readex Pro" fontWeight={700} fontSize={30} fill={color.negro}>
            {modo === "reacomodar" ? "Aviso" : "Conteo IA"}
          </text>
          {modo === "reacomodar" ? (
            <g opacity={Math.min(1, pRe)} transform={`translate(775 290) scale(${interpolate(pRe, [0, 1], [0.6, 1])})`}>
              <polygon points="0,-78 70,44 -70,44" fill={color.naranja} stroke={color.negro} strokeWidth={4} strokeLinejoin="round" />
              <text x={0} y={28} textAnchor="middle" fontFamily="Readex Pro" fontWeight={700} fontSize={72} fill={color.blanco}>!</text>
              <text x={0} y={108} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={26} fill={color.negro}>Reacomoda</text>
              <text x={0} y={140} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={26} fill={color.negro}>la bodega</text>
            </g>
          ) : (
            filas.map(([k, v, malo], i) => (
              <g key={k} opacity={modo === "contando" ? Math.min(1, pBadge(i === 0 ? 145 : i === 1 ? 300 : 450, i)) : 1}>
                <text x={676} y={210 + i * 70} fontFamily="Poppins" fontWeight={600} fontSize={30} fill={color.gris}>{k}</text>
                <text x={874} y={210 + i * 70} textAnchor="end" fontFamily="Readex Pro" fontWeight={700} fontSize={36} fill={malo ? color.naranja : color.negro}>{v}</text>
              </g>
            ))
          )}
          {modo === "contando" ? (
            <g opacity={Math.min(1, pAviso)} transform={`translate(775 420) scale(${interpolate(pAviso, [0, 1], [0.5, 1])})`}>
              <rect x={-104} y={-30} width={208} height={60} rx={30} fill={color.naranja} />
              <text x={0} y={10} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={26} fill={color.blanco}>¡Pedir leche!</text>
            </g>
          ) : null}
        </g>

        {/* flechas pide de menos / pide de más */}
        {modo === "mal" ? (
          <>
            <g opacity={Math.min(1, pF1)} transform={`translate(${interpolate(pF1, [0, 1], [120, 0])} 0)`}>
              <rect x={632} y={48} width={290} height={220} rx={26} fill={color.blanco} stroke={color.negro} strokeWidth={3} />
              <path d="M690 92 L690 182 M664 156 L690 186 L716 156" fill="none" stroke={color.naranja} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
              <text x={730} y={130} fontFamily="Readex Pro" fontWeight={700} fontSize={34} fill={color.negro}>pide</text>
              <text x={730} y={172} fontFamily="Readex Pro" fontWeight={700} fontSize={34} fill={color.negro}>de menos</text>
              <text x={777} y={240} textAnchor="middle" fontFamily="Poppins" fontWeight={400} fontSize={22} fill={color.gris}>contó de más</text>
            </g>
            <g opacity={Math.min(1, pF2)} transform={`translate(${interpolate(pF2, [0, 1], [120, 0])} 0)`}>
              <rect x={632} y={308} width={290} height={220} rx={26} fill={color.blanco} stroke={color.negro} strokeWidth={3} />
              <path d="M690 446 L690 356 M664 382 L690 352 L716 382" fill="none" stroke={color.naranja} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
              <text x={730} y={390} fontFamily="Readex Pro" fontWeight={700} fontSize={34} fill={color.negro}>pide</text>
              <text x={730} y={432} fontFamily="Readex Pro" fontWeight={700} fontSize={34} fill={color.negro}>de más</text>
              <text x={777} y={500} textAnchor="middle" fontFamily="Poppins" fontWeight={400} fontSize={22} fill={color.gris}>contó de menos</text>
            </g>
          </>
        ) : null}
      </svg>
    </Tarjeta>
  );
};

// ───────────────────────────── Conteo a mano tachado ─────────────────────────────
export const AMano: React.FC<{ start: number; pildora?: string; titulo: string; tachar: number; etiqueta?: string; etiquetaEn?: number }> = ({
  start,
  pildora,
  titulo,
  tachar,
  etiqueta,
  etiquetaEn,
}) => {
  const r = useResorte(start);
  const x = r(tachar, "golpe");
  const e = r(etiquetaEn, "golpe");
  const now = useT(start);
  const lapiz = Math.sin((now - start) * 9) * 6;
  return (
    <Tarjeta style={{ width: 920, display: "flex", alignItems: "center", gap: 40, padding: "48px 48px" }}>
      <svg width={250} height={320} viewBox="0 0 250 320" style={{ flexShrink: 0 }}>
        <rect x={20} y={30} width={190} height={270} rx={18} fill={color.verde} stroke={color.negro} strokeWidth={4} />
        <rect x={70} y={14} width={90} height={36} rx={10} fill={color.negro} />
        <rect x={42} y={70} width={146} height={210} fill={color.blanco} stroke={color.negro} strokeWidth={3} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={56} y={92 + i * 36} width={18} height={18} fill="none" stroke={color.negro} strokeWidth={3} />
            <rect x={84} y={98 + i * 36} width={88 - (i % 2) * 24} height={7} rx={3} fill={color.gris} />
          </g>
        ))}
        <g transform={`translate(${170 + lapiz} ${210 + lapiz * 0.6}) rotate(35)`}>
          <rect x={-10} y={-80} width={20} height={80} fill={color.naranja} stroke={color.negro} strokeWidth={3} />
          <polygon points="-10,0 10,0 0,22" fill={color.blanco} stroke={color.negro} strokeWidth={3} strokeLinejoin="round" />
        </g>
        {x > 0.01 ? (
          <g strokeLinecap="round" stroke={color.naranja} strokeWidth={18}>
            <line x1={20} y1={40} x2={20 + 200 * Math.min(1, x)} y2={40 + 270 * Math.min(1, x)} />
            <line x1={220} y1={40} x2={220 - 200 * Math.min(1, Math.max(0, x * 1.4 - 0.4))} y2={40 + 270 * Math.min(1, Math.max(0, x * 1.4 - 0.4))} />
          </g>
        ) : null}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {pildora ? <Pildora tono="negro" style={{ alignSelf: "flex-start" }}>{pildora}</Pildora> : null}
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 66, lineHeight: 1.1, color: color.negro }}>{titulo}</div>
        {etiqueta ? (
          <Pildora style={{ alignSelf: "flex-start", opacity: Math.min(1, e), transform: `scale(${interpolate(e, [0, 1], [0.6, 1])})`, transformOrigin: "left center" }}>{etiqueta}</Pildora>
        ) : null}
      </div>
    </Tarjeta>
  );
};

// ───────────────────────────── Cita con autor ─────────────────────────────
export const CitaAutor: React.FC<{ start: number; texto: string; autor: string }> = ({ start, texto, autor }) => {
  const r = useResorte(start);
  const now = useT(start);
  const palabras = texto.split(" ");
  const dur = 2.1; // las palabras se escriben en ~2 s
  const pa = r(start + 0.4 + dur);
  return (
    <Tarjeta style={{ width: 920, padding: "40px 56px 48px", position: "relative" }}>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 200, lineHeight: 0.8, color: color.naranja, height: 110 }}>“</div>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, lineHeight: 1.15, color: color.negro }}>
        {palabras.map((w, i) => {
          const ti = start + 0.25 + (i / palabras.length) * dur;
          const o = interpolate(now, [ti, ti + 0.15], [0.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const esClave = /preciso/i.test(w) && i > palabras.length / 2;
          return (
            <span key={i} style={{ opacity: o, color: esClave ? color.naranja : color.negro }}>
              {w}{" "}
            </span>
          );
        })}
      </div>
      <div style={{ marginTop: 30, opacity: Math.min(1, pa), transform: `translateY(${interpolate(pa, [0, 1], [20, 0])}px)`, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 54, height: 6, background: color.negro, borderRadius: 3 }} />
        <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 36, color: color.gris }}>{autor}</span>
      </div>
    </Tarjeta>
  );
};

// ───────────────────────────── Línea de precisión que baja ─────────────────────────────
export const LineaBaja: React.FC<{ start: number; end: number; etiquetaY: string; etiquetaX: string; meta?: string; marcas?: { en: number; txt: string }[] }> = ({
  start,
  end,
  etiquetaY,
  etiquetaX,
  meta,
  marcas = [],
}) => {
  const r = useResorte(start);
  const now = useT(start);
  const W = 820, H = 380, X0 = 70, Y0 = 30;
  // forma: arranca a media altura ("no muy preciso") y baja poquito a poquito con pequeños altibajos
  const pts = Array.from({ length: 41 }).map((_, i) => {
    const u = i / 40;
    const y = 0.55 - 0.42 * Math.pow(u, 1.15) + 0.035 * Math.sin(u * 23) * (1 - u * 0.4);
    return [X0 + u * (W - 40), Y0 + (1 - y) * H] as [number, number];
  });
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const largo = 1100;
  const prog = interpolate(now, [start + 0.3, end - 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  const punta = pts[Math.min(40, Math.round(prog * 40))];
  return (
    <Tarjeta style={{ width: 940, height: 600, padding: "28px 30px", position: "relative" }}>
      <svg width={876} height={540} viewBox="0 0 900 540">
        <text x={30} y={Y0 + H / 2} transform={`rotate(-90 30 ${Y0 + H / 2})`} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={30} fill={color.negro}>{etiquetaY}</text>
        <line x1={X0} y1={Y0} x2={X0} y2={Y0 + H} stroke={color.negro} strokeWidth={5} />
        <line x1={X0} y1={Y0 + H} x2={X0 + W} y2={Y0 + H} stroke={color.negro} strokeWidth={5} />
        <text x={X0 + W / 2} y={Y0 + H + 50} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={30} fill={color.negro}>{etiquetaX}</text>
        {meta ? (
          <g opacity={Math.min(1, r(start + 0.1))}>
            <line x1={X0} y1={Y0 + 0.1 * H} x2={X0 + W - 20} y2={Y0 + 0.1 * H} stroke={color.gris} strokeWidth={4} strokeDasharray="14 12" />
            <text x={X0 + W - 24} y={Y0 + 0.1 * H - 14} textAnchor="end" fontFamily="Poppins" fontWeight={600} fontSize={26} fill={color.gris}>{meta}</text>
          </g>
        ) : null}
        <path d={d} fill="none" stroke={color.naranja} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - prog)} />
        {prog > 0 ? <circle cx={punta[0]} cy={punta[1]} r={14} fill={color.naranja} stroke={color.negro} strokeWidth={4} /> : null}
      </svg>
      {marcas.map((m, i) => {
        const p = r(m.en, "golpe");
        return (
          <div key={i} style={{ position: "absolute", right: 40, top: 112 + i * 86, opacity: Math.min(1, p), transform: `scale(${interpolate(p, [0, 1], [0.6, 1])})`, transformOrigin: "right center" }}>
            <Pildora tono={i === marcas.length - 1 ? "naranja" : "negro"}>{m.txt}</Pildora>
          </div>
        );
      })}
    </Tarjeta>
  );
};

// ───────────────────────────── Contraste: tachado → correcto ─────────────────────────────
export const Contraste: React.FC<{ start: number; pildora?: string; no: string; noEn: number; si: string; siEn: number }> = ({ start, pildora, no, noEn, si, siEn }) => {
  const r = useResorte(start);
  const now = useT(start);
  const pn = r(noEn);
  const tacha = interpolate(now, [noEn + 0.35, noEn + 0.65], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ps = r(siEn, "golpe");
  return (
    <Tarjeta style={{ width: 920, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, padding: "50px 40px" }}>
      {pildora ? <Pildora tono="negro">{pildora}</Pildora> : null}
      <div style={{ position: "relative", opacity: Math.min(1, pn) * interpolate(tacha, [0, 1], [1, 0.55]), transform: `translateY(${interpolate(pn, [0, 1], [30, 0])}px)` }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 84, color: color.gris }}>{no}</div>
        <div style={{ position: "absolute", left: -10, top: "52%", height: 12, width: `calc(${tacha * 100}% + 20px)`, background: color.naranja, borderRadius: 6 }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: Math.min(1, ps), transform: `scale(${interpolate(ps, [0, 1], [1.5, 1])})` }}>
        <Check size={92} p={Math.min(1, ps)} />
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 100, color: color.naranja }}>{si}</div>
      </div>
    </Tarjeta>
  );
};

// ───────────────────────────── Checklist que se palomea ─────────────────────────────
export const Checklist: React.FC<{ start: number; titulo: string; items: { txt: string; sub?: string; en: number; check: number }[] }> = ({ start, titulo, items }) => {
  const r = useResorte(start);
  return (
    <Tarjeta style={{ width: 920, padding: "40px 48px" }}>
      <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 52, lineHeight: 1.12, color: color.negro, marginBottom: 18 }}>
        <ConIA texto={titulo} />
      </div>
      {items.map((it, i) => {
        const pi = r(it.en);
        const pc = r(it.check, "golpe");
        const hecho = pc > 0.02;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 26,
              margin: "18px 0",
              opacity: Math.min(1, pi),
              transform: `translateX(${interpolate(pi, [0, 1], [40, 0])}px)`,
            }}
          >
            <div style={{ position: "relative", width: 78, height: 78, flexShrink: 0 }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 999, border: theme.card.border, background: color.blanco, boxSizing: "border-box" }} />
              {hecho ? (
                <div style={{ position: "absolute", inset: 0, transform: `scale(${interpolate(pc, [0, 1], [1.5, 1])})` }}>
                  <Check size={78} p={Math.min(1, pc)} />
                </div>
              ) : null}
            </div>
            <div>
              <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 54, color: hecho ? color.negro : color.gris }}>{it.txt}</div>
              {it.sub ? <div style={{ fontFamily: font.texto, fontWeight: 400, fontSize: 30, color: color.gris, marginTop: 2 }}>{it.sub}</div> : null}
            </div>
          </div>
        );
      })}
    </Tarjeta>
  );
};
