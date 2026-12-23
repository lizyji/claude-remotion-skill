from rembg import remove,new_session
from PIL import Image
import numpy as np
im=Image.open('reels/excel-a-sistema/work/foto.png').convert('RGB')
a=np.asarray(remove(im,session=new_session('isnet-general-use'),only_mask=True).convert('L')).astype(float)/255; a=np.clip((a-.25)/.7,0,1)
x=np.asarray(im).astype(float)/255; x=np.clip(x**.84*1.06,0,1)
Image.fromarray((np.dstack([x,a])*255).astype('uint8'),'RGBA').save('reels/excel-a-sistema/portada/manuel.png')
