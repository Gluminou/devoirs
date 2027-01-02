/* ---------- « Les Bouboules » (JEU-221, Glums' review of the mini-games, 2 January 2027): four ways to play, eleven levels ---------- */
/* The jar (51) was good, but its eleven levels had one place and one gesture. Same aim everywhere: make the number at the top,
   which changes during the game. Three hearts, no clock, a place per level. k =
   jar     51-bouboules.js. lean: the jar rocks.
   link    the Bouboules rise from the floor, without a stop: draw a line between neighbours that make the number, as many as she
           wants, at every level (Glums, 2 January, twice). Four or more blow up all around the last one (and the first one, from five). Those of a wrong line sleep a while; a heart is lost when
           they reach the top. max: small numbers only, so the lines get long by themselves; ice: some are frozen until a friend bursts beside them.
   train   they roll towards the tunnel: touch the one that goes with yours. Each success pulls the train back, and two who meet
           and make the number burst too; a wrong one gets in the train. two: two trains; rush: they hurry now and then.
   bubs    bubbles rise towards the thorns: slide one onto her friend. duo: some hold two Bouboules; wind: gusts.
   heat: good answers in a row make everything a little quicker, a mistake slows it down.
   After a lost game the level comes back a little easier (boubEase). demo: the game plays by itself on its poster. */
const BOUB_P=[
 {n0:/*i18n*/'Le bocal',bg:'decor/maths-0',k:'jar',d:3,pour:5.5,sulk:7,ami:.78,miss:3},
 {n0:/*i18n*/'La forêt',bg:'decor/maths-1',k:'link',T:[6,7,8,10],per:5,rise:13.5},
 {n0:/*i18n*/'Sous la mer',bg:'decor/geo-1',k:'bubs',T:[8,9,10,12],per:5,up:22,gap:2.6},
 {n0:/*i18n*/'Le petit train',bg:'decor/lecture-2',k:'train',T:[7,8,9,10],per:5,v:.68},
 {n0:/*i18n*/'Le laboratoire',bg:'decor/science-3',k:'jar',d:7,pour:5.8,sulk:6,ami:.68,miss:2},
 {n0:/*i18n*/'La grotte',bg:'decor/histoire-0',k:'link',max:6,T:[11,13,15,16],per:5,rise:11.5},
 {n0:/*i18n*/'Dans les nuages',bg:'decor/lecture-3',k:'bubs',T:[10,11,12,14],per:5,up:19,gap:2.5,duo:1,wind:1,say:/*i18n*/'Glisse une bulle sur son amie ! Attention, certaines cachent deux Bouboules !'},
 {n0:/*i18n*/'Les deux trains',bg:'decor/geo-3',k:'train',two:1,rush:1,T:[10,11,12,13],per:5,v:.39,say:/*i18n*/'Deux trains arrivent ! Ne laisse aucun des deux entrer dans le tunnel !'},
 {n0:/*i18n*/'Sur le bateau',bg:'decor/geo-0',k:'jar',d:9,lean:1,pour:8,sulk:4,ami:.75,miss:2,say:/*i18n*/'Le bocal se balance ! Fais le nombre du haut avec deux Bouboules !'},
 {n0:/*i18n*/'La montagne gelée',bg:'decor/geo-2',k:'link',ice:1,T:[12,14,15,18],per:5,rise:10.5,say:/*i18n*/'Relie les Bouboules qui font le nombre du haut ! Fais éclater leurs voisines pour libérer celles qui sont gelées !'},
 {n0:/*i18n*/'La grande parade',say:/*i18n*/'C’est la grande parade ! Gagne les quatre jeux à la suite !',trip:[{bg:'decor/histoire-0',k:'link',max:7,ice:1,T:[14,17],per:4,rise:11},{bg:'decor/lecture-3',k:'bubs',T:[12,15],per:4,up:16,gap:2.2,duo:1,wind:1},{bg:'decor/geo-3',k:'train',two:1,rush:1,T:[12,15],per:4,v:.46},{bg:'decor/dictee-1',k:'jar',d:10,goal:10,pour:7.4,lean:1,sulk:4,ami:.75,miss:2}]}];
