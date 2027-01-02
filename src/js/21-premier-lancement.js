/* ---------- first launch (FTUE), Glums 2026-12-20 ---------- */
/* Only for a brand-new profile (ftueNeeded()): never for Chloé. Parent first (the child's first name, class and
   dictation languages), then the guide mascot introduces itself to the child, who makes a character in a few taps;
   then the mascot points at the subjects. The first visit of each subject brings a trial fight (to come).
   The mascot (art/guide/mascotte.webp, GUIDE) speaks with the device's voice; a tap on it says it again. */
// poses: wave (hello), point (shows where to tap), cheer (bravo), think; a pose not drawn yet falls back to wave
// the mascot's name per language (Glums 2026-12-21: Scribble in English)
const GUIDE={name:tt('Gribouille|nom de la mascotte'),poses:['wave','point','cheer','think'],img:p=>'art/guide/'+(GUIDE.poses.includes(p)?p:'wave')+'.webp?v=3'};
// Glums (2026-12-20): CP and CE1 only at first. 4.113 (backlog CON-04): CE2 opens too; the trial may then probe the
// CE2 levels (TRIAL_TOP empty = no cap). A class after CE2 needs its content first (CON-06, CM1).
const GRADES=[['CP',tt('CP')],['CE1',tt('CE1')],['CE2',tt('CE2')]],TRIAL_TOP='';
// Backlog PAR-09 (Glums 2026-12-21: « Gribouille devrait tout le temps apparaître en premier »): on every screen of the
// first launch Gribouille hops in first and starts speaking (G_IN ms), then the rest of the screen comes (buttons, form,
// her character: .fcard children and the trial pages, delays in styles.css). A screen redrawn under the same sentence
// (the character maker) stays still (.fnow).
const G_IN=350;
function guideSay(el,text,opt={}){const b=el.querySelector('.gbub');if(b)b.innerHTML=esc(text).replace(/\n/g,'<br>');
 el.querySelector('.gimg').classList.remove('gtalk');void el.offsetWidth;el.querySelector('.gimg').classList.add('gtalk');
 if(!opt.silent)gribSpeak(text,'fr-FR')}
function ftueOpen(){const old=$('ftue');if(old)old.remove();const again=!!old;
 const el=document.createElement('div');el.id='ftue';el.className='ftue';el.setAttribute('role','dialog');el.setAttribute('aria-label',tt('Premier lancement'));
 document.body.appendChild(el);document.body.classList.add('in-ftue');
 const step=store.get('devoirs.ftuestep',''),stage=step==='child'?ftueChild:step==='kid'?ftueKid:step==='parent'||step==='form'?ftueParent:ftueLang;if(!again)track('ftue_etape',{etape:stage===ftueChild?'reprise_enfant':stage===ftueParent?'reprise_parent':'debut'});stage(el)}
// 4.101 (backlog PAR-06): the very first screen chooses the language of the app, before Gribouille speaks, so that he
// speaks it. Written in the three languages at once (nothing is chosen yet); the device's language is shown first.
// Since LOC-13 it shows the three curricula, the Chinese one greyed (cursusSoon). Choosing another language than the current one reloads the page (UIL is read once) and the first launch
// goes on with the parents' screen (devoirs.ftuestep 'parent').
function ftueLang(el){const dev=String((navigator.languages&&navigator.languages[0])||navigator.language||'fr').slice(0,2).toLowerCase();
 const ls=Object.keys(UI_LANGS).sort((a,b)=>cursusSoon(a)-cursusSoon(b)||(b===dev)-(a===dev));
 // Backlog PAR-07 (Glums 2026-12-21): no title, the language boxes speak for themselves.
 el.innerHTML=`<div class="fcard flang"><div class="flangs" role="group" aria-label="Choisis ton cursus · Choose your curriculum · 选择课程">${ls.map(l=>{const so=cursusSoon(l);return `<button class="btn big fl${so?' off':''}" data-ui="${l}"${so?' disabled':''}><span class="flflag">${UI_LANGS[l].flag}</span><span class="flt"><b lang="${l}">${CURSUS[l][0]}</b>${CURSUS[l][1]?`<small>${CURSUS[l][1]}</small>`:''}</span>${so?'<span class="flsoon">Bientôt</span>':''}</button>`}).join('')}</div></div>`;
 el.querySelectorAll('[data-ui]').forEach(b=>b.onclick=()=>{const l=b.dataset.ui;sfx('pop');if(l!==UIL)progMark();store.set('devoirs.lang',l);store.set('devoirs.ftuestep','parent');track('ftue_etape',{etape:'langue',l});
  if(famAdding()){store.set('devoirs.ftuestep','form');if(l!==UIL)setTimeout(()=>location.reload(),150);else ftueParent(el);return} // PAR-42
  store.set('devoirs.ftuestep','kid');ftueKid(el,l)})}
// Backlog PAR-22 + PAR-23 (Glums 22/12, ChatGPT's review of the first launch): Gribouille greets the CHILD first, with
// one button « C'est parti ! », and only then asks for a grown-up, whose form is short (first name, class, time of
// the year; the language was the first screen; the subjects are all on, changed in the Espace parents).
// SON-16 still holds: another language reloads the page, and the iPad plays no sound in a page nobody has touched yet.
// So both sentences are shown and said BEFORE the reload, in the language just chosen (inLang); « Je suis un parent »
// reloads, and the first launch goes on with the parents' form (devoirs.ftuestep 'form').
const inLang=(l,f)=>{const was=I18N.lang;I18N.lang=l||was;try{return f()}finally{I18N.lang=was}};
function ftueKid(el,l){l=l||UIL;const voice=(UI_LANGS[l]||{}).voice||UI_VOICE;
 const [t,go]=inLang(l,()=>[tt('Salut ! Je suis {g}, un monstre malin. Les autres monstres adorent les questions difficiles. Ensemble, on va tous les battre !',{g:tt('Gribouille|nom de la mascotte')}),tt("C'est parti !")]);
 const say=()=>gribSpeak(t,voice);
 el.innerHTML=`<div class="fcard" lang="${l}">${guideHTML(t,'wave')}<div class="frow"><button class="btn main big" id="fgo">${esc(go)}</button></div></div>`;
 el.querySelector('.gimg').onclick=()=>{sfx('pop');say()};setTimeout(say,G_IN);
 $('fgo').onclick=()=>{hush();sfx('pop');store.set('devoirs.ftuestep','parent');track('ftue_etape',{etape:'bonjour_enfant'});ftueGrown(el,l)}}
