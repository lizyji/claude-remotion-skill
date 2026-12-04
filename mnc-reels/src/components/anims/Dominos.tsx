// Animaciones del reel "Domino's revisa cada pizza con IA".
// Pizzas DIBUJADAS planas (nada generado con IA), solo colores de la marca MNC.
// El recuadro de cámara es el elemento que se repite: pizza → cotización → pedido → factura.
import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../theme";
import { Check, Pildora, Tarjeta } from "../Base";

const { color, font } = theme;
export type AnimProps = { dur: number; marcas: number[] }; // marcas en cuadros relativos al inicio del clip

const useS = (desde: number, preset: keyof typeof theme.spring = "suave") => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - desde, fps, config: theme.spring[preset] });
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

// ---------- piezas ----------

// Ingredientes: [ángulo°, radio, tipo] (tipo 0 = rodaja negra, 1 = queso blanco)
const INGR: [number, number, number][] = [
  [10, 50, 0], [70, 30, 1], [120, 55, 0], [175, 28, 0], [215, 52, 1],
  [260, 40, 0], [300, 56, 1], [340, 26, 1], [40, 12, 0], [150, 58, 1], [235, 18, 1], [95, 60, 0],
];

// Pizza plana. amontona: 0→1 lleva todo hacia la izquierda · mitad: 0→1 desaparece la mitad derecha
// chueca: 0→1 deforma y gira
export const Pizza: React.FC<{ size?: number; amontona?: number; mitad?: number; chueca?: number }> = ({
  size = 420,
  amontona = 0,
  mitad = 0,
  chueca = 0,
}) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ overflow: "visible" }}>
    <g transform={`rotate(${-14 * chueca}) scale(${1 + 0.1 * chueca} ${1 - 0.14 * chueca})`}>
      <circle r={92} fill={color.blanco} stroke={color.negro} strokeWidth={5} />
      <circle r={76} fill={color.naranja} stroke={color.negro} strokeWidth={3} />
      {[0, 45, 90, 135].map((a) => (
        <line key={a} x1={-76 * Math.cos((a * Math.PI) / 180)} y1={-76 * Math.sin((a * Math.PI) / 180)} x2={76 * Math.cos((a * Math.PI) / 180)} y2={76 * Math.sin((a * Math.PI) / 180)} stroke={color.negro} strokeWidth={1.6} opacity={0.35} />
      ))}
      {INGR.map(([ang, r, tipo], i) => {
        const x0 = r * Math.cos((ang * Math.PI) / 180);
        const y0 = r * Math.sin((ang * Math.PI) / 180);
        // amontonados en el lado izquierdo
        const x1 = -48 + (x0 / 4) - (i % 3) * 6;
        const y1 = y0 * 0.75;
        const x = lerp(amontona, x0, x1);
        const y = lerp(amontona, y0, y1);
        const fuera = x0 > 0 && i % 2 === 0 ? mitad : 0;
        return tipo === 0 ? (
          <circle key={i} cx={x} cy={y} r={11 * (1 - fuera)} fill={color.negro} stroke={color.blanco} strokeWidth={2} />
        ) : (
          <circle key={i} cx={x} cy={y} r={9 * (1 - fuera)} fill={color.blanco} stroke={color.negro} strokeWidth={2.4} />
        );
      })}
    </g>
  </svg>
);

// Recuadro de cámara: 4 esquinas naranjas + línea de escaneo + píldora "IA"
export const Camara: React.FC<{ w: number; h: number; p?: number; escaneo?: boolean; etiqueta?: string; children?: React.ReactNode; estado?: "ok" | "mal" | null }> = ({
  w,
  h,
  p = 1,
  escaneo = true,
  etiqueta = "Cámara con IA",
  children,
  estado = null,
}) => {
  const frame = useCurrentFrame();
  const L = 70;
  const s = lerp(p, 1.35, 1);
  const y = ((frame % 40) / 40) * h;
  const c = estado === "mal" ? color.negro : color.naranja;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: p, transform: `scale(${s})` }}>
        {[
          [0, 0, 1, 1],
          [w, 0, -1, 1],
          [0, h, 1, -1],
          [w, h, -1, -1],
        ].map(([x, yy, dx, dy], i) => (
          <path key={i} d={`M ${x} ${yy + dy * L} L ${x} ${yy} L ${x + dx * L} ${yy}`} fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {escaneo ? <line x1={14} x2={w - 14} y1={y} y2={y} stroke={color.naranja} strokeWidth={5} opacity={0.85} /> : null}
      </svg>
      {etiqueta ? (
        <div style={{ position: "absolute", top: -34, left: "50%", transform: `translateX(-50%) scale(${p})`, whiteSpace: "nowrap" }}>
          <Pildora tono="negro" style={{ fontSize: 30, padding: "8px 24px" }}>
            <span style={{ display: "inline-block", width: 16, height: 16, borderRadius: 99, background: color.naranja, marginRight: 12, opacity: frame % 30 < 18 ? 1 : 0.25 }} />
            {etiqueta}
          </Pildora>
        </div>
      ) : null}
    </div>
  );
};

const Tache: React.FC<{ size?: number; p?: number }> = ({ size = 64, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 52 52" style={{ flexShrink: 0, transform: `scale(${p})` }}>
    <circle cx="26" cy="26" r="24" fill={color.negro} stroke={color.negro} strokeWidth="2.5" />
    <path d="M17 17 L35 35 M35 17 L17 35" stroke={color.blanco} strokeWidth="5" strokeLinecap="round" />
  </svg>
);

const Titulo: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 64, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: color.negro, textAlign: "center", ...style }}>{children}</div>
);

