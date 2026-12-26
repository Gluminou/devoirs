/* ---------- home ---------- */
// What her victories unlocked, oldest first, for the kinds given ('S' stickers, 'ARC' clothes): each category's
// victory v brought ladderOf(cat)[v-1]; its time is that of the matching won Test in devoirs.tests (id = 't' + time in base 36).
// Victories older than the log count as oldest. The home boxes show the last three (Glums: "les derniers unlock").
function lastUnlocks(cats,kinds){const T=store.get(TKEY,[]),out=[];
 cats.filter(hasGear).forEach(c=>{const w=wins(c),ts=T.filter(x=>(x.a===c||c==='dictee'&&x.bo)&&x.win).map(x=>parseInt(String(x.id).slice(1),36)||0);
  ladderOf(c).slice(0,w).forEach((e,i)=>{if(!kinds.includes(e[0]))return;const k=ts.length-(w-(i+1));out.push({c,e,t:k>=1?ts[k-1]:0,v:i+1})})});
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
 // no more « X sur Y » under the names (backlog JEU-24, Glums 2026-12-22): a picture and a name, like the activities
 // JEU-101: one big drawing per tile tried in 4.151; Glums 26/12 « je n'aime pas un dessin par box, reviens à la version
 // précédente »: the treasures show their three drawings again (only the activities keep their bigger drawing)
 const face=`<span class="stk face mascot">${avatarSVG('',0,null,{noPet:true,head:true})}</span>`;
 const tile=(go,col,pics,title,cls)=>`<button class="tile${cls?' '+cls:''}" data-go="${go}" style="background:var(${col})"><span class="tstk">${pics||'<span class="stk empty"></span>'}</span><span><b>${title}</b></span></button>`;
 return `<div class="tiles coll">
  ${tile('#perso','--t-perso',face,made?tt('Moi'):tt('Crée ton personnage !'))}
  ${tile('#garderobe','--t-wardrobe',wshow.map(x=>`<span class="stk wit">${wearPicture(x)}</span>`).join(''),tt('Ma garde-robe'),'wardrobe')}
  ${tile('#familiers','--t-pets',petShow.map(p=>`<span class="stk">${petPicture(p.cat,p.i,p.stage)}</span>`).join(''),tt('Mes familiers'))}
  ${tile('#bestiaire','--t-best',won.map(x=>`<span class="stk">${monsterSVG(x.lvl,x.a,x.lang)}</span>`).join(''),tt('Mon bestiaire'))}
  ${tile('#themes','--t-themes',thShow.map(t=>`<span class="stk tw">${themeSwatch(t.c,t.i)}</span>`).join(''),tt('Mes thèmes'))}
  ${tile('#album','--t-album',stk.map(k=>`<span class="stk">${stickerArt(k)}</span>`).join(''),tt('Mes stickers'))}
  ${(()=>{const D=dipAll(),L=dipList();/* 4.105 (JEU-04): diplomas, a wide tile under the six */
   return tile('#diplomes','--t-dipl',L.filter(x=>D[x.id]).slice(-3).map(x=>`<span class="stk dipk">${dipThumb(x)}</span>`).join(''),tt('Mes diplômes'))})()}
  ${(()=>{const M=Object.keys(MINI),h=M.filter(miniHave);/* JEU-10: the mini-games, next to the diplomas */
   return tile('#minijeux','--t-mini',h.slice(-3).map(c=>`<span class="stk dipk mini">${miniArt(c)}</span>`).join(''),tt('Mes mini-jeux'))})()}
  ${fxCats().length?fxTile(tile):'' /* JEU-67: Mes effets, once a shown subject has effects */}</div>`}
