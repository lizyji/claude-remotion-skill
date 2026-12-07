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
  // Animaciones extra (BRollsExtra.tsx). Los "en" son segundos absolutos del reel.
  | { tipo: "versus"; start: number; end: number; titulo?: string; izq: { etiqueta: string; texto: string; en: number }; der: { etiqueta: string; texto: string; en: number }; fuente?: Fuente }
  | { tipo: "laptop"; start: number; end: number; cierraEn: number; items: string[]; itemsEn: number[]; fuente?: Fuente }
  | { tipo: "chatRepetido"; start: number; end: number; mensaje: string; en: number[]; fuente?: Fuente }
  | { tipo: "unaVez"; start: number; end: number; pildora: string; titulo: string; golpe: string; golpeEn: number; fuente?: Fuente }
  | { tipo: "gafete"; start: number; end: number; nombre: string; pildora: string; pildoraEn: number; notaTitulo: string; nota: string[]; fuente?: Fuente }
  | { tipo: "nube"; start: number; end: number; compuEn: number; texto: string; resalta: string; textoEn: number; fuente?: Fuente }
  | { tipo: "texto"; start: number; end: number; lineas: { t: string; en: number; naranja?: boolean; pildora?: boolean; size?: number }[]; checks?: number[]; fuente?: Fuente }
  | { tipo: "evento"; start: number; end: number; titulo: string; fecha: string; datos: { t: string; en: number; naranja?: boolean }[]; fuente?: Fuente }
  | { tipo: "logoPildoras"; start: number; end: number; src: string; arriba?: string; logoEn: number; pildoras: { t: string; en: number; naranja?: boolean; vivo?: boolean }[]; fuente?: Fuente };

export type Golpe =
  | { tipo: "jugada"; start: number; end: number }
  | { tipo: "numero"; start: number; end: number; valor: string; etiqueta?: string; fuente?: Fuente }
  | { tipo: "cierre"; start: number; end: number }
  // CTA a pantalla completa: "Comenta GROK" (palabra en naranja) + línea de abajo
  | { tipo: "cta"; start: number; end: number; antes: string; palabra: string; abajo?: string; abajoEn?: number };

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
  whoosh?: number[]; // si existe, SOLO estos whoosh (sin whoosh automático en cada cambio de clip)
  sfx?: { t: number; s: "whoosh" | "pop" | "click" | "tick" | "bass" }[];
  portada?: { frase?: string; cuadro: number; resalta?: string[] }; // resalta: palabras exactas de la frase en naranja
};

export const FRASE_CIERRE =
  "Si todavía no sabes cómo implementar IA en tu negocio, esta cuenta es para ti.";
