// CON-83, « Avec des objets »: a button in the exercise (never in a fight) opens a mat where the child moves things to
// understand the question. First mat: « Dizaines et unités ». Loose counters on one side, a box of ten in the middle, the
// packets made on the other. A counter goes in the box with a tap or a finger slid to it; the tenth closes the box, which
// becomes a packet: one ten. At most 19 counters are loose (47 = 3 packets ready, 17 counters), so there is always one
// packet to make, never forty counters to carry. The mat shows the packets and the counters left, not the number: she
// writes it herself.
const objBtn=()=>`<button class="btn" id="obgo" aria-expanded="false"><i class="jet"></i> ${tt('Avec des objets')}</button>`;
// CON-188 (Glums 01/01/2027, « garder cette option pour au début et l'enlever par la suite », on the line of « Écouter »): the
// mat is for the first two levels of an exercise, until it is mastered; it comes back when a monster sleeps and she gets help
const objOpen=t=>cdHelp('maths',t)||mStep(t)<2&&!exMastered('maths',t,exLast('maths',t));
function objWire(q){const go=$('obgo'),mat=$('obmat');if(!go)return;
 go.onclick=()=>{const on=go.getAttribute('aria-expanded')!=='true';objVoice.last='';go.setAttribute('aria-expanded',on);sfx('pop');view().classList.toggle('obon',on);if(typeof hush==='function')hush();
  if(on){const o=q.obj,tens=typeof o==='number'||o.k==='tens';if(typeof o==='number')objTens(mat,o);else if(o.k==='tens')objTens(mat,o.n,o.p);else if(o.k==='fill')objFill(mat,o);
   else if(o.k==='share')objShare(mat,o);else if(o.k==='story')objStory(mat,o);else objMove(mat,o)}else mat.innerHTML=''}}
// the two sentences of the first mat
const objSay=()=>[tt('Mets les jetons dans la boîte. À dix, elle se ferme.'),tt('Dix jetons, ça fait un paquet : une dizaine !')];
// Glums' OK 25/12 14:53: every mat says its message aloud when it changes (narrator voice, recorded by tools/voix.mjs
// from objSayAll, which lists every message of every mat with every number the generators can give)
function objVoice(t){if(!t||t===objVoice.last)return;objVoice.last=t;speak(t,UI_VOICE,.8)}
const objLeft=j=>tt('Il reste {j} : pas assez pour un paquet.',{j:pl(j,tt('{n} jeton',{n:j}),tt('{n} jetons',{n:j}))});
const objTake=b=>b===1?tt('Retire un jeton.'):tt('Retire {b} jetons, un par un.',{b});
function objSayAll(){const N=a=>Array.from({length:30},(_,n)=>n).map(a);
 return [...objSay(),...Array.from({length:9},(_,j)=>objLeft(j+1)),tt('Tous les jetons sont dans les paquets.'),
  ...N(c=>tt('Il en reste {c}. Combien en as-tu retiré ?',{c})),tt('Tu en as retiré trop : touche un jeton retiré pour le remettre.'),tt('Il n’y a plus de jetons : ouvre un paquet de dix !'),tt('Pour retirer un jeton, touche-le.'),
  ...N(b=>tt('Tu en as retiré {b}. Combien en reste-t-il ?',{b})),...N(objTake),
  tt('Ta boîte est prête. Trouve la même !'),tt('Il y en a un de trop : retire-le.'),...Array.from({length:18},(_,j)=>tt('Prépare une boîte de {n} objets.',{n:j+3})),
  tt('Mets les deux groupes dans le panier, un par un.'),tt('Touche chaque objet : il va dans le panier. Compte en même temps.'),tt('Tout est dans le panier. Combien en as-tu compté ?'),
  tt('Remplis les cases vides, une par une.'),tt('Tout est rempli. Combien de jetons as-tu ajoutés ?'),
  tt('Touche les jetons, un par un : chacun va dans la part suivante.'),tt('Tout est partagé. Combien chacun en a-t-il ?'),
  tt('À toi de compter : combien y en a-t-il maintenant ?'),tt('Regarde ce qui se passe dans l’histoire.')]}