/* ---------- Espace parents, on the home page ---------- */
// Backlog PAR-12 (Glums 2026-12-21): « Réglages de la dictée », « Envoyer des devoirs », « Voix » and « Journal d'usage »
// leave the Espace parents (their pages stay at their address); « Choix des matières », « Choix de la langue »,
// « Restauration des sauvegardes ». (The « Admin » part left for its own page, opened from the footer: PAR-18, 26-admin.js.)
// Backlog PAR-13: in the order a parent looks: this week at a glance, the level of each subject (a subject not started
// yet is greyed), what waits for them (sleeping monsters, Tests left unfinished), the detailed follow-up, the settings.
function parentsPanel(){const d0=new Date();d0.setDate(d0.getDate()-6);const from=dstr(d0),cats=Object.keys(CATS).filter(isShown);
 const T=store.get(TKEY,[]).filter(x=>x.d>=from&&cats.some(c=>isAct(x,c))),min=cats.reduce((a,c)=>a+minutesWeek(c),0),won=T.filter(x=>x.win).length,ns=starts().filter(x=>x.p.d>=from).length;
 const week=`<div class="pweek${ns?' four':''}"><span><b>${min}</b> ${tt('min')}</span>${ns?`<span><b>${ns}</b> ${pl(ns,tt('premier combat'),tt('premiers combats'))}</span>`:''}<span><b>${T.length}</b> ${pl(T.length,tt('test'),tt('tests'))}</span><span><b>${won}</b> ${pl(won,tt('victoire'),tt('victoires'))}</span></div>`;
 // PAR-16 (Glums 2026-12-21): « À surveiller » is laid out like the table above (same subject column, same icons),
 // one row per sleeping monster or unfinished Test, the details under it in small
 const subj=(c,l)=>`<b>${CATS[c].icon} ${l?`<span class="wl">${esc(CATS[c].name)} </span>${LANGS[l].flag} ${esc(LANGS[l].name)}<span class="wl">${l==='zh-CN'?' (zhōngwén)':''}</span>`:esc(CATS[c].name)}</b>`;
 const watch=[(()=>{const l=cdAll();return l.length?`<div class="cdpar"><p class="psub">😴 ${tt('Monstres en sieste (un test raté : les exercices les réveillent)')}</p>${l.map(x=>{const v={ok:x.c.ex.filter(e=>e.ok).length,n:x.c.ex.length};
   return `<div class="prow pw">${subj(x.cat,x.lang)}<span class="pwd"><span>${esc(monsterName(x.c.L,x.cat,x.lang))}</span><small>${v.n>1?tt('{ok} / {n} exercices :',v):tt('{ok} / {n} exercice :',v)} ${x.c.ex.map(e=>esc(cdLabel(x.cat,e.id)[1])+(e.ok?' ✓':'')).join(', ')}</small></span><button class="btn" data-wake="${esc(cdKey(x.cat,x.lang))}">⏰ ${tt('Réveiller')}</button></div>`}).join('')}</div>`:''})(),
  (()=>{const l=runAll();return l.length?`<div class="cdpar"><p class="psub">⚔️ ${tt('Tests quittés avant la fin (ils reprennent là où elle les a laissés)')}</p>${l.map(x=>{const r=x.r,left=(r.p||0)+1,v={i:r.i,n:r.qs.length,ok:r.ok};
   return `<button class="prow pw" data-go="#suivi/${x.cat}${x.lang?'/'+x.lang:''}">${subj(x.cat,x.lang)}<span class="pwd"><span>${tt('niveau {L}',{L:r.L})} · ${pl(r.i,tt('{i} question sur {n}',v),tt('{i} questions sur {n}',v))}, ${r.ok>1?tt('{ok} justes',v):tt('{ok} juste',v)}</span><small>${tt('commencé {when}',{when:esc(whenText(r.d))})} · ${left>1?tt('quitté {k} fois',{k:left}):tt('quitté 1 fois')}</small></span><span></span></button>`}).join('')}</div>`:''})()].join('');
 return `<div class="pbtns one phand"><button class="btn" id="handback">👋 ${tt("Rendre l'appareil à l'enfant")}</button></div>${bilan3()}${typeof firstRecap==='function'?firstRecap():''}<p class="psec">${tt('Ces 7 derniers jours')}</p>${week}${weekDigest(cats,from,T)}
  <div class="psech"><p class="psec">${tt('Niveau par matière')}</p>${(()=>{const by=store.get('devoirs-local.psort','lvl');return `<div class="psort">${['lvl','cat'].map(k=>`<button class="chip" data-psort="${k}" aria-pressed="${(by==='lvl')===(k==='lvl')}">${k==='lvl'?tt('Niveau le plus haut'):tt('Par matière')}</button>`).join('')}</div>`})()}</div>
  ${(()=>{const by=store.get('devoirs-local.psort','lvl'),rows=Object.keys(CATS).filter(isShown).flatMap(c=>catLangs(c).map(l=>({c,l,L:level(c,l)})));
   // Glums (20 Dec 2026): highest level first by default; « Par matière » gives back the order of the tiles
   if(by==='lvl')rows.sort((a,b)=>b.L-a.L);
   return `<div class="ptable"><div class="prow phead" aria-hidden="true"><span>${tt('Matière')}</span><span><span class="wl">${tt('Niveau')}</span><span class="ws">${tt('Niv.')}</span></span><span><span class="wl">${tt('Dernier test')}</span><span class="ws">${tt('Test')}</span></span><span><span class="wl">${tt('7 derniers jours')}</span><span class="ws">${tt('7 jours')}</span></span></div>${rows.map(({c,l,L})=>{const t=lastTest(c,l),m=minutesWeek(c,l),st=store.get(placeKey(c,l),null);
   return `<button class="prow${t||m?'':' pnone'}" data-go="#suivi/${c}${l?'/'+l:''}">${subj(c,l)}<span>${L}<span class="wl"> · ${levelText(c,L,l)}</span></span><span>${t?`${t.ok}/${t.n} · <span class="wl">${whenText(t.d)}</span><span class="ws">${whenShort(t.d)}</span>`:st?`<small>${tt('premier combat')}</small>`:'–'}</span><span>${m} min</span></button>`}).join('')}</div>`})()}
  ${watch?`<p class="psec">${tt('À surveiller')}</p>${watch}`:''}
  <div class="pbtns one"><button class="btn main" data-go="#suivi">📊 ${tt('Suivi détaillé')}</button></div>
  <p class="psec">${tt('Réglages')}</p>
  <div class="pbtns">${SBX?'':`<button class="btn" data-go="#matieres">📚 ${tt('Choix des matières')}</button><button class="btn" data-go="#langue">🌍 ${tt('Choix de la langue')}</button><button class="btn" data-go="#sauvegardes">💾 ${tt('Restauration des sauvegardes')}</button><button class="btn" data-go="#enfants">👨‍👩‍👧 ${tt('Les enfants')}</button>${window.mmCompte?`<button class="btn" data-go="#compte">🔑 ${tt('Compte')}</button>`:''}`}</div>
  <div class="pspeed"><label for="vspd">🔊 ${tt('Vitesse des voix')}</label><div class="pspr"><small>${tt('Plus lente')}</small><input type="range" id="vspd" min="0.7" max="1.3" step="0.1" value="${VSPD()}"><small>${tt('Plus rapide')}</small></div><button class="btn" id="vspdt">${tt('Écouter')}</button></div>
  <label class="pspeed pchrono"><span>⏱ ${tt("Afficher le temps passé aujourd'hui")}<small>${tt("Un petit compteur sur tous les écrans, remis à zéro chaque jour. Il s'arrête quand personne ne touche l'écran.")}</small></span><input type="checkbox" class="pswitch" id="chronosw"${chronoOn()?' checked':''}></label>
  ${missionSetting()}
  ${classSetting()}${seanceSetting()}`}
