/* ---------- BIZ-59: the questionnaires of the families' trial, one for the parents, one for the child ---------- */
/* Glums (2/1/2027): « questionnaires livrés à des moments clés de l'expérience utilisateur, un pour les parents, un pour
   l'enfant ». Only in familles.html (MM_FAMILLES) and in French: everywhere else avisOn() is false and nothing shows.
   Four moments: 1 the first monster beaten, 2 five monsters beaten or the third day of play, 3 a week, 4 four weeks. One
   new moment a day at most; a family that was already playing starts at the moment it has reached, never with the earlier ones.
   - Parents: a badge on the Parents button, a card in the Espace parents, the page #espace/avis. Answers by touching.
   - Child: on the way back home after a victory and its present, never after a defeat. Gribouille asks two or three
     questions aloud, a picture is touched. « Plus tard » puts it off to the next day, once. Nothing to win: a child
     would answer for the present. As long as one of its sentences has no recorded voice, it is not asked at all (a child of the CP
     cannot read it).
   - Nothing leaves by itself: « Envoyer mes réponses » opens the sharing panel (the clipboard on a computer). The answers are
     in devoirs.avis {d0, e:{moment:{d, p, c, late}}, sent}, so they also leave with « Copie de la progression ».
   Function declarations only: the home page draws before this file runs. */
function avisOn(){return typeof MM_FAMILLES!=='undefined'&&UIL==='fr'&&!ftueNeeded()}
function avisGet(){const A=store.get('devoirs.avis',null);return A&&typeof A==='object'&&A.e&&typeof A.e==='object'?A:null}
function avisSet(A){store.set('devoirs.avis',A)}
function avisNoms(){return ['','les premiers pas','les premiers combats','une semaine de jeu','un mois de jeu']}
// the questions of the parents: [question, choices, several answers allowed]; the last one of each moment is written, optional
function avisParents(n){const f=avatar().genre!=='m',il=f?'elle':'il',Il=f?'Elle':'Il',e=f?'e':'',M=['Lecture','Maths','Orthographe','Géographie','Science'];
 return [null,
 [["L'installation a-t-elle été facile ?",['Oui','Un peu difficile','Très difficile']],[`A-t-${il} compris quoi faire ?`,[`Tout${f?'e':''} seul${e}`,'Après un moment',"J'ai dû l'aider"]],
  [`Qu'est-ce qui l'a bloqué${e} ?`,['Rien','Comprendre la consigne','Trouver la réponse','Toucher au bon endroit'],1],[`A-t-${il} voulu continuer ?`,['Oui','Un peu','Non']]],
 [['Qui lance la partie ?',['Mon enfant','Moi','Les deux']],['Comment sont les questions ?',['Trop faciles','À son niveau','Trop difficiles']],[`Quelle matière évite-t-${il} ?`,[...M,'Aucune'],1],
  [`Quand ${il} perd, que fait-${il} ?`,[`${Il} recommence`,`${Il} s'énerve`,`${Il} arrête`,`${Il} n'a pas encore perdu`]],["Qu'est-ce qui lui plaît le plus ?",['Les combats','Les cadeaux','Le personnage','Les familiers','Les mini-jeux'],1]],
 [['Avez-vous vu un problème ?',['Aucun','Écran bloqué','Image coupée','Voix étrange','Autre'],1],[`Selon l'onglet Matières, où réussit-${il} le mieux ?`,[...M,'Je ne vois pas']],[`Et qu'est-ce qui lui pose problème ?`,[...M,'Rien','Je ne vois pas'],1],
  ["Avez-vous remarqué un progrès, à l'école ou à la maison ?",['Oui','Peut-être','Non']],['Quelle note donnez-vous au jeu ?',['1','2','3','4','5','6','7','8','9','10']]],
 [[`Joue-t-${il} encore ?`,['Souvent','De temps en temps','Plus du tout']],[`${f?'Si elle':"S'il"} joue moins, pourquoi ?`,[`${Il} joue autant`,'Trop facile','Trop difficile','Toujours pareil','Pas le temps'],1],
  [`Si le jeu disparaissait demain, ${il} serait :`,[`Très déçu${e}`,`Un peu déçu${e}`,`Pas déçu${e}`]],["Le conseilleriez-vous à d'autres parents ?",['Oui','Peut-être','Non']]]][n]}