function ftueGrown(el,l){l=l||UIL;const voice=(UI_LANGS[l]||{}).voice||UI_VOICE;
 const [t,btn]=inLang(l,()=>[tt("Pour préparer le jeu, j'ai besoin d'un grand. Va vite chercher un parent !"),tt('Je suis un parent')]);
 const say=()=>gribSpeak(t,voice);
 el.innerHTML=`<div class="fcard" lang="${l}">${guideHTML(t,'point')}<div class="frow"><button class="btn main big" id="fpar">${esc(btn)}</button></div></div>`;
 el.querySelector('.gimg').onclick=()=>{sfx('pop');say()};setTimeout(say,G_IN);
 $('fpar').onclick=()=>{hush();sfx('pop');store.set('devoirs.ftuestep','form');if(l!==UIL)setTimeout(()=>location.reload(),150);else ftueParent(el)}}
function ftueClose(){const el=$('ftue');if(el){el.classList.add('out');setTimeout(()=>el.remove(),300)}document.body.classList.remove('in-ftue')}
// what Gribouille SAYS is always a fixed sentence (no name, no number), so it is recorded, in his own voice (SON-22;
// tools/voix.mjs reads gribSayAll()); the bubble may show the child's name.
const guideHTML=(text,pose='wave',say)=>`<div class="guide g-${pose}" data-say="${esc(say||text)}"><img class="gimg" src="${GUIDE.img(pose)}" onerror="this.onerror=null;this.src=GUIDE.img('wave')" alt=""${esc(GUIDE.name)}" draggable="false"><div class="gbub">${esc(text).replace(/ (?=[!?:;»])/g,'\u00a0').replace(/\n/g,'<br>')}</div></div>`;
function guideWire(el){el.querySelectorAll('.guide').forEach(g=>{const i=g.querySelector('.gimg');if(i)i.onclick=()=>{sfx('pop');i.classList.remove('gtalk');void i.offsetWidth;i.classList.add('gtalk');gSpeak(g.dataset.say)}})}
const gSpeak=t=>gribSpeak(t);
const G_SAY={hi:tt("Pour préparer le jeu, j'ai besoin d'un grand. Va vite chercher un parent !"), // PAR-22: said after he greeted the child
 hand:tt('Merci ! Maintenant, laisse la place à ton enfant.'),
 orthLock:tt("Il faut battre ces {n} monstres de Lecture pour ouvrir l'orthographe !",{n:orthAt()}),orthOpen:tt("Bravo ! Tu as ouvert une nouvelle matière : l'orthographe !"), // CON-157
 child:tt('Salut ! Je suis {g}, un monstre malin. Les autres monstres adorent les questions difficiles. Ensemble, on va tous les battre !',{g:GUIDE.name}),
 make:tt("Crée ton personnage : c'est toi qui vas combattre les monstres !"),
 tour:tt('Bravo ! Maintenant, choisis une matière pour ton premier combat.'),
 pick:tt('Choisis une matière pour ton premier combat !'),
 // backlog PAR-10 (Glums' words, 2026-12-21): « Ton premier monstre : … » was not clear
 // PAR-41 (Glums 23/12): said once per subject, so never « ton premier monstre » (that one is Pépin, 35-tutoriel.js)
 trialEnd:tt('Bravo ! Tu as battu ce monstre. Et tu as gagné quelque chose !'),
 // SON-28 (Glums 26/12, « Pour les bulles muettes on le fait »): every bubble of Gribouille speaks. A sentence written with a
 // name or a number (petNew, shut*) is said without it: each clip is recorded whole.
 lost:tt("Il reviendra au prochain combat : tu vas l'avoir !"),lostEasy:tt("On essaie avec un monstre plus facile. Celui-ci, tu l'auras plus tard !"),
 petNew:tt('Ton familier te suit partout, même dans tes combats. Touche-le quand tu veux pour le voir jouer !'),
 shutWins:tt("Ce niveau est encore fermé. Gagne d'autres combats pour l'ouvrir !"),shutPrev:tt("Ce niveau est encore fermé. Réussis d'abord le niveau d'avant !"),
 dipNone:tt("Pas encore de diplôme. Bats le grand boss d'une classe pour gagner ton premier !"),
 turn:tt('Tourne ton téléphone !')+(UIL==='zh'?'':' ')+tt('Ton jeu reprend là où tu en étais.'),
 bravo:tt('Bravo !'),worked:tt('Bien travaillé !'),tried:tt('Bien essayé !'),record:tt('Nouveau record !'),
 wear:tt('Va le mettre dans ta garde-robe !'),fight:tt('On attaque le monstre suivant ?'),
 // JEU-108 (Glums 26/12): « Combat » for the child, the school word « Test » stays in the Espace parents
 orthographe:tt("Touche Combat et choisis une langue pour affronter le monstre !"),
 // ART-27 (Glums 26/12): with one language there is nothing to choose
 orthographe1:tt("Touche Combat pour affronter le monstre d'orthographe !"),
 // PAR-14: Gribouille shows the way to the first fight of Lecture too
 lecture:tt('Touche Combat pour affronter le monstre de lecture !'),
 retry:tt("Pas grave, ce monstre est coriace ! Touche Réessayer : tu vas y arriver."),
 // PAR-14: with (almost) every answer wrong, Gribouille does not say she beat it; the present stays hers
 trialTry:tt("Bravo, tu as fini ce combat ! Et tu as gagné quelque chose !"),
 // PAR-40: a first fight done again
 redo:tt('On recommence ce combat ! Réponds comme tu peux, je suis avec toi.'),
 redoEnd:tt("Bravo, c'est fini ! Un nouveau monstre t'attend."),
 // CON-03 (Glums' choice, 2026-12-22): after the last unlock of a subject, nothing more to win there: she is sent elsewhere
 allWon:tt("Bravo ! Tu as gagné tous les trésors de cette matière. Pour en gagner d'autres, va combattre les monstres d'une autre matière !"),
 allDone:tt("Bravo ! Tu as gagné tous les trésors de toutes tes matières. Tu es une vraie championne des monstres !|fille"),
 allDoneB:tt("Bravo ! Tu as gagné tous les trésors de toutes tes matières. Tu es un vrai champion des monstres !|garçon")};
