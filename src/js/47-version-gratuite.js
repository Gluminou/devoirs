/* ---------- BIZ-17: the free version, SWITCHED OFF everywhere until the app is sold ---------- */
/* Glums' choice of 27/12 (05:11 UTC), after his first idea of 26/12 (BIZ-55, the day's challenges only): the child beats 10
   monsters in the subjects she likes. Then the new monsters are bought, by a parent, in the Espace parents; the day's
   challenges stay free without end, as revision of what she has already seen, never a new monster. Nothing won is taken
   back: bestiary, wardrobe, mini-games, and fighting a beaten monster again (JEU-162) stay open. She never sees a price
   nor « ask your parents » (urging a child to have something bought is forbidden in the EU).
   MM_GRATUIT (src/index.html) is false in every published build; tools/build.mjs --vente --gratuit turns it on. The
   classes bought come from the family's account (mmCompte.classes(), comptes.js, BIZ-21): a purchase is worth it for all
   her brothers and sisters. The parents' side is in 47-offre-parents.js.
   Function declarations only: route() may call them before this file runs. */
function freeMax(){return 10}
function freeBought(){const l=window.mmCompte&&typeof mmCompte.classes==='function'?mmCompte.classes():[];return Array.isArray(l)&&l.includes(gradeNow())}
function freeOn(){return typeof MM_GRATUIT!=='undefined'&&MM_GRATUIT===true&&!freeBought()}
// the monsters she has won, all subjects and languages: [{c, l, L}]. The monster of a first fight (the one under her start,
// JEU-148) is not counted: a child placed higher must not have fewer monsters to beat than a beginner.
function freeWon(){const all=[...new Set([...Object.keys(LANGS),...profLangs()])];
 return Object.keys(CATS).filter(c=>c!=='dictee').flatMap(c=>(langCat(c)?all:['']).flatMap(l=>{const p=store.get(placeKey(c,l),null),t=p&&p.d&&(p.L>0||p.dn)?p.dn?(p.b&&p.b[0]?p.b[0][0]:-1):p.L-1:-1;
  return gotLevels(c,l||undefined).filter(L=>L!==t).map(L=>({c,l,L}))}))}
function freeOver(){return freeOn()&&freeWon().length>=freeMax()}
// revision only: the level her exercises are made for is the last monster she has beaten, not the next one
function seenLevel(cat,lang){const L=level(cat,lang);return freeOver()?Math.max(0,L-1):L}
// a subject (in a language) where she has beaten at least one monster: the only ones the challenges of the day can take
function freeSeen(c,l){return (l?[l]:langCat(c)?[...new Set([...Object.keys(LANGS),...profLangs()])]:['']).some(x=>gotLevels(c,x||undefined).length>0)}
// the challenges drawn before her tenth monster may name a subject she has never played: another one takes its place
function freeMission(m){if(!freeOver())return;let ch=false;
 for(let i=m.list.length-1;i>=0;i--){const x=m.list[i];if(m.done.includes(i)||freeSeen(x.c,x.l))continue;ch=true;
  const y=misCands().find(y=>!m.list.some(z=>z.c===y.c));if(y){m.list[i]=y;continue}
  m.list.splice(i,1);m.done=m.done.map(k=>k>i?k-1:k)}
 if(ch)store.set('devoirs.mission',m)}
// what stays open in a subject: the exercise of a challenge not done yet, opened from « Mes défis » (never the list)
function freeAllows(a,b,c){if(b!=='exercice')return false;const m=missionToday();if(!m||!m.list.some((x,i)=>x.c===a&&!m.done.includes(i)))return false;
 return !!c&&!LANGS[c]||!!window._defiPick&&Date.now()-window._defiPick<5000}
// the exercise of a challenge: another one each day, in turn (her levels no longer move, so « the least advanced » would
// always be the same)
function freePick(items){const l=items.filter(x=>x.sub==null);return l.length?l[Math.floor(Date.parse(today())/864e5)%l.length]:items[0]}
function freeSay(){return tt('Bravo ! Maintenant, place à tes défis du jour !')}
// the page after her tenth monster, and in place of any new fight afterwards
function freeEnd(){const W=freeWon(),m=missionToday(),todo=!!m&&m.done.length<m.list.length,say=todo?freeSay():firstEndSay()[1];
 track('gratuit_fin',{n:W.length});header('','#');
 view().innerHTML=`<div class="vgfin"><h2>${tt('{n} monstres battus !',{n:W.length})}</h2>
  <div class="vggrid">${W.slice(0,freeMax()).map(x=>`<span title="${esc(monsterName(x.L,x.c,x.l||undefined))}">${monsterSVG(x.L,x.c,x.l||undefined)}</span>`).join('')}</div>
  ${guideHTML(say,todo?'cheer':'wave')}
  <div class="row">${todo?`<button class="btn main big" id="vgdefis">${misStars(m)}${tt('Mes défis')}</button>`:''}<button class="btn${todo?'':' main'} big" id="vgdone">${tt('Terminer')}</button></div></div>`;
 icoify(view());guideWire(view());setTimeout(()=>{if(view().querySelector('.vgfin'))misTell(say)},G_IN); // no clip (English for now) = silent, never the device's voice
 if(todo)$('vgdefis').onclick=()=>{hush();go('#defis')};$('vgdone').onclick=()=>{hush();go('#')}}
