/* ---------- mini-games (backlog JEU-10, Glums 2026-12-21) ---------- */
/* A new kind of unlock: a short game, educational and fun, rare in the ladder like the themes. Each game belongs to a
   subject and reuses its content. The first two: « Attrape les nombres » (maths: bubbles rise, she pops those that
   follow the rule, a rule at her level) and « Mémory des mots » (Lecture: find the pairs word / picture, with the words
   she can read). A game lasts about a minute (PAR-05 will let the parents set it). Nothing is lost or counted in her
   levels: a game only keeps its best score (devoirs.mini.<id>.best). Page « Mes mini-jeux » (#minijeux). */
// The list of the games, MINI, is in 05-deblocages.js: the home page draws before this file runs.
const MINI_SEC=60;
// JEU-32: what wins a game at a level (and so opens the next one)
const MINI_GOAL={attrape:{n:l=>8+l,txt:l=>tt('attrape {n} bons nombres.',{n:8+l})},memory:{n:()=>1,txt:()=>tt('trouve toutes les paires.')},
 motsmeles:{n:()=>1,txt:()=>tt('trouve tous les nombres cachés.')},vivant:{n:l=>10+l,txt:l=>tt('range bien {n} dessins.',{n:10+l})},drapeaux:{n:l=>8+l,txt:l=>tt('trouve {n} bons drapeaux.',{n:8+l})},
 catapulte:{n:l=>cataGoal(l),txt:l=>tt('écris {n} mots du premier coup.',{n:cataGoal(l)})}};
// its name and its picture, for the reveal of the unlock and the end of the fight (MINI_CATS in 05 lists the subjects)
function miniName(cat){const m=MINI[cat];return m?m.name():tt('un mini-jeu')}
function miniPic(cat){return `<span class="minipic">${miniArt(cat)}</span>`}
/* JEU-25 (Glums 2026-12-22: the mini-games did not follow the app's art direction): drawings already in the app, no new
   art. A game's picture: the bubble of the word pictures for « Attrape les nombres », two memory cards (one face down,
   one showing the apple) for « Mémory des mots ». An emoji stays only for a game with no drawing yet. */
// function declarations: the home page calls miniArt() before this file runs
function MINI_IMG(f){return `<img src="art/bord/lw/${f}.webp" alt="" draggable="false">`}
function miniArt(cat){const m=MINI[cat];if(!m)return '🎮';
 if(m.id==='attrape')return `<span class="mart">${MINI_IMG('1fae7')}</span>`;
 if(m.id==='memory')return `<span class="mart mcards"><i class="mcb"></i><i class="mcf">${MINI_IMG('1f34e')}</i></span>`;
 // JEU-27: a grid of letters with a number, a seedling, a map
 if(m.id==='motsmeles')return `<span class="mart mmart"><b>A B C</b><b>D 3 F</b><b>G H I</b></span>`;
 if(m.id==='vivant')return `<span class="mart">${MINI_IMG('1f333')}</span>`;
 if(m.id==='drapeaux')return `<span class="mart">${MINI_IMG('1f5fa')}</span>`;
 // JEU-59: a blot of paint with one of the monsters of the game
 if(m.id==='catapulte')return `<span class="mart cataart"><svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="M0-40C14-50 20-30 32-32 46-32 34-14 42-4 50 8 32 12 32 24 32 40 14 30 4 38-8 48-14 32-26 32-42 30-32 14-40 4-48-8-32-14-32-24-32-40-12-30 0-40Z" fill="#ff4f8b"/><circle cx="40" cy="-38" r="6" fill="#ffb400"/><circle cx="-43" cy="36" r="5" fill="#23b5d3"/></svg><img src="art/mon/orthographe-1.webp" alt="" draggable="false"></span>`;
 return m.icon}
// a word's picture: its drawing when the Lecture has one (art/lw/<code points>.webp), else the emoji itself
const miniLw=e=>{const k=[...String(e)].filter(c=>c!=='\ufe0f').map(c=>c.codePointAt(0).toString(16)).join('-');
 return `<img class="lwi" src="art/lw/${k}.webp" alt="" draggable="false" onerror="this.replaceWith(document.createTextNode(${esc(JSON.stringify(String(e)))}))">`};
