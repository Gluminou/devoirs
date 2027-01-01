/* ---------- 2. number dictation ---------- */
// JEU-144 (Glums 26/12, « allons y avec B »): two rows of six, always under the question, so that the answer and the green tick
// stay on the screen without making the fight smaller. Effacer ends the first row, Valider the second, last in the page.
function keypad(onDigit,onBack,onOk){const key=n=>`<button data-k="${n}">${n}</button>`;
 return{html:`<div class="pad">${[1,2,3,4,5].map(key).join('')}<button data-k="b" class="del" aria-label="Effacer">⌫</button>${[6,7,8,9,0].map(key).join('')}<button data-k="ok" class="go" aria-label="Valider">✓</button></div>`,
 wire(root){root.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;k==='b'?onBack():k==='ok'?onOk():onDigit(k)});
  const kd=e=>{if(/^\d$/.test(e.key))onDigit(e.key);else if(e.key==='Backspace')onBack();else if(e.key==='Enter')onOk()};
  document.addEventListener('keydown',kd);return()=>document.removeEventListener('keydown',kd)}}}

/* The device says a number; the child writes it in letters (French, English) or in characters (Mandarin),
   on an on-screen keyboard: no autocorrect to give the answer away. A physical keyboard works too. */
const KEYS={
 'fr-FR':{rows:['azertyuiop','qsdfghjklm','wxcvbn\'-','éèêàç'],allow:/^[a-zéèêàçùûôîï'\- ]$/},
 'en-GB':{rows:['qwertyuiop','asdfghjkl','zxcvbnm\'-'],allow:/^[a-z'\- ]$/},
 'zh-CN':{rows:['零一二三四','五六七八九','十百两'],big:'十百千万两',allow:/^[零一二三四五六七八九十百千万两]$/}};
const ZH_PY={零:'líng',一:'yī',二:'èr',三:'sān',四:'sì',五:'wǔ',六:'liù',七:'qī',八:'bā',九:'jiǔ',十:'shí',百:'bǎi',千:'qiān',万:'wàn',两:'liǎng'};
// LOC-15 (1/1/2027): 千 (qiān) and 万 (wàn) come with the first numbers that need them (1 000), before that they are not shown
function letterBoard(lang,onKey,onBack,onOk,top){const K=KEYS[lang],han=isHan(lang),rows=K.big&&top>999?[...K.rows.slice(0,-1),K.big]:K.rows;
 const key=c=>c===' '?'':`<button data-c="${c}" class="${han?'han':''}">${c}${han?`<small>${ZH_PY[c]}</small>`:''}</button>`;
 return{html:`<div class="kbd${han?' zh':''}">${rows.map(r=>`<div class="kr">${[...r].map(key).join('')}</div>`).join('')}
  <div class="kr">${han?'':`<button data-c=" " class="space">${tt('espace')}</button>`}<button data-act="back" class="wide del" aria-label="Effacer">⌫</button><button data-act="ok" class="wide go" aria-label="Valider">✓</button></div></div>`,
 wire(root){root.querySelectorAll('.kbd [data-c]').forEach(b=>b.onclick=()=>onKey(b.dataset.c)); // TEC-28: the letter b is a letter
  root.querySelectorAll('.kbd [data-act]').forEach(b=>b.onclick=()=>b.dataset.act==='ok'?onOk():onBack());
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
// CON-73: French and English now spread these ranges over the 48 levels of Orthographe (numLevels, 35-orthographe.js);
// Mandarin has one range per level (18).
const NLADDER=[[0,10],[0,16],[0,20],[0,30],[0,50],[0,69],[0,79],[0,100],[0,200],[0,300],[0,500],[0,1000],[0,2000],[0,5000],[0,9999]];
const NZH=NLADDER.concat([[0,25000],[0,50000],[0,99999]]);
const nLad=lang=>/^zh/i.test(lang||'')?NZH:NLADDER;
const nKey=l=>'devoirs.n.'+l, NMISS='devoirs.nmiss';
// The numbers of a dictation monster: level L uses NLADDER[L] (the last range for the levels after it).
const nRange=(L,lang)=>{const R=nLad(lang);return R[Math.min(L,R.length-1)]};
// CON-73: the level of the numbers is that of Orthographe in that language (numStep, 35-orthographe.js)
const nLevel=lang=>numStep(level('orthographe',lang),lang);
const rangeText=r=>tt('de {a} à {b}',{a:r[0],b:r[1]});
function shuffle(a){for(let k=a.length-1;k>0;k--){const j=rnd(0,k);[a[k],a[j]]=[a[j],a[k]]}return a}
// The numbers of a session at step `lvl` of NLADDER: up to 4 to see again, then about half from the newest part of the
// step, half from all of it. CON-73: a Test of Orthographe only asks a few of them (N), an exercise 10 (ex: no recycling).
// mix (JEU-141, the Tests): how many missed numbers and how many of the last step at most
function dicteeNumbers(lang,lvl,N,ex,mix){const [lo,hi]=nRange(lvl,lang);
 const qs=ex?[]:missDue(NMISS,x=>x.lang===lang&&x.n>=lo&&x.n<=hi,Math.min(mix?mix.miss:4,Math.ceil(N/3))).map(x=>x.n);
 const fresh=lvl>0?nLad(lang)[lvl-1][1]+1:hi+1,newPart=[],older=[];for(let n=lo;n<=hi;n++)(n>=fresh?newPart:older).push(n);
 shuffle(newPart);const want=qs.length+Math.min(mix?mix.fresh:N,Math.ceil((N-qs.length)/2));
 while(qs.length<want&&newPart.length){const n=newPart.pop();if(!qs.includes(n))qs.push(n)}
 const rest=mix?shuffle(newPart).concat(shuffle(older)).filter(n=>!qs.includes(n)):shuffle(newPart.concat(older).filter(n=>!qs.includes(n)));
 while(qs.length<N&&rest.length)qs.push(rest.pop()); // never twice the same number: a small range gives a shorter list
 return shuffle(qs)}

// One number to write: 🔊, what she writes, the keyboard (or the pencil). Used by Orthographe (runChoice) and the free
// dictation of the parents. o: head (html above), last (is it the last one), done(typed, right), next().
function numAsk(n,lang,o){const han=isHan(lang),pen=dPen();let typed='',locked=false,lockAt=0,unwire=null;window.__dicteeN=n;
 const words=()=>NumWords.say(n,lang),show=()=>{$('typed').textContent=typed};
 const kb=pen?null:letterBoard(lang,c=>{if(locked||typed.length>=40)return;if(c===' '&&(!typed||typed.endsWith(' ')))return;typed+=c;show()},()=>{if(locked)return;typed=typed.slice(0,-1);show()},()=>check(),Math.max(n,o.top||0));
 view().innerHTML=`${o.head}
  <div class="row"><button class="btn big main" id="hear">🔊 ${tt('Écouter')}</button></div>
  ${pen?`<input class="written penin${han?' han':''}" id="pen" lang="${lang}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-label="${tt('Écris le nombre ici')}" placeholder="✏️ ${tt('Écris ici')}">
  <div class="row"><button class="btn del" id="penclear">${tt('Effacer')}</button><button class="btn ok big" id="penok">✓ ${tt('Valider')}</button></div>`
  :`<div class="written${han?' han':''}" id="ans"><span id="typed"></span><span class="caret"></span></div>`}<div class="fb" id="fb"></div>${kb?kb.html:''}`;
 unwire=kb?kb.wire(view()):null;$('hear').onclick=()=>speak(String(n),lang,.7);
 if(pen){const f=$('pen');f.addEventListener('input',()=>{typed=f.value});f.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check()}});$('penok').onclick=check;$('penclear').onclick=()=>{if(locked)return;f.value='';typed='';f.focus()}}
 voxPre([String(n)],lang);setTimeout(()=>{if($('hear')&&window.__dicteeN===n&&!o.quiet)speak(String(n),lang,.7)},250);
 function check(){if(locked){if(!fixWaiting()&&tapLate(lockAt))o.next();return}if(pen)typed=$('pen').value;if(!typed.trim())return;let right;
  try{right=NumWords.accepts(n,lang,typed)}catch(e){$('fb').innerHTML=`<div class="heard">${tt("Petit souci, l'app se recharge.")}</div>`;setTimeout(()=>location.reload(),1200);return}
  locked=true;lockAt=performance.now();const box=$('ans')||$('pen');box.classList.add(right?'ok':'no');if(pen)$('pen').readOnly=true;
  const w=han?`<span class="han">${words()}</span> <span class="pyn">${NumWords.pinyin(n)}</span>`:esc(words());
  $('fb').innerHTML=right?`<div class="say ok">${tt('Bravo !')}</div>${han?`<div class="heard">${NumWords.pinyin(n)}</div>`:''}`
   :`<div class="corr"><div class="say no">${tt('Pas tout à fait')}</div><div class="yours">${tt('Tu as écrit :')} <s class="${han?'han':''}">${esc(typed)}</s></div>
    <div class="calc">${tt('{n} s\'écrit',{n:`<span class="num">${n}</span>`})}</div><div class="model">${w}</div></div><button class="btn main big" id="nx">${o.redo?tt('À toi !'):o.last?tt('Fini ★'):tt('Suivant ▶')}</button>`;
  o.done(typed,right);
  // SON-08 (Glums' rule: she hears the whole correction, except in maths): the number is said again while the right
  // word is on screen, with its recorded voice, and Suivant waits for the end of it
  if(!right){fixWait($('nx'),()=>speak(String(n),lang,.7));$('nx').onclick=()=>o.next();fixCard('dictee')}}
 return()=>{if(unwire)unwire();unwire=null;locked=true}}
// the free dictation of the parents (#parents): any range, not in the results
function dicteeRound(lang,range,N){const [lo,hi]=range,all=[];for(let n=lo;n<=hi;n++)all.push(n);const qs=shuffle(all).slice(0,N);N=qs.length;
 let i=0,ok=0,off=null;const log=[],han=isHan(lang);leave=()=>{if(off)off()};
 const draw=()=>{if(off)off();const n=qs[i],at=i;
  off=numAsk(n,lang,{top:hi,last:i===N-1,next,head:`<div class="dots">${qs.map((_,j)=>`<span class="dot${j===i?' cur':''}${log[j]?log[j].right?' ok':' no':''}"></span>`).join('')}</div>`,
   done(typed,right){log.push({n,typed,right});if(right)ok++;beep(right);const d=view().querySelectorAll('.dot')[at];if(d)d.classList.add(right?'ok':'no');if(right){const fb=$('fb');setTimeout(()=>{if(i===at&&fb&&fb.isConnected)next()},1300)}}})};
 function next(){hush();i++;if(i<N)draw();else finish()}
 function finish(){if(off)off();endCard(ok,N,'orthographe','libre-'+lang,()=>dicteeRound(lang,range,N),'#parents',
  `<table class="recap"><thead><tr><th></th><th>${tt('Nombre')}</th><th>${tt('Écrit')}</th><th>${tt("Ça s'écrit")}</th></tr></thead><tbody>${log.map(x=>`<tr class="${x.right?'ok':'no'}"><td><button class="btn" data-n="${x.n}" data-l="${lang}" aria-label="${tt('Réécouter {n}',{n:x.n})}">🔊</button></td><td>${x.n}</td><td class="${han?'han':''}">${x.right?'✓ ':'✗ '}${esc(x.typed)}</td><td class="${han?'han':''}">${numWordHTML(x.n,lang)}</td></tr>`).join('')}</tbody></table>`)}
 draw()}
const numWordHTML=(n,lang)=>esc(NumWords.say(n,lang))+(isHan(lang)?`<br><small>${NumWords.pinyin(n)}</small>`:'');
