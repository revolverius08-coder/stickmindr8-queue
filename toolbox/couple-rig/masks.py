import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
def load(p): return np.array(Image.open(p).convert('RGB')).astype(int)
def classes(im,kind):
    r,g,b=im[...,0],im[...,1],im[...,2]; lum=(r*299+g*587+b*114)//1000
    yellow=(r>225)&(g>170)&(b<140)
    grey=(abs(r-g)<10)&(abs(g-b)<10)&(lum>150)&(lum<235)
    if kind=='g':
        shirt=(r-g>45)&(r>150)&(lum>100)&(abs(g-b)<22)
        dark=(lum<95)&~shirt
    else:
        shirt=(b-r>12)&(lum>25)&(lum<120)&(b>r)
        dark=(lum<70)&~shirt
        dark|= (lum<95)&(abs(b-r)<=12)
    light=(lum>235)&~yellow
    return dict(dark=dark,shirt=shirt,yellow=yellow,grey=grey,light=light,lum=lum)
def interior(cl,box):
    x0,y0,x1,y1=box
    sub={k:v[y0:y1,x0:x1] for k,v in cl.items()}
    bgcand=~(sub['dark']|sub['shirt'])
    lab,n=ndi.label(bgcand)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    return ~bg  # interior incl dark/shirt