// ---------- clips ----------

// B1 · pizza dentro del recuadro de cámara. marcas: [IA]
const B1PizzaCamara: React.FC<AnimProps> = ({ marcas }) => {
  const pz = useS(0, "golpe");
  const cam = useS(10);
  const ia = useS(marcas[0] ?? 30, "golpe");
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
      <Camara w={520} h={520} p={cam} etiqueta={ia > 0.05 ? "Cámara con IA" : ""}>
        <div style={{ transform: `scale(${pz}) rotate(${frame * 0.4}deg)` }}>
          <Pizza size={430} />
        </div>
      </Camara>
    </div>
  );
};

// B2 · la pizza mal hecha. marcas: [queso, mitad, chueca]
const B2PizzaMal: React.FC<AnimProps> = ({ marcas }) => {
  const [mq = 10, mm = 40, mc = 70] = marcas;
  const pz = useS(0, "golpe");
  const q = useS(mq);
  const m = useS(mm);
  const c = useS(mc, "golpe");
  const etiquetas = ["Todo el queso de un lado", "Sin la mitad de ingredientes", "Chueca"];
  const idx = c > 0.5 ? 2 : m > 0.5 ? 1 : q > 0.3 ? 0 : -1;
  const pe = useS([mq, mm, mc][Math.max(0, idx)], "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
      <div style={{ transform: `scale(${pz})` }}>
        <Pizza size={440} amontona={q} mitad={m} chueca={c} />
      </div>
      <div style={{ height: 80, transform: `scale(${idx < 0 ? 0 : pe})` }}>
        {idx >= 0 ? <Pildora tono={idx === 2 ? "naranja" : "negro"} style={{ fontSize: 44, padding: "14px 36px" }}>{etiquetas[idx]}</Pildora> : null}
      </div>
    </div>
  );
};

// Carita molesta (líneas negras, plana)
const Cara: React.FC<{ enojo: number; size?: number }> = ({ enojo, size = 360 }) => (
  <svg width={size} height={size} viewBox="-100 -100 200 200">
    <circle r={92} fill={color.blanco} stroke={color.negro} strokeWidth={6} />
    <line x1={-58} y1={-48 + 8 * enojo} x2={-18} y2={-38 - 14 * enojo} stroke={color.negro} strokeWidth={9} strokeLinecap="round" />
    <line x1={58} y1={-48 + 8 * enojo} x2={18} y2={-38 - 14 * enojo} stroke={color.negro} strokeWidth={9} strokeLinecap="round" />
    <circle cx={-36} cy={-12} r={10} fill={color.negro} />
    <circle cx={36} cy={-12} r={10} fill={color.negro} />
    <path d={`M -40 ${48} Q 0 ${48 - 34 * enojo} 40 ${48}`} fill="none" stroke={color.negro} strokeWidth={9} strokeLinecap="round" />
    <path d="M 62 -70 l 10 -16 M 74 -62 l 16 -8 M 78 -48 l 16 2" stroke={color.naranja} strokeWidth={7} strokeLinecap="round" opacity={enojo} />
  </svg>
);

const Reloj: React.FC<{ size?: number }> = ({ size = 300 }) => {
  const frame = useCurrentFrame();
  const a = frame * 9;
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200">
      <circle r={88} fill={color.blanco} stroke={color.negro} strokeWidth={7} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-72} x2={0} y2={-62} stroke={color.negro} strokeWidth={5} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-44} stroke={color.negro} strokeWidth={9} strokeLinecap="round" transform={`rotate(${a / 12})`} />
      <line x1={0} y1={0} x2={0} y2={-64} stroke={color.naranja} strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />
      <circle r={8} fill={color.negro} />
    </svg>
  );
};