// « 3 sur 12 » on the home tiles
const ofN=(n,m)=>tt('{n} sur {m}',{n,m});
// singular or plural: French says « 0 test », English « 0 tests » (pl(n, singular, plural), both written with tt)
const pl=(n,one,many)=>(UIL==='fr'?n>1:n!==1)?many:one;
// « Mes activités »: one tile per subject. Backlog ART-12 (Glums 2026-12-21): the icon and the subject's name only,
// no « Exercice et test » under it. The new home (JEU-16) shows them under its tab, without the title.
function actTiles(noTitle){const T=shown().map(k=>[k,...SECTIONS[k]]);return `${noTitle?'':`<h2 class="homesect acts">${tt('Mes activités')}</h2>`}<div class="tiles acts">
  ${T.map(t=>`<button class="tile" data-go="#${t[0]}" style="background:var(${t[4]})"><span class="ic">${t[1]}</span><span><b>${t[2]}</b></span>${missionBadge(t[0])}</button>`).join('')}</div>`}
/* Backlog JEU-16 (Glums' choice E, 2026-12-21): the greeting, then her character big and still in the middle (touching
   her opens Mon personnage), then two tabs « Mes activités » / « Mes trésors » over pages that slide sideways: the
   activities (3 columns on the iPad, 2 on a phone), then the eight collection tiles, all the same size (ART-11: 4
   columns on the iPad; on a phone two pages of 4). Under the pages a small round yellow arrow that nudges, and dots.
   In landscape, her character on the left and the pages on the right. The page she was on is kept while the app is
   open (back from the wardrobe, she is still on her treasures). JEU-23 (Glums 2026-12-22): the game takes the whole
   height of the screen, down to the sync line; Espace parents is a button on the title's line (parentsOpen). */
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
 const html=`<div class="hwrap"><div class="hgreet">${who?`<p class="hello">${tt('Bonjour {name} !',{name:esc(who)})}${homeResume()||dayEndBtn()||`<small>${tt("Qu'est-ce qu'on fait aujourd'hui ?")}</small>`}</p>`:''}${famChip()}</div>
 <div class="hhero"><button class="moihero" data-go="#perso" aria-label="${esc(nm||tt('Mon personnage'))}"><span class="mhav mascot m-idle">${avatarSVG('').replace('viewBox="0 0 120 160"','viewBox="0 10 160 150"').replace(/<\/svg>\s*$/,misWear()+'</svg>')}</span></button></div>
 <div class="hpanel"><div class="htabs"><button data-pg="0"><span class="ti">${ico('satchel')}</span>${tt('Mes activités')}</button><button data-pg="1"><span class="ti">${ico('chest')}</span>${tt('Mes trésors')}</button></div>
  <div class="htrack"><div class="hrail"><section class="hpage">${actTiles(true)}</section><section class="hpage hp2">${coll}</section><section class="hpage hp3">${coll}</section></div></div>
  <div class="hnav"><button class="hgo l" aria-label="${tt('Page précédente')}">${HARROW}</button><div class="hdots"><span></span><span></span><span class="d3"></span></div><button class="hgo r" aria-label="${tt('Page suivante')}">${HARROW}</button></div></div></div>
 <details class="results adult" id="suivihome"${store.get(SUIVI_K(),false)&&pgateOk()?' open':' hidden'}><summary><h2>👨‍👩‍👧 ${tt('Espace parents')}</h2><span class="fold">▾</span></summary>
  ${parentsPanel()}</div></details>`;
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
 view().querySelectorAll('[data-wake]').forEach(b=>b.onclick=()=>{store.set(b.dataset.wake,null);home()});
 view().querySelectorAll('[data-psort]').forEach(b=>b.onclick=()=>{store.set('devoirs-local.psort',b.dataset.psort);home()});
 {const c=$('chronosw');if(c)c.onchange=()=>{store.set(CHRONO_K,c.checked);chronoDraw()}} // PAR-17
 {const c=$('defisw');if(c)c.onchange=()=>store.set('devoirs.missionoff',!c.checked)} // JEU-54
 seanceWire();classWire(); // PAR-05, CON-74
 famWire(); // PAR-02
 {const r=$('vspd'),say=()=>speak(tt('Bonjour ! Voici la vitesse de la voix.'),UI_VOICE,.9);if(r){r.onchange=()=>{store.set(VSPD_K,Math.round(+r.value*10)/10);say()};$('vspdt').onclick=say}} // SON-07
 {const b=$('handback');if(b)b.onclick=handBack} // PAR-48
 bilanWire(); // PAR-45
 {const b=$('hfini');if(b)b.onclick=()=>{sfx('pop');firstEnd(true)}} // PAR-44
 const d=$('suivihome');
 // PAR-04: an adult opens it (it reopens by itself only within the 15 minutes of an answered gate)
 if(d)d.addEventListener('toggle',()=>{store.set(SUIVI_K(),d.open);if(!d.open){d.hidden=true;scrollTo({top:0,behavior:'smooth'})}});
 homeTail()}
