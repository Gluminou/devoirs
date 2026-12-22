/* ---------- PAR-29: the subject of the first fight ---------- */
/* Glums (backlog PAR-29, FTUE redesign of 22/12, for new customers): after the first launch, the screen where the child
   picks the subject of the first fight shows three activities advised for the class, then « Toutes les matières »
   opens the others. Advised = what the official programme puts first in that class: in CP read, count and write
   numbers; in CE1 and CE2 reading or spelling and maths, then discovering the world. Only among the subjects the
   parents chose (shown()); when fewer than three of the advised ones are there, the next shown ones fill in.
   Function declarations only: the home page draws before this file runs. */
function pickAdvised(){const g=String(store.get('devoirs.grade','CP')||'CP'),S=shown().filter(k=>!catSoon(k)),
  A={CP:['lecture','maths','orthographe'],CE1:['lecture','maths','orthographe'],CE2:['maths','orthographe','science']}[g]||['lecture','maths','orthographe'];
 const out=A.filter(k=>S.includes(k));S.forEach(k=>{if(out.length<3&&!out.includes(k))out.push(k)});return out.slice(0,3)}
function pickTiles(){const adv=pickAdvised(),rest=shown().filter(k=>!adv.includes(k)),g=String(store.get('devoirs.grade','CP')||'CP');
 const tile=k=>{const t=SECTIONS[k];return `<button class="tile" data-go="#${k}" style="background:var(${t[3]})"><span class="ic">${t[0]}</span><span><b>${t[1]}</b></span></button>`};
 return `<p class="sect pickadv">${tt('Pour bien commencer en {g}',{g:esc((GRADES.find(x=>x[0]===g)||[g,g])[1])})}</p><div class="tiles acts">${adv.map(tile).join('')}</div>
  ${rest.length?`<div class="row pickmore"><button class="btn big" id="pickall">${tt('Toutes les matières')}</button></div><div class="tiles acts pickrest" hidden>${rest.map(tile).join('')}</div>`:''}`}
function pickWire(v){const b=v.querySelector('#pickall');if(!b)return;b.onclick=()=>{const r=v.querySelector('.pickrest');if(r){r.hidden=false;sfx('pop');b.closest('.pickmore').remove();if(typeof fitHome==='function')fitHome();r.scrollIntoView({behavior:'smooth',block:'nearest'})}}}
