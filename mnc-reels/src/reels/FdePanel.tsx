// Panel superior (1080×600 = 2.5 de 8 pulgadas) del reel FDE. Tiempos: reels/fde/escenas.json (lo genera linea.py).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Check } from "../components/Base";
import data from "../../reels/fde/escenas.json";

const { color: c, font } = theme;
const S = "reels/fde/st/";
type Esc = { id: string; tipo: string; start: number; end: number; m?: number[]; src?: string; srcs?: string[]; txt?: string; titulo?: string; items?: string[]; foco?: string; final?: boolean };
export const FDE = data as unknown as { duracion: number; cierre: number; escenas: Esc[] };

const useP = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (seg: number, cfg: keyof typeof theme.spring = "suave") => spring({ frame: frame - Math.round(seg * fps), fps, config: theme.spring[cfg] });
};
const mix = (p: number, a: number, b: number) => a + (b - a) * p;
const pop = (p: number, y = 40): React.CSSProperties => ({ opacity: Math.min(1, p * 1.4), transform: `translateY(${mix(p, y, 0)}px) scale(${mix(p, 0.85, 1)})` });

const Rico: React.FC<{ t: string }> = ({ t }) => (
  <>{t.split("*").map((x, i) => <span key={i} style={i % 2 ? { color: c.naranja } : undefined}>{x}</span>)}</>
);
const T: React.FC<{ children: React.ReactNode; s?: number; style?: React.CSSProperties }> = ({ children, s = 72, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: s, lineHeight: 1.08, color: c.negro, letterSpacing: "-0.01em", ...style }}>{children}</div>
);
const Caja: React.FC<{ children: React.ReactNode; bg?: string; style?: React.CSSProperties }> = ({ children, bg = c.blanco, style }) => (
  <div style={{ background: bg, border: `4px solid ${c.negro}`, borderRadius: 24, padding: "14px 34px 18px", boxSizing: "border-box", ...style }}>{children}</div>
);
const At: React.FC<{ x: number; y: number; w?: number; h?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>
);
const Fuente: React.FC<{ t: string }> = ({ t }) => (
  <At x={0} y={528} w={1080} style={{ textAlign: "center" }}>
    <span style={{ background: c.blanco, color: c.gris, fontFamily: font.texto, fontSize: 24, padding: "4px 18px", borderRadius: 10 }}>Fuente: {t}</span>
  </At>
);
const Clip: React.FC<{ src: string; dur: number; w?: number }> = ({ src, dur, w = 1080 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, width: w, overflow: "hidden", background: c.negro }}>
      <OffthreadVideo muted src={staticFile(S + src + ".mp4")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(f, [0, dur], [1, 1.07])})` }} />
    </div>
  );
};
const Persona: React.FC<{ col: string; s?: number }> = ({ col, s = 80 }) => (
  <svg width={s} height={s * 1.15} viewBox="0 0 80 92"><circle cx="40" cy="22" r="18" fill={col} /><path d="M8 92 C8 60 20 48 40 48 C60 48 72 60 72 92 Z" fill={col} /></svg>
);
const Flecha: React.FC<{ p: number; w: number; col?: string; g?: number }> = ({ p, w, col = c.naranja, g = 20 }) => {
  const L = Math.max(1, w * p);
  return (
    <svg width={w} height={g * 4} style={{ overflow: "visible" }}>
      <path d={`M0 ${g * 2} H${Math.max(0, L - g * 1.6)}`} stroke={col} strokeWidth={g} />
      <path d={`M${L - g * 2} ${g * 0.5} L${L} ${g * 2} L${L - g * 2} ${g * 3.5} Z`} fill={col} opacity={p > 0.05 ? 1 : 0} />
    </svg>
  );
};
export const Comentario: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <path d="M14 10 H86 Q96 10 96 20 V64 Q96 74 86 74 H46 L24 94 V74 H14 Q4 74 4 64 V20 Q4 10 14 10 Z" fill={c.naranja} stroke={c.negro} strokeWidth="4" strokeLinejoin="round" />
    {[30, 50, 70].map((x) => <circle key={x} cx={x} cy="42" r="6" fill={c.blanco} />)}
  </svg>
);

const Escena: React.FC<{ e: Esc; dur: number }> = ({ e, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = useP();
  const t = f / fps;
  const m = e.m ?? [];
  switch (e.tipo) {
    case "stock": {
      const largo = (e.txt ?? "").length > 27;
      return (
        <>
          <Clip src={e.src!} dur={dur} />
          <At x={0} y={402} w={1080} style={{ display: "flex", justifyContent: "center" }}>
            <Caja style={{ ...pop(P(0.1), 60), padding: "18px 40px 24px" }}><T s={largo ? 54 : 66} style={{ whiteSpace: "nowrap" }}><Rico t={e.txt!} /></T></Caja>
          </At>
        </>
      );
    }
    case "caminos": {
      const op = e.foco === "op";
      const a = op ? P(m[0]) : 1, b = op ? P(0.35) : 1;
      const hit = P(m[1], "golpe");
      const viaje = Math.min(1, t / (dur / fps));
      return (
        <>
          <svg width={1080} height={600} style={{ position: "absolute" }}>
            <path d="M540 620 C540 480 290 520 270 390" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} stroke={c.naranja} strokeWidth={46} fill="none" />
            <path d="M540 620 C540 480 790 520 810 390" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - b} stroke={c.gris} strokeWidth={46} fill="none" />
            <circle cx={540} cy={560 - viaje * 6} r={30} fill={c.negro} stroke={c.blanco} strokeWidth={6} />
          </svg>
          <At x={40} y={220} w={480} style={{ display: "flex", justifyContent: "center" }}>
            <Caja bg={c.naranja} style={{ ...pop(a), transform: `scale(${op ? mix(hit, 0.92, 1.06) : 0.9})`, padding: "28px 32px 34px" }}><T s={66} style={{ color: c.blanco }}>Oportunidad</T></Caja>
          </At>
          <At x={560} y={220} w={480} style={{ display: "flex", justifyContent: "center" }}>
            <Caja bg={c.gris} style={{ ...pop(b), transform: `scale(${op ? 0.9 : mix(hit, 0.92, 1.12)})`, padding: "28px 32px 34px" }}><T s={66} style={{ color: c.blanco }}>Amenaza</T></Caja>
          </At>
        </>
      );
    }
    case "brujula": {
      const g = 200 * Math.sin(t * 2.1) + 120 * Math.sin(t * 5.3 + 1) + t * 90;
      const p = P(0);
      return (
        <>
          <At x={70} y={190} style={pop(p)}>
            <svg width={370} height={370} viewBox="-100 -100 200 200">
              <circle r="92" fill={c.blanco} stroke={c.negro} strokeWidth="6" />
              {Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-82" x2="0" y2={i % 3 ? -76 : -68} stroke={c.gris} strokeWidth="4" transform={`rotate(${i * 30})`} />)}
              <g transform={`rotate(${g})`}><path d="M0 -62 L14 0 L-14 0 Z" fill={c.naranja} /><path d="M0 62 L14 0 L-14 0 Z" fill={c.negro} /></g>
              <circle r="8" fill={c.blanco} stroke={c.negro} strokeWidth="4" />
            </svg>
          </At>
          <At x={490} y={255} w={560}>
            <T s={104} style={pop(P(Math.max(0.15, m[0] - 0.4)))}>Mundo</T>
            <T s={104} style={{ color: c.naranja, ...pop(P(m[1] - 0.15, "golpe")) }}>incierto</T>
          </At>
        </>
      );
    }
    case "barrera": {
      const baja = P(m[1]);
      const h = mix(baja, 310, 70);
      const salto = P(m[2]);
      return (
        <>
          <svg width={1080} height={600} style={{ position: "absolute" }}>
            <rect x={60} y={540} width={440} height={8} fill={c.negro} />
            <rect x={250} y={540 - h} width={70} height={h} fill={c.gris} stroke={c.negro} strokeWidth={5} />
          </svg>
          <At x={mix(salto, 110, 380)} y={448 - Math.sin(Math.PI * Math.min(1, salto)) * 170}><Persona col={c.naranja} /></At>
          <At x={540} y={215} w={520}>
            <T s={62} style={pop(P(0.1))}>Emprender software</T>
            <T s={48} style={{ color: c.gris, marginTop: 16, ...pop(P(m[1] - 0.1)) }}>barrera de entrada</T>
            <T s={120} style={{ color: c.naranja, ...pop(P(m[2], "golpe")) }}>baja</T>
          </At>
        </>
      );
    }
    case "software": {
      const al = P(m[1] - 0.6, "golpe");
      return (
        <>
          <At x={60} y={195} style={pop(P(0))}>
            <svg width={420} height={350}>
              <rect x={4} y={4} width={412} height={342} rx={22} fill={c.blanco} stroke={c.negro} strokeWidth={5} />
              <path d="M4 66 H416" stroke={c.negro} strokeWidth={5} />
              {[38, 72, 106].map((x) => <circle key={x} cx={x} cy={36} r={10} fill={c.gris} />)}
              {[0, 1, 2].map((i) => <rect key={i} x={34} y={96 + i * 76} width={mix(P(0.15 + i * 0.12), 0, [350, 270, 310][i])} height={44} rx={10} fill={c.verde} stroke={c.gris} strokeWidth={3} />)}
              <g transform={`translate(210 210) scale(${al}) rotate(${Math.sin(t * 22) * 3 * al})`} opacity={al > 0.02 ? 1 : 0}>
                <path d="M0 -104 L112 90 L-112 90 Z" fill={c.naranja} stroke={c.negro} strokeWidth={7} strokeLinejoin="round" />
                <rect x={-9} y={-42} width={18} height={72} rx={8} fill={c.blanco} /><circle cy={56} r={11} fill={c.blanco} />
              </g>
            </svg>
          </At>
          <At x={530} y={235} w={520}>
            <T s={76} style={pop(P(0.15))}>Ya tienes software</T>
            <T s={92} style={{ color: c.naranja, marginTop: 12, ...pop(al) }}>amenaza</T>
          </At>
        </>
      );
    }
    case "carrera": {
      const p = Math.min(1, t / (dur / fps - 0.6));
      const e2 = 1 - Math.pow(1 - p, 2.4);
      return (
        <>
          <At x={0} y={185} w={1080} style={{ textAlign: "center" }}><T s={58} style={pop(P(0.05))}>Gana <span style={{ color: c.naranja }}>quien llega primero</span></T></At>
          {[["Empiezan tarde", 0.12 + 0.28 * p, c.gris], ["Empieza hoy", 0.15 + 0.85 * e2, c.naranja], ["Empiezan tarde", 0.08 + 0.24 * p, c.gris]].map(([n, v, col], i) => (
            <At key={i} x={60} y={275 + i * 94} w={960} h={80} style={{ borderBottom: `4px solid ${c.negro}` }}>
              <Flecha p={v as number} w={860} col={col as string} g={i === 1 ? 20 : 15} />
              {i === 1 ? null : <div style={{ position: "absolute", right: 0, top: 18, fontFamily: font.texto, fontWeight: 600, fontSize: 34, color: c.gris, ...pop(P(m[1])) }}>{n}</div>}
            </At>
          ))}
        </>
      );
    }
    case "oceano":
      return (
        <>
          <At x={0} y={185} w={1080} style={{ textAlign: "center" }}><T s={92} style={pop(P(m[0] - 0.35, "golpe"))}>Océano rojo</T></At>
          {Array.from({ length: 22 }, (_, i) => {
            const fila = Math.floor(i / 11), k = i % 11, yo = i === 16;
            return (
              <At key={i} x={42 + k * 91} y={306 + fila * 122} style={pop(yo ? P(m[1]) : P(0.1 + ((i * 7) % 22) * 0.045))}>
                <Persona col={yo ? c.naranja : c.gris} s={84} />
              </At>
            );
          })}
        </>
      );
    case "donde":
      return (
        <>
          <At x={90} y={150} w={330} style={{ textAlign: "center", ...pop(P(0, "golpe")) }}>
            <T s={400} style={{ color: c.naranja, lineHeight: 1, transform: `rotate(${Math.sin(t * 3) * 6}deg)` }}>?</T>
          </At>
          <At x={450} y={250} w={600}><T s={112} style={pop(P(m[1] - 0.2))}>¿Hacia<br />dónde?</T></At>
        </>
      );
    case "palantir":
      return (
        <AbsoluteFill style={{ background: c.blanco }}>
          <At x={130} y={258} style={pop(P(0))}><Img src={staticFile("reels/fde/palantir.svg")} style={{ width: 820 }} /></At>
          <Fuente t="palantir.com" />
        </AbsoluteFill>
      );
    case "palvideo":
      return (
        <>
          <Clip src="aip" dur={dur} />
          <At x={48} y={400}><Caja style={{ padding: "18px 28px" }}><Img src={staticFile("reels/fde/palantir.svg")} style={{ width: 300, display: "block" }} /></Caja></At>
          <Fuente t="video oficial de Palantir AIP · palantir.com" />
        </>
      );
    case "fde": {
      const g = P(m[0] - 0.05, "golpe");
      return (
        <>
          <At x={0} y={175} w={1080} style={{ textAlign: "center" }}>
            {t < m[0] - 0.05 ? <T s={84} style={{ marginTop: 120, ...pop(P(0.05)) }}>Encontré <span style={{ color: c.naranja }}>un término</span></T>
              : <T s={250} style={{ color: c.naranja, lineHeight: 1, transform: `scale(${mix(g, 0.6, 1)})`, letterSpacing: "0.02em" }}>FDE</T>}
          </At>
          <At x={0} y={445} w={1080} style={{ display: "flex", justifyContent: "center", gap: 24 }}>
            {["Forward", "Deployed", "Engineer"].map((w, i) => <T key={w} s={72} style={pop(P(m[i + 1] - 0.08, "rapido"))}>{w}</T>)}
          </At>
        </>
      );
    }
    case "tc":
      return (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <Img src={staticFile("reels/fde/tc.png")} style={{ width: 1080, transformOrigin: "100% 34%", transform: `scale(${interpolate(f, [0, dur], [1.36, 1.44])})` }} />
          <Fuente t="TechCrunch, 30 jul 2026 · techcrunch.com" />
        </AbsoluteFill>
      );
    case "clientes": {
      const x = interpolate(t, [m[1] - 0.2, m[1] + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const b = P(m[2] - 0.25, "golpe");
      return (
        <>
          <At x={0} y={190} w={1080} style={{ display: "flex", justifyContent: "center", gap: 16 }}>
            {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ ...pop(P(0.05 + i * 0.04)), opacity: i === 4 ? 1 : mix(b, 1, 0.25) }}><Persona col={i === 4 && b > 0.1 ? c.naranja : c.gris} s={72} /></div>)}
          </At>
          <At x={0} y={300} w={1080} style={{ display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative", ...pop(P(0.2)) }}>
              <T s={76} style={{ color: x > 0.5 ? c.gris : c.negro }}>Muchos clientes</T>
              <div style={{ position: "absolute", left: -14, top: 42, height: 12, width: `calc(${x * 100}% + ${28 * x}px)`, background: c.negro }} />
            </div>
          </At>
          <At x={0} y={418} w={1080} style={{ display: "flex", justifyContent: "center" }}>
            <Caja bg={c.naranja} style={{ ...pop(b), padding: "14px 44px 22px" }}><T s={82} style={{ color: c.blanco }}>1 cliente, a fondo</T></Caja>
          </At>
        </>
      );
    }
    case "lista": {
      let k = 0;
      m.forEach((x, i) => { if (t >= x - 0.05) k = i; });
      const ini = (i: number) => (i === 0 ? 0 : Math.round((m[i] - 0.05) * fps));
      return (
        <>
          {e.srcs!.map((s, i) => (
            <Sequence key={s} from={ini(i)} durationInFrames={Math.max(1, (i + 1 < m.length ? ini(i + 1) : dur) - ini(i))}>
              <Clip src={s} dur={Math.max(1, (i + 1 < m.length ? ini(i + 1) : dur) - ini(i))} w={380} />
            </Sequence>
          ))}
          <div style={{ position: "absolute", left: 380, top: 0, bottom: 0, width: 6, background: c.negro }} />
          <At x={414} y={185} w={656}>
            <T s={50} style={{ color: c.naranja, marginBottom: 16, ...pop(P(0.05)) }}>{e.titulo}</T>
            {e.items!.map((it, i) => (
              <div key={it} style={{ display: "flex", alignItems: "center", gap: 18, height: 98, ...pop(P(m[i] - 0.1)) }}>
                <Check size={64} p={P(m[i] + 0.15, "rapido")} />
                <T s={42} style={{ color: i === k ? c.negro : c.gris }}>{it}</T>
              </div>
            ))}
          </At>
        </>
      );
    }
    case "escalera": {
      const nom = ["Buen cliente", "Resultados", "Confianza", e.final ? "Acuerdos por resultados" : "Mejores acuerdos"];
      const ps = m.map((x) => (e.final && x <= 0 ? 1 : P(x - 0.1)));
      const k = m.filter((x) => t >= x - 0.05).length - 1;
      const hs = [60, 120, 180, 240];
      const kk = Math.max(0, k);
      const mv = e.final && kk < 3 ? 1 : P(m[kk]);
      const px = (i: number) => 60 + i * 240 + 120 - 30;
      const ant = Math.max(0, kk - 1);
      return (
        <>
          {hs.map((h, i) => {
            const act = i === kk;
            return (
              <At key={i} x={60 + i * 240} y={560 - h * ps[i]} w={236} h={h * ps[i] + 60} style={{ background: i === 3 ? c.naranja : i === 2 ? c.negro : i === 1 ? c.gris : c.blanco, border: `4px solid ${c.negro}`, boxSizing: "border-box", overflow: "hidden" }}>
                <T s={i === 3 ? 38 : 33} style={{ color: i ? c.blanco : c.negro, textAlign: "center", paddingTop: 10, opacity: ps[i], transform: act ? "none" : undefined }}>{nom[i]}</T>
              </At>
            );
          })}
          <At x={mix(mv, px(ant), px(kk))} y={mix(mv, 560 - hs[ant], 560 - hs[kk]) - 74 - Math.sin(Math.PI * Math.min(1, mv)) * 40}><Persona col={c.naranja} s={60} /></At>
          <At x={60} y={195} w={640}><T s={56} style={pop(P(0.05))}>{e.final ? <>Un <span style={{ color: c.naranja }}>mejor acuerdo</span></> : <>Paso <span style={{ color: c.naranja }}>a paso</span></>}</T></At>
        </>
      );
    }
    case "arbol": {
      const r = interpolate(t, [m[1] - 0.2, m[2] + 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const a = P(0);
      const raices = ["M250 400 C250 460 160 450 90 520", "M250 400 C250 480 200 500 170 580", "M250 400 C250 480 255 520 250 590", "M250 400 C250 480 300 500 330 580", "M250 400 C250 460 340 450 410 520"];
      return (
        <>
          <svg width={500} height={600} style={{ position: "absolute", left: 20 }}>
            <g transform={`translate(250 400) scale(${a}) translate(-250 -400)`}>
              <rect x={232} y={300} width={36} height={110} fill={c.negro} />
              <circle cx={250} cy={248} r={74} fill={c.gris} stroke={c.negro} strokeWidth={5} /><circle cx={180} cy={286} r={50} fill={c.gris} stroke={c.negro} strokeWidth={5} /><circle cx={320} cy={286} r={50} fill={c.gris} stroke={c.negro} strokeWidth={5} /><circle cx={250} cy={266} r={66} fill={c.gris} />
            </g>
            <path d="M20 402 H480" stroke={c.negro} strokeWidth={7} />
            {raices.map((d, i) => <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - r} stroke={c.naranja} strokeWidth={14} fill="none" strokeLinecap="butt" />)}
          </svg>
          <At x={540} y={240} w={520}>
            <T s={96} style={pop(P(m[1] - 0.2))}>Echas <span style={{ color: c.naranja }}>raíz</span></T>
            <T s={60} style={{ marginTop: 14, ...pop(P(m[2] - 0.2)) }}>en una industria</T>
          </At>
        </>
      );
    }
    case "nuevo":
      return (
        <>
          <At x={50} y={235} w={350} h={270} style={pop(P(m[0] - 0.1))}><Caja bg={c.naranja} style={{ height: 270, display: "flex", alignItems: "center" }}><T s={68} style={{ color: c.blanco }}>Lo nuevo de la IA</T></Caja></At>
          <At x={425} y={330}><Flecha p={P(m[1] - 0.2)} w={230} g={22} /></At>
          <At x={680} y={235} w={350} h={270} style={pop(P(m[2] - 0.35))}><Caja style={{ height: 270, display: "flex", alignItems: "center", padding: "14px 24px 18px" }}><T s={56}>Industria tradicional</T></Caja></At>
        </>
      );
    case "rol":
      return (
        <AbsoluteFill style={{ background: c.verde, overflow: "hidden" }}>
          <At x={0} y={190} w={1080} style={{ textAlign: "center" }}>
            <T s={64} style={pop(P(m[0] - 0.2))}>Investiga el rol:</T>
            <T s={104} style={{ color: c.naranja, marginTop: 14, ...pop(P(m[1] - 0.1, "golpe")) }}>Forward Deployed<br />Engineer</T>
          </At>
        </AbsoluteFill>
      );
    case "opinas":
      return (
        <>
          <At x={80} y={225} style={pop(P(m[0] - 0.1, "golpe"))}><Comentario s={290} /></At>
          <At x={420} y={265} w={640}><T s={112} style={pop(P(m[1] - 0.25))}>¿Qué<br />opinas?</T></At>
        </>
      );
  }
  return null;
};

export const FdePanel: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: c.verde }}>
      {FDE.escenas.map((e) => {
        const a = Math.round(e.start * fps), dur = Math.max(1, Math.round(e.end * fps) - a);
        return <Sequence key={e.id} name={e.id} from={a} durationInFrames={dur}><AbsoluteFill style={{ background: c.verde }}><Escena e={e} dur={dur} /></AbsoluteFill></Sequence>;
      })}
    </AbsoluteFill>
  );
};

// Tarjeta final a pantalla completa: entra cuando Manuel ya terminó de hablar.
export const FdeCierre: React.FC = () => {
  const P = useP();
  return (
    <AbsoluteFill style={{ background: c.verde, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={pop(P(0, "golpe"))}><Comentario s={260} /></div>
      <T s={170} style={{ marginTop: 40, ...pop(P(0.08, "golpe")) }}>¿Qué opinas?</T>
      <T s={54} style={{ marginTop: 56, ...pop(P(0.25)) }}>Investiga el rol:<br /><span style={{ color: c.naranja }}>Forward Deployed Engineer</span></T>
    </AbsoluteFill>
  );
};
