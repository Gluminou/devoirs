/* ---------- parents: the Espace parents (#espace) ---------- */
/* Glums (26/12, backlog PAR-73 to PAR-79): « très dense, l'impression d'être noyé sous l'information, le moins de texte
   le mieux ». It left the bottom of the home page for a page of its own with three tabs, each on one iPad screen:
   Semaine (#espace: time, the account in three lines, what waits), Matières (#espace/matieres: one bar per subject)
   and Réglages (#espace/reglages). Touching a subject opens its detail (#suivi/<subject>[/<lang>]): its bar, its skills,
   its time, its last mistakes. The former page « Suivi des résultats » is gone: #suivi alone opens Matières.
   Then (Glums 26/12 03:53): « très largement privilégier les icônes plutôt que du texte », and at 04:12, about screens where
   only icons were left: « trop d'icônes, on ne comprend plus ce qu'il faut faire, attention de ne pas aller dans les
   extrêmes ». So here: one icon AND one or two words, never an icon alone to guess; no sentence where a word is enough. */
// Skills of the French programme (cycle 2, 2025) and the exercises that practise them. Every type of MSTEPS is in one
// of them (tools/check-chiffres.mjs), so no exercise is missing from the parents' page.
const MCOMP=[
 {ic:'💯',t:tt('Nombres'),types:['count','next','prev','compare','encadrer','collection','dizaines','centaines','paquets','saut','saut10','saut35','pair','ordinal','lettres','graduations','mystere']},
 {ic:'➕',t:tt('Additions'),types:['add','double','trou','comp','dizsup','addpose','mental']},
 {ic:'➖',t:tt('Soustractions'),types:['sub','soustrou','droite','moitie']},
 {ic:'❓',t:tt('Problèmes'),types:['probleme','probleme2','donnees']},
 {ic:'💶',t:tt('Monnaie'),types:['monnaie','rendu','bourses','cents','yuanjiao']},
 {ic:'🕒',t:tt('Heure et mesures'),types:['heure','horloge','duree','longueur','masse','metre','unites','perimetre']},
 {ic:'🔷',t:tt('Formes et espace'),types:['formes','solides','reperage','quadrillage','alignes','motifs']},
 {ic:'🍰',t:tt('Partages et multiplications'),types:['partage','mult','multpose','division','fraction','fracq']}];
const dBand=r=>r[1]<=50?'CP':r[1]<=1000?'CE1':'CE2'; // 2025 programme: numbers in words to 50 at the end of CP
/* Class level for the parents (Glums chose on a card, 20 Dec 2026): each class covers a range of combat levels,
   cut into three equal parts, débutant / avancé / expert. Maths CP 0-23, CE1 24-39, CE2 40-51 (MSTEPS, 4.111); dictation by
   the numbers written (CP up to 50, CE1 up to 1 000, then CE2, dBand); science CP 0-13 (the simple one-notion questions),
   CE1 14-23 and CE2 24-33 (demanding questions to come; Glums chose on cards, her level and objects kept); geography
   CP 0-9, then CE1 10-15 and CE2 16-21 (assumed: the content marks CE1-CE2 together). Above the last range: CE2 expert. */
const CLASS_RANGES={maths:[['CP',0,23],['CE1',24,39],['CE2',40,51]],science:[['CP',0,13],['CE1',14,23],['CE2',24,33]],histoire:UIL==='en'?[['CP',0,9],['CE1',10,14],['CE2',15,19]]:[['CE1',0,9],['CE2',10,19]],
 // CON-73: 48 levels in French and in English; Mandarin: the numbers only, by the numbers written (dBand,
 // but up to 100 in the first year: LOC-15, the Chinese first-grade programme goes to 100, the French one to 50)
 orthographe:{'fr-FR':[['CP',0,23],['CE1',24,35],['CE2',36,47]],'en-GB':[['CP',0,23],['CE1',24,35],['CE2',36,47]],
  'zh-CN':['CP','CE1','CE2'].map(k=>{const ls=NZH.map((r,i)=>(r[1]<=100?'CP':dBand(r))===k?i:-1).filter(i=>i>=0);return [k,ls[0],ls[ls.length-1]]})},grammaire:[['CE1',0,9],['CE2',10,19]],geo:[['CP',0,9],['CE1',10,19],['CE2',20,29]],
 // 4.100 (backlog CON-10): Lecture, per language, on each country's official programme. A 4th entry [a,b] gives the
 // first levels of « avancé » and « expert » when the thirds would not follow the programme.
 // French: the CP of the official guide (lecture.js FR_STEPS), débutant = periods 1-2 (levels 0-12), avancé = period 3
 // (13-21), expert = periods 4-5 (22-34). English: Letters and Sounds, phases 2 to 4 are Reception (levels 0-4 phase 2,
 // 5-6 phase 3, 7 phase 4), phase 5 is Year 1 (levels 8-11, LOC-25: the 9th monster teaches ay, ou, oy…), then Year 2 = the CP's age (12-19, CON-32). Chinese: the first characters of 一年级 (grade 1, the CP's age).
 lecture:{'fr-FR':[['CP',0,34,[13,22]]],'en-GB':[['Reception',0,7,[5,7]],['Year 1',8,11],['CP',12,19]],'zh-CN':[['CP',0,7]]}};
// CON-74 (Glums 22/12): the questions stop at the end of the child's class. Past the last level of that class in a
// subject, the monsters (and their presents) go on, but their questions are those of the class's last level and of the
// levels before it: revision, until a parent chooses the next class (devoirs.grade, Espace parents « Sa classe »).
// No class saved (Chloé's profile, made before the first launch existed) = CP. A subject or language without a range
// for that class (Lecture in English, Histoire) is not capped here. Levels, victories and rewards never change.
// PAR-79/PAR-80 (Glums 26/12): only the classes of CLASSES (01-socle.js) are open, the CP alone until v1.0. A class saved
// before is kept as it is and counts again the day it opens; until then the child is in the CP.
function gradeNow(){const g=String(store.get('devoirs.grade','')||'CP');return CLASSES.includes(g)?g:'CP'}
function classTop(cat,lang){let R=CLASS_RANGES[cat];if(R&&!Array.isArray(R))R=R[lang]||R[Object.keys(R)[0]];if(!R)return Infinity;
 const e=R.find(r=>r[0]===gradeNow());return e?e[2]:Infinity}
function cL(cat,L,lang){const n=Math.min(L,classTop(cat,lang));return bossClass(cat,lang,n+1)?n+1:n}
// JEU-154 (Glums 26/12): the grand boss of a class asks nothing new, it revises the whole year. So the monster just before it
// teaches two levels, its own and the boss's (cL above), and newLv() = the levels whose questions are new against monster L.
const newLv=(cat,L,lang)=>bossClass(cat,lang,L)?[]:bossClass(cat,lang,L+1)?[L,L+1]:[L];
// the whole year in n picks: the items in the order of the levels, cut in n slices, one of each slice
function yearPicks(items,n,at,choose=pick){const a=shuffle(items.slice()).sort((x,y)=>at(x)-at(y)),m=Math.min(n,a.length);
 return Array.from({length:m},(_,i)=>choose(a.slice(Math.floor(i*a.length/m),Math.floor((i+1)*a.length/m))))}
function capped(cat,lang){return level(cat,lang)>classTop(cat,lang)}
// JEU-60 (Glums 22/12, « on bloque l'avancée à la fin du CP et donc les unlocks, je souhaite stabiliser le jeu au CP avant
// d'aller plus loin »): past the last monster of the child's class in a subject, or past its last level with questions,
// no monster comes any more, so no present either, until a parent chooses the next class (« Sa classe »). Exercises and
// mini-games stay. What she has won never changes. Lecture is not counted as finished while its file is not loaded.
function stopTop(cat,lang){const t=classTop(cat,lang),n=cat==='lecture'&&!window.LECT?0:levelsOf(cat,lang);return Math.min(t,n>0?n-1:Infinity)}
function classDone(cat,lang){return level(cat,lang)>stopTop(cat,lang)}
// Pinyin in the exercises (Glums 2026-12-22: « gardons-le dans les exercices en fonction du niveau de l'enfant »), on the
// Chinese national textbooks (统编版 语文): every character carries its pinyin in grade 1 (一年级, the CP) and in the first
// half of grade 2 (二年级上册); from the second half of grade 2 only new characters do, then none. The app cannot tell new
// characters apart, so the pinyin shows up to the middle of the subject's CE1 range, then goes.
function pyShown(c,lang){let R=CLASS_RANGES[c];if(R&&!Array.isArray(R))R=R[lang]||R[Object.keys(R)[0]];if(!R)return true;
 const e=R.find(r=>r[0]==='CE1');if(!e)return R.some(r=>r[0]==='CP');return level(c,lang)<e[1]+Math.ceil((e[2]-e[1]+1)/2)}
