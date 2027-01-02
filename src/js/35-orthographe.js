/* ---------- CON-73: Orthographe, in the languages the parents chose (the number dictation is now one of its themes) ---------- */
/* Glums (backlog CON-73, 22/12). « Dictée des nombres » is no longer a subject: writing a number in letters is a theme of
   Orthographe, about 3 of the 15 questions of a Test.
   - One row of monsters per language, like the Lecture. French and English have 48 levels (CP 0-23, CE1 24-35, CE2 36-47);
     Mandarin has only the numbers for now, on the 18 levels of the dictation. French keeps the monsters of Orthographe,
     English and Mandarin keep those of the dictation (their family, with its hat and its colour).
   - Presents: the first monster of a level beaten, in any language, gives the present of Orthographe (wins = the highest
     level). With 2 languages or more, once that level is beaten in ALL of them, a bonus: a present of the old
     dictation (LADDER_BON), one per victory at most, never taken back. devoirs.bonus = the bonuses won.
   - CATS.dictee stays for these presents only (« Bonus des langues »): it is not a subject any more (SUBJECTS, SECTIONS).
   The keys devoirs.lvl.dictee.<lang> stay as they were: the numbers monsters she had beaten in French are still hers
   (album, bestiary). Function declarations only: the home page draws before this file runs. */
function orthFused(){return store.get('devoirs.fusion',0)>=1}
function orthShort(l){return l==='fr-FR'?'fr':l==='en-GB'?'en':'zh'}
// ---- the numbers in letters: which range at which level ----
// CP: up to 50 (2025 programme), CE1 up to 1 000, CE2 up to 9 999; the ranges are those of the dictation (NLADDER)
function numLevels(lang){return isHan(lang)?NZH.map((_,i)=>i):[0,4,9,14,19,24,26,28,30,31,33,35,36,40,44]}
function numStep(L,lang){const v=numLevels(lang);let j=0;v.forEach((x,i)=>{if(x<=L)j=i});return j}
function numRange(L,lang){return nRange(numStep(L,lang),lang)}
function numTheme(lang){return 'nombres-'+orthShort(lang)}
function orthLevels(lang){return isHan(lang)?NZH.length:48}
// the language of a theme (their ids are never shared between two languages)
function orthLang(th){const m=/^nombres-(fr|en|zh)$/.exec(String(th||''));if(m)return{fr:'fr-FR',en:'en-GB',zh:'zh-CN'}[m[1]];
 const q=(((C.orthographe||{}).questions)||[]).find(x=>x.th===th);return q&&q.pays&&q.pays[0]==='en'?'en-GB':'fr-FR'}
// ---- presents: the bonus of all the languages ----
/* JEU-209 (Glums 2/1/2027, « Oui, que du bonus »): the Lecture follows the same rule as Orthographe, and both draw on the same
   bonuses: a level beaten in every language, in one subject or the other, is one bonus. Once they are all won, it gives nothing more. */
const LG_SUBS=['orthographe','lecture'];
function lgSubs(){return LG_SUBS.filter(c=>isShown(c)&&catLangs(c).length>1)}
// THE RULE, written here only. V = [beaten, can be beaten, monsters of her class] of each chosen language: is the n-th monster done
// for the bonus? Today: in every language. One without an n-th monster left (a short programme, a start further on) does not hold
// the others back, but two languages at least must have one: the last levels of the French Lecture alone are no bonus.
function lgDone(V,n){return V.filter(v=>v[2]>=n).length>1&&V.every(([w,c])=>w>=n||c<n)}
function lgBonusOn(){return lgSubs().length>0}
function lgBonusN(){return Math.max(0,Math.floor(+store.get('devoirs.bonus',0)||0))}
// how many monsters she can beat in a language, up to the end of her class there (the ones she skipped do not count)
function lgCap(c,l){const G=gotLevels(c,l),t=stopTop(c,l)+1;let n=G.length;for(let L=level(c,l);L<t;L++)if(!G.includes(L))n++;return n}
// up to the last monster that two languages have
const lgCounts=c=>catLangs(c).map(l=>[gotN(c,l),lgCap(c,l),stopTop(c,l)+1]),lgMax=V=>Math.max(0,V.map(v=>v[2]).sort((a,b)=>b-a)[1]||0);
function lgTop(){return lgSubs().reduce((t,c)=>t+lgMax(lgCounts(c)),0)}
// how many of them she has: a victory that makes one more gives the bonus
function lgBonusLevel(){return lgSubs().reduce((t,c)=>{const V=lgCounts(c);for(let n=1,top=lgMax(V);n<=top;n++)if(lgDone(V,n))t++;return t},0)}
// JEU-206: a starting fight gives no present, yet it can open a bonus (a start near the end of her class leaves few monsters in
// that language, so it no longer holds the others back): the level before it is kept, and her next victory brings that bonus
function lgBonusHold(cat){if(LG_SUBS.includes(cat)&&lgBonusOn()&&store.get('devoirs.bonuswas',null)==null)store.set('devoirs.bonuswas',lgBonusLevel())}
// after a victory (`was` = lgBonusLevel before it): the bonus it brings, as the number of the bonus (0: none)
function lgBonusWin(cat,was){if(!LG_SUBS.includes(cat))return 0;const w=store.get('devoirs.bonuswas',null);if(w!=null){was=Math.min(was,+w||0);store.set('devoirs.bonuswas',null)}if(!lgBonusOn()||lgBonusLevel()<=was||lgBonusN()>=ladderOf('dictee').length)return 0;
 const n=lgBonusN()+1;store.set('devoirs.bonus',n);track('bonus_langues',{n});return n}
