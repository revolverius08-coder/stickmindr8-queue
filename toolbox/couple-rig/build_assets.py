import sys, json; sys.path.insert(0,'.')
from masks import *; from tr import *
import numpy as np, cv2
from scipy import ndimage as ndi
SHEET={'girl':('/mnt/user-data/uploads/597467a6-image.png','g'),'boy':('/mnt/user-data/uploads/63f20251-image.png','b')}
MINFEAT=60
def part(name,kind,im,cl,box,keepmask=None,drop_small=False,hair_split=True,dil_shirt=None,interior_on=True,minink=1500,ycut=None,extra_keep=None,shirt_mode='none',shirt_box=None,erase=None,despeck=0):
    x0,y0,x1,y1=box
    dark=cl['dark'][y0:y1,x0:x1].copy(); shirt=cl['shirt'][y0:y1,x0:x1].copy(); lum=cl['lum'][y0:y1,x0:x1]
    if keepmask is not None:
        km=keepmask[y0:y1,x0:x1]; dark&=km; shirt&=km
    if dil_shirt is not None:  # keep only dark near shirt
        near=cv2.dilate(shirt.astype(np.uint8),np.ones((2*dil_shirt+1,2*dil_shirt+1),np.uint8))>0
        dark&=near
    if extra_keep is not None:
        ex,ey,ex1,ey1=extra_keep
        add=np.zeros_like(dark); add[ey-y0:ey1-y0,ex-x0:ex1-x0]=cl['dark'][ey:ey1,ex:ex1]; dark|=add
    if erase:
        yy,xx=np.mgrid[y0:y1,x0:x1]
        for (ax,ay,bx,by,yfrom,hw) in erase:
            t=np.clip((yy-ay)/(by-ay),-1,2); cx=ax+(bx-ax)*t
            band=(abs(xx-cx)<hw)&(yy>=yfrom); dark&=~band
    if despeck:
        lab,n=ndi.label(dark)
        if n:
            sz=ndi.sum(dark,lab,range(1,n+1)); dark=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>=despeck])
    # shirt cleanup: keep large comps
    lab,n=ndi.label(shirt)
    if shirt_mode=='none' or n==0: shirt=np.zeros_like(shirt)
    elif shirt_mode=='largest':
        sz=ndi.sum(shirt,lab,range(1,n+1)); shirt=(lab==1+int(np.argmax(sz)))
    elif shirt_mode=='box':
        bx0,by0,bx1,by1=shirt_box; keepb=np.zeros_like(shirt); keepb[by0-y0:by1-y0,bx0-x0:bx1-x0]=True
        sz=ndi.sum(shirt,lab,range(1,n+1)); shirt=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>=300])&keepb
    # ink vs hair
    ink=dark&(lum<22)
    hair=dark&~ink
    hair=cv2.morphologyEx(hair.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))>0
    # fringe fill: hair region gets ink only where..  union draw: hair under, ink over
    if drop_small:
        lab,n=ndi.label(dark)
        sz=ndi.sum(dark,lab,range(1,n+1)); big=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>=minink])
        small=dark&~big
        ink&=~small; hair&=~small; dark_big=dark&big
    else:
        small=np.zeros_like(dark); dark_big=dark
    # interior (everything enclosed): based on big dark + shirt
    cl2={'dark':dark_big,'shirt':shirt}
    bgc=~(dark_big|shirt)
    lab,n=ndi.label(bgc)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(border))
    inter=~bg
    if ycut is not None:
        c=ycut-y0
        dark[:c]=False; shirt[:c]=False; ink[:c]=False; hair[:c]=False; inter[:c]=False; small[:c]=False
    out={'box':list(box)}
    def bb(m):
        ys,xs=np.where(m)
        return [int(xs.min())+x0,int(ys.min())+y0,int(xs.max())+x0+1,int(ys.max())+y0+1] if len(xs) else None
    out['bb']=bb(dark_big|shirt); out['wb']=bb(inter&~dark_big&~shirt)
    out['white']=mask_to_path(inter,x0,y0) if interior_on else ''
    out['ink']=mask_to_path(ink|(dark_big&~hair&~ink),x0,y0)
    out['hair']=mask_to_path(hair,x0,y0) if hair.any() else ''
    out['pink']=mask_to_path(shirt,x0,y0) if shirt.any() else ''
    if drop_small:
        sm,_=ndi.label(small)
        out['features']=[]
        for i,s in enumerate(ndi.find_objects(sm)):
            m=(sm==i+1)
            if m.sum()<MINFEAT: continue
            out['features'].append({'c':[float(s[1].start+s[1].stop)/2+x0,float(s[0].start+s[0].stop)/2+y0],'bbox':[s[1].start+x0,s[0].start+y0,s[1].stop+x0,s[0].stop+y0],'d':mask_to_path(m,x0,y0)})
    return out
