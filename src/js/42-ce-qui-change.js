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
