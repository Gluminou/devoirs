/* ---------- parents: detailed, school-like results ---------- */
// Skills of the French programme (cycle 2, 2025) and what the questions of each theme practise.
const MCOMP=[
 {t:tt('Nombres : dénombrer, lire, comparer, ordonner'),types:['count','next','prev','compare','centaines','saut'],ref:tt('Fin de CP : nombres jusqu\'à 100 ; CE1 : jusqu\'à 999 ; CE2 : jusqu\'à 9 999.')},
 {t:tt('Calcul mental : additions'),types:['add','double','trou','comp'],ref:tt('Fin de CP : compléments à 10, doubles, additions dans les nombres jusqu\'à 100.')},
 {t:tt('Calcul mental : soustractions'),types:['sub','soustrou','droite','moitie'],ref:tt('Fin de CP : soustractions simples (15 − 6, 45 − 30) dans les nombres jusqu\'à 100.')},
 {t:tt('Résolution de problèmes'),types:['probleme','rendu'],ref:tt('Fin de CP : problèmes d\'ajout, de retrait, de partie-tout, jusqu\'à 100.')},
 {t:tt('Grandeurs et mesures : monnaie, heure'),types:['monnaie','rendu','heure'],ref:tt('Monnaie en euros dès le CP ; lecture de l\'heure au CE1.')},
 {t:tt('Espace et géométrie : les formes'),types:['formes'],ref:tt('CP : reconnaître carré, rectangle, triangle, cercle.')},
 {t:tt('Multiplication (CE1, CE2)'),types:['mult'],ref:tt('CE1 : tables de 2, 5 et 10 ; CE2 : les autres tables.')}];
const BAND=(c,L)=>c==='maths'?(L<=23?'CP':L<=39?'CE1':'CE2'):c==='geo'?(L<=9?'CP':'CE1-CE2'):c==='science'?(L<=5?'CP':L<=9?'CE1':'CE2'):c==='orthographe'?(L<=23?'CP':L<=35?'CE1':'CE2'):c==='histoire'&&UIL==='en'?(L<=9?'CP':L<=14?'CE1':'CE2'):c==='grammaire'||c==='histoire'?(L<=9?'CE1':'CE2'):'';
const dBand=r=>r[1]<=50?'CP':r[1]<=1000?'CE1':'CE2'; // 2025 programme: numbers in words to 50 at the end of CP
/* Class level for the parents (Glums chose on a card, 20 Dec 2026): each class covers a range of combat levels,
   cut into three equal parts, débutant / avancé / expert. Maths CP 0-23, CE1 24-39, CE2 40-51 (MSTEPS, 4.111); dictation by
   the numbers written (CP up to 50, CE1 up to 1 000, then CE2, dBand); science CP 0-13 (the simple one-notion questions),
   CE1 14-23 and CE2 24-33 (demanding questions to come; Glums chose on cards, her level and objects kept); geography
   CP 0-9, then CE1 10-15 and CE2 16-21 (assumed: the content marks CE1-CE2 together). Above the last range: CE2 expert. */
const CLASS_RANGES={maths:[['CP',0,23],['CE1',24,39],['CE2',40,51]],science:[['CP',0,13],['CE1',14,23],['CE2',24,33]],histoire:UIL==='en'?[['CP',0,9],['CE1',10,14],['CE2',15,19]]:[['CE1',0,9],['CE2',10,19]],
 // CON-73: 48 levels in French and in English; Mandarin: the numbers only, by the numbers written (dBand)
 orthographe:{'fr-FR':[['CP',0,23],['CE1',24,35],['CE2',36,47]],'en-GB':[['CP',0,23],['CE1',24,35],['CE2',36,47]],
  'zh-CN':['CP','CE1','CE2'].map(k=>{const ls=NZH.map((r,i)=>dBand(r)===k?i:-1).filter(i=>i>=0);return [k,ls[0],ls[ls.length-1]]})},grammaire:[['CE1',0,9],['CE2',10,19]],geo:[['CP',0,9],['CE1',10,19],['CE2',20,29]],
 // 4.100 (backlog CON-10): Lecture, per language, on each country's official programme. A 4th entry [a,b] gives the
 // first levels of « avancé » and « expert » when the thirds would not follow the programme.
 // French: the CP of the official guide (lecture.js FR_STEPS), débutant = periods 1-2 (levels 0-12), avancé = period 3
 // (13-21), expert = periods 4-5 (22-34). English: Letters and Sounds, phases 2 to 4 are Reception (levels 0-4 phase 2,
 // 5-7 phase 3, 8 phase 4), phase 5 is Year 1 (levels 9-11), then Year 2 = the CP's age (12-19, CON-32). Chinese: the first characters of 一年级 (grade 1, the CP's age).
 lecture:{'fr-FR':[['CP',0,34,[13,22]]],'en-GB':[['Reception',0,8,[5,8]],['Year 1',9,11],['CP',12,19]],'zh-CN':[['CP',0,7]]}};
