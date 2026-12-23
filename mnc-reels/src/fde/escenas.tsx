// Panel de B-roll del reel "fde". Cada escena arranca en la palabra exacta de Manuel (índice en reel.palabras).
import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import reelJson from "../../reels/fde/reel.json";
import type { Reel } from "../reel/types";
import { Caja, Fondo, Fuente, Icono, Logo, Palomita, Persona, Stock, T, Titulo, Txt, color, font, usePop, useTramo } from "./piezas";

export const reel = reelJson as unknown as Reel;
export const COLA = 1.8; // tarjeta final a pantalla completa, ya sin voz
export const w = (i: number) => reel.palabras[i].start;

type P = { at: (palabra: number) => number }; // segundos dentro de la escena en que suena esa palabra
type Escena = { id: string; i: number; C: React.FC<P>; barrido?: boolean };

// ---------- TOMA 1 ----------
const Camino: React.FC<P> = () => {
  const d = useTramo(0.05, 0.95);
  const x = 210 + 640 * d;
  return (
    <Fondo>
      <Titulo top={128} size={70}>{"El camino para *llevar la IA*"}</Titulo>
      <svg width={1080} height={600} style={{ position: "absolute" }}>
        <path d="M210 400 H870" stroke={color.gris} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
        <path d={`M210 400 H${x}`} stroke={color.naranja} strokeWidth={14} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: x - 48, top: 288 }}><Persona size={96} c={color.naranja} /></div>
      <div style={{ position: "absolute", left: 868, top: 285 }}><Icono n="edificio" size={150} /></div>
    </Fondo>
  );
};
const Escojan: React.FC<P> = ({ at }) => {
  const p = usePop(at(25), "golpe");
  return (
    <Fondo>
      <Titulo top={128} size={76}>{"Sé tú quien *lleve la IA*"}</Titulo>
      {[0, 1, 2, 3, 4].map((k) => {
        const yo = k === 2;
        return (
          <div key={k} style={{ position: "absolute", left: 150 + k * 165, top: 285, transformOrigin: "50% 100%", transform: `translateY(${yo ? -14 * p : 0}px) scale(${yo ? 1 + 0.2 * p : 1})` }}>
            <Persona size={125} c={yo && p > 0.3 ? color.naranja : color.blanco} />
          </div>
        );
      })}
    </Fondo>
  );
};
const Suyo: React.FC<P> = ({ at }) => {
  const d = useTramo(at(64) - 0.1, at(67) + 0.1);
  return (
    <Fondo>
      <Titulo top={122} size={64}>{"El proyecto va a ser *suyo*"}</Titulo>
      <div style={{ position: "absolute", left: 130, top: 235 }}><Persona size={165} c={color.blanco} /></div>
      <div style={{ position: "absolute", left: 775, top: 235 }}><Persona size={165} maletin /></div>
      <Txt size={32} style={{ position: "absolute", left: 100, width: 225, top: 445 }}>Tú</Txt>
      <Txt size={32} style={{ position: "absolute", left: 710, width: 300, top: 445 }}>Alguien de fuera</Txt>
      <div style={{ position: "absolute", left: interpolate(d, [0, 1], [320, 610]), top: 285 - 50 * Math.sin(Math.PI * d) }}><Icono n="carpeta" size={150} /></div>
    </Fondo>
  );
};
const Promesas: React.FC<P> = ({ at }) => (
  <Fondo>
    <Titulo top={122} size={62}>En este video te digo:</Titulo>
    {([["lista", "Qué hacer", 82], ["libro", "Dónde estudiar", 84], ["bandera", "Cómo lograrlo", 87]] as const).map(([ic, t, k], j) => (
      <React.Fragment key={t}>
        <div style={{ position: "absolute", left: 50 + j * 335, top: 225, width: 310, height: 270, boxSizing: "border-box", border: `4px dashed ${color.gris}`, borderRadius: 28 }} />
        <Caja x={50 + j * 335} y={225} w={310} h={270} en={at(k) - 0.08}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
            <Icono n={ic} size={120} />
            <Txt size={36} w={800}>{t}</Txt>
          </div>
        </Caja>
      </React.Fragment>
    ))}
  </Fondo>
);

