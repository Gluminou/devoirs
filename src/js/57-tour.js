/* ---------- JEU-167: « La Tour des monstres », the mini-game of the Orthographe ---------- */
/* Glums (28/12/2026) replaced « La catapulte à peinture », « toujours trop scolaire », by this one after playing trial pages. */
/* Slide the finger, let go: the monster drops and settles where its shape lets it. When the pile reaches the star and holds,
   it is won. A monster on the floor = one heart. No letter, no word: only the pile. The solid shapes are in 55-physique.js,
   the outlines of the drawings in 56-formes.js. */
/* Eleven levels, eleven grounds, each with its surprise. The first difficulty is legs = how well the monsters stand up again.
   Then fric = grip, w = width of the ground, goal = height of the star, mv = what the ground does: rock (breathes, floats),
   lever (leans to the heavy side), and carry = who brings the monsters, cv = how fast. */
const TOU_P=[
 {n0:'Le mur',bg:'art/decor/maths-1.webp',base:'bord/lw/1f9f1',w:3,show:.85,goal:5.6,legs:220,fric:1.1},
 {n0:'L’hippopotame',bg:'art/decor/geo-3.webp',way:'tray',base:'bord/lw/1f99b',st:[4,6,8],goal:18,rock:.12},
 {n0:'Le grand vent',bg:'art/lieux/parc.webp',base:'bord/lw/1f4e6',w:3.1,show:1.2,goal:5.2,legs:210,fric:1,wind:.9,carry:'1f388',cv:.95},
 {n0:'La baleine',bg:'art/decor/geo-0.webp',base:'bord/lw/1f433',w:4.4,show:1.75,goal:5.8,legs:195,fric:1.15,mv:'rock',sway:.06,bob:.12},
 {n0:'Le glaçon',bg:'art/decor/geo-2.webp',way:'melt',skin:'ice',legs:45,boards:5,goal:100},
 {n0:'La nuit',bg:'art/decor/maths-0.webp',way:'slice',skin:'bed',goal:24},
 {n0:'La bascule',bg:'art/decor/lecture-2.webp',base:'bord/lw/1f4d6',w:4,show:1.5,goal:6,legs:200,fric:1.3,mv:'lever'},
 {n0:'Le train',bg:'art/decor/dictee-0.webp',way:'tray',base:'bord/lw/1f683',st:[5,7,9],goal:21,rock:.16,rail:1,wide:2.5},
 {n0:'La lune',bg:'art/decor/science-1.webp',base:'bord/lw/1faa8',w:4.1,show:1.5,goal:6.2,legs:190,fric:1.15,g:7,carry:'esp-soucoupe',cv:1.25},
 {n0:'Le volcan',bg:'art/decor/science-2.webp',way:'melt',skin:'hot',legs:34,boards:5,goal:100},
 {n0:'Le gâteau géant',bg:'art/decor/dictee-1.webp',way:'slice',skin:'cake',goal:32}];
// the rules: JEU-226 (Glums, 2 January 2027) brings four other ways to play beside the first one, three of them in 73-tour-jeux.js
const TOU_RULE={drop:'Glisse ton doigt, puis lâche le monstre ! Fais monter la tour jusqu’à l’étoile !',carry:'Touche l’écran pour lâcher le monstre au bon moment ! Fais monter la tour jusqu’à l’étoile !',slice:'Touche l’écran quand c’est bien aligné ! Tout ce qui dépasse tombe !',
 tray:'Glisse ton doigt pour attraper tous les monstres ! Attention aux cailloux !',melt:'Touche les blocs pour les enlever tous ! Aucun monstre ne doit tomber tout en bas !'};
