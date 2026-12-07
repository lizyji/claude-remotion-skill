// Decisión de edición de un reel (reels/<slug>/reel.json). Todos los tiempos en segundos
// sobre el video YA recortado (sin silencios).

export type Palabra = { w: string; start: number; end: number };

export type BloqueSub = {
  start: number;
  end: number;
  // palabras del bloque; key=true las pinta de naranja (1–2 por bloque)
  // tachado: palabra tachada (corrección de subtítulo); nuevo: corrección en naranja y mayúsculas;
  // br: salto de línea forzado (w vacío)
  words: { w: string; key?: boolean; start?: number; tachado?: boolean; nuevo?: boolean; br?: boolean }[];
};

export type Fuente = string; // "Fuente: Reuters, 12 may 2026 · reuters.com"

export type BRoll =
  | { tipo: "cita"; start: number; end: number; titular: string; medio?: string; fuente: Fuente } // plan B
  | { tipo: "pendiente"; start: number; end: number; id: string; nota?: string } // último recurso
  | { tipo: "imagen"; start: number; end: number; src: string; fit?: "contain" | "cover"; fuente?: Fuente; zoom?: [number, number]; foco?: [number, number] }
  // recorte: fracciones del cuadro fuente (fuenteW×fuenteH, default 1080×1920); velocidad < 1 = cámara lenta;
  // etiqueta: píldora sobre la grabación
  | { tipo: "video"; start: number; end: number; src: string; desde?: number; fit?: "contain" | "cover"; fuente?: Fuente; recorte?: { x: number; y: number; w: number; h: number }; fuenteW?: number; fuenteH?: number; velocidad?: number; etiqueta?: string }
  | { tipo: "logo"; start: number; end: number; src: string; etiqueta?: string; fuente?: Fuente }
  | { tipo: "contador"; start: number; end: number; valor: number; prefijo?: string; sufijo?: string; etiqueta: string; decimales?: number; fuente?: Fuente }
  | { tipo: "lista"; start: number; end: number; titulo?: string; items: string[]; cada?: number; check?: boolean; fuente?: Fuente }
  | { tipo: "tarjeta"; start: number; end: number; pildora?: string; titulo: string; texto?: string; fuente?: Fuente }
  // Escenas animadas genéricas (íconos de líneas negras con acentos naranja; nunca imitan una interfaz real)
  | { tipo: "formacion"; start: number; end: number; filas?: number; columnas?: number }
  | { tipo: "titularLogo"; start: number; end: number; logo: string; titulo: string; pildora?: string; fuente?: Fuente }
  | { tipo: "laptop"; start: number; end: number; titulo: string; resalta?: string; checks: string[]; fuente?: Fuente }
  | { tipo: "organigrama"; start: number; end: number; jefe: string; especialistas: string[]; fuente?: Fuente }
  | { tipo: "conexiones"; start: number; end: number; herramientas: { icono: "correo" | "calendario" | "hoja"; etiqueta: string }[]; fuente?: Fuente }
  | { tipo: "pregunta"; start: number; end: number; texto: string }
  | { tipo: "ideas"; start: number; end: number; titulo: string; etiqueta: string; items: string[]; cada?: number; fuente?: Fuente }
  | { tipo: "correccion"; start: number; end: number; pildora: string; tachado: string; nuevo: string; detalle?: string }
  | { tipo: "cta"; start: number; end: number; antes: string; palabra: string; sub?: string }
  // Composición B/C: stock de PERSONAS a pantalla completa + Manuel recortado (matte con alfa).
  | { tipo: "silueta"; start: number; end: number; src: string; desde?: number; fuente?: Fuente };

export type Golpe =
  | { tipo: "jugada"; start: number; end: number }
  | { tipo: "numero"; start: number; end: number; valor: string; etiqueta?: string; fuente?: Fuente }
  | { tipo: "cierre"; start: number; end: number }
  // CTA a pantalla completa: fondo verde claro, texto negro, la palabra en naranja
  | { tipo: "cta"; start: number; end: number; antes: string; palabra: string; sub?: string };

export type Overlay =
  | { tipo: "logo"; start: number; end: number; src: string; ancho?: number; y?: number }
  | { tipo: "cta"; start: number; end: number; antes: string; palabra: string; sub?: string; y?: number };

export type Reel = {
  slug: string;
  duracion: number; // segundos
  manuel: string; // ruta en public/, video recortado y normalizado (-14 LUFS)
  manuelMatte?: string; // ruta en public/, Manuel recortado con alfa (.webm VP9 alfa) para "silueta"
  caraYFuente?: number; // 0–1: altura de la cara dentro del video fuente (default 0.38)
  musica?: string;
  cortes: number[]; // instantes de los cortes de silencio → alterna 100%/112%
  palabras: Palabra[];
  subs: BloqueSub[];
  broll: BRoll[];
  golpes: Golpe[];
  pasos?: { start: number; end: number; n: number }[];
  // Elementos encima del video a pantalla completa (sin panel verde): logo con contorno blanco, CTA
  overlays?: Overlay[];
  // Zonas a difuminar sobre el video completo (datos privados o elementos de OMNA), en px del lienzo
  tapar?: { start: number; end: number; x: number; y: number; w: number; h: number }[];
  soloPanel?: boolean; // true: solo el panel de B-roll (para exportar los B-rolls sueltos)
  whooshAuto?: boolean; // false: sin whoosh automático en cada cambio de clip (ponlos a mano en sfx)
  sfx?: { t: number; s: "whoosh" | "pop" | "click" | "tick" | "bass" }[];
  portada?: { frase?: string; cuadro: number; resalta?: string; logo?: string; imagen?: string };
};

export const FRASE_CIERRE =
  "Si todavía no sabes cómo implementar IA en tu negocio, esta cuenta es para ti.";