// the subjects whose presents she can have: the subjects shown, and the bonus
function hasGear(c){return c==='dictee'?LG_SUBS.some(isShown)&&(lgBonusN()>0||lgBonusOn()):isShown(c)}
// what is still to win there is shown under a padlock (not the bonus when only one language is left)
function gearNext(c){return c!=='dictee'||lgBonusOn()}
/* JEU-140 (Glums 26/12): the presents of the next class stay in sight, their padlock says « Niveau CE1 » instead of a monster she
   cannot meet yet. The totals count what her class can give (and what she has), and nothing there speaks of buying.
   rowTop = the last row of a subject her class can win; rowClass = the class of a row past it. */
function rowTop(c){const top=l=>stopTop(c,l||undefined)+1;return c==='dictee'?lgTop()-lgBonusAhead():Math.max(...catLangs(c).map(top))}
function rowClass(c,n){let R=CLASS_RANGES[c]||[];if(!Array.isArray(R))R=R[catLangs(c)[0]]||[];const g=['CP','CE1','CE2'],r=R.find(x=>g.includes(x[0])&&g.indexOf(x[0])>g.indexOf(gradeNow())&&n-1<=x[2]);
 return r?r[0]:g[Math.min(2,g.indexOf(gradeNow())+1)]}
const rowSoon=(c,n)=>n>0&&n>rowTop(c)&&!rowsWon(c).includes(n);
/* JEU-180 (31/12, campagne de test du CP, A18): while the next class is not open in the app (CLASSES, 01-socle.js), its
   presents and monsters are not shown at all: a CP child saw 8 themes « Niveau CE1 » or « CE2 », 28 monsters she could not
   meet, and « 8 sur 10 » under 19 boxes. What she has won always shows. Once CE1 opens, JEU-140 comes back as it was. */
const rowShut=(c,n)=>rowSoon(c,n)&&!CLASSES.includes(rowClass(c,n));
// the monsters a subject shows in the bestiary (one language): those of the open classes, and every one she has beaten
function monShown(c,l){const top=stopTop(c,l)+1;return CLASSES.includes(rowClass(c,top+1))?monTotal(c):Math.min(monTotal(c),top)}
function gearWhen(c,n){return rowSoon(c,n)?tt('Niveau {classe}',{classe:CLASS_NAME(rowClass(c,n))}):tt('monstre {n}',{n})}
/* JEU-208 (Glums 2/1/2027: « bonus 13 », « bonus 20 », « je ne sais pas a quoi ils correspondent »): a bonus says what wins it,
   N monsters in EACH language (the flags), Orthographe and Lecture together (JEU-209). Its rank is not that number: a child who had presents of the old
   dictation, or whose languages changed, has more or fewer bonuses than monsters beaten in every language. */