// CON-74 (Glums 22/12): the questions stop at the end of the child's class. Past the last level of that class in a
// subject, the monsters (and their presents) go on, but their questions are those of the class's last level and of the
// levels before it: revision, until a parent chooses the next class (devoirs.grade, Espace parents « Sa classe »).
// No class saved (Chloé's profile, made before the first launch existed) = CP. A subject or language without a range
// for that class (Lecture in English, Histoire) is not capped here. Levels, victories and rewards never change.
function gradeNow(){return String(store.get('devoirs.grade','')||'CP')}
function classTop(cat,lang){let R=CLASS_RANGES[cat];if(R&&!Array.isArray(R))R=R[lang]||R[Object.keys(R)[0]];if(!R)return Infinity;
 const e=R.find(r=>r[0]===gradeNow());return e?e[2]:Infinity}
function cL(cat,L,lang){return Math.min(L,classTop(cat,lang))}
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
// 4.58: past the last level of a subject (or of a dictation language), the subject is finished: « terminé »
// (classes and parts shown in the app's language: CP = Year 2 in England, 一年级 in China, by age)
const CLASS_NAME=k=>k==='CP'?tt('CP'):k==='CE1'?tt('CE1'):k==='CE2'?tt('CE2'):k==='Reception'?tt('Reception|année d’école en Angleterre'):k==='Year 1'?tt('Year 1|année d’école en Angleterre'):k;
function classLevel(c,L,lang){let R=CLASS_RANGES[c];if(R&&!Array.isArray(R))R=R[lang]||R[Object.keys(R)[0]];if(!R)return '';const T=[tt('débutant'),tt('avancé'),tt('expert')];if(L>=levelsOf(c,lang))return tt('programme terminé');
 for(const [k,a,b,cut] of R)if(L<=b){const n=b-a+1;return CLASS_NAME(k)+' '+T[cut?(L>=cut[1]?2:L>=cut[0]?1:0):n<3?(L>=b?2:0):Math.min(2,Math.floor(Math.max(0,L-a)*3/n))]}
 return CLASS_NAME(R[R.length-1][0])+' '+T[2]}
// PAR-39 (Glums 23/12): one way of counting on every screen of the parents. A Test is a finished fight (devoirs.tests);
// the first fight of a subject, which finds its level, is counted apart (devoirs.place.*, never in devoirs.tests).
// Until she has beaten a monster after it, that level is only a starting point: « à confirmer », no class.
function starts(c,lang){return Object.keys(CATS).filter(k=>isShown(k)&&(!c||k===c)).flatMap(k=>catLangs(k).filter(l=>!lang||l===lang).map(l=>({c:k,l,p:store.get(placeKey(k,l),null)}))).filter(x=>x.p&&typeof x.p.L==='number'&&x.p.d)}
function startLevel(c,L,lang){const p=store.get(placeKey(c,lang),null);return !!(p&&typeof p.L==='number'&&L<=p.L)}
function levelText(c,L,lang){return startLevel(c,L,lang)?tt('niveau de départ, à confirmer'):classLevel(c,L,lang)}
const startsText=n=>pl(n,tt('{n} premier combat',{n}),tt('{n} premiers combats',{n}));
// no percentage on fewer than 5 answers: it says nothing yet
const RATE_MIN=5;
function mergeStats(keys){const out={t:0,ok:0,last:'',hist:[]};keys.forEach(k=>{const s=statOf(k);out.t+=s.t;out.ok+=s.ok;out.last=(out.last+s.last).slice(-30);
 s.hist.forEach(h=>{let e=out.hist.find(x=>x.id===h.id);if(!e){e={id:h.id,t:0,ok:0};out.hist.push(e)}e.t+=h.t;e.ok+=h.ok})});out.hist.sort((a,b)=>a.id<b.id?-1:1);return out}
/* PAR-53 (Glums 25/12, from ChatGPT's suggestions): for each notion a word before the numbers, which stay under it.
   From the answers already kept (the last 30, and the days): never answered = to discover; under 70 % on 4 answers or
   more = to go over together; found after Gribouille showed how, at least once for four found alone (Lecture, PAR-54) = with an example; 80 % on
   5 answers or more and good on two different days = ready for what comes next; any other right answer = once. */
function etatOf(s){const L=s.last||'',r=rate(L),days=(s.hist||[]).filter(x=>x.t>=3&&x.ok/x.t>=.8).length;
 if(!s.t)return['new',tt('À découvrir')];
 if(s.h&&s.h>=s.ok/4&&(r==null||r<.8))return['ex',tt('Réussi avec un exemple')];
 if(L.length>=4&&r<.7)return['work',tt('À retravailler ensemble')];
 if(L.length>=RATE_MIN&&r>=.8&&days>=2)return['ready',tt('Prêt pour la suite')];
 return s.ok>0||s.h?['once',tt('Réussi une fois')]:['work',tt('À retravailler ensemble')]}