// ---------- TOMA 2 ----------
const Puesto: React.FC<P> = ({ at }) => (
  <Fondo>
    <Txt size={38} style={{ position: "absolute", left: 60, width: 960, top: 140 }}>El puesto se llama</Txt>
    {["Forward", "Deployed", "Engineer"].map((t, j) => (
      <Caja key={t} x={[50, 375, 725][j]} y={235} w={[300, 325, 305][j]} h={150} en={at(94 + j) - 0.05} fondo={j === 2 ? color.naranja : color.blanco}>
        <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 60, letterSpacing: "-0.03em", color: j === 2 ? color.blanco : color.negro }}>{t}</span>
      </Caja>
    ))}
    <Txt size={32} w={400} style={{ position: "absolute", left: 60, width: 960, top: 425 }}>Conoce el negocio y construye con IA</Txt>
  </Fondo>
);
const Barras: React.FC<P> = ({ at }) => {
  const a = useTramo(at(99), at(99) + 0.45);
  const b = useTramo(at(102) - 0.1, at(102) + 0.8);
  const MAX = 640;
  const fila = (y: number, etq: string, v: number, p: number, c: string) => (
    <>
      <Txt size={40} w={800} style={{ position: "absolute", left: 50, top: y + 30, width: 120, textAlign: "left" }}>{etq}</Txt>
      <div style={{ position: "absolute", left: 170, top: y, height: 112, width: Math.max(8, MAX * (v / 35745) * p), background: c, border: `4px solid ${color.negro}`, borderRadius: 14, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 170 + MAX * (v / 35745) * p + 22, top: y + 18, fontFamily: font.titulo, fontWeight: 700, fontSize: 62, letterSpacing: "-0.03em", color: c === color.naranja ? color.naranja : color.negro, opacity: p > 0.02 ? 1 : 0, fontVariantNumeric: "tabular-nums" }}>
        {Math.round(v * p).toLocaleString("en-US")}
      </div>
    </>
  );
  return (
    <Fondo>
      <Txt size={36} w={800} style={{ position: "absolute", left: 50, width: 980, top: 130, textAlign: "left" }}>Vacantes de Forward Deployed (ene–nov)</Txt>
      {fila(210, "2025", 5833, a, color.negro)}
      {fila(355, "2026", 35745, b, color.naranja)}
      <Fuente>Fuente: FourWeekMBA, dic 2026</Fuente>
    </Fondo>
  );
};
const Contratan: React.FC<P> = () => (
  <Fondo>
    <Titulo top={124} size={58}>{"Ya contratan *este puesto*"}</Titulo>
    <Caja x={45} y={230} w={320} h={210} en={0.12}><Logo src="anthropic.svg" h={60} w={260} /></Caja>
    <Caja x={380} y={230} w={320} h={210} en={0.3}><Logo src="openai.svg" h={190} w={300} /></Caja>
    <Caja x={715} y={230} w={320} h={210} en={0.48}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}><Logo src="palantir.svg" h={64} /><Txt size={42}>Palantir</Txt></div>
    </Caja>
    <Fuente>Fuente: vacantes publicadas por Anthropic, OpenAI y Palantir, dic 2026</Fuente>
  </Fondo>
);
const Radar: React.FC<P> = () => {
  const f = useCurrentFrame();
  const ang = f * 7;
  const p = usePop(0.45, "golpe");
  return (
    <Fondo>
      <svg width={420} height={420} viewBox="0 0 420 420" style={{ position: "absolute", left: 90, top: 112 }}>
        <circle cx="210" cy="210" r="195" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
        <circle cx="210" cy="210" r="130" fill="none" stroke={color.gris} strokeWidth="3" />
        <circle cx="210" cy="210" r="65" fill="none" stroke={color.gris} strokeWidth="3" />
        <path d="M210 15 V405 M15 210 H405" stroke={color.gris} strokeWidth="2" />
        <line x1="210" y1="210" x2={210 + 193 * Math.cos((ang * Math.PI) / 180)} y2={210 + 193 * Math.sin((ang * Math.PI) / 180)} stroke={color.negro} strokeWidth="8" strokeLinecap="round" />
        <circle cx="285" cy="130" r={46 * p + 3 * Math.sin(f / 4)} fill={color.naranja} stroke={color.negro} strokeWidth="4" />
        <text x="285" y="145" textAnchor="middle" fontFamily="Readex Pro" fontWeight={700} fontSize={42} fill={color.blanco} opacity={p}>IA</text>
      </svg>
      <Titulo top={210} left={550} width={480} size={72} align="left">{"Ya está en *su radar*"}</Titulo>
    </Fondo>
  );
};
const Mesa: React.FC<P & { final?: boolean }> = ({ at, final }) => {
  const p1 = usePop(final ? -1 : at(137) - 0.1), p2 = usePop(final ? -1 : at(138) - 0.1);
  const ok = usePop(final ? at(161) : 99, "golpe");
  const f = useCurrentFrame();
  const falta = final && f / 30 > at(169);
  const pata = (x: number, n: string, t: string, p: number, c: string, sub?: string) => (
    <div style={{ position: "absolute", left: x, top: 212, width: 400, height: 300, boxSizing: "border-box", background: c, border: `4px solid ${color.negro}`, borderTop: "none", borderRadius: "0 0 28px 28px", transformOrigin: "50% 0", transform: `scaleY(${p})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <Txt size={32} c={c === color.naranja ? color.blanco : color.gris}>{n}</Txt>
      {final ? <Txt size={44} w={800} c={c === color.naranja ? color.blanco : color.negro}>{t}</Txt> : null}
      {sub ? <Txt size={30} c={c === color.naranja ? color.blanco : color.negro}>{sub}</Txt> : null}
    </div>
  );
  return (
    <Fondo>
      {pata(110, "Pata 1", "Conocer el negocio", p1, color.blanco, final ? "(ya la tienes)" : undefined)}
      {pata(570, "Pata 2", "Construir con IA", p2, falta ? color.naranja : color.blanco, falta ? "(la que te falta)" : undefined)}
      <div style={{ position: "absolute", left: 60, top: 118, width: 960, height: 96, background: color.negro, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font.titulo, fontWeight: 700, fontSize: 50, color: color.blanco }}>Forward Deployed Engineer</div>
      {final ? <div style={{ position: "absolute", left: 440, top: 190 }}><Palomita size={100} p={ok} /></div> : null}
    </Fondo>
  );
};

// ---------- TOMA 3 ----------
const Num: React.FC<{ n: string }> = ({ n }) => {
  const p = usePop(0, "golpe");
  return <div style={{ width: 210, height: 210, borderRadius: 44, background: color.naranja, border: `5px solid ${color.negro}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font.titulo, fontWeight: 700, fontSize: 140, color: color.blanco, transform: `scale(${0.6 + 0.4 * p})` }}>{n}</div>;
};
const Paso: React.FC<{ n: string; t: string; size?: number; en?: number }> = ({ n, t, size = 76, en = 0.25 }) => (
  <Fondo>
    <div style={{ position: "absolute", left: 80, top: 215 }}><Num n={n} /></div>
    <Txt size={42} w={800} style={{ position: "absolute", left: 335, top: 200, textAlign: "left" }}>{`Paso ${n}`}</Txt>
    <Titulo top={258} left={335} width={690} size={size} align="left" en={en}>{t}</Titulo>
  </Fondo>
);
const Claude: React.FC<P> = ({ at }) => (
  <Fondo>
    <Txt size={40} style={{ position: "absolute", left: 60, width: 960, top: 138 }}>Aprende a utilizar</Txt>
    <Caja x={190} y={225} w={700} h={250} en={Math.max(0.1, at(196) - 0.35)}><Logo src="claude.svg" h={125} w={580} /></Caja>
  </Fondo>
);
const Asistente: React.FC<P> = () => {
  const f = useCurrentFrame();
  return (
    <Fondo>
      <div style={{ position: "absolute", left: 95, top: 190 }}><Persona size={215} c={color.naranja} /></div>
      <Caja x={370} y={155} w={650} h={140} en={0.15} desde={[-60, 0]}><Txt size={46} w={800}>Un asistente personal</Txt></Caja>
      {["Agenda", "Correo", "Pendientes"].map((t, j) => (
        <Caja key={t} x={370 + j * 220} y={330} w={210} h={120} en={0.5 + j * 0.22} style={{ marginTop: 3 * Math.sin(f / 9 + j) }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}><Palomita size={38} /><Txt size={29}>{t}</Txt></div>
        </Caja>
      ))}
    </Fondo>
  );
};
const Lampara: React.FC<P> = ({ at }) => {
  const f = useCurrentFrame();
  const on = f / 30 > at(214) ? 1 : 0;
  return (
    <Fondo>
      <div style={{ position: "absolute", left: 95, top: 175 }}><Icono n="lampara" size={300} on={on} /></div>
      <Titulo top={190} left={460} width={570} size={72} align="left" en={0.2}>{"Piensa *casos de uso* de tu empresa"}</Titulo>
    </Fondo>
  );
};
const Semanas: React.FC<P> = ({ at }) => {
  const t0 = at(247) - 0.5;
  return (
    <Fondo>
      <Titulo top={124} size={76}>{"En *semanas*"}</Titulo>
      {[1, 2, 3, 4].map((k) => (
        <Semana key={k} k={k} en={0.15 + k * 0.12} chk={t0 * 0.35 + k * ((t0 * 0.75) / 4)} />
      ))}
    </Fondo>
  );
};
const Semana: React.FC<{ k: number; en: number; chk: number }> = ({ k, en, chk }) => {
  const p = usePop(chk, "golpe");
  return (
    <Caja x={50 + (k - 1) * 248} y={245} w={232} h={235} en={en}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 66, background: color.negro, borderRadius: "22px 22px 0 0", display: "flex", alignItems: "center", justifyContent: "center" }}><Txt size={32} c={color.blanco}>{`Semana ${k}`}</Txt></div>
      <div style={{ marginTop: 62 }}><Palomita size={104} p={p} /></div>
    </Caja>
  );
};
const Cartas: React.FC<P> = () => {
  const p = usePop(0.1);
  return (
    <Fondo>
      <Titulo top={122} size={62}>Ya tienes todas las cartas</Titulo>
      {([["lampara", -24], ["chat", -8], ["lista", 8], ["bandera", 24]] as const).map(([ic, a], j) => (
        <div key={ic} style={{ position: "absolute", left: 440, top: 230, width: 200, height: 270, transformOrigin: "50% 190%", transform: `rotate(${a * p}deg)`, background: color.blanco, border: `4px solid ${color.negro}`, borderRadius: 22, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}><Icono n={ic} size={115} /></div>
      ))}
    </Fondo>
  );
};

// ---------- TOMA 4 ----------
const Proveedor: React.FC<P> = ({ at }) => {
  const tacha = useTramo(at(312) - 0.35, at(312) + 0.05);
  const va = useTramo(at(310), at(312) + 0.5);
  return (
    <Fondo>
      <div style={{ position: "absolute", left: 130 - 40 * va, top: 175 }}><Persona size={190} c={color.gris} maletin /></div>
      <div style={{ position: "absolute", left: 400, top: 180, width: 640 }}>
        <Titulo top={0} left={0} width={640} size={72} align="left">Proveedor que entrega y se va</Titulo>
        <svg width={640} height={180} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d="M-8 44 H565" stroke={color.naranja} strokeWidth={14} strokeLinecap="round" strokeDasharray={620} strokeDashoffset={620 * (1 - Math.min(1, tacha * 2))} opacity={tacha > 0 ? 1 : 0} />
          <path d="M-8 122 H575" stroke={color.naranja} strokeWidth={14} strokeLinecap="round" strokeDasharray={590} strokeDashoffset={590 * (1 - Math.max(0, tacha * 2 - 1))} opacity={tacha > 0.5 ? 1 : 0} />
        </svg>
      </div>
    </Fondo>
  );
};
const Dueno: React.FC<P> = ({ at }) => (
  <Fondo>
    <Titulo top={116} size={56}>{"El dueño del proyecto *eres tú*"}</Titulo>
    {([["Conoces la operación", 332], ["Escoges el problema", 336], ["Das los resultados", 340]] as const).map(([t, k], j) => (
      <Fila key={t} y={205 + j * 102} t={t} en={at(k)} />
    ))}
  </Fondo>
);
const Fila: React.FC<{ y: number; t: string; en: number }> = ({ y, t, en }) => {
  const p = usePop(en + 0.15, "golpe");
  return (
    <Caja x={170} y={y} w={740} h={90} en={en} desde={[-80, 0]} style={{ justifyContent: "flex-start", paddingLeft: 24, gap: 24 }}>
      <Palomita size={60} p={p} />
      <Txt size={44} w={800}>{t}</Txt>
    </Caja>
  );
};
const Puertas: React.FC<P> = ({ at }) => (
  <Fondo>
    <Titulo top={118} size={62}>{"Te puede abrir *muchas puertas*"}</Titulo>
    {[0, 1, 2, 3].map((k) => <Puerta key={k} x={110 + k * 230} en={Math.max(0.2, at(349) - 0.4) + k * 0.2} />)}
  </Fondo>
);
const Puerta: React.FC<{ x: number; en: number }> = ({ x, en }) => {
  const p = useTramo(en, en + 0.45);
  return (
    <svg width={170} height={280} viewBox="0 0 170 280" style={{ position: "absolute", left: x, top: 225, overflow: "visible" }}>
      <rect x="4" y="4" width="162" height="272" fill={color.naranja} stroke={color.negro} strokeWidth="6" />
      <path d={`M4 4 L${166 - 112 * p} ${4 + 26 * p} V${276 + 14 * p} L4 276Z`} fill={color.blanco} stroke={color.negro} strokeWidth="6" strokeLinejoin="round" />
      <circle cx={142 - 100 * p} cy={148 + 8 * p} r="8" fill={color.negro} />
    </svg>
  );
};

// ---------- TOMA 5 ----------
const Crecer: React.FC<P> = ({ at }) => {
  const d = useTramo(at(363), at(369) + 0.3);
  const n = Math.min(3.999, d * 4), k = Math.floor(n);
  return (
    <Fondo>
      <Titulo top={128} left={60} width={520} size={78} align="left">{"Crecer desde *adentro*"}</Titulo>
      <Txt size={34} w={400} style={{ position: "absolute", left: 60, top: 330, width: 460, textAlign: "left" }}>Personas que ya están en la empresa</Txt>
      {[0, 1, 2, 3].map((j) => (
        <div key={j} style={{ position: "absolute", left: 580 + j * 112, top: 440 - j * 62, width: 114, height: 72 + j * 62, background: j <= k ? color.naranja : color.blanco, border: `4px solid ${color.negro}`, boxSizing: "border-box" }} />
      ))}
      <div style={{ position: "absolute", left: 594 + k * 112, top: 440 - k * 62 - 101 }}><Persona size={84} /></div>
    </Fondo>
  );
};
const Burbuja: React.FC<{ k?: number }> = ({ k = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={190 * k} height={170 * k} viewBox="0 0 190 170" style={{ overflow: "visible" }}>
      <path d="M8 8 H182 V120 H86 L50 160 V120 H8Z" fill={color.blanco} stroke={color.negro} strokeWidth="7" strokeLinejoin="round" />
      {[0, 1, 2].map((j) => <circle key={j} cx={55 + j * 40} cy={64 + 6 * Math.sin(f / 5 - j)} r="11" fill={color.naranja} />)}
    </svg>
  );
};
const Dudas: React.FC<P> = () => (
  <Fondo>
    <div style={{ position: "absolute", left: 90, top: 185 }}><Burbuja k={1.35} /></div>
    <Titulo top={185} left={410} width={620} size={78} align="left">{"¿Dudas? Déjalas en comentarios"}</Titulo>
  </Fondo>
);
export const Final: React.FC = () => {
  const p = usePop(0, "golpe");
  return (
    <AbsoluteFill style={{ background: color.verde, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${0.9 + 0.1 * p})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 70, marginTop: -60 }}>
        <Burbuja k={1.8} />
        <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 122, lineHeight: 1.08, letterSpacing: "-0.03em", textAlign: "center", color: color.negro, width: 960 }}><T>¿Dudas? Déjalas en comentarios</T></div>
      </div>
    </AbsoluteFill>
  );
};