function avisMot(n){return n===3?'Que faut-il changer en premier ?':'Un mot de plus ?'}
// the questions of the child: [question, [[choice, picture]]]
function avisEnfant(n){const s=d=>`<svg viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`,P='stroke="#2B1E3F" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"',img=(u,z)=>`<img src="art/${u}.webp" alt="" draggable="false"${z?` style="--z:${z}"`:''}>`,
  oui=['Oui',s(`<path ${P} fill="#2E9E62" d="M5 26L12 18L20 26L36 8L44 15L20 41Z"/>`)],non=['Non',s(`<path ${P} fill="#E5484D" d="M9 15L15 9L24 18L33 9L39 15L30 24L39 33L33 39L24 30L15 39L9 33L18 24Z"/>`)],
  mi=t=>[t,s(`<path ${P} fill="#FDE047" d="M4 25Q11 12 20 19T36 17L44 23Q36 37 27 30T12 32Z"/>`)],nsp=['Je ne sais pas',s(`<path ${P} fill="#FDE047" d="M12 17Q12 5 25 5Q38 5 38 17Q38 25 29 28V32H20V26Q20 22 25 20Q29 19 29 16Q29 13 25 13Q21 13 21 18ZM20 36H29V44H20Z"/>`)],
  dur=(a,b,c)=>[[a,img('mon/maths-3',.5)],[b,img('mon/maths-3',.75)],[c,img('mon/maths-3',1)]],tout=["J'aime tout",ico('heart')],
  combats=['Les combats',img('mon/maths-3')],mini=['Les mini-jeux',img('bord/lw/glouton')],fam=['Les familiers',petPicture('bonus',1,2)];
 return [null,
 [['Au début, tu savais quoi faire ?',[oui,mi('Pas toujours'),non]],["Le combat, c'était comment ?",dur('Trop facile','Bien','Trop dur')],['Tu as envie de rejouer ?',[oui,nsp,non]]],
 [["Qu'est-ce que tu préfères ?",[combats,['Les cadeaux',img('bord/lw/1f381')],mini,fam]],['Quelle matière aimes-tu le moins ?',[['La lecture',ico('lecture')],['Les maths',ico('maths')],["L'orthographe",ico('orthographe')],['La géographie',ico('geo')],['La science',ico('science')],tout]],
  ['Tu as envie de rejouer demain ?',[oui,nsp,non]]],
 [["Qu'est-ce qui t'ennuie ?",[combats,['Les exercices',ico('flash')],mini,tout]],['Les questions sont comment ?',dur('Trop faciles','Bien','Trop dures')],["Tu dirais à un copain ou une copine d'y jouer ?",[oui,nsp,non]]],
 [['Tu aimes encore jouer ?',[oui,mi('Un peu'),non]],["Qu'est-ce que tu voudrais en plus ?",[['Des monstres',img('mon/maths-3')],['Des habits',img('bord/lw/1f455')],['Des familiers',fam[1]],['Des mini-jeux',mini[1]]]]]][n]}
function avisHi(){return 'Tu veux bien me dire ce que tu penses du jeu ?'}
function avisBye(){return "Merci ! Tu m'as bien aidé."}
// every sentence Gribouille says here (tools/voix.mjs records them, in his voice)
function avisSayAll(){return [...new Set([avisHi(),avisBye(),...[1,2,3,4].flatMap(n=>avisEnfant(n).flatMap(([q,c])=>[q,...c.map(x=>x[0])]))])]}
function avisDit(t){if(gvoxHas(sayable(t),UI_VOICE))gribSpeak(t);else hush()}
function avisVoix(){return !!window.AVIS_MUET||avisSayAll().every(t=>gvoxHas(sayable(t),UI_VOICE))}