// the language of a dictation or a reading, named in the language of the app (SON-17: French said « en english », and
// « en 中文 », of which the voice only said « en »)
// the languages chosen serve the dictation of numbers and the reading (4.80)
const langsTitle=subs=>subs.includes('orthographe')&&subs.includes('lecture')?tt("Les langues de l'orthographe et de la lecture"):subs.includes('lecture')?tt('Les langues de la lecture'):tt("Les langues de l'orthographe");
const LANG_IN={'fr-FR':tt('en français'),'en-GB':tt('en anglais'),'zh-CN':tt('en mandarin'),'zh-HK':tt('en cantonais')};
const trialSay=(cat,lang)=>cat==='lecture'?tt("Voici ton premier combat de lecture {lang} ! Lis comme tu peux, je suis avec toi.",{lang:LANG_IN[lang]||LANGS[lang].name}):cat==='orthographe'?tt("Voici ton premier combat d'orthographe {lang} ! Réponds comme tu peux, je suis avec toi.",{lang:LANG_IN[lang]||LANGS[lang].name}):(n=>UIL==='fr'&&/^[aeiouhéè]/i.test(n)?tt("Voici ton premier combat d'{cat} ! Réponds comme tu peux, je suis avec toi.",{cat:n}):tt("Voici ton premier combat de {cat} ! Réponds comme tu peux, je suis avec toi.",{cat:n}))(UIL==='zh'?CATS[cat].name:CATS[cat].name.toLowerCase());
// every sentence Gribouille can say (tools/voix.mjs records them)
function guideSayAll(){return [...Object.values(G_SAY),...G_TOUR.map(x=>x[1]),...Object.values(GUIDE_NEWS),tipSleep(),misSay(),...misSays(),wearSay(),...SUBJECTS.flatMap(c=>langCat(c)?['fr-FR','en-GB','zh-CN'].filter(l=>LANGS[l]).map(l=>trialSay(c,l)):[trialSay(c,'')]),...firstEndSay(),...Object.values(pickSays()),...(typeof tutoSays==='function'?tutoSays():[])]}
// every sentence said by Gribouille, in his voice: the ones above, but the number of the tutorial (« cinq », the narrator's),
// and those of the other screens where he speaks: the eggs, the end of a class, the timer, the shown exercise
function gribSayAll(){const num=tutoQs().map(q=>q.say).filter(Boolean);
 return [...new Set([...guideSayAll().filter(t=>!num.includes(t)),eggSay(),dipSay(false),...Object.values(seanceSays()),...Object.keys(CATS).map(allWonSay),...adventureSayAll()])]}
function ftueParent(el){
 if(store.get('devoirs.ftuestep','')==='form'){form();return} // the hello was said before the page reloaded (SON-16)
 ftueGrown(el);return;
 // PAR-23: four things only: the language (first screen), her first name (optional), her class and the time of the
 // school year (devoirs.period: debut | milieu | fin, it moves the start of the trial fights within the class). The
 // subjects are all on (no devoirs.subjects), dictation and reading in the language of the app; both change in the
 // Espace parents (« Choix des matières »).
 function form(){let grade=gradeNow(),period=store.get('devoirs.period','')||'debut';
  const PER=[['debut',tt("Début d'année")],['milieu',tt("Milieu d'année")],['fin',tt("Fin d'année")]];
  const draw=()=>{el.innerHTML=`<div class="fcard fparent adult"><h2>${tt('Pour les parents')}</h2>
   <label class="sect" for="fchild">${tt("Le prénom de l'enfant")} <small>${tt('(facultatif)')}</small></label>
   <input id="fchild" class="finput" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="${esc(store.get('devoirs.child','')||'')}" placeholder="${tt('Prénom')}">
   ${CLASSES.length<2?'':`<p class="sect">${tt('Sa classe')}</p><div class="chips">${GRADES.filter(x=>CLASSES.includes(x[0])).map(([v,l])=>`<button class="chip" data-g="${v}" aria-pressed="${grade===v}">${l}</button>`).join('')}</div>`}
   <p class="sect">${tt("Le moment de l'année")}</p><div class="chips">${PER.map(([v,l])=>`<button class="chip" data-p="${v}" aria-pressed="${period===v}">${l}</button>`).join('')}</div>
   <p class="fnote">${tt("Cela règle seulement les premières questions. Ensuite, un petit combat dans chaque matière trouve son vrai niveau, et le jeu s'ajuste à ses réponses.")}</p>
   <p class="fnote">${tt("Toutes les matières sont ouvertes. Tout se change plus tard dans l'Espace parents.")}</p>
   <div class="frow"><button class="btn ok big" id="fgo">${tt("C'est prêt")}</button></div></div>`;
   el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{grade=b.dataset.g;keep();draw()});
   el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{period=b.dataset.p;keep();draw()});
   $('fchild').addEventListener('keydown',e=>{if(e.key==='Enter')$('fchild').blur()});
   $('fgo').onclick=()=>{keep();store.set('devoirs.ftuestep','child');track('ftue_etape',{etape:'parent_ok',g:grade,p:period});sfx('pop');handOver()}};
  const keep=()=>{const i=$('fchild');if(i)store.set('devoirs.child',i.value.trim().slice(0,24));store.set('devoirs.grade',grade);store.set('devoirs.period',period);
   if(!store.get('devoirs.langs',null))store.set('devoirs.langs',[UI_VOICE].filter(l=>LANGS[l]).concat(LANGS[UI_VOICE]?[]:['fr-FR']))};
  draw()}
 function handOver(){const n=childName();const t=n?tt('Merci ! Maintenant, laisse la place à {name}.',{name:n}):G_SAY.hand;
  el.innerHTML=`<div class="fcard">${guideHTML(t,'point',G_SAY.hand)}<div class="frow"><button class="btn main big" id="fme">${n?tt("C'est moi, {name} !",{name:esc(n)}):tt("C'est moi !")}</button></div></div>`;
  guideWire(el);setTimeout(()=>gSpeak(G_SAY.hand),G_IN);$('fme').onclick=()=>{sfx('pop');track('ftue_etape',{etape:'enfant'});ftueChild(el,!famAdding())}}} // PAR-42: a child added by a parent has not met Gribouille yet
