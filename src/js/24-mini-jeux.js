/* ---------- mini-games (backlog JEU-10, Glums 2026-12-21) ---------- */
/* A new kind of unlock: a short game, educational and fun, rare in the ladder like the themes. Each game belongs to a
   subject and reuses its content. The first two: « Attrape les nombres » (maths: bubbles rise, she pops those that
   follow the rule, a rule at her level) and « Mémory des mots » (Lecture: find the pairs word / picture, with the words
   she can read). A game lasts about a minute (PAR-05 will let the parents set it). Nothing is lost or counted in her
   levels: a game only keeps its best score (devoirs.mini.<id>.best). Page « Mes mini-jeux » (#minijeux). */
// The list of the games, MINI, is in 05-deblocages.js: the home page draws before this file runs.
const MINI_SEC=60;
// its name and its picture, for the reveal of the unlock and the end of the fight (MINI_CATS in 05 lists the subjects)
function miniName(cat){const m=MINI[cat];return m?m.name():tt('un mini-jeu')}
function miniPic(cat){return `<span class="minipic">${miniArt(cat)}</span>`}
/* JEU-25 (Glums 2026-12-22: the mini-games did not follow the app's art direction): drawings already in the app, no new
   art. A game's picture: the bubble of the word pictures for « Attrape les nombres », two memory cards (one face down,
   one showing the apple) for « Mémory des mots ». An emoji stays only for a game with no drawing yet. */
// function declarations: the home page calls miniArt() before this file runs
function MINI_IMG(f){return `<img src="art/lw/${f}.webp" alt="" draggable="false">`}
function miniArt(cat){const m=MINI[cat];if(!m)return '🎮';
 if(m.id==='attrape')return `<span class="mart">${MINI_IMG('1fae7')}</span>`;
 if(m.id==='memory')return `<span class="mart mcards"><i class="mcb"></i><i class="mcf">${MINI_IMG('1f34e')}</i></span>`;
 return m.icon}
// a word's picture: its drawing when the Lecture has one (art/lw/<code points>.webp), else the emoji itself
const miniLw=e=>{const k=[...String(e)].filter(c=>c!=='\ufe0f').map(c=>c.codePointAt(0).toString(16)).join('-');
 return `<img class="lwi" src="art/lw/${k}.webp" alt="" draggable="false" onerror="this.replaceWith(document.createTextNode(${esc(JSON.stringify(String(e)))}))">`};
const MINI_STAR=`<img class="mstar" src="art/lw/2b50.webp" alt="" draggable="false">`;
// the guide over the rule, as in the first launch
const miniGuide=say=>`<div class="minihead"><img class="mguide" src="${GUIDE.img('point')}" alt="" draggable="false"><p class="minirule">${esc(say)}</p></div>`;
const miniBest=id=>+store.get('devoirs.mini.'+id+'.best',0)||0;
// which games she has: the ladder step 'M0' won in that subject (12th victory, Glums' card)
function miniHave(cat){return !!MINI[cat]&&isShown(cat)&&ladderOf(cat).slice(0,wins(cat)).some(e=>e[0]==='M')}
function miniScreen(which){const cats=Object.keys(MINI).filter(c=>isShown(c));
 if(which){const c=cats.find(k=>MINI[k].id===which);if(c&&(miniHave(c)||window._miniTry)){header(MINI[c].name(),'#minijeux');return MINI[c].play(c)}}
 header(tt('Mes mini-jeux'),'#');
 view().innerHTML=`<div class="pagehero"><div class="mascot m-idle" id="bigme">${avatarSVG('')}</div></div><div class="minilist">${cats.map(c=>{const m=MINI[c],ok=miniHave(c)||window._miniTry;
  return `<button class="minicard${ok?'':' locked'}" style="--mc:var(--t-${c})" ${ok?`data-go="#minijeux/${m.id}"`:'disabled'}><span class="miniic">${ok?miniArt(c):'<img class="mlock" src="art/ui/lock-closed.webp" alt="" draggable="false">'}</span><b>${esc(m.name())}</b><small><span class="mcat">${ico(c)}${esc(CATS[c].name)}</span>${ok&&miniBest(m.id)?`<span class="mrec">${MINI_STAR}${tt('Record : {n}',{n:miniBest(m.id)})}</span>`:ok?'':`<span class="mrec">${tt('Gagne des combats pour le débloquer')}</span>`}</small></button>`}).join('')}</div>`;
 view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))}