const etatTag=s=>{const [k,w]=etatOf(s);return `<span class="etat e-${k}">${w}</span>`};
function compRow(title,s,extra){const r=(s.last||'').length<RATE_MIN?null:rate(s.last);
 return `<tr><td><b>${esc(title)}</b>${extra?`<br><small>${extra}</small>`:''}</td><td class="pc ${cls(r)}">${etatTag(s)}<span class="pcn">${r==null?'–':pct(r)}</span></td><td>${trend(s)||'–'}</td><td>${s.t}</td></tr>`}
/* PAR-55 (Glums 25/12): Lecture keeps no count per theme, but its sessions now say (field k) how the questions where
   she listens to a story (Écoute et comprends) and those where she reads a text herself (Lis un petit texte, Lis la
   phrase, trouve l'image) went. Exercises and Tests together, as the Lecture line of the account. Sessions before
   4.148 carry no k and are not counted. */
const LECT_MODES=[['ec',()=>tt('Comprendre une histoire écoutée'),()=>tt('Écoute et comprends')],['lu',()=>tt('Comprendre un texte lu seul'),()=>tt("Lis un petit texte, Lis la phrase, trouve l'image")]];
function lectStats(lang,m){const out={t:0,ok:0,h:0,last:'',hist:[]};
 store.get(SLOG,[]).filter(x=>x.a==='lecture'&&(x.lang||'fr-FR')===lang&&x.k&&x.k[m]).forEach(x=>{const [n,ok,h]=x.k[m];out.t+=n;out.ok+=ok;out.h+=h||0;
  out.last=(out.last+'1'.repeat(ok)+'0'.repeat(Math.max(0,n-ok))).slice(-30);let e=out.hist.find(y=>y.id===x.d);if(!e){e={id:x.d,t:0,ok:0};out.hist.push(e)}e.t+=n;e.ok+=ok});
 return out}
function compTable(rows){return `<div class="tablewrap"><table class="comp"><thead><tr><th>${tt('Compétence')}</th><th>${tt('Réussite')}</th><th>${tt('Tendance')}</th><th>${tt('Réponses')}</th></tr></thead><tbody>${rows}</tbody></table></div>`}
// minutes spent (tests and exercises), from the session log
// lang: only the dictation sessions in that language. Sessions logged before 4.40.0 carry no language: a Test's
// session is matched to its Test record (written a moment later), an exercise's cannot be and is not counted.
function sessLang(x,T){if(x.lang||x.a!=='dictee')return x.lang||(x.a==='orthographe'?'fr-FR':'');const t=parseInt(String(x.id).slice(1),36)||0,m=t&&x.m==='test'?T.find(y=>y.a==='dictee'&&y.lang&&Math.abs((parseInt(String(y.id).slice(1),36)||0)-t)<20000):null;return m?m.lang:''}
function minutesWeek(c,lang){const d0=new Date();d0.setDate(d0.getDate()-6);const from=dstr(d0),T=lang?store.get(TKEY,[]):[];return Math.round(store.get(SLOG,[]).filter(x=>(!c||isAct(x,c))&&x.d>=from&&(!lang||sessLang(x,T)===lang)).reduce((a,x)=>a+x.sec,0)/60)}
function timeSection(only,lang){const T=store.get(TKEY,[]).filter(x=>only?isAct(x,only,lang):true),P=starts(only,lang),TT=lang?store.get(TKEY,[]):[],S=store.get(SLOG,[]).filter(x=>(!only||isAct(x,only))&&(!lang||sessLang(x,TT)===lang)),days=[];
 for(let k=13;k>=0;k--){const d=new Date();d.setDate(d.getDate()-k);const id=dstr(d),l=S.filter(x=>x.d===id);days.push({id,min:l.reduce((a,x)=>a+x.sec,0)/60,t:T.filter(x=>x.d===id).length,s:P.filter(x=>x.p.d===id).length,e:l.filter(x=>x.m!=='test').length})}
 const max=Math.max(10,...days.map(x=>x.min)),wk=a=>({min:Math.round(a.reduce((s,x)=>s+x.min,0)),t:a.reduce((s,x)=>s+x.t,0),s:a.reduce((s,x)=>s+x.s,0),e:a.reduce((s,x)=>s+x.e,0)}),w0=wk(days.slice(0,7)),w1=wk(days.slice(7));
 // Glums (20 Dec 2026): « un peu désordonné ». Two weeks side by side, each with its total, then the bars per day.
 const week=(title,w,a)=>`<div class="twk"><p class="twkh"><b>${title}</b><span><b>${w.min} min</b> · ${w.s?startsText(w.s)+' · ':''}${pl(w.t,tt('{n} test',{n:w.t}),tt('{n} tests',{n:w.t}))} · ${pl(w.e,tt('{n} exercice',{n:w.e}),tt('{n} exercices',{n:w.e}))}</span></p>
  <div class="days">${a.map(x=>{const d=new Date(x.id+'T12:00');return `<div class="day${x.id===today()?' now':''}"><b>${x.min?Math.round(x.min):''}</b><span class="bar"><i class="g" style="height:${x.min?Math.max(6,Math.round(x.min/max*100)):0}%"></i></span><small>${d.toLocaleDateString(UI_LOC,{weekday:'narrow'})}<br>${d.getDate()}</small></div>`}).join('')}</div></div>`;
 return `<section class="ptime"><h2>⏱️ ${tt('Temps de travail')}</h2><div class="twks">${week(tt("La semaine d'avant"),w0,days.slice(0,7))}${week(tt('Ces 7 derniers jours'),w1,days.slice(7))}</div>
  <p class="note">${tt("Minutes par jour, tests et exercices ensemble. Une pause de plus de 90 secondes entre deux réponses n'est pas comptée.")}</p></section>`}
