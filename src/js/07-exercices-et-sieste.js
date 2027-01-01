
const lvlKey=(cat,lang)=>'devoirs.lvl.'+cat+(lang?'.'+lang:'');
/* Exercise levels: each exercise (a maths theme, a kind of geography question, the dictation in one language) has its
   own level. A good score (80 % or more) moves it up one step; a poor score keeps it where it is. It is never below
   what the Tests have reached. */
const exKey=(cat,id)=>'devoirs.ex.'+cat+'.'+id;
const exMastered=(cat,id,last)=>Math.floor(+store.get(exKey(cat,id),-1))>last;
function exStep(cat,id,fromTests,last){if(cdPending(cat,id))return Math.max(0,Math.min(last,fromTests));const v=Math.floor(+store.get(exKey(cat,id),-1));return Math.max(0,Math.min(last,Math.max(isFinite(v)?v:-1,fromTests)))}
// SON-21 (Glums 23/12): below 80 %, the message under the score gives a goal (« vise 6 bonnes réponses sur 7 »), never
// « On garde ce niveau », which sounded like a failure right under « Bravo ».
function lvlAim(n,top,done){const k=Math.ceil(n*.8-1e-9);
 return `<p class="lvlmove ${done?'up':'down'}">${done?tt('Exercice déjà maîtrisé : bonne révision !'):top?tt('Pour maîtriser cet exercice, vise {k} bonnes réponses sur {n} !',{k,n}):tt('Pour passer au niveau suivant, vise {k} bonnes réponses sur {n} !',{k,n})}</p>`}
/* CON-77 (Glums 23/12, « au moins 8 questions, fais-en une obligation »): an exercise never has fewer than EX_MIN
   questions. CON-197 (Glums 1/1/2027, « Les océans » asked about the school): and every question keeps the promise of the
   title. When its own questions run short at the child's level, the list is completed up to EX_MIN with those of the next
   levels of the SAME theme, the nearest first and never past her class (more), then, if the whole theme is still too short,
   with its first questions asked once more (redo: other wrong answers, other order). Never with another theme. The
   exercise's own questions come first. Checked before every version by tools/check-series.mjs. */
const EX_MIN=8,EX_N=10;
function exFill(qs,more,redo){if(!qs.length||qs.length>=EX_MIN)return qs;const out=uniqFill(qs,EX_MIN,more),n=out.length;
 for(let i=0;redo&&out.length<EX_MIN&&i<2*EX_MIN;i++){const q=redo(out[i%n]);if(q){q.bis=1;out.push(q)}}return out}
// the levels of the subject at which an exercise brings something new, one per step
function exLevels(cat,id){return cat==='maths'?(MSTEPS[id]||[[0]]).map(([l])=>l):cat==='geo'?kindLevels(id):sLevels(id,cat)}
// CON-77: the last step an exercise can reach is the last one of the child's class (CON-74: no CE1 question in CP). An
// exercise mastered there goes on by itself where it stopped the day a parent opens the next class.
function exLast(cat,id){const top=classTop(cat,cdSub(cat,id)||undefined);return Math.max(0,exLevels(cat,id).filter(l=>l<=top).length-1)}
// CON-77: an exercise shows once the Tests have opened its first level (maths and geography did it already), so never
// with questions above the child's level. One begun before this rule stays, unless it belongs to the next class.
function exOpen(cat,id){const lang=cdSub(cat,id)||undefined,first=exLevels(cat,id)[0];
 return first<=cL(cat,level(cat,lang),lang)||cdPending(cat,id)||first<=classTop(cat,lang)&&+store.get(exKey(cat,id),0)>0}