const MINI_STAR=`<img class="mstar" src="art/lw/2b50.webp" alt="" draggable="false">`;
// the guide over the rule, as in the first launch
const miniGuide=say=>`<div class="minihead"><img class="mguide" src="${GUIDE.img('point')}" alt="" draggable="false"><p class="minirule">${esc(say)}</p></div>`;
const miniBest=id=>+store.get('devoirs.mini.'+id+'.best',0)||0;
// which games she has: the ladder step 'M0' won in that subject (12th victory, Glums' card)
// JEU-57 (Glums 22/12, FTUE redesign for new customers): the first mini-game comes early, at the 4th victory counted
// over all subjects, instead of the 12th victory of one subject. Only on a profile made by the first launch (never
// Chloé's), only once, and only in a subject that has a game (otherwise it waits for the next victory in one that has).
// The game of that subject moves to this victory: its ladder is pinned (devoirs.got.<cat>) to what she already won,
// then M0; what came after moves one victory later, up to the 12th, where the game was. Nothing is lost or given twice.
const EARLY_MINI=4;
function earlyMini(cat,v){const f=store.get('devoirs.ftue',null);if(!f||!f.place||store.get('devoirs.minifirst',null)||!MINI[cat]||!isShown(cat))return false;
 if(MINI_CATS.some(c=>miniHave(c)))return false;
 const tot=Object.keys(CATS).reduce((a,c)=>a+wins(c),0);if(tot<EARLY_MINI)return false;
 const l=ladderOf(cat),m=l.indexOf('M0');if(m<0||m<=v-1)return false;
 store.set('devoirs.got.'+cat,[...l.slice(0,v-1),'M0']);store.set('devoirs.minifirst',cat);track('minijeu_tot',{c:cat,n:tot});return true}
function miniHave(cat){return !!MINI[cat]&&hasGear(cat)&&ladderOf(cat).slice(0,wins(cat)).some(e=>e[0]==='M')}
// JEU-48 (Glums 22/12, his photo): a game's box on three lines, the name, the subject with its icon, the level and the record
function miniScreen(which){const cats=Object.keys(MINI).filter(c=>isShown(c)||c==='dictee'&&(miniHave(c)||window._miniTry)); // CON-73: Mots mêlés stays to those who had won it
 if(which){const c=cats.find(k=>MINI[k].id===which);if(c&&(miniHave(c)||window._miniTry)){header(MINI[c].name(),'#minijeux');return MINI[c].play(c)}}
 header(tt('Mes mini-jeux'),'#');
 view().innerHTML=`<div class="minilist">${cats.map(c=>{const m=MINI[c],ok=miniHave(c)||window._miniTry;
  return `<button class="minicard${ok?'':' locked'}" style="--mc:var(--t-${c})" ${ok?`data-go="#minijeux/${m.id}"`:'disabled'}><span class="miniic">${ok?miniArt(c):'<img class="mlock" src="art/ui/lock-closed.webp" alt="" draggable="false">'}</span><b>${esc(m.name())}</b><small><span class="mcat">${ico(c)}${esc(CATS[c].name)}</span><span class="mline">${ok?`<span class="mrec mlvl">${tt('Niveau {n} sur {t}',{n:miniTop(m.id),t:10})}</span>`:''}${ok&&miniBest(m.id)?`<span class="mrec">${MINI_STAR}${tt('Record : {n}',{n:miniBest(m.id)})}</span>`:ok?'':`<span class="mrec">${tt('Gagne des combats pour le débloquer')}</span>`}</span></small></button>`}).join('')}</div>`;
 view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))}
// the end of a game: the score, the record, again or back
function miniEnd(id,score,again,line,won){const best=miniBest(id),rec=score>best;if(rec)store.set('devoirs.mini.'+id+'.best',score);sfx(rec?'fanfare':'victory');
 const lv=miniLv(id),cat=miniCat(id),was=miniTop(id);if(won&&lv>=miniOpen(id)&&lv<10)store.set('devoirs.mini.'+id+'.open',lv+1);
 // JEU-49 (Glums 22/12): a level won invites to the next one; when the next one waits for a tranche of the ladder, to
 // the fights of the game's subject, with a button that goes there; the last level, a bravo and the record to beat
 const now=miniTop(id),at=miniNextAt(cat),nextOk=won&&lv<10&&lv+1<=now,nextWait=won&&lv<10&&!nextOk,
  lvMsg=nextOk?`<p class="next mlvup">${now>was?tt('Niveau {n} débloqué !',{n:lv+1}):tt('Tu peux passer au niveau {n} !',{n:lv+1})}</p>`:
  nextWait?`<p class="next">${at?tt('Le niveau {n} arrive à ta {v}e victoire en {c}. Gagne des combats pour le débloquer !',{n:lv+1,v:at,c:CATS[cat].name}):tt('Gagne des combats en {c} pour débloquer le niveau {n} !',{n:lv+1,c:CATS[cat].name})}</p>`:
  won&&lv>=10?`<p class="next mlvup">${tt('Tu as réussi le dernier niveau ! Rejoue pour battre ton record.')}</p>`:
  !won?`<p class="next">${tt('Pour ouvrir le niveau suivant : {g}',{g:MINI_GOAL[id].txt(lv)})}</p>`:'';
 if(now>was)miniPick[id]=now;
 const main=nextOk?`<button class="btn main big" id="mnext">${tt('Niveau {n}',{n:lv+1})} ➜</button><button class="btn big" id="mgo">${tt('Rejouer')}</button>`:
  nextWait?`<button class="btn main big" id="mfight">${tt('Aller combattre')}</button><button class="btn big" id="mgo">${tt('Rejouer')}</button>`:
  `<button class="btn main big" id="mgo">${tt('Rejouer')}</button>`;
 // ART-18 (Glums 23/12, « La DA n'est pas suivie sur cet ecran »): Gribouille, as at the end of an exercise; « Bravo ! » only when
 // the goal of the level is reached, « Bien essayé ! » otherwise
 view().innerHTML=`<div class="party end win"><div class="bigstar"><img class="bigguide" src="${GUIDE.img(rec||won?'cheer':'wave')}" alt=""></div><h2 class="endtitle">${rec?tt('Nouveau record !'):won?tt('Bravo !'):tt('Bien essayé !')}</h2>
  <div class="score">${esc(line)}</div>${lvMsg}${!rec&&best?`<p class="next">${tt('Ton record : {n}',{n:best})}</p>`:''}
  <div class="row">${main}<button class="btn big" id="mback">${tt('Mes mini-jeux')}</button></div></div>`;
 if(rec)setTimeout(endParty,300);$('mgo').onclick=()=>{miniPick[id]=lv;again()};$('mback').onclick=()=>go('#minijeux');
 if($('mnext'))$('mnext').onclick=()=>{miniPick[id]=lv+1;again()};if($('mfight'))$('mfight').onclick=()=>go('#'+cat)}
