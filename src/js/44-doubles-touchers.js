
/* ---------- TEC-45: a double tap never acts on the next screen ---------- */
/* A young child often taps twice. The second tap used to land on the screen that had just come: it picked an egg before
   the three were seen, answered the next question, opened the parents' form. So for half a second after a new screen,
   fingers (and the pencil) do nothing; the mouse is only stopped on a real double click.
   A new screen = buttons that have just come straight into the page (#view), into a full-screen layer (first launch,
   eggs, presents, parents' gate), or such a layer opening or closing. What changes inside a screen (keys typed, the
   correction, tiles placed, small bubbles) is not one: typing fast stays possible. */
const TAP={at:-1e9,down:-1e9,kind:'',wait:500};
const tapLate=t=>performance.now()-t>TAP.wait+200&&!(battle&&battle.until>performance.now()); // a correction left by a second tap on the same answer (see runMaths)
(function(){const layers=new WeakSet(),BT='button,input,select,textarea,a[href],[data-go]';
 const born=()=>{TAP.at=performance.now()};
 const hasBtn=ns=>[...ns].some(n=>n.nodeType===1&&(n.matches(BT)||n.querySelector(BT)));
 const inside=new MutationObserver(l=>{if(l.some(m=>hasBtn(m.addedNodes)))born()});
 const covers=e=>{if(e.nodeType!==1)return false;const c=getComputedStyle(e);if(c.position!=='fixed'||c.pointerEvents==='none'||c.display==='none')return false;
  const r=e.getBoundingClientRect();return r.width>=innerWidth*.9&&r.height>=innerHeight*.9};
 const over=new MutationObserver(l=>l.forEach(m=>{m.addedNodes.forEach(e=>{if(covers(e)){layers.add(e);inside.observe(e,{childList:true});born()}});m.removedNodes.forEach(e=>{if(layers.has(e))born()})}));
 inside.observe($('view'),{childList:true});over.observe(document.body,{childList:true});
 [...document.body.children].forEach(e=>{if(covers(e)){layers.add(e);inside.observe(e,{childList:true})}});
 window.addEventListener('pointerdown',e=>{TAP.kind=e.pointerType},true);
 window.addEventListener('click',e=>{if(!e.isTrusted||!e.detail||performance.now()-TAP.at>TAP.wait)return;
  if(TAP.kind==='mouse'&&e.detail<2)return;e.stopImmediatePropagation();e.preventDefault()},true)})();
