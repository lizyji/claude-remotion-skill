// Escenas del reel "UPS PT 2" (secuela del video de UPS): mapas en verde claro con ruta naranja.
import React from "react";
import { Img, OffthreadVideo, interpolate, staticFile } from "remotion";
import {
  Abs, AnimProps, Card, CamionArriba, CamionLado, Gasolina, MemoriaTachada, Naranja, Palomita, Pill, Reloj,
  SenalNoIzq, Tache, Titulo, W, Y0, Y1, color, font, mix, pop, useT,
} from "./comun";

const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// Foto o video real a lo ancho del panel, con zoom lento (Ken Burns)
const Medio: React.FC<{ src: string; alto: number; foco?: string; z?: [number, number]; video?: boolean; desde?: number }> = ({
  src, alto, foco = "50% 50%", z = [1.04, 1.14], video, desde = 0,
}) => {
  const { frame, fps } = useT();
  const s = mix(Math.min(1, frame / (fps * 5)), z[0], z[1]);
  const st: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", objectPosition: foco, transform: `scale(${s})`, transformOrigin: foco };
  return (
    <Abs w={W} h={alto} style={{ overflow: "hidden", background: color.negro }}>
      {video ? <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(desde * fps)} style={st} /> : <Img src={staticFile(src)} style={st} />}
    </Abs>
  );
};

const LogoUPS: React.FC<{ p: number; x?: number; y?: number; size?: number }> = ({ p, x = 60, y = Y0 + 10, size = 120 }) => (
  <Abs x={x} y={y} style={pop(p)}>
    <Card style={{ padding: 14, display: "flex", alignItems: "center", justifyContent: "center", width: size + 28, height: size + 28 }}>
      <Img src={staticFile("reels/ups-pt2/ups_logo.svg")} style={{ height: size, width: size * 0.85, objectFit: "contain" }} />
    </Card>
  </Abs>
);

// ───────── T1 · B1: camión real + señal "no vuelta a la izquierda" ─────────
const B1: React.FC<AnimProps> = ({ m, datos, alto }) => {
  const { sp } = useT();
  const pl = sp(0.15, "golpe");
  const ps = sp(m.senal ?? 1.3, "golpe");
  const tacha = sp((m.senal ?? 1.3) + 0.25, "suave");
  return (
    <>
      <Medio src={str(datos.foto)} alto={alto} foco="45% 55%" />
      <LogoUPS p={pl} />
      <Abs x={700} y={Y0 - 10} style={{ ...pop(ps, 0.3), transformOrigin: "50% 50%" }}>
        <SenalNoIzq size={300} p={tacha} />
      </Abs>
    </>
  );
};

// ───────── Contador grande (B2) ─────────
const Contador: React.FC<AnimProps> = ({ m, datos }) => {
  const { t, sp, lin } = useT();
  const valor = Number(datos.valor ?? 0);
  const inicio = m.cuenta ?? 0.3;
  const c = lin(inicio, inicio + 1.4, (x) => 1 - Math.pow(1 - x, 3));
  const g = sp(inicio + 1.4, "golpe");
  const golpe = 1 + 0.07 * Math.sin(Math.min(1, g) * Math.PI);
  const pe = sp(m.etiqueta ?? inicio + 0.6);
  void t;
  return (
    <Abs y={Y0} w={W} h={Y1 - Y0} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 36 }}>
      <div style={pop(sp(0.05, "golpe"), 0.5)}>
        <Gasolina size={210} nivel={1 - c * 0.8} />
      </div>
      <div style={{ textAlign: "left" }}>
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 112, lineHeight: 1, color: color.naranja, transform: `scale(${golpe})`, transformOrigin: "left center" }}>
          {str(datos.prefijo)}
          {fmt(valor * c)}
        </div>
        <div style={{ ...pop(pe, 0.9, 16), fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: color.negro, marginTop: 10 }}>{str(datos.etiqueta)}</div>
      </div>
    </Abs>
  );
};

// ───────── Crucero (B3 y B3b) ─────────
// Calle vertical (x 220–420) y horizontal (y 220–360) en la mitad izquierda del panel.
const CX = 330;
const CY = 290;
const Calles: React.FC = () => (
  <g>
    <rect x={CX - 90} y={Y0 - 20} width={180} height={Y1 - Y0 + 40} fill={color.blanco} stroke={color.gris} strokeWidth={3} />
    <rect x={40} y={CY - 70} width={600} height={140} fill={color.blanco} stroke={color.gris} strokeWidth={3} />
    <rect x={CX - 88} y={CY - 68} width={176} height={136} fill={color.blanco} />
    <line x1={CX} y1={Y0 - 20} x2={CX} y2={CY - 72} stroke={color.gris} strokeWidth={4} strokeDasharray="16 14" />
    <line x1={CX} y1={CY + 72} x2={CX} y2={Y1 + 20} stroke={color.gris} strokeWidth={4} strokeDasharray="16 14" />
    <line x1={40} y1={CY} x2={CX - 92} y2={CY} stroke={color.gris} strokeWidth={4} strokeDasharray="16 14" />
    <line x1={CX + 92} y1={CY} x2={640} y2={CY} stroke={color.gris} strokeWidth={4} strokeDasharray="16 14" />
  </g>
);

