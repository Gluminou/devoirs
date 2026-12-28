/* ---------- PAR-82: the end of a won Test, one thing to do at a time ---------- */
/* Glums (26/12, from an iPad): « typiquement trop de texte, difficile de comprendre quoi faire », even for a child used to
   the app. The level, the score in figures, the name of the present, the next monster, three buttons and Gribouille's bubble
   were all on one page. Now, three moments, each with one clear action and a short word on its button:
     1. the closed present (gearReveal, unchanged);
     2. something to wear: her character, the present, « Je le mets ! »; a hand shows the gesture (victoryWear);
     3. « Victoire ! », the character wearing it, a star per right answer, « Combattre le suivant » with the shadow of the
        next monster, « Terminer » (victoryEnd).
   One single screen for every subject: battleEnd (10) and the trial fight, trialEnd (21), both come here.
   o = {ok, n, cat, lang, next: level of the next monster (null: none left in her class), rw + rCat: the present and its
   subject, first: her very first fight, guided: Gribouille speaks (first fight of a subject), again, done, after: what comes
   last (diplomas), more: lines to keep under the stars, below: what stays under the page (recap), wire} */
function star5(){return Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?9.6:20;return (24+q*Math.cos(a)).toFixed(1)+' '+(25+q*Math.sin(a)).toFixed(1)}).join(' ')}
// one star per question, gold = right; on one line up to 15 questions, a phone included
function starRow(ok,n){return `<div class="starrow" role="img" aria-label="${ofN(ok,n)}">${Array.from({length:n},(_,k)=>`<svg class="${k<ok?'on':''}" style="--i:${k}" viewBox="0 0 48 48" aria-hidden="true"><polygon points="${star5()}"/>${k<ok?'<path d="M17 20 L22 14"/>':''}</svg>`).join('')}</div>`}
const wearable=r=>!!r&&(r.kind==='item'||r.kind==='shoes'||r.kind==='robe');
// the present first, if there is one, then the rest; the page stays empty until then
function victoryStart(o){view().innerHTML='';document.body.classList.add('nocorner','vicpage');
 if(!o.rw)return victoryEnd(o);
 const next=()=>wearable(o.rw)?victoryWear(o):victoryEnd(o),r2=o.then&&rewardOf(o.then.cat,o.then.v);
 setTimeout(()=>{window._afterReveal=r2?()=>{window._afterReveal=next;gearReveal(o.then.cat,o.then.v)}:next;gearReveal(o.rCat,o.rV);const rv=$('reveal');if(!rv){window._afterReveal=null;next();return}
  if(o.guided){const t=o.ok*2>=o.n?G_SAY.trialEnd:G_SAY.trialTry,say=setTimeout(()=>{if(rv.isConnected)gSpeak(t)},700);rv.addEventListener('pointerup',()=>{clearTimeout(say);hush()},{once:true})}},250)}
// the page fills the screen under the theme's band, above its garden
function vicFit(){const v=view().querySelector('.vic'),w=document.querySelector('.wrap');if(!v)return;scrollTo(0,0);
 v.style.setProperty('--vy',Math.ceil(v.getBoundingClientRect().top+scrollY+parseFloat(getComputedStyle(w).paddingBottom)+parseFloat(getComputedStyle(document.body).paddingBottom))+'px')}
function victoryWear(o){const {rw,rCat}=o,say=wearSay();
 view().innerHTML=`<div class="vic vicwear${o.guided?' guided':''}">${o.guided?`<div class="vicgrib">${guideHTML(say,'point')}</div>`:''}
  <div class="vicduo"><div class="vicme mascot m-idle" id="vme">${avatarSVG('')}</div><button class="vicgift" id="vgift" aria-label="${tt('Je le mets !')}"><span class="gbpic">${prizePic(rCat,rw)}</span></button></div>
  <div class="vicgo"><button class="btn main big" id="twear">${tt('Je le mets !')}<span class="vichand" aria-hidden="true">${HAND}</span></button>${o.first?'':`<button class="btn big" id="tlater">${tt('Plus tard')}</button>`}</div></div>`;
 fitBoxes(view());guideWire(view());vicFit();let on=false;
 // said when the page comes, and once more if she does nothing
 if(o.guided)[G_IN,11000].forEach(d=>setTimeout(()=>{if(!on&&$('vme')&&$('twear'))gSpeak(say)},d));
 const put=()=>{if(on)return;on=true;hush();const g=$('vgift'),me=$('vme'),a=g.getBoundingClientRect(),b=me.getBoundingClientRect();view().querySelector('.vicgo').style.visibility='hidden';
  const worn=()=>{if(!me.isConnected)return;g.style.visibility='hidden';wearNow(rw.kind==='item'?slotOf(rCat,rw.j):rw.kind,rCat+':'+rw.j);wearJoy(me);setTimeout(()=>{if(me.isConnected)victoryEnd(o)},1200)};
  g.style.setProperty('--fx',Math.round(b.left+b.width/2-a.left-a.width/2)+'px');g.style.setProperty('--fy',Math.round(b.top+b.height/2-a.top-a.height/2)+'px');g.classList.add('fly');setTimeout(worn,420)};
 $('twear').onclick=$('vgift').onclick=put;if($('tlater'))$('tlater').onclick=()=>{hush();victoryEnd(o)}}
function victoryEnd(o){const {rw,rCat,next}=o,more=next!=null;
 view().innerHTML=`<div class="vic vicend${o.more?' long':''}"><h2 class="endtitle">${tt('Victoire !')}</h2>
  <div class="vicduo"><div class="vicme mascot m-party">${avatarSVG('')}</div>${rw&&!wearable(rw)?`<div class="vicgift won"><span class="gbpic">${prizePic(rCat,rw)}</span></div>`:''}</div>
  ${starRow(o.ok,o.n)}${o.more||''}
  <div class="vicgo">${more?`<button class="btn main big vicnext" id="again"><span class="shadow" aria-hidden="true">${monsterSVG(next,o.cat,o.lang)}</span><b>${tt('Combattre le suivant')}</b></button>`:''}<button class="btn${more?'':' main'} big" id="done">${tt('Terminer')}</button></div></div>${o.below||''}`;
 fitBoxes(view());vicFit();mascot('party');endParty();if(o.wire)o.wire();
 if(o.guided&&more)setTimeout(()=>{if(view().querySelector('.vicend'))gSpeak(G_SAY.fight)},900);
 const on=f=>()=>{hush();if(winCheck){winCheck();winCheck=null}f()};if($('again'))$('again').onclick=on(o.again);$('done').onclick=on(o.done);if(o.after)setTimeout(o.after,o.rw?400:900)}
