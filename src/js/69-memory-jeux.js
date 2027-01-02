/* ---------- « Mémory des mots » (JEU-218, Glums 2 January 2027): four ways to play, eleven levels ---------- */
/* Glums reviews every mini-game: « que me proposes-tu comme amélioration », then of the first trial « tu peux augmenter la
   difficulte, j'aime les differents gameplay mais c'est un peu ennuyant ». Full screen, in a place, three hearts, no clock.
   Every level grows from round to round (arrays), each way to play has its own trick. k =
   pair    cards seen for a moment, then turned. A heart is lost only on a pair whose two cards had already been turned;
           the forgotten card then shakes. mouse: she swaps cards after each try; wheel: it turns, the other way after each pair.
   hat     pictures under hats that change places. feint: from this round, two only pretend to; duo: four at once; tour: all
           of them go round; asks 2: two to follow.
   gone    a curtain hides the pictures, one is missing when it opens: touch its name. mix: the others change places; lamp:
           seen one after the other in the dark; two: from this round, two are missing.
   list    a few words are shown, then put away: catch these things, in the order of the list (Glums 2 January), as they go by (sea: they swim; flee: a heart is lost
           when the awaited one escapes).
   Five good answers in a row give a heart back (never more than three). After a lost game the level comes back a little
   easier (memEase). demo: the game plays by itself on its poster. */
const MEM_P=[
 {n0:/*i18n*/'La chambre',bg:'decor/lecture-1',k:'pair',n:[5,6],show:3},
 {n0:/*i18n*/'Le grand magicien',bg:'decor/dictee-1',k:'hat',n:[3,3,4,4,5,5],sw:4,sp:1.05,feint:2},
 {n0:/*i18n*/'La bibliothèque',bg:'decor/dictee-3',k:'gone',n:[5,5,6,6,7,7],look:3.6,names:[3,3,3,4]},
 {n0:/*i18n*/'Les courses',bg:'lieux/boulangerie',k:'list',want:[2,3,3,4,4],sp:1.45},
 {n0:/*i18n*/'La souris du château',bg:'decor/maths-3',k:'pair',n:[6,7],show:4,mouse:1,say:/*i18n*/'La souris échange les cartes ! Suis-la bien, et trouve les paires.'},
 {n0:/*i18n*/'Les chapeaux du désert',bg:'decor/geo-3',k:'hat',n:[4,4,5,5,5,6],sw:5,sp:1.2,feint:1,duo:1},
 {n0:/*i18n*/'La nuit',bg:'decor/maths-0',k:'gone',n:[5,6,6,7,7,8],look:5,mix:1,lamp:1,names:4,two:3,say:/*i18n*/'Regarde bien avec la lampe ! Quand la lumière revient, trouve ce qui a disparu.'},
 {n0:/*i18n*/'Sous la mer',bg:'decor/geo-1',k:'list',want:[3,3,4,4,5],sp:1.35,sea:1,flee:1,say:/*i18n*/'Attrape tout dans l’ordre de la liste ! Ne laisse rien s’échapper !'},
 {n0:/*i18n*/'La grande roue',bg:'decor/dictee-2',k:'pair',n:[6,7],show:4.5,wheel:1,say:/*i18n*/'Trouve les paires ! Attention, la roue change de sens !'},
 {n0:/*i18n*/'Dans l’espace',bg:'decor/science-1',k:'hat',n:[4,5,5,5,6],sw:5,sp:1.15,asks:2,feint:2,duo:1,tour:1,say:/*i18n*/'Il faut suivre deux chapeaux à la fois ! Touche d’abord celui du premier mot.'},
 {n0:/*i18n*/'Le grand spectacle',say:/*i18n*/'C’est le grand spectacle ! Gagne les quatre jeux à la suite !',trip:[{bg:'decor/lecture-3',k:'pair',n:[6],show:3.5,mouse:1},{bg:'decor/geo-3',k:'hat',n:[4,5,6],sw:6,sp:1.25,feint:0,duo:1,tour:1},{bg:'decor/maths-0',k:'gone',n:[6,7,8],look:5,mix:1,lamp:1,names:4,two:1},{bg:'decor/geo-1',k:'list',want:[4,5],sp:1.5,sea:1,flee:1}]}];
/* a value per round: [5,6] = 5 in the first round, then 6 (the last one stays) */
const memAt=(v,r)=>Array.isArray(v)?v[Math.min(r,v.length-1)]:v,memR=p=>(p.k==='list'?p.want:p.n).length,
 memTot=(p,e=0)=>(p.k==='list'?p.want:p.n).reduce((a,b,r)=>a+(p.k==='pair'?Math.max(4,b-e):p.k==='list'?Math.max(2,b-e):p.k==='hat'?p.asks||1:p.two!=null&&r>=p.two?2:1),0);