const S = (id: string, desde: number, texto?: string, extra: Partial<React.ComponentProps<typeof Stock>> = {}): React.FC<P> => () => <Stock id={id} desde={desde} texto={texto} {...extra} />;

export const ESCENAS: Escena[] = [
  { id: "B1", i: 0, C: S("10817415", 2, "¿Trabajas en una empresa *tradicional*?", { en: -1 }) },
  { id: "B1", i: 6, C: S("20639317", 7, "¿Trabajas en una empresa *tradicional*?", { en: -1 }) },
  { id: "B2", i: 16, C: Camino },
  { id: "B2", i: 22, C: Escojan },
  { id: "B2", i: 29, C: S("3252424", 1, "Tú *llevas la IA* a tu empresa") },
  { id: "B3", i: 36, C: S("7652109", 1, "Si no, traen a alguien *de fuera*", { en: 0.5 }) },
  { id: "B3", i: 48, C: S("5492995", 2, "Y tú, a *explicarle todo*", { en: 1.1 }) },
  { id: "B3", i: 61, C: Suyo },
  { id: "B3", i: 68, C: Promesas },
  { id: "B4", i: 89, C: Puesto, barrido: true },
  { id: "B4", i: 97, C: Barras },
  { id: "B4", i: 107, C: Contratan },
  { id: "B4", i: 117, C: Radar },
  { id: "B4", i: 123, C: S("7792090", 0.5, "Y si no, *muy pronto*") },
  { id: "B5", i: 132, C: Mesa },
  { id: "B5", i: 139, C: S("3195703", 1, "Conocer el *negocio*", { pildora: "Pata 1" }) },
  { id: "B5", i: 145, C: S("13522087", 1, "Construir con *IA*", { pildora: "Pata 2" }) },
  { id: "B5", i: 155, C: (p) => <Mesa {...p} final /> },
  { id: "B6", i: 182, C: () => <Paso n="1" t="Entiéndelo a *alto nivel*" />, barrido: true },
  { id: "B6", i: 190, C: Claude },
  { id: "B6", i: 197, C: Asistente },
  { id: "B6", i: 203, C: S("3969453", 2, "Comunidades *con cursos*") },
  { id: "B7", i: 209, C: Lampara },
  { id: "B7", i: 219, C: S("8033854", 1, "¿Dónde aplica en *tu empresa*?") },
  { id: "B7", i: 225, C: S("20639317", 1, "¿Qué puede *resolver la IA*?") },
  { id: "B8", i: 236, C: Semanas },
  { id: "B8", i: 249, C: Cartas },
  { id: "B8", i: 254, C: S("7255743", 2, "Propónselo a *tu jefe*") },
  { id: "B8", i: 261, C: S("7688001", 1, "Llegas con *la propuesta*") },
  { id: "B8", i: 269, C: S("8426338", 5, "Para tu jefe es *un alivio*") },
  { id: "B9", i: 281, C: S("11274330", 1, "La parte *técnica*", { pildora: "Paso 2" }), barrido: true },
  { id: "B9", i: 295, C: () => <Paso n="2" t="Busca *un aliado*" size={92} en={0.3} /> },
  { id: "B9", i: 303, C: Proveedor },
  { id: "B9", i: 313, C: S("3248216", 1, "Aliado que hace *equipo contigo*") },
  { id: "B10", i: 321, C: S("3205620", 2.5, "El dueño del proyecto *eres tú*", { en: 0.8 }) },
  { id: "B10", i: 332, C: Dueno },
  { id: "B10", i: 344, C: Puertas },
  { id: "B11", i: 351, C: S("6774055", 1, "Como parte *del equipo*", { en: 0.9 }) },
  { id: "B11", i: 360, C: Crecer },
  { id: "B11", i: 370, C: S("7792462", 2, "De eso *se trata*", { en: 0.6 }) },
  { id: "B12", i: 376, C: S("4435253", 1) },
  { id: "B12", i: 380, C: Dudas },
];

const Barrido: React.FC<{ activo?: boolean; children: React.ReactNode }> = ({ activo, children }) => {
  const f = useCurrentFrame();
  const p = activo ? interpolate(f, [0, 8], [100, 0], { extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  return <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${p}%)` }}>{children}</AbsoluteFill>;
};

export const Panel: React.FC = () => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{ height: 600, overflow: "hidden", background: color.verde }}>
      {ESCENAS.map((e, k) => {
        const a = k ? f(w(e.i)) : 0;
        const sig = ESCENAS[k + 1];
        const b = sig ? f(w(sig.i)) + (sig.barrido ? 9 : 0) : f(reel.duracion);
        return (
          <Sequence key={k} from={a} durationInFrames={b - a} style={{ height: 600 }}>
            <Barrido activo={e.barrido}><e.C at={(i) => w(i) - w(e.i)} /></Barrido>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
