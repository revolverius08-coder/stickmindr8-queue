import numpy as np, wave, json, subprocess
sr=44100; a=json.load(open('align16.json')); WD=a['words']; D=a['D']
nw=lambda s:''.join(c for c in s.lower() if c.isalnum())
def wt(w,n=1):
    c=0
    for q in WD:
        if nw(q[0])==w:
            c+=1
            if c==n: return q[1]
n=int(sr*(D+0.2)); sf=np.zeros(n); mu=np.zeros(n); rng=np.random.default_rng(3)
def add(buf,at,sig,g=1.0):
    i=int(at*sr)
    if i<0 or i>=n: return
    j=min(n,i+len(sig)); buf[i:j]+=sig[:j-i]*g
def env(l,a=0.004,d=10): tt=np.arange(int(l*sr))/sr; return np.minimum(tt/a,1)*np.exp(-tt*d)
def tone(f,l,d=10,a=0.004): tt=np.arange(int(l*sr))/sr; return np.sin(2*np.pi*f*tt)*env(l,a,d)
def sweep(f0,f1,l,d=6): tt=np.arange(int(l*sr))/sr; f=f0+(f1-f0)*tt/l; return np.sin(2*np.pi*np.cumsum(f)/sr)*env(l,0.01,d)
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
def noise(l,k=8,d=9): return lp(rng.standard_normal(int(l*sr)),k)*env(l,0.002,d)
def whoosh(l,g=0.4): m=int(l*sr); return lp(rng.standard_normal(m),40)*np.sin(np.pi*np.arange(m)/m)**2*g
def pop(at,p=1.0,g=0.35): add(sf,at,sweep(500*p,900*p,0.1,22),g); add(sf,at+0.04,tone(1200*p,0.12,28),g*0.35)
def thump(at,g=0.8): add(sf,at,tone(60,0.9,4,0.002),g); add(sf,at,noise(0.4,8,10),g*0.5)
for t in [2.95,5.36,7.3,10.3,13.3,18.3,23.7,28.2,31.08,32.9,34.78,38.7,41.07,46.8,48.8,51.45,53.9,55.27,57.09,64.37,67.5,70.555,76.4]: add(sf,t-0.12,whoosh(0.35,0.22))
pop(1.9,1.0); pop(wt('tired'),0.9); add(sf,wt('tired')+0.1,tone(330,0.3,8),0.12)
pop(wt('100'),1.1); pop(wt('marathon'),0.7,0.4); thump(wt('marathon'),0.35)
for i in range(12): add(sf,10.4+i*0.24,noise(0.06,30,50),0.05+0.03*(i%2))
pop(14.45,1.2,0.3); pop(wt('hormone'),1.0); pop(wt('finishes')+0.2,0.8,0.25)
pop(wt('milk'),1.2,0.45); add(sf,wt('milk'),tone(880,0.3,9),0.12)
td=wt('done'); add(sf,td,noise(0.05,3,80),0.6); add(sf,td,tone(180,0.25,18),0.5); add(sf,td+0.02,tone(90,0.4,9),0.5)
pop(wt('drive'),1.0,0.35); add(sf,wt('drive')+0.1,sweep(900,120,0.9,3),0.2)
for i in range(7): add(sf,34.9+i*0.5,tone(1500,0.04,60),0.18)
thump(wt('refractory'),0.7); pop(wt('refractory'),0.6,0.4); pop(wt('alone')-0.3,0.9,0.25)
pop(wt('oxytocin'),1.15,0.35); pop(wt('vasopressin'),0.8,0.35); add(sf,wt('calm'),sweep(300,600,0.9,2.5),0.18)
t=48.8
while t<51.4:
    add(sf,t,tone(1000,0.07,40),0.12); t+=0.38+0.5*(t-48.8)/2.6
for i in range(5): add(sf,wt('dimmed')+i*0.22,noise(0.04,5,60),0.45)
thump(wt('once'),0.6); add(sf,wt('once'),sweep(1500,100,0.6,5),0.25); add(sf,wt('melatonin'),sweep(600,1400,0.8,3),0.18)
for k in range(30): add(sf,wt('melatonin')+0.2+k*0.12,tone(1500+rng.integers(0,6)*180,0.15,25),0.04)
thump(wt('knockout')-0.1,1.0); add(sf,wt('knockout')-0.1,whoosh(0.5,0.6)); add(sf,wt('knockout')-0.05,noise(0.5,6,7),0.5); pop(wt('tag'),1.0,0.3)
ch=[[110,164.8,220],[87.3,130.8,174.6],[110,164.8,220],[98,146.8,196]]
for blk in range(0,int(D)//5+1):
    at=blk*5; dark=13.3<at<49
    for f in ch[blk%4]:
        l=5.4; tt=np.arange(int(l*sr))/sr; e=np.sin(np.pi*tt/l)**1.5
        s=(np.sin(2*np.pi*f*tt)+0.35*np.sin(4*np.pi*f*tt+0.5)+(0.25*np.sin(2*np.pi*f*1.0594*tt) if dark else 0))*e; add(mu,at,s,0.03)
for k in range(int(D*2)):
    if 18<k*0.5<48.8: add(mu,k*0.5,tone(55,0.45,8),0.16 if k%2==0 else 0.07)
v=wave.open('/home/claude/work/shorts6/v16/voice.wav'); x=np.frombuffer(v.readframes(v.getnframes()),dtype=np.int16).astype(np.float32)/32768; v.close()
x=np.interp(np.arange(int(len(x)*sr/24000))/sr*24000,np.arange(len(x)),x); vo=np.zeros(n); m=min(n,len(x)); vo[:m]=x[:m]
vo=vo/np.max(np.abs(vo))*0.9
mix=vo+sf*0.8+mu*0.9; mix=mix/np.max(np.abs(mix))*0.88
w=wave.open('audio16.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(['ffmpeg','-y','-v','error','-i','audio16.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=7','-ar','44100','audio16n.wav'],check=True)
print('ok',D)
