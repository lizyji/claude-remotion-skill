// B-rolls para el formato "franja": 1080×600 (2.5 de 8 in). Contenido útil: y 170–495;
// abajo van los subtítulos (y≈548) y arriba la UI de Instagram.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Camion, Descarga, Hoja, Lote, Reclamo, Sistema, Tablero } from "./Iconos";

const { color, font } = theme;
export type Escena = { id: string; tipo: string; start: number; end: number; src?: string; desde?: number; texto?: string; y?: number; hitos?: number[] };

const Titulo: React.FC<{ s?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s = 64, c = color.negro, children, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: s, lineHeight: 1.08, color: c, letterSpacing: "-0.01em", ...style }}>{children}</div>
);
const Pill: React.FC<{ children: React.ReactNode; negro?: boolean; s?: number; style?: React.CSSProperties }> = ({ children, negro, s = 36, style }) => (
  <div style={{ background: negro ? color.negro : color.naranja, color: color.blanco, fontFamily: font.texto, fontWeight: 600, fontSize: s, lineHeight: 1.2, padding: "10px 28px", borderRadius: 999, whiteSpace: "nowrap", ...style }}>{children}</div>
);
const Zona: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 60, width: 960, top: 172, height: 322, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>{children}</div>
);
// spring desde un segundo dado de la escena
const useP = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (s: number, k: "suave" | "golpe" | "rapido" = "suave") => spring({ frame: frame - Math.round(s * fps), fps, config: theme.spring[k] });
};
const sube = (p: number, d = 36): React.CSSProperties => ({ opacity: Math.min(1, p), transform: `translateY(${(1 - p) * d}px) scale(${0.92 + 0.08 * p})` });
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Flecha: React.FC<{ p: number; w?: number }> = ({ p, w = 90 }) => (
  <svg width={w} height={40} viewBox={`0 0 ${w} 40`} style={{ flexShrink: 0, opacity: p > 0.04 ? 1 : 0 }}>
    <path d={`M4 20 H${4 + (w - 14) * p}`} stroke={color.negro} strokeWidth={6} strokeLinecap="round" />
    <path d={`M${w - 24} 6 L${w - 6} 20 L${w - 24} 34`} fill="none" stroke={color.negro} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.85 ? 1 : 0} />
  </svg>
);
const Nodo: React.FC<{ p: number; icono: React.ReactNode; texto: string; activo?: boolean; w?: number }> = ({ p, icono, texto, activo, w = 248 }) => (
  <div style={{ ...sube(p), width: w, height: 250, background: color.blanco, border: `${activo ? 6 : 3}px solid ${activo ? color.naranja : color.negro}`, borderRadius: 28, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
    {icono}
    <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 33, lineHeight: 1.12, color: color.negro, textAlign: "center" }}>{texto}</div>
  </div>
);

