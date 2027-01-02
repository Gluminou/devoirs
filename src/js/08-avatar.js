// victories of a category; in dictation each language has its own monsters and every one beaten counts for the rewards
// JEU-148 (Glums 26/12, « il est impératif de bien suivre ce tableau »): the monster n° N gives the row N of the Excel ladder,
// wherever the child started. Row = level + 1 (« Niveau 1 » on screen is the first monster, row 1; row 0 is the familiar of
// the first launch). A child placed by a first fight (devoirs.place.<cat>[.<lang>] = {L}) has beaten the monster just under
// her start, so she has its row; placed at the very beginning, she has beaten none yet. Skipped rows stay to be won.
const placeKey=(cat,lang)=>'devoirs.place.'+cat+(lang?'.'+lang:'');
// CON-204: this child began the English Lecture on its 35 levels, or was moved to them (lectEn35, apres-sync.js)
const EN35_KEY='devoirs.en35',en35Mark=(cat,lang)=>{if(cat==='lecture'&&lang==='en-GB'&&!store.get(EN35_KEY,0))store.set(EN35_KEY,1)};
// Before JEU-148 a victory was counted, not placed (a first fight was one victory, p.w those before a first fight done
// again): only the migrations (apres-sync.js) still need that count.
const winsCount=(cat,lang)=>{const L=level(cat,lang),p=store.get(placeKey(cat,lang),null);return p&&p.L!=null?Math.max(0,L-p.L+1+(p.w||0)):L};
function winsBefore(cat){const all=[...new Set([...Object.keys(LANGS),...profLangs()])];
 return cat==='dictee'&&orthFused()?lgBonusN():cat==='orthographe'?Math.max(winsCount(cat),...all.map(l=>winsCount(cat,l))):langCat(cat)||cat==='dictee'?all.reduce((t,l)=>t+winsCount(cat,l),0):winsCount(cat)}
// JEU-75: the monsters really beaten in a subject (a language) go from gotFrom to level - 1. A child placed by the trial
// skipped the ones before: the trial counts as the monster just under her start, the skipped ones stay in shadow.
function gotFrom(cat,lang){const p=store.get(placeKey(cat,lang),null);return p&&p.L>0?p.dn||p.m!=null?p.L:p.L-1:0} // CON-147: started lower (dn), or JEU-206 (m = -1: her first fight was against its own monster), nothing below her start was beaten by it
// PAR-40 (other thread): a redone first fight may lower the level; place.b keeps the monsters beaten before, as
// intervals [first, after the last]. A monster counts as beaten in [gotFrom, level) or in one of those intervals.
function gotMon(cat,lang,L){if(L>=gotFrom(cat,lang)&&L<level(cat,lang))return true;const p=store.get(placeKey(cat,lang),null);
 return !!(p&&Array.isArray(p.b)&&p.b.some(r=>Array.isArray(r)&&L>=r[0]&&L<r[1]))}
function gotTop(cat,lang){const p=store.get(placeKey(cat,lang),null),b=p&&Array.isArray(p.b)?p.b:[];return Math.max(level(cat,lang),...b.map(r=>Array.isArray(r)?+r[1]||0:0))}
// the levels of the monsters really beaten, in order: every screen counts these (JEU-139), and each one gives its row
function gotLevels(cat,lang){const p=store.get(placeKey(cat,lang),null),S=new Set(),add=(a,z)=>{for(let L=a;L<z;L++)S.add(L)};
 add(gotFrom(cat,lang),level(cat,lang));if(p&&Array.isArray(p.b))p.b.forEach(r=>{if(Array.isArray(r))add(+r[0]||0,+r[1]||0)});return [...S].sort((a,b)=>a-b)}
const gotN=(cat,lang)=>gotLevels(cat,lang).length;
// one monster of a strip or of the bestiary: beaten, skipped by the placement (skipCell, 49-monstres-sautes.js), or still to beat
function monCell(L,cat,lang,go){const v=level(cat,lang);return gotMon(cat,lang,L)?`<div class="ms got" data-l="${L}"${lang?` data-lang="${lang}"`:''}><span>${monsterSVG(L,cat,lang)}</span><small>${esc(monsterName(L,cat,lang))}</small></div>`
 :L<v?skipCell(L,cat,lang,go):monsterBox(L,v,cat,lang,go)}