function ftueChild(el,met){const n=childName();if(met)return make(); // PAR-22: she met Gribouille before the parents' form

 const t=tt('Salut {name} ! Je suis {g}, un monstre malin.\nLes autres monstres adorent les questions difficiles. Ensemble, on va tous les battre !',{name:n||tt('toi'),g:GUIDE.name});
 el.innerHTML=`<div class="fcard">${guideHTML(t,'wave',G_SAY.child)}<div class="frow"><button class="btn main big" id="fgo">${tt('On y va !')}</button></div></div>`;
 guideWire(el);setTimeout(()=>gSpeak(G_SAY.child),G_IN);
 $('fgo').onclick=()=>{sfx('pop');track('ftue_etape',{etape:'perso'});make()};
 function make(){let a=avatar();
  const row=(k,title,sw)=>avRow(a,k,title,sw); // ART-26: hairstyles as small heads
  const say=G_SAY.make;let drawn=0;
  const draw=()=>{el.innerHTML=`<div class="fcard fmake${drawn++?' fnow':''}"><div class="fmtop">${guideHTML(say,'point')}
   <div class="fme mascot m-idle">${avatarSVG('',0,a,{noPet:true})}</div>
   <div class="nameline"><input id="fname" maxlength="24" value="${esc(store.get('devoirs.ftuename',null)??n)}" placeholder="${tt('Son nom')}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="${tt('Le nom de ton personnage')}"><small>${tt('Le nom de ton personnage')}</small></div></div>
   <div class="fmrows">
   ${row('genre',tt('Je suis'))}${row('hair',tt('Ma coiffure'))}${row('hairColor',tt('Mes cheveux'),1)}${row('skin',tt('Ma peau'),1)}${row('outfit',tt('Ma tenue'),1)}</div>
   <div class="frow fdonerow"><button class="btn big" id="frand">${tt('Au hasard')}</button><button class="btn ok big" id="fdone">${tt("C'est moi !")}</button></div></div>`;
   guideWire(el);
   $('fname').addEventListener('input',()=>store.set('devoirs.ftuename',$('fname').value));$('fname').addEventListener('keydown',e=>{if(e.key==='Enter')$('fname').blur()});
   el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{avPick(a,b.dataset.k,b.dataset.v);sfx('pop');redraw();mascot('happy')});
   // PAR-24: « Au hasard » draws a whole character at once (boy or girl kept, the rest free)
   $('frand').onclick=()=>{const r=k=>{const o=k==='hair'?HAIRS_OF[a.genre==='m'?'m':'f']:AV_OPT[k].map(x=>x[0]);return o[Math.floor(Math.random()*o.length)]};
    ['hair','hairColor','skin','outfit'].forEach(k=>avPick(a,k,r(k)));avPick(a,'genre',a.genre);sfx('pop');redraw();mascot('happy')};
   $('fdone').onclick=()=>{const nm=($('fname').value||'').trim().slice(0,24);store.set('devoirs.avatar',a);if(nm)store.set('devoirs.name',nm);
    LS.removeItem('devoirs.ftuename');LS.removeItem('devoirs.ftuestep');ftueDone();misGateStart();track('ftue_etape',{etape:'fini'});sfx('fanfare');companionCat=undefined;made()}};
  const redraw=()=>{const y=el.querySelector('.fmrows').scrollTop;draw();el.querySelector('.fmrows').scrollTop=y}; // PAR-81: only the choices scroll
  // PAR-24: a short party for the new character (confetti, a jump), then the subjects
  const made=()=>{const who=heroName()||n;
   el.innerHTML=`<div class="fcard fmade"><div class="fme mascot m-happy">${avatarSVG('',0,a,{noPet:true})}</div>${who?`<p class="fmadename">${esc(who)}</p>`:''}
    <div class="confetti">${Array.from({length:40},(_,i)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1-.3).toFixed(2)};--r:${Math.round(Math.random()*720)}deg;--d:${(1.7+i%5*.06).toFixed(2)}s;background:${['#F5C542','#F472B6','#60A5FA','#34D399','#F97316'][i%5]}"></i>`).join('')}</div></div>`;
   setTimeout(tour,1900)};
  draw();setTimeout(()=>gSpeak(say),G_IN)}
 // backlog PAR-08: home now shows only the activities until her first fight (homePick); Bravo with her name, once
 function tour(){const who=heroName()||n;store.set('devoirs.ftuepick',1);store.set('devoirs.tuto',1);window._pickSay=who?tt('Bravo {name} ! Maintenant, choisis une matière pour ton premier combat.',{name:who}):G_SAY.tour;ftueClose();go('')}}

/* ---------- first launch, after the child made her character ---------- */
// Backlog PAR-08 (Glums 2026-12-21): the screen where she chooses her first fight showed the whole home page (her
// character, the collections, the parents' panel): only the activities now, with Gribouille at the bottom, until her
// first fight ends (devoirs.ftuepick, cleared by trialEnd or battleEnd). Never for Chloé (set only by the first launch).
const ftuePicking=()=>!!store.get('devoirs.ftuepick',false)&&!ftueNeeded();
// PAR-15 (Glums 2026-12-21): Gribouille at the TOP of this screen, big and first, then the tiles (more room under the title)
function homePick(){document.body.classList.add('nocorner');const t=window._pickSay||G_SAY.pick;window._pickSay=null;
 view().innerHTML=`<div class="fpickg">${guideHTML(t,'cheer',t===G_SAY.pick?G_SAY.pick:G_SAY.tour)}</div><div class="fpickw">${pickTiles()}</div>`;
 fitHome();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitHome);guideWire(view());
 view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));pickWire(view());const acts=document.querySelector('.tiles.acts');if(acts)acts.classList.add('fpulse');
 const pet=ftuePicking()&&pickShowPet(t===G_SAY.pick?G_SAY.pick:G_SAY.tour);
 setTimeout(()=>{if(!pet&&ftuePicking()&&(!location.hash||location.hash==='#'))gSpeak(t===G_SAY.pick?G_SAY.pick:G_SAY.tour)},G_IN)}
/* PAR-63 (Glums 25/12: Gribouille asked to touch the familiar on the one screen that did not show it, and his bubble cut
   the voice asking to choose a subject): her character and the familiar that just hatched stand beside Gribouille, at
   the top. The first time, he speaks of the familiar (the sentence of guideNovelty, recorded); once she touched it, or
   a few seconds after he finished, he invites her to choose a subject. Still one Gribouille. */
function pickShowPet(t){const v=view(),g=v.querySelector('.fpickg');if(!g)return false;
 g.insertAdjacentHTML('beforeend',`<div class="pickpet mascot m-idle">${avatarSVG('').replace('viewBox="0 0 120 160"','viewBox="6 10 146 150"')}</div>`);
 const pg=g.querySelector('.pickpet g.pet[data-p]');if(!pg){g.querySelector('.pickpet').remove();return false}g.classList.add('withpet');
 const seen=store.get('devoirs.guide',null)||[];if(seen.includes('pet'))return false;store.set('devoirs.guide',[...seen,'pet']);
 const [c,i]=pg.dataset.p.split(':');petNewTake(c,+i); // JEU-93 would put a second bubble: this sentence already says it
 const gd=g.querySelector('.guide'),bub=gd.querySelector('.gbub'),t1=GUIDE_NEWS.pet,acts=v.querySelector('.tiles.acts');
 bub.textContent=t1;gd.dataset.say=t1;if(acts)acts.classList.remove('fpulse');let done=false,tm=0;
 const next=()=>{clearTimeout(tm);document.removeEventListener('click',tap,true);if(done||!bub.isConnected)return;done=true;bub.textContent=t;gd.dataset.say=t;if(acts)acts.classList.add('fpulse');gSpeak(t)};
 const tap=e=>{if(e.target.closest&&e.target.closest('.pickpet g.pet')){clearTimeout(tm);tm=setTimeout(next,2600)}};document.addEventListener('click',tap,true);
 setTimeout(()=>{if(!bub.isConnected||done)return;Promise.resolve(gSpeak(t1)).then(()=>{if(!done)tm=setTimeout(next,4000)})},G_IN);return true}
// the end of her very first fight (the trial fight, or a Lecture Test which has none): the guided visit of home is next
// JEU-107: lost (with a nap), the first launch ends for her pages (no more « premier monstre »), but « Regarde tout ce que
// tu as gagné » waits for her first victory (devoirs.ftuenap), so it never comes right after a defeat with nothing won
function ftueFirstFightDone(lost){if(store.get('devoirs.ftuepick',false)){store.set('devoirs.ftuepick',null);store.set(lost?'devoirs.ftuenap':'devoirs.ftuehome',1);return}
 if(!lost&&store.get('devoirs.ftuenap',false)){store.set('devoirs.ftuenap',null);store.set('devoirs.ftuehome',1)}}

// Backlog PAR-11 (Glums 2026-12-21): after the first present (worn in the wardrobe, or straight back home), Gribouille
// shows her home, one place at a time (the rest of the screen darkened), in one short sentence each, then how the
// activities work. « Suivant » or a tap anywhere goes on; « Passer » stops. Once (devoirs.ftuehome); sentences are
// fixed so that they can be recorded (guideSayAll).
// PAR-14 (Glums 2026-12-21): « Moi » changes her name and her look, not the familiar nor the theme (their own tiles)
// JEU-16 (Glums 2026-12-21, new home E): the visit starts with the yellow arrow (Gribouille shows the swipe), the
// treasures are shown on their page (the pages slide by themselves), and it ends back on the activities.
const G_TOUR=[['swipe',tt('Glisse ton doigt vers la gauche, ou touche la flèche jaune, pour voir tes trésors !')],
 ['#perso',tt('Voici ton personnage. Touche-le pour changer son nom, sa coiffure ou sa tenue.')],
 ['#garderobe',tt('Ta garde-robe : tous les habits que tu gagnes. Choisis ce que tu portes !')],
 ['#familiers',tt('Tes familiers : de petits compagnons qui te suivent partout.')],
 ['#bestiaire',tt('Ton bestiaire : tous les monstres que tu as battus.')],
 ['#themes',tt('Tes thèmes : ils changent les couleurs de tout le jeu.')],
 ['#album',tt('Tes stickers : colle-les où tu veux dans ton album.')],
 // PAR-15: the diplomas too (and the mini-games, JEU-10)
 ['#diplomes',tt('Tes diplômes : quand tu finis une classe dans une matière, tu gagnes ton diplôme !')],
 ['#minijeux',tt('Tes mini-jeux : de petits jeux que tu débloques en gagnant des combats.')],
 // JEU-104 (Glums 26/12): « Mes effets » had no sentence on its first visit
 ['#effets',tt('Voici tes effets de combat ! Touche celui qui partira sur le monstre à chaque bonne réponse.')],
 ['acts',tt("Dans chaque matière : Exercices pour t'entraîner, Combat pour affronter un monstre. Chaque victoire t'apporte un cadeau !")]];
// PAR-33 (Glums 22/12): no guided visit any more (homeTour stays for now, unused); Gribouille explains each thing the first
// time it is used (homeTips, tipsRoute in 36-explications.js). PAR-35: the end of the first adventure comes first.
function homeTourMaybe(){if(ftuePicking()||ftueNeeded()||battle||document.querySelector('.reveal,#gtour'))return;if((store.get('devoirs.ftuehome',false)||store.get('devoirs.ftueend',0)===2)&&firstEndMaybe())return;homeTips()}
// the place a step lights: the activities, the yellow arrow, or a collection tile on the page where it is shown
// (on a phone the treasures take two pages); the pages slide there first
function tourSpot(k,slide){const pg=e=>{if(slide&&e&&typeof homeTo==='function'){const P=homePages(),i=P.indexOf(e.closest('.hpage'));if(i>=0)homeTo(i,true)}return e};
 if(k==='acts')return pg(document.querySelector('.hpage .tiles.acts')||document.querySelector('.tiles.acts'));
 if(k==='swipe'){const a=document.querySelector('.hgo.r');if(a&&slide)homeTo(0,true);return a&&a.offsetParent?a:null}
 return pg([...document.querySelectorAll(`.tiles.coll [data-go="${k}"]`)].find(e=>e.offsetParent)||null)}
function homeTour(){const steps=G_TOUR.filter(([k])=>tourSpot(k));if(!steps.length)return;
 store.set('devoirs.ftuehome',null);track('ftue_etape',{etape:'visite'});
 const el=document.createElement('div');el.id='gtour';el.className='gtour';el.setAttribute('role','dialog');el.setAttribute('aria-label',tt("Visite de l'accueil"));
 el.innerHTML=`<div class="gthole"></div><div class="gtbox"><div class="gtsay"></div><div class="row"><button class="btn" id="gtskip">${tt('Passer')}</button><button class="btn main big" id="gtnext"></button></div></div>`;
 document.body.appendChild(el);document.body.classList.add('in-gtour');let k=-1,lit=null;
 const end=()=>{hush();if(lit)lit.classList.remove('gtlit');el.remove();document.body.classList.remove('in-gtour');window.removeEventListener('hashchange',end);window.removeEventListener('resize',place);window.removeEventListener('scroll',place)};
 function place(){if(!lit)return;const r=lit.getBoundingClientRect(),h=el.querySelector('.gthole'),m=8;Object.assign(h.style,{left:r.left-m+'px',top:r.top-m+'px',width:r.width+2*m+'px',height:r.height+2*m+'px'});
  // Gribouille's box goes to the half of the screen the lit place leaves free
  el.classList.toggle('gttop',r.top+r.height/2>innerHeight/2)}
 function next(){if(++k>=steps.length)return end();sfx('pop');const [key,say]=steps[k];if(lit)lit.classList.remove('gtlit');
  lit=tourSpot(key,true);lit.classList.add('gtlit');
  // PAR-21 (Glums 22/12): the page scrolls only when Gribouille's box would cover the lit place (on an iPad it does not,
  // and scrolling cut the title in half under the status bar)
  const r=lit.getBoundingClientRect(),H=el.querySelector('.gtbox').getBoundingClientRect().height+16,low=r.top+r.height/2>innerHeight/2;
  if(r.top<8||r.bottom>innerHeight-8||(low?r.top<H:r.bottom>innerHeight-H))scrollTo({top:scrollY+r.top-(innerHeight*.5-r.height)/2,behavior:'instant'});
  el.querySelector('.gtsay').innerHTML=guideHTML(say,k===steps.length-1?'cheer':'point');$('gtnext').textContent=k===steps.length-1?tt('À toi de jouer !'):tt('Suivant');
  requestAnimationFrame(place);[120,320,650].forEach(d=>setTimeout(place,d));hush();setTimeout(()=>{if(el.isConnected&&steps[k][1]===say)gSpeak(say)},G_IN)}
 $('gtnext').onclick=e=>{e.stopPropagation();next()};$('gtskip').onclick=e=>{e.stopPropagation();end()};
 el.addEventListener('click',e=>{if(!e.target.closest('.gimg'))next()});guideWire(el);
 window.addEventListener('hashchange',end);window.addEventListener('resize',place);window.addEventListener('scroll',place,{passive:true});next()}


// Glums (2026-12-20): after the first launch the mascot disappears, and comes back only to present something new: the
// first familiar, theme, sticker or décor (once each, devoirs.guide). Only for profiles made by the first launch.
const GUIDE_NEWS={pet:tt("Ton premier familier ! Il te suit partout. Touche-le pour voir ce qu'il sait faire !"),
 theme:tt('Ton premier thème ! Il change les couleurs de tout le jeu. Tu peux en changer dans Mon personnage.'),
 sticker:tt('Ton premier sticker ! Va le coller où tu veux dans Mon album.'),
 decor:tt('Un décor pour ton album ! Choisis-le pour une page de Mon album.'),
 fx:tt('Ton premier effet de combat ! Il part sur le monstre à chaque bonne réponse. Tu le choisis avant chaque combat.')};
function guideNovelty(kind){const f=store.get(FTUE_KEY,null);if(!f||!f.place||!GUIDE_NEWS[kind]||battle)return;if(kind==='pet'&&ftuePicking())return; // PAR-63: said on homePick, beside the familiar
const seen=store.get('devoirs.guide',null)||[];if(seen.includes(kind))return;
 store.set('devoirs.guide',[...seen,kind]);guideTip(GUIDE_NEWS[kind],null,'cheer');if(view().querySelector('.party.end,.vic'))firstTipRoom('#again,#tfight,#done')} // JEU-115: at the end of a fight the buttons stay above the tip

/* ---------- trial fight (placement), first visit of each subject, for a profile made by the first launch ---------- */
/* Glums' choices (2026-12-20): about 2 minutes, presented by the mascot, it cannot be lost. Its questions climb from a
   little below the start of the child's class (devoirs.grade) to two thirds of it (placeTop), one per probe level; the child starts
   where trialPlace() puts her, all the answers counted. The monster
   on screen is a dummy kept for these fights and gives nothing (JEU-206). Never for Chloé (no devoirs.ftue.place). */
// JEU-213 (Glums 2/1/2027, « Pourquoi est-ce que la lecture n'a pas de combat de placement ? Ce n'est pas normal »; replaces
// his choice of 21/12, the first monster for everyone): Lecture has its starting fight too, in the languages of LECT_PLACE.
// A child who has already fought there (a Test, a fight left on the way, a monster asleep) goes on as before.
const LECT_PLACE=['fr-FR','en-GB'];
const lectPlace=l=>LECT_PLACE.includes(l)&&!!window.LECT;
const placeNeeded=(cat,lang)=>{const f=store.get(FTUE_KEY,null);return !!(f&&f.place)&&!store.get(placeKey(cat,lang),null)&&level(cat,lang)===0&&(cat!=='lecture'||lectPlace(lang)&&readFirst(lang)&&!runGet(cat,lang)&&!cdOf(cat,lang))};
const GRADE_START={maths:{CP:0,CE1:24,CE2:40},geo:{CP:0,CE1:10,CE2:20},science:{CP:0,CE1:14,CE2:24},histoire:{CP:0,CE1:0,CE2:UIL==='en'?0:10},orthographe:{CP:0,CE1:24,CE2:36},grammaire:{CP:0,CE1:0,CE2:10},lecture:{CP:0}};
function levelsOf(cat,lang){return cat==='maths'?monTotal('maths'):cat==='orthographe'?orthLevels(lang):cat==='lecture'?(window.LECT?LECT.levels(lang):1):cat==='geo'?geoLevels().length:Math.max(0,...sQs(QCM_CATS.includes(cat)?cat:'science').map(q=>+q.lvl||0))+1}
// PAR-52 (Glums 23/12): the highest level a first fight can give is two thirds of the way through her class, so that
// there are always monsters left to beat, and presents to win, before the end of the class (JEU-60). A fight done again
// (PAR-40, redo) can keep the level she already has.
function placeTop(cat,lang,redo){const e=classTop(cat,lang);let t=stopTop(cat,lang);
 if(e<Infinity){let R=CLASS_RANGES[cat];if(!Array.isArray(R))R=R[lang]||R[Object.keys(R)[0]];const a=R.find(r=>r[0]===gradeNow())[1];t=Math.min(t,a+Math.floor((e-a)*2/3))}
 return redo?Math.max(t,Math.min(level(cat,lang),stopTop(cat,lang))):t}
// At least 8 questions (Glums' rule of 23/12): a short range starts lower, or asks two questions on some levels.
// PAR-23: the time of the school year moves the first probe within the class: start, 40 % in (middle), 75 % in (end)
// JEU-213: in Lecture the first probe is always the first sounds, whatever the time of the year (no CE1 start in GRADE_START):
// at any moment of the CP a child may not read yet, and a lucky answer must not place her in the middle of the year.
function trialProbes(cat,lang,redo){const M=levelsOf(cat,lang),g=gradeNow(),G=cat==='orthographe'&&isHan(lang)?{CP:0,CE1:5,CE2:12}:GRADE_START[cat]||{CP:0},s0=G[g]||0,
  nx=g==='CP'?G.CE1:g==='CE1'?G.CE2:M-1,s=nx==null?s0:Math.round(s0+(nx-s0)*({milieu:.4,fin:.75}[store.get('devoirs.period','')]||0)),top=TRIAL_TOP&&G[TRIAL_TOP]!=null?G[TRIAL_TOP]-1:M-1,hi=Math.max(0,Math.min(M-1,top,classTop(cat,lang)<Infinity?placeTop(cat,lang,redo):nx==null?M-1:nx-1)),lo=Math.max(0,Math.min(s-3,hi-7)),N=Math.min(cat==='orthographe'&&isHan(lang)?8:10,Math.max(8,hi-lo+1)),out=[];
 for(let k=0;k<N;k++)out.push(Math.round(lo+(hi-lo)*k/(N-1)));return out}
// PAR-37 (Glums 23/12): every answer counts and every question is of the child's class. She starts at the level that
// explains the whole fight best: the one with the most right answers up to it, a miss weighing a little more (4 against
// 3), so that she starts too low rather than too high. Two early misses no longer put her at 0 when all the rest is
// right, and one right answer in two, here and there, no longer sends her to the top.
function trialPlace(levels,log){let s=0,m=0,L=0;levels.forEach((l,k)=>{if(k>=log.length)return;s+=log[k]?3:-4;if(s>m){m=s;L=l}});return L}
// one question per probe level, the newest thing of that level
function trialQs(cat,lang,levels){if(cat==='lecture')return LECT.trialQs(lang,levels);const seen=new Set(),out=[],lv=[];const add=(q,L)=>{if(!q||seen.has(qKey(q)))return false;seen.add(qKey(q));out.push(q);lv.push(L);return true};
 levels.forEach((L,k)=>{for(let g=0;g<30;g++){let q=null;
  if(cat==='maths'){const ex=exList().filter(e=>firstLevel(e.type)<=L);if(!ex.length)break;const top=Math.max(...ex.map(e=>firstLevel(e.type))),E=pick(g<15?ex.filter(e=>firstLevel(e.type)===top):ex);
   q=make({t:E.type,m:maxAt(E.type,L),lo:stepFloor(E.type,stepAt(E.type,L),L),s:Math.floor(Math.random()*1e9)})}
  else if(cat==='geo'){const l=geoLevels()[L];if(!l)break;q=makeGeo(gspec(l.kind,pick(l.items),L))}
  else if(cat==='orthographe')q=orthProbe(L,lang,k);
  else if(QCM_CATS.includes(cat)){const p=sQs(cat).filter(x=>+x.lvl===L&&!sciExOnly(x));if(!p.length)break;q=makeSci(sspec(pick(p).id),cat)}
  if(add(q,L))break}});
 return {qs:out,levels:lv}}
// JEU-147: a tip about the tiles of the home page must not hide one of them. It goes over her character: above the tabs when
// the character is on top (upright iPad, phone), under her, in her own column, when she stands beside them (lying iPad).
function tipAbove(tip,t){if(!t||!tip.isConnected||!t.matches('.tiles'))return;const tabs=document.querySelector('.htabs');if(!tabs)return;tip.style.cssText='';
 const r=tabs.getBoundingClientRect(),h=tip.offsetHeight;if(r.left>innerWidth*.3){const w=Math.min(560,r.left-24);tip.style.width=w+'px';tip.style.left=(r.left/2)+'px';return}
 if(r.top-h-8>=0){tip.style.bottom='auto';tip.style.top=(r.top-h-8)+'px'}}
// MM4-02 (31/12): own = the tip gets its own line above the page, so that it never takes a touch meant for a choice
function guideTip(text,target,pose='point',say,own){const old=$('ftip');if(old)old.remove();const tip=document.createElement('div');tip.className='ftip'+(own?' own':'');tip.id='ftip';
 tip.innerHTML=guideHTML(text,pose,say)+`<button class="ftipx" aria-label="${tt('Fermer')}">✕</button>`;if(own)view().before(tip);else document.body.appendChild(tip);
 const t=target&&document.querySelector(target);if(t)t.classList.add('fpulse1');
 const put=()=>tipAbove(tip,t);put();tip.querySelectorAll('img').forEach(x=>x.addEventListener('load',put,{once:true}));window.addEventListener('resize',put);
 const off=()=>{tip.remove();if(t)t.classList.remove('fpulse1');window.removeEventListener('hashchange',off);window.removeEventListener('resize',put)};
 tip.querySelector('.ftipx').onclick=off;guideWire(tip);window.addEventListener('hashchange',off);setTimeout(()=>{if(tip.isConnected)gSpeak(say||text)},G_IN)}
// PAR-30 (Glums 22/12): the child never reads or hears « essai »: the first fight of a subject is shown as an ordinary
// fight (its monster's name, the subject as title); only the parents' screens still call it a trial fight.
// PAR-40 (Glums 23/12): redo = the same fight done again, opened by a parent from « Suivi ». Left before the end, nothing
// changes. Finished: a new starting level, the monsters already beaten (so their presents) kept in place.b, as
// [first, after the last] ranges.
function trialIntro(cat,lang,redo){arenaStop();battle=null;header(CATS[cat].name,'#');companion(cat);if(redo){pgateClose();$('parbtn').hidden=true} // the device goes to the child (PAR-48)
 if(UIL==='zh'&&cat!=='lecture')document.body.classList.toggle('pyon',pyShown(cat,lang||undefined)); // the same rule as route(), for a fight opened from the subject's page
 const R=redo?null:trunGet(cat,lang); // JEU-110: a starting fight left on the way goes on where she was
 trialScreen(redo?G_SAY.redo:trialSay(cat,lang),()=>{if(R&&trialResume(cat,lang,R))return;trunClear(cat,lang);const P=trialProbes(cat,lang,redo),T=trialQs(cat,lang,P);if(!T.qs.length){if(!redo)store.set(placeKey(cat,lang),{L:0,d:today()});return route()}
  arenaStart(cat,T.levels[0],lang,trialFoe());track('essai_debut',{c:cat,l:lang,n:T.levels[0]});trialLife({cat,lang,redo:!!redo,levels:T.levels,qs:T.qs,log:[]});
  const E={id:'test',title:'Test'};
  if(cat==='maths')runMaths(E,T.qs,true);else if(cat==='lecture')LECT.playTrial(lang,T.qs,T.levels);else runChoice(E,T.qs,true,{cat,lang})},R?tt('Reprendre le combat'):'')}
// the one screen before a first fight: Gribouille says what is coming, her character waves, one button (PAR-72: Lecture too)
function trialScreen(t,start,label){
 view().innerHTML=`<div class="fcard trial">${guideHTML(t,'think')}<div class="mascot m-wave fme">${avatarSVG('')}</div><div class="row"><button class="btn main big" id="tgo">⚔️ ${label||tt("C'est parti !")}</button></div></div>`;
 document.body.classList.add('nocorner');guideWire(view());setTimeout(()=>{if($('tgo'))gSpeak(t)},G_IN);$('tgo').onclick=start}
// JEU-110: the saved starting fight rebuilt from its recipes; false if one question can no longer be made (content
// changed: a new starting fight then)
function trialResume(cat,lang,R){const mk=cat==='lecture'?(window.LECT?LECT.maker(lang):null):cat==='maths'?make:cat==='geo'?makeGeo:QCM_CATS.includes(cat)||cat==='orthographe'?(sp=>makeSci(sp,cat)):null;
 const qs=mk?runQs(R,mk):null;if(!qs)return false;
 arenaStart(cat,R.levels[0],lang,trialFoe());trialLife({cat,lang,redo:false,levels:R.levels,qs,log:R.log.slice()});const E={id:'test',title:'Test'};
 if(cat==='maths')runMaths(E,qs,true,R);else if(cat==='lecture')LECT.playTrial(lang,qs,R.levels,R);else runChoice(E,qs,true,{cat,lang},R);return true}
/* JEU-217 (Glums 2/01, « Oui »; Chloé had seen a monster fall with hearts left): a starting fight cannot be lost, so its monster has no
   hearts (JEU-202), which promised the opposite. In their place, a bar says how far she is, « Question 3 sur 9 »; it moves on at
   every answer, right or wrong, and the dots above the question, which said the same, are hidden. The monster falls when the bar
   is full: on her last answer if it is right, else on one last blow (trialBlow). The monsters of the series keep their hearts. */
function trialLife(trial){const n=trial.qs.length;Object.assign(battle,{trial,hits:n,dmg:0,max:n,hp:n});trialBar()}
// the question on screen (called by each question page as it is drawn)
function trialAt(i){if(battle&&battle.trial){battle.trial.at=i;trialBar()}return ''}
function trialBar(){const t=$('hptxt'),T=battle&&battle.trial;if(!t||!T)return;const n=T.qs.length,d=T.full?n:Math.min(n,T.log.length);
 if(!t.querySelector('.tqb'))t.innerHTML='<span class="tqb" role="progressbar" aria-valuemin="0"><u></u><b></b></span>';
 const e=t.querySelector('.tqb');e.setAttribute('aria-valuemax',n);e.setAttribute('aria-valuenow',d);e.firstChild.style.width=100*d/n+'%';
 e.lastChild.textContent=T.full===2?'':tt('Question {i} sur {n}',{i:Math.min(n,(T.at||0)+1),n})} // a fight stopped early (trialStuck) fills the bar at once, without a number
function trialBlow(b,then){const A=$('arena'),go=()=>{if(b&&battle===b)battle=null;if($('arena')===A){arenaStop();then()}}; // she left the page meanwhile: her start is already saved
 if(!b||!(b.hp>0)||!$('mon'))return go();
 view().innerHTML='';battle=b;b.trial.full=b.trial.log.length<b.trial.qs.length?2:1;trialBar();b.blow=b.dmg=b.hp;battleHit();setTimeout(go,Math.max(2000,hitWait(0)))}
/* JEU-206 (Glums 1/01, « Oui, sans cadeau » to « Créer un monstre réservé aux combats de placement ? »): a starting fight has its
   own monster, the same in every subject, a straw dummy to practise on. It has a name but no level, and is neither in the
   bestiary nor in the series: nobody is counted as beaten and nothing is won, so the child never sees a monster of the series
   fall, then another one shown as beaten (JEU-203: « celui au niveau 8 mais il me montre que j'ai battu celui au niveau 14 »).
   Right after, she meets the first real monster, the one of her start (victoryEnd, start). Her first present comes with it. */
const TRIAL_V=1,trialFoe=()=>({name:tt('Paillou'),pic:`<svg viewBox="-6 -14 172 172" class="mon nlimg" aria-hidden="true"><ellipse cx="80" cy="150" rx="46" ry="6" fill="rgba(0,0,0,.18)"/><g class="mb"><image href="art/mon/essai.webp?v=${TRIAL_V}" x="-2" y="-12" width="164" height="164" preserveAspectRatio="xMidYMax meet"/></g></svg>`});
// her start: place.m = -1 says to gotFrom (08) that no monster below it was beaten; a fight done again keeps in place.b the
// monsters beaten before. Without one right answer (JEU-200) the dummy does not fall and she starts at the first monster.
function trialWin(T,top){const {cat,lang}=T,P=T.redo?store.get(placeKey(cat,lang),null)||{}:{},L=T.log.some(x=>x)?Math.min(trialPlace(T.levels,T.log),top):0,v={L,d:today(),m:-1};
 if(T.redo)v.b=[...(P.b||[]),[gotFrom(cat,lang),level(cat,lang)]];en35Mark(cat,lang);store.set(placeKey(cat,lang),v);store.set(lvlKey(cat,lang),L);return L}
// JEU-213: in Lecture, four misses in a row end the starting fight: what comes next is harder still, and a child who cannot
// read yet would only see words she cannot read. Nothing is lost, her start is found.
const TRIAL_STOP=4;
function trialStuck(){const l=battle&&battle.trial&&battle.trial.log;return !!l&&l.length>=TRIAL_STOP&&l.slice(-TRIAL_STOP).every(x=>!x)}
function trialRedoEnd(T,ok,n,b){const {cat,lang}=T,L=trialWin(T,placeTop(cat,lang,true));
 runClear(cat,lang);store.set(cdKey(cat,lang),null);track('essai_fin',{c:cat,l:lang,n:L,ok,q:n});
 trialBlow(ok?b:null,()=>{sfx(ok?'victory':'ok');view().innerHTML=`<div class="party end trial"><div class="duel"><div class="mascot m-party">${avatarSVG('')}</div><span class="vs">VS</span><div class="monster idle" style="--s:${monScale(L)}">${monsterSVG(L,cat,lang)}</div></div>
  <p>${pl(ok,tt('{ok} bonne réponse sur {n}.',{ok,n}),tt('{ok} bonnes réponses sur {n}.',{ok,n}))}</p>${guideHTML(G_SAY.redoEnd,'cheer')}
  <div class="row"><button class="btn main big" id="tfight">⚔️ ${tt('Combattre {name}',{name:esc(monsterName(L,cat,lang))})}</button></div></div>`;
 document.body.classList.add('nocorner');scrollTo(0,0);guideWire(view());mascot('party');setTimeout(()=>gSpeak(G_SAY.redoEnd),900);
 $('tfight').onclick=()=>go(langCat(cat)?'#'+cat+'/test/'+lang:'#'+cat+'/test')})}
// The end of a starting fight, in the same pages as any victory (PAR-82, 45-victoire.js): « On commence ici ! », the first real
// monster waits for her. Never a level number, a score or the mistakes: this fight only places her (PAR-01).
function trialEnd(ok,n,extra){const b=battle,T=b.trial;battle=null;const {cat,lang}=T;trunClear(cat,lang);if(T.redo)return trialRedoEnd(T,ok,n,b);
 const first=ftuePicking();ftueFirstFightDone();lgBonusHold(cat);const shut=orthLocked(),L=trialWin(T,placeTop(cat,lang));orthWon(cat,lang,shut); /* JEU-213: placed past the monster that opens Orthographe (CON-157), its scene waits on home */ // PAR-52, JEU-60: monsters left to beat in her class
 track('essai_fin',{c:cat,l:lang,n:L,ok,q:n});
 const test=langCat(cat)?'#'+cat+'/test/'+lang:'#'+cat+'/test';
 trialBlow(ok?b:null,()=>{sfx(ok?'victory':'ok');victoryStart({ok,n,cat,lang,beat:null,start:true,next:L,rw:null,first,guided:true,again:()=>go(test),done:()=>go('#'+cat)})})}