// CON-102: an addition of tens (22 + 17) starts with all the packets of both numbers and the loose counters together
function objTens(mat,n,p0){const t=Math.floor(n/10),u=n%10,start=p0!=null?p0:Math.max(0,t-1);let packs=start,loose=n-start*10,box=0,busy=false;
 const pack=k=>`<span class="opack${k?' new':''}">${'<i></i>'.repeat(10)}</span>`;
 const msg=()=>busy?objSay()[1]:loose+box<10?(loose+box?objLeft(loose+box):tt('Tous les jetons sont dans les paquets.')):objSay()[0];
 const draw=k=>{mat.innerHTML=`<div class="omat${t>5?' many':''}"><div class="oz ol"><small>${tt('Jetons')}</small><div class="ojs">${`<button class="jet" aria-label="${esc(tt('Un jeton'))}"></button>`.repeat(loose)}</div></div>
   <div class="oz ob"><small>${tt('Boîte de dix')}</small><div class="obox${busy?' full':''}">${Array.from({length:10},(_,j)=>`<span>${j<box?'<i class="jet"></i>':''}</span>`).join('')}</div></div>
   <div class="oz op"><small>${tt('Paquets de dix')}</small><div class="opks">${Array.from({length:packs},(_,j)=>pack(k&&j===packs-1)).join('')}</div></div>
   <p class="omsg">${esc(msg())}</p></div>`;objVoice(msg());wire()};
 const put=()=>{if(busy||!loose||box>9)return;loose--;box++;sfx('pop');if(box<10)return draw();
  busy=true;draw();setTimeout(()=>{if(!mat.isConnected||!mat.firstChild)return;busy=false;box=0;packs++;sfx('good');draw(true)},1300)};
 const wire=()=>mat.querySelectorAll('.ojs .jet').forEach(b=>{let x0=0,y0=0,mv=false;
  b.onpointerdown=e=>{x0=e.clientX;y0=e.clientY;mv=false;try{b.setPointerCapture(e.pointerId)}catch(x){}b.classList.add('drag')};
  b.onpointermove=e=>{if(!b.classList.contains('drag'))return;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.hypot(dx,dy)>8)mv=true;b.style.transform=`translate(${dx}px,${dy}px) scale(1.15)`};
  b.onpointerup=e=>{b.classList.remove('drag');b.style.transform='';const r=mat.querySelector('.ob').getBoundingClientRect(),m=14;
   if(!mv||e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m)put()};
  b.onpointercancel=()=>{b.classList.remove('drag');b.style.transform=''};
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();put()}}});
 draw()}

/* CON-92, 100, 101, 102, 103, 104, 115, 116, 121 (25/12): the same button in more exercises, never in a fight. Each mat
   only moves things; it never writes the answer, she counts and writes it herself. Its message is said aloud (objVoice). The things are the counters of the first mat or a picture of the question (EMO). */
// an addition: two groups to put in one basket up to 20, packets and counters (CON-102) when both numbers have tens
function objAdd(a,b){return a+b>0&&a+b<=20?{k:'move',g:[a,b],e:EMO[5]}:a>=10&&b>=10&&a+b<100?{k:'tens',n:a+b,p:Math.floor(a/10)+Math.floor(b/10)}:undefined}
const objThing=e=>e?`<span class="oem" aria-hidden="true">${e}</span>`:'<i class="jet"></i>';
/* « move » (count CON-100, add CON-92, build a box CON-121) and « take » (subtract CON-103, CON-115): things on one side,
   a place on the other. A touch moves one across; the last one moved can come back with a touch. « take » keeps the
   packets of ten closed: when no loose counter is left, a touch on a packet opens it into ten counters. */
