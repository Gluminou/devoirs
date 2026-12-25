/* CON-105 (25/12, « Un chat », puis « deux chats »): before choosing the sentence that is well written, in an exercise
   (never in a fight), she touches what changed from one group of words to the other: the new word (un → deux) and the
   letters added at the end (chat → chats, cheval → chevaux). A question of the content gets it with chg: [before,
   after], words in the same order. The choices appear once she found everything, or after three touches beside.
   Its sentences are written only (no recorded voice yet). */
function chgParts(a,b){const A=a.split(' '),B=b.split(' ');
 return B.map((w,k)=>{const o=A[k]||'';if(w===o)return[[w,0]];let n=0;while(n<w.length&&n<o.length&&w[n]===o[n])n++;
  return n>=2?[[w.slice(0,n),0],[w.slice(n),1]]:[[w,1]]})}
function chgHTML(q){const P=chgParts(q.chg[0],q.chg[1]);let j=0;
 return `<div class="chg"><div class="chga">${esc(q.chg[0])}</div><div class="chgto" aria-hidden="true"></div>
  <div class="chgb">${P.map(w=>`<span class="chgw">${w.map(([t,c])=>`<button class="chgp" data-c="${c}" data-j="${j++}">${esc(t)}</button>`).join('')}</span>`).join(' ')}</div>
  <p class="chgmsg" id="chgmsg">${esc(tt('Touche ce qui a changé.'))}</p></div>`}
function chgWire(q){const box=view().querySelector('.chg');if(!box)return;let miss=0;
 const all=[...box.querySelectorAll('.chgp[data-c="1"]')],done=()=>{q.chgDone=1;const c=view().querySelector('.gchoices');if(c)c.classList.remove('chgwait');
  box.classList.add('found');$('chgmsg').textContent=tt('Bravo ! Maintenant, choisis celui qui est bien écrit.');sfx('good')};
 box.querySelectorAll('.chgp').forEach(b=>b.onclick=()=>{if(q.chgDone)return;
  if(b.dataset.c==='1'){b.classList.add('hit');sfx('pop');if(all.every(x=>x.classList.contains('hit')))done()}
  else{b.classList.remove('miss');void b.offsetWidth;b.classList.add('miss');beep(false);if(++miss>=3){all.forEach(x=>x.classList.add('hit','shown'));done()}}})}
// the questions that ask her to do something on the words (chg, punct) are for exercises: never in a fight or the trial
function sciExOnly(q){return !!(q&&(q.chg||q.punct))}
/* CON-106 (25/12, « Le chat dort »): the sentence comes without its capital and its full stop; she touches a word to give
   it its capital, a space between two words or after the last one to put a full stop there, then « C'est fini ».
   Right = a capital on the first word only, one full stop at the end only. When she misses, the correction says where
   one takes a breath (the why of the question). A question of the content gets it with punct: « Le chat dort. ». */
function punctHTML(q){const W=q.punct.replace(/[.!?]\s*$/,'').split(' ');
 return `<div class="punct" aria-label="${esc(tt('La phrase'))}">${W.map((w,k)=>`<button class="pw" data-k="${k}">${esc(k?w:w[0].toLowerCase()+w.slice(1))}</button><button class="ps" data-k="${k}" aria-label="${esc(tt('Mettre un point ici'))}"><i></i></button>`).join('')}</div>
  <div class="row"><button class="btn main big" id="pdone">${tt('C’est fini')}</button></div>`}
function punctWire(q,answer){const box=view().querySelector('.punct');if(!box)return;const W=q.punct.replace(/[.!?]\s*$/,'').split(' '),cap=new Set(),dot=new Set();
 const show=()=>{box.querySelectorAll('.pw').forEach(b=>{const k=+b.dataset.k,w=k?W[k]:W[0][0].toLowerCase()+W[0].slice(1),up=cap.has(k);b.textContent=up?w[0].toUpperCase()+w.slice(1):(k?w:w);b.classList.toggle('up',up)});
  box.querySelectorAll('.ps').forEach(b=>b.classList.toggle('on',dot.has(+b.dataset.k)))};
 box.querySelectorAll('.pw').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;cap.has(k)?cap.delete(k):cap.add(k);sfx('pop');show()});
 box.querySelectorAll('.ps').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;dot.has(k)?dot.delete(k):dot.add(k);sfx('pop');show()});
 $('pdone').onclick=()=>{const last=W.length-1,ok=cap.size===1&&cap.has(0)&&dot.size===1&&dot.has(last);
  const her=[...box.querySelectorAll('.pw')].map((b,k)=>b.textContent+(dot.has(k)?'.':'')).join(' ');q.labels.x=her;
  box.querySelectorAll('button').forEach(b=>b.disabled=true);$('pdone').remove();answer(ok?q.a:'x',box);
  if(!ok){const S=box.querySelectorAll('.ps');S[S.length-1].classList.add('here');box.querySelector('.pw').classList.add('here')}}} // where to breathe, where to start