const CochesEnfrente: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[0, 0.85, 1.7].map((o, i) => {
      const k = ((t * 0.9 + o / 2.55) % 1 + 1) % 1;
      const y = mix(k, Y0 - 80, Y1 + 80);
      return (
        <g key={i} transform={`translate(${CX - 45} ${y})`}>
          <rect x={-18} y={-30} width={36} height={60} rx={10} fill={color.negro} />
          <rect x={-12} y={10} width={24} height={12} rx={3} fill={color.gris} />
        </g>
      );
    })}
  </g>
);

const FlechaIzq: React.FC<{ on: boolean }> = ({ on }) => (
  <g transform={`translate(${CX + 45} ${CY + 40})`} opacity={on ? 1 : 0.25}>
    <path d="M0 0 V-30 Q0 -45 -15 -45 H-26" fill="none" stroke={color.naranja} strokeWidth={9} strokeLinecap="round" />
    <path d="M-40 -45 L-24 -57 L-24 -33 Z" fill={color.naranja} />
  </g>
);

const B3: React.FC<AnimProps> = ({ m }) => {
  const { t, sp, frame } = useT();
  const pr = sp(m.reloj ?? 0.6, "golpe");
  const pg = sp(m.gas ?? 1.6, "golpe");
  const seg = Math.max(0, t - (m.reloj ?? 0.6)) * 9;
  const nivel = 1 - Math.min(0.75, Math.max(0, t - (m.gas ?? 1.6)) * 0.4);
  return (
    <>
      <svg width={W} height={600} style={{ position: "absolute" }}>
        <Calles />
        <CochesEnfrente t={t} />
        <CamionArriba x={CX + 45} y={CY + 130} />
        <FlechaIzq on={Math.floor(frame / 9) % 2 === 0} />
      </svg>
      <Abs x={680} y={Y0 + 6} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <Card style={{ ...pop(pr), display: "flex", alignItems: "center", gap: 20, padding: "14px 26px", width: 340 }}>
          <Reloj size={110} ang={seg * 6} />
          <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 64, color: color.negro }}>
            0:{String(Math.floor(seg) % 60).padStart(2, "0")}
          </div>
        </Card>
        <Card style={{ ...pop(pg), display: "flex", alignItems: "center", gap: 20, padding: "14px 26px", width: 340 }}>
          <Gasolina size={110} nivel={nivel} />
          <div style={{ fontFamily: font.texto, fontWeight: 800, fontSize: 40, color: color.naranja, lineHeight: 1.05 }}>
            Gasolina
            <br />
            <span style={{ color: color.negro, fontWeight: 600, fontSize: 32 }}>quemándose</span>
          </div>
        </Card>
      </Abs>
    </>
  );
};

const B3b: React.FC<AnimProps> = ({ m }) => {
  const { t, sp, frame } = useT();
  const pm = sp(m.motor ?? 0.6, "golpe");
  const pc = sp(m.choque ?? 2.5, "golpe");
  const humo = (i: number) => {
    const k = ((t * 1.2 + i / 3) % 1 + 1) % 1;
    return { cy: CY + 175 + k * 60, r: 8 + k * 22, o: (1 - k) * 0.6 * Math.min(1, pm) };
  };
  return (
    <>
      <svg width={W} height={600} style={{ position: "absolute" }}>
        <Calles />
        <CochesEnfrente t={t + 0.5} />
        {[0, 1, 2].map((i) => {
          const h = humo(i);
          return <circle key={i} cx={CX + 45 + (i - 1) * 8} cy={h.cy} r={h.r} fill={color.gris} opacity={h.o} />;
        })}
        <CamionArriba x={CX + 45} y={CY + 130} />
        <FlechaIzq on={Math.floor(frame / 9) % 2 === 0} />
        {pc > 0.01 ? (
          <g transform={`translate(${CX} ${CY}) scale(${pc})`}>
            <path d="M0 -70 L18 -24 L66 -36 L32 0 L66 38 L18 26 L0 72 L-16 26 L-64 38 L-30 0 L-64 -36 L-16 -24 Z" fill={color.naranja} stroke={color.negro} strokeWidth={5} strokeLinejoin="round" />
            <text x="0" y="16" textAnchor="middle" fontFamily="Readex Pro" fontWeight={700} fontSize={50} fill={color.blanco}>!</text>
          </g>
        ) : null}
      </svg>
      <Abs x={680} y={Y0 + 6} style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <Card style={{ ...pop(pm), padding: "22px 26px", width: 340 }}>
          <Titulo size={46}>Motor <Naranja>prendido</Naranja></Titulo>
        </Card>
        <Card fondo={color.naranja} style={{ ...pop(pc), padding: "22px 26px", width: 340 }}>
          <Titulo size={46} style={{ color: color.blanco }}>Más choques</Titulo>
        </Card>
      </Abs>
    </>
  );
};