// After an exercise: the next step if the score was good, and the line to write under the card, if any.
// JEU-200: the level itself is shown by endCard (its card, its bar), from what exLevel leaves here: step = the level just
// done (from 0), last = the last one, up = one level more, top = just mastered, had = mastered before.
function exLevel(step,last,good,cur){window._exLv={step:cur>last?last:step,last,up:good&&step<last,top:good&&step>=last&&!(cur>last),had:cur>last}}
function exResult(cat,id,ok,n,step,last){const good=ok/n>=.8,help=cdHelp(cat,id),cd=cdAfter(cat,id,ok,n),cur=Math.floor(+store.get(exKey(cat,id),-1));window._exLv=null;
 // a cooldown exercise runs at the monster's level: it never lowers an exercise level she already has above it
 if(cd&&isFinite(cur)&&cur>step)return cd;
 exLevel(step,last,good,cur);
 if(good&&step<last){store.set(exKey(cat,id),step+1);return cd}
 // 4.42 (Glums): a good score at the last level masters the exercise; it is stored as last+1, which exStep caps
 // back to the last level, and the list moves it down to « Déjà maîtrisés ».
 if(good){if(cur>last)return cd+`<p class="lvlmove up">${tt('Exercice déjà maîtrisé : bonne révision !')}</p>`;store.set(exKey(cat,id),last+1);return cd}
 if(help)return cd; // JEU-89: she was helped to the end, no new goal under it
 // the monster still sleeps: its own goal (7 out of 10) is the only one on screen, two goals would confuse her
 return cd&&!window._cdOk?cd:cd+lvlAim(n,step>=last,cur>last)}
/* Cooldown (4.6): a monster that runs away falls asleep. To wake it she does the exercises of the themes she got
   wrong in that fight (3 at most, the most missed first; in dictation, that language), at the monster's level,
   with at least 7 right answers out of 10 (4.59, Glums; 6 before). Parents can wake it from the Espace parents.
   devoirs.cd.<cat>[.<lang>] = {L, d, ex:[{id, ok}]}; it only counts while the monster is still level L. */
const CD_MIN=.7,CD_MAX=3;
const cdKey=(cat,lang)=>'devoirs.cd.'+cat+(lang?'.'+lang:'');
const cdSub=(cat,id)=>cat==='orthographe'?orthLang(id):cat==='lecture'?String(id).split('|')[0]:'';
// an exercise that no longer opens (CON-63: « familles de mots » left the Lecture) counts as done: the monster never
// stays asleep on an exercise she cannot do
const cdGone=(cat,e)=>!e.ok&&(cat!=='lecture'||!!window.LECT)&&!cdRoute(cat,e.id);
function cdOf(cat,lang){const c=store.get(cdKey(cat,lang),null);return c&&c.L===level(cat,lang)&&Array.isArray(c.ex)&&c.ex.some(e=>!e.ok&&!cdGone(cat,e))?c:null}
// PAR-34 (Glums 22/12, FTUE redesign for new customers): the first defeat in a subject, on a profile made by the first
// launch, is followed by ONE short exercise (the notion she missed most), not up to CD_MAX: a small training, then the
// rematch. Each subject once (its first lost Test, counted in devoirs.tests, where this defeat is already written).
function cdMax(b){const f=store.get('devoirs.ftue',null);if(!f||!f.place)return CD_MAX;
 const lost=store.get(TKEY,[]).filter(t=>isAct(t,b.cat,b.lang)&&!t.win&&!t.bk).length,dn=(store.get(placeKey(b.cat,b.lang),null)||{}).dn||0;return lost-dn<=1?1:CD_MAX} // CON-147: a defeat that only led to an easier monster is not counted
// JEU-89 (Glums 27/12, « Aide, puis réveil assuré »): the same exercise failed twice (e.n), the third try is done with her:
// its first question is shown solved, each mistake is explained then answered again, and the monster wakes up at the
// end whatever the score. She trains every time, and never stays stuck on a nap.
const CD_HELP=2;
function cdHelp(cat,id){const c=cdOf(cat,cdSub(cat,id));return !!c&&c.ex.some(e=>e.id===id&&!e.ok&&(e.n||0)>=CD_HELP)}
/* The state of such a guided exercise, shared by the three screens that ask questions (maths, choices, Lecture).
   demo: the first question is being shown, she only watches; it comes back at the end of the list for her to answer.
   pend: a first mistake was just explained, « À toi ! » asks the question again; again: she is answering it again (no score). */
