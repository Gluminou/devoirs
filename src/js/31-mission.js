/* ---------- JEU-54: Mission du jour ---------- */
/* Glums (backlog JEU-54, 22/12): each day, three « Défi du jour » on the subjects: two she has left aside and one she
   likes. Rules he set (14:48-14:50): the missions never take the lead over the general progression (at first no banner on
   the home page and no page of their own, only a badge on the subject's tile; since 26/12 a small button and a page,
   validated by him because nobody understood them: 46-mes-defis.js); a challenge is any normal exercise (or
   Test) of that subject, which counts as usual for her levels and for waking a sleeping monster; it is done when she
   finishes it, whatever her score; the reward is smaller than a victory (no clothing, no accessory); no streak, no
   penalty for a day missed. The three done put a stamp on her mission card (Glums' choice 16:01, instead of a series
   of AI stickers: « énormément de stickers dans l'app »): 10 stamps = a medal in her showcase, then a new card. Since
   JEU-131, the 5th stamp of a card also brings a present. All
   endless. 16:10 Glums: it follows the art direction: card, stamps and medal drawn like the stickers (art/mis/). « Left aside » = days since she last played the subject, then the time spent on it over the last 7 days,
   the dictation counted per language, never the level (memory matieres-delaissees.md). A switch in Espace parents
   turns it off (devoirs.missionoff, synced).
   devoirs.mission = {d:'YYYY-MM-DD', list:[{c, l?}], done:[index…]}, chosen once a day (synced, so the same on every
   device); devoirs.missionstk = missions done (stamps; medals = every 10); devoirs.missionshow = the mission whose stamp is
   still to show on the home page (-1 when none).
   Function declarations only: the home page draws before this file runs. */
function misOn(){return store.get('devoirs.missionoff',false)!==true}
// a card holds 10 stamps; a full card becomes a medal in the showcase, and a new card starts
function misCard(){return 10}
function misCount(){return Math.max(0,Math.floor(+store.get('devoirs.missionstk',0)||0))}
// the subjects she could be challenged on, Orthographe once per language
function misCands(){const l=[];shown().filter(c=>!catSoon(c)&&!subjectLocked(c)).forEach(c=>{if(c==='orthographe')dLangs().forEach(g=>l.push({c,l:g}));else l.push({c})});return l}
// each with the days since she last played it, the time spent on it this week, and how much it is left aside (score)
function misRank(l){const L=store.get(SLOG,[])||[],t0=Date.parse(today()),wk=dstr(new Date(Date.now()-6*864e5));
 return l.map(x=>{let last='',sec=0;L.forEach(e=>{if(!e||!isAct(e,x.c,x.l))return;if(e.d>last)last=e.d;if(e.d>=wk)sec+=+e.sec||0});
  const days=last?Math.round((t0-Date.parse(last))/864e5):30;return Object.assign({},x,{sec,days,score:Math.min(days,14)*600-sec})})}
/* JEU-159 (Glums' video, 28/12): the Lecture challenge had no language: it opened in the last tab used (Mandarin, then
   French) and any language ticked it. Lecture is still chosen as one subject, so that it does not come more often than
   before, then it gets one of her languages for the day: the one left aside the most, or, when Lecture is there as the
   subject she likes, the one she reads the most. '' = no language (another subject) */
function misLang(c,fav){const G=langCat(c)?catLangs(c):[];if(!G.length)return '';
 return misRank(G.map(l=>({c,l}))).sort((a,b)=>fav?b.sec-a.sec||a.days-b.days:b.score-a.score)[0].l}
function misPick(){const S=misRank(misCands());
 // the two left aside the most (one per subject), then the one she spent the most time on this week
 const out=[],took=new Set(),take=(x,fav)=>{const l=x.l||misLang(x.c,fav);out.push(l?{c:x.c,l}:{c:x.c});took.add(x.c)};
 S.slice().sort((a,b)=>b.score-a.score).forEach(x=>{if(out.length<2&&!took.has(x.c))take(x)});
 const fav=S.filter(x=>!took.has(x.c)).sort((a,b)=>b.sec-a.sec||a.days-b.days)[0];if(fav)take(fav,true);return out}