/* ---------- the moments ---------- */
function avisJours(a){return Math.round((Date.parse(today())-Date.parse(a))/864e5)}
function avisReached(d0){const T=store.get(TKEY,[]),w=T.filter(x=>x&&x.win).length,d=new Set(store.get(SLOG,[]).map(x=>x&&x.d)).size,j=avisJours(d0);return !w?0:j>=28?4:j>=7?3:w>=5||d>=3?2:1}
// opens the moment reached, if any; gives back the state (null where the questionnaires do not exist)
function avisTick(){if(!avisOn())return null;const A0=avisGet(),A=A0||{d0:[...store.get(TKEY,[]),...store.get(SLOG,[])].reduce((m,x)=>x&&x.d&&x.d<m?x.d:m,today()),e:{}};
 const r=avisReached(A.d0),open=Object.keys(A.e).map(Number),top=Math.max(0,...open);
 if(r>top&&!(top&&A.e[top].d===today())){A.e[!A0||r>2?r:top+1]={d:today()};avisSet(A)}else if(!A0)avisSet(A);
 return A}
// what waits for the parents: the two last moments opened, the oldest first; then the answers not sent yet
function avisWait(A){return !A?[]:Object.keys(A.e).map(Number).sort().slice(-2).filter(n=>!A.e[n].p)}
function avisUnsent(A){return !!A&&Object.values(A.e).some(x=>[x.p,x.c].some(y=>y&&y.t>(A.sent||0)))}
function avisBadge(pb){pb.querySelectorAll('.avn').forEach(x=>x.remove());const A=avisTick(),n=A?avisWait(A).length||+avisUnsent(A):0;if(n){pb.insertAdjacentHTML('beforeend',`<i class="avn" aria-hidden="true">${n}</i>`);pb.setAttribute('aria-label',`${tt('Espace parents')} : ${n>1?n+' questionnaires':'votre avis'}`)}}

