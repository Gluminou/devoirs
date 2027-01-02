/* ---------- v4: what she unlocks, monster after monster ---------- */
/* One reward for each monster beaten in a category (in Lecture the three languages add up), of 10 kinds:
   A an accessory, C shoes (chaussures), R a dress (robe), F a familiar, G that familiar grows up, T a theme, S a sticker,
   D an album décor, M the mini-game or its next levels, E a battle effect. The number is the index in the category's list.
   O, an accessory turned to gold (or), only exists in the old ladders below, for the migrations (JEU-66).
   Written with Glums in the Excel file « Déblocages niveau par niveau »; familiars and themes are the rarest. */
// Accessories she had before this ladder (devoirs.keep.<cat>) and that the ladder had not given her yet are taken out of
// her ladder for that category, so that every victory still brings something new.
const keepOf=cat=>Math.min(6,Math.max(0,Math.floor(+store.get('devoirs.keep.'+cat,0)||0)));
// Since 4.2 her ladder is LADDER exactly (got and keep emptied, Glums' choice). The mechanism stays for a future change:
// devoirs.got.<cat> = what she had won when the ladder last changed, in order;
// her ladder is that, then the rest of LADDER, less the accessories she already had before 4.0.
// PAR-32 (Glums 22/12, FTUE redesign for new customers): the first accessory of a subject is one that shows on the
// character (a hat, a cape, a coat) rather than a small thing at the neck. Only for a profile made by the first launch
// (devoirs.ftue.place, never Chloé's): accessory 0 and that one swap places in the ladder, nothing is drawn anew.
// Applied to the base only, so that pinned entries (devoirs.got) are never swapped twice.
// JEU-63: every profile has it now, it is part of LADDER63; firstSwap only serves the ladders before it.
const FIRST_ITEM={maths:1,geo:2,science:3,lecture:2,histoire:3,orthographe:3,grammaire:2};
function firstSwap(cat,base){const f=FIRST_ITEM[cat],x=store.get('devoirs.ftue',null);if(!f||!x||!x.place)return base;
 const a='A0',b='A'+f;return base.map(e=>e===a?b:e===b?a:e)}
// base: an older ladder, for the migrations only (the swap of PAR-32 belongs to those; the ladder of JEU-63 has it built in)
function ladderOf(cat,base){base=base?firstSwap(cat,base):ladderBase(cat);const k=keepOf(cat),got=arrOf('devoirs.got.'+cat).filter(e=>typeof e==='string'),bon=[...fxBonus(cat),...plusOf(cat)];
 return [...got,...base.filter(e=>!got.includes(e)&&!bon.includes(e)&&!(e[0]==='A'&&+e.slice(1)<k)),...(TAILS[cat]||[]).filter(e=>!got.includes(e))]}
// JEU-148: devoirs.plus.<cat> = the presents a child had one row ahead when the monster began to give its own row (migration 17)
function plusOf(cat){return arrOf('devoirs.plus.'+cat).filter(e=>typeof e==='string')}
// TEC-66: a stored list that is not a list (a damaged copy put back) reads as empty instead of stopping the app
function arrOf(k){const x=store.get(k,null);return Array.isArray(x)?x:[]}
/* JEU-148: a present that needs another one (Glums 26/12, « elle reçoit d'abord le mini-jeu »): a child placed further may beat
   the monster that gives the next levels of a game, or makes a familiar grow, before the one that gives the game or the familiar.
   The two rows swap their presents: the missing one comes now, the other one with the monster she skipped.
   rowLadder(cat,row) = her ladder once that is done; rowWin keeps it, right before the row is won. */
function rowLadder(cat,row){const L=ladderOf(cat),e=L[row-1],k=e&&e[0];if(k!=='G'&&k!=='M')return L;const won=rowsWon(cat);if(won.includes(row))return L;
 const own=new Set([...won.map(r=>L[r-1]),...plusOf(cat)]),need=k==='G'?'F'+e.slice(1):L.filter(x=>x[0]==='M'&&!own.has(x)).sort((a,b)=>a.slice(1)-b.slice(1))[0];
 if(need===e||own.has(need))return L;const i=L.indexOf(need);if(i<0)return L;const N=L.slice();N[row-1]=need;N[i]=e;return N}
function rowWin(cat,row){const L=ladderOf(cat),N=rowLadder(cat,row);let n=N.length;if(N===L)return;while(n&&N[n-1]===L[n-1])n--;
 store.set('devoirs.got.'+cat,N.slice(0,Math.max(n,(store.get('devoirs.got.'+cat,null)||[]).length)))}
// 4.80: Lecture in three languages can reach 53 victories (35 + 10 + 8 levels): 5 more stickers after the 48 (Glums' card)
// CON-32 (22/12): 20 English levels (Year 2 added), so 63 victories: 10 more stickers
const LECT_TAIL=Array.from({length:15},(_,j)=>'S'+(13+j));
// 4.111 (backlog CON-18, Glums 21/12): the maths have 52 levels (4 CP levels added), so 4 stickers more after the 48
const MATHS_TAIL=['S13','S14','S15','S16'],TAILS={lecture:LECT_TAIL,maths:MATHS_TAIL};
function ladder29Of(cat){const k=keepOf(cat);if(!k)return LADDER29;const had=LADDER29.slice(0,k);return LADDER29.filter(e=>!(e[0]==='A'&&+e.slice(1)<k&&!had.includes(e)))}
// 4.42 (Glums 2026-12-20): 3rd and 4th shoes and dresses (C2, C3, R2, R3) replaced by 4 more accessories A7-A10, so that each
// body place has about as many choices as the dresses; ROBES and SHOES keep their 4 entries (art files are named by index)
// 4.99 (Glums, backlog JEU-03): the first theme comes at the 3rd victory (it was the 7th); the familiar stays at the 5th.
// Since 4.139 (JEU-63) LADDER is history: it serves the migrations, the bonus of the languages (LADDER_BON) and the number
// of monsters. The ladder of the subjects is ladder63, below.
const LADDER=['A0','A1','T0','C0','F0','S0','A2','S1','D0','R0','A3','S2','C1','A4','S3','R1','G0','D1','S4','A5','A7','S5','F1','O0','S6','A8','A6','O1','A9','S7','T1','D2','O2','G1','S8','O3','F2','A10','S9','O4','G2','O5','T2','S10','O6','S11','S12','D3'];
// 4.107 (Glums' card, backlog JEU-10): a subject that has a mini-game gives it at the 12th victory, in place of a sticker
// (S2: that subject has 12 stickers to win, not 13; one she has already won stays hers). The other subjects keep
// their sticker until their game exists: add the game to MINI (its code in 24-mini-jeux.js).
const MINI={
 maths:{id:'bouboules',icon:'🔢',name:()=>tt('Les Bouboules'),play:c=>miniBouboules(c)}, // JEU-160 (28/12), in place of « Attrape les nombres »
 lecture:{id:'memory',icon:'🃏',name:()=>tt('Mémory des mots'),play:c=>miniMemory(c)},
 // 4.121 (backlog JEU-27, JEU-31): Dictée (Glums' card: Mots mêlés, the numbers in letters), Science, Geography
 dictee:{id:'motsmeles',icon:'🔠',name:()=>tt('Mots mêlés'),play:c=>miniMotsMeles(c)},
 science:{id:'glouton',icon:'🌱',name:()=>tt('Le Glouton'),play:c=>miniGlouton(c)}, // JEU-161 (28/12), in place of « Vivant ou pas ? »
 geo:{id:'tchac',icon:'🥥',name:()=>tt('Tchac !'),play:c=>miniTchac(c)}, // JEU-166 (28/12), in place of « Drapeaux éclair »
 orthographe:{id:'tour',icon:'⭐',name:()=>tt('La Tour des monstres'),play:c=>miniTour(c)}, // JEU-167 (28/12), in place of « La catapulte à peinture »
 histoire:{id:'chateaux',icon:'🏰',name:()=>tt('La Catapulte'),play:c=>miniCatapulte(c)}}; // JEU-211 (2/1/2027), planned since JEU-59
const MINI_CATS=Object.keys(MINI),miniThen=cat=>cat!=='histoire'&&MINI_CATS.includes(cat); // miniThen: for the ladders before JEU-63, when Histoire had no game (migration 19 gives it)
// 4.122 (Glums' card, backlog JEU-32): a game has levels 0 to 10, opened by tranches of the ladder. M0 (12th victory)
// opens levels 0 to 3, M1 (24th) up to 5, M2 (33rd) up to 7, M3 (40th) up to 9, M4 (45th) the 10th; they take the
// place of 4 of the 7 gold objects (O0, O2, O4, O6) in the subjects that have a game.
const LADDER_M10=LADDER.map(e=>e==='S2'?'M0':e),MINI_SWAP={O0:'M1',O2:'M2',O4:'M3',O6:'M4'};
const LADDER_M=LADDER_M10.map(e=>MINI_SWAP[e]||e),MINI_CAPS=[3,5,7,9,10];
// 4.13x (Glums' choice 22/12, backlog JEU-53): the gold objects still in the ladder become battle effects (E, drawn in
// 30-effets-de-combat.js): in a subject with a game O1, O3, O5 give E0, E1, E2; elsewhere O0..O6 give E0..E6. Gold
// objects she has already won stay hers (migration 13 pins them), and the effects of the levels she has already passed
// are given at once (devoirs.fxbonus.<cat>), so they are taken out of the rest of her ladder.
const FX_SWAP_M={O1:'E0',O3:'E1',O5:'E2'},LADDER_E=LADDER.map(e=>e[0]==='O'?'E'+e.slice(1):e),LADDER_ME=LADDER_M.map(e=>FX_SWAP_M[e]||e);
// JEU-59 (Excel « Déblocages », 22/12): the subjects whose game came after the battle effects (Histoire, Orthographe,
// Grammaire) get it at the 12th, 24th, 33rd, 40th and 45th victories in place of S2, E0, E2, E4 and E6; E1, E3 and E5 stay
// at the 28th, 36th and 42nd, without being renumbered (migration 14 pins what was already won).
const MINI_LATE=['histoire','orthographe','grammaire'],LATE_SWAP={S2:'M0',E0:'M1',E2:'M2',E4:'M3',E6:'M4'},LADDER_LE=LADDER_E.map(e=>LATE_SWAP[e]||e);
// CON-73: the bonus of the languages gives the presents of the old dictation, without its game (Orthographe has its own)
const LADDER_BON=LADDER_ME.filter(e=>e[0]!=='M');
const ladderBase60Or=cat=>cat==='dictee'&&orthFused()?LADDER_BON:miniThen(cat)?(MINI_LATE.includes(cat)?LADDER_LE:LADDER_ME):LADDER_E, // the ladder before JEU-60 (migration 15)
 ladderBase60=cat=>miniEarly(cat,ladderBase60Or(cat)), // from JEU-60 to JEU-63 (migration 16)
 ladderBase=cat=>cat==='dictee'?ladderBase60(cat):ladder63(cat),ladderBaseOr=cat=>miniThen(cat)&&!MINI_LATE.includes(cat)?LADDER_M:LADDER; // Or = the ladder before migration 13
// JEU-60 (Glums 22/12 16:56, « prévoir l'unlock des premiers niveaux du mini jeu plus tôt »): a subject's game (levels 0
// to 3) comes at the 8th victory, in place of sticker S1, which goes to the 12th, so that every subject reaches it within
// its CP (Géographie has 10 CP monsters). The other levels keep their victories: one ladder for all subjects.
function miniEarly(cat,b){if(!miniThen(cat))return b;b=b.slice();const i=b.indexOf('M0');if(i>7){const x=b[7];b[7]=b[i];b[i]=x}return b}
// JEU-63 (Glums' own table, 23/12): the same order of kinds for every subject. The first familiar of a new child comes out of
// the egg of the first launch, so a subject gives its own at the 14th victory only (Glums: a familiar stays rare). Victories 1 to 35
// are his table, except the 32nd: he wrote « familier qui grandit », but the subject's only familiar has grown at the 21st,
// so it brings a second one (Claude's proposal, told to him). 36 to 48 were empty in his table: the remaining presents.
// Each kind gives its presents in the order they always had, the first accessory being the visible one (FIRST_ITEM, PAR-32).
// Two accessories in a row are never for the same place on the body. Excel « Déblocages », sheet « Déblocages ».
const TYPES63='A S S D R M A C S T A E M F S D R A T C G S A M S A S T E S A F S D A S A M G S E A F M S A G D'.split(' ');
function ladder63(cat){const f='A'+(FIRST_ITEM[cat]||0),game=MINI_CATS.includes(cat),late=MINI_LATE.includes(cat),seq=(k,l)=>l.map(j=>k+j),
  P={A:seq('A',[0,1,2,3,4,5,7,8,6,9,10]).map(e=>e==='A0'?f:e===f?'A0':e),S:seq('S',[0,1,3,4,5,6,7,8,9,10,11,12]),C:seq('C',[0,1]),R:seq('R',[0,1]),D:seq('D',[0,1,2,3]),
   F:seq('F',[0,1,2]),G:seq('G',[0,1,2]),T:seq('T',[0,1,2]),E:late?['E1','E3','E5']:['E0','E1','E2'],
   // a subject whose game does not exist yet keeps, in its place, what the game replaced (LATE_SWAP): a sticker and 4 effects
   M:game?seq('M',[0,1,2,3,4]):['S2','E0','E2','E4','E6']};
 return TYPES63.map(k=>P[k].shift())}
// the ladder of 4.0.0 to 4.0.3, for the migrations
const LADDER29=['A0','A1','C0','A2','F0','R0','A3','C1','A4','T0','R1','G0','A5','C2','F1','O0','R2','O1','C3','T1','O2','G1','O3','F2','R3','O4','G2','O5','T2'];
const RARITY={A:1,C:1,R:1,O:1,S:1,D:2,E:2,G:2,F:3,T:3,M:3};
// What her victories in a category brought (v: what its first v rows give). Accessories won before this ladder (devoirs.keep.<cat>) stay hers.
function gearState(cat,v){const all=ladderOf(cat),won=v==null?rowsWon(cat):null,L=won?[...won.map(r=>all[r-1]).filter(Boolean),...plusOf(cat)]:all.slice(0,Math.max(0,v));v=won?won.length:v;const has=k=>L.filter(x=>x[0]===k).map(x=>+x.slice(1));
 const acc=has('A'),keep=Math.min(6,Math.max(0,Math.floor(+store.get('devoirs.keep.'+cat,0)||0)));for(let i=0;i<keep;i++)if(!acc.includes(i))acc.push(i);
 return{v,acc,shoes:has('C'),robes:has('R'),pets:has('F'),grown:has('G'),themes:has('T'),stickers:has('S'),decors:has('D'),minis:has('M'),fx:[...new Set([...has('E'),...fxBonus(cat).map(e=>+e.slice(1))])]}}
const gearCount=cat=>gearState(cat).acc.length;

/* Shoes: drawn over her feet (feet at x 52 and 68, soles at y 152). */
const SHOES={
 maths:[[/*i18n*/'les bottines pointues',{k:'pointy',c:'#6D28D9',deco:'star',c2:'#FDE047'}],[/*i18n*/'les chaussons étoilés',{k:'flat',c:'#A78BFA',deco:'star',c2:'#FDE047'}],
  [/*i18n*/'les bottes de lune',{k:'boot',c:'#C7D2FE',c2:'#818CF8',deco:'moon',h:135}],[/*i18n*/'les souliers magiques',{k:'pointy',c:'#F472B6',deco:'sparkle',c2:'#FDE047'}]],
 dictee:[[/*i18n*/'les baskets de reporter',{k:'sneaker',c:'#E5484D'}],[/*i18n*/'les chaussures à claquettes',{k:'flat',c:'#1F2937',deco:'tap'}],
  [/*i18n*/'les bottes de pluie',{k:'boot',c:'#F2C230',h:135,deco:'drop'}],[/*i18n*/'les baskets lumineuses',{k:'sneaker',c:'#3D8BF2',deco:'light'}]],
 geo:[[/*i18n*/'les chaussures de marche',{k:'boot',c:'#8B5A2B',c2:'#D9B97E',h:140,deco:'lace'}],[/*i18n*/'les sandales du désert',{k:'sandal',c:'#C9A66B',c2:'#8B5A2B'}],
  [/*i18n*/'les palmes',{k:'flipper',c:'#22C3E6'}],[/*i18n*/'les bottes de neige',{k:'boot',c:'#60A5FA',h:135,deco:'fur'}]],
 science:[[/*i18n*/'les baskets de labo',{k:'sneaker',c:'#FFFFFF',c2:'#0E9F8E',lace:'#0E9F8E'}],[/*i18n*/'les bottes de jardin',{k:'boot',c:'#3CB97A',h:137,deco:'leaf'}],
  [/*i18n*/'les baskets à ressorts',{k:'sneaker',c:'#F97316',deco:'spring'}],[/*i18n*/'les bottes lunaires',{k:'boot',c:'#E5E7EB',c2:'#9CA3AF',h:135,deco:'stripe'}]],
 lecture:[[/*i18n*/'les pantoufles douillettes',{k:'flat',c:'#F9A8D4',deco:'fur'}],[/*i18n*/'les bottes de sept lieues',{k:'boot',c:'#7C2D12',c2:'#FDE047',h:135,deco:'lace'}]],
 // Histoire (backlog CON-09)
 histoire:[[/*i18n*/'les sandales romaines',{k:'sandal',c:'#B45309'}],[/*i18n*/'les bottes de chevalier',{k:'boot',c:'#6B7280',c2:'#D1D5DB',h:135,deco:'stripe'}]],
 orthographe:[[/*i18n*/'les chaussons à plumes',{k:'flat',c:'#C4B5FD',deco:'fur'}],[/*i18n*/'les bottines d\'écrivain',{k:'boot',c:'#4C1D95',c2:'#C4B5FD',h:135,deco:'lace'}]],
 grammaire:[[/*i18n*/'les chaussures à empreintes',{k:'flat',c:'#0F766E',deco:'lace'}],[/*i18n*/'les bottes d\'inspecteur',{k:'boot',c:'#78350F',c2:'#14B8A6',h:135,deco:'stripe'}]]};
