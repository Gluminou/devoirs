/* ---------- « Mémory des mots » redone (trial, Glums 2 January 2027): four ways to play, eleven levels ---------- */
/* Glums reviews every mini-game: « que me proposes-tu comme amélioration ». The old one was a white page with more and more
   cards. Same idea (keep in mind, read a word, find its picture), full screen, in a place, three hearts, no clock. k =
   pair    cards seen for a moment, then turned. A heart is lost only on a pair whose two cards had already been turned;
           the forgotten card then shakes. mouse: she swaps two cards; wheel: the cards turn on the big wheel.
   hat     pictures under hats that change places; the word says which one to find (asks = 2: two words, one after the other).
   gone    a curtain hides the pictures, one is missing when it opens: touch its name. mix: the others change places.
   list    a few words are shown, then put away: catch these things only, as they go by (sea: they swim).
   After a lost game the level comes back a little easier (memEase). demo: the game plays by itself on its poster. */
const MEM_P=[
 {n0:'La chambre',bg:'decor/lecture-1',k:'pair',n:4,show:3.5,rounds:2},
 {n0:'Le grand magicien',bg:'decor/dictee-1',k:'hat',n:3,rounds:6,sw:3,sp:.85},
 {n0:'La bibliothèque',bg:'decor/dictee-3',k:'gone',n:4,rounds:6,look:4},
 {n0:'Les courses',bg:'lieux/boulangerie',k:'list',want:2,rounds:5,sp:1},
 {n0:'La souris du château',bg:'decor/maths-3',k:'pair',n:5,show:4.5,mouse:1,rounds:2},
 {n0:'Les chapeaux du désert',bg:'decor/geo-3',k:'hat',n:4,rounds:7,sw:4,sp:1.1},
 {n0:'La nuit',bg:'decor/maths-0',k:'gone',n:5,rounds:7,look:5,mix:1},
 {n0:'Sous la mer',bg:'decor/geo-1',k:'list',want:3,rounds:5,sp:1.1,sea:1},
 {n0:'La grande roue',bg:'decor/dictee-2',k:'pair',n:5,show:5,wheel:1,rounds:2},
 {n0:'Dans l’espace',bg:'decor/science-1',k:'hat',n:4,rounds:5,sw:4,sp:1.1,asks:2},
 {n0:'Le grand spectacle',trip:[{bg:'decor/lecture-3',k:'pair',n:4,show:4},{bg:'decor/geo-3',k:'hat',n:4,rounds:3,sw:4,sp:1.1},{bg:'decor/maths-0',k:'gone',n:5,rounds:3,look:5,mix:1},{bg:'decor/geo-1',k:'list',want:3,rounds:2,sp:1.1,sea:1}]}];
const MEM_RULE={pair:'Trouve les paires : un mot et son image !',hat:'Suis bien les chapeaux ! Touche celui qui cache le mot.',gone:'Trouve l’image qui a disparu ! Regarde bien avant le rideau ! Touche son nom.',list:'Attrape ce qui est sur la liste ! Lis-la bien avant qu’elle parte.'};
const MEM_BUT={pair:P=>tt('{n} paires',{n:P.n*(P.rounds||1)}),hat:P=>P.rounds*(P.asks||1)+' mots',gone:P=>P.rounds+' images',list:P=>P.rounds+' listes'};
const MEM_SONS='fx/popper fx/woosh fx/xylo fx/boink fx2/bois-toc fx2/coussin fx2/gros-pop fx2/plop3 fx2/pouic fx2/ressort fx2/souffle neuf/couic neuf/youpi'.split(' ');
const memEase={},memP=l=>MEM_P[l].trip?MEM_P[l].trip[0]:MEM_P[l];
miniMemory=function(cat){const lv=miniLv('memory'),P=MEM_P[lv],Q=memP(lv);
 miniAffiche('memory',{say:P.trip?'C’est le grand spectacle ! Gagne les quatre jeux à la suite !':MEM_RULE[Q.k],decor:Q.bg.replace('decor/',''),hero:'',but:P.trip?'4 jeux':MEM_BUT[Q.k](P),pic:'<span class="afcards"><i></i><i></i></span>',start:()=>{msSounds(MEM_SONS);memPlay(cat)},live:()=>memPlay(cat,view().querySelector('.afhero'))})};
