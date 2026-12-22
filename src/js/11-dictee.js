/* ---------- 2. number dictation ---------- */
function keypad(onDigit,onBack,onOk){return{html:`<div class="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')}<button data-k="b" class="del" aria-label="Effacer">⌫</button><button data-k="0">0</button><button data-k="ok" class="go" aria-label="Valider">✓</button></div>`,
 wire(root){root.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;k==='b'?onBack():k==='ok'?onOk():onDigit(k)});
  const kd=e=>{if(/^\d$/.test(e.key))onDigit(e.key);else if(e.key==='Backspace')onBack();else if(e.key==='Enter')onOk()};
  document.addEventListener('keydown',kd);return()=>document.removeEventListener('keydown',kd)}}}

/* The device says a number; the child writes it in letters (French, English) or in characters (Mandarin),
   on an on-screen keyboard: no autocorrect to give the answer away. A physical keyboard works too. */
const KEYS={
 'fr-FR':{rows:['azertyuiop','qsdfghjklm','wxcvbn\'-','éèêàç'],allow:/^[a-zéèêàçùûôîï'\- ]$/},
 'en-GB':{rows:['qwertyuiop','asdfghjkl','zxcvbnm\'-'],allow:/^[a-z'\- ]$/},
 'zh-CN':{rows:['零一二三四','五六七八九','十百两'],allow:/^[零一二三四五六七八九十百两]$/}};
const ZH_PY={零:'líng',一:'yī',二:'èr',三:'sān',四:'sì',五:'wǔ',六:'liù',七:'qī',八:'bā',九:'jiǔ',十:'shí',百:'bǎi',两:'liǎng'};
function letterBoard(lang,onKey,onBack,onOk){const K=KEYS[lang],han=isHan(lang);
 const key=c=>c===' '?'':`<button data-c="${c}" class="${han?'han':''}">${c}${han?`<small>${ZH_PY[c]}</small>`:''}</button>`;
 return{html:`<div class="kbd${han?' zh':''}">${K.rows.map(r=>`<div class="kr">${[...r].map(key).join('')}</div>`).join('')}
  <div class="kr">${han?'':'<button data-c=" " class="space">espace</button>'}<button data-c="b" class="wide del" aria-label="Effacer">⌫</button><button data-c="ok" class="wide go" aria-label="Valider">✓</button></div></div>`,
 wire(root){root.querySelectorAll('.kbd [data-c]').forEach(b=>b.onclick=()=>{const c=b.dataset.c;c==='b'?onBack():c==='ok'?onOk():onKey(c)});
  const kd=e=>{if(e.metaKey||e.ctrlKey)return;const k=e.key.length===1?e.key.toLowerCase():e.key;
   if(k==='Enter'){e.preventDefault();onOk()}else if(k==='Backspace'){e.preventDefault();onBack()}else if(K.allow.test(k)){e.preventDefault();onKey(k)}};
  document.addEventListener('keydown',kd);return()=>document.removeEventListener('keydown',kd)}}}

/* Sessions of 15 numbers. In "my level" mode the range grows with her: after a session at 13/15 or more the
   next level opens, at 7/15 or less it goes back one. Numbers she got wrong come back in the next sessions
   (from the next day) until she writes them right. Parents can still pick the numbers themselves. */
// Number ranges by level: 0-4 the CP (in words up to 50, 2025 programme), 5-11 the CE1 (up to 1000), 12-14 the CE2 (up to 10 000).
// 4.58 (Glums' cards): a subject can be finished. In words, after 1 000 the only new thing is « mille » / « thousand » (CE2):
// French and English end at 9 999. Mandarin goes on to 99 999, because 万 (wàn) is a real new rule.
// 4.104 (backlog CON-02): the CE2 had 2 levels with a jump from 2 000 to 9 999 (x5), Mandarin from 20 000 to 99 999 (x5).
// Now 2 000, 5 000, 9 999 and Mandarin 25 000, 50 000, 99 999: never more than x2.5 from one level to the next.
// The 3 languages share one unlock ladder (48): 15 + 15 + 18 levels = 48. More levels need more unlocks first.
const NLADDER=[[0,10],[0,16],[0,20],[0,30],[0,50],[0,69],[0,79],[0,100],[0,200],[0,300],[0,500],[0,1000],[0,2000],[0,5000],[0,9999]];
const NZH=NLADDER.concat([[0,25000],[0,50000],[0,99999]]);
const nLad=lang=>/^zh/i.test(lang||'')?NZH:NLADDER;
const nKey=l=>'devoirs.n.'+l, NMISS='devoirs.nmiss';
// The numbers of a dictation monster: level L uses NLADDER[L] (the last range for the levels after it).
const nRange=(L,lang)=>{const R=nLad(lang);return R[Math.min(L,R.length-1)]};
const nLevel=lang=>level('dictee',lang);
const rangeText=r=>tt('de {a} à {b}',{a:r[0],b:r[1]});
// Two parts: Exercice (free practice, any numbers, not in the results) and Test (her level, counted in the results).
// Dictation exercise level in one language (at least the Test level).
const dStep=lang=>exStep('dictee',lang,Math.min(cL('dictee',nLevel(lang),lang),nLad(lang).length-1),nLad(lang).length-1);

function shuffle(a){for(let k=a.length-1;k>0;k--){const j=rnd(0,k);[a[k],a[j]]=[a[j],a[k]]}return a}
// The numbers of a session: up to 4 to see again, then about half from the newest part of the level, half from all of it.
function dicteeNumbers(lang,range,N){const auto=!range,lvl=cL('dictee',nLevel(lang),lang),[lo,hi]=range||nRange(lvl,lang);
 const qs=auto?missDue(NMISS,x=>x.lang===lang&&x.n>=lo&&x.n<=hi,4).map(x=>x.n):[];
 const fresh=auto&&lvl>0&&lvl<nLad(lang).length?nLad(lang)[lvl-1][1]+1:hi+1,newPart=[],older=[];for(let n=lo;n<=hi;n++)(n>=fresh?newPart:older).push(n);
 shuffle(newPart);const want=qs.length+Math.ceil((N-qs.length)/2);
 while(qs.length<want&&newPart.length){const n=newPart.pop();if(!qs.includes(n))qs.push(n)}
 const rest=shuffle(newPart.concat(older).filter(n=>!qs.includes(n)));
 while(qs.length<N&&rest.length)qs.push(rest.pop()); // never twice the same number: a small range gives a shorter list
 return shuffle(qs)}

function dicteeRound(lang,range,N,pen,exJ,run){
 const auto=!range,qs0=run?run.qs.slice():battle&&battle.trial&&auto?battle.trial.qs.slice():dicteeNumbers(lang,range,N),qs=auto&&!run?softCut(qs0):qs0;if(auto&&!run)battleFit(qs.length);N=qs.length; // a small range gives a shorter list
 let i=0,typed='',ok=0,locked=false,unwire=null,secs=0;tickStart();const id=`ecrire-${lang}`+(auto?'':'-ex'),han=isHan(lang),log=[];
 const R=auto?runOpen(run,'dictee',lang,qs):null;if(R&&run){i=run.i;ok=run.ok;secs=run.secs||0;(run.log||[]).forEach(x=>log.push(x))}
 leave=()=>{if(unwire)unwire()};
 const words=n=>NumWords.say(n,lang);
 const draw=()=>{if(unwire)unwire();typed='';locked=false;const n=qs[i];window.__dicteeN=n;
  const kb=pen?null:letterBoard(lang,c=>{if(locked||typed.length>=40)return;if(c===' '&&(!typed||typed.endsWith(' ')))return;typed+=c;show()},()=>{if(locked)return;typed=typed.slice(0,-1);show()},check);
  view().innerHTML=`<div class="dots">${qs.map((_,j)=>`<span class="dot${j===i?' cur':''}${log[j]?log[j].right?' ok':' no':''}"></span>`).join('')}</div>
   <div class="row"><button class="btn big main" id="hear">🔊 ${tt('Écouter')}</button></div>
   ${pen?`<input class="written penin${han?' han':''}" id="pen" lang="${lang}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-label="${tt('Écris le nombre ici')}" placeholder="✏️ ${tt('Écris ici')}">
   <div class="row"><button class="btn del" id="penclear">${tt('Effacer')}</button><button class="btn ok big" id="penok">✓ ${tt('Valider')}</button></div>`
   :`<div class="written${han?' han':''}" id="ans"><span id="typed"></span><span class="caret"></span></div>`}<div class="fb" id="fb"></div>${kb?kb.html:''}`;
  unwire=kb?kb.wire(view()):null;$('hear').onclick=()=>speak(String(n),lang,.7);
  if(pen){const f=$('pen');f.addEventListener('input',()=>{typed=f.value});f.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check()}});$('penok').onclick=check;$('penclear').onclick=()=>{if(locked)return;f.value='';typed='';f.focus()}}
  voxPre([String(n)],lang);setTimeout(()=>speak(String(n),lang,.7),250)};
 const show=()=>{$('typed').textContent=typed};
 const box=()=>$('ans')||$('pen');
 function check(){if(locked){next();return}if(pen)typed=$('pen').value;if(!typed.trim())return;const n=qs[i];let right;
  try{right=NumWords.accepts(n,lang,typed)}catch(e){$('fb').innerHTML=`<div class="heard">${tt("Petit souci, l'app se recharge.")}</div>`;setTimeout(()=>location.reload(),1200);return}
  locked=true;log.push({n,typed,right});if(right)ok++;beep(right);secs+=tick();track('reponse',{c:'dictee',k:lang+':'+n,r:right,sec:tickLast,m:auto?'test':'ex'});
  if(!right)logError('dictee',langTitle(lang),tt('Écrire {n} en lettres',{n}),typed,words(n),auto);
  if(auto){record(nKey(lang),right);const mid=lang+':'+n;if(right)missFix(NMISS,mid);else missAdd(NMISS,mid,{lang,n});right?battleHit():battleMiss(lang);runTick(R,i+1,ok,log.map(x=>x.right?'1':'0').join(''),secs,{log})}
  const d=view().querySelectorAll('.dot')[i];if(d)d.classList.add(right?'ok':'no');
  box().classList.add(right?'ok':'no');if(pen)$('pen').readOnly=true;
  const w=han?`<span class="han">${words(n)}</span> <span class="pyn">${NumWords.pinyin(n)}</span>`:esc(words(n));
  $('fb').innerHTML=right?`<div class="say ok">${tt('Bravo !')}</div>${han?`<div class="heard">${NumWords.pinyin(n)}</div>`:''}`
   :`<div class="corr"><div class="say no">${tt('Pas tout à fait')}</div><div class="yours">${tt('Tu as écrit :')} <s class="${han?'han':''}">${esc(typed)}</s></div>
    <div class="calc">${tt('{n} s\'écrit',{n:`<span class="num">${n}</span>`})}</div><div class="model">${w}</div></div><button class="btn main big" id="nx">${i===N-1?tt('Fini ★'):tt('Suivant ▶')}</button>`;
  // SON-08 (Glums' rule: she hears the whole correction, except in maths): the number is said again while the right
  // word is on screen, with its recorded voice, and Suivant waits for the end of it
  if(right)autoNext();else{fixWait($('nx'),()=>speak(String(n),lang,.7));$('nx').onclick=next;fixCard('dictee')}}
 function autoNext(){const at=i,fbAt=$('fb');setTimeout(()=>{if(i===at&&locked&&fbAt&&document.body.contains(fbAt)){if(auto&&battle&&battle.dead)finish();else next()}},1300)}
 function next(){i++;if(i<N)draw();else finish()}
 function finish(){if(unwire)unwire();sessionDone('dictee',auto,log.length,ok,secs,lang);
  if(auto)return battleEnd(ok,log.length,()=>dictee('test',lang),'#dictee',recap(),lang);
  const msg=exJ==null?'':exResult('dictee',lang,ok,N,exJ,nLad(lang).length-1,j=>tt('nombres {r}',{r:rangeText(nRange(j,lang))}));
  endCard(ok,N,'dictee',id,()=>exJ==null?dicteeRound(lang,range,N,pen):(()=>{const j=dStep(lang);dicteeRound(lang,nRange(j,lang),N,pen,j)})(),exJ==null?'#parents':'#dictee/exercice',msg+recap())}
 function recap(){return `<table class="recap"><thead><tr><th></th><th>${tt('Nombre')}</th><th>${tt('Écrit')}</th><th>${tt("Ça s'écrit")}</th></tr></thead><tbody>${log.map((x,j)=>`<tr class="${x.right?'ok':'no'}"><td><button class="btn" data-n="${x.n}" aria-label="${tt('Réécouter {n}',{n:x.n})}">🔊</button></td><td>${x.n}</td><td class="${han?'han':''}">${x.right?'✓ ':'✗ '}${esc(x.typed)}</td><td class="${han?'han':''}">${esc(words(x.n))}${han?`<br><small>${NumWords.pinyin(x.n)}</small>`:''}</td></tr>`).join('')}</tbody></table>`}
 if(R&&run&&(i>=qs.length||battle.dead))finish();else draw()}

