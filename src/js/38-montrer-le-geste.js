/* ---------- PAR-46: the gesture, shown to a child who does nothing ---------- */
/* Glums (23/12, from the ChatGPT report): when nothing happens on a question for a while, a drawn hand shows once what
   to do with the fingers, then a small « Montre-moi » button stays beside the dots to see it again. Two places only:
   - the tutorial fight against Pépin, each of its four questions: the hand touches the right answer (that fight cannot
     be lost, it teaches the gestures);
   - after it, the first time each kind of gesture is met (number keys, letter keys, answers to touch, map, tiles): the
     hand goes over the keys or the answers without ever stopping on the right one; the full stop has its own example.
   The wait starts again after a touch, a key, a new question or the end of a voice. Once per kind (devoirs.guide,
   'geste:<kind>'), only on a profile made by the first launch (tipOn). The loudspeaker that is being read also moves.
   Function declarations only, but for the state of this file: the home page draws before it runs. */
const GESTE={sig:'',t:0,done:'',n:0,wait:10000,waitTuto:7000};
const HAND='<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 30 V9 a5 5 0 0 1 10 0 V24 l11 3 q6 2 5 8 l-2 11 q-1 7 -8 7 H25 q-5 0 -8 -4 L6 36 q-2 -4 1 -6 q3 -2 6 1 z" fill="#fff" stroke="#2A2340" stroke-width="3" stroke-linejoin="round"/><path d="M27 25 V32 M33 27 V33" stroke="#2A2340" stroke-width="2.4" stroke-linecap="round"/></svg>';
const gesteSeen=e=>{const r=e.getBoundingClientRect();return r.width>8&&r.height>8&&!e.disabled};
// what the hand would touch on this question: {k: kind, els}, null when there is nothing to show
function gestePlan(){const v=view();if(!v||!v.querySelector('.dots')||$('nx')||document.querySelector('.reveal,#fsend,#eggpick,#ftip,#pgate'))return null;
 const all=s=>[...v.querySelectorAll(s)].filter(gesteSeen);
 if(battle&&battle.tuto){const q=battle.tutoq;if(!q||v.querySelector('#fb .say'))return null;
  if(q.g==='pad')return{k:'tuto',els:[...all(`[data-k="${q.a}"]`),...all('[data-k="ok"]')],say:q.tip};
  return{k:'tuto',els:[...(q.g==='ear'?all('#qsay'):[]),...all(`[data-c="${q.a}"]`)],say:q.tip}}
 if(!tipOn()||v.querySelector('#fb .say,.gc.ok,.gc.no,.gf.ok,.gf.no'))return null;
 // CON-186 (ChatGPT, lot 4): the full stop is a label to place too. Shown on an example of two bars without a word, so that the
 // hand says nothing of her sentence
 if(v.querySelector('.lbank [data-dot]')&&$('lline'))return{k:'point',els:[],demo:1};
 // JEU-215: « Le nombre mystère », the finger slides over numbers side by side that the first clue rules out
 if(v.querySelector('.mysgrid')){const q=window.__mathQ,c=q&&q.mystery&&q.mystery.raw[0];if(!c)return null;const bad=all('.mysgrid .mc[aria-pressed=false]').filter(b=>!mysOk(c,+b.dataset.n)),t=b=>Math.floor((+b.dataset.n-q.mystery.grid[0])/5),out=bad.filter(b=>t(b)===t(bad[0]));return out.length?{k:'barre',els:out,slide:1}:null}
 if(v.querySelector('.pad'))return{k:'chiffres',els:[...all('[data-k="1"]'),...all('[data-k="5"]'),...all('[data-k="9"]'),...all('[data-k="ok"]')]};
 const keys=all('.kbd [data-c],.kbd [data-act="ok"]');
 if(keys.length>9)return{k:'lettres',els:[keys[1],keys[Math.floor(keys.length/2)],keys[keys.length-1]]};
 if(v.querySelector('.map.tap'))return{k:'carte',els:[v.querySelector('.map.tap')]}
 const ch=all('button').filter(b=>!b.id&&!/🔊/.test(b.textContent)&&!b.matches('.gh,.hear,.backfloat,.showme,[data-say],[data-go]')&&!b.closest('.dots,.guide'));
 return ch.length>1&&ch.length<9?{k:'reponses',els:ch}:null}
