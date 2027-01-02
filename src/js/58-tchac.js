/* ---------- JEU-166: « Tchac ! », the mini-game of the Geography ---------- */
/* Glums (28/12/2026) replaced « Drapeaux éclair », « pas fun du tout », by this one after playing trial pages. */
/* Each place sends its own things in its own way, a stroke of the finger cuts them. */
/* What is cut lands in the picnic basket; a full basket wins, a stone costs one heart. Kept away on purpose from Fruit
   Ninja: nothing thrown up from below, no bomb, no combo, no giant fruit, no juice on the screen, no blade.
   Eleven levels, eleven places. way = how things travel. The first difficulty is the stones: k = how many in a wave on
   average, near = how often one travels right beside a thing to cut.
   JEU-224 (Glums, 2 January 2027): rope, line, half and vine are four other ways to play, in 72-tchac-jeux.js. Then n = things in a wave at most, gap = seconds between
   two waves at the end, sp = speed, goal = things to cut, dr = how fast the basket empties. */
const TCH_C={'1f965':['#8A5A35','#FFFFFF'],'1f34c':['#FFE98A','#FFF6D0'],'1f34d':['#FFD23F','#FFF1A8'],'1f9c0':['#FFCB3D','#FFF0B0'],'1fab5':['#9A6A43','#F3D9A8'],'1f9ca':['#BDE6F8','#F2FBFF'],'1f35e':['#D9924A','#FFF0D2'],'1f34e':['#FF6B6B','#FFF3D6'],'1f34a':['#FF9F2E','#FFD9A0'],'1f347':['#8E4EC6','#E3C8F5'],'1f352':['#E0274F','#FFB3C1'],'1f353':['#E5484D','#FFD9DC'],'1f41a':['#F2C79B','#FFF1E0'],'1f45f':['#E5484D','#F4F4F5'],'1f4e6':['#D3A06A','#F3DDBD'],'1f964':['#38BDF8','#EAF7FF'],'1f9b4':['#EFE6D2','#FFF3D6'],'1f95c':['#D9A75F','#FFF0D2'],'1f33d':['#FFD23F','#FFF6C8'],'1f383':['#F58220','#FFD08A'],'1f967':['#C9772E','#C2274F'],'1f35f':['#FFD23F','#FFF0B0'],'1f381':['#E5484D','#FFE3E3'],'26bd':['#E5E7EB','#FFFFFF'],'1f36c':['#F472B6','#FFE4F1'],'1f37f':['#FDE68A','#FFFBE6'],'1f366':['#F9A8D4','#FFF1F7'],'1f388':['#E5484D','#FFC9C9'],'1f343':['#4CAF50','#D6F2C4'],'1f966':['#4CAF50','#D6F2C4'],'1f955':['#F58220','#FFCF94'],'1f96c':['#8BC34A','#F0FAD8'],'1f680':['#E5484D','#E8EEF7'],'1f4a1':['#FFE14A','#FFFBE0'],'1f95a':['#F3E6CF','#FFD23F'],'1f9fc':['#9BD8EA','#E8F8FC'],'1f382':['#F7B5C8','#FFF0D2'],'1f95e':['#E8A94F','#FFF0D2'],'1f34b':['#FFE14A','#FFFBE0'],'1f348':['#DDE6A0','#FFB25E'],'1f944':['#CBD5E1','#F1F5F9']};
const TCH_P=[
 {n0:'L’île',bg:'art/decor/geo-0.webp',dy:.8,way:'fall',f:['1f965','1f34c','1f34d'],k:1,near:.35,n:4,gap:1.35,sp:1.1,goal:34,dr:.012},
 {n0:'La montagne',bg:'art/decor/geo-2.webp',dy:.5,way:'half',f:['1f9c0','1f35e','1f967','1f95e','1f382','1fab5'],goal:17,dr:.011},
 {n0:'Le verger',bg:'art/lieux/parc.webp',dy:.6,way:'rope',f:['1f34e','1f34a','1f347','1f352','1f34b','1f348'],goal:16,dr:.009},
 {n0:'Sous la mer',bg:'art/decor/geo-1.webp',dy:.6,way:'line',f:['1f41a','1f45f','1f4e6','1f964'],goal:42,dr:.012},
 {n0:'Le désert',bg:'art/decor/geo-3.webp',dy:.9,way:'hop',hard:1,f:['1f9b4','1f95c','1f33d','1f383'],k:1.2,near:.45,n:4,gap:1.6,sp:1.1,goal:34,dr:.012},
 {n0:'La ville',bg:'art/decor/dictee-0.webp',dy:.7,way:'rope',ride:1,f:['1f967','1f381','26bd','1f4e6','1f382'],goal:18,dr:.01},
 {n0:'La fête foraine',bg:'art/decor/dictee-2.webp',dy:.6,way:'wheel',f:['1f36c','1f37f','1f366','1f388'],k:0,near:0,n:8,gap:1,sp:1,goal:44,dr:.016},
 {n0:'La forêt',bg:'art/decor/maths-1.webp',dy:.7,way:'vine',f:['1f352','1f353','1f347','1f955'],goal:34,dr:.01},
 {n0:'L’espace',bg:'art/decor/science-1.webp',dy:.4,way:'line',drift:1,f:['1f680','1f4a1','1f9c0','1f9fc'],goal:42,dr:.012},
 {n0:'Le volcan',bg:'art/decor/science-2.webp',dy:.4,dx:.86,way:'erupt',f:['1f95a','1f9b4','1fab5','1f965'],k:1.8,near:0,n:6,gap:1.5,sp:1.05,goal:44,dr:.015},
 {n0:'Le tour du monde',trip:[2,3,1,7,9],k:1.7,near:0,n:5,gap:1.5,sp:1.05,goal:40,dr:.011}];
