/* ---------- PAR-25: the tutorial fight (first launch, new customers only) ---------- */
/* Glums (backlog PAR-25, FTUE redesign of 22/12): before the subjects, a first fight she cannot lose, against a monster
   kept for the tutorial, with an egg beside it. Four questions, each teaching one gesture: touch an answer, type a
   number then the green tick, listen with 🔊, and a last blow. Gribouille explains each one above the question. A wrong
   answer is shown and still hits the monster: the fight always ends with the monster beaten.
   Nothing is recorded: no level, no result, no mistake, no session (its own small runner, not runMaths).
   devoirs.tuto: 1 = to play (set when she has made her character), 2 = played. Never set for Chloé (her profile has no
   first launch). The egg hatches after it (PAR-26). Function declarations only: home draws before this file runs. */
function tutoPending(){return store.get('devoirs.tuto',0)===1&&!ftueNeeded()}
// PAR-43: Pépin beaten (devoirs.tuto 2) but no egg chosen, because the app was closed before the choice: the next
// opening goes back to the three eggs. Also gives it back to the children who lost it before this fix.
function tutoEggPending(){return store.get('devoirs.tuto',0)===2&&!petBonus()&&!ftueNeeded()}
function tutoQs(){return [
 {g:'tap',tip:tt('Pour répondre, touche la bonne réponse. Combien vois-tu de pommes ?'),q:'🍎 🍎',choices:['1','2','3','4'],a:'2'},
 {g:'pad',tip:tt('Ici, tape le nombre avec les touches, puis touche la coche verte.'),q:'2 + 1 = ?',a:'3'},
 {g:'ear',tip:tt('Touche Écouter pour entendre le nombre, puis touche-le.'),say:tt('cinq|nombre dit'),choices:['4','5','6','7'],a:'5'},
 {g:'end',tip:tt('Dernier coup ! Touche le plus grand nombre.'),choices:['3','8','1','5'],a:'8'}]}
