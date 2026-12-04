// Registro de animaciones a la medida: BRoll {"tipo": "anim", "nombre": "<clave>"}
import type React from "react";
import { DOMINOS, type AnimProps } from "./Dominos";

export const ANIMS: Record<string, React.FC<AnimProps>> = { ...DOMINOS };
