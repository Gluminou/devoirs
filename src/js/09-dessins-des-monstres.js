/* Monsters: a family per category, a new monster at each level, bigger and fiercer level after level.
   Maths: shapes and numbers. Dictation: noise makers. Geography: creatures of nature. Drawn in SVG (viewBox 160×160). */
const MNAMES={
 maths:['Pluchon','Cubitou','Triangluche','Moinsor','Abakor','Calcubot','Divizor','Géomaure','Équatox','Roi Infinitus'],
 dictee:['Chuchoti','Bruitou','Perroquor','Bavardeau','Tambourin','Mégaphor','Écholoss','Cacophon','Vacarmus','Roi Brouhaha'],
 geo:['Champinou','Champignator','Cactoufou','Cactor','Rocaille','Cristalor','Pieuvrocéan','Kraknor','Volcanor','Titan Tellurique'],
 science:['Microbou','Bactérix','Moustikor','Scarabor','Plantivore','Gobemouche','Tornadou','Orageor','Planétor','Roi Cosmos'],
 // Histoire (backlog CON-09): from the dust of the caves to the castle; their drawings are AI art (newlook.js), maths shapes as fallback
 histoire:['Poussiérou','Fossilou','Grottin','Bifaçor','Sablichrone','Aqueducor','Druidou','Heaumor','Trébuchor','Titan des Âges'],
 // Orthographe (backlog CON-07): the monsters of spelling mistakes, ink blots and erasers; AI art later, maths shapes as fallback
 orthographe:['Tachou','Ratourou','Gommitou','Bavurix','Fautor','Accentrix','Majusculon','Ponctuix','Dictionor','Roi Orthographus'],
 // Grammaire (backlog CON-44): the monsters that mix up sentences; AI art later, maths shapes as fallback
 grammaire:['Phrasou','Pointigrou','Sujetou','Verbinou','Pronomix','Adjectou','Accordix','Négator','Tempstor','Roi Syntaxe']};
// Dictation: a family per language, the same noise makers dressed differently, with names in their own language.
const DNAMES={fr:MNAMES.dictee,
 en:['Whispy','Rumbles','Parrotron','Chatterbox','Drummle','Megaphonz','Echozilla','Cacophonix','Clamorus','King Hullabaloo'],
 zh:['小嘘嘘 (xiǎo xūxū)','咕噜噜 (gūlūlū)','鹦鹉怪 (yīngwǔ guài)','话匣子 (huàxiázi)','咚咚鼓 (dōngdōng gǔ)','大喇叭 (dà lǎba)','回声龙 (huíshēng lóng)','乱哄哄 (luàn hōnghōng)','闹翻天 (nào fāntiān)','噪音大王 (zàoyīn dàwáng)']};
const dlc=l=>{l=String(l||'fr').slice(0,2);return DNAMES[l]?l:'fr'};
const DHUE={fr:40,en:105,zh:195};
// where the hat sits on each of the 5 dictation monsters: x, y, size (small, big)
const DHAT=[[[80,74,.85],[80,68,.95]],[[80,46,1],[80,46,1.05]],[[80,46,1.05],[80,46,1.1]],[[80,66,.95],[80,62,1]],[[80,30,.8],[80,30,.85]]];
const HATS={fr:`<path d="M-27 -4 Q-30 -22 -4 -24 Q26 -24 28 -8 Q30 2 2 2 Q-26 2 -27 -4 Z" fill="#1E3A8A" stroke="#2A2340" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 -24 L1 -32" stroke="#2A2340" stroke-width="4" stroke-linecap="round"/>
  <circle cx="17" cy="-10" r="6" fill="#DC2626" stroke="#2A2340" stroke-width="2"/><circle cx="17" cy="-10" r="4" fill="#fff"/><circle cx="17" cy="-10" r="2" fill="#2563EB"/>`,
 en:`<ellipse cx="0" cy="0" rx="28" ry="6" fill="#111827" stroke="#2A2340" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M-16 0 L-15 -36 Q0 -40 15 -36 L16 0 Z" fill="#1F2937" stroke="#2A2340" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M-15.6 -12 L15.6 -12 L15.8 -4 L-15.8 -4 Z" fill="#DC2626"/><path d="M-15.7 -8 L15.7 -8" stroke="#fff" stroke-width="2"/><path d="M-15.6 -12 L15.6 -12 M-15.8 -4 L15.8 -4" stroke="#1D4ED8" stroke-width="1.5"/>`,
 zh:`<path d="M-38 2 L0 -28 L38 2 Q0 10 -38 2 Z" fill="#E9C46A" stroke="#2A2340" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M-19 -13 L19 -13 M-28 -5 L28 -5" stroke="#B7892E" stroke-width="2"/><path d="M0 -28 L-6 3 M0 -28 L6 3" stroke="#B7892E" stroke-width="1.5"/>
  <circle cx="0" cy="-28" r="4" fill="#DC2626" stroke="#2A2340" stroke-width="2"/><path d="M-30 4 Q-34 16 -28 22 M-30 4 Q-24 14 -22 20" stroke="#DC2626" stroke-width="3" fill="none" stroke-linecap="round"/>`};
const ROMAN=['II','III','IV','V','VI','VII','VIII','IX','X','XI'];
// The 48 monsters of a category go from the weakest to the fiercest (Glums, 2026-12-19): the ten drawn by hand
// (BEAST, MNAMES) take the places of MON_HAND, the monsters of monsters.js (window.MON2) fill the others in their order.
// After the 48th, the last one comes back with another colour and a number. Without monsters.js: the ten, then variants.
const MON_HAND=[0,2,5,10,14,19,24,30,37,45];
// 4.111 (backlog CON-18, Glums 21/12): the maths have 52 levels, so 4 more monsters, drawn by AI (art/mon/maths-48 to 51).
// They come before the emperor, who stays the last one (level 51); monTotal = the monsters of a subject.
const MON_EXTRA={maths:4},MON_XNAMES={maths:['Pyramidor','Grand Quadrillor','Prince Périmètre','Archiduc Abaque']};
const monTotal=cat=>LADDER.length+(MON_EXTRA[cat]||0);
function monSrc(L){const M=window.MON2;if(!M)return{h:Math.min(L,9),more:Math.max(0,L-9)};
 const last=MON_HAND.length+M.count-1,more=Math.max(0,L-last);L=Math.min(L,last);
 const h=MON_HAND.indexOf(L);return h>=0?{h,more}:{g:L-MON_HAND.filter(x=>x<L).length,more}}
