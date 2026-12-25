/* ---------- JEU-97: « Tourne ton téléphone » ---------- */
/* Glums (25/12, his choice on a card): a phone held sideways leaves about 320 px between the theme's band and ground, too
   little for a question and its answers, so Gribouille asks to hold it upright, on every screen. iPad and computer keep
   both ways up. The app cannot lock the screen upright by itself: iOS ignores « orientation » in the manifest.
   The page underneath is not touched, only covered: back upright, she is exactly where she was. The clocks of the
   mini-games wait meanwhile (miniClock, the catapult), through phoneTurned().
   PHONE_FLAT is written twice, here and in styles.css (.turnme): change both. Its min-width keeps an Android phone held
   upright out of it when its keyboard is open (the page is then wider than high); no iPad is under 500 px high.
   Not spoken: no recorded voice for this sentence, the moving drawing says it to a child who does not read yet.
   tools/check-telephone.mjs (CI) checks which screens show it. */
const PHONE_FLAT='(orientation:landscape) and (max-height:500px) and (min-width:560px) and (pointer:coarse)';
function phoneTurned(){return matchMedia(PHONE_FLAT).matches}
{const el=document.createElement('div');el.className='turnme';el.id='turnme';el.setAttribute('role','status');
 el.innerHTML=`<img src="${GUIDE.img('point')}" alt="" loading="lazy"><svg class="tphone" viewBox="0 0 120 120" aria-hidden="true"><g class="tpg"><rect x="34" y="8" width="52" height="104" rx="11" fill="#2A2340"/><rect x="39" y="17" width="42" height="86" rx="5" fill="#FDE047"/><circle cx="52" cy="52" r="4" fill="#2A2340"/><circle cx="68" cy="52" r="4" fill="#2A2340"/><path d="M50 64 Q60 75 70 64" fill="none" stroke="#2A2340" stroke-width="4" stroke-linecap="round"/></g></svg><p><b>${tt('Tourne ton téléphone !')}</b><small>${tt('Ton jeu reprend là où tu en étais.')}</small></p>`;
 document.body.appendChild(el)}