// the hand goes from one to the next and presses each; it never touches anything for real
function gesteShow(p){gesteStop();if(p.demo)p={k:p.k,els:gesteDot()};const h=document.createElement('div');h.id='geste';h.innerHTML=HAND;h.setAttribute('aria-hidden','true');document.body.appendChild(h);const n=++GESTE.n;let i=0;
 const step=()=>{if(n!==GESTE.n||!h.isConnected)return;const e=p.els[i++];if(!e||!e.isConnected){h.classList.add('out');setTimeout(()=>h.remove(),300);return}
  let r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight-10){e.scrollIntoView({block:'center'});r=e.getBoundingClientRect()} // the green tick may be under the edge of an iPad
  h.style.transform=`translate(${Math.round(r.left+r.width/2-14)}px,${Math.round(r.top+Math.min(r.height*.55,r.height-6))}px)`;
  if(!p.slide||i===1)h.classList.remove('tap');setTimeout(()=>{if(n===GESTE.n)h.classList.add('tap')},520);setTimeout(step,p.slide&&i>1?420:1050)};
 h.style.transform=`translate(${Math.round(innerWidth/2)}px,${innerHeight+20}px)`;void h.offsetWidth;step();if(p.say)speak(p.say,UI_VOICE,.9)}
// the example of the full stop, over the empty line: two bars, then the stop goes to the end when the hand touches it
function gesteDot(){const r=$('lline').getBoundingClientRect(),d=document.createElement('div');d.id='gestex';d.setAttribute('aria-hidden','true');
 d.innerHTML='<div class="gxl"><i></i><i></i><b class="gxe">.</b></div><b class="gxd">.</b>';document.body.appendChild(d);
 d.style.left=Math.round(Math.max(8,Math.min(innerWidth-d.offsetWidth-8,r.left+r.width/2-d.offsetWidth/2)))+'px';d.style.top=Math.round(Math.max(8,r.bottom-d.offsetHeight))+'px';
 const n=GESTE.n+1;setTimeout(()=>{if(GESTE.n===n)d.classList.add('put')},1000);setTimeout(()=>{if(GESTE.n===n)d.remove()},3200);return[d.querySelector('.gxd')]}
function gesteStop(){GESTE.n++;['geste','gestex'].forEach(k=>{const h=$(k);if(h)h.remove()})}
function gesteBtn(p){const d=view().querySelector('.dots');if(!d||d.querySelector('.showme'))return;const b=document.createElement('button');b.className='showme';b.innerHTML=HAND+`<span>${tt('Montre-moi')}</span>`;b.setAttribute('aria-label',tt('Montre-moi'));
 b.onclick=e=>{e.stopPropagation();const q=gestePlan()||p;gesteShow(q)};d.appendChild(b)}
function gesteTick(){if(document.hidden)return;const v=view(),d=v&&v.querySelector('.dots');if(!d){GESTE.sig='';if($('geste')||$('gestex'))gesteStop();return}
 const sig=location.hash+'|'+[...d.querySelectorAll('.dot')].findIndex(x=>x.classList.contains('cur'))+'|'+(battle&&battle.tuto?'t':''),now=Date.now();
 if(sig!==GESTE.sig){GESTE.sig=sig;GESTE.t=now;gesteStop();return}
 if(voxEnd||(hasTTS&&speechSynthesis.speaking)){GESTE.t=now;return}
 if($('geste')||GESTE.done===sig)return;const tuto=!!(battle&&battle.tuto);if(now-GESTE.t<(tuto?GESTE.waitTuto:GESTE.wait))return;
 const p=gestePlan();if(!p||!p.demo&&!p.els.length)return;
 if(!tuto){const k='geste:'+p.k,seen=store.get('devoirs.guide',null)||[];if(seen.includes(k)){GESTE.done=sig;return}store.set('devoirs.guide',[...seen,k])}
 GESTE.done=sig;gesteBtn(p);gesteShow(p)} // PAR-70: the button first, it moves the answers down a little
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,ev=>{GESTE.t=Date.now();if(!(ev.target&&ev.target.closest&&ev.target.closest('.showme')))gesteStop()},true));
setInterval(()=>{try{gesteTick()}catch(e){}},500);
