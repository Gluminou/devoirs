/* ---------- JEU-54: Mission du jour ---------- */
/* Glums (backlog JEU-54, 22/12): each day, three « Défi du jour » on the subjects: two she has left aside and one she
   likes. Rules he set (14:48-14:50): the missions never take the lead over the general progression, so no banner on
   the home page and no page of their own, only a badge on the subject's tile; a challenge is any normal exercise (or
   Test) of that subject, which counts as usual for her levels and for waking a sleeping monster; it is done when she
   finishes it, whatever her score; the reward is smaller than a victory (no clothing, no accessory); no streak, no
   penalty for a day missed. The three done put a stamp on her mission card (Glums' choice 16:01, instead of a series
   of AI stickers: « énormément de stickers dans l'app »): 10 stamps = a medal in her showcase, then a new card. All
   drawn in code, endless, nothing to draw or pay. « Left aside » = days since she last played the subject, then the time spent on it over the last 7 days,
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
 window._misMsg={t:Date.now(),h:`<p class="lvlmove up defimsg">${tt('Défi du jour réussi !')} ${ofN(m.done.length,m.list.length)}${all?' · '+tt('Ton tampon t\'attend sur l\'accueil !'):''}</p>`}}
// the line shown on the end screen of the exercise that just finished
function missionLine(){const x=window._misMsg;window._misMsg=null;return x&&Date.now()-x.t<10000?x.h:''}
// the stamps and medals, drawn in code: colours and shapes go round, so every card and medal looks a little different
function misColor(i){return ['#F472B6','#60A5FA','#34D399','#F5C542','#A78BFA','#F97316','#22D3EE','#FB7185'][i%8]}
function misShape(i,cx,cy,r,fill){const k=i%4;
 if(k===0){let d='';for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,q=j%2?r*.45:r;d+=(j?'L':'M')+(cx+q*Math.cos(a)).toFixed(1)+' '+(cy+q*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="${fill}" stroke="#2A2340" stroke-width="2" stroke-linejoin="round"/>`}
 if(k===1)return `<path d="M${cx} ${cy+r*.85} C${cx-r*1.3} ${cy-r*.1} ${cx-r*.7} ${cy-r*1.1} ${cx} ${cy-r*.45} C${cx+r*.7} ${cy-r*1.1} ${cx+r*1.3} ${cy-r*.1} ${cx} ${cy+r*.85}Z" fill="${fill}" stroke="#2A2340" stroke-width="2" stroke-linejoin="round"/>`;
 if(k===2)return `<path d="M${cx+r*.3} ${cy-r} A${r} ${r} 0 1 0 ${cx+r*.3} ${cy+r} A${r*.78} ${r*.78} 0 1 1 ${cx+r*.3} ${cy-r}Z" fill="${fill}" stroke="#2A2340" stroke-width="2" stroke-linejoin="round"/>`;
 return Array.from({length:5},(_,j)=>{const a=-Math.PI/2+j*Math.PI*2/5;return `<circle cx="${(cx+r*.55*Math.cos(a)).toFixed(1)}" cy="${(cy+r*.55*Math.sin(a)).toFixed(1)}" r="${(r*.45).toFixed(1)}" fill="${fill}" stroke="#2A2340" stroke-width="2"/>`}).join('')+`<circle cx="${cx}" cy="${cy}" r="${(r*.32).toFixed(1)}" fill="#FDE68A" stroke="#2A2340" stroke-width="2"/>`}
// her current card: n stamps on it (the last one, when given, slams in)
function misCardSVG(n,fresh){const N=misCard(),card=Math.floor(Math.max(0,n-1)/N),col=misColor(card+3);
 const slots=Array.from({length:N},(_,j)=>{const x=34+(j%5)*58,y=44+Math.floor(j/5)*62,on=j<n-card*N,last=fresh&&j===n-card*N-1;
  return `<g class="mslot${last?' mnew':''}"><circle cx="${x}" cy="${y}" r="23" fill="#fff" stroke="#C9BFE6" stroke-width="2.4" stroke-dasharray="5 4"/>${on?`<g class="mstamp" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="22" fill="${misColor(j+card)}" opacity=".25"/>${misShape(j+card,x,y,15,misColor(j+card))}</g>`:''}</g>`}).join('');
 return `<svg class="mcard" viewBox="0 0 300 140" aria-hidden="true"><rect x="3" y="3" width="294" height="134" rx="18" fill="#FFF7E6" stroke="#2A2340" stroke-width="4"/><rect x="3" y="3" width="294" height="12" rx="6" fill="${col}"/>${slots}</svg>`}
function misMedal(i){const c=misColor(i),r=['#60A5FA','#F472B6','#34D399','#A78BFA'][i%4];
 return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4 L32 26 L44 4 L54 4 L38 32 L26 32 L10 4 Z" fill="${r}" stroke="#2A2340" stroke-width="2.6" stroke-linejoin="round"/>
 <circle cx="32" cy="42" r="18" fill="#F5C542" stroke="#2A2340" stroke-width="3"/><circle cx="32" cy="42" r="12.5" fill="#FCD34D" stroke="#B45309" stroke-width="1.6"/>${misShape(i,32,42,8.5,c)}</svg>`}
function misShowcase(n){const m=Math.floor(n/misCard());if(!m)return '';return `<div class="mshow">${Array.from({length:m},(_,i)=>`<span class="mmedal${i===m-1&&n%misCard()===0?' mnew':''}">${misMedal(i)}</span>`).join('')}</div>`}
// the stamp of the day's mission, on the home page, after the rewards of her victories (pendingReveals)
function missionChest(){if($('reveal')||(location.hash&&location.hash!=='#'))return;const s=store.get('devoirs.missionshow',-1);if(typeof s!=='number'||s<0)return;
 store.set('devoirs.missionshow',-1);const n=s+1,full=n%misCard()===0;
 const el=document.createElement('div');el.className='reveal k-mission';el.id='reveal';el.style.setProperty('--t','1.6s');el.setAttribute('role','dialog');el.setAttribute('aria-label',tt('Mission du jour réussie !'));
 el.innerHTML=`<div class="flash"></div><div class="stage mstage">${misCardSVG(n,true)}</div>
  <div class="rtext"><div class="rtitle">${tt('Mission du jour réussie !')}</div><div class="rname">${full?tt('Ta carte est pleine : une nouvelle médaille pour ta vitrine !'):tt('Un tampon de plus sur ta carte de mission.')}</div></div>
  ${misShowcase(n)}
  <div class="confetti">${Array.from({length:full?48:20},(_,i)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1-.3).toFixed(2)};--r:${Math.round(Math.random()*720)}deg;--d:${(1.7+i%5*.06).toFixed(2)}s;background:${['#F5C542','#F472B6','#60A5FA','#34D399','#F97316'][i%5]}"></i>`).join('')}</div>
  <div class="rbtns"><button class="btn main big" id="rok">${tt('Super !')}</button></div>`;
 document.body.appendChild(el);track('coffre_mission',{n});
 setTimeout(()=>sfx('slap'),650);setTimeout(()=>sfx(full?'bigfanfare':'fanfare'),900);
 el.tabIndex=-1;setTimeout(()=>{try{el.focus({preventScroll:true})}catch(e){}},50);
 $('rok').onclick=()=>{el.classList.add('out');el.removeAttribute('id');setTimeout(()=>el.remove(),300)}}
// Espace parents › Réglages
function missionSetting(){return `<label class="pspeed pchrono"><span>⭐ ${tt('Défis du jour')}<small>${tt("Chaque jour, trois défis : deux matières un peu laissées de côté et une matière préférée. Un défi, c'est un exercice normal. Les trois finis donnent un tampon, et 10 tampons une médaille.")}</small></span><input type="checkbox" class="pswitch" id="defisw"${misOn()?' checked':''}></label>`}
