
/* The fight: a Test is a monster. Each right answer takes some of its life; at 0 it is beaten and the next level opens.
   If it still stands after the last question, it runs away and comes back next time. A wrong answer costs her nothing. */
const hitsToWin=L=>L<2?10:12;
/* Glums' rule (4.20): a Test or an exercise never asks the same question twice. Each list is filled with distinct
   questions only (qKey); when a level has fewer distinct questions than TEST_N, the Test is shorter and the right
   answers needed shrink in proportion (battleFit), so the monster can still be beaten. */
const qKey=q=>q?(q.type||q.kind||'')+':'+q.k:'';
function uniqFill(first,N,more,tries=400){const out=[],seen=new Set();const add=q=>{if(!q||out.length>=N)return;const k=qKey(q);if(seen.has(k))return;seen.add(k);out.push(q)};
 first.forEach(add);let g=0;while(out.length<N&&g++<tries)add(more());return out}
// JEU-141 (Glums 26/12, « lisser les questions afin de ne pas avoir ce mur »): 12 right answers out of 15 stay the rule, what
// changes is how many questions are hard. The first six fights: 3 questions on what the monster brings, the others on what she
// has already beaten; then 4 new ones and 2 at most that she missed before. Every subject builds its Test with this share.
const testMix=()=>store.get(TKEY,[]).length<6?{fresh:3,miss:0}:{fresh:4,miss:2};
// PAR-31 (Glums 22/12, FTUE redesign for new customers): the first 3 Tests of a profile made by the first launch are
// shorter and kinder: 8 questions, 5 right answers beat the monster (3 mistakes allowed instead of 3 to 5 out of 15).
// Never for Chloé (no devoirs.ftue.place), never in the placement fight (it has its own length). battle.soft marks it.
const SOFT_N=8,SOFT_HITS=5;
function softN(){if(!battle||battle.trial)return 0;return softAhead()}
// JEU-76: the same rule before the fight, so the Test page announces the soft count (8 questions, 5 right answers)
function softAhead(){const f=store.get('devoirs.ftue',null);if(!f||!f.place)return 0;return store.get(TKEY,[]).length<3?SOFT_N:0}
function softCut(qs){const s=softN();if(!s||qs.length<=s)return qs;battle.soft=1;track('combat_doux',{n:store.get(TKEY,[]).length+1});return softPick(qs,s)}
// JEU-80: in those first fights the same kind of question comes 2 or 3 times in a row, so a new rule is not met at every
// question: the kinds with the most questions first, 3 at most each, then whatever is left, still kind by kind.
// CON-144: against the first three monsters of Lecture, what she hears comes before what she reads
const heardFirst=(id,L)=>L<3?({ecoute:0,sons:1}[id]??2):0;
function softPick(qs,s){const rk=g=>g[0].type==='lect'&&battle?heardFirst(g[0].id,battle.L):0;const ty=q=>String(q&&(q.type==='lect'?q.id:q.th||q.type||q.kind||q.id)||'') /* Lecture: type is 'lect' for all, id = the exercise */,G=new Map();
 qs.forEach(q=>{const k=ty(q);if(!G.has(k))G.set(k,[]);G.get(k).push(q)});
 const gs=[...G.values()].sort((a,b)=>rk(a)-rk(b)||Math.min(b.length,3)-Math.min(a.length,3)),out=[];
 for(const g of gs){if(out.length>=s)break;if(g.length>1)out.push(...g.slice(0,Math.min(3,s-out.length)))}
 for(const g of gs)for(const q of g)if(out.length<s&&!out.includes(q))out.push(q);return out}
function battleFit(n){if(battle&&battle.trial)return;if(battle&&battle.soft){const h=Math.max(1,Math.min(battle.hits,SOFT_HITS,n));battle.hits=h;battle.max=battle.hp=h*battle.dmg;hpPaint();return}
 if(!battle||n>=TEST_N)return;const h=Math.max(1,Math.min(battle.hits,Math.ceil(n*battle.hits/TEST_N)));battle.hits=h;battle.max=battle.hp=h*battle.dmg;hpPaint()}
// JEU-81 (from the ChatGPT test): a CP child cannot read « 25 / 25 » life points; the monster's life is a row of pictures,
// one per right answer still needed. The same row before (Test page), during, on resume and after a loss.
// JEU-189 (Glums 31/12, « A. Des cœurs »): the boxes started empty and filled up, as if the monster had no life left; now
// they are hearts, all full at the start (class on), and each right answer makes one fall (hit: the last one lost falls),
// from the right; the last one beats. A gap in the middle of more than 6 makes them easier to count.
const HEART='M12 21C5.5 16 2 12.6 2 8.4 2 5.2 4.4 3 7.2 3c2 0 3.8 1.1 4.8 2.9C13 4.1 14.8 3 16.8 3 19.6 3 22 5.2 22 8.4c0 4.2-3.5 7.6-10 12.6z';
const heartSVG=on=>on?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART}" fill="#E5484D"/><path d="M12 21C18.5 16 22 12.6 22 8.4c0-1.9-.8-3.5-2.1-4.4.6 5.5-3.4 10.6-11.3 14.2z" fill="#B92F3C"/><path d="${HEART}" fill="none" stroke="#2B1E3F" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="7" cy="7.6" rx="2.1" ry="1.5" transform="rotate(-35 7 7.6)" fill="#fff"/></svg>`
 :`<svg viewBox="0 0 24 24" aria-hidden="true"><path class="hpno" d="${HEART}"/></svg>`;
function hpBoxes(hits,done,hit){if(!(hits>0&&hits<=30))return '';done=Math.max(0,Math.min(hits,done|0));const left=hits-done;
 return `<span class="hpbx${left===1?' last':''}" role="img" aria-label="${esc(pl(done,tt('{d} bonne réponse sur {h}',{d:done,h:hits}),tt('{d} bonnes réponses sur {h}',{d:done,h:hits})))}">${Array.from({length:hits},(_,k)=>`<i class="${k<left?'on':''}">${heartSVG(k<left)}${hit&&k>=left&&k<left+hit?`<em>${heartSVG(1)}</em>`:''}</i>`).join('')}</span>`}
// near the end the monster sweats: 3 hearts left out of 12, 2 out of the 5 of the first fights. Drawn inside its own picture, so
// the drop follows the size of a small monster. Not the grand boss, which has its own scene, nor Pépin, already drawn with one.
function hpSweat(){const m=$('mon'),g=m&&m.querySelector('svg.mon');if(!g||!battle||battle.trial||battle.tuto||m.classList.contains('boss')||battle.hits-hpDone(battle)>Math.ceil(battle.hits/4)||g.querySelector('.sweat'))return;
 g.insertAdjacentHTML('beforeend','<g transform="translate(130 0) rotate(14) scale(1.2)"><g class="sweat"><path d="M12 2.5c4 5.6 6.5 9 6.5 12.3a6.5 6.5 0 0 1-13 0C5.5 11.5 8 8.1 12 2.5z" fill="#7CCBFA" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M14.5 6.2c2.5 3.7 4 6.2 4 8.6a6.5 6.5 0 0 1-9.8 5.6c5-.8 7.6-5 5.8-14.2z" fill="#3FA0E8"/><path d="M12 2.5c4 5.6 6.5 9 6.5 12.3a6.5 6.5 0 0 1-13 0C5.5 11.5 8 8.1 12 2.5z" fill="none" stroke="#2B1E3F" stroke-width="2.2" stroke-linejoin="round"/><path d="M8.6 14.3c.1 1.5.8 2.5 1.9 3.1" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/></g></g>')}
// JEU-112: a saved run has no dmg, only its life and its number of boxes; without the second rule a resumed fight said 0
const hpDone=b=>!b?0:b.hp<=0&&b.max>0?b.hits:b.dmg?Math.round((b.max-b.hp)/b.dmg):b.max>0?Math.round((b.hits||0)*(b.max-b.hp)/b.max):0;
function hpPaint(hit){const t=$('hptxt');if(battle&&battle.trial)return trialBar();if(t&&battle)t.innerHTML=hpBoxes(battle.hits,hpDone(battle),hit);hpSweat();bossFeel()}
let battle=null;
/* JEU-154 (Glums 26/12): the grand boss of the class reacts. Half of its hearts gone, its crown flies off for good; two hearts
   from the end, it sways and sees stars. A fight resumed finds it as it was left, without playing the scene again. */
const BOSS_END=2;
function bossFeel(){const m=$('mon');if(!m||!battle||!m.classList.contains('boss'))return;const n=hpDone(battle),live=m.classList.contains('hit');
 if(n*2>=battle.hits&&!m.classList.contains('bare')){m.classList.add('bare');if(live){m.classList.add('fly');setTimeout(()=>sfx('swish'),250)}}
 if(battle.hits-n<=BOSS_END&&!m.classList.contains('dizzy')){m.classList.add('dizzy');m.insertAdjacentHTML('beforeend',`<svg class="bstars" viewBox="0 0 100 40" aria-hidden="true">${[[14,24],[38,8],[64,10],[86,26]].map(([x,y],i)=>`<g style="--i:${i}"><polygon transform="translate(${x} ${y})" points="0.0,-10.0 2.8,-3.9 9.5,-3.1 4.6,1.5 5.9,8.1 0.0,4.8 -5.9,8.1 -4.6,1.5 -9.5,-3.1 -2.8,-3.9" fill="#FFD23F" stroke="#2B1E3F" stroke-width="1.6" stroke-linejoin="round"/></g>`).join('')}</svg>`)}}
