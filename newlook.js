/* Nouveau look (essai), décembre 2026: the vertical slice of the art overhaul (Claude Doc "Monstres Malins : refonte
   artistique par IA"). Shown only when the parents' switch « Nouveau look (essai) » is on, on this device only
   (localStorage devoirs-local.newlook, never synced). Switched off, the app is exactly as before.
   What it changes:
   - her character, redrawn in the new style (navy outline, one shade, one highlight, white sticker outline), on the
     same anchors as avatarSVG so every wardrobe item still lands in place; every hairstyle, skin and colour stays;
   - three maths items redrawn the same way: le chapeau de magicienne, la baguette magique, la cape étoilée;
   - images made with Gemini (art/*.webp, white outline baked in): monsters 1 (Pluchon) and 48 (Empereur Calculus)
     of maths, Plume the familiar, the Jardin enchanté theme (band, ground, snail visitor, its six icons) and the
     album décor « le jardin ».
   window.NL is read by hooks in index.html: avatar(), item(), monster(), pet(), theme(), visitor(), icon(), decor(). */
(function(){
const INK='#2A2340',O=`stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`,SH='rgba(42,35,64,.17)',HI='rgba(255,255,255,.5)',ART='art/';
let uid=0;
const img=(f,x,y,w,h,cls)=>`<image href="${ART}${f}" x="${x}" y="${y}" width="${w}" height="${h}"${cls?` class="${cls}"`:''} preserveAspectRatio="xMidYMid meet"/>`;

/* ---------- her character ---------- */
// Plan B (Glums 15:56): proportions of the Gemini target. The head is bigger (r 30 instead of 25) and drawn in the
// old head frame through HEAD (so every head and face item follows it), the dress is longer, the legs shorter and
// chunkier, the shoes rounder; shoulders, hands (30/90,119) and feet keep their place, so the other items still fit.
const HEAD='translate(60 63) scale(1.2) translate(-60 -58)',NECK='translate(0 3)';
function hairBack(a){const c=a.hairColor;switch(a.hair){
 case 'long':return `<path d="M35 52 Q25 80 29 104 Q30 112 37 113 Q44 115 48 110 L72 110 Q76 115 83 113 Q90 112 91 104 Q95 80 85 52 Z" fill="${c}" ${O}/><path d="M76 60 Q90 76 88 104 Q87 110 82 111 Q85 84 76 60Z" fill="${SH}"/><path d="M38 80 Q35 94 38 106 M82 80 Q85 94 82 106 M43 96 Q42 102 44 108" stroke="rgba(42,35,64,.35)" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
 case 'couettes':return `<path d="M31 58 Q20 62 21 78 Q22 92 31 95 Q36 90 34 80 Q38 68 31 58Z M89 58 Q100 62 99 78 Q98 92 89 95 Q84 90 86 80 Q82 68 89 58Z" fill="${c}" ${O}/><path d="M93 66 Q99 78 92 92 M27 70 Q25 78 27 86" stroke="${SH}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="34" cy="60" r="4" fill="#F28CA0" ${O} stroke-width="1.6"/><circle cx="86" cy="60" r="4" fill="#F28CA0" ${O} stroke-width="1.6"/>`;
 case 'queue':return `<path d="M78 38 Q104 46 99 78 Q97 92 89 96 Q86 88 90 80 Q94 60 76 48 Z" fill="${c}" ${O}/><path d="M95 58 Q99 74 92 90" stroke="${SH}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="81" cy="43" r="4" fill="#F28CA0" ${O} stroke-width="1.6"/>`;
 case 'court':return `<path d="M35 52 Q29 72 33 84 Q35 89 41 88 L79 88 Q85 89 87 84 Q91 72 85 52 Z" fill="${c}" ${O}/><path d="M77 60 Q89 72 84 86 L78 87 Q83 74 77 60Z" fill="${SH}"/>`;
 default:return `<g fill="${c}" ${O}>${[[36,50],[33,62],[35,74],[40,84],[84,50],[87,62],[85,74],[80,84],[44,40],[76,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`}}
function hairFront(a){const c=a.hairColor;return a.hair==='boucles'
 ?`<g fill="${c}" ${O}>${[[37,50],[42,40],[81,47],[75,37],[51,33],[63,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8.5"/>`).join('')}</g><path d="M47 30 Q51 27 55 28" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`
 :`<path d="M34 62 C30 40 43 30 60 30 C77 30 90 40 86 62 C84 54 81 49 76 46 C75 49 72 51 69 51.5 C70 47.5 69 44.5 67 42.5 C62 46.5 55 48.5 48 47.5 C50 45.5 51 43.5 51 41.5 C45 45 39 51 34 62 Z" fill="${c}" ${O}/><path d="M76 46 Q83 51 86 62 Q88 42 72 34 Q79 40 76 46Z" fill="${SH}"/><path d="M42 39 Q49 33.5 58 33" stroke="${HI}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M40 46 Q37 51 36 56" stroke="rgba(42,35,64,.35)" stroke-width="1.2" fill="none" stroke-linecap="round"/>`}
// the same classes as avatarSVG (eyes n, h, s, tear) so the corner mascot's expressions still work
const FACE=`
  <path d="M46 51.5 Q50 49.5 54 51 M66 51 Q70 49.5 74 51.5" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="43.5" cy="67" rx="5" ry="3" fill="#FF6B9A" opacity=".55"/><ellipse cx="76.5" cy="67" rx="5" ry="3" fill="#FF6B9A" opacity=".55"/>
  <g class="eyes n"><ellipse cx="51" cy="59.5" rx="4.1" ry="5.1" fill="#1F2A44"/><ellipse cx="69" cy="59.5" rx="4.1" ry="5.1" fill="#1F2A44"/><circle cx="52.5" cy="57.5" r="1.7" fill="#fff"/><circle cx="70.5" cy="57.5" r="1.7" fill="#fff"/><circle cx="49.9" cy="62" r=".85" fill="#fff" opacity=".75"/><circle cx="67.9" cy="62" r=".85" fill="#fff" opacity=".75"/></g>
  <g class="h" fill="none" stroke="#1F2A44" stroke-width="2.8" stroke-linecap="round"><path d="M46 61 Q51 55 56 61"/><path d="M64 61 Q69 55 74 61"/></g>
  <g class="s"><ellipse cx="51" cy="62" rx="3.4" ry="4" fill="#1F2A44"/><ellipse cx="69" cy="62" rx="3.4" ry="4" fill="#1F2A44"/><path d="M45 53 L55 51 M65 51 L75 53" stroke="#1F2A44" stroke-width="2.2" stroke-linecap="round"/></g>
  <path class="n" d="M55.5 69 Q60 73 64.5 69" stroke="${INK}" stroke-width="2.1" fill="none" stroke-linecap="round"/>
  <path class="h" d="M53 68 Q60 80 67 68 Z" fill="#B23A48" ${O} stroke-width="1.6"/>
  <path class="s" d="M54 74 Q60 69 66 74" stroke="${INK}" stroke-width="2.1" fill="none" stroke-linecap="round"/>
  <path class="s tear" d="M77 64 C77 64 74 69 74 71 A3 3 0 0 0 80 71 C80 69 77 64 77 64Z" fill="#6FB7FF" ${O} stroke-width="1.2"/>`;
// arm: a short puffed sleeve, a tapered arm, a round hand with a thumb (pivots at the shoulder like before)
function arm(side,sleeve,skin){const l=side==='l',x=l?30:90,r=l?12:-12,sx=l?34:86,t=l?1:-1;
 return `<g class="arm ${side}"><g transform="rotate(${r} ${sx} 94)"><path d="M${sx-3.6} 99 L${sx-3} 116 Q${sx} 118 ${sx+3} 116 L${sx+3.6} 99 Z" fill="${skin}" ${O}/><path d="M${sx-7} 104 Q${sx-8} 91 ${sx} 89.5 Q${sx+8} 91 ${sx+7} 104 Q${sx} 107 ${sx-7} 104Z" fill="${sleeve}" ${O}/><path d="M${sx+2*t} 92 Q${sx+5*t} 96 ${sx+5*t} 102" stroke="${SH}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g><circle cx="${x}" cy="119" r="5.2" fill="${skin}" ${O}/><path d="M${x+3.2*t} 116.5 Q${x+6.2*t} 117.5 ${x+5*t} 120.5" fill="${skin}" ${O} stroke-width="1.6"/></g>`}
const DRESS='M45 87.5 Q60 93 75 87.5 L78 90 L86.5 129 Q60 136 33.5 129 L42 90 Z';
// p: what avatarSVG worked out (L(slot), front, robe and shoe drawings, sleeve colour, which hands hold something, the familiar, golden items)
function avatar(a,p){const id='nl'+(++uid),skin=a.skin,L=p.L;
 const foot=x=>`<path d="M${x-8.5} 151 Q${x-9} 143 ${x-0.5} 142.6 Q${x+8} 142.6 ${x+8.6} 151 Q${x} 153 ${x-8.5} 151Z" fill="#E5484D" ${O}/><path d="M${x-5.5} 145.6 Q${x-2} 144.2 ${x+1.5} 144.6" stroke="${HI}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
 return `<svg viewBox="0 0 120 160" class="av nl" aria-hidden="true"><defs>${p.gold||''}<filter id="${id}w" x="-10%" y="-12%" width="120%" height="124%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter><clipPath id="${id}h"><circle cx="60" cy="58" r="25"/></clipPath><clipPath id="${id}d"><path d="${DRESS}"/></clipPath></defs>
 <ellipse class="shd" cx="60" cy="154" rx="28" ry="4.5" fill="rgba(0,0,0,.14)"/>
 <g class="spk h"><path d="M10 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F2A900"/></g>
 <g class="spk h"><path d="M106 26l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z" fill="#FF7FA3"/></g>
 <g class="spk h"><path d="M110 78l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" fill="#4CC488"/></g>
 <g class="bd" filter="url(#${id}w)">${L('back')}<g transform="${HEAD}">${hairBack(a)}</g>
  <path d="M50.5 126 L50.5 144 Q54.5 146 58.5 144 L58.5 126 Z M61.5 126 L61.5 144 Q65.5 146 69.5 144 L69.5 126 Z" fill="${skin}" ${O}/>
  ${p.shoe||foot(52)+foot(68)}
  ${arm('l',p.sleeve,skin)}${arm('r',p.sleeve,skin)}
  ${p.robe||`<path d="${DRESS}" fill="${a.outfit}" ${O}/><g clip-path="url(#${id}d)"><path d="M67 84 L92 84 L92 138 L72 138 Q77 110 67 84Z" fill="${SH}"/><path d="M33 128 Q60 135 87 128 L87 140 L33 140Z" fill="${SH}"/></g><path d="M44 96 L39.5 121" stroke="${HI}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}
  ${L('body')}<g transform="${NECK}">${p.front}</g>
  ${p.lhand?`<g class="arm l">${L('lhand')}<circle cx="30" cy="119" r="5.2" fill="${skin}" ${O}/><path d="M33.2 116.5 Q36.2 117.5 35 120.5" fill="${skin}" ${O} stroke-width="1.6"/></g>`:''}${p.rhand?`<g class="arm r">${L('rhand')}<circle cx="90" cy="119" r="5.2" fill="${skin}" ${O}/><path d="M86.8 116.5 Q83.8 117.5 85 120.5" fill="${skin}" ${O} stroke-width="1.6"/></g>`:''}
  <path d="M55.5 80 L55.5 90 Q60 92 64.5 90 L64.5 80 Z" fill="${skin}" ${O}/>${p.robe?'':`<path d="M50 88.6 Q60 94.5 70 88.6" fill="none" ${O} stroke-width="1.6"/>`}<g transform="${NECK}">${L('neck')}</g>
  <g transform="${HEAD}">
   <circle cx="35.5" cy="61" r="4.2" fill="${skin}" ${O}/><circle cx="84.5" cy="61" r="4.2" fill="${skin}" ${O}/><path d="M35 59 Q33.5 61 35 63.5 M85 59 Q86.5 61 85 63.5" stroke="${SH}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
   <circle cx="60" cy="58" r="25" fill="${skin}" ${O}/>
   <g clip-path="url(#${id}h)"><path d="M0 0H120V160H0Z M32.5 53.5a24.5 24.5 0 1 0 49 0a24.5 24.5 0 1 0 -49 0Z" fill-rule="evenodd" fill="${SH}"/></g>
   <circle cx="60" cy="58" r="25" fill="none" ${O}/>
   ${FACE}${hairFront(a)}${L('face')}${L('head')}
  </g>
 </g>${p.pet||''}</svg>`}

/* ---------- three maths items in the new style (same slots and anchors as EQUIP.maths) ---------- */
const star=(cx,cy,R,r,f,s)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r:R;d+=(i?'L':'M')+(cx+k*Math.cos(a)).toFixed(1)+' '+(cy+k*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="${f}" ${s||''} stroke-linejoin="round"/>`};
const ITEMS={
 'le chapeau de magicienne':[`<g><path d="M42 37 Q49 22 56 11 Q62 2 71 4 Q78 5 84 1 Q83 10 74 11 L78 37 Z" fill="#7C3AED" ${O}/><path d="M66 12 Q72 24 78 37 L70 37 Q68 24 66 12Z" fill="${SH}"/><path d="M48 31 Q52 22 57 15" stroke="${HI}" stroke-width="2.2" fill="none" stroke-linecap="round"/>${star(55,27,3.6,1.6,'#FDE047')}${star(67,19,2.8,1.2,'#FDE047')}${star(70,32,2.4,1,'#FDE047')}<ellipse cx="60" cy="38.5" rx="35" ry="7" fill="#6D28D9" ${O}/><path d="M28 39.5 Q60 47 92 39.5" stroke="${SH}" stroke-width="3" fill="none"/><path d="M38 36.5 Q46 34 54 33.6" stroke="${HI}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`],
 'la baguette magique':[`<g transform="rotate(28 90 117)"><rect x="87.5" y="86" width="5" height="34" rx="2.5" fill="#9A6B3A" ${O} stroke-width="1.6"/><path d="M89 90 V112" stroke="${HI}" stroke-width="1.2"/>${star(90,79,10,4.6,'#FDE047',`stroke="${INK}" stroke-width="1.8"`)}<path d="M86.5 76 L88.5 73.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g><path d="M104 74l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#FDE047"/>`],
 'la cape étoilée':[`<g><path d="M42 88 L24 144 Q60 152 96 144 L78 88 Z" fill="#5B21B6" ${O}/><path d="M78 88 L96 144 Q88 146.5 82 147.5 Q84 116 74 90Z" fill="${SH}"/>${star(31,128,2.6,1.1,'#FDE047')}${star(89,132,2.8,1.2,'#FDE047')}${star(28,112,1.8,.8,'#FDE047')}${star(92,114,2,.9,'#FDE047')}</g>`,
   `<g fill="none" stroke-linecap="round"><path d="M45 88 Q60 96 75 88" stroke="${INK}" stroke-width="5.5"/><path d="M45 88 Q60 96 75 88" stroke="#6D28D9" stroke-width="3.2"/></g>${star(60,92,4.2,1.9,'#FDE047',`stroke="${INK}" stroke-width="1.2"`)}`]};
// k: 2 = the drawing, 3 = its front part (cape clasp)
const item=(name,k)=>{const r=ITEMS[name];return r?(k===3?r[1]||'':r[0]):null};

/* ---------- Gemini images ---------- */
// maths monsters: level 0 Pluchon, level 47 Empereur Calculus (the 48th); same frame as monsterSVG
const MON={'maths:0':'m1-pluchon.webp','maths:47':'m2-empereur-calculus.webp'};
function monster(L,cat,lang){const f=MON[cat+':'+L];if(!f)return null;
 return `<svg viewBox="-6 -14 172 172" class="mon nlimg" aria-hidden="true"><ellipse cx="80" cy="150" rx="46" ry="6" fill="rgba(0,0,0,.18)"/><g class="mb">${img(f,-2,-12,164,164)}</g></svg>`}
// Plume, the maths familiar (grown too, the app makes it bigger)
const pet=(cat,i)=>cat==='maths'&&i===0?img('p1-plume.webp',-22,-42,44,44):null;
// the Jardin enchanté theme (science, index 1)
const JARDIN='science:1';
const strip=f=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1408 176" preserveAspectRatio="xMidYMid slice"><image href="${ART}${f}" width="1408" height="176"/></svg>`;
const theme=key=>key===JARDIN?{band:strip('t1-bande.webp'),ground:strip('t2-sol.webp')}:null;
const visitor=key=>key===JARDIN?`<img src="${ART}t3-escargot.webp" alt="" style="width:100%;display:block">`:null;
const ICONS={maths:'i1-maths-tournesol',dictee:'i2-dictee-abeille',geo:'i3-geo-escargot',science:'i4-science-pot',exo:'i5-exo-graines',test:'i6-test-coccinelle'};
const icon=(key,n)=>key===JARDIN&&ICONS[n]?img(ICONS[n]+'.webp',-3,-3,54,54):null;
// album décor « le jardin » (science, index 0): a CSS background
const decor=id=>id==='science:0'?`url('${ART}d1-decor-jardin.webp')`:null;

// images already carry their white outline: no second one from the sticker CSS
const st=document.createElement('style');st.textContent='svg.nlimg{filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))!important}';
(document.head||document.documentElement).appendChild(st);

window.NL={avatar,item,monster,pet,theme,visitor,icon,decor};
})();