function lgBonusAhead(){const w=store.get('devoirs.bonuswas',null),l=lgBonusLevel();return(w==null?l:Math.min(l,+w||0))-lgBonusN()}
function lgBonusNeed(n){return Math.max(1,n+lgBonusAhead())}
// the line under something still to win: the subject and the monster that brings it
function gearHow(c,n){if(c!=='dictee'||rowSoon(c,n))return `<small>${CATS[c].icon} ${gearWhen(c,n)}</small>`;
 const k=lgBonusNeed(n),S=lgSubs(),L=catLangs(S[0]||'orthographe');
 return `<small class="bhow">${S.map(c=>CATS[c].icon).join(' ')} ${pl(k,tt('{n} monstre par langue',{n:k}),tt('{n} monstres par langue',{n:k}))}</small><small class="bhow">${L.map(l=>LANGS[l].flag).join(' + ')}</small>`}
// where the next present of a subject is won (the bonus: where a level is still to finish, Orthographe first)
function gearGo(c){if(c==='dictee')c=lgSubs().find(s=>!subjectLocked(s)&&lgNext(s))||'orthographe';return '#'+c+'/test'}
// « Prochain bonus », with what is left: the languages done (✓) and the ones still to fight at that level
function lgNext(c,V=lgCounts(c)){const top=lgMax(V);for(let n=1;n<=top;n++)if(!lgDone(V,n))return n;return 0}
function lgBonusLine(c){if(!lgSubs().includes(c)||lgBonusN()>=ladderOf('dictee').length)return '';const V=lgCounts(c),at=lgNext(c,V);if(!at)return '';
 return `<p class="bonusline"><span class="bic">🏅</span> <span>${pl(at,tt('Cadeau bonus : {n} monstre par langue',{n:at}),tt('Cadeau bonus : {n} monstres par langue',{n:at}))}</span> ${catLangs(c).map((l,i)=>{const w=V[i][0],ok=w>=at||V[i][1]<at;
  return `<span class="bfl${ok?' ok':''}">${LANGS[l].flag} ${ok?'✓':w+' / '+at}</span>`}).join(' ')}</p>`}
/* JEU-220 (two bugs sent by Glums on 2/1/2027: « je n'ai rien gagné pourquoi ? »): a monster whose present was already won in
   another language gives nothing (JEU-209), and nothing said so. Before the fight and on the victory page, the flag says where
   that present was won. L = the level of the fight; to be called before the victory is kept, or with a level just beaten. */
function giftHad(cat,lang,L){if(!langCat(cat)||isAgain(cat,lang))return '';const w=[...new Set([...Object.keys(LANGS),...profLangs()])].filter(l=>l!==lang&&gotMon(cat,l,L));
 return w.length?`<p class="bonusline gifthad">${ico('chest')} <span>${tt('Cadeau de ce monstre : déjà gagné')}</span> <span class="bfl ok">${w.map(l=>LANGS[l].flag).join(' ')} ✓</span></p>`:''}
// how many monsters she has beaten in a subject, every language shown on its page together (not the count of its presents)
// JEU-75: the monsters really met and beaten (a child placed further does not count the skipped ones)
// LOC-22: only the languages the page shows, so the bravo matches the rows under it after a change of language
function beaten(cat){if(!langCat(cat))return gotN(cat);
 return catLangs(cat).reduce((t,l)=>t+gotN(cat,l),0)}
// PAR-38: until 4.143 a mistake of Lecture was kept without its language, only named at the end of its title when it was
// not French (« … · en-GB »)
function lectLang(x){return (/ · ([a-z]{2}-[A-Z]{2})$/.exec(x.th||'')||[])[1]||'fr-FR'}
// a line of the logs (tests, sessions, mistakes) belongs to a subject, in a language: the dictation counts as Orthographe
function isAct(x,c,l){const a=x.a==='dictee'?'orthographe':x.a;if(a!==c)return false;if(!l)return true;
 const g=x.lang||x.l||(x.a==='orthographe'?'fr-FR':x.a==='lecture'?lectLang(x):'');if(g)return g===l;return x.a==='dictee'&&!!x.th&&x.th===langTitle(l)}
// ---- the questions ----
function numSpec(n,l){return{n,l,s:0}}
function makeNum(sp){const n=sp.n,l=sp.l;if(!KEYS[l]||!Number.isFinite(n))return null;
 const th=numTheme(l),w=NumWords.say(n,l);return{type:th,kind:th,form:'num',id:'n'+n,n,lg:l,spec:{n,l},k:'n:'+l+':'+n,say:tt('Écrire {n} en lettres',{n}),a:w,cat:tt('Les nombres en lettres'),icon:'🔢',statKey:nKey(l),missKey:NMISS,missId:l+':'+n,missItem:{lang:l,n},catId:'orthographe'}}