const tinyStar=(x,y,r,c)=>`<path d="M${x} ${y-r}l${r*.3} ${r*.62} ${r*.68}.1-${r*.5} ${r*.47}.12 ${r*.68}-${r*.6}-${r*.33}-${r*.6}.33.12-${r*.68}-${r*.5}-${r*.47}.68-.1Z" fill="${c}"/>`;
function shoeSVG(s,skin){const S='stroke="#2A2340" stroke-width="1.4" stroke-linejoin="round"';
 return [52,68].map(x=>{let d='';const h=s.h||136;
  if(s.k==='boot')d=`<path d="M${x-5} ${h} H${x+5} V146 Q${x+9} 146 ${x+9} 149.5 Q${x+9} 152.5 ${x+4} 152.5 H${x-6} Q${x-9} 152.5 ${x-9} 149.5 Q${x-9} 146.5 ${x-5} 145.5 Z" fill="${s.c}" ${S}/>${s.c2?`<rect x="${x-5}" y="${h}" width="10" height="3" fill="${s.c2}"/>`:''}`;
  else if(s.k==='sneaker')d=`<path d="M${x-8} 150 Q${x-9} 142.5 ${x-3} 142.5 L${x+2} 142.5 Q${x+9} 144.5 ${x+9} 150 Z" fill="${s.c}" ${S}/><rect x="${x-9.5}" y="149" width="19" height="3.6" rx="1.8" fill="${s.c2||'#fff'}" ${S}/><path d="M${x-3} 145.2h3.5M${x-2} 147.2h3.5" stroke="${s.lace||'#fff'}" stroke-width="1.3" stroke-linecap="round"/>`;
  else if(s.k==='flat')d=`<ellipse cx="${x}" cy="148.5" rx="8.5" ry="4.6" fill="${s.c}" ${S}/>`;
  else if(s.k==='pointy')d=`<path d="M${x-7} 151.5 Q${x-8.5} 143 ${x} 143 Q${x+5} 143 ${x+7} 147 Q${x+11} 147 ${x+13} 144 Q${x+12} 151.5 ${x+4} 151.5 Z" fill="${s.c}" ${S}/>`;
  else if(s.k==='sandal')d=`<ellipse cx="${x}" cy="148" rx="7.5" ry="4" fill="${skin}"/><ellipse cx="${x}" cy="151" rx="9" ry="2.4" fill="${s.c}" ${S}/><path d="M${x-6} 150 Q${x} 142 ${x+6} 150M${x} 145.5V150" stroke="${s.c2}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  else if(s.k==='flipper')d=`<path d="M${x-5} 144 H${x+5} L${x+13} 153 Q${x} 157 ${x-13} 153 Z" fill="${s.c}" ${S}/><path d="M${x-4} 152 L${x-6} 155M${x} 152.5V156M${x+4} 152L${x+6} 155" stroke="#0E7490" stroke-width="1.2"/>`;
  const o=s.deco;let e='';
  if(o==='star')e=tinyStar(x+1,147.5,3,s.c2||'#FDE047');
  else if(o==='sparkle')e=tinyStar(x-2,146.5,2.2,s.c2)+tinyStar(x+5,148.5,1.6,'#fff');
  else if(o==='moon')e=`<path d="M${x+1} ${h+5} a3.4 3.4 0 1 0 2.6 6 a2.6 2.6 0 1 1 -2.6 -6Z" fill="#FDE68A"/>`;
  else if(o==='tap')e=`<rect x="${x-8}" y="152.4" width="5" height="1.6" fill="#C0C7D1"/><rect x="${x+3}" y="152.4" width="5" height="1.6" fill="#C0C7D1"/><path d="M${x-6} 145.5 Q${x} 143.5 ${x+6} 145.5" stroke="#fff" stroke-width="1" fill="none"/>`;
  else if(o==='drop')e=`<path d="M${x} ${h+5} q-2.2 3.4 0 4.6 q2.2-1.2 0-4.6Z" fill="#3D8BF2"/>`;
  else if(o==='light')e=`<g class="blink">${['#F472B6','#FDE047','#34D399'].map((c,j)=>`<circle cx="${x-5+j*5}" cy="150.8" r="1.2" fill="${c}"/>`).join('')}</g>`;
  else if(o==='lace')e=`<path d="M${x-3} ${h+4}h6M${x-3} ${h+7}h6M${x-3} ${h+10}h6" stroke="#F3E2B8" stroke-width="1.2"/>`;
  else if(o==='fur')e=`<ellipse cx="${x}" cy="${h}" rx="7.5" ry="3.2" fill="#fff" stroke="#2A2340" stroke-width="1.2"/>`;
  else if(o==='leaf')e=`<path d="M${x+1} ${h+6} q5-4 6 1 q-5 3-6-1Z" fill="#A7F3D0" stroke="#166534" stroke-width=".8"/>`;
  else if(o==='spring')e=`<path d="M${x-5} 153 l2 2.4 2-2.4 2 2.4 2-2.4 2 2.4" stroke="#9CA3AF" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`;
  else if(o==='stripe')e=`<rect x="${x-5}" y="${h+6}" width="10" height="2.4" fill="${s.c2}"/><rect x="${x-9}" y="150.6" width="18" height="2" fill="${s.c2}"/>`;
  return d+e}).join('')}

/* Dresses: drawn in place of her outfit, longer and flared. */
const ROBES={
 maths:[[/*i18n*/'la robe étoilée',{c:'#7C3AED',t:'#FDE047',deco:'star',dc:'#FDE047'}],[/*i18n*/'la robe clair de lune',{c:'#1E3A8A',t:'#C7D2FE',deco:'moon',dc:'#FDE68A'}],
  [/*i18n*/'la robe des comètes',{c:'#0F766E',t:'#FDE047',deco:'comet',dc:'#FDE68A'}],[/*i18n*/'la robe de grande magicienne',{c:'#581C87',t:'#F5C542',deco:'star',dc:'#F5C542',belt:'#F5C542'}]],
 dictee:[[/*i18n*/'la robe trench de reporter',{c:'#C8A165',t:'#8B6A3A',deco:'buttons',belt:'#6B4F2A'}],[/*i18n*/'la robe à notes de musique',{c:'#F06A9E',t:'#FFFFFF',deco:'note',dc:'#FFFFFF'}],
  [/*i18n*/'la robe papier journal',{c:'#F4F1EA',t:'#1A1A1A',deco:'news',dc:'#6B7280'}],[/*i18n*/"la robe micro d'or",{c:'#B91C1C',t:'#F5C542',deco:'mic',dc:'#F5C542'}]],
 geo:[[/*i18n*/'la robe safari',{c:'#C9A66B',t:'#7A5A32',deco:'pockets',belt:'#7A5A32'}],[/*i18n*/'la robe de la jungle',{c:'#2E9E62',t:'#14532D',deco:'leaf',dc:'#86EFAC'}],
  [/*i18n*/'la robe des mers',{c:'#1E88C8',t:'#E0F2FE',deco:'wave',dc:'#E0F2FE'}],[/*i18n*/'la robe des neiges',{c:'#DBEAFE',t:'#FFFFFF',deco:'flake',dc:'#60A5FA',fur:1}]],
 science:[[/*i18n*/'la robe à molécules',{c:'#14B8A6',t:'#0F766E',deco:'molecule',dc:'#FFFFFF'}],[/*i18n*/'la robe fleurie du jardin',{c:'#FDE68A',t:'#6DB33F',deco:'flower',dc:'#F472B6'}],
  [/*i18n*/'la combinaison spatiale',{c:'#F3F4F6',t:'#9CA3AF',suit:1}],[/*i18n*/"la robe arc-en-ciel du prisme",{c:'#FFFFFF',t:'#7C3AED',deco:'rainbow'}]],
 lecture:[[/*i18n*/'la robe de conteuse',{c:'#7C3AED',t:'#FDE047',deco:'star',dc:'#FDE047'}],[/*i18n*/'la robe de princesse des contes',{c:'#F9A8D4',t:'#FDE047',deco:'flower',dc:'#FFFFFF',belt:'#FDE047'}]],
 histoire:[[/*i18n*/'la tunique romaine',{c:'#F5F5F4',t:'#B91C1C',deco:'leaf',dc:'#65A30D',belt:'#B45309'}],[/*i18n*/'la robe de châtelaine',{c:'#7F1D1D',t:'#FACC15',deco:'star',dc:'#FACC15',belt:'#FACC15'}]],
 orthographe:[[/*i18n*/'la robe encrier',{c:'#1E3A8A',t:'#93C5FD',deco:'star',dc:'#93C5FD'}],[/*i18n*/'la robe parchemin',{c:'#FEF3C7',t:'#7B4FD8',deco:'leaf',dc:'#7B4FD8',belt:'#7B4FD8'}]],
 grammaire:[[/*i18n*/'la robe à carreaux',{c:'#14B8A6',t:'#0F766E',deco:'star',dc:'#FDE047'}],[/*i18n*/'la robe d\'enquêtrice',{c:'#C2A878',t:'#0F766E',deco:'leaf',dc:'#0F766E',belt:'#78350F'}]]};
const RPTS=[[52,99],[68,103],[44,116],[60,113],[76,117],[51,126],[69,127],[38,129],[82,129]];
function robeSVG(r){const S='stroke="#2A2340" stroke-width="1.6" stroke-linejoin="round"';
 if(r.suit)return `<rect x="48" y="118" width="10" height="27" rx="3" fill="${r.c}" ${S}/><rect x="62" y="118" width="10" height="27" rx="3" fill="${r.c}" ${S}/>
  <path d="M44 88 Q60 84 76 88 L84 124 Q60 130 36 124 Z" fill="${r.c}" ${S}/><rect x="52" y="97" width="16" height="12" rx="2.5" fill="#D1D5DB" ${S}/>
  <circle cx="56" cy="101" r="1.6" fill="#E5484D"/><circle cx="60" cy="101" r="1.6" fill="#F2C230"/><circle cx="64" cy="101" r="1.6" fill="#3D8BF2"/><rect x="55" y="104.5" width="10" height="2" rx="1" fill="#9CA3AF"/>
  <circle cx="74" cy="96" r="3.6" fill="#1E40AF" stroke="#fff" stroke-width="1"/>${tinyStar(74,96,2,'#fff')}<rect x="36" y="114" width="48" height="4" fill="${r.t}"/>`;
 const dot=([x,y],k)=>{const c=r.dc;switch(r.deco){
  case 'star':return tinyStar(x,y,3.2,c);
  case 'moon':return k%2?`<circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>`:`<path d="M${x} ${y-3.5} a3.5 3.5 0 1 0 2.8 6 a2.8 2.8 0 1 1 -2.8 -6Z" fill="${c}"/>`;
  case 'comet':return `<path d="M${x-7} ${y+3} L${x} ${y}" stroke="${c}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>${tinyStar(x+1,y,2.6,c)}`;
  case 'note':return `<path d="M${x+1.5} ${y+2} V${y-5} l4 1.2" stroke="${c}" stroke-width="1.4" fill="none"/><ellipse cx="${x}" cy="${y+2.4}" rx="2" ry="1.5" fill="${c}"/>`;
  case 'news':return `<path d="M${x-6} ${y-1.5}h12M${x-6} ${y+1}h12M${x-6} ${y+3.5}h8" stroke="${c}" stroke-width="1"/>`;
  case 'mic':return k%3?tinyStar(x,y,2.2,c):`<rect x="${x-2}" y="${y-5}" width="4" height="6" rx="2" fill="${c}"/><path d="M${x-3} ${y} q3 3 6 0M${x} ${y+2.5}v2" stroke="${c}" stroke-width="1" fill="none"/>`;
  case 'leaf':return `<path d="M${x-4} ${y+2} Q${x-3} ${y-4} ${x+4} ${y-3} Q${x+3} ${y+3} ${x-4} ${y+2}Z" fill="${c}"/>`;
  case 'wave':return `<path d="M${x-6} ${y} q1.5-2.4 3 0 t3 0 t3 0 t3 0" stroke="${c}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  case 'flake':return `<path d="M${x} ${y-3.4}V${y+3.4}M${x-3} ${y-1.7}L${x+3} ${y+1.7}M${x-3} ${y+1.7}L${x+3} ${y-1.7}" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/>`;
  case 'molecule':return `<path d="M${x-3} ${y+2}L${x} ${y-2}L${x+3.5} ${y+1.5}" stroke="${c}" stroke-width="1"/><circle cx="${x-3}" cy="${y+2}" r="1.6" fill="${c}"/><circle cx="${x}" cy="${y-2}" r="1.9" fill="#FDE047"/><circle cx="${x+3.5}" cy="${y+1.5}" r="1.6" fill="${c}"/>`;
  case 'flower':return `<g fill="${c}">${[0,72,144,216,288].map(a=>`<circle cx="${(x+2.2*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(y+2.2*Math.sin(a*Math.PI/180)).toFixed(1)}" r="1.5"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="1.2" fill="#F2A900"/>`;
  default:return ''}};
 let deco='';
 if(r.deco==='rainbow')deco=['#E5484D','#F97316','#F2C230','#3CB97A','#3D8BF2','#8E6BE8'].map((c,j)=>`<path d="M${44-j*2.4} ${100+j*5.5} L${76+j*2.4} ${100+j*5.5} L${77+j*2.6} ${105+j*5.5} L${43-j*2.6} ${105+j*5.5}Z" fill="${c}"/>`).join('');
 else if(r.deco==='buttons')deco=`<path d="M60 88 V132" stroke="#8B6A3A" stroke-width="1.2"/>${[96,106,118].map(y=>`<circle cx="56" cy="${y}" r="1.6" fill="#6B4F2A"/><circle cx="64" cy="${y}" r="1.6" fill="#6B4F2A"/>`).join('')}<path d="M50 88 L56 96 L60 88 L64 96 L70 88" fill="${r.t}" ${S}/>`;
 else if(r.deco==='pockets')deco=`<rect x="42" y="112" width="11" height="9" rx="1.5" fill="${r.t}" opacity=".5" ${S}/><rect x="67" y="112" width="11" height="9" rx="1.5" fill="${r.t}" opacity=".5" ${S}/><path d="M50 88 L56 96 L60 88 L64 96 L70 88" fill="${r.t}" ${S}/>`;
 else deco=RPTS.map(dot).join('');
 return `<path d="M44 88 Q60 84 76 88 L90 133 Q60 141 30 133 Z" fill="${r.c}" ${S}/>${deco}
  <path d="M31.4 129.5 Q60 137.5 88.6 129.5 L90 133 Q60 141 30 133 Z" fill="${r.t}" ${S}/>${r.fur?'<path d="M30 133 Q60 143 90 133" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>':''}
  ${r.belt?`<path d="M41 106 Q60 110 79 106 L80 110 Q60 114 40 110 Z" fill="${r.belt}" ${S}/>`:''}`}

/* Familiars: 3 per category, one at a time follows her everywhere (devoirs.pet). Each grows up once (G in the ladder),
   to about a third of her height, against a quarter for the baby. Drawn around (0,0) = the middle of its feet. */
const PETS={
 maths:[{name:tt('Plume, le bébé dragon'),short:'Plume',grown:tt('Plume est devenu un grand dragon magicien')},{name:tt('Zéro, le chat noir de magicienne'),short:'Zéro',grown:tt('Zéro est devenu un grand chat sorcier')},{name:tt('Lumi, la luciole étoile'),short:'Lumi',grown:tt('Lumi brille comme une étoile filante')}],
 dictee:[{name:tt('Écho, le chaton aux grandes oreilles'),short:'Écho',grown:tt('Écho est devenu un chat super-héros')},{name:tt('Coco, le perroquet'),short:'Coco',grown:tt('Coco est devenu un perroquet reporter')},{name:tt('Bip, la petite chauve-souris'),short:'Bip',grown:tt('Bip est devenue une chauve-souris DJ')}],
 geo:[{name:tt('Filou, le bébé renard'),short:'Filou',grown:tt('Filou est devenu un grand renard aventurier')},{name:tt('Carapace, la tortue au dos en carte du monde'),short:'Carapace',grown:tt('Carapace est devenue une grande tortue exploratrice')},{name:tt('Pingo, le pingouin'),short:'Pingo',grown:tt('Pingo est devenu un pingouin des neiges')}],
 science:[{name:tt('Pixel, le petit caméléon'),short:'Pixel',grown:tt('Pixel est devenu un caméléon savant')},{name:tt("Bzz, l'abeille"),short:'Bzz',grown:tt('Bzz est devenue une abeille savante')},{name:tt('Comète, le lapin astronaute'),short:'Comète',grown:tt('Comète est devenu un lapin capitaine de fusée')}],
 lecture:[{name:tt('Pompon, le petit hibou'),short:'Pompon',grown:tt('Pompon est devenu un grand hibou savant')},{name:tt('Nounours, le petit ourson'),short:'Nounours',grown:tt('Nounours est devenu un grand ours conteur')},{name:tt('Lulu, la souris des livres'),short:'Lulu',grown:tt('Lulu est devenue une grande souris bibliothécaire')}],
 // Histoire (backlog CON-09): one familiar per theme (Préhistoire, Rome, château fort)
 histoire:[{name:tt('Frisou, le bébé mammouth'),short:'Frisou',grown:tt('Frisou est devenu un grand mammouth laineux')},{name:tt('Romu, le louveteau'),short:'Romu',grown:tt('Romu est devenu un grand loup romain')},{name:tt('Galop, le petit poney'),short:'Galop',grown:tt('Galop est devenu un fier cheval de chevalier')}],
 // Orthographe (backlog CON-07): one familiar per theme (bureau du scribe, papeterie, jardin des encres)
 orthographe:[{name:tt('Virgule, la petite chenille'),short:'Virgule',grown:tt('Virgule est devenue un grand papillon')},{name:tt('Picot, le bébé hérisson'),short:'Picot',grown:tt('Picot est devenu un grand hérisson')},{name:tt('Encrette, le bébé poulpe'),short:'Encrette',grown:tt('Encrette est devenue une grande pieuvre')}],
 // Grammaire (backlog CON-44): one familiar per theme (bureau du détective, bibliothèque secrète, ville sous la lune)
 grammaire:[{name:tt('Flair, le chiot détective'),short:'Flair',grown:tt('Flair est devenu un grand chien détective')},{name:tt('Indice, le chaton curieux'),short:'Indice',grown:tt('Indice est devenu un grand chat malin')},{name:tt('Loupiot, le petit raton laveur'),short:'Loupiot',grown:tt('Loupiot est devenu un grand raton laveur')}]};
/* PAR-26 (Glums 22/12, « Des bébés dessinés exprès »): the familiar of the first egg, after the tutorial fight of a new
   profile. Three babies drawn for it, outside every subject (category 'bonus', art/pet/bonus-<i>-<stage>.webp); she
   chooses one of three eggs (PAR-27), devoirs.petbonus {i, g}: g 1 once it has grown, at her BONUS_GROW-th victory. */
const PET_BONUS=[{name:tt('Corail, le bébé axolotl'),short:'Corail',grown:tt('Corail est devenu un grand axolotl couronné'),egg:'#F9A8D4'},
 {name:tt('Noisette, la petite loutre'),short:'Noisette',grown:tt('Noisette est devenue une grande loutre des rivières'),egg:'#93C5FD'},
 {name:tt('Croc, le bébé dinosaure'),short:'Croc',grown:tt('Croc est devenu un grand dinosaure rigolo'),egg:'#86EFAC'}];
const BONUS_GROW=10;
function petBonus(){const b=store.get('devoirs.petbonus',null);return b&&PET_BONUS[b.i]?b:null}
const PS='stroke="#2A2340" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
const PEYE=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r||1.6}" fill="#2A2340"/><circle cx="${x+.5}" cy="${y-.6}" r=".55" fill="#fff"/>`;
const PETNEW={
 'maths:1':g=>`<path d="M8 -4 Q20 -6 18 -18 Q16 -24 12 -20" fill="none" stroke="#2A2340" stroke-width="4.5" stroke-linecap="round"/><path d="M8 -4 Q20 -6 18 -18 Q16 -24 12 -20" fill="none" stroke="#3B3552" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cx="0" cy="-6" rx="9" ry="7" fill="#3B3552" ${PS}/><path d="M-9 -20 L-8.5 -30 L-2 -24 Z M9 -20 L8.5 -30 L2 -24 Z" fill="#3B3552" ${PS}/><circle cx="0" cy="-17" r="9" fill="#3B3552" ${PS}/>
  <ellipse cx="-3.4" cy="-17.5" rx="2.2" ry="2.6" fill="#FDE047"/><ellipse cx="3.4" cy="-17.5" rx="2.2" ry="2.6" fill="#FDE047"/><ellipse cx="-3.4" cy="-17.3" rx=".8" ry="2" fill="#2A2340"/><ellipse cx="3.4" cy="-17.3" rx=".8" ry="2" fill="#2A2340"/>
  <path d="M-1.2 -13.6 L1.2 -13.6 L0 -12.2 Z" fill="#F472B6"/><path d="M-4 -13 L-10 -14 M4 -13 L10 -14" stroke="#C4B5FD" stroke-width=".8"/>
  ${g>1?`<path d="M-11 -24 L11 -24 L4 -28 Q2 -40 -6 -38 Q-2 -34 -3 -28 Z" fill="#6D28D9" ${PS}/><rect x="-5" y="-27.5" width="10" height="2.4" fill="#FDE047"/><path d="M-7 -1 Q-14 6 -12 -2 Q-10 -8 -7 -8" fill="#6D28D9" ${PS}/>${tinyStar(18,-20,3,'#FDE047')}`:`<path d="M-7 -24 L7 -24 L2 -27 Q0 -34 -4 -32 Q-1 -30 -2 -27 Z" fill="#6D28D9" ${PS}/>`}`,
 'maths:2':g=>`<g class="pfloat"><circle cx="0" cy="-16" r="${g>1?16:12}" fill="#FDE68A" opacity=".45"/>${g>1?`<path d="M0 -36 l3 6 6.6 1 -4.8 4.6 1.2 6.6 -6 -3.2 -6 3.2 1.2 -6.6 -4.8 -4.6 6.6 -1Z" fill="#FDE047" ${PS} transform="translate(0 4)"/>`:''}
  <ellipse cx="-7" cy="-20" rx="6" ry="3.6" fill="#E0F2FE" opacity=".9" ${PS} transform="rotate(-25 -7 -20)"/><ellipse cx="7" cy="-20" rx="6" ry="3.6" fill="#E0F2FE" opacity=".9" ${PS} transform="rotate(25 7 -20)"/>
  <ellipse cx="0" cy="-9" rx="5.5" ry="6.5" fill="#FDE047" ${PS}/><circle cx="0" cy="-19" r="6" fill="#4C1D95" ${PS}/>${PEYE(-2.3,-19.5,1.3)}${PEYE(2.3,-19.5,1.3)}
  <path d="M-2 -24 Q-5 -30 -7 -30 M2 -24 Q5 -30 7 -30" stroke="#2A2340" stroke-width="1.2" fill="none"/>${tinyStar(-7,-30,1.8,'#FDE047')}${tinyStar(7,-30,1.8,'#FDE047')}</g>`,
 'dictee:1':g=>`<path d="M-3 -6 L-10 6 L-4 4 L-6 9 L0 2 Z" fill="#E5484D" ${PS}/><ellipse cx="0" cy="-9" rx="8" ry="9" fill="#22C55E" ${PS}/><ellipse cx="2" cy="-7" rx="4.5" ry="6" fill="#FDE047"/>
  <path d="M-7 -11 Q-14 -6 -10 0 Q-6 -3 -6 -8Z" fill="#16A34A" ${PS}/><circle cx="1" cy="-21" r="7.5" fill="#E5484D" ${PS}/>${PEYE(3,-22.5)}
  <path d="M7 -21 Q13 -19 8 -15 Q6 -17 6.5 -19Z" fill="#F2A900" ${PS}/><path d="M-3 -4 V0 M2 -4 V0" stroke="#F2A900" stroke-width="2"/>
  ${g>1?`<path d="M-3 -28 Q-6 -38 0 -34 Q2 -40 4 -33 Q9 -36 6 -28 Z" fill="#3D8BF2" ${PS}/><path d="M-6 -24 Q1 -31 7 -25" stroke="#333B55" stroke-width="2.2" fill="none"/><rect x="-14" y="-12" width="4" height="9" rx="2" fill="#555" ${PS}/><circle cx="-12" cy="-13" r="3" fill="#333B55" ${PS}/>`:`<path d="M-1 -28 Q-3 -33 1 -31 Q3 -34 4 -29Z" fill="#3D8BF2" ${PS}/>`}`,
 'dictee:2':g=>`<path d="M-6 -16 Q-${g>1?24:18} -${g>1?24:20} -${g>1?22:17} -6 Q-${g>1?17:13} -9 -14 -4 Q-11 -8 -6 -8Z M6 -16 Q${g>1?24:18} -${g>1?24:20} ${g>1?22:17} -6 Q${g>1?17:13} -9 14 -4 Q11 -8 6 -8Z" fill="#7C3AED" ${PS}/>
  <circle cx="0" cy="-12" r="8.5" fill="#8B5CF6" ${PS}/><path d="M-6 -18 L-8 -27 L-2 -20Z M6 -18 L8 -27 L2 -20Z" fill="#8B5CF6" ${PS}/><path d="M-5.5 -20 L-7 -25 L-3 -20.5Z M5.5 -20 L7 -25 L3 -20.5Z" fill="#F9A8D4"/>
  ${PEYE(-3,-13.5,1.8)}${PEYE(3,-13.5,1.8)}<path d="M-2.5 -8.5 Q0 -6.5 2.5 -8.5" stroke="#2A2340" stroke-width="1.2" fill="none"/><path d="M-1.6 -8 L-1 -6.4 L-.4 -8Z M.4 -8 L1 -6.4 L1.6 -8Z" fill="#fff"/><path d="M-3 -3.6 V0 M3 -3.6 V0" stroke="#2A2340" stroke-width="1.6"/>
  ${g>1?`<path d="M-9 -15 Q-9 -26 0 -26 Q9 -26 9 -15" stroke="#333B55" stroke-width="2.4" fill="none"/><rect x="-12" y="-17" width="5" height="7" rx="2" fill="#F472B6" ${PS}/><rect x="7" y="-17" width="5" height="7" rx="2" fill="#F472B6" ${PS}/>`:''}`,
 'geo:1':g=>`<ellipse cx="-12" cy="-5" rx="4" ry="2.6" fill="#86C26B" ${PS}/><ellipse cx="10" cy="-1" rx="3.6" ry="2.6" fill="#86C26B" ${PS}/><ellipse cx="-8" cy="-1" rx="3.6" ry="2.6" fill="#86C26B" ${PS}/>
  <path d="M10 -9 Q19 -12 20 -17 Q22 -22 17 -22 Q12 -21 11 -14Z" fill="#86C26B" ${PS}/>${PEYE(17.5,-18.5,1.3)}<path d="M18 -15.5 Q19.5 -15 20.5 -16" stroke="#2A2340" stroke-width=".9" fill="none"/>
  <path d="M-15 -6 Q-14 -22 0 -22 Q14 -22 15 -6 Z" fill="#3D8BF2" ${PS}/><path d="M-10 -11 q2 -6 6 -5 q2 3 -1 5 q-3 2 -5 0Z M1 -18 q5 -1 6 2 q-1 3 -4 3 q-3 -1 -2 -5Z M4 -10 q4 -1 5 2 q-2 3 -5 1Z" fill="#4ADE80"/><path d="M-15 -6 H15" stroke="#2A2340" stroke-width="1.8"/>
  ${g>1?`<ellipse cx="17" cy="-21" rx="6.5" ry="1.8" fill="#C9A66B" ${PS}/><path d="M13 -21 Q13 -27 17 -27 Q21 -27 21 -21Z" fill="#D9B97E" ${PS}/><path d="M-6 -22 L-4 -30 L-1 -22" fill="#E5484D" ${PS}/>`:''}`,
 'geo:2':g=>`<path d="M-4 0 L-7 2 Q-4 3 -1 1Z M4 0 L7 2 Q4 3 1 1Z" fill="#F97316" ${PS}/><ellipse cx="0" cy="-10" rx="8.5" ry="10.5" fill="#1F2937" ${PS}/><ellipse cx="0" cy="-8" rx="5.5" ry="8" fill="#fff"/>
  <path d="M-8 -12 Q-13 -6 -10 -2 M8 -12 Q13 -6 10 -2" stroke="#1F2937" stroke-width="3.6" fill="none" stroke-linecap="round"/><circle cx="0" cy="-22" r="7" fill="#1F2937" ${PS}/>
  <ellipse cx="-2.6" cy="-22" rx="2" ry="2.4" fill="#fff"/><ellipse cx="2.6" cy="-22" rx="2" ry="2.4" fill="#fff"/>${PEYE(-2.3,-21.8,1.1)}${PEYE(2.9,-21.8,1.1)}<path d="M-2 -18.5 L2 -18.5 L0 -16 Z" fill="#F97316" ${PS}/>
  ${g>1?`<path d="M-7 -14.5 Q0 -11 7 -14.5 L7 -12 Q0 -8.5 -7 -12Z" fill="#E5484D" ${PS}/><path d="M4 -12 L6 -5 L9 -6 L7 -12Z" fill="#E5484D" ${PS}/><path d="M-7.5 -25 Q0 -36 7.5 -25 Z" fill="#3D8BF2" ${PS}/><circle cx="0" cy="-32" r="2.4" fill="#fff" ${PS}/>`:''}`,
 'science:1':g=>`<g class="pfloat"><ellipse cx="-6" cy="-20" rx="${g>1?7:5.5}" ry="${g>1?5:4}" fill="#E0F2FE" opacity=".85" ${PS} transform="rotate(-30 -6 -20)"/><ellipse cx="6" cy="-20" rx="${g>1?7:5.5}" ry="${g>1?5:4}" fill="#E0F2FE" opacity=".85" ${PS} transform="rotate(30 6 -20)"/>
  <ellipse cx="0" cy="-11" rx="9" ry="7.5" fill="#FACC15" ${PS}/><path d="M-3 -18 Q-4 -11 -3 -4 M3 -18 Q4 -11 3 -4" stroke="#2A2340" stroke-width="2.6" fill="none"/><path d="M9 -11 L12 -11" stroke="#2A2340" stroke-width="1.8"/>
  <circle cx="-9" cy="-14" r="5.5" fill="#FACC15" ${PS}/>${PEYE(-10.5,-15,1.2)}<path d="M-11 -12 Q-9.5 -10.8 -8 -12" stroke="#2A2340" stroke-width=".9" fill="none"/>
  <path d="M-10 -19 Q-12 -25 -15 -25 M-8 -19 Q-7 -25 -5 -26" stroke="#2A2340" stroke-width="1.2" fill="none"/><circle cx="-15" cy="-25" r="1.3" fill="#2A2340"/><circle cx="-5" cy="-26" r="1.3" fill="#2A2340"/>
  ${g>1?`<circle cx="-11.5" cy="-15" r="2.6" fill="#BFE6FF" opacity=".8" stroke="#4A5A6A" stroke-width="1.2"/><circle cx="-6.8" cy="-15" r="2.2" fill="#BFE6FF" opacity=".8" stroke="#4A5A6A" stroke-width="1.2"/><path d="M-14 -21 L-4 -21 L-9 -24 Z" fill="#1F2937"/>`:''}</g>`,
 'science:2':g=>`<path d="M-4 0 L-4 -6 M4 0 L4 -6" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-4 0 L-4 -6 M4 0 L4 -6" stroke="#2A2340" stroke-width="1" stroke-linecap="round" opacity=".4"/>
  <ellipse cx="0" cy="-9" rx="8" ry="7" fill="#F3F4F6" ${PS}/><rect x="-4" y="-12" width="8" height="5" rx="1.4" fill="#93C5FD" ${PS}/>
  <path d="M-4 -25 Q-6 -38 -2 -38 Q1 -38 -1 -25 M4 -25 Q6 -38 2 -38 Q-1 -38 1 -25" fill="#fff" ${PS}/><path d="M-3 -27 Q-4 -35 -2.6 -35 M3 -27 Q4 -35 2.6 -35" stroke="#F9A8D4" stroke-width="1.4" fill="none"/>
  <circle cx="0" cy="-20" r="7" fill="#fff" ${PS}/>${PEYE(-2.6,-20.5,1.3)}${PEYE(2.6,-20.5,1.3)}<path d="M-1 -17.6 L1 -17.6 L0 -16.4Z" fill="#F472B6"/>
  <circle cx="0" cy="-20" r="10" fill="#BFE6FF" opacity=".28" stroke="#7DD3FC" stroke-width="1.4"/><path d="M-6 -25 Q-3 -28 1 -28" stroke="#fff" stroke-width="1.4" fill="none" opacity=".9"/>
  ${g>1?`<rect x="7" y="-15" width="6" height="10" rx="2" fill="#E5484D" ${PS}/><path d="M8 -5 L10 0 L12 -5Z" fill="#F97316"/>${tinyStar(-12,-30,2.6,'#FDE047')}`:''}`};
// The four first familiars keep their earlier drawings (petBase); the others are in PETNEW.
function petGlyph(cat,i,stage){if(newLook()){const g=petFeteOn(cat,i,stage)?petFeteImg(cat,i,stage):NL.pet(cat,i,stage);if(g)return g}return i===0?petBase(cat,stage):(PETNEW[cat+':'+i]||(()=>''))(stage)}
// 4.40 (Glums: the familiar covered her hand): the new-look character is wider, so her familiar stands further right
const PET_X_NL=134;
// 4.46 (Glums): a familiar that can fly hovers by her head, the others stand by her feet
const PET_FLY=new Set(['maths:0','maths:2','dictee:1','dictee:2','science:1','lecture:0']); // Plume, Lumi, Coco, Bip, Bzz, Pompon (Pixel the chameleon walks, ART-09)
const petY=p=>PET_FLY.has(p.cat+':'+p.i)?(p.stage>1?88:84):156;
function petSVG(p,x){if(!p)return '';return `<g class="pet" data-p="${p.cat}:${p.i}:${p.stage}" transform="translate(${x||110} ${petY(p)}) scale(${p.stage>1?1.15:1})"><circle class="phit" cx="0" cy="-16" r="22" fill="none"/><g class="preact">${petGlyph(p.cat,p.i,p.stage)}</g></g>`}
/* Touching her familiar (4.8, more elaborate in 4.12, Glums' choices): each one has its own funny reaction and its own sound effects, no voice;
   a grown familiar does the same, bigger. Everywhere it is drawn beside her, except during a fight. */
/* Each reaction is a little scene in three beats (getting ready, the action, a finish), played with the Web
   Animations API on the familiar (.preact) and on effects drawn around it (.pfx). Feet at (0,0), head about (0,-18). */
const PS2='stroke="#2A2340" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"';
const pStar=(x,y,c,r)=>`<path class="st" d="M${x} ${y-(r||4)} L${x+(r||4)*.3} ${y-(r||4)*.3} L${x+(r||4)} ${y} L${x+(r||4)*.3} ${y+(r||4)*.3} L${x} ${y+(r||4)} L${x-(r||4)*.3} ${y+(r||4)*.3} L${x-(r||4)} ${y} L${x-(r||4)*.3} ${y-(r||4)*.3} Z" fill="${c}"/>`;
const pBubble=(x,y,t,c,cls)=>`<g class="${cls||'bub'}"><rect x="${x-t.length*3-5}" y="${y-13}" width="${t.length*6+10}" height="15" rx="6" fill="#fff" ${PS2}/><path d="M${x-2} ${y+2} L${x} ${y+7} L${x+3} ${y+2}" fill="#fff" ${PS2}/><path d="M${x-2} ${y+1.4} H${x+3}" stroke="#fff" stroke-width="1.6"/><text x="${x}" y="${y-2.4}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${c||'#2A2340'}" font-family="system-ui,sans-serif">${t}</text></g>`;
const pNote=(x,y,c)=>`<g class="nt"><path d="M${x} ${y} V${y-9} L${x+6} ${y-11} V${y-2}" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="${x-1.6}" cy="${y}" r="2.4" fill="${c}"/><circle cx="${x+4.4}" cy="${y-2}" r="2.4" fill="${c}"/></g>`;
// keyframes along a list of points [x,y,extra transform]
const pPath=(pts,a)=>pts.map(([x,y,t])=>({transform:`translate(${(x*a).toFixed(1)}px,${(y*a).toFixed(1)}px)${t?' '+t:''}`}));
const PET_FX={
 // Plume the dragon: breathes in, then fire out of its mouth (to the side away from its tail), embers, smoke from its nose
 'maths:0':{d:2300,fx:a=>`<g class="flame"><path d="M-3 -12 Q-12 -20 -24 -16 Q-19 -13 -31 -11 Q-19 -8 -25 -4 Q-12 -4 -3 -10 Z" fill="#F97316" ${PS2}/><path d="M-4 -11.5 Q-11 -16 -19 -14 Q-15 -12 -22 -11 Q-14 -9 -18 -7 Q-10 -7 -4 -10.5 Z" fill="#FDE047"/></g>
  ${[0,1,2,3,4].map(j=>`<circle class="em" cx="${-22-j*2}" cy="-11" r="${1.4+j%2*.6}" fill="${j%2?'#F97316':'#FDE047'}"/>`).join('')}
  <circle class="sm" cx="-2" cy="-14" r="2.6" fill="#D1D5DB"/><circle class="sm" cx="2" cy="-14" r="2.6" fill="#D1D5DB"/>`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.16,transform:'translateY(1px) scale(1.07,1.12) rotate(5deg)'},{offset:.24,transform:'translate(1px,0) rotate(-7deg) scale(.98,.96)'},{offset:.56,transform:'translate(1.5px,0) rotate(-6deg)'},{offset:.66,transform:'none'},{offset:.8,transform:'translateY(-3px) scale(1.03)'},{offset:.9,transform:'none'}],{duration:2300});
   W(F.querySelector('.flame'),[{transform:'scale(0,.5)',opacity:0},{offset:.12,transform:`scale(${a},1)`,opacity:1},{offset:.28,transform:`scale(${.88*a},1.15)`},{offset:.44,transform:`scale(${1.08*a},.92)`},{offset:.6,transform:`scale(${.92*a},1.1)`},{offset:.8,transform:`scale(${1.05*a},1)`,opacity:1},{transform:`scale(${1.3*a},.4)`,opacity:0}],{duration:820,delay:560,origin:'100% 50%'});
   F.querySelectorAll('.em').forEach((e,j)=>W(e,[{transform:'none',opacity:0},{offset:.2,opacity:1},{transform:`translate(${-6-j*3}px,${10+j*3}px)`,opacity:0}],{duration:700,delay:780+j*90}));
   F.querySelectorAll('.sm').forEach((e,j)=>W(e,[{transform:'scale(.3)',opacity:0},{offset:.3,opacity:.9},{transform:`translate(${j?4:-4}px,-16px) scale(2)`,opacity:0}],{duration:800,delay:1550+j*120}));
   S('pet-inhale',0);S('pet-flame',560);S('pet-puff',1550)}},
 // Zéro the black cat: a twirl, POOF in magic smoke, stars turn round, it pops back and lands
 'maths:1':{d:2300,fx:a=>`${[0,1,2,3,4,5,6].map(j=>`<circle class="pf" cx="${Math.cos(j*.9)*8}" cy="${-14+Math.sin(j*.9)*8}" r="${5+j%3}" fill="${j%2?'#C4B5FD':'#A78BFA'}"/>`).join('')}
  ${[0,1,2,3,4].map(j=>pStar(0,-16,['#FDE047','#F472B6','#fff'][j%3],3.2).replace('class="st"',`class="orb" data-j="${j}"`)).join('')}${[0,1,2,3,4,5].map(j=>pStar(Math.cos(j*1.05)*4,-16+Math.sin(j*1.05)*4,'#FDE047',2.6).replace('class="st"',`class="bur" data-j="${j}"`)).join('')}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none',opacity:1},{offset:.12,transform:'rotate(-14deg) scale(.95,1.05)'},{offset:.2,transform:'rotate(360deg) scale(1.05)',opacity:1},{offset:.24,transform:'scale(0)',opacity:0},{offset:.56,transform:'scale(0)',opacity:0},{offset:.64,transform:`translateY(${-10*a}px) scale(1.2)`,opacity:1},{offset:.74,transform:'scale(.92,1.08)'},{offset:.82,transform:'scale(1.06,.94)'},{offset:.9,transform:'none'}],{duration:2300,origin:'50% 60%'});
   F.querySelectorAll('.pf').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.25,transform:`scale(${1.2*a})`,opacity:.95},{transform:`translate(${Math.cos(j*.9)*10*a}px,${Math.sin(j*.9)*10*a-8}px) scale(${1.8*a})`,opacity:0}],{duration:900,delay:500+j*25}));
   F.querySelectorAll('.orb').forEach((e,j)=>W(e,Array.from({length:9},(_,k)=>{const t=k/8*Math.PI*2+j*1.26,r=14*a;return{transform:`translate(${(Math.cos(t)*r).toFixed(1)}px,${(Math.sin(t)*r*.6).toFixed(1)}px) rotate(${k*45}deg)`,opacity:k===0||k===8?0:1}}),{duration:800,delay:620}));
   F.querySelectorAll('.bur').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.3,opacity:1},{transform:`translate(${Math.cos(j*1.05)*16*a}px,${Math.sin(j*1.05)*16*a}px) scale(1.2) rotate(120deg)`,opacity:0}],{duration:650,delay:1300}));
   S('pet-swirl',0);S('pet-poof',520);S('pet-pop',1300)}},
 // Lumi the firefly: flies up in a spiral leaving a trail of light, a shower of stars, back with a glowing halo
 'maths:2':{d:2500,fx:a=>`<circle class="halo" cx="0" cy="-16" r="13" fill="#FDE68A"/>${Array.from({length:8},(_,j)=>`<circle class="tr" data-j="${j}" cx="0" cy="-16" r="1.6" fill="#FDE047"/>`).join('')}${Array.from({length:8},(_,j)=>pStar(-24+j*7,-52-j%3*5,['#FDE047','#F472B6','#60A5FA','#fff'][j%4],2.6+j%2)).join('')}`,
  play:(P,F,a,W,S)=>{const pts=Array.from({length:9},(_,k)=>{const t=k*.9,r=3+k*1.6;return[Math.cos(t)*r,-k*4+Math.sin(t)*r*.5]});
   W(P,[...pPath([[0,0],...pts,[0,-34],[0,0]],a).map((f,k)=>Object.assign(f,{opacity:k%2?.45:1}))],{duration:1500,easing:'ease-in-out'});
   F.querySelectorAll('.tr').forEach((e,j)=>{const [x,y]=pts[j]||[0,0];W(e,[{transform:`translate(${x*a}px,${y*a}px) scale(0)`,opacity:0},{offset:.2,transform:`translate(${x*a}px,${y*a}px) scale(1.4)`,opacity:1},{transform:`translate(${x*a}px,${y*a+4}px) scale(.4)`,opacity:0}],{duration:700,delay:j*150})});
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0) rotate(0)',opacity:0},{offset:.2,transform:`scale(${a}) rotate(60deg)`,opacity:1},{transform:`translateY(${40+j%3*6}px) scale(${.5*a}) rotate(220deg)`,opacity:0}],{duration:1000,delay:1150+j*70}));
   W(F.querySelector('.halo'),[{transform:'scale(.2)',opacity:0},{offset:.3,transform:`scale(${1.2*a})`,opacity:.7},{offset:.6,transform:`scale(${.9*a})`,opacity:.45},{transform:`scale(${1.4*a})`,opacity:0}],{duration:900,delay:1550});
   S('pet-twinkle',0);S('pet-twinkle',1150);S('pet-chime',1550)}},
 // Écho the kitten: ears up, head tilted, a meow that echoes in rings smaller and smaller, a shake, a little heart
 'dictee:0':{d:2400,fx:a=>`${[0,1,2].map(j=>`<g class="ring" data-j="${j}"><path d="M10 -28 q6 8 0 16" fill="none" stroke="#F97316" stroke-width="${2.4-j*.6}" stroke-linecap="round"/><path d="M-10 -28 q-6 8 0 16" fill="none" stroke="#F97316" stroke-width="${2.4-j*.6}" stroke-linecap="round"/></g>`).join('')}
  <path class="heart" d="M0 -36 C-2 -40 -8 -39 -7 -34 C-6 -31 0 -28 0 -28 C0 -28 6 -31 7 -34 C8 -39 2 -40 0 -36 Z" fill="#F472B6" ${PS2}/>`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.08,transform:'scale(.94,1.1)'},{offset:.16,transform:'rotate(-12deg)'},{offset:.5,transform:'rotate(-10deg)'},{offset:.58,transform:'rotate(10deg)'},{offset:.64,transform:'rotate(-10deg)'},{offset:.7,transform:'rotate(8deg)'},{offset:.76,transform:'rotate(-4deg)'},{offset:.84,transform:'translateY(-4px)'},{offset:.92,transform:'none'}],{duration:2400});
   F.querySelectorAll('.ring').forEach((e,j)=>W(e,[{transform:'scale(.6)',opacity:0},{offset:.25,transform:`scale(${(1.1-j*.15)*a})`,opacity:1-j*.25},{transform:`scale(${(1.8-j*.25)*a})`,opacity:0}],{duration:700,delay:380+j*330}));
   W(F.querySelector('.heart'),[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${1.3*a})`,opacity:1},{offset:.6,transform:`translateY(-3px) scale(${a})`,opacity:1},{transform:`translateY(-10px) scale(${a})`,opacity:0}],{duration:800,delay:1950});
   S('pet-meow',380);S('pet-meow2',710);S('pet-meow3',1040);S('pet-pop',1950)}},
 // Coco the parrot: two hops, wings flapping, « Bravo ! » then again « Bravo ! » (a parrot repeats), feathers float down
 'dictee:1':{d:2600,fx:a=>`${pBubble(-14,-38,'Bravo !','#E5484D','b1')}${pBubble(16,-44,'Bravo !','#2F9E5B','b2')}${[0,1,2].map(j=>`<path class="fe" d="M${-8+j*8} -20 q3 -5 6 0 q-3 4 -6 0 Z" fill="${['#E5484D','#22C55E','#60A5FA'][j]}" ${PS2}/>`).join('')}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.08,transform:`translateY(${-8*a}px) scale(.95,1.06)`},{offset:.15,transform:'scale(1.06,.92)'},{offset:.23,transform:`translateY(${-8*a}px) scale(.95,1.06)`},{offset:.3,transform:'scale(1.06,.92)'},{offset:.36,transform:'none'},
    ...[.42,.48,.54,.6,.66,.72].map((o,k)=>({offset:o,transform:k%2?'scale(1.1,.94) translateY(-2px)':'scale(.92,1.06) translateY(-4px)'})),{offset:.8,transform:'none'}],{duration:2600});
   W(F.querySelector('.b1'),[{transform:'scale(0)',opacity:0},{offset:.15,transform:`scale(${1.1*a})`,opacity:1},{offset:.25,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1300,delay:850,origin:'70% 100%'});
   W(F.querySelector('.b2'),[{transform:'scale(0)',opacity:0},{offset:.15,transform:`scale(${.95*a})`,opacity:1},{offset:.25,transform:`scale(${.85*a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1100,delay:1450,origin:'30% 100%'});
   F.querySelectorAll('.fe').forEach((e,j)=>W(e,[{transform:'none',opacity:0},{offset:.1,opacity:1},{offset:.5,transform:`translate(${(j-1)*6}px,10px) rotate(${j%2?60:-60}deg)`},{transform:`translate(${(j-1)*10}px,20px) rotate(${j%2?-30:30}deg)`,opacity:0}],{duration:1200,delay:1100+j*150}));
   S('pet-hop',0);S('pet-hop',330);S('pet-squawk',850);S('pet-squawk2',1450)}},
 // Bip the bat: takes off, a full loop leaving music notes, a spin, lands
 'dictee:2':{d:2500,fx:a=>[0,1,2,3,4].map(j=>pNote(-14+j*7,-30-j%2*6,['#A78BFA','#F472B6','#34D399','#60A5FA','#FDE047'][j])).join(''),
  play:(P,F,a,W,S)=>{const loop=Array.from({length:9},(_,k)=>{const t=k/8*Math.PI*2;return[Math.sin(t)*14,-20+Math.cos(t)*-14+0,`rotate(${-k*45}deg)`]});
   W(P,[{transform:'none'},{offset:.1,transform:'scale(1.08,.9)'},{offset:.2,transform:`translateY(${-20*a}px)`},...pPath(loop,a).map((f,k)=>Object.assign(f,{offset:.2+k*.06})),{offset:.78,transform:`translateY(${-10*a}px) rotate(-720deg)`},{offset:.88,transform:'scale(1.08,.9)'},{offset:.94,transform:'none'}],{duration:2500,origin:'50% 50%'});
   F.querySelectorAll('.nt').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${a})`,opacity:1},{transform:`translate(${(j-2)*3}px,-18px) scale(${a}) rotate(${j%2?20:-20}deg)`,opacity:0}],{duration:1000,delay:500+j*200}));
   S('pet-flap',0);S('pet-cry',250);S('pet-loop',500);S('pet-pop',2200)}},
 // Filou the fox cub: crouches, a big rolling jump, lands in a puff of dust, wags, runs back
 'geo:0':{d:2400,fx:a=>`${[0,1,2,3,4].map(j=>`<circle class="du" cx="${16+(j-2)*4}" cy="-1" r="${2.6+j%2}" fill="#E8D3B0" stroke="#2A2340" stroke-width=".6"/>`).join('')}${pStar(22,-30,'#FDE047',4)}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.12,transform:'scale(1.1,.82)'},{offset:.2,transform:`translate(${4*a}px,${-14*a}px) rotate(90deg)`},{offset:.3,transform:`translate(${10*a}px,${-18*a}px) rotate(220deg)`},{offset:.4,transform:`translate(${16*a}px,${-6*a}px) rotate(330deg)`},{offset:.45,transform:`translate(${18*a}px,0) rotate(360deg) scale(1.1,.85)`},{offset:.5,transform:`translate(${18*a}px,0) rotate(360deg)`},
    {offset:.55,transform:`translate(${18*a}px,0) rotate(368deg)`},{offset:.6,transform:`translate(${18*a}px,0) rotate(352deg)`},{offset:.65,transform:`translate(${18*a}px,0) rotate(366deg)`},{offset:.7,transform:`translate(${18*a}px,0) rotate(360deg)`},{offset:.9,transform:'translate(0,-2px) rotate(360deg)'},{transform:'rotate(360deg)'}],{duration:2400,origin:'50% 60%'});
   F.querySelectorAll('.du').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${a})`,opacity:1},{transform:`translate(${(j-2)*5*a}px,-6px) scale(${1.8*a})`,opacity:0}],{duration:700,delay:1050+j*30}));
   W(F.querySelector('.st'),[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${1.4*a}) rotate(90deg)`,opacity:1},{transform:`scale(${a}) rotate(180deg)`,opacity:0}],{duration:700,delay:1300});
   S('pet-spring',250);S('pet-roll',450);S('pet-thud',1080);S('pet-pop',1300)}},
 // Carapace the turtle: looks left and right, hides in its shell, the shell wobbles, « ? », then pops out happy
 'geo:1':{d:2800,fx:a=>`${pBubble(0,-30,'?','#2F6FB0','q')}${pStar(-14,-26,'#FDE047',3.4)}${pStar(14,-30,'#FDE047',3.4)}${pStar(0,-36,'#F472B6',3)}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.07,transform:'translateX(-3px)'},{offset:.14,transform:'translateX(3px)'},{offset:.2,transform:'none'},{offset:.27,transform:'scale(1.12,.56)'},{offset:.33,transform:'scale(1.12,.56) rotate(-5deg)'},{offset:.39,transform:'scale(1.12,.56) rotate(5deg)'},{offset:.45,transform:'scale(1.12,.56) rotate(-4deg)'},{offset:.5,transform:'scale(1.12,.56)'},{offset:.66,transform:'scale(1.12,.56)'},{offset:.72,transform:'scale(1,.8)'},{offset:.78,transform:`translateY(${-6*a}px) scale(.94,1.14)`},{offset:.86,transform:'scale(1.05,.95)'},{offset:.92,transform:'none'}],{duration:2800});
   W(F.querySelector('.q'),[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${1.2*a})`,opacity:1},{offset:.4,transform:`scale(${a}) rotate(-8deg)`},{offset:.6,transform:`scale(${a}) rotate(8deg)`},{offset:.85,opacity:1},{transform:`scale(${a})`,opacity:0}],{duration:800,delay:1050});
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${1.3*a}) rotate(90deg)`,opacity:1},{transform:`translateY(-6px) scale(${a}) rotate(180deg)`,opacity:0}],{duration:800,delay:2150+j*90}));
   S('pet-tick',100);S('pet-tick',300);S('pet-hide',700);S('pet-wobble',950);S('pet-spring',2150)}},
 // Pingo the penguin: waddles, dives on its belly, slides in a spray of snow, stands up and shakes off the snow
 'geo:2':{d:2800,fx:a=>Array.from({length:8},(_,j)=>`<circle class="sn" data-j="${j}" cx="${-4}" cy="-3" r="${1.6+j%3*.6}" fill="#fff" stroke="#93C5FD" stroke-width=".7"/>`).join('')+Array.from({length:4},(_,j)=>pStar(26*a+(j-1.5)*6,-28,'#E0F2FE',2.6)).join(''),
  play:(P,F,a,W,S)=>{const sx=26*a;W(P,[{transform:'none'},{offset:.05,transform:'rotate(-10deg)'},{offset:.1,transform:'rotate(10deg)'},{offset:.15,transform:'rotate(-10deg)'},{offset:.2,transform:'rotate(8deg)'},{offset:.26,transform:'translateY(-6px) rotate(-30deg)'},{offset:.32,transform:'translateY(3px) rotate(-82deg)'},{offset:.62,transform:`translate(${sx}px,3px) rotate(-82deg)`},{offset:.7,transform:`translate(${sx}px,0) rotate(0)`},
    ...[.74,.77,.8,.83].map((o,k)=>({offset:o,transform:`translate(${sx}px,0) rotate(${k%2?9:-9}deg)`})),{offset:.86,transform:`translate(${sx}px,0)`},{offset:.97,transform:'none'}],{duration:2800});
   F.querySelectorAll('.sn').forEach((e,j)=>W(e,[{transform:`translate(${(j/8)*sx}px,0) scale(0)`,opacity:0},{offset:.2,transform:`translate(${(j/8)*sx-3}px,-6px) scale(${a})`,opacity:1},{transform:`translate(${(j/8)*sx-8}px,-12px) scale(.4)`,opacity:0}],{duration:600,delay:900+j*100}));
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${a})`,opacity:1},{transform:`translateY(14px) scale(.5) rotate(120deg)`,opacity:0}],{duration:800,delay:2050+j*80}));
   S('pet-step',0);S('pet-step',280);S('pet-step',560);S('pet-slide',900);S('pet-shake',2050);S('pet-cry',2450)}},
 // ART-09 (Glums 2026-12-21): Pixel is now a chameleon. A star appears, it leans, its tongue shoots out and catches the star,
 // gulp, then it changes colour (blue, violet, pink, orange) and comes back green with a little hop. The colours are
 // copies of its drawing laid on top through a hue filter, so they need no extra image. Mouth and star per stage.
 'science:0':{d:2900,fx:a=>{const g=a>1,m=g?[-3.7,-31.1]:[-12.7,-21.8],t=g?[-30,-48]:[-34,-36],dx=t[0]-m[0],dy=t[1]-m[1],L=Math.hypot(dx,dy);
   return `<defs>${[100,170,230,-60].map((h,k)=>`<filter id="pxh${k}" color-interpolation-filters="sRGB"><feColorMatrix type="hueRotate" values="${h}"/></filter>`).join('')}</defs>
  ${[0,1,2,3].map(k=>`<g class="hu" filter="url(#pxh${k})" opacity="0">${petGlyph('science',0,g?2:1)}</g>`).join('')}
  <g class="tg">${['#2A2340','#F47A9B'].map((c,k)=>`<path class="tl" d="M${m[0]} ${m[1]} L${(t[0]-dx/L*2).toFixed(1)} ${(t[1]-dy/L*2).toFixed(1)}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" stroke="${c}" stroke-width="${k?2:3.6}" stroke-linecap="round" fill="none"/>`).join('')}<circle class="tt" data-d="${(dx-dx/L).toFixed(1)},${(dy-dy/L).toFixed(1)}" cx="${m[0]}" cy="${m[1]}" r="2.6" fill="#F47A9B" opacity="0" ${PS2}/></g>
  <g class="cs" data-d="${(m[0]-t[0]).toFixed(1)},${(m[1]-t[1]).toFixed(1)}">${pStar(t[0],t[1],'#FDE047',4.2)}</g>
  ${[0,1,2,3,4].map(j=>pStar(Math.cos(j*1.26)*16,-20+Math.sin(j*1.26)*14,['#60A5FA','#A78BFA','#F472B6','#FB923C','#FDE047'][j],2.8).replace('class="st"','class="sp"')).join('')}`},
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.1,transform:'rotate(-4deg)'},{offset:.2,transform:'rotate(-4deg) scale(1.04,.95)'},{offset:.27,transform:'rotate(-6deg) translateX(-1px)'},{offset:.42,transform:'rotate(-5deg)'},{offset:.47,transform:'scale(1.09,.93)'},{offset:.52,transform:'none'},
    {offset:.88,transform:'none'},{offset:.93,transform:`translateY(${-6*a}px) scale(.95,1.06)`},{offset:.97,transform:'scale(1.06,.94)'},{transform:'none'}],{duration:2900,easing:'linear'});
   const cs=F.querySelector('.cs'),[ddx,ddy]=(cs&&cs.dataset.d||'0,0').split(',').map(Number);
   W(cs,[{transform:'scale(0) rotate(0)',opacity:0},{offset:.1,transform:`scale(${1.2*a}) rotate(40deg)`,opacity:1},{offset:.2,transform:`scale(${a}) rotate(60deg)`},{offset:.45,transform:`translateY(-2px) scale(${a}) rotate(110deg)`},{offset:.8,transform:`scale(${a}) rotate(150deg)`,opacity:1},{offset:.9,transform:`translate(${ddx*.5}px,${ddy*.5}px) scale(${.6*a})`,opacity:1},{transform:`translate(${ddx}px,${ddy}px) scale(.2)`,opacity:0}],{duration:1400,easing:'linear'});
   const tt=F.querySelector('.tt'),[tx,ty]=(tt&&tt.dataset.d||'0,0').split(',').map(Number),TG={duration:560,delay:820,easing:'linear'};
   F.querySelectorAll('.tl').forEach(e=>W(e,[{strokeDashoffset:1,easing:'ease-out'},{offset:.4,strokeDashoffset:0},{offset:.55,strokeDashoffset:0},{strokeDashoffset:1}],TG));
   W(tt,[{transform:'none',opacity:0,easing:'ease-out'},{offset:.05,opacity:1,easing:'ease-out'},{offset:.4,transform:`translate(${tx}px,${ty}px)`},{offset:.55,transform:`translate(${tx}px,${ty}px)`},{offset:.95,opacity:1},{transform:'none',opacity:0}],TG);
   F.querySelectorAll('.hu').forEach((e,k)=>W(e,[{opacity:0},{offset:.25,opacity:1},{offset:.75,opacity:1},{opacity:0}],{duration:400,delay:1500+k*220}));
   F.querySelectorAll('.sp').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${a}) rotate(80deg)`,opacity:1},{transform:`translate(${Math.cos(j*1.26)*8*a}px,${Math.sin(j*1.26)*8*a}px) scale(${.5*a}) rotate(200deg)`,opacity:0}],{duration:700,delay:1550+j*150}));
   S('pet-twinkle',100);S('pet-tongue',820);S('pet-gulp',1330);S('pet-colors',1500);S('pet-hop',2580);S('pet-chime',2650)}},
 // Bzz the bee: a figure of eight with a dotted trail, a flower grows, she lands on it, pollen hearts
 'science:1':{d:2800,fx:a=>`${Array.from({length:10},(_,j)=>`<circle class="dt" data-j="${j}" cx="0" cy="-18" r="1.2" fill="#2A2340"/>`).join('')}
  <g class="fl"><path d="M22 0 V-14" stroke="#22C55E" stroke-width="2"/><path d="M22 -7 q5 -3 7 1 q-5 2 -7 -1 Z" fill="#22C55E"/>${[0,1,2,3,4].map(k=>`<circle cx="${22+Math.cos(k*1.26)*4}" cy="${-17+Math.sin(k*1.26)*4}" r="3" fill="#F472B6" ${PS2}/>`).join('')}<circle cx="22" cy="-17" r="2.4" fill="#FDE047" ${PS2}/></g>
  ${[0,1,2].map(j=>`<path class="hp" d="M${22+(j-1)*6} -30 c-1 -2 -4 -2 -3.5 .6 c.5 1.6 3.5 3.4 3.5 3.4 s3 -1.8 3.5 -3.4 c.5 -2.6 -2.5 -2.6 -3.5 -.6 Z" fill="#F472B6"/>`).join('')}`,
  play:(P,F,a,W,S)=>{const eight=Array.from({length:13},(_,k)=>{const t=k/12*Math.PI*2;return[Math.sin(t)*16,-8+Math.sin(2*t)*-7]});
   W(P,[...pPath(eight,a).map((f,k)=>Object.assign(f,{offset:k*.05})),{offset:.7,transform:`translate(${22*a}px,${-6*a}px) scale(.85)`},{offset:.78,transform:`translate(${22*a}px,${-4*a}px) scale(.85) rotate(8deg)`},{offset:.84,transform:`translate(${22*a}px,${-6*a}px) scale(.85) rotate(-8deg)`},{offset:.9,transform:`translate(${10*a}px,${-8*a}px)`},{transform:'none'}],{duration:2800});
   F.querySelectorAll('.dt').forEach((e,j)=>{const [x,y]=eight[j+1];W(e,[{transform:`translate(${x*a}px,${y*a+18}px)`,opacity:0},{offset:.1,opacity:.6},{transform:`translate(${x*a}px,${y*a+18}px)`,opacity:0}],{duration:900,delay:j*140})});
   W(F.querySelector('.fl'),[{transform:'scale(0)',opacity:0},{offset:.4,transform:`scale(${1.1*a})`,opacity:1},{offset:.6,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1500,delay:1300,origin:'50% 100%'});
   F.querySelectorAll('.hp').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${a})`,opacity:1},{transform:`translateY(-10px) scale(${a})`,opacity:0}],{duration:800,delay:2100+j*120}));
   S('pet-buzz',0);S('pet-pop',1300);S('pet-chime',2100)}},
 // Comète the astronaut rabbit: 3, 2, 1 ! crouch, lift-off on a flame, a burst of stars up high, floats down, lands
 'science:2':{d:3100,fx:a=>`${['3','2','1'].map((t,j)=>pBubble(14,-34,t,'#E5484D','cd'+j)).join('')}${[0,1,2,3,4,5].map(j=>`<circle class="sk" cx="${(j-2.5)*4}" cy="-1" r="${3+j%2*1.5}" fill="${j%2?'#FDE68A':'#E5E7EB'}" ${PS2}/>`).join('')}
  ${[0,1,2,3,4,5,6].map(j=>pStar(Math.cos(j*.9)*3,-62*a+Math.sin(j*.9)*3,['#FDE047','#F472B6','#60A5FA'][j%3],3)).join('')}<g class="jet"><path d="M-5 0 Q0 14 5 0 Z" fill="#F97316" ${PS2}/><path d="M-2.5 0 Q0 8 2.5 0 Z" fill="#FDE047"/></g>`,
  play:(P,F,a,W,S)=>{const jet=F.querySelector('.jet');if(jet)P.appendChild(jet);
   W(P,[{transform:'none'},{offset:.26,transform:'none'},{offset:.32,transform:'scale(1.1,.82)'},{offset:.36,transform:'scale(.94,1.1)'},{offset:.52,transform:`translateY(${-50*a}px)`},{offset:.58,transform:`translateY(${-52*a}px) rotate(8deg)`},{offset:.66,transform:`translateY(${-38*a}px) rotate(-8deg)`},{offset:.74,transform:`translateY(${-22*a}px) rotate(6deg)`},{offset:.84,transform:'none'},{offset:.88,transform:'scale(1.1,.86)'},{offset:.94,transform:'none'}],{duration:3100});
   if(jet)W(jet,[{transform:'scale(0)',opacity:0},{offset:.05,transform:'scale(1.2,1.4)',opacity:1},{offset:.2,transform:'scale(.9,1.1)'},{offset:.35,transform:'scale(1.2,1.5)'},{offset:.5,transform:'scale(.9,1.1)'},{offset:.6,opacity:1},{transform:'scale(0)',opacity:0}],{duration:900,delay:1100,origin:'50% 0%'});
   [0,1,2].forEach(j=>W(F.querySelector('.cd'+j),[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${1.2*a})`,opacity:1},{offset:.7,transform:`scale(${a})`,opacity:1},{transform:`scale(${a})`,opacity:0}],{duration:300,delay:j*300}));
   F.querySelectorAll('.sk').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${a})`,opacity:1},{transform:`translate(${(j-2.5)*5}px,-4px) scale(${2*a})`,opacity:0}],{duration:800,delay:1050+j*40}));
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.25,transform:`translate(${Math.cos(j*.9)*16*a}px,${Math.sin(j*.9)*16*a}px) scale(${a}) rotate(90deg)`,opacity:1},{transform:`translate(${Math.cos(j*.9)*24*a}px,${Math.sin(j*.9)*24*a+8}px) scale(.4) rotate(200deg)`,opacity:0}],{duration:900,delay:1650}));
   S('pet-tick',0);S('pet-tick',300);S('pet-tick',600);S('pet-rocket',1050);S('pet-chime',1650);S('pet-thud',2600)}},
 // 4.80 Pompon the little owl (ART-13: the book in colour, purple cover, cream pages, red bookmark, and high enough to stay above its head): flaps up, a little book opens above it and its pages fly away like birds, lands with a wink
 'lecture:0':{d:2600,fx:a=>`<g class="bk"><g transform="translate(0 -21)"><path d="M0 -37.4 Q-8 -41.6 -16 -39.6 V-30 Q-8 -32.2 0 -28.2 Q8 -32.2 16 -30 V-39.6 Q8 -41.6 0 -37.4Z" fill="#8B5CF6" ${PS2}/><path d="M0 -40 Q-7 -44 -13 -42 V-33 Q-7 -35 0 -31 Q7 -35 13 -33 V-42 Q7 -44 0 -40Z" fill="#FFF4D6" ${PS2}/><path d="M-10.5 -39.6 Q-6.5 -40.8 -2.5 -38.6 M-10.5 -37.2 Q-6.5 -38.4 -2.5 -36.2 M2.5 -38.6 Q6.5 -40.8 10.5 -39.6 M2.5 -36.2 Q6.5 -38.4 10.5 -37.2" fill="none" stroke="#D9B98A" stroke-width=".8" stroke-linecap="round"/><path d="M0 -40 V-31" ${PS2}/><path d="M1.6 -31.8 V-26.5 L2.8 -27.6 L4 -26.5 V-32.6" fill="#E5484D" stroke="#2A2340" stroke-width=".7" stroke-linejoin="round"/></g></g>${[0,1,2].map(j=>`<path class="pg" d="M-3 -59 q3 -3 6 0 q-3 2 -6 0Z" fill="${['#FDE68A','#BFDBFE','#FBCFE8'][j]}" ${PS2}/>`).join('')}${pStar(-14,-30,'#FDE047',3)}${pStar(14,-26,'#FDE047',3)}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.1,transform:'scale(1.06,.92)'},{offset:.22,transform:`translateY(${-10*a}px) scale(.96,1.06)`},{offset:.3,transform:`translateY(${-12*a}px) rotate(-6deg)`},{offset:.38,transform:`translateY(${-12*a}px) rotate(6deg)`},{offset:.46,transform:`translateY(${-11*a}px)`},{offset:.8,transform:`translateY(${-6*a}px)`},{offset:.9,transform:'scale(1.06,.92)'},{transform:'none'}],{duration:2600});
   W(F.querySelector('.bk'),[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${1.15*a})`,opacity:1},{offset:.3,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1500,delay:600,origin:'50% 100%'});
   F.querySelectorAll('.pg').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.15,transform:`scale(${a})`,opacity:1},{offset:.5,transform:`translate(${(j-1)*12*a}px,${-12*a}px) scale(${a}) rotate(${(j-1)*30}deg)`},{transform:`translate(${(j-1)*22*a}px,${-26*a}px) scale(${.6*a}) rotate(${(j-1)*60}deg)`,opacity:0}],{duration:1100,delay:1000+j*160}));
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.4,transform:`scale(${a})`,opacity:1},{transform:`scale(${a}) rotate(120deg)`,opacity:0}],{duration:700,delay:1900+j*120}));
   S('pet-flap',0);S('pet-flap',350);S('pet-pop',650);S('pet-whoosh',1050);S('pet-hoot',1700);S('pet-chime',1950)}},
 // Nounours the bear cub: a big stretch and a yawn, falls asleep (Zzz), a honey pot pops up, wakes and jumps with a heart
 'lecture:1':{d:3000,fx:a=>`${['z','z','Z'].map((t,j)=>`<text class="zz" x="${10+j*5}" y="${-26-j*6}" font-size="${6+j*2}" font-weight="900" fill="#7C5CBF" font-family="sans-serif">${t}</text>`).join('')}
  <g class="hn"><path d="M-6 -46 h12 l1 3 q2 9 -7 10 q-9 -1 -7 -10Z" fill="#F59E0B" ${PS2}/><rect x="-6.5" y="-48" width="13" height="3" rx="1.2" fill="#FDE68A" ${PS2}/></g>
  <path class="ht" d="M0 -34 c-1 -2 -4 -2 -3.5 .6 c.5 1.6 3.5 3.4 3.5 3.4 s3 -1.8 3.5 -3.4 c.5 -2.6 -2.5 -2.6 -3.5 -.6 Z" fill="#F472B6"/>`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.12,transform:'scale(.94,1.14)'},{offset:.2,transform:'scale(1.04,.96)'},{offset:.28,transform:'rotate(-8deg) translateY(1px)'},{offset:.5,transform:'rotate(-10deg) translateY(1px) scale(1,.96)'},{offset:.6,transform:'rotate(-10deg) translateY(1px) scale(1,.96)'},{offset:.66,transform:`translateY(${-12*a}px) scale(.96,1.06)`},{offset:.74,transform:'scale(1.08,.9)'},{offset:.82,transform:'none'},{transform:'none'}],{duration:3000});
   F.querySelectorAll('.zz').forEach((e,j)=>W(e,[{transform:'translate(0,0) scale(0)',opacity:0},{offset:.3,transform:`translate(0,-4px) scale(${a})`,opacity:1},{transform:`translate(6px,-14px) scale(${a})`,opacity:0}],{duration:1000,delay:700+j*220}));
   W(F.querySelector('.hn'),[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${1.2*a})`,opacity:1},{offset:.35,transform:`scale(${a})`},{offset:.8,opacity:1},{opacity:0}],{duration:900,delay:1750,origin:'50% 100%'});
   W(F.querySelector('.ht'),[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${1.2*a})`,opacity:1},{transform:`translateY(-12px) scale(${a})`,opacity:0}],{duration:900,delay:2300});
   S('pet-inhale',0);S('pet-puff',700);S('pet-pop',1750);S('pet-hop',1980);S('pet-chime',2300)}},
 // Lulu the book mouse: sniffs, dives into a book that wobbles, pops out of the top with her ears first, a twirl and sparkles
 'lecture:2':{d:2700,fx:a=>`<g class="lb"><rect x="-11" y="-14" width="22" height="14" rx="2" fill="#2563EB" ${PS2}/><rect x="-11" y="-14" width="3" height="14" fill="#1E3A8A"/><path d="M-8 -14 h17" stroke="#fff" stroke-width="1.4"/></g>${[0,1,2,3].map(j=>pStar(Math.cos(j*1.6)*14,-22+Math.sin(j*1.6)*10,['#FDE047','#F472B6','#60A5FA','#FDE047'][j],2.6)).join('')}`,
  play:(P,F,a,W,S)=>{const b=F.querySelector('.lb');
   W(P,[{transform:'none',opacity:1},{offset:.08,transform:'translateX(1px) rotate(4deg)',opacity:1},{offset:.14,transform:'translateX(-1px) rotate(-4deg)',opacity:1},{offset:.2,transform:'none',opacity:1},{offset:.28,transform:`translateY(${-8*a}px)`,opacity:1},{offset:.36,transform:'translateY(6px) scale(.2)',opacity:0},{offset:.6,transform:'translateY(6px) scale(.2)',opacity:0},{offset:.7,transform:`translateY(${-14*a}px) scale(1)`,opacity:1},{offset:.8,transform:'rotate(360deg)',opacity:1},{offset:.9,transform:'scale(1.06,.92)',opacity:1},{transform:'none',opacity:1}],{duration:2700});
   W(b,[{transform:'scale(0)',opacity:0},{offset:.12,transform:`scale(${a})`,opacity:1},{offset:.3,transform:`scale(${a}) rotate(-6deg)`},{offset:.4,transform:`scale(${a}) rotate(6deg)`},{offset:.5,transform:`scale(${a}) rotate(-6deg)`},{offset:.62,transform:`scale(${a})`,opacity:1},{transform:`scale(${a})`,opacity:0}],{duration:1900,delay:500,origin:'50% 100%'});
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.4,transform:`scale(${a})`,opacity:1},{transform:`scale(${a}) rotate(140deg)`,opacity:0}],{duration:800,delay:1900+j*90}));
   S('pet-step',0);S('pet-hide',700);S('pet-wobble',1050);S('pet-spring',1850);S('pet-twinkle',2050)}},
 // Histoire (backlog CON-09). Frisou the baby mammoth: lifts its trunk, « pouêt ! », a spray of water drops, a stomp that shakes the stars
 'histoire:0':{d:2600,fx:a=>`${pBubble(10,-40,'pouêt !','#B45309','hb')}${[0,1,2,3].map(j=>`<path class="dr" d="M12 -30 q-2 3 0 5 q2 -2 0 -5Z" fill="#60A5FA" ${PS2}/>`).join('')}${[0,1,2].map(j=>pStar((j-1)*14,-2,'#FDE047',3)).join('')}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.12,transform:'rotate(-8deg) translateY(-2px)'},{offset:.4,transform:'rotate(-10deg) translateY(-3px)'},{offset:.55,transform:'none'},{offset:.62,transform:`translateY(${-6*a}px)`},{offset:.7,transform:'scale(1.08,.9)'},{offset:.78,transform:'none'},{offset:.84,transform:'translateX(-1px)'},{offset:.88,transform:'translateX(1px)'},{offset:.92,transform:'none'}],{duration:2600});
   W(F.querySelector('.hb'),[{transform:'scale(0)',opacity:0},{offset:.15,transform:`scale(${1.15*a})`,opacity:1},{offset:.25,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1100,delay:350});
   F.querySelectorAll('.dr').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${a})`,opacity:1},{transform:`translate(${(j-1.5)*8*a}px,${-16*a}px) scale(${a})`,opacity:0}],{duration:700,delay:900+j*90}));
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${a})`,opacity:1},{transform:`translateY(-8px) scale(${a}) rotate(120deg)`,opacity:0}],{duration:700,delay:1850+j*90}));
   S('pet-inhale',0);S('pet-hoot',350);S('pet-puff',900);S('pet-thud',1800);S('pet-twinkle',1950)}},
 // Romu the wolf cub: sits up, howls « aouuu ! » at a little moon that rises, then wags and hops
 'histoire:1':{d:2700,fx:a=>`<path class="mn" d="M-14 -44 a7 7 0 1 0 6 11 a5.5 5.5 0 1 1 -6 -11Z" fill="#FDE68A" ${PS2}/>${pBubble(10,-36,'aouuu !','#64748B','hb')}${pNote(-20,-24,'#94A3B8')}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.1,transform:'scale(.95,1.08)'},{offset:.2,transform:'rotate(-12deg) scale(.95,1.1)'},{offset:.55,transform:'rotate(-14deg) scale(.95,1.1)'},{offset:.62,transform:'none'},{offset:.7,transform:`translateY(${-7*a}px)`},{offset:.76,transform:'none'},{offset:.82,transform:`translateY(${-5*a}px)`},{offset:.88,transform:'none'}],{duration:2700});
   W(F.querySelector('.mn'),[{transform:'translateY(8px) scale(0)',opacity:0},{offset:.25,transform:`scale(${a})`,opacity:1},{offset:.8,opacity:1},{opacity:0}],{duration:1700,delay:200});
   W(F.querySelector('.hb'),[{transform:'scale(0)',opacity:0},{offset:.15,transform:`scale(${1.15*a})`,opacity:1},{offset:.25,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1200,delay:550});
   F.querySelectorAll('.nt').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.25,transform:`scale(${a})`,opacity:1},{transform:`translate(-6px,-14px) scale(${a})`,opacity:0}],{duration:900,delay:800}));
   S('pet-inhale',100);S('pet-cry',550);S('pet-hop',1850);S('pet-hop',2200)}},
 // Galop the little pony: gallops on the spot, rears up, a golden horseshoe pops above, sparkles
 'histoire:2':{d:2600,fx:a=>`<path class="fer" d="M-6 -40 Q-7 -50 0 -50 Q7 -50 6 -40" fill="none" stroke="#2A2340" stroke-width="4.6" stroke-linecap="round"/><path class="fer" d="M-6 -40 Q-7 -50 0 -50 Q7 -50 6 -40" fill="none" stroke="#FACC15" stroke-width="2.6" stroke-linecap="round"/>${[0,1,2,3].map(j=>pStar(Math.cos(j*1.6)*14,-30+Math.sin(j*1.6)*8,['#FDE047','#F472B6','#60A5FA','#FDE047'][j],3)).join('')}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},...[.08,.16,.24,.32].map((o,k)=>({offset:o,transform:k%2?'none':`translateY(${-4*a}px)`})),{offset:.42,transform:'rotate(-22deg) translateY(-2px)'},{offset:.6,transform:'rotate(-24deg) translateY(-3px)'},{offset:.7,transform:'none'},{offset:.78,transform:'scale(1.06,.94)'},{offset:.86,transform:'none'}],{duration:2600});
   F.querySelectorAll('.fer').forEach(e=>W(e,[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${1.2*a})`,opacity:1},{offset:.35,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1100,delay:1100,origin:'50% 100%'}));
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.4,transform:`scale(${a})`,opacity:1},{transform:`scale(${a}) rotate(140deg)`,opacity:0}],{duration:800,delay:1700+j*90}));
   S('pet-step',0);S('pet-step',200);S('pet-step',400);S('pet-step',600);S('pet-spring',1050);S('pet-chime',1300);S('pet-twinkle',1750)}},
 // Orthographe (backlog JEU-55, 22/12): each animal its own little show, drawn in code (until then they replayed Histoire's).
 // Virgule the caterpillar: « hop là ! », curls up into a ball, rolls there and back, then stretches out long; a leaf pops up
 'orthographe:0':{d:2600,fx:a=>`${pBubble(10,-40,'hop là !','#B45309','hb')}<g class="lf"><path d="M0 -36 Q9 -45 16 -36 Q9 -28 0 -36Z" fill="#4ADE80" ${PS2}/><path d="M2 -36 H13" stroke="#15803D" stroke-width="1"/></g>${[0,1,2].map(j=>pStar((j-1)*14,-4,'#FDE047',3)).join('')}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.12,transform:'scale(.82,.78) rotate(-20deg)'},{offset:.24,transform:`translateX(${12*a}px) scale(.8) rotate(330deg)`},{offset:.36,transform:`translateX(${-8*a}px) scale(.8) rotate(-60deg)`},{offset:.44,transform:'scale(.82,.78) rotate(0deg)'},{offset:.56,transform:'scale(1.28,.82)'},{offset:.64,transform:'scale(.92,1.1)'},{offset:.72,transform:'none'},{offset:.8,transform:`translateY(${-4*a}px)`},{offset:.88,transform:'none'}],{duration:2600,origin:'50% 70%'});
   W(F.querySelector('.hb'),[{transform:'scale(0)',opacity:0},{offset:.15,transform:`scale(${1.15*a})`,opacity:1},{offset:.25,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:900,delay:0});
   W(F.querySelector('.lf'),[{transform:'scale(0) rotate(-40deg)',opacity:0},{offset:.3,transform:`scale(${1.2*a}) rotate(10deg)`,opacity:1},{offset:.5,transform:`scale(${a}) rotate(0deg)`},{offset:.85,opacity:1},{opacity:0}],{duration:1000,delay:1500});
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${a})`,opacity:1},{transform:`translateY(-8px) scale(${a}) rotate(120deg)`,opacity:0}],{duration:700,delay:1350+j*90}));
   S('pet-hoot',0);S('pet-thud',560);S('pet-thud',880);S('pet-puff',1350);S('pet-twinkle',1700)}},
 // Picot the hedgehog: curls into a prickly ball, rolls far to one side and back, pops up « pik pik ! » with a little apple
 'orthographe:1':{d:2700,fx:a=>`<g class="spk">${Array.from({length:12},(_,j)=>{const t=j/12*Math.PI*2,x=Math.cos(t),y=Math.sin(t);return `<path d="M${(x*13).toFixed(1)} ${(-14+y*13).toFixed(1)} L${(x*19).toFixed(1)} ${(-14+y*19).toFixed(1)}" stroke="#78350F" stroke-width="2.6" stroke-linecap="round"/>`}).join('')}</g>${pBubble(10,-40,'pik pik !','#64748B','hb')}<g class="ap"><circle cx="-18" cy="-34" r="5" fill="#EF4444" ${PS2}/><path d="M-18 -39 q1 -3 3 -4" stroke="#15803D" stroke-width="1.4" fill="none"/></g>`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.1,transform:'scale(.78,.74)'},{offset:.26,transform:`translateX(${14*a}px) scale(.76) rotate(360deg)`},{offset:.44,transform:`translateX(${-10*a}px) scale(.76) rotate(-20deg)`},{offset:.52,transform:'scale(.78,.74) rotate(0deg)'},{offset:.6,transform:`translateY(${-9*a}px) scale(1.05,1.1)`},{offset:.68,transform:'scale(1.08,.92)'},{offset:.76,transform:'none'}],{duration:2700,origin:'50% 70%'});
   W(F.querySelector('.spk'),[{transform:'scale(.6)',opacity:0},{offset:.08,transform:`scale(${a})`,opacity:1},{offset:.26,transform:`translateX(${14*a}px) scale(${a}) rotate(360deg)`},{offset:.44,transform:`translateX(${-10*a}px) scale(${a}) rotate(-20deg)`},{offset:.5,transform:`scale(${a})`,opacity:1},{offset:.56,transform:'scale(1.3)',opacity:0},{opacity:0}],{duration:2700});
   W(F.querySelector('.hb'),[{transform:'scale(0)',opacity:0},{offset:.15,transform:`scale(${1.15*a})`,opacity:1},{offset:.25,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1100,delay:1550});
   W(F.querySelector('.ap'),[{transform:'translateY(-10px) scale(0)',opacity:0},{offset:.3,transform:`scale(${a})`,opacity:1},{offset:.5,transform:`translateY(3px) scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1000,delay:1700});
   S('pet-hop',0);S('pet-hop',700);S('pet-hop',1200);S('pet-cry',1550)}},
 // Encrette the little octopus: wiggles its arms, takes a breath, and puffs a cloud of ink shaped like a heart, with drops
 'orthographe:2':{d:2600,fx:a=>`<path class="ht" d="M0 -26 C-10 -34 -16 -46 -8 -50 C-4 -52 -1 -50 0 -47 C1 -50 4 -52 8 -50 C16 -46 10 -34 0 -26Z" fill="#4C1D95" fill-opacity=".85" ${PS2}/>${[0,1,2,3].map(j=>`<circle class="dk" cx="${(j-1.5)*5}" cy="-30" r="${1.8+j%2*.8}" fill="#4C1D95"/>`).join('')}${[0,1,2].map(j=>pStar((j-1)*16,-54+(j%2)*6,['#F472B6','#FDE047','#C4B5FD'][j],3)).join('')}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},...[.06,.12,.18,.24,.3].map((o,k)=>({offset:o,transform:`rotate(${k%2?-7:7}deg) scale(1.03,.97)`})),{offset:.36,transform:'none'},{offset:.44,transform:'scale(1.12,1.1)'},{offset:.5,transform:'scale(.92,.96) translateY(2px)'},{offset:.6,transform:'none'},{offset:.78,transform:`translateY(${-3*a}px)`},{offset:.86,transform:'none'}],{duration:2600,origin:'50% 80%'});
   W(F.querySelector('.ht'),[{transform:'translateY(14px) scale(0)',opacity:0},{offset:.25,transform:`scale(${.9*a})`,opacity:1},{offset:.45,transform:`translateY(-4px) scale(${1.1*a})`},{offset:.8,opacity:.9},{transform:`translateY(-10px) scale(${1.25*a})`,opacity:0}],{duration:1300,delay:1250});
   F.querySelectorAll('.dk').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${a})`,opacity:1},{transform:`translate(${(j-1.5)*9*a}px,${10*a}px) scale(${a})`,opacity:0}],{duration:700,delay:1300+j*70}));
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.35,transform:`scale(${a})`,opacity:1},{transform:`scale(${a}) rotate(140deg)`,opacity:0}],{duration:800,delay:1700+j*110}));
   S('pet-step',0);S('pet-step',260);S('pet-step',520);S('pet-spring',1250);S('pet-chime',1500);S('pet-twinkle',1800)}},
 // Grammaire (backlog JEU-55, in pause with its subject): its own shows too.
 // Flair the detective puppy: sniffs the ground left and right with a magnifying glass, finds a paw print, « wouf ! »
 'grammaire:0':{d:2600,fx:a=>`<g class="lp"><circle cx="-16" cy="-8" r="6" fill="#E0F2FE" fill-opacity=".7" stroke="#2A2340" stroke-width="2"/><path d="M-12 -4 L-7 1" stroke="#78350F" stroke-width="3" stroke-linecap="round"/></g><g class="pp"><circle cx="16" cy="-4" r="3" fill="#78350F"/>${[[-3.4,-3.6],[0,-5],[3.4,-3.6]].map(([x,y])=>`<circle cx="${16+x}" cy="${-4+y}" r="1.4" fill="#78350F"/>`).join('')}</g>${pBubble(10,-40,'wouf !','#B45309','hb')}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.1,transform:'rotate(12deg) translateY(2px)'},{offset:.22,transform:'rotate(-6deg) translateY(2px)'},{offset:.34,transform:'rotate(12deg) translateY(2px)'},{offset:.46,transform:'rotate(-6deg) translateY(2px)'},{offset:.56,transform:'none'},{offset:.64,transform:`translateY(${-7*a}px)`},{offset:.72,transform:'scale(1.06,.94)'},{offset:.8,transform:'none'}],{duration:2600,origin:'50% 90%'});
   W(F.querySelector('.lp'),[{transform:'scale(0)',opacity:0},{offset:.1,transform:`scale(${a})`,opacity:1},{offset:.3,transform:`translateX(${8*a}px) scale(${a})`},{offset:.5,transform:`translateX(${-2*a}px) scale(${a})`},{offset:.7,transform:`translateX(${22*a}px) scale(${1.2*a})`,opacity:1},{opacity:0}],{duration:1500});
   W(F.querySelector('.pp'),[{transform:'scale(0)',opacity:0},{offset:.3,transform:`scale(${1.3*a})`,opacity:1},{offset:.5,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1100,delay:1100});
   W(F.querySelector('.hb'),[{transform:'scale(0)',opacity:0},{offset:.15,transform:`scale(${1.15*a})`,opacity:1},{offset:.25,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1000,delay:1550});
   S('pet-step',100);S('pet-step',450);S('pet-step',800);S('pet-pop',1100);S('pet-hoot',1550)}},
 // Indice the curious kitten: a ball of wool rolls in, it pounces, a big « ? » then « miaou ! »
 'grammaire:1':{d:2700,fx:a=>`<g class="yb"><circle cx="0" cy="-6" r="6" fill="#F472B6" ${PS2}/><path d="M-4 -9 Q0 -4 4 -9 M-5 -5 Q0 0 5 -5" stroke="#BE185D" stroke-width="1" fill="none"/></g><text class="qm" x="-14" y="-36" font-size="16" font-weight="800" fill="#0F766E" font-family="system-ui,sans-serif">?</text>${pBubble(10,-40,'miaou !','#64748B','hb')}`,
  play:(P,F,a,W,S)=>{W(F.querySelector('.yb'),[{transform:`translateX(${40*a}px) rotate(0deg)`,opacity:0},{offset:.1,opacity:1},{offset:.45,transform:'translateX(0) rotate(-360deg)'},{offset:.6,transform:`translateX(${4*a}px) scale(1.1,.85)`},{offset:.85,transform:`translateX(${4*a}px)`,opacity:1},{transform:`translateX(${4*a}px)`,opacity:0}],{duration:1700});
   W(F.querySelector('.qm'),[{transform:'scale(0)',opacity:0},{offset:.25,transform:`scale(${1.3*a})`,opacity:1},{offset:.4,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:900,delay:250});
   W(P,[{transform:'none'},{offset:.12,transform:'rotate(-8deg)'},{offset:.28,transform:'scale(1.05,.86) translateY(2px)'},{offset:.4,transform:`translate(${5*a}px,${-12*a}px) rotate(10deg)`},{offset:.5,transform:'scale(1.08,.9)'},{offset:.6,transform:'none'},{offset:.72,transform:'rotate(-6deg)'},{offset:.82,transform:'none'}],{duration:2700,origin:'50% 90%'});
   W(F.querySelector('.hb'),[{transform:'scale(0)',opacity:0},{offset:.15,transform:`scale(${1.15*a})`,opacity:1},{offset:.25,transform:`scale(${a})`},{offset:.85,opacity:1},{opacity:0}],{duration:1100,delay:1500});
   S('pet-pop',250);S('pet-spring',800);S('pet-thud',1300);S('pet-cry',1500)}},
 // Loupiot the little raccoon: washes its paws in a puff of soap bubbles, shakes them dry, a sparkle
 'grammaire:2':{d:2600,fx:a=>`${[0,1,2,3,4].map(j=>`<g class="bb"><circle cx="${(j-2)*5}" cy="-12" r="${3+j%3}" fill="#A5F3FC" fill-opacity=".45" stroke="#0E7490" stroke-width="1"/><path d="M${(j-2)*5-1.6} -13.6 a2 2 0 0 1 2 -1.4" stroke="#fff" stroke-width="1" fill="none"/></g>`).join('')}${[0,1,2].map(j=>pStar((j-1)*14,-40+(j%2)*6,['#FDE047','#A5F3FC','#F472B6'][j],3)).join('')}`,
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},...[.08,.14,.2,.26,.32,.38].map((o,k)=>({offset:o,transform:`translateX(${k%2?-2:2}px) scale(1.02,.98)`})),{offset:.46,transform:'none'},...[.52,.56,.6,.64].map((o,k)=>({offset:o,transform:`rotate(${k%2?-10:10}deg)`})),{offset:.7,transform:'none'},{offset:.8,transform:`translateY(${-4*a}px)`},{offset:.88,transform:'none'}],{duration:2600,origin:'50% 90%'});
   F.querySelectorAll('.bb').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.2,transform:`scale(${a})`,opacity:1},{offset:.7,transform:`translate(${(j-2)*3*a}px,${-14*a}px) scale(${a})`,opacity:1},{transform:`translate(${(j-2)*3*a}px,${-18*a}px) scale(${1.6*a})`,opacity:0}],{duration:1200,delay:150+j*120}));
   F.querySelectorAll('.st').forEach((e,j)=>W(e,[{transform:'scale(0)',opacity:0},{offset:.35,transform:`scale(${a})`,opacity:1},{transform:`scale(${a}) rotate(140deg)`,opacity:0}],{duration:800,delay:1900+j*110}));
   S('pet-pop',300);S('pet-pop',600);S('pet-pop',900);S('pet-wobble',1350);S('pet-twinkle',1900)}}};
