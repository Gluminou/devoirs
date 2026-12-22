/* ---------- JEU-59: « Frise express », the mini-game of Histoire ---------- */
/* Glums (backlog JEU-59, 22/12): one mini-game per subject. For Histoire, a timeline: 3 to 5 pictures of the past are
   shown mixed up; she touches them from the oldest to the most recent, and each one goes onto the timeline under them.
   A wrong touch shakes the picture and lights the right one. A round fully in order = one point. Levels 0 to 10:
   3 pictures (0-3), 4 (4-7), 5 (8-10), and the pictures come closer in time as the level goes up.
   The pictures follow the CE1-CE2 history programme (BO n°22, 28 May 2026: Préhistoire, Gaulois and Romans, Middle
   Ages, kings, the great inventions, today). Its registration (MINI.histoire, MINI_GOAL.frise, MINI_LV.frise,
   miniArt, miniSayAll) goes with the other late games (Orthographe, Grammaire) and their ladder (MINI_LATE).
   Function declarations only: the home page draws before this file runs. */
function friseItems(){return [ // [picture, name, era]: two pictures of one era never come together (no guessing)
 ['🦕',tt('les dinosaures'),0],['🔥',tt('le premier feu'),1],['🦴',tt('les chasseurs de mammouths'),2],
 ['🖌️',tt('les peintures dans les grottes'),2],['🗿',tt('les menhirs'),3],['🏺',tt('les Gaulois'),4],
 ['🏛️',tt('les Romains'),5],['⚔️',tt('les chevaliers'),6],['🏰',tt('les châteaux forts'),6],
 ['⛵',tt('les grands voyages en bateau à voiles'),7],['👑',tt('le roi Louis XIV'),8],['🚂',tt('le premier train'),9],
 ['💡',tt("l'ampoule électrique"),10],['🚗',tt('la première voiture'),10],['✈️',tt('le premier avion'),11],
 ['📺',tt('la télévision'),12],['🚀',tt("l'homme sur la Lune"),13],['📱',tt('le téléphone portable'),14]]}
function friseLv(l){return {k:l<4?3:l<8?4:5,gap:Math.max(1,3-Math.floor(l/4))}}
function friseGoal(l){return 4+Math.floor(l/2)}
function friseGoalTxt(l){return tt('range {n} frises dans le bon ordre.',{n:friseGoal(l)})}
function friseSay(){return tt('Touche les images de la plus ancienne à la plus récente !')}
// k pictures of k different eras, at least gap eras apart (far apart first, closer ones at high levels)
function frisePick(P){const all=friseItems();for(let g=0;g<80;g++){const out=[];let tries=0;
  while(out.length<P.k&&tries++<200){const x=pick(all);if(out.every(y=>Math.abs(y[2]-x[2])>=P.gap))out.push(x)}
  if(out.length===P.k)return out.sort((a,b)=>a[2]-b[2])}
 const eras=[...new Set(all.map(x=>x[2]))],st=Math.max(1,Math.floor(eras.length/P.k));return eras.filter((_,i)=>i%st===0).slice(0,P.k).map(e=>all.find(x=>x[2]===e))}
function miniFrise(cat){const id='frise',P=friseLv(miniLv(id)),say=friseSay();let score=0,live=true,round=null,next=0;
 view().innerHTML=`<div class="minigame frise">${miniGuide(say)}${miniLevels(id)}<div class="mclockw"><i id="mclock"></i></div><div class="mscore">${MINI_STAR}<b id="mpts">0</b></div>
  <div class="frcards" id="frcards"></div><div class="frline" id="frline"><span class="frold">${esc(tt('Il y a très longtemps'))}</span><div class="frslots" id="frslots"></div><span class="frnew">${esc(tt("Aujourd'hui"))}</span></div></div>`;
 speak(say,UI_VOICE,.9);
 const draw=()=>{if(!live)return;round=frisePick(P);next=0;const mixed=shuffle(round.map((x,i)=>({x,i})));
  $('frslots').innerHTML=round.map(()=>`<span class="frslot"></span>`).join('');
  $('frcards').innerHTML=mixed.map(({x,i})=>`<button class="frcard" data-i="${i}"><span class="fremo">${x[0]}</span><span class="frtx">${esc(x[1])}</span></button>`).join('');
  $('frcards').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{if(!live||b.disabled)return;const i=+b.dataset.i;
   if(i!==next){sfx('tick');b.classList.remove('frno');void b.offsetWidth;b.classList.add('frno');const g=$('frcards').querySelector(`[data-i="${next}"]`);if(g){g.classList.add('frhint');setTimeout(()=>g.classList.remove('frhint'),900)}return}
   sfx('pop');b.disabled=true;b.classList.add('frok');const s=$('frslots').children[i];if(s){s.innerHTML=`<span class="fremo">${round[i][0]}</span>`;s.classList.add('on')}
   next++;if(next===round.length){score++;$('mpts').textContent=score;setTimeout(draw,700)}})};
 draw();
 const off=miniClock(MINI_SEC,()=>{live=false;miniEnd(id,score,()=>miniFrise(cat),pl(score,tt('{n} frise dans le bon ordre',{n:score}),tt('{n} frises dans le bon ordre',{n:score})),score>=friseGoal(miniLv(id)))});
 miniLevelsWire(id,()=>{live=false;off();miniFrise(cat)});
 window.addEventListener('hashchange',()=>{live=false;off()},{once:true})}