// a Test at level L: about 3 numbers in 15, the rest on the themes (Mandarin: numbers only for now)
function buildOrthTest(L,lang,mon=L){const words=sQs('orthographe',lang).some(q=>q.lvl<=L),mix=testMix(),n=words?3:TEST_N,step=numStep(L,lang);
 // JEU-141: numbers and words share the same new and missed questions. Numbers are new only when this monster opens their step
 const nw=newLv('orthographe',mon,lang),grown=nw.length&&step>numStep(Math.min(...nw)-1,lang),due=missDue(NMISS,x=>x.lang===lang,99).length;
 const nMiss=words?Math.min(1,mix.miss,due):mix.miss,nNew=!grown?0:words?1:mix.fresh;
 const nums=dicteeNumbers(lang,step,n,false,{miss:nMiss,fresh:nw.length&&!grown?n:nNew});
 return shuffle((words?buildSciTest(L,'orthographe',lang,TEST_N-nums.length,mon,{miss:mix.miss-nMiss,fresh:mix.fresh-nNew}):[]).concat(nums.map(n=>makeNum(numSpec(n,lang)))))}
// one question of the placement fight, at level L
function orthProbe(L,lang,k){const p=k%3===2?[]:sQs('orthographe',lang).filter(x=>+x.lvl===L&&!sciExOnly(x));if(p.length)return makeSci(sspec(pick(p).id),'orthographe');
 const j=numStep(L,lang),[a,b]=nRange(j,lang);return makeNum(numSpec(rnd(j?nLad(lang)[j-1][1]+1:a,b),lang))}
// ---- the pages ----
function orthographe(b,c){const cat='orthographe',ls=catLangs(cat);
 if(b==='test'){if(c&&ls.includes(c))return orthTest(c);if(ls.length<2)return orthTest(ls[0]);
  header(QCM[cat].title(),'#'+cat);
  view().innerHTML=`<p class="sect">${tt('Choisis ta langue de combat')}</p><div class="list">${ls.map(l=>{const n=level(cat,l);
   return `<button class="item ex fight" data-go="#${cat}/test/${l}"><span class="mini">${monsterSVG(n,cat,l)}</span><span class="tx"><b>${langRow(cat,l)}</b><small>${classDone(cat,l)?'🎓 '+tt('{classe} terminé',{classe:CLASS_NAME(gradeNow())}):tt('Niveau {L} : {name}',{L:n+1,name:esc(monsterName(n,cat,l))})}${runGet(cat,l)?' · ⚔️ '+tt('combat à finir'):cdOf(cat,l)?' · 😴 '+tt('fait la sieste'):''}</small></span></button>`}).join('')}</div>${lgBonusLine('orthographe')}`;
  return view().querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>go(x.dataset.go))}
 if(b==='exercice'){if(c&&sThemes(cat).some(t=>t.id===c)){if(exOpen(cat,c))return orthExercise(c);c=orthLang(c)}return orthMenu(c&&ls.includes(c)?c:'')}
 catHome(cat)}
function orthTest(lang){const cat='orthographe',ls=catLangs(cat),L=fightAt(cat,lang);store.set('devoirs-local.orthlang',lang);header(QCM[cat].title(),ls.length<2?'#'+cat:'#'+cat+'/test');
 return testIntro(cat,lang,L,()=>runChoice({id:'test',title:'Test'},buildOrthTest(cL(cat,L,lang),lang,L),true,{cat,lang}),`<p class="heard">${langRow(cat,lang)}</p>${isHan(lang)?voiceWarning(lang):''}${lgBonusLine('orthographe')}`,
  r=>{const qs=runQs(r,sp=>makeSci(sp,cat));if(!qs){runClear(cat,lang);return orthTest(lang)}runChoice({id:'test',title:'Test'},qs,true,{cat,lang},r)})}