// a clock bar for the game, and the time up
// JEU-78: the game waits for « Jouer ! » (as the catapult does): Gribouille reads the rule, nothing moves, the clock has
// not started; the button sits above the game, which stays dimmed and untouchable until then.
function miniGo(start){const g=view().querySelector('.minigame');if(!g)return start();g.classList.add('mwait');
 const b=document.createElement('button');b.className='btn main big mgo';b.textContent=tt('Jouer !');
 b.onclick=()=>{b.remove();g.classList.remove('mwait');clearTimeout(miniWhyT);miniRuleBack();sfx('tick');start()};const at=g.querySelector('.mclockw');g.insertBefore(b,at||null)}
function miniClock(sec,done){const bar=$('mclock');let t0=Date.now(),seen=t0,stop=false;
 const tick=()=>{if(stop||!bar||!bar.isConnected)return;const now=Date.now();if(phoneTurned())t0+=now-seen;seen=now; // JEU-97: the clock waits while the phone is on its side
  const left=Math.max(0,sec-(Date.now()-t0)/1000);bar.style.width=(100*left/sec)+'%';if(left<=0){stop=true;return done()}requestAnimationFrame(tick)};
 requestAnimationFrame(tick);return()=>{stop=true}}

/* SON-13 (Glums 22/12: « Attrape les nombres » spoke with the iPad's voice): a rule holds a number that changes (up to
   1000), and a sentence per number was never recorded. The sentence is said in pieces that are recorded: the words
   before the number, the number (the clips of the Dictée), the words after it. */
const miniTpl=(tpl,n)=>String(tc(tpl)).replace('{n}',n);
function miniSayParts(tpl,n){const M='\u0001',t=miniTpl(tpl,M),i=t.indexOf(M);if(n==null||i<0)return[t];
 const wordy=x=>x.replace(/[^\p{L}]/gu,'').length>1;return[t.slice(0,i).trim(),String(n),t.slice(i+1).trim()].filter((x,k)=>k===1||wordy(x))}
function miniSayNum(tpl,n,alive){const P=miniSayParts(tpl,n);let k=0;const step=()=>{if(k>=P.length||!alive())return;speak(P[k++],UI_VOICE,.9).then(ok=>{if(ok!==false)step()})};step()}
// every sentence the mini-games say that does not depend on what she plays: recorded by tools/voix.mjs, checked by
// tools/check-sans-voix.mjs
function miniSayAll(){const T=[/*i18n*/'Attrape tous les {n} !',/*i18n*/'Attrape les nombres plus grands que {n} !',/*i18n*/'Attrape les nombres plus petits que {n} !'];
 return[...T.flatMap(t=>miniSayParts(t,0).filter(x=>x!=='0')),tt('Attrape les nombres pairs !'),...[5,10].map(n=>tt('Attrape les nombres de la table de {n} !',{n})),
  tt('Trouve les paires : un mot et son image !'),tt('Trouve les nombres cachés : glisse ton doigt sur chaque mot !'),tt('Vivant ou pas vivant ? Range chaque dessin !'),tt('Touche le bon drapeau, le plus vite possible !'),cataRule(),...(UIL==='zh'?[]:cataWords()[cataLang()].flatMap((_,i)=>cataList(i).map(w=>w.say)))]}

/* Attrape les nombres: a rule at her maths level (the numbers she knows), bubbles rise from the bottom, she pops those
   that follow it. A right one: +1 and a pop; a wrong one wobbles and fades, nothing taken away. */