// the end of a game: the score, the record, again or back
function miniEnd(id,score,again,line){const best=miniBest(id),rec=score>best;if(rec)store.set('devoirs.mini.'+id+'.best',score);sfx(rec?'fanfare':'victory');
 view().innerHTML=`<div class="party end win"><div class="bigstar">${rec?'🏆':'🎉'}</div><h2 class="endtitle">${rec?tt('Nouveau record !'):tt('Bravo !')}</h2>
  <div class="score">${esc(line)}</div>${!rec&&best?`<p class="next">${tt('Ton record : {n}',{n:best})}</p>`:''}
  <div class="row"><button class="btn main big" id="mgo">${tt('Rejouer')}</button><button class="btn big" id="mback">${tt('Mes mini-jeux')}</button></div></div>`;
 if(rec)setTimeout(endParty,300);$('mgo').onclick=again;$('mback').onclick=()=>go('#minijeux')}
// a clock bar for the game, and the time up
function miniClock(sec,done){const bar=$('mclock');const t0=Date.now();let stop=false;
 const tick=()=>{if(stop||!bar||!bar.isConnected)return;const left=Math.max(0,sec-(Date.now()-t0)/1000);bar.style.width=(100*left/sec)+'%';if(left<=0){stop=true;return done()}requestAnimationFrame(tick)};
 requestAnimationFrame(tick);return()=>{stop=true}}

/* Attrape les nombres: a rule at her maths level (the numbers she knows), bubbles rise from the bottom, she pops those
   that follow it. A right one: +1 and a pop; a wrong one wobbles and fades, nothing taken away. */
function miniRule(){const L=level('maths'),top=L<4?10:L<8?20:L<14?50:L<20?100:1000,R=[];
 const n=rnd(2,Math.min(top,20)-1);
 R.push({say:tt('Attrape tous les {n} !',{n}),ok:x=>x===n,make:()=>Math.random()<.4?n:rnd(0,Math.min(top,20))});
 const m=rnd(Math.round(top/4),Math.round(top*3/4));
 R.push({say:tt('Attrape les nombres plus grands que {n} !',{n:m}),ok:x=>x>m,make:()=>rnd(0,top)});
 R.push({say:tt('Attrape les nombres plus petits que {n} !',{n:m}),ok:x=>x<m,make:()=>rnd(0,top)});
 if(L>=6){const d=pick([2,5,10]);R.push({say:d===2?tt('Attrape les nombres pairs !'):tt('Attrape les nombres de la table de {n} !',{n:d}),ok:x=>x%d===0,make:()=>Math.random()<.45?d*rnd(0,Math.floor(Math.min(top,d*10)/d)):rnd(0,Math.min(top,d*10))})}
 return pick(R)}
function miniCatch(cat){const rule=miniRule();let score=0,miss=0,live=true;
 view().innerHTML=`<div class="minigame catch">${miniGuide(rule.say)}<div class="mclockw"><i id="mclock"></i></div><div class="mscore">${MINI_STAR}<b id="mpts">0</b></div><div class="catchbox" id="cbox"></div></div>`;
 speak(rule.say,UI_VOICE,.9);const box=$('cbox');
 const spawn=()=>{if(!live||!box.isConnected)return;const v=rule.make(),b=document.createElement('button');b.className='bub';b.textContent=v;b.style.left=rnd(4,80)+'%';
  b.style.setProperty('--d',(5.5+Math.random()*2.5).toFixed(2)+'s');b.style.setProperty('--h',['#60A5FA','#F472B6','#34D399','#F5C542','#A78BFA','#F97316'][rnd(0,5)]);
  b.onclick=()=>{if(b.dataset.done)return;b.dataset.done=1;if(rule.ok(v)){score++;sfx('pop');b.classList.add('popd');$('mpts').textContent=score}else{miss++;sfx('tick');b.classList.add('nope')}setTimeout(()=>b.remove(),400)};
  b.addEventListener('animationend',()=>b.remove());box.appendChild(b);setTimeout(spawn,650+Math.random()*450)};
 setTimeout(spawn,1200);
 const off=miniClock(MINI_SEC,()=>{live=false;miniEnd(MINI.maths.id,score,()=>miniCatch(cat),pl(score,tt('{n} bon nombre attrapé',{n:score}),tt('{n} bons nombres attrapés',{n:score})))});
 window.addEventListener('hashchange',()=>{live=false;off()},{once:true})}

