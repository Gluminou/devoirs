/* ---------- TEC-61: the device refuses a save, the parent is told ---------- */
/* Glums' iPad, 28/12: the progress filled about 93 % of the room Safari gives the app, and store.set swallowed every error: once
   full, victories would be lost without a word. TEC-64 freed half of it; what was left to do is to say it. The parent only: a
   small mark on « Parents » on the home page, and a card on top of the Espace parents. The child sees no message.
   store.set (01-socle.js) calls saveFail when the device throws, or takes the value and gives the old one back. What was refused is
   kept in memory (SF.m) and written again every 15 s and at each return to the app, so a passing refusal loses nothing.
   SF_K = the day of the last refusal that lost something, or '0000-00-00'. It is written once at the start, so that on a full
   device the date, as long as it is, still finds its place. Not a devoirs. key: it is about this device, never synced.
   Function declarations only: 01-socle.js calls them. */
function sfDay(){try{const d=localStorage.getItem(SF_K);return d&&d>'0000-00-00'?d:''}catch(e){return ''}}
function sfNote(d){SF.d=d;try{localStorage.setItem(SF_K,d||'0000-00-00')}catch(e){}}
function saveFail(k,s,b){if(SBX||String(k).indexOf('devoirs.')!==0||typeof s!=='string')return;
 if(!SF.m.size&&!SF.t)SF.t=setInterval(saveAgain,15000);
 if(!SF.m.size)SF.was=SF.d||sfDay();SF.m.set(k,{s,b});if((SF.d||sfDay())!==today()){sfNote(today());track('erreur_js',{m:'sauvegarde refusee : '+k,f:'61-sauvegarde-refusee.js'})}saveMark()}
// a key written at last (by the game itself or here); all of them written = nothing lost, the mark goes away
function saveDone(k){if(!SF.m.delete(k)||SF.m.size)return;clearInterval(SF.t);SF.t=0;sfNote(SF.was);saveMark();if($('sfcard'))route()}
function saveAgain(){[...SF.m].forEach(([k,x])=>{let c;try{c=LS.getItem(k);if(c===x.b)LS.setItem(k,x.s);if(c!==x.b||LS.getItem(k)!==x.b)saveDone(k)}catch(e){}})} // another value came since (another device): left alone
document.addEventListener('visibilitychange',()=>{if(!document.hidden)saveAgain()});
function saveBad(){return !SBX&&(SF.m.size?'now':SF.d||sfDay()?'past':'')}
// the mark on the « Parents » button of the home page
function saveMark(){const b=$('parbtn');if(!b||b.classList.contains('hand'))return;const o=b.querySelector('.sfmark'),on=saveBad();if(!on){if(o){o.remove();b.setAttribute('aria-label',tt('Espace parents'))}return}
 if(!o)b.insertAdjacentHTML('beforeend','<i class="sfmark" aria-hidden="true">!</i>');b.setAttribute('aria-label',tt('Espace parents : une sauvegarde a échoué'))}
// the card on top of the Espace parents, on each tab
function saveCard(){const s=saveBad();if(!s)return '';
 return `<section class="epc sfc" id="sfcard" role="status"><span class="ic">💾</span><div><h2>${s==='now'?tt("La progression ne s'enregistre plus"):tt('Une sauvegarde a échoué le {date}',{date:new Date((SF.d||sfDay())+'T12:00').toLocaleDateString(UI_LOC,{day:'numeric',month:'long'})})}</h2>
  <p>${s==='now'?tt("Cet appareil refuse les sauvegardes, sans doute par manque de place. Libère de la place dans ses réglages et laisse le jeu ouvert : il réessaie tout seul."):tt("L'appareil manquait sans doute de place : une partie de ce qui a été joué ce jour-là peut manquer. Libère de la place dans ses réglages pour que cela n'arrive plus.")}</p>
  ${s==='now'?'':`<button class="btn" id="sfok">${tt("J'ai compris")}</button>`}</div></section>`}
function saveCardWire(){const b=$('sfok');if(b)b.onclick=()=>{sfNote('');$('sfcard').remove()}}
