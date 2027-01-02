/* ---------- JEU-224: four more ways to play « Tchac ! » (Glums, 2 January 2027: every level was the same stroke) ----------
   rope  a thing hangs from a string: cut the string so that it falls into the basket (the thing swings, or the basket rides)
   line  everything on the screen in one single stroke, around the stones
   half  one big thing at a time, cut in two equal parts: its real surface is measured on the drawing
   vine  brambles grow towards the basket and carry fruit: cut them before they get there, the longer they are the more they
         give; never through the butterfly
   Each gets A (the inside of tchPlay: see « const A »). step/back/front/slash/down/up, aim(e) = the stroke of a player who aims
   with an error e (0 = perfect), used by the poster and by the checks. */
const tchSeg=(a,b,p)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y)},
 tchCross=(a,b,c,d)=>{const o=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);return o(a,b,c)*o(a,b,d)<=0&&o(c,d,a)*o(c,d,b)<=0},
 tchErr=e=>e*(Math.random()+Math.random()+Math.random()-1.5)*1.6;
const TCH_JEUX={
 rope(A){const {S,INK}=A,G=()=>S.H*1.5,ride=()=>A.P().ride;let R=[],D=[],wait=.3,side=1;
  const top=()=>A.top(),pos=r=>({x:r.ax+Math.sin(r.g)*r.len*r.in,y:top()+Math.cos(r.g)*r.len*r.in}),catchY=()=>A.by()-A.u()*.35;
  const vel=r=>{const v=r.amp*r.w*Math.cos(r.ph)*r.len*.3;return{x:Math.cos(r.g)*v,y:-Math.sin(r.g)*v}};
  // where the thing would be when it gets to the basket, and where the basket will be
  const land=r=>{const p=pos(r),v=vel(r),h=catchY()-p.y-A.u()*.7,t=(-v.y+Math.sqrt(Math.max(0,v.y*v.y+2*G()*h)))/G();return{x:p.x+v.x*t,b:A.bxAt(t)}};
  function add(){const u=A.u(),W=S.W,H=S.H,h=A.h(),len=(catchY()-top())*(.3+Math.random()*.25);side=-side;let ax,amp,w;
   if(ride()){ax=W/2+side*W*(.02+Math.random()*.34);amp=.05+.12*h;w=1.8}
   else{const reach=Math.min(len*.8,W*.25-u*.4,W*(.08+.14*h+Math.random()*.12));ax=W/2+side*reach;amp=Math.min(1.15,Math.asin(Math.min(.91,(W/2-reach-u*.8)/len)),Math.max(.5+.2*h,Math.asin(Math.min(.9,(reach+u*.7)/len))));w=1.75+.75*h+Math.random()*.3}
   ax=Math.max(u*1.1,Math.min(W-u*1.1,ax));if(R.some(r=>Math.abs(r.ax-ax)<u*1.5))return false;R.push({ax,len,amp,w,ph:Math.random()*6,g:0,f:pick(A.P().f),in:0});A.sfx('fx2/ressort',.18,0,1.3);return true}
  function cut(r){const p=pos(r),v=vel(r);R.splice(R.indexOf(r),1);D.push({f:r.f,x:p.x,y:p.y+A.u()*.7,vx:v.x,vy:v.y,a:0,r});A.chop();A.sfx('fx2/pop-sec',.5,0,1.1);S.burst(p.x,p.y,5,['#FDE68A','#fff'],.2)}
  return {step(dt){if(ride())A.ride(dt,.75+.45*A.h());R.forEach(r=>{r.in=Math.min(1,r.in+dt*1.8);r.ph+=r.w*dt;r.g=r.amp*Math.sin(r.ph)});
     D.slice().forEach(d=>{d.vy+=G()*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=dt*1.5;if(!d.out&&d.y>=catchY()){const k=Math.abs(d.x-A.bx());if(k<A.u()*1.02){D.splice(D.indexOf(d),1);A.got(d.f,d.x,d.y,k<A.u()*.35?2:1);return}d.out=1;A.hurt(d.x,S.H-A.u()*.6,tt('À côté !'))}if(d.y>S.H+A.u()*2)D.splice(D.indexOf(d),1)});
     if(!A.live())return;wait-=dt;const n=A.demo?1:ride()?(S.W>S.H?4:2)+Math.round(A.h()*2):2+Math.round(A.h()*2.2);if(wait<=0&&R.length<n)wait=add()?ride()?.25:.5:.1},
   slash(a,b){R.slice().forEach(r=>{const p=pos(r),q={x:r.ax,y:top()};if(r.in>.9&&(tchCross(a,b,q,p)||tchSeg(a,b,{x:(q.x+p.x*2)/3,y:(q.y+p.y*2)/3})<8))cut(r)})},
   aim(e=0){for(const r of R){if(r.in<1)continue;const l=land(r);if(Math.abs(l.x-l.b+tchErr(e)*A.u()*2.2)<A.u()*.3){const p=pos(r),k=.55,x=r.ax+(p.x-r.ax)*k,y=top()+(p.y-top())*k,z=A.u()*.8;return[{x:x-z,y:y+z*.2},{x:x+z,y:y-z*.2}]}}return null},
   rest(){const r=R[0];if(!r)return null;return{x:r.ax-A.u()*1.4,y:top()+r.len*.5}},
   back(c){const u=A.u(),y=top();c.lineCap='round';[[u*.34+8,'#fff'],[u*.34,INK],[u*.34-7,ride()?'#8FA3BF':'#B9804D']].forEach(([w,q])=>{c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.moveTo(-30,y);c.lineTo(S.W+30,y);c.stroke()});c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=u*.05;c.beginPath();c.moveTo(-30,y-u*.07);c.lineTo(S.W+30,y-u*.07);c.stroke()},
   front(c){const u=A.u();R.forEach(r=>{const p=pos(r);[[9,INK],[4.5,'#FDE68A']].forEach(([w,q])=>{c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.moveTo(r.ax,top());c.lineTo(p.x,p.y);c.stroke()});c.save();c.translate(p.x,p.y);c.rotate(-r.g);msPut(c,msLw(r.f),0,u*.7,u*1.7,0,0,0);c.restore()});D.forEach(d=>msPut(c,msLw(d.f),d.x,d.y,u*1.7,d.a,0,0))},
   spot(){const r=R[0];if(!r||r.in<1||Math.abs(land(r).x-land(r).b)>A.u()*.7)return null;const p=pos(r),x=(r.ax+p.x)/2,y=(top()+p.y)/2;return[{x:x-A.u(),y:y+10},{x:x+A.u(),y:y-10}]}}},

 line(A){const {S,INK}=A,drift=()=>A.P().drift;let B=[],M=[],path=[],dead=0,wait=.2,boards=0,tip=null;
  const box=()=>({x0:A.u()*1.1,x1:S.W-A.u()*1.1,y0:A.top()+A.u()*.9,y1:A.by()-A.u()*1.9});
  function board(){const u=A.u(),b=box(),h=A.h(),room=Math.floor((b.x1-b.x0)*(b.y1-b.y0)/(u*u*6)),n=Math.min(Math.max(3,Math.round(room*.6)),A.demo?3:4+Math.round(h*7)),k=Math.min(Math.max(1,Math.round(room*.4)),A.demo?1:1+Math.round(h*(drift()?4:7)));B=[];M=[];
   for(let i=0;i<n+k;i++)for(let t=0;t<90;t++){const x=b.x0+Math.random()*(b.x1-b.x0),y=b.y0+Math.random()*(b.y1-b.y0),gap=u*(t<50?2.35:2);if(B.some(o=>Math.hypot(o.x-x,o.y-y)<gap))continue;const g=Math.random()*6.28,v=drift()?u*(.25+.55*h):0;B.push({bad:i>=n,f:i>=n?null:pick(A.P().f),x,y,vx:Math.cos(g)*v,vy:Math.sin(g)*v,r:u*(i>=n?.85:.9),a:(Math.random()-.5)*.5,age:-i*.05,w:Math.random()*6});break}
   boards++;A.sfx('fx2/tourbillon',.25)}
  const goods=()=>B.filter(o=>!o.bad),free=()=>{M.forEach(o=>{o.on=0});M=[];path=[]};
  function all(){const L=M.slice();B.filter(o=>o.bad).forEach(o=>{o.bye=1});dead=1;M=[];path=[];L.forEach((o,i)=>{o.cut=.06+i*.11});wait=.5+L.length*.11}
  return {step(dt){B.slice().forEach(o=>{o.age+=dt;const b=box();if(!o.cut&&!o.bye){o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<b.x0&&o.vx<0||o.x>b.x1&&o.vx>0)o.vx*=-1;if(o.y<b.y0&&o.vy<0||o.y>b.y1&&o.vy>0)o.vy*=-1;if(drift())B.forEach(q=>{if(q===o)return;const dx=o.x-q.x,dy=o.y-q.y,d=Math.hypot(dx,dy)||1;if(d<A.u()*1.9){o.vx+=dx/d*A.u()*1.5*dt;o.vy+=dy/d*A.u()*1.5*dt}})}
      if(o.cut){o.cut-=dt;if(o.cut<=0){B.splice(B.indexOf(o),1);A.chop();A.halves(o,-.5+Math.random());A.sfx('fx2/pop-sec',.45,0,.9+Math.random()*.4)}}if(o.bye){o.bye-=dt*3;if(o.bye<=0)B.splice(B.indexOf(o),1)}});
     if(!A.live())return;if(!goods().length){wait-=dt;if(wait<=0){dead=0;board()}}},
   down(p){free();dead=goods().some(o=>o.cut)?1:0;path=[p]},
   slash(a,b){if(dead)return;path.push(b);for(const o of B){if(o.age<0||o.cut||o.bye)continue;const d=tchSeg(a,b,o);if(o.bad){if(d<o.r*.55){dead=1;free();o.hit=.4;A.hurt(o.x,o.y,tt('Clong !'));return}}else if(!o.on&&d<o.r*.85){o.on=1;M.push(o);A.note(M.length-1);S.ring(o.x,o.y,o.r,'#FDE047');if(M.length===goods().length){all();S.pill(tt('D’un seul trait !'),b.x,b.y-A.u(),'#C2410C',1.1);return}}}},
   up(){if(!dead&&M.length){S.pill(tt('Sans lever le doigt !'),path[path.length-1].x,path[path.length-1].y-A.u()*.8,'#475569',.8);A.sfx('fx2/bois-choc',.3)}free()},
   aim(e=0){const L=goods();if(!L.length||L.some(o=>o.cut||o.age<0))return null;const bad=B.filter(o=>o.bad),near=(a,b)=>bad.filter(o=>tchSeg(a,b,o)<o.r*.95);let best=tip&&tip.b===boards&&tip.L.every(o=>L.includes(o))&&tip.L.length===L.length?tip.L:null,bl=1e9;if(!best)for(let t=0;t<160;t++){const P=shuffle([...L]);let d=0;for(let i=1;i<P.length;i++)d+=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y)+near(P[i-1],P[i]).length*S.W*.6;if(d<bl){bl=d;best=P}}
     tip={b:boards,L:best}; // the best order is looked for once a board
     const at=o=>({x:o.x,y:o.y}),out=[at(best[0])];for(let i=1;i<best.length;i++){const a=at(best[i-1]),b=at(best[i]),s=near(a,b)[0];if(s){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,t=((s.x-a.x)*dx+(s.y-a.y)*dy)/l/l,q={x:a.x+dx*t,y:a.y+dy*t},g=Math.hypot(q.x-s.x,q.y-s.y),nx=g>1?(q.x-s.x)/g:-dy/l,ny=g>1?(q.y-s.y)/g:dx/l,k=s.r*(1.25+tchErr(e));out.push({x:s.x+nx*k,y:s.y+ny*k})}out.push(b)}return out},
   rest(){const o=goods()[0];return o?{x:o.x-A.u(),y:o.y-A.u()}:null},
   front(c){const u=A.u();if(path.length>1&&M.length){c.lineCap=c.lineJoin='round';[[u*.3,INK],[u*.2,'#FDBA2D']].forEach(([w,q])=>{c.strokeStyle=q;c.lineWidth=w;c.beginPath();path.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke()})}
     B.forEach(o=>{if(o.age<0)return;const k=Math.min(1,o.age*5)*(o.bye||1)*(o.on?1.14+.05*Math.sin(S.T*14):1);if(o.on){c.fillStyle='rgba(253,224,71,.85)';c.beginPath();c.arc(o.x,o.y,o.r*1.25,0,7);c.fill()}msPut(c,o.bad?A.ROCK:msLw(o.f),o.x,o.y,o.r*2*k,o.a+(o.on?Math.sin(S.T*18)*.08:0),0,0);if(o.bad&&!o.bye)A.ring(c,o)})},
   spot(){return M.length||boards>1?null:this.aim()}}},

 half(A){const {S,INK}=A,MASK={};let L=[],wait=.2,n=0;
  // the surface of each drawing, 44 points across
  function mask(f){if(MASK[f])return MASK[f];const im=msLw(f);if(!im.naturalWidth)return null;const N=44,v=document.createElement('canvas');v.width=v.height=N;const c=v.getContext('2d'),k=N/im.naturalHeight,w=im.naturalWidth*k;c.drawImage(im,(N-w)/2,0,w,N);const d=c.getImageData(0,0,N,N).data,P=[];let sx=0,sy=0;for(let i=0;i<N*N;i++)if(d[i*4+3]>110){const x=(i%N+.5)/N-.5,y=(Math.floor(i/N)+.5)/N-.5;P.push([x,y]);sx+=x;sy+=y}return P.length?MASK[f]={P,x:sx/P.length,y:sy/P.length}:null}
  // the share of the smaller part when o is cut along a-b
  function share(o,a,b){const m=mask(o.f);if(!m)return .5;const C=Math.cos(-o.a),I=Math.sin(-o.a),z=o.r*2,T=p=>{const x=(p.x-o.x)/z,y=(p.y-o.y)/z;return{x:x*C-y*I,y:x*I+y*C}},p=T(a),q=T(b);let k=0;for(const [x,y] of m.P)if((q.x-p.x)*(y-p.y)-(q.y-p.y)*(x-p.x)>0)k++;return Math.min(k,m.P.length-k)/m.P.length}
  const mid=o=>{const m=mask(o.f)||{x:0,y:0},z=o.r*2;return{x:o.x+(m.x*Math.cos(o.a)-m.y*Math.sin(o.a))*z,y:o.y+(m.x*Math.sin(o.a)+m.y*Math.cos(o.a))*z}},need=()=>.34+.06*A.h();
  function add(){const u=A.u(),h=A.h(),d=Math.random()<.5?1:-1,r=Math.min(u*(1.75-.35*h),S.W*.24),y0=A.top()+r*1.25,y1=A.by()-u*1.4-r;n++;L.push({f:pick(A.P().f.filter(f=>!L.some(o=>o.f===f))),r,x:d>0?-r:S.W+r,y:y0+Math.random()*Math.max(1,y1-y0),vx:d*(S.W*.11+u*(.35+1.3*h)),a:(Math.random()-.5)*(.3+h),va:h<.3?0:(Math.random()<.5?-1:1)*(.25+.7*h),wob:Math.random()*6});A.sfx('fx/woosh',.25)}
  function done(o,a,b){const s=share(o,a,b),g=Math.atan2(b.y-a.y,b.x-a.x),off=(o.y-a.y)*Math.cos(g)-(o.x-a.x)*Math.sin(g);L.splice(L.indexOf(o),1);o.off=-off;A.sfx('fx2/bois-toc',.35);wait=Math.min(wait,.35);
    if(s>=need()){A.chop();const top=s>.465;A.halves(o,g,top?2:1);S.ring(o.x,o.y,o.r,top?'#FDE047':'#86EFAC');S.pill(top?tt('Pile au milieu !'):tt('Parts égales !'),o.x,o.y-o.r*.6,'#1E7D43',top?1.15:1);if(top)S.burst(o.x,o.y,14,MS_PARTY,.5);A.note(top?6:3);return}
    A.lose(o,g);const t=s>need()-.1?tt('Presque !'):tt('Pas égal !');if(s>need()-.1){S.pill(t,o.x,o.y-o.r*.6,'#C2410C',1);A.sfx('fx2/bois-choc',.4)}else A.hurt(o.x,o.y-o.r*.3,t)}
  const close=o=>{if(!o.a0)return;const a=o.a0,b=o.b0;o.a0=null;if(Math.hypot(b.x-a.x,b.y-a.y)>o.r*1.05)done(o,a,b)};
  return {step(dt){L.slice().forEach(o=>{o.x+=o.vx*dt;o.y+=Math.sin(S.T*1.6+o.wob)*A.u()*.25*dt;o.a+=o.va*dt;if(o.x<-o.r*1.6||o.x>S.W+o.r*1.6)L.splice(L.indexOf(o),1)});if(!A.live())return;wait-=dt;const k=A.demo||A.h()<.2?1:A.h()<.7?2:3;if(L.length<k&&wait<=0){add();wait=k>1?1.1:.3}},
   slash(a,b){L.slice().forEach(o=>{const d=tchSeg(a,b,o);if(d<o.r){if(!o.a0)o.a0=a;o.b0=b}if(o.a0&&Math.hypot(b.x-o.x,b.y-o.y)>o.r*1.02)close(o)})},
   up(){L.slice().forEach(close)},
   aim(e=0){const o=L.filter(o=>o.x>o.r*.9&&o.x<S.W-o.r*.9)[0];if(!o)return null;const m=mid(o),g=.5-Math.random(),k=o.r*1.35,d=tchErr(e)*o.r,nx=-Math.sin(g)*d,ny=Math.cos(g)*d;return[{x:m.x-Math.cos(g)*k+nx,y:m.y-Math.sin(g)*k+ny},{x:m.x+Math.cos(g)*k+nx,y:m.y+Math.sin(g)*k+ny}]},
   rest(){const o=L[0];return o?{x:o.x-o.r*1.3,y:o.y}:null},
   front(c){L.forEach(o=>msPut(c,msLw(o.f),o.x,o.y,o.r*2,o.a,0,0))},
   spot(){if(n>2)return null;const o=L[0];if(!o||o.x<o.r||o.x>S.W-o.r)return null;const m=mid(o);return[{x:m.x,y:m.y-o.r*1.3},{x:m.x,y:m.y+o.r*1.3}]}}},

 vine(A){const {S,INK}=A,N=46;let V=[],D=[],wait=.1,turn=0,born=0;
  const at=(v,k)=>{const i=Math.max(0,Math.min(N-1.001,k*(N-1))),j=Math.floor(i),f=i-j,a=v.P[j],b=v.P[j+1];return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}};
  function add(){const u=A.u(),{W,H}=S,h=A.h(),q=turn++%4,tall=H>W*1.1,from=q===0?{x:-u,y:H*(.25+.25*Math.random())}:q===1?{x:W+u,y:H*(.25+.25*Math.random())}:q===2?{x:W*(.1+.25*Math.random()),y:-u}:{x:W*(.65+.25*Math.random()),y:-u},to={x:A.bx()+(from.x<W/2?-1:1)*u*.5,y:A.by()-u*.55},m={x:(from.x+to.x)/2+(Math.random()-.5)*W*(tall?.7:.45),y:Math.max(A.top()+u,(from.y+to.y)/2+(Math.random()-.5)*H*.3)},w=Math.random()*6,am=u*(.25+.2*Math.random());
   m.x=Math.max(u*1.2,Math.min(W-u*1.2,m.x));const P=Array.from({length:N},(_,i)=>{const t=i/(N-1),s=1-t,x=s*s*from.x+2*s*t*m.x+t*t*to.x,y=s*s*from.y+2*s*t*m.y+t*t*to.y,g=Math.atan2(to.y-from.y,to.x-from.x)+1.57,z=Math.sin(t*13+w)*am*Math.min(1,s*5);return{x:x+Math.cos(g)*z,y:y+Math.sin(g)*z}});
   const bug=born>1&&Math.random()<.25+.4*h?.3+.35*Math.random():0,K=[.2,.31,.42,.53,.64,.75,.86].filter(k=>Math.abs(k-bug)>.09);V.push({P,p:0,sp:1/((A.demo?6:6.4-2.1*h)*(.9+Math.random()*.25)),T:K.map(k=>({k,f:pick(A.P().f)})),bug,w});born++;A.sfx('fx2/feuilles1',.25)}
  function cut(v,k){V.splice(V.indexOf(v),1);const u=A.u();let got=0;v.T.forEach(t=>{if(t.k<v.p){const p=at(v,t.k);if(t.k>=k){got++;A.toss(t.f,p.x,p.y)}else D.push({f:t.f,x:p.x,y:p.y,vx:(Math.random()-.5)*u*3,vy:0,t:0})}});
    D.push({v,a:k,b:v.p,vy:0,y:0,t:0});D.push({v,a:0,b:k,back:1,t:0});A.chop(got);const p=at(v,k);S.burst(p.x,p.y,9,['#4CAF50','#86EFAC','#fff'],.35);A.sfx('fx2/pop-sec',.5,0,.9+Math.random()*.3);A.sfx('fx2/feuilles1',.3);S.pill(got>1?`${tt('Tchac !')} ×${got}`:tt('Tchac !'),p.x,p.y-u*.5,'#C2410C',.8+.12*got)}
  const bugAt=v=>({...at(v,v.bug)});
  return {step(dt){V.slice().forEach(v=>{v.p+=v.sp*dt;if(v.p>=1){V.splice(V.indexOf(v),1);D.push({v,a:0,b:1,back:1,t:0});A.shake();A.hurt(A.bx(),A.by()-A.u()*1.2,tt('Attrapé !'))}});
     D.slice().forEach(d=>{d.t+=dt;if(d.back){d.b-=dt*1.8;if(d.b<=d.a)D.splice(D.indexOf(d),1)}else if(d.v){d.vy+=S.H*1.6*dt;d.y+=d.vy*dt;if(d.y>S.H)D.splice(D.indexOf(d),1)}else{d.vy+=S.H*1.6*dt;d.x+=(d.vx||0)*dt;d.y+=d.vy*dt;if(d.y>S.H*1.2||d.y<-S.H)D.splice(D.indexOf(d),1)}});
     if(!A.live())return;wait-=dt;const h=A.h(),n=A.demo?1:2+Math.round(h*(S.W>S.H?3:2));if(V.length<n&&wait<=0){add();wait=A.demo?.6:1.2-.6*h}},
   slash(a,b){for(const v of V.slice()){if(v.bug&&v.bug<v.p&&!v.gone&&tchSeg(a,b,bugAt(v))<A.u()*.42){v.gone=1;const p=bugAt(v);D.push({f:'1f98b',x:p.x,y:p.y,vx:S.W*.2*(Math.random()<.5?-1:1),vy:-S.H*1.1,t:0});v.bug=0;A.hurt(p.x,p.y,tt('Oh, le papillon !'));continue}
      for(let i=0;i<Math.floor(v.p*(N-1));i++)if(tchCross(a,b,v.P[i],v.P[i+1])){cut(v,i/(N-1));break}}},
   aim(e=0){const v=V.filter(v=>v.p>(A.demo?.84:.83+tchErr(e)*.5)).sort((a,b)=>b.p-a.p)[0];if(!v)return null;let k=.3+Math.abs(tchErr(e))*.35;if(v.bug)k=v.bug>.5?.25:v.bug+.11+tchErr(e)*.25;k=Math.max(.16,Math.min(v.p-.05,k));const p=at(v,k),q=at(v,k+.03),g=Math.atan2(q.y-p.y,q.x-p.x)+1.57,z=A.u()*.8;return[{x:p.x-Math.cos(g)*z,y:p.y-Math.sin(g)*z},{x:p.x+Math.cos(g)*z,y:p.y+Math.sin(g)*z}]},
   rest(){const v=V[0];if(!v)return null;const p=at(v,Math.min(.35,v.p));return{x:p.x-A.u(),y:p.y-A.u()*.5}},
   front(c){const u=A.u(),stem=(v,a,b,y=0)=>{const i0=Math.floor(a*(N-1)),i1=Math.max(i0,Math.floor(b*(N-1))),E=at(v,b),line=()=>{c.beginPath();c.moveTo(v.P[i0].x,v.P[i0].y);for(let i=i0+1;i<=i1;i++)c.lineTo(v.P[i].x,v.P[i].y);c.lineTo(E.x,E.y)};c.save();c.translate(0,y);c.lineCap=c.lineJoin='round';
      [[u*.3+12,'#fff'],[u*.3+5,INK]].forEach(([w,q])=>{c.strokeStyle=q;c.lineWidth=w;line();c.stroke()});
      for(let i=i0+2;i<i1;i+=3){const p=v.P[i],q=v.P[i+1]||p,g=Math.atan2(q.y-p.y,q.x-p.x)+(i%2?1.57:-1.57),z=u*.34;c.fillStyle='#2F7D32';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(p.x+Math.cos(g+.9)*u*.15,p.y+Math.sin(g+.9)*u*.15);c.lineTo(p.x+Math.cos(g)*z,p.y+Math.sin(g)*z);c.lineTo(p.x+Math.cos(g-.9)*u*.15,p.y+Math.sin(g-.9)*u*.15);c.fill();c.stroke()}
      c.strokeStyle='#4CAF50';c.lineWidth=u*.3-2;line();c.stroke();c.save();c.translate(-u*.04,-u*.05);c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=u*.05;line();c.stroke();c.restore();c.restore()};
     D.forEach(d=>{if(d.v)stem(d.v,d.a,d.b,d.y||0);else msPut(c,msLw(d.f),d.x,d.y,u*1.2,d.t*4,0,0)});
     V.forEach(v=>{stem(v,0,v.p);const E=at(v,v.p),near=v.p>.72;v.T.forEach(t=>{if(t.k<v.p){const p=at(v,t.k),z=Math.min(1,(v.p-t.k)*14);msPut(c,msLw(t.f),p.x,p.y+u*.25,u*1.25*z,Math.sin(S.T*3+t.k*9)*.1,0,0)}});
      c.save();c.translate(E.x,E.y);const z=u*(.34+(near?.05*Math.sin(S.T*16):0));msShape(c,()=>{c.beginPath();c.arc(0,0,z,0,7)},z,near?'#E5484D':'#F472B6',near?'#B93237':'#DB568D',3.5);c.restore();
      if(v.bug&&v.bug<v.p){const p=bugAt(v);msPut(c,msLw('1f98b'),p.x,p.y-u*.2,u*1.15*Math.min(1,(v.p-v.bug)*14),Math.sin(S.T*5)*.12,0,0)}})},
   spot(){return born>2?null:V[0]&&V[0].p>.62?this.aim2(V[0]):null},
   aim2(v){const p=at(v,.3),q=at(v,.33),g=Math.atan2(q.y-p.y,q.x-p.x)+1.57,z=A.u();return[{x:p.x-Math.cos(g)*z,y:p.y-Math.sin(g)*z},{x:p.x+Math.cos(g)*z,y:p.y+Math.sin(g)*z}]}}}
};
