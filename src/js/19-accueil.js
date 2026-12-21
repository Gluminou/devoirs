/* ---------- home ---------- */
// What her victories unlocked, oldest first, for the kinds given ('S' stickers, 'AORC' clothes): each category's
// victory v brought ladderOf(cat)[v-1]; its time is that of the matching won Test in devoirs.tests (id = 't' + time in base 36).
// Victories older than the log count as oldest. The home boxes show the last three (Glums: "les derniers unlock").
function lastUnlocks(cats,kinds){const T=store.get(TKEY,[]),out=[];
 cats.filter(isShown).forEach(c=>{const w=wins(c),ts=T.filter(x=>x.a===c&&x.win).map(x=>parseInt(String(x.id).slice(1),36)||0);
  ladderOf(c).slice(0,w).forEach((e,i)=>{if(!kinds.includes(e[0]))return;const k=ts.length-(w-(i+1));out.push({c,e,t:k>=1?ts[k-1]:0,v:i+1})})});
 return out.sort((a,b)=>a.t-b.t||a.v-b.v)}
// Every home box keeps its title on one line and its text on one line, all boxes with the same sizes (Glums):
// start big and go down a pixel at a time until nothing is cut.
function fitHome(){const v=view(),T=[...v.querySelectorAll('.tiles.acts .tile b,.tiles.coll .tile b')],S=[...v.querySelectorAll('.tiles.acts .tile small,.tiles.coll .tile small')];if(!T.length)return;
 const fit=(els,k,max,min)=>{let z=max;v.style.setProperty(k,z+'px');while(z>min&&els.some(e=>e.scrollWidth>e.clientWidth+.5))v.style.setProperty(k,(--z)+'px')};
 fit(T,'--tb',26,12);fit(S,'--ts',17,10)}
