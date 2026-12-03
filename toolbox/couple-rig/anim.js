(function(){
const C=Couple, sm=x=>x*x*(3-2*x), lerp=(a,b,t)=>a+(b-a)*t;
const deg=Math.PI/180;
// arm param: [angDeg (0 down, 90 out, 180 up, neg=across), reach 0..1, bend(+1/-1)]
function armTarget(who,side,ang,reach){const c=C.CH[who];const S=c.sh[side];const L=C.len(C.sub(c.wr[side],c.sh[side]))*1.0;
 const out=side==='L'?-1:1;const a=ang*deg;return [S[0]+out*Math.sin(a)*L*reach,S[1]+Math.cos(a)*L*reach];}
const REST={armL:[14,1.004,1],armR:[14,1.004,1],lean:0,dy:0,hrot:0,yaw:0,shr:0,expr:'neutral',talk:0,pitch:0};
function mix(A,B,t){const o={};for(const k in A){const a=A[k],b=B[k];if(Array.isArray(a)&&a.length===3){const flip=Math.sign(a[2])!==Math.sign(b[2]);const r=lerp(a[1],b[1],t);o[k]=[lerp(a[0],b[0],t),flip?r+(1.004-r)*Math.pow(Math.sin(Math.PI*t),2):r,t<.5?a[2]:b[2]];}else if(Array.isArray(a))o[k]=a.map((v,i)=>lerp(v,b[i],t));else if(typeof a==='number')o[k]=lerp(a,b,t);else o[k]=t<.5?a:b;}return o;}
function track(keys,t){ // keys [[time,paramsPartial]...]
 let ks=keys.map(([tt,p])=>[tt,Object.assign({},REST,p)]); if(t<=ks[0][0])return ks[0][1]; for(let i=0;i<ks.length-1;i++){const [t0,a]=ks[i],[t1,b]=ks[i+1];if(t<=t1)return mix(a,b,sm((t-t0)/(t1-t0)));}return ks[ks.length-1][1];}
// extra overlays: breathing, blink, sway, wave wobble
function blink(t,seed){const p=(t+seed)%3.6;return p<0.14?Math.sin(p/0.14*Math.PI):0;}
function toPose(who,p,t,seed,extra){
 const c=C.CH[who];const pz=C.restPose();
 pz.lean=p.lean*deg+Math.sin(t*1.3+seed)*0.006;pz.dy=p.dy+Math.sin(t*2.1+seed)*1.2;pz.breathe=Math.sin(t*2.3+seed);pz.shr=p.shr;
 pz.armSpec={L:[p.armL[0],p.armL[1]],R:[p.armR[0],p.armR[1]]}; pz.armOff={L:(extra&&extra.offL)||[0,0],R:(extra&&extra.offR)||[0,0]};
 if(extra&&extra.L)pz.L=extra.L; if(extra&&extra.R)pz.R=extra.R; if(extra&&extra.L)pz.armSpec.L=null; if(extra&&extra.R)pz.armSpec.R=null;
 pz.bendArm=[p.armL[2],p.armR[2]];
 pz.head=Object.assign(pz.head,{rot:p.hrot*deg+Math.sin(t*1.1+seed)*0.012,yaw:p.yaw,pitch:p.pitch,blink:blink(t,seed),talk:p.talk?Math.max(0,Math.sin(t*14+seed*3)*0.5+0.35)*p.talk:0,expr:p.expr});
 if(extra&&extra.armFront)pz.armFront=extra.armFront;
 pz.handL={rot:(extra&&extra.hrotL)||0};pz.handR={rot:(extra&&extra.hrotR)||0};
 return pz;}
const G_KEYS=[ [0,{}],[2,{}],
 [2.6,{armR:[145,.8,1],expr:'happy',hrot:6}],[4,{armR:[145,.8,1],expr:'happy',hrot:6}],[4.8,{}],
 [5.6,{armR:[84,1,-1],hrot:-3}],[6.6,{armR:[84,1,-1],hrot:-3}],[7.4,{expr:'skeptic'}],
 [8.2,{armL:[68,.88,-1],armR:[68,.88,1],shr:14,expr:'neutral',pitch:.2}],[9.4,{armL:[68,.88,-1],armR:[68,.88,1],shr:14}],[10.2,{}],[12,{}] ];
const B_KEYS=[ [0,{}],[2,{talk:1}],[3.2,{talk:1,hrot:-3}],[4.6,{}],
 [5.2,{armL:[84,1,1],expr:'surprised'}],[6.6,{armL:[84,1,1],expr:'surprised'}],[7.4,{expr:'neutral'}],
 [8.2,{armL:[68,.88,-1],armR:[68,.88,1],shr:14,pitch:.2}],[9.4,{armL:[68,.88,-1],armR:[68,.88,1],shr:14}],[10.2,{}],[12,{}] ];
window.JOINTS=[];
window.ANIM=(g,c,t,o)=>{
 g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
 if(o.mode==='walk'){const place=(who,x,pz)=>{g.save();g.translate(x,1650);C.drawSide(g,who,pz);g.restore();};place('girl',330,SIDEANIM.walkPose('girl',t,{dir:1,v:150}));place('boy',720,SIDEANIM.walkPose('boy',t+.26,{dir:1,v:150,lean:4}));return;}
 if(o.mode==='expr'){const names=['neutral','happy','surprised','skeptic','angry','sad','cry','love'];const HC={girl:[175,205],boy:[190,170]};
  ['girl','boy'].forEach((who,r)=>names.forEach((n,i)=>{const pz=C.restPose();pz.head.expr=n;const s=.4,cx=75+i*140,cy=90+r*155;g.save();g.beginPath();g.rect(cx-70,cy-75,140,150);g.clip();g.translate(cx,cy);g.scale(s,s);g.translate(-HC[who][0],-HC[who][1]);C.draw(g,who,pz);g.restore();}));return;}
 const place=(who,x,s,pz)=>{g.save();g.translate(x,1650);g.scale(s,s);g.translate(-C.CH[who].hip[0],-C.CH[who].ground);const r=C.draw(g,who,pz);g.restore();return r;};
 const pg=track(G_KEYS,t),pb=track(B_KEYS,t);
 const eg={},eb={};
 // wave wobble for girl R hand
 if(t>2.6&&t<4.8){const k=Math.min(1,(t-2.6)/.6)*Math.min(1,(4.8-t)/.6);const w=Math.sin((t-2.6)*9)*18*k;eg.offR=[w,Math.abs(w)*-0.0];eg.hrotR=Math.sin((t-2.6)*9)*.25*k;}
 const zg=toPose('girl',pg,t,0.3,eg),zb=toPose('boy',pb,t,1.7,eb);
 const r1=place('girl',300,1,zg),r2=place('boy',760,1,zb);
 window.JOINTS.push({t,g:{L:[r1.arms.L.S,r1.arms.L.E,r1.arms.L.W],R:[r1.arms.R.S,r1.arms.R.E,r1.arms.R.W]},b:{L:[r2.arms.L.S,r2.arms.L.E,r2.arms.L.W],R:[r2.arms.R.S,r2.arms.R.E,r2.arms.R.W]}});
};
})();
