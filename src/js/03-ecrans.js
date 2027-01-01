/* ---------- screens ---------- */
const view=()=>$('view');
// JEU-173: the pages of a victory hide the top bar (vicpage); « Combattre le suivant » draws the next Test page without route(),
// so the bar comes back here, with every page that has a title. Without it the child had no way out of that page.
function header(title,backTo){document.body.classList.remove('vicpage');if(backFight)backTo=backPage(backFight.cat);$('title').textContent=String(title).replace(/ (?=[:!?;])/g,'\u00a0');$('back').hidden=!backTo;$('parbtn').hidden=true;if(location.hash)handBtn();chronoPlace();$('back').onclick=()=>{stopListening();hush();go(backTo)};backFloat()}
// 4.63 (Glums: « lock le bouton de retour »): once the page scrolls past the header, a copy of the back button stays
// at the top left of the screen, under the theme's band, in front of the page and its sticky panels; a tap on it is a
// tap on the real one. It follows the real one's place, so it seems to stop there.
function backFloat(){let f=$('backfloat');
 if(!f){f=document.createElement('button');f.id='backfloat';f.className='back backfloat';f.setAttribute('aria-label','Retour');f.hidden=true;
  f.onclick=()=>$('back').click();document.body.appendChild(f);
  let q=0;const on=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;backFloat()})};addEventListener('scroll',on,{passive:true});addEventListener('resize',on)}
 const b=$('back');if(!b||b.hidden){f.hidden=true;document.documentElement.classList.remove('bfloat');return}
 const r=b.getBoundingClientRect(),bd=document.documentElement.classList.contains('themed')&&document.querySelector('#tframe .band'),band=bd?bd.getBoundingClientRect().height:0;
 const show=r.top<band+6;
 if(show){f.innerHTML=b.innerHTML;f.style.left=Math.max(8,r.left)+'px'}f.hidden=!show;document.documentElement.classList.toggle('bfloat',show)}
// JEU-179 (31/12, campagne de test du CP, A02): « # » on a page with no address changes nothing in the address, so no
// hashchange came and « Terminer » did nothing (a back gesture during the present had already brought her home)
function go(h){if(location.hash===h||((h===''||h==='#')&&!location.hash))route();else location.hash=h}
let leave=null;
// Which sections show on the home page: content.json "sections" (all of them when it is missing).
const SECTIONS={flash:['✏️',tt('Mots'),tt('Écouter et écrire'),'--t-flash'],
 lecture:['📖',tt('Lecture'),tt('Exercice et combat'),'--t-lecture'],maths:['🪄',tt('Mathématiques'),tt('Exercice et combat'),'--t-maths'],geo:['🌍',tt('Géographie'),tt('Exercice et combat'),'--t-geo'],science:['🔬',tt('Science et vie'),tt('Exercice et combat'),'--t-science'],
 histoire:['🏰',tt('Histoire'),tt('Exercice et combat'),'--t-histoire'],
 orthographe:['✍️',tt('Orthographe'),tt('Exercice et combat'),'--t-orthographe'],
 grammaire:['🔍',tt('Grammaire'),tt('Exercice et combat'),'--t-grammaire']};
// Parents choose the subjects (Glums 2026-12-20, first launch and Espace parents): devoirs.subjects, when set, keeps
// only those; Chloé has no such key and keeps them all. Hiding a subject erases nothing.
// CON-73 (Glums 22/12): the number dictation is a theme of Orthographe, which takes its place on the home page
const SUBJECTS=['orthographe','lecture','maths','geo','science','histoire','grammaire'];
// 4.80: Lecture (lecture.js) is a subject like the others, after the dictation, even when content.json does not list it yet.
const shown=()=>shown0();
// the sections the content and the app language offer, before the parents' choice (subjectsAvail: the chips of the parents)
const shownBase=()=>{let base=Array.isArray(C.sections)?[...new Set(C.sections.map(k=>k==='dictee'?'orthographe':k))].filter(k=>SECTIONS[k]):Object.keys(SECTIONS);
 if(!window.LECT)base=base.filter(k=>k!=='lecture');else if(!base.includes('lecture')){const i=base.indexOf('orthographe');base=[...base];base.splice(i<0?0:i+1,0,'lecture')}
 // Histoire (backlog CON-09): shown only once content.json has its questions (C.histoire), after the science; French app
 // only for now (the questions follow the French programme; England and China have their own, open question)
 // CON-71 (Glums 22/12): the CP part of the programme (time: day and night, seasons, calendar, generations) is now a theme
 // of « Science et vie »; Histoire starts in CE1, so it is shown in CE1 and CE2, or once Science reaches the CE1
 const hOpen=gradeNow()!=='CP'; // CON-74: no more « or Science past the CP »
 // CON-38: in English, history is a subject of key stage 1 (Years 1-2, the CP's age) with its own questions: always shown
 if(!sQs('histoire').length||(UIL==='fr'&&!hOpen))base=base.filter(k=>k!=='histoire');else if(!base.includes('histoire'))base=[...base,'histoire'];
 // Orthographe (CON-73): in the languages the parents chose; the numbers in letters need no content, so it always shows
 if(!base.includes('orthographe'))base=['orthographe',...base];
 // Grammaire (backlog CON-44, Glums: a subject from CE1): French only, shown in CE1 and CE2, or once Orthographe reaches the CE1
 const gOpen=UIL==='fr'&&sQs('grammaire').length&&gradeNow()!=='CP'; // CON-74: no more « or Orthographe past the CP »
 if(!gOpen)base=base.filter(k=>k!=='grammaire');else if(!base.includes('grammaire'))base=[...base,'grammaire'];
 return base};
