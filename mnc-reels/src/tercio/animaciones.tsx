import React from "react";
import { Img, staticFile } from "remotion";
import { theme } from "../theme";
import { Archivo, BaseDatos, Caja, Flecha, Hoja, Palomita, Persona, Pop, Sistema, T, lin, useP } from "./piezas";
const { color, font } = theme;
type P = { t: number; b: number[] };
const Logo: React.FC<{ w?: number }> = ({ w = 330 }) => <Img src={staticFile("reels/excel-a-sistema/claude.svg")} style={{ width: w, display: "block" }} />;
const Spark: React.FC<{ w?: number }> = ({ w = 120 }) => <Img src={staticFile("reels/excel-a-sistema/claude_spark.svg")} style={{ width: w, display: "block" }} />;
// Zona útil del panel: 1080×600, libre de la UI de arriba
const Z: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; top?: number }> = ({ children, style, top = 130 }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top, bottom: 24, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{children}</div>
);
const Col: React.CSSProperties = { flexDirection: "column", gap: 24 };

const transforma: React.FC<P> = ({ t, b }) => {
  const tiembla = t > b[0] && t < b[1] ? Math.sin(t * 60) * 5 : 0;
  const p = useP();
  return (
    <Z style={{ gap: 34 }}>
      <div style={{ transform: `translateX(${190 * (1 - p(t, b[1]))}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Pop t={t} en={-0.4} style={{ transform: `rotate(${tiembla * 0.5}deg) translateX(${tiembla}px)` }}><Hoja w={380} /></Pop>
        <div style={{ height: 114 }}><T s={50} style={{ textAlign: "center" }}>El Excel que<br />más <span style={{ color: t >= b[0] ? color.naranja : color.negro }}>odias</span></T></div>
      </div>
      <div style={{ width: 110, marginTop: -110 }}><Flecha p={lin(t, b[1], b[1] + 0.35)} /></div>
      <Pop t={t} en={b[1] + 0.15} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Sistema w={400} p={p(t, b[1] + 0.25)} />
        <div style={{ height: 114 }}><T s={50} style={{ textAlign: "center" }}>Un sistema<br />con <span style={{ color: color.naranja }}>IA</span></T></div>
      </Pop>
    </Z>
  );
};
const siluetas: React.FC<P> = ({ t, b }) => {
  const p = useP();
  const on = p(t, b[2], "golpe");
  return (
    <Z style={{ alignItems: "flex-end", gap: 26, bottom: 6 }}>
      <div style={{ position: "absolute", top: 4, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        {t < b[2] ? <Pop key="a" t={t} en={b[0]}><T s={54}>{t < b[1] ? "Alguien de tu oficina" : "No programa…"}</T></Pop> : <Pop key="b" t={t} en={b[2]} golpe><T s={64} c={color.naranja}>Sí lo intenta</T></Pop>}
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <Pop key={i} t={t} en={0.05 + i * 0.1} y={80}>
          <div style={{ transformOrigin: "bottom", transform: i === 3 ? `scale(${1 + 0.18 * on})` : undefined }}>
            <Persona h={270} c={i === 3 && t >= b[2] ? color.naranja : color.gris} brazo={i === 3 ? on : 0} />
          </div>
        </Pop>
      ))}
    </Z>
  );
};
const flujo: React.FC<P> = ({ t }) => (
  <Z style={{ gap: 18 }}>
    <Pop t={t} en={-0.2}><Hoja w={240} /></Pop>
    <Flecha p={lin(t, 0.35, 0.65)} w={72} />
    <Pop t={t} en={0.55}><Caja style={{ padding: "44px 26px" }}><Logo w={210} /></Caja></Pop>
    <Flecha p={lin(t, 1.0, 1.3)} w={72} />
    <Pop t={t} en={1.2}><Sistema w={250} /></Pop>
  </Z>
);
const etiquetas: React.FC<P> = ({ t, b }) => (
  <Z top={210} style={Col}>
    <Pop t={t} en={0.1}><T s={54}>Escoge el Excel que más odias</T></Pop>
    <div style={{ display: "flex", flexWrap: "wrap", gap: 22, justifyContent: "center", height: 220, alignContent: "flex-start" }}>
      {["Garantías", "Compras", "Ventas", "El que tú quieras"].map((x, i) => (
        <Pop key={x} t={t} en={b[i]} golpe><Caja fondo={i === 3 ? color.naranja : color.blanco} style={{ padding: "14px 34px" }}><T s={48} c={i === 3 ? color.blanco : color.negro}>{x}</T></Caja></Pop>
      ))}
    </div>
  </Z>
);
const archivos: React.FC<P> = ({ t }) => {
  const N: [string, number, number, number][] = [
    ["inventario.xlsx", 60, 150, -2], ["inventario_FINAL.xlsx", 470, 215, 2], ["inventario_FINAL_v2.xlsx", 90, 290, 1.5],
    ["inventario_v3_Ana.xlsx", 500, 365, -2.5], ["copia de inventario_FINAL.xlsx", 50, 440, 2], ["inventario_FINAL_v3_bueno.xlsx", 190, 300, -3],
  ];
  return <>{N.map(([n, x, y, r], i) => (
    <div key={n} style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)` }}>
      <Pop t={t} en={i < 5 ? 0.02 + i * 0.26 : 1.75} golpe={i === 5}>{i < 5 ? <Archivo nombre={n} s={32} /> : <Caja fondo={color.naranja} style={{ padding: "20px 34px" }}><span style={{ fontFamily: font.texto, fontWeight: 800, fontSize: 40, color: color.blanco, whiteSpace: "nowrap" }}>{n}</span></Caja>}</Pop>
    </div>
  ))}</>;
};
const subir: React.FC<P> = ({ t, b }) => {
  const m = lin(t, b[0], b[0] + 0.5);
  return (
    <Z top={200}>
      <Pop t={t} en={0.05} style={{ marginLeft: 440 }}><Caja style={{ padding: "70px 60px" }}><Logo w={400} /></Caja></Pop>
      <div style={{ position: "absolute", left: 20 + 420 * m, top: 105, transform: `scale(${1 - 0.55 * m}) rotate(${-4 + 4 * m}deg)`, opacity: 1 - lin(t, b[0] + 0.4, b[0] + 0.55) }}><Archivo nombre="inventario.xlsx" s={38} /></div>
      <div style={{ position: "absolute", left: 90, top: 125 }}><Pop t={t} en={b[0] + 0.55} golpe><Palomita s={150} /></Pop></div>
    </Z>
  );
};
const preguntas: React.FC<P> = ({ t, b }) => (
  <Z style={{ ...Col, gap: 20 }}>
    {["¿Quién lo llena?", "¿Qué se mueve diario?", "¿Qué te urge saber?"].map((x, i) => (
      <Pop key={x} t={t} en={b[i]}><Caja style={{ width: 860, display: "flex", alignItems: "center", gap: 30, padding: "16px 30px" }}>
        <div style={{ width: 70, height: 70, borderRadius: 16, background: color.naranja, display: "flex", alignItems: "center", justifyContent: "center" }}><T s={46} c={color.blanco}>{i + 1}</T></div>
        <T s={54}>{x}</T></Caja></Pop>
    ))}
  </Z>
);
const tip: React.FC<P> = ({ t, b }) => (
  <Z style={{ gap: 44 }}>
    <Pop t={t} en={0}><Spark w={210} /></Pop>
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Pop t={t} en={0.1}><T s={60}>Dile que te haga<br /><span style={{ color: color.naranja }}>preguntas</span></T></Pop>
      <div style={{ display: "flex", gap: 20 }}>{[0, 1, 2].map((i) => <Pop key={i} t={t} en={b[0] + i * 0.18} golpe><Caja style={{ width: 100, height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}><T s={64}>?</T></Caja></Pop>)}</div>
    </div>
  </Z>
);
const miniapp: React.FC<P> = ({ t, b }) => (
  <Z style={{ gap: 46 }}>
    <Pop t={t} en={0}><T s={62}>Artifact =<br /><span style={{ color: color.naranja }}>miniapp</span></T></Pop>
    <Pop t={t} en={b[0]} style={{ position: "relative" }}>
      <Caja style={{ width: 540, height: 410, padding: 28, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <Logo w={230} />
        <Pop t={t} en={b[1]}><Sistema w={400} /></Pop>
      </Caja>
    </Pop>
  </Z>
);
const truco: React.FC<P> = ({ t, b }) => {
  const p = useP();
  const f2 = t >= b[1];
  return (
    <div style={{ position: "absolute", inset: 0, background: color.naranja }}>
      {!f2 ? <Z><Pop t={t} en={b[0]} golpe><T s={170} c={color.blanco}>EL TRUCO</T></Pop></Z> : (
        <Z style={{ gap: 50 }}>
          <Pop t={t} en={b[1]} golpe><BaseDatos h={300} /></Pop>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <Pop t={t} en={b[1] + 0.1}><T s={88} c={color.blanco}>Base de datos</T></Pop>
            <Pop t={t} en={b[2]} golpe><Caja fondo={color.negro} style={{ padding: "8px 34px" }}><T s={88} c={color.blanco}>compartida</T></Caja></Pop>
            <div style={{ display: "flex", gap: 18 }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ transform: `scale(${p(t, b[2] + 0.2 + i * 0.1, "golpe")})` }}><Persona h={90} c={color.blanco} /></div>)}</div>
          </div>
        </Z>
      )}
    </div>
  );
};
const sincon: React.FC<P> = ({ t, b }) => (
  <Z style={{ gap: 36, alignItems: "stretch", top: 140 }}>
    {[0, 1].map((k) => (
      <Pop key={k} t={t} en={b[k]} style={{ width: 470 }}>
        <Caja fondo={k ? color.naranja : color.blanco} style={{ height: 420, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-evenly" }}>
          <T s={46} c={k ? color.blanco : color.negro}>{k ? "Con" : "Sin"} base<br />compartida</T>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>{(k ? [0, 1, 2, 3] : [0]).map((i) => <Persona key={i} h={k ? 124 : 124} c={k ? color.blanco : color.gris} />)}</div>
          <T s={44} c={k ? color.blanco : color.gris}>{k ? "Todo el equipo" : "Solo en tu compu"}</T>
        </Caja>
      </Pop>
    ))}
  </Z>
);
const cambios: React.FC<P> = ({ t, b }) => (
  <Z style={{ ...Col, gap: 22, alignItems: "stretch", padding: "0 60px" }}>
    <Pop t={t} en={0}><T s={52} style={{ textAlign: "center" }}>Díselo tal cual:</T></Pop>
    {["“Agrégale un buscador”", "“Avísame si algo se acaba”"].map((x, i) => (
      <Pop key={x} t={t} en={b[i]} style={{ alignSelf: i ? "flex-end" : "flex-start" }}><Caja fondo={i ? color.naranja : color.blanco} style={{ padding: "20px 36px" }}><T s={50} c={i ? color.blanco : color.negro}>{x}</T></Caja></Pop>
    ))}
  </Z>
);
const calendario: React.FC<P> = ({ t, b }) => {
  const p = useP();
  return (
    <Z top={210} style={{ ...Col, gap: 30 }}>
      <div style={{ display: "flex", gap: 14 }}>
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
          <Pop key={i} t={t} en={0.05 + i * 0.05}><Caja style={{ width: 128, height: 170, borderRadius: 20, overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: "100%", background: color.negro, textAlign: "center" }}><T s={40} c={color.blanco} style={{ padding: "4px 0" }}>{d}</T></div>
            <div style={{ flex: 1, display: "flex", alignItems: "center" }}><Palomita s={78} p={p(t, b[0] + i * 0.17, "golpe")} /></div>
          </Caja></Pop>
        ))}
      </div>
      <Pop t={t} en={b[0]}><T s={58}><span style={{ color: color.naranja }}>1 semana</span> junto al Excel</T></Pop>
    </Z>
  );
};
const cuadra: React.FC<P> = ({ t, b }) => (
  <Z style={{ ...Col, gap: 26 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
      <Pop t={t} en={0}><Hoja w={340} /></Pop>
      <Pop t={t} en={b[0]} golpe><T s={150} c={color.naranja}>=</T></Pop>
      <Pop t={t} en={0.15}><Sistema w={400} /></Pop>
    </div>
    <Pop t={t} en={b[1]} style={{ display: "flex", alignItems: "center", gap: 20 }}><Palomita s={70} /><T s={56}>Que todo cuadre</T></Pop>
  </Z>
);
const tiempo: React.FC<P> = ({ t, b }) => (
  <Z style={{ gap: 48 }}>
    <Pop t={t} en={0}>
      <svg width="280" height="280" viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="#fff" stroke="#141414" strokeWidth="10" />
        <path d="M100 100 V48" stroke="#141414" strokeWidth="12" strokeLinecap="round" transform={`rotate(${-t * 40} 100 100)`} />
        <path d="M100 100 V30" stroke="#FD6623" strokeWidth="9" strokeLinecap="round" transform={`rotate(${-t * 260} 100 100)`} /><circle cx="100" cy="100" r="10" fill="#141414" /></svg>
    </Pop>
    <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
      <Pop t={t} en={b[0]}><T s={66}>¿Cuánto tiempo<br /><span style={{ color: color.naranja }}>ahorraste</span>?</T></Pop>
      <Pop t={t} en={b[1]} golpe><Caja fondo={color.negro} style={{ padding: "12px 34px", width: "fit-content" }}><T s={50} c={color.blanco}>Cuéntame</T></Caja></Pop>
    </div>
  </Z>
);
const tutoriales: React.FC<P> = ({ t, b }) => (
  <Z style={{ ...Col, gap: 30 }}>
    <div style={{ display: "flex", gap: 26 }}>
      {[0, 1, 2, 3].map((i) => (
        <Pop key={i} t={t} en={0.1 + i * 0.16} golpe><Caja fondo={i === 1 ? color.naranja : color.blanco} style={{ width: 190, height: 250, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="84" height="84" viewBox="0 0 84 84"><path d="M22 12 L70 42 L22 72 Z" fill={i === 1 ? "#fff" : "#141414"} stroke={i === 1 ? "#fff" : "#141414"} strokeWidth="8" strokeLinejoin="round" /></svg>
        </Caja></Pop>
      ))}
    </div>
    <Pop t={t} en={b[0]}><T s={62}>¿Quieres más <span style={{ color: color.naranja }}>tutoriales</span>?</T></Pop>
  </Z>
);
const cierre: React.FC<P> = ({ t, b }) => (
  <Z style={{ ...Col, gap: 34 }}>
    <T s={104} style={{ textAlign: "center" }}>
      {["Esta", "cuenta", "es", "para", "ti"].map((w, i) => (
        <React.Fragment key={w}><span style={{ color: i === 4 && t >= b[i] ? color.naranja : color.negro, opacity: t >= b[i] ? 1 : 0.18 }}>{w}</span>{i === 1 ? <br /> : " "}</React.Fragment>
      ))}
    </T>
    <Pop t={t} en={b[4] + 0.2}><Caja fondo={color.negro} style={{ padding: "12px 36px" }}><T s={46} c={color.blanco}>@manuelnocode</T></Caja></Pop>
  </Z>
);
export const ANIM = { transforma, siluetas, flujo, etiquetas, archivos, subir, preguntas, tip, miniapp, truco, sincon, cambios, calendario, cuadra, tiempo, tutoriales, cierre } satisfies Record<string, React.FC<P>>;
