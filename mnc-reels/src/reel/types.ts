// Decisión de edición de un reel (reels/<slug>/reel.json). Todos los tiempos en segundos
// sobre el video YA recortado (sin silencios).

export type Palabra = { w: string; start: number; end: number };

export type BloqueSub = {
  start: number;
  end: number;
  // palabras del bloque; key=true las pinta de naranja (1–2 por bloque)
  words: { w: string; key?: boolean; start?: number }[];
};

export type Fuente = string; // "Fuente: Reuters, 12 may 2026 · reuters.com"

export type BRoll =
  | { tipo: "cita"; start: number; end: number; titular: string; medio?: string; fuente: Fuente } // plan B
  | { tipo: "pendiente"; start: number; end: number; id: string } // último recurso
  | { tipo: "imagen"; start: number; end: number; src: string; fit?: "contain" | "cover"; fuente?: Fuente; zoom?: [number, number]; foco?: [number, number] }
  | { tipo: "video"; start: number; end: number; src: string; desde?: number; fit?: "contain" | "cover"; fuente?: Fuente; recorte?: { x: number; y: number; w: number; h: number } }
  | { tipo: "logo"; start: number; end: number; src: string; etiqueta?: string; fuente?: Fuente }
  | { tipo: "contador"; start: number; end: number; valor: number; prefijo?: string; sufijo?: string; etiqueta: string; decimales?: number; fuente?: Fuente }
  | { tipo: "lista"; start: number; end: number; titulo?: string; items: string[]; cada?: number; check?: boolean; fuente?: Fuente }
  | { tipo: "tarjeta"; start: number; end: number; pildora?: string; titulo: string; texto?: string; fuente?: Fuente }
  // Composición B/C: stock de PERSONAS a pantalla completa + Manuel recortado (matte con alfa).
  | { tipo: "silueta"; start: number; end: number; src: string; desde?: number; fuente?: Fuente }
  // Animaciones en dibujo plano (src/components/Animaciones.tsx). Tiempos internos ABSOLUTOS.
  | { tipo: "switch"; start: number; end: number; titulo: string; logo?: string; apagar: number; pildora?: string; pildoraEn?: number; fuente?: Fuente }
  | { tipo: "anaquel"; start: number; end: number; modo: "contando" | "mal" | "reacomodar"; t?: Record<string, number>; fuente?: Fuente }
  | { tipo: "amano"; start: number; end: number; pildora?: string; titulo: string; tachar: number; etiqueta?: string; etiquetaEn?: number; fuente?: Fuente }
  | { tipo: "citaAutor"; start: number; end: number; texto: string; autor: string; fuente?: Fuente }
  | { tipo: "linea"; start: number; end: number; etiquetaY: string; etiquetaX: string; meta?: string; marcas?: { en: number; txt: string }[]; fuente?: Fuente }
  | { tipo: "contraste"; start: number; end: number; pildora?: string; no: string; noEn: number; si: string; siEn: number; fuente?: Fuente }
  | { tipo: "checklist"; start: number; end: number; titulo: string; items: { txt: string; sub?: string; en: number; check: number }[]; fuente?: Fuente };

export type Golpe =
  | { tipo: "jugada"; start: number; end: number }
  | { tipo: "numero"; start: number; end: number; valor: string; etiqueta?: string; fuente?: Fuente }
  | { tipo: "cierre"; start: number; end: number }
  // Frase a pantalla completa. "*palabra*" va en naranja; cada línea entra en `en` (absoluto) con golpe de zoom.
  | { tipo: "texto"; start: number; end: number; lineas: { txt: string; en?: number; size?: number }[] };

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
  sfx?: { t: number; s: "whoosh" | "pop" | "click" | "tick" | "bass" }[];
  // Si existe, reemplaza los whoosh automáticos (uno por cambio de clip) por estos instantes.
  whoosh?: number[];
  portada?: { frase?: string; cuadro: number; logo?: string; foto?: string }; // foto: cuadro extraído (PNG) del video
};

export const FRASE_CIERRE =
  "Si todavía no sabes cómo implementar IA en tu negocio, esta cuenta es para ti.";