function memPlay(cat,host){
 const demo=!!host,lv=miniLv('memory'),TRIP=MEM_P[lv].trip&&!demo?MEM_P[lv].trip:[memP(lv)],ease=demo?0:Math.min(2,memEase[lv]||0),sfxAt=demo?()=>true:window.sfxAt,sfx=demo?()=>{}:window.sfx,say=x=>{if(!demo)speak(x.w,x.lang,.8)};
 const HEART=3,total=TRIP.reduce((a,p)=>a+(p.k==='pair'?p.n*(p.rounds||1):p.k==='list'?p.rounds*p.want:p.rounds*(p.asks||1)),0),code=x=>(miniLw(x.e).match(/lw\/([^.]+)/)||[])[1],pic=x=>msLw(x.id),HAT=msLw('1f452'),MOUSE=msLw('1f42d'),BOOK=msLw('1f4d6');
 let bag=[],P=TRIP[0],leg=0,M=null,lives=HEART,done=0,score=0,mode='wait',u=60,T0=0,idle=0,auto=0,finger=null,shade=0;/* a bowl looks like the soup */const WORDS=miniWords(26).filter(x=>x.w!=='bol').map(x=>({...x,id:code(x)})).filter((x,i,L)=>L.findIndex(y=>y.e===x.e||y.w===x.w)===i);
 WORDS.forEach(pic);TRIP.forEach(p=>msPic(`art/${p.bg}.webp`));
 const draw1=n=>{const o=[];while(o.length<n){if(!bag.length)bag=shuffle(WORDS);const x=bag.pop();if(!o.includes(x))o.push(x)}return o};
 const S=miniStage({cls:'mem',host,any:()=>false,onQuit:()=>{hush();miniMemory(cat)},size(){u=Math.min(S.W,S.H)/10;M&&M.size()},step,draw,hud:msHud(HEART),down:p=>{idle=0;if(mode==='play')M.tap(p)}});
 const hud=()=>{S.q('.glbar i').style.width=done/total*100+'%';S.el.querySelectorAll('.bblives img').forEach((h,i)=>h.classList.toggle('off',i>=lives))};
 const top=()=>demo?u*.3:S.q('.mshud').getBoundingClientRect().bottom-S.el.getBoundingClientRect().top+u*.25;
 const ease2=k=>k<0?0:k>1?1:k*k*(3-2*k),wait=(f,ms)=>S.later(()=>{if(mode!=='end')f()},ms);
 function good(x,y,k=1){done+=k;score+=10*k;hud();msNote(done%10,.55);sfxAt('fx2/gros-pop',.5,0,1+done*.02)||sfx('pop');S.burst(x,y,demo?12:26,MS_PARTY,demo?.4:.8);S.ring(x,y,u*1.8)}
 function bad(x,y,t='Oups !'){if(demo)return;lives--;hud();S.jolt(.5);sfxAt('fx/boink',.5);S.pill(t,x,y,'#C81E1E',1.2);if(lives<=0){mode='end';memEase[lv]=(memEase[lv]||0)+1;S.later(()=>{S.shout('Presque !',1500);sfxAt('fx2/souffle',.6)},500);S.later(()=>over(false),2400)}}
 const over=won=>{S.stop();miniEnd('memory',score+(won?lives*20:0),()=>memPlay(cat),`${done} / ${total}`,won)};
 function next(){if(mode==='end')return;leg++;if(demo){S.later(()=>{S.stop();if(host.isConnected)memPlay(cat,host)},900);return}
  if(leg<TRIP.length){mode='wait';sfxAt('neuf/youpi',.5);S.shout('Jeu suivant !',1100);shade=.01;S.later(()=>{P=TRIP[leg];open()},650);return}
  mode='end';memEase[lv]=0;S.shout('Bravo !',2200);sfx('open');for(let i=0;i<9;i++)S.later(()=>{S.burst(S.W*Math.random(),S.H*(.1+.6*Math.random()),28,MS_PARTY,.9);sfxAt('fx/popper',.35,0,.8+Math.random()*.5)},i*220);S.later(()=>over(true),2700)}
 function open(){M=GAMES[P.k]();M.size();mode='play'}
 // ---- drawing helpers
 const box=(c,x,y,w,h,r,f,sh)=>{msBox(c,x-w/2,y-h/2,w,h,r);c.fillStyle=f;c.fill();if(sh){c.save();c.clip();c.fillStyle=sh;c.fillRect(x-w/2,y+h/2-h*.09,w,h*.1);c.restore();msBox(c,x-w/2,y-h/2,w,h,r)}c.strokeStyle=MS_INK;c.lineWidth=Math.max(2.5,u*.055);c.stroke()};
 function word(c,t,x,y,w,h,col=MS_INK){let s=h;c.font=`700 ${s}px Fredoka,Nunito,sans-serif`;const m=c.measureText(t).width;if(m>w){s*=w/m;c.font=`700 ${s}px Fredoka,Nunito,sans-serif`}c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y+s*.04)}
 const point=(x,y)=>{finger={x,y}};
 const GAMES={
 // ---------- the pairs
 pair(pr=0){const X=draw1(P.n),C=shuffle(X.flatMap((x,i)=>[{i,x,w:1},{i,x}])).map(c=>({...c,up:1,f:1,seen:0,t:0,z:1,px:0,py:0,sh:0}));let w=60,h=80,open2=[],busy=0,ang=0,turns=0,rat=null,cx=0,cy=0,rx=0,ry=0,pause=0;
  C.forEach((c,i)=>c.s=i);wait(()=>{C.forEach((c,i)=>S.later(()=>{c.up=0;sfxAt('fx2/bois-toc',.12,0,1.2+i*.04)},i*60));busy=.5+C.length*.06},(P.show+ease*2)*(demo?.5:1)*1000);busy=99;S.later(()=>{busy=0},((P.show+ease*2)*(demo?.5:1)+.6)*1000);
  // the same distance between two cards all around the oval
  let arc=[];const oval=()=>{arc=[0];for(let i=1;i<=120;i++){const a=i/120*6.2832,b=a-.05236;arc.push(arc[i-1]+Math.hypot((Math.cos(a)-Math.cos(b))*rx,(Math.sin(a)-Math.sin(b))*ry))}},even=k=>{const d=(k%1+1)%1*arc[120];let i=1;while(arc[i]<d&&i<120)i++;return(i-1+(d-arc[i-1])/(arc[i]-arc[i-1]||1))/120*6.2832};
  const spot=s=>{if(P.wheel){const a=even(ang/6.283+s/C.length);return[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]}const[cols,rows,g,x0,y0]=grid,r=Math.floor(s/cols),last=r===rows-1?C.length-cols*(rows-1):cols;return[x0+(s%cols+(cols-last)/2)*(w+g)+w/2,y0+r*(h+g)+h/2]};let grid=[4,2,8,0,0];
  const twin=c=>C.find(o=>o!==c&&o.i===c.i);
  const flip=c=>{c.up=1;sfx('tick');sfxAt('fx2/plop3',.3);if(c.w)say(c.x);open2.push(c);if(open2.length<2){c.was=c.seen;c.seen=1;return}turns++;const[a,b]=open2;b.was=b.seen;b.seen=1;busy=9;
   if(a.i===b.i){S.later(()=>{[a,b].forEach(q=>{q.got=.01});good((a.cx+b.cx)/2,(a.cy+b.cy)/2);open2=[];busy=.15;if(C.every(q=>q.got)){busy=99;S.later(()=>{if(!demo&&++pr<(P.rounds||1)&&mode==='play'){M=GAMES.pair(pr);M.size()}else next()},900)}},620)}
   else{const t=twin(a),known=t.seen&&t!==b;if(known){S.later(()=>{t.sh=1.2;bad(t.cx,t.cy-h*.3,'Elle était là !')},650)}S.later(()=>{open2.forEach(q=>q.up=0);open2=[];busy=.25;if(P.mouse&&mode==='play'&&turns%2===0)S.later(swap,350)},known?1700:1150)}};
  function swap(){const L=C.filter(c=>!c.got);if(L.length<4)return;const[a,b]=shuffle(L);rat={a,b,t:0,ax:a.cx,ay:a.cy,bx:b.cx,by:b.cy};[a.s,b.s]=[b.s,a.s];busy=9;sfxAt('neuf/couic',.4)}
  return{C,size(){const{W,H}=S,t=top(),A=H-t-u*.35,N=C.length;if(P.wheel){cx=W/2;cy=t+A/2;h=Math.min(A*.24,W*.23);w=h*.78;rx=Math.min(W/2-w*.62,A*.95);ry=A/2-h*.54;oval()}else{let best=0;for(let c=2;c<=N;c++){const r=Math.ceil(N/c),g=u*.22,q=Math.min((W*.94-g*(c-1))/c,((A-g*(r-1))/r)*.78,u*2.7);if(q>best+.5&&(N%c===0||c*r-N<2||1)){const nice=N%c===0?1:.9;if(q*nice>best){best=q*nice;w=q;h=q/.78;grid=[c,r,g,(W-c*w-(c-1)*g)/2,t+(A-r*h-(r-1)*g)/2]}}}}},
   step(dt){busy=Math.max(0,busy-dt);if(P.wheel&&!open2.length)ang+=dt*(.16-ease*.04);if(rat){rat.t+=dt/1.1;if(rat.t>=1){rat=null;busy=.1}}
    C.forEach(c=>{c.f+=(c.up-c.f)*Math.min(1,dt*13);c.sh=Math.max(0,c.sh-dt);if(c.got)c.got+=dt*2.2;let[x,y]=spot(c.s);if(rat&&(c===rat.a||c===rat.b)){const k=ease2(rat.t),one=c===rat.a,a=one?[rat.ax,rat.ay,rat.bx,rat.by]:[rat.bx,rat.by,rat.ax,rat.ay];x=a[0]+(a[2]-a[0])*k;y=a[1]+(a[3]-a[1])*k+(one?-1:1)*Math.sin(k*Math.PI)*h*.35}c.cx=x;c.cy=y});
    if(demo&&!busy&&!rat){const L=C.filter(c=>!c.got&&!c.up),t=open2[0]?twin(open2[0]):L[0];if(t){point(t.cx,t.cy);auto+=dt;if(auto>1.1){auto=0;flip(t)}}}},
   tap(p){if(busy||rat)return;const c=C.filter(c=>!c.got&&!c.up&&Math.abs(c.cx-p.x)<w*.56&&Math.abs(c.cy-p.y)<h*.55)[0];if(c)flip(c)},
   ai(){if(busy||rat)return null;const L=C.filter(c=>!c.got&&!c.up);return{L,open:open2[0],twin}},
   draw(c){const Z=C.filter(q=>!q.got||q.got<1);Z.sort((a,b)=>(rat&&(a===rat.a||a===rat.b)?1:0)-(rat&&(b===rat.a||b===rat.b)?1:0));Z.forEach(q=>{const k=Math.abs(Math.cos((1-q.f)*Math.PI))*1,face=q.f>.5,g=q.got?1+q.got*.5:1;c.save();c.globalAlpha=q.got?1-q.got:1;c.translate(q.cx+(q.sh?Math.sin(S.T*45)*7*Math.min(1,q.sh):0),q.cy);c.rotate(q.sh?Math.sin(S.T*30)*.06:0);c.scale(Math.max(.04,k)*g,g);c.fillStyle='rgba(43,30,63,.28)';msBox(c,-w/2+2,-h/2+6,w,h,w*.13);c.fill();
     if(face){box(c,0,0,w,h,w*.13,'#FFFDF6','#F0E7D2');if(q.w)word(c,q.x.w,0,0,w*.86,h*.25);else msPut(c,pic(q.x),0,0,w*.84,0,0,0)}
     else{box(c,0,0,w,h,w*.13,'#E5484D','#C2313A');c.save();msBox(c,-w/2+4,-h/2+4,w-8,h-8,w*.1);c.clip();c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=w*.07;for(let i=-6;i<9;i++){c.beginPath();c.moveTo(i*w*.2-w/2,h/2);c.lineTo(i*w*.2+h*.8-w/2,-h/2);c.stroke()}c.restore();c.beginPath();c.arc(0,0,w*.3,0,7);c.fillStyle='#FFFDF6';c.fill();msPut(c,BOOK,0,0,w*.42,0,0,0)}c.restore()});
    if(rat){const k=ease2(rat.t),x=rat.ax+(rat.bx-rat.ax)*k,y=rat.ay+(rat.by-rat.ay)*k-Math.sin(k*Math.PI)*h*.35;msPut(c,MOUSE,x,y-h*.1+Math.sin(S.T*30)*4,w*.75,Math.sin(S.T*18)*.12,0,0)}}}},
 // ---------- the hats
 hat(){const N=P.n;let H=[],r=0,ph='in',t=0,sw=[],left=0,asks=[],ai=0,hh=80,base=0,gap=90,card=null,shown=0;
  const X=s=>S.W/2+(s-(N-1)/2)*gap;
  function round(){const W=draw1(N);H=W.map((x,i)=>({x,s:i,lift:1,to:1,cx:0,cy:0,z:0,sh:0,got:0}));asks=shuffle(H).slice(0,P.asks||1);ai=0;ph='look';t=0;card=null;left=Math.max(2,P.sw+Math.floor(r/2)-ease)}
  round();
  const ask=()=>{card={x:asks[ai].x,t:0};say(asks[ai].x);sfxAt('fx2/plop3',.4)};
  function swap(){const[a,b]=shuffle(H);sw=[{a,b,t:0,A:a.s,B:b.s}];[a.s,b.s]=[b.s,a.s];left--;sfxAt('fx/woosh',.18,0,1+Math.random()*.4)}
  return{get H(){return H},size(){const{W,H:HH}=S;gap=Math.min(W*.96/N,HH*.34);hh=gap*.94;base=demo?HH*.9:Math.min(HH*.86,HH*.55+hh*.75)},
   step(dt){t+=dt;if(card)card.t+=dt;H.forEach(h=>{h.lift+=(h.to-h.lift)*Math.min(1,dt*9);h.sh=Math.max(0,h.sh-dt);if(h.got)h.got+=dt;h.cx=X(h.s);h.z=0});
    if(ph==='look'&&t>.7&&!card&&(P.asks||1)===1)ask();
    if(ph==='look'&&t>(demo?2:3.4)+ease*.8){ph='down';t=0;H.forEach(h=>h.to=0);sfxAt('fx2/coussin',.5)}
    if(ph==='down'&&t>.55){ph='mix';t=0}
    if(ph==='mix'){if(!sw.length){if(left>0)swap();else{ph='pick';t=0;if((P.asks||1)>1)ask();else{card&&(card.t=0)}}}sw.forEach(q=>{q.t+=dt*(P.sp-ease*.15)*(1.35+r*.05);const k=ease2(q.t);[[q.a,q.A,q.B,1],[q.b,q.B,q.A,-1]].forEach(([h,A,B,d])=>{h.cx=X(A)+(X(B)-X(A))*k;h.z=Math.sin(k*Math.PI)*d})});sw=sw.filter(q=>q.t<1)}
    if(demo&&ph==='pick'){const h=asks[ai];point(h.cx,base-hh*.4);if(t>1.1)this.pick(h)}},
   pick(h){if(ph!=='pick'||h.got)return;t=0;const g=asks[ai];h.to=1;sfxAt('fx2/ressort',.35);if(h===g){h.got=.01;ph='ok';say(h.x);S.later(()=>good(h.cx,base-hh*.5),200);ai++;if(ai<asks.length)S.later(()=>{if(mode==='end')return;h.to=0;ask();ph='pick'},1300);else{r++;S.later(()=>{if(mode==='end')return;r>=P.rounds?next():round()},1500)}}
    else{ph='no';h.sh=.4;S.later(()=>{bad(h.cx,base-hh*1.15);if(mode==='end'){g.to=1}},260);S.later(()=>{if(mode==='end')return;h.to=0;ph='pick';g.hint=1},1500)}},
   tap(p){const h=H.filter(h=>Math.abs(h.cx-p.x)<gap*.5&&p.y>base-hh*1.5&&p.y<base+hh*.35)[0];if(h)this.pick(h)},
   ai(){return ph==='pick'?{H,g:asks[ai],pick:h=>this.pick(h)}:null},
   draw(c){const W=Math.min(S.W*.98,gap*N+u*.8);box(c,S.W/2,base+hh*.13,W,hh*.3,hh*.12,'#CB8843','#A96A2D');
    [...H].sort((a,b)=>a.z-b.z).forEach(h=>{const x=h.cx+(h.sh?Math.sin(S.T*50)*6:0),y=base+h.z*hh*.16,l=h.lift;if(l>.03){const j=h.got?Math.abs(Math.sin(h.got*9))*hh*.18*Math.max(0,1-h.got*.7):0;msPut(c,pic(h.x),x,y-j,hh*.66*Math.min(1,.5+l))}const k=1+h.z*.07;msPut(c,HAT,x,y+hh*.12-l*hh*.78,hh*.98*k,l*.12,0)});
    if(card){const k=Math.min(1,card.t*5),cw=Math.min(S.W*.62,u*5.2),ch=u*1.35,y=(top()+base-hh*1.95)/2<top()+ch*.55?top()+ch*.55:(top()+base-hh*1.95)/2+ch*.2;c.save();c.translate(S.W/2,y);c.scale(.5+.5*k+Math.sin(k*3.14)*.15,.5+.5*k+Math.sin(k*3.14)*.15);box(c,0,0,cw,ch,ch*.3,ph==='pick'?'#FDE047':'#FFFDF6',ph==='pick'?'#E9BE1B':'#F0E7D2');word(c,card.x.w,0,-ch*.02,cw*.88,ch*.66);c.restore()}}}},
 // ---------- who is gone?
 gone(){let L=[],r=0,ph='look',t=0,cur=0,to=0,miss=null,A=[],hh=90,y0=0,gap=90,rows=1,cw=100,ch=60,ay=0,spoke=0,back=0;
  function round(){const W=draw1(P.n+2);L=W.slice(0,P.n).map((x,i)=>({x,s:i}));miss=pick(L);A=shuffle([miss.x,...shuffle(W.filter(x=>x!==miss.x)).slice(0,2)]).map(x=>({x,sh:0,no:0}));
   // at least one of the other names is still on the shelf, so that looking is enough to answer
   if(!A.some(a=>a.x!==miss.x&&L.some(q=>q.x===a.x))){const o=A.find(a=>a.x!==miss.x);o.x=L.find(q=>q!==miss).x}ph='look';t=0;to=0;back=0;spoke=0;miss.off=0}
  round();const pos=s=>{const per=Math.ceil(L.length/rows),rw=Math.floor(s/per),n=Math.min(per,L.length-rw*per);return[S.W/2+(s%per-(n-1)/2)*gap,y0+rw*hh*1.28]};
  return{size(){const{W,H}=S,t0=top();rows=W<H?2:1;const per=Math.ceil(P.n/rows);ch=u*1.5;cw=Math.min((W*.94-u*.4)/3,u*3.4);ay=H-ch*.75;const A0=ay-ch*.75-t0;gap=Math.min(W*.92/per,A0/rows*1.05,u*3.3);hh=Math.min(gap*.86,A0/rows/1.45);y0=t0+(A0-hh*1.28*rows)/2+hh*1.05},
   step(dt){t+=dt;cur+=(to-cur)*Math.min(1,dt*6);A.forEach(a=>a.sh=Math.max(0,a.sh-dt));if(back)back+=dt;
    if(ph==='look'&&t>(demo?1.8:P.look+ease)){ph='shut';t=0;to=1;sfxAt('fx/woosh',.4,0,.8)}
    if(ph==='shut'&&t>1.1){ph='ask';t=0;to=0;miss.off=1;if(P.mix){const q=shuffle(L.map(x=>x.s));L.forEach((x,i)=>x.s=q[i])}sfxAt('fx/woosh',.4,0,1)}
    if(ph==='ask'&&!demo&&spoke<3&&t>.8+spoke*.95){A[spoke].hop=S.T;say(A[spoke].x);spoke++}
    if(demo&&ph==='ask'&&t>.8){const i=A.findIndex(a=>a.x===miss.x);point(S.W/2+(i-1)*(cw+u*.2),ay);if(t>1.9)this.pick(i)}},
   pick(i){const a=A[i];if(ph!=='ask'||t<.5||a.no)return;spoke=3;if(a.x===miss.x){ph='ok';miss.off=0;back=.01;say(miss.x);const[x,y]=pos(miss.s);good(x,y-hh*.5);r++;S.later(()=>{if(mode==='end')return;r>=P.rounds?next():round()},1500)}else{a.no=1;a.sh=.5;say(a.x);const q=L.find(q=>q.x===a.x);if(q)q.hop=S.T;bad(S.W/2+(i-1)*(cw+u*.2),ay-ch*.8)}},
   tap(p){const i=[0,1,2].find(i=>Math.abs(S.W/2+(i-1)*(cw+u*.2)-p.x)<cw*.54&&Math.abs(ay-p.y)<ch*.7);if(i!=null)this.pick(i)},
   ai(){return ph==='ask'&&t>.6?{A,miss:miss.x,pick:i=>this.pick(i)}:null},
   draw(c){const per=Math.ceil(L.length/rows);for(let w=0;w<rows;w++)box(c,S.W/2,y0+w*hh*1.28+hh*.07,gap*per+u*.5,hh*.15,hh*.06,'#CB8843','#A96A2D');
    L.forEach(q=>{const[x,y]=pos(q.s),j=q.hop?Math.max(0,1-(S.T-q.hop)*1.2)*Math.abs(Math.sin((S.T-q.hop)*10)):0;if(q.off){const k=.5+.5*Math.sin(S.T*4);c.save();c.globalAlpha=.55+.35*k;c.setLineDash([9,8]);c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(x,y-hh*.46,hh*.38,0,7);c.stroke();c.setLineDash([]);word(c,'?',x,y-hh*.46,hh,hh*.55,'#fff');c.restore();return}
     const z=q===miss&&back?Math.min(1,back*4):1;msPut(c,pic(q.x),x,y-j*hh*.25,hh*.94*z*(1+(z<1?.15:0)))});
    if(cur>.01){const t0=top()-u*.15,b=ay-ch*.72,w=S.W/2*cur;[[0,1],[S.W,-1]].forEach(([x,d])=>{c.save();c.beginPath();c.rect(Math.min(x,x+d*w),t0,w,b-t0);c.clip();c.fillStyle='#D43A44';c.fillRect(0,t0,S.W,b-t0);c.fillStyle='#B02833';for(let i=0;i<7;i++){const fx=x+d*w*(i+.55)/7;c.fillRect(fx-w*.022,t0,w*.05,b-t0)}c.restore();c.strokeStyle=MS_INK;c.lineWidth=4;c.strokeRect(Math.min(x,x+d*w),t0,w,b-t0)})}
    if(ph==='ask'||ph==='ok')A.forEach((a,i)=>{const x=S.W/2+(i-1)*(cw+u*.2)+(a.sh?Math.sin(S.T*50)*7:0),j=a.hop?Math.max(0,1-(S.T-a.hop)*1.6)*Math.abs(Math.sin((S.T-a.hop)*8)):0,win=ph==='ok'&&a.x===miss.x;c.save();c.globalAlpha=a.no?.45:1;box(c,x,ay-j*ch*.25,cw,ch,ch*.28,win?'#86EFAC':'#FFFDF6',win?'#58CC84':'#F0E7D2');word(c,a.x.w,x,ay-j*ch*.25-ch*.02,cw*.86,ch*.52);c.restore()})}}},
 // ---------- the list
 list(){let W=[],r=0,ph='read',t=0,F=[],q=[],wait2=0,hh=80,spoke=0,lane=0,got=0;
  function round(){W=draw1(P.want+4);W=W.map((x,i)=>({x,ok:i<P.want,got:0}));F=[];q=[];ph='read';t=0;spoke=0;got=0}
  round();const need=()=>W.filter(w=>w.ok&&!w.got);
  return{get F(){return F},size(){hh=Math.min(S.H*.2,S.W*.24,u*2.1)},
   step(dt){t+=dt;const{W:SW,H}=S;if(ph==='read'){if(!demo&&spoke<P.want&&t>.5+spoke*1.15){say(W[spoke].x);W[spoke].hop=S.T;spoke++}if(t>(demo?1.6:1.6+P.want*1.3+ease)){ph='go';t=0;wait2=.1;sfxAt('fx/woosh',.4)}return}
    if(ph==='go'){wait2-=dt;if(wait2<=0&&F.filter(f=>!f.out).length<6){if(!q.length){const k=shuffle([...need(),...shuffle(W.filter(w=>!w.ok)).slice(0,3)]);q=k}const w=q.shift();if(w&&!w.got&&!F.some(f=>f.w===w&&!f.out)){lane=(lane+1)%2;const dir=P.sea&&lane?-1:1;F.push({w,lane,dir,x:dir>0?SW+hh*.6:-hh*.6,a:Math.random()*6,t:0})}wait2=(demo?1.1:.9)/P.sp*(SW<H?1.25:1)}}
    const t0=top(),A=H-t0;F.forEach(f=>{f.t+=dt;if(f.out){f.out+=dt*2;return}f.x-=f.dir*SW*(.115-.018*ease)*P.sp*(SW<H?1.25:1)*dt;f.y=P.sea?t0+A*(f.lane?.68:.3)+Math.sin(S.T*1.6+f.a)*hh*.25:t0+A*(f.lane?.82:.42);if(f.dir>0?f.x<-hh*.7:f.x>SW+hh*.7)f.out=9});F=F.filter(f=>!(f.out>1));
    if(demo&&ph==='go'){const f=F.filter(f=>f.w.ok&&!f.w.got&&!f.out&&f.x<SW*.72)[0];if(f){point(f.x,f.y);auto+=dt;if(auto>.9){auto=0;this.hit(f)}}else auto=0}},
   hit(f){if(ph!=='go'||f.out||f.w.got)return;if(f.w.ok){f.w.got=1;f.out=.01;got++;say(f.w.x);good(f.x,f.y);if(!need().length){ph='ok';r++;S.later(()=>{if(mode==='end')return;r>=P.rounds?next():round()},1300)}}else{f.out=.01;f.bad=1;bad(f.x,f.y-hh*.6,'Pas dans la liste !')}},
   tap(p){const f=F.filter(f=>!f.out&&Math.hypot(f.x-p.x,f.y-p.y)<hh*.68).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(f)this.hit(f)},
   ai(){return ph==='go'?{F:F.filter(f=>!f.out&&f.x>hh*.4&&f.x<S.W-hh*.4),hit:f=>this.hit(f)}:null},
   draw(c){const{W:SW,H,T}=S,t0=top(),A=H-t0;if(!P.sea)[.42,.82].forEach(k=>{const y=t0+A*k+hh*.56;box(c,SW/2,y,SW+40,hh*.2,4,'#8A93A6','#6B7387');c.fillStyle='#C6CCD8';const d=(T*SW*.115*P.sp)%60;for(let x=-d;x<SW+60;x+=60)c.fillRect(x,y-hh*.03,26,hh*.05)});
    F.forEach(f=>{const k=f.out||0;c.save();c.globalAlpha=Math.max(0,1-k);msPut(c,pic(f.w.x),f.x,f.y-(f.bad?0:k*hh*.5),hh*(1+(f.bad?0:k*.5)),Math.sin(T*2+f.a)*.07+(f.bad?k*2:0),0,0);c.restore()});
    if(ph==='read'){const n=P.want,w=Math.min(SW*.8,u*5.6),rh=u*1.5,h=rh*n+u*.9,k=Math.min(1,t*4),y=t0+A/2;c.save();c.translate(SW/2,y);c.scale(.4+.6*k,.4+.6*k);box(c,0,0,w,h,u*.3,'#FFFDF6','#F0E7D2');for(let i=0;i<n;i++){const q=W[i],j=q.hop?Math.max(0,1-(T-q.hop)*1.3)*Math.abs(Math.sin((T-q.hop)*8)):0;word(c,q.x.w,0,-h/2+u*.45+rh*(i+.5)-j*u*.3,w*.86,rh*.62);if(i){c.strokeStyle='#C4B5FD';c.lineWidth=3;c.beginPath();c.moveTo(-w*.42,-h/2+u*.45+rh*i);c.lineTo(w*.42,-h/2+u*.45+rh*i);c.stroke()}}c.restore()}
    else if(ph==='go'||ph==='ok'){const n=P.want,s=u*.62,y=demo?H-u*.6:t0+s*.5;for(let i=0;i<n;i++){const x=SW/2+(i-(n-1)/2)*s*1.5;c.beginPath();c.arc(x,y,s*.5,0,7);c.fillStyle=i<got?'#4ADE80':'rgba(255,255,255,.85)';c.fill();c.strokeStyle=MS_INK;c.lineWidth=3;c.stroke()}}}}}};
 function step(dt){finger=null;if(shade){shade+=dt*1.6;if(shade>2)shade=0}if(M&&(mode==='play'||mode==='end'&&!demo))M.step(dt)}
 function draw(c){const{W,H}=S;msCover(c,msPic(`art/${P.bg}.webp`),W,H,.7);c.fillStyle=P.k==='pair'||P.k==='list'&&!P.sea?'rgba(30,16,70,.22)':'rgba(30,16,70,.1)';c.fillRect(-20,-20,W+40,H+40);if(M)M.draw(c);if(demo&&finger)msHand(c,finger.x+u*.2,finger.y+u*.1,Math.max(44,u*1.3),auto>.8);if(shade){const k=1-Math.abs(1-shade);c.fillStyle=`rgba(30,16,70,${Math.max(0,Math.min(1,k*1.4))})`;c.fillRect(-20,-20,W+40,H+40)}}
 S.start();hud();if(demo){u=Math.min(S.W,S.H)/8;open();M.size()}else{S.shout(MEM_P[lv].n0+(/[!?]$/.test(MEM_P[lv].n0)?'':' !'),1300);S.later(open,750)}
 window[demo?'_miniDemo':'_mem']={S,M:()=>M,state:()=>({mode,lives,done,total,k:P.k,leg})}}