const MEM_RULE={pair:/*i18n*/'Trouve les paires : un mot et son image !',hat:/*i18n*/'Regarde bien les chapeaux ! Touche celui qui cache le mot.',gone:/*i18n*/'Une image va disparaître ! Regarde bien, puis touche son nom.',list:/*i18n*/'Attrape les choses dans l’ordre de la liste ! Lis-la bien avant qu’elle parte.'};
const memRule=l=>tc(MEM_P[l].say||MEM_RULE[MEM_P[l].k]);
function memRules(){return[...new Set(MEM_P.map((P,l)=>memRule(l)))]} // said by Gribouille, one per way to play (miniSayAll)
const MEM_BUT={pair:n=>tt('{n} paires',{n}),hat:n=>tt('{n} mots',{n}),gone:n=>tt('{n} images',{n}),list:n=>tt('{n} listes',{n})},memBut=P=>P.trip?tt('{n} jeux',{n:P.trip.length}):MEM_BUT[P.k](P.k==='list'?memR(P):memTot(P));
const MEM_SONS='fx/popper fx/woosh fx/xylo fx/boink fx2/bois-toc fx2/coussin fx2/gros-pop fx2/plop3 fx2/pouic fx2/ressort fx2/souffle neuf/couic neuf/youpi'.split(' ');
const memEase={},memP=l=>MEM_P[l].trip?MEM_P[l].trip[0]:MEM_P[l];
function miniMemory(cat){const lv=miniLv('memory'),Q=memP(lv);
 miniAffiche('memory',{say:memRule(lv),decor:Q.bg.replace('decor/',''),hero:'',but:memBut(MEM_P[lv]),pic:'<span class="afcards"><i></i><i></i></span>',start:()=>{msSounds(MEM_SONS);memPlay(cat)},live:()=>memPlay(cat,view().querySelector('.afhero'))})}