window.addEventListener('resize',()=>{clearTimeout(fitHome._t);fitHome._t=setTimeout(fitHome,120)});
// Under her character, six tiles (Glums 4.45): Moi, Ma garde-robe, Mes familiers, Mon bestiaire, Mes thèmes,
// Mes stickers, each with a few pictures of what she has; 3 columns on a large screen, 2 on a phone.
function collTiles(){const cats=pickCats(),pets=myPets(),cur=myPet(),allP=cats.reduce((t,c)=>t+(PETS[c]||[]).length,0),nm=heroName(),made=!!store.get('devoirs.avatar',null);
 const petShow=(cur?[cur,...pets.filter(p=>!(p.cat===cur.cat&&p.i===cur.i))]:pets).slice(0,3);
 // the last monsters she beat, from her tests (each won test names the level of its monster)
 const won=store.get(TKEY,[]).filter(x=>x.win&&cats.includes(x.a)&&x.lvl!=null).slice(-3).reverse(),beaten=cats.reduce((t,c)=>t+wins(c),0);
 const ths=[];cats.filter(c=>THEMES[c]).forEach(c=>gearState(c).themes.forEach(i=>ths.push({c,i})));const tcur=themeRef(),allT=cats.reduce((t,c)=>t+(THEMES[c]||[]).length,0);
 const thShow=(tcur?[tcur,...ths.filter(t=>!(t.c===tcur.cat&&t.i===tcur.i))].map(t=>t.cat!==undefined?{c:t.cat,i:t.i}:t):ths).slice(0,2);
 const m=myStickers(),rec=lastUnlocks(Object.keys(CATS),'S').map(u=>'s:'+u.c+':'+u.e.slice(1)).filter(k=>m.includes(k)),stk=[...m.filter(k=>k[0]==='m'),...rec].slice(-3);
 const w=wardrobe().filter(x=>!x.g),all=wardrobe(),id=x=>x.c+':'+x.s+':'+x.j+':'+x.g,wrec=lastUnlocks(Object.keys(EQUIP),'AORC').map(u=>{const k=u.e[0],j=+u.e.slice(1);return{s:k==='R'?'robe':k==='C'?'shoes':slotOf(u.c,j),c:u.c,j,g:k==='O'?1:0}}).filter(x=>all.some(y=>id(y)===id(x))),wshow=[...all.filter(x=>!wrec.some(y=>id(y)===id(x))),...wrec].slice(-3);
 // every tile says « X sur Y » (Glums 4.47.3): what she has out of what there is to win. Stickers: the themed ones
 // (beaten monsters are counted in the bestiary); bestiary: every monster of the ladder, each dictation language apart.
 const allW=cats.filter(c=>EQUIP[c]).reduce((t,c)=>t+EQUIP[c].length+(ROBES[c]||[]).length+(SHOES[c]||[]).length,0);
 const allM=cats.reduce((t,c)=>t+(langCat(c)?catLangs(c).length:1)*Math.max(monTotal(c),langCat(c)?0:wins(c)),0);
 const nS=m.filter(k=>k[0]==='s').length,allS=cats.filter(c=>STKS()[c]).reduce((t,c)=>t+ladderOf(c).filter(e=>e[0]==='S').length,0);
 const face=`<span class="stk face mascot">${avatarSVG('',0,null,{noPet:true})}</span>`;
 const tile=(go,col,pics,title,line,cls)=>`<button class="tile${cls?' '+cls:''}" data-go="${go}" style="background:var(${col})"><span class="tstk">${pics||'<span class="stk empty"></span>'}</span><span><b>${title}</b><br><small>${line}</small></span></button>`;
 return `<div class="tiles coll">
  ${tile('#perso','--t-perso',face,tt('Moi'),made?esc(nm||tt('Mon personnage')):tt('Crée ton personnage !'))}
  ${tile('#garderobe','--t-wardrobe',wshow.map(x=>`<span class="stk wit">${wearPicture(x)}</span>`).join(''),tt('Ma garde-robe'),ofN(w.length,allW),'wardrobe')}
  ${tile('#familiers','--t-pets',petShow.map(p=>`<span class="stk">${petPicture(p.cat,p.i,p.stage)}</span>`).join(''),tt('Mes familiers'),ofN(pets.length,allP))}
  ${tile('#bestiaire','--t-best',won.map(x=>`<span class="stk">${monsterSVG(x.lvl,x.a,x.lang)}</span>`).join(''),tt('Mon bestiaire'),ofN(beaten,allM))}
  ${tile('#themes','--t-themes',thShow.map(t=>`<span class="stk tw">${themeSwatch(t.c,t.i)}</span>`).join(''),tt('Mes thèmes'),ofN(ths.length,allT))}
  ${tile('#album','--t-album',stk.map(k=>`<span class="stk">${stickerArt(k)}</span>`).join(''),tt('Mes stickers'),ofN(nS,allS))}
  ${(()=>{const D=dipAll(),L=dipList(),n=L.filter(x=>D[x.id]).length;/* 4.105 (JEU-04): diplomas, a wide tile under the six */
   return tile('#diplomes','--t-dipl',L.filter(x=>D[x.id]).slice(-3).map(x=>`<span class="stk dipk">${x.grand?'🏆':'📜'}</span>`).join(''),tt('Mes diplômes'),ofN(n,L.length))})()}
  ${(()=>{const M=Object.keys(MINI).filter(isShown),h=M.filter(miniHave);/* JEU-10: the mini-games, next to the diplomas */
   return tile('#minijeux','--t-mini',h.map(c=>`<span class="stk dipk">${MINI[c].icon}</span>`).join(''),tt('Mes mini-jeux'),ofN(h.length,M.length))})()}</div>`}