// in the language of the app (i18n.js › I18N.monsters, looked up by the French name); the dictation monsters keep the
// family of their dictation language
const monTr=x=>{const d=((window.I18N||{}).monsters||{})[UIL];return d&&d[x]||x};
// CON-73: in Orthographe, English and Mandarin keep the monsters of the number dictation
const monCat=(cat,lang)=>cat==='orthographe'&&lang&&lang!=='fr-FR'?'dictee':cat;
const monsterName=(L,cat,lang)=>{cat=monCat(cat,lang);if(cat==='lecture'&&window.LECT){const m=LECT.MON,x=L-(m.length-1);return monTr(m[Math.min(L,m.length-1)])+(x>0?' '+ROMAN[Math.min(x-1,9)]:'')}
 const X=MON_EXTRA[cat],E=LADDER.length-1;if(X&&L>=E){if(L<E+X)return monTr(MON_XNAMES[cat][L-E]);L-=X}
 const r=monSrc(L),M=window.MON2,more=r.more?' '+ROMAN[Math.min(r.more-1,9)]:'';
 if(r.g!=null){const n=M.names[cat==='dictee'&&lang?dlc(lang):cat]||M.names[cat]||M.names.maths;return monTr(n[r.g])+more}
 const n=cat==='dictee'&&lang?DNAMES[dlc(lang)]:(MNAMES[cat]||MNAMES.maths);return monTr(n[r.h])+more};