// (classes shown in the app's language: CP = Year 2 in England, 一年级 in China, by age)
const CLASS_NAME=k=>k==='CP'?tt('CP'):k==='CE1'?tt('CE1'):k==='CE2'?tt('CE2'):k==='Reception'?tt('Reception|année d’école en Angleterre'):k==='Year 1'?tt('Year 1|année d’école en Angleterre'):k;
// PAR-39 (Glums 23/12): one way of counting on every screen of the parents. A Test is a finished fight (devoirs.tests);
// the first fight of a subject, which finds its level, is counted apart (devoirs.place.*, never in devoirs.tests).
// Until she has beaten a monster after it, that level is only a starting point: « à confirmer ».
function starts(c,lang){return Object.keys(CATS).filter(k=>isShown(k)&&(!c||k===c)).flatMap(k=>catLangs(k).filter(l=>!lang||l===lang).map(l=>({c:k,l,p:store.get(placeKey(k,l),null)}))).filter(x=>x.p&&typeof x.p.L==='number'&&x.p.d)}
function startLevel(c,L,lang){const p=store.get(placeKey(c,lang),null);return !!(p&&typeof p.L==='number'&&L<=p.L)}
const startsText=n=>pl(n,tt('{n} premier combat',{n}),tt('{n} premiers combats',{n}));
// no percentage on fewer than 5 answers: it says nothing yet
const RATE_MIN=5;
function mergeStats(keys){const out={t:0,ok:0,last:'',hist:[]};keys.forEach(k=>{const s=statOf(k);out.t+=s.t;out.ok+=s.ok;out.last=(out.last+s.last).slice(-30);
 s.hist.forEach(h=>{let e=out.hist.find(x=>x.id===h.id);if(!e){e={id:h.id,t:0,ok:0};out.hist.push(e)}e.t+=h.t;e.ok+=h.ok})});out.hist.sort((a,b)=>a.id<b.id?-1:1);return out}
/* PAR-53 (Glums 25/12, from ChatGPT's suggestions): for each notion a word, alone since PAR-77 (no more rate, trend nor count).
   From the answers already kept (the last 30, and the days): never answered = to discover; under 70 % on 4 answers or
   more = to go over together; found after Gribouille showed how, at least once for four found alone (Lecture, PAR-54) = with an example; 80 % on
   5 answers or more and good on two different days = ready for what comes next; any other right answer = once. */
function etatOf(s){const L=s.last||'',r=rate(L),days=(s.hist||[]).filter(x=>x.t>=3&&x.ok/x.t>=.8).length;
 if(!s.t)return['new',tt('À découvrir')];
 if(s.h&&s.h>=s.ok/4&&(r==null||r<.8))return['ex',tt('Réussi avec un exemple')];
 if(L.length>=4&&r<.7)return['work',tt('À retravailler ensemble')];
 if(L.length>=RATE_MIN&&r>=.8&&days>=2)return['ready',tt('Prêt pour la suite')];
 return s.ok>0||s.h?['once',tt('Réussi une fois')]:['work',tt('À retravailler ensemble')]}
/* PAR-55 (Glums 25/12): Lecture keeps no count per theme, but its sessions now say (field k) how the questions where
   she listens to a story (Écoute et comprends) and those where she reads a text herself (Lis un petit texte) went. Exercises and Tests together, as the Lecture line of the account. Sessions before
   4.148 carry no k and are not counted.
   PAR-98 (31/12): the words and the sentences she reads herself are followed too (from 4.177; « Lis la phrase, trouve
   l'image » was counted with the texts before), and a skill with no exercise in this language has no line. */
const LECT_MODES=[['mo',()=>tt('Lire des mots'),'🔤',['mot-image','image-mot','flash']],['ph',()=>tt('Lire des phrases'),'🧩',['phrase-image','ordre']],['ec',()=>tt('Comprendre une histoire écoutée'),'🎧',['ecoute']],['lu',()=>tt('Comprendre un texte lu seul'),'📖',['texte']]];
function lectStats(lang,m){const out={t:0,ok:0,h:0,last:'',hist:[]};
 store.get(SLOG,[]).filter(x=>x.a==='lecture'&&(x.lang||'fr-FR')===lang&&x.k&&x.k[m]).forEach(x=>{const [n,ok,h]=x.k[m];out.t+=n;out.ok+=ok;out.h+=h||0;
  out.last=(out.last+'1'.repeat(ok)+'0'.repeat(Math.max(0,n-ok))).slice(-30);let e=out.hist.find(y=>y.id===x.d);if(!e){e={id:x.d,t:0,ok:0};out.hist.push(e)}e.t+=n;e.ok+=ok});
 return out}
// minutes spent (tests and exercises), from the session log
// lang: only the dictation sessions in that language. Sessions logged before 4.40.0 carry no language: a Test's
// session is matched to its Test record (written a moment later), an exercise's cannot be and is not counted.
function sessLang(x,T){if(x.lang||x.a!=='dictee')return x.lang||(x.a==='orthographe'?'fr-FR':'');const t=parseInt(String(x.id).slice(1),36)||0,m=t&&x.m==='test'?T.find(y=>y.a==='dictee'&&y.lang&&Math.abs((parseInt(String(y.id).slice(1),36)||0)-t)<20000):null;return m?m.lang:''}
/* ---------- the Espace parents, page by page ---------- */
// PAR-74: « 6 h 14 », not « 374 min »
function hmText(m){m=Math.round(m);const h=Math.floor(m/60);return (h?tt('{h} h {m}|durée',{h,m:String(m%60).padStart(2,'0')}):tt('{n} min',{n:m})).replace(/ /g,'\u00a0')}
const parentCats=()=>Object.keys(CATS).filter(c=>isShown(c)&&!catSoon(c));
const unitName=(c,l)=>esc(CATS[c].name)+(l&&catLangs(c).length>1?' '+LANGS[l].flag:'');
// the seven last days, minutes per day, of the subjects shown or of one (in one language)
function weekDays(only,lang){const T=lang?store.get(TKEY,[]):[],S=store.get(SLOG,[]).filter(x=>(only?isAct(x,only):parentCats().some(c=>isAct(x,c)))&&(!lang||sessLang(x,T)===lang)),out=[];
 for(let k=6;k>=0;k--){const d=new Date();d.setDate(d.getDate()-k);const id=dstr(d);out.push({id,min:S.filter(x=>x.d===id).reduce((a,x)=>a+x.sec,0)/60})}return out}
