/* ---------- JEU-128 to 131: « Mes défis », from the home page to the stamp ---------- */
/* Glums (26/12, from his iPad): « la feature n'est pas obvious, on ne comprend pas bien non plus comment elle fonctionne »;
   the last challenge done, « il ne se passe rien », the child stayed on a list of exercises; he wants to SEE a stamp stamp
   the card, and the child had no idea what the stamps are for. He validated the playable mock-up the same day (09:41 UTC):
     1. home: one button, three stars and « Mes défis », next to the greeting (misChip); Gribouille explains it once to
        every child, not only on a profile made by the first launch (defisTip);
     2. it opens one page (#defis, defisScreen): the challenges to start, her stamps and what they bring;
     3. a challenge done: a star fills up, the main button opens the next one; the last one leaves a single button,
        « Mon tampon ! » (misEnd, used by endCard);
     4. she stamps the card herself (stampScene): a rubber stamp hangs over the next slot, she touches, it slams down;
     5. a present at the end of each row of five, drawn beside the card: her familiar's festive outfit (5 stamps), then the
        medal (10). Before, both came at the 10th stamp and nothing said so.
   The mission itself (choice of the subjects, what counts) stays in 31-mission.js. An app shut before she stamps loses
   nothing: devoirs.missionshow is cleared by her touch only, and home shows the scene again (missionChest).
   The word « carte » is never said to the child (Glums 23/12). Function declarations only: home draws before this runs. */
function misRow(){return 5}
function misStar(on,cls){return `<svg class="dstar${on?' on':''}${cls?' '+cls:''}" viewBox="0 0 48 48" aria-hidden="true"><polygon points="${star5()}"/>${on?'<path d="M17 20 L22 14"/>':''}</svg>`}
function misStars(m,last){return m.list.map((x,i)=>misStar(m.done.includes(i),i===last?'new':'')).join('')}
// 1. the button of the home page
function misChip(){const m=missionToday();if(!m)return '';
 return `<button class="mchip" id="mchip" aria-label="${tt('Mes défis du jour')} : ${ofN(m.done.length,m.list.length)}"><span class="mst">${misStars(m)}</span>${tt('Mes défis')}</button>`}
function misChipWire(){const b=$('mchip');if(b)b.onclick=()=>{sfx('pop');go('#defis')}}
function defisTip(){if(!$('mchip')||battle||$('ftip')||document.querySelector('.reveal,#fsend,#eggpick'))return false;
 const seen=store.get('devoirs.guide',null)||[];if(seen.includes('mesdefis'))return false;store.set('devoirs.guide',[...seen,'mesdefis','defis']);guideTip(misSay(),'#mchip','point');return true}
// what Gribouille says here; a sentence not recorded yet stays silent (never the device's voice), Mandarin has no clips at all
function misHas(t){return Promise.resolve(VOX_WAIT).then(()=>UIL==='zh'||gvoxHas(t,UI_VOICE))}
function misTell(t){return misHas(t).then(ok=>ok?gSpeak(t):false)}
function misNextSay(){return tt('Défi terminé ! On fait le suivant ?')}
function misAllSay(){return tt('Tous tes défis sont terminés ! Viens chercher ton tampon !')}
function misTapSay(){return tt("Touche l'écran pour tamponner !")}
function misRowSay(){return tt('Chaque rangée de tampons te donne un cadeau !')}
function misFeteSay(){return tt('Cinq tampons ! Ton familier a gagné sa tenue de fête !')}
function misMedalSay(){return tt('Dix tampons ! Tu as gagné une médaille !')}
function misLeftSay(l){return [tt('Encore un tampon pour ton cadeau !'),tt('Encore deux tampons pour ton cadeau !'),tt('Encore trois tampons pour ton cadeau !'),tt('Encore quatre tampons pour ton cadeau !'),tt('Encore cinq tampons pour ton cadeau !')][l-1]||misRowSay()}
function misPlusSay(l){return [tt('Un tampon de plus ! Encore un, et tu as ton cadeau !'),tt('Un tampon de plus ! Encore deux, et tu as ton cadeau !'),tt('Un tampon de plus ! Encore trois, et tu as ton cadeau !'),tt('Un tampon de plus ! Encore quatre, et tu as ton cadeau !')][l-1]||misRowSay()}
function misSays(){return [misNextSay(),misAllSay(),misTapSay(),misRowSay(),misFeteSay(),misMedalSay(),...[1,2,3,4,5].map(misLeftSay),...[1,2,3,4].map(misPlusSay)]}
// 5. the familiar of the first row: the one that just won its outfit once the row is full, else the next one to win it
// (null: no familiar yet, or all of them dressed; the medal alone is then the present of the card)
function misPet(n){const k=n%misCard(),done=n>0&&(!k||k>=misRow());
 if(done){const w=petFeteList('petfete').slice(-1)[0];if(!w)return null;const [c,i]=w.split(':'),p=myPets().find(x=>x.cat===c&&x.i===+i);return p&&petFeteDrawn(p.cat,p.i,p.stage)?p:null}
 return petFeteNext()}
