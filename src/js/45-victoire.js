/* ---------- PAR-82: the end of a won Test, one thing to do at a time ---------- */
/* Glums (26/12, from an iPad): « typiquement trop de texte, difficile de comprendre quoi faire », even for a child used to
   the app. The level, the score in figures, the name of the present, the next monster, three buttons and Gribouille's bubble
   were all on one page. Now, three moments, each with one clear action and a short word on its button:
     1. the closed present (gearReveal, unchanged);
     2. something to wear: her character, the present, « Je le mets ! »; a hand shows the gesture (victoryWear);
     3. « Victoire ! » (victoryEnd), redone for JEU-200 (Glums 01/01, mockups validated 02:52 UTC): what is WON is a big gold
        card, « Tu gagnes ! »; the beaten monster stands beside her, tilted, with no card and nothing over its head,
        « Divizou est battu ! »; she keeps her arms up as long as the page stays. No row of stars: an empty one looked
        like a bad mark. Then « Combattre le suivant » with the shadow of the next monster, « Terminer ».
   One single screen for every subject: battleEnd (10) and the trial fight, trialEnd (21), both come here.
   o = {ok, n, cat, lang, next: level of the next monster (null: none left in her class), rw + rCat: the present and its
   subject, first: her very first fight, guided: Gribouille speaks (first fight of a subject), again, done, after: what comes
   last (diplomas), more: lines to keep above the buttons, wire, beat: level of the monster just beaten (null: none shown),
   start: a starting fight (JEU-206), so no victory and no present: « On commence ici ! » and the first real monster, which
   waits for her; with at least one right answer it is a small party all the same} */
// a star (the stars of the daily challenges, 46)
function star5(){return Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?9.6:20;return (24+q*Math.cos(a)).toFixed(1)+' '+(25+q*Math.sin(a)).toFixed(1)}).join(' ')}
// JEU-200: the ribbon that carries the title of an end page (victory, exercise); c = its colour, d = one darker shade
const ribbonSVG=(c,d)=>`<svg viewBox="0 0 640 150" aria-hidden="true"><g stroke="#2B1E3F" stroke-width="6" stroke-linejoin="round"><path d="M8 44L112 44 112 138 8 138 40 91Z" fill="${d}"/><path d="M632 44L528 44 528 138 632 138 600 91Z" fill="${d}"/><path d="M78 116L112 138 112 116Z" fill="#2B1E3F"/><path d="M562 116L528 138 528 116Z" fill="#2B1E3F"/><path d="M78 18Q320 4 562 18L562 118Q320 104 78 118Z" fill="${c}"/></g><path d="M102 38Q160 33 210 31" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".75"/></svg>`;
const wearable=r=>!!r&&(r.kind==='item'||r.kind==='shoes'||r.kind==='robe');
// the present first, if there is one, then the rest; the page stays empty until then
function victoryStart(o){view().innerHTML='';document.body.classList.add('nocorner','vicpage');chronoPlace();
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
// her own familiar beside her, drawn apart: her picture then keeps the same size with or without it
const vicPet=()=>{const p=myPet();return p?`<div class="vpet">${petPicture(p.cat,p.i,p.stage)}</div>`:''};
const vicConf=()=>{let r=11;const R=()=>(r=(r*9301+49297)%233280)/233280;return `<div class="vconf" aria-hidden="true">${Array.from({length:24},(_,i)=>`<i style="left:${(R()*100).toFixed(1)}%;top:${(R()*78).toFixed(1)}%;transform:rotate(${Math.round(R()*360)}deg);background:${['#FDE047','#F472B6','#38BDF8','#86EFAC','#F97316','#fff'][i%6]}"></i>`).join('')}</div>`};
const vicStar=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-10 2.8-3.9 9.5-3.1 4.6 1.5 5.9 8.1 0 4.8-5.9 8.1-4.6 1.5-9.5-3.1-2.8-3.9Z" fill="#FDE047" stroke="#2B1E3F" stroke-width="1.7" stroke-linejoin="round"/>`;
function victoryEnd(o){const {rw,rCat,next,start}=o,joy=!start||o.ok>0,more=next!=null,nm=L=>esc(monsterName(L,o.cat,o.lang)),foe=start?next:o.beat;
 view().innerHTML=`<div class="vicend${start?' start':''}${rw?'':' alone'}${foe==null?' nofoe':''}" style="--tc:var(--t-${o.cat})">${joy?vicConf():''}
  <h2 class="ribbon${start?' long':''}">${start?ribbonSVG('#24965F','#1A7147'):ribbonSVG('#FFC93C','#E39A0B')}<span>${start?tt('On commence ici !'):tt('Victoire !')}</span></h2>
  <div class="vscene">${foe!=null?`<div class="vfoe"><div class="vmon">${monsterSVG(foe,o.cat,o.lang)}</div><span class="vlab">${start?tt("{name} t'attend !",{name:nm(foe)}):tt('{name} est battu !',{name:nm(foe)})}</span></div>`:''}
   <div class="vhero"><div class="mascot joy">${avatarSVG('',0,null,{noPet:true})}</div>${vicPet()}</div>
   ${rw?`<div class="vwin"><span class="vlab">${tt('Tu gagnes !')}</span><svg class="vspark" viewBox="0 0 100 100" aria-hidden="true">${vicStar(4,40,.62)+vicStar(97,20,.8)+vicStar(98,74,.55)}</svg><div class="vcard"><div class="vpic k-${rw.kind}">${prizePic(rCat,rw)}</div><b>${esc(cap(rw.name||''))}</b></div></div>`:''}</div>
  ${o.more?`<div class="vmore">${o.more}</div>`:''}
  <div class="exgo">${more?`<button class="btn main big vnext" id="again">${start?'':`<i aria-hidden="true">${monsterSVG(next,o.cat,o.lang)}</i>`}<b>${start?tt('Combattre {name}',{name:nm(next)}):tt('Combattre le suivant')}</b></button>`:''}<button class="btn${more?'':' main'} big" id="done">${tt('Terminer')}</button></div></div>`;
 scrollTo(0,0);if(joy){mascot('party');endParty()}if(o.wire)o.wire();
 if(o.guided&&more)setTimeout(()=>{if(view().querySelector('.vicend'))gSpeak(start?G_SAY.redoEnd:G_SAY.fight)},900);
 const on=f=>()=>{hush();if(winCheck){winCheck();winCheck=null}f()};if($('again'))$('again').onclick=on(o.again);$('done').onclick=on(o.done);if(o.after)setTimeout(o.after,o.rw?400:900)}