// PAR-26: the three familiars of the first egg each get a small reaction: a happy hop, and bubbles (Corail the axolotl),
// hearts (Noisette the otter) or stars (Croc the dinosaur) rising around it
{const hop=(pic,c)=>({d:1700,fx:a=>[0,1,2].map(j=>`<g class="bh">${pic((j-1)*11,-30-j%2*6,c)}</g>`).join(''),
  play:(P,F,a,W,S)=>{W(P,[{transform:'none'},{offset:.2,transform:'translateY(1px) scale(1.08,.9)'},{offset:.45,transform:'translateY(-9px) scale(.95,1.06)'},{offset:.7,transform:'translateY(0) scale(1.06,.94)'},{transform:'none'}],{duration:1100,origin:'0px 0px'});
   F.querySelectorAll('.bh').forEach((e,j)=>W(e,[{transform:'scale(.3)',opacity:0},{offset:.25,opacity:1},{transform:`translate(${(j-1)*4*a}px,${-16*a}px) scale(1.2)`,opacity:0}],{duration:1100,delay:300+j*160}));S('pop',300);S('bell',500)}});
 const bub=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${c}" opacity=".85" ${PS2}/><circle cx="${x-1}" cy="${y-1}" r=".9" fill="#fff"/>`;
 const heart=(x,y,c)=>`<path d="M${x} ${y+3} C${x-6} ${y-1} ${x-3} ${y-6} ${x} ${y-3} C${x+3} ${y-6} ${x+6} ${y-1} ${x} ${y+3}Z" fill="${c}" ${PS2}/>`;
 Object.assign(PET_FX,{'bonus:0':hop(bub,'#BAE6FD'),'bonus:1':hop(heart,'#F472B6'),'bonus:2':hop((x,y,c)=>pStar(x,y,c,4),'#FDE047')})}