// The child's theme redraws the subject, exercise and Test icons (a key, a shark…): fine next to their name, a riddle
// without it. Here they keep one drawing, the one used without a theme.
const plainIc=x=>{const n=EMOI[x];return n&&TI_N.includes(n)?`<svg viewBox="0 0 48 48" class="ico" aria-hidden="true" overflow="visible">${icoArt(n)||ICO[n]}</svg>`:x||''};
// Same meanings on the child's side (JEU-118 to JEU-123): pencil = exercise, sword = Test, medal = victory, alarm clock = nap or time.
// an icon, its number and its word
const epStat=(ic,said)=>`<span class="epi"><span class="ic">${plainIc(ic)}</span>${said}</span>`;
const epStats=l=>`<span class="epis">${l.filter(Boolean).join('')}</span>`;
const firstStat=n=>n?epStat('🌱',startsText(n)):'';
const testStat=n=>n?epStat('🗡️',pl(n,tt('{n} combat',{n}),tt('{n} combats',{n}))):'';
const exoStat=n=>n?epStat('✏️',pl(n,tt('{n} exercice',{n}),tt('{n} exercices',{n}))):'';
const wonStat=n=>n?epStat('🏅',pl(n,tt('{n} monstre battu',{n}),tt('{n} monstres battus',{n}))):'';
const timeStat=m=>epStat('⏱',hmText(m));
function weekCard(only,lang){const D=weekDays(only,lang),max=Math.max(20,...D.map(x=>x.min)),from=D[0].id,
  T=store.get(TKEY,[]).filter(x=>x.d>=from&&(only?isAct(x,only,lang):parentCats().some(c=>isAct(x,c)))),ns=starts(only,lang).filter(x=>x.p.d>=from).length;
 return `<section class="epc epw"><div><p class="big"><span class="ic">⏱</span>${hmText(D.reduce((a,x)=>a+x.min,0))}</p><p class="lab">${tt('ces 7 derniers jours')}</p>${epStats([firstStat(ns),testStat(T.length),wonStat(T.filter(x=>x.win).length)])}</div>
  <div class="epd">${D.map(x=>{const d=new Date(x.id+'T12:00');return `<span class="${x.id===today()?'now':''}" role="img" aria-label="${esc(d.toLocaleDateString(UI_LOC,{weekday:'long'}))} : ${hmText(x.min)}"><i><u style="height:${x.min?Math.max(8,Math.round(x.min/max*100)):0}%"></u></i>${d.toLocaleDateString(UI_LOC,{weekday:'narrow'})}</span>`}).join('')}</div></section>`}
// how many monsters the open class has in a subject; the level shown never goes past the last one (« niveau 12 sur 23 »,
// the same count as Mes diplômes: levels start at 0), and the bar is full only once that last monster is beaten
function classSize(c,l){const t=stopTop(c,l||undefined);return t<Infinity?t+1:0}
// the bar of a level: the current level in a bubble where the bar stops, the last one at the end; full = the cap (🎓)
// o.pct: the share of the class done, at the end, in place of the last
// level (PAR-86, Glums chose both: the level on the bar, the percentage at its end)
const pctText=p=>UIL==='fr'?p+'\u00a0%':p+'%';
// L: the level of her next monster, from 0; said from 1, the row of the Excel and what the fight shows (JEU-148)
const levelSaid=(L,all)=>tt('Niveau {n} sur {all}',{n:L+1,all});
function barHTML(L,all,on,done,{pct}={}){const p=Math.round(Math.max(0,Math.min(1,done?1:all?L/all:0))*100),said=done?tt('{classe} terminé',{classe:CLASS_NAME(gradeNow())}):on?levelSaid(L,all)+(pct?` (${pctText(p)})`:''):tt('Pas commencé');
 return `<span class="epb${on||done?'':' off'}" role="img" aria-label="${said}" title="${said}"><i style="width:${p}%"></i>${on&&!done?`<b style="left:${p}%">${L+1}</b>`:''}</span><span class="epn" aria-hidden="true">${done?'<span class="ic">🎓</span>':pct?pctText(p):all}</span>`}
function started(c,l){return level(c,l||undefined)>0||!!store.get(placeKey(c,l),null)||!!lastTest(c,l)}
// what waits: a sleeping monster or an unfinished fight, with its picture
function waitCard(){const row=(L,x,said,end,at)=>`<div class="epx"${at||''}><span class="epm">${monsterSVG(L,x.cat,x.lang)}</span><span><b>${unitName(x.cat,x.lang)}</b><small>${said}</small></span>${end}</div>`,
  W=[...cdAll().map(x=>{const n=x.c.ex.filter(e=>!e.ok).length;
   return row(x.c.L,x,`<span class="ic">😴</span> ${pl(n,tt('Dort, encore {n} exercice',{n}),tt('Dort, encore {n} exercices',{n}))}`,`<button class="btn" data-wake="${esc(cdKey(x.cat,x.lang))}">⏰ ${tt('Réveiller')}</button>`)}),
  ...runAll().map(x=>row(level(x.cat,x.lang||undefined),x,`<span class="ic">🗡️</span> ${tt('Combat à finir')}`,`<span class="epn">${tt('question {i} sur {n}',{i:x.r.i,n:x.r.qs.length})}</span>`,` data-run="${x.cat}"`))];
 return W.length?`<section class="epc"><h2>${tt('En attente')}</h2><div class="epl">${W.join('')}</div></section>`:''}
function weekTab(){const b=bilan3(),f=firstRecap();
 return weekCard()+(b||f?`<section class="epc">${b}${f}</section>`:`<section class="epc"><p class="epnone">${tt('Pas encore joué cette semaine.')}</p></section>`)+waitCard()}
function subjectsTab(){return `<section class="epc"><h2>🎓 ${tt('Progression dans le {classe}',{classe:CLASS_NAME(gradeNow())})}</h2><div class="epl">${parentCats().flatMap(c=>catLangs(c).map(l=>{
  const n=classSize(c,l),L=level(c,l||undefined),on=started(c,l);
  return `<button class="eps${on?'':' epoff'}" data-go="#suivi/${c}${l?'/'+l:''}"><span class="ic">${CATS[c].icon}</span><b>${unitName(c,l)}</b>${barHTML(L,n,on,on&&n&&L>=n,{pct:true})}<span class="chev" aria-hidden="true">›</span></button>`})).join('')}</div></section>`}
function settingsTab(){const nav=(ic,t,h)=>`<button class="epr" data-go="${h}"><span class="ic">${ic}</span><b>${t}</b><span class="chev" aria-hidden="true">›</span></button>`,
  sw=(ic,t,id,on)=>`<label class="epr"><span class="ic">${ic}</span><b>${t}</b><input type="checkbox" class="pswitch" id="${id}"${on?' checked':''}></label>`;
 return `${SBX?'':`<section class="epc"><h2>${tt("L'enfant")}</h2><div class="epl">${nav('👨‍👩‍👧',tt('Les enfants'),'#enfants')}${classSetting()}${nav('📚',tt('Choix des matières'),'#matieres')}${nav(UI_LANGS[UIL].flag,tt('Choix du cursus'),'#langue')}</div></section>`}
  <section class="epc"><h2>${tt('Le jeu')}</h2><div class="epl">${sw('⭐',tt('Défis du jour'),'defisw',misOn())}${sw('🗣️',tt('Répéter chaque consigne'),'consw',hearAll())}${sw('⏱',tt("Afficher le temps passé aujourd'hui"),'chronosw',chronoOn())}${seanceSetting()}
   <label class="epr"><span class="ic">🔊</span><b>${tt('Vitesse des voix')}</b><input type="range" id="vspd" min="0.7" max="1.3" step="0.1" value="${VSPD()}"></label>${hlRow()}</div></section>
  ${SBX?'':`<section class="epc"><div class="epl">${window.mmCompte&&mmCompte.local?nav('💾',tt('Copie de la progression'),'#compte'):nav('💾',tt('Restauration des sauvegardes'),'#sauvegardes')+(window.mmCompte?nav('🔑',tt('Compte'),'#compte'):'')}</div></section>`}`}
/* PAR-95, PAR-96 (Glums 28/12, texts and short version validated on the backlog page 28/12 05:18 UTC; the texts live in the
   Claude Doc « Monstres Malins : textes de l'onglet À propos », which wins over this copy): a 4th tab « À propos », the
   founders' words on top, then a FAQ in three groups, each answer folded. French app only: the texts speak of the French
   CP. PAR-104 (Glums 1/1/2027): the founders' words are Glums' own text, without their daughter's first name
   (Glums' answer of 1/1): never add it. No contact address yet: « À qui écrire ? » left out. The answer about the data depends on the build: on this device only (families' trial), in the family's private
   space (the family app); not written yet for the sale build, so left out there. */
