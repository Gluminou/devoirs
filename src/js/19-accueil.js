/* ---------- home ---------- */
// What her victories unlocked, oldest first, for the kinds given ('S' stickers, 'ARC' clothes): each category's
// monster v brought ladderOf(cat)[v-1]; its time is that of its won Test in devoirs.tests (id = 't' + time in base 36). Where
// every victory is one more row (sumCat), the last ones are the last won Tests.
// Victories older than the log count as oldest. The home boxes show the last three (Glums: "les derniers unlock").
function lastUnlocks(cats,kinds){const T=store.get(TKEY,[]),out=[];
 cats.filter(hasGear).forEach(c=>{const W=rowsWon(c),L=ladderOf(c),won=T.filter(x=>(x.a===c||c==='dictee'&&x.bo)&&x.win),at=x=>x?parseInt(String(x.id).slice(1),36)||0:0;
  W.forEach((v,i)=>{const e=L[v-1];if(!e||!kinds.includes(e[0]))return;out.push({c,e,t:at(sumCat(c)?won[won.length-W.length+i]:won.find(x=>x.lvl===v-1)),v})});
  plusOf(c).forEach(e=>{if(kinds.includes(e[0]))out.push({c,e,t:0,v:0})})});
 return out.sort((a,b)=>a.t-b.t||a.v-b.v)}
// Every home box keeps its title on one line and its text on one line, all boxes with the same sizes (Glums):
// start big and go down a pixel at a time until nothing is cut.
function fitHome(){const v=view(),T=[...v.querySelectorAll('.tiles.acts .tile b,.tiles.coll .tile b')],S=[...v.querySelectorAll('.tiles.acts .tile small,.tiles.coll .tile small')];if(!T.length)return;
 const fit=(els,k,max,min)=>{let z=max;v.style.setProperty(k,z+'px');
  // the first measure gives nearly the right size at once (each try lays the page out again: slow on an iPad)
  const r=Math.min(1,...els.filter(e=>e.scrollWidth>e.clientWidth+.5).map(e=>e.clientWidth/e.scrollWidth));if(r<1)v.style.setProperty(k,(z=Math.max(min,Math.min(max-1,Math.floor(max*r)+1)))+'px');
  while(z>min&&els.some(e=>e.scrollWidth>e.clientWidth+.5))v.style.setProperty(k,(--z)+'px')};
 fit(T,'--tb',26,12);fit(S,'--ts',17,10)}
