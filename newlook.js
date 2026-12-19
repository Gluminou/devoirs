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
function hairBack(a){const c=a.hairColor;switch(a.hair){
 case 'long':return `<path d="M34 54 Q27 92 33 113 L87 113 Q93 92 86 54 Z" fill="${c}" ${O}/><path d="M74 62 Q89 74 86 112 L77 112 Q81 86 74 62Z" fill="${SH}"/><path d="M40 84 Q38 98 41 108 M80 84 Q82 98 79 108" stroke="rgba(42,35,64,.35)" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
 case 'couettes':return `<ellipse cx="30" cy="75" rx="8.5" ry="15.5" fill="${c}" ${O}/><ellipse cx="90" cy="75" rx="8.5" ry="15.5" fill="${c}" ${O}/><path d="M92 63 Q98 75 92 88" stroke="${SH}" stroke-width="3" fill="none"/><path d="M27 66 Q25 72 26 78" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="35" cy="60" r="4" fill="#F28CA0" ${O} stroke-width="1.6"/><circle cx="85" cy="60" r="4" fill="#F28CA0" ${O} stroke-width="1.6"/>`;
 case 'queue':return `<path d="M80 40 Q102 52 95 87 Q90 97 85 90 Q92 66 77 50 Z" fill="${c}" ${O}/><path d="M92 60 Q96 74 92 86" stroke="${SH}" stroke-width="3" fill="none"/><circle cx="82" cy="44" r="4" fill="#F28CA0" ${O} stroke-width="1.6"/>`;
 case 'court':return `<path d="M35 54 Q31 81 40 87 L80 87 Q89 81 85 54 Z" fill="${c}" ${O}/><path d="M76 62 Q88 74 80 87 L72 87 Q80 76 76 62Z" fill="${SH}"/>`;
 default:return `<g fill="${c}" ${O}>${[[36,50],[34,62],[36,74],[40,84],[84,50],[86,62],[84,74],[80,84],[44,40],[76,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`}}
function hairFront(a){const c=a.hairColor;return a.hair==='boucles'
 ?`<g fill="${c}" ${O}>${[[38,50],[42,40],[80,46],[74,37],[52,34],[63,33]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8.5"/>`).join('')}</g><path d="M48 31 Q52 28 56 29" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`
 :`<path d="M35 60 Q32 31 60 31 Q88 31 85 60 Q83 50 77 45 Q71 52 61 47 Q54 52 47 46 Q40 51 35 60 Z" fill="${c}" ${O}/><path d="M77 45 Q84 50 85 60 Q86 40 72 34 Q80 40 77 45Z" fill="${SH}"/><path d="M43 39 Q50 34.5 58 34" stroke="${HI}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`}
// the same classes as avatarSVG (eyes n, h, s, tear) so the corner mascot's expressions still work
const FACE=`
  <ellipse cx="44" cy="68.5" rx="5" ry="3" fill="#FF6B81" opacity=".55"/><ellipse cx="76" cy="68.5" rx="5" ry="3" fill="#FF6B81" opacity=".55"/>
  <g class="eyes n"><ellipse cx="51" cy="60" rx="3.9" ry="5" fill="#1F2A44"/><ellipse cx="69" cy="60" rx="3.9" ry="5" fill="#1F2A44"/><circle cx="52.4" cy="58" r="1.6" fill="#fff"/><circle cx="70.4" cy="58" r="1.6" fill="#fff"/><circle cx="50" cy="62.6" r=".8" fill="#fff" opacity=".7"/><circle cx="68" cy="62.6" r=".8" fill="#fff" opacity=".7"/></g>
  <g class="h" fill="none" stroke="#1F2A44" stroke-width="2.8" stroke-linecap="round"><path d="M46 61 Q51 55 56 61"/><path d="M64 61 Q69 55 74 61"/></g>
  <g class="s"><ellipse cx="51" cy="62" rx="3.4" ry="4" fill="#1F2A44"/><ellipse cx="69" cy="62" rx="3.4" ry="4" fill="#1F2A44"/><path d="M45 53 L55 51 M65 51 L75 53" stroke="#1F2A44" stroke-width="2.2" stroke-linecap="round"/></g>
  <path class="n" d="M55 70 Q60 74.5 65 70" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path class="h" d="M53 68 Q60 80 67 68 Z" fill="#B23A48" ${O} stroke-width="1.6"/>
  <path class="s" d="M54 74 Q60 69 66 74" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path class="s tear" d="M77 64 C77 64 74 69 74 71 A3 3 0 0 0 80 71 C80 69 77 64 77 64Z" fill="#6FB7FF" ${O} stroke-width="1.2"/>`;
function arm(side,sleeve,skin){const l=side==='l',x=l?30:90,r=l?12:-12,sx=l?34:86;
 return `<g class="arm ${side}"><g transform="rotate(${r} ${sx} 94)"><rect x="${sx-4}" y="95" width="8" height="21" rx="4" fill="${skin}" ${O}/><path d="M${sx-6.5} 101 Q${sx-7} 91 ${sx} 90 Q${sx+7} 91 ${sx+6.5} 101 Q${sx} 103.5 ${sx-6.5} 101Z" fill="${sleeve}" ${O}/></g><circle cx="${x}" cy="119" r="5" fill="${skin}" ${O}/></g>`}
const DRESS='M44 88 Q60 84 76 88 L86 126 Q60 132 34 126 Z';
// p: what avatarSVG worked out (L(slot), front, robe and shoe drawings, sleeve colour, which hands hold something, the familiar, golden items)
function avatar(a,p){const id='nl'+(++uid),skin=a.skin,L=p.L;
 return `<svg viewBox="0 0 120 160" class="av nl" aria-hidden="true"><defs>${p.gold||''}<filter id="${id}w" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter><clipPath id="${id}h"><circle cx="60" cy="58" r="25"/></clipPath><clipPath id="${id}d"><path d="${DRESS}"/></clipPath></defs>
 <ellipse class="shd" cx="60" cy="154" rx="28" ry="4.5" fill="rgba(0,0,0,.14)"/>
 <g class="spk h"><path d="M10 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F2A900"/></g>
 <g class="spk h"><path d="M106 26l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z" fill="#FF7FA3"/></g>
 <g class="spk h"><path d="M110 78l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" fill="#4CC488"/></g>
 <g class="bd" filter="url(#${id}w)">${L('back')}${hairBack(a)}
  <rect x="49.5" y="118" width="7.5" height="28" rx="3" fill="${skin}" ${O}/><rect x="63" y="118" width="7.5" height="28" rx="3" fill="${skin}" ${O}/>
  ${p.shoe||`<ellipse cx="52" cy="148" rx="8.5" ry="4.8" fill="#E5484D" ${O}/><ellipse cx="68" cy="148" rx="8.5" ry="4.8" fill="#E5484D" ${O}/><ellipse cx="49.5" cy="146.3" rx="3" ry="1.3" fill="${HI}"/><ellipse cx="65.5" cy="146.3" rx="3" ry="1.3" fill="${HI}"/>`}
  ${arm('l',p.sleeve,skin)}${arm('r',p.sleeve,skin)}
  ${p.robe||`<path d="${DRESS}" fill="${a.outfit}" ${O}/><g clip-path="url(#${id}d)"><path d="M67 84 L92 84 L92 136 L71 136 Q76 108 67 84Z" fill="${SH}"/></g><path d="M44.5 95 L40.5 118" stroke="${HI}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}
  ${L('body')}${p.front}
  ${p.lhand?`<g class="arm l">${L('lhand')}<circle cx="30" cy="119" r="5" fill="${skin}" ${O}/></g>`:''}${p.rhand?`<g class="arm r">${L('rhand')}<circle cx="90" cy="119" r="5" fill="${skin}" ${O}/></g>`:''}
  <rect x="55" y="77" width="10" height="12" fill="${skin}" ${O}/><path d="M52 87.5 Q60 92 68 87.5" fill="none" ${O} stroke-width="1.6"/>${L('neck')}
  <circle cx="35.5" cy="61" r="4.2" fill="${skin}" ${O}/><circle cx="84.5" cy="61" r="4.2" fill="${skin}" ${O}/>
  <circle cx="60" cy="58" r="25" fill="${skin}" ${O}/>
  <g clip-path="url(#${id}h)"><path d="M0 0H120V160H0Z M32 53.5a24.5 24.5 0 1 0 49 0a24.5 24.5 0 1 0 -49 0Z" fill-rule="evenodd" fill="${SH}"/></g>
  <circle cx="60" cy="58" r="25" fill="none" ${O}/>
  ${FACE}${hairFront(a)}${L('face')}${L('head')}
 </g>${p.pet||''}</svg>`}

/* ---------- three maths items in the new style (same slots and anchors as EQUIP.maths) ---------- */
const star=(cx,cy,R,r,f,s)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r:R;d+=(i?'L':'M')+(cx+k*Math.cos(a)).toFixed(1)+' '+(cy+k*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="${f}" ${s||''} stroke-linejoin="round"/>`};
const ITEMS={
 'le chapeau de magicienne':[`<g><path d="M42 37 Q49 22 56 11 Q62 2 71 4 Q78 5 84 1 Q83 10 74 11 L78 37 Z" fill="#7C3AED" ${O}/><path d="M66 12 Q72 24 78 37 L70 37 Q68 24 66 12Z" fill="${SH}"/><path d="M48 31 Q52 22 57 15" stroke="${HI}" stroke-width="2.2" fill="none" stroke-linecap="round"/>${star(55,27,3.6,1.6,'#FDE047')}${star(67,19,2.8,1.2,'#FDE047')}${star(70,32,2.4,1,'#FDE047')}<ellipse cx="60" cy="38.5" rx="30" ry="6.5" fill="#6D28D9" ${O}/><path d="M33 39 Q60 46 87 39" stroke="${SH}" stroke-width="3" fill="none"/><path d="M38 36.5 Q46 34 54 33.6" stroke="${HI}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`],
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