const guided=on=>({on:!!on,demo:!!on,pend:false,again:false});
const guideTop=G=>G.demo?`<div class="again lnear">${tt('Regarde et écoute.')}</div>`:G.again?`<div class="again lnear">${tt('À toi !')}</div>`:'';
const guideTell=t=>UIL==='zh'||voxHas(t,UI_VOICE)?speak(t,UI_VOICE,.9):Promise.resolve();
// the example: the question is read, then its answer appears under it with the reason, read too; « À toi ! » starts
function guideDemo(cat,o){const box=$('fb'),here=()=>!!box&&document.body.contains(box),wait=t=>new Promise(r=>setTimeout(r,t));
 [...view().children].forEach(x=>{if(x!==box)x.style.pointerEvents='none'}); // she watches: nothing to touch but « À toi ! »
 const show=()=>{if(!here()||$('nx'))return;if(o.mark)o.mark();
  box.innerHTML=`<div class="corr">${o.corr}</div><button class="btn main big" id="nx">${tt('À toi !')}</button>`;
  if(o.fix)fixWait($('nx'),()=>Promise.resolve(o.fix())); // maths: the answer and its rule (SON-41), nothing while they are not recorded
 $('nx').onclick=()=>{hush();o.start()};fixCard(cat);if(o.after)o.after()};
 (async()=>{await wait(300);if(!here())return;await guideTell(tt('Regarde et écoute.'));if(!here())return;await wait(250);if(here()&&o.ask)await o.ask();await wait(o.ask?300:1200);show()})().catch(show);setTimeout(show,45000)}
function cdPending(cat,id){const c=cdOf(cat,cdSub(cat,id));return !!c&&c.ex.some(e=>e.id===id&&!e.ok)}
function cdStart(b){const cnt={},seen=[];(b.wrong||[]).forEach(id=>{if(!(id in cnt))seen.push(id);cnt[id]=(cnt[id]||0)+1});
 const rk=id=>b.cat==='lecture'?heardFirst(id.split('|')[1],b.L):0; // CON-144
 const ids=seen.filter(id=>cdRoute(b.cat,id)).sort((x,y)=>rk(x)-rk(y)||cnt[y]-cnt[x]).slice(0,cdMax(b));if(!ids.length)return null;
 const c={L:b.L,d:today(),ex:ids.map(id=>({id,ok:false}))};store.set(cdKey(b.cat,b.lang),c);return c}
// where an exercise of the cooldown list opens, and how it is called
function cdRoute(cat,id){if(cat==='maths'){const e=exList().find(x=>x.type===id);return e?'#maths/exercice/'+encodeURIComponent(e.id):''}
 if(cat==='geo')return GKIND[id]?'#geo/exercice/'+id:'';if(QCM_CATS.includes(cat))return sThemes(cat).some(t=>t.id===id)?'#'+cat+'/exercice/'+encodeURIComponent(id):'';
 if(cat==='lecture'){const [l,e]=String(id).split('|');return window.LECT&&LECT.has(l,e)?'#lecture/exercice/'+encodeURIComponent(id):''}return ''}
function cdLabel(cat,id){if(cat==='maths'){const e=exList().find(x=>x.type===id);return[MICON[id]||'➕',e?e.title:id]}
 if(cat==='geo')return[GKIND[id][1],GKIND[id][0]];if(QCM_CATS.includes(cat)){const t=sThemes(cat).find(x=>x.id===id)||{};return[t.icon||CATS[cat].icon,t.title||id]}
 if(cat==='lecture'){const [l,e]=String(id).split('|');return window.LECT?LECT.exLabel(l,e):['📖',e]}
 return[LANGS[id].flag,langTitle(id)]}