/* Mémory des mots: 6 pairs, each a word she can read and its picture, face down; she turns two cards, a pair stays.
   The words: those of her Lecture language up to her level of « mot-image » (or the first ones). Score = pairs found
   in time, plus a bonus for few turns. */
function miniWords(){const P=window.LECT&&LECT.PACKS;if(!P)return [];const langs=catLangs('lecture').filter(l=>P[l]);const lang=langs[0]||'fr-FR',pk=P[lang];if(!pk)return [];
 const k=Math.max(+store.get('devoirs.lect.'+lang+'.mot-image',0)||0,2),w=pk.words.filter(x=>x.e&&x.k<=k);
 return (w.length>=6?w:pk.words.filter(x=>x.e).slice(0,12)).map(x=>({w:String(x.w).replace(/[·\[\]]/g,''),e:x.e,lang}))}
function miniMemory(cat){const W=[...miniWords()].sort(()=>Math.random()-.5),seen=new Set(),six=[];
 for(const x of W){if(seen.has(x.e)||seen.has(x.w))continue;seen.add(x.e);seen.add(x.w);six.push(x);if(six.length===6)break}
 if(six.length<3){view().innerHTML=`<p class="note">${tt('Pas encore assez de mots : continue la Lecture !')}</p>`;return}
 const cards=six.flatMap((x,i)=>[{i,t:'w',x},{i,t:'p',x}]).sort(()=>Math.random()-.5);let open=[],found=0,turns=0,live=true;
 const say=tt('Trouve les paires : un mot et son image !');
 view().innerHTML=`<div class="minigame memory">${miniGuide(say)}<div class="mclockw"><i id="mclock"></i></div><div class="mscore">${MINI_STAR}<b id="mpts">0</b></div>
  <div class="memgrid">${cards.map((c,k)=>`<button class="memc" data-k="${k}" aria-label="${tt('Carte {n}',{n:k+1})}"><span class="mback"><i class="mbi">${MINI_IMG('1f4d6')}</i></span><span class="mface${c.t==='w'?' mw':''}"${c.t==='w'?` lang="${c.x.lang.slice(0,2)}"`:''}>${c.t==='w'?esc(c.x.w):miniLw(c.x.e)}</span></button>`).join('')}</div></div>`;
 speak(say,UI_VOICE,.9);
 const finish=()=>{live=false;off();const pts=found*10+Math.max(0,(found===six.length?30:0)-Math.max(0,turns-six.length)*2);
  setTimeout(()=>miniEnd(MINI.lecture.id,pts,()=>miniMemory(cat),pl(found,tt('{n} paire trouvée',{n:found}),tt('{n} paires trouvées',{n:found}))+` · ${tt('{n} points',{n:pts})}`),found===six.length?700:0)};
 view().querySelectorAll('.memc').forEach(b=>b.onclick=()=>{if(!live||b.classList.contains('up')||open.length>=2)return;const c=cards[+b.dataset.k];b.classList.add('up');sfx('tick');
  if(c.t==='w')speak(c.x.w,c.x.lang,.8);open.push(b);if(open.length<2)return;turns++;
  const [a,z]=open.map(o=>cards[+o.dataset.k]);
  if(a.i===z.i){found++;$('mpts').textContent=found;open.forEach(o=>o.classList.add('got'));open=[];sfx('pop');if(found===six.length)finish()}
  else setTimeout(()=>{open.forEach(o=>o.classList.remove('up'));open=[]},900)});
 const off=miniClock(MINI_SEC*1.5,finish);window.addEventListener('hashchange',()=>{live=false;off()},{once:true})}