/* ---------- Espace parents, on the home page ---------- */
// Backlog PAR-12 (Glums 2026-12-21): « Réglages de la dictée », « Envoyer des devoirs », « Voix » and « Journal d'usage »
// leave the Espace parents (their pages stay at their address); « Choix des matières », « Choix de la langue »,
// « Restauration des sauvegardes »; an « Admin » part at the bottom with « Rejouer le premier lancement ».
// Backlog PAR-13: in the order a parent looks: this week at a glance, the level of each subject (a subject not started
// yet is greyed), what waits for them (sleeping monsters, Tests left unfinished), the detailed follow-up, the settings.
function parentsPanel(){const d0=new Date();d0.setDate(d0.getDate()-6);const from=dstr(d0),cats=Object.keys(CATS).filter(isShown);
 const T=store.get(TKEY,[]).filter(x=>x.d>=from&&cats.includes(x.a)),min=cats.reduce((a,c)=>a+minutesWeek(c),0),won=T.filter(x=>x.win).length;
 const week=`<div class="pweek"><span><b>${min}</b> ${tt('min')}</span><span><b>${T.length}</b> ${pl(T.length,tt('test'),tt('tests'))}</span><span><b>${won}</b> ${pl(won,tt('victoire'),tt('victoires'))}</span></div>`;
 // PAR-16 (Glums 2026-12-21): « À surveiller » is laid out like the table above (same subject column, same icons),
 // one row per sleeping monster or unfinished Test, the details under it in small
 const subj=(c,l)=>`<b>${CATS[c].icon} ${l?`<span class="wl">${c==='lecture'?tt('Lecture'):tt('Dictée')} </span>${LANGS[l].flag} ${esc(LANGS[l].name)}<span class="wl">${l==='zh-CN'?' (zhōngwén)':''}</span>`:esc(CATS[c].name)}</b>`;
 const watch=[(()=>{const l=cdAll();return l.length?`<div class="cdpar"><p class="psub">😴 ${tt('Monstres en sieste (un test raté : les exercices les réveillent)')}</p>${l.map(x=>{const v={ok:x.c.ex.filter(e=>e.ok).length,n:x.c.ex.length};
   return `<div class="prow pw">${subj(x.cat,x.lang)}<span class="pwd"><span>${esc(monsterName(x.c.L,x.cat,x.lang))}</span><small>${v.n>1?tt('{ok} / {n} exercices :',v):tt('{ok} / {n} exercice :',v)} ${x.c.ex.map(e=>esc(cdLabel(x.cat,e.id)[1])+(e.ok?' ✓':'')).join(', ')}</small></span><button class="btn" data-wake="${esc(cdKey(x.cat,x.lang))}">⏰ ${tt('Réveiller')}</button></div>`}).join('')}</div>`:''})(),
  (()=>{const l=runAll();return l.length?`<div class="cdpar"><p class="psub">⚔️ ${tt('Tests quittés avant la fin (ils reprennent là où elle les a laissés)')}</p>${l.map(x=>{const r=x.r,left=(r.p||0)+1,v={i:r.i,n:r.qs.length,ok:r.ok};
   return `<button class="prow pw" data-go="#suivi/${x.cat}${x.lang?'/'+x.lang:''}">${subj(x.cat,x.lang)}<span class="pwd"><span>${tt('niveau {L}',{L:r.L})} · ${pl(r.i,tt('{i} question sur {n}',v),tt('{i} questions sur {n}',v))}, ${r.ok>1?tt('{ok} justes',v):tt('{ok} juste',v)}</span><small>${tt('commencé {when}',{when:esc(whenText(r.d))})} · ${left>1?tt('quitté {k} fois',{k:left}):tt('quitté 1 fois')}</small></span><span></span></button>`}).join('')}</div>`:''})()].join('');
 return `<p class="psec">${tt('Ces 7 derniers jours')}</p>${week}
  <div class="psech"><p class="psec">${tt('Niveau par matière')}</p>${(()=>{const by=store.get('devoirs-local.psort','lvl');return `<div class="psort">${['lvl','cat'].map(k=>`<button class="chip" data-psort="${k}" aria-pressed="${(by==='lvl')===(k==='lvl')}">${k==='lvl'?tt('Niveau le plus haut'):tt('Par matière')}</button>`).join('')}</div>`})()}</div>
  ${(()=>{const by=store.get('devoirs-local.psort','lvl'),rows=Object.keys(CATS).filter(isShown).flatMap(c=>catLangs(c).map(l=>({c,l,L:level(c,l)})));
   // Glums (20 Dec 2026): highest level first by default; « Par matière » gives back the order of the tiles
   if(by==='lvl')rows.sort((a,b)=>b.L-a.L);
   return `<div class="ptable"><div class="prow phead" aria-hidden="true"><span>${tt('Matière')}</span><span><span class="wl">${tt('Niveau')}</span><span class="ws">${tt('Niv.')}</span></span><span><span class="wl">${tt('Dernier test')}</span><span class="ws">${tt('Test')}</span></span><span><span class="wl">${tt('7 derniers jours')}</span><span class="ws">${tt('7 jours')}</span></span></div>${rows.map(({c,l,L})=>{const t=lastTest(c,l),m=minutesWeek(c,l);
   return `<button class="prow${t||m?'':' pnone'}" data-go="#suivi/${c}${l?'/'+l:''}">${subj(c,l)}<span>${L}<span class="wl"> · ${classLevel(c,L,l)}</span></span><span>${t?`${t.ok}/${t.n} · <span class="wl">${whenText(t.d)}</span><span class="ws">${whenShort(t.d)}</span>`:'–'}</span><span>${m} min</span></button>`}).join('')}</div>`})()}
  ${watch?`<p class="psec">${tt('À surveiller')}</p>${watch}`:''}
  <div class="pbtns one"><button class="btn main" data-go="#suivi">📊 ${tt('Suivi détaillé')}</button></div>
  <p class="psec">${tt('Réglages')}</p>
  <div class="pbtns">${SBX?'':`<button class="btn" data-go="#matieres">📚 ${tt('Choix des matières')}</button><button class="btn" data-go="#langue">🌍 ${tt('Choix de la langue')}</button><button class="btn" data-go="#sauvegardes">💾 ${tt('Restauration des sauvegardes')}</button>`}</div>
  <div class="pspeed"><label for="vspd">🔊 ${tt('Vitesse des voix')}</label><div class="pspr"><small>${tt('Plus lente')}</small><input type="range" id="vspd" min="0.7" max="1.3" step="0.1" value="${VSPD()}"><small>${tt('Plus rapide')}</small></div><button class="btn" id="vspdt">${tt('Écouter')}</button></div>
  <label class="pspeed pchrono"><span>⏱ ${tt("Afficher le temps passé aujourd'hui")}<small>${tt("Un petit compteur sur tous les écrans, remis à zéro chaque jour. Il s'arrête quand personne ne touche l'écran.")}</small></span><input type="checkbox" class="pswitch" id="chronosw"${chronoOn()?' checked':''}></label>
  <p class="psec">${tt('Admin')}</p>
  <div class="pbtns">${SBX?`<button class="btn" id="sbxbtn">🚪 ${tt("Quitter l'essai du premier lancement")}</button>`:`<button class="btn" id="sbxbtn">🧪 ${tt('Rejouer le premier lancement')}</button>`}</div>`}
