import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { theme } from "./theme";
import type { Reel } from "./reel/types";
import { ConIA, Pildora } from "./components/Base";

const { color, font, layout } = theme;

// Portada provisional (el brief con el estilo completo de Klarna/UPS llegó cortado).
// Foto: cuadro del video con la cara grande y centrada. Frase EXACTA como la da Manuel.
export const Portada: React.FC<{ reel: Reel }> = ({ reel }) => {
  const frase = reel.portada?.frase ?? "[FALTA LA FRASE DE PORTADA]";
  const caraY = (reel.caraYFuente ?? 0.38) * layout.H;
  const zoom = 1.25;
  return (
    <AbsoluteFill style={{ background: color.verde }}>
      <OffthreadVideo
        src={staticFile(reel.manuel)}
        muted
        startFrom={Math.round((reel.portada?.cuadro ?? 1) * 30)}
        style={{
          position: "absolute",
          width: layout.W,
          height: layout.H,
          objectFit: "cover",
          transformOrigin: `50% ${caraY}px`,
          transform: `translateY(${1250 - caraY}px) scale(${zoom})`,
        }}
      />
      <AbsoluteFill
        style={{
          height: 1000,
          background: color.verde,
          WebkitMaskImage: "linear-gradient(to bottom, #000 760px, transparent 1000px)",
          maskImage: "linear-gradient(to bottom, #000 760px, transparent 1000px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 290,
          left: 70,
          right: 70,
          textAlign: "center",
          fontFamily: font.titulo,
          fontWeight: 700,
          fontSize: 104,
          lineHeight: 1.08,
          color: color.negro,
        }}
      >
        {(() => {
          const r = reel.portada?.resaltar;
          if (!r || !frase.includes(r)) return <ConIA texto={frase} />;
          const [x, y] = frase.split(r);
          return (
            <>
              <ConIA texto={x} />
              <span style={{ color: color.naranja }}>{r}</span>
              <ConIA texto={y} />
            </>
          );
        })()}
      </div>
      {reel.portada?.imagen ? (
        <div style={{ position: "absolute", right: 50, top: 880, width: 300, height: 300, borderRadius: 999, background: color.blanco, border: "5px solid #141414", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <Img src={staticFile(reel.portada.imagen)} style={{ width: "86%", height: "86%", objectFit: "contain" }} />
        </div>
      ) : null}
      {reel.portada?.pildora ? (
        <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center" }}>
          <Pildora tono="negro" style={{ fontSize: 40, padding: "14px 36px" }}>{reel.portada.pildora}</Pildora>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