const touWay=P=>P.way||(P.carry?'carry':'drop');
function touRule(l){return tc(TOU_RULE[touWay(TOU_P[l])])}
function touRules(){return Object.values(TOU_RULE).map(tc)}
const TOU_SONS='fx/boink fx/popper fx/xylo fx2/bois-chute fx2/couic fx2/coussin fx2/plop3 fx2/pouic fx2/souffle fx2/tonnerre fx2/bloup fx2/bois-choc fx2/bois-toc fx2/bonk fx2/tintement fx2/tourbillon neuf/couic neuf/rugit'.split(' ');
// its picture: three monsters standing on each other
function touArt(){return [4,2,0].map(i=>`<img src="art/mon/orthographe-${i}.webp" alt="" draggable="false">`).join('')}
// the page of the game: its poster, where the game plays by itself
function miniTour(cat){const P=TOU_P[miniLv('tour')];
 miniAffiche('tour',{say:touRule(miniLv('tour')),decor:P.bg.slice(4,-5),hero:'',but:P.way==='melt'?tt('tout enlever'):tt('l’étoile'),pic:afPic(P.way==='melt'?'1f9ca':'2b50'),start:()=>{msSounds(TOU_SONS);touPlay(cat)},live:()=>touPlay(cat,view().querySelector('.afhero'))})}