// ───────── B4: el cruce se multiplica en cuadrícula ─────────
const Mini: React.FC<{ x: number; y: number; s: number; on: boolean }> = ({ x, y, s, on }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-50} y={-14} width={100} height={28} fill={color.blanco} stroke={color.gris} strokeWidth={2} />
    <rect x={-14} y={-50} width={28} height={100} fill={color.blanco} stroke={color.gris} strokeWidth={2} />
    <rect x={-13} y={-13} width={26} height={26} fill={color.blanco} />
    <rect x={2} y={16} width={10} height={20} rx={2} fill={on ? color.naranja : color.negro} />
  </g>
);

const B4: React.FC<AnimProps> = ({ m }) => {
  const { t, sp, frame } = useT();
  const niveles = [0, m.n2 ?? 0.8, m.n3 ?? 1.6, m.n4 ?? 2.4];
  const nivel = niveles.filter((x) => t >= x).length - 1;
  const n = [1, 3, 6, 12][nivel];
  const pn = sp(niveles[nivel], "golpe");
  const filas = Math.max(1, Math.round(n / 3));
  const cols = n === 1 ? 1 : n;
  const areaW = 640;
  const areaH = Y1 - Y0;
  const celda = Math.min(areaW / cols, areaH / (n === 1 ? 1 : filas));
  const s = (celda / 110) * mix(pn, 0.7, 1);
  const items: React.ReactNode[] = [];
  const filasR = n === 1 ? 1 : filas;
  for (let r = 0; r < filasR; r++)
    for (let c = 0; c < cols; c++) {
      const x = 60 + (areaW - cols * celda) / 2 + celda * (c + 0.5);
      const y = Y0 + (areaH - filasR * celda) / 2 + celda * (r + 0.5);
      items.push(<Mini key={`${r}-${c}`} x={x} y={y} s={s} on={(Math.floor(frame / 8) + r + c) % 2 === 0} />);
    }
  const pd = sp(m.dias ?? 2.6, "golpe");
  return (
    <>
      <svg width={W} height={600} style={{ position: "absolute" }}>{items}</svg>
      <Abs x={730} y={Y0 + 20} style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
        <div style={{ ...pop(sp(m.miles ?? 1.7, "golpe"), 0.5), fontFamily: font.titulo, fontWeight: 700, fontSize: 120, color: color.naranja, lineHeight: 1 }}>× miles</div>
        <div style={pop(sp(0.4))}><Pill tono="negro" size={36}>camiones</Pill></div>
        <div style={pop(pd)}><Pill size={36}>todos los días</Pill></div>
      </Abs>
    </>
  );
};

// ───────── B5: camión real + "software de rutas" ─────────
const B5: React.FC<AnimProps> = ({ m, datos, alto }) => {
  const { sp } = useT();
  return (
    <>
      <Medio src={str(datos.foto)} alto={alto} video={datos.video === true} foco={str(datos.foco, "50% 55%")} />
      <LogoUPS p={sp(0.1, "golpe")} />
      <Abs x={0} y={Y1 - 90} w={W} style={{ display: "flex", justifyContent: "center", ...pop(sp(m.software ?? 1.2, "golpe")) }}>
        <Pill size={46}>Software de rutas</Pill>
      </Abs>
    </>
  );
};

// ───────── B6: mapa, tres vueltas a la derecha reemplazan una a la izquierda ─────────
const VX = [300, 560, 820];
const HY = [150, 300, 430];
const Mapa: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={600} style={{ position: "absolute" }}>
    {VX.map((x) => <rect key={x} x={x - 22} y={Y0 - 60} width={44} height={Y1 - Y0 + 120} fill={color.blanco} stroke={color.gris} strokeWidth={2} />)}
    {HY.map((y) => <rect key={y} x={0} y={y - 22} width={W} height={44} fill={color.blanco} stroke={color.gris} strokeWidth={2} />)}
    {VX.flatMap((x) => HY.map((y) => <rect key={`${x}${y}`} x={x - 21} y={y - 21} width={42} height={42} fill={color.blanco} />))}
    {children}
  </svg>
);

