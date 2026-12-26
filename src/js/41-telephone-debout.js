/* ---------- JEU-97: « Tourne ton téléphone » ---------- */
/* Glums (25/12, his choice on a card): a phone held sideways leaves about 320 px between the theme's band and ground, too
   little for a question and its answers, so Gribouille asks to hold it upright, on every screen. iPad and computer keep
   both ways up. The app cannot lock the screen upright by itself: iOS ignores « orientation » in the manifest.
   The page underneath is not touched, only covered: back upright, she is exactly where she was. The clocks of the
   mini-games wait meanwhile (miniClock, the catapult), through phoneTurned().
   PHONE_FLAT is written twice, here and in styles.css (.turnme): change both. Its min-width keeps an Android phone held
   upright out of it when its keyboard is open (the page is then wider than high); no iPad is under 500 px high.
   Gribouille says it when the phone is turned (SON-28), the moving drawing shows it.
   tools/check-telephone.mjs (CI) checks which screens show it. */
const PHONE_FLAT='(orientation:landscape) and (max-height:500px) and (min-width:560px) and (pointer:coarse)';
function phoneTurned(){return matchMedia(PHONE_FLAT).matches}
// Glums (25/12: « doit suivre la DA »): the screen is a page of the app like any other. Her theme stays (band, ground and
// floating drawings, only the page between them is hidden, by styles.css), Gribouille speaks in his bubble as in the first
// launch, and the phone is drawn as the stickers are: dark outline, one shade, one highlight, white border.
function turnPhone(){const o='#2A2340';return `<svg class="tphone" viewBox="-6 -6 152 152" aria-hidden="true">
 <g class="tarr"><path d="M20 40 A 60 60 0 0 1 58 12" fill="none" stroke="#fff" stroke-width="19" stroke-linecap="round"/><path d="M52 -3 L80 9 L57 29 Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>
  <path d="M20 40 A 60 60 0 0 1 58 12" fill="none" stroke="${o}" stroke-width="12" stroke-linecap="round"/><path d="M52 -3 L80 9 L57 29 Z" fill="#FDE047" stroke="${o}" stroke-width="3.5" stroke-linejoin="round"/><path d="M20 40 A 60 60 0 0 1 58 12" fill="none" stroke="#FDE047" stroke-width="5.5" stroke-linecap="round"/></g>
 <g class="tpg"><rect x="43" y="20" width="60" height="108" rx="15" fill="#fff" stroke="#fff" stroke-width="7"/><rect x="43" y="20" width="60" height="108" rx="14" fill="#8B5CF6" stroke="${o}" stroke-width="3.5"/>
  <path d="M94 23 Q101 24 101 34 V114 Q101 125 94 126 Z" fill="#6D3FD1"/><rect x="49" y="29" width="48" height="90" rx="7" fill="#FCE7F3" stroke="${o}" stroke-width="3"/>
  <path d="M50.5 40 V36 Q50.5 30.5 56 30.5 H90 Q95.5 30.5 95.5 36 V40 Q90 45 84.5 40 Q79 45 73 40 Q67 45 61.5 40 Q56 45 50.5 40 Z" fill="#F9A8D4"/>
  <image href="art/mon/maths-0.webp" x="53" y="44" width="40" height="40"/>
  <g stroke="${o}" stroke-width="2"><rect x="54" y="89" width="17" height="11" rx="4" fill="#2B5CC8"/><rect x="75" y="89" width="17" height="11" rx="4" fill="#C93A35"/><rect x="54" y="104" width="17" height="11" rx="4" fill="#2F9E62"/><rect x="75" y="104" width="17" height="11" rx="4" fill="#F5C542"/></g>
  <path d="M46.5 50 V35 Q47 27 53 24.5" fill="none" stroke="#C4B5FD" stroke-width="2.5" stroke-linecap="round"/></g></svg>`}
{const el=document.createElement('div');el.className='turnme';el.id='turnme';el.setAttribute('role','status');
 el.innerHTML=`<div class="guide" data-say="${esc(G_SAY.turn)}"><img class="gimg" src="${GUIDE.img('point')}" alt="" loading="lazy" draggable="false"><div class="gbub"><b>${tt('Tourne ton téléphone !').replace(' !','\u00a0!')}</b><small>${tt('Ton jeu reprend là où tu en étais.')}</small></div></div>${turnPhone()}`;
 document.body.appendChild(el);guideWire(el);
 matchMedia(PHONE_FLAT).addEventListener('change',e=>{if(e.matches)gSpeak(G_SAY.turn);else hush()})}
