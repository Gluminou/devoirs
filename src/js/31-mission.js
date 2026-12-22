/* ---------- JEU-54: Mission du jour ---------- */
/* Glums (backlog JEU-54, 22/12): each day, three « Défi du jour » on the subjects: two she has left aside and one she
   likes. Rules he set (14:48-14:50): the missions never take the lead over the general progression, so no banner on
   the home page and no page of their own, only a badge on the subject's tile; a challenge is any normal exercise (or
   Test) of that subject, which counts as usual for her levels and for waking a sleeping monster; it is done when she
   finishes it, whatever her score; the reward is smaller than a victory (no clothing, no accessory): the three done
   open a chest with a mission sticker (series of 20, then a medal drawn in code); no streak, no penalty for a day
   missed. « Left aside » = days since she last played the subject, then the time spent on it over the last 7 days,
   the dictation counted per language, never the level (memory matieres-delaissees.md). A switch in Espace parents
   turns it off (devoirs.missionoff, synced).
   devoirs.mission = {d:'YYYY-MM-DD', list:[{c, l?}], done:[index…]}, chosen once a day (synced, so the same on every
   device); devoirs.missionstk = mission stickers won (album keys 'x:<i>', and 'x:m' for the medal);
   devoirs.missionshow = the sticker whose chest is still to open (-1 when none).
   Function declarations only: the home page draws before this file runs. */
function misOn(){return store.get('devoirs.missionoff',false)!==true}
function misSerie(){return 20}
// drawn so far (art/mis/<i>.webp); the next ones show Gribouille cheering until they are drawn
function misDrawn(){return 3}
function misNames(){return [tt('Gribouille explorateur'),tt('Gribouille astronaute'),tt('Gribouille pirate'),tt('Gribouille plongeur'),tt('Gribouille chevalier'),
 tt('Gribouille pompier'),tt('Gribouille cuisinier'),tt('Gribouille magicien'),tt('Gribouille peintre'),tt('Gribouille détective'),tt('Gribouille jardinier'),
 tt('Gribouille musicien'),tt('Gribouille cow-boy'),tt('Gribouille super-héros'),tt('Gribouille footballeur'),tt('Gribouille skieur'),tt('Gribouille docteur'),
 tt('Gribouille viking'),tt('Gribouille surfeur'),tt('Gribouille boulanger')]}
function misCount(){return Math.max(0,Math.floor(+store.get('devoirs.missionstk',0)||0))}
// the subjects she could be challenged on, the dictation once per language
function misCands(){const l=[];shown().forEach(c=>{if(c==='dictee')dLangs().forEach(g=>l.push({c,l:g}));else l.push({c})});return l}
function misPick(){const L=store.get(SLOG,[])||[],t0=Date.parse(today()),wk=dstr(new Date(Date.now()-6*864e5));
 const S=misCands().map(x=>{let last='',sec=0;L.forEach(e=>{if(!e||e.a!==x.c||(x.l&&e.lang!==x.l))return;if(e.d>last)last=e.d;if(e.d>=wk)sec+=+e.sec||0});
  const days=last?Math.round((t0-Date.parse(last))/864e5):30;return Object.assign({},x,{sec,days,score:Math.min(days,14)*600-sec})});
 // the two left aside the most (one per subject), then the one she spent the most time on this week
 const out=[],took=new Set(),take=x=>{out.push(x.l?{c:x.c,l:x.l}:{c:x.c});took.add(x.c)};
 S.slice().sort((a,b)=>b.score-a.score).forEach(x=>{if(out.length<2&&!took.has(x.c))take(x)});
 const fav=S.filter(x=>!took.has(x.c)).sort((a,b)=>b.sec-a.sec||a.days-b.days)[0];if(fav)take(fav);return out}
function missionToday(){if(!misOn()||typeof C==='undefined'||!C)return null;const d=today();let m=store.get('devoirs.mission',null);
 if(!m||m.d!==d||!Array.isArray(m.list)){m={d,list:misPick(),done:[]};if(!m.list.length)return null;store.set('devoirs.mission',m)}
 if(!Array.isArray(m.done))m.done=[];return m}
// the badge on a subject's tile on the home page
function missionBadge(c){const m=missionToday();if(!m)return '';const i=m.list.findIndex(x=>x.c===c);if(i<0)return '';
 const x=m.list[i],ok=m.done.includes(i),fl=x.l&&LANGS[x.l]?' '+LANGS[x.l].flag:'';
 return `<span class="defi${ok?' ok':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${ok?'<path d="M5 12.5 L10 17 L19 7" fill="none" stroke="#2A2340" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M12 2.5 L14.9 8.6 L21.5 9.4 L16.6 13.9 L17.9 20.5 L12 17.2 L6.1 20.5 L7.4 13.9 L2.5 9.4 L9.1 8.6 Z" fill="#fff" stroke="#2A2340" stroke-width="2" stroke-linejoin="round"/>'}</svg>${ok?tt('Défi réussi'):tt('Défi du jour')}${fl}</span>`}
// an exercise or a Test ended (sessionDone): a challenge of that subject is done, whatever the score
function missionMark(a,lang){const m=missionToday();if(!m)return;const i=m.list.findIndex((x,k)=>x.c===a&&(!x.l||x.l===lang)&&!m.done.includes(k));if(i<0)return;
 m.done.push(i);const all=m.done.length>=m.list.length;track('defi_fini',{c:a,l:lang,n:m.done.length});
 // the reward is saved at once; the chest opens on the home page
 if(all){const n=misCount();store.set('devoirs.missionstk',n+1);store.set('devoirs.missionshow',n)}
 store.set('devoirs.mission',m);
 window._misMsg={t:Date.now(),h:`<p class="lvlmove up defimsg">${tt('Défi du jour réussi !')} ${ofN(m.done.length,m.list.length)}${all?' · '+tt('Le coffre de la mission t\'attend sur l\'accueil !'):''}</p>`}}