window.addEventListener('resize',()=>{clearTimeout(fitHome._t);fitHome._t=setTimeout(()=>{fitHome();if(homePages().length)homeTo(homePg,true)},120)});
// Under her character, six tiles (Glums 4.45): Moi, Ma garde-robe, Mes familiers, Mon bestiaire, Mes thèmes,
// Mes stickers, each with a few pictures of what she has; 3 columns on a large screen, 2 on a phone.
function collTiles(){const cats=pickCats(),pets=myPets(),cur=myPet(),made=!!store.get('devoirs.avatar',null);
 const petShow=(cur?[cur,...pets.filter(p=>!(p.cat===cur.cat&&p.i===cur.i))]:pets).slice(0,3);
 // the last monsters she beat, from her tests (each won test names the level of its monster)
 const won=store.get(TKEY,[]).filter(x=>x.win&&cats.includes(x.a)&&x.lvl!=null).slice(-3).reverse();
 const ths=[];cats.filter(c=>THEMES[c]).forEach(c=>gearState(c).themes.forEach(i=>ths.push({c,i})));const tcur=themeRef();
 const thShow=(tcur?[tcur,...ths.filter(t=>!(t.c===tcur.cat&&t.i===tcur.i))].map(t=>t.cat!==undefined?{c:t.cat,i:t.i}:t):ths).slice(0,2);
 const m=myStickers(),rec=lastUnlocks(Object.keys(CATS),'S').map(u=>'s:'+u.c+':'+u.e.slice(1)).filter(k=>m.includes(k)),stk=[...m.filter(k=>k[0]==='m'),...rec].slice(-3);
 const all=wardrobe(),id=x=>x.c+':'+x.s+':'+x.j,wrec=lastUnlocks(Object.keys(EQUIP),'ARC').map(u=>{const k=u.e[0],j=+u.e.slice(1);return{s:k==='R'?'robe':k==='C'?'shoes':slotOf(u.c,j),c:u.c,j}}).filter(x=>all.some(y=>id(y)===id(x))),wshow=[...all.filter(x=>!wrec.some(y=>id(y)===id(x))),...wrec].slice(-3);
 // JEU-137: nothing won yet in a tile = the first treasure of that kind to win, its shadow (never an
 // empty dashed box, which looked like a missing picture). No padlock: the tile itself opens
 const first=kinds=>{for(const c of cats)for(const e of ladderOf(c))if(kinds.includes(e[0]))return{c,k:e[0],j:+e.slice(1)}},
  soon=(kinds,pic,cls)=>{const x=first(kinds);return x?`<span class="stk soon${cls||''}"><span class="soonp">${pic(x)}</span></span>`:''},
  c0=cats.find(isShown)||cats[0],l0=c0&&(catLangs(c0)[0]||undefined),d0=()=>dipList().find(x=>!x.grand);
 // no more « X sur Y » under the names (backlog JEU-24, Glums 2026-12-22): a picture and a name, like the activities
 // JEU-101: one big drawing per tile tried in 4.151; Glums 26/12 « je n'aime pas un dessin par box, reviens à la version
 // précédente »: the treasures show their three drawings again (only the activities keep their bigger drawing)
 const face=`<span class="stk face mascot">${avatarSVG('',0,null,{noPet:true,head:true})}</span>`;
 const tile=(go,col,pics,title,cls)=>`<button class="tile${cls?' '+cls:''}" data-go="${go}" style="background:var(${col})"><span class="tstk">${pics||'<span class="stk empty"></span>'}</span><span><b>${title}</b></span></button>`;
 return `<div class="tiles coll">
  ${tile('#perso','--t-perso',face,made?tt('Moi'):tt('Crée ton personnage !'))}
  ${tile('#garderobe','--t-wardrobe',wshow.map(x=>`<span class="stk wit">${wearPicture(x)}</span>`).join('')||soon('ARC',x=>wearPicture({s:x.k==='R'?'robe':x.k==='C'?'shoes':slotOf(x.c,x.j),c:x.c,j:x.j})),tt('Ma garde-robe'),'wardrobe')}
  ${tile('#familiers','--t-pets',petShow.map(p=>`<span class="stk">${petPicture(p.cat,p.i,p.stage)}</span>`).join('')||soon('F',x=>petPicture(x.c,x.j,0)),tt('Mes familiers'))}
  ${tile('#bestiaire','--t-best',won.map(x=>`<span class="stk">${monsterSVG(x.lvl,x.a,x.lang)}</span>`).join('')||(c0?`<span class="stk soon"><span class="soonp">${monsterSVG(0,c0,l0)}</span></span>`:''),tt('Mon bestiaire'))}
  ${tile('#themes','--t-themes',thShow.map(t=>`<span class="stk tw">${themeSwatch(t.c,t.i)}</span>`).join('')||soon('T',x=>themeSwatch(x.c,x.j),' tw'),tt('Mes thèmes'))}
  ${tile('#album','--t-album',stk.map(k=>`<span class="stk">${stickerArt(k)}</span>`).join('')||soon('S',x=>stickerArt('s:'+x.c+':'+x.j)),tt('Mes stickers'))}
  ${(()=>{const D=dipAll(),L=dipList();/* 4.105 (JEU-04): diplomas, a wide tile under the six */
   return tile('#diplomes','--t-dipl',L.filter(x=>D[x.id]).slice(-3).map(x=>`<span class="stk dipk">${dipThumb(x)}</span>`).join('')||(d0()?`<span class="stk dipk soon"><span class="soonp">${dipThumb(d0())}</span></span>`:''),tt('Mes diplômes'))})()}
  ${(()=>{const M=Object.keys(MINI),h=M.filter(miniHave);/* JEU-10: the mini-games, next to the diplomas */
   return tile('#minijeux','--t-mini',h.slice(-3).map(c=>`<span class="stk dipk mini">${miniArt(c)}</span>`).join('')||(M[0]?`<span class="stk dipk mini soon"><span class="soonp">${miniArt(M.find(c=>isShown(c))||M[0])}</span></span>`:''),tt('Mes mini-jeux'))})()}
  ${fxCats().length?fxTile(tile):'' /* JEU-67: Mes effets, once a shown subject has effects */}</div>`}
// « 3 sur 12 » on the home tiles
const ofN=(n,m)=>tt('{n} sur {m}',{n,m});
// singular or plural: French says « 0 test », English « 0 tests » (pl(n, singular, plural), both written with tt)
const pl=(n,one,many)=>(UIL==='fr'?n>1:n!==1)?many:one;
// « Mes activités »: one tile per subject. Backlog ART-12 (Glums 2026-12-21): the icon and the subject's name only,
// no « Exercice et test » under it. The new home (JEU-16) shows them under its tab, without the title.
function actTiles(noTitle){const T=shown().map(k=>[k,...SECTIONS[k]]);return `${noTitle?'':`<h2 class="homesect acts">${tt('Mes activités')}</h2>`}<div class="tiles acts">
  ${T.map(t=>{const lk=subjectLocked(t[0]);return `<button class="tile${lk?' shut':''}" data-go="#${t[0]}" style="background:var(${t[4]})"><span class="ic">${t[1]}</span><span><b>${t[2]}</b></span>${lk?lockBadge(0):missionBadge(t[0])}</button>`}).join('')}</div>`}