// Every language she has played counts, even one the parents have unticked since: nothing won is ever taken back (4.63.1).
// CON-73, JEU-209 (Glums 2/1/2027, « Oui, que du bonus »): Orthographe and Lecture give one present per level, whatever the
// language; the same level beaten in every language gives a bonus, counted apart (35-orthographe.js).
// sumCat: where every victory is one more row (the bonus of the languages). Lecture was there until 4.179 (lectSum, migrations).
const sumCat=cat=>cat==='dictee';
const lectSum=()=>[...new Set([...Object.keys(LANGS),...profLangs()])].reduce((t,l)=>t+gotN('lecture',l),0);
function rowsWon(cat){const all=[...new Set([...Object.keys(LANGS),...profLangs()])];
 if(sumCat(cat))return Array.from({length:cat==='dictee'&&orthFused()?lgBonusN():all.reduce((t,l)=>t+gotN(cat,l),0)},(_,i)=>i+1); // (before the fusion, the dictation of every language)
 return [...new Set((cat==='orthographe'?['',...all]:cat==='lecture'?all:progsOf(cat)).flatMap(l=>gotLevels(cat,l||undefined)))].map(L=>L+1).sort((a,b)=>a-b)}
const wins=cat=>rowsWon(cat).length;
// the row of the present her next victory brings in a subject (in a language); 0: that monster is already beaten, no present
function rowNext(cat,lang){if(isAgain(cat,lang))return 0;if(sumCat(cat))return wins(cat)+1;const r=fightAt(cat,lang)+1;return rowsWon(cat).includes(r)?0:r}
const rowsNext=cat=>(langCat(cat)?catLangs(cat):['']).map(l=>rowNext(cat,l||undefined)).filter(r=>r&&!rowSoon(cat,r));
// The familiar, drawn around (0,0) = the middle of its feet; stage 1 baby, 2 grown up.
function petBase(cat,stage){const S='stroke="#2A2340" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';let d='';
 if(cat==='maths')d=`${stage>1?`<path d="M-8 -16 Q-30 -34 -26 -10 Q-18 -14 -8 -8 Z M8 -16 Q30 -34 26 -10 Q18 -14 8 -8 Z" fill="#A78BFA" ${S}/>`:`<path d="M-7 -13 Q-20 -24 -18 -8 Q-12 -10 -7 -7 Z M7 -13 Q20 -24 18 -8 Q12 -10 7 -7 Z" fill="#A78BFA" ${S}/>`}
  <path d="M6 -4 Q18 -2 20 -12 L23 -14 L20 -8 Q18 2 6 0 Z" fill="#8B5CF6" ${S}/>
  <ellipse cx="0" cy="-7" rx="9" ry="8" fill="#8B5CF6" ${S}/><ellipse cx="0" cy="-5" rx="5" ry="5" fill="#DDD6FE"/>
  <path d="M-6 -24 L-7 -31 L-2 -26 Z M6 -24 L7 -31 L2 -26 Z" fill="#FDE68A" ${S}/>
  <ellipse cx="0" cy="-18" rx="9" ry="8" fill="#8B5CF6" ${S}/><ellipse cx="0" cy="-14.5" rx="5" ry="3" fill="#C4B5FD"/>
  <circle cx="-3.5" cy="-20" r="2" fill="#fff"/><circle cx="3.5" cy="-20" r="2" fill="#fff"/><circle cx="-3.2" cy="-19.6" r="1.1" fill="#2A2340"/><circle cx="3.8" cy="-19.6" r="1.1" fill="#2A2340"/>
  <circle cx="-1.5" cy="-14.5" r=".7" fill="#2A2340"/><circle cx="1.5" cy="-14.5" r=".7" fill="#2A2340"/>
  ${stage>1?`<path d="M-8 -25 L0 -40 L8 -25 Z" fill="#4C1D95" ${S}/><circle cx="2" cy="-32" r="1.3" fill="#FDE047"/><path d="M10 -15 Q16 -16 18 -12" stroke="#F97316" stroke-width="2" fill="none"/>`:''}`;
 else if(cat==='science')d=`${stage>1?`<rect x="-19" y="-14" width="8" height="10" rx="1" fill="#3D8BF2" ${S}/><path d="M-15 -14 V-4" stroke="#fff" stroke-width="1"/>`:''}
  <ellipse cx="0" cy="-12" rx="11" ry="12" fill="#A47148" ${S}/><ellipse cx="0" cy="-8" rx="7" ry="7" fill="#E8D3B0"/>
  <path d="M-9 -20 L-8 -28 L-3 -22 Z M9 -20 L8 -28 L3 -22 Z" fill="#A47148" ${S}/>
  <circle cx="-4.6" cy="-15.5" r="4.2" fill="#fff" ${S}/><circle cx="4.6" cy="-15.5" r="4.2" fill="#fff" ${S}/><circle cx="-4.2" cy="-15" r="1.9" fill="#2A2340"/><circle cx="4.2" cy="-15" r="1.9" fill="#2A2340"/>
  <path d="M-1.6 -11.5 L1.6 -11.5 L0 -8.5 Z" fill="#F59E0B"/><path d="M-4 0 L-4 -2 M4 0 L4 -2" stroke="#F59E0B" stroke-width="2"/>
  ${stage>1?`<path d="M-11 -26 L0 -31 L11 -26 L0 -21 Z" fill="#1F2937" ${S}/><path d="M9 -26 L11 -19" stroke="#F5C542" stroke-width="1.6"/><circle cx="11" cy="-18" r="1.6" fill="#F5C542"/>`:''}`;
 else if(cat==='dictee')d=`${stage>1?`<path d="M-7 -14 Q-14 -2 -12 2 L12 2 Q14 -2 7 -14 Z" fill="#E5484D" ${S}/>`:''}
  <path d="M7 -4 Q19 -4 16 -16" fill="none" stroke="#2A2340" stroke-width="5" stroke-linecap="round"/><path d="M7 -4 Q19 -4 16 -16" fill="none" stroke="#F4A259" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="0" cy="-6" rx="9" ry="7" fill="#F4A259" ${S}/>
  <path d="M-8.5 -21 L-8 -31 L-1.5 -25 Z M8.5 -21 L8 -31 L1.5 -25 Z" fill="#F4A259" ${S}/><path d="M-7 -23 L-6.8 -28 L-3.5 -25 Z M7 -23 L6.8 -28 L3.5 -25 Z" fill="#F9A8D4"/>
  <circle cx="0" cy="-17" r="9" fill="#F4A259" ${S}/><path d="M-2 -25 L-1 -21 M2 -25 L1 -21" stroke="#D97706" stroke-width="1.4"/>
  <ellipse cx="-3.3" cy="-17.5" rx="1.4" ry="2" fill="#2A2340"/><ellipse cx="3.3" cy="-17.5" rx="1.4" ry="2" fill="#2A2340"/>
  <path d="M-1.2 -14 L1.2 -14 L0 -12.6 Z" fill="#F472B6"/><path d="M-4 -13 L-10 -14 M-4 -12 L-10 -11 M4 -13 L10 -14 M4 -12 L10 -11" stroke="#2A2340" stroke-width=".8"/>
  ${stage>1?`<path d="M-9.5 -19 Q-10 -29 0 -29 Q10 -29 9.5 -19" fill="none" stroke="#333B55" stroke-width="2.2"/><rect x="-12.5" y="-21" width="4" height="6" rx="1.5" fill="#3D8BF2" ${S}/><rect x="8.5" y="-21" width="4" height="6" rx="1.5" fill="#3D8BF2" ${S}/>`:''}`;
 else d=`${stage>1?`<rect x="-10" y="-15" width="9" height="11" rx="2" fill="#9A6B3A" ${S}/>`:''}
  <path d="M6 -4 Q22 -2 20 -18 Q14 -10 6 -10 Z" fill="#F97316" ${S}/><path d="M20 -18 Q19 -12 15.5 -10.5 Q18 -15 20 -18 Z" fill="#fff"/>
  <ellipse cx="0" cy="-6" rx="8" ry="7" fill="#F97316" ${S}/><ellipse cx="0" cy="-4.5" rx="4" ry="4" fill="#FFF3E6"/>
  <path d="M-10 -18 Q-9 -26 -6.5 -31 L-3 -24.5 L3 -24.5 L6.5 -31 Q9 -26 10 -18 Q6 -10 0 -10 Q-6 -10 -10 -18 Z" fill="#F97316" ${S}/>
  <path d="M-9.5 -17 Q-4 -11 0 -11 Q4 -11 9.5 -17 Q4 -14.5 0 -15.5 Q-4 -14.5 -9.5 -17 Z" fill="#fff"/>
  <circle cx="-3.6" cy="-19" r="1.5" fill="#2A2340"/><circle cx="3.6" cy="-19" r="1.5" fill="#2A2340"/><circle cx="0" cy="-13.5" r="1.4" fill="#2A2340"/>
  <path d="M-7 -10.5 Q0 -7 7 -10.5 L6 -8 Q0 -5 -6 -8 Z" fill="#3CB97A" ${S}/>
  ${stage>1?`<path d="M20 -18 l1.5 -3 l1.5 3 l3 1.5 l-3 1.5 l-1.5 3 l-1.5 -3 l-3 -1.5 Z" fill="#FDE047"/>`:''}`;
 return d}