function petReact(g){if(g.classList.contains('preacting'))return;const [cat,i,st]=(g.dataset.p||'').split(':'),R=PET_FX[cat+':'+i],P=g.querySelector('.preact');if(!R||!P||!P.animate)return;track('familier_touche',{c:cat,i:+i});
 if(petAnime(g,cat,+i)){petNewTold(cat,+i,1400);return} // JEU-102
 const a=+st>1?1.5:1,fx=document.createElementNS('http://www.w3.org/2000/svg','g');fx.setAttribute('class','pfx');fx.innerHTML=R.fx(a);{const sh=newLook()&&NL.fxShift&&NL.fxShift[cat+':'+i];if(sh)fx.setAttribute('transform',`translate(${sh[0]*a} ${sh[1]*a})`)}g.appendChild(fx);g.classList.add('preacting');
 const anims=[],timers=[],still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const W=(el,kf,o)=>{if(!el)return;o=Object.assign({fill:'both',easing:'ease-in-out'},o);if(o.origin){el.style.transformOrigin=o.origin;delete o.origin}if(still)o.duration=Math.min(o.duration,300);anims.push(el.animate(kf,o))};
 const S=(n,t)=>timers.push(setTimeout(()=>sfxPet(cat+'-'+i,n),t));
 try{R.play(P,fx,a,W,S)}catch(e){}
 timers.push(setTimeout(()=>{anims.forEach(x=>x.cancel());P.querySelectorAll('.jet').forEach(x=>x.remove());fx.remove();g.classList.remove('preacting')},R.d+150));
 petNewTold(cat,+i,Math.min(R.d,1400))}