/* Backlog JEU-16 (Glums' choice E, 2026-12-21): the greeting, then her character big and still in the middle (touching
   her opens Mon personnage), then two tabs « Mes activités » / « Mes trésors » over pages that slide sideways: the
   activities (3 columns on the iPad, 2 on a phone), then the eight collection tiles, all the same size (ART-11: 4
   columns on the iPad; on a phone two pages of 4). Under the pages a small round yellow arrow that nudges, and dots.
   In landscape, her character on the left and the pages on the right. The page she was on is kept while the app is
   open (back from the wardrobe, she is still on her treasures). JEU-23 (Glums 2026-12-22): the game takes the whole
   height of the screen, down to the sync line; Espace parents is a button on the title's line (parentsOpen); a page of its own since PAR-73. */
const HARROW='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18 H26 V8 L44 24 L26 40 V30 H8 Z" fill="#fff" stroke="#2A2340" stroke-width="4" stroke-linejoin="round"/></svg>';
let homePg=0;
// the pages actually shown (2 on a large screen, 3 on a phone) and a way to slide to one of them, for the guided tour
const homePages=()=>[...view().querySelectorAll('.hpage')].filter(x=>x.offsetParent);
// JEU-22 (Glums 2026-12-22: « il y a du délai dans le passage des pages »): the pages are one strip moved by a CSS
// transform, no longer a native scroll, whose snap was slow and lit the tab only once everything had stopped. The tab
// and the dots change at once, the strip follows the finger and settles in 0.2 s (.hrail in styles.css).
function homeTo(i,instant){const rl=view().querySelector('.hrail');if(!rl)return;const P=homePages();i=Math.max(0,Math.min(P.length-1,i));homePg=i;
 rl.classList.toggle('now',!!instant);rl.style.setProperty('--pg',i);rl.style.setProperty('--dx','0px');P.forEach((p,k)=>{p.inert=k!==i});homeMarks(i)}
// a sideways drag on the pages; an up and down one still scrolls the screen (touch-action:pan-y)
function homeSwipe(tr){const rl=tr.querySelector('.hrail');let d=null,eat=false,wheelT=0;
 tr.addEventListener('pointerdown',e=>{eat=false;if(e.isPrimary&&!e.button)d={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,on:false,dx:0}});
 tr.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.on){if(Math.abs(dx)<8||Math.abs(dx)<=Math.abs(dy))return;d.on=true;d.x+=Math.sign(dx)*8;tr.setPointerCapture(d.id);rl.classList.add('now')}
  d.dx=e.clientX-d.x;const end=d.dx>0?homePg===0:homePg===homePages().length-1;rl.style.setProperty('--dx',(end?d.dx/4:d.dx)+'px')});
 const up=e=>{if(!d||e.pointerId!==d.id)return;const {on,dx,t}=d;d=null;if(!on)return;eat=true;setTimeout(()=>{eat=false},50);
  const far=Math.abs(dx)>tr.clientWidth*.25||(Math.abs(dx)>24&&Math.abs(dx)/Math.max(1,e.timeStamp-t)>.3);
  homeTo(homePg+(e.type==='pointerup'&&far?(dx<0?1:-1):0))};
 tr.addEventListener('pointerup',up);tr.addEventListener('pointercancel',up);
 tr.addEventListener('click',e=>{if(eat){eat=false;e.preventDefault();e.stopPropagation()}},true); // the end of a drag is not a tap on a tile
 tr.addEventListener('dragstart',e=>e.preventDefault());
 tr.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();if(e.timeStamp-wheelT>400&&Math.abs(e.deltaX)>12)homeTo(homePg+Math.sign(e.deltaX));wheelT=e.timeStamp},{passive:false})}
function homeMarks(i){const v=view(),n=homePages().length;v.querySelectorAll('.htabs button').forEach((b,k)=>b.setAttribute('aria-pressed',String((k===0)===(i===0))));
 v.querySelectorAll('.hdots span').forEach((d,k)=>d.classList.toggle('on',k===i));const r=v.querySelector('.hgo.r'),l=v.querySelector('.hgo.l');if(r)r.classList.toggle('off',i>=n-1);if(l)l.classList.toggle('off',i===0)}
