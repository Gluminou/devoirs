/* ---------- diplomas (4.105, backlog JEU-04, Glums' cards of 21/12) ----------
   The last monster of a class (CP, CE1, CE2; Reception and Year 1 in English reading until CON-204) is the class's « grand boss »:
   same questions and same length as any Test, only a bigger look and a special entrance (Glums: no wall). Beating it
   gives the diploma of that class in that subject (one per dictation or reading language). When every subject shown
   (each of its languages too) has the diploma of a class, the « grand diplôme » of that class follows.
   Diplomas live in devoirs.diplomas {id: date}; id = cat|lang|class, the grand one *||class. Page #diplomes (home tile)
   shows them; each opens big, with a print button (the iPad's print sheet also saves a PDF). Drawn in code, free. */
// function declarations (not const): the home page can be drawn before this file has run
function dipAll(){return store.get('devoirs.diplomas',null)||{}}
// LOC-19: in maths, science, geography, history and for the grand one, a curriculum that is not the first one is named: cat|@en|class
function dipId(cat,lang,k){return cat+'|'+(lang||(PROG_X&&(cat==='*'||PROG_CATS.includes(cat))?PROG_X.slice(1):''))+'|'+k}
// the classes of a subject (in one language), as [class, first level, last level]
function dipRanges(cat,lang){let R=CLASS_RANGES[cat];if(R&&!Array.isArray(R))R=R[lang]||null;return R||[]}
// the class whose grand boss is the monster of level L (null if L is not the end of a class)
function bossClass(cat,lang,L){const r=dipRanges(cat,lang).find(x=>x[2]===L);return r?r[0]:null}
// every diploma there is to win for the subjects shown: [{id,cat,lang,k,L}], the grand ones last
function dipList(){const out=[],ks=[];
 shown().filter(c=>CLASS_RANGES[c]&&!catSoon(c)).forEach(cat=>catLangs(cat).forEach(lang=>dipRanges(cat,lang).forEach(([k,,b])=>{out.push({id:dipId(cat,lang,k),cat,lang,k,L:b});if(!ks.includes(k))ks.push(k)})));
 // grand diplomas for the French classes only (English Reception / Year 1 existed in one subject: no « all subjects » there)
 ks.filter(k=>['CP','CE1','CE2'].includes(k)).forEach(k=>out.push({id:dipId('*','',k),cat:'*',lang:'',k,grand:1}));return out}
// a grand diploma is won when every subject (and language) that has this class has its diploma
function dipGrandDone(k,D){const l=dipList().filter(x=>!x.grand&&x.k===k);return l.length>0&&l.every(x=>D[x.id])}
// after a won Test at level L: the new diplomas (ids), already saved
function diplomaWin(cat,lang,L){const k=bossClass(cat,lang,L);if(!k)return [];const D=dipAll(),id=dipId(cat,lang,k),got=[];
 if(!D[id]){D[id]=today();got.push(id)}
 const gr=dipId('*','',k);if(got.length&&!D[gr]&&dipGrandDone(k,D)){D[gr]=today();got.push(gr)}
 if(got.length){store.set('devoirs.diplomas',D);store.set('devoirs.dipdue',[...dipDue(),...got]);got.forEach(i=>track('diplome',{id:i}))}return got}
/* JEU-158 (Glums 27/12, « l'écran du déblocage du diplôme a été skippé »): « Jouer ! » under a mini-game, or « Voir mon album »
   under a sticker, left the victory for good, and the ceremony with it. devoirs.dipdue = the diplomas won whose ceremony she
   has not closed yet: it comes before the game or the album opens (diplomaFirst), else back on home (pendingReveals). */
function dipDue(){const D=dipAll();return (store.get('devoirs.dipdue',null)||[]).filter(id=>D[id])}
function diplomaFirst(then){const d=dipDue();if(d.length)setTimeout(()=>diplomaReveal(d,then),450);else then()}
function dipParse(id){const [cat,lang,k]=id.split('|');return{cat,lang,k,grand:cat==='*'}}
// the curriculum of a diploma won in another one than the app's (LOC-19), by the name of its language
function dipProg(cat,lang){if(!PROG0||!(cat==='*'||PROG_CATS.includes(cat)))return '';const l=lang?String(lang).slice(1):PROG0;return l!==UIL&&UI_LANGS[l]?' · '+UI_LANGS[l].name:''}
// its class as that country calls it: « CP » in the English app for a French diploma, « Year 2 » in the French app
function dipClass(cat,lang,k){const l=dipProg(cat,lang)?lang?String(lang).slice(1):PROG0:'';return !l?CLASS_NAME(k):l==='fr'?k:(I18N[l]||{})[k]||k}
function dipSubject(cat,lang){return SECTIONS[cat]?SECTIONS[cat][1]+(lang&&LANGS[lang]?' · '+langTitle(lang):'')+dipProg(cat,lang):''}
// a diploma she has that the subjects and the language of today do not list any more (LOC-19; CON-204: Reception and Year 1 of the English Lecture): it stays on her page
function dipKept(D,L){const known=new Set(L.map(x=>x.id));return Object.keys(D).filter(id=>!known.has(id)).map(id=>({id,...dipParse(id)})).filter(x=>x.grand?PROG0:x.cat==='lecture'&&/^(Reception|Year 1)$/.test(x.k)||PROG0&&PROG_CATS.includes(x.cat)&&isShown(x.cat))}
function dipDate(d){try{return new Date(d+'T12:00:00').toLocaleDateString(UI_LOC,{day:'numeric',month:'long',year:'numeric'})}catch(e){return d}}
// the diploma itself: parchment, her name and character, the class and subject, the date, Gribouille's signature
/* JEU-15 (Glums 2026-12-22: the diplomas page and its icons out of the art direction): drawings already in the app, no
   new art. The subject's drawn icon (ico) instead of its emoji, the medal of the word pictures for a grand diploma, the
   gold star coin as the seal; on the home tile a small diploma (cream, gold edge) carries the subject's icon. */
