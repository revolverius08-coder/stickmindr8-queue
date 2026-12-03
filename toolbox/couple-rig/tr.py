import numpy as np, cv2, potrace
def mask_to_path(mask, ox, oy, S=4, blur=1.6, alphamax=1.0, turd=6, opt=0.4):
    """mask HxW bool in sheet px; returns svg path d in sheet coords (ox,oy offset)."""
    m=mask.astype(np.float32)
    m=cv2.resize(m,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
    m=cv2.GaussianBlur(m,(0,0),blur*S/2)
    bm=potrace.Bitmap(m<=0.5)
    pl=bm.trace(turdsize=turd*S*S//4,alphamax=alphamax,opticurve=True,opttolerance=opt)
    f=lambda p:(ox+p.x/S, oy+p.y/S)
    d=[]
    for c in pl:
        x,y=f(c.start_point); d.append(f"M{x:.2f} {y:.2f}")
        for s in c.segments:
            if s.is_corner:
                a=f(s.c); b=f(s.end_point); d.append(f"L{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}")
            else:
                a=f(s.c1); b=f(s.c2); e=f(s.end_point)
                d.append(f"C{a[0]:.2f} {a[1]:.2f} {b[0]:.2f} {b[1]:.2f} {e[0]:.2f} {e[1]:.2f}")
        d.append("Z")
    return "".join(d)