// B3 · cara molesta + reloj "Ya es tarde". marcas: [tarde, cliente]
const B3Tarde: React.FC<AnimProps> = ({ marcas }) => {
  const [mt = 15, mc = 45] = marcas;
  const frame = useCurrentFrame();
  const r = useS(0, "golpe");
  const t = useS(mt, "golpe");
  const c = useS(mc, "golpe");
  const sacude = c > 0.2 && c < 1.05 ? Math.sin(frame * 2.2) * 6 * (1 - Math.min(1, (frame - mc) / 20)) : 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
        <div style={{ transform: `scale(${r})` }}>
          <Reloj size={280} />
        </div>
        <div style={{ transform: `scale(${r}) translateX(${sacude}px)` }}>
          <Cara enojo={Math.min(1, 0.25 + c)} size={320} />
        </div>
      </div>
      <div style={{ transform: `scale(${t})` }}>
        <Pildora style={{ fontSize: 64, padding: "16px 48px", fontFamily: font.titulo, fontWeight: 700 }}>Ya es tarde</Pildora>
      </div>
    </div>
  );
};

// B5 · lista de revisión sobre la pizza (✔ ✖ ✔) → contra el ideal → "Se rehace".
// marcas: [ingredientes, repartidos, tamaño, ideal, rehace]
const B5Revision: React.FC<AnimProps> = ({ marcas }) => {
  const [mi = 10, mr = 40, mt = 70, mid = 100, mre = 160] = marcas;
  const cam = useS(0);
  const items: [string, boolean, number][] = [
    ["Ingredientes", true, mi],
    ["Reparto", false, mr],
    ["Tamaño", true, mt],
  ];
  const ideal = useS(mid);
  const re = useS(mre, "golpe");
  const frame = useCurrentFrame();
  const mal = 1 - re; // la pizza se rehace: de amontonada a bien repartida
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
      <div style={{ position: "relative" }}>
        <Camara w={430} h={430} p={cam} etiqueta="Revisión con IA" estado={null}>
          <div style={{ transform: `rotate(${re > 0.5 ? (frame - mre) * 1.2 : 0}deg)` }}>
            <Pizza size={360} amontona={0.75 * mal} />
          </div>
        </Camara>
        {/* el ideal: misma pizza en miniatura */}
        <div style={{ position: "absolute", right: -30, bottom: -30, opacity: ideal * (1 - re), transform: `scale(${ideal})` }}>
          <Tarjeta style={{ padding: "12px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <Pizza size={120} />
            <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 24, color: color.negro }}>Así debería verse</span>
          </Tarjeta>
        </div>
      </div>
      <Tarjeta style={{ width: 440, padding: "30px 30px" }}>
        {items.map(([txt, ok, m], i) => {
          const p = useS(m, "golpe");
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, margin: "16px 0", opacity: Math.min(1, p * 1.4), transform: `translateX(${lerp(p, 30, 0)}px)` }}>
              {ok || re > 0.5 ? <Check p={p} size={62} /> : <Tache p={p} size={62} />}
              <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 42, color: color.negro }}>{txt}</span>
            </div>
          );
        })}
        <div style={{ marginTop: 18, height: 70, display: "flex", justifyContent: "center", transform: `scale(${re})` }}>
          <Pildora style={{ fontSize: 44, padding: "12px 34px", fontFamily: font.titulo, fontWeight: 700 }}>Se rehace</Pildora>
        </div>
      </Tarjeta>
    </div>
  );
};

// B6 · celular recibiendo la foto de su pizza. marcas: [foto]
const B6Celular: React.FC<AnimProps> = ({ marcas }) => {
  const [mf = 25] = marcas;
  const tel = useS(4);
  const n = useS(mf, "golpe");
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: 960, height: 600 }}>
      {/* foto real de una pizza de Domino's (Gpkp, Wikimedia Commons, CC BY-SA 4.0) */}
      <div style={{ position: "absolute", left: 0, top: 30, width: 700, height: 540, borderRadius: theme.card.radius, border: theme.card.border, overflow: "hidden" }}>
        <Img src={staticFile("reels/dominos/dom_pizza_real.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%", transform: `scale(${1 + frame * 0.0012})` }} />
      </div>
    <div style={{ position: "absolute", right: 0, top: 0, transform: `translateY(${lerp(tel, 200, 0)}px)`, opacity: tel }}>
      <div style={{ width: 360, height: 600, background: color.negro, borderRadius: 56, padding: 16, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", background: color.verde, borderRadius: 42, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 110, height: 28, background: color.negro, borderRadius: 99, marginTop: 14 }} />
          <div style={{ marginTop: 40, width: 300, transform: `translateY(${lerp(n, -260, 0)}px)`, opacity: n }}>
            <div style={{ background: color.blanco, border: theme.card.border, borderRadius: 24, padding: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 26, color: color.negro, alignSelf: "flex-start" }}>Así salió tu pizza</div>
              <div style={{ width: 260, height: 230, background: color.verde, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Pizza size={200} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, alignSelf: "flex-start" }}>
                <Check size={34} p={n} />
                <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 24, color: color.gris }}>Revisada antes de salir</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
};

