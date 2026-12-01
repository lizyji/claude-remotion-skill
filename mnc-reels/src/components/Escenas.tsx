// Escenas animadas a la medida para el panel de B-roll (tipo "escena" en reel.json).
// Reglas MNC: colores planos, tarjetas blancas con borde negro, píldoras negro/naranja,
// íconos de línea negra con acentos naranja. Nada de degradados ni interfaces que finjan
// ser de un producto real: los chats y la tienda son genéricos, sin marcas.
// Los tiempos "at" de las props son ABSOLUTOS (segundos del reel ya recortado).
import React from "react";
import { Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";
import { Check, Pildora, Tarjeta } from "./Base";

const { color, font, card } = theme;
type P = Record<string, any>;

// Reloj de la escena: t absoluto + resorte que arranca en un instante absoluto
const useReloj = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = start + frame / fps;
  const ap = (at: number, preset: keyof typeof theme.spring = "suave") =>
    spring({ frame: frame - Math.round((at - start) * fps), fps, config: theme.spring[preset] });
  const lin = (a: number, b: number, from = 0, to = 1) =>
    interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: theme.ease.inOut });
  return { t, ap, lin, frame, fps };
};

// Entrada con resorte (opacidad + subida + escala)
const Pop: React.FC<{ p: number; children: React.ReactNode; style?: React.CSSProperties; desde?: number }> = ({ p, children, style, desde = 0.85 }) => (
  <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px) scale(${interpolate(p, [0, 1], [desde, 1])})`, ...style }}>
    {children}
  </div>
);

// Golpe de zoom: entra grande y se asienta
const Golpe: React.FC<{ p: number; children: React.ReactNode; style?: React.CSSProperties; rot?: number }> = ({ p, children, style, rot = 0 }) => (
  <div style={{ opacity: Math.min(1, p * 2), transform: `scale(${interpolate(p, [0, 1], [1.7, 1])}) rotate(${rot}deg)`, ...style }}>{children}</div>
);

const T: React.FC<{ children: React.ReactNode; size?: number; c?: string; style?: React.CSSProperties; peso?: number; texto?: boolean }> = ({
  children,
  size = 64,
  c = color.negro,
  style,
  peso,
  texto,
}) => (
  <div style={{ fontFamily: texto ? font.texto : font.titulo, fontWeight: peso ?? (texto ? 600 : 700), fontSize: size, lineHeight: 1.12, color: c, textAlign: "center", ...style }}>
    {children}
  </div>
);

// Resalta en naranja las palabras entre *asteriscos*
const Marca: React.FC<{ s: string; c?: string }> = ({ s, c = color.naranja }) => (
  <>
    {s.split(/(\*[^*]+\*)/g).map((x, i) =>
      x.startsWith("*") ? (
        <span key={i} style={{ color: c, whiteSpace: x.includes("-") ? "nowrap" : undefined }}>
          {x.slice(1, -1)}
        </span>
      ) : (
        <React.Fragment key={i}>{x}</React.Fragment>
      ),
    )}
  </>
);

// ───────────── Íconos (línea negra + acento naranja) ─────────────

export const Brujula: React.FC<{ size?: number; ang?: number }> = ({ size = 300, ang = 35 }) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="92" fill={color.naranja} stroke={color.negro} strokeWidth="5" />
    <circle cx="100" cy="100" r="70" fill={color.blanco} stroke={color.negro} strokeWidth="5" />
    {[0, 90, 180, 270].map((a) => (
      <line key={a} x1="100" y1="36" x2="100" y2="48" stroke={color.negro} strokeWidth="6" strokeLinecap="round" transform={`rotate(${a} 100 100)`} />
    ))}
    {[45, 135, 225, 315].map((a) => (
      <circle key={a} cx="100" cy="40" r="3.5" fill={color.negro} transform={`rotate(${a} 100 100)`} />
    ))}
    <g transform={`rotate(${ang} 100 100)`}>
      <path d="M100 46 L114 100 L86 100 Z" fill={color.naranja} stroke={color.negro} strokeWidth="4" strokeLinejoin="round" />
      <path d="M100 154 L114 100 L86 100 Z" fill={color.negro} stroke={color.negro} strokeWidth="4" strokeLinejoin="round" />
    </g>
    <circle cx="100" cy="100" r="9" fill={color.blanco} stroke={color.negro} strokeWidth="4" />
  </svg>
);

const Telefono: React.FC<{ size?: number; c?: string; rot?: number }> = ({ size = 56, c = color.blanco, rot = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ transform: `rotate(${rot}deg)` }}>
    <path
      fill={c}
      d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"
    />
  </svg>
);

const Persona: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="38" r="17" fill="none" stroke={color.negro} strokeWidth="6" />
    <path d="M18 86 C22 64 78 64 82 86" fill="none" stroke={color.negro} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

const Engrane: React.FC<{ size?: number; rot?: number }> = ({ size = 260, rot = 0 }) => {
  const dientes = 10;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ transform: `rotate(${rot}deg)` }}>
      {Array.from({ length: dientes }).map((_, i) => (
        <rect key={i} x="88" y="8" width="24" height="34" rx="6" fill={color.negro} transform={`rotate(${(360 / dientes) * i} 100 100)`} />
      ))}
      <circle cx="100" cy="100" r="66" fill={color.negro} />
      <circle cx="100" cy="100" r="34" fill={color.naranja} stroke={color.blanco} strokeWidth="6" />
    </svg>
  );
};

const FlechaArriba: React.FC<{ size?: number; p?: number }> = ({ size = 220, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <g style={{ transform: `translateY(${(1 - p) * 30}px)`, opacity: p }}>
      <path d="M50 8 L86 46 L62 46 L62 92 L38 92 L38 46 L14 46 Z" fill={color.naranja} stroke={color.negro} strokeWidth="4" strokeLinejoin="round" />
    </g>
  </svg>
);

const Bandera: React.FC<{ size?: number }> = ({ size = 150 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <line x1="26" y1="10" x2="26" y2="92" stroke={color.negro} strokeWidth="7" strokeLinecap="round" />
    <path d="M29 13 L82 26 L29 42 Z" fill={color.naranja} stroke={color.negro} strokeWidth="5" strokeLinejoin="round" />
    <ellipse cx="26" cy="92" rx="18" ry="5" fill={color.negro} />
  </svg>
);

const Tache: React.FC<{ p: number; w?: number }> = ({ p, w = 100 }) => (
  <div
    style={{
      position: "absolute",
      left: "-4%",
      top: "50%",
      height: 10,
      width: `${108 * p}%`,
      background: color.naranja,
      borderRadius: 6,
      transform: "rotate(-6deg)",
      maxWidth: `${w + 8}%`,
    }}
  />
);

// ───────────── Escenas ─────────────

// B1 · Llamada entrante genérica (sin foto ni nombre real)
const Llamada: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { t, ap, frame } = useReloj(s);
  const contesto = p.contesta != null && t >= p.contesta;
  const tc = contesto ? ap(p.contesta, "rapido") : 0;
  const sacude = contesto ? 0 : Math.sin(frame * 1.6) * 2.2 * (Math.floor(frame / 10) % 2);
  const segs = contesto ? Math.floor(t - p.contesta) : 0;
  return (
    <Tarjeta style={{ width: 600, padding: "48px 40px", display: "flex", flexDirection: "column", alignItems: "center", transform: `rotate(${sacude}deg)` }}>
      <div style={{ position: "relative", width: 200, height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {!contesto
          ? [0, 1].map((k) => {
              const ph = ((frame / 30 + k * 0.5) % 1);
              return (
                <div
                  key={k}
                  style={{ position: "absolute", width: 200, height: 200, borderRadius: 999, border: `5px solid ${color.naranja}`, transform: `scale(${1 + ph * 0.45})`, opacity: 1 - ph }}
                />
              );
            })
          : null}
        <div style={{ width: 190, height: 190, borderRadius: 999, background: color.verde, border: card.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Persona size={130} />
        </div>
      </div>
      <T size={84} style={{ marginTop: 26 }}>
        {p.nombre}
      </T>
      <T texto size={36} c={color.gris} peso={400} style={{ marginTop: 6 }}>
        {contesto ? `En llamada · 00:0${Math.min(9, segs)}` : "Llamada entrante…"}
      </T>
      <div style={{ display: "flex", gap: 120, marginTop: 40, height: 120, opacity: 1 - tc * 0.0 }}>
        <div style={{ width: 120, height: 120, borderRadius: 999, background: color.negro, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${contesto ? 1 : 1})` }}>
          <Telefono rot={135} />
        </div>
        {!contesto ? (
          <div style={{ width: 120, height: 120, borderRadius: 999, background: color.naranja, border: card.border, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.06 * Math.sin(frame / 3)})` }}>
            <Telefono />
          </div>
        ) : null}
      </div>
    </Tarjeta>
  );
};

// B2 · Pregunta → respuesta golpe
const Pregunta: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap } = useReloj(s);
  const a = ap(p.at ?? s);
  const b = ap(p.atR, "golpe");
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
      <Pop p={a}>
        <div style={{ position: "relative" }}>
          <Tarjeta style={{ padding: "34px 52px", borderRadius: 40 }}>
            <T size={76}>{p.pregunta}</T>
          </Tarjeta>
          <div style={{ position: "absolute", left: 70, bottom: -26, width: 44, height: 44, background: color.blanco, borderRight: card.border, borderBottom: card.border, transform: "rotate(45deg)" }} />
        </div>
      </Pop>
      <Golpe p={b} rot={-4}>
        <div style={{ background: color.naranja, border: card.border, borderRadius: 32, padding: "22px 70px" }}>
          <T size={130} c={color.blanco}>
            {p.respuesta}
          </T>
        </div>
      </Golpe>
    </div>
  );
};

// Burbujas de chat genéricas (Tú / IA / Tío). lado: "izq" | "der"
const Burbujas: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, t } = useReloj(s);
  return (
    <div style={{ width: 940, display: "flex", flexDirection: "column", gap: 26 }}>
      {p.titulo ? (
        <Pop p={ap(p.titulo.at ?? s)} style={{ alignSelf: "center", marginBottom: 6 }}>
          <Pildora tono="negro">{p.titulo.texto}</Pildora>
        </Pop>
      ) : null}
      {(p.items as P[]).map((it, i) => {
        const pi = ap(it.at);
        const der = it.lado === "der";
        const fondo = it.tono === "naranja" ? color.naranja : it.tono === "negro" ? color.negro : color.blanco;
        const tx = it.tono === "naranja" || it.tono === "negro" ? color.blanco : color.negro;
        const escribiendo = it.escribe != null && t >= it.escribe && t < it.at;
        if (t < (it.escribe ?? it.at) - 0.05 && pi < 0.01) return <div key={i} style={{ height: 0 }} />;
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: der ? "flex-end" : "flex-start" }}>
            {it.quien ? (
              <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 28, color: color.gris, margin: der ? "0 18px 6px 0" : "0 0 6px 18px" }}>{it.quien}</div>
            ) : null}
            {escribiendo ? (
              <div style={{ background: fondo, border: card.border, borderRadius: 36, padding: "26px 36px", display: "flex", gap: 14 }}>
                {[0, 1, 2].map((k) => (
                  <div key={k} style={{ width: 18, height: 18, borderRadius: 9, background: tx, opacity: 0.35 + 0.65 * Math.abs(Math.sin((t - it.escribe) * 6 - k * 0.7)) }} />
                ))}
              </div>
            ) : (
              <Pop p={pi} style={{ transformOrigin: der ? "100% 100%" : "0% 100%", maxWidth: 820 }}>
                <div
                  style={{
                    background: fondo,
                    border: card.border,
                    borderRadius: 40,
                    borderBottomRightRadius: der ? 10 : 40,
                    borderBottomLeftRadius: der ? 40 : 10,
                    padding: "26px 40px",
                  }}
                >
                  <T texto size={it.size ?? 50} c={tx} style={{ textAlign: "left", lineHeight: 1.22 }}>
                    <Marca s={it.texto} c={it.tono === "naranja" ? color.negro : color.naranja} />
                  </T>
                </div>
              </Pop>
            )}
          </div>
        );
      })}
    </div>
  );
};

// Texto en líneas que entran con la voz. Cada línea: {texto (con *naranja*), at, size, texto?:bool, c, pill, tachar}
const Texto: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, lin } = useReloj(s);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: p.gap ?? 18, width: 960 }}>
      {(p.lineas as P[]).map((l, i) => {
        const pi = ap(l.at, l.golpe ? "golpe" : "suave");
        const tach = l.tachar != null ? lin(l.tachar, l.tachar + 0.35) : 0;
        const contenido = (
          <div style={{ position: "relative", display: "inline-block" }}>
            <T size={l.size ?? 72} texto={l.texto_} c={l.c ?? (tach > 0 ? color.gris : color.negro)} peso={l.peso}>
              <Marca s={l.texto} />
            </T>
            {l.tachar != null ? <Tache p={tach} /> : null}
          </div>
        );
        const cuerpo = l.pill ? (
          <div style={{ background: l.pill === "naranja" ? color.naranja : l.pill === "blanco" ? color.blanco : color.negro, border: card.border, borderRadius: 999, padding: "12px 40px" }}>
            <T size={l.size ?? 40} texto c={l.pill === "blanco" ? color.negro : color.blanco}>
              <Marca s={l.texto} c={l.pill === "naranja" ? color.negro : color.naranja} />
            </T>
          </div>
        ) : (
          contenido
        );
        return l.golpe ? (
          <Golpe key={i} p={pi} rot={l.rot ?? 0}>
            {cuerpo}
          </Golpe>
        ) : (
          <Pop key={i} p={pi} style={{ opacity: Math.min(1, pi * 1.4) * (tach > 0 ? 1 - 0.35 * tach : 1) }}>
            {cuerpo}
          </Pop>
        );
      })}
    </div>
  );
};

// B5 · "Curso" (gris) contra "Construye algo real" (naranja)
const Versus: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, lin } = useReloj(s);
  const a = ap(s + 0.05);
  const g = ap(p.at, "golpe");
  const pierde = lin(p.at, p.at + 0.4);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 28, width: 960, justifyContent: "center" }}>
      <Pop p={a}>
        <div style={{ transform: `scale(${1 - 0.18 * pierde})`, opacity: 1 - 0.45 * pierde, position: "relative" }}>
          <Tarjeta style={{ width: 330, height: 330, display: "flex", alignItems: "center", justifyContent: "center", borderColor: color.gris }}>
            <div style={{ position: "relative" }}>
              <T size={80} c={color.gris}>
                {p.perdedor}
              </T>
              <Tache p={pierde} />
            </div>
          </Tarjeta>
        </div>
      </Pop>
      <Pop p={a}>
        <div style={{ width: 96, height: 96, borderRadius: 999, background: color.negro, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - pierde }}>
          <T size={38} c={color.blanco}>
            VS
          </T>
        </div>
      </Pop>
      <div style={{ position: "relative", opacity: Math.max(0.25, Math.min(1, g * 2)) }}>
        <div style={{ transform: `scale(${t2(g)})` }}>
          <div style={{ width: 440, height: 400, background: color.naranja, border: card.border, borderRadius: card.radius, display: "flex", alignItems: "center", justifyContent: "center", padding: 30, boxSizing: "border-box" }}>
            <T size={78} c={color.blanco}>
              {p.ganador}
            </T>
          </div>
          <div style={{ position: "absolute", right: -22, top: -22 }}>
            <Check size={86} p={ap(p.at + 0.25)} />
          </div>
        </div>
      </div>
    </div>
  );
};
const t2 = (g: number) => interpolate(g, [0, 1], [0.6, 1.04]);

// B6 · "Aprendes más rápido" con flecha hacia arriba
const Flecha: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, frame } = useReloj(s);
  const f = ap(p.atFlecha ?? s, "golpe");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
      <div style={{ transform: `translateY(${Math.sin(frame / 8) * 6}px)` }}>
        <FlechaArriba size={260} p={Math.min(1, f)} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <Pop p={ap(p.at)}>
          <T size={96} style={{ textAlign: "left" }}>
            {p.l1}
          </T>
        </Pop>
        <Pop p={ap(p.at2)}>
          <T size={104} c={color.naranja} style={{ textAlign: "left" }}>
            {p.l2}
          </T>
        </Pop>
        {p.nota ? (
          <Pop p={ap(p.atNota)}>
            <T texto size={38} c={color.gris} peso={400} style={{ textAlign: "left", marginTop: 8 }}>
              {p.nota}
            </T>
          </Pop>
        ) : null}
      </div>
    </div>
  );
};

// B7 · Logos reales (en blanco y negro) + "Una" en naranja
const Logos: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, lin } = useReloj(s);
  const una = p.una ? ap(p.una.at, "golpe") : 0;
  const baja = p.una ? lin(p.una.at, p.una.at + 0.3) : 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ display: "flex", gap: 26, transform: `scale(${1 - 0.1 * baja})`, opacity: 1 - 0.25 * baja }}>
        {(p.items as P[]).map((it, i) => (
          <Pop key={i} p={ap(it.at)}>
            <Tarjeta style={{ width: 290, height: 300, padding: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
              <Img src={staticFile(it.src)} style={{ width: 140, height: 140, objectFit: "contain" }} />
              <T texto size={42} peso={600}>
                {it.nombre}
              </T>
            </Tarjeta>
          </Pop>
        ))}
      </div>
      {p.una ? (
        <Golpe p={una} rot={-3}>
          <div style={{ background: color.naranja, border: card.border, borderRadius: 26, padding: "8px 60px" }}>
            <T size={104} c={color.blanco}>
              {p.una.texto}
            </T>
          </div>
        </Golpe>
      ) : null}
    </div>
  );
};

// Video real (stock con licencia libre) en tarjeta + chips/etiquetas que entran con la voz
const VideoChips: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, frame, fps, lin } = useReloj(s);
  const z = 1 + 0.06 * (frame / fps) / 4;
  const alto = p.alto ?? 470;
  return (
    <div style={{ position: "relative", width: 960, height: alto }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: card.radius, border: card.border, overflow: "hidden", background: color.negro }}>
        <OffthreadVideo
          src={staticFile(p.video)}
          muted
          startFrom={Math.round((p.desde ?? 0) * fps)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos ?? "50% 40%", transform: `scale(${z})` }}
        />
      </div>
      {p.titulo ? (
        <Pop p={ap(p.titulo.at ?? s)} style={{ position: "absolute", top: -30, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pildora tono={p.titulo.tono ?? "negro"} style={{ fontSize: 40, border: card.border }}>
            <Marca s={p.titulo.texto} c={color.naranja} />
          </Pildora>
        </Pop>
      ) : null}
      <div style={{ position: "absolute", left: 28, bottom: 28, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
        {(p.chips ?? []).map((c: P, i: number) => (
          <Pop key={i} p={ap(c.at)} style={{ transformOrigin: "0% 50%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, background: color.blanco, border: card.border, borderRadius: 999, padding: "10px 30px 10px 12px" }}>
              <Check size={52} p={ap(c.at + 0.15)} />
              <T texto size={40} peso={600}>
                {c.texto}
              </T>
            </div>
          </Pop>
        ))}
      </div>
      {p.etiqueta ? (
        <Pop p={ap(p.etiqueta.at)} style={{ position: "absolute", right: 24, bottom: 26, opacity: lin(p.etiqueta.at, p.etiqueta.at + 0.2) }}>
          <Pildora style={{ fontSize: 42, border: card.border }}>{p.etiqueta.texto}</Pildora>
        </Pop>
      ) : null}
    </div>
  );
};

// B9 · Globo de chat largo con "todo el contexto" (barras de texto que se llenan)
const Contexto: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, lin } = useReloj(s);
  const n = 6;
  const anchos = [92, 78, 88, 64, 84, 52];
  return (
    <div style={{ position: "relative", width: 900 }}>
      <Pop p={ap(p.at)} style={{ transformOrigin: "100% 100%" }}>
        <div style={{ marginLeft: 60, background: color.blanco, border: card.border, borderRadius: 40, borderBottomRightRadius: 10, padding: "30px 40px" }}>
          <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 28, color: color.gris, marginBottom: 12 }}>Tú</div>
          {Array.from({ length: n }).map((_, i) => {
            const a = p.at + 0.2 + i * ((p.lleno - p.at) / n);
            return (
              <div key={i} style={{ height: 26, borderRadius: 13, background: color.verde, margin: "14px 0", width: `${anchos[i] * lin(a, a + 0.35)}%` }} />
            );
          })}
        </div>
      </Pop>
      <div style={{ position: "absolute", left: 0, top: -24, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
        {(p.pills as P[]).map((x, i) => (
          <Golpe key={i} p={ap(x.at, "golpe")} rot={i % 2 ? 3 : -3}>
            <Pildora tono={x.tono ?? "naranja"} style={{ fontSize: 46, border: card.border }}>
              {x.texto}
            </Pildora>
          </Golpe>
        ))}
      </div>
    </div>
  );
};

// B9c · "¿Qué se me está escapando?" + signos que aparecen
const Escapa: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, frame } = useReloj(s);
  const pos = [
    [-380, -150, 90],
    [380, -170, 110],
    [-420, 120, 80],
    [410, 110, 96],
    [0, -215, 70],
  ];
  return (
    <div style={{ position: "relative", width: 960, height: 470, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {pos.map(([x, y, sz], i) => {
        const pi = ap((p.atSignos ?? s) + i * 0.32, "golpe");
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 480 + x - sz / 2,
              top: 235 + y - sz / 2 + Math.sin(frame / 9 + i) * 8,
              width: sz,
              height: sz,
              borderRadius: 999,
              background: i % 2 ? color.negro : color.naranja,
              border: card.border,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: Math.min(1, pi * 2),
              transform: `scale(${pi})`,
            }}
          >
            <T size={sz * 0.62} c={color.blanco}>
              ?
            </T>
          </div>
        );
      })}
      <Pop p={ap(p.at)}>
        <div style={{ background: color.negro, border: card.border, borderRadius: 44, borderBottomRightRadius: 10, padding: "34px 50px", maxWidth: 640 }}>
          <T size={70} c={color.blanco}>
            <Marca s={p.texto} />
          </T>
        </div>
      </Pop>
      {p.extra ? (
        <Pop p={ap(p.extra.at)} style={{ position: "absolute", bottom: 4 }}>
          <Pildora style={{ fontSize: 40, border: card.border }}>{p.extra.texto}</Pildora>
        </Pop>
      ) : null}
    </div>
  );
};

// B10 · Ping-pong entre "Tú" e "IA"
const PingPong: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { t, ap } = useReloj(s);
  const per = p.periodo ?? 0.55;
  const k = Math.max(0, (t - p.at) / per);
  const ida = Math.floor(k) % 2 === 0;
  const fr = k % 1;
  const x = ida ? fr : 1 - fr;
  const y = -Math.sin(fr * Math.PI) * 150;
  const golpe = (lado: number) => {
    const d = Math.abs(x - lado);
    return 1 + 0.12 * Math.max(0, 1 - d * 8);
  };
  const A = 210;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <Pop p={ap(s)}>
        <T size={60}>
          <Marca s={p.titulo} />
        </T>
      </Pop>
      <div style={{ position: "relative", width: 900, height: 330 }}>
        <div style={{ position: "absolute", left: 0, bottom: 20, width: A, height: A, borderRadius: 999, background: color.negro, border: card.border, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${golpe(0)})` }}>
          <T size={64} c={color.blanco}>
            Tú
          </T>
        </div>
        <div style={{ position: "absolute", right: 0, bottom: 20, width: A, height: A, borderRadius: 999, background: color.naranja, border: card.border, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${golpe(1)})` }}>
          <T size={64} c={color.blanco}>
            IA
          </T>
        </div>
        <div
          style={{
            position: "absolute",
            left: A + x * (900 - 2 * A) - 30,
            bottom: 20 + A / 2 - 30 - y,
            width: 60,
            height: 60,
            borderRadius: 999,
            background: color.blanco,
            border: card.border,
            opacity: t >= p.at ? 1 : 0,
          }}
        />
        <div style={{ position: "absolute", left: A, right: A, bottom: 18, height: 6, borderRadius: 3, background: color.negro, opacity: 0.9 }} />
      </div>
    </div>
  );
};

// B11 · "A ejecutar" con engrane girando + "Te vas a sorprender"
const Ejecutar: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, frame, t } = useReloj(s);
  const sor = p.sorpresa ? ap(p.sorpresa.at, "golpe") : 0;
  const vel = t > (p.sorpresa?.at ?? 1e9) ? 9 : 4;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <Pop p={ap(s)}>
          <div style={{ position: "relative", width: 250, height: 250 }}>
            <div style={{ position: "absolute", left: 0, top: 0 }}>
              <Engrane size={190} rot={frame * vel} />
            </div>
            <div style={{ position: "absolute", left: 140, top: 128 }}>
              <Engrane size={110} rot={-frame * vel * 1.7 + 18} />
            </div>
          </div>
        </Pop>
        <Pop p={ap(p.at, "golpe")}>
          <T size={100} style={{ textAlign: "left" }}>
            <Marca s={p.texto} />
          </T>
        </Pop>
      </div>
      {p.sorpresa ? (
        <Golpe p={sor} rot={-2}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: color.blanco, border: card.border, borderRadius: 999, padding: "14px 40px" }}>
            <svg width="56" height="56" viewBox="0 0 100 100">
              <path d="M50 4 L60 40 L96 50 L60 60 L50 96 L40 60 L4 50 L40 40 Z" fill={color.naranja} stroke={color.negro} strokeWidth="5" strokeLinejoin="round" />
            </svg>
            <T texto size={52} peso={800}>
              <Marca s={p.sorpresa.texto} />
            </T>
          </div>
        </Golpe>
      ) : null}
    </div>
  );
};

// Ventana de navegador genérica (sin marca ni URL real)
const Navegador: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 900, h = 520 }) => (
  <div style={{ width: w, height: h, background: color.blanco, border: card.border, borderRadius: card.radius, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: 58, borderBottom: card.border, display: "flex", alignItems: "center", gap: 12, padding: "0 24px", background: color.verde }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 18, height: 18, borderRadius: 9, border: `3px solid ${color.negro}`, background: i === 0 ? color.naranja : color.blanco }} />
      ))}
      <div style={{ marginLeft: 20, flex: 1, height: 30, borderRadius: 15, background: color.blanco, border: `2px solid ${color.negro}`, display: "flex", alignItems: "center", paddingLeft: 18, fontFamily: font.texto, fontSize: 20, color: color.gris }}>
        mitienda.com
      </div>
    </div>
    <div style={{ flex: 1, position: "relative", padding: 26 }}>{children}</div>
  </div>
);

// B13 · Tienda genérica en construcción
const TiendaCuerpo: React.FC<{ s: number; p: P; completa?: boolean }> = ({ s, p, completa }) => {
  const { ap, lin } = useReloj(s);
  const at0 = p.at ?? s;
  const e = (i: number) => (completa ? 1 : ap(at0 + i * (p.cada ?? 0.35)));
  const progreso = completa ? 0.7 : lin(at0, at0 + (p.cada ?? 0.35) * 6, 0.1, 0.7);
  return (
    <>
      <Pop p={e(0)}>
        <div style={{ height: 56, borderRadius: 14, background: color.negro, display: "flex", alignItems: "center", padding: "0 22px", justifyContent: "space-between" }}>
          <span style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 30, color: color.blanco }}>Mi tienda</span>
          <div style={{ display: "flex", gap: 10 }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ width: 60, height: 12, borderRadius: 6, background: color.gris }} />
            ))}
          </div>
        </div>
      </Pop>
      <Pop p={e(1)}>
        <div style={{ height: 120, marginTop: 16, borderRadius: 14, background: color.naranja, border: `3px solid ${color.negro}`, display: "flex", alignItems: "center", paddingLeft: 26 }}>
          <div>
            <div style={{ width: 300, height: 22, borderRadius: 11, background: color.blanco }} />
            <div style={{ width: 200, height: 16, borderRadius: 8, background: color.blanco, marginTop: 14, opacity: 0.8 }} />
          </div>
        </div>
      </Pop>
      <div style={{ display: "flex", gap: 18, marginTop: 16 }}>
        {[2, 3, 4].map((k) => (
          <Pop key={k} p={e(k)} style={{ flex: 1 }}>
            <div style={{ height: 150, borderRadius: 14, border: `3px solid ${color.negro}`, background: color.blanco, padding: 12, boxSizing: "border-box" }}>
              <div style={{ height: 80, borderRadius: 8, background: color.verde }} />
              <div style={{ width: "70%", height: 12, borderRadius: 6, background: color.negro, marginTop: 12 }} />
              <div style={{ width: "40%", height: 12, borderRadius: 6, background: color.naranja, marginTop: 8 }} />
            </div>
          </Pop>
        ))}
      </div>
      {!completa ? (
        <Pop p={e(5)} style={{ position: "absolute", right: 26, top: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, background: color.blanco, border: card.border, borderRadius: 999, padding: "8px 22px" }}>
            <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 26 }}>En construcción</span>
            <div style={{ width: 120, height: 14, borderRadius: 7, border: `2px solid ${color.negro}`, overflow: "hidden" }}>
              <div style={{ width: `${progreso * 100}%`, height: "100%", background: color.naranja }} />
            </div>
          </div>
        </Pop>
      ) : null}
    </>
  );
};

const Tienda: React.FC<{ s: number; p: P }> = ({ s, p }) => (
  <Navegador h={p.alto ?? 540}>
    <TiendaCuerpo s={s} p={p} />
  </Navegador>
);

// B14 · Dudas que aparecen sobre la tienda
const Dudas: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, frame } = useReloj(s);
  return (
    <div style={{ position: "relative", width: 960, height: 560, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: 0.35, transform: "scale(0.86)" }}>
        <Navegador h={540}>
          <TiendaCuerpo s={s} p={{}} completa />
        </Navegador>
      </div>
      {p.titulo ? (
        <Pop p={ap(p.titulo.at ?? s)} style={{ position: "absolute", top: 20 }}>
          <Pildora tono="negro" style={{ fontSize: 40 }}>
            {p.titulo.texto}
          </Pildora>
        </Pop>
      ) : null}
      {(p.items as P[]).map((it, i) => (
        <Golpe key={i} p={ap(it.at, "golpe")} rot={i % 2 ? 4 : -4} style={{ position: "absolute", left: i % 2 ? 480 : 90, top: i % 2 ? 300 : 150 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, background: color.blanco, border: card.border, borderRadius: 30, padding: "22px 36px", transform: `translateY(${Math.sin(frame / 10 + i) * 5}px)` }}>
            <div style={{ width: 74, height: 74, borderRadius: 999, background: color.naranja, border: card.border, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <T size={50} c={color.blanco}>
                ?
              </T>
            </div>
            <T size={68}>{it.texto}</T>
          </div>
        </Golpe>
      ))}
    </div>
  );
};

// B14b · Respuestas: pregunta a la IA / busca el video puntual (logo real de YouTube en B/N)
const Respuestas: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap } = useReloj(s);
  const Bloque: React.FC<{ it: P; i: number }> = ({ it, i }) => (
    <Pop p={ap(it.at)}>
      <Tarjeta style={{ width: 430, height: 400, padding: 28, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
        {it.logo ? (
          <div style={{ transform: `scale(${1 + 0.1 * Math.sin(Math.min(1, ap(it.atLogo ?? it.at, "golpe")) * Math.PI)})` }}>
            <Img src={staticFile(it.logo)} style={{ width: 190, height: 140, objectFit: "contain" }} />
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center" }}>
            <div style={{ background: color.negro, borderRadius: 26, borderBottomRightRadius: 6, padding: "12px 26px", alignSelf: "flex-end" }}>
              <T texto size={34} c={color.blanco}>
                ¿Cómo conecto…?
              </T>
            </div>
            <div style={{ background: color.naranja, border: `3px solid ${color.negro}`, borderRadius: 26, borderBottomLeftRadius: 6, padding: "12px 26px", alignSelf: "flex-start" }}>
              <T size={34} c={color.blanco}>
                IA
              </T>
            </div>
          </div>
        )}
        <T size={50}>
          <Marca s={it.texto} />
        </T>
      </Tarjeta>
    </Pop>
  );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
      {(p.items as P[]).map((it, i) => (
        <React.Fragment key={i}>
          {i > 0 ? (
            <Pop p={ap(it.at)}>
              <T texto size={44} c={color.gris}>
                o
              </T>
            </Pop>
          ) : null}
          <Bloque it={it} i={i} />
        </React.Fragment>
      ))}
    </div>
  );
};

// B15 · Brújula naranja apuntando a la meta: "Tienes un norte"
const Norte: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, t, frame } = useReloj(s);
  // la aguja gira y se asienta apuntando a la meta (arriba a la derecha)
  const fija = ap(p.atFija ?? s + 0.8, "golpe");
  const giro = 220 * (1 - Math.min(1, fija)) + Math.sin(frame / 4) * 6 * (1 - Math.min(1, fija));
  const ang = 40 + giro;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      {p.pill ? (
        <Pop p={ap(p.pill.at)}>
          <Pildora tono="negro" style={{ fontSize: 40 }}>
            {p.pill.texto}
          </Pildora>
        </Pop>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Pop p={ap(s)}>
          <Brujula size={300} ang={ang} />
        </Pop>
        <svg width="210" height="120" viewBox="0 0 210 120" style={{ opacity: Math.min(1, fija) }}>
          <path d="M10 100 Q 100 100 190 20" fill="none" stroke={color.negro} strokeWidth="6" strokeDasharray="14 12" strokeDashoffset={-frame * 1.5} strokeLinecap="round" />
        </svg>
        <Pop p={ap((p.atFija ?? s + 0.8) + 0.2)} style={{ alignSelf: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Bandera size={170} />
            <T texto size={34} peso={800}>
              META
            </T>
          </div>
        </Pop>
      </div>
      <Pop p={ap(p.at, "golpe")}>
        <T size={86}>
          <Marca s={p.texto} />
        </T>
      </Pop>
    </div>
  );
};

// B17 · "Comenta BRÚJULA" en el panel
const Comenta: React.FC<{ s: number; p: P }> = ({ s, p }) => {
  const { ap, frame } = useReloj(s);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Pop p={ap(s)}>
          <Brujula size={200} ang={40 + Math.sin(frame / 7) * 6} />
        </Pop>
        <div>
          <Pop p={ap(s + 0.05)}>
            <T size={90} style={{ textAlign: "left" }}>
              Comenta
            </T>
          </Pop>
          <Golpe p={ap(p.at, "golpe")}>
            <T size={128} c={color.naranja} style={{ textAlign: "left" }}>
              {p.palabra}
            </T>
          </Golpe>
        </div>
      </div>
      {(p.extras ?? []).map((x: P, i: number) => (
        <Pop key={i} p={ap(x.at)} style={{ marginTop: 14 }}>
          <Pildora tono={x.tono ?? "negro"} style={{ fontSize: 42 }}>
            {x.texto}
          </Pildora>
        </Pop>
      ))}
    </div>
  );
};

const ESCENAS: Record<string, React.FC<{ s: number; p: P }>> = {
  llamada: Llamada,
  pregunta: Pregunta,
  burbujas: Burbujas,
  texto: Texto,
  versus: Versus,
  flecha: Flecha,
  logos: Logos,
  video: VideoChips,
  contexto: Contexto,
  escapa: Escapa,
  pingpong: PingPong,
  ejecutar: Ejecutar,
  tienda: Tienda,
  dudas: Dudas,
  respuestas: Respuestas,
  norte: Norte,
  comenta: Comenta,
};

export const EscenaView: React.FC<{ b: { start: number; escena: string; props?: P } }> = ({ b }) => {
  const C = ESCENAS[b.escena];
  if (!C) return <T size={40}>[escena desconocida: {b.escena}]</T>;
  return <C s={b.start} p={b.props ?? {}} />;
};