// the rules, each said whole: the desert has things to cut twice; the last level goes through five ways to play
const TCH_RULE={cut:'Coupe tout avec ton doigt pour remplir le panier ! Attention aux cailloux !',hard:'Certains sont très durs. Il faut les couper deux fois ! Attention aux cailloux !',
 rope:'Coupe la ficelle quand c’est juste au-dessus du panier !',line:'Coupe tout d’un seul trait, sans lever le doigt ! Attention aux cailloux !',half:'Coupe chaque chose en deux parts égales !',vine:'Coupe les ronces avant qu’elles attrapent le panier ! Attention aux papillons !',trip:'Le tour du monde : à chaque étape, une autre façon de couper !'};
function tchRule(l){const P=TCH_P[l];return tc(TCH_RULE[P.trip?'trip':P.hard?'hard':TCH_JEUX[P.way]?P.way:'cut'])}
function tchRules(){return Object.values(TCH_RULE).map(tc)}
const TCH_SONS='fx/popper fx/snowhit fx/woosh fx/xylo fx2/bloup fx2/bois-choc fx2/bois-toc fx2/bonk fx2/coussin fx2/feuilles1 fx2/neige2 fx2/paille fx2/pop-sec fx2/ressort fx2/siffle-bas fx2/souffle fx2/tintement fx2/tonnerre fx2/tourbillon neuf/coquille1'.split(' ');
// its picture: the two halves of a coconut over the picnic basket
function tchArt(){return `${MINI_IMG('1f9fa')}<i>${MINI_IMG('1f965')}</i><i>${MINI_IMG('1f965')}</i>`}
// the page of the game: its poster, where the game plays by itself
function miniTchac(cat){const l=miniLv('tchac'),P=TCH_P[l];
 miniAffiche('tchac',{say:tchRule(l),decor:(P.bg||TCH_P[P.trip[0]].bg).slice(4,-5),hero:'',but:tt('panier plein'),pic:afPic('1f9fa'),start:()=>{msSounds(TCH_SONS);tchPlay(cat)},live:()=>tchPlay(cat,view().querySelector('.afhero'))})}