function miniRule(){const L=level('maths'),top=L<4?10:L<8?20:L<14?50:L<20?100:1000,R=[];
 const n=rnd(2,Math.min(top,20)-1);
 R.push({tpl:/*i18n*/'Attrape tous les {n} !',n,ok:x=>x===n,make:()=>Math.random()<.4?n:rnd(0,Math.min(top,20))});
 const m=rnd(Math.round(top/4),Math.round(top*3/4));
 R.push({tpl:/*i18n*/'Attrape les nombres plus grands que {n} !',n:m,ok:x=>x>m,make:()=>rnd(0,top)});
 R.push({tpl:/*i18n*/'Attrape les nombres plus petits que {n} !',n:m,ok:x=>x<m,make:()=>rnd(0,top)});
 if(L>=6){const d=pick([2,5,10]);R.push({tpl:d===2?/*i18n*/'Attrape les nombres pairs !':/*i18n*/'Attrape les nombres de la table de {n} !',n:d===2?null:d,whole:true,ok:x=>x%d===0,make:()=>Math.random()<.45?d*rnd(0,Math.floor(Math.min(top,d*10)/d)):rnd(0,Math.min(top,d*10))})}
 R.forEach(r=>r.say=miniTpl(r.tpl,r.n));
 return pick(R)}
function miniCatch(cat){const rule=miniRule(),lv=miniLv('attrape'),sp=1-lv*.045;let score=0,miss=0,live=true;
 view().innerHTML=`<div class="minigame catch">${miniGuide(rule.say)}${miniLevels('attrape')}<div class="mclockw"><i id="mclock"></i></div><div class="mscore">${MINI_STAR}<b id="mpts">0</b></div><div class="catchbox" id="cbox"></div></div>`;
 const box=$('cbox');if(rule.whole)speak(rule.say,UI_VOICE,.9);else miniSayNum(rule.tpl,rule.n,()=>live&&box.isConnected);
 const spawn=()=>{if(!live||!box.isConnected)return;const v=rule.make(),b=document.createElement('button');b.className='bub';b.textContent=v;b.style.left=rnd(4,80)+'%';
  b.style.setProperty('--d',((5.5+Math.random()*2.5)*sp).toFixed(2)+'s');b.style.setProperty('--h',['#60A5FA','#F472B6','#34D399','#F5C542','#A78BFA','#F97316'][rnd(0,5)]);
  b.onclick=()=>{if(b.dataset.done)return;b.dataset.done=1;if(rule.ok(v)){score++;sfx('pop');b.classList.add('popd');$('mpts').textContent=score}else{miss++;if(lv>=6&&score>0){score--;$('mpts').textContent=score}sfx('tick');b.classList.add('nope')}setTimeout(()=>b.remove(),400)};
  b.addEventListener('animationend',()=>b.remove());box.appendChild(b);setTimeout(spawn,(650+Math.random()*450)*sp)};
 let off=()=>{};miniLevelsWire('attrape',()=>{live=false;off();miniCatch(cat)});
 miniGo(()=>{setTimeout(spawn,300);off=miniClock(MINI_SEC,()=>{live=false;miniEnd(MINI.maths.id,score,()=>miniCatch(cat),pl(score,tt('{n} bon nombre attrapé',{n:score}),tt('{n} bons nombres attrapés',{n:score})),score>=MINI_GOAL.attrape.n(lv))})});
 window.addEventListener('hashchange',()=>{live=false;off()},{once:true})}

/* Mémory des mots: 6 pairs, each a word she can read and its picture, face down; she turns two cards, a pair stays.
   The words: those of her Lecture language up to her level of « mot-image » (or the first ones). Score = pairs found
   in time, plus a bonus for few turns. */
function miniWords(need=6){const P=window.LECT&&LECT.PACKS;if(!P)return [];const langs=catLangs('lecture').filter(l=>P[l]);const lang=langs[0]||'fr-FR',pk=P[lang];if(!pk)return [];
 const k=Math.max(+store.get('devoirs.lect.'+lang+'.mot-image',0)||0,2),w=pk.words.filter(x=>x.e&&x.k<=k);
 return (w.length>=need?w:pk.words.filter(x=>x.e).slice(0,Math.max(12,need*2))).map(x=>({w:String(x.w).replace(/[·\[\]]/g,''),e:x.e,lang}))}
/* JEU-50 (Glums 22/12): one pair more at each level, 4 pairs at levels 0 and 1 up to 13 at level 10; the clock does not
   get shorter with the levels, it grows with the pairs (12 s a pair, never under 90 s); the grid takes as many columns
   as the cards need, in portrait and in landscape, so the 26 cards of level 10 fit the screen without scrolling. */
function miniMemGrid(n){const cp=n<=16?4:n<=20?5:n<=24?6:6,cl=n<=12?6:n<=18?6:n<=24?8:9;
 return `--cp:${cp};--rp:${Math.ceil(n/cp)};--cl:${cl};--rl:${Math.ceil(n/cl)};--mwl:${n>18?1100:900}px`}
