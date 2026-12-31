/* ---------- ART-44: the answers stay on the screen ---------- */
/* Campagne de test du CP (31/12, A15): in a small computer window (1024×640) or on a small phone, the keys or the answers
   of 21 exercises were under the bottom of the screen; « Lire un tableau » hid its whole keypad, « Compter les objets »
   on a phone 860 px of it. An exercise now makes its picture smaller
   (CSS zoom, never under 55 %, 70 % for a table with words) until the answers fit, the biggest picture first; anything still too tall scrolls as before.
   JEU-188 (31/12): in a fight too, but only the map or the drawing above the answers (the United Kingdom, France on an iPad
   upright): never the fight itself nor the words. Done at once there, so that the child never sees the map change size.
   JEU-192 (31/12): the pictures of the maths questions too (clock, objects to count, table), on a small phone.
   Run after each new question (the page's children change) and when the window changes size. */
const QFIT_ANS=':scope>:is(.answer,.pad,.kbd,.choices,.gchoices,.lsopts,.lwords,.lpics,.mysgrid,.punct,.chg),:scope>.row:has(#mok,#ok,#lok,.btn.ok)';
// answers that are pictures may get smaller too, a little (never the text she reads)
const QFIT_ANSPIC=':is(.lpics,.choices.pics)';
// in a fight: the fight itself and the words, never made smaller
const QFIT_NOT=':is(.arena,.pb,.q,.ql,.qcat,.row,.target,.bignum):not(.tbl)';
const QFIT_PIC=':is(.frames,.blocks,.tbl,.packs,.shape,.mixb,.shop,.mapbox,.gfig,.alg,.lpics,.clk,.setclk,.mcoll,.purses,.bourses,.grid,.qimg,.gpic,.scene,svg,img)';
function qFit(){const v0=view();if(!v0||!v0.firstElementChild)return;const fight=document.body.classList.contains('battle');
 const v=v0.querySelector(':scope>.lwrap')||v0,kids=[...v.children],H=e=>e.getBoundingClientRect().height;
 v0.querySelectorAll('[data-qz]').forEach(e=>{e.style.zoom='';e.style.removeProperty('--qzh');e.classList.remove('qzmap');delete e.dataset.qz});
 const ans=[...v.querySelectorAll(QFIT_ANS)].filter(e=>e.getClientRects().length);if(!ans.length)return;
 const first=kids.indexOf(ans[0]),bottom=()=>Math.max(...ans.map(e=>e.getBoundingClientRect().bottom))+scrollY,room=innerHeight-8;
 if(first<1||bottom()<=room)return;
 // the pictures above the answers, the tallest first, then answers that are pictures
 const pics=kids.slice(0,first).filter(e=>H(e)>=90&&(fight?e.matches('.mapbox,.bigpic')||!e.matches(QFIT_NOT)&&(e.matches(QFIT_PIC)||e.querySelector(QFIT_PIC)):e.matches(QFIT_PIC)||e.querySelector(QFIT_PIC))).sort((a,b)=>H(b)-H(a)).map(e=>[e,e.matches('.tbl')||e.querySelector('.tbl')?.7:fight?e.matches('.mapbox,.bigpic')?.4:.48:.55]) /* a table keeps readable words */
  .concat(ans.filter(e=>e.matches(fight?'.choices.pics':QFIT_ANSPIC)).map(e=>[e,fight?.8:.7]));
 for(const [e,min] of pics){const over=bottom()-room;if(over<=0)break;
  // a map as wide as the screen would keep its width under a zoom: its height is set, and its frame follows (styles.css, .qzmap)
  const m=e.matches('.mapbox')&&e.querySelector('.map');if(m){const h=H(m);e.style.setProperty('--qzh',Math.floor(Math.max(110,h*.4,h-over-1))+'px');e.classList.add('qzmap');e.dataset.qz=1;continue}
  // the biggest zoom that lets the answers in: tried, not computed, because a drawing as wide as the screen gives back less
  // height than its zoom, and purses change their rows
  const zoom=z=>{e.style.zoom=z.toFixed(3);return bottom()<=room+1};let lo=min,hi=1;e.dataset.qz=1;
  if(zoom(min))for(let k=0;k<5;k++){const z=(lo+hi)/2;if(zoom(z))lo=z;else hi=z}
  zoom(lo)}}
{let qfT=0;const later=()=>{clearTimeout(qfT);qfT=setTimeout(()=>{qFit();setTimeout(qFit,350)},40)};
 const v=view();if(v)new MutationObserver(()=>{if(document.body.classList.contains('battle'))qFit();later()}).observe(v,{childList:true});addEventListener('resize',later)}
