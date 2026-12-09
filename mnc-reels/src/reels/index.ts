// Registro de animaciones propias por reel (BRoll tipo "custom": { comp: "<nombre>" }).
import type React from "react";
import * as doritos from "./doritos/Animaciones";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const CUSTOM: Record<string, React.FC<any>> = { ...doritos };