// the first page is drawn before MM_FAMILLES exists (a later script): the badge, or the parents' page, comes once all is loaded
window.addEventListener('load',()=>{if(!avisOn())return;const h=location.hash;if(h===''||h==='#')avisBadge($('parbtn'));else if(/^#espace/.test(h)&&!$('pgate'))route()});

/* ---------- the parents ---------- */
function avisCard(){const A=avisTick(),n=A&&avisWait(A)[0];if(!n&&!avisUnsent(A))return '';
 const k=n?avisParents(n).length+1:0;
 return `<div class="avc"><img src="${GUIDE.img('wave')}" alt=""><div><b>${n?'Votre avis sur '+avisNoms()[n]:'Vos réponses sont prêtes'}</b><span>${n?k+' questions, une minute.':'Il reste à les envoyer.'}</span></div><button class="btn main" data-go="#espace/avis">${n?'Répondre':'Envoyer'}</button></div>`}
function avisScreen(){const A=avisTick();if(!A)return espaceScreen('');header('Votre avis','#espace');const n=avisWait(A)[0];if(!n)return avisFin();
 const Q=avisParents(n),D=(A.e[n].w&&A.e[n].w.a)||Q.map(()=>[]),txt=(A.e[n].w&&A.e[n].w.m)||'',nb=s=>esc(s).replace(/ (?=[?:!])/g,'\u00a0');
 view().innerHTML=`<div class="avp adult"><h2>${cap(avisNoms()[n])}</h2>${Q.map(([q,c,m],i)=>`<fieldset><legend>${i+1}. ${nb(q)}${m?' <small>plusieurs choix possibles</small>':''}</legend><div class="avo">${c.map((x,j)=>`<button type="button" data-q="${i}" data-j="${j}" aria-pressed="${D[i].includes(j)}">${esc(x)}</button>`).join('')}</div></fieldset>`).join('')}
  <label class="avm">${Q.length+1}. ${nb(avisMot(n))} <small>facultatif</small><textarea id="avmot" maxlength="600" rows="3">${esc(txt)}</textarea></label>
  <p class="note" id="avko" role="alert"></p><div class="row"><button class="btn big main" id="avgo">Envoyer mes réponses</button></div>
  <p class="note">Vos réponses restent sur cet appareil. Le bouton ouvre le partage : vous choisissez à qui les envoyer.</p>
  <div class="row"><button class="btn" id="avnon">Je ne souhaite pas répondre</button></div></div>`;
 // each touch is kept: nothing is lost if the page is left
 const keep=()=>{const B=avisGet();B.e[n].w={a:D,m:$('avmot').value.trim()};avisSet(B)};
 view().querySelectorAll('.avo button').forEach(b=>b.onclick=()=>{const i=+b.dataset.q,j=+b.dataset.j,on=D[i].includes(j);D[i]=on?D[i].filter(x=>x!==j):Q[i][2]?[...D[i],j].sort((a,b)=>a-b):[j];
  view().querySelectorAll(`[data-q="${i}"]`).forEach(x=>x.setAttribute('aria-pressed',D[i].includes(+x.dataset.j)));$('avko').textContent='';keep()});
 $('avmot').oninput=keep;
 $('avgo').onclick=()=>{if(!D.some(x=>x.length)&&!$('avmot').value.trim()){$('avko').textContent='Touchez au moins une réponse.';return}
  keep();const B=avisGet();B.e[n].p={...B.e[n].w,t:Date.now()};delete B.e[n].w;avisSet(B);avisEnvoi()};
 $('avnon').onclick=()=>{const B=avisGet();B.e[n].p={non:1};delete B.e[n].w;avisSet(B);go('#espace')}}
// the answers in plain words, every moment answered so far: this is what the parent sends
function avisTexte(){const A=avisGet(),j=d=>d.split('-').reverse().slice(0,2).join('/'),L=['Monstres Malins : notre avis',`Version ${typeof APP_RELEASE!=='undefined'?APP_RELEASE:''}, première partie le ${j(A.d0)}`];
 Object.keys(A.e).map(Number).sort().forEach(n=>{const x=A.e[n],say=(Q,a)=>Q.forEach(([q,c],i)=>{const r=(a[i]||[]).map(k=>c[k]&&(Array.isArray(c[k])?c[k][0]:c[k])).filter(Boolean);if(r.length)L.push(`- ${q} ${r.join(', ')}`)});
  if(!(x.p&&x.p.t)&&!(x.c&&x.c.t))return;L.push('',`Étape ${n}, ${avisNoms()[n]} (${j(x.d)})`);
  if(x.p&&x.p.t){L.push('Le parent :');say(avisParents(n),x.p.a);if(x.p.m)L.push(`- ${avisMot(n)} ${x.p.m}`)}
  if(x.c&&x.c.t){L.push("L'enfant :");say(avisEnfant(n),x.c.a)}});
 return L.join('\n')}
function avisFin(dit){header('Votre avis','#espace');const A=avisGet(),left=avisUnsent(A),n=avisWait(A)[0];
 view().innerHTML=`<div class="avp avfin adult"><img src="${GUIDE.img('cheer')}" alt=""><h2>${left?'Vos réponses sont gardées':'Merci !'}</h2><p>${dit||(left?'Il reste à les envoyer à la personne qui vous a donné le code.':'Votre avis nous aide à améliorer le jeu.')}</p>
  ${left?'<div class="row"><button class="btn big main" id="avgo">Envoyer mes réponses</button></div>':''}<div class="row">${!left&&n?'<button class="btn main" id="avnext">Questionnaire suivant</button>':''}<button class="btn" id="avret">Retour</button></div></div>`;
 if(left)$('avgo').onclick=avisEnvoi;if($('avnext'))$('avnext').onclick=avisScreen;$('avret').onclick=()=>go('#espace')}
// a phone or a tablet opens its sharing panel; a computer copies the text, to paste in a message
function avisEnvoi(){const t=avisTexte(),done=m=>{const A=avisGet();A.sent=Date.now();avisSet(A);avisFin(m)};
 const copy=()=>{const ok=()=>done('Réponses copiées. Collez-les dans un message à la personne qui vous a donné le code.'),no=()=>{avisFin('Copiez ce texte dans un message à la personne qui vous a donné le code.');$('avgo')?.closest('.row').insertAdjacentHTML('beforebegin',`<textarea class="avtx" rows="8" readonly>${esc(t)}</textarea>`)};
  try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}};
 if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({text:t}).then(()=>done(),e=>e&&e.name==='AbortError'?avisFin():copy());else copy()}

/* ---------- the child ---------- */
// called by homeTail: after a victory of this opening of the app, once the presents and the tips are over
function avisHome(){const T=store.get(TKEY,[]),last=T[T.length-1],id=last?last.id:'';if(window._avisT0===undefined){window._avisT0=id;return}
 if(!last||!last.win||id===window._avisT0||!avisOn())return;const t0=Date.now(),hh=location.hash;clearInterval(window._avisI);
 window._avisI=setInterval(()=>{if(location.hash!==hh||Date.now()-t0>60e3)return clearInterval(window._avisI);
  if(battle||$('tempsfini')||document.querySelector('.reveal,.ftip,[role=dialog]')||!avisVoix())return;clearInterval(window._avisI);window._avisT0=id;avisChild()},1200)}
function avisChild(){const A=avisTick();if(!A)return;const n=Math.max(0,...Object.keys(A.e).map(Number)),x=A.e[n];if(!x||x.c||x.late===today())return;
 const Q=avisEnfant(n),R=Q.map(()=>[]),el=document.createElement('div');el.id='avisenf';el.className='avk';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Ton avis');
 const save=c=>{const B=avisGet();Object.assign(B.e[n],c);avisSet(B)},off=()=>{window.removeEventListener('hashchange',off);hush();el.classList.add('out');setTimeout(()=>el.remove(),300);if($('parbtn')&&(location.hash===''||location.hash==='#'))homeTail()},
  say=t=>setTimeout(()=>{if(el.isConnected)avisDit(t)},G_IN),
  ask=i=>{const [q,c]=Q[i];el.innerHTML=`<div class="avkp"><div class="avks" role="img" aria-label="${i+1} sur ${Q.length}">${Q.map((_,k)=>`<i${k<=i?' class="on"':''}></i>`).join('')}</div>${guideHTML(q,c.length>3?'point':'think')}
   <div class="avkg n${c.length}">${c.map(([t,p],j)=>`<button data-j="${j}" aria-pressed="false"><span>${p}</span>${esc(t)}</button>`).join('')}</div>
   <div class="row"><button class="btn big main" id="avks" disabled>${i<Q.length-1?'Suivant':"J'ai fini"}</button></div></div>`;guideWire(el);say(q);
   el.querySelectorAll('.avkg button').forEach(b=>b.onclick=()=>{R[i]=[+b.dataset.j];sfx('pop');el.querySelectorAll('.avkg button').forEach(y=>y.setAttribute('aria-pressed',y===b));$('avks').disabled=false;avisDit(c[R[i][0]][0])});
   $('avks').onclick=()=>{hush();sfx('pop');if(i<Q.length-1)return ask(i+1);save({c:{a:R,t:Date.now()}});
    el.innerHTML=`<div class="avkp avki"><img src="${GUIDE.img('cheer')}" alt=""><p>${avisBye()}</p></div>`;setTimeout(()=>avisDit(avisBye()),200);setTimeout(off,2800)}};
 el.innerHTML=`<div class="avkp avki"><img src="${GUIDE.img('wave')}" alt=""><p>${esc(avisHi()).replace(' ?','\u00a0?')}</p><div class="row"><button class="btn big main" id="avkok">D'accord !</button><button class="btn big" id="avkno">Plus tard</button></div></div>`;
 document.body.appendChild(el);window.addEventListener('hashchange',off);say(avisHi());
 $('avkok').onclick=()=>{hush();sfx('pop');ask(0)};
 // the second « Plus tard » is a no: the question does not come back for this moment
 $('avkno').onclick=()=>{sfx('pop');save(x.late?{c:{non:1}}:{late:today()});off()}}