// its throne room, behind the fight and behind the page that announces it
const bossRoom=(cat,L)=>{const u=window.NL&&NL.bossDecor?NL.bossDecor(L,cat):'';return u?` style="--room:url('${u}')"`:''};
// The arena sits above the questions for the whole test (outside #view, which each question redraws).
function arenaStart(cat,L,lang,foe){$('arenahost').innerHTML=arenaHTML(cat,L,lang,foe);document.body.classList.add('battle');FX2.charge(fxCur())}
function arenaStop(){const h=$('arenahost');if(h)h.innerHTML='';document.body.classList.remove('battle')}
// Before a Test: the monster to beat, and a button to start.
/* A Test cannot be reset by leaving it (4.34, Glums found the loophole): from the first question, the Test is saved
   after every answer in devoirs.run.<cat>[.<lang>] (synced like the rest): its questions as recipes, the answers given,
   the monster's life. Leaving (back button, home, closing the app) keeps it; the Test page then only offers to resume
   it, same questions, same mistakes, on any device. A new Test of that category starts only once it is finished.
   The value is a JSON string, so a sync merge never mixes two runs. p = how many times she came back to it. */
let backFight=null; // JEU-86: the skipped monster she went back to, {cat, lang, L} (49-monstres-sautes.js); its fight is saved apart
const runKey=(cat,lang)=>'devoirs.run.'+cat+(lang?'.'+lang:'')+(isBack(cat,lang)?(backFight.re?'.r':'.s')+backFight.L:'');
function runGet(cat,lang){let r=null;try{const v=store.get(runKey(cat,lang),null);r=typeof v==='string'?JSON.parse(v):v}catch(e){}
 if(!(r&&r.L===fightAt(cat,lang)&&Array.isArray(r.qs)&&r.qs.length&&r.i>=0))return null;
 const why=runStale(r,cat,lang);if(why){runClear(cat,lang);track('test_perime',{c:cat,l:lang||'',n:r.L,why,run:runId(r)});return null}return r}
/* TEC-57 (26/12, after Capitaine Compas: a fight lost, the monster asleep, then the same fight came back to « resume »
   with no way to win it). The cause was a stale copy from the sync (TEC-46, fixed in 4.155); this is the second lock:
   a saved fight is never resumed when its result is already written (a finished Test of that subject, language and
   monster, ended after this fight began), or when that monster is asleep (no Test starts during a nap, so the saved
   fight is from before it). It is then thrown away, and the Test page shows what is true now. */
function runStale(r,cat,lang){const t0=+r.t||0;if(uiOther(r))return 'langue';
 if(store.get(TKEY,[]).some(x=>x&&x.lvl===r.L&&isAct(x,cat,lang)&&(x.u||'')===PROG_X.slice(2)&&parseInt(String(x.id||'').slice(1),36)>=t0))return 'fini';
 return !isBack(cat,lang)&&cdOf(cat,lang)?'sieste':''}
/* LOC-18 (31/12/2026): a fight saved while the app was in another language holds that country's questions (« the ocean
   that touches France » in the English app). Maths, science, geography and history follow the app's language, so such a
   fight is thrown away and a new one starts: the monsters already beaten and the levels stay as they are. Lecture and
   Orthographe keep their language in the key (devoirs.run.lecture.fr-FR) and are never concerned. A fight saved before
   4.177 has no ui: it is kept, as before. */
function uiOther(r){return !!(r&&!r.lang&&r.ui&&r.ui!==UIL)}
// TEC-56: one id per fight (its start time), so its start, its answers, its resumes and its end can be linked in the journal
const runId=r=>r&&+r.t?(+r.t).toString(36):'';
let runNext=0; // the time of the last « Combattre ! »: the fight that opens right after takes it as its id
function testGo(cat,lang,L){runNext=Date.now();track('test_debut',{c:cat,l:lang,n:L,run:runNext.toString(36)})}
function runSave(r){if(r)store.set((r.trial?trunKey:runKey)(r.cat,r.lang),JSON.stringify(r))}
/* JEU-110 (Glums 26/12): the starting fight of a subject (trial, 21-premier-lancement.js) is saved the same way, under
   its own key devoirs.trun.<cat>[.<lang>]: its questions, the answers given (trial.log, for the placement) and where
   she was. Closing the app at the sixth question no longer starts it again at the first. A redo opened by a parent
   (PAR-40) is not saved: left before the end, nothing changes. */
const trunKey=(cat,lang)=>'devoirs.trun.'+cat+(lang?'.'+lang:'');
function trunGet(cat,lang){let r=null;try{const v=store.get(trunKey(cat,lang),null);r=typeof v==='string'?JSON.parse(v):v}catch(e){}
 if(r&&uiOther(r)){trunClear(cat,lang);return null}
 return r&&r.trial&&Array.isArray(r.qs)&&r.qs.length&&r.i>0&&r.i<r.qs.length&&Array.isArray(r.log)&&Array.isArray(r.levels)?r:null}
function trunClear(cat,lang){try{LS.removeItem(pk(trunKey(cat,lang)))}catch(e){}}
function runClear(cat,lang){try{LS.removeItem(pk(runKey(cat,lang)))}catch(e){}}
// A new run, or the saved one resumed: the arena gets back the monster's life and the themes missed (for the cooldown).
function runOpen(run,cat,lang,qs){if(!battle||battle.trial&&battle.trial.redo)return null;
 if(battle.trial){if(run){battle.trial.log=run.log.slice();battle.run=run;return run}
  const r={v:1,trial:1,cat,lang:lang||'',ui:UIL,levels:battle.trial.levels,d:today(),t:Date.now(),qs,i:0,res:'',ok:0,secs:0,log:[]};battle.run=r;runSave(r);return r}
 if(run){Object.assign(battle,{hits:run.hits,max:run.max,hp:run.hp,wrong:(run.wrong||[]).slice(),dead:run.hp<=0});battle.run=run;
  const b=$('hpbar');hpPaint();if(b)b.style.width=(100*battle.hp/battle.max)+'%';if(battle.dead&&$('mon'))$('mon').classList.add('ko');return run}
 const r={v:1,cat,lang:lang||'',ui:UIL,L:battle.L,d:today(),t:runNext&&Date.now()-runNext<120e3?runNext:Date.now(),qs,i:0,res:'',ok:0,secs:0,p:0};runNext=0;battle.run=r;runTick(r,0,0,'');return r}
// after each answer: i questions done, ok right, res '1'/'0' per answer, and the monster as it is now
function runTick(r,i,ok,res,secs,extra){if(!r||!battle)return;if(r.trial){Object.assign(r,{i,ok,res,secs:Math.round(secs||0),log:battle.trial.log.slice()});return runSave(r)}Object.assign(r,{i,ok,res,secs:Math.round(secs||0),hp:battle.hp,hits:battle.hits,max:battle.max,wrong:battle.wrong||[]},extra||{});runSave(r)}
// every Test left before the end, for the parents (PAR-39: opened then left without an answer = not left)
function runAll(){const l=[];Object.keys(CATS).filter(isShown).forEach(cat=>catLangs(cat).forEach(lang=>{const r=runGet(cat,lang);if(r&&r.i>0)l.push({cat,lang,r})}));return l}
// rebuild the saved questions from their recipes; null if one can no longer be made (content changed): a new Test then
function runQs(r,make,holes){const qs=r.qs.map(sp=>{const q=make(sp);if(q&&sp.r)q.recycled=sp.r;return q});return holes||qs.every(Boolean)?qs:null} // holes: the caller fills the questions that cannot be rebuilt (Lecture)
const bossSay=k=>tt('Attention, voici le grand boss du {classe} ! Bats-le pour gagner ton diplôme.',{classe:CLASS_NAME(k)});
/* SON-25 (Glums 26/12: « est-ce que la voix de Gribouille est la même dans toute l'application »; his choice on the card:
   « Toute l'aventure »): Gribouille tells the adventure (presents, mini-games, diplomas, boss, naps, resumed fight), the
   narrator makes her work (questions, answers, corrections, instructions). Every sentence of the adventure that is
   not already in guideSayAll, for gribSayAll. */
function adventureSayAll(){const K=['CP','CE1','CE2','Reception','Year 1','Year 2'];
 return[...giftSayAll(),...miniSayAll(),...diplomaSayAll(),...K.map(bossSay),napSay(2),napSay(1),tt('Le monstre est réveillé ! Tu peux le combattre.'),tt("Ton combat n'est pas fini. On le reprend !")]}
// what every victory brings, as gearReveal says it, for a girl and for a boy (names in the masculine, T-shirt and shorts),
// and the familiars of the first egg. Grammaire is in the French app only (CON-71).
function giftSayAll(){const out=PET_BONUS.flatMap(p=>[tt('Un nouveau familier : {n} !',{n:p.name}),tt('{n} !',{n:p.grown})]);
 for(const c of Object.keys(CATS)){if(c==='grammaire'&&UIL!=='fr')continue;for(let v=1;v<=ladderOf(c).length;v++){const r=rewardOf(c,v,ladderOf(c)[v-1]);if(!r)continue;
  if(r.kind==='item'){const n=EQUIP[c][r.j][0];[n,MASC[n]||n].forEach(x=>out.push(tt('Nouvel accessoire : {n} !',{n:tc(x)})))}
  else if(r.kind==='robe')out.push(tt('Nouvelle robe : {n} !',{n:tc(ROBES[c][r.j][0])}),tt('Nouvel ensemble : {n} !',{n:ENSEMBLES[c][r.j]}));
  else out.push(r.say)}}
 return out}