function dipArt(f){return `<img src="art/bord/lw/${f}.webp" alt="" draggable="false">`}
function dipIcon(cat,grand){return grand?`<span class="dipart">${dipArt('1f3c5')}</span>`:`<span class="dipart">${ico(cat)||(SECTIONS[cat]||['📜'])[0]}</span>`}
function dipThumb(x){return x.grand?`<span class="dipth grand">${dipArt('1f3c5')}</span>`:`<span class="dipth">${ico(x.cat)}</span>`}
function diplomaCard(id,date){const {cat,lang,k,grand}=dipParse(id),who=heroName()||childName()||'';
 const what=grand?tt('pour avoir terminé le {classe} dans toutes ses matières !',{classe:dipClass(cat,lang,k)+dipProg(cat,lang)})
  :tt('pour avoir terminé le {classe} en {matiere}',{classe:dipClass(cat,lang,k),matiere:dipSubject(cat,lang)});
 return `<div class="dipl${grand?' grand':''}"><div class="dipin">
  <div class="dipico">${dipIcon(cat,grand)}</div>
  <div class="diptitle">${grand?tt('Grand diplôme'):tt('Diplôme')}</div>
  ${who?`<div class="dipto">${tt('décerné à')}</div><div class="dipname">${esc(who)}</div>`:''}
  <div class="dipwhat">${esc(what)}</div>
  <div class="dipfoot"><span class="dipdate">${esc(dipDate(date||today()))}</span><span class="dipsign"><img src="${GUIDE.img('cheer')}" alt=""><span>${tt('Signé : {name}',{name:esc(GUIDE.name)})}</span></span></div>
  <div class="dipseal" aria-hidden="true">${dipArt('1fa99')}</div></div></div>`}