// Ruta naranja: N por x=560 → derecha (E) en y=150 → derecha (S) en x=820 → derecha (O) en y=300 → destino
const RUTA: [number, number][] = [[560, 470], [560, 150], [820, 150], [820, 300], [130, 300]];
const largo = (pts: [number, number][]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const puntoEn = (pts: [number, number][], d: number): [number, number, number] => {
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= l) {
      const k = d / l;
      const ang = (Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) * 180) / Math.PI + 90;
      return [mix(k, pts[i - 1][0], pts[i][0]), mix(k, pts[i - 1][1], pts[i][1]), ang];
    }
    d -= l;
  }
  const n = pts.length - 1;
  return [pts[n][0], pts[n][1], -90];
};

const B6: React.FC<AnimProps> = ({ m }) => {
  const { sp, lin } = useT();
  const pIzq = lin(0.1, 0.8);
  const pX = sp(m.evita ?? 1.2, "golpe");
  const pr = lin((m.evita ?? 1.2) + 0.25, (m.evita ?? 1.2) + 2.45, (x) => x);
  const L = largo(RUTA);
  const [tx, ty, ang] = puntoEn(RUTA, L * pr);
  const izq = "M560 470 L560 300 L130 300";
  const lIzq = 170 + 430;
  const vueltas: [number, number, number][] = [[560, 150, 0.27], [820, 150, 0.45], [820, 300, 0.6]];
  return (
    <>
      <Mapa>
        <path d={izq} fill="none" stroke={color.gris} strokeWidth={12} strokeDasharray={`${lIzq * pIzq} 2000`} strokeLinecap="round" opacity={mix(pX, 1, 0.45)} />
        <path d={RUTA.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ")} fill="none" stroke={color.naranja} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${L * pr} 4000`} />
        <g transform={`translate(560 300) scale(${pX})`}>
          <circle r={34} fill={color.blanco} stroke={color.negro} strokeWidth={4} />
          <path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke={color.naranja} strokeWidth={8} strokeLinecap="round" />
        </g>
        {vueltas.map(([x, y, k], i) => {
          const pv = pr >= k ? 1 : 0;
          return (
            <g key={i} transform={`translate(${x + (i === 2 ? 46 : 0)} ${y - (i < 2 ? 46 : -44)}) scale(${pv})`}>
              <rect x={-58} y={-24} width={116} height={48} rx={24} fill={color.negro} />
              <text x={0} y={11} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={30} fill={color.blanco}>{`${i + 1} ↱`}</text>
            </g>
          );
        })}
        <g transform="translate(130 300)">
          <circle r={26} fill={color.naranja} stroke={color.negro} strokeWidth={4} />
          <circle r={9} fill={color.blanco} />
        </g>
        <CamionArriba x={tx} y={ty} rot={ang} s={0.8} />
      </Mapa>
      <Abs x={60} y={Y0 - 4} style={pop(sp(0.1))}>
        <Pill tono="negro" size={32}>Ruta del sistema</Pill>
      </Abs>
    </>
  );
};

// ───────── B6b: "aunque a veces el camino sea un poco más largo" ─────────
const B6b: React.FC<AnimProps> = ({ m }) => {
  const { sp, lin } = useT();
  const b1 = lin(0.2, 0.9);
  const b2 = lin(m.largo ?? 0.9, (m.largo ?? 0.9) + 0.8);
  const fila = (label: React.ReactNode, ancho: number, p: number, fondo: string, extra: React.ReactNode, pe: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 24, ...pop(pe, 0.9, 20) }}>
      <div style={{ width: 300, fontFamily: font.titulo, fontWeight: 700, fontSize: 44, color: color.negro }}>{label}</div>
      <div style={{ width: ancho * p, height: 74, background: fondo, border: `3px solid ${color.negro}`, borderRadius: 18 }} />
      <div style={{ opacity: p }}>{extra}</div>
    </div>
  );
  return (
    <Abs x={60} y={Y0 + 20} w={960} style={{ display: "flex", flexDirection: "column", gap: 40 }}>
      {fila(<>1 a la <Naranja>izquierda</Naranja></>, 330, b1, color.blanco, <Pill tono="negro" size={30}>espera + riesgo</Pill>, sp(0.05))}
      {fila(<>3 a la <Naranja>derecha</Naranja></>, 420, b2, color.naranja, <Pill tono="blanco" size={30}>un poco más largo</Pill>, sp(m.largo ?? 0.9))}
    </Abs>
  );
};

// ───────── B7: contadores −10 millones de galones y +350 mil paquetes ─────────
const Cifra: React.FC<{ p: number; c: number; valor: number; signo: string; etiqueta: string }> = ({ p, c, valor, signo, etiqueta }) => (
  <Card style={{ ...pop(p), width: 450, height: 300, padding: "28px 26px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
    <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 68, color: color.naranja, lineHeight: 1 }}>
      {signo}
      {fmt(valor * c)}
    </div>
    <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 38, color: color.negro, marginTop: 16, lineHeight: 1.15 }}>{etiqueta}</div>
  </Card>
);