CFG={
 'girl':dict(head=(0,60,345,408),hcut=349,hexcl=(115,349),scr=(60,105,125,180),torso=(110,335,300,570),tcut=349,neck=(180,335,222,375),
   hL=(78,552,160,650),hR=(238,552,315,650),sL=(62,819,195,940),sR=(195,819,325,940),scut=819,erase=[(151,430,119,556,456,14),(244,430,275.5,556,450,14)]),
 'boy':dict(head=(0,20,345,345),hcut=336,hexcl=(0,336),scr=None,torso=(95,325,260,570),tcut=336,neck=(160,325,205,356),
   hL=(55,550,140,655),hR=(225,550,300,655),sL=(45,818,170,940),sR=(170,818,315,940),scut=818,erase=[(120,430,94,556,452,15),(233,430,260,556,450,15)])}
SIDE={'girl':dict(head=(748,48,892,165),hcut=163,minink=200,torso=(776,150,870,224),shoe=(822,296,890,325)),
      'boy':dict(head=(772,50,890,158),hcut=156,minink=200,torso=(788,150,876,224),shoe=(820,296,888,325))}
def side_assets(who):
    global MINFEAT
    path,kind=SHEET[who]; im=load(path); cl=classes(im,kind); C=SIDE[who]; A={}
    MINFEAT=10
    A['head_side']=part('hs',kind,im,cl,C['head'],drop_small=True,minink=C['minink'],ycut=None,shirt_mode='box' if who=='girl' else 'none',shirt_box=(770,60,820,100) if who=='girl' else None)
    MINFEAT=60
    A['torso_side']=part('ts',kind,im,cl,C['torso'],shirt_mode='largest',dil_shirt=7)
    A['shoe_side']=part('ss',kind,im,cl,C['shoe'])
    return A
if __name__=='__main__' and len(sys.argv)>2 and sys.argv[2]=='side':
    who=sys.argv[1]; A=json.load(open(f'assets_{who}.json')); A.update(side_assets(who)); json.dump(A,open(f'assets_{who}.json','w')); print('side ok',who); sys.exit()
if __name__=='__main__':
    who=sys.argv[1]; path,kind=SHEET[who]; C=CFG[who]
    im=load(path); cl=classes(im,kind); H,W=im.shape[:2]
    A={}
    keep=np.ones((H,W),bool); keep[C['hexcl'][1]:,C['hexcl'][0]:345]=False
    A['head_front']=part('head',kind,im,cl,C['head'],keepmask=keep,drop_small=True,shirt_mode='box' if C['scr'] else 'none',shirt_box=C['scr'])
    A['torso']=part('torso',kind,im,cl,C['torso'],dil_shirt=17,extra_keep=C['neck'],ycut=C['tcut'],shirt_mode='largest',erase=C['erase'],despeck=400)
    A['hand_L']=part('hand',kind,im,cl,C['hL']); A['hand_R']=part('hand',kind,im,cl,C['hR'])
    A['shoe_L']=part('shoe',kind,im,cl,C['sL'],ycut=C['scut']); A['shoe_R']=part('shoe',kind,im,cl,C['sR'],ycut=C['scut'])
    json.dump(A,open(f'assets_{who}.json','w'))
    print(who,'ok',[ (f['c']) for f in A['head_front']['features']])