// « 3 sur 12 » on the home tiles
const ofN=(n,m)=>tt('{n} sur {m}',{n,m});
// singular or plural: French says « 0 test », English « 0 tests » (pl(n, singular, plural), both written with tt)
const pl=(n,one,many)=>(UIL==='fr'?n>1:n!==1)?many:one;
// « Mes activités »: one tile per subject. Backlog ART-12 (Glums 2026-12-21): the icon and the subject's name only,
// no « Exercice et test » under it. The new home (JEU-16) shows them under its tab, without the title.
function actTiles(noTitle){const T=shown().map(k=>[k,...SECTIONS[k]]);return `${noTitle?'':`<h2 class="homesect acts">${tt('Mes activités')}</h2>`}<div class="tiles acts">
  ${T.map(t=>`<button class="tile" data-go="#${t[0]}" style="background:var(${t[4]})"><span class="ic">${t[1]}</span><span><b>${t[2]}</b></span></button>`).join('')}</div>`}
/* Backlog JEU-16 (Glums' choice E, 2026-12-21): the greeting, then her character big and still in the middle (touching
   her opens Mon personnage), then two tabs « Mes activités » / « Mes trésors » over pages that slide sideways: the
   activities (3 columns on the iPad, 2 on a phone), then the eight collection tiles, all the same size (ART-11: 4
   columns on the iPad; on a phone two pages of 4). Under the pages a big round yellow arrow that nudges, and dots.
   In landscape, her character on the left and the pages on the right. The page she was on is kept while the app is
   open (back from the wardrobe, she is still on her treasures). Espace parents unchanged, at the bottom. */
const HARROW='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18 H26 V8 L44 24 L26 40 V30 H8 Z" fill="#fff" stroke="#2A2340" stroke-width="4" stroke-linejoin="round"/></svg>';
let homePg=0;
// the pages actually shown (2 on a large screen, 3 on a phone) and a way to slide to one of them, for the guided tour
const homePages=()=>[...view().querySelectorAll('.hpage')].filter(x=>x.offsetParent);
function homeTo(i,instant){const tr=view().querySelector('.htrack');if(!tr)return;const P=homePages();i=Math.max(0,Math.min(P.length-1,i));homePg=i;
 tr.scrollTo({left:P[i]?P[i].offsetLeft-tr.offsetLeft:0,behavior:instant?'instant':'smooth'});homeMarks(i)}