// stamps still to win before the next present: {l, pet: the familiar who gets it, null for the medal}
function misLeft(n){const k=n%misCard(),p=k<misRow()?petFeteNext():null;return {l:(p?misRow():misCard())-k,pet:p}}
function misLeftText(n){const {l,pet}=misLeft(n);
 const t=pet?pl(l,tt('Encore {n} tampon pour la tenue de fête de {f} !',{n:l,f:petFeteName(pet.cat,pet.i)}),tt('Encore {n} tampons pour la tenue de fête de {f} !',{n:l,f:petFeteName(pet.cat,pet.i)}))
  :pl(l,tt('Encore {n} tampon pour ta médaille !',{n:l}),tt('Encore {n} tampons pour ta médaille !',{n:l}));
 return t.replace(/ ([!?])/g,'\u00a0$1')}
// her card of n stamps with its two presents; o.of: drawn while stamp o.of is being put (n is then o.of - 1), o.top: over it,
// o.next: a full card is put away, the new empty one is drawn
function misCardFull(n,o={}){const N=misCard(),t=o.of||n,nx=!!o.next&&t%N===0,k=t>0&&t%N===0&&!nx?N:t%N,p=nx?petFeteNext():misPet(t),card=nx?t/N:Math.floor(Math.max(0,t-1)/N);
 const shown=o.of?n-card*N:null,base=misCardSVG(nx||(o.of&&!shown)?0:n,false).replace(/^<svg[^>]*>|<\/svg>$/g,''),on=o.of?k-1:k;
 const gift=(y,at,h,won=on>=at)=>`<g class="mgift${won?' won':o.of&&k===at?' due':''}"><path d="M908 ${y} H944" stroke="#F2A900" stroke-width="11" stroke-linecap="round" stroke-dasharray="1 17"/><circle cx="1036" cy="${y}" r="82" fill="${won?'#FFD23F':'#FFF6E3'}" stroke="#2B1E3F" stroke-width="5"/>${h}</g>`;
 const M=misMedals(),md=`<image href="${misImg(M[card%M.length])}" x="976" y="${p?290:184}" width="120" height="120"/>`;
 return `<svg class="mfull" viewBox="0 0 1122 462" aria-hidden="true"><g class="mcd">${base}${p?gift(150,misRow(),`<svg x="961" y="66" width="150" height="150" viewBox="-30 -56 60 60" overflow="visible">${petFeteImg(p.cat,p.i,p.stage)}</svg>`):''}${gift(p?350:244,N,md)}${o.in||''}</g>${o.top||''}</svg>`}
// 2. the page « Mes défis du jour »
function defisScreen(){const m=missionToday();if(!m)return go('#');header(tt('Mes défis du jour'),'#');const n=misCount(),{l}=misLeft(n);
 view().innerHTML=`<div class="dfp"><div class="dtr n${m.list.length}">${m.list.map((x,i)=>{const ok=m.done.includes(i),S=SECTIONS[x.c],fl=x.l&&LANGS[x.l]?`<span class="fl">${LANGS[x.l].flag}</span>`:'';
   return `<button class="dt${ok?' ok':''}" data-df="${i}" style="background:var(${S[3]})"><span class="ic">${S[0]}</span><b>${S[1]}</b>${fl}<span class="go">${ok?`<img src="art/bord/lw/2714.webp" alt="">${tt('Terminé')}`:misStar(false)+tt('Jouer')}</span></button>`}).join('')}</div>
  <div class="dcard">${misCardFull(n,{next:m.done.length<m.list.length})}</div>
  <div class="dnext"><button id="dsay" hidden aria-label="${tt('Écouter')}"><img src="art/bord/ui/e-1f50a.webp" alt=""></button><span>${misLeftText(n)}</span></div></div>`;
 view().querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>defiOpen(+b.dataset.df));const say=$('dsay');say.onclick=()=>misTell(misLeftSay(l));misHas(misLeftSay(l)).then(ok=>{say.hidden=!ok}); // no loudspeaker that says nothing

 const seen=store.get('devoirs.guide',null)||[];if(!seen.includes('rangees')){store.set('devoirs.guide',[...seen,'rangees']);setTimeout(()=>{if($('dsay'))misTell(misRowSay())},G_IN)}}
