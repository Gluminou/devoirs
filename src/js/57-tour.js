/* ---------- JEU-167: « La Tour des monstres », the mini-game of the Orthographe ---------- */
/* Glums (28/12/2026) replaced « La catapulte à peinture », « toujours trop scolaire », by this one after playing trial pages. */
/* Slide the finger, let go: the monster drops and settles where its shape lets it. When the pile reaches the star and holds,
   it is won. A monster on the floor = one heart. No letter, no word: only the pile. The solid shapes are in 55-physique.js,
   the outlines of the drawings in 56-formes.js. */
/* Eleven levels, eleven grounds, each with its surprise. The first difficulty is legs = how well the monsters stand up again.
   Then fric = grip, w = width of the ground, goal = height of the star, tilt = how crooked a monster arrives, and mv = what
   the ground does: rock (breathes, floats), lever (leans to the heavy side), train (goes left and right), quake (shakes). */
const TOU_P=[
 {n0:'Le mur',bg:'art/decor/maths-1.webp',base:'bord/lw/1f9f1',w:3,show:.85,goal:4.3,legs:230,fric:1.1},
 {n0:'L’hippopotame',bg:'art/decor/geo-3.webp',base:'bord/lw/1f99b',w:3.8,show:1.85,goal:5,legs:200,fric:1.1,mv:'rock',sway:.045},
 {n0:'Le grand vent',bg:'art/lieux/parc.webp',base:'bord/lw/1f4e6',w:3.1,show:1.2,goal:5.3,legs:180,fric:1,wind:1.8},
 {n0:'La baleine',bg:'art/decor/geo-0.webp',base:'bord/lw/1f433',w:4.4,show:1.75,goal:5.8,legs:170,fric:1.1,mv:'rock',sway:.07,bob:.12},
 {n0:'Le glaçon',bg:'art/decor/geo-2.webp',base:'bord/lw/1f9ca',w:2.7,show:1.2,goal:5.8,legs:125,fric:.6},
 {n0:'La nuit',bg:'art/decor/maths-0.webp',base:'bord/lw/1f941',w:2.7,show:1.3,goal:6.3,legs:125,fric:1,dark:1},
 {n0:'La bascule',bg:'art/decor/lecture-2.webp',base:'bord/lw/1f4d6',w:4,show:1.5,goal:6.3,legs:150,fric:1.2,mv:'lever'},
 {n0:'Le train',bg:'art/decor/dictee-0.webp',base:'bord/lw/1f683',w:3.7,show:1.6,goal:6.8,legs:125,fric:1.1,mv:'train',go:.75},
 {n0:'La lune',bg:'art/decor/science-1.webp',base:'bord/lw/1faa8',w:3.3,show:1.3,goal:7.5,legs:75,fric:.9,g:4.5,rest:.35},
 {n0:'Le volcan',bg:'art/decor/science-2.webp',base:'bord/lw/1f422',w:4.2,show:1.7,goal:7.2,legs:120,fric:1.1,mv:'quake'},
 {n0:'Le gâteau géant',bg:'art/decor/dictee-1.webp',base:'bord/lw/1f382',w:3.7,show:1.35,goal:7.8,legs:170,fric:1,tilt:.45}];
function touRule(){return tt('Glisse ton doigt, puis lâche le monstre ! Fais monter la tour jusqu’à l’étoile !')}
const TOU_SONS='fx/boink fx/popper fx/xylo fx2/bois-chute fx2/couic fx2/coussin fx2/plop3 fx2/pouic fx2/souffle fx2/tonnerre neuf/couic neuf/rugit'.split(' ');
// its picture: three monsters standing on each other
function touArt(){return [4,2,0].map(i=>`<img src="art/mon/orthographe-${i}.webp" alt="" draggable="false">`).join('')}
// the page of the game: its poster, where the game plays by itself
function miniTour(cat){const P=TOU_P[miniLv('tour')];
 miniAffiche('tour',{say:touRule(),decor:P.bg.slice(4,-5),hero:'',but:tt('l’étoile'),pic:afPic('2b50'),start:()=>{msSounds(TOU_SONS);touPlay(cat)},live:()=>touPlay(cat,view().querySelector('.afhero'))})}