function miniMemory(cat){const lv=miniLv('memory'),NP=Math.max(4,lv+3),W=[...miniWords(NP)].sort(()=>Math.random()-.5),seen=new Set(),six=[];
 for(const x of W){if(seen.has(x.e)||seen.has(x.w))continue;seen.add(x.e);seen.add(x.w);six.push(x);if(six.length===NP)break}
 if(six.length<3){view().innerHTML=`<p class="note">${tt('Pas encore assez de mots : continue la Lecture !')}</p>`;return}
 const cards=six.flatMap((x,i)=>[{i,t:'w',x},{i,t:'p',x}]).sort(()=>Math.random()-.5);let open=[],found=0,turns=0,live=true;
 const say=tt('Trouve les paires : un mot et son image !');
 view().innerHTML=`<div class="minigame memory">${miniGuide(say)}${miniLevels('memory')}<div class="mclockw"><i id="mclock"></i></div><div class="mscore">${MINI_STAR}<b id="mpts">0</b></div>
  <div class="memgrid" style="${miniMemGrid(NP*2)}">${cards.map((c,k)=>`<button class="memc" data-k="${k}" aria-label="${tt('Carte {n}',{n:k+1})}"><span class="mback"><i class="mbi">${MINI_IMG('1f4d6')}</i></span><span class="mface${c.t==='w'?' mw':''}"${c.t==='w'?` lang="${c.x.lang.slice(0,2)}" style="--n:${Math.max(4,[...c.x.w].length)}"`:''}>${c.t==='w'?esc(c.x.w):miniLw(c.x.e)}</span></button>`).join('')}</div></div>`;
 speak(say,UI_VOICE,.9);
 const finish=()=>{live=false;off();const pts=found*10+Math.max(0,(found===six.length?30:0)-Math.max(0,turns-six.length)*2);
  setTimeout(()=>miniEnd(MINI.lecture.id,pts,()=>miniMemory(cat),pl(found,tt('{n} paire trouvée',{n:found}),tt('{n} paires trouvées',{n:found}))+` · ${tt('{n} points',{n:pts})}`,found===six.length),found===six.length?700:0)};
 view().querySelectorAll('.memc').forEach(b=>b.onclick=()=>{if(!live||b.classList.contains('up')||open.length>=2)return;const c=cards[+b.dataset.k];b.classList.add('up');sfx('tick');
  if(c.t==='w')speak(c.x.w,c.x.lang,.8);open.push(b);if(open.length<2)return;turns++;
  const [a,z]=open.map(o=>cards[+o.dataset.k]);
  if(a.i===z.i){found++;$('mpts').textContent=found;open.forEach(o=>o.classList.add('got'));open=[];sfx('pop');if(found===six.length)finish()}
  else setTimeout(()=>{open.forEach(o=>o.classList.remove('up'));open=[]},900)});
 let off=()=>{};miniGo(()=>{off=miniClock(Math.max(MINI_SEC*1.5,NP*12),finish)});miniLevelsWire('memory',()=>{live=false;off();miniMemory(cat)});window.addEventListener('hashchange',()=>{live=false;off()},{once:true})}

/* ---------- JEU-27 and JEU-31 (Glums 2026-12-22): a mini-game for Dictée, Science and Geography ----------
   Each reuses its subject and the drawings already in the app; nothing to pay. Histoire and Orthographe come later. */

/* Difficulty by level, 0 to 10 (JEU-32).
   Mots mêlés: grid 7 to 10, 4 to 8 words, words written backwards from level 6. Vivant ou pas: from level 3 a drawing
   leaves by itself (6 s down to 2 s), from level 6 a mistake takes a point back. Drapeaux: 3 to 6 flags to choose from. */
// The levels she may play: up to the cap of the tranches she won (MINI_CAPS); inside, a level is opened by winning the
// one below (devoirs.mini.<id>.open, synced; the next one is kept even above the cap, so a new tranche opens at once).
// The level played is the highest she may play, unless she chose a lower one on the game screen (this visit only).
const miniCat=id=>Object.keys(MINI).find(c=>MINI[c].id===id);
function miniCap(cat){if(window._miniTry)return 10;const n=ladderOf(cat).slice(0,wins(cat)).filter(e=>e[0]==='M').length;return n?MINI_CAPS[Math.min(n,MINI_CAPS.length)-1]:0}
const miniOpen=id=>Math.min(10,Math.max(0,Math.floor(+store.get('devoirs.mini.'+id+'.open',0)||0)));
const miniTop=id=>Math.min(miniOpen(id),miniCap(miniCat(id)));
let miniPick={};
function miniLv(id){const t=miniTop(id),p=miniPick[id];return p!=null&&p<=t?p:t}
// the victory that brings the next tranche, to tell her (null when all are won)
function miniNextAt(cat){const L=ladderOf(cat),w=wins(cat);for(let v=w;v<L.length;v++)if(L[v][0]==='M')return v+1;return null}
// the row of levels on a game's screen: the ones she may play, the next ones locked
function miniLevels(id){const t=miniTop(id),cur=miniLv(id);
 return `<div class="mlv" role="group" aria-label="${esc(tt('Niveau'))}">${Array.from({length:11},(_,l)=>`<button class="mlvb${l===cur?' on':''}" data-lv="${l}" ${l<=t?'':'aria-disabled="true" data-shut="1"'} aria-pressed="${l===cur}">${l<=t?l:'<img class="mlock" src="art/ui/lock-closed.webp" alt="" draggable="false">'}</button>`).join('')}</div>`}