function objMove(mat,o){const take=o.k==='take',make=o.k==='make',g=(o.g||[o.k==='make'?o.n+2:o.n]).slice(),moved=[];let packs=take?Math.floor(o.n/10):0;
 if(take)g[0]-=packs*10;
 const out=()=>moved.length,left=()=>g.reduce((a,c)=>a+c,0),L=take?[tt('Jetons'),tt('Retirés')]:make?[tt('Objets'),tt('Ta boîte')]:[tt('À compter'),tt('Le panier')];
 const msg=()=>{const n=out(),r=left()+packs*10;
  if(take){if(o.c!=null)return r===o.c?tt('Il en reste {c}. Combien en as-tu retiré ?',{c:o.c}):r<o.c?tt('Tu en as retiré trop : touche un jeton retiré pour le remettre.'):!left()&&packs?tt('Il n’y a plus de jetons : ouvre un paquet de dix !'):tt('Pour retirer un jeton, touche-le.');
   return n===o.b?tt('Tu en as retiré {b}. Combien en reste-t-il ?',{b:o.b}):n>o.b?tt('Tu en as retiré trop : touche un jeton retiré pour le remettre.'):!left()&&packs?tt('Il n’y a plus de jetons : ouvre un paquet de dix !'):objTake(o.b)}
  if(make)return n===o.n?tt('Ta boîte est prête. Trouve la même !'):n>o.n?tt('Il y en a un de trop : retire-le.'):tt('Prépare une boîte de {n} objets.',{n:o.n});
  return left()?(g.length>1?tt('Mets les deux groupes dans le panier, un par un.'):tt('Touche chaque objet : il va dans le panier. Compte en même temps.')):tt('Tout est dans le panier. Combien en as-tu compté ?')};
 const draw=()=>{const th=objThing(o.e),one=k=>`<button class="oit" data-g="${k}" aria-label="${esc(tt('Un objet'))}">${th}</button>`;
  mat.innerHTML=`<div class="omat omove"><div class="oz ol"><small>${L[0]}</small>${packs?`<div class="opks">${Array.from({length:packs},()=>`<button class="opack" aria-label="${esc(tt('Ouvrir un paquet de dix'))}">${'<i></i>'.repeat(10)}</button>`).join('')}</div>`:''}
   ${g.map((c,k)=>`<div class="ojs">${Array.from({length:c},()=>one(k)).join('')}</div>`).join('')}</div>
   <div class="oz obk"><small>${L[1]}</small><div class="obask">${moved.map((k,j)=>j===moved.length-1?`<button class="oit back" aria-label="${esc(tt('Le remettre'))}">${th}</button>`:`<span class="oit">${th}</span>`).join('')}</div></div>
   <p class="omsg">${esc(msg())}</p></div>`;objVoice(msg());
  mat.querySelectorAll('.ojs .oit').forEach(b=>b.onclick=()=>{const k=+b.dataset.g;if(!g[k])return;g[k]--;moved.push(k);sfx('pop');draw()});
  const bk=mat.querySelector('.obask .back');if(bk)bk.onclick=()=>{g[moved.pop()]++;sfx('pop');draw()};
  mat.querySelectorAll('.opack').forEach(b=>b.onclick=()=>{if(left())return;packs--;g[0]+=10;sfx('good');draw()})};
 draw()}
/* « fill » (Faire 10 CON-101, the ten already made CON-116, additions with a gap up to 20, up to the next ten): the
   known number in boxes of ten, the cells still empty up to the total drawn in shadow. A touch fills the next empty
   cell, a touch on the last one filled empties it. */