const B7: React.FC<AnimProps> = ({ m }) => {
  const { sp, lin } = useT();
  const e = (x: number) => 1 - Math.pow(1 - x, 3);
  return (
    <Abs x={60} y={Y0 + 14} w={960} style={{ display: "flex", justifyContent: "space-between" }}>
      <Cifra p={sp(m.galones ?? 0.3, "golpe")} c={lin((m.galones ?? 0.3) + 0.1, (m.galones ?? 0.3) + 1.3, e)} valor={10_000_000} signo="−" etiqueta="galones de gasolina al año" />
      <Cifra p={sp(m.paquetes ?? 2.4, "golpe")} c={lin((m.paquetes ?? 2.4) + 0.1, (m.paquetes ?? 2.4) + 1.2, e)} valor={350_000} signo="+" etiqueta="paquetes más al año" />
    </Abs>
  );
};

// ───────── B8: el chofer no se tiene que acordar de nada ─────────
const B8: React.FC<AnimProps> = ({ m, datos, alto }) => {
  const { sp } = useT();
  const pc = sp(0.2, "golpe");
  const pt = sp(m.nada ?? 1.4, "suave");
  return (
    <>
      <Medio src={str(datos.foto)} alto={alto} foco={str(datos.foco, "60% 50%")} z={[1.12, 1.2]} />
      <Abs x={560} y={Y0} style={pop(pc)}>
        <Card style={{ width: 460, padding: "22px 28px", display: "flex", alignItems: "center", gap: 18 }}>
          <MemoriaTachada size={120} p={pt} />
          <Titulo size={44}>El chofer <Naranja>no</Naranja> tiene que acordarse</Titulo>
        </Card>
      </Abs>
    </>
  );
};