// PAR-69: said first, before any question
function tutoHiSay(){return tt('Pépin garde trois œufs ! Bats-le pour en ouvrir un.')}
// every sentence the tutorial says (recorded by tools/voix.mjs through guideSayAll)
// PAR-41: here every answer hits; the child is told that it stops with Pépin
function tutoEndSay(){return tt("Bravo, tu as battu Pépin ! Attention : les prochains monstres, seules les bonnes réponses les touchent. Et regarde, les œufs bougent…")}
function tutoSays(){return [tutoHiSay(),tutoEndSay()]}
// SON-31: what the narrator says in it (tools/voix.mjs, tools/check-sans-voix.mjs)
function tutoNarrSays(){return [...tutoQs().flatMap(q=>[q.tip,q.say]).filter(Boolean),tt('Bravo !'),tt('Presque ! Regarde la bonne réponse.')]}
function tutoRun(){const qs=tutoQs();let i=0,typed='',locked=false,unwire=null;
 header(tt('Ton premier monstre'),'');document.body.classList.add('nocorner');
 arenaStart('maths',0,'');Object.assign(battle,{tuto:true,hits:qs.length,dmg:1,max:qs.length,hp:qs.length});
 document.body.classList.add('inside');
 const a=$('arena');if(a){a.classList.add('tutoarena');const fn=a.querySelector('.fname');if(fn)fn.textContent=tt('Pépin');const im=a.querySelector('#mon image');if(im)im.setAttribute('href','art/mon/tuto.webp?v=4.158');
  // PAR-69 (Glums 26/12: one yellow egg here, none is yellow in the choice): the very three eggs of the choice
  const f=a.querySelector('.foe');if(f)f.insertAdjacentHTML('afterend',`<div class="tueggs" aria-hidden="true">${PET_BONUS.map((p,i)=>`<div class="tuegg">${eggSVG('bonus',p.egg,EGG_MOTIF[i%3])}</div>`).join('')}</div>`)}
 hpPaint(); // JEU-81
 track('tuto',{e:'debut'});
 const draw=()=>{if(unwire)unwire();unwire=null;typed='';locked=false;const q=qs[i];battle.tutoq=q; // PAR-46: what the hand shows
  const kp=q.choices?null:keypad(d=>{if(locked||typed.length>=3)return;typed+=d;$('ans').textContent=typed},()=>{if(locked)return;typed=typed.slice(0,-1);$('ans').textContent=typed||' '},()=>answer(noZero(typed)));
  view().innerHTML=`<div class="dots">${qs.map((_,j)=>`<span class="dot${j===i?' cur':j<i?' ok':''}"></span>`).join('')}</div>
   <div class="tutip"><div class="gq"><span>${esc(q.tip)}</span> <button class="btn" id="tuask" aria-label="${tt('Réécouter')}">🔊</button></div></div>
   ${q.q?`<div class="q" id="qq">${esc(q.q)}</div>`:''}${q.say?`<div class="row"><button class="btn big tuear" id="qsay">🔊 ${tt('Écouter')}</button></div>`:''}
   ${q.choices?`<div class="choices">${q.choices.map(c=>`<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:'<div class="answer" id="ans">&nbsp;</div>'}
   <div class="fb" id="fb"></div>${kp?kp.html:''}`;
  $('tuask').onclick=()=>speak(q.tip,UI_VOICE,.9);
  if(kp)unwire=kp.wire(view());else view().querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>answer(b.dataset.c));
  if(q.say){$('qsay').onclick=()=>{$('qsay').classList.remove('fpulse1');speak(q.say,UI_VOICE,.8)};$('qsay').classList.add('fpulse1')}
  else if(q.g==='pad'){const k=view().querySelector('.pad');if(k)k.classList.add('fpulse1')}
  tutoFit();setTimeout(()=>speak(q.tip,UI_VOICE,.9),G_IN)}; // SON-31: the narrator asks and corrects, Gribouille opens and closes the fight
 const answer=v=>{if(locked)return;if(v===''||v==null)return;locked=true;hush();const q=qs[i],right=String(v)===String(q.a);
  beep(right);track('tuto',{e:q.g,r:right});
  if(q.choices)view().querySelectorAll('[data-c]').forEach(b=>{if(b.dataset.c===String(v))b.classList.add(right?'ok':'no');if(!right&&b.dataset.c===String(q.a))b.classList.add('ok')});
  else if($('ans'))$('ans').classList.add(right?'ok':'no');
  battleHit(); // the tutorial monster takes the blow either way: she cannot lose it
  const say=right?tt('Bravo !'):tt('Presque ! La bonne réponse est {a}.',{a:q.a});
  $('fb').innerHTML=`<div class="say ${right?'ok':'no'}">${esc(say)}</div>`;
  const say2=()=>{const t=right?tt('Bravo !'):tt('Presque ! Regarde la bonne réponse.');return UIL==='zh'||voxHas(t,UI_VOICE)?speak(t,UI_VOICE,.9):null},next=()=>{i++;if(i<qs.length)draw();else end()};
  if(right){setTimeout(say2,250);setTimeout(next,1300);return}
  // PAR-101 (Glums 1/01: « le temps durant lequel est montré la bonne réponse est très court et se coupe automatiquement »): after
  // a wrong answer nothing moves on by itself: she looks as long as she likes, then « Suivant », as in every other fight
  const k=view().querySelector('.pad');if(k)k.remove(); // the button takes the place of the keys
  $('fb').insertAdjacentHTML('beforeend',`<button class="btn main big" id="nx">${tt('Suivant ▶')}</button>`);$('nx').onclick=()=>{hush();next()};fixWait($('nx'),say2);
  requestAnimationFrame(()=>{const b=$('nx');if(!b)return;const bar=$('sbxbar'),over=b.getBoundingClientRect().bottom+12-(bar?bar.getBoundingClientRect().top:innerHeight);if(over>0)scrollBy({top:over,behavior:'smooth'})})};
 const end=()=>{if(unwire)unwire();store.set('devoirs.tuto',2);track('tuto',{e:'fini'});
  const t2=tutoEndSay();
  view().innerHTML=`<div class="fcard tutoend">${guideHTML(t2,'cheer')}<div class="frow"><button class="btn main big" id="tnext">🥚 ${tt('Choisir mon œuf')}</button></div></div>`;
  document.querySelectorAll('.tuegg').forEach(e=>e.classList.add('wobble'));
  guideWire(view());sfx('fanfare');setTimeout(()=>gSpeak(t2),G_IN+600);
  $('tnext').onclick=()=>{hush();sfx('pop');arenaStop();battle=null;document.body.classList.remove('nocorner');tutoEgg()}};
 // PAR-69: why this fight, before the first question
 const hi=tutoHiSay();view().innerHTML=`<div class="fcard tutoend">${guideHTML(hi,'point')}<div class="frow"><button class="btn main big" id="tgo">${tt("C'est parti !")}</button></div></div>`;
 guideWire(view());setTimeout(()=>{if($('tgo'))gSpeak(hi)},G_IN);$('tgo').onclick=()=>{hush();sfx('pop');draw()}}
// Full review of 4.159 (26/12): on an iPad on its side or a phone, the keys of « 2 + 1 = ? » went below the screen and the
// green tick she is told to touch could not be seen. The CSS puts the keys beside the question on a wide screen; on any
// other screen too short for them, the page moves up once, just enough to show the last key (the instruction stays in view).
function tutoFit(){requestAnimationFrame(()=>{const ks=view().querySelectorAll('.pad button'),last=ks[ks.length-1],tip=view().querySelector('.tutip');if(!last||!tip)return;
 const over=last.getBoundingClientRect().bottom-innerHeight+12;if(over>0)scrollBy({top:Math.min(over,tip.getBoundingClientRect().top-8),behavior:'smooth'})})}
// PAR-26 + PAR-27: the egg beside the monster becomes three eggs; she picks one, it hatches (the usual reveal of a new
// familiar, which follows her at once), then the subjects
// PAR-62 (25/12): the end page of the tutorial is emptied first, so that nothing of it shows between the eggs, the
// hatching and the subjects; the reveal then opens straight onto the subjects (window._afterNow)
function tutoEgg(){view().innerHTML='';petGift(()=>go(''))}
function petGift(done){if(petBonus())return done();
 eggChoice(it=>{if(!it)return done();const p=PET_BONUS[it.i];store.set('devoirs.petbonus',{i:it.i,g:0});
  window._afterReveal=done;window._afterNow=1;gearReveal('bonus',0,{k:'F',j:it.i,rare:2,kind:'pet',egg:p.egg,motif:EGG_MOTIF[it.i%3],title:tt('Un nouveau familier !'),name:p.name,say:tt('Un nouveau familier : {n} !',{n:p.name})})},
  PET_BONUS.map((p,i)=>({cat:'bonus',i,col:p.egg,motif:EGG_MOTIF[i%3]})))}
// it grows at her BONUS_GROW-th victory, all subjects together (the same reveal as a familiar of the ladder that grows)
function bonusGrowMaybe(){const b=petBonus();if(!b||b.g||$('reveal'))return false;
 const w=Object.keys(CATS).filter(isShown).reduce((t,c)=>t+wins(c),0);if(w<BONUS_GROW)return false;
 store.set('devoirs.petbonus',{...b,g:1});const p=PET_BONUS[b.i];window._afterReveal=pendingReveals;
 gearReveal('bonus',0,{k:'G',j:b.i,rare:2,kind:'grow',title:tt('Ton familier a grandi !'),name:p.grown,say:tt('{n} !',{n:p.grown})});return true}