// Glums (20 Dec 2026): one line per mistake, no « test » / « exercice »; dictation: a language to choose.
function errorsSection(only,n,lang){const E=store.get(ELOG,[]).filter(x=>!only||isAct(x,only,lang)).slice(-(n||15)).reverse();
 if(!E.length)return `<p class="note">${lang?tt('Aucune erreur enregistrée dans cette langue.'):only?tt('Aucune erreur enregistrée dans cette catégorie.'):tt('Aucune erreur enregistrée.')}</p>`;
 return `<div class="tablewrap"><table class="errs"><thead><tr><th>${tt('Date')}</th><th>${tt('Question')}</th><th>${tt('Sa réponse')}</th><th>${tt('Bonne réponse')}</th></tr></thead><tbody>${E.map(x=>`<tr><td>${esc(x.d===today()?whenText(x.d):whenShort(x.d))}</td><td title="${esc(x.q)}">${esc(x.th&&x.a!=='dictee'?x.th+' : ':'')}${esc(x.q)}</td><td class="bad">${esc(x.you)}</td><td class="good">${esc(x.good)}</td></tr>`).join('')}</tbody></table></div>`}
// for the parents: an unfinished Test, where it stands and how many times she left it
function runLine(cat,lang,r){const left=(r.p||0)+1,v={i:r.i,n:r.qs.length,ok:r.ok};return `${CATS[cat].icon} ${esc(CATS[cat].name)}${lang?' '+LANGS[lang].flag:''} · ${tt('niveau {L}',{L:r.L})} · ${pl(r.i,tt('{i} question sur {n}',v),tt('{i} questions sur {n}',v))}, ${r.ok>1?tt('{ok} justes',v):tt('{ok} juste',v)} · ${tt('commencé {when}',{when:esc(whenText(r.d))})} · ${left>1?tt('quitté {k} fois',{k:left}):tt('quitté 1 fois')}`}
function progress(only,onlyLang){only=CATS[only]?only:null;onlyLang=langCat(only)&&LANGS[onlyLang]?onlyLang:'';const sh=c=>isShown(c)&&(!only||only===c);
 header(only?tt('Suivi : {cat}',{cat:CATS[only].name})+(onlyLang?' '+LANGS[onlyLang].flag:''):tt('Suivi des résultats'),'#');
 let html=`<p class="pnote">${tt('Espace parents. Les taux de réussite et les niveaux viennent des tests (les combats) ; le temps et les erreurs comptent aussi les exercices.')}</p>`;
 if(!only)html+=bilan3();
 html+=timeSection(only,onlyLang);
 // Glums (20 Dec 2026): one box per dictation language, like the rows of the Espace parents
 const units=Object.keys(CATS).filter(sh).flatMap(c=>catLangs(c).filter(l=>!l||!onlyLang||l===onlyLang).map(l=>({c,l})));
 for(const {c,l} of units){const T=store.get(TKEY,[]).filter(x=>isAct(x,c,l)),last=T[T.length-1],key=l?c+':'+l:c,L=level(c,l),st=store.get(placeKey(c,l),null);
  // Glums (20 Dec 2026): each box folds and unfolds; folded by default, remembered on this device
  const op=only===c||(store.get('devoirs-local.suivi.open',[])||[]).includes(key);
  html+=`<details class="pcat" data-cat="${key}"${op?' open':''}><summary><h2>${CATS[c].icon} ${l?`${esc(CATS[c].name)} ${LANGS[l].flag} ${esc(langTitle(l))}`:esc(CATS[c].name)}</h2><span class="pcl">${levelText(c,L,l)}</span><span class="fold">▾</span></summary><div class="pcb">`;
  html+=`<div class="psum"><span>${tt('Niveau de combat')} <b>${L}</b> · <b>${levelText(c,L,l)}</b></span><span>${st&&st.d?tt('premier combat {when}',{when:whenText(st.d)})+' · ':''}${pl(T.length,tt('{n} test',{n:T.length}),tt('{n} tests',{n:T.length}))}${last?`, ${tt('dernier {when}',{when:whenText(last.d)})} : ${last.ok}/${last.n} (${last.win?tt('réussi'):tt('non réussi')}${last.p?`, ${tt('quitté {k} fois en cours',{k:last.p})}`:''})`:''}</span></div>`;
  // PAR-40: a level too high or too low: the first fight again, no present taken back or given twice
  if(st&&typeof st.L==='number')html+=`<div class="psum predo"><button class="btn" data-redo="${key}">🧭 ${tt('Refaire son premier combat')}</button><small>${tt("Si ce niveau est trop dur ou trop facile. Environ 2 minutes, avec l'enfant : le niveau change, tous ses cadeaux restent.")}</small></div>`;
  {const r0=runGet(c,l),r=r0&&r0.i>0?r0:null,cut=T.filter(x=>x.p);
   if(r||cut.length)html+=`<div class="psum runsum">${r?`<span>⚔️ ${tt('Test en cours :')} ${runLine(c,l,r)}</span>`:''}${cut.length?`<span>${(v=>(v.n>1?tt('{n} tests sur {all} quittés puis repris',v):tt('{n} test sur {all} quitté puis repris',v))+', '+(v.k>1?tt('{k} sorties en tout (depuis le 20 décembre 2026)',v):tt('{k} sortie en tout (depuis le 20 décembre 2026)',v)))({n:cut.length,all:T.length,k:cut.reduce((a,x)=>a+x.p,0)})}</span>`:''}</div>`}
  if(c==='maths'){html+=compTable(MCOMP.map(k=>{const ty=k.types.filter(t=>exList().some(e=>e.type===t));if(!ty.length)return '';
   // Glums (card, 20 Dec 2026): each exercise named with how far the Tests take it, « Compter : jusqu'à 100 · ... »
   const open=ty.filter(t=>firstLevel(t)<=L),nm=t=>(exList().find(e=>e.type===t)||{}).title||t,reached=open.map(t=>{let x=lvlText(t,maxAt(t,L))||'';const n=nm(t);if(x.toLowerCase()===n.toLowerCase())x='';x=x.replace(new RegExp('^'+tt('moitiés')+' '),'');return x?tt('{a} : {b}',{a:esc(n),b:esc(x)}):esc(n)});
   return compRow(k.t,mergeStats(ty.map(mKey)),open.length?reached.join(' · '):tt('Pas encore abordé dans les tests'))}).join(''))}
  if(c==='geo'){html+=compTable([...new Set(geoAll().map(x=>x.kind))].map(k=>{const kl=kindLevels(k),open=kl.filter(i=>i<=L).length;
   return compRow(GKIND[k][0]+(isBonusKind(k)?' '+tt('(bonus, hors programme)'):''),statOf(gKey(k)),isBonusKind(k)&&!bonusInTest(cL('geo',L))?tt('Dans les exercices, pas dans les combats du CP'):open?(open>1?tt('{n} niveaux sur {all} abordés',{n:open,all:kl.length}):tt('{n} niveau sur {all} abordé',{n:open,all:kl.length})):tt('Pas encore abordé dans les tests'))}).join(''))}
  if(c==='lecture')html+=compTable(LECT_MODES.map(([m,t,x])=>compRow(t(),lectStats(l||'fr-FR',m),x())).join('')); // PAR-55
  if(QCM_CATS.includes(c)){html+=compTable(sThemes(c,l||undefined).map(t=>{if(t.num)return compRow(t.title,statOf(nKey(l)),tt("Les tests vont jusqu'à {n}",{n:numRange(cL(c,L,l),l)[1].toLocaleString(UI_LOC)}));const lv=sLevels(t.id,c),open=lv.filter(x=>x<=L).length;
   return compRow(t.title,statOf(sKey(t.id,c)),pl(open,tt('{n} niveau sur {all} abordé',{n:open,all:lv.length}),tt('{n} niveaux sur {all} abordés',{n:open,all:lv.length})))}).join(''))}
  html+=`<p class="sub2">${tt('Erreurs récentes')}</p>${errorsSection(c,only?20:8,l)}`;
  if(only)html+=`<div class="row"><button class="btn" data-go="#suivi">${tt('Tout le suivi')}</button></div>`;
  html+='</div></details>'}
 html+=`<p class="note" style="text-align:center">${tt('Réussite : part de bonnes réponses sur les 30 dernières réponses en test, à partir de 5 réponses. Tendance : les plus récentes comparées aux précédentes.')} ${tt("Les mots : à découvrir (pas encore de réponse), réussi une fois, réussi avec un exemple (après une démonstration de {g}), prêt pour la suite (80 % de réussite sur deux jours différents), à retravailler ensemble (moins de 70 %).",{g:GUIDE.name})}</p>`; // PAR-53
 view().innerHTML=html;view().querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>go(x.dataset.go));
 view().querySelectorAll('[data-redo]').forEach(b=>b.onclick=()=>{const [c,l]=b.dataset.redo.split(':');scrollTo(0,0);trialIntro(c,l||'',true)});bilanWire();
 view().querySelectorAll('details.pcat').forEach(d=>d.addEventListener('toggle',()=>{const o=new Set(store.get('devoirs-local.suivi.open',[])||[]);d.open?o.add(d.dataset.cat):o.delete(d.dataset.cat);store.set('devoirs-local.suivi.open',[...o])}));
 view().querySelectorAll('[data-errl]').forEach(b=>b.onclick=()=>{store.set('devoirs-local.errlang',b.dataset.errl);view().querySelectorAll('[data-errl]').forEach(x=>x.setAttribute('aria-pressed',x===b));view().querySelectorAll('[data-errw]').forEach(w=>w.hidden=w.dataset.errw!==b.dataset.errl)})}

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
const PARENT_PAGES=['suivi','progres','parents','voix','envoyer','sauvegardes','matieres','langue','journal','admin','enfants','compte'];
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
// goes back to the home page. A button first in the Espace parents, and in the title line of the parents' pages.
function pgateClose(){try{sessionStorage.removeItem(PGATE_K)}catch(e){}pgateBad=0;store.set(SUIVI_K(),false)}
function handBack(){pgateClose();hush();sfx('pop');const d=$('suivihome');if(d){d.open=false;d.hidden=true}HOMEKEEP={};
 if(location.hash&&location.hash!=='#')go('#');else home();scrollTo(0,0)}