const subjectsAvail=()=>{const b=shownBase();return SUBJECTS.filter(k=>b.includes(k))};
const shown0=()=>{const base=shownBase(),p0=store.get('devoirs.subjects',null),p=Array.isArray(p0)?p0.map(k=>k==='dictee'?'orthographe':k):p0;
 if(!Array.isArray(p))return base;const l=base.filter(k=>!SUBJECTS.includes(k)||p.includes(k));return l.some(k=>SUBJECTS.includes(k))?l:base};
const isShown=k=>shown().includes(k);
function route(){if(leave){leave();leave=null}try{hush()}catch(e){}if(!C)return;if(battle&&!battle.dead)track(battle.trial?'essai_quitte':'test_quitte',{c:battle.cat,l:battle.lang,n:battle.L,run:battle.trial?'':runId(battle.run)});battle=null;arenaStop();
 const [a,b,c,e]=location.hash.replace(/^#/,'').split('/').map(decodeURIComponent);backFight=null;
 if(location.hash!==trkHash){trkHash=location.hash;track('ecran',{p:a||'accueil',d:b})}
 window.scrollTo(0,0);
 // the sync and version footer only on the home page
 document.body.classList.toggle('inside',!!a&&a!=='');
 // pinyin above Chinese only in the exercises and Tests of a child who still needs it (Glums 2026-12-22, pyShown);
 // Lecture keeps its own pinyin, which is what it teaches (lecture.js)
 document.body.classList.toggle('pyon',UIL==='zh'&&!!CATS[a]&&a!=='lecture'&&(b==='exercice'||b==='test')&&pyShown(a,/^[a-z]{2}-[A-Z]{2}$/.test(c||'')?c:undefined));
 document.body.classList.toggle('padult',['espace','suivi','progres','parents','voix','envoyer','sauvegardes','matieres','langue','journal','enfants','compte'].includes(a));
 if(document.body.classList.contains('padult'))document.querySelectorAll('.visitor').forEach(x=>x.remove()); // PAR-87: the theme's visitor walked over the parents' lists
 // no little corner character where she is already large (the home page, Mon personnage, the category pages, and every
 // Test screen: before the fight, « Reprendre le combat », victory and defeat, backlog JEU-12) nor on the parents' pages
 document.body.classList.remove('vicpage'); // PAR-82
 document.body.classList.toggle('nocorner',!a||a==='perso'||a==='album'||a==='garderobe'||a==='bestiaire'||a==='familiers'||a==='themes'||a==='diplomes'||a==='minijeux'||a==='effets'||a==='defis'||a==='saute'||a==='revanche'||(!!CATS[a]&&(!b||b==='test'))||['espace','suivi','progres','parents','voix','envoyer','sauvegardes','matieres','langue','journal','enfants','compte'].includes(a));
 if(a==='dictee'){location.replace('#orthographe'+(b==='test'||b==='exercice'?'/'+b:''));return} // CON-73: the old address
 applyTheme();
 // several children (PAR-02): « Qui joue ? » first, once per opening of the app
 if(famPickNeeded()){companion('');famPick();return}
 if(SECTIONS[a]&&!isShown(a))return home();
 // the session timer (PAR-05, PAR-97): time is up, « Le temps est écoulé ! » covers everything (not the parents' pages)
 if($('tempsfini')||!PARENT_PAGES.includes(a)&&!document.body.classList.contains('in-ftue')&&seanceUp()){companion('');seanceScreen();return}
 // parents' pages behind the parental gate (PAR-04); « Annuler » goes back home
 if(PARENT_PAGES.includes(a)&&!pgateOk()){pgateAsk(route,()=>go('#'));return}
 // BIZ-55: the free version, once the day's challenges are done (off everywhere today: 47-version-gratuite.js)
 if(CATS[a]&&freeDayOver()){companion('');freeBye(a);return}
 if(a==='saute')return backRoute(b,+c,e||''); // JEU-86
 if(a==='revanche')return backRoute(b,+c,e||'',1); // JEU-162
 // her character in the corner wears the equipment of the category on screen
 companion(CATS[a]?a:'');
 if(subjectLocked(a)){orthLockPage();return} // CON-157: whatever leads there (a present to win, an old address)
 if(CATS[a]&&b==='exercice'&&c&&!/^[a-z]{2}-[A-Z]{2}$/.test(c))store.set(LASTEX+a,c); // JEU-198: « Ton dernier exercice »
 if(a==='flash')b?flashDeck(b):flashMenu();
 else if(a==='lecture')b?LECT.route(b,c):catHome('lecture');
 else if(a==='maths')b?maths(b,c):catHome('maths');
 else if(a==='geo')b?geo(b,c):catHome('geo');
 else if(a==='science')science(b,c);
 else if(a==='histoire')histoire(b,c);
 else if(a==='orthographe')orthographe(b,c);
 else if(a==='grammaire')grammaire(b,c);
 else if(a==='parents')parentsDictee();
 else if(a==='perso')persoScreen();
 else if(a==='album')albumScreen(b);
 else if(a==='garderobe')wardrobeScreen();
 else if(a==='bestiaire')bestiaryScreen(b);
 else if(a==='familiers')petsScreen();
 else if(a==='themes')themesScreen();
 else if(a==='diplomes')diplomasScreen(b);
 else if(a==='minijeux')miniScreen(b);
 else if(a==='effets')fxScreen(); // JEU-67
 else if(a==='defis')defisScreen(); // JEU-128
 else if(a==='espace')espaceScreen(b||'');
 else if(a==='suivi'||a==='progres')progress(b,c);
 else if(a==='envoyer')sendHomework();
 else if(a==='voix')voiceSettings();
 else if(a==='sauvegardes')backupsScreen();
 else if(a==='matieres')subjectsScreen();
 else if(a==='langue')languageScreen();
 else if(a==='enfants')famScreen(); // PAR-02
 else if(a==='compte'&&window.mmCompte){header(mmCompte.local?tt('Copie de la progression'):tt('Compte'),'#espace/reglages');mmCompte.ecran(view())} // BIZ-03: version for sale only (comptes.js)
 else if(a==='journal')journalScreen();
 else if(a==='admin'&&typeof adminScreen==='function')adminScreen(); // PAR-18: absent from the version for sale
 else{document.body.classList.remove('inside');home()}}
window.addEventListener('hashchange',route);

function lastTest(area,lang){const l=store.get(TKEY,[]).filter(x=>isAct(x,area,lang));return l[l.length-1]||null}
const whenText=d=>d===today()?tt("aujourd'hui"):d===dstr(new Date(Date.now()-864e5))?tt('hier'):new Date(d+'T12:00').toLocaleDateString(UI_LOC,{weekday:'long',day:'numeric',month:'long'});
/* A wrong answer, in every subject (backlog JEU-44, Glums' choice A of the mock-ups in backlog-essais/correction/, and
   JEU-45): one card right under her answer, in place of the keyboard: « La bonne réponse : » (or « 0 s'écrit : »), the
   right answer big and green, the reason under it, Suivant inside the card. Her answer stays where she wrote it, only
   the wrong letters in red. The card always ends above the theme's ground strip (JEU-45: Suivant was hidden behind it).
   Each subject still writes its .corr as before; this reshapes it, and leaves it as it is if it does not recognise it.
   Suivant keeps its own waiting (fixWait: she hears the whole correction first). */
const lcsKeep=(a,b)=>{const A=[...a],B=[...b],n=A.length,m=B.length,T=Array.from({length:n+1},()=>Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=A[i]===B[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
 const ka=Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(A[i]===B[j]){ka[i++]=true;j++}else if(T[i+1][j]>=T[i][j+1])i++;else j++}return{A,ka}};
// SON-24 (Glums 26/12): she can hear the correction again, as often as she likes, wherever it is read aloud (fixWait gave
// Suivant its sentence; maths shows its corrections without reading them, so it has no such button). The first reading
// still has to end before the button shows; after that Suivant stays awake, even while the correction is read again.
function fixRow(nx){const r=document.createElement('div');r.className='fixrow';nx.before(r);
 if(nx._say){const b=document.createElement('button');b.className='btn big';b.id='nxre';b.hidden=nx.disabled;b.textContent='🔊 '+tt('Réécouter');b.onclick=()=>{nx._re=(nx._re||0)+1;nx._say()};r.appendChild(b)}
 r.appendChild(nx);return r}
function fixCard(cat){const fb=$('fb'),c=fb&&fb.querySelector('.corr'),nx=$('nx'),v=view();
// TEC-56: how long she stays on a correction, and how often she hears it again, written when she leaves it
 if(nx&&!nx._trk){nx._trk=1;const at=Date.now();nx.addEventListener('click',()=>{if(nx.disabled||nx._trk>1)return;nx._trk=2;track('correction',{c:cat,sec:Math.min(600,Math.round((Date.now()-at)/1000)),re:nx._re||0})})}
 const scroll=el=>{const g=document.createElement('div');g.style.cssText='position:absolute;height:var(--ground-h)';document.body.appendChild(g);const gh=g.offsetHeight;g.remove();
  const w=document.querySelector('.wrap');if(w)w.style.paddingBottom=(gh+40)+'px';const lim=innerHeight-gh-12,r=el.getBoundingClientRect();if(r.bottom>lim)scrollBy(0,r.bottom-lim);else if(r.top<0)el.scrollIntoView({block:'nearest'})};
 if(!c||!nx){if(fb)fb.scrollIntoView({block:'nearest',behavior:'smooth'});return}
 const h=s=>{const e=c.querySelector(s);return e?e.innerHTML:''};let ld=tt('La bonne réponse :'),bg='',wh=h('.why').replace(/^\s*(<img[^>]*1f4a1[^>]*>|💡)/,'').trim();
 if(cat==='dictee'){const k=c.querySelector('.calc');ld=k?k.innerHTML+' :':ld;bg=h('.model').replace(/<span class="pyn">.*?<\/span>/,'');const p=c.querySelector('.pyn');if(p)wh=esc(p.textContent)}
 else if(cat==='maths')bg=h('.calc');
 else if(cat==='lecture')bg=h('.lfix');
 else{const g=c.querySelector('.good'),b=g&&g.querySelector('b');if(b)bg=b.innerHTML;const f=c.querySelector('.bigflag');if(f)bg=f.innerHTML}
 if(!bg.trim()){fixRow(nx);scroll(fb);return}
 const txt=bg.replace(/<[^>]+>/g,'').trim(),long=txt.length>18,han=/[\u4e00-\u9fff]/.test(txt);
 // her own answer, written in the field: the letters that are not in the right answer, in red
 const typed=$('typed'),field=v.querySelector('.written,.answer');
 if(typed&&cat==='dictee'){const D=lcsKeep(typed.textContent,txt),far=D.ka.filter(Boolean).length<D.A.length/2;typed.innerHTML=D.A.map((x,i)=>D.ka[i]&&!far?esc(x):`<i>${esc(x)}</i>`).join('')}
 if(field)field.classList.add('fixf');
 // what she typed with is put away: keyboards, number pads, Valider
 v.querySelectorAll('.kbd,.pad').forEach(x=>x.remove());if($('lok')){const lb=v.querySelector('.lbank');if(lb)lb.remove()}['mok','lok'].forEach(id=>{const b=$(id);if(b){const r=b.closest('.row');(r||b).remove()}});
 const d=document.createElement('div');d.className='fixc';
 d.innerHTML=`<div class="ld">${ld}</div><div class="bg${cat==='dictee'||han?'':' dsp'}${long?' long':''}${han?' han':''}">${bg}</div>${wh?`<div class="wh">${wh}</div>`:''}`;
 const fp=c.querySelector('.fixp');if(fp)d.appendChild(fp); // CON-114/118/119/120/122: the picture that shows the answer
 d.appendChild(nx);fixRow(nx);fb.innerHTML='';fb.appendChild(d);requestAnimationFrame(()=>scroll(d))}
// End of an Exercice: what she trained, her level there, and again or done. (Tests end with battleEnd.)
// JEU-200 (Glums 01/01: « Je valide la fin de l'exercice »): the same family as the victory, but paler, so that a won fight
// stays the great moment: a ribbon, Gribouille, ONE card with the exercise and its level; no more row of stars on a white page.
// exIcon: the drawing of an exercise, as on the page where she chose it
function exIcon(area,id){if(area==='maths'){const e=exList().find(x=>x.id===id||x.type===id);return e&&MICON[e.type]||'➕'}
 if(area==='geo')return GKIND[id]?GKIND[id][1]:CATS.geo.icon;if(area==='lecture'&&window.LECT)return LECT.exLabel('',id)[0];
 const t=(QCM_CATS.includes(area)||area==='orthographe')&&sThemes(area).find(x=>x.id===id);return t&&t.icon||(CATS[area]||{}).icon||'⭐'}
// lv = {step, last, up, top, had} left by exLevel (07): one bar per level of the exercise, the level just won in gold
function exBar(lv){if(!lv||lv.last<1)return '';const on=lv.top||lv.had?lv.last+1:lv.up?lv.step+1:lv.step,nw=lv.up?lv.step+1:lv.top?lv.last:-1;
 if(lv.last>7)return `<div class="exlv fill" aria-hidden="true"><i style="--p:${Math.round(100*(on+(lv.up?1:0))/(lv.last+1))}%"></i></div>`; // Lecture has more than thirty: one bar that fills up
 return `<div class="exlv" aria-hidden="true">${Array.from({length:lv.last+1},(_,i)=>`<i class="${i===nw?'nw':i<on?'on':''}"></i>`).join('')}</div>`}
function endCard(ok,n,area,id,again,backTo,extra){
 // SON-21 (Glums 23/12): never the wrong-answer sound here. A level up or an exercise done for the sleeping monster
 // (cdAfter, from 70 %) plays the success sound; any other score the same sound, softer.
 const good=ok/n>=.8,won=good||!!window._cdOk;window._cdOk=false;if(won)beep(true);else sfx('ok',.26);mascot(good?'party':'wave');
 const de=misEnd(); // JEU-129: this exercise finished a challenge of the day: the next one, or her stamp
 const wake=window._cdWake;window._cdWake=null; // JEU-133: her last exercise for a sleeping monster, waking it is the first thing to do here
 const lv=window._exLv;window._exLv=null;
 const more=`${de?de.html:''}${wake?wakeBtn(wake):''}${String(extra||'').trim()}`,pill=lv&&lv.up?tt('Niveau {n} !',{n:lv.step+2}):lv&&lv.top?tt('Maîtrisé !'):'';
 document.body.classList.add('nocorner','vicpage');chronoPlace();
 view().innerHTML=`<div class="exend${more?' plus':''}" style="--tc:var(--t-${area})"><h2 class="ribbon${good?'':' long'}">${ribbonSVG('#24965F','#1A7147')}<span>${good?tt('Bravo !'):tt('Bien travaillé !')}</span></h2>
  <div class="exduo"><img class="bigguide" src="${GUIDE.img(good?'cheer':'wave')}" alt=""><div class="excard"><span class="ic" aria-hidden="true">${exIcon(area,id)}</span><b>${esc($('title').textContent)}</b>${exBar(lv)}<em class="${pill?'':'score'}"${pill?` aria-label="${pill} ${ofN(ok,n)}"`:''}>${pill||ofN(ok,n)}</em></div></div>
  ${more?`<div class="exmore">${more}</div>`:''}
  <div class="exgo">${de?(wake?de.btns.replace('btn main','btn'):de.btns):`<button class="btn${wake?'':' main'} big ib" id="again"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 17A16 16 0 1 0 40 28" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M41 6V19H28Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>${tt('Recommencer')}</button><button class="btn big ib" id="done"><img src="art/bord/lw/2714.webp" alt="">${tt('Terminer')}</button>`}</div></div>`; // JEU-121: a drawing on each button
 // SON-28: Gribouille says it, unless something else already speaks (a tip, the monster waking up)
 if(!de){const g=view().querySelector('.bigguide');setTimeout(()=>{if(g&&g.isConnected&&!document.querySelector('.reveal,#reveal,#ftip'))gSpeak(good?G_SAY.bravo:G_SAY.worked)},900)}
 if($('again'))$('again').onclick=()=>{whySkip=Date.now();again()};if($('done'))$('done').onclick=()=>go(de?'#':backTo);if(de)de.wire();
 view().querySelectorAll('.recap [data-n]').forEach(b=>b.onclick=()=>speak(b.dataset.n,b.dataset.l||'fr-FR',.7));
 if(wake)wakeWire(wake)}

/* ---------- 1. pronunciation flashcards ---------- */
const canWrite=l=>!!KEYS[l]&&!isHan(l);
function flashMenu(){header('Mots','#');
 const grp=d=>d.group||`${LANGS[d.lang].flag} ${LANGS[d.lang].name}${LANGS[d.lang].sub?' · '+LANGS[d.lang].sub:''}`;
 view().innerHTML=groups(C.flashcards.map(d=>Object.assign({},d,{group:grp(d)})),'').map(([g,ds])=>`<p class="sect">${esc(g)}</p>
  <div class="list">${ds.map(d=>{let s=0;for(let k=0;k<LS.length;k++){const n=LS.key(k)||'';if(n===starKey('flash',d.id)||n.startsWith(starKey('flash',d.id)+'.')||n===starKey('flash',d.id+'-ecrire'))s+=+store.get(n,0)||0}return `<button class="item" data-id="${esc(d.id)}"><span class="ic">${d.icon||d.cards[0].emoji||'🗣️'}</span><span class="tx"><b class="${isHan(d.lang)?'han':''}">${esc(d.title)}</b><small>${[d.cards.length+' mots'+(canWrite(d.lang)?', 10 au hasard à chaque fois':''),s?'⭐ '+s:''].filter(Boolean).join(' · ')}</small></span></button>`}).join('')}</div>`).join('')+
  `<p class="note">Français et English : écoute le mot et écris-le, comme à la dictée ou au spelling test. Chinois : écoute le mot, puis appuie sur 🎤 et répète-le.</p>`;
 view().querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>go('#flash/'+b.dataset.id))}

/* A deck can hold several lists (one per lesson: "Spelling list 10", "Dictée semaine 6"...). She practises one list, or a mix of all. */
/* Writing words: each round takes 10 words at random from the whole language deck (every lesson adds its words to it). */
const ROUND=10;
function mixed(d){return Object.assign({},d,{cards:d.cards.slice().sort(()=>Math.random()-.5).slice(0,Math.min(ROUND,d.cards.length))})}
function flashDeck(id){const full=C.flashcards.find(x=>x.id===id);if(!full)return go('#flash');
 if(canWrite(full.lang))return writeDeck(mixed(full)); // French and English: writing only
 const d=full,P={key:d.id}; // Chinese: say it (pronunciation with the microphone)
 header(d.title,'#flash');$('title').classList.toggle('han',isHan(d.lang));
 const cards=d.cards.slice();let i=0;const res=[];let help=store.get('devoirs.help.'+d.lang,true);let clip=null;
 leave=()=>{$('title').classList.remove('han');if(clip)URL.revokeObjectURL(clip)};
 const draw=()=>{const c=cards[i];const han=isHan(d.lang);
  view().innerHTML=`${voiceWarning(d.lang)}
  <div class="card"><div class="emoji">${esc(c.emoji||'')}</div><div class="word${han?' han':''}">${sylHTML(c.t)}</div>
   ${c.pron?`<div class="pron" ${help?'':'hidden'}>${esc(c.pron)}</div>`:''}${c.fr?`<div class="trans" ${help?'':'hidden'}>${esc(c.fr)}</div>`:''}</div>
  <div class="row"><button class="btn big" id="hear">🔊 Écouter</button><button class="btn big main" id="mic">🎤 À toi !</button>${canRecord?'<button class="btn big" id="rec">⏺ M\'enregistrer</button>':''}</div>
  <div class="fb" id="fb"></div>
  <div class="row"><button class="btn" id="prev" ${i?'':'disabled'} aria-label="Carte précédente">◀</button>
   <div class="dots">${cards.map((_,j)=>`<span class="dot${j===i?' cur':res[j]===true?' ok':res[j]===false?' no':''}"></span>`).join('')}</div>
   <button class="btn" id="next">${i===cards.length-1?'Fini ★':'▶'}</button></div>
  ${(c.pron||c.fr)?`<div class="row"><button class="chip" id="help" aria-pressed="${help}">${han?'Pinyin et traduction':'Traduction'}</button></div>`:''}`;
  const fb=$('fb'),say=c.say||c.t;
  $('hear').onclick=()=>speak(say,d.lang,.75);
  const verdict=(ok,txt,heard)=>{if(ok!=null)res[i]=ok;beep(!!ok);
   fb.innerHTML=`<div class="say ${ok?'ok':'no'}">${txt}</div>${heard?`<div class="heard">J'ai entendu : « <span class="${isHan(d.lang)?'han':''}">${esc(heard)}</span> »</div>`:''}
   ${ok?'':'<div class="row"><button class="btn ok" id="fine">C\'était bien ✓</button><button class="btn" id="redo">Encore ↻</button></div>'}`;
   const f=$('fine');if(f)f.onclick=()=>verdict(true,'Bravo !','');const r=$('redo');if(r)r.onclick=()=>{fb.innerHTML='';speak(say,d.lang,.75)};
   if(ok)draw2()};
  const draw2=()=>{const dots=view().querySelectorAll('.dot');dots[i].className='dot cur ok'};
  $('mic').onclick=async()=>{const b=$('mic');
   if(!SR){fb.innerHTML=`<div class="heard">Cet appareil ne sait pas reconnaître la voix ici.${canRecord?' Appuie sur ⏺ pour t\'enregistrer, puis compare avec 🔊.':''}</div><div class="row"><button class="btn ok" id="fine">C'était bien ✓</button></div>`;$('fine').onclick=()=>verdict(true,'Bravo !','');return}
   if(listening){stopListening();return}
   b.textContent='● Je t\'écoute…';b.classList.add('rec');fb.innerHTML='';
   try{const heard=await listen(d.lang);const j=judge(heard,say,d.lang);
    if(j.score>=.75)verdict(true,'Bravo !',j.said);else if(j.score>=.5)verdict(null,'Presque !',j.said);else verdict(null,'Essaie encore',j.said||'…')}
   catch(e){fb.innerHTML=`<div class="heard">${micError(e)}</div><div class="row"><button class="btn ok" id="fine">C'était bien ✓</button></div>`;$('fine').onclick=()=>verdict(true,'Bravo !','')}
   finally{if($('mic')){$('mic').textContent='🎤 À toi !';$('mic').classList.remove('rec')}}};
  const rb=$('rec');if(rb)rb.onclick=async()=>{if(rb.classList.contains('rec'))return;rb.textContent='● Parle…';rb.classList.add('rec');
   try{if(clip)URL.revokeObjectURL(clip);clip=await recordClip();
    fb.innerHTML=`<div class="row"><button class="btn" id="mine">▶ Ma voix</button><button class="btn" id="model">🔊 Le modèle</button></div><div class="row"><button class="btn ok" id="fine">C'était pareil ✓</button></div>`;
    $('mine').onclick=()=>new Audio(clip).play().catch(()=>{});$('model').onclick=()=>speak(say,d.lang,.75);$('fine').onclick=()=>verdict(true,'Bravo !','');
    new Audio(clip).play().catch(()=>{})}
   catch(e){fb.innerHTML=`<div class="heard">${micError('not-allowed')}</div>`}
   finally{if($('rec')){$('rec').textContent='⏺ M\'enregistrer';$('rec').classList.remove('rec')}}};
  $('prev').onclick=()=>{if(i){i--;draw()}};
  $('next').onclick=()=>{if(res[i]==null)res[i]=false;if(i<cards.length-1){i++;draw()}else endCard(res.filter(x=>x).length,cards.length,'flash',P.key,()=>{i=0;res.length=0;draw()},'#flash')};
  const h=$('help');if(h)h.onclick=()=>{help=!help;store.set('devoirs.help.'+d.lang,help);draw()}};
 draw()}

/* Writing a word list: the device says each word, she writes it (spelling test, dictée de mots). */
function writeDeck(d){header(d.title,'#flash');
 const lang=d.lang,cards=d.cards.slice().sort(()=>Math.random()-.5),N=cards.length;let pen=store.get('devoirs.dictee.pen',false);
 let i=0,typed='',ok=0,locked=false,unwire=null;const log=[];
 leave=()=>{if(unwire)unwire()};
 const draw=()=>{if(unwire)unwire();unwire=null;typed='';locked=false;const c=cards[i],say=c.say||plain(c.t);
  const kb=pen?null:letterBoard(lang,ch=>{if(locked||typed.length>=40)return;if(ch===' '&&(!typed||typed.endsWith(' ')))return;typed+=ch;$('typed').textContent=typed},()=>{if(locked)return;typed=typed.slice(0,-1);$('typed').textContent=typed},check);
  view().innerHTML=`${voiceWarning(lang)}
   <div class="dots">${cards.map((_,j)=>`<span class="dot${j===i?' cur':j<i?(log[j].right?' ok':' no'):''}"></span>`).join('')}</div>
   <div class="row">${c.emoji&&d.showEmoji!==false?`<span class="emoji" style="font-size:52px">${esc(c.emoji)}</span>`:''}<button class="btn big main" id="hear">🔊 Écouter</button></div>
   ${c.fr&&lang!=='fr-FR'?`<p class="heard" style="text-align:center;margin:0">${esc(c.fr)}</p>`:''}
   ${pen?`<input class="written penin" id="pen" lang="${lang}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-label="Écris le mot ici" placeholder="✏️ Écris ici">
    <div class="row"><button class="btn del" id="penclear">Effacer</button><button class="btn ok big" id="penok">✓ Valider</button></div>`
    :`<div class="written" id="ans"><span id="typed"></span><span class="caret"></span></div>`}
   <div class="row"><button class="chip" id="penmode" aria-pressed="${pen}">✏️ Stylet</button></div>
   <div class="fb" id="fb"></div>${kb?kb.html:''}`;
  if(kb)unwire=kb.wire(view());
  $('hear').onclick=()=>speak(say,lang,.7);
  $('penmode').onclick=()=>{pen=!pen;store.set('devoirs.dictee.pen',pen);draw()};
  if(pen){const f=$('pen');f.addEventListener('input',()=>{typed=f.value});f.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check()}});$('penok').onclick=check;$('penclear').onclick=()=>{if(locked)return;f.value='';typed=''}}
  setTimeout(()=>speak(say,lang,.7),250)};
 const norm=t=>String(t||'').toLowerCase().replace(/[’]/g,"'").replace(/\s+/g,' ').trim();
 function check(){if(locked){next();return}if(pen)typed=$('pen').value;if(!typed.trim())return;locked=true;const c=cards[i],want=plain(c.t),right=norm(typed)===norm(want)||(c.alt||[]).some(a=>norm(a)===norm(typed));
  log.push({t:want,typed,right});if(right)ok++;beep(right);($('ans')||$('pen')).classList.add(right?'ok':'no');if(pen)$('pen').readOnly=true;
  $('fb').innerHTML=`<div class="say ${right?'ok':'no'}">${right?'Bravo !':'Ça s\'écrit :'}</div>${right?'':`<div class="model">${esc(want)}</div><button class="btn main" id="nx">${i===N-1?'Fini ★':'Suivant ▶'}</button>`}`;
  if(right){const at=i,fbAt=$('fb');setTimeout(()=>{if(i===at&&locked&&fbAt&&document.body.contains(fbAt))next()},1100)}else $('nx').onclick=next}
 function next(){i++;if(i<N)draw();else{if(unwire)unwire();endCard(ok,N,'flash',d.id+'-ecrire',()=>writeDeck(mixed(C.flashcards.find(x=>x.id===d.id))),'#flash',
  `<table class="recap"><thead><tr><th></th><th>Écrit</th><th>Ça s'écrit</th></tr></thead><tbody>${log.map(x=>`<tr class="${x.right?'ok':'no'}"><td><button class="btn" data-w="${esc(x.t)}" aria-label="Réécouter">🔊</button></td><td>${x.right?'✓ ':'✗ '}${esc(x.typed)}</td><td>${esc(x.t)}</td></tr>`).join('')}</tbody></table>`);
  view().querySelectorAll('.recap [data-w]').forEach(b=>b.onclick=()=>speak(b.dataset.w,lang,.7))}}
 draw()}