// ───────── B9: post-it que se cae → la regla vive en el sistema ─────────
const B9: React.FC<AnimProps> = ({ m }) => {
  const { t, sp, lin } = useT();
  const cae = lin(m.letrero ?? 0.6, (m.letrero ?? 0.6) + 0.7, (x) => x * x);
  const pj = sp(m.junta ?? 1.4, "golpe");
  const ps = sp(m.sistema ?? 2.2, "golpe");
  const pt = sp((m.sistema ?? 2.2) + 0.35, "golpe");
  const ruta = lin((m.sistema ?? 2.2) + 0.2, (m.sistema ?? 2.2) + 1.4);
  void t;
  return (
    <>
      {/* Tablero con post-it */}
      <Abs x={60} y={Y0} style={{ opacity: 1 - ps * 0.85 }}>
        <Card style={{ width: 420, height: 340, position: "relative", overflow: "visible" }}>
          <div
            style={{
              position: "absolute", left: 60, top: 40, width: 300, height: 240, background: color.naranja, border: `3px solid ${color.negro}`,
              borderRadius: 6, padding: 26, boxSizing: "border-box", fontFamily: font.titulo, fontWeight: 700, fontSize: 44, color: color.blanco, lineHeight: 1.1,
              transform: `translateY(${cae * 420}px) rotate(${-4 + cae * 38}deg)`, opacity: 1 - cae * 0.6,
            }}
          >
            No des vuelta a la izquierda
          </div>
          <div style={{ position: "absolute", left: 196, top: 26, width: 26, height: 26, borderRadius: 13, background: color.negro, opacity: 1 - cae }} />
        </Card>
      </Abs>
      <Abs x={520} y={Y0 + 30} style={{ ...pop(pj), opacity: Math.min(1, pj * 1.4) * (1 - ps) }}>
        <Card style={{ padding: "18px 26px", display: "flex", alignItems: "center", gap: 16 }}>
          <Tache size={60} p={pj} />
          <Titulo size={42}>Junta del lunes</Titulo>
        </Card>
      </Abs>
      {/* Pantalla de ruta con la regla aplicada (genérica, sin marca) */}
      <Abs x={300} y={Y0 - 6} style={{ ...pop(ps, 0.7) }}>
        <Card style={{ width: 720, height: 360, overflow: "hidden", position: "relative" }}>
          <div style={{ height: 46, background: color.negro, display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: i === 0 ? color.naranja : color.blanco }} />)}
            <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 22, color: color.blanco, marginLeft: 10 }}>Rutas del día</span>
          </div>
          <svg width={716} height={310} style={{ position: "absolute", top: 46, background: color.verde }}>
            {[120, 300, 480].map((x) => <rect key={x} x={x - 14} y={0} width={28} height={310} fill={color.blanco} />)}
            {[70, 180, 280].map((y) => <rect key={y} x={0} y={y - 14} width={716} height={28} fill={color.blanco} />)}
            <path d="M300 310 L300 70 L480 70 L480 180 L40 180" fill="none" stroke={color.naranja} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${ruta * 1100} 2000`} />
          </svg>
          <div style={{ position: "absolute", right: 18, bottom: 18, ...pop(sp((m.sistema ?? 2.2) + 0.8, "golpe")) }}>
            <Card style={{ padding: "10px 18px", display: "flex", alignItems: "center", gap: 12 }}>
              <Palomita size={40} />
              <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 26, color: color.negro }}>Evitar vueltas a la izquierda</span>
            </Card>
          </div>
        </Card>
      </Abs>
      <Abs x={60} y={Y0 + 120} style={{ ...pop(pt, 0.4) }}>
        <Card fondo={color.naranja} style={{ padding: "18px 26px", width: 300 }}>
          <Titulo size={46} style={{ color: color.blanco }}>La regla vive en el sistema</Titulo>
        </Card>
      </Abs>
    </>
  );
};

// ───────── B9b: todos los días, con todos los choferes ─────────
const DIAS = ["L", "M", "M", "J", "V", "S", "D"];
const B9b: React.FC<AnimProps> = ({ m }) => {
  const { sp } = useT();
  const d0 = m.dias ?? 0.4;
  const c0 = m.choferes ?? 1.6;
  return (
    <Abs x={60} y={Y0} w={960} style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
        {DIAS.map((d, i) => {
          const p = sp(d0 + i * 0.12, "golpe");
          return (
            <Card key={i} style={{ ...pop(p, 0.7), width: 118, height: 150, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 44, color: color.negro }}>{d}</span>
              <Palomita size={50} p={sp(d0 + i * 0.12 + 0.2, "golpe")} />
            </Card>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", alignItems: "flex-end" }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const p = sp(c0 + i * 0.12, "golpe");
          return (
            <div key={i} style={{ ...pop(p, 0.5), position: "relative" }}>
              <CamionLado w={170} />
              <div style={{ position: "absolute", right: 0, top: -14 }}><Palomita size={44} p={sp(c0 + i * 0.12 + 0.2, "golpe")} /></div>
            </div>
          );
        })}
      </div>
    </Abs>
  );
};

// ───────── B10a: en tu negocio también hay reglas que valen dinero ─────────
const B10a: React.FC<AnimProps> = ({ m }) => {
  const { sp, frame } = useT();
  const pd = sp(m.dinero ?? 1.4, "golpe");
  return (
    <Abs y={Y0} w={W} h={Y1 - Y0} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 40 }}>
      <Card style={{ ...pop(sp(0.1, "golpe")), padding: "34px 44px", width: 640 }}>
        <Pill tono="negro" size={32} style={{ marginBottom: 18 }}>Tu negocio</Pill>
        <Titulo size={64}>
          Reglas que <Naranja>valen dinero</Naranja>
        </Titulo>
      </Card>
      <div style={{ position: "relative", width: 220, height: 260, ...pop(pd, 0.4) }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute", left: 40 + i * 30, top: 150 - i * 62 + Math.sin(frame / 10 + i) * 4, width: 130, height: 54, borderRadius: "50%",
              background: color.naranja, border: `4px solid ${color.negro}`, display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: font.titulo, fontWeight: 700, fontSize: 36, color: color.blanco,
            }}
          >
            $
          </div>
        ))}
      </div>
    </Abs>
  );
};

// ───────── B10: tres tarjetas de reglas con ícono de memoria tachado ─────────
export const REGLAS = ["No crédito a quien ya debe", "No pedido sin revisar", "No descuento sin razón"];
const B10: React.FC<AnimProps> = ({ m }) => {
  const { sp } = useT();
  const ts = [m.r1 ?? 0, m.r2 ?? 1.5, m.r3 ?? 3.0];
  return (
    <Abs x={45} y={Y0 + 4} w={990} style={{ display: "flex", gap: 24, justifyContent: "center" }}>
      {REGLAS.map((r, i) => {
        const p = sp(ts[i] + 0.05, "golpe");
        return (
          <Card key={i} style={{ ...pop(p, 0.6, 50), width: 310, height: 330, padding: "24px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <MemoriaTachada size={104} p={sp(ts[i] + 0.45, "suave")} />
            <Titulo size={44}>{r}</Titulo>
          </Card>
        );
      })}
    </Abs>
  );
};

// ───────── B10c: si dependen de que alguien se acuerde, un día se va a olvidar ─────────
const B10c: React.FC<AnimProps> = ({ m }) => {
  const { sp } = useT();
  const dias = ["L", "M", "M", "J", "V"];
  const d0 = 0.3;
  const olvido = m.olvidar ?? 2.6;
  return (
    <Abs x={60} y={Y0} w={960} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <div style={pop(sp(0.05))}>
        <Pill tono="negro" size={36}>Depende de que alguien se acuerde</Pill>
      </div>
      <div style={{ display: "flex", gap: 22 }}>
        {dias.map((d, i) => {
          const ult = i === dias.length - 1;
          const p = sp(ult ? olvido - 0.3 : d0 + i * 0.35, "golpe");
          const pm = sp(ult ? olvido : d0 + i * 0.35 + 0.2, "golpe");
          return (
            <Card key={i} fondo={ult && pm > 0.5 ? color.naranja : color.blanco} style={{ ...pop(p, 0.7), width: 150, height: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
              <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 56, color: ult && pm > 0.5 ? color.blanco : color.negro }}>{d}</span>
              {ult ? <Tache size={70} p={pm} /> : <Palomita size={70} p={pm} />}
            </Card>
          );
        })}
      </div>
    </Abs>
  );
};

// ───────── B11a: información regada en Excel y en la memoria de las personas ─────────
const Hoja: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <Card style={{ width: w, height: h, overflow: "hidden", padding: 0 }}>
    <svg width={w} height={h}>
      {Array.from({ length: 8 }, (_, i) => <line key={`r${i}`} x1={0} y1={30 + i * 30} x2={w} y2={30 + i * 30} stroke={color.gris} strokeWidth={1.5} opacity={0.5} />)}
      {Array.from({ length: 5 }, (_, i) => <line key={`c${i}`} x1={50 + i * 70} y1={0} x2={50 + i * 70} y2={h} stroke={color.gris} strokeWidth={1.5} opacity={0.5} />)}
      <rect x={0} y={0} width={w} height={30} fill={color.verde} />
      {[[60, 45], [130, 105], [200, 75], [60, 165], [270, 135]].map(([x, y], i) => <rect key={i} x={x} y={y} width={48} height={14} rx={3} fill={i === 2 ? color.naranja : color.gris} opacity={0.8} />)}
    </svg>
  </Card>
);

const B11a: React.FC<AnimProps> = ({ m, datos }) => {
  const { sp, frame } = useT();
  const pe = m.excel ?? 1.4;
  const ph = m.hojas ?? pe - 0.6;
  const pm = m.memoria ?? 3.0;
  const hojas: [number, number, number][] = [[60, Y0 + 10, -6], [250, Y0 + 120, 5], [440, Y0 + 20, -3]];
  return (
    <>
      {hojas.map(([x, y, r], i) => {
        const p = sp(ph + i * 0.35, "golpe");
        return (
          <Abs key={i} x={x} y={y} style={{ ...pop(p, 0.6), transform: `${pop(p, 0.6).transform} rotate(${r + Math.sin(frame / 14 + i) * 1.2}deg)` }}>
            <Hoja w={330} h={220} />
          </Abs>
        );
      })}
      {str(datos.logoExcel) ? <Abs x={620} y={Y0 + 150} style={pop(sp(pe, "golpe"), 0.4)}>
        <Card style={{ padding: 12, width: 96, height: 96, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Img src={staticFile(str(datos.logoExcel))} style={{ width: 70, height: 70, objectFit: "contain" }} />
        </Card>
      </Abs> : (
        <Abs x={600} y={Y0 + 170} style={pop(sp(pe, "golpe"), 0.4)}>
          <Pill tono="negro" size={34}>Excel</Pill>
        </Abs>
      )}
      {/* Memoria de las personas */}
      <Abs x={760} y={Y0} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, ...pop(sp(pm, "golpe"), 0.6) }}>
        <Card style={{ padding: "12px 20px", borderRadius: 40 }}>
          <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 28, color: color.negro }}>¿Cómo era…?</span>
        </Card>
        <svg width={220} height={230} viewBox="0 0 220 230">
          <circle cx="110" cy="70" r="52" fill={color.blanco} stroke={color.negro} strokeWidth="6" />
          <path d="M20 226 Q20 140 110 140 Q200 140 200 226" fill={color.blanco} stroke={color.negro} strokeWidth="6" />
          <circle cx="160" cy="24" r="10" fill={color.naranja} />
        </svg>
      </Abs>
    </>
  );
};

// ───────── B11b: todo entra a la caja "Tu sistema" hecho con IA ─────────
const B11b: React.FC<AnimProps> = ({ m }) => {
  const { sp, lin } = useT();
  const entra = m.sistema ?? 0.8;
  const pc = sp(0.05, "golpe");
  const pIA = sp(m.ia ?? 2.6, "golpe");
  const items = [...REGLAS.map((r) => r.replace("No ", "")), "Excel"];
  return (
    <>
      {items.map((it, i) => {
        const k = lin(entra + i * 0.2, entra + i * 0.2 + 0.7, (x) => x * x);
        const x0 = 60 + i * 250;
        const y0 = Y0 + 10;
        return (
          <Abs key={i} x={mix(k, x0, 500)} y={mix(k, y0, Y0 + 200)} style={{ opacity: 1 - k, transform: `scale(${mix(k, 1, 0.3)})`, transformOrigin: "0 0" }}>
            <Card style={{ padding: "10px 16px", width: 220 }}>
              <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 24, color: color.negro }}>{it}</span>
            </Card>
          </Abs>
        );
      })}
      <Abs x={300} y={Y0 + 120} style={pop(pc, 0.6)}>
        <Card style={{ width: 480, height: 230, padding: "24px 30px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
          <Titulo size={66}>
            Tu <Naranja>sistema</Naranja>
          </Titulo>
          <div style={{ display: "flex", gap: 10 }}>
            {[0, 1, 2, 3].map((i) => <Palomita key={i} size={46} p={sp(entra + 0.6 + i * 0.2, "golpe")} />)}
          </div>
        </Card>
      </Abs>
      <Abs x={560} y={Y0 + 50} style={{ ...pop(pIA, 0.3), transform: `${pop(pIA, 0.3).transform} rotate(6deg)` }}>
        <Pill size={40}>a la medida · con IA</Pill>
      </Abs>
    </>
  );
};

// ───────── B11c: nunca habíamos estado en una mejor época ─────────
const B11c: React.FC<AnimProps> = ({ m }) => {
  const { sp } = useT();
  return (
    <Abs y={Y0} w={W} h={Y1 - Y0} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
      <Titulo size={70} style={pop(sp(0.05, "golpe"))}>
        La <Naranja>mejor época</Naranja> para…
      </Titulo>
      <div style={{ display: "flex", gap: 24 }}>
        <div style={{ ...pop(sp(m.modernizar ?? 1.4, "golpe"), 0.4), display: "flex", alignItems: "center", gap: 12 }}>
          <Palomita size={60} p={sp((m.modernizar ?? 1.4) + 0.15, "golpe")} />
          <Pill tono="negro" size={44}>modernizar</Pill>
        </div>
        <div style={{ ...pop(sp(m.automatizar ?? 2.0, "golpe"), 0.4), display: "flex", alignItems: "center", gap: 12 }}>
          <Palomita size={60} p={sp((m.automatizar ?? 2.0) + 0.15, "golpe")} />
          <Pill size={44}>automatizar</Pill>
        </div>
      </div>
      <Titulo size={50} style={pop(sp(m.negocio ?? 2.5))}>tu negocio</Titulo>
    </Abs>
  );
};

// ───────── B12: frase de cierre en el panel (sin tapar a Manuel), palabras que se iluminan ─────────
const B12: React.FC<AnimProps> = ({ datos }) => {
  const { t } = useT();
  const lineas = (datos.lineas as { w: string; t: number; ia?: boolean }[][]) ?? [];
  return (
    <Abs y={Y0 - 10} w={W} h={Y1 - Y0 + 70} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
      {lineas.map((l, i) => (
        <div key={i} style={{ display: "flex", gap: "0 0.26em", fontFamily: font.titulo, fontWeight: 700, fontSize: 74, lineHeight: 1.2 }}>
          {l.map((w, j) => {
            const on = interpolate(t, [w.t - 0.04, w.t + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <span key={j} style={{ display: "inline-block", color: w.ia ? color.naranja : color.negro, opacity: 0.22 + 0.78 * on, transform: `scale(${1 + 0.06 * Math.sin(on * Math.PI)})` }}>
                {w.w}
              </span>
            );
          })}
        </div>
      ))}
    </Abs>
  );
};


// ───────── B7a: "Según UPS" — logo oficial + tarjeta de cita (plan B del titular de Time) ─────────
const B7a: React.FC<AnimProps> = () => {
  const { sp } = useT();
  return (
    <Abs x={60} y={Y0 + 6} w={960} style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <div style={pop(sp(0.02, "golpe"), 0.5)}>
        <Card style={{ width: 250, height: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
          <Img src={staticFile("reels/ups-pt2/ups_logo.svg")} style={{ height: 170, objectFit: "contain" }} />
          <Pill tono="negro" size={28}>Según UPS</Pill>
        </Card>
      </div>
      <div style={pop(sp(0.25, "golpe"), 0.8)}>
        <Card style={{ width: 660, padding: "30px 34px" }}>
          <Pill size={26} style={{ marginBottom: 16 }}>Time · abr 2017</Pill>
          <Titulo size={42}>“Los camiones de UPS no dan vuelta a la izquierda, y tú tampoco deberías”</Titulo>
        </Card>
      </div>
    </Abs>
  );
};

export const ESCENAS_UPS: Record<string, React.FC<AnimProps>> = {
  "ups-b1": B1,
  contador: Contador,
  "ups-b3": B3,
  "ups-b3b": B3b,
  "ups-b4": B4,
  "ups-b5": B5,
  "ups-b6": B6,
  "ups-b6b": B6b,
  "ups-b7a": B7a,
  "ups-b7": B7,
  "ups-b8": B8,
  "ups-b9": B9,
  "ups-b9b": B9b,
  "ups-b10a": B10a,
  "ups-b10": B10,
  "ups-b10c": B10c,
  "ups-b11a": B11a,
  "ups-b11b": B11b,
  "ups-b11c": B11c,
  "cierre-panel": B12,
};
