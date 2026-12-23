# Difumina el evento de calendario visible en la barra de menú (primeros 3.33 s) siguiendo el movimiento de cámara.
import cv2,numpy as np,subprocess
v=cv2.VideoCapture('public/reels/cerebro/manuel.mp4');F=[]
for _ in range(100):
    ok,f=v.read(); F.append(f)
ref=96; x0,y0,x1,y1=525,125,680,185      # lupa + credencial + ícono rojo, justo a la izquierda del texto
g=lambda f:cv2.copyMakeBorder(cv2.cvtColor(f,6),0,0,0,500,cv2.BORDER_REPLICATE)
pos={ref:(x0,y0)};tpl=g(F[ref])[y0:y1,x0:x1]
def paso(i,j):
    global tpl
    G=g(F[i]);px,py=pos[j];best=(-1,)
    for s in (.96,.98,1,1.02,1.04):
        T=cv2.resize(tpl,None,fx=s,fy=s);r=cv2.matchTemplate(G[:500],T,5);_,m,_,l=cv2.minMaxLoc(r)
        if m>best[0]:best=(m,l,T.shape)
    m,l,sh=best
    if m>.6:
        pos[i]=l; h,w=tpl.shape; c=G[l[1]:l[1]+h,l[0]:l[0]+w]
        if c.shape==tpl.shape and m>.85 and l[0]+w<1080: tpl=c
        return m
    pos[i]=None;return m
base=tpl.copy();q=[]
for i in range(97,100):q.append((i,round(paso(i,i-1) or 0,2)))
tpl=base;j=ref
for i in range(95,-1,-1):
    m=paso(i,j);q.append((i,round(m,2),pos[i]))
    if pos[i] is None:break
    j=i
print(q[::6],q[-3:])
p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 30 -i - -c:v libx264 -crf 14 -pix_fmt yuv420p -vf scale=out_color_matrix=bt709:out_range=tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 public/reels/cerebro/intro.mp4'.split(),stdin=subprocess.PIPE)
for i,f in enumerate(F):
    if i >= 14 and pos.get(i):  # antes de eso el texto está fuera de cuadro
        x,y=pos[i];a=np.deg2rad(-4);o=np.array([x+(x1-x0)-8,y+22]);d=np.array([np.cos(a),np.sin(a)]);n=np.array([-d[1],d[0]])
        L=430
        P=np.array([o-n*30,o+d*L-n*30,o+d*L+n*32,o+n*32]).astype(np.int32)
        m=np.zeros(f.shape[:2],np.uint8);cv2.fillPoly(m,[P],255);m=cv2.GaussianBlur(m,(9,9),0)[...,None]/255
        b=cv2.GaussianBlur(f,(0,0),16);f=(f*(1-m)+b*m).astype(np.uint8)
    p.stdin.write(f.tobytes())
p.stdin.close();p.wait()
