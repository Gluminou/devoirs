/* ---------- lot 5 (ChatGPT, 01/01/2027): windows over the page, and the parents' pages left open ---------- */
// MM5-02: with a keyboard, Tab went to the buttons hidden behind a window (« Parents » behind the first launch, the page
// behind the parental gate). While a window ([role=dialog] laid on the body) is open, all that came before it on the body
// is inert: neither Tab nor a screen reader goes there. Once it is closed, the button used before gets the focus back.
// Not for the visit of the home page (#gtour: it lights the real buttons) nor for the bar that ends a trial.
{const DLG='[role=dialog]:not(#gtour)',KEEP='#sbxbar,#bugb,script,style,canvas';let last=null,was=null;
 document.addEventListener('focusin',e=>{if(!e.target.closest(DLG))last=e.target});
 const look=()=>{const all=[...document.body.children],top=all.filter(x=>x.matches(DLG)&&x.getClientRects().length).pop(),at=top?all.indexOf(top):-1;
  all.forEach((x,i)=>{const on=i<at&&!x.matches(KEEP);if(on&&!x.inert){x.inert=true;x.dataset.behind=1}else if(!on&&x.dataset.behind){x.inert=false;delete x.dataset.behind}});
  if(was&&!top&&last&&last.isConnected&&document.activeElement===document.body&&!last.matches('input,textarea'))last.focus({preventScroll:true});was=top};
 new MutationObserver(look).observe(document.body,{childList:true});look()}
// MM5-06: the 15 minutes of the parental gate over, a parents' page left open stayed readable until the next tap. The gate now
// comes back by itself and hides the page, kept as it was (nothing typed is lost) until the adult answers again.
function pgateAgain(){const a=location.hash.slice(1).split('/')[0];if(!PARENT_PAGES.includes(a)||pgateOk()||$('pgate')||$('tempsfini'))return;
 pgateAsk(()=>{},()=>go('#'));const g=$('pgate');if(g)g.classList.add('again')}
setInterval(pgateAgain,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)pgateAgain()});addEventListener('pageshow',pgateAgain);
