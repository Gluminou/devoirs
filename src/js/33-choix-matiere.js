/* ---------- PAR-29: the subject of the first fight ---------- */
/* Glums (backlog PAR-29, FTUE redesign of 22/12, for new customers): after the first launch, the screen where the child
   picks the subject of the first fight shows three activities advised for the class, then « Toutes les matières »
   opens the others. Advised = what the official programme puts first in that class: in CP read, count and write
   numbers; in CE1 and CE2 reading or spelling and maths, then discovering the world. Only among the subjects the
   parents chose (shown()); when fewer than three of the advised ones are there, the next shown ones fill in.
   Function declarations only: the home page draws before this file runs. */
function pickAdvised(){const g=gradeNow(),S=shown().filter(k=>!catSoon(k)&&!subjectLocked(k)),
  A={CP:['lecture','maths','orthographe'],CE1:['lecture','maths','orthographe'],CE2:['maths','orthographe','science']}[g]||['lecture','maths','orthographe'];
 const out=A.filter(k=>S.includes(k));S.forEach(k=>{if(out.length<3&&!out.includes(k))out.push(k)});return out.slice(0,3)}
// PAR-47 (Glums 23/12): a child who cannot read « Orthographe » yet taps the loudspeaker of a tile (the gesture learnt
// against Pépin) and Gribouille says what is done there, in his bubble too; the tile itself still opens the subject.
function pickSays(){return{maths:tt('En mathématiques, on compte et on calcule !'),orthographe:tt('En orthographe, on apprend à bien écrire les mots !'),lecture:tt('En lecture, on lit des sons, des mots et de petites histoires !'),
 geo:tt('En géographie, on découvre la Terre et sa carte !'),science:tt('En sciences, on découvre les animaux, les plantes et le corps !'),histoire:tt('En histoire, on découvre comment on vivait avant !')}}
function pickTiles(){const adv=pickAdvised(),rest=shown().filter(k=>!adv.includes(k)),g=gradeNow();
 const tile=k=>{const t=SECTIONS[k];const lk=subjectLocked(k);return `<div class="pickcell"><button class="tile${lk?' shut':''}" data-go="#${k}" style="background:var(${t[3]})"><span class="ic">${t[0]}</span><span><b>${t[1]}</b></span>${lk?lockBadge(0):''}</button>${pickSays()[k]?`<button class="pickhear" data-hear="${k}" aria-label="${tt('Écouter')}">🔊</button>`:''}</div>`};
 return `<p class="sect pickadv">${tt('Pour bien commencer en {g}',{g:esc((GRADES.find(x=>x[0]===g)||[g,g])[1])})}</p><div class="tiles acts">${adv.map(tile).join('')}</div>
  ${rest.length?`<div class="row pickmore"><button class="btn big" id="pickall">${tt('Toutes les matières')}</button></div><div class="tiles acts pickrest" hidden>${rest.map(tile).join('')}</div>`:''}`}
function pickWire(v){v.querySelectorAll('.pickhear').forEach(h=>h.onclick=()=>{const s=pickSays()[h.dataset.hear],g=v.querySelector('.fpickg .guide'),t=g&&g.querySelector('.gbub');if(t){t.textContent=s;g.dataset.say=s}
  hush();v.querySelectorAll('.pickhear').forEach(x=>x.classList.toggle('on',x===h));gSpeak(s)});
 const b=v.querySelector('#pickall');if(!b)return;b.onclick=()=>{const r=v.querySelector('.pickrest');if(r){r.hidden=false;sfx('pop');b.closest('.pickmore').remove();if(typeof fitHome==='function')fitHome();r.scrollIntoView({behavior:'smooth',block:'nearest'})}}}