// JEU-93
function petNewTold(cat,i,ms){if(petNewTake(cat,i))setTimeout(()=>{if(!battle&&!document.querySelector('.reveal'))petNewSay(cat,i)},ms)}
// one listener for every familiar on every screen; it runs first, so touching the familiar does not press the button it sits in
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('g.pet[data-p]');if(!g)return;
 if(document.body.classList.contains('battle')||g.closest('.arena,.reveal,.duel'))return;e.stopPropagation();e.preventDefault();petReact(g)},true);
// Every familiar she has, and the one that follows her (devoirs.pet: {cat,i}; false = none).
// 4.122 (Glums, backlog JEU-38): once a familiar has grown, she chooses its small or its big form in Mes familiers
// (devoirs.petform: {'<cat>:<i>': 1} = small); the choice holds everywhere it is drawn. grew: it has grown, whatever its form.
const petSmall=(cat,i)=>!!(store.get('devoirs.petform',null)||{})[cat+':'+i];
function setPetSmall(cat,i,small){const f=Object.assign({},store.get('devoirs.petform',null)||{});if(small)f[cat+':'+i]=1;else delete f[cat+':'+i];store.set('devoirs.petform',f)}
function myPets(){const l=[];const b=petBonus();if(b)l.push({cat:'bonus',i:b.i,grew:!!b.g,stage:b.g&&!petSmall('bonus',b.i)?2:1});
 Object.keys(PETS).forEach(cat=>{if(!CATS[cat])return;const st=gearState(cat);st.pets.forEach(i=>{const grew=st.grown.includes(i);l.push({cat,i,grew,stage:grew&&!petSmall(cat,i)?2:1})})});return l}
function myPet(){const ch=store.get('devoirs.pet',null);if(!ch)return null;return myPets().find(p=>p.cat===ch.cat&&p.i===ch.i)||null}

// What the row v of a category brings (its v-th monster), to show and to say. e: a given entry of the ladder, whatever she has won
function rewardOf(cat,v,e=rowLadder(cat,v)[v-1]){if(!e)return null;const k=e[0],j=+e.slice(1),R={k,j,rare:RARITY[k]};
 if(k==='A')return{...R,kind:'item',title:tt('Nouvel accessoire !'),name:itemName(cat,j),say:tt('Nouvel accessoire : {n} !',{n:itemName(cat,j)})};
 if(k==='C')return{...R,kind:'shoes',title:tt('Nouvelles chaussures !'),name:shoeName(cat,j),say:tt('Nouvelles chaussures : {n} !',{n:shoeName(cat,j)})};
 if(k==='R')return{...R,kind:'robe',title:shortsOn()?tt('Nouvel ensemble !'):tt('Nouvelle robe !'),name:robeName(cat,j),say:shortsOn()?tt('Nouvel ensemble : {n} !',{n:robeName(cat,j)}):tt('Nouvelle robe : {n} !',{n:robeName(cat,j)})};
 if(k==='O')return null; // JEU-66: no gold object any more (migration 16)
 if(k==='E'){const f=fxOf(cat,j),nm=f?fxName(f):tt('un effet');return{...R,kind:'fx',title:tt('Nouvel effet de combat !'),name:nm,say:tt('Nouvel effet de combat : {n} !',{n:nm})}}
 if(k==='F')return{...R,kind:'pet',title:tt('Un nouveau familier !'),name:PETS[cat][j].name,say:tt('Un nouveau familier : {n} !',{n:PETS[cat][j].name})};
 if(k==='G')return{...R,kind:'grow',title:tt('Ton familier a grandi !'),name:PETS[cat][j].grown,say:tt('{n} !',{n:PETS[cat][j].grown})};
 if(k==='D'){const d=((window.DECOR||{})[cat]||[])[j];const nm=d?tc(d[0]):tt('un décor');return{...R,kind:'decor',title:tt('Nouveau décor !'),name:nm,say:tt('Nouveau décor pour ton album : {n} !',{n:nm})}}
 if(k==='S'){const n=((window.STK||{})[cat]||[])[j];const nm=n?tc(n[0]):tt('un sticker');return{...R,kind:'sticker',title:tt('Nouveau sticker !'),name:nm,say:tt('Nouveau sticker : {n} !',{n:nm})}}
 if(k==='M'){const nm=miniName(cat);if(!j)return{...R,kind:'mini',title:tt('Un nouveau mini-jeu !'),name:nm,say:tt('Un nouveau mini-jeu : {n} !',{n:nm})};
  // a later tranche of the game's levels (JEU-32): the same reveal, with the levels it opens
  const lv=MINI_CAPS[j-1]+1===MINI_CAPS[j]?tt('niveau {a}',{a:MINI_CAPS[j]}):tt('niveaux {a} et {b}',{a:MINI_CAPS[j-1]+1,b:MINI_CAPS[j]});
  return{...R,kind:'mini',title:tt('De nouveaux niveaux !'),name:nm+' : '+lv,say:tt('De nouveaux niveaux dans {n} : {l} !',{n:nm,l:lv})}}
 return{...R,kind:'theme',title:tt('Un nouveau thème !'),name:tt('Le thème {n}',{n:THEMES[cat][j].name}),say:tt('Un nouveau thème : {n} !',{n:THEMES[cat][j].name})}}
function itemPicture(cat,j){const nw=newLook()&&NL.wear&&NL.wear(cat,'x',j);if(nw)return `<svg viewBox="0 0 120 160" class="itm" aria-hidden="true"><g transform="translate(10 34)">${nw}</g></svg>`;return `<svg viewBox="0 0 120 160" class="itm" aria-hidden="true">${eqd(cat,j,2)}</svg>`}
const petPicture=(cat,j,stage)=>`<svg viewBox="-30 -46 60 50" class="itm pfit" aria-hidden="true">${petGlyph(cat,j,stage)}</svg>`;
const shoePicture=(cat,j)=>newLook()&&NL.wear&&NL.wear(cat,'shoes',j)?`<svg viewBox="0 0 100 100" class="itm" aria-hidden="true">${NL.wear(cat,'shoes',j)}</svg>`:`<svg viewBox="38 126 46 34" class="itm" aria-hidden="true">${shoeSVG(SHOES[cat][j][1],avatar().skin)}</svg>`;

/* Themes: 3 per category, won in the ladder (T). She picks one in Mon personnage (devoirs.theme: {cat,i}) and it
   dresses the whole app: colours, a light pattern, a decor along the top and a few things moving slowly.
   The questions keep their size and contrast; the motion stops with "reduce motion". */
const svgUrl=s=>"url('data:image/svg+xml,"+encodeURIComponent(s).replace(/'/g,'%27')+"')";
/* Themes (4.13, Glums: « l'utilisateur doit être super excité de débloquer un thème »). Each one is a small living
   world: a scene at the top (band) and at the bottom (ground) with parts that move, things floating across, its own
   sparkle where she touches the screen (tap), a burst of its things on every right answer (burst), and a visitor
   that crosses the screen about every 40 s, never during a question (visitor). Everything is drawn here, no files. */
const SO='stroke="#2A2340" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const sv=(vb,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${b}</svg>`;
const FXS={
 star:sv('-10 -10 20 20',tinyStar(0,0,9,'#FDE047')),starp:sv('-10 -10 20 20',tinyStar(0,0,9,'#F472B6')),starb:sv('-10 -10 20 20',tinyStar(0,0,9,'#93C5FD')),
 starw:sv('-10 -10 20 20',tinyStar(0,0,9,'#FFFFFF')),stargold:sv('-10 -10 20 20',tinyStar(0,0,9,'#E0B43A')),starg:sv('-10 -10 20 20',tinyStar(0,0,9,'#7CFC6A')),
 n1:sv('0 0 20 20','<text x="10" y="16" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#C4B5FD">7</text>'),
 n2:sv('0 0 20 20','<text x="10" y="16" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#FDE68A">+</text>'),
 n3:sv('0 0 20 20','<text x="10" y="16" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#F9A8D4">3</text>'),
 shoot:sv('0 0 60 20',`<path d="M4 16 L46 6" stroke="url(#g)" stroke-width="4" stroke-linecap="round"/><defs><linearGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#FDE68A"/></linearGradient></defs>${tinyStar(50,5,6,'#FFF7C2')}`),
 feather:sv('0 0 30 30','<path d="M6 26 Q8 10 24 4 Q22 18 6 26Z" fill="#F3E2B8" stroke="#8B5A2B" stroke-width="1.5"/><path d="M6 26 L20 9" stroke="#8B5A2B" stroke-width="1.2"/>'),
 rune1:sv('0 0 20 20','<path d="M10 2 V18 M10 6 L16 10 M10 10 L4 14" stroke="#B57BFF" stroke-width="2.4" stroke-linecap="round" fill="none"/>'),
 rune2:sv('0 0 20 20','<path d="M4 4 L16 16 M16 4 L4 16 M10 2 V18" stroke="#FFB020" stroke-width="2.4" stroke-linecap="round" fill="none"/>'),
 rune3:sv('0 0 20 20','<circle cx="10" cy="10" r="7" fill="none" stroke="#38BDF8" stroke-width="2.2"/><path d="M10 3 V17" stroke="#38BDF8" stroke-width="2.2"/>'),
 heart:sv('-10 -10 20 20','<path d="M0 6 C-10 -1 -7 -9 0 -4 C7 -9 10 -1 0 6Z" fill="#F472B6" stroke="#2A2340" stroke-width="1.2"/>'),
 heartv:sv('-10 -10 20 20','<path d="M0 6 C-10 -1 -7 -9 0 -4 C7 -9 10 -1 0 6Z" fill="#C4B5FD" stroke="#2A2340" stroke-width="1.2"/>'),
 cloud:sv('0 0 60 30',`<path d="M10 26 Q2 26 3 19 Q4 12 12 13 Q14 4 25 5 Q34 2 38 11 Q48 8 51 16 Q58 17 57 23 Q56 27 50 26 Z" fill="#fff" stroke="#E9D5FF" stroke-width="2"/>`),
 spark:sv('-10 -10 20 20','<path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z" fill="#fff" stroke="#F0ABFC" stroke-width="1"/>'),
 wave:sv('0 0 30 30','<g fill="none" stroke="#2EC4B6" stroke-width="2.4" stroke-linecap="round"><path d="M10 8 Q16 15 10 22"/><path d="M15 4 Q24 15 15 26" opacity=".6"/></g>'),
 note:sv('0 0 20 24','<path d="M14 2 V17" stroke="#FF5CA8" stroke-width="2.4"/><ellipse cx="10" cy="18" rx="4.6" ry="3.4" fill="#FF5CA8"/><path d="M14 2 Q19 5 18 10" stroke="#FF5CA8" stroke-width="2.4" fill="none"/>'),
 noteb:sv('0 0 20 24','<path d="M14 2 V17" stroke="#2EC4B6" stroke-width="2.4"/><ellipse cx="10" cy="18" rx="4.6" ry="3.4" fill="#2EC4B6"/><path d="M14 2 Q19 5 18 10" stroke="#2EC4B6" stroke-width="2.4" fill="none"/>'),
 notey:sv('0 0 20 24','<path d="M14 2 V17" stroke="#FDE047" stroke-width="2.4"/><ellipse cx="10" cy="18" rx="4.6" ry="3.4" fill="#FDE047"/><path d="M14 2 Q19 5 18 10" stroke="#FDE047" stroke-width="2.4" fill="none"/>'),
 plane:sv('0 0 30 30','<path d="M2 14 L28 4 L18 26 L14 17Z" fill="#fff" stroke="#1A1A1A" stroke-width="1.5" stroke-linejoin="round"/><path d="M28 4 L14 17" stroke="#1A1A1A" stroke-width="1.2"/>'),
 la:sv('0 0 20 20','<text x="10" y="16" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="17" fill="#C0392B">A</text>'),
 lb:sv('0 0 20 20','<text x="10" y="16" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="17" fill="#1A1A1A">é</text>'),
 lc:sv('0 0 20 20','<text x="10" y="16" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="17" fill="#2563EB">!</text>'),
 flash:sv('-14 -14 28 28','<path d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3Z" fill="#FFF7C2"/><circle r="4" fill="#fff"/>'),
 conf1:sv('0 0 10 14','<rect width="10" height="14" rx="2" fill="#FF5CA8"/>'),conf2:sv('0 0 10 14','<rect width="10" height="14" rx="2" fill="#FDE047"/>'),conf3:sv('0 0 10 14','<rect width="10" height="14" rx="2" fill="#2EC4B6"/>'),
 bfly:sv('-15 -12 30 24','<g class="wing"><path d="M0 0 Q-12 -14 -13 -2 Q-12 6 0 0Z M0 0 Q12 -14 13 -2 Q12 6 0 0Z" fill="#F59E0B" stroke="#2A2340" stroke-width="1.2"/><path d="M0 1 Q-8 10 -3 10 Q0 8 0 1Z M0 1 Q8 10 3 10 Q0 8 0 1Z" fill="#FDE047" stroke="#2A2340" stroke-width="1.2"/></g><path d="M0 -4 V7" stroke="#2A2340" stroke-width="2"/>'),
 bflyb:sv('-15 -12 30 24','<g class="wing"><path d="M0 0 Q-12 -14 -13 -2 Q-12 6 0 0Z M0 0 Q12 -14 13 -2 Q12 6 0 0Z" fill="#60A5FA" stroke="#2A2340" stroke-width="1.2"/><path d="M0 1 Q-8 10 -3 10 Q0 8 0 1Z M0 1 Q8 10 3 10 Q0 8 0 1Z" fill="#F472B6" stroke="#2A2340" stroke-width="1.2"/></g><path d="M0 -4 V7" stroke="#2A2340" stroke-width="2"/>'),
 leaf:sv('0 0 24 24','<path d="M3 21 Q4 6 21 3 Q19 19 3 21Z" fill="#43A047" stroke="#1B5E20" stroke-width="1.4"/><path d="M3 21 L16 8" stroke="#1B5E20" stroke-width="1.2"/>'),
 leafy:sv('0 0 24 24','<path d="M3 21 Q4 6 21 3 Q19 19 3 21Z" fill="#9CCC65" stroke="#33691E" stroke-width="1.4"/><path d="M3 21 L16 8" stroke="#33691E" stroke-width="1.2"/>'),
 hib:sv('-12 -12 24 24',`${[0,72,144,216,288].map(a=>`<ellipse cx="${(6*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(6*Math.sin(a*Math.PI/180)).toFixed(1)}" rx="5.5" ry="4" transform="rotate(${a} ${(6*Math.cos(a*Math.PI/180)).toFixed(1)} ${(6*Math.sin(a*Math.PI/180)).toFixed(1)})" fill="#FF4F8B" stroke="#2A2340" stroke-width="1"/>`).join('')}<circle r="2.6" fill="#FDE047"/>`),
 fish:sv('0 0 34 20','<path d="M4 10 Q14 0 24 10 Q14 20 4 10Z" fill="#F97316" stroke="#2A2340" stroke-width="1.4"/><path d="M24 10 L32 4 L32 16Z" fill="#FDBA74" stroke="#2A2340" stroke-width="1.4"/><circle cx="9.5" cy="8.5" r="1.4" fill="#2A2340"/><path d="M13 4 V16" stroke="#fff" stroke-width="2"/>'),
 fishb:sv('0 0 34 20','<path d="M4 10 Q14 0 24 10 Q14 20 4 10Z" fill="#FDE047" stroke="#2A2340" stroke-width="1.4"/><path d="M24 10 L32 4 L32 16Z" fill="#60A5FA" stroke="#2A2340" stroke-width="1.4"/><circle cx="9.5" cy="8.5" r="1.4" fill="#2A2340"/>'),
 jelly:sv('-14 -14 28 32',`<path d="M-11 0 Q-11 -12 0 -12 Q11 -12 11 0 Q8 2 5 0 Q2 2 0 0 Q-3 2 -5 0 Q-8 2 -11 0Z" fill="#F0ABFC" fill-opacity=".85" stroke="#A21CAF" stroke-width="1.2"/><g class="tent" fill="none" stroke="#C026D3" stroke-width="1.4" stroke-linecap="round"><path d="M-7 1 q-2 6 0 12"/><path d="M-2 1 q2 6 0 14"/><path d="M3 1 q-2 6 0 12"/><path d="M8 1 q2 6 0 10"/></g><circle cx="-4" cy="-5" r="1.2" fill="#2A2340"/><circle cx="4" cy="-5" r="1.2" fill="#2A2340"/>`),
 bub:sv('0 0 20 20','<circle cx="10" cy="10" r="8" fill="#fff" fill-opacity=".35" stroke="#1E88C8" stroke-width="1.4"/><circle cx="7" cy="7" r="2" fill="#fff"/>'),
 snow:sv('-10 -10 20 20','<path d="M0 -8V8M-7 -4L7 4M-7 4L7 -4" stroke="#7FB8E6" stroke-width="2" stroke-linecap="round"/><path d="M-2 -6 L0 -4 L2 -6 M-2 6 L0 4 L2 6" stroke="#7FB8E6" stroke-width="1.4" fill="none"/>'),
 snoww:sv('-10 -10 20 20','<path d="M0 -8V8M-7 -4L7 4M-7 4L7 -4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>'),
 bubn1:sv('0 0 20 20','<circle cx="10" cy="10" r="8" fill="#7CFC6A" fill-opacity=".35" stroke="#7CFC6A" stroke-width="1.6"/><circle cx="7" cy="7" r="2" fill="#fff"/>'),
 bubn2:sv('0 0 20 20','<circle cx="10" cy="10" r="8" fill="#FF4FD8" fill-opacity=".35" stroke="#FF4FD8" stroke-width="1.6"/><circle cx="7" cy="7" r="2" fill="#fff"/>'),
 bubn3:sv('0 0 20 20','<circle cx="10" cy="10" r="8" fill="#38BDF8" fill-opacity=".35" stroke="#38BDF8" stroke-width="1.6"/><circle cx="7" cy="7" r="2" fill="#fff"/>'),
 atom:sv('-14 -14 28 28','<g fill="none" stroke="#7CFC6A" stroke-width="1.6"><ellipse rx="12" ry="4.5"/><ellipse rx="12" ry="4.5" transform="rotate(60)"/><ellipse rx="12" ry="4.5" transform="rotate(120)"/></g><circle r="3" fill="#FF4FD8"/>'),
 petal:sv('-8 -8 16 16','<path d="M0 -7 Q7 0 0 7 Q-7 0 0 -7Z" fill="#F9A8D4" stroke="#DB2777" stroke-width="1"/>'),
 petaly:sv('-8 -8 16 16','<path d="M0 -7 Q7 0 0 7 Q-7 0 0 -7Z" fill="#FDE68A" stroke="#D97706" stroke-width="1"/>'),
 flower:sv('-12 -12 24 24',`${[0,72,144,216,288].map(a=>`<circle cx="${(6*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(6*Math.sin(a*Math.PI/180)).toFixed(1)}" r="4.6" fill="#F472B6" stroke="#2A2340" stroke-width="1"/>`).join('')}<circle r="3.4" fill="#FDE047" stroke="#2A2340" stroke-width="1"/>`),
 bee:sv('-12 -12 24 24','<ellipse class="wing" cx="-3" cy="-7" rx="4" ry="3" fill="#E0F2FE" stroke="#2A2340" stroke-width="1"/><ellipse class="wing" cx="3" cy="-7" rx="4" ry="3" fill="#E0F2FE" stroke="#2A2340" stroke-width="1"/><ellipse cx="0" cy="0" rx="8" ry="6" fill="#FACC15" stroke="#2A2340" stroke-width="1.4"/><path d="M-2 -6 V6 M3 -5.5 V5.5" stroke="#2A2340" stroke-width="2"/><circle cx="6" cy="-1" r="1" fill="#2A2340"/>'),
 bug:sv('-12 -10 24 20','<circle cx="0" cy="1" r="8" fill="#E5484D" stroke="#2A2340" stroke-width="1.4"/><path d="M0 -7 V9" stroke="#2A2340" stroke-width="1.2"/><circle cx="-4" cy="-1" r="1.6" fill="#2A2340"/><circle cx="4" cy="3" r="1.6" fill="#2A2340"/><circle cx="-3" cy="5" r="1.3" fill="#2A2340"/><circle cx="0" cy="-8" r="3.4" fill="#2A2340"/>'),
 planet:sv('-16 -12 32 24','<circle r="8" fill="#F97316" stroke="#2A2340" stroke-width="1.2"/><ellipse rx="15" ry="4" fill="none" stroke="#FDE68A" stroke-width="2.2" transform="rotate(-15)"/>'),
 planetb:sv('-10 -10 20 20','<circle r="8" fill="#60A5FA" stroke="#2A2340" stroke-width="1.2"/><path d="M-6 -2 Q0 -6 6 -1 M-5 3 Q1 1 6 4" stroke="#BFDBFE" stroke-width="1.6" fill="none"/>'),
 rocket:sv('0 0 40 40','<g transform="rotate(45 20 20)"><path d="M20 2 Q30 12 28 28 H12 Q10 12 20 2Z" fill="#F3F4F6" stroke="#2A2340" stroke-width="1.8"/><circle cx="20" cy="15" r="4" fill="#93C5FD" stroke="#2A2340" stroke-width="1.5"/><path d="M12 22 L6 30 H12Z M28 22 L34 30 H28Z" fill="#E5484D" stroke="#2A2340" stroke-width="1.5"/><path class="jetf" d="M15 28 Q20 40 25 28Z" fill="#F97316"/></g>'),
 astro:sv('-16 -20 32 40',`<g transform="rotate(-15)"><rect x="-7" y="-2" width="14" height="16" rx="5" fill="#F3F4F6" ${SO}/><circle cy="-8" r="9" fill="#F3F4F6" ${SO}/><rect x="-6" y="-12" width="12" height="8" rx="4" fill="#1E3A8A"/><path d="M-3 -10 L0 -9" stroke="#fff" stroke-width="1.4"/><path d="M-7 2 L-13 -4 M7 2 L13 8" ${SO} stroke-width="3.4"/><path d="M-4 14 V19 M4 14 V19" ${SO} stroke-width="3.4"/></g>`)};