function cdList(cat,c){return `<div class="list cdlist">${c.ex.map(e=>{const [ic,t]=cdLabel(cat,e.id);
  const ok=e.ok||cdGone(cat,e);return `<button class="item ex${ok?' cdok':''}" data-go="${cdRoute(cat,e.id)}"><span class="ic">${ok?'✅':ic}</span><span class="tx"><b>${esc(t)}</b><small>${ok?tt('Réussi !'):(e.n||0)>=CD_HELP?tt('Cette fois, on t’aide !'):tt('À faire : 7 bonnes réponses sur 10')}</small></span></button>`}).join('')}</div>`}
// after an exercise: one more done for the sleeping monster, or not yet
function cdAfter(cat,id,ok,n){if(!cdPending(cat,id))return '';const sub=cdSub(cat,id),c=cdOf(cat,sub),help=cdHelp(cat,id);
 track('exercice_reveil',{c:cat,l:sub,ok,q:n,r:ok/n>=CD_MIN,aide:help?1:0}); // TEC-56: an exercise done to wake a sleeping monster
 if(ok/n<CD_MIN&&!help){let k=0;c.ex.forEach(e=>{if(e.id===id)k=e.n=(e.n||0)+1});store.set(cdKey(cat,sub),c);
  if(k>=CD_HELP)return `<p class="lvlmove">😴 ${tt('Le monstre dort encore. Recommence : cette fois, on t’aide !')}</p>`;
  return `<p class="lvlmove down">😴 ${ok/n>=.5?tt('Le monstre dort encore : il faut au moins 7 bonnes réponses sur 10. Tu y es presque !'):tt('Le monstre dort encore : il faut au moins 7 bonnes réponses sur 10. Refais l’exercice, tu vas y arriver !')}</p>`}
 window._cdOk=true; // SON-21: endCard plays the success sound, even below 80 %
 c.ex.forEach(e=>{if(e.id===id)e.ok=true});store.set(cdKey(cat,sub),c);const left=c.ex.filter(e=>!e.ok).length;
 // JEU-133: nothing is written here, endCard draws the button that wakes it (the space keeps « something to say » true)
 if(!left){window._cdWake={cat,sub,L:c.L};return ' '}
 return `<p class="lvlmove up">✅ ${pl(left,tt('Bravo ! Encore {n} exercice pour réveiller le monstre.',{n:left}),tt('Bravo ! Encore {n} exercices pour réveiller le monstre.',{n:left}))}</p>`}
// Backlog JEU-14 (Glums 2026-12-21): her exercises woke the monster, and she must feel it. Full screen, one thing after
// the other: it snores, an alarm clock rings and shakes, flash, the monster jumps up awake (« ! »), confetti, then
// « Réveillé ! {name} t'attend pour le combat ! » and the voice; « Le combattre » goes to the Test, « Plus tard » stays.
// JEU-133 (Glums 26/12): it no longer opens by itself, half a second after the end page of the exercise. That page keeps
// the stars and has one big button, the sleeping monster and « Réveiller le monstre »: the child starts the scene. Then the
// same button, the monster awake, says « Le combattre ». The monster is already awake in the data: leaving loses nothing.
function wakeBtn(w,awake){return `<button class="btn main big vicnext wakego${awake?' on':''}" id="wakego"><span class="wkpic" aria-hidden="true"><span class="monster${awake?'':' sleep'}">${(awake?String:asleep)(monsterSVG(w.L,w.cat,w.sub))}</span>${awake?'':'<span class="zzz"><i>z</i><i>z</i><i>Z</i></span>'}</span><b>${awake?tt('Le combattre'):tt('Réveiller le monstre')}</b></button>`}
function wakeWire(w){const b=$('wakego');if(!b)return;b.onclick=()=>{if($('wakervl'))return;hush();sfx('pop');wakeReveal(w.cat,w.sub,w.L);
 b.outerHTML=wakeBtn(w,true);$('wakego').onclick=()=>{hush();go('#'+w.cat+'/test'+(w.sub?'/'+w.sub:''))}}}