const runSpec=q=>Object.assign({},q.spec,q.recycled?{r:q.recycled}:{});
function testIntro(cat,lang,L,start,extra,resume){arenaStop();battle=null;if(placeNeeded(cat,lang))return trialIntro(cat,lang);
 const bk=isBack(cat,lang);if(!bk&&classDone(cat,lang))return classEnd(cat,lang); // JEU-60: no monster after the last one of her class
 const run=resume?runGet(cat,lang):null;if(run)return runIntro(cat,lang,L,run,resume,extra);
 const cd=bk?null:cdOf(cat,lang);if(cd)return cdScreen(cat,lang,L,cd);
 if(cat==='lecture'&&readFirst(lang))return trialScreen(trialSay(cat,lang),()=>{arenaStart(cat,L,lang);testGo(cat,lang,L);start()}); // PAR-72
 const boss=bossClass(cat,lang,L),re=isAgain(cat,lang); // 4.105 (JEU-04): the last monster of a class is its grand boss, same Test, bigger entrance
 view().innerHTML=`<div class="intro${boss?' bossin':''}">${boss?`<p class="bossban">👑 ${tt('Le grand boss du {classe} !',{classe:CLASS_NAME(boss)})}</p>`:''}<div class="duel${boss&&bossRoom(cat,L)?' room':''}"${boss?bossRoom(cat,L):''}><div class="mascot m-wave">${avatarSVG('')}</div><span class="vs">VS</span><div class="monster idle${boss?' boss':''}" style="--s:${monScale(L)}">${monsterSVG(L,cat,lang)}</div></div>
  <h2>${tt('Niveau {L} : {name}',{L:L+1,name:esc(monsterName(L,cat,lang))})}</h2>${boss&&!re?`<p class="heard">📜 ${tt('Bats-le pour gagner ton diplôme du {classe} !',{classe:CLASS_NAME(boss)})}</p>`:''}<div class="hp introhp"><span>${hpBoxes(softAhead()?Math.min(hitsToWin(L),SOFT_HITS):hitsToWin(L),0)}</span></div>${nextGift(cat,lang)||giftHad(cat,lang,L)}${L>=levelsOf(cat,lang)?`<p class="heard">🏆 ${tt('Tu as appris tout le programme ! Ce combat est une révision, et il débloque toujours une récompense.')}</p>`:!bk&&capped(cat,lang)?`<p class="heard">🔁 ${tt('Révision du {classe} : ce monstre pose les questions que tu as déjà apprises, et il débloque toujours une récompense.',{classe:CLASS_NAME(gradeNow())})}</p>`:''}${extra||''}
  <div class="row"><button class="btn main big" id="fight">⚔️ ${tt('Combattre !')}</button></div></div>`;
 if(boss){sfx('bigfanfare');setTimeout(()=>{if($('fight')&&!re)gSpeak(bossSay(boss))},700)}
 $('fight').onclick=()=>{arenaStart(cat,L,lang);testGo(cat,lang,L);start()}}
// JEU-84 (from the ChatGPT test): the Test page says what kind of present a victory brings, never which one (the surprise
// stays). The same row as the end of the fight; nothing for a monster she has already beaten (JEU-148).
function nextGift(cat,lang){const v=rowNext(cat,lang),r=v?rewardOf(cat,v):null;if(!r)return '';
 const K={item:tt('un accessoire'),shoes:tt('des chaussures'),robe:shortsOn()?tt('un ensemble'):tt('une robe'),pet:tt('un familier'),grow:tt('ton familier grandit'),
  theme:tt('un thème'),mini:r.j?tt('de nouveaux niveaux de mini-jeu'):tt('un mini-jeu'),decor:tt('un décor'),sticker:tt('un sticker'),fx:tt('un effet de combat')}[r.kind];
 return K?`<p class="nextgift">${ico('chest')}<span>${tt('À gagner : {what}',{what:K})}</span></p>`:''}
// JEU-60, JEU-143 (Glums 26/12: « Diplôme et vrais monstres »): the Test page once every monster of her class is beaten in that
// subject (or language): her diploma, and a family picture in the boss's room, her in the middle, with every monster she has
// really beaten (gotLevels). No promise of monsters to come; the sentence is the diploma's, already recorded. Then the exercises
// and the game. Without a diploma (won before 4.105, or started past the boss) the picture is alone.
function classPhoto(cat,lang){const got=gotLevels(cat,lang),boss=got.filter(L=>bossClass(cat,lang,L)).pop(),l=got.filter(L=>L!==boss).reverse(),room=boss!=null?bossRoom(cat,boss):'';
 const one=L=>`<span title="${esc(monsterName(L,cat,lang))}">${monsterSVG(L,cat,lang)}</span>`,half=Math.ceil(l.length/2),rows=a=>a.length?`<div class="cprow" style="--n:${a.length<8?Math.max(6,a.length):Math.min(9,Math.ceil(a.length/2))}">${a.map(one).join('')}</div>`:'';
 return `<div class="cphoto${room?' room':''}"${room}>${rows(l.slice(0,half))}<div class="cphero"><div class="cpme mascot m-wave">${avatarSVG('')}</div>${boss!=null?`<span class="cpboss">${monsterSVG(boss,cat,lang)}</span>`:''}</div>${rows(l.slice(half))}</div>`}
function classEnd(cat,lang){const m=MINI[cat]&&miniHave(cat)?MINI[cat]:null,n=gotN(cat,lang),D=dipAll(),id=dipId(cat,lang,gradeNow()),dip=D[id];
 view().innerHTML=`<div class="classend${dip?'':' nodip'}">${dip?`<button class="dipmini cdip" id="cdip" aria-label="${tt('Diplôme')}">${diplomaCard(id,dip)}</button>`:''}
  <div class="cpart"><h2>${pl(n,tt('{n} monstre battu',{n}),tt('{n} monstres battus',{n}))}</h2>${classPhoto(cat,lang)}
  <div class="row"><button class="btn main big" id="cex"><span class="cpex">${subPic('270f')}</span> ${tt('Exercice')}</button>${m?`<button class="btn big" id="cmini">${miniArt(cat)} ${esc(m.name())}</button>`:''}</div></div></div>`;
 if(dip)setTimeout(()=>{if($('cdip'))gSpeak(dipSay(false))},G_IN);track('fin_classe',{c:cat,l:lang||'',n});
 if($('cdip'))$('cdip').onclick=()=>go('#diplomes/'+encodeURIComponent(id));
 $('cex').onclick=()=>go('#'+cat+'/exercice');if($('cmini'))$('cmini').onclick=()=>go('#minijeux/'+m.id)}
// The Test page while a fight is unfinished: only "resume", with the monster's life where she left it.
function runIntro(cat,lang,L,run,resume,extra){const n=monsterName(L,cat,lang),left=run.qs.length-run.i;
 const bs=bossClass(cat,lang,L),rm=bs?bossRoom(cat,L):'',gone=hpDone(run)*2>=run.hits;view().innerHTML=`<div class="intro"><div class="duel${rm?' room':''}"${rm}><div class="mascot m-wave">${avatarSVG('')}</div><span class="vs">VS</span><div class="monster idle${bs?' boss'+(gone?' bare':''):''}" style="--s:${monScale(L)}">${monsterSVG(L,cat,lang)}</div></div>
  <h2>${tt('Niveau {L} : {name}',{L:L+1,name:esc(n)})}</h2><p>${(k=>k>1?tt("Ton combat n'est pas fini ! Encore {k} bonnes réponses pour battre {name}.",{k,name:esc(n)}):tt("Ton combat n'est pas fini ! Encore 1 bonne réponse pour battre {name}.",{name:esc(n)}))(Math.max(0,(run.hits||0)-hpDone(run)))} ${(v=>pl(run.i,0,1)?(left>0?tt('Tu as répondu à {i} questions sur {n}, il en reste {left}.',v):tt('Tu as répondu à {i} questions sur {n}.',v)):(left>0?tt('Tu as répondu à {i} question sur {n}, il en reste {left}.',v):tt('Tu as répondu à {i} question sur {n}.',v)))({i:run.i,n:run.qs.length,left})}</p>
  <div class="hp runhp"><i style="width:${Math.round(100*run.hp/run.max)}%"></i><span>${hpBoxes(run.hits,hpDone(run))}</span></div>${extra||''}
  <div class="row"><button class="btn main big" id="fight">⚔️ ${tt('Reprendre le combat')}</button></div></div>`;
 setTimeout(()=>{if($('fight'))gSpeak(tt("Ton combat n'est pas fini. On le reprend !"))},300);
 $('fight').onclick=()=>{const r=runGet(cat,lang);if(!r)return route();if(r.i>0)r.p=(r.p||0)+1;runSave(r);arenaStart(cat,L,lang);track('test_reprise',{c:cat,l:lang,n:L,p:r.p,run:runId(r)});resume(r)}}
