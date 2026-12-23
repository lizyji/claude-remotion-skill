"""Difumina OMNA / nombres del diálogo Share (86.4–89.2 s del bruto) siguiendo el movimiento de la cámara."""
import cv2, numpy as np, subprocess, sys
src, out = sys.argv[1:3]
A, B, REF = 2588, 2682, 2673   # cuadros a 30 fps
cap = cv2.VideoCapture(src); cap.set(cv2.CAP_PROP_POS_FRAMES, A)
F = [cap.read()[1] for _ in range(A, B)]
G = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in F]
orb = cv2.SIFT_create(4000); bf = cv2.BFMatcher()
kr, dr = orb.detectAndCompute(G[REF - A], None)
def H_de(g):
    k, d = orb.detectAndCompute(g, None)
    if d is None: return None, 0
    m = [a for a, b in bf.knnMatch(dr, d, k=2) if a.distance < .75 * b.distance]
    if len(m) < 12: return None, 0
    H, ok = cv2.findHomography(np.float32([kr[a.queryIdx].pt for a in m]), np.float32([k[a.trainIdx].pt for a in m]), cv2.RANSAC, 4)
    return H, 0 if ok is None else int(ok.sum())
poly = np.float32([[112, 712], [616, 706], [618, 800], [114, 806]]).reshape(-1, 1, 2)
Q = []
for i, g in enumerate(G):
    H, n = H_de(g); Q.append((cv2.perspectiveTransform(poly, H).reshape(-1, 2) if n >= 15 else None, n))
print([n for _, n in Q])
buenos = [i for i, (q, _) in enumerate(Q) if q is not None]
arr = np.stack([[np.interp(range(len(Q)), buenos, [Q[i][0][v][c] for i in buenos]) for c in (0, 1)] for v in range(4)])
p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", "30", "-i", "-", "-c:v", "libx264", "-crf", "8", "-pix_fmt", "yuv420p", "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-vf","scale=out_color_matrix=bt709", out], stdin=subprocess.PIPE)
for i, f in enumerate(F):
    if i < buenos[0] or i > buenos[-1]:   # cuadros de Manuel: intactos
        p.stdin.write(f.tobytes()); continue
    q = arr[:, :, i]
    bl = cv2.GaussianBlur(f, (0, 0), 26)
    m = np.zeros(f.shape[:2], np.float32); cv2.fillConvexPoly(m, q.astype(np.int32), 1.0)
    m = cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9))), (0, 0), 4)[..., None]
    p.stdin.write((f * (1 - m) + bl * m).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
