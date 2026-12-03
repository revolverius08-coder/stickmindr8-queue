(function(){
const C=Couple;
// walk generator (ground-locked feet). returns pose for drawSide at time t. v=px/s root speed
function walkPose(who,t,o){const S=C.CH[who].S;const T=o.T||1.05,duty=.58,v=o.v||150,h=o.h||38,L=S.legLen;
 const root=x=>v*x; const P=(n,off)=>{const tm=(n-off+duty/2)*T;return root(tm);};
 const foot=(off)=>{const u=t/T+off;const n=Math.floor(u),f=u-n;let x,y=0;
  if(f<duty){x=P(n,off);}else{const s=(f-duty)/(1-duty);const e=s*s*(3-2*s);x=P(n,off)+(P(n+1,off)-P(n,off))*e;y=-h*Math.sin(Math.PI*s);}
  return [x-root(t),y];};
 const fN=foot(0),fF=foot(.5);const rest=L*.985;
 let hipH=Math.min(Math.sqrt(Math.max(1,rest*rest-fN[0]*fN[0]))-fN[1]*0,Math.sqrt(Math.max(1,rest*rest-fF[0]*fF[0])));
 hipH=Math.min(hipH,L-0.5);
 const aN=[fN[0],fN[1]],aF=[fF[0],fF[1]];
 const swing=(fN[0])/ (v*T*.5);const ph=Math.sin((t/T)*Math.PI*2);
 return {dir:o.dir||1,hipDy:L-hipH,lean:(o.lean||3)*Math.PI/180,ankle:{n:aN,f:aF},foot:{n:Math.atan2(-(fN[1]),40)*.0 - .0,f:0},
  arm:{n:[-28*ph,.98],f:[28*ph,.98]},bendLeg:1,bendArm:1,head:o.head||{}};}
window.SIDEANIM={walkPose};
})();