let HOMEKEEP={};
// what home() does each time, the page being new or kept: the Parents button of the title line, the first launch,
// then what she won and has not seen yet, and the guided tour
function homeTail(){const pb=$('parbtn');pb.hidden=false;pb.classList.remove('hand');pb.innerHTML=`${ico('parents')}<span>${tt('Parents')}</span>`;pb.setAttribute('aria-label',tt('Espace parents'));pb.onclick=parentsOpen;chronoPlace();
 if(ftueNeeded()){ftueOpen();return}
 setTimeout(()=>{if(location.hash!==''&&location.hash!=='#')return;pendingReveals();homeTourMaybe()},700)}
// TEC-29 (app-common updates.js): the floating « Mettre à jour » bar shows only on the home page, never over a question
// or a game; the footer keeps its button. Re-checked by updates.js at every change of screen.
window.APP_UPDATE_BAR_OK=function(){const h=location.hash;return h===''||h==='#'};
// JEU-83 (Glums 23/12, from the ChatGPT test): a fight left halfway, or a monster asleep, shows on home in place of the
// question under the greeting: one button with that monster, straight to its page. The five subjects stay as they are.
function homeResume(){for(const cat of Object.keys(CATS).filter(isShown))for(const l of langCat(cat)?catLangs(cat):['']){const lang=l||undefined;
  const go=`#${cat}/test${l?'/'+l:''}`,L=level(cat,lang),mon=`<span class="hrmon">${monsterSVG(L,cat,lang)}</span>`;
  if(runGet(cat,lang))return `<button class="hresume" data-go="${go}">${mon}${tt('On reprend ?')}</button>`;
  // JEU-92 (25/12): after a lost fight, the one exercise that helps, named and opened in one touch (not the Test page)
  const c=cdOf(cat,lang);if(c){const e=c.ex.find(x=>!x.ok&&!cdGone(cat,x)),r=e?cdRoute(cat,e.id):'',name=tt('Réveille {name}',{name:esc(monsterName(L,cat,lang))});
   if(r)return `<button class="hresume hrhelp" data-go="${r}">${mon}<span class="hrtx">${name}<small>${esc(cdLabel(cat,e.id)[1])}</small></span></button>`;
   return `<button class="hresume" data-go="${go}">${mon}${name}</button>`}}
 return ''}