function aproposOn(){return UIL==='fr'&&!SBX}
function aproposTab(){const N=s=>esc(s).replace(/ ([?:!;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'),fam=window.mmCompte&&mmCompte.local,vente=window.mmCompte&&!mmCompte.local;
 const MOT=['Bonjour et bienvenue !',
  'Monstres Malins est né d’un grand changement, pour les enfants comme pour les parents : les devoirs ! Quand notre fille est entrée au CP, nous avons cherché une façon ludique de l’aider à suivre le programme scolaire. Christophe, son papa, travaille dans le jeu vidéo depuis plusieurs années. Le chemin était tout tracé : il fallait créer une application ludique et un univers où l’enfant prend du plaisir à apprendre et se reconnaît.',
  'Notre fille a participé à chaque étape, de la conception à la production, jusqu’aux tests. Elle a essayé les exercices, nous a dit si le jeu était amusant, et son regard critique d’enfant nous a guidés tout au long du développement.',
  'De notre côté, nous suivons ses progrès dans l’application. Nous voyons ce qui lui pose encore problème, et nous pouvons mieux l’accompagner. Au fil du développement, notre fille demandait à y revenir et nous la voyions progresser. De là est venue l’idée de vous proposer l’application, à vous, lectrices et lecteurs de ces quelques lignes. Nous espérons que le jeu sera aussi utile à votre famille qu’il l’est à la nôtre.',
  'Une dernière note : Monstres Malins ne remplace ni la maîtresse ou le maître, ni les devoirs. C’est un complément, pour apprendre en s’amusant.'];
 const FAQ=[['Pour commencer',[
  ['À quel âge s’adresse Monstres Malins ?','Aux enfants de CP. Les questions s’appuient sur le programme officiel, en maths, lecture, orthographe, géographie et sciences.'],
  ['Mon enfant ne sait pas encore lire. Peut-il jouer ?','Oui. Les consignes sont dites à voix haute, et un bouton permet de les réécouter.'],
  ['Le jeu remplace-t-il les devoirs ?','Non. Il entraîne ce que votre enfant apprend en classe. Lire ensemble et écrire à la main restent indispensables.'],
  ['Sur quels appareils peut-on jouer ?','Sur tablette, téléphone et ordinateur. Après une première ouverture avec Internet, le jeu s’ouvre aussi sans connexion. Les images et les voix jamais chargées arrivent au retour du réseau.']]],
 ['Pendant le jeu',[
  ['C’est trop facile, ou trop difficile. Que faire ?','Le premier combat de chaque matière trouve le niveau de départ. Pour le refaire, ouvrez l’onglet Matières, touchez la matière, puis « Refaire son premier combat ». Votre enfant garde tout ce qu’il a gagné.'],
  ['Que se passe-t-il quand mon enfant se trompe ?','La bonne réponse s’affiche, et le combat continue. Si le monstre tient jusqu’au bout, il s’endort : un à trois exercices sur ce qui a posé problème le réveillent. Vous pouvez aussi le réveiller dans l’onglet Semaine.'],
  ['Puis-je limiter le temps de jeu ?','Oui, de 10 à 45 minutes, avec le minuteur de séance dans Réglages. Votre enfant termine ce qu’il a commencé, puis un écran lui propose une pause.'],
  ['Plusieurs enfants peuvent-ils jouer ?','Oui, chacun avec son personnage et sa progression. Ajoutez-les dans Réglages, « Les enfants ».']]],
 ['En confiance',[
  ['Y a-t-il de la publicité ou des achats dans le jeu ?','Aucune publicité. Les tenues, les familiers et les thèmes se gagnent en jouant, jamais avec de l’argent.'],
  ...(vente?[]:[['Où sont gardées les données de mon enfant ?',fam?'Sur cet appareil seulement, rien n’est envoyé. Pour ne rien perdre, enregistrez de temps en temps une copie dans Réglages, « Copie de la progression ».'
   :'Dans l’espace privé de la famille, qui garde la même progression sur tous vos appareils. Des copies sont faites d’elles-mêmes : Réglages, « Restauration des sauvegardes ».']])]]];
 return `<section class="epc"><h2>Quelques mots des fondateurs</h2><div class="epmot">${MOT.map(p=>`<p>${N(p)}</p>`).join('')}<p class="sig">Les fondateurs de Monstres Malins</p></div></section>
 <section class="epc"><h2>FAQ</h2>${FAQ.map(([g,l])=>`<h3 class="epg">${N(g)}</h3><div class="epl">${l.map(([q,r])=>`<details class="epq"><summary>${N(q)}<span class="chev" aria-hidden="true">›</span></summary><p>${N(r)}</p></details>`).join('')}</div>`).join('')}</section>`}
function espaceScreen(tab){header(tt('Espace parents'),'#');const T={'':[tt('Semaine'),weekTab,'📅'],matieres:[tt('Matières'),subjectsTab,'📚'],reglages:[tt('Réglages'),settingsTab,'🔧']};if(aproposOn())T.apropos=['À propos',aproposTab,'❓'];if(!T[tab])tab='';
 view().innerHTML=`<div class="ep adult"><nav class="ept">${Object.keys(T).map(k=>`<button data-tab="${k}" aria-current="${k===tab?'page':'false'}"><span class="ic">${T[k][2]}</span>${T[k][0]}</button>`).join('')}</nav>${saveCard()}${T[tab][1]()}</div>`;saveCardWire();
 const v=view(),on=(id,f)=>{const x=$(id);if(x)x.onchange=()=>f(x)};
 // the tabs replace each other: the arrow always goes back home, not through every tab seen
 v.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{sfx('pop');location.replace('#espace'+(b.dataset.tab?'/'+b.dataset.tab:''))});
 v.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 v.querySelectorAll('[data-wake]').forEach(b=>b.onclick=()=>{store.set(b.dataset.wake,null);route()});
 on('chronosw',x=>{store.set(CHRONO_K,x.checked);chronoDraw()}); // PAR-17
 on('consw',x=>store.set(HEARALL_K,x.checked)); // CON-175
 on('defisw',x=>store.set('devoirs.missionoff',!x.checked)); // JEU-54
 on('vspd',x=>{store.set(VSPD_K,Math.round(+x.value*10)/10);speak(tt('Bonjour ! Voici la vitesse de la voix.'),UI_VOICE,.9)}); // SON-07
 seanceWire();classWire();bilanWire();hlWire()} // PAR-05, CON-74, PAR-45
// the skills of a subject: [title, answers, icon, levels met, levels passed, levels of the class]; those of the next classes
// stay hidden. Passed = its monster is beaten, as in the bar of the subject: 100 % is the end of the class (PAR-92)
function skills(c,l){const L=started(c,l)?level(c,l||undefined):-1,top=classSize(c,l)-1,met=ls=>{const a=[...new Set(ls)].filter(i=>i<=top);return[a.filter(i=>i<=L).length,a.filter(i=>i<L).length,a.length]};
 if(c==='maths')return MCOMP.map(k=>{const ty=k.types.filter(t=>exList().some(e=>e.type===t)&&firstLevel(t)<=top),n=ty.map(t=>met(MSTEPS[t].map(x=>x[0])));return[k.t,mergeStats(ty.map(mKey)),k.ic,...[0,1,2].map(i=>n.reduce((a,x)=>a+x[i],0))]}).filter(r=>r[5]);
 if(c==='geo')return[...new Set(geoAll().map(x=>x.kind))].filter(k=>!isBonusKind(k)).map(k=>[GKIND[k][0],statOf(gKey(k)),GKIND[k][1],...met(kindLevels(k))]).filter(r=>r[5]);
 if(c==='lecture')return LECT_MODES.filter(m=>!window.LECT||m[3].some(id=>LECT.has(l||'fr-FR',id))).map(([m,t,ic])=>[t(),lectStats(l||'fr-FR',m),ic,0,0,0]); // PAR-55: no level per skill in Lecture
 return sThemes(c,l||undefined).map(t=>t.num?[t.title,statOf(nKey(l)),'💯',...met([...Array(top+1).keys()])]:[t.title,statOf(sKey(t.id,c)),t.icon,...met(sLevels(t.id,c))]).filter(r=>r[5])}
// the state of a skill (etatOf): an icon and a short word, the whole wording in its title
const ETATS={new:['',tt('À découvrir')],ex:['💡',tt('Avec aide')],work:['🔁',tt('À revoir')],once:['✏️',tt('En cours')],ready:['✅',tt('Acquis')]};
const etatHTML=(k,w)=>`<span class="etat e-${k}" title="${w}">${ETATS[k][0]?`<span class="ic">${ETATS[k][0]}</span>`:''}${ETATS[k][1]}</span>`;
// a skill has no level of its own, so no bubble: the bar, and the share of its levels passed at the end
// (levels passed by the first fight without a single answer: no state, « À découvrir » would deny the bar)
function shareBar(x,on){const p=Math.round(x*100),said=on?pctText(p):tt('Pas commencé');
 return `<span class="epb${on?'':' off'}" role="img" aria-label="${said}" title="${said}"><i style="width:${p}%"></i></span><span class="epn" aria-hidden="true">${pctText(p)}</span>`}
// low: one of its themes is among the priorities (PAR-93), so the skill is not called « Acquis »
function skillRow([title,s,ic,n,won,all],low){const e=etatOf(s);return `<div class="epk${all?'':' nolv'}${n||s.t?'':' epoff'}"><span class="ic">${plainIc(ic)}</span><b>${esc(title)}</b>${all?shareBar(won/all,n>0):''}${won&&!s.t?'<span></span>':etatHTML(...(low&&e[0]==='ready'?['work',tt('À retravailler ensemble')]:e))}</div>`}
/* PAR-93 (Glums 26/12, « par matière une section Que travailler en priorité »): three themes at most, the lowest on their
   last answers, never on the share of the class (a low share mostly means « not met yet »). Under 70 % on 4 answers or
   more, the rule of « À revoir ». Lecture keeps no count of answers per exercise, only the mistakes: there, the exercises
   with the most mistakes in 7 days, from 3. Too few answers: say so. Each row: [icon, title, what is said on the right] */
const PRIO_MAX=3,PRIO_LAST=10;
function priorities(c,l){
 if(c==='lecture'){const d0=new Date();d0.setDate(d0.getDate()-6);const from=dstr(d0),N={},ids=window.LECT?LECT.exIds(l).map(id=>LECT.exLabel(l,id)):[];
  store.get(ELOG,[]).filter(x=>x.d>=from&&isAct(x,c,l)).forEach(x=>{const t=String(x.th||'').replace(/ · [a-z]{2}-[A-Z]{2}$/,'');if(t)N[t]=(N[t]||0)+1});
  return{known:store.get(SLOG,[]).filter(x=>x.d>=from&&isAct(x,c,l)).reduce((a,x)=>a+(x.n||0),0)>=RATE_MIN,
   low:Object.entries(N).filter(x=>x[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,PRIO_MAX).map(([t,n])=>[(ids.find(x=>x[1].startsWith(t))||['📖'])[0],t,tt('{n} erreurs en 7 jours',{n})])}}
 const top=classSize(c,l)-1,T=digThemes([c]).filter(t=>(!t.lang||t.lang===l)&&(t.first??0)<=top&&!(c==='geo'&&isBonusKind(t.id))).map(t=>({...t,last:(statOf(t.key).last||'').slice(-PRIO_LAST)})).filter(t=>t.last.length>=4);
 return{known:T.length>0,low:T.filter(t=>rate(t.last)<.7).sort((a,b)=>rate(a.last)-rate(b.last)||b.last.length-a.last.length).slice(0,PRIO_MAX).map(t=>{const n=t.last.length,ok=Math.round(rate(t.last)*n);
  return[t.ic,l?t.title.replace(' '+LANGS[l].flag,''):t.title,pl(ok,tt('{ok} juste sur {n}',{ok,n}),tt('{ok} justes sur {n}',{ok,n}))]})}}
function prioCard(P){const line=(ic,t)=>`<p class="epi"><span class="ic">${ic}</span>${t}</p>`;
 return `<section class="epc"><h2>🎯 ${tt('À travailler en priorité')}</h2>${P.low.length?`<div class="epl">${P.low.map(([ic,t,said])=>`<div class="epp"><span class="ic">${plainIc(ic)}</span><b>${esc(t)}</b><span>${said}</span></div>`).join('')}</div>`
  :P.known?line('✅',tt("Rien à revoir pour l'instant.")):line('⏳',tt('Pas encore assez de réponses pour le dire.'))}</section>`}
const ERR_FEW=5,ERR_MORE=20;
function errorsCard(c,l){const E=store.get(ELOG,[]).filter(x=>isAct(x,c,l)).slice(-ERR_MORE).reverse();if(!E.length)return '';
 return `<section class="epc"><h2>🔎 ${tt('Dernières erreurs')}</h2><div class="epl">${E.map((x,i)=>`<div class="epe"${i<ERR_FEW?'':' hidden'}><span>${esc(x.q)}</span><span class="bad">✗ ${esc(x.you)}</span><span class="good">✓ ${esc(x.good)}</span></div>`).join('')}</div>${E.length>ERR_FEW?`<button class="eplink" id="errmore">${tt('Voir plus')}</button>`:''}</section>`}
function progress(c,l){if(!CATS[c]||!isShown(c)||catSoon(c)){location.replace('#espace/matieres');return}
 l=langCat(c)?(catLangs(c).includes(l)?l:catLangs(c)[0]):'';header(CATS[c].name+(l&&catLangs(c).length>1?' '+LANGS[l].flag:''),'#espace/matieres');
 const L=level(c,l||undefined),n=classSize(c,l),t=lastTest(c,l),K=skills(c,l).sort((a,b)=>(b[3]>0)-(a[3]>0)),P=priorities(c,l);
 const on=started(c,l),done=n&&L>=n;
 view().innerHTML=`<div class="ep adult"><section class="epc eph"><span class="ic">${CATS[c].icon}</span><p class="big">${done?tt('{classe} terminé',{classe:CLASS_NAME(gradeNow())}):on?levelSaid(L,n):tt('Pas commencé')}</p>${barHTML(L,n,on,done,{pct:true})}${/* PAR-99: « 24 sur 24 » and « 96 % »: what is left */on&&!done&&L===n-1?epStat('🏁',tt('Un dernier combat à gagner pour finir le {classe}',{classe:CLASS_NAME(gradeNow())})):''}${startLevel(c,L,l)?epStat('🌱',tt('niveau de départ, à confirmer')):t?epStat('🗡️',tt('Dernier combat : {ok}/{n}, {when}',{ok:t.ok,n:t.n,when:esc(whenText(t.d))})):''}</section>
  ${on?prioCard(P):''}
  ${K.length?`<section class="epc"><h2>${tt('Compétences')}</h2><div class="epl">${K.map(k=>skillRow(k,P.low.some(x=>c==='maths'||k[2]==='💯'?x[0]===k[2]:x[1]===k[0]))).join('')}</div></section>`:''}
  ${started(c,l)?weekCard(c,l):''}${errorsCard(c,l)}
  ${/* PAR-40: a level too high or too low: the first fight again, no present taken back or given twice; JEU-213: in Lecture also for a child who began before it had one */store.get(placeKey(c,l),null)||c==='lecture'&&lectPlace(l)&&started(c,l)?`<button class="btn epredo" id="redo" title="${tt('Trop dur ou trop facile ? Refaire son premier combat')}">🔁 ${tt('Refaire son premier combat')}</button>`:''}</div>`;
 const m=$('errmore'),r=$('redo');if(m)m.onclick=()=>{view().querySelectorAll('.epe[hidden]').forEach(x=>{x.hidden=false});m.remove()};
 if(r)r.onclick=()=>{scrollTo(0,0);trialIntro(c,l||'',true)}}

// 4.42: like maths, a kind of question shows once the Tests have opened it.
function geoThemes(){const L=level('geo');return exercisePage('geo',[...new Set(geoAll().map(l=>l.kind))].filter(k=>kindLevels(k)[0]<=L).map(k=>({id:k,icon:GKIND[k][1],title:GKIND[k][0]+(isBonusKind(k)?' '+tt('(bonus)'):''),j:gStep(k),n:exLast('geo',k)+1,m:exMastered('geo',k,exLast('geo',k)),v:exOwn('geo',k),nw:L>0&&kindLevels(k)[0]===L})).concat(voyOpen()?[{id:'voyage',icon:'🌍',title:tt('Le voyage autour du monde'),sub:tt('Pour le plaisir, sans note')}]:[]),'#geo/exercice/')} // CON-99: the trip, last

/* ---------- parents: which voice reads each language on this device ---------- */
const SAMPLE={'fr-FR':'Avec elle, dans la maison. Onze, douze, deux. Il va à la mer.','en-GB':'Look, they said you can come with us.','zh-CN':'你好，谢谢，再见。','zh-HK':'你好，多謝，再見。'};
function voiceSettings(){header(tt('Voix'),'#');
 const langs=['fr-FR','en-GB','zh-CN','zh-HK'];
 const rec=VOX?Object.keys(VOX_DIR).filter(l=>VOX[VOX_DIR[l]]&&VOX[VOX_DIR[l]].size).map(l=>LANGS[l]?LANGS[l].name+(LANGS[l].sub?' ('+LANGS[l].sub+')':''):l):[];
 view().innerHTML=`<section class="vrow"><p class="sect">🎙️ ${tt('Voix enregistrée (Leda)')}</p>
  <p class="note" style="text-align:left;margin:0">${rec.length?tt("Les questions, les mots et les nombres sont lus par une voix enregistrée, la même sur tous les appareils : {l}. Ce qui n'est pas enregistré (grands problèmes de maths, nouvelle liste pas encore enregistrée) est lu par la voix de l'appareil, choisie plus bas.",{l:esc(rec.join(', '))}):tt("Les voix enregistrées ne sont pas encore chargées (pas de réseau ?). La voix de l'appareil, choisie plus bas, lit tout.")}</p>
  <div class="row"><button class="chip" id="voxsw" aria-pressed="${voxOn()}">${voxOn()?tt('Activée sur cet appareil'):tt('Désactivée sur cet appareil')}</button>${rec.length?`<button class="btn" id="voxtest">▶ ${tt('Écouter')}</button>`:''}</div></section>
  <p class="note" style="text-align:left;margin:0">${tt("La qualité dépend des voix installées sur l'appareil. L'app choisit la meilleure de chaque langue ; tu peux en choisir une autre et l'écouter. Sur ordinateur, Microsoft Edge a des voix « Natural » presque parfaites (Denise, Henri, Vivienne en français). Sur iPad : Réglages, Accessibilité, Contenu énoncé, Voix, Français, puis télécharger une voix « Premium » ou « améliorée » (Audrey, Thomas).")}</p>
  ${langs.map(l=>{const list=voicesFor(l),cur=voiceFor(l);return `<section class="vrow"><p class="sect">${LANGS[l].flag} ${esc(LANGS[l].name)}${LANGS[l].sub?' · '+esc(LANGS[l].sub):''}</p>
   ${list.length?`<div class="row"><select class="vsel" data-l="${l}">${list.map(v=>`<option value="${esc(v.voiceURI)}" ${cur===v?'selected':''}>${esc(v.name)}${v.localService?'':' '+tt('(en ligne)')}${voiceScore(v,l)>=80?' ★':''}</option>`).join('')}</select><button class="btn" data-test="${l}">▶ ${tt('Écouter')}</button></div>`
    :`<p class="warn">${tt('Aucune voix pour cette langue sur cet appareil.')}</p>`}</section>`}).join('')}`;
 $('voxsw').onclick=()=>{localStorage.setItem('devoirs-local.vox',voxOn()?'off':'on');voiceSettings()};
 if($('voxtest'))$('voxtest').onclick=()=>speak("Qu'est-ce que mange la vache ?",'fr-FR',.8);
 view().querySelectorAll('.vsel').forEach(sel=>sel.onchange=()=>{localStorage.setItem(pickedKey(sel.dataset.l),sel.value);speak(SAMPLE[sel.dataset.l],sel.dataset.l,.85)});
 view().querySelectorAll('[data-test]').forEach(b=>b.onclick=()=>speak(SAMPLE[b.dataset.test],b.dataset.test,.85))}
if(hasTTS)speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',()=>{if(location.hash==='#voix')voiceSettings()});

/* ---------- parents: send photos of homework ---------- */
/* Photos go into inbox/ of the private repo Gluminou/devoirs-data, with the device's sync key.
   Claude reads them from there, turns them into cards, lessons or exercises, then moves them to inbox/done/. */
// BIZ-03: in the version for sale there is no GitHub key; the family account (comptes.js) keeps the backups
function syncKey(){if(window.mmCompte)return mmCompte.connecte()?'compte':'';try{if(localStorage.getItem('gsync.off.devoirs'))return '';return localStorage.getItem('gsync.key.devoirs')||localStorage.getItem('gsync.key')||''}catch(e){return ''}}
function shrink(file,max=2000){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
  c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
  res(c.toDataURL('image/jpeg',.85).split(',')[1])};img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('image'))};img.src=url})}