// what the ceremony says, recorded by tools/voix.mjs (SON-17)
const dipSay=(grand,k)=>grand?tt('Bravo ! Tu as terminé le {classe} dans toutes tes matières. Voici ton grand diplôme !',{classe:CLASS_NAME(k)}):tt('Bravo ! Tu as battu le grand boss. Voici ton diplôme !');
function diplomaSayAll(){return[dipSay(false),...['CP','CE1','CE2','Reception','Year 1','Year 2'].map(k=>dipSay(true,k))]}
// the ceremony after the victory: one diploma at a time
function diplomaReveal(ids,after){if(!ids||!ids.length){if(after)after();return}const id=ids[0],{grand,k}=dipParse(id);
 const old=$('dipshow');if(old)old.remove();const el=document.createElement('div');el.className='reveal dipshow';el.id='dipshow';el.setAttribute('role','dialog');
 el.innerHTML=`<div class="rays"></div><div class="flash"></div><div class="dipstage">${diplomaCard(id,dipAll()[id])}</div>
  <div class="rbtns"><button class="btn main big" id="dipsee">📜 ${tt('Voir mes diplômes')}</button><button class="btn big" id="dipok">${tt('Super !')}</button></div>
  <div class="confetti">${Array.from({length:60},(_,i)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1-.3).toFixed(2)};--r:${Math.round(Math.random()*720)}deg;--d:${(1.7+i%5*.06).toFixed(2)}s;background:${['#F5C542','#F472B6','#60A5FA','#34D399','#F97316'][i%5]}"></i>`).join('')}</div>`;
 document.body.appendChild(el);sfx('bigfanfare');
 setTimeout(()=>gSpeak(dipSay(grand,k)),900);
 const close=next=>{store.set('devoirs.dipdue',dipDue().filter(x=>x!==id));hush();el.classList.add('out');el.removeAttribute('id');setTimeout(()=>el.remove(),300);next()};
 $('dipok').onclick=()=>close(()=>setTimeout(()=>diplomaReveal(ids.slice(1),after),350));
 $('dipsee').onclick=()=>close(()=>go('#diplomes'))}
// print one diploma alone (print CSS hides the rest of the page)
function diplomaPrint(id){const old=$('dprint');if(old)old.remove();const d=document.createElement('div');d.id='dprint';d.innerHTML=diplomaCard(id,dipAll()[id]);document.body.appendChild(d);document.body.classList.add('printing');
 const done=()=>{document.body.classList.remove('printing');d.remove();window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);
 // let the character's picture load before the print sheet opens
 setTimeout(()=>{try{window.print()}catch(e){done()}},400)}
// the page « Mes diplômes »: the ones she has (the grand ones first), then what is next in each subject
function diplomasScreen(open){header(tt('Mes diplômes'),'#');const D=dipAll(),L=dipList(),have=[...L.filter(x=>D[x.id]),...dipKept(D,L)].sort((a,b)=>(b.grand||0)-(a.grand||0)||String(D[b.id]).localeCompare(String(D[a.id])));
 if(open&&D[open]){view().innerHTML=`<div class="dipbig">${diplomaCard(open,D[open])}</div><div class="row"><button class="btn main big" id="dprintb">${tt('Imprimer')}</button><button class="btn big" id="dback">${tt('Mes diplômes')}</button></div>
  <p class="heard">${tt("Sur l'iPad, la fenêtre d'impression permet aussi d'enregistrer le diplôme en PDF.")}</p>`;
  $('dprintb').onclick=()=>diplomaPrint(open);$('dback').onclick=()=>go('#diplomes');header(tt('Mes diplômes'),'#diplomes');return}
 // next diploma per subject (and language): the first class not won yet whose grand boss is still
 // ahead (JEU-191: an English child placed in Year 2 kept the Reception one, « 18 / 9 », that she could no longer win)
 const next=[];shown().filter(c=>CLASS_RANGES[c]&&!catSoon(c)).forEach(cat=>catLangs(cat).forEach(lang=>{const l=L.filter(y=>!y.grand&&y.cat===cat&&y.lang===lang&&!D[y.id]),n=level(cat,lang||undefined),x=l.find(y=>y.L>=n)||l[0];if(x)next.push(x)}));
 // JEU-140: a diploma of the next class waits behind a padlock, « Niveau CE1 »
 const soon=x=>x.L>stopTop(x.cat,x.lang||undefined);next.sort((a,b)=>soon(a)-soon(b));
 view().innerHTML=`${have.length?`<div class="diplist">${have.map(x=>`<button class="dipmini" data-d="${esc(x.id)}" aria-label="${esc(x.grand?tt('Grand diplôme'):tt('Diplôme'))}">${diplomaCard(x.id,D[x.id])}</button>`).join('')}</div>`
  :`<div class="dipnone"><img src="${GUIDE.img('point')}" alt="" draggable="false"><p>${G_SAY.dipNone}</p></div>`}
  ${misVitrine()}
  ${next.length?`<p class="sect">${tt('Les prochains diplômes')}</p><div class="dipnext">${next.map(x=>{if(soon(x))return `<div class="dipn soon" style="--dc:var(--t-${x.cat})"><span class="dipni">${ico(x.cat)||SECTIONS[x.cat][0]}</span><span><b>${esc(dipSubject(x.cat,dipParse(x.id).lang))}</b><small>${tt('Niveau {classe}',{classe:CLASS_NAME(x.k)})}</small></span>${lockBadge(0)}</div>`;const n=level(x.cat,x.lang||undefined),p=Math.max(0,Math.min(100,Math.round(100*n/(x.L+1))));return `<button class="dipn" data-go="#${x.cat}/test${x.lang?'/'+x.lang:''}" style="--dc:var(--t-${x.cat})" aria-label="${esc(tt('Aller au combat : {s}',{s:dipSubject(x.cat,dipParse(x.id).lang)}))}"><span class="dipni">${ico(x.cat)||SECTIONS[x.cat][0]}</span><span><b>${esc(dipSubject(x.cat,dipParse(x.id).lang))}</b><small>${tt('Diplôme du {classe} : bats le grand boss du niveau {L}',{classe:CLASS_NAME(x.k),L:x.L+1})}</small><span class="dipbar" aria-hidden="true"><i style="width:${p}%"></i></span></span><span class="dipnl">${n} / ${x.L+1}</span><span class="dipgo" aria-hidden="true">›</span></button>`}).join('')}</div>`:''}`; // JEU-127 (Glums 26/12): her stamps and medals come before the next diplomas, right under the ones she won
 // SON-28: said when she comes (not over the tip of a first visit) and when he is touched
 const dn=view().querySelector('.dipnone img');if(dn){dn.onclick=()=>{sfx('pop');gSpeak(G_SAY.dipNone)};setTimeout(()=>{if(dn.isConnected&&!$('ftip'))gSpeak(G_SAY.dipNone)},1200)}
 view().querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>go('#diplomes/'+encodeURIComponent(b.dataset.d)));
 // Glums 22/12: a « next diploma » box goes to that subject's Test (its language for Dictée and Lecture)
 view().querySelectorAll('.dipn[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))}