// foe = {name, pic}: a monster outside the series, without a level (JEU-206, trialFoe)
function arenaHTML(cat,L,lang,foe){const hits=hitsToWin(L),dmg=5+5*L;battle={cat,L,lang,hits,dmg,max:hits*dmg,hp:hits*dmg,dead:false};
 // the monster's name and life bar across the top, centred; below, her and the monster face to face
 const big=!foe&&bossClass(cat,lang,L),room=big?bossRoom(cat,L):'',nom=foe?esc(foe.name):tt('Niveau {L} · {name}',{L:L+1,name:esc(monsterName(L,cat,lang))});return `<div class="arena${room?' bossar':''}" id="arena"${room}><div class="atop"><div class="fname${nom.length>27?' long':''}">${nom}</div><div class="hp"><i id="hpbar" style="width:100%"></i><span id="hptxt">${foe?'':hpBoxes(hits,0)}</span></div></div>
  <div class="afield"><div class="me mascot m-idle">${avatarSVG('')}</div><div class="foe"><div class="monster idle${big?' boss':''}" id="mon" style="--s:${foe?1:monScale(L)}">${foe?foe.pic:monsterSVG(L,cat,lang)}</div></div></div><div class="shot" id="shot"></div></div>`}
function battleHit(){if(battle&&battle.trial){battle.trial.log.push(1);if(battle.trial.log.length>=battle.trial.qs.length)battle.dmg=battle.hp}if(!battle||battle.dead)return;battle.hp=Math.max(0,battle.hp-battle.dmg);const m=$('mon'),s=$('shot');if(!m)return;
 const fx=fxCur(),meEl=document.querySelector('.arena .me'); // JEU-53: her battle effect, else the classic star
 // SON-20 (Glums 23/12): the bip of the right answer first, then her effect, which brings its own impact sound
 if(fx&&meEl)battle.until=performance.now()+(battle.hp<=0?hitWait(0):FX_AFTER_BIP+(FX2.has(fx)?FX2.coup(fx):540)+100); // no tap goes on before the blow is seen (tapLate), nor before the monster has fallen
 if(fx&&meEl)return setTimeout(()=>{if($('mon')!==m||!document.body.contains(meEl))return;const pic=m.querySelector('svg,img')||m,S=FX2.has(fx);let T=0;
  try{T=fxPlay(fx,$('arena'),fxMid(meEl,.45),fxMid(S?pic:m,.5),S?{me:meEl,mon:m,pic,big:battle&&battle.hp<=0}:null)}catch(e){}setTimeout(()=>hitShow(m,S&&T?fx:null),T||380)},FX_AFTER_BIP);
 if(s&&meEl){const A=$('arena').getBoundingClientRect(),me=meEl.getBoundingClientRect(),mr=m.getBoundingClientRect(),y0=me.top+me.height*.5;
  s.style.left=(me.right-A.left-14)+'px';s.style.top=(y0-A.top-12)+'px';s.style.setProperty('--dx',(mr.left+mr.width/2-me.right)+'px');s.style.setProperty('--dy',(mr.top+mr.height*.5-y0)+'px');
  s.classList.remove('go');void s.offsetWidth;s.classList.add('go')}
 setTimeout(()=>sfx('hit'),360);setTimeout(()=>hitShow(m),380)}
// the monster takes the blow: it shakes, loses its points, and falls if it has none left
// (scene: an effect with its own scene, JEU-150: the monster already reacts in it, so it only falls once it has finished)
function hitShow(m,scene){if(!battle||$('mon')!==m)return;m.classList.remove('hit','dodge','idle');m.classList.toggle('scene',!!scene);void m.offsetWidth;m.classList.add('hit');
 const pop=document.createElement('span');pop.className='pop';pop.textContent='+1';(m.closest('.foe')||m).appendChild(pop);setTimeout(()=>pop.remove(),900);
 $('hpbar').style.width=(100*battle.hp/battle.max)+'%';hpPaint(battle.blow||1);
 if(battle.hp<=0){battle.dead=true;setTimeout(()=>{if($('mon')){$('mon').classList.add('ko')}},scene?Math.max(350,FX2.reste(scene)-180):350)}}
// how much longer to wait after a right answer in a fight, so her effect (which starts after the bip) is seen to the end
// base: what the screen waits anyway. A scene (JEU-150) lasts longer or shorter from one effect to the next: the next question
// comes once the blow is seen (the arena stays, a longer reaction ends above it), the end of the fight once the monster is
// seen falling
function hitWait(base){const f=battle&&fxCur();if(!f)return 0;const m=FX_AFTER_BIP+150+(base?0:1300);if(!FX2.has(f)||matchMedia('(prefers-reduced-motion: reduce)').matches)return m;
 const last=battle.hp<=0,r=FX2.reste(f);return Math.max(m,FX_AFTER_BIP+FX2.coup(f,last)+(last?Math.max(350,r-180)+650:Math.min(r,620)+50)-(base||0))}
function battleMiss(id){if(battle&&battle.trial){battle.trial.log.push(0);trialBar()}if(!battle||battle.dead)return;if(id!=null)(battle.wrong||(battle.wrong=[])).push(id);const m=$('mon');if(!m)return;m.classList.remove('hit','dodge','idle');void m.offsetWidth;m.classList.add('dodge');
 const pop=document.createElement('span');pop.className='pop miss';pop.textContent=tt('Raté !');m.appendChild(pop);setTimeout(()=>pop.remove(),900)}
// A reward: each of the 7 kinds has its own scene. Common ones last about 3 seconds; a familiar and a theme, the
// rarest, take about 6, with rays of light and a longer fanfare. The voice says what she won (she may not read it yet).
function chestSVG(){if(newLook())return `<svg viewBox="0 0 120 100" aria-hidden="true" style="overflow:visible"><g class="ch-base"><image href="${NL.ui('chest-base')}" x="18" y="32.5" width="84" height="61.5"/></g><g class="ch-lid"><image href="${NL.ui('chest-lid')}" x="16" y="6" width="88" height="50"/></g></svg>`;
 return `<svg viewBox="0 0 120 100" aria-hidden="true"><g class="ch-base"><rect x="14" y="44" width="92" height="50" rx="6" fill="#B45309" ${SW}/><rect x="14" y="44" width="92" height="12" fill="#92400E" ${SW}/>
 <rect x="54" y="52" width="12" height="16" rx="2" fill="#FCD34D" ${SW}/><path d="M14 72 H106" stroke="#78350F" stroke-width="3"/></g>
 <g class="ch-lid"><path d="M14 44 Q14 16 60 16 Q106 16 106 44 Z" fill="#D97706" ${SW}/><path d="M56 16 L56 44 M64 16 L64 44" stroke="#FCD34D" stroke-width="5"/></g></svg>`}
// 4.108 (backlog ART-04, Glums' card): the shoe box and the fitting room are drawn like the chest (two pieces for the box,
// so that the lid still flies off); the code drawings stay for the old look.
function shoeboxSVG(c){if(newLook())return `<svg viewBox="0 0 120 100" aria-hidden="true" style="overflow:visible"><g class="sb-base"><image href="${NL.ui('shoebox-base')}" x="17" y="41.4" width="86.3" height="54.6"/></g><g class="sb-lid"><image href="${NL.ui('shoebox-lid')}" x="14.9" y="24" width="90.2" height="38.6"/></g></svg>`;
 return `<svg viewBox="0 0 120 100" aria-hidden="true"><g class="sb-base"><rect x="16" y="46" width="88" height="44" rx="4" fill="${c}" ${SW}/><path d="M16 60 H104" stroke="#2A2340" stroke-width="2" opacity=".3"/><circle cx="60" cy="72" r="8" fill="#fff" opacity=".85"/>${tinyStar(60,72,5,c)}</g>
 <g class="sb-lid"><rect x="10" y="34" width="100" height="16" rx="4" fill="${mix(c,'#ffffff',.25)}" ${SW}/><path d="M50 34 Q60 22 70 34" stroke="#E5484D" stroke-width="4" fill="none"/></g></svg>`}
function cabinSVG(){if(newLook())return `<img class="cabimg" src="${NL.ui('cabin')}" alt="">`;
 return `<svg viewBox="0 0 160 200" preserveAspectRatio="none" aria-hidden="true"><rect x="4" y="4" width="152" height="192" rx="10" fill="none" stroke="#F5C542" stroke-width="6"/>
 <path d="M4 14 H156" stroke="#8B5A2B" stroke-width="8"/></svg>`}
/* ART-22 (25/12, DA): the egg is drawn whole until it is touched (the old one was a capsule already cracked): plum outline,
   one thin white border, the darker shade bottom right, one highlight top left, a pattern of its own (EGG_MOTIF: the
   three eggs to choose differ by more than their colour). The two halves are only shown when the reveal opens it. */
