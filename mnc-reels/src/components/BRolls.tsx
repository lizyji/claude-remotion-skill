import React from "react";
import { Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { theme } from "../theme";
import type { BRoll } from "../reel/types";
import { Check, ConIA, Entra, FuentePie, Pildora, Tarjeta, useEntradaSalida } from "./Base";
import { Conexiones, Correccion, Cta, Formacion, Ideas, Laptop, Organigrama, Pregunta, TitularLogo } from "./Escenas";

const { color, font, layout } = theme;
const AREA = { left: 60, top: layout.panelTop, width: 960, height: layout.panelBottom - layout.panelTop };

// conPaso: deja libre la esquina del número de paso bajando el área del panel
const Area: React.FC<{ children: React.ReactNode; center?: boolean; conPaso?: boolean }> = ({ children, center = true, conPaso }) => (
  <div
    style={{
      position: "absolute",
      ...AREA,
      ...(conPaso ? { top: AREA.top + 130, height: AREA.height - 130 } : {}),
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: center ? "center" : "flex-start",
    }}
  >
    {children}
  </div>
);

const Titulo: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 56, style }) => (
  <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: size, lineHeight: 1.12, color: color.negro, ...style }}>
    {children}
  </div>
);

// Un B-roll vive dentro de un <Sequence>: frame 0 = su inicio.
export const BRollView: React.FC<{ b: BRoll; conPaso?: boolean }> = ({ b, conPaso }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.round((b.end - b.start) * fps);
  const p = useEntradaSalida(dur);
  const fuente = "fuente" in b ? b.fuente : undefined;

  let body: React.ReactNode = null;
  switch (b.tipo) {
    case "cita":
      body = (
        <Tarjeta style={{ width: 920 }}>
          {b.medio ? <Pildora tono="negro" style={{ marginBottom: 26 }}>{b.medio}</Pildora> : null}
          <Titulo size={64}>“<ConIA texto={b.titular} />”</Titulo>
        </Tarjeta>
      );
      break;
    case "pendiente":
      body = (
        <Tarjeta fondo={color.verde} style={{ width: 860, textAlign: "center" }}>
          <Titulo size={56} style={{ color: color.gris }}>[Grabación pendiente: {b.id}]</Titulo>
          {b.nota ? <div style={{ fontFamily: font.texto, fontSize: 34, color: color.gris, marginTop: 16 }}>{b.nota}</div> : null}
        </Tarjeta>
      );
      break;
    case "imagen": {
      const [z0, z1] = b.zoom ?? [1, 1.08];
      const z = interpolate(frame, [0, dur], [z0, z1], { extrapolateRight: "clamp", easing: theme.ease.inOut });
      const [fx, fy] = b.foco ?? [50, 50];
      body = (
        <div style={{ width: 960, height: 600, borderRadius: theme.card.radius, border: theme.card.border, overflow: "hidden", background: color.blanco }}>
          <Img
            src={staticFile(b.src)}
            style={{ width: "100%", height: "100%", objectFit: b.fit ?? "cover", transform: `scale(${z})`, transformOrigin: `${fx}% ${fy}%` }}
          />
        </div>
      );
      break;
    }
    case "video": {
      const z = interpolate(frame, [0, dur], [1, 1.06], { extrapolateRight: "clamp", easing: theme.ease.inOut });
      const r = b.recorte ?? { x: 0, y: 0, w: 1, h: 1 };
      const [W, H] = [960, 600];
      const [fw, fh] = [b.fuenteW ?? 1080, b.fuenteH ?? 1920];
      // escala para que el recorte cubra la tarjeta, centrado
      const s = Math.max(W / (r.w * fw), H / (r.h * fh));
      const left = -r.x * fw * s + (W - r.w * fw * s) / 2;
      const top = -r.y * fh * s + (H - r.h * fh * s) / 2;
      body = (
        <div style={{ position: "relative" }}>
          <div style={{ width: W, height: H, borderRadius: theme.card.radius, border: theme.card.border, overflow: "hidden", background: color.negro, position: "relative" }}>
            <div style={{ position: "absolute", inset: 0, transform: `scale(${z})` }}>
              <OffthreadVideo
                src={staticFile(b.src)}
                muted
                playbackRate={b.velocidad ?? 1}
                startFrom={Math.round((b.desde ?? 0) * fps)}
                style={{ position: "absolute", left, top, width: fw * s, height: fh * s, maxWidth: "none" }}
              />
            </div>
          </div>
          {b.etiqueta ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: -32, display: "flex", justifyContent: "center" }}>
              <Pildora style={{ fontSize: 40, border: theme.card.border }}>{b.etiqueta}</Pildora>
            </div>
          ) : null}
        </div>
      );
      break;
    }
    case "logo":
      body = (
        <Tarjeta style={{ width: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <Img src={staticFile(b.src)} style={{ maxWidth: 560, maxHeight: 240, objectFit: "contain" }} />
          {b.etiqueta ? <Pildora>{b.etiqueta}</Pildora> : null}
        </Tarjeta>
      );
      break;
    case "contador": {
      const cuenta = interpolate(frame, [6, 6 + fps * 1.0], [0, b.valor], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: theme.ease.out,
      });
      const golpe = spring({ frame: frame - (6 + fps), fps, config: theme.spring.golpe });
      const s = 1 + 0.08 * Math.sin(Math.min(1, golpe) * Math.PI);
      const txt = cuenta.toLocaleString("es-MX", {
        minimumFractionDigits: b.decimales ?? 0,
        maximumFractionDigits: b.decimales ?? 0,
      });
      body = (
        <Tarjeta style={{ width: 860, textAlign: "center" }}>
          <div style={{ fontFamily: font.titulo, fontWeight: 700, fontSize: 210, color: color.naranja, lineHeight: 1, transform: `scale(${s})` }}>
            {b.prefijo ?? ""}
            {txt}
            {b.sufijo ?? ""}
          </div>
          <div style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 46, color: color.negro, marginTop: 18 }}>{b.etiqueta}</div>
        </Tarjeta>
      );
      break;
    }
    case "lista": {
      const cada = b.cada ?? 1.2;
      body = (
        <Tarjeta style={{ width: 920 }}>
          {b.titulo ? <Titulo size={56} style={{ marginBottom: 30 }}>{b.titulo}</Titulo> : null}
          {b.items.map((it, i) => {
            const pi = spring({ frame: frame - Math.round((0.35 + i * cada) * fps), fps, config: theme.spring.suave });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  margin: "20px 0",
                  opacity: pi,
                  transform: `translateX(${interpolate(pi, [0, 1], [40, 0])}px) scale(${interpolate(pi, [0, 1], [0.94, 1])})`,
                }}
              >
                {b.check !== false ? <Check p={pi} size={64} /> : <Pildora style={{ padding: "6px 18px" }}>{i + 1}</Pildora>}
                <span style={{ fontFamily: font.texto, fontWeight: 600, fontSize: 48, color: color.negro }}>
                  <ConIA texto={it} />
                </span>
              </div>
            );
          })}
        </Tarjeta>
      );
      break;
    }
    case "tarjeta":
      body = (
        <Tarjeta style={{ width: 940, padding: "56px 56px" }}>
          {b.pildora ? <Pildora style={{ marginBottom: 24 }}>{b.pildora}</Pildora> : null}
          <Titulo size={72}>
            <ConIA texto={b.titulo} />
          </Titulo>
          {b.texto ? (
            <div style={{ fontFamily: font.texto, fontWeight: 400, fontSize: 36, color: color.gris, marginTop: 18, lineHeight: 1.35 }}>
              <ConIA texto={b.texto} />
            </div>
          ) : null}
        </Tarjeta>
      );
      break;
    case "formacion":
      body = <Formacion filas={b.filas} columnas={b.columnas} />;
      break;
    case "titularLogo":
      body = <TitularLogo logo={b.logo} titulo={b.titulo} pildora={b.pildora} />;
      break;
    case "laptop":
      body = <Laptop titulo={b.titulo} resalta={b.resalta} checks={b.checks} />;
      break;
    case "organigrama":
      body = <Organigrama jefe={b.jefe} especialistas={b.especialistas} />;
      break;
    case "conexiones":
      body = <Conexiones herramientas={b.herramientas} />;
      break;
    case "pregunta":
      body = <Pregunta texto={b.texto} />;
      break;
    case "ideas":
      body = <Ideas titulo={b.titulo} etiqueta={b.etiqueta} items={b.items} cada={b.cada} />;
      break;
    case "correccion":
      body = <Correccion pildora={b.pildora} tachado={b.tachado} nuevo={b.nuevo} detalle={b.detalle} />;
      break;
    case "cta":
      body = <Cta antes={b.antes} palabra={b.palabra} sub={b.sub} escala={0.85} />;
      break;
    case "silueta":
      return null; // se dibuja a pantalla completa en Reel.tsx
  }

  return (
    <>
      <Area conPaso={conPaso}>
        <Entra p={p}>{body}</Entra>
      </Area>
      <FuentePie texto={fuente} p={p} />
    </>
  );
};