const Vista: React.FC<{ e: Escena }> = ({ e }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = useP();
  const t = frame / fps;
  const h = e.hitos ?? [];
  switch (e.tipo) {
    case "stock": {
      const p = P(0.12, "suave");
      return (
        <AbsoluteFill style={{ background: color.negro }}>
          <OffthreadVideo src={staticFile(e.src!)} muted startFrom={Math.round((e.desde ?? 0) * fps)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${e.y ?? 50}%` }} />
          {e.texto ? <div style={{ position: "absolute", left: 60, top: 392, ...sube(p, 24) }}><Pill s={40}>{e.texto}</Pill></div> : null}
        </AbsoluteFill>
      );
    }
    case "reclamos200": {
      // 200 puntos = 200 reclamos
      const n = interpolate(t, [0.05, 0.75], [0, 200], { ...clamp, easing: theme.ease.out });
      return (
        <Zona style={{ gap: 44 }}>
          <div style={{ width: 400 }}>
            <Titulo s={190} c={color.naranja} style={{ lineHeight: 0.95 }}>{Math.round(n)}</Titulo>
            <Titulo s={50}>reclamos de garantía</Titulo>
          </div>
          <div style={{ width: 510, display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 7 }}>
            {Array.from({ length: 200 }, (_, i) => (
              <div key={i} style={{ aspectRatio: "1", borderRadius: 99, background: color.negro, opacity: i < n ? 1 : 0.1 }} />
            ))}
          </div>
        </Zona>
      );
    }
    case "pastel": {
      // 92 de 200 = 46 % (reporte que aparece en la grabación de Manuel, datos de ejemplo)
      const k = interpolate(t, [0.1, 0.85], [0, 0.46], { ...clamp, easing: theme.ease.out });
      const a = Math.max(k, 0.004) * Math.PI * 2 - Math.PI / 2;
      const R = 140;
      const g = P(h[0] ?? 0.9, "golpe");
      return (
        <Zona style={{ gap: 60 }}>
          <svg width={310} height={310} viewBox="-155 -155 310 310" style={{ transform: `scale(${1 + 0.03 * Math.sin(Math.min(1, g) * Math.PI)})` }}>
            <circle r={R} fill={color.blanco} stroke={color.negro} strokeWidth={5} />
            <path d={`M0 0 L0 ${-R} A${R} ${R} 0 0 1 ${R * Math.cos(a)} ${R * Math.sin(a)} Z`} fill={color.naranja} stroke={color.negro} strokeWidth={5} strokeLinejoin="round" opacity={k > 0.004 ? 1 : 0} />
          </svg>
          <div style={{ width: 540 }}>
            <div style={sube(P(0.1))}><Titulo s={76}>Casi la mitad</Titulo></div>
            <div style={{ ...sube(g), marginTop: 18, display: "flex" }}><Pill s={52}>Misma falla</Pill></div>
            <div style={{ fontFamily: font.texto, fontSize: 26, color: color.gris, marginTop: 20, opacity: P(0.3) }}>Datos de ejemplo</div>
          </div>
        </Zona>
      );
    }
    case "proveedor": {
      const g = P(h[0] ?? 0.9, "golpe");
      return (
        <Zona style={{ flexDirection: "column", gap: 20 }}>
          <div style={sube(P(0.02, "rapido"))}><Titulo s={72}>Casi todos: <span style={{ color: color.naranja }}>1 proveedor</span></Titulo></div>
          <div style={{ display: "flex", gap: 26, alignItems: "center", height: 200 }}>
            {[0, 1, 2, 3, 4].map((i) => {
              const c = i === 2;
              const p = P(0.08 + i * 0.07);
              return (
                <div key={i} style={{ opacity: p * (c ? 1 : 1 - 0.65 * Math.min(1, g)), transform: `translateX(${(1 - p) * -60}px) scale(${c ? 1 + 0.28 * g : 1})`, margin: c ? "0 26px" : 0 }}>
                  <Camion s={142} acento={c && g > 0.2 ? color.naranja : color.blanco} />
                </div>
              );
            })}
          </div>
        </Zona>
      );
    }
    case "sinprogramar":
      return (
        <Zona style={{ gap: 44 }}>
          <div style={sube(P(0, "rapido"))}><Tablero s={250} h={[18, 34, 26, 44].map((v, i) => v * Math.min(1, P(0.12 + i * 0.08)))} /></div>
          <div>
            <div style={sube(P(0.06))}><Titulo s={76}>Dashboard<br />de garantías</Titulo></div>
            <div style={{ ...sube(P(0.35, "golpe")), marginTop: 20, display: "flex" }}><Pill s={46}>sin programar</Pill></div>
          </div>
        </Zona>
      );
    case "pasos":
      return (
        <Zona style={{ flexDirection: "column", gap: 28 }}>
          <div style={sube(P(0, "rapido"))}><Titulo s={78}>Paso a paso</Titulo></div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {["Archivos", "Proyecto", "Tablero"].map((x, i) => (
              <React.Fragment key={x}>
                {i ? <Flecha p={Math.min(1, P(0.1 + i * 0.22))} w={62} /> : null}
                <div style={{ ...sube(P(0.12 + i * 0.22)), display: "flex", alignItems: "center", gap: 14, background: color.blanco, border: "3px solid #141414", borderRadius: 24, padding: "20px 24px" }}>
                  <div style={{ width: 58, height: 58, borderRadius: 14, background: color.naranja, color: color.blanco, fontFamily: font.titulo, fontWeight: 700, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</div>
                  <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 34, color: color.negro }}>{x}</div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </Zona>
      );
    case "dosexcel":
      return (
        <Zona style={{ gap: 36 }}>
          {[["Excel 1", "Reclamos"], ["Excel 2", "Lotes de fabricación"]].map(([a, b], i) => (
            <div key={a} style={{ ...sube(P(0.02 + i * 0.3, "golpe")), width: 462, height: 270, background: color.blanco, border: "3px solid #141414", borderRadius: 28, boxSizing: "border-box", padding: "0 26px", display: "flex", alignItems: "center", gap: 20 }}>
              <Hoja s={150} />
              <div>
                <Pill s={32} style={{ padding: "6px 20px", display: "inline-block" }}>{a}</Pill>
                <Titulo s={42} style={{ marginTop: 16 }}>{b}</Titulo>
              </div>
            </div>
          ))}
        </Zona>
      );
    case "columnas": {
      const cols: [string, number][] = [["Fecha", 170], ["Modelo", 190], ["Lo que dijo el cliente", 390], ["Estatus", 190]];
      return (
        <Zona style={{ flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
          <div style={sube(P(0, "rapido"))}><Titulo s={50}>Excel 1 · <span style={{ color: color.naranja }}>Reclamos</span></Titulo></div>
          <div style={{ display: "flex", border: "3px solid #141414", borderRadius: 20, overflow: "hidden", background: color.blanco }}>
            {cols.map(([c, w], i) => {
              const p = P(0.12 + i * 0.26);
              return (
                <div key={c} style={{ width: w, height: 226, borderLeft: i ? "3px solid #141414" : "none", opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
                  <div style={{ height: 74, background: i === 2 ? color.naranja : color.negro, color: color.blanco, fontFamily: font.texto, fontWeight: 600, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", whiteSpace: "nowrap" }}>{c}</div>
                  {[0.7, 0.55, 0.78].map((r, k) => (
                    <div key={k} style={{ height: 14, borderRadius: 9, background: color.gris, opacity: 0.28, width: `${r * 100}%`, margin: "26px auto 0 22px" }} />
                  ))}
                </div>
              );
            })}
          </div>
        </Zona>
      );
    }
    case "sistema": {
      const dy = 5 * Math.sin(frame / 5);
      return (
        <Zona style={{ gap: 22 }}>
          <Nodo p={P(0, "rapido")} w={270} icono={<Sistema s={128} />} texto="Tu sistema" />
          <Flecha p={Math.min(1, P(0.3))} />
          <Nodo p={P(0.4)} w={224} icono={<Descarga s={112} dy={dy} />} texto="Descargar" />
          <Flecha p={Math.min(1, P(0.75))} />
          <Nodo p={P(0.9, "golpe")} w={250} activo icono={<Hoja s={128} />} texto="Excel" />
        </Zona>
      );
    }
    case "relacion":
      return (
        <Zona style={{ gap: 20 }}>
          <Nodo p={P(0, "rapido")} w={240} icono={<Reclamo s={128} />} texto="Reclamo" />
          <Flecha p={Math.min(1, P(0.25))} />
          <Nodo p={P(0.35)} w={240} icono={<Lote s={128} />} texto="Lote" />
          <Flecha p={Math.min(1, P(0.65))} />
          <Nodo p={P(0.78, "golpe")} w={250} activo icono={<Camion s={138} />} texto="Proveedor" />
        </Zona>
      );
    case "actualiza": {
      const p2 = P(0.7, "golpe");
      return (
        <Zona style={{ gap: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
            <div style={sube(P(0, "rapido"))}><Hoja s={150} /></div>
            <Flecha p={Math.min(1, P(0.3))} w={72} />
            <div style={sube(P(0.4))}><Tablero s={190} h={[18 + 16 * p2, 34 - 8 * p2, 26 + 12 * p2, 30 + 20 * p2]} /></div>
          </div>
          <div style={sube(P(0.2))}><Titulo s={58}>Se actualiza<br />cuando subes<br /><span style={{ color: color.naranja }}>tus Excel</span></Titulo></div>
        </Zona>
      );
    }
    case "switch": {
      const k = Math.min(1, P(h[0] ?? 0.7, "rapido"));
      return (
        <Zona style={{ gap: 44 }}>
          <div style={sube(P(0, "rapido"))}><Titulo s={78}>Versión<br /><span style={{ color: k > 0.5 ? color.naranja : color.negro }}>automática</span></Titulo></div>
          <div style={{ ...sube(P(0.08)), width: 330, height: 170, borderRadius: 99, border: "5px solid #141414", background: k > 0.5 ? color.naranja : color.blanco, position: "relative", boxSizing: "border-box" }}>
            <div style={{ position: "absolute", top: 13, left: 13 + 160 * k, width: 134, height: 134, borderRadius: 99, background: k > 0.5 ? color.blanco : color.negro, boxSizing: "border-box", border: "5px solid #141414" }} />
          </div>
        </Zona>
      );
    }
    case "erp": {
      const dy = 6 * Math.sin(frame / 5);
      const f = P(h[1] ?? 3.6, "golpe");
      return (
        <Zona style={{ gap: 18 }}>
          <Nodo p={P(0, "rapido")} w={236} icono={<Sistema s={128} />} texto="ERP" />
          <Flecha p={Math.min(1, P((h[0] ?? 1.2) - 0.25))} w={84} />
          <Nodo p={P(h[0] ?? 1.2)} w={262} activo={f < 0.3} icono={<Descarga s={112} dy={dy} />} texto="Descarga automática" />
          <Flecha p={Math.min(1, P((h[1] ?? 3.6) - 0.25))} w={84} />
          <Nodo p={f} w={250} activo icono={<Tablero s={134} />} texto="Tablero" />
        </Zona>
      );
    }
    case "vivo": {
      const v = [0, 1, 2, 3, 4, 5].map((i) => (0.5 + 0.38 * Math.sin(t * 2.6 + i * 1.3)) * Math.min(1, P(0.05 + i * 0.05)));
      const lat = 0.5 + 0.5 * Math.sin(t * 7);
      return (
        <Zona style={{ gap: 44 }}>
          <div style={{ ...sube(P(0, "rapido")), width: 470, height: 300, background: color.blanco, border: "3px solid #141414", borderRadius: 28, boxSizing: "border-box", padding: "30px 34px", display: "flex", alignItems: "flex-end", gap: 20 }}>
            {v.map((x, i) => <div key={i} style={{ flex: 1, height: `${x * 100}%`, background: i === 5 ? color.naranja : color.negro, borderRadius: 6 }} />)}
          </div>
          <div style={{ width: 440 }}>
            <div style={sube(P(0.1))}><Titulo s={66}>Tu tablero</Titulo></div>
            <div style={{ ...sube(P(h[0] ?? 0.9, "golpe")), marginTop: 20, display: "flex" }}>
              <Pill s={42} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ width: 22, height: 22, borderRadius: 99, background: color.blanco, opacity: 0.35 + 0.65 * lat }} />En tiempo real
              </Pill>
            </div>
          </div>
        </Zona>
      );
    }
    case "pregunta":
      return (
        <Zona style={{ flexDirection: "column", textAlign: "center" }}>
          <div style={sube(P(0, "rapido"))}><Titulo s={92}>¿Qué digitalizamos</Titulo></div>
          <div style={sube(P(0.22, "golpe"))}><Titulo s={92} c={color.naranja}>después?</Titulo></div>
        </Zona>
      );
    case "claude":
      return (
        <Zona>
          <div style={{ ...sube(P(0, "golpe")), background: color.blanco, border: "3px solid #141414", borderRadius: 32, padding: "58px 80px" }}>
            <Img src={staticFile(e.src!)} style={{ width: 640, display: "block" }} />
          </div>
        </Zona>
      );
  }
  return null;
};

export const EscenaView: React.FC<{ e: Escena }> = ({ e }) => (
  <AbsoluteFill style={{ background: color.verde, overflow: "hidden" }}>
    <Vista e={e} />
  </AbsoluteFill>
);

// Cierre a pantalla completa (Manuel ya terminó de hablar)
export const CierrePregunta: React.FC = () => {
  const P = useP();
  return (
    <AbsoluteFill style={{ background: color.verde, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={sube(P(0.02, "rapido"))}><Titulo s={124}>¿Qué</Titulo></div>
      <div style={sube(P(0.12, "rapido"))}><Titulo s={124}>digitalizamos</Titulo></div>
      <div style={sube(P(0.26, "golpe"))}><Titulo s={150}>después?</Titulo></div>
    </AbsoluteFill>
  );
};
