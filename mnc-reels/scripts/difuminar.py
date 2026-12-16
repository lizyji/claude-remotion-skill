#!/usr/bin/env python3
"""Difumina datos privados en grabaciones de pantalla filmadas con el celular.

Dos modos por tramo (tiempos del archivo en bruto):
  * "texto": difumina TODO el texto y las fotos dentro de la ventana clara (chat), cuadro por
    cuadro. Opcionalmente deja legibles las burbujas rojas y el encabezado con el logo rojo.
  * "zonas": rectángulos marcados en un cuadro de referencia que siguen al monitor con
    homografía (SIFT + RANSAC), porque el monitor es un plano.

Uso:
  python3 scripts/difuminar.py raw.mov difuminar.json salida.mov
"""
import json, subprocess, sys
import cv2
import numpy as np

S = 0.5  # escala para el seguimiento


def leer_spec(p):
    return json.load(open(p))


def blur_fuerte(img):
    h, w = img.shape[:2]
    small = cv2.resize(img, (max(1, w // 24), max(1, h // 24)), interpolation=cv2.INTER_AREA)
    pix = cv2.resize(small, (w, h), interpolation=cv2.INTER_LINEAR)
    return cv2.GaussianBlur(pix, (0, 0), 14)


def aplicar(frame, mask):
    if mask.max() == 0:
        return frame
    m = cv2.GaussianBlur(mask.astype(np.float32) / 255.0, (0, 0), 6)[..., None]
    b = blur_fuerte(frame)
    return (frame * (1 - m) + b * m).astype(np.uint8)


def mascara_texto(frame, keep_rojo):
    g = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    gb = cv2.GaussianBlur(g, (0, 0), 3)
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    # fondo de la ventana: claro y poco saturado una vez quitado el texto (cierre morfológico)
    k31 = cv2.getStructuringElement(cv2.MORPH_RECT, (31, 31))
    fondo_g = cv2.morphologyEx(gb, cv2.MORPH_CLOSE, k31)
    fondo_s = cv2.morphologyEx(cv2.GaussianBlur(hsv[..., 1], (0, 0), 3), cv2.MORPH_OPEN, k31)
    ventana = ((fondo_g > 105) & (fondo_s < 70)).astype(np.uint8)
    ventana = cv2.morphologyEx(ventana, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (61, 61)))
    ventana = cv2.dilate(ventana, cv2.getStructuringElement(cv2.MORPH_RECT, (51, 41)))
    # casco de la ventana principal para las fotos (oscuras) dentro del chat
    casco = np.zeros_like(ventana)
    n, lab, st, _ = cv2.connectedComponentsWithStats(ventana)
    if n > 1:
        i = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])
        cnts, _ = cv2.findContours((lab == i).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        cv2.drawContours(casco, [cv2.convexHull(np.vstack(cnts))], -1, 1, -1)
    bh = cv2.morphologyEx(gb, cv2.MORPH_BLACKHAT, k31)
    texto = (bh > 18).astype(np.uint8) & ventana
    fotos = ((cv2.GaussianBlur(g, (0, 0), 5) < 130) | (hsv[..., 1] > 90)).astype(np.uint8) & casco
    m = np.maximum(texto, fotos)
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_RECT, (45, 31)))
    if keep_rojo:
        rojo = (((hsv[..., 0] < 12) | (hsv[..., 0] > 170)) & (hsv[..., 1] > 120) & (hsv[..., 2] > 120)).astype(np.uint8)
        rojo = cv2.morphologyEx(rojo, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (25, 25)))
        keep = np.zeros_like(rojo)
        n, lab, st, _ = cv2.connectedComponentsWithStats(rojo)
        for i in range(1, n):
            x, y, w, h, a = st[i]
            if a < 400:
                continue
            if 0.6 < w / max(h, 1) < 1.6 and w < 120:  # logo cuadrado → deja "Facturas" a la derecha
                keep[max(0, y - 15):y + h + 15, max(0, x - 15):x + w + 240] = 1
            elif w > 2 * h:  # burbuja
                keep[max(0, y - 6):y + h + 6, max(0, x - 6):x + w + 6] = 1
        m = m & (1 - keep)
    return (m * 255).astype(np.uint8)


class Seguidor:
    def __init__(self, ref):
        self.sift = cv2.SIFT_create(3000)
        self.bf = cv2.BFMatcher()
        self.kr, self.dr = self.sift.detectAndCompute(self._g(ref), None)
        self.prevH = np.eye(3)

    def _g(self, f):
        return cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), None, fx=S, fy=S)

    def H(self, f):
        k, d = self.sift.detectAndCompute(self._g(f), None)
        if d is None or len(k) < 10:
            return self.prevH
        ms = self.bf.knnMatch(self.dr, d, k=2)
        good = [m for m, n in (x for x in ms if len(x) == 2) if m.distance < 0.75 * n.distance]
        if len(good) < 12:
            return self.prevH
        a = np.float32([self.kr[m.queryIdx].pt for m in good]) / S
        b = np.float32([k[m.trainIdx].pt for m in good]) / S
        H, inl = cv2.findHomography(a, b, cv2.RANSAC, 6.0)
        if H is None or inl.sum() < 12:
            return self.prevH
        self.prevH = H
        return H


def main():
    src, spec_p, out = sys.argv[1:4]
    spec = leer_spec(spec_p)
    cap = cv2.VideoCapture(src)
    fps = cap.get(cv2.CAP_PROP_FPS)
    W, H = int(cap.get(3)), int(cap.get(4))
    # referencias para "zonas"
    seg = []
    for s in spec:
        if s["modo"] == "zonas":
            c2 = cv2.VideoCapture(src)
            c2.set(cv2.CAP_PROP_POS_FRAMES, round(s["ref"] * fps))
            ok, rf = c2.read()
            s["_seg"] = Seguidor(rf)
        seg.append(s)
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                           "-i", src, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p",
                           "-c:a", "copy", out], stdin=subprocess.PIPE)
    i = 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        t = i / fps
        mask = np.zeros((H, W), np.uint8)
        for s in seg:
            if not (s["desde"] <= t < s["hasta"]):
                continue
            if s["modo"] == "texto":
                mt = mascara_texto(f, s.get("keep_rojo", False))
                if "limite" in s:  # solo dentro de este rectángulo de pantalla
                    x0, y0, x1, y1 = s["limite"]
                    lim = np.zeros_like(mt)
                    lim[y0:y1, x0:x1] = 255
                    mt &= lim
                mask |= mt
                for r in s.get("extra", []):  # rectángulos fijos en pantalla (sin seguimiento)
                    x0, y0, x1, y1 = r
                    mask[y0:y1, x0:x1] = 255
            else:
                Hm = s["_seg"].H(f)
                for x0, y0, x1, y1 in s["rects"]:
                    p = np.float32([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]).reshape(-1, 1, 2)
                    q = cv2.perspectiveTransform(p, Hm).astype(np.int32)
                    cv2.fillPoly(mask, [q], 255)
        ff.stdin.write(aplicar(f, mask).tobytes())
        i += 1
    ff.stdin.close()
    ff.wait()
    print("cuadros:", i)


if __name__ == "__main__":
    main()