function hairBack(a){const c=a.hairColor;switch(a.hair){
 case 'long':return `<path d="M34 54 Q28 92 34 112 L86 112 Q92 92 86 54 Z" fill="${c}"/>`;
 case 'couettes':return `<ellipse cx="31" cy="74" rx="8" ry="15" fill="${c}"/><ellipse cx="89" cy="74" rx="8" ry="15" fill="${c}"/><circle cx="35" cy="60" r="3.5" fill="#F28CA0"/><circle cx="85" cy="60" r="3.5" fill="#F28CA0"/>`;
 case 'queue':return `<path d="M80 40 Q100 52 94 86 Q90 96 86 90 Q92 66 78 50 Z" fill="${c}"/><circle cx="82" cy="44" r="3.5" fill="#F28CA0"/>`;
 case 'court':return `<path d="M35 54 Q32 80 40 86 L80 86 Q88 80 85 54 Z" fill="${c}"/>`;
 default:return `<g fill="${c}">${[[36,50],[34,62],[36,74],[40,84],[84,50],[86,62],[84,74],[80,84],[44,40],[76,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`}}
function hairFront(a){const c=a.hairColor;return a.hair==='boucles'
 ?`<g fill="${c}">${[[42,40],[52,34],[63,33],[74,37],[80,46],[38,50]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8.5"/>`).join('')}</g>`
 :`<path d="M35 58 Q34 32 60 32 Q86 32 85 58 Q80 46 70 44 Q64 50 54 46 Q44 46 35 58 Z" fill="${c}"/>`}
// cat: '' for the base look, or a category to wear what she has won there (as after v victories, by default all of hers).
// Her chosen familiar stands by her in every picture of her (opt.noPet to leave it out).
/* Her own outfit (4.2): everything she unlocked, all categories mixed, one thing per place on her body.
   devoirs.outfit = {slot:'cat:j'}. Worn on the home page, in the corner and in Mon personnage;
   category pages and fights keep that category's outfit. The lab goggles go on the eyes (slot face) so a hat fits over them. */
const OUTFIT_SLOTS=[['head',tt('Sur la tête')],['face',tt('Sur les yeux')],['neck',tt('Autour du cou')],['body',tt('Par-dessus')],['back',tt('Dans le dos')],['lhand',tt('Dans la main gauche')],['rhand',tt('Dans la main droite')],['robe',tt('Ma robe')],['shoes',tt('Mes chaussures')]];
const slotOf=(c,j)=>EQUIP[c][j][1];
const outfitId=x=>x.c+':'+x.j;
function wardrobe(){const l=[];Object.keys(EQUIP).filter(hasGear).forEach(c=>{const st=gearState(c);
 st.acc.slice().sort((a,b)=>a-b).forEach(j=>l.push({s:slotOf(c,j),c,j}));
 st.robes.forEach(j=>l.push({s:'robe',c,j}));st.shoes.forEach(j=>l.push({s:'shoes',c,j}))});return l}
// what she chose, keeping only what is still hers
function myOutfit(){const o=store.get('devoirs.outfit',null)||{},have=wardrobe(),r={};
 OUTFIT_SLOTS.forEach(([s])=>{const it=o[s]&&have.find(x=>x.s===s&&outfitId(x)===o[s]);if(it)r[s]=it});return r}
function avatarSVG(cat,v,av,opt){opt=opt||{};const a=av||avatar(),on=cat&&EQUIP[cat];let worn=[],robe=null,shoe=null;
 if(on){const st=gearState(cat,v);worn=st.acc.map(j=>({s:EQUIP[cat][j][1],c:cat,j}));
  worn=worn.filter((x,i)=>!worn.slice(i+1).some(y=>y.s===x.s)); // 4.42: one item per place, the latest won (11 accessories for 7 places)
  if(st.robes.length)robe=ROBES[cat][st.robes[st.robes.length-1]][1];if(st.shoes.length)shoe=SHOES[cat][st.shoes[st.shoes.length-1]][1]}
 else if(!opt.bare)Object.values(opt.outfit||myOutfit()).forEach(x=>{if(x.s==='robe')robe=ROBES[x.c][x.j][1];else if(x.s==='shoes')shoe=SHOES[x.c][x.j][1];else worn.push(x)});
 // PAR-21 (Glums 22/12): the head alone (« Moi » tile) shows nothing held, or a wand's tip pokes out beside the face
 if(opt.head)worn=worn.filter(x=>x.s!=='lhand'&&x.s!=='rhand');
 const L=l=>worn.map(x=>x.s===l?eqd(x.c,x.j,2):'').join('');
 const front=worn.map(x=>eqd(x.c,x.j,3)||'').join('');
 const coat=worn.some(x=>EQUIP[x.c][x.j][0]==='la blouse blanche'),sleeve=coat?'#fff':robe&&!robe.suit?robe.c:robe&&robe.suit?robe.c:a.outfit;
 const pet=opt.noPet?null:(opt.pet!==undefined?opt.pet:myPet());
 if(newLook())return (opt.warm&&NL.warm?NL.warm:NL.avatar)(a,{names:[...worn.map(x=>EQUIP[x.c][x.j][0]),...[[ROBES,robe],[SHOES,shoe]].map(([T,o])=>o&&(Object.values(T).flat().find(r=>r[1]===o)||[])[0]).filter(Boolean)],L,front,sleeve,robe:robe?robeSVG(robe):'',shoe:shoe?shoeSVG(shoe,a.skin):'',lhand:worn.some(x=>x.s==='lhand'),rhand:worn.some(x=>x.s==='rhand'),pet:petSVG(pet,PET_X_NL)});
 return `<svg viewBox="0 0 120 160" class="av" aria-hidden="true">
 <ellipse class="shd" cx="60" cy="154" rx="28" ry="4.5" fill="rgba(0,0,0,.14)"/>
 <g class="spk h"><path d="M10 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F2A900"/></g>
 <g class="spk h"><path d="M106 26l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z" fill="#FF7FA3"/></g>
 <g class="spk h"><path d="M110 78l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" fill="#4CC488"/></g>
 <g class="bd">${L('back')}${hairBack(a)}
  <rect x="49" y="120" width="8" height="26" rx="3" fill="${a.skin}"/><rect x="63" y="120" width="8" height="26" rx="3" fill="${a.skin}"/>
  ${shoe?shoeSVG(shoe,a.skin):'<ellipse cx="52" cy="148" rx="8" ry="4.5" fill="#E5484D"/><ellipse cx="68" cy="148" rx="8" ry="4.5" fill="#E5484D"/>'}
  <g class="arm l"><rect x="29" y="92" width="10" height="26" rx="5" fill="${sleeve}" transform="rotate(12 34 94)"/><circle cx="30" cy="119" r="5" fill="${a.skin}"/></g>
  <g class="arm r"><rect x="81" y="92" width="10" height="26" rx="5" fill="${sleeve}" transform="rotate(-12 86 94)"/><circle cx="90" cy="119" r="5" fill="${a.skin}"/></g>
  ${robe?robeSVG(robe):`<path d="M44 88 Q60 84 76 88 L86 126 Q60 132 34 126 Z" fill="${a.outfit}"/>`}${L('body')}${front}
  ${worn.some(x=>x.s==='lhand')?`<g class="arm l">${L('lhand')}<circle cx="30" cy="119" r="5" fill="${a.skin}" stroke="rgba(0,0,0,.18)" stroke-width=".8"/></g>`:''}${worn.some(x=>x.s==='rhand')?`<g class="arm r">${L('rhand')}<circle cx="90" cy="119" r="5" fill="${a.skin}" stroke="rgba(0,0,0,.18)" stroke-width=".8"/></g>`:''}
  <rect x="55" y="78" width="10" height="11" fill="${a.skin}"/>${L('neck')}
  <circle cx="60" cy="58" r="25" fill="${a.skin}"/><circle cx="35.5" cy="61" r="4" fill="${a.skin}"/><circle cx="84.5" cy="61" r="4" fill="${a.skin}"/>
  <ellipse cx="45" cy="69" rx="5" ry="3" fill="#FF6B81" opacity=".45"/><ellipse cx="75" cy="69" rx="5" ry="3" fill="#FF6B81" opacity=".45"/>
  <g class="eyes n"><ellipse cx="51" cy="60" rx="3.4" ry="4.4" fill="#1F2A44"/><ellipse cx="69" cy="60" rx="3.4" ry="4.4" fill="#1F2A44"/><circle cx="52.3" cy="58.4" r="1.3" fill="#fff"/><circle cx="70.3" cy="58.4" r="1.3" fill="#fff"/></g>
  <g class="h" fill="none" stroke="#1F2A44" stroke-width="2.8" stroke-linecap="round"><path d="M46 61 Q51 55 56 61"/><path d="M64 61 Q69 55 74 61"/></g>
  <g class="s"><ellipse cx="51" cy="62" rx="3.2" ry="3.8" fill="#1F2A44"/><ellipse cx="69" cy="62" rx="3.2" ry="3.8" fill="#1F2A44"/><path d="M45 53 L55 51 M65 51 L75 53" stroke="#1F2A44" stroke-width="2.2" stroke-linecap="round"/></g>
  <path class="n" d="M54 70 Q60 75 66 70" stroke="#B23A48" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path class="h" d="M53 68 Q60 80 67 68 Z" fill="#B23A48"/>
  <path class="s" d="M54 74 Q60 69 66 74" stroke="#B23A48" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path class="s tear" d="M77 64 C77 64 74 69 74 71 A3 3 0 0 0 80 71 C80 69 77 64 77 64Z" fill="#6FB7FF"/>
  ${hairFront(a)}${L('face')}${L('head')}
 </g>${petSVG(pet)}</svg>`}
// Just her head, for the app icon and small places.
function headSVG(a){a=a||avatar();return `<svg viewBox="22 22 76 76" aria-hidden="true">${hairBack(a)}<circle cx="60" cy="58" r="25" fill="${a.skin}"/><circle cx="35.5" cy="61" r="4" fill="${a.skin}"/><circle cx="84.5" cy="61" r="4" fill="${a.skin}"/>
 <ellipse cx="45" cy="69" rx="5" ry="3" fill="#FF6B81" opacity=".45"/><ellipse cx="75" cy="69" rx="5" ry="3" fill="#FF6B81" opacity=".45"/>
 <ellipse cx="51" cy="60" rx="3.4" ry="4.4" fill="#1F2A44"/><ellipse cx="69" cy="60" rx="3.4" ry="4.4" fill="#1F2A44"/><circle cx="52.3" cy="58.4" r="1.3" fill="#fff"/><circle cx="70.3" cy="58.4" r="1.3" fill="#fff"/>
 <path d="M53 68 Q60 80 67 68 Z" fill="#B23A48"/>${hairFront(a)}</svg>`}
// The companion in the corner: her character, dressed for the category on screen, with her familiar.
let companionCat=null;
function companion(cat){const el=$('mascot');if(!el)return;if(companionCat===cat&&el.firstElementChild)return;companionCat=cat;el.innerHTML=avatarSVG('')} // ART-24: her own look everywhere
// mood('happy'|'sad'|'party'|'wave'|'idle') on every picture of her on screen, back to 'idle' after a moment.
function mascot(m){document.querySelectorAll('.mascot').forEach(el=>{clearTimeout(el._t);el.classList.remove('m-idle','m-happy','m-sad','m-party','m-wave');void el.offsetWidth;el.classList.add('m-'+m);
 if(m!=='idle')el._t=setTimeout(()=>{el.classList.remove('m-'+m);el.classList.add('m-idle')},{party:3000,sad:2600,wave:1800}[m]||1300)})}
// 4.122 (backlog JEU-43): on a page taller than the screen, her corner character hid keys or answers on a phone
// (« Rendre la monnaie »: the 4, the 7 and Effacer). When a button, a field or a choice lies under her, she slides out to
// the left, and comes back as soon as nothing is under her (scrolled to the end of the page, next screen). Her place is
// measured without the slide (offsetLeft/Top ignore transforms), checked on scroll, resize and each change of the screen.
const CORNER_HIT='button,input,select,textarea,a[href],[role="button"],[data-k],[data-v],[data-a],[tabindex]';
// ART-39 (Glums 31/12: « texte mangé en bas de page »): the same for a sentence under her, measured on its words, not on its box
// ART-58: and the big green answer of a correction; her hair needs a little more room than her body (6 px)
const CORNER_TXT='p,td,th,.say,.wh,.ld,.fixc .bg,.score,.good,.why,.yours';
function cornerCheck(){const el=$('mascot');if(!el)return;
 if(document.body.classList.contains('nocorner')||document.body.classList.contains('battle')||!el.offsetWidth){el.classList.remove('peek');return}
 const w=el.offsetWidth,h=el.offsetHeight,x0=el.offsetLeft+w*.14,x1=el.offsetLeft+w*.86,y0=el.offsetTop+h*.1,y1=el.offsetTop+h;
 let hit=false;const v=view();
 if(v)for(const b of v.querySelectorAll(CORNER_HIT)){const r=b.getBoundingClientRect();if(!r.width||!r.height)continue;
  if(r.right>x0&&r.left<x1&&r.bottom>y0&&r.top<y1){hit=true;break}}
 if(v&&!hit)for(const b of v.querySelectorAll(CORNER_TXT)){const g=document.createRange();g.selectNodeContents(b);
  if([...g.getClientRects()].some(r=>r.width&&r.height&&r.right>x0&&r.left<x1+6&&r.bottom>y0&&r.top<y1)){hit=true;break}}
 el.classList.toggle('peek',hit)}
let cornerRaf=0;const cornerSoon=()=>{if(cornerRaf)return;cornerRaf=requestAnimationFrame(()=>{cornerRaf=0;cornerCheck()})};
addEventListener('scroll',cornerSoon,{passive:true});addEventListener('resize',cornerSoon);
{const watch=()=>{const v=view(); /* ResizeObserver: a picture that arrives pushes the page down under her (ART-39) */if(v)new MutationObserver(cornerSoon).observe(v,{childList:true,subtree:true});if(v&&window.ResizeObserver)new ResizeObserver(cornerSoon).observe(v)};if(document.readyState==='loading')addEventListener('DOMContentLoaded',watch);else watch()}