// JEU-103 (Glums 26/12, first launch: « Défi terminé » before anyone spoke of challenges): on a profile made by the first
// launch, no challenge during the first session, so the first fight ticks nothing. devoirs.misgate = {d, left?} from the
// end of the first launch; they open, all new, on the first return to home after the screen of the end of the first
// session (or on another day), and Gribouille says what they are (homeTips). No key (Chloé, older profiles) = open.
function misGateStart(){store.set('devoirs.misgate',{d:today()})}
function misGate(){const g=store.get('devoirs.misgate',null);if(!g||typeof g!=='object')return true;
 if(!store.get('devoirs.ftueend',false)||(location.hash&&location.hash!=='#'))return false;
 if(!g.left&&g.d===today())return false;store.set('devoirs.misgate','open');store.set('devoirs.mission',null);return true}
// she leaves home after the end of the first session: the next return opens them
function misGateLeft(){const g=store.get('devoirs.misgate',null);if(g&&typeof g==='object'&&!g.left&&store.get('devoirs.ftueend',false)&&location.hash&&location.hash!=='#')store.set('devoirs.misgate',Object.assign({},g,{left:1}))}
function misSay(){return tt('Voici tes défis du jour ! Fais un exercice dans chaque matière qui a une étoile. Finis-les tous pour gagner un tampon.')}
/* JEU-183 (31/12, ChatGPT MM1-03): the device's date went back (clock set back, a trip west). The challenges of a later day
   were replaced by new ones: three more to do and one stamp more without sync; with sync, the other device's later day won
   the merge (MM_MERGE) and this one drew its own again at each send, so what was done was wiped until the next day.
   A mission of a later day than the device's stays the mission of the day, until the device's date catches up. */
function missionToday(){if(!misOn()||typeof C==='undefined'||!C||!misGate())return null;const d=today();let m=store.get('devoirs.mission',null);
 if(!m||(m.d!==d&&!(typeof m.d==='string'&&m.d>d))||!Array.isArray(m.list)){m={d,list:misPick(),done:[],v:2};if(!m.list.length)return null;store.set('devoirs.mission',m)}
 if(!Array.isArray(m.done))m.done=[];
 /* JEU-178 (31/12, campagne de test du CP): the three challenges split over two devices (two on one, the last on the other,
    each offline) were all done once synced (MM_MERGE), but the stamp only comes on the device that ticks the last one, and
    neither did. A mission of this version (v:2) says it gave its stamp (st); done but not stamped = the stamp is given
    here, once. Both devices that each finished all three = st on both, and missionstk only grows: still one stamp.
    A mission of an older version (no v) is left alone: its stamp may have been given without st. */
 if(m.v===2&&!m.st&&m.list.length&&m.done.length>=m.list.length)misStamp(m);
 // CON-157: a challenge drawn before Orthographe was behind its padlock: another subject takes its place
 const k=m.list.findIndex((x,i)=>subjectLocked(x.c)&&!m.done.includes(i));if(k>=0){const y=misCands().find(x=>!m.list.some(z=>z.c===x.c));if(y)m.list[k]=y;else if(m.list.length>1&&!m.done.length)m.list.splice(k,1);store.set('devoirs.mission',m)}
 // JEU-159: a challenge drawn before it had a language, or whose language a parent has taken away since, gets one for the
 // rest of the day. One already done is left as it is
 m.list.forEach((x,i)=>{if(m.done.includes(i)||!langCat(x.c))return;const G=catLangs(x.c);
  if(G.length&&!G.includes(x.l)){m.list[i]={c:x.c,l:misLang(x.c)};store.set('devoirs.mission',m)}});
 return m}