// starts challenge i: straight into the advised exercise (exercisePage, defiPick)
function defiOpen(i){const m=missionToday(),x=m&&m.list[i];if(!x)return go('#');hush();window._defiPick=Date.now();track('defi_bouton',{c:x.c,l:x.l||''});go('#'+x.c+'/exercice'+(x.l?'/'+x.l:''))}
// 3. the end screen of the exercise that has just finished a challenge: null when it finished none
function misEnd(){const x=window._misMsg;window._misMsg=null;const m=x&&Date.now()-x.t<10000?missionToday():null;if(!m)return null;
 const nx=m.list.findIndex((y,i)=>!m.done.includes(i)),all=nx<0;
 return {all,html:`<div class="dtrio"><span>${all?tt('Tous tes défis !'):tt('Défi terminé !')}</span>${misStars(m,x.i)}</div>`,
  btns:all?`<button class="btn main big ib" id="mstamp"><svg class="bi" viewBox="-84 -200 168 214" aria-hidden="true">${misRubber()}</svg>${tt('Mon tampon !')}</button>`
   :`<button class="btn main big ib" id="mnext"><span class="bi">${SECTIONS[m.list[nx].c][0]}</span>${tt('Défi suivant')}</button><button class="btn big ib" id="done"><img src="art/bord/lw/2714.webp" alt="">${tt('Terminer')}</button>`,
  wire(){const s=$('mstamp'),b=$('mnext'),here=s||b;if(s){s.onclick=()=>stampScene();$('back').onclick=()=>{hush();go('#')}}if(b)b.onclick=()=>defiOpen(nx);
   setTimeout(function say(){if(!here.isConnected||$('reveal'))return;if($('wakervl'))return setTimeout(say,500);misTell(all?misAllSay():misNextSay())},900)}}}
// a stamp won and not put yet (after a won or lost Test, « Terminer » then goes home, where the scene opens)
function misDue(){const s=store.get('devoirs.missionshow',-1);return typeof s==='number'&&s>=0}
// the rubber stamp, drawn in code after the art direction; its foot is at 0,0
function misRubber(){return `<g stroke="#2B1E3F" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 <path d="M-64 -4 V-44 Q-64 -56 -50 -58 L-26 -62 Q-20 -86 -22 -104 Q-46 -118 -44 -146 Q-40 -184 0 -184 Q40 -184 44 -146 Q46 -118 22 -104 Q20 -86 26 -62 L50 -58 Q64 -56 64 -44 V-4 Q64 4 56 4 H-56 Q-64 4 -64 -4 Z" fill="#fff" stroke="#fff" stroke-width="17"/>
 <path d="M-22 -106 Q-20 -84 -28 -58 H28 Q20 -84 22 -106 Z" fill="#C98A4B"/><path d="M6 -106 Q6 -84 10 -60 H25 Q18 -84 19.5 -106 Z" fill="#8B5A2B" stroke="none"/>
 <circle cx="0" cy="-142" r="41" fill="#E5484D"/><path d="M26 -172 A40 40 0 0 1 -22 -109 Q24 -112 26 -172 Z" fill="#B8323B" stroke="none"/><circle cx="0" cy="-142" r="41" fill="none"/><path d="M-22 -150 Q-20 -164 -8 -168" fill="none" stroke="#fff" stroke-width="8"/>
 <path d="M-50 -60 H50 Q62 -60 62 -48 V-16 H-62 V-48 Q-62 -60 -50 -60 Z" fill="#7C3AED"/><path d="M34 -57.5 H50 Q59.5 -57.5 59.5 -48 V-18.5 H28 Q40 -34 34 -57.5 Z" fill="#5B21B6" stroke="none"/><path d="M-48 -46 H-24" stroke="#fff" stroke-width="7"/>
 <path d="M-58 -16 H58 V-4 Q58 2 52 2 H-52 Q-58 2 -58 -4 Z" fill="#F472B6"/></g>`}
