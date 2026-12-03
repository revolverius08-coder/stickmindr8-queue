import json,sys,numpy as np
J=json.load(open(sys.argv[1]+'/joints.json')); fps=float(sys.argv[2]) if len(sys.argv)>2 else 24
res={}
def arr(who,side,j): return np.array([f[who][side][j] for f in J],float)
rep=[]
for who in 'gb':
    for side in 'LR':
        S,E,W=arr(who,side,0),arr(who,side,1),arr(who,side,2)
        a=np.linalg.norm(E-S,axis=1); b=np.linalg.norm(W-E,axis=1)
        len_var=(np.ptp(a+b)/np.mean(a+b))*100
        v=np.diff(W,axis=0)*fps; acc=np.diff(v,axis=0)*fps; jerk=np.diff(acc,axis=0)*fps
        sp=np.linalg.norm(v,axis=1); jm=np.linalg.norm(jerk,axis=1)
        med=np.percentile(jm[jm>1e-3],90) if (jm>1e-3).any() else 1
        step=np.linalg.norm(np.diff(W,axis=0),axis=1)
        # elbow angle jump per frame
        ang=np.arctan2((W-E)[:,1],(W-E)[:,0]); dang=np.abs(np.diff(np.unwrap(ang)))*180/np.pi
        dE=np.linalg.norm(np.diff(E,axis=0),axis=1)
        rep.append(dict(joint=f'{who}{side}',len_var_pct=round(len_var,2),max_wrist_step_px=round(step.max(),1),max_forearm_turn_deg_per_frame=round(dang.max(),1),max_elbow_step_px=round(dE.max(),1),jerk_peak_over_p90=round(jm.max()/med,1),sparc_like=round(float((jm**2).mean()**.5/1e3),1)))
print(json.dumps(rep,indent=1))
json.dump(rep,open(sys.argv[1]+'/metrics.json','w'),indent=1)