const BOUB_RULE={jar:()=>boubRule(),link:()=>tt('Relie des Bouboules qui se touchent ! Ensemble, elles font le nombre du haut. Vite, elles montent !'),train:()=>tt('Touche celle qui va avec ta Bouboule ! Ensemble, elles font le nombre du haut. Vite, le train avance !'),bubs:()=>tt('Glisse une bulle sur son amie ! Ensemble, elles font le nombre du haut. Attention aux piquants !')};
const boubSayL=l=>BOUB_P[l].say?tc(BOUB_P[l].say):BOUB_RULE[BOUB_P[l].k]();
function boubRules(){return[...new Set(BOUB_P.map((P,l)=>boubSayL(l)))]}
const BOUB_COL=[['#F472B6','#D94F97'],['#F97316','#D65A08'],['#FDE047','#E9BE1B'],['#22C55E','#17A04A'],['#38BDF8','#1B98D6'],['#A78BFA','#8464E0'],['#E5484D','#C2313A'],['#86EFAC','#58CC84'],['#F2A900','#CC8A00']];
/* the pace of all the ways to play (Glums, 2 January, of the second trial: « un poil moins rapide sur tous les jeux bouboules ») */
const BOUB_PACE=.85;
const boubEase={},boubFirst=l=>BOUB_P[l].trip?BOUB_P[l].trip[0]:BOUB_P[l],boubN=P=>P.k==='jar'?P.goal||boubGoal(P.d):P.T.length*P.per;
// a Bouboule of these games: her body and her number drawn once per size, her eyes each time
const boubSkin={};
function boubBall(c,n,r,R,{lx=0,ly=0,mood='',q=0}={}){const f=BOUB_COL[(n-1)%BOUB_COL.length],lw=Math.max(2,r*.075),z=r*1.4,id=n+' '+Math.round(r*R),K=boubSkin[id]||(boubSkin[id]={});c.save();if(q)c.scale(1+q,1-q);
 c.drawImage(msKeep(K,'x',z*2,z*2,R,x=>{x.translate(z,z);msShape(x,()=>{x.beginPath();x.arc(0,0,r*.95,0,7)},r,f[0],f[1],lw);x.font=`700 ${r*(n>9?.92:1.12)}px Fredoka,Nunito,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle=MS_INK;x.lineWidth=r*.2;x.strokeText(n,0,r*.3);x.fillStyle='#fff';x.fillText(n,0,r*.3)}),-z,-z,z*2,z*2);
 [-1,1].forEach(s=>msEye(c,s*r*.3,-r*.44,r*.19,lx,ly,mood,lw*.75));c.restore()}
function miniBouboules(cat){const lv=miniLv('bouboules'),P=BOUB_P[lv],Q=boubFirst(lv),n=P.trip?P.trip.length:boubN(P);
 miniAffiche('bouboules',{say:boubSayL(lv),decor:Q.bg.replace('decor/',''),hero:'',but:P.trip?tt('{n} jeux',{n}):P.k==='link'?tt('{n} lignes',{n}):tt('{n} paires',{n}),pic:'<span class="afduo"><i></i><i></i></span>',start:()=>{msSounds(BOUB_SONS);boubStart(cat)},live:()=>boubStart(cat,view().querySelector('.afhero'))})}
function boubStart(cat,host){const lv=miniLv('bouboules'),P=boubFirst(lv);return P.k==='jar'?boubPlay(cat,host,{P,won:()=>{boubEase[lv]=0},lost:()=>{boubEase[lv]=(boubEase[lv]||0)+1}}):boubJeux(cat,host)}
function boubJeux(cat,host){
 const demo=!!host,lv=miniLv('bouboules'),TRIP=BOUB_P[lv].trip&&!demo?BOUB_P[lv].trip:[boubFirst(lv)],ease=demo?0:Math.min(2,boubEase[lv]||0),sfxAt=demo?()=>true:window.sfxAt,sfx=demo?()=>{}:window.sfx,HEART=3,HOT=demo?1:1.8-.25*ease,total=TRIP.reduce((a,p)=>a+boubN(p),0);
 let P=TRIP[0],leg=0,M=null,lives=HEART,done=0,score=0,mode='wait',u=60,TG=P.T[0],rd=0,pairs=0,combo=0,comboT=0,best=0,heat=1,finger=null,auto=0,shade=0,wow=0;TRIP.forEach(p=>msPic(`art/${p.bg}.webp`));
 const face=()=>`${TG<=10?`<span class="bbten">${'<i></i>'.repeat(TG)}</span>`:''}<b>${TG}</b>`;
 const S=miniStage({cls:'bb bj',host,onQuit:()=>{hush();miniBouboules(cat)},size(){u=Math.min(S.W,S.H)/10;M&&M.size()},step,draw,down:p=>{if(mode==='play'&&M.down)M.down(p)},move:p=>{if(mode==='play'&&M.move)M.move(p)},up:(p,no)=>{if(M&&M.up)M.up(p,no)},
  hud:`<button class="msquit" type="button" aria-label="${esc(tt('Quitter le jeu'))}">✕</button><div class="bbcard">${face()}</div><div class="bbline"><span class="bbbar"><i></i></span><span class="bblives">${'<img src="art/bord/lw/2764.webp" alt="">'.repeat(HEART)}</span></div>`});
 const hud=()=>{S.q('.bbbar i').style.width=done/total*100+'%';S.el.querySelectorAll('.bblives img').forEach((h,i)=>h.classList.toggle('off',i>=lives))};
 const top=()=>demo&&S.H<=235?u*.3:S.q('.mshud').getBoundingClientRect().bottom-S.el.getBoundingClientRect().top+u*.12;
 const wait=(f,ms)=>S.later(()=>{if(mode!=='end')f()},ms),col=n=>BOUB_COL[(n-1)%BOUB_COL.length][0],V=()=>BOUB_PACE*(1-.16*ease);
 // some Bouboules burst together: what they make is written where they were
 function good(L,x,y){comboT=3.2;combo++;best=Math.max(best,combo);heat=Math.min(HOT,heat+.05);score+=10+Math.min(combo-1,6)*3;sfxAt('fx2/gros-pop',.7,0,.9+Math.min(combo,8)*.1)||sfx('pop');sfxAt('fx/xylo',.5,60,Math.pow(2,[0,2,4,5,7,9,11,12][Math.min(combo-1,7)]/12));
  S.burst(x,y,demo?12:26,[...L.map(col),'#FDE047'],demo?.4:.8);S.ring(x,y,u*1.7);S.jolt(.2);S.pill(L.join(' + ')+' = '+TG,x,y-u*.5,'#1E7D43',demo?1:1.3);if(demo){pairs++;return}
  if(combo>=3){S.shout(combo>=6?tt('INCROYABLE !'):combo>=4?tt('Super combo !'):tt('Combo !'),900);sfxAt('neuf/youpi',.4,100,1+combo*.04)}
  done++;pairs++;hud();if(mode!=='play')return;if(pairs>=boubN(P))next();else if(pairs%P.per===0){rd++;wait(change,650);mode='turn'}}
 function oops(x,y,t=tt('Pas celle-là !')){if(demo)return;combo=0;heat=Math.max(1,heat-.12);sfxAt('ko',.3)||sfx('ko');S.jolt(.3);S.pill(t,x,y,'#C2410C',1.1)}
 function bad(x,y,t){if(demo)return;combo=0;heat=Math.max(1,heat-.3);lives--;hud();S.jolt(.9);sfxAt('fx2/ressort',.5,0,.7);S.pill(t,x,y,'#C81E1E',1.4);if(lives<=0){mode='end';boubEase[lv]=(boubEase[lv]||0)+1;S.later(()=>{S.shout(tt('Presque !'),1500);sfxAt('fx2/souffle',.6)},500);S.later(()=>over(false),2300)}}
 const over=won=>{S.stop();miniEnd('bouboules',score+(won?lives*20:0),()=>boubStart(cat),`${done} / ${total}`+(best>1?' · '+tt('meilleur combo : {n}',{n:best}):''),won)};
 // the number changes: the card turns over, the narrator says it, those too big for it leave
 function card(){const c=S.q('.bbcard');c.innerHTML=face();if(demo)return;c.animate([{transform:'rotateX(90deg) scale(1)'},{transform:'rotateX(0) scale(1.9) translateY(18%)',offset:.3},{transform:'scale(1.75) translateY(18%)',offset:.75},{transform:'scale(1)'}],{duration:1300,easing:'ease-out'});S.later(()=>boubSay(TG),350)}
 function change(){TG=P.T[rd];wow=1;mode='play';card();S.shout(tt('Maintenant, {n} !',{n:TG}),1300);M.change()}
 function next(){leg++;mode='wait';if(leg<TRIP.length){sfxAt('neuf/youpi',.5);S.later(()=>S.shout(tt('Jeu suivant !'),1100),500);S.later(()=>{shade=.01},900);S.later(()=>{P=TRIP[leg];if(P.k==='jar'){S.stop();return boubPlay(cat,null,{P,lives,before:done,all:total,score,won:()=>{boubEase[lv]=0},lost:()=>{boubEase[lv]=(boubEase[lv]||0)+1}})}rd=pairs=0;TG=P.T[0];open()},1550);return}
  mode='end';boubEase[lv]=0;if(M.party)M.party();S.shout(tt('Bravo !'),2200);sfx('open');for(let i=0;i<9;i++)S.later(()=>{S.burst(S.W*Math.random(),S.H*(.1+.6*Math.random()),28,MS_PARTY,.9);sfxAt('fx/popper',.35,0,.8+Math.random()*.5)},i*220);S.later(()=>over(true),2700)}
 function open(){M=JEUX[P.k]();M.size();mode='play';card()}
 const JEUX={
 // ---------- draw a line
 link(){let cols=8,rows=6,s=80,x0=0,fl=0,tp=0,G=[],k=0,v=1,path=[],at=null,shake=0,fall=[],F=null,age=0;const big=()=>Math.min(TG-1,P.max||9);
  const num=()=>1+Math.floor(Math.pow(Math.random(),1.15)*big()),mk=n=>({n,y:null,t:0,sq:0,ice:0,nap:0});
  const px=c=>x0+(c+.5)*s,py=i=>fl-(i+k-.5)*s;/* the row 0 is still under the floor */
  // the row to come always brings an answer of its own
  function row(){const LO=Math.max(2,Math.ceil(TG/big()))+(Math.random()<.4?1:0),L=Array.from({length:cols},()=>mk(num())),i=rnd(0,cols-LO);let left=TG;for(let j=0;j<LO;j++){const n=j===LO-1?left:rnd(Math.max(1,left-big()*(LO-1-j)),Math.min(big(),left-(LO-1-j)));L[i+j].n=n;left-=n}if(P.ice)L.forEach((b,j)=>{if((j<i||j>=i+LO)&&Math.random()<.22)b.ice=1});return L}
  function add(){const L=row();G.forEach((g,c)=>g.unshift(L[c]))}
  const near=(a,b)=>a.c!==b.c||a.i!==b.i?Math.abs(a.c-b.c)<2&&Math.abs(a.i-b.i)<2:false,ball=q=>G[q.c]&&G[q.c][q.i],ok=q=>q.i>0&&ball(q)&&!ball(q).ice&&!ball(q).nap&&!ball(q).go;
  function all(){const o=[];G.forEach((g,c)=>g.forEach((b,i)=>{const q={c,i};if(ok(q))o.push(q)}));return o}
  function sol(){const A=shuffle(all()),go=(p,left)=>{if(!left)return p.length>1?p:null;if(p.length>=4||left<=0)return null;for(const q of A)if(near(q,p[p.length-1])&&!p.some(o=>o.c===q.c&&o.i===q.i)){const r=go([...p,q],left-ball(q).n);if(r)return r}return null};for(const q of A){const r=go([q],TG-ball(q).n);if(r)return r}return null}
  const find=p=>{let o=null,d=s*(path.length?.44:.58);all().forEach(q=>{const e=Math.hypot(px(q.c)-p.x,py(q.i)-p.y);if(e<d){d=e;o=q}});return o};
  function reach(p){const q=find(p);if(!q)return;const i=path.findIndex(o=>o.c===q.c&&o.i===q.i),n=path.length;if(i>=0){if(i===n-2)path.pop();return}if(!near(q,path[n-1]))return;path.push(q);sfxAt('fx2/plop3',.4,0,.9+Math.min(path.length,8)*.14);ball(q).sq=1}
  function end(){const L=path.map(ball),Q=path;path=[];at=null;if(L.length<2||L.some(b=>!b))return;const sum=L.reduce((a,b)=>a+b.n,0),x=Q.reduce((a,q)=>a+px(q.c),0)/Q.length,y=Q.reduce((a,q)=>a+py(q.i),0)/Q.length;
   if(sum===TG){L.forEach(b=>b.go=1);Q.forEach(q=>[[0,1],[1,0],[0,-1],[-1,0]].forEach(([a,b])=>{const o=ball({c:q.c+a,i:q.i+b});if(o&&o.ice&&q.i+b>0){o.ice=0;S.burst(px(q.c+a),py(q.i+b),10,['#BAE6FD','#fff'],.4);sfxAt('fx/xylo',.3,0,2)}}));if(L.length>3){const Z=L.length>4?[Q[0],Q[Q.length-1]]:[Q[Q.length-1]];Z.forEach(q=>S.ring(px(q.c),py(q.i),s*1.9,'#FDE047'));Z.forEach(q=>G.forEach((g,c)=>g.forEach((o,i)=>{if(i>0&&!o.go&&Math.abs(c-q.c)<2&&Math.abs(i-q.i)<2){o.go=1;S.burst(px(c),py(i),8,[col(o.n),'#fff'],.5)}})));S.jolt(.6);sfxAt('fx/popper',.5)}G=G.map(g=>g.filter(b=>!b.go));good(L.map(b=>b.n),x,y)}
   else{L.forEach(b=>{b.sh=.6;b.nap=P.nap||5});oops(x,y-s*.5,L.map(b=>b.n).join(' + ')+' = '+sum)}}
  // nobody goes together any more: new ones fall on a low pile, next to a friend (a Bouboule never changes her number: Glums, 2 January)
  function help(){const A=G.map((g,c)=>({c,i:g.length-1})).filter(q=>ok(q)&&ball(q).n<TG).sort((a,b)=>a.i-b.i);if(!A.length)return;const g=G[A[0].c];let left=TG-g[g.length-1].n,y=tp-s;if(g.length-1+Math.ceil(left/big())>rows)return;while(left>0){const m=Math.ceil(left/big()),n=m===1?left:rnd(Math.max(1,left-big()*(m-1)),Math.min(big(),left-m+1)),b=mk(n);b.y=y;b.sq=1;y-=s;g.push(b);left-=n}sfxAt('fx2/plop3',.4,0,.8)}
  function start(){G=Array.from({length:cols},()=>[]);for(let i=0;i<(demo?rows-1:4);i++)add();k=demo?1:.2;if(demo)add()}
  function spill(){const y=tp+s*.5;G=G.map((g,c)=>{const keep=g.slice(0,Math.max(2,Math.ceil(rows*.42)));g.slice(keep.length).forEach((b,j)=>fall.push({n:b.n,x:px(c),y:py(keep.length+j),vx:(Math.random()-.5)*S.W*.7,vy:-S.H*(.5+Math.random()*.6)}));return keep});bad(S.W/2,y+s,tt('Trop haut !'));sfxAt('neuf/atchoum',.5,0,1.2)}
  return{size(){const t=top()+u*.35,A=S.H-t-u*.25;cols=S.W>S.H?8:6;if(G.length&&G.length!==cols){const all=G.flat().filter(Boolean);G=Array.from({length:cols},()=>[]);all.forEach((b,i)=>G[i%cols].push(b))}s=Math.min(S.W*.97/cols,u*1.45,A/(demo?3.6:5.6));rows=Math.max(3,Math.floor(A/s));fl=S.H-u*.25;tp=fl-rows*s;x0=(S.W-cols*s)/2;if(!G.length)start()},
   change(){G.forEach((g,c)=>g.forEach((b,i)=>{if(b.n>big()||b.n>=TG)fall.push({n:b.n,x:px(c),y:py(i),vx:(Math.random()-.5)*S.W,vy:-S.H*(.5+Math.random()*.5)})}));G=G.map(g=>g.filter(b=>b.n<=big()&&b.n<TG));age=.4},
   down(p){path=[];const q=find(p);if(q){path=[q];at=p;ball(q).sq=1;sfxAt('fx2/plop3',.35)}},move(p){if(!path.length)return;const a=at||p,n=Math.ceil(Math.hypot(p.x-a.x,p.y-a.y)/(s*.3))||1;for(let i=1;i<=n;i++)reach({x:a.x+(p.x-a.x)*i/n,y:a.y+(p.y-a.y)*i/n});at=p},up(p,no){if(no){path=[];return}if(mode==='play')end();else path=[]},
   party(){G.forEach((g,c)=>g.forEach((b,i)=>S.later(()=>S.burst(px(c),py(i),8,[col(b.n),'#fff'],.5),(c+i)*60)));S.later(()=>{G=G.map(()=>[])},250)},
   step(dt){const hi=Math.max(...G.map(g=>g.length));fall.forEach(f=>{f.vy+=S.H*2*dt;f.x+=f.vx*dt;f.y+=f.vy*dt});fall=fall.filter(f=>f.y<S.H+s);age-=dt;
    if(!path.length&&age<=0){age=.5;F=mode==='play'?sol():null;if(!F&&mode==='play')help()}
    // they rise all the time, always smoothly: quicker while there are few of them
    if(!demo&&mode==='play'){const to=hi<=3?4:hi<=4?1.8:1;v+=(to-v)*Math.min(1,dt*1.2);k+=dt*v*V()*heat*(1+rd*.1)/P.rise;if(k>=1){k-=1;path=path.map(q=>({c:q.c,i:q.i+1}));add();if(Math.max(...G.map(g=>g.length))-1>rows)spill()}}
    G.forEach((g,c)=>g.forEach((b,i)=>{const y=py(i);b.t+=dt;b.sq=Math.max(0,b.sq-dt*4);b.nap=Math.max(0,b.nap-dt);b.sh=Math.max(0,(b.sh||0)-dt);b.y=b.y==null||b.y>y?y:b.y+Math.min(y-b.y,dt*s*13)}));
    if(demo){if(!F){if(age<.1){G=[];start()}return}auto+=dt;const A=F.map(q=>({x:px(q.c),y:py(q.i)})),f=Math.min(A.length-1,Math.max(0,(auto-.5)*1.3)),i=Math.floor(f),b=A[Math.min(i+1,A.length-1)],p={x:A[i].x+(b.x-A[i].x)*(f-i),y:A[i].y+(b.y-A[i].y)*(f-i)};finger=p;if(auto>.45){if(!path.length)this.down(A[0]);this.move(p)}if(auto>.9+(A.length-1)/1.3){const q=F;this.up(p);auto=0;F=null;age=.7;if(G.some(g=>g.length<rows-1))G.forEach(g=>{while(g.length<rows+1)g.push(mk(num()))})}}},
   pts(){const a=sol();return a&&a.map(q=>[px(q.c),py(q.i)])},/* for the checks */
   ai(){const a=sol();return a&&{k:'link',good:()=>{path=a;end()},bad:()=>{const A=shuffle(all());for(const q of A)for(const r of A)if(near(q,r)&&ball(q).n+ball(r).n!==TG){path=[q,r];return end()}}}},
   draw(c){const T=S.T,hi=Math.max(0,...G.map(g=>g.length))-1,warn=hi>=rows-1;c.save();msBox(c,x0-u*.14,tp-u*.14,cols*s+u*.28,fl-tp+u*.5,u*.3);c.fillStyle='rgba(255,253,246,.5)';c.fill();c.strokeStyle=warn&&Math.sin(T*9)>0?'#E5484D':'rgba(43,30,63,.55)';c.lineWidth=warn?6:3;c.stroke();c.clip();
     if(path.length){c.lineCap=c.lineJoin='round';const A=path.map(q=>[px(q.c),py(q.i)]);if(at)A.push([at.x,at.y]);[[s*.34,'#fff'],[s*.2,'#7C3AED']].forEach(([w,f])=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();A.forEach((a,i)=>c[i?'lineTo':'moveTo'](a[0],a[1]));c.stroke()})}
     G.forEach((g,cc)=>g.forEach((b,i)=>{const on=path.some(q=>q.c===cc&&q.i===i),x=px(cc)+(b.sh?Math.sin(T*50)*6:0);c.save();c.translate(x,b.y==null?py(i):b.y);if(i===0)c.globalAlpha=.55;else if(b.nap)c.globalAlpha=.5;if(on)c.scale(1.1,1.1);boubBall(c,b.n,s*.45,S.R,{mood:b.ice||b.nap||i===0?'sleep':on?'joy':warn&&i>=rows-1?'fear':'',lx:Math.sin(T*.7+cc),ly:-.3,q:b.sq?Math.sin(b.sq*9)*b.sq*.12:0});
      if(b.ice){msBox(c,-s*.46,-s*.46,s*.92,s*.92,s*.16);c.fillStyle='rgba(186,230,253,.62)';c.fill();c.strokeStyle='#fff';c.lineWidth=s*.05;c.stroke();c.strokeStyle='#1B98D6';c.lineWidth=2;c.stroke();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=s*.05;c.lineCap='round';c.beginPath();c.moveTo(-s*.32,-s*.16);c.lineTo(-s*.14,-s*.33);c.moveTo(-s*.32,0);c.lineTo(-s*.25,-s*.07);c.stroke()}c.restore()}));
     c.restore();if(path.length>1&&at){const t=path.map(q=>ball(q).n).join(' + '),h=s*.62;c.font=`700 ${h*.7}px Fredoka,Nunito,sans-serif`;const w=c.measureText(t).width+h*.9,X=S.W/2,Y=tp-u*.02;msBox(c,X-w/2,Y-h/2,w,h,h/2);c.fillStyle='#fff';c.fill();c.strokeStyle=MS_INK;c.lineWidth=3;c.stroke();c.fillStyle='#7C3AED';c.textAlign='center';c.textBaseline='middle';c.fillText(t,X,Y+h*.04)}
     fall.forEach(f=>{c.save();c.translate(f.x,f.y);boubBall(c,f.n,s*.45,S.R,{mood:'fear'});c.restore()})}}},
 // ---------- the train
 train(){let L=[],r=36,gap=74,hand=null,nx=null,hy=0,fly=null,rushT=9,rush=0;const RAIL={},TR=P.two?2:1,mk=n=>({n,d:null,sh:0,t:0});
  // a road: points, its length; where is the one who has rolled d?
  const road=A=>{const s=[0];for(let i=1;i<A.length;i++)s.push(s[i-1]+Math.hypot(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1]));return{A,s,len:s[s.length-1]}},spot=(o,d)=>{const{A,s}=o;if(d<=0)return[A[0][0]+(A[1][0]<A[0][0]?-d:d)*1,A[0][1]];let i=1;while(i<A.length-1&&s[i]<d)i++;const k=Math.min(1,(d-s[i-1])/(s[i]-s[i-1]||1));return[A[i-1][0]+(A[i][0]-A[i-1][0])*k,A[i-1][1]+(A[i][1]-A[i-1][1])*k]};
  const snake=(x1,x2,ys,flip)=>{const o=[],m=x=>flip?x1+x2-x:x;ys.forEach((y,i)=>{const R=i%2===0,a=R?x1:x2,b=R?x2:x1,h=(ys[1]-ys[0])/2||0;if(!i)o.push([m(x1-r*2),y]);if(i<ys.length-1){o.push([m(b+(R?-h:h)),y]);for(let j=1;j<12;j++){const t=j/12*Math.PI;o.push([m(b+(R?-h:h)+Math.sin(t)*h*(R?1:-1)),y+h-Math.cos(t)*h])}o.push([m(b+(R?-h:h)),y+2*h])}else o.push([m(R?x2-r*1.3:x1+r*1.3),y])});return road(o)};
  const top1=()=>1+rnd(0,TG-2);
  function draw1(){const A=L.flatMap(t=>t.C.slice(0,Math.ceil(t.C.length*.75)).filter(b=>b.d>r));return A.length?TG-pick(A).n:top1()}
  function deal(){hand={n:nx&&nx<TG&&L.some(t=>t.C.some(b=>b.d>r&&b.n+nx===TG))?nx:draw1(),t:0};nx=draw1();}
  function fill(t){let g=0;while(t.C.length<80&&(t.D-t.C.length*gap>-gap*2)&&g++<80){const b=mk(top1());b.d=t.D-t.C.length*gap;t.C.push(b)}}
  function burst(t,i,n,L2,x,y){t.C.splice(i,n);t.D-=gap*n*(1-.0);good(L2,x,y)}
  function meet(t,i){if(i<1||i>=t.C.length||mode!=='play')return;const a=t.C[i-1],b=t.C[i];if(a.n+b.n!==TG)return;a.hug=b.hug=1;wait(()=>{const j=t.C.indexOf(a);if(j<0||t.C[j+1]!==b||a.n+b.n!==TG){a.hug=b.hug=0;return}const[x,y]=spot(t.o,(a.d+b.d)/2);burst(t,j,2,[a.n,b.n],x,y);wait(()=>meet(t,j),420)},430)}
  return{get L(){return L},size(){const{W,H}=S,t0=top()+u*.2;r=Math.min(u*.52,W*.055,(H-t0)*.085);gap=r*2.04;hy=H-r*2.1;const b=hy-r*2.7,y1=t0+r*1.25,A=b-r*.9-y1,tall=W<H,x1=W*.02,x2=W*.98,old=L.map(t=>({f:t.D/t.o.len,C:t.C}));
    const roads=TR===2?[snake(x1+r,x2-r,[y1,y1+A*.33]),snake(x1+r,x2-r,[y1+A*.67,y1+A],true)]:[snake(x1+r,x2-r,demo?[y1,y1+A]:tall?[0,1,2,3,4].map(i=>y1+A*i/4):[y1,y1+A/2,y1+A])];
    L=roads.map((o,i)=>old[i]?{o,C:old[i].C,D:old[i].f*o.len,sl:0}:{o,C:[],D:o.len*(demo?.6:TR===2?.4:.42),sl:0});L.forEach(t=>{t.C.forEach((b,i)=>b.d=t.D-i*gap);fill(t)});if(!hand)deal()},
   change(){L.forEach(t=>{t.C.forEach(b=>{if(b.n>=TG){const[x,y]=spot(t.o,b.d);if(b.d>0)S.burst(x,y,8,[col(b.n),'#fff'],.5)}});const n=t.C.length;t.C=t.C.filter(b=>b.n<TG);t.D-=gap*Math.max(2,Math.min(6,n-t.C.length))});nx=null;deal()},
   party(){L.forEach(t=>{t.C.forEach((b,i)=>{const[x,y]=spot(t.o,b.d);S.later(()=>S.burst(x,y,9,[col(b.n),'#fff'],.5),i*40)});t.C=[]})},
   step(dt){if(hand)hand.t+=dt;if(P.rush&&!demo&&mode==='play'){rushT-=dt;if(rushT<0){rush=2.4;rushT=11+Math.random()*5;S.pill(tt('Plus vite !'),S.W/2,top()+u*1.2,'#C2410C',1.2);sfxAt('fx/woosh',.4)}rush=Math.max(0,rush-dt)}
    const gos=fly||mode!=='play'?0:1;L.forEach(t=>{t.D+=dt*gap*P.v*V()*heat*(demo?.6:1)*(1+rd*.1)*(rush>0?2.2:1)*gos*(t.D<t.o.len*.3?2.4:1);fill(t);t.C.forEach((b,i)=>{const w=t.D-i*gap;b.d=b.d==null?w:b.d+Math.max(-dt*gap*9,Math.min(dt*gap*9,w-b.d));b.t+=dt;b.sh=Math.max(0,b.sh-dt)});
     if(t.C[0]&&t.C[0].d>t.o.len&&mode==='play'){const[x,y]=spot(t.o,t.o.len);if(demo)t.D=t.o.len*.5;else{t.C.splice(0,4);t.D=Math.min(t.D-gap*4,t.o.len*.5);bad(x+(x>S.W/2?-u*2:u*2),y-r,tt('Dans le tunnel !'));if(hand&&!L.some(t=>t.C.some(b=>b.n+hand.n===TG)))deal()}}});
    if(fly){fly.t+=dt/.2;if(fly.t>=1){const f=fly,t=f.tr,i=t.C.indexOf(f.b);fly=null;if(i<0||mode!=='play'){if(!hand)deal();return}const[x,y]=spot(t.o,f.b.d);
      if(f.b.n+f.n===TG){burst(t,i,1,[f.n,f.b.n],x,y);wait(()=>meet(t,i),420)}else{const b=mk(f.n);b.d=f.b.d;t.C.splice(i+1,0,b);t.D+=gap;f.b.sh=b.sh=.6;oops(x,y-r,`${f.n} + ${f.b.n} = ${f.n+f.b.n}`)}if(mode!=='end')deal()}}
    else if(mode==='play'&&hand&&hand.t>.4&&!L.some(t=>t.C.some(b=>b.d>-gap&&b.n+hand.n===TG)))deal();
    if(demo&&hand&&!fly){const b=L[0].C.find(b=>b.n+hand.n===TG&&b.d>gap);auto+=dt;if(b){const[x,y]=spot(L[0].o,b.d);finger={x,y};if(auto>1.5){auto=0;this.hit(L[0],b)}}else if(auto>.5)deal()}},
   hit(t,b){if(!hand||fly||b.hug)return;fly={n:hand.n,b,tr:t,t:0};hand=null;sfxAt('fx2/pouic',.35,0,1.2)},
   down(p){let o=null,d=r*1.6;L.forEach(t=>t.C.forEach(b=>{if(b.d<-r)return;const[x,y]=spot(t.o,b.d),e=Math.hypot(x-p.x,y-p.y);if(e<d){d=e;o=[t,b]}}));if(o)this.hit(...o)},
   ai(){if(!hand||fly)return null;const A=L.flatMap(t=>t.C.filter(b=>b.d>0&&!b.hug).map(b=>({t,b,left:(t.o.len-b.d)}))).sort((a,b)=>a.left-b.left),g=A.filter(q=>q.b.n+hand.n===TG)[0],w=A.filter(q=>q.b.n+hand.n!==TG);return{k:'train',good:()=>g&&this.hit(g.t,g.b),bad:()=>{const q=pick(w);q&&this.hit(q.t,q.b)}}},
   draw(c){const T=S.T;c.drawImage(msKeep(RAIL,S.W+' '+S.H+' '+L[0].o.len,S.W,S.H,S.R,c=>{c.clearRect(0,0,S.W,S.H);L.forEach(t=>{const A=t.o.A;c.lineJoin='round';c.lineCap='butt';const way=()=>{c.beginPath();A.forEach((a,i)=>c[i?'lineTo':'moveTo'](a[0],a[1]+r*.95))};
      way();c.strokeStyle=MS_INK;c.lineWidth=r*.62;c.stroke();way();c.strokeStyle='#CB8843';c.lineWidth=r*.46;c.stroke();way();c.setLineDash([r*.16,r*.42]);c.strokeStyle='#8A5522';c.stroke();c.setLineDash([])})}),0,0,S.W,S.H);
     L.forEach(t=>{const[x,y]=spot(t.o,t.o.len),near=t.C[0]&&t.C[0].d>t.o.len-gap*4,fx=t.o.A[t.o.A.length-2][0]<x?1:-1;
      [...t.C].reverse().forEach(b=>{if(b.d<-gap)return;const[bx,by]=spot(t.o,b.d),z=Math.min(1,.4+b.t*3);c.save();c.translate(bx+(b.sh?Math.sin(T*50)*5:0),by+Math.abs(Math.sin(T*5+b.d/gap*1.6))*-r*.06);c.scale(z,z);boubBall(c,b.n,r,S.R,{mood:b.hug?'joy':near&&b===t.C[0]?'fear':'',lx:fx*.5,ly:0});c.restore()});
      // the tunnel, over the first one: she goes into the dark
      c.save();c.translate(x+fx*r*.5,y);c.scale(fx,1);const h=r*1.75,w=r*1.9,arch=k=>{c.beginPath();c.moveTo(-w*.5*k,r*1.25);c.lineTo(-w*.5*k,-h*.02);c.arc(0,-h*.02,w*.5*k,Math.PI,0);c.lineTo(w*.5*k,r*1.25);c.closePath()};arch(1.5);c.fillStyle='#8464E0';c.strokeStyle='#fff';c.lineWidth=r*.3;c.stroke();c.fill();c.strokeStyle=near&&Math.sin(T*12)>0?'#E5484D':MS_INK;c.lineWidth=r*(near?.16:.09);c.stroke();arch(1);c.fillStyle=MS_INK;c.fill();c.restore()});
     if(demo&&!hand)return;const X=S.W/2;if(hand){const z=Math.min(1,hand.t*6);c.save();c.beginPath();c.arc(X,hy,r*1.75,0,7);c.fillStyle='rgba(255,253,246,.9)';c.fill();c.strokeStyle=MS_INK;c.lineWidth=3;c.stroke();c.translate(X,hy+Math.sin(T*3)*3);c.scale(z,z);boubBall(c,hand.n,r*1.35,S.R,{ly:-1});c.restore()}
     if(nx&&!demo){c.save();c.translate(X+r*3,hy+r*.6);c.globalAlpha=.85;boubBall(c,nx,r*.7,S.R,{mood:'sleep'});c.restore()}
     if(fly){const[x,y]=spot(fly.tr.o,fly.b.d),k=fly.t;c.save();c.translate(X+(x-X)*k,hy+(y-hy)*k);boubBall(c,fly.n,r*(1.35-.35*k),S.R,{mood:'joy'});c.restore()}}}},
 // ---------- the bubbles
 bubs(){let B=[],r=50,t0=0,sp=0,drag=null,gust=0,gT=7,gd=1,id=0;const sum=b=>b.a.reduce((x,y)=>x+y,0),pals=(a,b)=>sum(a)+sum(b)===TG,free=()=>B.filter(b=>!b.gone);
  const split=n=>{if(!P.duo||demo||n<3||Math.random()>.42)return[n];const a=rnd(1,n-1);return[a,n-a]};
  function put(n){let x=0;for(let i=0;i<12;i++){x=S.W*.08+r+Math.random()*(S.W*.84-2*r);if(!free().some(b=>Math.abs(b.x-x)<r*2.1&&b.y>S.H-r*3))break}B.push({id:id++,a:split(n),x,y:S.H+r*1.1,s:Math.random()*6,t:0,v:.9+Math.random()*.2,hot:0,sh:0,vx:0,vy:0})}
  // the newcomer is not the friend of the last ones (Glums, 2 January: « il suffit d'assembler les boules que tu fais apparaître »):
  // she misses it by one, or comes for a bubble seen a while ago. Two friends are always somewhere on the screen.
  function spawn(){const L=free(),old=L.filter(b=>b.t>4&&b.y>t0+(S.H-t0)*.35),two=L.some(a=>L.some(b=>a!==b&&pals(a,b)&&a.y>t0+r*3)),N=x=>Math.max(1,Math.min(TG-1,x));if(demo){const a=L.find(b=>!L.some(o=>o!==b&&pals(o,b)));return put(a?TG-sum(a):rnd(1,TG-1))}
   if(!two&&L.length){const q=old.length?pick(old):pick(L);return put(TG-sum(q))}const last=L.slice(-3),n=old.length&&Math.random()<.45?TG-sum(pick(old)):L.length&&Math.random()<.6?N(TG-sum(pick(L))+(Math.random()<.5?1:-1)):rnd(1,TG-1);put(last.some(b=>sum(b)+n===TG)?N(n+(n>1?-1:1)):n)}
  const at=(p,not,k)=>{let o=null,d=r*k;free().forEach(b=>{if(b===not)return;const e=Math.hypot(b.x-p.x,b.y-p.y);if(e<d){d=e;o=b}});return o};
  function join(a,b){if(pals(a,b)){a.gone=b.gone=1;const x=(a.x+b.x)/2,y=(a.y+b.y)/2;free().forEach(o=>{const d=Math.hypot(o.x-x,o.y-y)||1;if(d<r*6){o.vy+=u*5*(1-d/(r*6));o.vx+=(o.x-x)/d*u*3*(1-d/(r*6))}});good([...b.a,...a.a],x,y);sp=Math.min(sp,.5)}
   else{[a,b].forEach(o=>{o.hot=1.6;o.sh=.6});oops(b.x,b.y-r,`${sum(a)} + ${sum(b)} = ${sum(a)+sum(b)}`);sfxAt('fx2/ressort',.3,0,1.3)}}
  return{get B(){return B},size(){const old=r;t0=top();r=Math.min(u*.82,S.W*.088,(S.H-t0)*.13);B.forEach(b=>{b.x=Math.min(S.W-r,Math.max(r,b.x*(old?1:1)))});if(!B.length){const n=demo?3:7,m0=rnd(1,TG-1),L=demo?[m0,TG-m0,m0]:[m0,...shuffle([...Array.from({length:4},()=>rnd(1,TG-1)),TG-m0]),rnd(1,TG-1)];for(let i=0;i<n;i++){put(L[i]);B[i].t=5;B[i].y=S.H-(S.H-t0)*(demo?.15+.3*i:.06+.09*i);B[i].x=S.W*(.12+.76*((i*.37+.1)%1))}}},
   change(){free().forEach(b=>{if(sum(b)>=TG){b.gone=1;S.burst(b.x,b.y,9,[col(b.a[0]),'#fff'],.5)}else b.vy+=u*2.5});drag=null;sp=.3},
   party(){free().forEach((b,i)=>S.later(()=>{b.gone=1;S.burst(b.x,b.y,14,[col(b.a[0]),'#fff'],.6)},i*120))},
   down(p){const b=at(p,null,1.35);if(b){drag={b,dx:b.x-p.x,dy:b.y-p.y,x:b.x,y:b.y};b.held=1;sfxAt('fx2/plop3',.35)}},move(p){if(!drag)return;drag.b.x=Math.max(r,Math.min(S.W-r,p.x+drag.dx));drag.b.y=Math.max(t0+r*1.3,Math.min(S.H-r*.6,p.y+drag.dy));drag.dx*=.9;drag.dy*=.9},
   up(p,no){if(!drag)return;const{b,x,y}=drag;drag=null;b.held=0;const o=at(b,b,1.5);if(o&&!no&&mode==='play')return join(b,o);b.back={x,y}},
   step(dt){if(P.wind&&!demo&&mode==='play'){gT-=dt;if(gT<0){gust=1.6;gT=6+Math.random()*4;gd=Math.random()<.5?-1:1;sfxAt('fx2/souffle',.5)}gust=Math.max(0,gust-dt)}
    const A=S.H-t0,go=mode==='play'?1:.15,up=A/(P.up*(1+ease*.16))*BOUB_PACE*(1+rd*.1)*(demo?1.3:heat);sp-=dt*go*heat*BOUB_PACE;const lim=demo?4:12;if(mode==='play'&&sp<=0&&free().length<lim){spawn();sp=(demo?2:P.gap*(1+ease*.14))*(free().length<6?.4:1)}
    free().forEach(b=>{b.t+=dt;b.hot=Math.max(0,b.hot-dt);b.sh=Math.max(0,b.sh-dt);if(b.held)return;if(b.back){b.x+=(b.back.x-b.x)*Math.min(1,dt*9);b.y+=(b.back.y-b.y)*Math.min(1,dt*9);if(Math.hypot(b.x-b.back.x,b.y-b.back.y)<3)b.back=null;return}
     b.vx*=1-dt*2.5;b.vy*=1-dt*2.5;b.y+=(-up*b.v*go*(b.hot?3.2:1)*(b.y>S.H-r*1.1?5:1)+b.vy)*dt;b.x+=(b.vx+Math.sin(S.T*.9+b.s)*u*.22+(gust>0?gd*u*3.2*Math.sin(gust/1.6*Math.PI):0))*dt;if(b.x<r){b.x=r;b.vx=Math.abs(b.vx)}if(b.x>S.W-r){b.x=S.W-r;b.vx=-Math.abs(b.vx)}if(b.y>S.H+r*1.1)b.y=S.H+r*1.1});
    // they keep a little apart, so that each can be taken
    const L=free().filter(b=>!b.held&&!b.back);L.forEach((a,i)=>L.slice(i+1).forEach(b=>{const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,m=r*2.06;if(d<m){const o=(m-d)*Math.min(.5,dt*7),nx=dx/d||.7,ny=dy/d;a.x-=nx*o;b.x+=nx*o;a.y-=ny*o*.6;b.y+=ny*o*.6}}));
    if(mode==='play')for(const b of free())if(!b.held&&b.y<t0+r*1.35){b.gone=1;S.burst(b.x,b.y,16,[col(b.a[0]),'#BAE6FD','#fff'],.6);if(demo)break;const mate=free().some(o=>pals(o,b));free().forEach(o=>o.vy+=u*6);if(mate)bad(b.x,b.y+r,tt('Piquée !'));else sfxAt('fx2/plop3',.3);break}
    B=B.filter(b=>!b.gone);
    if(demo){auto+=dt;const L=free().filter(b=>b.y<S.H-r),a=drag?drag.b:L.find(b=>L.some(o=>o!==b&&pals(o,b)));if(!a){auto=0;return}const o=L.find(o=>o!==a&&pals(o,a));if(!o){drag=null;a.held=0;auto=0;return}if(!drag){finger={x:a.x,y:a.y};if(auto>.9){this.down(a);auto=.9}}else{const k=Math.min(1,dt*3.4),p={x:a.x+(o.x-a.x)*k,y:a.y+(o.y-a.y)*k};drag.dx=drag.dy=0;this.move(p);finger=p;if(Math.hypot(a.x-o.x,a.y-o.y)<r*.7){this.up(p);auto=0}}}},
   ai(){if(drag)return null;const L=free().filter(b=>b.y<S.H-r*.2&&!b.back).sort((a,b)=>a.y-b.y),a=L.find(b=>L.some(o=>o!==b&&pals(o,b)));return{k:'bubs',good:()=>a&&join(a,L.find(o=>o!==a&&pals(o,a))),bad:()=>{const x=pick(L),y=x&&L.find(o=>o!==x&&!pals(o,x));y&&join(x,y)}}},
   draw(c){const T=S.T,n=Math.ceil(S.W/(r*.8)),w=S.W/n,h=r*.85;const th=()=>{c.beginPath();c.moveTo(-10,t0-r*.35);c.lineTo(-10,t0);for(let i=0;i<n;i++){c.lineTo(i*w+w*.08,t0);c.lineTo(i*w+w/2,t0+h*(i%2?.75:1));c.lineTo((i+1)*w-w*.08,t0)}c.lineTo(S.W+10,t0);c.lineTo(S.W+10,t0-r*.35);c.closePath()};
     free().sort((a,b)=>(a.held||0)-(b.held||0)).forEach(b=>{const over=drag&&b!==drag.b&&at(drag.b,drag.b,1.5)===b,low=b.y<t0+r*3.2,R=r*(b.held?1.08:over?1.1:1);c.save();c.translate(b.x+(b.sh?Math.sin(T*50)*6:0),b.y);const m=b.held||over?'joy':low||b.hot?'fear':'';
      c.beginPath();c.arc(0,0,R,0,7);c.fillStyle=b.hot?'rgba(254,202,202,.62)':over?'rgba(253,224,71,.6)':'rgba(224,242,254,.6)';c.fill();c.strokeStyle='#fff';c.lineWidth=r*.13;c.stroke();c.strokeStyle=low&&Math.sin(T*11)>0?'#E5484D':'#1B6FA8';c.lineWidth=r*.05;c.stroke();
      if(b.a.length>1)b.a.forEach((v,i)=>{c.save();c.translate((i?1:-1)*R*.46,(i?1:-1)*R*.16);boubBall(c,v,r*.5,S.R,{mood:m,ly:-.5});c.restore()});else boubBall(c,b.a[0],r*.68,S.R,{mood:m,ly:-.5,lx:Math.sin(T+b.s)});
      c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=r*.09;c.lineCap='round';c.beginPath();c.arc(0,0,R*.84,Math.PI*1.08,Math.PI*1.32);c.stroke();c.restore()});
     if(gust>0){c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=5;c.lineCap='round';for(let i=0;i<7;i++){const y=t0+(S.H-t0)*(.15+.12*i),x=((T*gd*900+i*337)%(S.W+300)+S.W+300)%(S.W+300)-150;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+60,y-14,x+130,y);c.stroke()}}
     c.lineJoin='round';th();c.strokeStyle='#fff';c.lineWidth=9;c.stroke();c.fillStyle='#17A04A';c.fill();c.strokeStyle=MS_INK;c.lineWidth=3.5;c.stroke()}}}};
 function step(dt){finger=null;wow=Math.max(0,wow-dt);comboT-=dt;if(comboT<=0)combo=0;if(shade){shade+=dt*1.6;if(shade>2)shade=0}if(M)M.step(dt)}
 function draw(c){const{W,H}=S;msCover(c,msPic(`art/${P.bg}.webp`),W,H,.7);if(M)M.draw(c);if(demo&&finger)msHand(c,finger.x+u*.2,finger.y+u*.1,Math.max(44,u*1.3),auto>.8);if(shade){const k=1-Math.abs(1-shade);c.fillStyle=`rgba(30,16,70,${Math.max(0,Math.min(1,k*1.4))})`;c.fillRect(-20,-20,W+40,H+40)}}
 S.start();hud();if(demo){u=Math.min(S.W,S.H)/8;open();M.size()}else{S.shout(crie(tc(BOUB_P[lv].n0)),1300);S.later(open,750)}
 window[demo?'_miniDemo':'_mini']={S,M:()=>M,state:()=>({mode,lives,done,total,pairs,TG,k:P.k,leg})}}