function handBtn(){const a=location.hash.slice(1).split('/')[0],pb=$('parbtn');if(!pb||!PARENT_PAGES.includes(a)||!pgateOk())return;
 pb.hidden=false;pb.classList.add('hand');pb.innerHTML=`👋<span>${tt("Rendre à l'enfant")}</span>`;icoify(pb);pb.setAttribute('aria-label',tt("Rendre l'appareil à l'enfant"));pb.onclick=handBack}
// the Espace parents on the home page: its button, on the title's line (backlog JEU-23), opens it under the game after
// the gate and goes down to it; closed, it takes no room at all. The state is wired by home().
function parentsOpen(){pgateAsk(()=>{const d=$('suivihome');if(!d)return;d.hidden=false;d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})})}
// PAR-19: the gear of the shared footer (sync: Disconnect, change the key) goes through the same gate, by the optional
// slot window.APP_ADULT_GATE of app-common (updates.js, sync.js), empty in the other apps. Sync now needs no gate.
window.APP_ADULT_GATE=go=>pgateAsk(go,()=>{});
/* ---------- résumé de la semaine (backlog PAR-03, 2026-12-21) ---------- */
/* Under the 3 numbers of « Ces 7 derniers jours »: what was learned (monsters beaten, level before and after, the
   themes those levels opened), the most practised themes, and the one point to work on: the theme with the lowest
   success rate this week among those with at least 8 answers this week, if it is under 70 %. Everything comes from the
   per-day counts already kept for each theme (statOf(key).hist), Tests and exercises together. Lecture has no theme
   counts: it only shows in « Appris cette semaine ». Function declarations only: the home page draws before this file runs. */