// on the poster: the ground of the level, smaller, kept still and seen whole (the levels are drawn below it), a star close
// enough for three or four monsters
const touDemo=P=>({bg:P.bg,base:P.base,w:Math.min(2.5,P.w),show:1.1,goal:2.6,legs:260,fric:1.2});
// host: the game plays by itself on the poster, without a sound, and starts again
function touPlay(cat,host){
 const demo=!!host,sfxAt=demo?()=>true:window.sfxAt,sfx=demo?()=>{}:window.sfx,lv=miniLv('tour'),P=demo?touDemo(TOU_P[lv]):TOU_P[lv],BG=msPic(P.bg),STAR=msLw('2b50'),LEAF=msLw('1f343'),NAMES=shuffle(Object.keys(TOU_F).filter(k=>/^mon/.test(k))),pic=k=>msPic(`art/${k}.webp`),W0=phWorld({legs:P.legs,hold:.1*P.legs/170,fric:P.fric,g:P.g||12});NAMES.forEach(pic);
 let mode='ready',lives=3,n=0,held=null,fx=0,on=false,wait=0,over=0,safe=0,top=0,score=0,u=80,by=0,hy=-3,drops=0,cheer=0,cam=0,auto=0,best=0,said=0,air=0,quake=0,flash=0,mask=null;
 const scale=(k,h)=>TOU_F[k].p.map(p=>p.map(q=>[q[0]*h,q[1]*h]));
 // the ground: a wall, or the back of a hippo that breathes
 const bh=P.w/TOU_F[P.base].k,B=W0.add({polys:scale(P.base,bh),x:0,y:0,fixed:1});B.k=P.base;B.h=bh;B.y=0;W0.place(B);const bx0=-B.ox-0,by0=-(B.y0-B.y);B.x=bx0;B.y=by0;W0.place(B);if(demo)P.show=B.y1+.12;
 const piled=()=>pl(drops,tt('{n} monstre empilé',{n:drops}),tt('{n} monstres empilés',{n:drops}));
 const S=miniStage({cls:'tou',host,onQuit:()=>{hush();miniTour(cat)},size,step,draw,hud:msHud(3),down(p){on=true;want=0;aim(p)},move(p){if(on)aim(p)},up(p,no){if(!on)return;on=false;aim(p);if(!no&&!drop()&&mode==='play')want=.9}});
 function size(){const h0=hudB();u=Math.min((S.H-h0)/(Math.min(P.goal,4.8)+1.75+P.show),S.W/4.3);by=S.H-P.show*u+cam*u;hud()}
 const hudB=()=>demo?0:S.q('.mshud').getBoundingClientRect().bottom;
 const hud=()=>{S.q('.glbar i').style.width=Math.min(100,Math.max(0,-top)/P.goal*100)+'%';S.el.querySelectorAll('.bblives img').forEach((h,i)=>h.classList.toggle('off',i>=lives))};
 const X=x=>S.W/2+x*u,Y=y=>by+y*u,lim=()=>Math.min(P.w*.62,S.W/2/u-.35);
 function aim(p){fx=Math.max(-lim(),Math.min(lim(),(p.x-S.W/2)/u))}
 function next(){const k=NAMES[n%NAMES.length],big=!demo&&n>2&&n%6===4,h=big?1.75:n%6===2?.8:1+Math.random()*.25;n++;if(demo){auto=0;fx=(n%2?-1:1)*lim()*.8}held={k,h,t:0,x:demo?fx:fx*.3,from:fx,big,a:P.tilt?(Math.random()-.5)*2*P.tilt:0};if(big){S.shout(tt('Un géant !'),1000);sfxAt('neuf/rugit',.35)}else sfxAt('fx2/plop3',.35,0,1+Math.random()*.4)}
 // JEU-172: let go before the next one is there, she falls as soon as she can: no touch is lost
 let want=0;function drop(){if(!held||mode!=='play'||held.t<.12)return false;want=0;const b=W0.add({polys:scale(held.k,held.h),x:0,y:0});b.k=held.k;b.h=held.h;b.a=held.a;const ca=Math.cos(b.a),sa=Math.sin(b.a);b.x=fx-(b.ox*ca-b.oy*sa);b.y=hy-(b.ox*sa+b.oy*ca);b.vy=1.5;b.born=S.T;b.sq=0;W0.place(b);held=null;wait=.75;drops++;sfxAt('neuf/couic',.3,0,.9+Math.random()*.5)||sfxAt('fx2/couic',.3,0,.9+Math.random()*.5);return true}
 function lost(b){W0.del(b);const x=Math.max(30,Math.min(S.W-30,X(b.x)));S.burst(x,S.H-10,16,['#fff','#FDE68A','#D6B98C'],.6);sfxAt('fx/boink',.5,0,.9+Math.random()*.3);if(mode!=='play'||safe>0)return;safe=.5;lives--;hud();S.jolt(.6);S.pill(tt('Oups !'),x,S.H-u*.9,'#C81E1E',1.2);if(lives<=0)fail()}
 const again=()=>{S.stop();if(host.isConnected)touPlay(cat,host)};
 function fail(){if(demo)return again();mode='end';held=null;S.shout(tt('Patatras !'),1900);sfxAt('fx2/bois-chute',.6);W0.limp();W0.B.forEach(b=>{if(b.im){b.vx+=(Math.random()-.5)*7;b.vy-=1+Math.random()*4;b.w+=(Math.random()-.5)*7}});S.jolt(1);S.later(()=>{S.stop();miniEnd('tour',score,()=>touPlay(cat),piled(),false)},2300)}
 function win(){mode='party';held=null;if(demo){cheer=.01;S.burst(S.W/2,S.H*.3,40,MS_PARTY,.6);S.later(again,2600);return}score+=lives*100;S.shout(tt('Tour finie !'),2400);sfx('open');cheer=.01;S.jolt(.4);for(let i=0;i<11;i++)S.later(()=>{const x=S.W*Math.random(),y=S.H*(.1+.6*Math.random());S.burst(x,y,28,MS_PARTY,.9);sfxAt('fx/popper',.35,0,.8+Math.random()*.5)},i*230);S.later(()=>{S.stop();miniEnd('tour',score,()=>touPlay(cat),piled(),true)},3300)}
 function step(dt){safe=Math.max(0,safe-dt);if(cheer)cheer+=dt;
  ground(dt);W0.step(dt);
  let t=0;W0.B.slice().forEach(b=>{if(!b.im)return;if(b.hit){const h=b.hit;b.hit=0;if(h>1.4){b.sq=Math.min(1,h/6);sfxAt(h>3.5?'fx2/coussin':'fx2/pouic',Math.min(.5,h*.09),0,(1.5-b.h*.4)*(.9+Math.random()*.3));if(P.rest&&h>1.6)b.vy-=h*P.rest;if(!b.met){b.met=1;score+=10;S.burst(X(b.x),Y(b.y1),6,['#fff','#FDE68A'],.25)}if(b.h>1.6&&h>2)S.jolt(.5)}}b.sq=Math.max(0,b.sq-dt*2.6);if(b.on)b.met=b.met||1;if(b.met&&Math.hypot(b.vx,b.vy)<2.5)t=Math.min(t,b.y0);if(b.y0>P.show+.3||Math.abs(b.x)>Math.max(S.W/2/u,2.4)+1)lost(b)});top=t;best=Math.min(best,t);hud();
  hy+=(Math.min(-1.5,Math.max(-P.goal-1.1,t-1.15))-hy)*Math.min(1,dt*6);
  // tall towers: the view climbs with the pile
  if(mode!=='end')cam+=(Math.max(0,Math.min(P.goal-4.8,-t-2.2))-cam)*Math.min(1,dt*2.2);by=S.H-P.show*u+cam*u;
  if(held){held.t+=dt;held.x+=(fx-held.x)*Math.min(1,dt*22)}
  if(mode!=='play')return;want=Math.max(0,want-dt);if(want>0&&!on)drop();if(!held){wait-=dt;if(wait<=0)next()}else if(demo){auto+=dt;const g=W0.B.filter(b=>b.im&&b.on).sort((a,b)=>a.y0-b.y0)[0],to=g?(g.x0+g.x1)/2:0,k=Math.min(1,auto/1.1);fx=held.from+(to-held.from)*k*k*(3-2*k);if(auto>1.35&&top>-P.goal)drop()}
  if(t<=-P.goal){over+=dt;const k=Math.floor(over/.5);if(k!==said){said=k;msNote(k+2,.6)}if(over>1.6)win()}else{over=Math.max(0,over-dt*2);said=0}}
 // what the ground and the air do. The ground is moved by its speed, so that it carries what stands on it
 function ground(dt){const T=S.T;let a=0,x=bx0,y=by0;if(mode==='end'){B.vx=B.vy=B.w=0;return}
  if(P.mv==='rock'){a=Math.sin(T*1.1)*P.sway;y=by0+Math.sin(T*2.2)*.03+(P.bob?Math.sin(T*1.5)*P.bob:0)}
  if(P.mv==='train'&&drops)x=bx0+Math.sin(T*.8)*P.go;
  if(P.mv==='lever'){let m=0;W0.B.forEach(b=>{if(b.im&&b.on)m+=(b.x-B.x)*b.m});B.tilt=(B.tilt||0)+(Math.max(-.2,Math.min(.2,m*.075))-(B.tilt||0))*Math.min(1,dt*1.6);a=B.tilt}
  if(P.mv==='quake'){const q=T%7;if(q>4.4&&q-dt<=4.4&&drops>1){S.pill(tt('Ça tremble !'),S.W/2,S.H*.5,'#C2410C',1.2);sfxAt('fx2/tonnerre',.5)}quake=q>5.2&&q<6.3&&drops>1?1:0;if(quake){x=bx0+Math.sin(T*26)*.045;a=Math.sin(T*21)*.02;S.jolt(.25)}}
  B.vx=(x-B.x)/dt;B.vy=(y-B.y)/dt;B.w=(a-B.a)/dt;
  if(P.wind){const q=T%5.5,w=q>2.6&&drops?Math.sin((q-2.6)/2.9*3.14):0,d=Math.floor(T/5.5)%2?1:-1;if(w&&!air)sfxAt('fx2/souffle',.45);air=w*d;W0.push(air*P.wind*dt)}
  if(P.dark){flash=Math.max(0,flash-dt*.8);if(T%4.5<dt&&T>2){flash=1;sfxAt('fx2/tonnerre',.2)}}}
 function mon(c,b){const lean=Math.atan2(Math.sin(b.a),Math.cos(b.a)),fear=mode==='play'&&Math.abs(lean)>.22&&b.on?Math.sin(S.T*38+b.id)*.02:0,q=b.sq?Math.sin(b.sq*9)*b.sq*.1:0,up=cheer?Math.max(0,Math.sin(cheer*9-b.y*-1.2))*.07:0;c.save();c.translate(X(b.x+fear),Y(b.y-up));c.rotate(b.a);msPut(c,pic(b.k),b.ox*u,(b.oy+b.h/2)*u,b.h*u,0,q+up*.6);c.restore()}
 // the star to reach, on its line
 function star(c){const{W,T}=S;const up=Y(-P.goal)<hudB()+u*.3;if(up){const y=hudB()+u*.45+Math.sin(T*4)*5;c.fillStyle='#fff';c.strokeStyle=MS_INK;c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(W/2,y-u*.36);c.lineTo(W/2+u*.26,y-u*.1);c.lineTo(W/2-u*.26,y-u*.1);c.closePath();c.fill();c.stroke();msPut(c,STAR,W/2,y+u*.2,u*.5,0,0,0);return}const gy=Y(-P.goal),k=Math.min(1,over/1.6),r=u*.42*(1+k*.35+(over?Math.sin(T*22)*.05:Math.sin(T*2.5)*.04));c.strokeStyle=over?'#FDE047':'rgba(255,255,255,.95)';c.lineWidth=over?8:5;c.setLineDash([16,14]);c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke();c.setLineDash([]);
  [-1,1].forEach(d=>{msPut(c,STAR,W/2+d*Math.min(W/2-u*.55,u*2.35),gy,r*2,Math.sin(T*2)*.12,0,0)});}
 function draw(c){const{W,H,T}=S;if(demo)c.clearRect(-20,-20,W+40,H+40);else msCover(c,BG,W,H,.95-cam*.09);
  if(!P.dark)star(c);
  c.save();c.translate(X(B.x),Y(B.y));c.rotate(B.a);msPut(c,pic(B.k),B.ox*u,(B.oy+B.h/2)*u,B.h*u);c.restore();
  if(held&&mode==='play'){const x=X(held.x),w=TOU_F[held.k].k*held.h*u*.8;c.fillStyle='rgba(255,255,255,.2)';c.fillRect(x-w/2,Y(hy),w,Math.max(0,Y(Math.min(0,top))-Y(hy)))}
  W0.B.forEach(b=>{if(b.im)mon(c,b)});
  if(held){const z=Math.min(1,held.t*5);msPut(c,pic(held.k),X(held.x),Y(hy)+Math.sin(T*5)*3,held.h*u*(.4+.6*z),held.a+(fx-held.x)*.35+Math.sin(T*6)*.05,0,0)}
  if(P.wind&&air)for(let i=0;i<8;i++){const x=(((i*.31+T*(.5+i%3*.1)*Math.sign(air))%1)+1)%1*W;msPut(c,LEAF,x,H*(.12+.09*i)+Math.sin(T*3+i)*12,u*.4,T*4+i,0,0)}
  if(P.dark){if(mode==='play')night(c);star(c)}
  if(demo&&held&&mode==='play')msHand(c,X(held.x),Y(hy)+u*1.05,u*.62,auto<1.25);else if(mode==='play'&&!drops&&held){const q=(T%2.4)/2.4,x=Math.sin(Math.min(1,q*1.5)*6.28)*1.1;if(!on)fx=x*.9;msHand(c,X(x*.9),Y(hy)+u*1.15,u*.62,q<.72)}}
 // night: only a lamp on the monster in hand, and a flash that shows the whole pile
 function night(c){const{W,H}=S,k=1-flash,R=1;if(!mask){mask=document.createElement('canvas')}if(mask.width!==Math.ceil(W/4)||mask.height!==Math.ceil(H/4)){mask.width=Math.ceil(W/4);mask.height=Math.ceil(H/4)}const m=mask.getContext('2d');m.setTransform(1/4,0,0,1/4,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,W,H);m.fillStyle=`rgba(17,10,46,${.93*k})`;m.fillRect(0,0,W,H);m.globalCompositeOperation='destination-out';const x=X(held?held.x:fx),y=Y(hy);m.fillStyle='#000';m.beginPath();m.moveTo(x-u*.35,y-u*.6);m.lineTo(x+u*.35,y-u*.6);m.lineTo(x+u*1.05,Y(top)+u*1.2);m.arc(x,Y(top)+u*1.2,u*1.05,0,3.15);m.closePath();m.fill();m.beginPath();m.arc(x,y,u*.95,0,7);m.fill();c.drawImage(mask,0,0,W,H)}
 S.start();S.shout(crie(tc(P.n0)),1500);S.later(()=>{mode='play'},900);
 window[demo?'_miniDemo':'_tou']={S,W0,P,held:()=>({...held,y:hy}),state:()=>({mode,n,lives,top:+top.toFixed(2),over,ready:!!held&&held.t>.15,drops,u}),put(x){fx=Math.max(-lim(),Math.min(lim(),x));drop()},w:P.w}}