// the line shown on the end screen of the exercise that just finished
function missionLine(){const x=window._misMsg;window._misMsg=null;return x&&Date.now()-x.t<10000?x.h:''}
// album: her mission stickers, then the medal once the series is complete
function misStickers(){const n=Math.min(misCount(),misSerie()),l=[];for(let i=0;i<n;i++)l.push('x:'+i);if(n>=misSerie())l.push('x:m');return l}
function misMedal(){return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4 L32 26 L44 4 L54 4 L38 32 L26 32 L10 4 Z" fill="#60A5FA" stroke="#2A2340" stroke-width="2.6" stroke-linejoin="round"/><path d="M28 4 L32 12 L36 4" fill="#F472B6" stroke="#2A2340" stroke-width="2.6" stroke-linejoin="round"/>
 <circle cx="32" cy="42" r="18" fill="#F5C542" stroke="#2A2340" stroke-width="3"/><circle cx="32" cy="42" r="12.5" fill="#FCD34D" stroke="#B45309" stroke-width="1.6"/>
 <path d="M32 33.5 L34.6 39 L40.5 39.6 L36 43.6 L37.3 49.5 L32 46.5 L26.7 49.5 L28 43.6 L23.5 39.6 L29.4 39 Z" fill="#fff" stroke="#B45309" stroke-width="1.4" stroke-linejoin="round"/><path d="M22 35 Q25 30 30 29" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></svg>`}
function misArt(i){if(i==='m')return misMedal();i=+i;const src=i<misDrawn()?`art/mis/${i}.webp?v=1`:GUIDE.img('cheer');
 return `<svg viewBox="0 0 64 64" aria-hidden="true"><image href="${src}" x="0" y="0" width="64" height="64" preserveAspectRatio="xMidYMid meet"/></svg>`}
function misName(i){return i==='m'?tt('La médaille des missions'):misNames()[+i]||GUIDE.name}
// the chest of the day's mission, on the home page, after the rewards of her victories (pendingReveals)
function missionChest(){if($('reveal')||(location.hash&&location.hash!=='#'))return;const n=store.get('devoirs.missionshow',-1);if(typeof n!=='number'||n<0)return;
 store.set('devoirs.missionshow',-1);const serie=misSerie(),k=n<serie?String(n):n===serie?'m':'',full=n===serie-1;
 const el=document.createElement('div');el.className='reveal k-item k-mission';el.id='reveal';el.style.setProperty('--t','1.9s');el.setAttribute('role','dialog');el.setAttribute('aria-label',tt('Mission du jour réussie !'));
 const prize=k?`<span class="stk">${misArt(k)}</span>`:`<img class="bigguide" src="${GUIDE.img('cheer')}" alt="">`;
 el.innerHTML=`<div class="flash"></div><div class="stage"><div class="chest">${chestSVG()}</div><div class="prize misprize">${prize}</div></div>
  <div class="rtext"><div class="rtitle">${tt('Mission du jour réussie !')}</div><div class="rname">${esc(k?cap(misName(k)):tt('Bravo !'))}</div>${full?`<div class="rname">${tt('La série est complète : la médaille des missions est dans ton album !')}</div>`:''}</div>
  <div class="confetti">${Array.from({length:24},(_,i)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1-.3).toFixed(2)};--r:${Math.round(Math.random()*720)}deg;--d:${(1.7+i%5*.06).toFixed(2)}s;background:${['#F5C542','#F472B6','#60A5FA','#34D399','#F97316'][i%5]}"></i>`).join('')}</div>
  <div class="rbtns">${k?`<button class="btn main big" id="rtry">${tt('Voir mon album')}</button>`:''}<button class="btn big" id="rok">${tt('Super !')}</button></div><div class="rtap">${tt('Touche pour ouvrir !')}</div>`;
 document.body.appendChild(el);track('coffre_mission',{n});
 // she opens it herself, as the chests of her victories (JEU-47)
 let opened=false;const pause=setTimeout(()=>{if(!opened)el.classList.add('wait')},300);
 const open=()=>{if(opened)return;opened=true;clearTimeout(pause);el.classList.remove('wait');[0,.32,.64].forEach(t=>setTimeout(()=>sfx('tick'),t*1000));setTimeout(()=>sfx('open'),950);setTimeout(()=>sfx('fanfare'),1100)};
 el.addEventListener('pointerup',open);el.tabIndex=-1;setTimeout(()=>{try{el.focus({preventScroll:true})}catch(e){}},50);
 const close=()=>{el.classList.add('out');el.removeAttribute('id');setTimeout(()=>el.remove(),300)};
 if($('rtry'))$('rtry').onclick=()=>{close();go('#album')};$('rok').onclick=close}
// Espace parents › Réglages
function missionSetting(){return `<label class="pspeed pchrono"><span>⭐ ${tt('Défis du jour')}<small>${tt("Chaque jour, trois défis : deux matières un peu laissées de côté et une matière préférée. Un défi, c'est un exercice normal. Les trois finis donnent un sticker de mission.")}</small></span><input type="checkbox" class="pswitch" id="defisw"${misOn()?' checked':''}></label>`}
