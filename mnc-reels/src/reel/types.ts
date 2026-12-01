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
  // Animaciones genéricas (src/components/BRollsExtra.tsx). "en" = segundos relativos al clip.
  | { tipo: "iconos"; start: number; end: number; items: { icono: "fuego" | "maletin"; texto: string; en: number; apagado?: boolean }[]; fuente?: Fuente }
  | { tipo: "horno"; start: number; end: number; etiqueta: string; en: number; fuente?: Fuente }
  | { tipo: "captura"; start: number; end: number; src: string; cabecera?: string; fuente: Fuente }
  | { tipo: "stats"; start: number; end: number; lineas: { grande: string; texto: string; en: number; tono?: "naranja" | "negro" }[]; fuente?: Fuente }
  | { tipo: "chat"; start: number; end: number; pregunta: string; respuesta: string; en: number; fuente?: Fuente }
  | { tipo: "personas"; start: number; end: number; valor: string; etiqueta: string; fuente?: Fuente }
  | { tipo: "dosfrases"; start: number; end: number; pildora?: string; a: string; enA: number; b: string; enB: number; fuente?: Fuente }
  | { tipo: "carpetas"; start: number; end: number; titulo: string; items: { texto: string; en: number }[]; fuente?: Fuente }
  | { tipo: "reloj"; start: number; end: number; de: string; a: string; cambio: number; texto: string; enTexto: number; fuente?: Fuente }
  // Composición B/C: stock de PERSONAS a pantalla completa + Manuel recortado (matte con alfa).
  | { tipo: "silueta"; start: number; end: number; src: string; desde?: number; fuente?: Fuente };

export type Golpe =
  | { tipo: "jugada"; start: number; end: number }
  | { tipo: "numero"; start: number; end: number; valor: string; etiqueta?: string; fuente?: Fuente }
  | { tipo: "cierre"; start: number; end: number }
  // Cierre con pregunta (videos sin frase de firma): fondo verde claro, texto negro, ícono de comentario naranja
  | { tipo: "pregunta"; start: number; end: number; texto: string };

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
  // Si existe, el whoosh SOLO suena en estos instantes (en vez de en cada cambio de clip)
  whoosh?: number[];
  // Clips de B-roll para entregar sueltos (nombre de archivo por índice de broll)
  nombres?: string[];
  sfx?: { t: number; s: "whoosh" | "pop" | "click" | "tick" | "bass" }[];
  portada?: { frase?: string; cuadro: number };
};

export const FRASE_CIERRE =
  "Si todavía no sabes cómo implementar IA en tu negocio, esta cuenta es para ti.";