function objFill(mat,o){const p=Math.floor(o.a/10),have=o.a-p*10,need=o.c-p*10,F=Math.max(1,Math.ceil(need/10));let add=0;
 const draw=()=>{const cell=j=>j<have?'<span><i class="jet"></i></span>':j<have+add?`<span><button class="jet${j===have+add-1?' back':''}" aria-label="${esc(tt('Le remettre'))}"></button></span>`:j<need?`<span><button class="oshade" aria-label="${esc(tt('Remplir'))}"></button></span>`:'<span class="ooff"></span>';
  mat.innerHTML=`<div class="omat ofill">${p?`<div class="oz op"><small>${tt('Paquets de dix')}</small><div class="opks">${Array.from({length:p},()=>`<span class="opack">${'<i></i>'.repeat(10)}</span>`).join('')}</div></div>`:''}
   <div class="oz ob"><small>${F>1?tt('Boîtes de dix'):tt('Boîte de dix')}</small><div class="ofr">${Array.from({length:F},(_,f)=>`<div class="obox">${Array.from({length:10},(_,j)=>cell(f*10+j)).join('')}</div>`).join('')}</div></div>
   <p class="omsg">${esc(have+add<need?tt('Remplis les cases vides, une par une.'):tt('Tout est rempli. Combien de jetons as-tu ajoutés ?'))}</p></div>`;objVoice(mat.querySelector('.omsg').textContent);
  mat.querySelectorAll('.oshade').forEach(b=>b.onclick=()=>{if(have+add<need){add++;sfx('pop');draw()}});
  const bk=mat.querySelector('.ofr .back');if(bk)bk.onclick=()=>{add--;sfx('pop');draw()}};
 draw()}
// « share » (CON-92): the things on top, the plates below; a touch gives the next thing to the next plate, each in turn
function objShare(mat,o){let left=o.t,given=0;
 const draw=()=>{mat.innerHTML=`<div class="omat oshare"><div class="ojs">${Array.from({length:left},()=>`<button class="oit" aria-label="${esc(tt('Donner'))}"><i class="jet"></i></button>`).join('')}</div>
   <div class="oplates">${Array.from({length:o.n},(_,k)=>`<div class="oplate">${'<i class="jet"></i>'.repeat(Math.floor(given/o.n)+(k<given%o.n?1:0))}</div>`).join('')}</div>
   <p class="omsg">${esc(left?tt('Touche les jetons, un par un : chacun va dans la part suivante.'):tt('Tout est partagé. Combien chacun en a-t-il ?'))}</p></div>`;objVoice(mat.querySelector('.omsg').textContent);
  mat.querySelectorAll('.ojs .oit').forEach(b=>b.onclick=()=>{if(!left)return;left--;given++;sfx('pop');draw()})};
 draw()}
// « story » (CON-104): the problem played again with counters, « donner » and « recevoir » first: people get off the bus,
// birds fly away, Amine gives marbles to Lola. She watches, then counts and writes the number.
function objStory(mat,o){const sub=o.j<2,L=[[tt('Dans le bus'),tt('Descendus')],[tt('Sur l’arbre'),tt('Envolés')],[tt('Lola'),tt('Amine')]][o.j];let A=o.a,B=sub?0:o.b,run=false,done=false;
 const draw=()=>{mat.innerHTML=`<div class="omat ostory"><div class="oz"><small>${L[0]}</small><div class="obask">${'<i class="jet"></i>'.repeat(A)}</div></div>
   <div class="oz"><small>${L[1]}</small><div class="obask">${'<i class="jet"></i>'.repeat(B)}</div></div>
   <div class="row ogo"><button class="btn" id="ogo"${run?' disabled':''}>${done?tt('Rejouer l’histoire'):tt('Voir l’histoire')}</button></div>
   <p class="omsg">${esc(done?tt('À toi de compter : combien y en a-t-il maintenant ?'):tt('Regarde ce qui se passe dans l’histoire.'))}</p></div>`;objVoice(mat.querySelector('.omsg').textContent);
  $('ogo').onclick=play};
 const play=()=>{if(run)return;run=true;A=o.a;B=sub?0:o.b;done=false;draw();let n=0;
  const step=()=>{if(!mat.isConnected||!mat.querySelector('.ostory'))return;if(n>=o.b){run=false;done=true;sfx('good');return draw()}
   n++;if(sub){A--;B++}else{B--;A++}sfx('pop');draw();setTimeout(step,650)};setTimeout(step,500)};
 draw()}