function memPlay(cat,host){
 const demo=!!host,lv=miniLv('memory'),TRIP=MEM_P[lv].trip&&!demo?MEM_P[lv].trip:[memP(lv)],ease=demo?0:Math.min(2,memEase[lv]||0),sfxAt=demo?()=>true:window.sfxAt,sfx=demo?()=>{}:window.sfx,say=x=>{if(!demo)speak(x.w,x.lang,.8)};
 const HEART=3,total=TRIP.reduce((a,p)=>a+memTot(p,ease),0),code=x=>(miniLw(x.e).match(/lw\/([^.]+)/)||[])[1],pic=x=>msLw(x.id),HAT=msLw('1f452'),MOUSE=msLw('1f42d'),BOOK=msLw('1f4d6');
 let bag=[],P=TRIP[0],leg=0,M=null,lives=HEART,done=0,score=0,mode='wait',u=60,T0=0,idle=0,auto=0,finger=null,shade=0,row=0;/* a bowl looks like the soup */const WORDS=miniWords(26).filter(x=>x.w!=='bol').map(x=>({...x,id:code(x)})).filter((x,i,L)=>L.findIndex(y=>y.e===x.e||y.w===x.w)===i);
 WORDS.forEach(pic);TRIP.forEach(p=>msPic(`art/${p.bg}.webp`));
 const draw1=n=>{const o=[];n=Math.min(n,WORDS.length);while(o.length<n){if(!bag.length)bag=shuffle([...WORDS]);/* a copy: shuffle works in place */const x=bag.pop();if(!o.includes(x))o.push(x)}return o};
 const S=miniStage({cls:'mem',host,any:()=>false,onQuit:()=>{hush();miniMemory(cat)},size(){u=Math.min(S.W,S.H)/10;M&&M.size()},step,draw,hud:msHud(HEART),down:p=>{idle=0;if(mode==='play')M.tap(p)}});
 const hud=()=>{S.q('.glbar i').style.width=done/total*100+'%';S.el.querySelectorAll('.bblives img').forEach((h,i)=>h.classList.toggle('off',i>=lives))};
 const top=()=>demo?u*.3:S.q('.mshud').getBoundingClientRect().bottom-S.el.getBoundingClientRect().top+u*.25;
 const ease2=k=>k<0?0:k>1?1:k*k*(3-2*k),wait=(f,ms)=>S.later(()=>{if(mode!=='end')f()},ms);
 function good(x,y,k=1){done+=k;score+=10*k+Math.min(row,5)*2;if(!demo&&++row>2&&mode!=='end'){if(row%5===0&&lives<HEART){lives++;S.later(()=>{S.pill(tt('{n} de suite : un cœur !',{n:row}),S.W/2,top()+u*.7,'#DB2777',1.3);sfxAt('fx/xylo',.5)},250)}else S.pill(tt('{n} de suite !',{n:row}),x,y-u*.9,'#16A34A',.9)}hud();sfxAt('ok',.7,0,1+Math.min(row,8)*.03)||sfx('ok');S.burst(x,y,demo?12:26,MS_PARTY,demo?.4:.8);S.ring(x,y,u*1.8)}
 function bad(x,y,t=tt('Oups !')){if(demo)return;row=0;lives--;hud();S.jolt(.5);sfxAt('ko',.3)||sfx('ko');S.pill(t,x,y,'#C81E1E',1.2);if(lives<=0){mode='end';memEase[lv]=(memEase[lv]||0)+1;S.later(()=>{S.shout(tt('Presque !'),1500);sfxAt('fx2/souffle',.6)},500);S.later(()=>over(false),2400)}}
 const over=won=>{S.stop();miniEnd('memory',score+(won?lives*20:0),()=>memPlay(cat),`${done} / ${total}`,won)};
 function next(){if(mode==='end')return;leg++;if(demo){S.later(()=>{S.stop();if(host.isConnected)memPlay(cat,host)},900);return}
  if(leg<TRIP.length){mode='wait';sfxAt('neuf/youpi',.5);S.shout(tt('Jeu suivant !'),1100);shade=.01;S.later(()=>{P=TRIP[leg];open()},650);return}
  mode='end';memEase[lv]=0;S.shout(tt('Bravo !'),2200);sfx('open');for(let i=0;i<9;i++)S.later(()=>{S.burst(S.W*Math.random(),S.H*(.1+.6*Math.random()),28,MS_PARTY,.9);sfxAt('fx/popper',.35,0,.8+Math.random()*.5)},i*220);S.later(()=>over(true),2700)}
 function open(){M=GAMES[P.k]();M.size();mode='play'}
 const last=r=>{if(!demo&&mode==='play'&&r===memR(P)-1)S.pill(tt('Dernière manche !'),S.W/2,S.H-u*.75,'#7C3AED',1.3)};
 // ---- drawing helpers
 const num=(c,t,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill();word(c,String(t),x,y,r*2,r*1.35,'#fff')};
 const box=(c,x,y,w,h,r,f,sh)=>{msBox(c,x-w/2,y-h/2,w,h,r);c.fillStyle=f;c.fill();if(sh){c.save();c.clip();c.fillStyle=sh;c.fillRect(x-w/2,y+h/2-h*.09,w,h*.1);c.restore();msBox(c,x-w/2,y-h/2,w,h,r)}c.strokeStyle=MS_INK;c.lineWidth=Math.max(2.5,u*.055);c.stroke()};
 function word(c,t,x,y,w,h,col=MS_INK){let s=h;c.font=`700 ${s}px Fredoka,Nunito,sans-serif`;const m=c.measureText(t).width;if(m>w){s*=w/m;c.font=`700 ${s}px Fredoka,Nunito,sans-serif`}c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y+s*.04)}
 const point=(x,y)=>{finger={x,y}};
 const GAMES={
 // ---------- the pairs
 pair(pr=0){const N0=Math.max(4,memAt(P.n,pr)-ease),X=draw1(N0),C=shuffle(X.flatMap((x,i)=>[{i,x,w:1},{i,x}])).map(c=>({...c,up:1,f:1,seen:0,t:0,z:1,px:0,py:0,sh:0}));let w=60,h=80,open2=[],busy=0,ang=0,turns=0,rat=null,more=0,way=1,cx=0,cy=0,rx=0,ry=0,pause=0;
  C.forEach((c,i)=>c.s=i);wait(()=>{C.forEach((c,i)=>S.later(()=>{c.up=0;sfxAt('fx2/bois-toc',.12,0,1.2+i*.04)},i*60));busy=.5+C.length*.06},(P.show+ease*2)*(demo?.5:1)*1000);busy=99;S.later(()=>{busy=0},((P.show+ease*2)*(demo?.5:1)+.6)*1000);
  // the same distance between two cards all around the oval
  let arc=[];const oval=()=>{arc=[0];for(let i=1;i<=120;i++){const a=i/120*6.2832,b=a-.05236;arc.push(arc[i-1]+Math.hypot((Math.cos(a)-Math.cos(b))*rx,(Math.sin(a)-Math.sin(b))*ry))}},even=k=>{const d=(k%1+1)%1*arc[120];let i=1;while(arc[i]<d&&i<120)i++;return(i-1+(d-arc[i-1])/(arc[i]-arc[i-1]||1))/120*6.2832};
  const spot=s=>{if(P.wheel){const a=even(ang/6.283+s/C.length);return[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]}const[cols,rows,g,x0,y0]=grid,r=Math.floor(s/cols),last=r===rows-1?C.length-cols*(rows-1):cols;return[x0+(s%cols+(cols-last)/2)*(w+g)+w/2,y0+r*(h+g)+h/2]};let grid=[4,2,8,0,0];
  const twin=c=>C.find(o=>o!==c&&o.i===c.i);
  const flip=c=>{c.up=1;sfx('tick');sfxAt('fx2/plop3',.3);if(c.w)say(c.x);open2.push(c);if(open2.length<2){c.was=c.seen;c.seen=1;return}turns++;const[a,b]=open2;b.was=b.seen;b.seen=1;busy=9;
   if(a.i===b.i){S.later(()=>{[a,b].forEach(q=>{q.got=.01});way=-way;good((a.cx+b.cx)/2,(a.cy+b.cy)/2);open2=[];busy=.15;if(C.every(q=>q.got)){busy=99;S.later(()=>{if(!demo&&++pr<P.n.length&&mode==='play'){last(pr);M=GAMES.pair(pr);M.size()}else next()},800)}else if(P.mouse&&!demo)S.later(()=>{more=pr;swap()},300)},520)}
   else{const t=twin(a),known=t.seen&&t!==b;if(known){S.later(()=>{t.sh=1.2;bad(t.cx,t.cy-h*.3,tt('Elle était là !'))},650)}S.later(()=>{open2.forEach(q=>q.up=0);open2=[];busy=.2;if(P.mouse&&mode==='play')S.later(()=>{more=pr;swap()},200)},known?1400:900)}};
  function swap(){const L=C.filter(c=>!c.got&&!c.up);if(L.length<4||open2.length)return;const[a,b]=shuffle(L);rat={a,b,t:0,ax:a.cx,ay:a.cy,bx:b.cx,by:b.cy};[a.s,b.s]=[b.s,a.s];busy=9;sfxAt('neuf/couic',.4)}
  return{C,size(){const{W,H}=S,t=top(),A=H-t-u*.35,N=C.length;if(P.wheel){cx=W/2;cy=t+A/2;h=Math.min(A*.24,W*.23)*Math.min(1,11.5/N);w=h*.78;rx=Math.min(W/2-w*.62,A*.95);ry=A/2-h*.54;oval()}else{let best=0;for(let c=2;c<=N;c++){const r=Math.ceil(N/c),g=u*.22,q=Math.min((W*.94-g*(c-1))/c,((A-g*(r-1))/r)*.78,u*2.7);if(q>best+.5&&(N%c===0||c*r-N<2||1)){const nice=N%c===0?1:.9;if(q*nice>best){best=q*nice;w=q;h=q/.78;grid=[c,r,g,(W-c*w-(c-1)*g)/2,t+(A-r*h-(r-1)*g)/2]}}}}},
   step(dt){busy=Math.max(0,busy-dt);if(P.wheel&&!open2.length)ang+=dt*way*(.27+pr*.07-ease*.06);if(rat){rat.t+=dt/(.95-pr*.15);if(rat.t>=1){rat=null;busy=.1;if(more-->0){C.forEach(c=>{[c.cx,c.cy]=spot(c.s)});swap()}}}
    C.forEach(c=>{c.f+=(c.up-c.f)*Math.min(1,dt*13);c.sh=Math.max(0,c.sh-dt);if(c.got)c.got+=dt*2.2;let[x,y]=spot(c.s);if(rat&&(c===rat.a||c===rat.b)){const k=ease2(rat.t),one=c===rat.a,a=one?[rat.ax,rat.ay,rat.bx,rat.by]:[rat.bx,rat.by,rat.ax,rat.ay];x=a[0]+(a[2]-a[0])*k;y=a[1]+(a[3]-a[1])*k+(one?-1:1)*Math.sin(k*Math.PI)*h*.35}c.cx=x;c.cy=y});
    if(demo&&!busy&&!rat){const L=C.filter(c=>!c.got&&!c.up),t=open2[0]?twin(open2[0]):L[0];if(t){point(t.cx,t.cy);auto+=dt;if(auto>1.1){auto=0;flip(t)}}}},
   tap(p){if(busy||rat)return;const c=C.filter(c=>!c.got&&!c.up&&Math.abs(c.cx-p.x)<w*.56&&Math.abs(c.cy-p.y)<h*.55)[0];if(c)flip(c)},
   ai(){if(busy||rat)return null;const L=C.filter(c=>!c.got&&!c.up);return{L,open:open2[0],twin}},
   draw(c){const Z=C.filter(q=>!q.got||q.got<1);Z.sort((a,b)=>(rat&&(a===rat.a||a===rat.b)?1:0)-(rat&&(b===rat.a||b===rat.b)?1:0));Z.forEach(q=>{const k=Math.abs(Math.cos((1-q.f)*Math.PI))*1,face=q.f>.5,g=q.got?1+q.got*.5:1;c.save();c.globalAlpha=q.got?1-q.got:1;c.translate(q.cx+(q.sh?Math.sin(S.T*45)*7*Math.min(1,q.sh):0),q.cy);c.rotate(q.sh?Math.sin(S.T*30)*.06:0);c.scale(Math.max(.04,k)*g,g);c.fillStyle='rgba(43,30,63,.28)';msBox(c,-w/2+2,-h/2+6,w,h,w*.13);c.fill();
     if(face){box(c,0,0,w,h,w*.13,'#FFFDF6','#F0E7D2');if(q.w)word(c,q.x.w,0,0,w*.86,h*.25);else msPut(c,pic(q.x),0,0,w*.84,0,0,0)}
     else{box(c,0,0,w,h,w*.13,'#E5484D','#C2313A');c.save();msBox(c,-w/2+4,-h/2+4,w-8,h-8,w*.1);c.clip();c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=w*.07;for(let i=-6;i<9;i++){c.beginPath();c.moveTo(i*w*.2-w/2,h/2);c.lineTo(i*w*.2+h*.8-w/2,-h/2);c.stroke()}c.restore();c.beginPath();c.arc(0,0,w*.3,0,7);c.fillStyle='#FFFDF6';c.fill();msPut(c,BOOK,0,0,w*.42,0,0,0)}c.restore()});
    if(rat){const k=ease2(rat.t),x=rat.ax+(rat.bx-rat.ax)*k,y=rat.ay+(rat.by-rat.ay)*k-Math.sin(k*Math.PI)*h*.35;msPut(c,MOUSE,x,y-h*.1+Math.sin(S.T*30)*4,w*.75,Math.sin(S.T*18)*.12,0,0)}}}},
 // ---------- the hats
 hat(){let N=3,H=[],r=0,ph='in',t=0,sw=[],left=0,asks=[],ai=0,hh=80,base=0,gap=90,card=null,shown=0;
  const X=s=>S.W/2+(s-(N-1)/2)*gap;
  function round(){if(r)last(r);N=Math.max(3,memAt(P.n,r)-ease);if(r)M.size();const W=draw1(N);H=W.map((x,i)=>({x,s:i,lift:1,to:1,cx:0,cy:0,z:0,sh:0,got:0}));asks=shuffle(H).slice(0,P.asks||1);ai=0;ph='look';t=0;card=null;left=Math.max(3,P.sw+r-ease*2)}
  round();
  const ask=()=>{card={t:0};asks.slice(ai).forEach((h,i)=>S.later(()=>say(h.x),i*850));sfxAt('fx2/plop3',.4)};
  // the moves: two hats change places, four at once (duo), all of them go round (tour), or two only pretend to (feint)
  function swap(){const o=Math.random(),L=shuffle(H),hot=asks[ai+(Math.random()*(asks.length-ai)|0)];if(Math.random()<.6)L.sort((a,b)=>(b===hot)-(a===hot));const two=(a,b)=>[{h:a,A:a.s,B:b.s,d:1},{h:b,A:b.s,B:a.s,d:-1}];let g,fake=0;
   if(P.tour&&r&&o<.2){const d=Math.random()<.5?1:-1;g=H.map(h=>{const B=(h.s+d+N)%N;return{h,A:h.s,B,d:Math.abs(B-h.s)>1?-1.4:.5}})}
   else if(P.duo&&N>3&&o<.5)g=[...two(L[0],L[1]),...two(L[2],L[3])];
   else if(P.feint!=null&&r>=P.feint&&o>.82){g=two(L[0],L[1]);fake=1}else g=two(L[0],L[1]);
   sw=[{g,fake,t:0}];if(!fake)g.forEach(q=>q.h.s=q.B);left--;sfxAt('fx/woosh',.18,0,1+Math.random()*.4)}
  return{get H(){return H},size(){const{W,H:HH}=S;gap=Math.min(W*.96/N,HH*.34);hh=gap*.94;base=demo?HH*.9:Math.min(HH*.86,HH*.55+hh*.75)},
   step(dt){t+=dt;if(card)card.t+=dt;H.forEach(h=>{h.lift+=(h.to-h.lift)*Math.min(1,dt*9);h.sh=Math.max(0,h.sh-dt);if(h.got)h.got+=dt;h.cx=X(h.s);h.z=0});
    if(ph==='look'&&t>.5&&!card)ask();
    if(ph==='look'&&t>(demo?2:2.3+asks.length*.5-r*.08)+ease*.8){ph='down';t=0;H.forEach(h=>h.to=0);sfxAt('fx2/coussin',.5)}
    if(ph==='down'&&t>.45){ph='mix';t=0}
    if(ph==='mix'){if(!sw.length){if(left>0)swap();else{ph='pick';t=0;card&&(card.t=0)}}sw.forEach(q=>{q.t+=dt*(P.sp-ease*.2)*(1.35+r*.1);const k=q.fake?Math.sin(Math.min(1,q.t)*Math.PI)*.45:ease2(q.t),z=Math.sin(Math.min(1,q.t)*Math.PI);q.g.forEach(({h,A,B,d})=>{h.cx=X(A)+(X(B)-X(A))*k;h.z=z*d})});sw=sw.filter(q=>q.t<1)}
    if(demo&&ph==='pick'){const h=asks[ai];point(h.cx,base-hh*.4);if(t>1.1)this.pick(h)}},
   pick(h){if(ph!=='pick'||h.got)return;t=0;const g=asks[ai];h.to=1;if(h===g){h.got=.01;ph='ok';say(h.x);S.later(()=>good(h.cx,base-hh*.5),200);ai++;if(ai<asks.length)S.later(()=>{if(mode==='end')return;h.to=0;ask();ph='pick'},900);else{r++;S.later(()=>{if(mode==='end')return;r>=P.n.length?next():round()},1050)}}
    else{ph='no';h.sh=.4;S.later(()=>{bad(h.cx,base-hh*1.15);if(mode==='end'){g.to=1}},260);S.later(()=>{if(mode==='end')return;h.to=0;ph='pick'},1200)}},
   tap(p){const h=H.filter(h=>Math.abs(h.cx-p.x)<gap*.5&&p.y>base-hh*1.5&&p.y<base+hh*.35)[0];if(h)this.pick(h)},
   ai(){return ph==='pick'?{H,g:asks[ai],pick:h=>this.pick(h)}:null},
   draw(c){const W=Math.min(S.W*.98,gap*N+u*.8);box(c,S.W/2,base+hh*.13,W,hh*.3,hh*.12,'#CB8843','#A96A2D');
    [...H].sort((a,b)=>a.z-b.z).forEach(h=>{const x=h.cx+(h.sh?Math.sin(S.T*50)*6:0),y=base+h.z*hh*.16,l=h.lift;if(l>.03){const j=h.got?Math.abs(Math.sin(h.got*9))*hh*.18*Math.max(0,1-h.got*.7):0;msPut(c,pic(h.x),x,y-j,hh*.66*Math.min(1,.5+l))}const k=1+h.z*.07;msPut(c,HAT,x,y+hh*.12-l*hh*.78,hh*.98*k,l*.12,0)});
    if(card){const V=asks.slice(Math.min(ai,asks.length-1)),n=V.length,k=Math.min(1,card.t*5),cw=Math.min(S.W*(n>1?.46:.62),u*(n>1?4.2:5.2)),ch=u*1.35,y=(top()+base-hh*1.95)/2<top()+ch*.55?top()+ch*.55:(top()+base-hh*1.95)/2+ch*.2;V.forEach((h,i)=>{const on=ph==='pick'&&!i;c.save();c.translate(S.W/2+(i-(n-1)/2)*(cw+u*.25),y);c.scale(.5+.5*k+Math.sin(k*3.14)*.15,.5+.5*k+Math.sin(k*3.14)*.15);box(c,0,0,cw,ch,ch*.3,on?'#FDE047':'#FFFDF6',on?'#E9BE1B':'#F0E7D2');word(c,h.x.w,0,-ch*.02,cw*.88,ch*.66);c.restore()})}}}},
 // ---------- who is gone?
 gone(){let L=[],r=0,ph='look',t=0,cur=0,to=0,miss=null,A=[],hh=90,y0=0,gap=90,rows=1,cw=100,ch=60,ay=0,spoke=0,back=0;
  const X=i=>S.W/2+(i-(A.length-1)/2)*(cw+u*.2),LOOK=()=>demo?2.4:P.look*(P.lamp?L.length/6:1)-r*.12+ease;
  function round(){if(r)last(r);const n=Math.max(4,memAt(P.n,r)-ease),m=memAt(P.names||3,r),W=draw1(n+2);L=W.slice(0,n).map((x,i)=>({x,s:i}));miss=shuffle(L).slice(0,!demo&&P.two!=null&&r>=P.two?2:1);
   // the other names are on the shelf (one may be new), so that looking is enough to answer
   const o=shuffle(L.filter(q=>!miss.includes(q)).map(q=>q.x));if(m-miss.length>1)o.unshift(W[n]);A=shuffle([...miss.map(q=>q.x),...o.slice(0,m-miss.length)]).map(x=>({x,sh:0,no:0}));ph='look';t=0;to=0;back=0;spoke=0;if(r)M.size()}
  round();const pos=s=>{const per=Math.ceil(L.length/rows),rw=Math.floor(s/per),n=Math.min(per,L.length-rw*per);return[S.W/2+(s%per-(n-1)/2)*gap,y0+rw*hh*1.28]};
  return{size(){const{W,H}=S,t0=top();rows=W<H?2:1;const per=Math.ceil(L.length/rows);ch=u*1.5;cw=Math.min((W*.94-u*.2*(A.length-1))/A.length,u*3.4);ay=H-ch*.75;const A0=ay-ch*.75-t0;gap=Math.min(W*.92/per,A0/rows*1.05,u*3.3);hh=Math.min(gap*.86,A0/rows/1.45);y0=t0+(A0-hh*1.28*rows)/2+hh*1.05},
   step(dt){t+=dt;cur+=(to-cur)*Math.min(1,dt*6);A.forEach(a=>a.sh=Math.max(0,a.sh-dt));miss.forEach(q=>{if(q.back)q.back+=dt});
    if(ph==='look'&&t>LOOK()){ph='shut';t=0;to=1;sfxAt('fx/woosh',.4,0,.8)}
    if(ph==='shut'&&t>.85){ph='ask';t=0;to=0;miss.forEach(q=>q.off=1);if(P.mix){const q=shuffle(L.map(x=>x.s));L.forEach((x,i)=>x.s=q[i])}sfxAt('fx/woosh',.4,0,1)}
    if(ph==='ask'&&!demo&&spoke<A.length&&t>.7+spoke*.9){A[spoke].hop=S.T;say(A[spoke].x);spoke++}
    if(demo&&ph==='ask'&&t>.8){const i=A.findIndex(a=>a.x===miss[0].x);point(X(i),ay);if(t>1.9)this.pick(i)}},
   pick(i){const a=A[i];if(ph!=='ask'||t<.5||a.no||a.win)return;spoke=9;const q=miss.find(q=>q.x===a.x);if(q){a.win=1;q.off=0;q.back=.01;say(a.x);const[x,y]=pos(q.s);good(x,y-hh*.5);if(miss.every(q=>!q.off)){ph='ok';r++;S.later(()=>{if(mode==='end')return;r>=P.n.length?next():round()},1100)}}else{a.no=1;a.sh=.5;say(a.x);const q=L.find(q=>q.x===a.x);if(q)q.hop=S.T;bad(X(i),ay-ch*.8)}},
   tap(p){const i=A.map((a,i)=>i).find(i=>Math.abs(X(i)-p.x)<cw*.54&&Math.abs(ay-p.y)<ch*.7);if(i!=null)this.pick(i)},
   ai(){return ph==='ask'&&t>.6?{A,miss:(miss.find(q=>q.off)||miss[0]).x,pick:i=>this.pick(i)}:null},
   draw(c){const per=Math.ceil(L.length/rows);for(let w=0;w<rows;w++)box(c,S.W/2,y0+w*hh*1.28+hh*.07,gap*per+u*.5,hh*.15,hh*.06,'#CB8843','#A96A2D');
    L.forEach(q=>{const[x,y]=pos(q.s),j=q.hop?Math.max(0,1-(S.T-q.hop)*1.2)*Math.abs(Math.sin((S.T-q.hop)*10)):0;if(q.off){const k=.5+.5*Math.sin(S.T*4);c.save();c.globalAlpha=.55+.35*k;c.setLineDash([9,8]);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(x,y-hh*.46,hh*.38,0,7);c.stroke();c.setLineDash([]);word(c,'?',x,y-hh*.46,hh,hh*.55,'#fff');c.restore();return}
     const z=q.back?Math.min(1,q.back*4):1;msPut(c,pic(q.x),x,y-j*hh*.25,hh*.94*z*(1+(z<1?.15:0)))});
    if(P.lamp&&(ph==='look'||ph==='shut')){const k=Math.min(1,t/LOOK())*2,f=(ph==='shut'?0:k<1?k:2-k)*(L.length-1),a=Math.floor(f),[x0,y1]=pos(a),[x2,y2]=pos(Math.min(L.length-1,a+1)),lx=x0+(x2-x0)*(f-a),ly=y1+(y2-y1)*(f-a)-hh*.46;[[.95,.62],[.74,.9]].forEach(([R,o])=>{c.beginPath();c.rect(-30,-30,S.W+60,S.H+60);c.moveTo(lx+hh*R,ly);c.arc(lx,ly,hh*R,0,6.2832,true);c.fillStyle=`rgba(18,10,48,${o})`;c.fill('evenodd')})}
    if(cur>.01){const t0=top()-u*.15,b=ay-ch*.72,w=S.W/2*cur;[[0,1],[S.W,-1]].forEach(([x,d])=>{c.save();c.beginPath();c.rect(Math.min(x,x+d*w),t0,w,b-t0);c.clip();c.fillStyle='#D43A44';c.fillRect(0,t0,S.W,b-t0);c.fillStyle='#B02833';for(let i=0;i<7;i++){const fx=x+d*w*(i+.55)/7;c.fillRect(fx-w*.022,t0,w*.05,b-t0)}c.restore();c.strokeStyle=MS_INK;c.lineWidth=4;c.strokeRect(Math.min(x,x+d*w),t0,w,b-t0)})}
    if(ph==='ask'||ph==='ok')A.forEach((a,i)=>{const x=X(i)+(a.sh?Math.sin(S.T*50)*7:0),j=a.hop?Math.max(0,1-(S.T-a.hop)*1.6)*Math.abs(Math.sin((S.T-a.hop)*8)):0,win=a.win;c.save();c.globalAlpha=a.no?.45:1;box(c,x,ay-j*ch*.25,cw,ch,ch*.28,win?'#86EFAC':'#FFFDF6',win?'#58CC84':'#F0E7D2');word(c,a.x.w,x,ay-j*ch*.25-ch*.02,cw*.86,ch*.52);c.restore()})}}},
 // ---------- the list
 list(){let W=[],r=0,ph='read',t=0,F=[],q=[],wait2=0,hh=80,spoke=0,lane=0,got=0,want=2,nope=0;const spd=()=>P.sp*(1+r*.07)*(1-.16*ease);
  function round(){if(r)last(r);want=Math.max(2,memAt(P.want,r)-ease);W=draw1(want+4).map((x,i)=>({x,ok:i<want,got:0}));F=[];q=[];ph='read';t=0;spoke=0;got=0}
  round();const need=()=>W.filter(w=>w.ok&&!w.got),due=()=>need()[0];/* only the first word not caught yet is right */
  return{get F(){return F},size(){hh=Math.min(S.H*.2,S.W*.24,u*2.1)},
   step(dt){t+=dt;const{W:SW,H}=S;if(ph==='read'){if(!demo&&spoke<want&&t>.4+spoke*.95){say(W[spoke].x);W[spoke].hop=S.T;spoke++}if(t>(demo?1.6:1+want*1+ease)){ph='go';t=0;wait2=.1;sfxAt('fx/woosh',.4)}return}
    if(ph==='go'){wait2-=dt;const LN=P.sea&&r>1?3:2;if(wait2<=0&&F.filter(f=>!f.out).length<7){if(!q.length){q=shuffle([due(),...shuffle(need().slice(1)).slice(0,2),...shuffle(W.filter(w=>!w.ok)).slice(0,2)])}const w=q.shift();if(w&&!w.got&&!F.some(f=>f.w===w&&!f.out)){lane=(lane+1)%LN;const dir=P.sea&&lane%2?-1:1;F.push({w,lane,LN,dir,v:P.sea?.85+Math.random()*.4:1,x:dir>0?SW+hh*.6:-hh*.6,a:Math.random()*6,t:0})}wait2=(demo?1.1:.95)/spd()*(SW<H?1.25:1)}}
    const t0=top(),A=H-t0;F.forEach(f=>{f.t+=dt;f.no=Math.max(0,(f.no||0)-dt);if(f.w===due()&&f.due==null)f.due=(f.dir>0?SW-f.x:f.x)<SW*.4;if(f.out){f.out+=dt*2;return}f.x-=f.dir*SW*.115*spd()*f.v*(SW<H?1.25:1)*dt;f.y=P.sea?t0+A*(f.LN>2?[.2,.5,.8][f.lane]:f.lane?.7:.3)+Math.sin(S.T*1.6+f.a)*hh*.25:t0+A*(f.lane?.82:.42);if(f.dir>0?f.x<-hh*.7:f.x>SW+hh*.7){f.out=9;if(P.flee&&f.due&&f.w===due()&&ph==='go'&&mode==='play')bad(f.dir>0?u*1.6:SW-u*1.6,f.y,tt('Échappé !'))}});F=F.filter(f=>!(f.out>1));
    if(demo&&ph==='go'){const f=F.filter(f=>f.w===due()&&!f.out&&f.x<SW*.72)[0];if(f){point(f.x,f.y);auto+=dt;if(auto>.9){auto=0;this.hit(f)}}else auto=0}},
   hit(f){if(ph!=='go'||f.out||f.w.got||f.no)return;if(f.w===due()){f.w.got=1;f.out=.01;got++;say(f.w.x);good(f.x,f.y);if(!need().length){ph='ok';r++;S.later(()=>{if(mode==='end')return;r>=P.want.length?next():round()},1000)}}else if(f.w.ok){f.no=.9;say(f.w.x);bad(f.x,f.y-hh*.6,tt('Pas tout de suite !'))}else{f.out=.01;f.bad=1;bad(f.x,f.y-hh*.6,tt('Pas dans la liste !'))}},
   tap(p){const f=F.filter(f=>!f.out&&Math.hypot(f.x-p.x,f.y-p.y)<hh*.68).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(f)this.hit(f)},
   ai(){return ph==='go'?{F:F.filter(f=>!f.out&&f.x>hh*.4&&f.x<S.W-hh*.4),due:due(),hit:f=>this.hit(f)}:null},
   draw(c){const{W:SW,H,T}=S,t0=top(),A=H-t0;if(!P.sea)[.42,.82].forEach(k=>{const y=t0+A*k+hh*.56;box(c,SW/2,y,SW+40,hh*.2,4,'#8A93A6','#6B7387');c.fillStyle='#C6CCD8';const d=(T*SW*.115*spd())%60;for(let x=-d;x<SW+60;x+=60)c.fillRect(x,y-hh*.03,26,hh*.05)});
    F.forEach(f=>{const k=f.out||0;c.save();c.globalAlpha=Math.max(0,1-k);msPut(c,pic(f.w.x),f.x+(f.no?Math.sin(T*50)*7:0),f.y-(f.bad?0:k*hh*.5),hh*(1+(f.bad?0:k*.5)),Math.sin(T*2+f.a)*.07+(f.bad?k*2:0),0,0);c.restore()});
    if(ph==='read'){const n=want,rh=Math.min(u*1.5,(A-u*1.3)/n),w=Math.min(SW*.8,u*5.6),h=rh*n+u*.9,k=Math.min(1,t*4),y=t0+A/2;c.save();c.translate(SW/2,y);c.scale(.4+.6*k,.4+.6*k);box(c,0,0,w,h,u*.3,'#FFFDF6','#F0E7D2');for(let i=0;i<n;i++){const q=W[i],j=q.hop?Math.max(0,1-(T-q.hop)*1.3)*Math.abs(Math.sin((T-q.hop)*8)):0;const yy=-h/2+u*.45+rh*(i+.5);num(c,i+1,-w/2+rh*.62,yy,rh*.3,'#7C3AED');word(c,q.x.w,rh*.4,yy-j*u*.3,w-rh*1.7,rh*.62);if(i){c.strokeStyle='#C4B5FD';c.lineWidth=3;c.beginPath();c.moveTo(-w*.42,-h/2+u*.45+rh*i);c.lineTo(w*.42,-h/2+u*.45+rh*i);c.stroke()}}c.restore()}
    else if(ph==='go'||ph==='ok'){const n=want,s=Math.min(u*1.15,SW*.9/n/1.2),y=demo?H-s*.7:t0+s*.55,cur=W.findIndex(w=>w.ok&&!w.got);for(let i=0;i<n;i++){const x=SW/2+(i-(n-1)/2)*s*1.2,on=i===cur,z=s*(on?1+.05*Math.sin(T*6):1);box(c,x,y,z,z,z*.25,on?'#FDE047':W[i].got?'#FFFDF6':'#E4DDF2');if(W[i].got)msPut(c,pic(W[i].x),x,y,s*.78,0,0,0);else word(c,String(i+1),x,y,z,z*.6,on?MS_INK:'#8E80AE')}}}}}};
 function step(dt){finger=null;if(shade){shade+=dt*1.6;if(shade>2)shade=0}if(M&&(mode==='play'||mode==='end'&&!demo))M.step(dt)}
 function draw(c){const{W,H}=S;msCover(c,msPic(`art/${P.bg}.webp`),W,H,.7);if(M)M.draw(c);if(demo&&finger)msHand(c,finger.x+u*.2,finger.y+u*.1,Math.max(44,u*1.3),auto>.8);if(shade){const k=1-Math.abs(1-shade);c.fillStyle=`rgba(30,16,70,${Math.max(0,Math.min(1,k*1.4))})`;c.fillRect(-20,-20,W+40,H+40)}}
 S.start();hud();if(demo){u=Math.min(S.W,S.H)/8;open();M.size()}else{S.shout(crie(tc(MEM_P[lv].n0)),1300);S.later(open,750)}
 window[demo?'_miniDemo':'_mem']={S,M:()=>M,state:()=>({mode,lives,done,total,k:P.k,leg})}}
