/* ---------- PAR-35: the end of the first session ---------- */
/* Glums (backlog PAR-35, FTUE redesign of 22/12, for new customers only): once the first adventure is over (her first
   fight and its present), a screen that shows everything she won, with two buttons: « Encore une aventure ! » (the
   visit of home goes on) and « À bientôt ! » (Gribouille says goodbye: a good place to stop on a first day).
   Shown once, before the guided visit of home (homeTourMaybe), only on a profile made by the first launch itself
   (devoirs.ftue.place): never on Chloé's. devoirs.ftueend = 1 once shown. PAR-25/26 (tutorial fight, first familiar)
   will come before it: it lists whatever was won, so it needs no change then.
   Function declarations only: the home page draws before this file runs. */
function firstEndSay(){return [tt("Bravo ! Regarde tout ce que tu as gagné aujourd'hui !"),tt('À bientôt ! Tes monstres t\'attendent pour de nouvelles aventures.')]}
// what she won so far: every victory's reward, then the monsters she beat
function firstEndWon(){const out=[];Object.keys(CATS).filter(hasGear).forEach(c=>{rowsWon(c).forEach(v=>{const r=rewardOf(c,v);if(r)out.push({pic:prizePic(c,r),name:cap(r.name)})})});
 (store.get(TKEY,[])||[]).filter(x=>x&&x.win&&CATS[x.a]&&x.lvl!=null).forEach(x=>{try{out.push({pic:`<div class="monster">${monsterSVG(x.lvl,x.a,x.lang)}</div>`,name:monsterName(x.lvl,x.a,x.lang)})}catch(e){}});
 return out.slice(0,8)}
// PAR-89 (Glums 26/12): « J'ai fini ! », the same screen on the other days (PAR-44), is gone: the challenges of the day
// give the session its goal, and nothing tells a child who wants to go on to stop.
function firstEndMaybe(){const f=store.get(FTUE_KEY,null);if(!f||!f.place||+store.get('devoirs.ftueend',0)===1||$('fsend'))return false;
 // JEU-206: a starting fight gives nothing: this screen waits for her first victory (2), it never shows an empty list
 if(!firstEndWon().length){store.set('devoirs.ftueend',2);return false}
 store.set('devoirs.ftueend',1);firstEnd();return true}
function firstEnd(){const [hi,bye]=firstEndSay(),won=firstEndWon(),el=document.createElement('div');el.id='fsend';el.className='fsend';el.setAttribute('role','dialog');el.setAttribute('aria-label',tt('Ta première aventure'));
 document.body.classList.add('nocorner');const me=avatarSVG('',0,null,{noPet:false}); // PAR-71: the familiar stands beside her, inside the picture
 el.innerHTML=`<div class="fsbox"><div class="fsg">${guideHTML(hi,'cheer')}</div>
  <div class="fsrow"><div class="fsme mascot m-party">${me.includes('class="pet')?me.replace('viewBox="0 0 120 160"','viewBox="6 10 146 150"'):me}</div>
  ${won.length?`<div class="fswon">${won.map(w=>`<div class="fsit"><div class="fspic">${w.pic}</div><span>${esc(w.name)}</span></div>`).join('')}</div>`:''}</div>
  <div class="row fsbtns"><button class="btn main big" id="fsmore">${tt('Encore une aventure !')}</button><button class="btn big" id="fsbye">${tt('À bientôt !')}</button></div></div>`;
 document.body.appendChild(el);guideWire(el);endParty();sfx('fanfare');
 requestAnimationFrame(()=>el.querySelectorAll('.itm.pfit,.fspic .itm').forEach(sv=>{try{const bb=sv.getBBox(),p=6;if(bb.width)sv.setAttribute('viewBox',`${bb.x-p} ${bb.y-p} ${bb.width+2*p} ${bb.height+2*p}`)}catch(e){}}));
 setTimeout(()=>{if(el.isConnected)gSpeak(hi)},G_IN);
 // PAR-67: home never shows the small character of the corner: nocorner stays, the next page decides (route)
 const close=()=>{hush();el.classList.add('out');setTimeout(()=>el.remove(),300);setTimeout(()=>{if(!location.hash||location.hash==='#')homeTourMaybe()},450)};
 $('fsmore').onclick=()=>{track('premiere_fin',{r:'encore'});close()};
 $('fsbye').onclick=()=>{track('premiere_fin',{r:'bientot'});hush();
  el.querySelector('.fsbox').innerHTML=`<div class="fsg bye">${guideHTML(bye,'wave')}</div><div class="row fsbtns"><button class="btn big" id="fsback">${tt('Je continue à jouer')}</button></div>`;
  guideWire(el);sfx('pop');setTimeout(()=>{if(el.isConnected)gSpeak(bye)},G_IN);$('fsback').onclick=close}}
