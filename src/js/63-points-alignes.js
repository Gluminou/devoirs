/* ---------- CON-195: « Points alignés », the line drawn with the finger ---------- */
/* Glums (1 January): « Pourquoi ne pas tracer le trait sur les points alignés ? ». No letters, no choices: she slides from one
   point to another (or touches one, then the other), the line goes past both, as along a ruler. Through three points: won.
   Else hers stays, dashed, and the right one is drawn over it. q.trace = {pts: [[x, y]] on a 9 x 9 grid, trip: the three} */
const TRC_O=44,TRC_C=34,trcXY=p=>[TRC_O+p[0]*TRC_C,TRC_O+p[1]*TRC_C];
// five points, three in a line and only three; any other point stays far enough from every line she may draw not to touch it
function tracePts(){for(;;){const a=[rnd(0,8),rnd(0,8)],[u,v]=pick([[1,0],[0,1],[1,1],[1,-1],[2,1],[1,2],[2,-1],[1,-2]]),s=Math.abs(u)+Math.abs(v)>2||u*v?1:2,p=rnd(s,4),q=p+rnd(s,4),
  P=[a,[a[0]+p*u,a[1]+p*v],[a[0]+q*u,a[1]+q*v],[rnd(0,8),rnd(0,8)],[rnd(0,8),rnd(0,8)]];
 if(P.some(([x,y])=>x<0||y<0||x>8||y>8)||P.some((p,i)=>P.some((q,j)=>j>i&&Math.hypot(p[0]-q[0],p[1]-q[1])<1.9)))continue;
 const far=(i,j,k)=>{const A=P[i],B=P[j],C=P[k];return Math.abs((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))/Math.hypot(B[0]-A[0],B[1]-A[1])};let ok=true;
 for(let i=0;i<5&&ok;i++)for(let j=i+1;j<5&&ok;j++)for(let k=0;k<5;k++)if(k!==i&&k!==j&&!(i<3&&j<3&&k<3)&&far(i,j,k)<.8){ok=false;break}
 if(!ok)continue;const o=shuffle([0,1,2,3,4]);return{pts:o.map(i=>P[i]),trip:[0,1,2].map(i=>o.indexOf(i)).sort((x,y)=>x-y)}}}
function traceLine(T,i,j,cls){const [x,y]=trcXY(T.pts[i]),[X,Y]=trcXY(T.pts[j]),d=Math.hypot(X-x,Y-y),u=(X-x)/d*34,w=(Y-y)/d*34;
 return `<line class="${cls}" x1="${(x-u).toFixed(1)}" y1="${(y-w).toFixed(1)}" x2="${(X+u).toFixed(1)}" y2="${(Y+w).toFixed(1)}" pathLength="1"/>`}
// the two ends of the three, whatever their order in pts
function traceEnds(T){const t=[...T.trip].sort((a,b)=>T.pts[a][0]-T.pts[b][0]||T.pts[a][1]-T.pts[b][1]);return[t[0],t[2]]}
function traceIn(T,lines='',on=[]){return lines+T.pts.map((p,i)=>{const [x,y]=trcXY(p);return `<g class="pt${on.includes(i)?' on':''}" data-pt="${i}" role="button" tabindex="0" aria-label="${tt('point {n}',{n:i+1})}"><circle class="lo" cx="${x}" cy="${y}" r="15"/><circle class="hi" cx="${x-1.5}" cy="${y-1.5}" r="12.5"/><circle class="ring" cx="${x}" cy="${y}" r="15"/><path d="M${x-8} ${y-3}A8 8 0 0 1 ${x-2} ${y-9}"/></g>`}).join('')}
const traceHTML=T=>`<svg class="alg trace" id="trc" viewBox="0 0 360 360" role="group" aria-label="${tt('cinq points')}">${traceIn(T)}</svg>`;
// the right line, over hers when it was another one
function traceShow(T,his){const s=$('trc');if(!s)return;s.classList.add('done');s.innerHTML=traceIn(T,(his?traceLine(T,his[0],his[1],'his'):'')+traceLine(T,...traceEnds(T),'good'),T.trip)}
// back(i, j): the two points she has joined
function traceWire(T,free,back){const s=$('trc');let from=null,sel=null;const fin=(i,j)=>{from=sel=null;back(i,j)},draw=(c,on)=>{s.innerHTML=traceIn(T,c?`<line class="now" x1="${trcXY(T.pts[from])[0]}" y1="${trcXY(T.pts[from])[1]}" x2="${c[0]}" y2="${c[1]}"/>`:'',on)},
  at=e=>{const r=s.getBoundingClientRect(),k=360/Math.min(r.width,r.height);return[(e.clientX-r.left-r.width/2)*k+180,(e.clientY-r.top-r.height/2)*k+180]},
  near=q=>{let m=null,d=44;T.pts.forEach((p,i)=>{const [x,y]=trcXY(p),z=Math.hypot(x-q[0],y-q[1]);if(z<d){d=z;m=i}});return m};
 s.onpointerdown=e=>{if(!free())return;const n=near(at(e));if(n==null)return;e.preventDefault();if(sel!=null&&sel!==n)return fin(sel,n);from=n;sel=null;try{s.setPointerCapture(e.pointerId)}catch(x){}draw(null,[n])};
 s.onpointermove=e=>{if(from==null||!free())return;const q=at(e),n=near(q);draw(n!=null&&n!==from?trcXY(T.pts[n]):q,n!=null?[from,n]:[from])};
 s.onpointerup=e=>{if(from==null||!free())return;const n=near(at(e)),f=from;from=null;if(n!=null&&n!==f)return fin(f,n);sel=n===f?f:null;draw(null,sel==null?[]:[sel])}; // let go beside the points: nothing counts
 s.onpointercancel=()=>{if(from==null)return;from=sel=null;draw(null,[])};
 s.onkeydown=e=>{const g=e.target.closest&&e.target.closest('[data-pt]');if(!g||!free()||e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();e.stopPropagation();const n=+g.dataset.pt;
  if(sel!=null&&sel!==n)return fin(sel,n);sel=n;draw(null,[n]);const b=s.querySelector(`[data-pt="${n}"]`);if(b)b.focus()}}
