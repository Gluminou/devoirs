/* ---------- PAR-27: choose the first familiar among three eggs ---------- */
/* Glums (backlog PAR-27, FTUE redesign of 22/12, for new customers): the first familiar (PAR-26) comes out of an egg the
   child chooses among three. Advised « à adapter, avec des familiers déjà dessinés »: the three eggs are the first
   familiars of three subjects she has (the egg colour of each subject, as in the hatching scene); nothing is drawn.
   eggChoice(done) shows the three eggs; a tap picks one, the other two leave, and done({cat, i}) is called: the
   caller (PAR-26) saves the familiar and plays the usual hatching. Not plugged in until PAR-26 exists.
   Function declarations only: the home page draws before this file runs. */
function eggChoiceCats(){const pref=['maths','dictee','geo','science','lecture','histoire','orthographe','grammaire'],S=shown().filter(c=>PETS[c]&&PETS[c].length);
 return pref.filter(c=>S.includes(c)).slice(0,3)}
function eggChoice(done){const cats=eggChoiceCats();if(!cats.length){done(null);return}const old=$('eggpick');if(old)old.remove();
 const el=document.createElement('div');el.id='eggpick';el.className='eggpick';el.setAttribute('role','dialog');el.setAttribute('aria-label',tt('Choisis ton œuf !'));
 el.innerHTML=`<div class="epg">${guideHTML(tt('Choisis ton œuf ! Un petit compagnon est caché dedans.'),'point')}</div>
  <div class="eggs">${cats.map((c,k)=>`<button class="eggb" data-c="${c}" style="--k:${k}" aria-label="${esc(tt('Œuf {n}',{n:k+1}))}"><span class="eggi">${eggSVG(c)}</span></button>`).join('')}</div>`;
 document.body.appendChild(el);guideWire(el);document.body.classList.add('nocorner');setTimeout(()=>{if(el.isConnected)gSpeak(tt('Choisis ton œuf ! Un petit compagnon est caché dedans.'))},G_IN);
 let picked=false;el.querySelectorAll('.eggb').forEach(b=>b.onclick=()=>{if(picked)return;picked=true;hush();sfx('pop');track('oeuf_choisi',{c:b.dataset.c});
  el.classList.add('picked');b.classList.add('on');setTimeout(()=>{el.classList.add('out');document.body.classList.remove('nocorner');setTimeout(()=>{el.remove();done({cat:b.dataset.c,i:0})},300)},900)})}