// on the poster: the things of the level fall one by one, a finger cuts them and leaves the stones alone
const tchDemo=l=>{const P=TCH_P[l],Q=P.trip?TCH_P[P.trip[0]]:P;return{n0:Q.n0,bg:Q.bg,f:Q.f,hard:Q.hard,drift:Q.drift,ride:Q.ride,way:TCH_JEUX[Q.way]?Q.way:'fall',k:.3,near:0,n:2,gap:1.5,sp:.75,goal:12,dr:0}};
// host: the game plays by itself on the poster, without a sound, and starts again
function tchPlay(cat,host){
 const demo=!!host,sfxAt=demo?()=>true:window.sfxAt,sfx=demo?()=>{}:window.sfx,lv=miniLv('tchac'),L=demo?tchDemo(lv):TCH_P[lv],INK=MS_INK,ROCK=msLw('1faa8'),BASK=msLw('1f9fa'),TREE=msLw('1f332'),places=L.trip?L.trip.map(i=>TCH_P[i]):[L];places.forEach(q=>{msPic(q.bg);q.f.forEach(msLw)});msLw('1f98b');
 let P=places[0],leg=0,flash=0,mode='ready',F=[],bits=[],pile=[],trail=[],lives=3,full=.25,wait=.4,wave=0,cut=0,score=0,u=60,on=null,safe=0,warn=0,hop=0,idle=0,stroke=0,aim=null,hand={x:0,y:0,t:0},turn=0,debt=0,best=.25,bo=0,rp=0,rw=1,J=null,plan=null;
 const chopped=()=>pl(cut,tt('{n} objet coupé',{n:cut}),tt('{n} objets coupés',{n:cut}));
 const S=miniStage({cls:'fru',host,any:()=>true,onQuit:()=>{hush();miniTchac(cat)},size(){u=demo?Math.min(S.W*.13,S.H*.17,84):Math.min(S.W*.14,S.H*.1,96);hud()},step,draw,hud:msHud(3),down(p){on=p.id;stroke++;trail=[{x:p.x,y:p.y,t:S.T}];if(J&&J.down&&mode==='play')J.down(p)},move(p){if(on!==p.id)return;const a=trail[trail.length-1];if(a&&Math.hypot(a.x-p.x,a.y-p.y)<4)return;trail.push({x:p.x,y:p.y,t:S.T});if(a)slash(a,p)},up(p){if(on===p.id){on=null;if(J&&J.up&&mode==='play')J.up(p)}}});
 const hud=()=>{S.q('.glbar i').style.width=full*100+'%';S.el.querySelectorAll('.bblives img').forEach((h,i)=>h.classList.toggle('off',i>=lives))};
 const bx=()=>S.W/2+bo,by=()=>S.H-u*.95,snow=x=>S.H*(S.H>S.W?.46:.4)+x/S.W*S.H*.24+Math.sin(x/S.W*7)*u*.12; // the basket, the snowy slope
 const hub=()=>({x:S.W/2,y:S.H*.46,r:Math.min(S.W*.5-u*1.05,S.H*.27)}),sand=()=>S.H*.74; // the big wheel, the sand
 const mk=(bad,o)=>({bad,f:bad?null:pick(P.f),r:u*(bad?.92:1),a:Math.random()*6,va:(Math.random()-.5)*4,hp:P.hard&&!bad&&Math.random()<.5?2:1,wait:0,age:0,vx:0,vy:0,sw:Math.random()*6,...o});
 // one wave: things to cut, stones, and sometimes a stone right beside a thing
 function next(){wave++;const{W,H}=S,sp=L.sp;if(P.way==='wheel'){fillWheel();wait=L.gap;return}
  if(P.way==='drift'&&F.length>9){wait=.5;return}
  const n=Math.min(L.n,1+Math.floor(wave/3)+rnd(0,1));debt+=wave<3?0:L.k*(.6+Math.min(.7,wave*.05));const k=Math.min(3,Math.floor(debt));debt-=k;let near=0;for(let i=0;i<k;i++)if(Math.random()<L.near)near++;
  const Q=shuffle([...Array(n).fill(0),...Array(k-near).fill(1)]),m=Q.length,side=Math.random()<.5?1:-1;
  Q.forEach((b,i)=>{let o;const w=i*.16+Math.random()*.1;
   if(P.way==='fall')o=mk(b,{wait:w,x:u*1.1+(W-2.2*u)*((i+.5)/m+(Math.random()-.5)*.3/m),y:demo?u*.9:-u*1.2,vx:(Math.random()-.5)*W*.08,vy:H*.1*sp});
   else if(P.way==='roll')o=mk(b,{wait:i*.42,x:-u*1.2,y:snow(0)-u*(1+Math.random()*2.2),vx:W*(.27+Math.random()*.1+Math.min(.08,wave*.006))*sp,va:3});
   else if(P.way==='swim'){const d=i%2?side:-side;o=mk(b,{wait:i*.35,x:d>0?-u*1.2:W+u*1.2,y0:H*(.2+.45*((i+.5)/m+(Math.random()-.5)*.2)),vx:d*W*(.2+Math.random()*.06)*sp,va:.6});o.y=o.y0}
   else if(P.way==='hop'){const d=i%2?side:-side;o=mk(b,{wait:i*.4,x:d>0?-u*1.2:W+u*1.2,y:H*.45,vx:d*W*(.2+Math.random()*.08)*sp,va:d*3})}
   else if(P.way==='dash'){const d=Math.random()<.5?1:-1;o=mk(b,{wait:i*.32,x:d>0?-u*1.2:W+u*1.2,y:H*(.18+.46*((i+.5)/m)),vx:d*W*(.36+Math.random()*.1)*sp,va:d*4})}
   else if(P.way==='drift'){const e=Math.random()*6.28;o=mk(b,{wait:w,x:W/2+Math.cos(e)*W*.62,y:H*.42+Math.sin(e)*H*.5,life:b?6:12});const g=Math.atan2(H*(.3+.3*Math.random())-o.y,W*(.25+.5*Math.random())-o.x),v=Math.min(W,H)*(.16+Math.random()*.1)*sp;o.vx=Math.cos(g)*v;o.vy=Math.sin(g)*v;o.va*=.4}
   else{const c=crater();o=mk(b,{wait:i*.11,x:c.x,y:c.y,vy:-H*(.32+Math.random()*.22),vx:(W*(.1+.8*(i+Math.random())/m)-c.x)*.55,hot:1})}
   F.push(o)});
  // the stones that go along: same way, one body and a half aside
  const good=F.filter(o=>!o.bad&&o.age===0&&!o.mate);for(let i=0;i<near&&good.length;i++){const g=good.splice(rnd(0,good.length-1),1)[0],e=(P.way==='fall'?(g.x>W/2?Math.PI:0):Math.PI/2*(Math.random()<.5?1:-1))+(Math.random()-.5)*.8,d=u*2.15;g.mate=1;F.push(mk(1,{...g,bad:1,f:null,mate:1,hp:1,r:u*.85,wait:g.wait+(P.way==='roll'||P.way==='hop'?.33:0),x:g.x+(P.way==='fall'?Math.cos(e)*d:0),y:g.y+(P.way==='fall'?Math.sin(e)*d*.4:P.way==='roll'||P.way==='hop'?0:Math.sin(e)*d),y0:g.y0==null?null:g.y0+Math.sin(e)*d}))}
  sfxAt({fall:'fx2/feuilles1',roll:'fx2/neige2',swim:'fx2/bloup',hop:'fx2/ressort',dash:'fx/woosh',drift:'fx2/souffle',erupt:'fx2/tonnerre'}[P.way],.3);if(P.way==='erupt'){S.jolt(.5);const c=crater();S.burst(c.x,c.y,22,['#F97316','#FDE047','#E5484D'],.6)}wait=Math.max(L.gap,L.gap+.6-wave*.05)}
 // the wheel has nine seats: two or three hold a stone, and they change seats
 function fillWheel(){const seats=[...Array(9).keys()].filter(i=>!F.some(o=>o.seat===i)),bad=F.filter(o=>o.bad).length,want=wave<2?1:wave<8?2:3;shuffle(seats).slice(0,wave<2?6:3).forEach((s,i)=>F.push(mk(i===0&&bad<want?1:0,{seat:s,x:-999,y:-999,va:0,a:0,wait:i*.12,life:i===0&&bad<want?6+Math.random()*3:99})))}
 const crater=()=>{const im=msPic(P.bg),k=Math.max((S.W+30)/(im.naturalWidth||4),(S.H+30)/(im.naturalHeight||3)),w=im.naturalWidth*k,h=im.naturalHeight*k;return{x:(S.W-w)*P.dx+w*.752,y:(S.H-h)*P.dy+h*.265}};
 function slash(a,b){if(mode!=='play')return;if(J){J.slash(a,b);return}const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1;F.slice().forEach(o=>{if(o.wait>0||o.x<-900)return;const t=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.y-a.y)*dy)/l2)),d=Math.hypot(a.x+dx*t-o.x,a.y+dy*t-o.y);if(d>o.r*(o.bad?.5:.85))return;if(o.bad){if(safe<=0)clong(o,dx,dy);return}
  if(o.last===stroke)return;const g=Math.atan2(dy,dx);
  if(o.hp>1){o.hp--;o.last=stroke;o.crack=g;o.vy=-S.H*.42;sfxAt('neuf/coquille1',.5);S.burst(o.x,o.y,7,[TCH_C[o.f][0],'#fff'],.3);S.pill(tt('Encore !'),o.x,o.y-u*.7,'#C2410C',.9);return}
  F.splice(F.indexOf(o),1);halves(o,g);cut++;score+=10;idle=0;S.pills.length=0;S.pill(tt('Tchac !'),o.x,o.y-u*.5,'#C2410C',.9);sfxAt('fx2/pop-sec',.5,0,.9+Math.random()*.3);sfxAt('fx2/bois-toc',.3,0,1.2)})}
 function piece(o,ang,side){const R=S.R,n=Math.ceil(o.r*2.6*R),cv=document.createElement('canvas');cv.width=cv.height=n;const c=cv.getContext('2d');c.translate(n/2,n/2);c.scale(R,R);c.save();c.rotate(ang);const q=o.off||0;c.beginPath();c.rect(-o.r*2,side>0?q:q-o.r*3,o.r*4,o.r*3);c.restore();c.clip();msPut(c,msLw(o.f),0,0,o.r*2,o.a,0,0);c.globalCompositeOperation='source-atop';c.rotate(ang);c.translate(0,o.off||0);c.fillStyle=TCH_C[o.f][1];c.strokeStyle=INK;c.lineWidth=Math.max(2,o.r*.05);c.beginPath();c.ellipse(0,0,o.r*.92,o.r*.3,0,0,7);c.fill();c.stroke();c.lineWidth*=1.5;c.beginPath();c.moveTo(-o.r*1.3,0);c.lineTo(o.r*1.3,0);c.stroke();return cv}
 // both halves fly in an arc to the basket
 function halves(o,ang,k=1){[-1,1].forEach(s=>{const T=.75+Math.random()*.2,g=S.H*1.9,x=o.x-Math.sin(ang)*s*u*.3,y=o.y+Math.cos(ang)*s*u*.3,tx=bx()+s*u*.35,ty=by()-u*.25;bits.push({cv:piece(o,ang,s),x,y,r:o.r,g,left:T,T,vx:(tx-x)/T,vy:(ty-y)/T-g*T/2,a:0,va:s*(3+Math.random()*4),k})});S.burst(o.x,o.y,9,TCH_C[o.f],.35)}
 // two parts that are lost fall beside; a whole thing thrown to the basket; one that falls into it
 const lose=(o,ang)=>[-1,1].forEach(s=>bits.push({cv:piece(o,ang,s),x:o.x-Math.sin(ang)*s*u*.3,y:o.y+Math.cos(ang)*s*u*.3,r:o.r,g:S.H*1.5,left:2,T:2,vx:-Math.sin(ang)*s*u*3,vy:-S.H*.25,a:0,va:s*2,lost:1}));
 const whole=(f,z)=>{const n=Math.ceil(z*2.6*S.R),cv=document.createElement('canvas');cv.width=cv.height=n;const c=cv.getContext('2d');c.translate(n/2,n/2);c.scale(S.R,S.R);msPut(c,msLw(f),0,0,z*2,0,0,0);return cv};
 const toss=(f,x,y)=>{const T=.7+Math.random()*.25,g=S.H*1.9;bits.push({cv:whole(f,u*.6),x,y,r:u*.6,g,left:T,T,vx:(bx()-x)/T,vy:(by()-u*.25-y)/T-g*T/2,a:0,va:4,k:2})};
 function hurt(x,y,t){if(safe>0||mode!=='play')return;safe=.6;lives--;hud();S.jolt(.8);warn=1;sfxAt('fx2/bonk',.6);S.pill(t,x,y,'#475569',1.2);S.burst(x,y,12,['#FDE047','#fff','#9CA3AF'],.5);if(lives<=0)fail(tt('Plus de cœurs !'))}
 function inBasket(b){hop=1;full=Math.min(1,full+.38*(b.k||1)/L.goal);best=Math.max(best,full);pile.push({cv:b.cv,x:(Math.random()-.5)*u*1.1,a:b.a,r:b.r});if(pile.length>9)pile.shift();sfxAt('fx2/paille',.4,0,.9+Math.random()*.3);hud();if(full>=1&&mode==='play')win();else if(mode==='play'&&places.length>1){const q=Math.min(places.length-1,Math.floor((full-.25)/.75*places.length));if(q>leg)travel(q)}}
 // the last level goes round the world: the place changes each time the basket has filled a bit more
 function travel(q){leg=q;P=places[q];flash=1;F=[];wait=1;bits=bits.filter(b=>!b.lost);play();S.shout(crie(tc(P.n0)),1300);sfxAt('fx2/tourbillon',.5)}
 function clong(o,dx,dy){safe=.5;lives--;hud();S.jolt(.9);warn=1;o.vy=-S.H*.5;o.vx=(dx>0?1:-1)*S.W*.3;o.hit=1;sfxAt('fx2/bonk',.6);sfxAt('fx2/tintement',.3);S.pill(tt('Clong !'),o.x,o.y-u*.6,'#475569',1.3);S.burst(o.x,o.y,12,['#FDE047','#fff','#9CA3AF'],.5);if(lives<=0)fail(tt('Trop de cailloux !'))}
 const again=()=>{S.stop();if(host.isConnected)tchPlay(cat,host)};
 function fail(t){if(mode==='end')return;mode='end';S.shout(t,1800);sfxAt('fx2/siffle-bas',.6);S.later(()=>{S.stop();miniEnd('tchac',score,()=>tchPlay(cat),chopped(),false)},2000)}
 function win(){mode='party';if(demo){F=[];S.burst(S.W/2,S.H*.4,40,MS_PARTY,.6);S.later(again,2400);return}score+=lives*50;S.shout(tt('Panier plein !'),2200);sfx('open');F.forEach(o=>S.burst(o.x,o.y,8,MS_PARTY,.4));F=[];for(let i=0;i<10;i++)S.later(()=>{hop=1;S.burst(S.W*Math.random(),S.H*(.1+.5*Math.random()),26,MS_PARTY,.9);sfxAt('fx/popper',.35,0,.8+Math.random()*.5)},i*240);S.later(()=>{S.stop();miniEnd('tchac',score,()=>tchPlay(cat),chopped(),true)},3000)}
 function step(dt){const{W,H}=S,sp=L.sp;safe=Math.max(0,safe-dt);warn=Math.max(0,warn-dt*2);hop=Math.max(0,hop-dt*4);flash=Math.max(0,flash-dt*1.6);trail=trail.filter(p=>S.T-p.t<.2);turn+=dt*(.55+wave*.006)*(Math.sin(S.T*.35)>-.4?1:-1);
  bits.slice().forEach(b=>{b.vy+=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;b.left-=dt;if(b.left<=0){bits.splice(bits.indexOf(b),1);if(mode!=='end'&&!b.lost)inBasket(b)}});
  if(J&&mode!=='ready')J.step(dt);
  F.forEach(o=>{if(o.wait>0){o.wait-=dt;return}o.age+=dt;o.a+=o.va*dt;if(o.hit){o.vy+=H*1.4*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;return}
   switch(P.way){
   case'fall':o.vy+=H*.3*sp*dt;o.x+=(o.vx+Math.sin(S.T*3+o.sw)*u*.5)*dt;o.y+=o.vy*dt;break;
   case'roll':{o.vy+=H*1.5*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;const g=snow(o.x)-o.r*.8;if(o.y>g&&o.vy>0){o.y=g;o.vy=-H*(.3+Math.random()*.22);S.burst(o.x,g+o.r*.8,5,['#fff','#DCEEFB'],.2);sfxAt('fx/snowhit',.18,0,.9+Math.random()*.4)}break}
   case'swim':o.x+=o.vx*dt;o.y=o.y0+Math.sin(o.x/W*9+(o.mate?0:0))*u*.9;break;
   case'hop':{o.vy+=H*1.35*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;const g=sand()-o.r*.8;if(o.y>g&&o.vy>0){o.y=g;o.vy=-H*(o.bad?.72:.78+Math.sin(o.sw)*.08);S.burst(o.x,g+o.r*.8,5,['#F3D9A8','#E7C27F'],.2);sfxAt('fx2/coussin',.15,0,1.2)}break}
   case'dash':o.x+=o.vx*dt;o.y+=Math.sin(S.T*5+o.sw)*u*.25*dt;break;
   case'wheel':{const h=hub(),g=turn+o.seat*6.283/9;o.x=h.x+Math.cos(g)*h.r;o.y=h.y+Math.sin(g)*h.r;o.a=Math.sin(S.T*3+o.sw)*.12;o.life-=dt;if(o.life<=0){o.hit=1;o.vx=0;o.vy=0}break}
   case'drift':o.x+=o.vx*dt;o.y+=o.vy*dt;o.life-=dt;if(o.life>0){if(o.x<u&&o.vx<0||o.x>W-u&&o.vx>0)o.vx*=-1;if(o.y<u*1.9&&o.vy<0||o.y>H*.72&&o.vy>0)o.vy*=-1}break;
   default:o.vy+=H*.42*dt;o.x+=o.vx*dt;o.y+=o.vy*dt}});
  F=F.filter(o=>o.y<H+u*1.6&&o.y>-H&&o.x<W+u*2.6&&o.x>-u*3||o.wait>0||o.x===-999);
  if(mode!=='play')return;if(demo)finger(dt);idle+=dt;if(cut||idle>9)full-=dt*L.dr*(1+wave*.03);hud();if(full<=0)return fail(tt('Panier vide !'));if(J)return;wait-=dt;if(!F.some(o=>!o.bad)&&wait>.5&&wave)wait=.5;if(wait<=0)next()}
 // the finger of the poster: goes to the next thing, then through it
 function finger(dt){if(J)return fingerJ(dt);if(aim&&!F.includes(aim)&&hand.t<=0)aim=null;if(!aim){aim=F.find(o=>!o.bad&&o.wait<=0&&o.y>H0()*.12);hand.t=0;if(!aim)return}
  const A=-.3,at=k=>({x:aim.x+Math.cos(A)*u*1.8*k,y:aim.y+Math.sin(A)*u*1.8*k});
  if(hand.t<=0){const p=at(-1),d=Math.min(1,dt*9);hand.x+=(p.x-hand.x)*d;hand.y+=(p.y-hand.y)*d;if(aim.y>H0()*.3&&Math.hypot(p.x-hand.x,p.y-hand.y)<u*.5){hand.t=.01;stroke++;trail=[]}return}
  hand.t+=dt*3.2;const a={x:hand.x,y:hand.y},p=at(Math.min(1,hand.t)*2-1);hand.x=p.x;hand.y=p.y;trail.push({...p,t:S.T});slash(a,p);if(hand.t>=1){hand.t=0;aim=null}}
 // the same finger in the other ways to play: it waits beside, then follows the stroke of a good player
 function fingerJ(dt){if(plan){const q=plan[0],d=Math.hypot(q.x-hand.x,q.y-hand.y),v=dt*S.W*(hand.t>0?1.5:3),k=Math.min(1,v/(d||1)),a={x:hand.x,y:hand.y};hand.x+=(q.x-hand.x)*k;hand.y+=(q.y-hand.y)*k;if(hand.t>0){trail.push({x:hand.x,y:hand.y,t:S.T});J.slash(a,{x:hand.x,y:hand.y})}if(k>=1){plan.shift();if(!(hand.t>0)){hand.t=1;trail=[];if(J.down)J.down(q)}if(!plan.length){plan=null;hand.t=0;idle=0;if(J.up)J.up(q)}}return}
  plan=J.aim();if(plan)return;const r=J.rest();if(r){const d=Math.min(1,dt*6);hand.x+=(r.x-hand.x)*d;hand.y+=(r.y-hand.y)*d}}
 const H0=()=>S.H;
 function basket(c){const x=bx(),y=by(),k=Math.sin(hop*3.14)*.08,h=u*2.1;c.save();c.translate(x,y+u*.85);c.scale(1+k,1-k);c.save();c.beginPath();c.rect(-u*2,-h*1.2,u*4,h*.72);c.clip();msPut(c,BASK,0,0,h);c.restore();pile.forEach((q,i)=>{c.save();c.translate(q.x,-h*.56-(i%3)*u*.12);c.rotate(q.a);const n=q.r*1.7;c.drawImage(q.cv,-n/2,-n/2,n,n);c.restore()});c.beginPath();c.rect(-u*2,-h*.52,u*4,h*.6);c.clip();msPut(c,BASK,0,0,h);c.restore()}
 // dashes and a finger along the stroke to make, the first times
 const hint=(c,P)=>{const k=(S.T%1.1)/1.1*(P.length-1)*1.15,i=Math.min(P.length-2,Math.floor(k)),f=Math.min(1,k-i),x=P[i].x+(P[i+1].x-P[i].x)*f,y=P[i].y+(P[i+1].y-P[i].y)*f;c.lineCap=c.lineJoin='round';[[12,INK],[7,'#fff']].forEach(([w,q])=>{c.strokeStyle=q;c.lineWidth=w;c.setLineDash([4,18]);c.beginPath();P.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke()});c.setLineDash([]);msHand(c,x,y,u*.8,1)};
 const ring=(c,o)=>{c.strokeStyle='#E5484D';c.lineWidth=5;c.setLineDash([12,9]);c.lineDashOffset=-S.T*40;c.beginPath();c.arc(o.x,o.y,o.r*1.28,0,7);c.stroke();c.setLineDash([])};
 function draw(c){const{W,H,T}=S;if(demo)c.clearRect(-20,-20,W+40,H+40);else msCover(c,msPic(P.bg),W,H,P.dy,P.dx??.5);
  if(P.way==='wheel'){const h=hub();c.lineCap='round';[[u*.2,INK],[u*.12,'#FFD9EC']].forEach(([w,q])=>{c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.arc(h.x,h.y,h.r,0,7);for(let i=0;i<9;i++){const g=turn+i*6.283/9;c.moveTo(h.x,h.y);c.lineTo(h.x+Math.cos(g)*h.r,h.y+Math.sin(g)*h.r)}c.stroke()});msShape(c,()=>{c.beginPath();c.arc(h.x,h.y,u*.42,0,7)},u*.42,'#F472B6','#DB568D',4)}
  if(P.way==='roll'){const line=()=>{c.beginPath();c.moveTo(-30,snow(-30));for(let x=0;x<=W+40;x+=20)c.lineTo(x,snow(x))};[[.12,.08],[.86,0],[.97,.05]].forEach(([k,d])=>msPut(c,TREE,W*k,snow(W*k)+u*(.25+d),u*1.7));line();c.lineTo(W+40,H+30);c.lineTo(-30,H+30);c.closePath();c.fillStyle='#F7FBFF';c.fill();c.save();c.clip();c.translate(0,u*.9);line();c.lineTo(W+40,H+30);c.lineTo(-30,H+30);c.closePath();c.fillStyle='#DCEBFA';c.fill();c.restore();line();c.strokeStyle=INK;c.lineWidth=Math.max(3,u*.045);c.stroke()}
  if(J&&J.back)J.back(c);basket(c);if(J)J.front(c);
  F.forEach(o=>{if(o.wait>0)return;if(o.hot&&P.way==='erupt'&&o.bad){c.fillStyle='rgba(249,115,22,.45)';c.beginPath();c.arc(o.x,o.y,o.r*1.2,0,7);c.fill()}const z=demo?Math.max(.01,Math.min(1,o.age*4,(H-o.y)/u)):1;msPut(c,o.bad?ROCK:msLw(o.f),o.x,o.y,o.r*2*z,o.a,0,0);if(z<1)return;if(o.hp>1){c.strokeStyle='#fff';c.lineWidth=6;[-1,1].forEach(q=>{c.beginPath();c.arc(o.x,o.y,o.r*1.2,q>0?-.9:2.24,q>0?.9:4.04);c.stroke()})}if(o.crack!=null){c.save();c.translate(o.x,o.y);c.rotate(o.crack);c.lineJoin='round';[[9,INK],[4,'#fff']].forEach(([w,q])=>{c.strokeStyle=q;c.lineWidth=w;c.beginPath();c.moveTo(-o.r*.7,0);[-.35,0,.35,.7].forEach((x,i)=>c.lineTo(o.r*x,(i%2?1:-1)*o.r*.13));c.stroke()});c.restore()}if(o.bad)ring(c,o)});
  bits.forEach(b=>{c.save();c.translate(b.x,b.y);c.rotate(b.a);const n=b.r*2.6*(.72+.28*b.left/b.T);c.drawImage(b.cv,-n/2,-n/2,n,n);c.restore()});
  if(trail.length>1){c.lineCap=c.lineJoin='round';[[.34,INK],[.25,'#FDBA2D'],[.1,'#FFF6D0']].forEach(([w,s])=>{c.strokeStyle=s;for(let i=1;i<trail.length;i++){const k=1-(T-trail[i].t)/.2;c.lineWidth=Math.max(1,u*w*k);c.beginPath();c.moveTo(trail[i-1].x,trail[i-1].y);c.lineTo(trail[i].x,trail[i].y);c.stroke()}})}
  if(warn){c.fillStyle=`rgba(71,85,105,${warn*.3})`;c.fillRect(-20,-20,W+40,H+40)}
  if(demo){if(mode==='play')msHand(c,hand.x,hand.y+u*.3,u*.9,hand.t>0)}else if(J&&mode==='play'&&on==null&&idle<99&&J.spot())hint(c,J.spot());else if(mode==='play'&&!cut&&F.length&&on==null){const o=F.find(q=>!q.bad&&q.wait<=0&&q.y>0&&q.x>0&&q.x<W);if(o){const k=(T%.7)/.7;c.strokeStyle='#fff';c.lineWidth=8;c.lineCap='round';c.setLineDash([4,16]);const A=-.27,X=Math.cos(A)*u*1.9,Y=Math.sin(A)*u*1.9;c.beginPath();c.moveTo(o.x-X,o.y-Y);c.lineTo(o.x+X,o.y+Y);c.stroke();c.setLineDash([]);msHand(c,o.x+(k*2-1)*X,o.y+(k*2-1)*Y,u*.8,1)}}
  if(flash){c.fillStyle=`rgba(255,255,255,${flash})`;c.fillRect(-20,-20,W+40,H+40)}}
 // what the other ways to play see of the game
 const A={S,INK,ROCK,demo,P:()=>P,u:()=>u,bx,by,halves,lose,toss,hurt,ring,sfx:sfxAt,h:()=>L.trip?.7:demo?0:Math.min(1,(best-.25)/.7),live:()=>mode==='play',top:()=>demo?u*.45:Math.max(96,u*1.15),
  bxAt:t=>P.ride?S.W/2+Math.sin(rp+rw*t)*S.W*.3:S.W/2,ride(dt,w){rw=w;rp+=w*dt;bo=Math.sin(rp)*S.W*.3},shake:()=>{hop=1},note:k=>{if(!demo)msNote(k)},
  chop(n=1){cut+=n;score+=10*n;idle=0;S.pills.length=0},
  got(f,x,y,k){const g=whole(f,u*.7);inBasket({cv:g,a:Math.random()*2-1,r:u*.7,k:k>1?3:2});if(k>1){S.burst(x,y,12,MS_PARTY,.4);S.pill(tt('En plein dedans !'),x,y-u,'#1E7D43',1);A.note(6)}else{S.pill(tt('Hop !'),x,y-u,'#1E7D43',.9);A.note(3)}}};
 const play=()=>{bo=0;plan=null;J=TCH_JEUX[P.way]?TCH_JEUX[P.way](A):null};play();
 S.start();S.shout(crie(tc(places[0].n0)),1300);S.later(()=>{mode='play'},800);
 window[demo?'_miniDemo':'_tch']={S,L,down(){stroke++},P:()=>P,state:()=>({mode,full:+full.toFixed(2),lives,cut,wave,T:S.T}),F:()=>F,slash,J:()=>J,u:()=>u}}