// B8 · "Fíjate más" tachado → "Un revisor antes de la puerta". marcas: [tacha, revisor, puerta]
const B8Tachado: React.FC<AnimProps> = ({ marcas }) => {
  const [mt = 15, mr = 40, mp = 80] = marcas;
  const a = useS(0, "golpe");
  const t = useS(mt);
  const r = useS(mr, "golpe");
  const p = useS(mp, "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
      <div style={{ position: "relative", transform: `scale(${a * lerp(r, 1, 0.78)})`, opacity: lerp(r, 1, 0.55) }}>
        <Titulo size={104} style={{ color: color.gris }}>“Fíjate más”</Titulo>
        <div style={{ position: "absolute", left: -20, right: -20, top: "52%", height: 14, background: color.naranja, borderRadius: 8, transform: `scaleX(${t})`, transformOrigin: "left" }} />
      </div>
      <div style={{ transform: `scale(${r})`, opacity: Math.min(1, r * 1.3) }}>
        <Tarjeta style={{ display: "flex", alignItems: "center", gap: 34, padding: "34px 44px" }}>
          {/* puerta con el recuadro de cámara */}
          <div style={{ position: "relative", width: 150, height: 210, flexShrink: 0 }}>
            <svg width={150} height={210} viewBox="0 0 150 210">
              <rect x={22} y={18} width={106} height={180} rx={6} fill={color.verde} stroke={color.negro} strokeWidth={6} />
              <circle cx={108} cy={112} r={7} fill={color.negro} />
              {[
                [6, 6, 1, 1],
                [144, 6, -1, 1],
                [6, 204, 1, -1],
                [144, 204, -1, -1],
              ].map(([x, y, dx, dy], i) => (
                <path key={i} d={`M ${x} ${y + dy * 30} L ${x} ${y} L ${x + dx * 30} ${y}`} fill="none" stroke={color.naranja} strokeWidth={8} strokeLinecap="round" opacity={p} />
              ))}
            </svg>
          </div>
          <div>
            <Titulo size={66} style={{ textAlign: "left" }}>
              Un revisor
              <br />
              <span style={{ color: color.naranja }}>antes de la puerta</span>
            </Titulo>
            <div style={{ marginTop: 14, transform: `scale(${p})`, transformOrigin: "left" }}>
              <Pildora tono="negro" style={{ fontSize: 30 }}>Nunca se cansa</Pildora>
            </div>
          </div>
        </Tarjeta>
      </div>
    </div>
  );
};

// Documento genérico del negocio (sin marcas) con su error marcado
const Doc: React.FC<{ titulo: string; lineas: [string, string][]; error: number; errorTxt: string }> = ({ titulo, lineas, error, errorTxt }) => (
  <div style={{ width: 330, background: color.blanco, border: theme.card.border, borderRadius: 22, padding: "22px 24px", boxSizing: "border-box", position: "relative" }}>
    <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 34, color: color.negro, marginBottom: 12 }}>{titulo}</div>
    {lineas.map(([k, v], i) => (
      <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: font.texto, fontSize: 22, color: color.gris, padding: "6px 0", borderBottom: `2px solid ${color.verde}` }}>
        <span>{k}</span>
        <span style={{ fontWeight: 600, color: i === lineas.length - 1 ? color.negro : color.gris, background: i === lineas.length - 1 && error > 0.5 ? color.naranja : "transparent", borderRadius: 6, padding: "0 6px" }}>{v}</span>
      </div>
    ))}
    <div style={{ position: "absolute", right: -24, top: -24, transform: `scale(${error})` }}>
      <Tache size={64} />
    </div>
    <div style={{ marginTop: 14, transform: `scale(${error})`, transformOrigin: "left" }}>
      <Pildora style={{ fontSize: 24, padding: "6px 18px" }}>{errorTxt}</Pildora>
    </div>
  </div>
);