async function putFile(path,b64,msg){const r=await fetch(`https://api.github.com/repos/${window.appSync?appSync.repo:'Gluminou/devoirs-data'}/contents/${path}`,{method:'PUT',
 headers:{Authorization:'Bearer '+syncKey(),Accept:'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify({message:msg,content:b64})});
 if(!r.ok)throw new Error(r.status===403||r.status===404?tt("Cette clé ne peut pas écrire dans le dépôt des devoirs."):r.status===401?tt('Clé refusée ou expirée.'):tt('Erreur GitHub {n}',{n:r.status}));}
function sendHomework(){header(tt('Envoyer des devoirs'),'#');
 view().innerHTML=`<p class="note" style="text-align:left;margin:0">${tt("Ajoute autant de photos ou de captures d'écran que tu veux : chaque choix s'ajoute à la liste. Ajoute un mot si besoin, puis envoie tout d'un coup. Ensuite, dis à Claude « traite les devoirs ».")}</p>
  <div class="row"><label class="btn big main">🖼️ ${tt('Ajouter des photos')}<input type="file" id="files" accept="image/*" multiple hidden></label>
   <label class="btn big">📷 ${tt('Prendre une photo')}<input type="file" id="cam" accept="image/*" capture="environment" hidden></label></div>
  <p class="heard" id="count" style="text-align:center;margin:0"></p>
  <div class="thumbs" id="thumbs"></div>
  <label class="sect" for="memo">${tt('Un mot pour Claude (facultatif)')}</label>
  <textarea id="memo" rows="3" class="memo" placeholder="${tt("Ex. : dictée de mots de l'école chinoise pour vendredi")}"></textarea>
  <div class="row"><button class="btn big ok" id="send" disabled>${tt('Envoyer')}</button></div><div class="fb" id="fb"></div>`;
 let files=[];// {f, url}
 const draw=()=>{$('thumbs').innerHTML=files.map((x,j)=>`<span class="th"><img alt="${tt('Photo {n}',{n:j+1})}" src="${x.url}"><button data-x="${j}" aria-label="${tt('Retirer la photo {n}',{n:j+1})}">✕</button></span>`).join('');
  $('count').textContent=files.length?pl(files.length,tt('{n} photo prête à envoyer',{n:files.length}),tt('{n} photos prêtes à envoyer',{n:files.length})):'';
  const b=$('send');b.disabled=!files.length;b.textContent=files.length>1?tt('Envoyer les {n} photos',{n:files.length}):tt('Envoyer');
  $('thumbs').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const x=files.splice(+b.dataset.x,1)[0];URL.revokeObjectURL(x.url);draw()})};
 const add=e=>{for(const f of e.target.files)files.push({f,url:URL.createObjectURL(f)});e.target.value='';$('fb').innerHTML='';draw()};
 $('files').onchange=add;$('cam').onchange=add;
 $('send').onclick=async()=>{if(!syncKey()){$('fb').innerHTML=`<div class="say no">${tt('Aucune clé sur cet appareil.')}</div>`;return}
  const b=$('send');b.disabled=true;const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15),dev=(localStorage.getItem('gsync.device')||'').replace(/[^\w-]+/g,'-').slice(0,20);
  const total=files.length;let sent=0;
  try{while(files.length){b.textContent=tt('Envoi {i} sur {n}…',{i:sent+1,n:total});
    await putFile(`inbox/${stamp}-${sent+1}.jpg`,await shrink(files[0].f),`Devoirs envoyés depuis l'app${dev?' ('+dev+')':''}`);
    URL.revokeObjectURL(files.shift().url);sent++;draw();b.disabled=true}
   const memo=$('memo').value.trim();if(memo)await putFile(`inbox/${stamp}-note.txt`,btoa(unescape(encodeURIComponent(memo))),'Mot pour Claude');
   beep(true);$('memo').value='';draw();$('fb').innerHTML=`<div class="say ok">${tt('Envoyé !')}</div><div class="heard">${pl(sent,tt('{n} photo dans la boîte des devoirs. Dis à Claude « traite les devoirs ».',{n:sent}),tt('{n} photos dans la boîte des devoirs. Dis à Claude « traite les devoirs ».',{n:sent}))}</div>`}
  catch(e){draw();$('fb').innerHTML=`<div class="say no">${sent?(sent>1?tt('{n} sur {all} envoyées',{n:sent,all:total}):tt('{n} sur {all} envoyée',{n:sent,all:total})):tt('Pas envoyé')}</div><div class="heard">${esc(e.message==='image'?tt("Une photo n'a pas pu être lue."):e.message||tt('Vérifie la connexion.'))} ${tt('Les photos restantes sont gardées : appuie de nouveau sur Envoyer.')}</div>`}}}