function miniLevelsWire(id,again){view().querySelectorAll('.mlvb[data-lv]').forEach(b=>b.onclick=()=>{if(b.dataset.shut){sfx('pop');miniSayWhy(miniWhy(id,+b.dataset.lv));track('mini_ferme',{g:id,v:+b.dataset.lv});return}miniPick[id]=+b.dataset.lv;sfx('tick');again()})}
// JEU-96: the reason takes the place of the rule, in the bubble of the Gribouille already on the screen (one Gribouille
// per screen, DA), for a few seconds; the rule comes back by itself, or at « Jouer ! »
let miniWhyT=0;
function miniSayWhy(text){const r=view().querySelector('.minirule');if(!r)return;if(r.dataset.rule==null)r.dataset.rule=r.textContent;r.textContent=text;r.classList.add('mwhy');
 clearTimeout(miniWhyT);miniWhyT=setTimeout(miniRuleBack,6000)}
function miniRuleBack(){const r=view().querySelector('.minirule.mwhy');if(r){r.textContent=r.dataset.rule;r.classList.remove('mwhy')}}
// JEU-96 (25/12): a closed level says why when touched: more victories in the subject (the ladder's tranches of
// MINI_CAPS), or a round to win at the level before (and what that round asks), one level after the other
function miniWhy(id,l){const cat=miniCat(id),open=miniOpen(id),G=MINI_GOAL[id];
 if(l>miniCap(cat)){const j=MINI_CAPS.findIndex(c=>c>=l),L=ladderOf(cat);let k=0,at=null;for(let v=0;v<L.length;v++)if(L[v][0]==='M'){if(k===j){at=v+1;break}k++}
  const n=at?at-wins(cat):0,m=cat==='dictee'?'':CATS[cat].name;
  if(n>0&&m)return pl(n,tt('Ce niveau s’ouvre quand tu auras gagné encore {n} combat en {m}.',{n,m}),tt('Ce niveau s’ouvre quand tu auras gagné encore {n} combats en {m}.',{n,m}));
  return tt('Ce niveau s’ouvre avec d’autres victoires contre les monstres.')}
 if(l===open+1)return tt('Pour ouvrir ce niveau, réussis le niveau {p} : {goal}',{p:open,goal:G?G.txt(open):''});
 return tt('Réussis d’abord le niveau {p}. Les niveaux s’ouvrent un par un.',{p:open})}
const MINI_LV={motsmeles:l=>({S:7+Math.floor(l/3),n:Math.min(8,4+Math.floor(l/2)),back:l>=6}),
 vivant:l=>({auto:l>=3?Math.max(2000,6000-(l-3)*600):0,minus:l>=6}),
 drapeaux:l=>({k:Math.min(6,4+Math.floor(l/4))})}; // CON-141: never fewer than 4 flags (4 at levels 0-3, 5 at 4-7, 6 from 8)

/* Mots mêlés (Dictée, Glums' card: the numbers in letters): the words of 5 numbers hidden in a grid, across or down
   only (CP); the clue is the number in digits; she slides her finger over a word. Numbers in the language of her
   dictation, written in one word (no hyphen), up to what she has met. */
function miniWordList(){const lang=(dLangs()[0])||'fr-FR',top=Math.max(16,Math.min(100,nRange(nLevel(lang),lang)[1])),out=[];
 for(let n=0;n<=top;n++){let w;try{w=NumWords.say(n,lang)}catch(e){w=''}w=String(w||'').toUpperCase();if(/^[\p{L}]{2,8}$/u.test(w)&&!out.some(x=>x.w===w))out.push({n,w})}
 return {lang,words:out}}