function home(){header(tt('Monstres Malins|nom de l\'app'),'');
 if(tutoPending())return tutoRun(); // first launch, PAR-25: the tutorial fight before the subjects
 if(tutoEggPending()){view().innerHTML='';return tutoEgg()} // PAR-43: the egg not chosen yet comes back
 if(ftuePicking())return homePick(); // first launch, backlog PAR-08: until her first fight, only the activities
 const made=!!store.get('devoirs.avatar',null),nm=heroName(),who=nm||childName(),coll=collTiles();
 const html=`<div class="hwrap"><div class="hgreet">${who?`<p class="hello">${tt('Bonjour {name} !',{name:esc(who)})}<small>${tt("Qu'est-ce qu'on fait aujourd'hui ?")}</small></p>`:''}${famChip()}${misChip()}</div>
 <div class="hhero"><button class="moihero" data-go="#perso" aria-label="${esc(nm||tt('Mon personnage'))}"><span class="mhav mascot m-idle">${avatarSVG('').replace('viewBox="0 0 120 160"','viewBox="0 10 160 150"').replace(/<\/svg>\s*$/,misWear()+'</svg>')}</span></button></div>
 <div class="hpanel"><div class="htabs"><button data-pg="0"><span class="ti">${ico('satchel')}</span>${tt('Mes activités')}</button><button data-pg="1"><span class="ti">${ico('chest')}</span>${tt('Mes trésors')}</button></div>
  <div class="htrack"><div class="hrail"><section class="hpage">${actTiles(true)}</section><section class="hpage hp2">${coll}</section><section class="hpage hp3">${coll}</section></div></div>
  <div class="hnav"><button class="hgo l" aria-label="${tt('Page précédente')}">${HARROW}</button><div class="hdots"><span></span><span></span><span class="d3"></span></div><button class="hgo r" aria-label="${tt('Page suivante')}">${HARROW}</button></div></div></div>`;
 // JEU-35 (Glums 2026-12-22, « les icônes s'affichent avec un délai »): coming back to the same home, the page built
 // last time is put back as it was, with its pictures already drawn and its buttons already wired. Rebuilding it made
 // new picture elements that the iPad draws a moment later, and cost a few hundred milliseconds of script.
 const sig=html.replace(/\bnl\d+/g,'nl')+'|'+UIL+'|'+innerWidth+'x'+innerHeight;
 if(HOMEKEEP.sig===sig&&HOMEKEEP.nodes){view().replaceChildren(...HOMEKEEP.nodes);homeTo(Math.min(homePg,homePages().length-1),true);homeTail();return}
 view().innerHTML=html;HOMEKEEP={sig,nodes:[...view().childNodes]};
 fitBoxes(view());fitHome();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitHome);view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 {const v=view();homeSwipe(v.querySelector('.htrack'));
  v.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{sfx('pop');homeTo(+b.dataset.pg)});
  v.querySelector('.hgo.r').onclick=()=>{sfx('pop');homeTo(homePg+1)};v.querySelector('.hgo.l').onclick=()=>{sfx('pop');homeTo(homePg-1)};
  homeTo(Math.min(homePg,homePages().length-1),true)}
 famWire(); // PAR-02
 misChipWire(); // JEU-128
 homeTail()}
let HOMEKEEP={};
// what home() does each time, the page being new or kept: the Parents button of the title line, the first launch,
// then what she won and has not seen yet, and the guided tour
function homeTail(){const pb=$('parbtn');pb.hidden=false;pb.classList.remove('hand');pb.innerHTML=`${ico('parents')}<span>${tt('Parents')}</span>`;pb.setAttribute('aria-label',tt('Espace parents'));pb.onclick=parentsOpen;avisBadge(pb);saveMark();chronoPlace();
 if(ftueNeeded()){ftueOpen();return}
 setTimeout(()=>{if(location.hash!==''&&location.hash!=='#')return;pendingReveals();homeTourMaybe();avisHome()},700)} // BIZ-59: avisHome
// TEC-29 (app-common updates.js): the floating « Mettre à jour » bar shows only on the home page, never over a question
// or a game; the footer keeps its button. Re-checked by updates.js at every change of screen.
window.APP_UPDATE_BAR_OK=function(){const h=location.hash;return h===''||h==='#'};
// JEU-132 (Glums 26/12): no monster to wake and no fight to finish on home (JEU-83, JEU-92, JEU-126 had put one there):
// a child did not want it next to her character, and no other place suited. The subject's own page says both.