// 4. she stamps: wait (it hangs over the slot) -> hit -> done, then the present if the row is full
function stampScene(){if($('reveal')||!misDue())return;const n=store.get('devoirs.missionshow',-1)+1,N=misCard(),j=(n-1)%N,x=132.5+(j%5)*158.5,y=j<5?184.3:338.2,S=misStamps(),ink=S[(j+Math.floor((n-1)/N))%S.length];
 const el=document.createElement('div');el.className='reveal k-mission mwait';el.id='reveal';el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-label',tt('Mon tampon !'));
 el.innerHTML=`<div class="stage mstage">${misCardFull(n-1,{of:n,in:`<circle class="mhalo" cx="${x}" cy="${y}" r="58" fill="#FFD23F" fill-opacity=".6" stroke="#F2A900" stroke-width="6"/><image class="mink" href="${misImg(ink)}" x="${x-62}" y="${y-62}" width="124" height="124"/>`,
   top:`<g class="mbob"><g class="mtool" style="--x:${x}px;--y:${y}px">${misRubber()}</g></g>`})}</div>
  <div class="rtext" aria-live="polite"><div class="rtitle">${tt('Touche pour tamponner !')}</div><div class="rname"></div></div>
  <div class="rbtns"><button class="btn main big" id="rok">${tt('Super !')}</button></div>`;
 document.body.appendChild(el);const k=n%N,row=k===misRow()&&store.get('devoirs.petfetenew',null)?misPet(n):null,full=k===0,late=!full&&!row&&store.get('devoirs.petfetenew',null); // late: an outfit owed from before the presents came every 5 stamps
 setTimeout(()=>{try{el.focus({preventScroll:true})}catch(e){}},50);setTimeout(()=>{if(el.classList.contains('mwait'))misTell(misTapSay())},700);
 const title=(a,b)=>{el.querySelector('.rtitle').textContent=a;el.querySelector('.rname').textContent=b||''};
 const close=()=>{hush();el.classList.add('out');el.removeAttribute('id');setTimeout(()=>el.remove(),300);if(location.hash&&location.hash!=='#')go('#');else{HOMEKEEP={};home()}};
 const party=c=>el.insertAdjacentHTML('beforeend',`<div class="confetti">${Array.from({length:c},(_,i)=>`<i style="--x:${(Math.random()*2-1).toFixed(2)};--y:${(Math.random()*-1-.3).toFixed(2)};--r:${Math.round(Math.random()*720)}deg;--d:${(i%5*.06).toFixed(2)}s;background:${['#F5C542','#F472B6','#60A5FA','#34D399','#F97316'][i%5]}"></i>`).join('')}</div>`);
 const hit=()=>{if(!el.classList.contains('mwait'))return;hush();store.set('devoirs.missionshow',-1);track('coffre_mission',{n});el.classList.replace('mwait','mhit');title('\u00a0');setTimeout(()=>sfx('slap'),140);
  setTimeout(()=>{if(!el.isConnected)return;el.classList.replace('mhit','mdone');party(24);sfx('fanfare');
   title(tt('Un tampon de plus !'),full||row||late?'':misLeftText(n));if(!full&&!row&&!late)misTell(misPlusSay(misLeft(n).l))},620)};
 el.addEventListener('click',e=>{if(!e.target.closest('#rok'))hit()});el.addEventListener('keydown',e=>{if(e.target===el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();hit()}});
 $('rok').onclick=()=>{if(full||row||late)misGift(el,full,close,party);else close()}}
// the present at the end of a row: the familiar in its festive outfit, or her character wearing the medal
function misGift(el,full,close,party){const k=store.get('devoirs.petfetenew',null),[c,i]=k?k.split(':'):[],p=k?myPets().find(x=>x.cat===c&&x.i===+i):null;
 if(!full&&!p){store.set('devoirs.petfetenew',null);return close()}
 const pet=!full;if(pet)store.set('devoirs.petfetenew',null);el.classList.add('mpres');el.querySelectorAll('.confetti').forEach(x=>x.remove());
 el.querySelector('.stage').innerHTML=pet?`<svg class="mbig" viewBox="-32 -58 64 62" aria-hidden="true">${petFeteImg(p.cat,p.i,p.stage)||''}</svg>`
  :`<div class="mbig mascot m-party">${avatarSVG('').replace('viewBox="0 0 120 160"','viewBox="0 10 160 150"').replace(/<\/svg>\s*$/,misWear()+'</svg>')}</div><div class="mmed">${misMedal(misMedalsWon()-1)}</div>`;
 el.querySelector('.rtitle').textContent=pet?tt('La tenue de fête de {f} !',{f:petFeteName(p.cat,p.i)}):tt('Une nouvelle médaille !');el.querySelector('.rname').textContent='';
 party(48);sfx('bigfanfare');misTell(pet?misFeteSay():misMedalSay());$('rok').onclick=()=>pet||!store.get('devoirs.petfetenew',null)?close():misGift(el,false,close,party)}
