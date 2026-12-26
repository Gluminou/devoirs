/* ---------- CON-157: Orthographe opens with the 7th monster of Lecture ---------- */
/* Glums (26/12): a beginner of CP cannot spell before reading (« très, trés, trèx, trè » was one of the first questions of
   the game). His idea: Orthographe is an unlock of Lecture. The 7th monster (row 7 of the Excel) gives its present, then
   opens the subject. Until then its tile stays on the home page with a padlock, and shows the monster to beat.
   Never closed for: CE1 and CE2, a family without Lecture, a child who has already played it, a parent who opened it
   (« Choix des matières »). devoirs.orthopen: "new" = just won, its scene still to show; "parent"; 1 = open for good (an
   easier level given back later must not close it again).
   Function declarations only: the home page draws before this file runs. */
function orthAt(){return 7}
function orthPlayed(){const o='orthographe',L=['',...new Set([...Object.keys(LANGS),...profLangs()])];
 if([o,'dictee'].some(c=>L.some(l=>level(c,l||undefined)>0||store.get(placeKey(c,l),null)||runGet(c,l))))return true;
 // the journal of her sessions forgets the oldest ones: remember it now
 if((store.get(SLOG,[])||[]).some(e=>e&&isAct(e,o))){store.set('devoirs.orthopen',1);return true}
 return false}
function orthLocked(){if(gradeNow()!=='CP'||!isShown('orthographe')||!isShown('lecture')||store.get('devoirs.orthopen',null))return false;
 return !catLangs('lecture').some(l=>level('lecture',l)>=orthAt())&&!orthPlayed()}
function subjectLocked(c){return c==='orthographe'&&orthLocked()}
// battleEnd: a won Lecture fight; was = locked before it
function orthWon(cat,lang,was){if(!was||cat!=='lecture'||level(cat,lang)<orthAt())return false;store.set('devoirs.orthopen','new');return true}
function orthDue(){return store.get('devoirs.orthopen',null)==='new'&&isShown('orthographe')}
// the page behind the padlock: her Lecture monsters up to the one that opens it
function orthLockPage(){const l=catLangs('lecture').slice().sort((a,b)=>level('lecture',b)-level('lecture',a))[0],n=level('lecture',l),N=orthAt();header(CATS.orthographe.name,'#');
 view().innerHTML=`<div class="orthlock"><div class="olpic" style="background:var(${SECTIONS.orthographe[3]})"><span class="ic">${SECTIONS.orthographe[0]}</span>${lockBadge(0)}</div>
  ${guideHTML(G_SAY.orthLock,'point')}
  <div class="olrow" role="img" aria-label="${ofN(n,N)}">${Array.from({length:N},(_,L)=>`<span class="${L<n?'won':L===n?'now':''}${L===N-1?' last':''}">${L<n?monsterSVG(L,'lecture',l):`<span class="shadow">${monsterSVG(L,'lecture',l)}</span>`}</span>`).join('')}</div>
  <div class="row"><button class="btn main big" id="olgo"><span class="ic">${SECTIONS.lecture[0]}</span> ${tt('Lecture')}</button></div></div>`;
 icoify(view());guideWire(view());setTimeout(()=>{if(view().querySelector('.orthlock'))gSpeak(G_SAY.orthLock)},600);$('olgo').onclick=()=>go('#lecture')}
// the scene, after the present of the monster: the padlock opens, the subject shines. Shut before it, it comes back on home
function orthReveal(after){if($('orthshow'))return;if(!orthDue()){if(after)after();return} // already on screen (home drawn twice): nothing more to do
 const el=document.createElement('div');el.className='reveal orthshow';el.id='orthshow';el.setAttribute('role','dialog');el.setAttribute('aria-label',tt('Nouvelle matière !'));
 el.innerHTML=`<div class="rays"></div><div class="flash"></div>
  <div class="olpic" style="background:var(${SECTIONS.orthographe[3]})"><span class="ic">${SECTIONS.orthographe[0]}</span><span class="olk shut">${lockSVG(false)}</span><span class="olk open">${lockSVG(true)}</span></div>
  <div class="rtext"><div class="rtitle">${tt('Nouvelle matière !')}</div><div class="rname">${CATS.orthographe.name}</div></div>
  <div class="rbtns"><button class="btn main big" id="osgo">${tt('Jouer !')}</button><button class="btn big" id="oslater">${tt('Plus tard')}</button></div>
  <div class="confetti">${Array.from({length:50},(_,i)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1-.3).toFixed(2)};--r:${Math.round(Math.random()*720)}deg;--d:${(1.7+i%5*.06).toFixed(2)}s;background:${['#F5C542','#F472B6','#60A5FA','#34D399','#F97316'][i%5]}"></i>`).join('')}</div>`;
 document.body.appendChild(el);icoify(el);track('deblocage_vu',{c:'orthographe',v:0,type:'matiere'});setTimeout(()=>{if(el.isConnected)sfx('bigfanfare')},1200);
 setTimeout(()=>{if(el.id)gSpeak(G_SAY.orthOpen)},2300);
 const close=next=>{store.set('devoirs.orthopen',1);hush();el.classList.add('out');el.removeAttribute('id');setTimeout(()=>el.remove(),300);if(next)next()};
 $('osgo').onclick=()=>close(()=>go('#orthographe'));$('oslater').onclick=()=>close(after)}
// parents, « Choix des matières »: open it now, or leave it to Lecture
function orthParentHTML(){const byHand=store.get('devoirs.orthopen',null)==='parent';if(!orthLocked()&&!byHand)return '';
 return `<p class="note" style="text-align:left;margin:0">${tt("L'orthographe s'ouvre toute seule quand ton enfant a battu {n} monstres de Lecture.",{n:orthAt()})}</p>
  <div class="chips"><button class="chip" id="orthnow" aria-pressed="${byHand}">${tt("Ouvrir l'orthographe dès maintenant")}</button></div>`}
function orthParentWire(redraw){const b=$('orthnow');if(!b)return;b.onclick=()=>{store.set('devoirs.orthopen',b.getAttribute('aria-pressed')==='true'?null:'parent');sfx('pop');redraw()}}
