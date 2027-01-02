/* ---------- JEU-226: three more ways to play « La Tour des monstres » (Glums, 2 January 2027: really different ways to play) ----------
   slice  a mattress or a layer of cake slides over the pile: tap when it is right above, what sticks out falls
   tray   the hippo or the train follows the finger and catches the falling monsters, who pile up and sway on its back
   melt   monsters stand on a heap of blocks: tap the blocks to take them all away, no monster may fall right down
   The fourth one (carry: a balloon or a flying saucer brings the monster, one tap drops it) is in touPlay, 57-tour.js.
   Each gets A (the inside of touJeu). step/back/front/down/move/size; bot(e) = a player with an error e (0 = perfect), used by
   the poster and by the checks; flop() = the same, losing on purpose. */
const touErr=e=>e*(Math.random()+Math.random()+Math.random()-1.5)*1.6;
// a block with round corners, outlined like a sticker
function touBox(c,x,y,w,h,r,fill,shade,deco){const p=()=>msBox(c,x-w/2,y-h/2,w,h,Math.min(r,w/2,h/2));c.lineJoin='round';p();c.strokeStyle='#fff';c.lineWidth=Math.max(7,h*.17);c.stroke();p();c.fillStyle=fill;c.fill();c.save();p();c.clip();c.fillStyle=shade;c.fillRect(x-w/2,y+h*.22,w,h);if(deco)deco();c.fillStyle='rgba(255,255,255,.45)';msBox(c,x-w/2+h*.18,y-h*.36,Math.max(4,w-h*.36),h*.12,h*.06);c.fill();c.restore();p();c.strokeStyle=MS_INK;c.lineWidth=Math.max(3,h*.07);c.stroke()}
const TOU_JEUX={
 slice(A){const {S,P}=A,cake=P.skin==='cake',HERO=A.names[0];let L=[{x:0,w:1,i:0}],cur=null,D=[],cam=0,combo=0,w0=1,side=1,wait=.35,hx=0,land=0,sq=0,pl=null;
  const COL=cake?[['#F7B5C8','#E58FAB'],['#FDE7B8','#EFCB86'],['#8A5A3C','#6E452C'],['#FFF3E0','#EBD5B5'],['#C7E59A','#A5CC6E']]:[['#8EC5F2','#6AA9DE'],['#F7B2C4','#E68CA4'],['#FCE08A','#EBC358'],['#B9A4EA','#9A82D4'],['#9ADBB4','#74C294'],['#FBC093','#EBA069']];
  const th=()=>A.u()*(cake?.6:.52),base=()=>S.H-A.u()*(A.demo?.75:1.4),yOf=i=>base()-(i+.5)*th()+cam,X=x=>S.W/2+x*w0,top=()=>L[L.length-1];
  const speed=()=>A.demo?.75:(.85+.85*A.h())*(cake?1.1:1);
  function next(){const t=top(),w=Math.max(t.w,.3);side=-side;cur={x:side*reach(w),d:-side,w,i:L.length,t:0};pl=null}
  const reach=w=>Math.min(1.1,S.W/2/w0-w*.5+.3);
  function place(){if(!cur||cur.t<.12||!A.live())return;const t=top(),d=cur.x-t.x,l=Math.max(cur.x-cur.w/2,t.x-t.w/2),r=Math.min(cur.x+cur.w/2,t.x+t.w/2),o=cur;cur=null;wait=.16;const y=yOf(o.i);
   if(r-l<.05){D.push({...o,y,vy:0,vx:Math.sign(d)*.5,a:0,va:Math.sign(d)*1.5});combo=0;wait=.5;A.hurt(X(o.x),y,tt('À côté !'));if(t.w<.42){t.x=t.x*.5;t.w=.42}return}
   sq=1;if(Math.abs(d)<.065){combo++;const w=combo>2?Math.min(1,o.w+.1):Math.min(o.w,Math.max(t.w,o.w));L.push({x:t.x,w,i:o.i});S.ring(X(t.x),y,A.u()*1.1,'#FDE047');S.pill(combo>2?`${tt('Pile !')} ×${combo}`:tt('Pile !'),X(t.x),y-th()*2.6,'#1E7D43',Math.min(1.3,.85+combo*.08));S.burst(X(t.x),y,8,MS_PARTY,.35);A.note(Math.min(9,combo+1))}
   else{combo=0;L.push({x:(l+r)/2,w:r-l,i:o.i});const s=Math.sign(d),q=o.w-(r-l);D.push({x:s>0?r+q/2:l-q/2,w:q,i:o.i,y,vy:-40,vx:s*.35,a:0,va:s*2});A.sfx('fx2/coussin',.4,0,1.1);S.burst(X(s>0?r:l),y,5,[COL[o.i%COL.length][0],'#fff'],.25)}
   A.sfx('fx2/plop3',.35,0,.8+Math.random()*.3);A.set(L.length-1)}
  function slab(c,x,y,w,i,z=1){const h=th(),[f,s]=COL[i%COL.length],W=w*w0;touBox(c,x,y,W,h*.96*z,h*(cake?.22:.38),f,s,()=>{if(cake){c.fillStyle=i%3===2?'#FFF6EA':i%3?'#fff':'#FF8FB0';c.beginPath();c.moveTo(x-W/2,y-h/2);c.lineTo(x+W/2,y-h/2);const n=Math.max(1,Math.round(W/(h*.55)));for(let k=n;k>0;k--){const a=x-W/2+W*k/n,b=x-W/2+W*(k-1)/n,q=h*(.16+.2*((k*7+i*3)%3)/2);c.lineTo(a,y-h*.28);c.quadraticCurveTo((a+b)/2,y-h*.28+q*2,b,y-h*.28)}c.fill()}
      else{c.fillStyle='rgba(255,255,255,.55)';if(i%2)for(let k=-9;k<10;k++)c.fillRect(x+k*h*.62-h*.1,y-h/2,h*.2,h);else for(let k=-9;k<10;k++){c.beginPath();c.arc(x+k*h*.62,y+(k%2?.14:-.1)*h,h*.1,0,7);c.fill()}}})}
  return {step(dt){w0=Math.min(S.W*.5,A.u()*(A.demo?3.4:4.6));const t=top();hx+=(t.x-hx)*Math.min(1,dt*5);sq=Math.max(0,sq-dt*3);cam+=(Math.max(0,L.length*th()-S.H*(A.demo?.3:.42))-cam)*Math.min(1,dt*4);if(A.over())land=Math.min(1,land+dt*1.6);
     D=D.filter(d=>{d.vy+=S.H*2*dt;d.y+=d.vy*dt;d.x+=d.vx*dt;d.a+=d.va*dt;return d.y<S.H+80});
     if(!A.live())return;if(!cur){wait-=dt;if(wait<=0)next();return}cur.t+=dt;const R=reach(cur.w);cur.x+=cur.d*speed()*dt;if(cur.x*cur.d>R){cur.x=R*cur.d;cur.d*=-1}},
   down(){place()},cur:()=>cur&&{x:cur.x,t:top().x},
   bot(e=0){if(!cur||cur.t<.15)return;if(pl==null)pl=touErr(e)*speed();const d=cur.x-top().x-pl;if(Math.abs(d)<speed()/50)place()},
   flop(){if(cur&&Math.abs(cur.x-top().x)>(cur.w+top().w)/2)place()},
   front(c){const h=th(),y0=base()+cam;
     if(cake){c.fillStyle='#fff';c.strokeStyle=MS_INK;c.lineWidth=4;c.beginPath();c.ellipse(X(0),y0+h*.18,w0*.68,h*.36,0,0,7);c.fill();c.stroke();c.fillStyle='#DDE7F2';c.beginPath();c.ellipse(X(0),y0+h*.1,w0*.56,h*.22,0,0,7);c.fill()}
     else{[-1,1].forEach(s=>touBox(c,X(s*.5),y0+h*.1,h*.34,h*1.5,h*.1,'#B9804D','#96632F'));touBox(c,X(0),y0+h*.3,w0*1.02,h*.5,h*.1,'#C98F58','#A06B38')}
     L.forEach((b,k)=>{const y=yOf(b.i);if(y<S.H+h&&y>-h)slab(c,X(b.x),y+(k===L.length-1?Math.sin(sq*6)*sq*h*.1:0),b.w,b.i,k===L.length-1?1-.14*sq:1)});
     if(cur)slab(c,X(cur.x),yOf(cur.i)-h*.28,cur.w,cur.i);
     D.forEach(d=>{c.save();c.translate(X(d.x),d.y);c.rotate(d.a);slab(c,0,0,d.w,d.i);c.restore()});
     // the one who will sleep or eat up there waits above, on a balloon
     const t=top(),up=yOf(L.length)-h*(A.over()?-.42:1.1),yy=up-(1-land)*h*.35+Math.sin(S.T*2.4)*h*.1*(1-land),z=A.u()*.86;if(A.live()||!A.over()||land<1){c.strokeStyle=MS_INK;c.lineWidth=3;c.beginPath();c.moveTo(X(hx),yy-z*.8);c.lineTo(X(hx)+z*.12,yy-z*1.25-land*S.H*.5);c.stroke();msPut(c,msLw('1f388'),X(hx)+z*.12,yy-z*1.1-land*S.H*.7,z*1.1,Math.sin(S.T*2)*.08)}msPut(c,A.pic(HERO),X(hx),yy,z,0,A.over()&&land>=1?Math.sin(S.T*9)*.05:0)},
   star(){return{x:S.W/2,y:yOf(A.goal)-th()*1.6}},
   hint(c){if(L.length<3&&cur)msHand(c,X(0)+w0*.05,base()+A.u()*.1,A.u()*.8,Math.abs(cur.x-top().x)<.14)}}},

 tray(A){const {S,P}=A,IMG=msPic(`art/${P.base}.webp`),F0=TOU_F[P.base],ys=F0.p.flat().map(q=>q[1]),minY=Math.min(...ys),maxY=Math.max(...ys);let st=[],F=[],D=[],x=null,vx=0,tx=null,wait=.7,leg=0,party=0,done=0,nm=0,step0=0;
  const u=()=>A.u(),H1=()=>u()*.84,GAP=.76,gy=()=>S.H-u()*(A.demo?.25:.5),bh=()=>u()*(P.wide||2.3)/F0.k,back=()=>gy()-bh()*(maxY-minY)+u()*.06,topY=()=>back()-st.length*H1()*GAP,topX=()=>st.length?st[st.length-1].x:x,LIM=()=>u()*.74,goal=()=>P.st[leg];
  const spill=(i,v)=>{st.splice(i).forEach((o,k)=>D.push({k:o.k,x:o.x,y:back()-(i+k+.5)*H1()*GAP,vx:v*(.7+Math.random()*.6)+(Math.random()-.5)*u()*2,vy:-u()*(3+Math.random()*3),a:0,va:(v>0?1:-1)*(3+Math.random()*4)}))};
  function spawn(){const h=A.h(),bad=!A.demo&&nm>2&&Math.random()<(P.rock||.2)+.15*h,m=u()*.8,R=S.W*(.12+.15*h)+u()*.6;let X=Math.max(m,Math.min(S.W-m,topX()+(Math.random()*2-1)*R));if(bad)X=Math.max(m,Math.min(S.W-m,topX()+(Math.random()-.5)*u()*2.4));const o=F.find(f=>!f.bad!==bad&&Math.abs(f.x-X)<u()*1.7&&f.y<S.H*.35);if(o)X=o.x<S.W/2?o.x+u()*1.9:o.x-u()*1.9;F.push({bad,k:A.names[nm%A.names.length],x:X,y:-u()*.6,vy:u()*(bad?3:2.5)*(1+.45*h),w:Math.random()*6,t:0});if(!bad)nm++;wait=(A.demo?1.7:bad?.7:1.45-.55*h)}
  const size=()=>{if(S.W&&(!x||x>S.W))x=S.W/2};size();
  return {size,step(dt){if(!x)size();if(tx!=null){const M=S.W*.9,g=Math.max(-M,Math.min(M,(tx-x)*9));vx+=Math.max(-S.W*5*dt,Math.min(S.W*5*dt,g-vx))}else vx*=1-Math.min(1,dt*8);x+=vx*dt;{const m=u()*.9;if(x<m||x>S.W-m){x=Math.max(m,Math.min(S.W-m,x));vx=0}}step0+=Math.abs(vx)*dt;
     let p=x;for(let i=0;i<st.length;i++){const o=st[i];o.x+=(p+o.off-o.x)*Math.min(1,dt*(23-i*.5));o.sq=Math.max(0,o.sq-dt*3);o.a=(o.x-p-o.off)/u()*.7;if(!party&&Math.abs(o.x-p)>LIM()){spill(i,vx||(o.x-p)*4);A.hurt(o.x,topY(),tt('Oups !'));break}p=o.x}
     D=D.filter(d=>{d.vy+=S.H*1.6*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.a+=d.va*dt;return d.y<S.H+u()});
     if(party){party-=dt;if(party<1.1&&st.length&&A.live()){const o=st[st.length-1],s=st.length%2?1:-1;spill(st.length-1,s*u()*5);A.sfx('fx2/pouic',.3,0,1+Math.random()*.4);if(o)party=Math.max(party,.4)}if(party<=0){party=0;leg++;wait=.5}return}
     F=F.filter(f=>{const y0=f.y;f.t+=dt;f.y+=f.vy*dt;f.x+=Math.sin(f.t*2.2+f.w)*u()*.25*dt;if(!A.live())return f.y<S.H+u();const b=H1()*.42,ty=topY(),dx=f.x-topX();
       if(y0+b<=ty+u()*.25&&f.y+b>=ty&&Math.abs(dx)<u()*(f.bad?.62:.84)){if(f.bad){D.push({bad:1,x:f.x,y:f.y,vx:(dx>0?1:-1)*u()*4,vy:-u()*4,a:0,va:5});if(st.length)spill(Math.max(0,st.length-2),-(dx>0?1:-1)*u()*3);A.sfx('fx2/bonk',.6);A.hurt(f.x,ty,tt('Clong !'));return false}
         const ok=Math.abs(dx)<u()*.22;st.push({k:f.k,x:f.x,off:ok?0:Math.max(-.34,Math.min(.34,dx/u()*.5))*u(),sq:1,a:0});A.sfx('fx2/pouic',.4,0,.9+Math.random()*.4);A.note(Math.min(9,st.length));if(ok){S.pill(tt('Pile !'),f.x,ty-u(),'#1E7D43',.85);S.ring(f.x,ty,u()*.8,'#FDE047')}S.burst(f.x,ty,5,['#fff','#FDE68A'],.25);done=Math.max(done,P.st.slice(0,leg).reduce((a,b)=>a+b,0)+st.length);A.set(done);
         if(st.length>=goal()&&leg<P.st.length-1){party=1.7;F=F.filter(q=>{if(q!==f)S.burst(q.x,q.y,8,['#fff','#FDE68A'],.3);return false});S.shout(tt('Tour finie !'),1200);A.sfx('fx/popper',.4);S.burst(x,topY(),30,MS_PARTY,.7)}return false}
       if(f.y>gy()){if(f.bad){S.burst(f.x,gy(),6,['#9CA3AF','#fff'],.3);return false}D.push({k:f.k,x:f.x,y:f.y,vx:0,vy:-u()*5,a:0,va:3});A.sfx('fx/boink',.5);A.hurt(f.x,gy()-u()*.6,tt('Oups !'));return false}return true});
     if(party)F=[];if(!A.live())return;wait-=dt;const n=A.demo?1:A.h()<.3?2:3;if(wait<=0&&F.length<n)spawn()},
   down(p){tx=p.x},move(p){tx=p.x},up(){tx=null},
   bot(e=0){const k=F.filter(f=>!f.bad).sort((a,b)=>(topY()-a.y)/a.vy-(topY()-b.y)/b.vy)[0],lean=topX()-x;if(k&&k.er==null)k.er=touErr(e)*u()*2.2;let to=k?k.x+k.er-lean:x;const r=F.find(f=>f.bad&&(topY()-f.y)/f.vy<.9&&f.y<topY()&&Math.abs(f.x-topX())<u()*1.1);if(r)to=r.x+(topX()>=r.x?1:-1)*u()*1.15-lean;const M=S.W*(.5+.3*Math.random())*.016;tx=x+Math.max(-M*8,Math.min(M*8,to-x))},
   flop(){tx=x<S.W/2?S.W:0},
   front(c){const b=bh(),r=u();if(P.rail){c.fillStyle='#8B5E3C';for(let q=-1;q<S.W/r+1;q++){msBox(c,q*r*.9,gy()-r*.02,r*.45,r*.17,4);c.fill()}c.fillStyle='#64748B';c.strokeStyle=MS_INK;c.lineWidth=3;c.beginPath();c.rect(-10,gy()-r*.1,S.W+20,r*.12);c.fill();c.stroke()}
     else{c.fillStyle='rgba(43,30,63,.18)';c.beginPath();c.ellipse(x,gy(),b*.45,r*.13,0,0,7);c.fill()}
     F.forEach(f=>{const z=r*.8;c.fillStyle=f.bad?'rgba(229,72,77,.16)':'rgba(255,255,255,.35)';const w=r*.9;c.fillRect(f.x-w/2,f.y,w,Math.max(0,gy()-f.y))});
     msPut(c,IMG,x,gy()+bh()*(.5-maxY)-Math.abs(Math.sin(step0/r*2.4))*r*.07,b,Math.max(-.06,Math.min(.06,vx/S.W*.08)));
     st.forEach((o,i)=>msPut(c,A.pic(o.k),o.x,back()-i*H1()*GAP-(party?Math.abs(Math.sin(S.T*9+i))*r*.06:0),H1(),o.a,-Math.sin(o.sq*6)*o.sq*.14));
     F.forEach(f=>{if(f.bad){msPut(c,A.ROCK,f.x,f.y,r*.95,f.t*3,0,0);A.ring(c,f.x,f.y,r*.6)}else{msPut(c,A.pic(f.k),f.x,f.y,H1(),Math.sin(f.t*5)*.12,0,0)}});
     D.forEach(d=>msPut(c,d.bad?A.ROCK:A.pic(d.k),d.x,d.y,H1(),d.a,0,0))},
   star(){return{x:S.W/2,y:back()-(goal()+.35)*H1()*GAP,line:1}},
   hint(c){if(done<1)msHand(c,x+Math.sin(S.T*2.5)*u()*1.2,gy()-u()*.2,u()*.8,1)}}},

 melt(A){const {S,P}=A,hot=P.skin==='hot',W0=phWorld({legs:P.legs,hold:.05,fric:1}),PW=()=>3.3;let board=0,tot=1,left=0,calm=0,gone=[],rise=0,wait=0,tries=0,kinds=0,pick1=null,cd=0;
  const N=()=>P.boards,u=()=>A.u(),gy=()=>S.H*(A.demo?.8:.76),X=x=>S.W/2+x*u(),Y=y=>gy()+y*u(),low=()=>(S.H-gy())/u(),sea=()=>.72-Math.min(.64,rise);
  const rect=(w,h)=>[[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]],ROW=[[[0,3]],[[-1,1],[0,1],[1,1]],[[-.5,2],[1,1]],[[.5,2],[-1,1]],[[-1,1],[1,1]],[[0,2]],[[-.75,1.5],[.75,1.5]],[[0,1]],[[-.5,2]],[[.5,2]]],HB=.6;
  const ice=()=>W0.B.filter(b=>b.ice),mons=()=>W0.B.filter(b=>b.mon);
  function fill(){W0.B.slice().forEach(W0.del);const f=W0.add({polys:rect(PW(),.5),x:0,y:.25,fixed:1});f.floor=1;const h=A.demo?0:board/Math.max(1,N()-1),R=A.demo?3:4+Math.round(h*3)+(hot?1:0);let under=[[0,PW()]];const T=[];
   for(let r=0;r<R;r++){let row=null;for(let t=0;t<40&&!row;t++){const q=pick(ROW),d=q.length===1&&q[0][1]<3?(Math.random()-.5)*.4:0,v=q.map(([x,w])=>[x+d,w]);if(r===0&&v.length===1&&v[0][1]<3)continue;if(v.every(([x,w])=>{const s=under.filter(([a,b])=>Math.min(x+w/2,a+b/2)-Math.max(x-w/2,a-b/2)>.2);if(!s.length)return false;const l=Math.min(...s.map(([a,b])=>Math.max(x-w/2,a-b/2))),k=Math.max(...s.map(([a,b])=>Math.min(x+w/2,a+b/2)));return l<x-.14&&k>x+.14}))row=v}if(!row)break;
    row.forEach(([x,w])=>{const b=W0.add({polys:rect(w*.97,HB),x,y:-(r+.5)*HB-.004*r,dens:.8});b.bw=w*.97;b.r=r;if(r&&!A.demo&&board>0&&Math.random()<.1+.16*h)b.stone=1;else b.ice=1;b.sh=0;T.push({b,x,w,r})});under=row}
   // who stands where: on the highest places first, each with room for it
   const spots=[];T.forEach(t=>{for(let q=-t.w/2+.42;q<=t.w/2-.4;q+=.5){const x=t.x+q;if(!T.some(o=>o.r===t.r+1&&Math.abs(o.x-x)<o.w/2+.42))spots.push({x,y:-(t.r+1)*HB,r:t.r})}});
   const m=A.demo?1:Math.min(4,1+Math.round(h*2.2)+(hot?1:0)),on=[];shuffle(spots).sort((a,b)=>b.r-a.r).forEach(s=>{if(on.length<m&&!on.some(o=>Math.abs(o.x-s.x)<.95))on.push(s)});
   on.forEach((s,i)=>{const k=A.names[(kinds+i)%A.names.length],z=.82/Math.max(1,TOU_F[k].k),b=W0.add({polys:TOU_F[k].p.map(p=>p.map(q=>[q[0]*z,q[1]*z])),x:0,y:0});b.k=k;b.h=z;b.mon=1;b.sq=0;b.x=s.x-b.ox;b.y=s.y-z*.5-b.oy-.01;W0.place(b)});
   const at=W0.B.map(b=>[b,b.x,b.y]);for(let i=0;i<70;i++)W0.step(1/60);return at.every(([b,x,y])=>Math.hypot(b.x-x,b.y-y)<.2)&&mons().length>0}
  function build(){for(let t=0;t<14&&!fill();t++);kinds+=mons().length;tot=ice().length;left=tot;calm=0;rise=0;pick1=null;tries=0;W0.B.forEach((b,i)=>{b.in=-i*.03;b.hit=0});A.sfx('fx2/tourbillon',.25)}
  const count=()=>{left=ice().length;A.set((board+(tot-left)/tot*.98)/N()*A.goal)};
  function melt(b){W0.del(b);gone.push({b,t:0});const x=X(b.x),y=Y(b.y);S.burst(x,y,9,hot?['#F97316','#FDE047','#8B5E3C']:['#DFF4FF','#A9DCF5','#fff'],.35);A.sfx(hot?'fx2/bois-toc':'fx2/tintement',.4,0,.9+Math.random()*.4);A.sfx('fx2/plop3',.3,0,1.2);A.hitN();W0.B.forEach(q=>{if(q.im&&q.on)q.vy+=.01});count()}
  const at=p=>{const x=(p.x-S.W/2)/u(),y=(p.y-gy())/u();let best=null,bd=.34;W0.B.forEach(b=>{if(!b.bw)return;const c=Math.cos(-b.a),s=Math.sin(-b.a),dx=x-b.x,dy=y-b.y,a=Math.abs(dx*c-dy*s)-b.bw/2,e=Math.abs(dx*s+dy*c)-HB/2,d=Math.max(a,e);if(d<bd){bd=d;best=b}});return best};
  build();
  const block=(c,b,z=1)=>{const r=u();c.save();c.translate(X(b.x)+(b.sh?Math.sin(S.T*60)*4*b.sh:0),Y(b.y)-(b.in<0?1:Math.max(0,1-b.in*4))*r*.5);c.rotate(b.a);c.scale(z,z);c.globalAlpha=b.in<0?0:z<1?z:1;const w=b.bw*r,h=HB*r;
    if(b.stone)touBox(c,0,0,w,h,h*.16,'#8A93A6','#6B7488',()=>{c.fillStyle='#4B5366';[-1,1].forEach(s=>[-1,1].forEach(t=>{c.beginPath();c.arc(s*(w/2-h*.24),t*h*.24,h*.07,0,7);c.fill()}))});
    else if(hot)touBox(c,0,0,w,h,h*.2,'#E8915B','#C96F3B',()=>{c.strokeStyle='rgba(122,58,24,.55)';c.lineWidth=3;for(let k=-w/2+h*.8;k<w/2-h*.3;k+=h*1.1){c.beginPath();c.moveTo(k,-h*.1);c.lineTo(k+h*.18,h*.1);c.lineTo(k+h*.05,h*.32);c.stroke()}});
    else touBox(c,0,0,w,h,h*.2,'#CDEDFC','#A3D8F3',()=>{c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=h*.08;for(let k=-w/2+h*.5;k<w/2;k+=h*1.3){c.beginPath();c.moveTo(k,h*.22);c.lineTo(k+h*.34,-h*.12);c.moveTo(k+h*.3,h*.26);c.lineTo(k+h*.46,h*.1);c.stroke()}});
    c.restore()};
  return {W0,step(dt){gone=gone.filter(g=>(g.t+=dt*4)<1);W0.B.forEach(b=>{b.in=(b.in||0)+dt;if(b.sh)b.sh=Math.max(0,b.sh-dt*4);if(b.sq)b.sq=Math.max(0,b.sq-dt*2.6)});if(wait>0){wait-=dt;if(wait<=0&&A.live())build();return}
     W0.step(dt);if(A.live()&&hot&&tries)rise+=dt*(.02+.014*A.h());
     W0.B.slice().forEach(b=>{if(!b.im)return;if(b.hit){const h=b.hit;b.hit=0;if(h>1.3){if(b.mon){b.sq=Math.min(1,h/5);A.sfx('fx2/pouic',Math.min(.45,h*.09),0,1+Math.random()*.4)}else A.sfx('fx2/bois-choc',Math.min(.3,h*.05))}}
       if(b.y>sea()+.15||Math.abs(b.x)>S.W/2/u()+1){const x=Math.max(30,Math.min(S.W-30,X(b.x))),y=Math.min(S.H-10,Y(sea()));W0.del(b);S.burst(x,y,16,hot?['#F97316','#FDE047','#E5484D']:['#fff','#BDE6F8','#5CB8E6'],.5);A.sfx(hot?'fx2/souffle':'fx2/bloup',.5);if(b.mon)A.hurt(x,y-u()*.4,tt('Oups !'));else if(b.ice)count()}});
     if(!A.live())return;if(!mons().length){S.pill(tt('On recommence !'),S.W/2,S.H*.4,'#C2410C',1.1);wait=.9;return}
     if(!left&&mons().every(b=>Math.hypot(b.vx,b.vy)<.5&&Math.abs(b.w)<1)){calm+=dt;if(calm>.45){board++;S.ring(S.W/2,gy(),u()*2,'#FDE047');S.burst(S.W/2,gy()-u(),24,MS_PARTY,.6);A.note(Math.min(9,board+2));A.set(board/N()*A.goal);if(board<N()){S.pill(tt('Bravo !'),S.W/2,S.H*.42,'#1E7D43',1.2);wait=.95}}}else calm=0},
   down(p){if(wait>0)return;tries++;const b=at(p);if(!b)return;if(b.stone){b.sh=1;A.sfx('fx2/bois-choc',.4);return}melt(b)},
   bot(e=0){cd-=1/60;if(cd>0||wait>0||!left)return;const M=mons(),calm=M.every(b=>Math.hypot(b.vx,b.vy)<.6);if(!calm&&Math.random()>e)return;const I=ice().filter(b=>b.in>.3);if(!I.length)return;cd=.45;tries++;melt(Math.random()<e?pick(I):I.sort((a,b)=>a.y-b.y)[0])},
   flop(){const m=mons()[0];if(m){m.x=50;W0.place(m)}},
   back(c){const r=u(),y=Y(sea()),W=S.W,f=hot?['#F97316','#EA580C','#FDBA74']:['#6CC4EE','#4BA9DB','#D5F1FF'];
     c.save();c.fillStyle=hot?'#9A7B8F':'#F4FAFF';c.strokeStyle=MS_INK;c.lineWidth=4;c.lineJoin='round';const w=PW()*r/2,b=A.demo?r*.9:low()*r+20;c.beginPath();c.moveTo(X(0)-w,gy());c.lineTo(X(0)+w,gy());c.lineTo(X(0)+w*.86,gy()+r*.5);c.lineTo(X(0)+w*.5,gy()+b);c.lineTo(X(0)-w*.5,gy()+b);c.lineTo(X(0)-w*.86,gy()+r*.5);c.closePath();c.fill();c.save();c.clip();c.fillStyle=hot?'#775A6E':'#CFE6F6';c.fillRect(0,gy()+r*.26,W,b);c.restore();c.stroke();c.restore();
     const wave=(o,q)=>{c.beginPath();c.moveTo(-20,S.H+20);for(let x=-20;x<=W+20;x+=14)c.lineTo(x,y+o+Math.sin(x/r*1.9+S.T*q)*r*.06);c.lineTo(W+20,S.H+20);c.closePath()};if(A.demo)return;/* the poster shows its own place, without the sea */wave(0,2);c.fillStyle=f[0];c.fill();c.strokeStyle=MS_INK;c.lineWidth=4;c.stroke();wave(r*.16,-1.6);c.fillStyle=f[1];c.fill()},
   front(c){const r=u();W0.B.forEach(b=>{if(b.bw)block(c,b)});gone.forEach(g=>block(c,g.b,Math.max(.02,1-g.t)));W0.B.forEach(b=>{if(!b.mon||b.in<0)return;const q=b.sq?Math.sin(b.sq*9)*b.sq*.1:0,fear=Math.abs(Math.sin(b.a))>.25&&b.on?Math.sin(S.T*38)*.02:0,hop=wait>0||A.over()?Math.abs(Math.sin(S.T*8+b.id))*.12:0;c.save();c.translate(X(b.x+fear),Y(b.y-hop));c.rotate(b.a);msPut(c,A.pic(b.k),b.ox*r,(b.oy+b.h/2)*r,b.h*r,0,q);c.restore()})},
   star(){return null},
   hint(c){if(tries<2&&board===0&&!A.demo){const b=ice().sort((p,q)=>p.y-q.y)[0];if(b)msHand(c,X(b.x)+4,Y(b.y)+4,u()*.8,S.T%.9<.3)}}}}
};
// the game around one of these ways: the bar, the hearts, winning and losing
function touJeu(cat,host,P){
 const demo=!!host,sfxAt=demo?()=>true:window.sfxAt,sfx=demo?()=>{}:window.sfx,BG=msPic(P.bg),STAR=msLw('2b50'),ROCK=msLw('1faa8'),names=shuffle(Object.keys(TOU_F).filter(k=>/^mon/.test(k))),pic=k=>msPic(`art/${k}.webp`),goal=P.goal;names.forEach(pic);msLw('1f388');
 let mode='ready',lives=3,n=0,u=70,safe=0,hits=0,J=null,on=false,warn=0;
 const S=miniStage({cls:'tou',host,any:()=>P.way!=='tray',onQuit:()=>{hush();miniTour(cat)},size(){u=demo?Math.min(S.W/6.2,S.H/6.6):Math.max(40,Math.min(S.W/6.6,S.H/10.5,86));hud();if(J&&J.size)J.size()},step,draw,hud:msHud(3),
  down(p){on=true;if(mode==='play'&&J.down)J.down(p)},move(p){if(on&&J.move)J.move(p)},up(){on=false;if(J.up)J.up()}});
 const hud=()=>{S.q('.glbar i').style.width=Math.min(100,n/goal*100)+'%';S.el.querySelectorAll('.bblives img').forEach((h,i)=>h.classList.toggle('off',i>=lives))};
 const piled=()=>P.way==='melt'?pl(hits,tt('{n} bloc enlevé',{n:hits}),tt('{n} blocs enlevés',{n:hits})):P.way==='slice'?pl(n,tt('{n} étage',{n}),tt('{n} étages',{n})):pl(n,tt('{n} monstre empilé',{n}),tt('{n} monstres empilés',{n}));
 const score=()=>Math.round(n*100/goal)*10+(mode==='party'?lives*100:0),again=()=>{S.stop();if(host.isConnected)touPlay(cat,host)};
 function hurt(x,y,t){if(mode!=='play'||safe>0)return;safe=.7;if(demo)return;lives--;hud();S.jolt(.7);warn=1;S.pill(t,x,y,'#C81E1E',1.15);S.burst(x,y,12,['#FDE047','#fff','#9CA3AF'],.45);if(lives<=0)fail()}
 function fail(){mode='end';S.shout(tt('Patatras !'),1900);sfxAt('fx2/bois-chute',.6);S.jolt(1);const s=score();S.later(()=>{S.stop();miniEnd('tour',s,()=>touPlay(cat),piled(),false)},2300)}
 function win(){mode='party';if(demo){S.burst(S.W/2,S.H*.3,40,MS_PARTY,.6);S.later(again,2600);return}const s=score();S.shout(tt('Tour finie !'),2400);sfx('open');for(let i=0;i<11;i++)S.later(()=>{S.burst(S.W*Math.random(),S.H*(.1+.6*Math.random()),28,MS_PARTY,.9);sfxAt('fx/popper',.35,0,.8+Math.random()*.5)},i*230);S.later(()=>{S.stop();miniEnd('tour',s,()=>touPlay(cat),piled(),true)},3300)}
 const A={S,P,demo,goal,names,pic,ROCK,u:()=>u,h:()=>demo?0:Math.min(1,n/goal),live:()=>mode==='play',over:()=>mode==='party',hurt,sfx:sfxAt,note:k=>{if(!demo)msNote(k)},hitN:()=>{hits++},set(v){if(v>n)n=v;hud();if(n>=goal-.001&&mode==='play')win()},
  ring(c,x,y,r){c.strokeStyle='#E5484D';c.lineWidth=5;c.setLineDash([12,9]);c.lineDashOffset=-S.T*40;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.setLineDash([])}};
 function step(dt){safe=Math.max(0,safe-dt);warn=Math.max(0,warn-dt*2);J.step(dt);if(demo&&mode==='play')J.bot(0)}
 function draw(c){const{W,H,T}=S;if(demo)c.clearRect(-20,-20,W+40,H+40);else msCover(c,BG,W,H,.9);if(J.back)J.back(c);const s=J.star();
  if(s){const y=s.y,z=u*.8*(1+.05*Math.sin(T*2.5));if(y>-z){c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=5;c.setLineDash([16,14]);c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();c.setLineDash([]);[-1,1].forEach(d=>msPut(c,STAR,W/2+d*Math.min(W/2-u*.5,u*3),y,z,Math.sin(T*2)*.12,0,0))}}
  J.front(c);if(warn){c.fillStyle=`rgba(200,30,30,${warn*.16})`;c.fillRect(-20,-20,W+40,H+40)}if(mode==='play'&&J.hint)J.hint(c)}
 J=TOU_JEUX[P.way](A);S.start();if(!demo)S.shout(crie(tc(P.n0)),1500);S.later(()=>{mode='play'},demo?500:900);
 window[demo?'_miniDemo':'_tou']={S,P,J:()=>J,W0:J.W0,A,state:()=>({mode,n:+n.toFixed(2),lives,hits,T:S.T,u,drops:n})}}