function wakeReveal(cat,lang,L){const n=monsterName(L,cat,lang),old=$('wakervl');if(old)old.remove();track('reveil',{c:cat,l:lang,n:L});
 const el=document.createElement('div');el.id='wakervl';el.className='reveal wakervl';el.style.setProperty('--c','1.3s');el.setAttribute('role','dialog');el.setAttribute('aria-label',tt('Le monstre est réveillé !'));
 el.innerHTML=`<div class="rays"></div><div class="flash"></div>
  <div class="stage"><span class="wkclock" aria-hidden="true">⏰</span><div class="wkmon"><div class="monster sleep" style="--s:${monScale(L)}">${asleep(monsterSVG(L,cat,lang))}</div><span class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span><span class="wkbang" aria-hidden="true">!</span></div></div>
  <div class="rtext"><div class="rtitle">${tt('Réveillé !')}</div><div class="rname">${tt("{name} t'attend pour le combat !",{name:esc(n)})}</div></div>
  <div class="confetti">${Array.from({length:24},(_,i)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1-.3).toFixed(2)};--r:${Math.round(Math.random()*720)}deg;--d:${(1.7+i%5*.06).toFixed(2)}s;background:${['#F5C542','#F472B6','#60A5FA','#34D399','#F97316'][i%5]}"></i>`).join('')}</div>
  <div class="rbtns"><button class="btn main big" id="wkgo">⚔️ ${tt('Le combattre')}</button><button class="btn big" id="wkno">${tt('Plus tard')}</button></div>`;
 document.body.appendChild(el);const at=(t,f)=>setTimeout(()=>{if(el.isConnected)f()},t*1000);
 [.6,.75,.9,1.05].forEach(t=>at(t,()=>sfx('tick')));at(1.1,()=>sfx('bell'));
 at(1.3,()=>{el.classList.add('awake');const m=el.querySelector('.monster');if(m)m.classList.remove('sleep');sfx('pop')});at(1.5,()=>sfx('fanfare'));
 at(2.9,()=>gSpeak(tt('Le monstre est réveillé ! Tu peux le combattre.')));
 const close=()=>{hush();el.classList.add('out');el.removeAttribute('id');setTimeout(()=>el.remove(),300)};
 $('wkgo').onclick=()=>{hush();$('wkgo').disabled=true;go('#'+cat+'/test'+(lang?'/'+lang:''));setTimeout(()=>{el.classList.add('out');el.removeAttribute('id');setTimeout(()=>el.remove(),300)},80)};$('wkno').onclick=()=>close()}
// SON-25: said by Gribouille, without the monster's name (it is written above): two clips instead of one per monster
function napSay(n){return n>1?tt('Ce monstre fait la sieste. Pour le réveiller, réussis ces exercices.'):tt('Ce monstre fait la sieste. Pour le réveiller, réussis cet exercice.')}
// The Test page while the monster sleeps: the monster with its Zzz, and the exercises that wake it.
function cdScreen(cat,lang,L,c){const n=monsterName(L,cat,lang);
 view().innerHTML=`<div class="intro cdwait"><div class="sleepmon"><div class="monster sleep" style="--s:${monScale(L)}">${asleep(monsterSVG(L,cat,lang))}</div><span class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span></div>
  <h2>${tt('{name} fait la sieste',{name:esc(n)})}</h2><p>${c.ex.length>1?tt('Pour le réveiller et le combattre, réussis ces exercices :'):tt('Pour le réveiller et le combattre, réussis cet exercice :')}</p>${cdList(cat,c)}</div>`;
 view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 setTimeout(()=>gSpeak(napSay(c.ex.length)),300)}
// every sleeping monster, for the parents
function cdAll(){const l=[];Object.keys(CATS).filter(isShown).forEach(cat=>catLangs(cat).forEach(lang=>{const c=cdOf(cat,lang);if(c)l.push({cat,lang,c})}));return l}
const level=(cat,lang)=>Math.max(0,Math.floor(+store.get(lvlKey(cat,lang),0)||0));
