import json,sys
def svg_part(p,hairc,pinkc,inkc='#0b0b0b',feats=False,skip=None):
    s=''
    if p['white']: s+=f'<path d="{p["white"]}" fill="#fff"/>'
    if p['pink']: s+=f'<path d="{p["pink"]}" fill="{pinkc}"/>'
    if p['hair']: s+=f'<path d="{p["hair"]}" fill="{hairc}"/>'
    s+=f'<path d="{p["ink"]}" fill="{inkc}"/>'
    if feats:
        for f in p.get('features',[]): s+=f'<path d="{f["d"]}" fill="{inkc}"/>'
    return s
if __name__=='__main__':
    who,part,out=sys.argv[1:4]
    A=json.load(open(f'assets_{who}.json'));p=A[part];x0,y0,x1,y1=p['box']
    hc={'girl':'#2a2521','boy':'#2d2b2a'}[who]; pc={'girl':'#d58082','boy':'#263344'}[who]
    open(out+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0} {y0} {x1-x0} {y1-y0}"><rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="#e8e8e8"/>{svg_part(p,hc,pc,feats=True)}</svg>')