function miniMotsMeles(cat){const {lang,words}=miniWordList(),P=MINI_LV.motsmeles(miniLv('motsmeles')),S=lang==='zh-CN'?Math.min(P.S,6)-1:P.S;let pick5=shuffle(words.filter(x=>[...x.w].length<=S)).slice(0,P.n);
 // place the words across or down, never crossing a different letter; random letters fill the rest
 let G,placed;for(let t=0;t<60;t++){G=Array.from({length:S},()=>Array(S).fill(''));placed=[];
  for(const x of pick5){const L=P.back&&Math.random()<.4?[...x.w].reverse():[...x.w];let ok=false;for(let u=0;u<80&&!ok;u++){const down=Math.random()<.5,r=rnd(0,down?S-L.length:S-1),c=rnd(0,down?S-1:S-L.length);
    if(L.every((ch,j)=>{const v=G[down?r+j:r][down?c:c+j];return !v||v===ch})){L.forEach((ch,j)=>G[down?r+j:r][down?c:c+j]=ch);placed.push({...x,r,c,down,len:L.length});ok=true}}}
  if(placed.length===pick5.length)break}
 const AB=lang==='zh-CN'?[...new Set(words.flatMap(x=>[...x.w]))]:[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
 G=G.map(row=>row.map(v=>v||pick(AB)));
 const say=tt('Trouve les nombres cachés : glisse ton doigt sur chaque mot !');let found=new Set(),live=true;
 view().innerHTML=`<div class="minigame motsm">${miniGuide(say)}${miniLevels('motsmeles')}<div class="mclockw"><i id="mclock"></i></div>
  <div class="mmclues">${placed.map((x,i)=>`<span class="mmclue" data-i="${i}">${x.n}</span>`).join('')}</div>
  <div class="mmgrid" id="mmg" style="--s:${S}">${G.map((row,r)=>row.map((v,c)=>`<span class="mmc" data-r="${r}" data-c="${c}">${esc(v)}</span>`).join('')).join('')}</div></div>`;
 speak(say,UI_VOICE,.9);const grid=$('mmg');let a=null,cur=[];
 const cellAt=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.classList.contains('mmc')?[+el.dataset.r,+el.dataset.c]:null};
 const line=(p,q)=>{if(p[0]===q[0]){const s=Math.sign(q[1]-p[1]);return Array.from({length:Math.abs(q[1]-p[1])+1},(_,j)=>[p[0],p[1]+s*j])}
  if(p[1]===q[1]){const s=Math.sign(q[0]-p[0]);return Array.from({length:Math.abs(q[0]-p[0])+1},(_,j)=>[p[0]+s*j,p[1]])}return [p]};
 const paint=()=>grid.querySelectorAll('.mmc.sel').forEach(x=>x.classList.remove('sel'))||cur.forEach(([r,c])=>grid.querySelector(`[data-r="${r}"][data-c="${c}"]`).classList.add('sel'));
 grid.addEventListener('pointerdown',e=>{const p=cellAt(e);if(!p||!live)return;e.preventDefault();a=p;cur=[p];paint();grid.setPointerCapture&&grid.setPointerCapture(e.pointerId)});
 grid.addEventListener('pointermove',e=>{if(!a)return;const p=cellAt(e);if(p){cur=line(a,p);paint()}});
 const up=()=>{if(!a)return;const sel=cur,k=sel.map(String).join('|');a=null;
  const hit=placed.findIndex((x,i)=>!found.has(i)&&[...Array(x.len)].map((_,j)=>String(x.down?[x.r+j,x.c]:[x.r,x.c+j])).join('|')===k||(!found.has(i)&&[...Array(x.len)].map((_,j)=>String(x.down?[x.r+j,x.c]:[x.r,x.c+j])).reverse().join('|')===k));
  cur=[];paint();if(hit<0){if(sel.length>1)sfx('tick');return}
  found.add(hit);sfx('pop');const x=placed[hit];for(let j=0;j<x.len;j++)grid.querySelector(`[data-r="${x.down?x.r+j:x.r}"][data-c="${x.down?x.c:x.c+j}"]`).classList.add('got');
  grid.parentNode.querySelector(`.mmclue[data-i="${hit}"]`).classList.add('got');speak(String(x.n),lang,.8);if(found.size===placed.length)finish()};
 ['pointerup','pointercancel'].forEach(ev=>grid.addEventListener(ev,up));
 const finish=()=>{if(!live)return;live=false;off();const pts=found.size*10+(found.size===placed.length?20:0);
  setTimeout(()=>miniEnd(MINI.dictee.id,pts,()=>miniMotsMeles(cat),pl(found.size,tt('{n} nombre trouvé',{n:found.size}),tt('{n} nombres trouvés',{n:found.size}))+` · ${tt('{n} points',{n:pts})}`,found.size===placed.length),found.size===placed.length?700:0)};
 let off=()=>{};miniGo(()=>{off=miniClock(MINI_SEC*1.5,finish)});miniLevelsWire('motsmeles',()=>{live=false;off();miniMotsMeles(cat)});window.addEventListener('hashchange',()=>{live=false;off()},{once:true})}

/* Vivant ou pas ? (Science): a drawing comes, she sorts it: living or not living. The drawings of the Lecture words. */
const MINI_VIV=[['🐶','🐱','🐟','🐦','🐝','🐸','🌳','🌷','🍄','🐌','🦋','🐄','🌵','🐢','🐴','🐑','🦉','🐭','🐰','🐻','🦊','🌱'],
 ['🪨','🚗','⚽','🧸','✏️','⏰','🏠','🛏️','🎈','🥄','🚲','💡','🧱','✉️','📱','⛵','🚢','🖊️','🧦','👟','🎸']];