function digThemes(cats){const out=[];
 if(cats.includes('maths')){const seen=new Set();exList().forEach(e=>{if(seen.has(e.type))return;seen.add(e.type);out.push({c:'maths',id:e.type,title:e.title,key:mKey(e.type),first:firstLevel(e.type)})})}
 if(cats.includes('geo'))[...new Set(geoAll().map(x=>x.kind))].forEach(k=>out.push({c:'geo',id:k,title:GKIND[k]?GKIND[k][0]:k,key:gKey(k),first:Math.min(...kindLevels(k))}));
 if(cats.includes('science'))sThemes().forEach(t=>out.push({c:'science',id:t.id,title:t.title,key:sKey(t.id),first:(sLevels(t.id)[0]??0)}));
 if(cats.includes('orthographe'))catLangs('orthographe').forEach(l=>sThemes('orthographe',l).forEach(t=>out.push({c:'orthographe',id:t.id,lang:l,title:t.num?tt('Nombres en lettres')+' '+LANGS[l].flag:t.title,key:t.num?nKey(l):sKey(t.id,'orthographe'),first:t.num?null:(sLevels(t.id,'orthographe')[0]??0)})));
 return out}
function weekDigest(cats,from,T){
 const unit=(c,l)=>`${CATS[c].icon} ${esc(CATS[c].name)}${l?' '+LANGS[l].flag:''}`;
 // learned: per subject (per language for the dictation and Lecture), monsters beaten this week and what they opened
 const th=digThemes(cats),learned=[];
 cats.forEach(c=>catLangs(c).forEach(l=>{const w=T.filter(x=>x.win&&isAct(x,c,l)&&!(x.a==='dictee'&&l==='fr-FR')).length;if(!w)return;
  const L=level(c,l),L0=Math.max(0,L-w),nw=th.filter(t=>t.c===c&&(!t.lang||t.lang===l)&&t.first!=null&&t.first>L0&&t.first<=L).map(t=>esc(t.title));
  learned.push(`<li>${unit(c,l)} : ${pl(w,tt('{n} monstre battu',{n:w}),tt('{n} monstres battus',{n:w}))}, ${tt('niveau {a} → {b}',{a:L0,b:L})}${nw.length?`<br><small>${tt('Nouveau : {list}',{list:nw.slice(0,4).join(', ')+(nw.length>4?', '+tt('et {n} autres',{n:nw.length-4}):'')})}</small>`:''}</li>`)}));
 // practised: answers and success per theme this week
 const wk=th.map(t=>{const h=statOf(t.key).hist.filter(x=>x.id>=from);return {...t,n:h.reduce((a,x)=>a+x.t,0),ok:h.reduce((a,x)=>a+x.ok,0)}}).filter(t=>t.n>0);
 const line=t=>`${CATS[t.c].icon} ${esc(t.title)} : ${pl(t.n,tt('{n} réponse',{n:t.n}),tt('{n} réponses',{n:t.n}))}${t.n<RATE_MIN?'':', '+pct(t.ok/t.n).replace(' ','\u00a0')}`;
 const most=[...wk].sort((a,b)=>b.n-a.n).slice(0,3);
 const enough=wk.filter(t=>t.n>=8),low=enough.filter(t=>t.ok/t.n<.7).sort((a,b)=>a.ok/a.n-b.ok/b.n||b.n-a.n)[0];
 const work=low?`<p>${line(low)}</p><button class="btn" data-go="#suivi/${low.c}${low.lang?'/'+low.lang:''}">📊 ${tt('Voir le suivi')}</button>`
  :`<p>${enough.length?tt('Rien à signaler : tout ce qui a été travaillé cette semaine dépasse 70 % de réussite.'):tt('Pas encore assez de réponses cette semaine pour le dire.')}</p>`;
 return `<div class="pdig">
  <div><p class="psub">🎓 ${tt('Appris cette semaine')}</p>${learned.length?`<ul>${learned.join('')}</ul>`:`<p>${tt('Pas de monstre battu cette semaine.')}</p>`}</div>
  <div><p class="psub">🏋️ ${tt('Le plus travaillé')}</p>${most.length?`<ul>${most.map(t=>`<li>${line(t)}</li>`).join('')}</ul>`:`<p>${tt('Rien cette semaine.')}</p>`}</div>
  <div class="pdw${low?' low':''}"><p class="psub">🚩 ${tt('Point à travailler')}</p>${work}</div></div>`}