/* JEU-184 (31/12, ChatGPT MM1-04): the app left open all night still showed the day before's challenges in the morning,
   « Terminé » included, until another page was opened. When the date changes, home, « Mes défis » and a subject's page
   (its « Défi du jour » button) are drawn again, at the next return to the app or within a minute; never in an exercise,
   a fight or a scene. */
let misDay=today();
function misDayCheck(){const d=today();if(d===misDay||document.hidden)return;misDay=d;const h=location.hash.replace(/^#/,'');
 if($('reveal')||!(h===''||h==='defis'||shown().includes(h)))return;route()}
document.addEventListener('visibilitychange',misDayCheck);setInterval(misDayCheck,60000);
// the stamp of a mission whose challenges are all done: counted at once, shown on the end screen or the home page
function misStamp(m){const n=misCount();m.st=1;store.set('devoirs.mission',m);store.set('devoirs.missionstk',n+1);store.set('devoirs.missionshow',n);if(petFeteDue(n+1))petFeteGive()}
// the badge on a subject's tile on the home page
function missionBadge(c){const m=missionToday();if(!m)return '';const i=m.list.findIndex(x=>x.c===c);if(i<0)return '';
 const x=m.list[i],ok=m.done.includes(i),fl=x.l&&LANGS[x.l]?' '+LANGS[x.l].flag:'';
 return `<span class="defi${ok?' ok':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${ok?'<path d="M5 12.5 L10 17 L19 7" fill="none" stroke="#2A2340" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M12 2.5 L14.9 8.6 L21.5 9.4 L16.6 13.9 L17.9 20.5 L12 17.2 L6.1 20.5 L7.4 13.9 L2.5 9.4 L9.1 8.6 Z" fill="#fff" stroke="#2A2340" stroke-width="2" stroke-linejoin="round"/>'}</svg><span class="dftx">${ok?tt('Défi terminé'):tt('Défi du jour')}</span>${fl}</span>`}
// an exercise or a Test ended (sessionDone): a challenge of that subject is done, whatever the score
function missionMark(a,lang){const m=missionToday();if(!m)return;const i=m.list.findIndex((x,k)=>x.c===a&&(!x.l||x.l===lang)&&!m.done.includes(k));if(i<0)return;
 m.done.push(i);const all=m.done.length>=m.list.length;track('defi_fini',{c:a,l:lang,n:m.done.length});
 // the reward is saved at once; she stamps from the end screen (« Mon tampon ! »), or on the home page
 if(all)misStamp(m);else store.set('devoirs.mission',m);
 window._misMsg={t:Date.now(),i}} // read by misEnd (46-mes-defis.js), on the end screen
// JEU-68 (Glums 23/12, « si une matière a un défi du jour je veux voir un bouton Défi du jour entre exercice et test »):
// the subject's challenge of the day, the first one not done yet (Orthographe: one per language), or null
function defiFor(cat){const m=missionToday();if(!m)return null;let k=m.list.findIndex((x,i)=>x.c===cat&&!m.done.includes(i));const ok=k<0;if(ok)k=m.list.findIndex(x=>x.c===cat);
 return k<0?null:{l:m.list[k].l||'',ok}}
// the button on the subject's page, between Exercice and Test: it opens the advised exercise (exercisePage picks it)
function defiButton(cat){const d=defiFor(cat);if(!d)return '';const fl=d.l&&LANGS[d.l]?'\u00a0<span class="fl">'+LANGS[d.l].flag+'</span>':'';
 if(d.ok)return `<div class="sub defi done">${subPic('2714')}<b>${tt('Défi terminé')}${fl}</b></div>`;
 return `<button class="sub defi" id="defigo" data-l="${d.l}">${subPic('2b50')}<b>${tt('Défi du jour')}${fl}</b></button>`}
function defiWire(cat){const b=$('defigo');if(!b)return;b.onclick=()=>{window._defiPick=Date.now();track('defi_bouton',{c:cat,l:b.dataset.l||''});go('#'+cat+'/exercice'+(b.dataset.l?'/'+b.dataset.l:''))}}
// exercisePage: just after a tap on the button, go straight to the advised exercise: one that wakes a sleeping
// monster, else a new one, else the one she has gone least far in, else the first mastered one
function defiPick(items,z){const t=window._defiPick;window._defiPick=0;if(!t||Date.now()-t>5000||!items.length)return null;
 const todo=items.filter(x=>!x.m);return items.find(z)||todo.find(x=>x.nw)||todo.slice().sort((a,b)=>(a.j+1)/(a.n||1)-(b.j+1)/(b.n||1))[0]||items[0]}
// drawn in the app's style (Glums 16:10: « suivre la direction artistique »): the card (art/mis/card.webp, 900 x 458, its
// ten slots measured on the picture), the stamps and the medals, which go round (misStamps / misMedals)
function misStamps(){return ['stamp-star','stamp-heart','stamp-moon','stamp-flower','stamp-sun','stamp-clover','stamp-rocket','stamp-rainbow']}
function misMedals(){return ['medal','medal-heart','medal-moon','medal-crown']}
function misImg(f){return 'art/mis/'+f+'.webp?v=1'}
// her current card: n stamps on it (the last one, when given, slams in)
function misCardSVG(n,fresh){const N=misCard(),card=Math.floor(Math.max(0,n-1)/N),S=misStamps();
 const slots=Array.from({length:N},(_,j)=>{const x=132.5+(j%5)*158.5,y=j<5?184.3:338.2,on=j<n-card*N,last=fresh&&j===n-card*N-1;
  return on?`<g class="mslot${last?' mnew':''}"><image class="mstamp" style="transform-origin:${x}px ${y}px" href="${misImg(S[(j+card)%S.length])}" x="${x-62}" y="${y-62}" width="124" height="124"/></g>`:''}).join('');
 return `<svg class="mcard" viewBox="0 0 900 458" aria-hidden="true"><image href="${misImg('card')}" x="0" y="0" width="900" height="458"/>${slots}</svg>`}
function misMedal(i){const M=misMedals();return `<img src="${misImg(M[i%M.length])}" alt="" draggable="false">`}
// JEU-70 (Glums 23/12): the medal becomes a real gift. Her character wears her last medal on the home page (pinned on
// her chest, in the avatar's 120 x 160 frame), and « Mes diplômes » ends with her showcase: every medal won and the card
// in progress. A medal won stays shown even if a parent turns the challenges off.
function misMedalsWon(){return Math.floor(misCount()/misCard())}
function misWear(){const m=misMedalsWon();if(!m)return '';const M=misMedals();
 return `<g class="medw"><image href="${misImg(M[(m-1)%M.length])}" x="${misWearAt()[0]}" y="${misWearAt()[1]}" width="${misWearAt()[2]}" height="${misWearAt()[2]}"/></g>`}
// where the medal hangs: x, y, size
function misWearAt(){return [62,90,20]}
function misVitrine(){const n=misCount(),m=misMedalsWon();if(!n&&!misOn())return '';
 return `<p class="sect">${tt('Mes médailles')}</p><div class="medvit">
  <div class="medcard dcard">${misCardFull(n,{next:true})}</div>
  <p class="medleft">${n?misLeftText(n):tt('Finis tous tes défis du jour pour gagner un tampon. Chaque rangée de tampons donne un cadeau.')}</p>
  ${m?`<div class="mshow medrow">${Array.from({length:m},(_,i)=>`<span class="mmedal">${misMedal(i)}</span>`).join('')}</div>`:''}</div>`}
// the stamp of the day's mission not put yet, on the home page, after the rewards of her victories (pendingReveals)
function missionChest(){if($('reveal')||(location.hash&&location.hash!=='#'))return;stampScene()}