function miniVivant(cat){const say=tt('Vivant ou pas vivant ? Range chaque dessin !'),P=MINI_LV.vivant(miniLv('vivant'));let score=0,n=0,live=true,cur=null,away=0;
 const deck=shuffle([...MINI_VIV[0].map(e=>[e,1]),...MINI_VIV[1].map(e=>[e,0])]);
 view().innerHTML=`<div class="minigame vivant">${miniGuide(say)}${miniLevels('vivant')}<div class="mclockw"><i id="mclock"></i></div><div class="mscore">${MINI_STAR}<b id="mpts">0</b></div>
  <div class="vivcard" id="vcard"></div><div class="vivbtns"><button class="btn big viv1" data-v="1">🌳 ${tt('Vivant')}</button><button class="btn big viv0" data-v="0">🪨 ${tt('Pas vivant')}</button></div></div>`;
 speak(say,UI_VOICE,.9);
 const next=()=>{if(!live)return;cur=deck[n++%deck.length];const c=$('vcard');c.className='vivcard';c.innerHTML=miniLw(cur[0]);
  clearTimeout(away);if(P.auto){const me=cur;away=setTimeout(()=>{if(live&&cur===me){cur=null;sfx('tick');next()}},P.auto)}};
 view().querySelectorAll('.vivbtns button').forEach(b=>b.onclick=()=>{if(!live||!cur)return;const ok=+b.dataset.v===cur[1],c=$('vcard');
  clearTimeout(away);if(ok){score++;sfx('pop')}else{if(P.minus)score=Math.max(0,score-1);sfx('tick')}$('mpts').textContent=score;c.classList.add(ok?'ok':'no');cur=null;setTimeout(next,ok?350:900)});
 let off=()=>{};
 miniGo(()=>{next();off=miniClock(MINI_SEC,()=>{live=false;miniEnd(MINI.science.id,score,()=>miniVivant(cat),pl(score,tt('{n} dessin bien rangé',{n:score}),tt('{n} dessins bien rangés',{n:score})),score>=MINI_GOAL.vivant.n(miniLv('vivant')))})});miniLevelsWire('vivant',()=>{live=false;off();miniVivant(cat)});
 window.addEventListener('hashchange',()=>{live=false;off()},{once:true})}

/* Drapeaux éclair (Geography): a country is named, she taps its flag among three. The countries she has met in her
   geography levels (all the flagged countries until she meets some). */
const MINI_FLAGS='ar at au be br ca ch cl cn co de dk dz eg es fi fr gb gr hk id ie in ir it jp ke kr kz ma mn mx my ng nl no nz pe ph pk pl pt ru sa se sg th tr us vn za'.split(' ').filter(x=>x!=='hk');
function miniFlagPool(){let met=[];try{const L=level('geo');met=[...new Set(geoAll().filter(l=>l.kind==='countries'&&l.at<=L).flatMap(l=>l.items))].filter(x=>MINI_FLAGS.includes(x))}catch(e){}
 return met.length>=6?met:MINI_FLAGS}
function miniDrapeaux(cat){if(!window.GEO){view().innerHTML=`<p class="note">${tt('Chargement de la carte…')}</p>`;return setTimeout(()=>{if(location.hash==='#minijeux/'+MINI.geo.id)miniDrapeaux(cat)},800)}
 const pool=miniFlagPool(),P=MINI_LV.drapeaux(miniLv('drapeaux')),say=tt('Touche le bon drapeau, le plus vite possible !');let score=0,live=true,cur=null,last=null;
 view().innerHTML=`<div class="minigame drap">${miniGuide(say)}${miniLevels('drapeaux')}<div class="mclockw"><i id="mclock"></i></div><div class="mscore">${MINI_STAR}<b id="mpts">0</b></div>
  <p class="drapname" id="dname"></p><div class="flags drapf" id="dflags"></div></div>`;
 speak(say,UI_VOICE,.9);
 const next=()=>{if(!live)return;let id;do{id=pick(pool)}while(id===last&&pool.length>1);last=id;const N=gname(id);cur=id;
  $('dname').textContent=cap(N.n);const three=shuffle([id,...shuffle((pool.length>=P.k?pool:MINI_FLAGS).filter(x=>x!==id)).slice(0,P.k-1)]);
  $('dflags').innerHTML=three.map(x=>`<button class="gf" data-f="${x}"><img src="flags/${x}.svg" alt=""></button>`).join('');
  setTimeout(()=>{if(live&&cur===id)speak(cap(N.n),UI_VOICE,.9)},0);
  $('dflags').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{if(!live||cur!==id)return;const ok=b.dataset.f===id;b.classList.add(ok?'ok':'no');
   if(ok){score++;$('mpts').textContent=score;sfx('pop')}else{sfx('tick');const g=$('dflags').querySelector(`[data-f="${id}"]`);if(g)g.classList.add('ok')}cur=null;setTimeout(next,ok?450:1100)})};
 let off=()=>{};
 miniGo(()=>{next();off=miniClock(MINI_SEC,()=>{live=false;miniEnd(MINI.geo.id,score,()=>miniDrapeaux(cat),pl(score,tt('{n} bon drapeau',{n:score}),tt('{n} bons drapeaux',{n:score})),score>=MINI_GOAL.drapeaux.n(miniLv('drapeaux')))})});miniLevelsWire('drapeaux',()=>{live=false;off();miniDrapeaux(cat)});
 window.addEventListener('hashchange',()=>{live=false;off()},{once:true})}