// B9 · cotización, pedido y factura pasando por el mismo recuadro. marcas: [cotización, pedido, factura]
const B9Documentos: React.FC<AnimProps> = ({ dur, marcas }) => {
  const frame = useCurrentFrame();
  const [mc = 0, mp = 45, mf = 90] = marcas;
  const cam = useS(0);
  const docs = [
    { m: mc, el: (e: number) => <Doc titulo="Cotización" lineas={[["Cliente", "Ferretería Ruiz"], ["Cantidad", "40 pzas"], ["Precio", "$1,250"], ["Total", "$5,000"]]} error={e} errorTxt="Precio mal" /> },
    { m: mp, el: (e: number) => <Doc titulo="Pedido" lineas={[["Artículos", "5"], ["Empacados", "3"], ["Envío", "Hoy"], ["Estado", "3 de 5"]]} error={e} errorTxt="Incompleto" /> },
    { m: mf, el: (e: number) => <Doc titulo="Factura" lineas={[["Cliente", "Grupo Lara"], ["Importe", "$8,400"], ["Uso", "G03"], ["RFC", "GLA0101XX"]]} error={e} errorTxt="RFC equivocado" /> },
  ];
  return (
    <div style={{ position: "relative", width: 960, height: 560, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Camara w={420} h={520} p={cam} etiqueta="Revisión con IA" />
      {docs.map((d, i) => {
        const fin = i < 2 ? docs[i + 1].m : dur;
        const ent = spring({ frame: frame - d.m, fps: 30, config: theme.spring.suave });
        const sal = interpolate(frame, [fin - 8, fin + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
        const err = spring({ frame: frame - d.m - 12, fps: 30, config: theme.spring.golpe });
        if (frame < d.m - 2 || (i < 2 && frame > fin + 6)) return null;
        const x = lerp(ent, -700, 0) + lerp(sal, 0, 700);
        return (
          <div key={i} style={{ position: "absolute", transform: `translateX(${x}px) rotate(${lerp(ent, -6, 0)}deg)` }}>
            {d.el(err)}
          </div>
        );
      })}
    </div>
  );
};

// B10 (plan B, falta la grabación de Claude) · lo mismo, ahora revisado: ✔ ✔ ✔. marcas: [1, 2, 3]
const B10Revisado: React.FC<AnimProps> = ({ marcas }) => {
  const [m1 = 8, m2 = 22, m3 = 36] = marcas;
  const cam = useS(0);
  const items: [string, number][] = [
    ["Cotización", m1],
    ["Pedido", m2],
    ["Factura", m3],
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <Titulo size={60}>
        Sube tu estándar de <span style={{ color: color.naranja }}>calidad</span>
      </Titulo>
      <Camara w={760} h={300} p={cam} etiqueta="Revisión con IA" escaneo={false}>
        <div style={{ display: "flex", gap: 30 }}>
          {items.map(([t, m], i) => {
            const p = useS(m, "golpe");
            return (
              <div key={i} style={{ transform: `scale(${lerp(Math.min(1, p), 0.6, 1)})`, opacity: Math.min(1, p * 1.5) }}>
                <Tarjeta style={{ padding: "24px 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: 210 }}>
                  <Check size={70} p={p} />
                  <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 32, color: color.negro }}>{t}</span>
                </Tarjeta>
              </div>
            );
          })}
        </div>
      </Camara>
    </div>
  );
};

// B11 · "Revisa antes de que salga". marcas: [esfuerzo]
const B11Revisa: React.FC<AnimProps> = ({ marcas }) => {
  const [me = 30] = marcas;
  const a = useS(0, "golpe");
  const b = useS(6, "golpe");
  const e = useS(me, "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
      <Titulo size={96} style={{ transform: `scale(${a})` }}>Revisa</Titulo>
      <Titulo size={96} style={{ color: color.naranja, transform: `scale(${lerp(b, 1.5, 1)})`, opacity: Math.min(1, b * 1.5) }}>
        antes de que salga
      </Titulo>
      <div style={{ transform: `scale(${e})` }}>
        <Pildora tono="negro" style={{ fontSize: 44, padding: "12px 36px" }}>Sin mucho esfuerzo</Pildora>
      </div>
    </div>
  );
};

export const DOMINOS: Record<string, React.FC<AnimProps>> = {
  B1PizzaCamara,
  B2PizzaMal,
  B3Tarde,
  B5Revision,
  B6Celular,
  B8Tachado,
  B9Documentos,
  B10Revisado,
  B11Revisa,
};