/* ---------- porte parentale (backlog PAR-04, 2026-12-21) ---------- */
/* Before the Espace parents opens, and before any parents' page (address typed or link followed), an adult types their
   year of birth. It replaces the multiplication in words (13 times 8), too hard for Glums (backlog PAR-20, 2026-12-22):
   nothing to work out or remember for an adult, and a child typing their own year is turned away without being told
   why. After 3 refusals in a row it waits a minute, so that trying years one after the other leads nowhere. The year is
   never kept. Answered once, it stays open 15 minutes in this tab (sessionStorage, never synced). Never read aloud. */
const PGATE_K='mm.pgate',PGATE_T=15*60e3;let pgateBad=0,pgateWait=0;
const PARENT_PAGES=['espace','suivi','progres','parents','voix','envoyer','sauvegardes','matieres','langue','journal','admin','enfants','compte'];
function pgateOk(){try{return Date.now()-(+sessionStorage.getItem(PGATE_K)||0)<PGATE_T}catch(e){return false}}
function pgateAsk(then,cancel){
 if(pgateOk())return then();
 const old=$('pgate');if(old)old.remove();
 const box=document.createElement('div');box.id='pgate';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','pgateh');
 box.innerHTML=`<form class="pgcard" novalidate><h2 id="pgateh">🔒 ${tt('Réservé aux parents')}</h2>
  <p class="pgsub">${tt("L'adulte qui ouvre cette page tape son année de naissance.")}</p>
  <input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="4" aria-label="${tt('Année de naissance')}">
  <p class="pgmsg" aria-live="polite"></p>
  <div class="pgbtns"><button type="button" class="btn" data-pg="no">${tt('Annuler')}</button><button type="submit" class="btn main">${tt('Valider')}</button></div></form>`;
 document.body.appendChild(box);
 const close=()=>{box.remove();document.removeEventListener('keydown',onKey)},
  onKey=e=>{if(e.key==='Escape'){close();cancel&&cancel()}};
 document.addEventListener('keydown',onKey);
 box.querySelector('[data-pg=no]').onclick=()=>{close();cancel&&cancel()};
 box.querySelector('form').onsubmit=e=>{e.preventDefault();const i=box.querySelector('input'),v=+i.value.replace(/\D/g,''),y=new Date().getFullYear();if(i.value.trim().length<4)return i.focus();
  if(Date.now()>=pgateWait&&v<=y-18&&v>=y-100){pgateBad=0;try{sessionStorage.setItem(PGATE_K,String(Date.now()))}catch(e){}close();then();return}
  if(Date.now()>=pgateWait&&++pgateBad>=3){pgateBad=0;pgateWait=Date.now()+60e3}
  const f=box.querySelector('.pgcard');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');i.value='';i.focus();
  box.querySelector('.pgmsg').textContent=Date.now()<pgateWait?tt('Trop d\'essais. Réessaie dans une minute.'):tt('Cette page est réservée aux adultes.')};
 box.querySelector('input').focus()}