// on the poster: the ground of the level, smaller, kept still and seen whole (the levels are drawn below it), a star close
// enough for three or four monsters
const touDemo=P=>P.way?{...P,st:[4,9],goal:P.way==='slice'?6:P.way==='tray'?13:100,boards:2,rock:0}:({carry:P.carry,cv:.8,bg:P.bg,base:P.base,w:Math.min(2.5,P.w),show:1.1,goal:2.6,legs:260,fric:1.2});
// host: the game plays by itself on the poster, without a sound, and starts again
function touPlay(cat,host){const Q=TOU_P[miniLv('tour')];if(Q.way)return touJeu(cat,host,host?touDemo(Q):Q);
 const demo=!!host,sfxAt=demo?()=>true:window.sfxAt,sfx=demo?()=>{}:window.sfx,lv=miniLv('tour'),P=demo?touDemo(TOU_P[lv]):TOU_P[lv],BG=msPic(P.bg),STAR=msLw('2b50'),LEAF=msLw('1f343'),CAR=P.carry?msLw(P.carry):null,SZ=demo?1:P.carry?.84:.8,NAMES=shuffle(Object.keys(TOU_F).filter(k=>/^mon/.test(k))),pic=k=>msPic(`art/${k}.webp`),W0=phWorld({legs:P.legs,hold:.1*P.legs/170,fric:P.fric,g:P.g||12});NAMES.forEach(pic);
 let mode='ready',lives=3,n=0,held=null,fx=0,on=false,wait=0,over=0,safe=0,top=0,score=0,u=80,by=0,hy=-3,drops=0,cheer=0,cam=0,auto=0,best=0,said=0,air=0;
 const scale=(k,h)=>TOU_F[k].p.map(p=>p.map(q=>[q[0]*h,q[1]*h]));
 // the ground: a wall, or the back of a hippo that breathes
 const bh=P.w/TOU_F[P.base].k,B=W0.add({polys:scale(P.base,bh),x:0,y:0,fixed:1});B.k=P.base;B.h=bh;B.y=0;W0.place(B);const bx0=-B.ox-0,by0=-(B.y0-B.y);B.x=bx0;B.y=by0;W0.place(B);if(demo)P.show=B.y1+.12;
 const piled=()=>pl(drops,tt('{n} monstre empilé',{n:drops}),tt('{n} monstres empilés',{n:drops}));
 const S=miniStage({cls:'tou',host,onQuit:()=>{hush();miniTour(cat)},size,step,draw,hud:msHud(3),down(p){if(P.carry){if(!drop()&&mode==='play')want=.5;return}on=true;want=0;aim(p)},move(p){if(on)aim(p)},up(p,no){if(!on)return;on=false;aim(p);if(!no&&!drop()&&mode==='play')want=.9}});
 function size(){const h0=hudB();u=Math.min((S.H-h0)/(Math.min(P.goal,4.8)+1.75+P.show),S.W/4.3);by=S.H-P.show*u+cam*u;hud()}
 const hudB=()=>demo?0:S.q('.mshud').getBoundingClientRect().bottom;
 const hud=()=>{S.q('.glbar i').style.width=Math.min(100,Math.max(0,-top)/P.goal*100)+'%';S.el.querySelectorAll('.bblives img').forEach((h,i)=>h.classList.toggle('off',i>=lives))};
 // the balloon or the saucer goes from side to side, a little faster as the tower grows; the wind hurries the balloon at times
 const carryX=t=>{const R=Math.min(P.w*.9,S.W/2/u-.4),v=(P.cv||1)*(1+.35*Math.min(1,-top/P.goal));return(held.s||1)*R*Math.cos(t*v*1.35+(P.wind?Math.sin(t*1.7)*.25:0))};
 const X=x=>S.W/2+x*u,Y=y=>by+y*u,lim=()=>Math.min(P.w*.62,S.W/2/u-.35);
 function aim(p){fx=Math.max(-lim(),Math.min(lim(),(p.x-S.W/2)/u))}
 function next(){const k=NAMES[n%NAMES.length],big=!demo&&n>2&&n%6===4,h=(big?1.75:n%6===2?.8:1+Math.random()*.25)*SZ;n++;if(demo){auto=0;fx=(n%2?-1:1)*lim()*.8}held={k,h,s:n%2?1:-1,t:0,x:demo?fx:fx*.3,from:fx,big,a:0};if(big){S.shout(tt('Un géant !'),1000);sfxAt('neuf/rugit',.35)}else sfxAt('fx2/plop3',.35,0,1+Math.random()*.4)}
 // JEU-172: let go before the next one is there, she falls as soon as she can: no touch is lost
 let want=0;function drop(){if(!held||mode!=='play'||held.t<.12)return false;want=0;const b=W0.add({polys:scale(held.k,held.h),x:0,y:0});b.k=held.k;b.h=held.h;b.a=held.a;const ca=Math.cos(b.a),sa=Math.sin(b.a);b.x=fx-(b.ox*ca-b.oy*sa);b.y=hy-(b.ox*sa+b.oy*ca);b.vy=1.5;b.born=S.T;b.sq=0;W0.place(b);held=null;wait=.75;drops++;sfxAt('neuf/couic',.3,0,.9+Math.random()*.5)||sfxAt('fx2/couic',.3,0,.9+Math.random()*.5);return true}
 function lost(b){W0.del(b);const x=Math.max(30,Math.min(S.W-30,X(b.x)));S.burst(x,S.H-10,16,['#fff','#FDE68A','#D6B98C'],.6);sfxAt('fx/boink',.5,0,.9+Math.random()*.3);if(mode!=='play'||safe>0)return;safe=.5;lives--;hud();S.jolt(.6);S.pill(tt('Oups !'),x,S.H-u*.9,'#C81E1E',1.2);if(lives<=0)fail()}
 const again=()=>{S.stop();if(host.isConnected)touPlay(cat,host)};
 function fail(){if(demo)return again();mode='end';held=null;S.shout(tt('Patatras !'),1900);sfxAt('fx2/bois-chute',.6);W0.limp();W0.B.forEach(b=>{if(b.im){b.vx+=(Math.random()-.5)*7;b.vy-=1+Math.random()*4;b.w+=(Math.random()-.5)*7}});S.jolt(1);S.later(()=>{S.stop();miniEnd('tour',score,()=>touPlay(cat),piled(),false)},2300)}
 function win(){mode='party';held=null;if(demo){cheer=.01;S.burst(S.W/2,S.H*.3,40,MS_PARTY,.6);S.later(again,2600);return}score+=lives*100;S.shout(tt('Tour finie !'),2400);sfx('open');cheer=.01;S.jolt(.4);for(let i=0;i<11;i++)S.later(()=>{const x=S.W*Math.random(),y=S.H*(.1+.6*Math.random());S.burst(x,y,28,MS_PARTY,.9);sfxAt('fx/popper',.35,0,.8+Math.random()*.5)},i*230);S.later(()=>{S.stop();miniEnd('tour',score,()=>touPlay(cat),piled(),true)},3300)}
 function step(dt){safe=Math.max(0,safe-dt);if(cheer)cheer+=dt;
  ground(dt);W0.step(dt);
  let t=0;W0.B.slice().forEach(b=>{if(!b.im)return;if(b.hit){const h=b.hit;b.hit=0;if(h>1.4){b.sq=Math.min(1,h/6);sfxAt(h>3.5?'fx2/coussin':'fx2/pouic',Math.min(.5,h*.09),0,(1.5-b.h*.4)*(.9+Math.random()*.3));if(!b.met){b.met=1;score+=10;S.burst(X(b.x),Y(b.y1),6,['#fff','#FDE68A'],.25)}if(b.h>1.6&&h>2)S.jolt(.5)}}b.sq=Math.max(0,b.sq-dt*2.6);if(b.on)b.met=b.met||1;if(b.met&&Math.hypot(b.vx,b.vy)<2.5)t=Math.min(t,b.y0);if(b.y0>P.show+.3||Math.abs(b.x)>Math.max(S.W/2/u,2.4)+1)lost(b)});top=t;best=Math.min(best,t);hud();
  hy+=(Math.min(-1.5,Math.max(-P.goal-1.1,t-1.15))-hy)*Math.min(1,dt*6);
  // tall towers: the view climbs with the pile
  if(mode!=='end')cam+=(Math.max(0,Math.min(P.goal-4.8,-t-2.2))-cam)*Math.min(1,dt*2.2);by=S.H-P.show*u+cam*u;
  if(held){held.t+=dt;if(P.carry){held.x=fx=carryX(held.t)}else held.x+=(fx-held.x)*Math.min(1,dt*22)}
  if(mode!=='play')return;want=Math.max(0,want-dt);if(want>0&&!on)drop();if(!held){wait-=dt;if(wait<=0)next()}else if(demo){auto+=dt;const g=W0.B.filter(b=>b.im&&b.on).sort((a,b)=>a.y0-b.y0)[0],to=g?(g.x0+g.x1)/2:0,k=Math.min(1,auto/1.1);if(P.carry){if(auto>.5&&Math.abs(held.x-to)<.08&&top>-P.goal)drop()}else{fx=held.from+(to-held.from)*k*k*(3-2*k);if(auto>1.35&&top>-P.goal)drop()}}
  if(t<=-P.goal){over+=dt;const k=Math.floor(over/.5);if(k!==said){said=k;msNote(k+2,.6)}if(over>1.6)win()}else{over=Math.max(0,over-dt*2);said=0}}
 // what the ground and the air do. The ground is moved by its speed, so that it carries what stands on it
 function ground(dt){const T=S.T;let a=0,x=bx0,y=by0;if(mode==='end'){B.vx=B.vy=B.w=0;return}
  if(P.mv==='rock'){a=Math.sin(T*1.1)*P.sway;y=by0+Math.sin(T*2.2)*.03+(P.bob?Math.sin(T*1.5)*P.bob:0)}
  if(P.mv==='lever'){let m=0;W0.B.forEach(b=>{if(b.im&&b.on)m+=(b.x-B.x)*b.m});B.tilt=(B.tilt||0)+(Math.max(-.2,Math.min(.2,m*.075))-(B.tilt||0))*Math.min(1,dt*1.6);a=B.tilt}
  B.vx=(x-B.x)/dt;B.vy=(y-B.y)/dt;B.w=(a-B.a)/dt;
  if(P.wind){const q=T%5.5,w=q>2.6&&drops?Math.sin((q-2.6)/2.9*3.14):0,d=Math.floor(T/5.5)%2?1:-1;if(w&&!air)sfxAt('fx2/souffle',.45);air=w*d;W0.push(air*P.wind*dt)}}
 function mon(c,b){const lean=Math.atan2(Math.sin(b.a),Math.cos(b.a)),fear=mode==='play'&&Math.abs(lean)>.22&&b.on?Math.sin(S.T*38+b.id)*.02:0,q=b.sq?Math.sin(b.sq*9)*b.sq*.1:0,up=cheer?Math.max(0,Math.sin(cheer*9-b.y*-1.2))*.07:0;c.save();c.translate(X(b.x+fear),Y(b.y-up));c.rotate(b.a);msPut(c,pic(b.k),b.ox*u,(b.oy+b.h/2)*u,b.h*u,0,q+up*.6);c.restore()}
 // the star to reach, on its line
 function star(c){const{W,T}=S;const up=Y(-P.goal)<hudB()+u*.3;if(up){const y=hudB()+u*.45+Math.sin(T*4)*5;c.fillStyle='#fff';c.strokeStyle=MS_INK;c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(W/2,y-u*.36);c.lineTo(W/2+u*.26,y-u*.1);c.lineTo(W/2-u*.26,y-u*.1);c.closePath();c.fill();c.stroke();msPut(c,STAR,W/2,y+u*.2,u*.5,0,0,0);return}const gy=Y(-P.goal),k=Math.min(1,over/1.6),r=u*.42*(1+k*.35+(over?Math.sin(T*22)*.05:Math.sin(T*2.5)*.04));c.strokeStyle=over?'#FDE047':'rgba(255,255,255,.95)';c.lineWidth=over?8:5;c.setLineDash([16,14]);c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke();c.setLineDash([]);
  [-1,1].forEach(d=>{msPut(c,STAR,W/2+d*Math.min(W/2-u*.55,u*2.35),gy,r*2,Math.sin(T*2)*.12,0,0)});}
 function draw(c){const{W,H,T}=S;if(demo)c.clearRect(-20,-20,W+40,H+40);else msCover(c,BG,W,H,.95-cam*.09);
  star(c);
  c.save();c.translate(X(B.x),Y(B.y));c.rotate(B.a);msPut(c,pic(B.k),B.ox*u,(B.oy+B.h/2)*u,B.h*u);c.restore();
  if(held&&mode==='play'){const x=X(held.x),w=TOU_F[held.k].k*held.h*u*.8;c.fillStyle='rgba(255,255,255,.2)';c.fillRect(x-w/2,Y(hy),w,Math.max(0,Y(Math.min(0,top))-Y(hy)))}
  W0.B.forEach(b=>{if(b.im)mon(c,b)});
  if(held){const z=Math.min(1,held.t*5);if(CAR){const s=P.carry==='1f388';if(s){c.strokeStyle=MS_INK;c.lineWidth=3;c.beginPath();c.moveTo(X(held.x),Y(hy)-held.h*u*.3);c.lineTo(X(held.x),Y(hy)-held.h*u*.9);c.stroke()}msPut(c,CAR,X(held.x),Y(hy)-held.h*u*(s?.45:.34),u*(s?1.25:1.05)*z,Math.sin(T*2.5)*.07)}msPut(c,pic(held.k),X(held.x),Y(hy)+Math.sin(T*5)*3,held.h*u*(.4+.6*z),held.a+(fx-held.x)*.35+Math.sin(T*6)*.05,0,0)}
  if(P.wind&&air)for(let i=0;i<8;i++){const x=(((i*.31+T*(.5+i%3*.1)*Math.sign(air))%1)+1)%1*W;msPut(c,LEAF,x,H*(.12+.09*i)+Math.sin(T*3+i)*12,u*.4,T*4+i,0,0)}
  if(demo&&held&&mode==='play')msHand(c,X(held.x),Y(hy)+u*1.05,u*.62,auto<1.25);else if(mode==='play'&&!drops&&held){const q=(T%2.4)/2.4,x=Math.sin(Math.min(1,q*1.5)*6.28)*1.1;if(!on&&!P.carry)fx=x*.9;if(P.carry){msHand(c,W/2+u*.1,Y(-.2),u*.75,Math.abs(held.x)<.25);return}msHand(c,X(x*.9),Y(hy)+u*1.15,u*.62,q<.72)}}
 S.start();S.shout(crie(tc(P.n0)),1500);S.later(()=>{mode='play'},900);
 window[demo?'_miniDemo':'_tou']={S,W0,P,held:()=>({...held,y:hy}),state:()=>({mode,n,lives,top:+top.toFixed(2),over,ready:!!held&&held.t>.15,drops,u}),put(x){fx=Math.max(-lim(),Math.min(lim(),x));drop()},w:P.w}}
