/* ---------- a small world of solid shapes that pile up, lean and tumble ---------- */
/* A body is a set of convex outlines. Contacts are found by the separating axis, then solved by impulses that are kept from
   one step to the next: that is what lets a tower stand still. y goes down, the unit is the one of the game.
   Two helps make it a game for children: a monster that touches something stands up again on its legs (legs), and holds on a
   little to what it touches (hold). */
function phWorld({g=12,fric=1.1,legs=200,hold=.12}={}){
 const B=[];let C=new Map();
 // polys: outlines around any origin; the body turns around its centre of mass, (ox,oy) says where that origin went
 function add({polys,x,y,a=0,fixed=0,dens=1}){let A=0,cx=0,cy=0,I=0;const P=polys.map(p=>p.map(q=>[q[0],q[1]]));
  P.forEach(p=>{for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],k=a[0]*b[1]-a[1]*b[0];A+=k/2;cx+=(a[0]+b[0])*k/6;cy+=(a[1]+b[1])*k/6;I+=k*(a[0]*a[0]+a[0]*b[0]+b[0]*b[0]+a[1]*a[1]+a[1]*b[1]+b[1]*b[1])/12}});
  cx/=A;cy/=A;const m=Math.abs(A)*dens,J=Math.abs(I)*dens-m*(cx*cx+cy*cy);const s=P.map(p=>{const v=p.map(q=>[q[0]-cx,q[1]-cy]);if(A<0)v.reverse();return{v,n:v.map((q,i)=>{const r=v[(i+1)%v.length],dx=r[0]-q[0],dy=r[1]-q[1],l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l]})}});
  const b={x,y,a,vx:0,vy:0,w:0,im:fixed?0:1/m,ii:fixed?0:1/J,m,s,ox:-cx,oy:-cy,hit:0,on:0,id:add.n=(add.n||0)+1};place(b);B.push(b);return b}
 function place(b){const c=Math.cos(b.a),s=Math.sin(b.a);b.x0=b.y0=1e9;b.x1=b.y1=-1e9;b.t=b.s.map(p=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const v=p.v.map(q=>{const x=b.x+q[0]*c-q[1]*s,y=b.y+q[0]*s+q[1]*c;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);return[x,y]});b.x0=Math.min(b.x0,x0);b.x1=Math.max(b.x1,x1);b.y0=Math.min(b.y0,y0);b.y1=Math.max(b.y1,y1);return{v,n:p.n.map(q=>[q[0]*c-q[1]*s,q[0]*s+q[1]*c]),x0,y0,x1,y1}})}
 function axis(p,q){let best=-1e9,k=0;for(let i=0;i<p.v.length;i++){const n=p.n[i],o=p.v[i];let d=1e9;for(const r of q.v)d=Math.min(d,(r[0]-o[0])*n[0]+(r[1]-o[1])*n[1]);if(d>best){best=d;k=i}if(d>.01)return[d,i]}return[best,k]}
 function meet(p,q){let[a,i]=axis(p,q);if(a>.01)return null;let[b,j]=axis(q,p);if(b>.01)return null;let f=0;if(b>a+.004){f=1;[p,q]=[q,p];i=j}
  const n=p.n[i],o=p.v[i],e=p.v[(i+1)%p.v.length];let k=0,m=1e9;q.n.forEach((r,u)=>{const d=r[0]*n[0]+r[1]*n[1];if(d<m){m=d;k=u}});let S=[[...q.v[k],0],[...q.v[(k+1)%q.v.length],1]];const L=Math.hypot(e[0]-o[0],e[1]-o[1]),tx=(e[0]-o[0])/L,ty=(e[1]-o[1])/L;
  for(const[sx,sy,c]of[[-tx,-ty,-(o[0]*tx+o[1]*ty)],[tx,ty,e[0]*tx+e[1]*ty]]){const d=S.map(r=>r[0]*sx+r[1]*sy-c),O=[];if(d[0]<=0)O.push(S[0]);if(d[1]<=0)O.push(S[1]);if(d[0]*d[1]<0){const t=d[0]/(d[0]-d[1]);O.push([S[0][0]+t*(S[1][0]-S[0][0]),S[0][1]+t*(S[1][1]-S[0][1]),d[0]>0?S[0][2]:S[1][2]])}S=O;if(S.length<2)return null}
  const R=[];S.forEach(r=>{const d=(r[0]-o[0])*n[0]+(r[1]-o[1])*n[1];if(d<=.01)R.push({x:r[0]-n[0]*d/2,y:r[1]-n[1]*d/2,d,k:f*2+r[2]})});return{n:f?[-n[0],-n[1]]:n,R}}
 function step(dt){for(let i=0;i<2;i++)sub(dt/2)}
 function sub(dt){const N=new Map(),L=[];B.forEach(b=>{if(b.im){b.vy+=g*dt;b.vx*=1-.15*dt;b.w*=1-1.6*dt;if(b.on){const q=Math.atan2(Math.sin(b.a),Math.cos(b.a));if(Math.abs(q)<.9)b.w-=(q*legs+b.w*legs*.12)*dt;b.vx*=1-.8*dt}}b.on=0});
  for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(!(a.im||b.im)||a.ghost||b.ghost||a.x0>b.x1||b.x0>a.x1||a.y0>b.y1||b.y0>a.y1)continue;
   a.t.forEach((p,u)=>b.t.forEach((q,v)=>{if(p.x0>q.x1||q.x0>p.x1||p.y0>q.y1||q.y0>p.y1)return;const m=meet(p,q);if(!m)return;m.R.forEach(r=>{const key=((a.id*4096+b.id)*64+u*8+v)*4+r.k,o=C.get(key),c={a,b,nx:m.n[0],ny:m.n[1],ax:r.x-a.x,ay:r.y-a.y,bx:r.x-b.x,by:r.y-b.y,p:o?o.p:0,t:o?o.t:0};
    const ra=c.ax*c.ny-c.ay*c.nx,rb=c.bx*c.ny-c.by*c.nx,sa=c.ax*c.nx+c.ay*c.ny,sb=c.bx*c.nx+c.by*c.ny;c.kn=1/(a.im+b.im+ra*ra*a.ii+rb*rb*b.ii);c.kt=1/(a.im+b.im+sa*sa*a.ii+sb*sb*b.ii);c.bias=Math.min(3,Math.max(0,-r.d-.006)*.16/dt);
    const h=-rel(c);if(!o&&h>1){a.hit=Math.max(a.hit,h);b.hit=Math.max(b.hit,h)}a.on=b.on=1;push(c,c.p*c.nx-c.t*c.ny,c.p*c.ny+c.t*c.nx);N.set(key,c);L.push(c)})}))}
  for(let k=0;k<12;k++)for(const c of L){const vn=rel(c),p=Math.max(-hold,c.p+(-vn+c.bias)*c.kn),d=p-c.p;c.p=p;push(c,d*c.nx,d*c.ny);
   const x=c.b.vx-c.b.w*c.by-c.a.vx+c.a.w*c.ay,y=c.b.vy+c.b.w*c.bx-c.a.vy-c.a.w*c.ax,vt=-x*c.ny+y*c.nx,M=fric*Math.max(0,c.p+hold),t=Math.max(-M,Math.min(M,c.t-vt*c.kt)),e=t-c.t;c.t=t;push(c,-e*c.ny,e*c.nx)}
  C=N;B.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;place(b)})}
 const rel=c=>(c.b.vx-c.b.w*c.by-c.a.vx+c.a.w*c.ay)*c.nx+(c.b.vy+c.b.w*c.bx-c.a.vy-c.a.w*c.ax)*c.ny;
 function push(c,x,y){const{a,b}=c;a.vx-=x*a.im;a.vy-=y*a.im;a.w-=(c.ax*y-c.ay*x)*a.ii;b.vx+=x*b.im;b.vy+=y*b.im;b.w+=(c.bx*y-c.by*x)*b.ii}
 return{B,add,step,place,limp(){legs=0;hold=0},push(v){B.forEach(b=>{if(b.im)b.vx+=v})},del(b){const i=B.indexOf(b);if(i>=0)B.splice(i,1)}}}