// PAR-48 (Glums 23/12): « Rendre l'appareil à l'enfant » closes the gate at once, without waiting for the 15 minutes, and
// goes back to the home page. A button in the title line of the parents' pages.
function pgateClose(){try{sessionStorage.removeItem(PGATE_K)}catch(e){}pgateBad=0}
function handBack(){pgateClose();hush();sfx('pop');HOMEKEEP={};
 if(location.hash&&location.hash!=='#')go('#');else home();scrollTo(0,0)}
function handBtn(){const a=location.hash.slice(1).split('/')[0],pb=$('parbtn');if(!pb||!PARENT_PAGES.includes(a)||!pgateOk())return;
 pb.hidden=false;pb.classList.add('hand');pb.innerHTML=`👋<span>${tt("Rendre à l'enfant")}</span>`;icoify(pb);pb.setAttribute('aria-label',tt("Rendre l'appareil à l'enfant"));pb.onclick=handBack}
// the Parents button on the title's line of the home page (JEU-23)
function parentsOpen(){pgateAsk(()=>go('#espace'))}
// PAR-19: the gear of the shared footer (sync: Disconnect, change the key) goes through the same gate, by the optional
// slot window.APP_ADULT_GATE of app-common (updates.js, sync.js), empty in the other apps. Sync now needs no gate.
window.APP_ADULT_GATE=go=>pgateAsk(go,()=>{});
/* ---------- the themes of each subject ---------- */
// The themes of the subjects and where each keeps its answers per day (statOf(key).hist), Tests and exercises together.
function digThemes(cats){const out=[];
 if(cats.includes('maths')){const seen=new Set();exList().forEach(e=>{if(seen.has(e.type))return;seen.add(e.type);out.push({c:'maths',ic:(MCOMP.find(k=>k.types.includes(e.type))||{}).ic,id:e.type,title:e.title,key:mKey(e.type),first:firstLevel(e.type)})})}
 if(cats.includes('geo'))[...new Set(geoAll().map(x=>x.kind))].forEach(k=>out.push({c:'geo',ic:GKIND[k]&&GKIND[k][1],id:k,title:GKIND[k]?GKIND[k][0]:k,key:gKey(k),first:Math.min(...kindLevels(k))}));
 if(cats.includes('science'))sThemes().forEach(t=>out.push({c:'science',ic:t.icon,id:t.id,title:t.title,key:sKey(t.id),first:(sLevels(t.id)[0]??0)}));
 if(cats.includes('orthographe'))catLangs('orthographe').forEach(l=>sThemes('orthographe',l).forEach(t=>out.push({c:'orthographe',ic:t.num?'💯':t.icon,id:t.id,lang:l,title:t.num?tt('Nombres en lettres')+' '+LANGS[l].flag:t.title,key:t.num?nKey(l):sKey(t.id,'orthographe'),first:t.num?null:(sLevels(t.id,'orthographe')[0]??0)})));
 return out}
/* ---------- PAR-45: the account of the last day played (three rows of icons since PAR-73) ---------- */
/* Glums (23/12, from the ChatGPT report): what a parent comes for, before any table: what the child did (the last day
   played), what is mastered, and one thing to do together this evening, away from the screen (no button to an exercise
   any more: that is the child's side, PAR-85). Everything comes from what is already kept.
   Mastered: at least 5 answers in 7 days, 80 % right. To do: the theme under 70 % (4 answers or more) with the lowest rate,
   else the last mistake. */