// the exercises of one language, a chip per language on top (like the Lecture)
function orthMenu(want){const cat='orthographe',ls=catLangs(cat),K='devoirs-local.orthlang';let lang=want||store.get(K,ls[0]);if(!ls.includes(lang))lang=ls[0];store.set(K,lang);
 exercisePage(cat,exItems(cat,lang),'#'+cat+'/exercice/');
 if(ls.length<2)return;const d=document.createElement('div');d.className='chips orthlangs';
 d.innerHTML=ls.map(l=>`<button class="chip" data-lang="${l}" aria-pressed="${l===lang}">${langRow(cat,l)}${cdOf(cat,l)?' 😴':''}</button>`).join('');
 view().prepend(d);icoify(d);
 d.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{store.set(K,b.dataset.lang);sfx('pop');orthMenu(b.dataset.lang)})}
function orthExercise(id){const cat='orthographe',lang=orthLang(id),T=sThemes(cat).find(t=>t.id===id);header(T.title,'#'+cat+'/exercice');store.set('devoirs-local.orthlang',lang);
 const step=sStep(id,cat);let qs;if(T.num)qs=dicteeNumbers(lang,step,10,true).map(n=>makeNum(numSpec(n,lang)));else qs=exerciseQs(id,cat,step);
 return whyCard(cat,id,T.title,()=>runChoice({id,title:T.title,step},qs,false,{cat,lang}))}
// ---- the first opening of this version: her dictation becomes part of Orthographe (devoirs.fusion = 1) ----
/* Nothing she won is taken back. The presents of the dictation she has are her first bonuses; the monsters beaten in English
   and Mandarin move over with their levels; in French the row goes on where Orthographe was. The bonuses already won do
   not count again: the next one comes with the next level beaten in every language. A nap or a Test left unfinished
   in the dictation is over (the monster is awake again). The automatic backup of a new version keeps the progress
   as it was before (BOOT_SNAP). */
// A device without any progress (a new browser before its first sync) waits: marking it fused there would send
// devoirs.fusion and an empty bonus to the other devices before her real progress is moved (seen 22/12, release thread).
function orthMigrate(){if(orthFused()||!hasProgress())return false;
 const sum=winsBefore('dictee'),had=ladderOf('dictee').slice(0,sum),ui=UIL==='en'?'en-GB':'fr-FR',o='orthographe',P=(c,l)=>store.get(placeKey(c,l),null);
 const oL=level(o),oP=P(o),all=['fr-FR','en-GB','zh-CN'];
 all.forEach(l=>{const dL=l==='fr-FR'?0:level('dictee',l),own=l===ui&&(oL>0||oP),fromO=own&&oL>=dL,L=Math.max(level(o,l),fromO?oL:dL),p=fromO?oP:l==='fr-FR'?null:P('dictee',l);
  if(L>0)store.set(lvlKey(o,l),L);if(p&&!P(o,l))store.set(placeKey(o,l),p);
  // how far each number exercise had gone (the same ranges, in the same order)
  const e=store.get(exKey('dictee',l),null);if(e!=null&&store.get(exKey(o,numTheme(l)),null)==null)store.set(exKey(o,numTheme(l)),e);
  runClear('dictee',l);if(store.get(cdKey('dictee',l),null))store.set(cdKey('dictee',l),null)});
 // a nap or a Test of Orthographe itself moves to its language
 const cd=store.get(cdKey(o),null);if(cd){store.set(cdKey(o,ui),cd);store.set(cdKey(o),null)}
 const run=store.get(runKey(o),null);if(run){try{const r=typeof run==='string'?JSON.parse(run):run;if(r&&Array.isArray(r.qs)){r.lang=ui;store.set(runKey(o,ui),JSON.stringify(r))}}catch(e){}runClear(o)}
 // the presents
 store.set('devoirs.bonus',Math.max(sum,+store.get('devoirs.bonus',0)||0));store.set('devoirs.fusion',1);
 const now=ladderOf('dictee').slice(0,sum);if(had.join()!==now.join())store.set('devoirs.got.dictee',had);
 // the parents' choice of subjects, and the challenge of the day
 const s=store.get('devoirs.subjects',null);if(Array.isArray(s)&&s.includes('dictee'))store.set('devoirs.subjects',SUBJECTS.filter(k=>s.includes(k)||k===o));
 const m=store.get('devoirs.mission',null);if(m&&Array.isArray(m.list)&&m.list.some(x=>x&&x.c==='dictee')){m.list=m.list.map(x=>x&&x.c==='dictee'?{...x,c:o}:x);store.set('devoirs.mission',m)}
 return true}