// the ten drawn by hand grow with their rank among themselves; the others are drawn at their size
const monScale=L=>{const r=monSrc(L);return (r.h!=null&&!r.more?0.62+0.042*r.h:1).toFixed(2)};
let monUid=0;
const OL='#2A2340',SW='stroke="#2A2340" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
function mix(c,w,t){const h=x=>parseInt(x,16),a=[1,3,5].map(i=>h(c.substr(i,2))),b=[1,3,5].map(i=>h(w.substr(i,2)));return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const rg=(id,c)=>`<radialGradient id="${id}" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="${mix(c,'#ffffff',.38)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${mix(c,'#000000',.25)}"/></radialGradient>`;
function mEye(x,y,r,brow,iris){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${iris||'#fff'}" stroke="${OL}" stroke-width="2.5"/><circle class="pup" cx="${x+r*.12}" cy="${y+r*.22}" r="${r*.46}" fill="${OL}"/><circle cx="${x+r*.32}" cy="${y-r*.05}" r="${r*.16}" fill="#fff"/>`
 +(brow?`<path d="M${x-r*1.15} ${y-r*(brow<0?1.55:.95)} L${x+r*1.15} ${y-r*(brow<0?.95:1.55)}" stroke="${OL}" stroke-width="${Math.max(3.2,r*.38).toFixed(1)}" stroke-linecap="round"/>`:'')}
function mMouth(cx,y,w,h,n,tongue){const l=cx-w/2;let t='';for(let i=0;i<n;i++){const x=l+w*(i+.5)/n,hw=w/n*.38;t+=`<path d="M${x-hw} ${y+.5} L${x} ${y+h*.5} L${x+hw} ${y+.5} Z" fill="#fff" stroke="${OL}" stroke-width="1.2"/>`}
 return `<path d="M${l} ${y} Q${cx} ${y+h*1.7} ${l+w} ${y} Z" fill="#5A1631" ${SW}/>${tongue?`<ellipse cx="${cx}" cy="${y+h*.75}" rx="${w*.17}" ry="${h*.28}" fill="#F27A8C"/>`:''}${t}`}
const fluff=(cx,cy,r,n,d)=>'M'+Array.from({length:n*2},(_,i)=>{const a=Math.PI*i/n,rr=i%2?r+d:r;return (cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1)}).join(' L')+'Z';
const plusSign=(x,y,s,c,rot)=>`<path transform="translate(${x} ${y}) rotate(${rot||0}) scale(${s})" d="M-3 -10 H3 V-3 H10 V3 H3 V10 H-3 V3 H-10 V-3 H-3 Z" fill="${c}" stroke="${OL}" stroke-width="${(2/s).toFixed(1)}" stroke-linejoin="round"/>`;
const bolt=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M4 -12 L-6 2 L0 2 L-4 14 L8 -2 L2 -2 Z" fill="#FDE047" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>`;
const waves=(x,y,dir,c)=>[0,1,2].map(k=>`<path d="M${x+dir*k*7} ${y-10-k*5} Q${x+dir*(k*7+7)} ${y} ${x+dir*k*7} ${y+10+k*5}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity="${.85-k*.22}"/>`).join('');

const BEAST={
 maths:[
  (g,b)=>`<ellipse cx="62" cy="146" rx="11" ry="5" fill="#4C2A85" ${SW}/><ellipse cx="98" cy="146" rx="11" ry="5" fill="#4C2A85" ${SW}/>
   ${b?`<path d="M42 104 Q28 100 26 88" fill="none" ${SW} stroke-width="5"/><path d="M118 104 Q132 100 134 88" fill="none" ${SW} stroke-width="5"/>`:''}
   <rect x="${b?40:44}" y="${b?60:72}" width="${b?80:72}" height="${b?86:74}" rx="20" fill="url(#${g})" ${SW}/>
   <path d="M54 ${b?74:84} Q58 ${b?68:78} 70 ${b?68:78}" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round" fill="none"/>
   <path d="M80 ${b?60:72} Q77 ${b?48:60} 80 ${b?40:52}" fill="none" ${SW}/>${plusSign(80,b?32:44,1.1,'#F5C542',b?45:0)}
   ${b?mEye(65,92,10,-1)+mEye(95,92,10,1)+mMouth(80,116,34,10,2):mEye(80,100,15,0)+mMouth(80,124,24,8,1)}
   ${b?'<text x="80" y="140" text-anchor="middle" font-size="11" font-weight="800" fill="#4C2A85" opacity=".55" font-family="sans-serif">1 2 3</text>':''}`,
  (g,b)=>`<path d="M70 96 L${b?8:14} 96 A${b?62:56} ${b?62:56} 0 0 1 70 ${b?34:40} Z" fill="${b?'#5B21B6':'#C4B5FD'}" ${SW}/><path d="M90 96 L${b?152:146} 96 A${b?62:56} ${b?62:56} 0 0 0 90 ${b?34:40} Z" fill="${b?'#5B21B6':'#C4B5FD'}" ${SW}/>
   ${[0,1,2,3,4,5].map(k=>{const a=Math.PI*(1+k/6),R=b?62:56;return `<path d="M${(70+R*.8*Math.cos(a)).toFixed(1)} ${(96+R*.8*Math.sin(a)).toFixed(1)} L${(70+R*Math.cos(a)).toFixed(1)} ${(96+R*Math.sin(a)).toFixed(1)} M${(90-R*.8*Math.cos(a)).toFixed(1)} ${(96+R*.8*Math.sin(a)).toFixed(1)} L${(90-R*Math.cos(a)).toFixed(1)} ${(96+R*Math.sin(a)).toFixed(1)}" stroke="${OL}" stroke-width="2"/>`}).join('')}
   ${b?`<path d="M64 52 Q50 30 56 16 Q62 34 72 44 Z" fill="#F3E6C8" ${SW}/><path d="M96 52 Q110 30 104 16 Q98 34 88 44 Z" fill="#F3E6C8" ${SW}/>`:''}
   <path d="M80 34 Q86 34 90 44 L132 132 Q134 146 120 146 L40 146 Q26 146 28 132 L70 44 Q74 34 80 34 Z" fill="url(#${g})" ${SW}/>
   ${mEye(68,102,9,-1,b?'#FDE047':'')}${mEye(92,102,9,1,b?'#FDE047':'')}${mMouth(80,120,30,9,b?4:2)}
   ${b?'<rect x="68" y="134" width="24" height="6" rx="3" fill="#F5C542" stroke="#2A2340" stroke-width="2"/>':''}`,
  (g,b)=>`<rect x="56" y="128" width="16" height="18" rx="4" fill="#6B7280" ${SW}/><rect x="88" y="128" width="16" height="18" rx="4" fill="#6B7280" ${SW}/>
   <path d="M44 86 L24 108" ${SW} stroke-width="9"/><path d="M116 86 L136 108" ${SW} stroke-width="9"/>
   <path d="M12 106 Q22 96 32 106 L24 111 L32 117 Q22 128 12 117 Z" fill="#9CA3AF" ${SW}/><path d="M148 106 Q138 96 128 106 L136 111 L128 117 Q138 128 148 117 Z" fill="#9CA3AF" ${SW}/>
   ${b?`<path d="M36 72 L26 56 L48 66 Z M124 72 L134 56 L112 66 Z" fill="#F5C542" ${SW}/>`:''}
   <rect x="38" y="68" width="84" height="64" rx="12" fill="url(#${g})" ${SW}/>
   ${b?`<rect x="52" y="78" width="56" height="44" rx="5" fill="#1B1430" ${SW}/>${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${57+c*17}" y="${82+r*13}" width="12" height="9" rx="2" fill="${['#F5C542','#7DD3FC','#F472B6'][(r+c)%3]}"/>`).join('')).join('')}`
     :`<rect x="52" y="80" width="56" height="40" rx="5" fill="#3B2F5C" ${SW}/>${[92,102,112].map((y,r)=>`<line x1="54" y1="${y}" x2="106" y2="${y}" stroke="#C4B5FD" stroke-width="2"/>${[0,1,2,3].map(k=>`<circle cx="${60+k*8+r*12}" cy="${y}" r="4" fill="${['#F87171','#FBBF24','#34D399'][r]}" stroke="#2A2340" stroke-width="1.2"/>`).join('')}`).join('')}`}
   <rect x="72" y="60" width="16" height="10" fill="#6B7280" ${SW}/>
   <rect x="46" y="22" width="68" height="42" rx="10" fill="url(#${g})" ${SW}/><rect x="54" y="29" width="52" height="28" rx="5" fill="#1B1430"/>
   <path d="M60 37 L76 42 L76 48 L60 46 Z" fill="#FF5A5A"/><path d="M100 37 L84 42 L84 48 L100 46 Z" fill="#FF5A5A"/><path d="M64 52 L70 50 L76 53 L82 50 L88 53 L96 50" stroke="#FF5A5A" stroke-width="2" fill="none"/>
   <path d="M80 22 L80 10" ${SW}/><circle cx="80" cy="8" r="5" fill="#F5C542" ${SW}/>${b?'<path d="M60 22 L56 12" stroke="#2A2340" stroke-width="3"/><circle cx="55" cy="10" r="4" fill="#F87171" stroke="#2A2340" stroke-width="2.5"/>':''}`,
  (g,b)=>`${[0,1,2].map(k=>`<path d="M${46-k*4} ${112+k*6} L${22-k*6} ${116+k*8} L${14-k*4} 146" fill="none" ${SW} stroke-width="5"/><path d="M${114+k*4} ${112+k*6} L${138+k*6} ${116+k*8} L${146+k*4} 146" fill="none" ${SW} stroke-width="5"/>`).join('')}
   <path d="M40 98 L22 76" ${SW} stroke-width="8"/><path d="M120 98 L138 76" ${SW} stroke-width="8"/>
   <path d="M6 72 Q2 44 26 46 L22 60 L34 56 Q36 78 14 80 Z" fill="url(#${g})" ${SW}/><path d="M154 72 Q158 44 134 46 L138 60 L126 56 Q124 78 146 80 Z" fill="url(#${g})" ${SW}/>
   <path d="M68 82 L62 ${b?48:54}" ${SW}/><path d="M92 82 L98 ${b?48:54}" ${SW}/>${b?'<path d="M80 80 L80 40" stroke="#2A2340" stroke-width="3"/>':''}
   ${b?'<path d="M34 92 L40 74 L48 88 L56 70 L64 84 L72 66 L80 82 L88 66 L96 84 L104 70 L112 88 L120 74 L126 92 Z" fill="#5B21B6" stroke="#2A2340" stroke-width="3" stroke-linejoin="round"/>':''}
   <ellipse cx="80" cy="110" rx="56" ry="34" fill="url(#${g})" ${SW}/>
   <path d="M50 104 L58 90 L66 104 Z" fill="#F5C542" stroke="#2A2340" stroke-width="2"/><rect x="74" y="92" width="12" height="12" fill="#7DD3FC" stroke="#2A2340" stroke-width="2"/><circle cx="104" cy="98" r="6.5" fill="#F472B6" stroke="#2A2340" stroke-width="2"/>
   ${mEye(61,b?46:52,9,-1,b?'#FDE047':'')}${mEye(99,b?46:52,9,1,b?'#FDE047':'')}${b?mEye(80,36,8,0,'#FDE047'):''}${mMouth(80,118,32,9,4)}`,
  (g,b)=>`<path d="M58 72 L${b?0:8} ${b?20:30} L18 56 L${b?-2:4} 66 L20 84 L8 98 L52 96 Z" fill="#4C1D95" ${SW}/><path d="M102 72 L${b?160:152} ${b?20:30} L142 56 L${b?162:156} 66 L140 84 L152 98 L108 96 Z" fill="#4C1D95" ${SW}/>
   <path d="M108 132 Q150 132 146 102 L156 98 L146 90 L138 100 Q142 120 106 120 Z" fill="url(#${g})" ${SW}/>
   <path d="M80 62 C112 62 120 100 116 124 C112 148 48 148 44 124 C40 100 48 62 80 62 Z" fill="url(#${g})" ${SW}/>
   ${[100,112,124,134].map(y=>`<path d="M${66+(y-100)/6} ${y} Q80 ${y+5} ${94-(y-100)/6} ${y}" fill="none" stroke="#F5C542" stroke-width="3" stroke-linecap="round"/>`).join('')}
   <ellipse cx="58" cy="146" rx="12" ry="5" fill="#4C1D95" ${SW}/><ellipse cx="102" cy="146" rx="12" ry="5" fill="#4C1D95" ${SW}/>
   <path d="M60 36 Q42 16 48 2 Q58 18 68 28 Z" fill="#F3E6C8" ${SW}/><path d="M100 36 Q118 16 112 2 Q102 18 92 28 Z" fill="#F3E6C8" ${SW}/>
   <ellipse cx="80" cy="46" rx="30" ry="24" fill="url(#${g})" ${SW}/><ellipse cx="80" cy="60" rx="20" ry="11" fill="${mix('#8B5CF6','#ffffff',.3)}" ${SW}/><circle cx="74" cy="58" r="2" fill="#2A2340"/><circle cx="86" cy="58" r="2" fill="#2A2340"/>
   ${mEye(67,42,7,-1,'#FDE047')}${mEye(93,42,7,1,'#FDE047')}<path d="M66 66 L70 72 L74 67 M86 67 L90 72 L94 66" stroke="#2A2340" stroke-width="2" fill="#fff"/>
   ${b?`<path d="M58 24 L62 6 L71 16 L80 0 L89 16 L98 6 L102 24 Z" fill="#F5C542" ${SW}/><text x="80" y="21" text-anchor="middle" font-size="13" font-weight="900" fill="#7C3AED" font-family="sans-serif">∞</text>`:''}`],
 dictee:[
  (g,b)=>`${waves(b?14:20,84,-1,'#14B8A6')}${waves(b?146:140,84,1,'#14B8A6')}
   <ellipse cx="${b?30:36}" cy="84" rx="${b?24:20}" ry="${b?32:26}" fill="url(#${g})" ${SW}/><ellipse cx="${b?30:36}" cy="84" rx="${b?14:11}" ry="${b?20:16}" fill="#F9A8D4" ${SW}/>
   <ellipse cx="${b?130:124}" cy="84" rx="${b?24:20}" ry="${b?32:26}" fill="url(#${g})" ${SW}/><ellipse cx="${b?130:124}" cy="84" rx="${b?14:11}" ry="${b?20:16}" fill="#F9A8D4" ${SW}/>
   <ellipse cx="66" cy="146" rx="10" ry="5" fill="#0F766E" ${SW}/><ellipse cx="94" cy="146" rx="10" ry="5" fill="#0F766E" ${SW}/>
   <path d="${fluff(80,106,b?42:36,22,6)}" fill="url(#${g})" ${SW}/>
   ${b?mEye(67,98,10,-1)+mEye(93,98,10,1)+mMouth(80,116,30,12,3,1)+'<text x="124" y="36" font-size="30" font-weight="900" fill="#FB923C" stroke="#2A2340" stroke-width="1.5" font-family="sans-serif">!</text>':mEye(80,100,13,0)+'<ellipse cx="80" cy="124" rx="6" ry="5" fill="#5A1631" stroke="#2A2340" stroke-width="2.5"/>'}`,
  (g,b)=>`<path d="M44 92 Q16 106 26 136 Q42 124 50 106 Z" fill="${mix('#14B8A6','#000000',.25)}" ${SW}/><path d="M116 92 Q144 106 134 136 Q118 124 110 106 Z" fill="${mix('#14B8A6','#000000',.25)}" ${SW}/>
   ${(b?[[60,44,-30],[70,38,-12],[80,36,0],[90,38,12],[100,44,30]]:[[70,42,-15],[80,38,0],[90,42,15]]).map(([x,y,r])=>`<path transform="rotate(${r} ${x} ${y+8})" d="M${x-6} ${y+10} Q${x-4} ${y-20} ${x} ${y-24} Q${x+4} ${y-20} ${x+6} ${y+10} Z" fill="${b?'#EF4444':'#FB923C'}" ${SW}/>`).join('')}
   <path d="M80 40 C114 40 122 86 118 112 C114 142 46 142 42 112 C38 86 46 40 80 40 Z" fill="url(#${g})" ${SW}/>
   <ellipse cx="80" cy="116" rx="24" ry="20" fill="${mix('#14B8A6','#ffffff',.55)}"/>
   ${mEye(66,74,11,-1)}${mEye(94,74,11,1)}
   <path d="M68 88 Q80 78 92 88 Q92 100 80 106 Q70 100 68 88 Z" fill="#FB923C" ${SW}/>${b?'<path d="M70 98 Q80 118 90 98 Z" fill="#FB923C" stroke="#2A2340" stroke-width="3" stroke-linejoin="round"/><ellipse cx="80" cy="104" rx="5" ry="3" fill="#F27A8C"/>':''}
   <path d="M64 140 L60 150 M68 140 L68 150 M92 140 L92 150 M96 140 L100 150" stroke="#FB923C" stroke-width="4" stroke-linecap="round"/>
   <g><rect x="${b?100:108}" y="6" width="${b?52:44}" height="24" rx="12" fill="#fff" ${SW}/><path d="M112 30 L106 40 L120 30" fill="#fff" ${SW}/><text x="${b?126:130}" y="23" text-anchor="middle" font-size="12" font-weight="900" fill="#2A2340" font-family="sans-serif">${b?'BLA !':'bla bla'}</text></g>
   ${b?'<g><rect x="4" y="16" width="40" height="22" rx="11" fill="#fff" stroke="#2A2340" stroke-width="3"/><text x="24" y="32" text-anchor="middle" font-size="11" font-weight="900" fill="#2A2340" font-family="sans-serif">BLA !</text></g>':''}`,
  (g,b)=>`${b?`<path d="M60 48 L70 40 L44 12 L28 28 Z" fill="#FB923C" ${SW}/><ellipse cx="36" cy="20" rx="14" ry="6" transform="rotate(-45 36 20)" fill="#C2410C" ${SW}/>${waves(22,8,-1,'#FB923C')}`:''}
   <path d="M54 46 L46 24 L62 40 Z M106 46 L114 24 L98 40 Z" fill="#F3E6C8" ${SW}/>
   <path d="M42 60 Q42 40 62 40 L98 40 Q118 40 118 60 L124 128 Q124 146 106 146 L54 146 Q36 146 36 128 Z" fill="url(#${g})" ${SW}/>
   <path d="M36 92 L16 116" ${SW} stroke-width="9"/><path d="M124 92 L144 116" ${SW} stroke-width="9"/>
   <path d="M18 118 L58 98" stroke="#92400E" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="98" r="6" fill="#FDE68A" ${SW}/><path d="M142 118 L102 98" stroke="#92400E" stroke-width="5" stroke-linecap="round"/><circle cx="102" cy="98" r="6" fill="#FDE68A" ${SW}/>
   <ellipse cx="80" cy="120" rx="32" ry="20" fill="#DC2626" ${SW}/><ellipse cx="80" cy="114" rx="30" ry="14" fill="#FEF3C7" ${SW}/>
   <path d="M52 124 L60 134 L68 126 L76 136 L84 126 L92 136 L100 126 L108 132" fill="none" stroke="#FDE68A" stroke-width="2.5"/>
   ${mEye(66,62,9,-1,b?'#FDE047':'')}${mEye(94,62,9,1,b?'#FDE047':'')}${mMouth(80,78,b?40:34,12,b?6:4,1)}
   ${b?`${[44,116].map(x=>`<path d="M${x-8} 50 L${x} 34 L${x+8} 50 Z" fill="#F3E6C8" stroke="#2A2340" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}`:''}`,
  (g,b)=>`<path d="M50 80 Q20 50 2 70 Q14 78 8 92 Q20 88 24 102 Q32 92 44 104 Z" fill="#134E4A" ${SW}/><path d="M110 80 Q140 50 158 70 Q146 78 152 92 Q140 88 136 102 Q128 92 116 104 Z" fill="#134E4A" ${SW}/>
   ${b?`<path d="M64 36 Q56 16 66 6 Q68 22 74 30 Z M96 36 Q104 16 94 6 Q92 22 86 30 Z" fill="#F3E6C8" ${SW}/>`:''}
   ${[[54,44],[106,44]].concat(b?[[80,26]]:[]).map(([x,y])=>`${waves(x+(x<80?-24:x>80?24:0),y,x<80?-1:x>80?1:0,'#5EEAD4')}<circle cx="${x}" cy="${y}" r="${x===80?16:20}" fill="#1F2937" ${SW}/><circle cx="${x}" cy="${y}" r="${x===80?10:13}" fill="#4B5563" stroke="#111827" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${x===80?4:6}" fill="#9CA3AF"/>`).join('')}
   <ellipse cx="66" cy="146" rx="11" ry="5" fill="#134E4A" ${SW}/><ellipse cx="94" cy="146" rx="11" ry="5" fill="#134E4A" ${SW}/>
   <circle cx="80" cy="100" r="${b?44:40}" fill="url(#${g})" ${SW}/>
   ${mEye(66,94,9,-1,'#FDE047')}${mEye(94,94,9,1,'#FDE047')}${mMouth(80,114,30,12,b?6:4)}${b?bolt(30,130,1)+bolt(132,130,1):''}`,
  (g,b)=>`${b?`<circle cx="80" cy="84" r="78" fill="#FDE047" opacity=".18"/>`:''}${bolt(12,30,1.2)}${bolt(148,40,1.1)}${b?bolt(20,110,1)+bolt(142,112,1):''}
   <path d="M44 120 L26 140" ${SW} stroke-width="12"/><path d="M116 120 L134 140" ${SW} stroke-width="12"/><circle cx="24" cy="142" r="9" fill="url(#${g})" ${SW}/><circle cx="136" cy="142" r="9" fill="url(#${g})" ${SW}/>
   <path d="M30 72 L130 72 L118 146 L42 146 Z" fill="url(#${g})" ${SW}/>
   ${[[14,56],[114,56]].map(([x,y])=>`<rect x="${x}" y="${y}" width="32" height="40" rx="5" fill="#1F2937" ${SW}/><circle cx="${x+16}" cy="${y+12}" r="7" fill="#4B5563" stroke="#111827" stroke-width="2"/><circle cx="${x+16}" cy="${y+29}" r="9" fill="#4B5563" stroke="#111827" stroke-width="2"/>`).join('')}
   <path d="M62 34 Q52 14 58 4 Q64 20 70 28 Z M98 34 Q108 14 102 4 Q96 20 90 28 Z" fill="#F3E6C8" ${SW}/>
   <path d="M56 44 Q56 22 80 22 Q104 22 104 44 L102 70 Q80 80 58 70 Z" fill="url(#${g})" ${SW}/>
   ${mEye(70,42,7,-1,'#FB923C')}${mEye(90,42,7,1,'#FB923C')}${mMouth(80,54,30,14,6,1)}
   <path d="M60 104 L100 104 M64 118 L96 118" stroke="${mix('#14B8A6','#000000',.35)}" stroke-width="4" stroke-linecap="round"/>
   ${b?`<path d="M58 22 L62 4 L71 14 L80 -2 L89 14 L98 4 L102 22 Z" fill="#F5C542" ${SW}/><circle cx="80" cy="12" r="3" fill="#EF4444"/>`:''}`],
 geo:[
  (g,b)=>`${b?'<path d="M50 112 L30 100 M110 112 L130 100" stroke="#2A2340" stroke-width="6" stroke-linecap="round"/><circle cx="28" cy="98" r="6" fill="#FFF1DC" stroke="#2A2340" stroke-width="2.5"/><circle cx="132" cy="98" r="6" fill="#FFF1DC" stroke="#2A2340" stroke-width="2.5"/>':''}
   <path d="M58 ${b?90:96} Q52 146 64 146 L96 146 Q108 146 102 ${b?90:96} Z" fill="#FFF1DC" ${SW}/>
   <path d="M${b?12:24} 100 Q${b?12:24} ${b?28:40} 80 ${b?26:38} Q${b?148:136} ${b?28:40} ${b?148:136} 100 Q80 ${b?114:110} ${b?12:24} 100 Z" fill="url(#${g})" ${SW}/>
   ${(b?[[44,70,9],[80,46,11],[116,70,9],[62,90,6],[100,90,6],[30,92,5],[130,92,5]]:[[50,72,8],[80,54,10],[110,72,8],[80,88,5]]).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#2A2340" stroke-width="2"/>`).join('')}
   ${b?mEye(70,116,8,-1)+mEye(92,116,8,1)+mMouth(81,130,24,8,3):mEye(71,116,7,0)+mEye(91,116,7,0)+'<path d="M74 133 Q81 128 88 133" fill="none" stroke="#2A2340" stroke-width="3" stroke-linecap="round"/>'}
   ${b?'<circle cx="20" cy="30" r="3" fill="#C4B5FD"/><circle cx="140" cy="24" r="2.5" fill="#C4B5FD"/><circle cx="148" cy="50" r="2" fill="#C4B5FD"/>':''}`,
  (g,b)=>`<ellipse cx="80" cy="148" rx="${b?60:50}" ry="7" fill="#FCD34D" ${SW}/>
   <path d="M58 100 L38 100 Q28 100 28 90 L28 ${b?60:70} Q28 ${b?52:62} 36 ${b?52:62} Q44 ${b?52:62} 44 ${b?60:70} L44 86 L58 86 Z" fill="url(#${g})" ${SW}/>
   <path d="M102 ${b?84:76} L122 ${b?84:76} Q132 ${b?84:76} 132 ${b?74:66} L132 ${b?44:52} Q132 ${b?36:44} 124 ${b?36:44} Q116 ${b?36:44} 116 ${b?44:52} L116 ${b?70:62} L102 ${b?70:62} Z" fill="url(#${g})" ${SW}/>
   ${b?`<path d="M58 124 L42 124 Q34 124 34 116 L34 106 Q34 100 40 100 Q46 100 46 106 L46 112 L58 112 Z" fill="url(#${g})" ${SW}/>`:''}
   <path d="M${b?54:58} 146 L${b?54:58} 56 Q${b?54:58} ${b?28:34} 80 ${b?28:34} Q${b?106:102} ${b?28:34} ${b?106:102} 56 L${b?106:102} 146 Z" fill="url(#${g})" ${SW}/>
   ${[68,80,92].map(x=>`<path d="M${x} ${b?40:46} L${x} 140" stroke="#86EFAC" stroke-width="2" opacity=".7"/>`).join('')}
   ${[[64,96],[96,110],[70,128],[90,84],[36,76],[124,56]].concat(b?[[40,112],[64,52],[98,52]]:[]).map(([x,y])=>`<path d="M${x-4} ${y-3} L${x+4} ${y+3} M${x+4} ${y-3} L${x-4} ${y+3}" stroke="#FEF9C3" stroke-width="1.8" stroke-linecap="round"/>`).join('')}
   <g>${[0,72,144,216,288].map(a=>`<ellipse cx="80" cy="${b?18:24}" rx="5" ry="9" transform="rotate(${a} 80 ${b?26:32})" fill="#F472B6" stroke="#2A2340" stroke-width="2"/>`).join('')}<circle cx="80" cy="${b?26:32}" r="5" fill="#FDE047" stroke="#2A2340" stroke-width="2"/></g>
   ${mEye(70,66,8,-1,b?'#FCA5A5':'')}${mEye(90,66,8,1,b?'#FCA5A5':'')}${mMouth(80,84,26,9,b?4:2)}`,
  (g,b)=>`${b?`${[[40,40,-20],[60,24,-6],[104,30,12],[124,48,26]].map(([x,y,r])=>`<path transform="rotate(${r} ${x} ${y+24})" d="M${x-9} ${y+24} L${x} ${y} L${x+9} ${y+24} Z" fill="#A78BFA" ${SW}/><path transform="rotate(${r} ${x} ${y+24})" d="M${x} ${y} L${x} ${y+24}" stroke="#EDE9FE" stroke-width="2"/>`).join('')}`:''}
   <circle cx="18" cy="122" r="15" fill="url(#${g})" ${SW}/><circle cx="142" cy="122" r="15" fill="url(#${g})" ${SW}/><path d="M30 112 L42 100 M130 112 L118 100" ${SW} stroke-width="10"/>
   <path d="M30 144 L24 102 L36 66 L60 46 L96 42 L124 62 L136 102 L130 144 Z" fill="url(#${g})" ${SW}/>
   <path d="M44 124 L54 112 L50 100 M112 120 L104 106 M86 132 L92 120" stroke="#2A2340" stroke-width="2" fill="none" opacity=".6"/>
   <path d="M58 48 Q70 40 82 46 Q92 40 98 46 Q90 54 78 52 Q66 56 58 48 Z" fill="#65A30D" ${SW}/><circle cx="118" cy="70" r="6" fill="#65A30D" stroke="#2A2340" stroke-width="2"/>
   ${mEye(64,84,8,-1,b?'#67E8F9':'#FCD34D')}${mEye(96,84,8,1,b?'#67E8F9':'#FCD34D')}
   <path d="M58 106 L102 106 L98 120 L62 120 Z" fill="#3F2A1E" ${SW}/><path d="M62 106 L67 114 L72 106 L77 114 L82 106 L87 114 L92 106 L97 114 L100 106" fill="#E7E5E4" stroke="#2A2340" stroke-width="1.5"/>`,
  (g,b)=>`${[[44,96,-1],[60,104,-1],[72,108,-1],[88,108,1],[100,104,1],[116,96,1]].concat(b?[[30,90,-1],[130,90,1]]:[]).map(([x,y,d])=>`<path d="M${x} ${y} Q${x+d*14} ${y+30} ${x+d*4} ${y+44} Q${x+d*20} ${y+48} ${x+d*26} ${y+32}" fill="none" stroke="#2A2340" stroke-width="15" stroke-linecap="round"/><path d="M${x} ${y} Q${x+d*14} ${y+30} ${x+d*4} ${y+44} Q${x+d*20} ${y+48} ${x+d*26} ${y+32}" fill="none" stroke="url(#${g})" stroke-width="10" stroke-linecap="round"/><circle cx="${x+d*8}" cy="${y+28}" r="2.4" fill="#FBCFE8"/><circle cx="${x+d*12}" cy="${y+42}" r="2.4" fill="#FBCFE8"/>`).join('')}
   <path d="M${b?22:30} 98 Q${b?22:30} ${b?20:30} 80 ${b?20:30} Q${b?138:130} ${b?20:30} ${b?138:130} 98 Q80 112 ${b?22:30} 98 Z" fill="url(#${g})" ${SW}/>
   <circle cx="58" cy="50" r="5" fill="${mix(b?'#0D9488':'#7C3AED','#ffffff',.4)}"/><circle cx="104" cy="44" r="7" fill="${mix(b?'#0D9488':'#7C3AED','#ffffff',.4)}"/><circle cx="114" cy="62" r="4" fill="${mix(b?'#0D9488':'#7C3AED','#ffffff',.4)}"/>
   ${b?`<path d="M42 30 L48 12 L56 26 L64 8 L72 24 L80 4 L88 24 L96 8 L104 26 L112 12 L118 30" fill="#F87171" ${SW}/><path d="M50 60 L60 74" stroke="#FCA5A5" stroke-width="3"/>`:''}
   ${mEye(62,74,11,-1,b?'#FDE047':'')}${mEye(98,74,11,1,b?'#FDE047':'')}${mMouth(80,92,28,9,b?5:3)}`,
  (g,b)=>`${b?`<circle cx="80" cy="80" r="80" fill="#F97316" opacity=".14"/><path d="M70 24 Q60 -2 80 -10 Q100 -2 90 24 Z" fill="#F97316" ${SW}/><circle cx="56" cy="4" r="5" fill="#FB923C" stroke="#2A2340" stroke-width="2"/><circle cx="106" cy="0" r="6" fill="#FB923C" stroke="#2A2340" stroke-width="2"/>`
     :`<circle cx="70" cy="22" r="9" fill="#D1D5DB" stroke="#2A2340" stroke-width="2"/><circle cx="84" cy="12" r="12" fill="#E5E7EB" stroke="#2A2340" stroke-width="2"/><circle cx="98" cy="20" r="8" fill="#D1D5DB" stroke="#2A2340" stroke-width="2"/>`}
   <circle cx="16" cy="128" r="13" fill="#57534E" ${SW}/><circle cx="144" cy="128" r="13" fill="#57534E" ${SW}/><path d="M30 118 L42 104 M130 118 L118 104" ${SW} stroke-width="10"/>
   <path d="M18 146 L58 40 L102 40 L142 146 Z" fill="url(#${g})" ${SW}/>
   <ellipse cx="80" cy="40" rx="23" ry="6" fill="#F97316" ${SW}/><ellipse cx="80" cy="39" rx="14" ry="3" fill="#FDE047"/>
   <path d="M66 46 L60 64 L66 74 L58 92 M96 46 L102 62 L96 72 L104 90" stroke="#F97316" stroke-width="3.5" fill="none" stroke-linecap="round"/>
   ${b?'<path d="M44 108 L36 126 L42 136 M118 106 L126 124" stroke="#F97316" stroke-width="3.5" fill="none" stroke-linecap="round"/>':''}
   ${mEye(64,94,9,-1,'#FDBA74')}${mEye(96,94,9,1,'#FDBA74')}
   <path d="M56 116 L104 116 L98 132 L62 132 Z" fill="#7C2D12" ${SW}/><path d="M62 128 Q80 120 98 128 L96 131 L64 131 Z" fill="#F97316"/><path d="M60 116 L65 124 L70 116 L75 124 L80 116 L85 124 L90 116 L95 124 L100 116" fill="#E7E5E4" stroke="#2A2340" stroke-width="1.5"/>
   ${b?`<path d="M50 30 L54 14 L62 24 L70 10 L80 22 L90 10 L98 24 L106 14 L110 30" fill="#78716C" ${SW}/>`:''}`],
 science:[
  (g,b)=>`${Array.from({length:14},(_,i)=>{const a=Math.PI*2*i/14,r1=b?40:34,r2=r1+(b?12:9),x1=80+r1*Math.cos(a),y1=100+r1*Math.sin(a)*.9,x2=80+r2*Math.cos(a),y2=100+r2*Math.sin(a)*.9;return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#2A2340" stroke-width="3" stroke-linecap="round"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="3.2" fill="#FDE047" stroke="#2A2340" stroke-width="1.5"/>`}).join('')}
   <ellipse cx="80" cy="100" rx="${b?42:36}" ry="${b?38:32}" fill="url(#${g})" ${SW}/>
   <circle cx="${b?58:62}" cy="${b?118:114}" r="5" fill="${mix('#65A30D','#ffffff',.3)}" opacity=".8"/><circle cx="${b?104:98}" cy="${b?116:112}" r="7" fill="${mix('#65A30D','#ffffff',.3)}" opacity=".8"/><circle cx="96" cy="78" r="4" fill="${mix('#65A30D','#ffffff',.3)}" opacity=".8"/>
   ${b?mEye(67,94,10,-1)+mEye(93,94,10,1)+mMouth(80,112,30,10,4,1):mEye(80,96,13,0)+mMouth(80,118,22,7,2)}`,
  (g,b)=>`<path d="M58 84 Q20 40 12 70 Q20 92 60 96 Z" fill="#BAE6FD" opacity=".75" ${SW}/><path d="M102 84 Q140 40 148 70 Q140 92 100 96 Z" fill="#BAE6FD" opacity=".75" ${SW}/>
   ${[[-1,0],[-1,1],[-1,2],[1,0],[1,1],[1,2]].map(([d,k])=>`<path d="M${80+d*24} ${108+k*8} L${80+d*(40+k*4)} ${118+k*10} L${80+d*(46+k*2)} 146" fill="none" stroke="#2A2340" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
   <ellipse cx="80" cy="112" rx="${b?34:30}" ry="${b?28:24}" fill="url(#${g})" ${SW}/>
   ${b?`<path d="M80 86 L80 140 M58 100 Q80 108 102 100 M56 118 Q80 126 104 118" stroke="#2A2340" stroke-width="2.5" fill="none" opacity=".6"/>`:`<path d="M54 106 H106 M54 118 H106" stroke="#2A2340" stroke-width="2.5" opacity=".35"/>`}
   <circle cx="80" cy="70" r="22" fill="url(#${g})" ${SW}/>
   <path d="M70 52 Q60 30 52 26 M90 52 Q100 30 108 26" fill="none" stroke="#2A2340" stroke-width="3" stroke-linecap="round"/><circle cx="52" cy="26" r="4" fill="#F472B6" stroke="#2A2340" stroke-width="2"/><circle cx="108" cy="26" r="4" fill="#F472B6" stroke="#2A2340" stroke-width="2"/>
   ${b?`<path d="M74 52 Q80 22 92 30 Q84 38 86 52 Z" fill="#F3E6C8" ${SW}/>`:`<path d="M80 80 L80 104" stroke="#2A2340" stroke-width="3" stroke-linecap="round"/>`}
   ${mEye(70,66,9,-1,'#FCA5A5')}${mEye(90,66,9,1,'#FCA5A5')}${b?mMouth(80,80,20,7,4):''}`,
  (g,b)=>`<path d="M58 146 L64 126 L96 126 L102 146 Z" fill="#B45309" ${SW}/><rect x="56" y="120" width="48" height="10" rx="3" fill="#D97706" ${SW}/>
   <path d="M80 122 Q74 100 80 80" fill="none" stroke="#15803D" stroke-width="7" stroke-linecap="round"/>
   <path d="M78 110 Q52 100 46 112 Q60 120 78 114 Z M82 102 Q108 92 114 104 Q100 112 82 106 Z" fill="#4ADE80" ${SW}/>
   ${b?`<path d="M82 100 Q120 70 126 54" fill="none" stroke="#15803D" stroke-width="5" stroke-linecap="round"/><g transform="translate(126 48) rotate(20)"><path d="M-14 0 Q0 -16 14 0 Z" fill="url(#${g})" ${SW}/><path d="M-14 0 Q0 14 14 0 Z" fill="url(#${g})" ${SW}/><path d="M-10 -2 L-7 2 L-4 -2 L-1 2 L2 -2 L5 2 L8 -2" stroke="#fff" stroke-width="1.5" fill="none"/></g>`:''}
   <g transform="translate(80 58)"><path d="M-40 4 Q-30 -40 0 -40 Q30 -40 40 4 Z" fill="url(#${g})" ${SW}/><path d="M-40 4 Q-28 38 0 38 Q28 38 40 4 Z" fill="${mix(b?'#15803D':'#22C55E','#000000',.2)}" ${SW}/>
    <path d="M-36 4 L-30 -6 L-24 4 L-18 -6 L-12 4 L-6 -6 L0 4 L6 -6 L12 4 L18 -6 L24 4 L30 -6 L36 4" fill="#fff" stroke="#2A2340" stroke-width="1.5"/><path d="M-30 6 L-24 14 L-18 6 L-12 14 L-6 6 L0 14 L6 6 L12 14 L18 6 L24 14 L30 6" fill="#fff" stroke="#2A2340" stroke-width="1.5"/>
    <ellipse cx="0" cy="10" rx="12" ry="5" fill="#F472B6"/>${b?'<path d="M-40 4 L-50 -4 M40 4 L50 -4 M-30 -30 L-38 -40 M30 -30 L38 -40" stroke="#2A2340" stroke-width="3" stroke-linecap="round"/>':''}</g>
   ${mEye(66,34,8,-1,b?'#FDE047':'')}${mEye(94,34,8,1,b?'#FDE047':'')}`,
  (g,b)=>`${b?`<path d="M64 112 Q86 120 72 132 Q92 136 78 150 Q70 140 60 146 Q72 130 56 126 Q70 122 64 112 Z" fill="#64748B" ${SW}/>`:[0,1,2,3].map(k=>`<path d="M${58+k*14} 116 L${54+k*14} 134" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>`).join('')}
   ${bolt(b?44:50,b?128:126,b?1.4:1.1)}${b?bolt(118,124,1.3):''}
   <path d="M30 100 Q14 98 16 82 Q18 66 36 68 Q36 44 60 44 Q72 26 94 34 Q112 28 120 48 Q142 48 142 70 Q146 92 126 100 Z" fill="url(#${g})" ${SW}/>
   ${mEye(66,72,10,-1,b?'#FDE047':'')}${mEye(98,72,10,1,b?'#FDE047':'')}${mMouth(82,88,b?38:28,10,b?6:4)}
   ${b?'<path d="M38 60 Q30 40 46 34" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>':''}`,
  (g,b)=>`${b?`<circle cx="80" cy="84" r="80" fill="#A78BFA" opacity=".15"/>${[[14,20],[146,30],[20,120],[150,110],[40,8]].map(([x,y])=>`<path d="M${x} ${y-6} L${x+2} ${y-2} L${x+6} ${y} L${x+2} ${y+2} L${x} ${y+6} L${x-2} ${y+2} L${x-6} ${y} L${x-2} ${y-2} Z" fill="#FDE047"/>`).join('')}`:''}
   <ellipse cx="80" cy="96" rx="${b?74:66}" ry="${b?16:14}" fill="none" stroke="#2A2340" stroke-width="7"/><ellipse cx="80" cy="96" rx="${b?74:66}" ry="${b?16:14}" fill="none" stroke="#FDE68A" stroke-width="4"/>
   <circle cx="80" cy="92" r="${b?44:40}" fill="url(#${g})" ${SW}/>
   <path d="M${b?40:44} 84 Q80 70 ${b?120:116} 84" stroke="${mix('#F97316','#000000',.2)}" stroke-width="6" fill="none" opacity=".5"/><circle cx="104" cy="112" r="6" fill="${mix('#F97316','#000000',.25)}" opacity=".6"/><circle cx="58" cy="110" r="4" fill="${mix('#F97316','#000000',.25)}" opacity=".6"/>
   <path d="M${b?6:14} 96 Q80 120 ${b?154:146} 96" fill="none" stroke="#2A2340" stroke-width="7"/><path d="M${b?6:14} 96 Q80 120 ${b?154:146} 96" fill="none" stroke="#FDE68A" stroke-width="4"/>
   ${mEye(66,86,9,-1,'#FDE047')}${mEye(94,86,9,1,'#FDE047')}${mMouth(80,100,30,10,b?6:4)}
   ${b?`<path d="M58 52 L62 34 L71 44 L80 28 L89 44 L98 34 L102 52 Z" fill="#F5C542" ${SW}/><circle cx="80" cy="42" r="3" fill="#60A5FA"/>`:''}`]};
const BODY_COL={maths:['#A78BFA','#8B5CF6','#C084FC','#7C3AED','#94A3B8','#64748B','#A78BFA','#7C3AED','#8B5CF6','#6D28D9'],
 dictee:['#2DD4BF','#14B8A6','#5EEAD4','#0D9488','#F59E0B','#EA580C','#0F766E','#115E59','#0D9488','#134E4A'],
 geo:['#EF4444','#9333EA','#22C55E','#15803D','#A8A29E','#78716C','#8B5CF6','#0D9488','#78716C','#57534E'],
 science:['#A3E635','#65A30D','#38BDF8','#0369A1','#22C55E','#15803D','#CBD5E1','#64748B','#F97316','#C2410C']};
function monsterSVG(L,cat,lang){cat=monCat(cat,lang);if(newLook()){const nl=NL.monster(L,cat,lang);if(nl)return nl}cat=BEAST[cat]?cat:'maths';const M=window.MON2,id='mg'+(++monUid),src=monSrc(L),more=src.more;
 if(src.g!=null){const r=M.draw(cat,10+src.g,id);
  if(r){let body=r.body,defs=rg(id,r.col);
   if(cat==='dictee'&&lang){const l=dlc(lang),[x,y,z]=r.hat;
    defs+=`<filter id="${id}h" color-interpolation-filters="sRGB"><feColorMatrix type="hueRotate" values="${DHUE[l]}"/></filter>`;
    body=`<g filter="url(#${id}h)">${body}</g><g transform="translate(${x} ${y}) scale(${z}) rotate(-8)">${HATS[l]}</g>`}
   return `<svg viewBox="-6 -14 172 172" class="mon"${more>0?` style="filter:hue-rotate(${more*35}deg)"`:''} aria-hidden="true"><defs>${defs}</defs>
 <ellipse cx="80" cy="150" rx="${r.shadow||52}" ry="6" fill="rgba(0,0,0,.18)"/><g class="mb">${body}</g></svg>`}}
 const k=src.h!=null?src.h:9,stage=Math.floor(k/2),big=k%2===1;
 const hue=more>0?` style="filter:hue-rotate(${more*35}deg)"`:'';
 let body=BEAST[cat][stage](id,big),defs=rg(id,BODY_COL[cat][k]);
 // a dictation monster of a given language: its own colours (an SVG filter, which Safari applies to SVG groups) and its hat
 if(cat==='dictee'&&lang){const l=dlc(lang),[x,y,z]=DHAT[stage][big?1:0];
  defs+=`<filter id="${id}h" color-interpolation-filters="sRGB"><feColorMatrix type="hueRotate" values="${DHUE[l]}"/></filter>`;
  body=`<g filter="url(#${id}h)">${body}</g><g transform="translate(${x} ${y}) scale(${z}) rotate(-8)">${HATS[l]}</g>`}
 return `<svg viewBox="-6 -14 172 172" class="mon"${hue} aria-hidden="true"><defs>${defs}</defs>
 <ellipse cx="80" cy="150" rx="${46+stage*4}" ry="6" fill="rgba(0,0,0,.18)"/><g class="mb">${body}</g></svg>`}