// visitors: drawn facing right, about 100 wide
const VIS={
 comet:sv('0 0 160 50',`<path d="M10 25 Q60 10 130 22 Q60 34 10 25Z" fill="url(#ct)"/><defs><linearGradient id="ct"><stop offset="0" stop-color="#F472B6" stop-opacity="0"/><stop offset=".5" stop-color="#A78BFA" stop-opacity=".6"/><stop offset="1" stop-color="#FDE68A"/></linearGradient></defs><circle cx="134" cy="23" r="10" fill="#FFF7C2"/><circle cx="134" cy="23" r="16" fill="#FDE68A" opacity=".35"/>${tinyStar(100,10,4,'#fff')}${tinyStar(80,38,3,'#fff')}`),
 broom:sv('0 0 120 70',`<path d="M10 44 L92 36" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/><path d="M8 44 L-2 30 M8 44 L-4 40 M8 44 L-2 52 M8 44 L4 58 M8 44 L0 46" stroke="#E0B43A" stroke-width="3" stroke-linecap="round"/><g transform="translate(56 6)"><path d="M-14 30 L0 0 L14 30Z" fill="#6D28D9" ${SO}/><rect x="-18" y="28" width="36" height="5" rx="2.5" fill="#6D28D9" ${SO}/>${tinyStar(2,16,4,'#FDE047')}</g><g class="vsp">${tinyStar(20,20,4,'#FDE047')}${tinyStar(34,58,3,'#F472B6')}${tinyStar(4,10,3,'#fff')}</g>`),
 unicorn:sv('0 0 120 100',`<path d="M18 50 Q6 46 4 58 Q10 56 14 62 Q8 66 14 72 Q20 62 24 58Z" fill="#F0ABFC" ${SO}/><ellipse cx="50" cy="58" rx="30" ry="18" fill="#fff" ${SO}/><g class="leg1"><path d="M32 70 V92 M44 72 V92" ${SO} stroke-width="6"/></g><g class="leg2"><path d="M58 72 V92 M70 70 V92" ${SO} stroke-width="6"/></g><path d="M68 50 L80 22 L98 26 L102 40 L88 44 L80 62Z" fill="#fff" ${SO}/><path d="M92 24 L104 2 L98 26Z" fill="#FDE047" ${SO}/><path d="M80 22 Q66 16 64 34 Q70 30 72 40 Q66 42 70 52 Q76 40 80 34Z" fill="#A78BFA" ${SO}/><path d="M80 22 Q74 26 72 36" stroke="#F472B6" stroke-width="3" fill="none"/><circle cx="92" cy="32" r="2.2" fill="#2A2340"/><circle cx="96" cy="38" r="2" fill="#F9A8D4"/>`),
 vinyl:sv('0 0 100 100',`<g class="vroll"><circle cx="50" cy="50" r="44" fill="#1F2937" ${SO}/><circle cx="50" cy="50" r="34" fill="none" stroke="#374151" stroke-width="2"/><circle cx="50" cy="50" r="24" fill="none" stroke="#374151" stroke-width="2"/><circle cx="50" cy="50" r="14" fill="#FF5CA8"/><circle cx="50" cy="50" r="3" fill="#fff"/><path d="M20 30 Q30 18 44 14" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/></g>`),
 bigplane:sv('0 0 110 60',`<path d="M4 30 L104 6 L66 54 L52 36Z" fill="#fff" stroke="#1A1A1A" stroke-width="2" stroke-linejoin="round"/><path d="M104 6 L52 36 L48 50 L60 42" fill="#E5E7EB" stroke="#1A1A1A" stroke-width="2" stroke-linejoin="round"/><text x="60" y="26" font-family="Georgia,serif" font-size="9" font-weight="700" fill="#C0392B" transform="rotate(-14 60 26)">EXTRA !</text>`),
 guitar:sv('0 0 120 60',`<g transform="rotate(-20 60 30)"><path d="M30 30 Q14 12 4 22 Q-2 30 4 38 Q14 48 30 30Z M30 30 Q40 18 48 26 Q52 30 48 34 Q40 42 30 30Z" fill="#FF5CA8" ${SO}/><circle cx="18" cy="30" r="4" fill="#2A2340"/><rect x="40" y="27" width="62" height="6" fill="#8B5A2B" ${SO}/><rect x="100" y="24" width="14" height="12" rx="3" fill="#2A2340"/></g>${tinyStar(100,8,5,'#FDE047')}${tinyStar(20,52,4,'#2EC4B6')}`),
 toucan:sv('0 0 110 70',`<g class="wingf"><path d="M34 30 Q20 6 6 14 Q14 24 30 38Z" fill="#111827" ${SO}/></g><ellipse cx="44" cy="40" rx="22" ry="16" fill="#111827" ${SO}/><ellipse cx="54" cy="40" rx="10" ry="10" fill="#FDE047"/><path d="M62 32 Q92 24 104 34 Q96 46 62 44Z" fill="#F97316" ${SO}/><path d="M62 38 Q86 36 102 36" stroke="#2A2340" stroke-width="1.4"/><circle cx="58" cy="34" r="3" fill="#fff" ${SO} stroke-width="1"/><circle cx="58.6" cy="34" r="1.4" fill="#2A2340"/><path d="M22 46 L8 52 L14 44Z" fill="#111827" ${SO}/>`),
 whale:sv('0 0 160 90',`<path d="M10 50 Q14 20 60 20 Q120 18 140 46 Q150 40 156 30 Q158 48 150 56 Q156 66 154 78 Q144 66 136 62 Q110 80 60 78 Q14 76 10 50Z" fill="#4F7CC4" ${SO}/><path d="M20 60 Q60 76 120 66" fill="none" stroke="#D7E6FA" stroke-width="5"/><circle cx="34" cy="42" r="3.4" fill="#2A2340"/><path d="M24 56 Q32 60 40 56" stroke="#2A2340" stroke-width="2" fill="none"/><g class="spt"><path d="M50 18 Q46 4 38 0 M50 18 Q52 2 60 -2 M50 18 Q58 8 68 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`),
 penguin:sv('0 0 110 70',`<g transform="rotate(-80 50 50)"><ellipse cx="50" cy="40" rx="15" ry="24" fill="#1F2937" ${SO}/><ellipse cx="50" cy="44" rx="9" ry="17" fill="#fff"/><circle cx="45" cy="26" r="2" fill="#fff"/><circle cx="55" cy="26" r="2" fill="#fff"/><circle cx="45.6" cy="26" r="1" fill="#2A2340"/><circle cx="55.6" cy="26" r="1" fill="#2A2340"/><path d="M47 30 L53 30 L50 35Z" fill="#F59E0B"/><path d="M36 40 L28 54 M64 40 L72 54" stroke="#1F2937" stroke-width="6" stroke-linecap="round"/><path d="M44 64 L40 68 M56 64 L60 68" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/></g><g class="vsp" fill="#fff" stroke="#93C5FD" stroke-width="1">${[0,1,2,3].map(j=>`<circle cx="${6+j*5}" cy="${56-j%2*6}" r="${3-j*.4}"/>`).join('')}</g>`),
 robot:sv('0 0 100 110',`<path d="M50 6 V18" ${SO} stroke-width="3"/><circle class="bulb" cx="50" cy="6" r="5" fill="#FF4FD8" ${SO}/><rect x="26" y="18" width="48" height="34" rx="10" fill="#94A3B8" ${SO}/><circle cx="40" cy="34" r="7" fill="#7CFC6A" ${SO}/><circle cx="60" cy="34" r="7" fill="#7CFC6A" ${SO}/><circle cx="40" cy="34" r="2.6" fill="#2A2340"/><circle cx="60" cy="34" r="2.6" fill="#2A2340"/><path d="M42 46 H58" stroke="#2A2340" stroke-width="2.4"/><rect x="30" y="54" width="40" height="30" rx="6" fill="#CBD5E1" ${SO}/><circle cx="50" cy="68" r="6" fill="#FDE047" ${SO}/><path d="M30 62 L14 52 M70 62 L86 52" ${SO} stroke-width="4"/><g class="vroll"><circle cx="50" cy="94" r="12" fill="#475569" ${SO}/><path d="M50 84 V104 M40 94 H60" stroke="#94A3B8" stroke-width="2.4"/></g>`),
 snail:sv('0 0 110 70',`<path d="M8 60 Q50 64 92 58 Q94 50 86 50 L30 52 Q14 50 8 60Z" fill="#A3E635" ${SO}/><path d="M86 52 Q92 30 86 26 M92 52 Q100 32 96 28" ${SO} stroke-width="2.4" fill="none"/><circle cx="86" cy="25" r="3" fill="#2A2340"/><circle cx="96" cy="27" r="3" fill="#2A2340"/><path d="M84 46 Q88 48 92 46" stroke="#2A2340" stroke-width="1.6" fill="none"/><circle cx="48" cy="34" r="22" fill="#F59E0B" ${SO}/><path d="M48 34 m-14 0 a14 14 0 1 1 28 0 a10 10 0 1 1 -20 0 a6 6 0 1 1 12 0" fill="none" stroke="#B45309" stroke-width="2.6"/><circle cx="64" cy="18" r="3" fill="#F472B6"/>`),
 ufo:sv('0 0 120 110',`<path class="beam" d="M44 40 L22 108 H98 L76 40Z" fill="#7CFC6A" opacity=".3"/><ellipse cx="60" cy="24" rx="18" ry="16" fill="#BAE6FD" ${SO}/><circle cx="60" cy="24" r="6" fill="#7CFC6A" ${SO}/><circle cx="58" cy="22" r="1.6" fill="#2A2340"/><circle cx="63" cy="22" r="1.6" fill="#2A2340"/><ellipse cx="60" cy="36" rx="44" ry="12" fill="#9CA3AF" ${SO}/><g class="lights">${[24,42,60,78,96].map((x,j)=>`<circle cx="${x}" cy="38" r="3.6" fill="${['#FDE047','#FF4FD8','#7CFC6A','#38BDF8','#FDE047'][j]}"/>`).join('')}</g>`)};