function homeMarks(i){const v=view(),n=homePages().length;v.querySelectorAll('.htabs button').forEach((b,k)=>b.setAttribute('aria-pressed',String((k===0)===(i===0))));
 v.querySelectorAll('.hdots span').forEach((d,k)=>d.classList.toggle('on',k===i));const r=v.querySelector('.hgo.r'),l=v.querySelector('.hgo.l');if(r)r.classList.toggle('off',i>=n-1);if(l)l.classList.toggle('off',i===0)}
function home(){header(tt('Monstres Malins|nom de l\'app'),'');
 if(ftuePicking())return homePick(); // first launch, backlog PAR-08: until her first fight, only the activities
 const made=!!store.get('devoirs.avatar',null),nm=heroName(),who=nm||childName(),coll=collTiles();
 view().innerHTML=`<div class="hwrap"><div class="hhero">${who?`<p class="hello">${tt('Bonjour {name} !',{name:esc(who)})}<small>${tt("Qu'est-ce qu'on fait aujourd'hui ?")}</small></p>`:''}
 <button class="moihero" data-go="#perso" aria-label="${esc(nm||tt('Mon personnage'))}"><span class="mhav mascot m-idle">${avatarSVG('').replace('viewBox="0 0 120 160"','viewBox="0 10 160 150"')}</span></button></div>
 <div class="hpanel"><div class="htabs"><button data-pg="0"><span class="ti">⚔️</span>${tt('Mes activités')}</button><button data-pg="1"><span class="ti">🎒</span>${tt('Mes trésors')}</button></div>
  <div class="htrack"><section class="hpage">${actTiles(true)}</section><section class="hpage hp2">${coll}</section><section class="hpage hp3">${coll}</section></div>
  <div class="hnav"><button class="hgo l" aria-label="${tt('Page précédente')}">${HARROW}</button><div class="hdots"><span></span><span></span><span class="d3"></span></div><button class="hgo r" aria-label="${tt('Page suivante')}">${HARROW}</button></div></div></div>
 <details class="results adult" id="suivihome"${store.get(SUIVI_K(),false)&&pgateOk()?' open':''}><summary><h2>👨‍👩‍👧 ${tt('Espace parents')}</h2><span class="fold">▾</span></summary>
  ${parentsPanel()}</div></details>`;
 fitBoxes(view());fitHome();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitHome);view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 {const v=view(),tr=v.querySelector('.htrack'),cur=()=>{const P=homePages(),x=tr.scrollLeft;let best=0;P.forEach((p,k)=>{if(Math.abs(p.offsetLeft-tr.offsetLeft-x)<Math.abs(P[best].offsetLeft-tr.offsetLeft-x))best=k});return best};
  tr.addEventListener('scroll',()=>{clearTimeout(tr._t);tr._t=setTimeout(()=>{homePg=cur();homeMarks(homePg)},60)},{passive:true});
  v.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{sfx('pop');homeTo(+b.dataset.pg)});
  v.querySelector('.hgo.r').onclick=()=>{sfx('pop');homeTo(cur()+1)};v.querySelector('.hgo.l').onclick=()=>{sfx('pop');homeTo(cur()-1)};
  homeTo(Math.min(homePg,homePages().length-1),true)}
 view().querySelectorAll('[data-wake]').forEach(b=>b.onclick=()=>{store.set(b.dataset.wake,null);home()});
 view().querySelectorAll('[data-psort]').forEach(b=>b.onclick=()=>{store.set('devoirs-local.psort',b.dataset.psort);home()});
 {const c=$('chronosw');if(c)c.onchange=()=>{store.set(CHRONO_K,c.checked);chronoDraw()}} // PAR-17
 {const r=$('vspd'),say=()=>speak(tt('Bonjour ! Voici la vitesse de la voix.'),UI_VOICE,.9);if(r){r.onchange=()=>{store.set(VSPD_K,Math.round(+r.value*10)/10);say()};$('vspdt').onclick=say}} // SON-07
 const d=$('suivihome');if(d)d.addEventListener('toggle',()=>store.set(SUIVI_K(),d.open));
 pgateDetails(d); // PAR-04: an adult opens it (it reopens by itself only within the 15 minutes of an answered gate)
 {const b=$('sbxbtn');if(b)b.onclick=()=>SBX?sbxQuit():sbxStart()}
 if(ftueNeeded()){ftueOpen();return}
 setTimeout(()=>{if(location.hash!==''&&location.hash!=='#')return;pendingReveals();homeTourMaybe()},700)}