/* ---------- results, levels and mistakes to see again ---------- */
const tomorrow=()=>{const d=new Date();d.setDate(d.getDate()+1);return dstr(d)};
const today=()=>dstr(new Date());
const dstr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function statOf(key){return Object.assign({lvl:null,t:0,ok:0,last:'',since:0,hist:[]},store.get(key,{}))}
function record(key,right){const s=statOf(key),d=today();s.t++;if(right)s.ok++;s.last=(s.last+(right?'1':'0')).slice(-20);s.since=(s.since||0)+1;
 let h=s.hist.find(x=>x.id===d);if(!h){h={id:d,t:0,ok:0};s.hist.push(h)}h.t++;if(right)h.ok++;s.hist=s.hist.slice(-60);store.set(key,s)}
const rate=str=>str&&str.length?[...str].filter(c=>c==='1').length/str.length:null;
const pct=x=>x==null?'–':Math.round(x*100)+' %';
// missed questions, asked again from the next day until right
// Every Test, as a line: when, which part, the score (and the language for the dictation).
const TKEY='devoirs.tests';
function testDone(a,ok,n,lang,lvl,win,p,bonus,back){const l=store.get(TKEY,[]);l.push(Object.assign({id:'t'+Date.now().toString(36),d:today(),a,ok,n,lvl,win:!!win},lang?{lang}:{},p?{p}:{},bonus?{bo:1}:{},back?{bk:1}:{},PROG_X&&PROG_CATS.includes(a)?{u:UIL}:{}));store.set(TKEY,l.slice(-150))}
// Parents' view: every mistake (question, her answer, the right one) and the time spent, tests and exercises.
const ELOG='devoirs.errlog', SLOG='devoirs.sessions';
function logError(a,th,q,you,good,test,lang){const l=store.get(ELOG,[]);l.push({id:'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),d:today(),a,th:String(th||''),q:String(q||'').slice(0,140),you:String(you==null?'':you).slice(0,80),good:String(good==null?'':good).slice(0,120),m:test?'test':'ex',...(lang?{l:lang}:{})});store.set(ELOG,l.slice(-200))}
// time: each answer counts the time since the previous one (or the start), at most 90 seconds
let tickAt=0;const tickStart=()=>{tickAt=Date.now()};
let tickLast=0;function tick(){const now=Date.now(),sec=tickAt?Math.min(90,Math.round((now-tickAt)/1000)):0;tickAt=now;tickLast=sec;return sec}
// PAR-54: h = answers found only with help (Gribouille showed how, then she found it): never counted in ok
function sessionDone(a,test,n,ok,sec,lang,h,k){if(!n)return;if(!(test&&backFight&&backFight.re))missionMark(a,lang);if(!test)track('exercice_fin',{c:a,l:lang,ok,q:n,sec});const l=store.get(SLOG,[]);l.push(Object.assign({id:'s'+Date.now().toString(36),d:today(),a,m:test?'test':'ex',n,ok,sec},lang?{lang}:{},h?{h}:{},k?{k}:{}));store.set(SLOG,l.slice(-500))} // k: Lecture by mode (PAR-55)
function missAdd(key,id,item){const l=store.get(key,[]);const e=l.find(x=>x.id===id);
 if(e){e.fixed=false;e.due=tomorrow();e.n=(e.n||1)+1}else l.push(Object.assign({id,due:tomorrow(),n:1,fixed:false},item));
 const open=l.filter(x=>!x.fixed),done=l.filter(x=>x.fixed);store.set(key,open.slice(-60).concat(done.slice(-30)))}
function missFix(key,id){const l=store.get(key,[]);const e=l.find(x=>x.id===id);if(e&&!e.fixed){e.fixed=true;store.set(key,l)}}
function missDue(key,filter,n){const d=today();return store.get(key,[]).filter(x=>!x.fixed&&x.due<=d&&(!filter||filter(x))).slice(0,n)}


