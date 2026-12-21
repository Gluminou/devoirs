/* Lecture sans micro (essai, Glums 21 December 2026).
   Reading is checked by what she does, never by her voice: she reads a word or a sentence in her head and touches
   the right picture or word, or puts a sentence of her manual back in order. The distractors are chosen to look
   like the answer (loup, loupe, poule), so only reading every letter finds it.
   A trial: it shows only on a device where a parent turned it on (Espace parents > Matières,
   devoirs-local.lecture = 'on'), it has no monster, no Test and no unlock, and its levels stay on this device
   (devoirs-local.lect.<exercise>), so her progression is never touched.
   Levels follow the order of the sounds of her manual (Calimots, content.json > reading): a word is offered from the
   first step where every sound it needs is known (silent letters, written [like this], do not count). The sentences
   to put in order come from the manual pages of that step, so they stay in the private content.
   Pictures are emoji: no image to generate. Words use the manual's notation: syllables split by ·, silent letters in [ ]. */
(()=>{
const ON_KEY='devoirs-local.lecture';
const on=()=>localStorage.getItem(ON_KEY)==='on';

// The steps, in the order of the manual. Each one adds sounds (graphemes) to what is known.
const STEPS=[
 {n:'les voyelles, l et r',g:['a','e','i','o','u','é','l','r']},
 {n:'les sons f et m',g:['f','m']},
 {n:'le son ou',g:['ou']},
 {n:'le son v',g:['v']},
 {n:'le son ch',g:['ch']},
 {n:'le son j',g:['j']},
 {n:'le son s',g:['s']},
 {n:'le son n',g:['n']},
 {n:'le son p',g:['p']},
 {n:'le son t',g:['t']},
 {n:'le son b',g:['b']},
 {n:'les sons on et om',g:['on']},
 {n:'les sons c et k',g:['c']},
 {n:'le son au',g:['au']}];
const LAST=STEPS.length-1;
const KNOWN=STEPS.map((_,k)=>new Set(STEPS.slice(0,k+1).flatMap(s=>s.g)));

// A word, in the manual's notation, cut into the sounds it needs. Silent letters ([t]) and doubled consonants are free.
const VOW='aeiouyéèêëâàîïôûù';
function graphemes(w){
 const s=String(w).toLowerCase().replace(/\[[^\]]*\]/g,'').replace(/[·'’\-\s!?.,;:«»"]/g,''),out=[];
 for(let i=0;i<s.length;){
  const two=s.slice(i,i+2),nx=s[i+2]||'';
  if(two==='ch'||two==='ou'||two==='au'){out.push(two);i+=2;continue}
  // on / om sound only before a consonant other than n, m, or at the end (pont, pompier; not kimono, pomme)
  if((two==='on'||two==='om')&&!(nx&&(VOW+'nm').includes(nx))){out.push('on');i+=2;continue}
  const c=s[i];
  if(s[i+1]===c&&!VOW.includes(c)){out.push(c);i+=2;continue}
  out.push(c);i++}
 return out.map(g=>({y:'i','î':'i','â':'a','ô':'o','û':'u',k:'c'}[g]||g))}
const stepOf=w=>{const g=graphemes(w);const k=KNOWN.findIndex(K=>g.every(x=>K.has(x)));return k<0?Infinity:k};

// The words with a picture. notation | emoji | gender (for le / la) | a: can be the one on or under something, s: a thing to be on or under.
// One emoji per word, never shared, so a picture always names one word.
const WORDS=`ra[t]|🐀|m|a
ri[z]|🍚|m|
li[t]|🛏️|m|s
îl[e]|🏝️|f|s
li·la[s]|🪻|m|
fé[e]|🧚|f|a
fil|🧵|m|
mur|🧱|m|s
la·ma|🦙|m|a
ma·mi[e]|👵|f|a
fu·mé[e]|💨|f|
lou[p]|🐺|m|a
rou[e]|🛞|f|
four·mi|🐜|f|a
fou·lar[d]|🧣|m|
vé·lo|🚲|m|s
o·liv[e]|🫒|f|
lav[e]|🌋|f|
cha[t]|🐱|m|a
chou|🥬|m|
che·val|🐴|m|a
[h]ach[e]|🪓|f|
vach[e]|🐄|f|a
mouch[e]|🪰|f|a
ju[s]|🧃|m|
os|🦴|m|
sou·ri[s]|🐭|f|a
ours|🐻|m|a
ni[d]|🪺|m|
ân[e]|🫏|m|a
lun[e]|🌙|f|s
a·na·nas|🍍|m|
nou·nour[s]|🧸|m|a
na·vir[e]|🚢|m|s
pomm[e]|🍎|f|
poul[e]|🐔|f|a
pa·pa|👨|m|a
é·pé[e]|🗡️|f|
pil[e]|🔋|f|
soup[e]|🍲|f|
loup[e]|🔍|f|
tor·tu[e]|🐢|f|a
to·mat[e]|🍅|f|
mo·to|🏍️|f|s
tart[e]|🥧|f|
tu·lip[e]|🌷|f|
patt[e]|🐾|f|
tass[e]|☕|f|
pi·rat[e]|🏴‍☠️|m|
sty·lo|🖊️|m|
rout[e]|🛣️|f|
bé·bé|👶|m|a
bull[e]|🫧|f|
rob[e]|👗|f|
bol|🥣|m|s
ba·nan[e]|🍌|f|
ball[e]|🎾|f|
barb[e]|🧔|f|
bus|🚌|m|s
bouch[e]|👄|f|
bott[es]|👢|f|
ro·bo[t]|🤖|m|a
pon[t]|🌉|m|s
pom·pie[r]|🧑‍🚒|m|a
bon·bon|🍬|m|
bal·lon|🎈|m|s
mou·ton|🐑|m|a
me·lon|🍈|m|
sa·von|🧼|m|
bi·be·ron|🍼|m|
vi·o·lon|🎻|m|
li·on|🦁|m|a
a·vion|✈️|m|s
montr[e]|⌚|f|
ko·a·la|🐨|m|a
ki·mo·no|👘|m|
ski|🎿|m|
co·li[s]|📦|m|s
ca·rott[e]|🥕|f|
ca·nar[d]|🦆|m|a
cac·tus|🌵|m|
co·chon|🐷|m|a
ca·mion|🚚|m|s
sac|👜|m|
co·co|🥥|f|
é·col[e]|🏫|f|
au·to|🚗|f|s
chau·ssur[e]|👟|f|
as·tro·naut[e]|🧑‍🚀|m|a`.split('\n').map(l=>{const[w,e,g,r]=l.split('|');return{w,e,g,a:r==='a',s:r==='s',k:stepOf(w),p:plainW(w)}});
function plainW(w){return String(w).replace(/[·\[\]]/g,'')}

// How much two words look alike (same beginning, same end, shared letters, close length): the best traps.
function like(a,b){let p=0,q=0;while(p<a.length&&a[p]===b[p])p++;while(q<a.length&&q<b.length&&a[a.length-1-q]===b[b.length-1-q])q++;
 const sh=[...new Set(a)].filter(c=>b.includes(c)).length;return p*2+q*1.5+sh*.6-Math.abs(a.length-b.length)*.8}
function traps(t,pool,n){const c=pool.filter(x=>x!==t&&x.e!==t.e).map(x=>({x,v:like(t.p,x.p)+Math.random()*1.2})).sort((u,v)=>v.v-u.v);
 return shuffle(c.slice(0,n+2)).slice(0,n).map(o=>o.x)}

/* The sentences of the manual: the step of a page is the sound it teaches; a page with no number takes the step
   of the numbered pages of its week. A new page beyond the last step goes to the last step. */
const PAGE_STEP=[[20,0],[22,1],[25,2],[26,3],[27,4],[28,5],[29,6],[30,7],[31,8],[33,9],[34,10],[35,11]];
function pageStep(L,all){if(L.page){const e=PAGE_STEP.find(([p])=>L.page<=p);return e?e[1]:LAST}
 if(L.week!=null){const s=all.filter(x=>x.page&&x.week===L.week).map(x=>pageStep(x,all));if(s.length)return Math.max(...s)}return Infinity}
function sentences(){const all=(typeof C!=='undefined'&&C&&C.reading)||[],out=[],seen=new Set();
 all.filter(L=>(L.lang||'fr-FR').startsWith('fr')).forEach(L=>{const k=pageStep(L,all);if(!isFinite(k))return;
  (L.sections||[]).filter(s=>s.kind==='phrases'||s.kind==='texte').forEach(s=>s.items.forEach(t=>String(t).split(/(?<=[.!?])\s+/).forEach(x=>{
   x=x.trim();const key=plainW(x);
   // a lone ! or ? (French spacing) stays with the word before it, so it never becomes a tile of its own
   const w=x.split(/\s+/).reduce((a,t)=>{if(/^[!?.,]+$/.test(t)&&a.length)a[a.length-1]+='\u00a0'+t;else a.push(t);return a},[]);
   if(w.length<3||w.length>7||/[«»":;…]/.test(x)||seen.has(key))return;seen.add(key);out.push({t:w.join(' '),w,k,p:key})})))});
 return out}

/* Sentences with a picture: « Le chat est sur la moto. » The picture stacks the two emoji: what is on top, then
   what is under. « sur » is a word of the chenille des mots outils (read from the start); « sous » needs s and ou. */
const SOUS_AT=6;
const det=(x,cap)=>{const v=/^[aeiouyéâîô]/i.test(x.w.replace(/^\[h\]/,''))?"l'":x.g==='f'?'la ':'le ';return cap?v[0].toUpperCase()+v.slice(1):v};
const sentence=(a,rel,b)=>`${det(a,1)}${a.w} est ${rel} ${det(b)}${b.w}.`;
const scene=(top,bot)=>`<span class="lscene"><span class="t">${top}</span><span class="u">${bot}</span></span>`;
// on top: what is « sur »; the picture of « A sur B » = A over B, « A sous B » = B over A
const pic=(a,rel,b)=>rel==='sur'?scene(`<i class="sm">${a.e}</i>`,b.e):scene(b.e,`<i class="sm">${a.e}</i>`);

/* The four exercises. first: the first step with enough material. */
const EX=[
 {id:'mot-image',icon:'🖼️',title:'Lis le mot, trouve l\'image',say:'Lis le mot dans ta tête, puis touche la bonne image.'},
 {id:'image-mot',icon:'🔤',title:'Regarde l\'image, trouve le mot',say:'Regarde l\'image et touche le mot qui va avec.'},
 {id:'phrase-image',icon:'🧩',title:'Lis la phrase, trouve l\'image',say:'Lis toute la phrase, puis touche le bon dessin.'},
 {id:'ordre',icon:'🔀',title:'Remets la phrase dans l\'ordre',say:'Touche les mots dans l\'ordre pour faire la phrase.'}];
const wordsAt=k=>WORDS.filter(x=>x.k<=k);
const firstStep={
 'mot-image':()=>{for(let k=0;k<=LAST;k++)if(wordsAt(k).length>=4)return k;return LAST},
 'image-mot':()=>{for(let k=0;k<=LAST;k++)if(wordsAt(k).length>=4)return k;return LAST},
 'phrase-image':()=>{for(let k=0;k<=LAST;k++){const w=wordsAt(k);if(w.filter(x=>x.a).length>=2&&w.filter(x=>x.s).length>=2)return k}return LAST},
 ordre:()=>{const s=sentences();for(let k=0;k<=LAST;k++)if(s.filter(x=>x.k<=k).length>=4)return k;return LAST}};
const lvKey=id=>'devoirs-local.lect.'+id;
const stepFor=id=>{const f=firstStep[id](),v=+store.get(lvKey(id),f);return Math.max(f,Math.min(LAST,isFinite(v)?Math.floor(v):f))};
const mastered=id=>+store.get(lvKey(id),-1)>LAST;

// Ten questions; half on what the step brings (when there is enough), never twice the same.
function build(id,k){const qs=[],used=new Set(),N=10;
 const take=(pool,fresh,keyOf)=>{const src=fresh.filter(x=>!used.has(keyOf(x))).length&&Math.random()<.5?fresh:pool,left=src.filter(x=>!used.has(keyOf(x)));
  const l=left.length?left:pool.filter(x=>!used.has(keyOf(x)));if(!l.length)return null;const x=pick(l);used.add(keyOf(x));return x};
 if(id==='mot-image'||id==='image-mot'){const pool=wordsAt(k),fresh=pool.filter(x=>x.k===k);
  for(let j=0;j<N;j++){const t=take(pool,fresh,x=>x.p);if(!t)break;qs.push({t,opts:shuffle([t,...traps(t,pool,2)])})}}
 else if(id==='phrase-image'){const pool=wordsAt(k),A=pool.filter(x=>x.a),S=pool.filter(x=>x.s),rels=k>=SOUS_AT?['sur','sous']:['sur'];
  for(let j=0,tries=0;qs.length<N&&tries<200;tries++){const a=pick(A),b=pick(S.filter(x=>x!==a)),rel=pick(rels);if(!b)break;const key=a.p+rel+b.p;if(used.has(key))continue;used.add(key);
   // traps: the same two upside down, another one on top, another thing under (each picture different)
   const alt=[];const flip=rel==='sur'?[a,'sous',b]:[a,'sur',b];alt.push(flip);
   const a2=traps(a,A.filter(x=>x!==b),1)[0],b2=traps(b,S.filter(x=>x!==a),1)[0];if(a2)alt.push([a2,rel,b]);if(b2)alt.push([a,rel,b2]);
   const opts=shuffle([[a,rel,b],...shuffle(alt).slice(0,2)]);if(opts.length<3)continue;
   qs.push({s:sentence(a,rel,b),good:0,opts:opts.map(o=>({h:pic(...o),ok:o[0]===a&&o[1]===rel&&o[2]===b}))})}}
 else{const pool=sentences().filter(x=>x.k<=k),fresh=pool.filter(x=>x.k===k);
  for(let j=0;j<N;j++){const t=take(pool,fresh,x=>x.p);if(!t)break;const w=t.w;let o;
   for(let z=0;z<20;z++){o=shuffle(w.map((x,i)=>({x,i})));if(o.some((y,i)=>y.x!==w[i]))break}qs.push({t,w,o})}}
 return qs}

const CSS=`.lword{font-family:var(--display);font-weight:700;font-size:clamp(46px,12vw,84px);text-align:center;margin:6px 0 16px;line-height:1.15}
.lsent{font-family:var(--display);font-weight:600;font-size:clamp(26px,6.4vw,44px);text-align:center;margin:6px auto 16px;line-height:1.35;max-width:900px}
.lpics{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:min(660px,100%);margin:0 auto}
.lpic{border:3px solid var(--line);background:var(--paper);border-radius:22px;font-size:clamp(50px,14vw,86px);line-height:1;padding:14px 0;min-height:118px;display:flex;align-items:center;justify-content:center}
.lpic.ok{border-color:var(--ok);box-shadow:0 0 0 5px color-mix(in srgb,var(--ok) 35%,transparent)}.lpic.no{border-color:var(--bad);opacity:.55}
.lscene{display:inline-flex;flex-direction:column;align-items:center;line-height:.95}.lscene .sm{font-style:normal;font-size:.62em}.lscene .t,.lscene .u{display:block}
.lpics.sc .lpic{font-size:clamp(44px,11vw,72px)}
.lwords{display:grid;grid-template-columns:1fr;gap:12px;width:min(520px,100%);margin:0 auto}
.lwords .gc{justify-content:center;font-size:clamp(30px,7vw,44px);min-height:76px}
.lbig{font-size:clamp(90px,24vw,150px);line-height:1.1;text-align:center;margin:4px 0 14px}
.lline{min-height:78px;border-bottom:3px dashed var(--line);display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:flex-end;padding:8px;width:min(900px,100%);margin:0 auto}
.lbank{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:18px auto 8px;width:min(900px,100%)}
.ltile{border:2px solid var(--line);background:var(--paper);border-radius:14px;padding:8px 14px;font-family:var(--display);font-weight:600;font-size:clamp(24px,5.8vw,36px);min-height:58px}
.lfix{font-family:var(--display);font-weight:700;font-size:clamp(24px,5.6vw,36px);text-align:center;line-height:1.3}
.ltile.gone{visibility:hidden}.lline .ltile{border-color:var(--accent)}
.lline.ok .ltile{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,var(--paper))}.lline.no .ltile{border-color:var(--bad)}
.lconsigne{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--muted);font-size:18px;text-align:center;margin:4px 0 6px}
.ltrial{display:inline-block;background:var(--t-lecture);color:#fff;border-radius:999px;padding:2px 10px;font-size:14px;font-weight:700;margin-left:6px;vertical-align:middle}`;
function css(){if(document.getElementById('lectcss'))return;const s=document.createElement('style');s.id='lectcss';s.textContent=CSS;document.head.appendChild(s)}

const say=t=>speak(t,'fr-FR',.8);
const nOf=id=>LAST-firstStep[id]()+1;
function menu(){css();header('Lecture','#');
 view().innerHTML=`<p class="note exrule">Lecture sans micro <span class="ltrial">essai</span><br>Lis dans ta tête et touche la bonne réponse. Avec 8 bonnes réponses sur 10, l'exercice passe au niveau suivant.</p>
  <p class="sect">Choisis ton exercice</p><div class="list">${EX.map(e=>{const f=firstStep[e.id](),k=stepFor(e.id);
   return `<button class="item ex" data-go="#lecture/${e.id}"><span class="ic">${e.icon}</span><span class="tx"><b>${esc(e.title)}</b><small>${lvHtml(k-f,nOf(e.id),mastered(e.id))} · ${esc(STEPS[k].n)}</small></span></button>`}).join('')}</div>
  <p class="note">Les niveaux suivent l'ordre des sons du manuel Calimots. Essai : rien ne se gagne ici, et la progression reste sur cet appareil.</p>`;
 view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))}

function run(id){css();const E=EX.find(e=>e.id===id);if(!E)return menu();
 const k=stepFor(id),qs=build(id,k);header(E.title,'#lecture');
 if(!qs.length){view().innerHTML='<p class="note">Pas encore assez de mots pour cet exercice.</p>';return}
 let i=0,ok=0,locked=false,t0=0,ms=0,alive=true;const res=[];
 leave=()=>{alive=false;hush()};
 const dots=()=>`<div class="dots">${qs.map((_,j)=>`<span class="dot${j===i?' cur':''}${res[j]===true?' ok':res[j]===false?' no':''}"></span>`).join('')}</div>`;
 const top=()=>`${dots()}<div class="lconsigne"><span>${esc(E.say)}</span><button class="btn" id="lsay" aria-label="Réécouter la consigne">🔊</button></div>`;
 const draw=()=>{locked=false;const q=qs[i];let h='';
  if(id==='mot-image')h=`<div class="lword">${sylHTML(q.t.w)}</div><div class="lpics">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="image ${j+1}">${o.e}</button>`).join('')}</div>`;
  else if(id==='image-mot')h=`<div class="lbig" aria-hidden="true">${q.t.e}</div><div class="lwords">${q.opts.map((o,j)=>`<button class="gc" data-j="${j}">${sylHTML(o.w)}</button>`).join('')}</div>`;
  else if(id==='phrase-image')h=`<div class="lsent">${sylHTML(q.s)}</div><div class="lpics sc">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="dessin ${j+1}">${o.h}</button>`).join('')}</div>`;
  else h=`<div class="lline" id="lline"></div><div class="lbank">${q.o.map((o,j)=>`<button class="ltile" data-j="${j}">${sylHTML(o.x)}</button>`).join('')}</div>
   <div class="row" style="justify-content:center"><button class="btn" id="lundo">↩️ Retirer le dernier mot</button></div>`;
  view().innerHTML=top()+h+`<div class="fb" id="fb"></div>`;
  $('lsay').onclick=()=>say(E.say);if(i===0)setTimeout(()=>{if(alive)say(E.say)},250);
  t0=Date.now();
  if(id==='ordre')wireOrder(q);else view().querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>answer(+b.dataset.j,b))};
 function wireOrder(q){const placed=[],line=$('lline');
  const paint=()=>{line.innerHTML=placed.map((j,n)=>`<button class="ltile" data-p="${n}">${sylHTML(q.o[j].x)}</button>`).join('');
   view().querySelectorAll('.lbank .ltile').forEach(b=>b.classList.toggle('gone',placed.includes(+b.dataset.j)));
   line.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{if(locked)return;placed.splice(+b.dataset.p,1);paint()})};
  view().querySelectorAll('.lbank .ltile').forEach(b=>b.onclick=()=>{if(locked)return;const j=+b.dataset.j;if(placed.includes(j))return;placed.push(j);sfx('pop');paint();
   if(placed.length===q.o.length){const good=placed.every((j,n)=>q.o[j].x===q.w[n]);line.classList.add(good?'ok':'no');answer(good?1:0,null,good)}});
  $('lundo').onclick=()=>{if(locked||!placed.length)return;placed.pop();paint()}}
 function answer(j,el,orderOk){if(locked)return;locked=true;const q=qs[i];ms+=Math.min(60000,Date.now()-t0);
  const right=id==='ordre'?!!orderOk:id==='phrase-image'?q.opts[j].ok:q.opts[j]===q.t;res[i]=right;if(right)ok++;beep(right);
  if(id!=='ordre')view().querySelectorAll('[data-j]').forEach(b=>{const n=+b.dataset.j,good=id==='phrase-image'?q.opts[n].ok:q.opts[n]===q.t;
   if(n===j)b.classList.add(right?'ok':'no');if(!right&&good)b.classList.add('ok')});
  const d=view().querySelectorAll('.dot')[i];if(d)d.classList.add(right?'ok':'no');
  const fix=id==='ordre'?q.t.t:id==='phrase-image'?q.s:q.t.w;
  if(right){$('fb').innerHTML=`<div class="say ok">Bravo !</div>`;const at=i;setTimeout(()=>{if(alive&&i===at)next()},id==='ordre'?1500:1100);return}
  $('fb').innerHTML=`<div class="corr"><div class="say no">Pas tout à fait</div><div class="lfix">${sylHTML(fix)}</div></div><button class="btn main big" id="nx">${i===qs.length-1?'Fini ★':'Suivant ▶'}</button>`;
  if(typeof fixWait==='function')fixWait($('nx'),()=>alive?say(plainW(fix)):null);else setTimeout(()=>{if(alive)say(plainW(fix))},450);$('nx').onclick=next;$('fb').scrollIntoView({block:'nearest',behavior:'smooth'})}
 function next(){if(typeof hush==='function')hush();i++;if(i<qs.length)draw();else finish()}
 function finish(){const n=qs.length,good=ok/n>=.8,f=firstStep[id](),cur=+store.get(lvKey(id),f);let msg;
  if(good&&k<LAST){store.set(lvKey(id),k+1);msg=`<p class="lvlmove up">🚀 Niveau supérieur ! Prochain exercice : ${esc(STEPS[k+1].n)}</p>`}
  else if(good){if(!(cur>LAST))store.set(lvKey(id),LAST+1);msg=`<p class="lvlmove up">🏆 Exercice maîtrisé : tu as lu tous les sons du manuel jusqu'ici !</p>`}
  else msg=`<p class="lvlmove down">On garde ce niveau (${esc(STEPS[k].n)}). Encore un essai ?</p>`;
  const avg=Math.round(ms/n/100)/10,log=store.get('devoirs-local.lect.log',[]);log.push({d:new Date().toISOString().slice(0,10),id,k,ok,n,s:avg});store.set('devoirs-local.lect.log',log.slice(-60));
  endCard(ok,n,'lecture',id,()=>run(id),'#lecture',msg+`<p class="note">⏱ ${String(avg).replace('.',',')} s en moyenne par question</p>`)}
 draw()}

function route(b){if(!b)return menu();run(b)}
function toggle(){localStorage.setItem(ON_KEY,on()?'off':'on')}
window.LECT={on,toggle,route,STEPS,WORDS,graphemes,stepOf,sentences,build,firstStep,pageStep};
})();