/* ---------- PAR-45: the account in three sentences ---------- */
/* Glums (23/12, from the ChatGPT report): what a parent comes for, before any table: what the child did (the last day
   played), what is mastered, and one thing to do together this evening, away from the screen, with a button that opens
   the exercise (the gate closes: the device goes to the child, PAR-48). Everything comes from what is already kept.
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
 const parts=[ns?startsText(ns):'',T.length?pl(T.length,tt('{n} test',{n:T.length}),tt('{n} tests',{n:T.length})):'',ex?pl(ex,tt('{n} exercice',{n:ex}),tt('{n} exercices',{n:ex})):'',won?pl(won,tt('{n} monstre battu',{n:won}),tt('{n} monstres battus',{n:won})):''].filter(Boolean).join(', ');
 const did=tt('{when}, {min} min : {parts}.',{when:esc(whenText(day)),min,parts});
 // mastered and to work on: the themes, and Lecture as a whole (it keeps no count per theme)
 const W=digThemes(cats).map(t=>{const h=statOf(t.key).hist.filter(x=>x.id>=from);return {...t,n:h.reduce((a,x)=>a+x.t,0),ok:h.reduce((a,x)=>a+x.ok,0)}});
 if(cats.includes('lecture'))catLangs('lecture').forEach(l=>{const s=S.filter(x=>isAct(x,'lecture',l));W.push({c:'lecture',lang:l,title:CATS.lecture.name+(catLangs('lecture').length>1?' '+LANGS[l].flag:''),n:s.reduce((a,x)=>a+(x.n||0),0),ok:s.reduce((a,x)=>a+(x.ok||0),0),h:s.reduce((a,x)=>a+(x.h||0),0)})});
 const good=W.filter(t=>t.n>=RATE_MIN&&t.ok/t.n>=.8).sort((a,b)=>b.ok/b.n-a.ok/a.n||b.n-a.n).slice(0,3),low=W.filter(t=>t.n>=4&&t.ok/t.n<.7).sort((a,b)=>a.ok/a.n-b.ok/b.n||b.n-a.n)[0];
 // PAR-54: found alone and found with help are told apart (ok counts only the answers found alone)
 const knows=good.length?good.map(t=>t.h?tt("{title} ({ok} sur {n} sans aide, {h} avec l'aide de {g})",{title:esc(t.title),ok:t.ok,n:t.n,h:t.h,g:GUIDE.name}):tt('{title} ({ok} sur {n})',{title:esc(t.title),ok:t.ok,n:t.n})).join(', ')+'.':tt('encore trop peu de réponses pour le dire.');
 // the last mistake of that theme's subject (or of all), for the subjects without a ready-made idea
 const E=store.get(ELOG,[]).filter(x=>mine(x)&&x.good&&(!low||isAct(x,low.c,low.lang))),last=E.filter(x=>low&&low.c!=='lecture'&&x.th===low.title).pop()||E[E.length-1],c=low?low.c:last?Object.keys(CATS).find(k=>isAct(last,k)):'';
 const g=last?String(last.good).trim():'',word=g&&g.length<=24&&!/\d/.test(g);
 let tip='',href='';
 if(low&&low.c==='maths'){tip=HELP[low.id]||HELP[HELP_AS[low.id]]||''}
 const onLast=!tip&&!!last; // PAR-56: that tip shows the question itself
 if(!tip&&last)tip=c==='lecture'&&g.length<=60?tt('lire ensemble « {mot} ».',{mot:esc(g)}):c==='orthographe'&&word?tt('écrire ensemble le mot « {mot} ».',{mot:esc(g)}):c==='maths'?tt('reprendre ensemble : {q} La réponse était {a}.',{q:esc(last.q),a:esc(g)}):tt('reparler de cette question : « {q} » La bonne réponse : {a}.',{q:esc(last.q),a:esc(g)});
 if(!tip)tip=good.length?tt("lui demander d'expliquer « {title} » à quelqu'un de la famille.",{title:esc(good[0].title)}):tt('lui demander de raconter son combat préféré.');
 if(low)href=low.c==='lecture'?'#lecture/exercice':low.id?cdRoute(low.c,low.id):'';
 /* PAR-56 (Glums 25/12): « Pourquoi cet exercice ? » under the evening idea: what chose it, the theme's answers of the
    week and the missed question it comes from (not repeated when the idea already quotes it). Folded: one tap opens. */
 const lw=low?E.filter(x=>low.c==='lecture'||x.th===low.title).pop():null,src=lw||(!low?last:null);
 const why=[low?tt('« {title} » : {r} ces 7 derniers jours.',{title:esc(low.title),r:pl(low.ok,tt('{ok} bonne réponse sur {n}',{ok:low.ok,n:low.n}),tt('{ok} bonnes réponses sur {n}',{ok:low.ok,n:low.n}))}):last?tt("C'est sa dernière erreur de la semaine."):'',
  src&&!(onLast&&src===last)?tt('Question ratée : « {q} » Sa réponse : {you}. La bonne réponse : {good}.',{q:esc(String(src.q||'').trim()),you:esc(src.you==null?'':src.you),good:esc(src.good)}):''].filter(Boolean).join(' ');
 const whyHtml=why?`<details class="pwhy"><summary>${tt('Pourquoi cet exercice ?')}</summary><p>${why}</p></details>`:'';
 const line=(ic,h,t)=>`<li><span class="bic">${ic}</span><span><b>${h}</b> ${t}</span></li>`;
 return `<section class="pbilan"><ul>${line('📅',tt("Ce qui a été fait :"),did)}${line('🏆',tt('Ce qui est compris :'),knows)}${line('🌙',tt('Ce soir, ensemble :'),tip+whyHtml)}</ul>${href?`<button class="btn" data-bilan="${href}">▶ ${tt("Faire l'exercice « {title} »",{title:esc(low.title)})}</button>`:''}</section>`.replace(/« /g,'«\u00a0').replace(/ (»|\?|:|min\b)/g,'\u00a0$1')}
function bilanWire(){view().querySelectorAll('[data-bilan]').forEach(b=>b.onclick=()=>{const h=b.dataset.bilan;pgateClose();hush();go(h)})}
// CON-74: « Sa classe », the parents open the next class here (the questions then go on into it)
function classSetting(){const g=gradeNow(),G=[['CP',tt('CP')],['CE1',tt('CE1')],['CE2',tt('CE2')]];
 return `<label class="pspeed pclass"><span>🎒 ${tt('Sa classe')}<small>${tt("Les questions s'arrêtent à la fin de cette classe : les monstres suivants font réviser, avec leurs cadeaux. Choisissez la classe suivante quand elle y passe.")}</small></span>
 <select id="classsel">${G.map(([v,l])=>`<option value="${v}"${v===g?' selected':''}>${l}</option>`).join('')}</select></label>`}
function classWire(){const s=$('classsel');if(s)s.onchange=()=>{store.set('devoirs.grade',s.value);track('classe_choisie',{g:s.value});home()}}