const THEMES={
 maths:[
  {name:tt('Nuit des étoiles filantes'),dark:1,v:{bg:'#170F3D',paper:'#251B5C',ink:'#F3F0FF',muted:'#C2B8F0',line:'#3E3484',accent:'#FFD84D','accent-ink':'#170F3D'},
   pat:sv('0 0 90 90','<g fill="#fff"><circle cx="10" cy="14" r="1.2"/><circle cx="62" cy="30" r=".9"/><circle cx="35" cy="70" r="1.1"/><circle cx="80" cy="78" r=".8"/></g>').replace('<svg ','<svg width="90" height="90" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMaxYMin meet"><g class="k-bob"><circle cx="340" cy="52" r="34" fill="#FDE68A"/><circle cx="352" cy="44" r="5" fill="#F5C542"/><circle cx="328" cy="66" r="4" fill="#F5C542"/><g class="k-blink"><path d="M322 48 q4 -4 8 0" stroke="#2A2340" stroke-width="2.6" fill="none" stroke-linecap="round"/></g><path d="M346 48 q4 -4 8 0" stroke="#2A2340" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M330 60 q8 8 16 0" stroke="#2A2340" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="324" cy="58" r="3.4" fill="#F9A8D4"/><circle cx="356" cy="58" r="3.4" fill="#F9A8D4"/></g>${[[260,24,6],[220,70,4],[290,92,4],[392,100,5],[180,30,5]].map(([x,y,r],j)=>`<g class="k-tw" style="--j:${j}">${tinyStar(x,y,r,j%2?'#fff':'#FDE047')}</g>`).join('')}</svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 80" preserveAspectRatio="xMidYMax slice"><path d="M0 50 Q60 30 120 46 T240 42 T400 40 V80 H0Z" fill="#2B2070"/><path d="M0 64 Q80 48 160 62 T320 56 T400 60 V80 H0Z" fill="#3A2C8C"/>${[[60,44],[300,40]].map(([x,y],j)=>`<g><rect x="${x}" y="${y-14}" width="18" height="16" fill="#1B1450"/><path d="M${x-3} ${y-14} L${x+9} ${y-24} L${x+21} ${y-14}Z" fill="#1B1450"/><rect class="k-glow" style="--j:${j}" x="${x+6}" y="${y-9}" width="6" height="6" fill="#FDE047"/></g>`).join('')}</svg>`,
   fl:[['shoot','shoot',70,4,70],['shoot','shoot',30,12,54],['n1','drift',8,44,26],['n2','drift',70,62,24],['n3','drift',40,78,24],['star','tw',92,30,18],['starw','tw',4,66,14],['starp','tw',86,58,14]],
   tap:['star','starw','starp'],burst:['star','starw','starp','starb'],visitor:{g:'comet',m:'fly',w:220,y:14}},
  {name:tt('Grimoire enchanté'),v:{bg:'#F3E4C2',paper:'#FCF4E0',ink:'#3B2A1A',muted:'#76603F',line:'#DCC89A',accent:'#7C3AED','accent-ink':'#FFFFFF'},
   pat:sv('0 0 120 120','<g fill="none" stroke="#B08A4A" stroke-width="1.2" opacity=".45"><path d="M20 30 q10-14 20 0 t20 0"/><circle cx="88" cy="84" r="8"/><path d="M84 84 h8 M88 80 v8"/></g>').replace('<svg ','<svg width="120" height="120" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" preserveAspectRatio="xMidYMin slice"><path d="M0 0 H400 V18 Q300 34 200 18 Q100 34 0 18Z" fill="#6D28D9" opacity=".2"/>${[40,110,290,360].map((x,j)=>`<g><path d="M${x} 6 V${24+j%2*16}" stroke="#8B5A2B" stroke-width="1.4"/><rect x="${x-6}" y="${24+j%2*16}" width="12" height="26" rx="2" fill="#FFF7E6" stroke="#8B5A2B" stroke-width="1.6"/><g class="k-flick" style="--j:${j}"><path d="M${x} ${10+j%2*16} q-6 8 0 13 q6 -5 0 -13Z" fill="#FFB020"/><path d="M${x} ${15+j%2*16} q-3 4 0 7 q3 -3 0 -7Z" fill="#FFF3B0"/></g></g>`).join('')}${[[170,40,'#B57BFF'],[230,56,'#FFB020'],[200,22,'#38BDF8']].map(([x,y,c],j)=>`<g class="k-tw" style="--j:${j}">${tinyStar(x,y,6,c)}</g>`).join('')}</svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 90" preserveAspectRatio="xMidYMax slice"><g ${SO}><rect x="10" y="70" width="90" height="14" rx="3" fill="#B91C1C"/><rect x="18" y="56" width="76" height="14" rx="3" fill="#1D4ED8"/><rect x="14" y="42" width="70" height="14" rx="3" fill="#15803D"/><path d="M300 84 h80 l-6 -10 h-68Z" fill="#8B5A2B"/><circle cx="340" cy="52" r="24" fill="#C4B5FD" fill-opacity=".85"/></g><circle class="k-glow" cx="340" cy="52" r="14" fill="#fff" opacity=".6"/><g class="k-tw">${tinyStar(330,44,4,'#fff')}</g><path d="M150 84 q20 -30 40 -6 q10 -20 30 0" fill="none" stroke="#7C3AED" stroke-width="2" stroke-dasharray="3 5" opacity=".6"/></svg>`,
   fl:[['feather','fall',85,0,30],['rune1','tw',6,40,22],['rune2','tw',92,64,22],['rune3','tw',10,80,20],['stargold','tw',50,90,14]],
   tap:['rune1','rune2','rune3','stargold'],burst:['stargold','rune1','rune2','rune3'],visitor:{g:'broom',m:'fly',w:170,y:20}},
  {name:tt('Pays des licornes'),sparkle:1,v:{bg:'#FFF1FA',paper:'#FFFFFF',ink:'#3A2A4A',muted:'#7A6A8A',line:'#F5D0E8',accent:'#D946A0','accent-ink':'#FFFFFF'},
   pat:sv('0 0 80 80',`<g opacity=".35">${tinyStar(14,16,5,'#F9A8D4')}${tinyStar(56,50,4,'#A5B4FC')}<circle cx="60" cy="14" r="3" fill="#FDE68A"/><circle cx="20" cy="62" r="2.6" fill="#A7F3D0"/></g>`).replace('<svg ','<svg width="80" height="80" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" preserveAspectRatio="xMidYMin slice">${['#FCA5A5','#FDBA74','#FDE68A','#86EFAC','#93C5FD','#C4B5FD'].map((c,j)=>`<path d="M${40+j*9} 120 A${160-j*9} ${110-j*9} 0 0 1 ${360-j*9} 120" fill="none" stroke="${c}" stroke-width="9" opacity=".8"/>`).join('')}<g class="k-bob"><path d="M20 112 q-14 0 -12 -12 q2 -10 14 -8 q6 -14 22 -8 q14 -2 14 12 q10 2 6 12Z" fill="#fff" stroke="#F5D0E8" stroke-width="2"/></g><g class="k-bob" style="--j:1"><path d="M352 112 q-14 0 -12 -12 q2 -10 14 -8 q6 -14 22 -8 q14 -2 14 12 q10 2 6 12Z" fill="#fff" stroke="#F5D0E8" stroke-width="2"/></g></svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 80" preserveAspectRatio="xMidYMax slice"><path d="M0 56 Q50 36 100 54 T200 50 T300 52 T400 48 V80 H0Z" fill="#FBCFE8"/><path d="M0 66 Q70 54 140 66 T280 62 T400 64 V80 H0Z" fill="#DDD6FE"/>${[[60,40,'#F472B6'],[330,38,'#60A5FA'],[200,44,'#FDE047']].map(([x,y,c],j)=>`<g class="k-sway" style="--j:${j}"><path d="M${x} ${y+30} V${y}" stroke="#fff" stroke-width="3"/><circle cx="${x}" cy="${y-8}" r="10" fill="${c}" ${SO}/><path d="M${x} ${y-8} m-6 0 a6 6 0 1 1 6 6" fill="none" stroke="#fff" stroke-width="2"/></g>`).join('')}</svg>`,
   fl:[['cloud','drift',0,30,80],['cloud','drift',0,60,60],['heart','rise',8,100,20],['heartv','rise',88,100,18],['starp','tw',6,40,16],['spark','tw',92,55,16],['spark','tw',50,86,14]],
   tap:['spark','starp','heart','heartv'],burst:['heart','starp','spark','heartv','star'],visitor:{g:'unicorn',m:'walk',w:150,y:'b'}}],
 dictee:[
  {name:tt('Studio radio'),dark:1,v:{bg:'#0F1E2A',paper:'#1B3343',ink:'#E8F6FA',muted:'#A3C6D2',line:'#2E4D5D',accent:'#2EF2DC','accent-ink':'#0B1A22'},
   pat:sv('0 0 70 70','<g fill="#2EC4B6" opacity=".18"><rect x="8" y="30" width="4" height="12" rx="2"/><rect x="15" y="24" width="4" height="24" rx="2"/><rect x="22" y="32" width="4" height="8" rx="2"/></g>').replace('<svg ','<svg width="70" height="70" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice"><g>${Array.from({length:40},(_,j)=>`<rect class="k-eq" style="--j:${j%7}" x="${j*10+2}" y="0" width="6" height="${30+(j*37%50)}" rx="3" fill="${['#2EF2DC','#FF5CA8','#FDE047'][j%3]}" opacity=".35"/>`).join('')}</g><g transform="translate(300 30)"><rect width="88" height="30" rx="8" fill="#2A0A12" stroke="#FF3B5C" stroke-width="3"/><text class="k-onair" x="44" y="21" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="900" font-size="16" fill="#FF3B5C">ON AIR</text></g></svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100" preserveAspectRatio="xMidYMax slice"><g ${SO}><rect x="14" y="30" width="44" height="66" rx="6" fill="#1F2937"/><circle class="k-thump" cx="36" cy="54" r="14" fill="#374151"/><circle cx="36" cy="54" r="5" fill="#111827"/><circle cx="36" cy="82" r="8" fill="#374151"/><rect x="342" y="30" width="44" height="66" rx="6" fill="#1F2937"/><circle class="k-thump" style="--j:1" cx="364" cy="54" r="14" fill="#374151"/><circle cx="364" cy="54" r="5" fill="#111827"/><circle cx="364" cy="82" r="8" fill="#374151"/><path d="M200 96 V64" stroke-width="4"/><rect x="190" y="34" width="20" height="32" rx="10" fill="#9CA3AF"/></g><path d="M192 44 H208 M192 50 H208 M192 56 H208" stroke="#4B5563" stroke-width="1.6"/></svg>`,
   fl:[['wave','tw',4,50,30],['wave','tw',92,70,30],['noteb','rise',10,100,20],['note','rise',86,100,18],['notey','rise',50,100,16]],
   tap:['noteb','note','notey','wave'],burst:['noteb','note','notey','star'],visitor:{g:'vinyl',m:'roll',w:90,y:'b'}},
  {name:tt('La Gazette'),v:{bg:'#F1EEE6',paper:'#FFFFFF',ink:'#1A1A1A',muted:'#555555',line:'#D6D0C2',accent:'#C0392B','accent-ink':'#FFFFFF'},
   pat:sv('0 0 140 60','<g stroke="#9C9486" stroke-width="2" opacity=".22"><path d="M6 10h56M6 18h56M6 26h40M78 10h56M78 18h56M78 26h48M6 42h56M6 50h44M78 42h56M78 50h56"/></g>').replace('<svg ','<svg width="140" height="60" '),
   band:nm=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 70" preserveAspectRatio="xMaxYMin meet"><rect x="170" y="0" width="230" height="66" fill="#FFFDF7" opacity=".92"/><text x="390" y="15" text-anchor="end" font-family="Georgia,serif" font-size="11" font-weight="700" fill="#1A1A1A" letter-spacing="1.5">LA GAZETTE DES MONSTRES</text><path d="M176 20 H396 M176 23 H396" stroke="#1A1A1A" stroke-width="1"/><g class="k-headline"><rect x="182" y="28" width="210" height="22" fill="#C0392B"/><text x="287" y="43.5" text-anchor="middle" font-family="Georgia,serif" font-size="${nm&&nm.length>8?9.5:11}" font-weight="900" fill="#fff">EXTRA ! ${esc((nm||'NOTRE HÉROÏNE').toUpperCase())} A GAGNÉ !</text></g><path d="M182 58 h60 M252 58 h60 M322 58 h70" stroke="#9C9486" stroke-width="3"/></svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 90" preserveAspectRatio="xMidYMax slice"><g stroke="#1A1A1A" stroke-width="1.4"><rect x="10" y="66" width="80" height="18" fill="#fff" transform="rotate(-4 50 75)"/><rect x="16" y="52" width="74" height="16" fill="#F7F3E8" transform="rotate(3 50 60)"/><rect x="310" y="62" width="76" height="20" fill="#fff"/></g><g transform="translate(330 30)"><rect x="0" y="10" width="44" height="28" rx="5" fill="#374151" stroke="#1A1A1A" stroke-width="1.6"/><circle cx="22" cy="24" r="9" fill="#9CA3AF" stroke="#1A1A1A" stroke-width="1.6"/><rect x="6" y="4" width="12" height="8" fill="#374151" stroke="#1A1A1A" stroke-width="1.6"/><g class="k-flash"><circle cx="12" cy="8" r="14" fill="#FFF7C2" opacity=".9"/>${tinyStar(12,8,10,'#fff')}</g></g></svg>`,
   fl:[['plane','drift',0,30,34],['plane','drift',0,64,26],['la','fall',20,0,22],['lb','fall',60,0,20],['lc','fall',84,0,20]],
   tap:['la','lb','lc','flash'],burst:['la','lb','lc','flash','stargold'],visitor:{g:'bigplane',m:'fly',w:150,y:24}},
  {name:tt('Concert pop star'),dark:1,v:{bg:'#1A0B30',paper:'#2B1650',ink:'#FFF3FB',muted:'#D3BDF2',line:'#4A2C7A',accent:'#FF5CA8','accent-ink':'#1A0B30'},
   pat:sv('0 0 90 90','<g fill="#FF5CA8" opacity=".16"><ellipse cx="18" cy="30" rx="5" ry="3.6"/><rect x="21.5" y="8" width="2" height="22"/><ellipse cx="66" cy="72" rx="5" ry="3.6"/><rect x="69.5" y="50" width="2" height="22"/></g>').replace('<svg ','<svg width="90" height="90" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160" preserveAspectRatio="xMidYMin slice"><g class="k-beam"><path d="M40 0 L0 160 H90Z" fill="#FDE68A" opacity=".32"/></g><g class="k-beam" style="--j:1"><path d="M360 0 L310 160 H400Z" fill="#F0ABFC" opacity=".32"/></g><g class="k-beam" style="--j:2"><path d="M200 0 L160 160 H240Z" fill="#7DD3FC" opacity=".24"/></g><path d="M200 0 V20" stroke="#9CA3AF" stroke-width="2"/><g class="k-spin"><circle cx="200" cy="38" r="18" fill="#C7CCD6"/>${Array.from({length:12},(_,j)=>`<rect x="${186+(j%4)*8}" y="${24+Math.floor(j/4)*9}" width="6" height="7" fill="${['#fff','#93C5FD','#F9A8D4','#E5E7EB'][j%4]}" opacity=".85"/>`).join('')}</g></svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 90" preserveAspectRatio="xMidYMax slice">${Array.from({length:14},(_,j)=>`<g class="k-crowd" style="--j:${j%4}"><circle cx="${14+j*29}" cy="${66-j%3*4}" r="11" fill="#0D0520"/><path d="M${8+j*29} ${60-j%3*4} L${2+j*29} ${38-j%3*4} M${20+j*29} ${60-j%3*4} L${26+j*29} ${40-j%3*4}" stroke="#0D0520" stroke-width="5" stroke-linecap="round"/></g>`).join('')}<rect y="74" width="400" height="16" fill="#0D0520"/></svg>`,
   fl:[['note','rise',8,100,22],['notey','rise',88,100,20],['noteb','rise',50,100,18],['conf1','fall',20,0,10],['conf2','fall',60,0,10],['conf3','fall',80,0,10],['starp','tw',6,40,16]],
   tap:['note','notey','conf1','conf2','conf3'],burst:['conf1','conf2','conf3','note','starp','star'],visitor:{g:'guitar',m:'fly',w:150,y:30}}],
 geo:[
  {name:tt('Jungle'),v:{bg:'#DDF2D0',paper:'#F5FFEE',ink:'#1E3A1E',muted:'#4D6A4D',line:'#BFE0AE',accent:'#E8742B','accent-ink':'#FFFFFF'},
   pat:sv('0 0 110 110','<g fill="#4CAF50" opacity=".14"><path d="M20 40 Q22 20 40 18 Q38 38 20 40Z"/><path d="M80 90 Q78 70 96 66 Q98 86 80 90Z"/></g>').replace('<svg ','<svg width="110" height="110" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 140" preserveAspectRatio="xMidYMin slice"><path d="M0 0 H400 V16 Q350 34 300 14 Q250 34 200 14 Q150 34 100 14 Q50 34 0 14Z" fill="#2E7D32"/><g fill="none" stroke="#2E7D32" stroke-width="3"><path d="M30 0 Q36 50 24 110"/><path d="M372 0 Q364 40 378 90"/></g><g fill="#43A047" ${SO} stroke-width="1"><path d="M24 40 q-16-8-18 6 q14 4 18-6Z"/><path d="M28 74 q16-8 20 6 q-14 4-20-6Z"/><path d="M370 30 q16-8 20 6 q-14 4-20-6Z"/><path d="M372 64 q-16-6-18 8 q14 2 18-8Z"/></g><g class="k-swing"><path d="M300 0 Q302 30 298 52" stroke="#2E7D32" stroke-width="3" fill="none"/><g transform="translate(298 66)"><path d="M0 -14 Q-2 -18 0 -20" stroke="#7B4A22" stroke-width="3" fill="none"/><circle cy="0" r="12" fill="#8D5524" ${SO}/><ellipse cy="3" rx="8" ry="7" fill="#E8C49A"/><circle cx="-12" cy="-2" r="4.6" fill="#E8C49A" ${SO}/><circle cx="12" cy="-2" r="4.6" fill="#E8C49A" ${SO}/><circle cx="-3.4" cy="0" r="1.8" fill="#2A2340"/><circle cx="3.4" cy="0" r="1.8" fill="#2A2340"/><path d="M-3 6 q3 3 6 0" stroke="#2A2340" stroke-width="1.6" fill="none"/><ellipse cy="22" rx="9" ry="10" fill="#8D5524" ${SO}/><path d="M8 26 q12 6 8 16" stroke="#8D5524" stroke-width="3" fill="none"/></g></g></svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100" preserveAspectRatio="xMidYMax slice">${[[-10,'#2E7D32',-20],[40,'#43A047',10],[330,'#388E3C',-10],[370,'#2E7D32',20],[150,'#66BB6A',0],[240,'#43A047',-15]].map(([x,c,r],j)=>`<g class="k-sway" style="--j:${j}"><path d="M${x+20} 100 Q${x} 50 ${x+20+r} 20 Q${x+48} 50 ${x+20} 100Z" fill="${c}" ${SO} stroke-width="1"/><path d="M${x+20} 100 Q${x+18} 60 ${x+20+r} 24" stroke="#1B5E20" stroke-width="1.4" fill="none"/></g>`).join('')}<g transform="translate(200 72)"><g class="k-blink"><circle cx="-6" cy="0" r="4" fill="#FDE047"/><circle cx="6" cy="0" r="4" fill="#FDE047"/><circle cx="-6" cy="0" r="1.6" fill="#2A2340"/><circle cx="6" cy="0" r="1.6" fill="#2A2340"/></g></g></svg>`,
   fl:[['bfly','drift',0,40,30],['bflyb','drift',0,72,24],['leaf','fall',20,0,20],['leafy','fall',70,0,18],['hib','tw',6,56,20]],
   tap:['leaf','leafy','hib'],burst:['leaf','leafy','hib','bfly'],visitor:{g:'toucan',m:'fly',w:130,y:22}},
  {name:tt("Fond de l'océan"),v:{bg:'#BFE6F7',paper:'#F1FBFF',ink:'#0F2F4A',muted:'#3F6680',line:'#9DD3EC',accent:'#0E7CC2','accent-ink':'#FFFFFF'},
   pat:sv('0 0 80 80','<g fill="none" stroke="#1E88C8" opacity=".16"><circle cx="14" cy="20" r="5"/><circle cx="60" cy="56" r="7"/><circle cx="66" cy="18" r="3"/></g>').replace('<svg ','<svg width="80" height="80" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 170" preserveAspectRatio="xMidYMin slice"><path d="M0 0 H400 V12 Q375 24 350 12 T300 12 T250 12 T200 12 T150 12 T100 12 T50 12 T0 12Z" fill="#7DD3FC" opacity=".7"/><defs><linearGradient id="ry" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${[[60,40],[170,60],[280,46],[360,30]].map(([x,w],j)=>`<path class="k-ray" style="--j:${j}" d="M${x-6} 0 L${x-w} 170 H${x+w*.4} L${x+6} 0Z" fill="url(#ry)"/>`).join('')}</svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMax slice"><path d="M0 90 Q100 78 200 90 T400 86 V110 H0Z" fill="#F4E3B5"/>${[20,50,330,370,140].map((x,j)=>`<g class="k-sway" style="--j:${j}"><path d="M${x} 100 Q${x-12} 70 ${x} 50 Q${x+12} 30 ${x} ${8+j*6}" stroke="${j%2?'#16A34A':'#22C55E'}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`).join('')}<g ${SO}><path d="M240 96 q8 -16 16 0Z" fill="#FDA4AF"/><path d="M262 98 l6 -10 l6 10Z" fill="#FDE047"/></g><g transform="translate(90 90)">${[0,72,144,216,288].map(a=>`<path d="M0 0 L${(9*Math.cos((a-90)*Math.PI/180)).toFixed(1)} ${(9*Math.sin((a-90)*Math.PI/180)).toFixed(1)}" stroke="#F97316" stroke-width="5" stroke-linecap="round"/>`).join('')}</g></svg>`,
   fl:[['fish','drift',0,40,38],['fishb','drift',0,66,30],['jelly','bob',8,46,30],['jelly','bob',86,30,24],['bub','rise',6,100,18],['bub','rise',90,100,14],['bub','rise',60,100,12]],
   tap:['bub','bub','fish'],burst:['bub','fish','fishb','starb'],visitor:{g:'whale',m:'swim',w:220,y:42}},
  {name:tt('Banquise et aurore'),v:{bg:'#E8F4FD',paper:'#FFFFFF',ink:'#1B3550',muted:'#4A6680',line:'#CFE4F5',accent:'#3A8FD6','accent-ink':'#FFFFFF'},
   pat:sv('0 0 90 90','<g stroke="#7FB8E6" stroke-width="1.4" opacity=".3" stroke-linecap="round"><path d="M20 14v12M14 17l12 6M14 23l12-6"/><path d="M68 60v12M62 63l12 6M62 69l12-6"/></g>').replace('<svg ','<svg width="90" height="90" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 140" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C7D9F5"/><stop offset="1" stop-color="#E8F4FD" stop-opacity="0"/></linearGradient></defs><rect width="400" height="140" fill="url(#sky)"/><g class="k-aurora"><path d="M-40 70 Q40 20 120 60 T280 50 T440 60" stroke="#34D399" stroke-width="22" fill="none" opacity=".55"/><path d="M-40 92 Q60 50 140 84 T300 70 T440 82" stroke="#A78BFA" stroke-width="16" fill="none" opacity=".5"/><path d="M-40 50 Q80 10 160 40 T320 30 T440 40" stroke="#38BDF8" stroke-width="12" fill="none" opacity=".45"/></g>${[[40,20],[130,12],[250,24],[350,16]].map(([x,y],j)=>`<g class="k-tw" style="--j:${j}">${tinyStar(x,y,4,'#7FB8E6')}</g>`).join('')}<path d="M0 140 V122 L20 130 L40 118 L64 132 L90 116 L118 130 L146 118 L170 132 L200 116 L226 130 L252 118 L280 132 L306 116 L334 130 L360 118 L384 132 L400 122 V140Z" fill="#E8F4FD"/></svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100" preserveAspectRatio="xMidYMax slice"><path d="M0 70 Q60 60 120 68 L180 66 Q260 58 400 66 V100 H0Z" fill="#fff" stroke="#BFDDF4" stroke-width="2"/><g ${SO}><path d="M300 70 A34 30 0 0 1 368 70Z" fill="#F8FCFF"/><path d="M324 70 A10 12 0 0 1 344 70Z" fill="#9CC9EE"/></g><path d="M304 60 H364 M310 50 H358 M320 42 H348" stroke="#BFDDF4" stroke-width="1.6"/><g transform="translate(70 50)"><g class="k-waddle"><ellipse cy="8" rx="9" ry="13" fill="#1F2937"/><ellipse cy="10" rx="5.6" ry="9" fill="#fff"/><circle cx="-3" cy="-1" r="1.3" fill="#fff"/><circle cx="3" cy="-1" r="1.3" fill="#fff"/><path d="M-2 2 L2 2 L0 5Z" fill="#F59E0B"/></g></g></svg>`,
   fl:[['snow','fall',8,0,16],['snoww','fall',30,0,12],['snow','fall',70,0,14],['snoww','fall',92,0,18],['snow','fall',50,0,12]],
   tap:['snow','snoww'],burst:['snow','snoww','starb','starw'],visitor:{g:'penguin',m:'slide',w:120,y:'b'}}],
 science:[
  {name:tt('Labo des savants fous'),dark:1,v:{bg:'#1C1035',paper:'#2A1A4D',ink:'#F4EEFF',muted:'#C4B5E8',line:'#45307A',accent:'#7CFC6A','accent-ink':'#16091F'},
   pat:sv('0 0 96 84','<g fill="none" stroke="#7CFC6A" stroke-width="1.4" opacity=".14"><path d="M24 6 l16 9 v18 l-16 9 l-16-9 v-18Z"/><path d="M72 48 l16 9 v18 l-16 9 l-16-9 v-18Z"/></g>').replace('<svg ','<svg width="96" height="84" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" preserveAspectRatio="xMidYMin slice"><path d="M0 0 H400 V14 Q380 22 370 16 Q356 26 340 16 Q320 30 300 14 Q280 24 260 16 Q240 28 220 14 Q200 22 180 16 Q160 30 140 14 Q120 24 100 16 Q80 26 60 14 Q40 24 20 16 Q10 22 0 14Z" fill="#7CFC6A"/>${[[40,40],[132,56],[226,46],[318,62],[372,36]].map(([x,h],j)=>`<g class="k-drip" style="--j:${j}"><path d="M${x-5} 12 Q${x-5} ${h-6} ${x} ${h} Q${x+5} ${h-6} ${x+5} 12Z" fill="#7CFC6A"/><circle cx="${x}" cy="${h+2}" r="5" fill="#7CFC6A"/></g>`).join('')}<g fill="#fff" opacity=".6"><circle cx="30" cy="8" r="2"/><circle cx="210" cy="9" r="2.4"/><circle cx="330" cy="7" r="2"/></g></svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMax slice"><rect x="0" y="92" width="400" height="18" fill="#3B2466"/><rect x="0" y="88" width="400" height="6" fill="#6B4AA8"/>${[[40,'#FF4FD8','r'],[100,'#7CFC6A','f'],[300,'#38BDF8','t'],[360,'#FDE047','r']].map(([x,c,k],j)=>`<g ${SO}>${k==='r'?`<circle cx="${x}" cy="66" r="20" fill="${c}" fill-opacity=".8"/><rect x="${x-6}" y="36" width="12" height="14" fill="#E9D5FF"/>`:k==='f'?`<path d="M${x-8} 36 V54 L${x-22} 86 H${x+22} L${x+8} 54 V36Z" fill="${c}" fill-opacity=".8"/>`:`<rect x="${x-9}" y="34" width="18" height="54" rx="8" fill="${c}" fill-opacity=".8"/>`}</g><g class="k-boil" style="--j:${j}">${[0,1,2].map(b=>`<circle cx="${x-6+b*6}" cy="${40-b*6}" r="${3+b}" fill="${c}" opacity=".7"/>`).join('')}</g>`).join('')}<g transform="translate(200 62)"><g class="k-zap"><path d="M-20 0 L-8 -6 L-12 4 L0 -2 L-4 10 L10 0" stroke="#FDE047" stroke-width="3" fill="none" stroke-linejoin="round"/></g><circle cx="-26" cy="0" r="8" fill="#94A3B8" ${SO}/><circle cx="16" cy="0" r="8" fill="#94A3B8" ${SO}/><path d="M-26 8 V30 M16 8 V30" stroke="#64748B" stroke-width="4"/></g></svg>`,
   fl:[['bubn1','rise',5,100,20],['bubn2','rise',92,100,16],['bubn3','rise',50,100,14],['atom','spin',8,46,34],['atom','spin',88,64,28],['starg','tw',84,36,14]],
   tap:['bubn1','bubn2','bubn3'],burst:['bubn1','bubn2','bubn3','starg','atom'],visitor:{g:'robot',m:'roll',w:90,y:'b'}},
  {name:tt('Jardin enchanté'),v:{bg:'#EFFAE2',paper:'#FFFFFF',ink:'#23361A',muted:'#55684A',line:'#D5ECC0',accent:'#E84393','accent-ink':'#FFFFFF'},
   pat:sv('0 0 90 90',`<g opacity=".22"><circle cx="18" cy="20" r="3" fill="#F2A900"/>${[0,72,144,216,288].map(a=>`<circle cx="${(18+5*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(20+5*Math.sin(a*Math.PI/180)).toFixed(1)}" r="3" fill="#F472B6"/>`).join('')}<circle cx="66" cy="66" r="2.6" fill="#60A5FA"/></g>`).replace('<svg ','<svg width="90" height="90" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" preserveAspectRatio="xMaxYMin meet"><g transform="translate(340 50)"><g class="k-spin">${Array.from({length:12},(_,j)=>`<path d="M0 -36 L5 -26 H-5Z" fill="#FDBA2C" transform="rotate(${j*30})"/>`).join('')}</g><circle r="24" fill="#FDE047" ${SO}/><g class="k-blink"><circle cx="-8" cy="-4" r="2.6" fill="#2A2340"/></g><circle cx="8" cy="-4" r="2.6" fill="#2A2340"/><path d="M-8 6 Q0 14 8 6" stroke="#2A2340" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="-14" cy="4" r="3.4" fill="#FB923C" opacity=".6"/><circle cx="14" cy="4" r="3.4" fill="#FB923C" opacity=".6"/></g><g class="k-bob"><path d="M200 50 q-14 0 -12 -12 q2 -10 14 -8 q6 -14 22 -8 q14 -2 14 12 q10 2 6 12Z" fill="#fff" stroke="#D5ECC0" stroke-width="2"/></g></svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice"><path d="M0 100 Q50 90 100 100 T200 98 T300 100 T400 96 V120 H0Z" fill="#7BC74D"/>${[[30,'#F472B6',50],[80,'#FDE047',36],[320,'#60A5FA',44],[370,'#F97316',56],[180,'#C084FC',30]].map(([x,c,h],j)=>`<g class="k-sway" style="--j:${j}"><path d="M${x} 104 V${104-h}" stroke="#3F8F2F" stroke-width="3"/><path d="M${x} ${104-h/2} q10 -8 16 -2 q-8 6 -16 2Z" fill="#4CAF50"/>${[0,60,120,180,240,300].map(a=>`<circle cx="${(x+8*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(104-h+8*Math.sin(a*Math.PI/180)).toFixed(1)}" r="6.4" fill="${c}" ${SO} stroke-width="1"/>`).join('')}<circle cx="${x}" cy="${104-h}" r="5" fill="#FDE047" ${SO} stroke-width="1"/></g>`).join('')}</svg>`,
   fl:[['bfly','drift',0,40,30],['bflyb','drift',0,70,26],['bee','bob',88,46,26],['bug','tw',6,62,22],['petal','fall',30,0,14],['petaly','fall',70,0,14]],
   tap:['petal','petaly','flower'],burst:['petal','petaly','flower','bfly'],visitor:{g:'snail',m:'walk',w:110,y:'b'}},
  {name:tt('Espace'),dark:1,v:{bg:'#0A0F2A',paper:'#171F45',ink:'#EEF2FF',muted:'#AAB5DA',line:'#2B3663',accent:'#7C9CFF','accent-ink':'#0A0F2A'},
   pat:sv('0 0 100 100','<g fill="#fff"><circle cx="12" cy="18" r="1"/><circle cx="70" cy="10" r="1.4"/><circle cx="44" cy="52" r=".8"/><circle cx="88" cy="70" r="1.1"/><circle cx="20" cy="86" r="1.2"/></g>').replace('<svg ','<svg width="100" height="100" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 120" preserveAspectRatio="xMaxYMin meet"><ellipse cx="200" cy="40" rx="160" ry="40" fill="#7C3AED" opacity=".12"/><g class="k-bob"><circle cx="340" cy="50" r="28" fill="#F97316" ${SO}/><path d="M318 42 Q340 34 362 44 M316 58 Q340 50 364 60" stroke="#FDBA74" stroke-width="4" fill="none"/><g class="k-ring"><ellipse cx="340" cy="50" rx="48" ry="10" fill="none" stroke="#FDE68A" stroke-width="5" transform="rotate(-14 340 50)"/></g></g><g class="k-bob" style="--j:1"><circle cx="250" cy="26" r="11" fill="#93C5FD" ${SO}/><circle cx="246" cy="22" r="3" fill="#BFDBFE"/></g><circle cx="290" cy="96" r="6" fill="#C4B5FD"/>${[[160,30],[200,80],[120,60]].map(([x,y],j)=>`<g class="k-tw" style="--j:${j}">${tinyStar(x,y,4,'#fff')}</g>`).join('')}</svg>`,
   ground:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 100" preserveAspectRatio="xMidYMax slice"><path d="M0 74 Q100 60 200 72 T400 70 V100 H0Z" fill="#9CA3AF"/><g fill="#6B7280"><ellipse cx="60" cy="86" rx="16" ry="5"/><ellipse cx="250" cy="84" rx="22" ry="6"/><ellipse cx="350" cy="90" rx="10" ry="3"/></g><path d="M150 72 V40" stroke="#E5E7EB" stroke-width="2.4"/><g class="k-flag"><path d="M150 40 L176 46 L150 54Z" fill="#E5484D"/></g></svg>`,
   fl:[['rocket','drift',0,70,44],['astro','bob',8,44,40],['planetb','tw',90,58,24],['star','tw',8,30,14],['starw','tw',92,40,12],['starb','tw',50,88,12]],
   tap:['star','starw','starb'],burst:['star','starw','starb','planet'],visitor:{g:'ufo',m:'fly',w:140,y:16}}],
 // 4.80 Lecture: drawn by AI (newlook.js THM: band, ground, visitor, icons); the code below is the fallback and the particles
 lecture:[
  {name:tt('Livre de contes'),v:{bg:'#FBF1DC',paper:'#FFFAEE',ink:'#3B2A1A',muted:'#7A6343',line:'#E8D5A8',accent:'#B91C1C','accent-ink':'#FFFFFF'},
   pat:sv('0 0 100 100','<g fill="none" stroke="#C9A66B" stroke-width="1.2" opacity=".4"><path d="M14 30 q8-6 16 0 q8-6 16 0 v12 q-8-6-16 0 q-8-6-16 0Z"/><path d="M70 74 l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1Z"/></g>').replace('<svg ','<svg width="100" height="100" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice"><path d="M0 0 H400 V14 Q300 30 200 14 Q100 30 0 14Z" fill="#B91C1C" opacity=".25"/>${[50,130,270,350].map((x,j)=>`<g class="k-bob" style="--j:${j}"><path d="M${x} 0 V${18+j%2*12}" stroke="#8B5A2B" stroke-width="1.2"/><path d="M${x} ${24+j%2*12} q-9 -6 -18 -3 v14 q9 -3 18 3 q9 -6 18 -3 v-14 q-9 -3 -18 3Z" fill="#FFF7E6" stroke="#8B5A2B" stroke-width="1.6"/></g>`).join('')}</svg>`,
   fl:[['feather','fall',80,0,26],['star','tw',8,40,16],['starw','tw',92,62,14],['bfly','drift',0,50,22],['heart','rise',50,100,16]],
   tap:['star','starw','heart'],burst:['star','starw','heart','feather'],visitor:{g:'bfly',m:'fly',w:120,y:20}},
  {name:tt('Château enchanté'),sparkle:1,v:{bg:'#FCE7F3',paper:'#FFFFFF',ink:'#3A2A4A',muted:'#7A6A8A',line:'#F5D0E8',accent:'#C026D3','accent-ink':'#FFFFFF'},
   pat:sv('0 0 80 80',`<g opacity=".35">${tinyStar(14,16,5,'#F9A8D4')}${tinyStar(56,50,4,'#C4B5FD')}<circle cx="60" cy="14" r="3" fill="#FDE68A"/></g>`).replace('<svg ','<svg width="80" height="80" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice">${[[30,'#F9A8D4'],[360,'#C4B5FD']].map(([x,c])=>`<g><rect x="${x-14}" y="0" width="28" height="62" fill="${c}" stroke="#7A3E6A" stroke-width="2"/><path d="M${x-18} 62 L${x} 86 L${x+18} 62Z" fill="#E879F9" stroke="#7A3E6A" stroke-width="2"/><rect x="${x-5}" y="22" width="10" height="16" rx="5" fill="#FDE68A"/></g>`).join('')}${[110,170,230,290].map((x,j)=>`<path class="k-bob" style="--j:${j}" d="M${x} 0 V10 L${x+10} 18 L${x+20} 10 V0Z" fill="${['#F472B6','#A78BFA','#FDE047','#60A5FA'][j]}"/>`).join('')}</svg>`,
   fl:[['cloud','drift',0,30,70],['heart','rise',10,100,18],['heartv','rise',86,100,16],['starp','tw',6,44,16],['spark','tw',92,56,16]],
   tap:['spark','starp','heart','heartv'],burst:['heart','starp','spark','heartv'],visitor:{g:'unicorn',m:'walk',w:140,y:'b'}},
  {name:tt('Nuit des histoires'),dark:1,v:{bg:'#1C1840',paper:'#2A2560',ink:'#F3F0FF',muted:'#C2B8F0',line:'#3E3484',accent:'#FDBA4D','accent-ink':'#1C1840'},
   pat:sv('0 0 90 90','<g fill="#fff"><circle cx="12" cy="16" r="1.1"/><circle cx="64" cy="34" r=".9"/><circle cx="38" cy="72" r="1"/></g>').replace('<svg ','<svg width="90" height="90" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMaxYMin meet"><path d="M352 20 a26 26 0 1 0 22 40 a20 20 0 1 1 -22 -40Z" fill="#FDE68A"/>${[60,140,220].map((x,j)=>`<g class="k-bob" style="--j:${j}"><path d="M${x} 0 V${16+j%2*10}" stroke="#C2B8F0" stroke-width="1.2"/><rect x="${x-8}" y="${16+j%2*10}" width="16" height="20" rx="6" fill="#FDBA4D" stroke="#7C2D12" stroke-width="1.6"/></g>`).join('')}</svg>`,
   fl:[['star','tw',8,30,16],['starw','tw',90,50,14],['starp','tw',50,80,12],['shoot','shoot',70,6,60],['cloud','drift',0,40,60]],
   tap:['star','starw','starp'],burst:['star','starw','starp'],visitor:{g:'comet',m:'fly',w:200,y:14}}],
 // Histoire (backlog CON-09): drawn by AI (newlook.js THM), the code below is the fallback and the particles
 histoire:[
  {name:tt('Grotte préhistorique'),v:{bg:'#F3E3CC',paper:'#FFF8EE',ink:'#3B2414',muted:'#7A5A3A',line:'#E2C9A6',accent:'#B45309','accent-ink':'#FFFFFF'},
   pat:sv('0 0 100 100','<g fill="#B45309" opacity=".25"><path d="M20 30 q4 -8 10 -4 q2 6 -2 10 l-6 2Z"/><circle cx="72" cy="70" r="3"/><circle cx="80" cy="64" r="2"/></g>').replace('<svg ','<svg width="100" height="100" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice"><path d="M0 0 H400 V22 Q360 44 320 24 Q280 40 240 22 Q200 46 160 24 Q120 40 80 22 Q40 44 0 24Z" fill="#8B5E3C" opacity=".55"/><path d="M60 36 l4 14 M200 40 l3 12 M330 36 l4 14" stroke="#8B5E3C" stroke-width="5" stroke-linecap="round" opacity=".55"/></svg>`,
   fl:[['leaf','drift',0,40,22],['star','tw',8,40,14],['spark','tw',92,60,14]],
   tap:['star','spark','leaf'],burst:['star','spark','leaf'],visitor:{g:'bfly',m:'fly',w:120,y:20}},
  {name:tt('Rome antique'),v:{bg:'#FBF3E4',paper:'#FFFFFF',ink:'#3A2A1A',muted:'#7A6A55',line:'#EADCC2',accent:'#B91C1C','accent-ink':'#FFFFFF'},
   pat:sv('0 0 90 90','<g fill="none" stroke="#B91C1C" stroke-width="1.2" opacity=".25"><path d="M10 20 h14 v-6 h-8 v3 h4"/><path d="M56 66 h14 v-6 h-8 v3 h4"/></g>').replace('<svg ','<svg width="90" height="90" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice"><rect x="0" y="0" width="400" height="12" fill="#D6C3A0"/>${[40,120,280,360].map(x=>`<rect x="${x-7}" y="12" width="14" height="44" fill="#F1E7D2" stroke="#8A7350" stroke-width="1.6"/><rect x="${x-10}" y="54" width="20" height="5" fill="#D6C3A0" stroke="#8A7350" stroke-width="1.4"/>`).join('')}</svg>`,
   fl:[['leaf','drift',0,40,20],['star','tw',8,44,14],['starw','tw',92,60,14]],
   tap:['star','starw','leaf'],burst:['star','starw','leaf','heart'],visitor:{g:'bfly',m:'fly',w:120,y:20}},
  {name:tt('Château fort'),v:{bg:'#E8EEF5',paper:'#FFFFFF',ink:'#1F2A3A',muted:'#5A6A80',line:'#CBD5E1',accent:'#1D4ED8','accent-ink':'#FFFFFF'},
   pat:sv('0 0 80 80','<g opacity=".3"><path d="M14 14 h12 v10 q-6 6 -12 0Z" fill="#1D4ED8"/><path d="M56 52 h12 v10 q-6 6 -12 0Z" fill="#B91C1C"/></g>').replace('<svg ','<svg width="80" height="80" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice">${[[30,'#94A3B8'],[370,'#94A3B8']].map(([x,c])=>`<rect x="${x-16}" y="0" width="32" height="60" fill="${c}" stroke="#475569" stroke-width="2"/><path d="M${x-16} 60 h8 v-6 h8 v6 h8 v-6 h8 v6" fill="none" stroke="#475569" stroke-width="2"/><path d="M${x} 6 V28" stroke="#475569" stroke-width="1.6"/><path d="M${x} 6 l14 5 -14 5Z" fill="#B91C1C"/>`).join('')}</svg>`,
   fl:[['cloud','drift',0,30,60],['star','tw',8,44,14],['heart','rise',86,100,14]],
   tap:['star','starw','heart'],burst:['star','starw','heart'],visitor:{g:'bfly',m:'fly',w:120,y:20}}],
 // Orthographe (backlog CON-07): drawn by AI later (newlook.js THM), the code below is the fallback and the particles
 orthographe:[
  {name:tt('Le bureau du scribe'),v:{bg:'#F4EFE6',paper:'#FFFCF5',ink:'#2B2140',muted:'#6B5E80',line:'#E4DACB',accent:'#7B4FD8','accent-ink':'#FFFFFF'},
   pat:sv('0 0 100 100','<g fill="#7B4FD8" opacity=".22"><path d="M20 40 Q16 26 24 14 Q30 28 24 40Z"/><circle cx="74" cy="72" r="4"/><circle cx="82" cy="66" r="2"/></g>').replace('<svg ','<svg width="100" height="100" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice"><rect x="0" y="0" width="400" height="16" fill="#C4B5FD" opacity=".6"/>${[60,200,340].map(x=>`<path d="M${x} 16 Q${x-8} 40 ${x} 58 Q${x+8} 40 ${x} 16Z" fill="#FFFFFF" stroke="#7B4FD8" stroke-width="1.6"/>`).join('')}</svg>`,
   fl:[['leaf','drift',0,40,22],['star','tw',8,40,14],['starp','tw',92,60,14]],
   tap:['star','starp','leaf'],burst:['star','starp','heart'],visitor:{g:'bfly',m:'fly',w:120,y:20}},
  {name:tt('La papeterie enchantée'),v:{bg:'#FFF4F8',paper:'#FFFFFF',ink:'#3A1F35',muted:'#7A5A70',line:'#F5D5E3',accent:'#DB2777','accent-ink':'#FFFFFF'},
   pat:sv('0 0 90 90','<g opacity=".25"><rect x="12" y="14" width="22" height="7" rx="2" fill="#DB2777"/><rect x="54" y="62" width="16" height="10" rx="2" fill="#7B4FD8"/></g>').replace('<svg ','<svg width="90" height="90" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice">${[[40,'#F59E0B'],[110,'#DB2777'],[290,'#7B4FD8'],[360,'#10B981']].map(([x,c])=>`<rect x="${x-8}" y="0" width="16" height="46" fill="${c}" stroke="#2A2340" stroke-width="1.6"/><path d="M${x-8} 46 L${x} 60 L${x+8} 46Z" fill="#FDE7C8" stroke="#2A2340" stroke-width="1.6"/>`).join('')}</svg>`,
   fl:[['heart','rise',86,100,14],['star','tw',8,44,14],['starw','tw',92,60,14]],
   tap:['star','starw','heart'],burst:['star','starw','heart'],visitor:{g:'bfly',m:'fly',w:120,y:20}},
  {name:tt('Le jardin des encres'),v:{bg:'#ECF3FF',paper:'#FFFFFF',ink:'#1E2A4A',muted:'#56658A',line:'#CFDCF5',accent:'#1E3A8A','accent-ink':'#FFFFFF'},
   pat:sv('0 0 80 80','<g opacity=".3"><path d="M18 12 q-5 8 0 12 q5 -4 0 -12Z" fill="#1E3A8A"/><path d="M60 50 q-5 8 0 12 q5 -4 0 -12Z" fill="#7B4FD8"/></g>').replace('<svg ','<svg width="80" height="80" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice">${[[40,'#1E3A8A'],[150,'#7B4FD8'],[260,'#0EA5E9'],[370,'#1E3A8A']].map(([x,c])=>`<path d="M${x} 0 V30" stroke="#16A34A" stroke-width="3"/><path d="M${x} 52 q-12 -14 0 -26 q12 12 0 26Z" fill="${c}" stroke="#2A2340" stroke-width="1.6"/>`).join('')}</svg>`,
   fl:[['leaf','drift',0,40,20],['star','tw',8,44,14],['spark','tw',92,60,14]],
   tap:['star','spark','leaf'],burst:['star','spark','leaf'],visitor:{g:'bfly',m:'fly',w:120,y:20}}],
 // Grammaire (backlog CON-44): drawn by AI later (newlook.js THM), the code below is the fallback and the particles
 grammaire:[
  {name:tt('Le bureau du détective'),v:{bg:'#F1F5F4',paper:'#FFFFFF',ink:'#1F2E2C',muted:'#5B6E6B',line:'#D3E0DD',accent:'#0F766E','accent-ink':'#FFFFFF'},
   pat:sv('0 0 100 100','<g fill="none" stroke="#0F766E" stroke-width="2" opacity=".25"><circle cx="24" cy="28" r="8"/><path d="M30 34 l8 8"/><circle cx="74" cy="72" r="3" fill="#0F766E"/></g>').replace('<svg ','<svg width="100" height="100" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice"><rect x="0" y="0" width="400" height="14" fill="#0F766E" opacity=".5"/>${[70,330].map(x=>`<path d="M${x} 14 V34" stroke="#2A2340" stroke-width="1.6"/><path d="M${x-16} 34 H${x+16} L${x+10} 52 H${x-10} Z" fill="#FDE68A" stroke="#2A2340" stroke-width="1.6"/>`).join('')}</svg>`,
   fl:[['leaf','drift',0,40,22],['star','tw',8,40,14],['spark','tw',92,60,14]],
   tap:['star','spark','leaf'],burst:['star','spark','heart'],visitor:{g:'bfly',m:'fly',w:120,y:20}},
  {name:tt('La bibliothèque secrète'),v:{bg:'#FBF5EC',paper:'#FFFFFF',ink:'#3A2A1A',muted:'#7A6A55',line:'#EADCC2',accent:'#B45309','accent-ink':'#FFFFFF'},
   pat:sv('0 0 90 90','<g opacity=".25"><rect x="12" y="14" width="6" height="20" fill="#B45309"/><rect x="20" y="16" width="6" height="18" fill="#0F766E"/><rect x="58" y="56" width="6" height="20" fill="#7B4FD8"/></g>').replace('<svg ','<svg width="90" height="90" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice"><rect x="0" y="0" width="400" height="40" fill="#8A5A2B" opacity=".55"/>${[20,34,48,62,330,344,358,372].map((x,k)=>`<rect x="${x}" y="${6+k%3*3}" width="11" height="${30-k%3*3}" fill="${['#B91C1C','#0F766E','#1D4ED8'][k%3]}" stroke="#2A2340" stroke-width="1.2"/>`).join('')}</svg>`,
   fl:[['star','tw',8,44,14],['starw','tw',92,60,14],['heart','rise',86,100,14]],
   tap:['star','starw','heart'],burst:['star','starw','heart'],visitor:{g:'bfly',m:'fly',w:120,y:20}},
  {name:tt('La ville sous la lune'),v:{bg:'#E9EEF8',paper:'#FFFFFF',ink:'#1E2640',muted:'#56607E',line:'#CED6EA',accent:'#334155','accent-ink':'#FFFFFF'},
   pat:sv('0 0 80 80','<g opacity=".3"><path d="M20 14 a6 6 0 1 0 5 9 a4.5 4.5 0 1 1 -5 -9Z" fill="#334155"/><circle cx="60" cy="56" r="2" fill="#FACC15"/></g>').replace('<svg ','<svg width="80" height="80" '),
   band:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 110" preserveAspectRatio="xMidYMin slice"><path d="M340 10 a16 16 0 1 0 14 24 a12 12 0 1 1 -14 -24Z" fill="#FDE68A" stroke="#2A2340" stroke-width="1.6"/>${[30,80,130].map(x=>`<circle cx="${x}" cy="${12+x%20}" r="2.4" fill="#FACC15"/>`).join('')}</svg>`,
   fl:[['star','tw',8,30,16],['starw','tw',90,50,14],['cloud','drift',0,40,60]],
   tap:['star','starw','starp'],burst:['star','starw','starp'],visitor:{g:'bfly',m:'fly',w:120,y:20}}]};
const themeRef=()=>{if(window.themePreview)return themePreview;const t=store.get('devoirs.theme',null);if(!t||!THEMES[t.cat]||!THEMES[t.cat][t.i])return null;return gearState(t.cat).themes.includes(t.i)?t:null};
const myThemes=()=>{const l=[];Object.keys(THEMES).forEach(cat=>{if(!CATS[cat])return;gearState(cat).themes.forEach(i=>l.push({cat,i}))});return l};
const themeOf=()=>{const t=themeRef();return t?THEMES[t.cat][t.i]:null};
const bandOf=T=>typeof T.band==='function'?T.band(heroName()):T.band;
const inl=s=>(s||'').replace('<svg ','<svg width="100%" height="100%" ');
// Glums' rule (all themes, now and future): the theme stays in the background. The band and the ground keep the
// same proportions on every screen: their height follows the screen (CSS), and a drawing made to fill the width
// ("slice") is laid as copies side by side, every other one mirrored so they join, instead of being blown up.
function decoStrip(svg,cls){if(!svg)return '';
 if(!/preserveAspectRatio="[^"]*slice"/.test(svg))return `<div class="${cls}">${inl(svg)}</div>`;
 const vb=(svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)||[0,400,100]).slice(1).map(Number),
  hpx=cls==='band'?Math.max(40,Math.min(84,innerHeight*.08)):Math.max(36,Math.min(72,innerHeight*.07)),
  w=hpx*vb[0]/vb[1],m=Math.ceil((innerWidth/(cls==='band'?w*.7:w)-1)/2),one=svg.replace(/preserveAspectRatio="[^"]*"/,'preserveAspectRatio="xMidYMid meet"'),
  flip=!/<text/.test(svg);
 let h='';for(let k=-m;k<=m;k++)h+=one.replace('<svg ',`<svg height="100%" style="aspect-ratio:${vb[0]}/${vb[1]}${flip&&k%2?';transform:scaleX(-1)':''}" `);
 return `<div class="${cls} rep" data-n="${2*m+1}">${h}</div>`}
let decoW=0,decoX=innerWidth;addEventListener('resize',()=>{clearTimeout(decoW);decoW=setTimeout(()=>{if(innerWidth===decoX)return;decoX=innerWidth;themeOn='';applyTheme()},300)});
const stillMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// Puts the chosen theme on the page (or the plain look). A preview (themePreview) wins over the saved one.
let themeOn='';
function applyTheme(){const t=themeRef(),key=t?t.cat+':'+t.i+':'+heroName()+(newLook()?':nl':''):'';if(key===themeOn&&document.getElementById('decor'))return;themeOn=key;
 let st=document.getElementById('themecss');if(!st){st=document.createElement('style');st.id='themecss';document.head.appendChild(st)}
 let dec=document.getElementById('decor');if(!dec){dec=document.createElement('div');dec.id='decor';dec.setAttribute('aria-hidden','true');document.body.insertBefore(dec,document.body.firstChild)}
 document.documentElement.classList.toggle('themed',!!t);document.documentElement.classList.toggle('tdark',!!(t&&THEMES[t.cat][t.i].dark));
 if(!t){st.textContent='';dec.innerHTML='';{const fr=document.getElementById('tframe');if(fr)fr.innerHTML=''}document.querySelector('meta[name=theme-color]').content='#2B5CC8';return}
 const T=THEMES[t.cat][t.i];
 st.textContent=`:root.themed{${Object.entries(T.v).map(([k,v])=>`--${k}:${v}`).join(';')};${T.dark?'color-scheme:dark;':'color-scheme:light;'}}
  #decor{background-image:${svgUrl(T.pat)}}`;
 let fr=document.getElementById('tframe');if(!fr){fr=document.createElement('div');fr.id='tframe';fr.setAttribute('aria-hidden','true');document.body.appendChild(fr)}
 const NT=newLook()&&NL.theme(t.cat+':'+t.i);
 fr.innerHTML=`${decoStrip(NT?NT.band:bandOf(T),'band')}${NT?decoStrip(NT.ground,'ground'):T.ground?decoStrip(T.ground,'ground'):''}`;
 dec.innerHTML=`${(T.fl||[]).filter(f=>!NT||fxPlain(f[0])).map(([n,a,x,y,w],j)=>`<i class="fx a-${a}" style="left:${x}%;top:${y}%;width:${w}px;--j:${j}">${FXS[n]||''}</i>`).join('')}`;
 document.querySelector('meta[name=theme-color]').content=T.v.bg;visitorNext=Date.now()+9000}
// where she touches: a little sparkle of the theme
let lastTap=null;
// themes drawn by AI (new look) carry no digit or letter (Glums: no text on the art): those particles are left out
function fxPlain(n){return !/<text[^>]*>[^<]*[0-9A-Za-zÀ-ÿ]/.test(FXS[n]||'')}
// TEC-25 (4.132.1): named themeFx, it was fxOf like the battle effects of JEU-53 (30-effets-de-combat.js), which replaced it: a right answer froze the exercise as soon as a theme was chosen
function themeFx(T,k){const t=themeRef(),l=T[k]||[];if(!(t&&newLook()&&NL.theme(t.cat+':'+t.i)))return l;const f=l.filter(fxPlain);return f.length?f:['star','starw']}
document.addEventListener('pointerdown',e=>{lastTap={x:e.clientX,y:e.clientY,t:Date.now()};const T=themeOf();if(!T||!T.tap||stillMotion())return;
 const s=document.createElement('i');s.className='tapspark';{const L=themeFx(T,'tap');s.innerHTML=FXS[L[Math.floor(Math.random()*L.length)]]||''}s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';
 document.body.appendChild(s);setTimeout(()=>s.remove(),750)},{passive:true});
// a right answer: a burst of the theme's things, where she answered (under a second)
function themeBurst(x,y,n){const T=themeOf();if(!T||!T.burst||stillMotion())return;
 if(x==null){const ok=lastTap&&Date.now()-lastTap.t<2500;x=ok?lastTap.x:innerWidth/2;y=ok?lastTap.y:innerHeight*.45}
 for(let j=0;j<(n||12);j++){const s=document.createElement('i'),a=Math.PI*2*j/(n||12)+Math.random()*.5,d=70+Math.random()*90;s.className='tburst';{const L=themeFx(T,'burst');s.innerHTML=FXS[L[j%L.length]]||''}
  s.style.left=x+'px';s.style.top=y+'px';s.style.setProperty('--dx',(Math.cos(a)*d).toFixed(0)+'px');s.style.setProperty('--dy',(Math.sin(a)*d-30).toFixed(0)+'px');s.style.setProperty('--r',(Math.random()*360-180).toFixed(0)+'deg');
  document.body.appendChild(s);setTimeout(()=>s.remove(),950)}}
// the visitor: crosses the screen about every 40 s, never while a question is on screen
let visitorNext=0;
function themeVisitor(force){const T=themeOf();if(!T||!T.visitor||stillMotion()||document.body.classList.contains('padult'))return;const V=T.visitor;if(document.querySelector('.visitor'))return;
 const el=document.createElement('div');el.className='visitor m-'+V.m;el.setAttribute('aria-hidden','true');el.style.width=V.w+'px';
 if(V.y==='b')el.style.bottom='calc(8px + env(safe-area-inset-bottom,0px))';else el.style.top=V.y+'%';
 el.style.setProperty('--d',(V.m==='walk'&&V.g==='snail'?16:V.m==='walk'?9:V.m==='roll'?8:7)+'s');el.innerHTML=`<div class="vb">${(newLook()&&(()=>{const t=themeRef();return t&&NL.visitor(t.cat+':'+t.i)})())||VIS[V.g]}</div>`;
 document.body.appendChild(el);el.addEventListener('animationend',e=>{if(e.target===el)el.remove()})}
setInterval(()=>{if(!themeOf()||Date.now()<visitorNext)return;visitorNext=Date.now()+34000+Math.random()*12000;
 if(document.querySelector('#view .dots')||battle||document.getElementById('reveal')||document.hidden)return;themeVisitor()},3000);
// A small picture of a theme, for Mon personnage and the reveal.
function themeSwatch(cat,i){const T=THEMES[cat][i],v=T.v;return `<span class="tsw" style="background:${v.bg} ${svgUrl(T.pat)};color:${v.ink}"><span class="tsb" style="background-image:${svgUrl(bandOf(T))}"></span>${T.ground?`<span class="tsg" style="background-image:${svgUrl(T.ground)}"></span>`:''}<span class="tsc" style="background:${v.paper};border-color:${v.line}"><i style="background:${v.accent}"></i><i style="background:${v.line}"></i></span></span>`}