const EGG_MOTIF=['pois','vagues','taches'];let eggN=0;
function eggSVG(cat,col,motif){const c=col||{maths:'#C4B5FD',dictee:'#FDBA74',geo:'#86EFAC',science:'#99F6E4',histoire:'#FCD9B0',orthographe:'#DDD6FE',grammaire:'#A7F3D0'}[cat]||'#FDE047';
 const id='eg'+(++eggN),O='#2B1E3F',dk=x=>'#'+[1,3,5].map(i=>Math.round(255*Math.pow(parseInt(x.slice(i,i+2),16)/255,1.8)).toString(16).padStart(2,'0')).join(''),m=mix(c,'#ffffff',.55),d=dk(c),m2=dk(m);
 const E='M50 7 C73 7 90 43 90 71 C90 98 73 114 50 114 C27 114 10 98 10 71 C10 43 27 7 50 7Z',Z='L79 76 L68 62 L56 77 L44 62 L32 77 L21 63';
 const top='M50 7 C73 7 90 43 90 68 '+Z+' L10 68 C10 43 27 7 50 7Z',bot='M90 68 '+Z+' L10 68 C10 98 27 114 50 114 C73 114 90 98 90 68Z';
 const sh='M71 14 C86 34 84 88 46 114 C80 120 96 96 92 66 C90 40 82 22 71 14Z';
 const st=(x,y,r)=>{let p='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5+.15,q=k%2?r*.52:r;p+=(k?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return p+'Z'};
 const M={pois:`<circle cx="45" cy="40" r="6.500"/><circle cx="62" cy="28" r="4.500"/><circle cx="63" cy="54" r="8"/><circle cx="28" cy="62" r="5"/><circle cx="42" cy="84" r="8"/><circle cx="70" cy="86" r="6"/><circle cx="20" cy="88" r="5"/><circle cx="54" cy="106" r="5"/>`,
  vagues:`<path d="M4 50 Q15 38 26 50 T48 50 T70 50 T96 50 V63 Q85 51 74 63 T52 63 T30 63 T4 63Z"/><path d="M4 84 Q15 72 26 84 T48 84 T70 84 T96 84 V97 Q85 85 74 97 T52 97 T30 97 T4 97Z"/>`,
  taches:`<path d="${st(46,42,10)}"/><path d="${st(66,56,9)}"/><path d="${st(34,76,9)}"/><path d="${st(62,92,11)}"/><circle cx="60" cy="27" r="3.500"/><circle cx="20" cy="58" r="3.500"/><circle cx="82" cy="78" r="3.500"/><circle cx="36" cy="101" r="3.500"/>`}[motif||'pois'];
 const part=(cl,p)=>`<g class="${cl}"><path d="${p}" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><clipPath id="${id}${cl}"><path d="${p}"/></clipPath><g clip-path="url(#${id}${cl})"><path d="${E}" fill="${c}"/><g fill="${m}" stroke="${m}" stroke-width="2" stroke-linejoin="round">${M}</g><clipPath id="${id}${cl}s"><path d="${sh}"/></clipPath><g clip-path="url(#${id}${cl}s)"><path d="${E}" fill="${d}"/><g fill="${m2}" stroke="${m2}" stroke-width="2" stroke-linejoin="round">${M}</g></g><path d="M27 40 Q31 25 42 18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><circle cx="24.500" cy="50" r="2.600" fill="#fff" opacity=".9"/></g><path d="${p}" fill="none" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></g>`;
 return `<svg viewBox="0 0 100 120" aria-hidden="true" style="overflow:visible">${part('egg-bottom',bot)}${part('egg-top',top)}<g class="egg-whole">${part('ew',E).replace('class="ew"','')}</g><path class="egg-crack" d="M30 66 L38 74 L46 63 L55 75 L62 65" fill="none" stroke="${O}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
// JEU-65 (Glums' photo, 23/12): a theme had no closed thing to touch, the screen was empty until she opened it. A closed pot
// of paint, in the colour of the theme: the lid pops off, the pot tips over and its paint covers the screen.
function potSVG(c){const o='stroke="#2B1E3F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"',d=mix(c,'#2B1E3F',.28),h=mix(c,'#ffffff',.45);
 return `<svg viewBox="0 0 120 120" aria-hidden="true"><g class="pot-body"><path d="M20 46 Q6 78 30 84" fill="none" stroke="#2B1E3F" stroke-width="7" stroke-linecap="round"/><path d="M20 46 Q6 78 30 84" fill="none" stroke="#CFC8E3" stroke-width="2.6" stroke-linecap="round"/>
 <path d="M20 40 L26 102 Q60 116 94 102 L100 40 Z" fill="#E9E4F5" ${o}/><path d="M80 47 L77 108 Q88 106 94 102 L100 40 Z" fill="#C5BCDD"/>
 <path d="M22.4 62 Q60 76 97.6 62 L95.2 90 Q60 104 24.8 90 Z" fill="${c}" ${o}/><path d="M79.4 67.6 L78 95.8 Q88 93.6 95.2 90 L97.6 62 Q90 65.6 79.4 67.6 Z" fill="${d}"/>${tinyStar(54,83,9,'#FFF6D6')}
 <path d="M20 40 L26 102 Q60 116 94 102 L100 40" fill="none" ${o}/><ellipse cx="60" cy="40" rx="40" ry="11" fill="#CFC8E3" ${o}/><ellipse cx="60" cy="41" rx="33" ry="7.6" fill="${c}" ${o}/></g>
 <g class="pot-lid"><path d="M18 32 V40 Q18 52 60 52 Q102 52 102 40 V32 Z" fill="${d}" ${o}/><path d="M28 47 V58 Q28 63 32 63 Q36 63 36 58 V50 M42 51 V54 Q42 58 45.500 58 Q49 58 49 54 V51.600" fill="${c}" ${o}/><ellipse cx="60" cy="32" rx="42" ry="11.500" fill="${c}" ${o}/><path d="M30 31 Q38 25 54 24.500" fill="none" stroke="${h}" stroke-width="4" stroke-linecap="round"/></g></svg>`}
// Unlocks won but not yet shown (an app closed too soon, a victory on another device's old version): shown one after the other.
// Backlog TEC-37 (25/12): a present counts as seen when she opens it, not when it is won. Before, the victory wrote it
// seen at once, so an app shut between the victory and her touch lost the opening for good (tools/check-coupure.mjs).
// seenBefore: right after victory v, everything before v is seen (as before), v too when it has nothing to open.
// JEU-148: v is the row of the monster. One under the highest she has seen (a first fight done again, a skipped monster)
// waits in devoirs.show, a list of [subject, row], until she opens it.
const showList=()=>(store.get('devoirs.show',null)||[]).filter(Array.isArray);
function seenBefore(c,v,none){const k='devoirs.seen.'+c,s=store.get(k,null);if(s!=null&&+s>=v){if(!none)store.set('devoirs.show',[...showList(),[c,v]]);return}if(none){store.set(k,v);return}if(s==null||+s<v-1)store.set(k,v-1)}
function seenOpened(c,v){const k='devoirs.seen.'+c,s=store.get(k,null),q=showList(),n=q.filter(x=>x[0]!==c||x[1]!==v);if(n.length<q.length){store.set('devoirs.show',n);return}if(s!=null&&+s===v-1)store.set(k,v)}
function pendingReveals(){if(battle||$('reveal'))return;
 const q=showList();if(q.length){const [c,v]=q[0];if(CATS[c]&&rewardOf(c,v)){window._afterReveal=pendingReveals;gearReveal(c,v);return}store.set('devoirs.show',q.slice(1));return pendingReveals()}
 for(const c of Object.keys(CATS).filter(hasGear)){const W=rowsWon(c),s=+store.get('devoirs.seen.'+c,W[W.length-1]||0);
  for(const v of W.filter(r=>r>s)){if(rewardOf(c,v)){store.set('devoirs.seen.'+c,v-1);window._afterReveal=pendingReveals;gearReveal(c,v);return}store.set('devoirs.seen.'+c,v)}}
 if($('dipshow'))return;if(dipDue().length)return diplomaReveal(dipDue(),pendingReveals); // JEU-158: a diploma whose ceremony she has not had
 if(orthDue())return orthReveal(pendingReveals); // CON-157
 if(bonusGrowMaybe())return;missionChest()} // JEU-54: the chest of the day's mission comes after the rewards of her victories
// R0: a reward that is not in the ladder (PAR-26: the familiar of the first egg, its growth), drawn the same way
function gearReveal(cat,v,R0){const r=R0||rewardOf(cat,v);if(!r)return;if(r.kind==='fx'&&fxOf(cat,r.j))return fxGain(cat,v,r); /* JEU-153: 49-effet-gagne.js */if(r.kind==='pet')petNewMark(cat,r.j);track('deblocage_vu',{c:cat,v,type:r.kind});
 // her first familiar follows her straight away; the next ones, if she says so
 let auto=false;if(r.kind==='pet'&&store.get('devoirs.pet',null)==null&&!myPet()){store.set('devoirs.pet',{cat,i:r.j});auto=true;companionCat=undefined;companion(cat)}const old=$('reveal');if(old)old.remove();document.documentElement.classList.remove('rvlive');const rare=r.rare===3,T=rare?3.2:r.kind==='grow'||r.kind==='mini'?2.6:1.9;
 const el=document.createElement('div');el.className='reveal k-'+r.kind+(rare?' rare':'');el.id='reveal';el.style.setProperty('--t',T+'s');if(r.kind==='mini'){const [a0,b0]=miniRevealSpan(r.j);el.style.setProperty('--n',b0-a0+1)}el.setAttribute('role','dialog');el.setAttribute('aria-label',r.title);
 const pet={cat,i:r.j,stage:r.kind==='grow'?2:1};
 const anime=r.kind==='pet'&&petAnimable(cat,r.j,1);if(anime)el.classList.add('k-anime'); // JEU-102: it comes out of its egg by itself (44-familiers-animes.js)
 let stage='';const petStage=()=>`<div class="egg">${eggSVG(cat,r.egg,r.motif)}</div><div class="prize hatch">${petPicture(cat,r.j,1)}</div>`;
 if(r.kind==='item')stage=`<div class="chest">${chestSVG()}</div><div class="prize">${itemPicture(cat,r.j)}</div>`;
 else if(r.kind==='shoes')stage=`<div class="shoebox">${shoeboxSVG(SHOES[cat][r.j][1].c)}</div><div class="prize walk">${shoePicture(cat,r.j)}</div>`;
 else if(r.kind==='robe')stage=`<div class="cabin${newLook()?' nl':''}">${cabinSVG()}<div class="spin mascot m-idle">${avatarTry(cat,r,{noPet:true})}</div><div class="curtain l"></div><div class="curtain r"></div></div>`;
 else if(r.kind==='pet'&&anime)stage='<canvas class="eclot" width="1320" height="1060" aria-hidden="true"></canvas>';
 else if(r.kind==='pet')stage=petStage();
 else if(r.kind==='grow')stage=`<div class="aura"></div><div class="prize baby">${petPicture(cat,r.j,1)}</div><div class="prize grown">${petPicture(cat,r.j,2)}</div>`;
 else if(r.kind==='sticker')stage=newLook()
  // 4.122 (backlog JEU-09): the sticker comes out of an envelope that opens (drawn pieces: closed, open, front pocket)
  ?`<div class="envl"><img class="env-c" src="${NL.ui('env-closed')}" alt=""><img class="env-o" src="${NL.ui('env-open')}" alt=""><div class="env-s">${stickerPicture(cat,r.j)}</div><img class="env-p" src="${NL.ui('env-pocket')}" alt=""></div><div class="prize stkprize">${stickerPicture(cat,r.j)}</div>`
  :`<div class="sheet"><div class="peel">${stickerPicture(cat,r.j)}</div></div><div class="prize stkprize">${stickerPicture(cat,r.j)}</div>`;
 else if(r.kind==='decor')stage=`<div class="poster"><div class="prod"></div><div class="pic" style="background:${decorBg(cat+':'+r.j)} center/cover"></div></div>`;
 else if(r.kind==='mini')stage=`<div class="mrv">${cat==='lecture'?Array.from({length:4},(_,i)=>`<i class="mrc" style="--i:${i}"></i>`).join(''):Array.from({length:6},(_,i)=>`<i class="mrb" style="--x:${6+i*15}%;--i:${i};--h:${['#60A5FA','#F472B6','#34D399','#F5C542','#A78BFA','#F97316'][i]}"></i>`).join('')}</div><div class="mport"><i></i><i></i><i></i></div><div class="prize minip">${miniPic(cat)}</div><div class="mspk">${Array.from({length:10},(_,i)=>`<i style="--a:${i*36}deg;--h:${['#F5C542','#F472B6','#60A5FA','#34D399','#A78BFA'][i%5]}"></i>`).join('')}</div>`;
 else stage=`<div class="potbox"><div class="paint" style="background:${THEMES[cat][r.j].v.accent}"></div><div class="pot">${potSVG(THEMES[cat][r.j].v.accent)}</div></div><div class="tprev">${themeSwatch(cat,r.j)}</div>`;
 const wear=r.kind==='theme'||r.kind==='robe'||r.kind==='sticker'||r.kind==='decor'||r.kind==='mini'?'':r.kind==='pet'||r.kind==='grow'?avatarSVG('',0,null,{pet}):avatarTry(cat,r); // ART-24: her own look, with the new thing tried on
 el.innerHTML=`${rare||r.kind==='mini'?`<div class="rays${r.kind==='mini'?' minirays':''}"></div>`:''}<div class="flash"></div>
  <div class="stage">${stage}</div>
  <div class="rtext"><div class="rtitle">${esc(r.title)}</div><div class="rname">${esc(cap(r.name))}</div>${r.kind==='mini'?miniRevealLevels(cat,r.j):''}</div>
  ${wear?`<div class="rwear mascot m-party">${wear}</div>`:''}
  <div class="confetti">${Array.from({length:rare?60:24},(_,i)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1-.3).toFixed(2)};--r:${Math.round(Math.random()*720)}deg;--d:${(1.7+i%5*.06).toFixed(2)}s;background:${['#F5C542','#F472B6','#60A5FA','#34D399','#F97316'][i%5]}"></i>`).join('')}</div>
  <div class="rbtns">${r.kind==='sticker'||r.kind==='decor'?`<button class="btn main big" id="rtry">${tt("Voir mon album")}</button><button class="btn big" id="rok">${tt("Super !")}</button>`:r.kind==='mini'?`<button class="btn main big" id="rtry">${tt("Jouer !")}</button><button class="btn big" id="rok">${tt("Plus tard")}</button>`:r.kind==='theme'?`<button class="btn main big" id="rtry">${tt("Je le garde !")}</button><button class="btn big" id="rok">${tt("Plus tard")}</button>`:r.kind==='pet'&&!auto?`<button class="btn main big" id="rtry">${tt("Il me suit !")}</button><button class="btn big" id="rok">${tt("Plus tard")}</button>`:`<button class="btn main big" id="rok">${tt("Super !")}</button>`}</div>`;
 // 4.126 (Glums, backlog JEU-47): she opens it herself. Everything waits on its first frame (the closed chest, box,
 // envelope, egg…), which wiggles until she touches the screen; one touch, no time limit. The reward is already saved.
 // The first PRE seconds play (the closed thing comes in), then everything pauses until her touch.
 // Measured on the animations themselves (a busy iPad starts them late), not with a timer.
 const PRE=.3;let opened=false,waitT=0;const pauseAt=()=>{if(opened)return;const a=el.getAnimations({subtree:true}).filter(x=>x.effect&&x.effect.target&&x.effect.target.closest&&x.effect.target.closest('.stage'));
  if(!a.length||Math.max(...a.map(x=>+x.currentTime||0))>=PRE*1000)el.classList.add('wait');else waitT=requestAnimationFrame(pauseAt)};waitT=requestAnimationFrame(pauseAt);el.insertAdjacentHTML('beforeend',`<div class="rtap">${tt('Touche pour ouvrir !')}</div>`);
 document.body.appendChild(el);const eclot=anime?petEclot(el,cat,r.j,r.egg,r.motif||EGG_MOTIF[r.j%3]).catch(()=>null).then(s=>{if(!s&&el.isConnected){el.classList.remove('k-anime');el.querySelector('.stage').innerHTML=petStage();if(!opened){el.classList.remove('wait');waitT=requestAnimationFrame(pauseAt)}}return s}):null; // JEU-194: its drawing not loaded (no network): the usual egg, never an empty screen
 // fit a piece in its box (it is drawn where she wears it)
 requestAnimationFrame(()=>el.querySelectorAll('.itm:not(.pfit)').forEach(sv=>{try{const bb=sv.getBBox(),p=6;sv.setAttribute('viewBox',`${bb.x-p} ${bb.y-p} ${bb.width+2*p} ${bb.height+2*p}`)}catch(e){}}));
 const at=(t,f)=>setTimeout(f,Math.max(0,t-PRE)*1000);
 const open=()=>{if(opened)return;opened=true;cancelAnimationFrame(waitT);el.classList.remove('wait');
 if(r.kind==='item'){[.3,.62,.94].forEach(t=>at(t,()=>sfx('tick')));at(1.25,()=>sfx('open'));at(1.4,()=>sfx('fanfare'))}
 else if(r.kind==='shoes'){[.3,.6].forEach(t=>at(t,()=>sfx('tick')));at(.9,()=>sfx('pop'));[1.2,1.45,1.7,1.95].forEach(t=>at(t,()=>sfx('step')));at(1.5,()=>sfx('fanfare'))}
 else if(r.kind==='robe'){at(.9,()=>sfx('swish'));at(1.3,()=>sfx('fanfare'))}
 else if(r.kind==='pet'&&anime){petAudio();const dit=()=>el.isConnected?Promise.resolve(gSpeak(r.say)).catch(()=>{}):0;eclot.then(async s=>{if(!s){sfx('bigfanfare');return dit()}if(await s.ouvre()){await Promise.race([dit(),new Promise(f=>setTimeout(f,5000))]);if(el.isConnected)await s.montre()}})}
 else if(r.kind==='pet'){[.3,.8,1.3,1.6].forEach(t=>at(t,()=>sfx('tick')));at(2.2,()=>sfx('crack'));at(2.5,()=>sfx('pop'));at(2.6,()=>sfx('bigfanfare'))}
 else if(r.kind==='grow'){at(.2,()=>sfx('grow'));at(1.7,()=>sfx('pop'));at(1.9,()=>sfx('fanfare'))}
 else if(r.kind==='decor'){at(.3,()=>sfx('swish'));at(.9,()=>sfx('pop'));at(1.2,()=>sfx('fanfare'))}
 else if(r.kind==='sticker'){[.3,.55].forEach(t=>at(t,()=>sfx('tick')));at(.75,()=>sfx(newLook()?'open':'peel'));at(1.1,()=>sfx('slap'));at(1.25,()=>sfx('fanfare'))}
 else if(r.kind==='mini'){[.75,.9,1.05,1.2,1.35].forEach(t=>at(t,()=>sfx('pop')));at(1.4,()=>sfx('swish'));at(1.55,()=>sfx('bigfanfare'));
  const [a,b]=miniRevealSpan(r.j);for(let k=a;k<=b;k++)at(1.5+.9+(k-a)*.22,()=>sfx('tick'))}
 else{at(.38,()=>sfx('pop'));at(.8,()=>sfx('swish'));at(1.55,()=>sfx('bigfanfare'))}
 if(!anime)at(T+.7,()=>gSpeak(r.say));
 // a new theme: the whole screen turns into it, live, with its visitor and a big burst; then she keeps it or not
 if(r.kind==='theme')at(T+.2,()=>{if(!el.isConnected)return;window.themePreview={cat,i:r.j};applyTheme();el.classList.add('live');document.documentElement.classList.add('rvlive');
  setTimeout(()=>{themeVisitor(true);themeBurst(innerWidth/2,innerHeight*.35,22)},500);setTimeout(()=>themeBurst(innerWidth*.25,innerHeight*.6,14),1100);setTimeout(()=>themeBurst(innerWidth*.75,innerHeight*.6,14),1500)});
 };
 el.addEventListener('pointerup',open);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open()});el.tabIndex=-1;setTimeout(()=>{try{el.focus({preventScroll:true})}catch(e){}},50);
 /* JEU-181 (31/12, campagne de test du CP, A21): seen once its scene is over, not at her first touch: the app shut during
    the scene shows it again at the next opening (the present itself was saved before, and stays hers) */
 let seen=false;const close=()=>{if(!seen&&!R0){seen=true;seenOpened(cat,v)}document.documentElement.classList.remove('rvlive');setTimeout(()=>guideNovelty(r.kind),700);if(window.themePreview){window.themePreview=null;applyTheme()}el.classList.add('out');el.removeAttribute('id');setTimeout(()=>el.remove(),300);if(window._afterReveal){const f=window._afterReveal,now=window._afterNow;window._afterReveal=null;window._afterNow=null;setTimeout(f,now?0:450)}};
 if($('rtry'))$('rtry').onclick=()=>{const to=r.kind==='sticker'||r.kind==='decor'?'#album':r.kind==='mini'?'#minijeux/'+MINI[cat].id:'';if(to){window._afterReveal=null;close();diplomaFirst(()=>go(to));return}if(r.kind==='theme'){store.set('devoirs.theme',{cat,i:r.j});track('theme_choisi',{c:cat,i:r.j});applyTheme()}else{store.set('devoirs.pet',{cat,i:r.j});companionCat=undefined;companion(cat)}close()};
 $('rok').onclick=close}
// JEU-33 (Glums 2026-12-22): the reveal of a mini-game or of its next levels shows the row of levels 0 to 10.
// JEU-170 (Glums 28/12): « même si on en débloque plusieurs à la fois il faut quand même réussir un niveau pour débloquer
// le prochain ». A present allows several levels, a round won opens them one by one: only the level she can really play
// lights up; the others of the present get a golden padlock, the later ones keep their grey one.
function miniRevealSpan(j){return [j?MINI_CAPS[j-1]+1:0,MINI_CAPS[Math.min(j,MINI_CAPS.length-1)]]}
const miniRevealTop=(cat,b)=>Math.min(miniOpen(MINI[cat].id),b); // the highest level open once the present is hers
function miniRevealLevels(cat,j){const [a,b]=miniRevealSpan(j),top=miniRevealTop(cat,b);
 return `<div class="mrlv" style="--n:${b-a+1}" aria-hidden="true">${Array.from({length:11},(_,l)=>l<=top?`<span class="${l<a?'mrh':'mrn'}" style="--k:${Math.max(0,l-a)}">${l}</span>`:`<span class="${l<a||l>b?'mrk':'mrw'}" style="--k:${Math.max(0,l-a)}"><img class="mlock" src="art/ui/lock-closed.webp" alt="" draggable="false"></span>`).join('')}</div>${top<b?`<div class="mrwhy">${esc(tt('Réussis le niveau {p} pour ouvrir le suivant !',{p:top}))}</div>`:''}`}
// JEU-13: the picture of what a victory brought, for the end of the Test
// the tip of Gribouille sits at the bottom: room under the page, and the button he talks about brought into view (PAR-14)
function firstTipRoom(sel){const t=$('ftip'),b=document.querySelector(sel);if(!t)return;const st=document.querySelector('.vicend,.exend')||document.body;st.style.paddingBottom=(t.offsetHeight+24)+'px';
 const off=()=>{st.style.paddingBottom='';window.removeEventListener('hashchange',off)};window.addEventListener('hashchange',off);const x=t.querySelector('.ftipx');if(x)x.addEventListener('click',off);
 if(b)b.scrollIntoView({block:'center',behavior:'smooth'})}
function prizePic(cat,r){const j=r.j;if(r.kind==='item')return wearPicture({c:cat,s:slotOf(cat,j),j});
 if(r.kind==='robe'||r.kind==='shoes')return wearPicture({c:cat,s:r.kind,j});if(r.kind==='pet'||r.kind==='grow')return petPicture(cat,j,r.kind==='grow'?2:1);
 if(r.kind==='sticker')return stickerPicture(cat,j);if(r.kind==='mini')return miniPic(cat);if(r.kind==='fx'){const f=fxOf(cat,j);return f?fxFun(f):''}if(r.kind==='decor')return `<span class="gbdecor" style="background:${decorBg(cat+':'+j)} center/cover"></span>`;return themeSwatch(cat,j)}
// JEU-13: a party on screen, confetti falling for a few seconds
function endParty(){const old=$('endconf');if(old)old.remove();const c=document.createElement('div');c.id='endconf';c.className='endconf';c.setAttribute('aria-hidden','true');
 c.innerHTML=Array.from({length:40},(_,i)=>`<i style="left:${(Math.random()*100).toFixed(1)}%;--d:${(2.2+Math.random()*1.6).toFixed(2)}s;--w:${(Math.random()*.8).toFixed(2)}s;--r:${Math.round(Math.random()*900-450)}deg;background:${['#F5C542','#F472B6','#60A5FA','#34D399','#F97316','#A78BFA'][i%6]}"></i>`).join('');
 document.body.appendChild(c);setTimeout(()=>c.remove(),4500);window.addEventListener('hashchange',()=>c.remove(),{once:true})}
// CON-147 (ChatGPT's 3rd test): the first fight of a subject can start a child too high. As long as she has won nothing
// since that start, each lost Test starts her lower, by a third of the way to the beginning of her class (3 levels at
// least): an easier monster at once, no nap. No present is taken back: the monster she already had stays in her
// bestiary, with its row (place.b). dn = how many times it went down.
function stepDown(cat,lang){const k=placeKey(cat,lang),p=store.get(k,null),L=level(cat,lang);if(!p||p.L!==L||p.v)return false; // p.v: moved by CON-204, not placed by a first fight
 let R=CLASS_RANGES[cat];if(R&&!Array.isArray(R))R=R[lang]||R[Object.keys(R)[0]];const r=(R||[]).find(x=>x[0]===gradeNow());if(!r||L<=r[1])return false;
 const to=Math.max(r[1],L-Math.max(3,Math.ceil((L-r[1])/3)));
 store.set(k,Object.assign({},p,{L:to,dn:(p.dn||0)+1},p.dn||p.m!=null?{}:{b:[...(p.b||[]),[L-1,L]]}));store.set(lvlKey(cat,lang),to);track('depart_baisse',{c:cat,l:lang||'',n:to});return true}
/* JEU-174 (28/12, Chloe on her iPad: a monster beaten, then the same one again). In Safari a save can look done, then go back to
   the value before when the device refuses it (no room left): the level reached was lost before the next page. What the victory
   wrote is looked at again for a few seconds and when she goes on; a key that is back to its exact value of before is written
   again. Any other value (her other device, a parent) is left alone. winKeep() before the victory is written, kept() after. */
let winCheck=null;
function winKeep(cat,lang){const ks=[lvlKey(cat,lang),placeKey(cat,lang),'devoirs.got.'+cat,TKEY].map(pk),get=k=>{try{return LS.getItem(k)}catch(e){return null}},old=ks.map(get);
 return()=>{const now=ks.map(get);let told=false;const check=winCheck=()=>ks.forEach((k,i)=>{if(now[i]===old[i]||now[i]==null||get(k)!==old[i])return;
   try{LS.setItem(k,now[i])}catch(e){}if(!told){told=true;track('erreur_js',{m:'victoire effacee puis reecrite : '+k,f:'10-combats.js'})}});
  [300,1500,4000,9000].forEach(ms=>setTimeout(()=>{if(winCheck===check)check()},ms))}}
// Called when a Test ends: next level if the monster fell, a line in the results either way.
// ART-40 (Glums 31/12: « bas de page avec deux mots qui n'ont rien à faire là », the head « Thème / Juste » of a table under
// « Terminer »): no table of the questions after a fight any more, won or lost, as in Lecture since the start; the parents
// have the mistakes in « Suivi ». `extra` (that table) is left out here; an exercise still shows its own (endCard).
function battleEnd(ok,n,again,backTo,extra,lang){if(battle&&battle.trial)return trialEnd(ok,n,extra);const b=battle;battle=null;arenaStop();if(b&&b.lang)lang=b.lang;if(misDue())backTo='#'; /* JEU-129: this Test finished the last challenge, her stamp waits on home */const win=b&&b.dead,cat=b?b.cat:'maths',L=b?b.L:0,kept=win?winKeep(cat,lang):null,bk=!!b&&isBack(cat,lang),re=!!b&&isAgain(cat,lang),pauses=b&&b.run?b.run.p||0:0;
 // PAR-14: her very first fight of the first launch (a Lecture Test: no trial there). Lost, she stays in the first launch
 // and Gribouille cheers her on; won, he sends her to wear her present, as after a trial fight.
 const first=ftuePicking();if(win||!first)ftueFirstFightDone(!win);
 if(b)runClear(cat,lang); // the Test is over: the next one is a new one
 const shut=win&&!re&&orthLocked(),had=rowsWon(cat),bonWas=lgBonusLevel();if(win&&!re){if(rowNext(cat,lang))rowWin(cat,rowNext(cat,lang));if(bk)backWin(cat,lang,L);else{if(!L)en35Mark(cat,lang);store.set(lvlKey(cat,lang),L+1)}}const opened=orthWon(cat,lang,shut);const easy=!win&&!!b&&!bk&&stepDown(cat,lang),cd=!win&&b&&!bk&&!easy?cdStart(b):null;if(cd&&first)ftueFirstFightDone(true); /* JEU-107 (Glums 26/12): lost with a nap (PAR-34) there is no « Réessayer », so the first launch ends here too: her subject page shows the sleeping monster and its exercise, not « Prête pour ton premier monstre ? » */const row=rowsWon(cat).find(r=>!had.includes(r))||0; /* JEU-148: the row of the monster just beaten, 0 when she had already beaten it */let rw=row?rewardOf(cat,row):null;
 const bon=win&&!re?lgBonusWin(cat,bonWas):0,only=bon&&!rw&&!row;let rwCat=cat,rwV=row;if(only){rwCat='dictee';rwV=bon;rw=rewardOf(rwCat,rwV)}if(bon)seenBefore('dictee',bon,!rewardOf('dictee',bon));
 const allWon=win&&row&&!rw&&!first; // CON-03: a victory after the last unlock of the subject
 if(row)seenBefore(cat,row,!(rw&&rwCat===cat)); // the last victory whose unlock she has seen (TEC-37: once she opened it)
 const dips=win&&b&&!re?diplomaWin(cat,lang,L):[]; // 4.105 (JEU-04): the grand boss of a class gives its diploma, after the unlock
 /* JEU-162: a fight done again is no Test of her record (parents' counts, first fights made easier) */ if(!re)testDone(cat,ok,n,lang,L,win,pauses,bon,bk);track('test_fin',{c:cat,l:lang,n:L,r:win?'gagne':'fui',ok,q:n,p:pauses,z:!!cd,run:b&&b.run?runId(b.run):'',re:re?1:0});sfx(win?'victory':'flee');mascot(win?'party':'wave');
 const then=bk&&win?backThen(cat,lang,L):null;if(bk){if(backTo!=='#')backTo=backPage(cat);if(then)again=()=>go(then.go)}
 const fin=win&&!bk&&L+1>stopTop(cat,lang); // JEU-60: that was the last monster of her class here
 if(kept)kept();
 // PAR-82: a victory has its own pages (45-victoire.js): her present, then she puts it on, then what comes next
 if(win)return victoryStart({ok,n,cat,lang,beat:L,next:bk?then&&then.L:fin?null:L+1,rw,rCat:rwCat,rV:rwV,then:bon&&!only?{cat:'dictee',v:bon}:null,first,guided:first,again,done:()=>go(backTo),
  after:dips.length||opened?()=>diplomaReveal(dips,()=>{if(view().querySelector('.vicend'))orthReveal()}):null, // CON-157: then the subject it opens (left before it: on home, pendingReveals)
  more:`${only?`<p class="next">🏅 ${tt('Cadeau bonus !')}</p>`:''}${allWon?allWonHTML(cat):''}${!row&&!only&&!re?giftHad(cat,lang,L):''}${lgBonusLine(cat)}${fin?`<p class="next">🎓 ${tt('Tu as battu le dernier monstre de ta classe ici !')}</p>`:''}`,
  wire:()=>{if(allWon)allWonWire(cat)}});
// Backlog JEU-41/42 (Glums 22/12: « pas fun du tout et pas dans la DA », « une fois l'animation terminée il revient »):
// a little stage like the fight's, her character waving, the monster big, teasing, then dashing off in a cloud of dust
// and footprints, and it STAYS gone; its life bar drains to what is left (what she took, in the fight's own colours);
// Gribouille cheers in his bubble (read aloud since SON-28). No emoji, no stars row.
 const dmg=b&&b.max?Math.max(0,b.max-b.hp):0;
 view().innerHTML=`<div class="party end lose"><div class="lostage" aria-hidden="true"><div class="lome mascot m-wave">${avatarSVG('')}</div><div class="lomon"><div class="lomon-in">${monsterSVG(L,cat,lang)}</div></div>
    <svg class="lodust" viewBox="0 0 140 80"><circle cx="34" cy="52" r="22"/><circle cx="62" cy="40" r="28"/><circle cx="96" cy="50" r="24"/><circle cx="118" cy="60" r="16"/><circle cx="16" cy="64" r="12"/></svg>
    <i class="losp s1"></i><i class="losp s2"></i><i class="losp s3"></i><i class="lostep t1"></i><i class="lostep t2"></i><i class="lostep t3"></i></div>
   <h2 class="lotitle">${tt("Il s'est enfui !")}</h2>
   ${dmg?`<div class="lohp"><div class="hp"><i style="--to:${Math.round(100*b.hp/b.max)}%"></i><span>${hpBoxes(b.hits,hpDone(b))}</span></div></div>`:''}
   <div class="loguide">${guideHTML(cd?napSay(cd.ex.length):easy?G_SAY.lostEasy:G_SAY.lost,'cheer')}</div>${cd?cdList(cat,cd):''}
  ${easy?`<p class="next">${tt('Prochain monstre : niveau {L}, {name}',{L:level(cat,lang)+1,name:esc(monsterName(level(cat,lang),cat,lang))})}</p>`:''}
  <div class="row">${cd?'':`<button class="btn main big" id="again">${easy?tt('Combattre le suivant'):tt('Réessayer')}</button>`}<button class="btn big" id="done">${tt('Terminer')}</button></div></div>`;
 fitBoxes(view());if($('again'))$('again').onclick=again;
 /* JEU-106 (Glums 26/12): a lost fight shows the scene, the boxes she lit and the exercise that wakes the monster, no more
    lines of text and numbers, and Gribouille says the nap sentence (already recorded in his voice) */
 /* SON-42 (Glums 1/1/2027, « les tam-tams »): flee.mp3 lasts the whole scene and follows its timings in styles.css: three little hops while
    the monster sways (0.35 to 1.9 s), bongos then a breath while it runs (2.1 to 2.9 s). Gribouille waits until it is gone (LO_GONE), and the
    sound stops if she leaves the page before the end. Change a timing of .lomon = make the sound again. */
 const loS=sfxFile.last,loP=view().querySelector('.lostage'),LO_GONE=3000,loT=setInterval(()=>{if(loP.isConnected)return;clearInterval(loT);try{loS.stop()}catch(e){}},100);setTimeout(()=>clearInterval(loT),3500);
 if(cd)setTimeout(()=>{if(view().querySelector('.loguide'))gSpeak(napSay(cd.ex.length))},LO_GONE);
 else if(!first)setTimeout(()=>{if(view().querySelector('.loguide'))gSpeak(easy?G_SAY.lostEasy:G_SAY.lost)},LO_GONE); // SON-28; the first time, the tip below speaks
 guideWire(view());
 if(first&&!cd)setTimeout(()=>{guideTip(G_SAY.retry,'#again','cheer');firstTipRoom('#again')},LO_GONE+200); // PAR-34: with a nap there is no « Réessayer » button, Gribouille's box above already explains
 $('done').onclick=()=>go(backTo);view().querySelectorAll('.cdlist [data-go]').forEach(x=>x.onclick=()=>go(x.dataset.go));
 view().querySelectorAll('.recap [data-n]').forEach(x=>x.onclick=()=>speak(x.dataset.n,x.dataset.l||lang||'fr-FR',.7))}

/* CON-03 (Glums' choice, 2026-12-22, « Rien, on l'envoie ailleurs »): once every unlock of a subject is won (wins past
   its ladder), a victory brings nothing more. Under the victory, Gribouille says so and offers up to 3 other subjects
   that still have something to win; when none is left, he congratulates her. He says it aloud once per subject
   (devoirs.toutgagne, synced), the card shows at every such victory. Function declarations: battleEnd calls them. */
function allWonLeft(cat){return shown().filter(c=>c!==cat&&!subjectLocked(c)&&SUBJECTS.includes(c)&&wins(c)<ladderOf(c).length).slice(0,3)}
function allWonSay(cat){return allWonLeft(cat).length?G_SAY.allWon:shortsOn()?G_SAY.allDoneB:G_SAY.allDone}
function allWonHTML(cat){const o=allWonLeft(cat);
 return `<div class="allwon">${guideHTML(allWonSay(cat),'cheer')}${o.length?`<div class="row">${o.map(c=>`<button class="btn" data-go="#${c}">${SECTIONS[c][0]} ${esc(SECTIONS[c][1])}</button>`).join('')}</div>`:''}</div>`}
function allWonWire(cat){const el=view().querySelector('.allwon');if(!el)return;guideWire(el);el.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>go(x.dataset.go));
 const said=store.get('devoirs.toutgagne',[])||[];if(said.includes(cat))return;store.set('devoirs.toutgagne',[...said,cat]);setTimeout(()=>{if(el.isConnected)gSpeak(allWonSay(cat))},1600)}