const HELP={count:tt("compter ensemble les marches de l'escalier ou les couverts de la table."),next:tt("dire un nombre : l'enfant dit celui d'après, puis celui d'avant."),
 compare:tt('donner deux nombres, par exemple 47 et 52 : lequel est le plus grand ?'),add:tt("réunir deux petits tas de pâtes, compter, puis écrire l'addition."),
 sub:tt('poser 10 jetons, en cacher quelques-uns : combien sont cachés ?'),comp:tt('montrer 6 doigts : combien en manque-t-il pour faire 10 ?'),
 double:tt('lancer un dé et dire le double du nombre.'),moitie:tt('partager des pâtes ou des bonbons en deux parts égales.'),
 probleme:tt("inventer un petit problème avec des objets : il y en avait 8, j'en prends 3, combien en reste-t-il ?"),monnaie:tt('« acheter » un objet de la maison avec de vraies pièces.'),
 heure:tt("lire l'heure ensemble sur une horloge à aiguilles."),formes:tt('chercher des carrés, des ronds et des triangles dans la maison.'),
 dizaines:tt('faire des paquets de 10 avec des pâtes, puis compter les paquets et le reste.'),saut:tt('compter de 2 en 2, puis de 10 en 10, chacun son tour.'),longueur:tt('mesurer un livre, puis une table, avec une règle.')};
const HELP_AS={prev:'next',encadrer:'compare',soustrou:'sub',droite:'sub',trou:'comp',dizsup:'comp',addpose:'dizaines',paquets:'dizaines',centaines:'dizaines',collection:'dizaines',saut10:'saut',saut35:'saut',rendu:'monnaie',bourses:'monnaie',cents:'monnaie',horloge:'heure',duree:'heure',solides:'formes',metre:'longueur',unites:'longueur',probleme2:'probleme',partage:'moitie',mental:'add'};
function bilan3(){const d0=new Date();d0.setDate(d0.getDate()-6);const from=dstr(d0),cats=Object.keys(CATS).filter(isShown),mine=x=>x.d>=from&&cats.some(c=>isAct(x,c));
 const S=store.get(SLOG,[]).filter(mine),day=S.reduce((m,x)=>x.d>m?x.d:m,'');if(!day)return '';
 const D=S.filter(x=>x.d===day),T=store.get(TKEY,[]).filter(x=>x.d===day&&mine(x)),ns=starts().filter(x=>x.p.d===day).length,won=T.filter(x=>x.win).length,ex=D.filter(x=>x.m!=='test').length,min=Math.max(1,Math.round(D.reduce((a,x)=>a+x.sec,0)/60));
 // mastered and to work on: the themes, and Lecture as a whole (it keeps no count per theme)
 const W=digThemes(cats).map(t=>{const h=statOf(t.key).hist.filter(x=>x.id>=from);return {...t,n:h.reduce((a,x)=>a+x.t,0),ok:h.reduce((a,x)=>a+x.ok,0)}});
 if(cats.includes('lecture'))catLangs('lecture').forEach(l=>{const s=S.filter(x=>isAct(x,'lecture',l));W.push({c:'lecture',ic:CATS.lecture.icon,lang:l,title:CATS.lecture.name+(catLangs('lecture').length>1?' '+LANGS[l].flag:''),n:s.reduce((a,x)=>a+(x.n||0),0),ok:s.reduce((a,x)=>a+(x.ok||0),0),h:s.reduce((a,x)=>a+(x.h||0),0)})});
 const good=W.filter(t=>t.n>=RATE_MIN&&t.ok/t.n>=.8).sort((a,b)=>b.ok/b.n-a.ok/a.n||b.n-a.n).slice(0,3),low=W.filter(t=>t.n>=4&&t.ok/t.n<.7).sort((a,b)=>a.ok/a.n-b.ok/b.n||b.n-a.n)[0];
 // the last mistake of that theme's subject (or of all), for the subjects without a ready-made idea
 const E=store.get(ELOG,[]).filter(x=>mine(x)&&x.good&&(!low||isAct(x,low.c,low.lang))),last=E.filter(x=>low&&low.c!=='lecture'&&x.th===low.title).pop()||E[E.length-1],c=low?low.c:last?Object.keys(CATS).find(k=>isAct(last,k)):'';
 const g=last?String(last.good).trim():'',word=g&&g.length<=24&&!/\d/.test(g);
 let tip='';
 if(low&&low.c==='maths'){tip=HELP[low.id]||HELP[HELP_AS[low.id]]||''}
 const onLast=!tip&&!!last; // PAR-56: that tip shows the question itself
 if(!tip&&last)tip=c==='lecture'&&g.length<=60?tt('lire ensemble « {mot} ».',{mot:esc(g)}):c==='orthographe'&&word?tt('écrire ensemble le mot « {mot} ».',{mot:esc(g)}):c==='maths'?tt('reprendre ensemble : {q} La réponse était {a}.',{q:esc(last.q),a:esc(g)}):tt('reparler de cette question : « {q} » La bonne réponse : {a}.',{q:esc(last.q),a:esc(g)});
 if(!tip)tip=good.length?tt("lui demander d'expliquer « {title} » à quelqu'un de la famille.",{title:esc(good[0].title)}):tt('lui demander de raconter son combat préféré.');
 /* PAR-56 (Glums 25/12): « Pourquoi cet exercice ? » under the evening idea: what chose it, the theme's answers of the
    week and the missed question it comes from (not repeated when the idea already quotes it). Folded: one tap opens. */
 const lw=low?E.filter(x=>low.c==='lecture'||x.th===low.title).pop():null,src=lw||(!low?last:null);
 const why=[low?tt('« {title} » : {r} ces 7 derniers jours.',{title:esc(low.title),r:pl(low.ok,tt('{ok} bonne réponse sur {n}',{ok:low.ok,n:low.n}),tt('{ok} bonnes réponses sur {n}',{ok:low.ok,n:low.n}))}):last?tt("C'est sa dernière erreur de la semaine."):'',
  src&&!(onLast&&src===last)?tt('Question ratée : « {q} » Sa réponse : {you}. La bonne réponse : {good}.',{q:esc(String(src.q||'').trim()),you:esc(src.you==null?'':src.you),good:esc(src.good)}):''].filter(Boolean).join(' ');
 const chip=t=>`<span class="epth"><span class="ic">${plainIc(t.ic||CATS[t.c].icon)}</span>${esc(t.title)}</span>`,row=(ic,h,t,cls)=>`<div class="epa${cls||''}"><span class="ic">${ic}</span><b>${h}</b><div>${t}</div></div>`;
 return `<div class="epl pbilan">${row('📅',esc(cap(whenText(day))),epStats([timeStat(min),firstStat(ns),exoStat(ex),testStat(T.length),wonStat(won)]))}${good.length?row('✅',tt('Compris'),`<span class="epis">${good.map(chip).join('')}</span>`):''}${row('🌙',tt('Ce soir'),`<p>${cap(tip)}</p>${why?`<button class="pwhy" id="pwhy" aria-expanded="false" aria-controls="pwhyt">❓ ${tt('Pourquoi ?')}</button><p id="pwhyt" hidden>${why}</p>`:''}`,' epeve')}</div>`.replace(/« /g,'«\u00a0').replace(/ (»|\?|:|min\b)/g,'\u00a0$1')}
function bilanWire(){const b=$('pwhy'),t=$('pwhyt');if(b)b.onclick=()=>{t.hidden=!t.hidden;b.setAttribute('aria-expanded',!t.hidden)}}
// CON-74: « Sa classe », the parents open the next class here (the questions then go on into it). Hidden while a single
// class is open (CLASSES, PAR-79): it comes back by itself with the next one.
function classSetting(){if(CLASSES.length<2)return '';const g=gradeNow();
 return `<label class="epr"><span class="ic">🎒</span><b>${tt('Sa classe')}</b><select id="classsel">${CLASSES.map(v=>`<option value="${v}"${v===g?' selected':''}>${CLASS_NAME(v)}</option>`).join('')}</select></label>`}
function classWire(){const s=$('classsel');if(s)s.onchange=()=>{store.set('devoirs.grade',s.value);track('classe_choisie',{g:s.value});route()}}
