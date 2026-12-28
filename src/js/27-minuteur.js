/* ---------- PAR-05: session timer set by the parents ---------- */
/* Glums' backlog (PAR-05, « minuteur de séance réglable par les parents »):
   - in Espace parents › Réglages, « Minuteur de séance »: off, 10, 15, 20, 30 or 45 minutes (devoirs.minuteur, synced:
     a parents' setting for all the devices); choosing a duration starts a new session;
   - the time counts like the PAR-17 counter (25-chrono.js): only while the app is on screen and used, 3 minutes without a
     touch = paused; it is kept on the device (devoirs-local.seance) and a session ends after 30 minutes away;
   - two minutes before the end, Gribouille says so.
   PAR-97 (Glums 28/12: « créer un écran pour dire que le temps est écoulé et gribouille invite l'enfant à trouver un parent.
   Pour débloquer l'écran il faut saisir pour le moment la date de naissance d'un parent »):
   - time is up = « Le temps est écoulé ! » over the whole app (#tempsfini): Gribouille shows a mum and a dad;
   - a fight, an exercise, a mini-game or a present under way is never cut: the screen comes when it is finished, at the next
     touch that would start or open something else (the click listener below). On the calm pages (home, album, wardrobe…) it comes at once;
   - an adult types a date of birth (18 to 100 years old, never kept, same waits as the parental gate), then chooses 5, 10
     or 15 minutes more. The parental gate is closed when the screen comes, so a parent's recent answer does not open it;
   - it stays, app closed and opened again included, until an adult opens it or the day changes.
   Function declarations only: the home page (Espace parents) draws before this file runs. */
const SEANCE_GAP=1800000; // keys written out in the functions: devoirs.minuteur (synced), devoirs-local.seance (this device)
var seanceNow=null; // var: route() may ask seanceUp() before this file has run
function seanceMin(){const m=+store.get('devoirs.minuteur',0);return [10,15,20,30,45].includes(m)?m:0}
function seanceNew(){return {s:0,last:0,plus:0,warn:false,d:''}}
// a session is over after 30 minutes away, but one whose time is up stays up until the next day
function seanceOld(x){return Date.now()-x.last>1800000&&!(x.d===today()&&x.s>=(seanceMin()+x.plus)*60)||!!x.d&&x.d!==today()}
function seanceLoad(){const x=store.get('devoirs-local.seance',null)||{};seanceNow={s:+x.s||0,last:+x.last||0,plus:+x.plus||0,warn:!!x.warn,d:x.d||''};
 if(seanceOld(seanceNow))seanceNow=seanceNew();return seanceNow}
function seanceSave(){store.set('devoirs-local.seance',seanceNow)}
function seanceLeft(){const m=seanceMin();if(!m)return Infinity;const x=seanceNow||seanceLoad();return (m+x.plus)*60-x.s}
function seanceUp(){return seanceLeft()<=0}
function seanceSays(){return {up:tt('Le temps est écoulé ! Tu as bien joué. Va chercher un parent.'),
 soon:tt("Encore deux minutes, puis ce sera l'heure de faire une pause.")}}
// a sentence of his that is not recorded yet stays written (audio direction: never the device's voice in French or English)
function seanceTell(){const t=seanceSays().up;if(UIL==='zh'||gvoxHas(sayable(t),UI_VOICE))gSpeak(t)}
function seanceClose(){const el=$('tempsfini');if(!el)return;el.remove();document.body.classList.remove('tfon');hush()}
function seanceScreen(){if($('tempsfini'))return;hush();pgateClose();['ftip','pgate'].forEach(i=>{const x=$(i);if(x)x.remove()});seanceSave();
 view().innerHTML='';document.body.classList.add('tfon');
 const el=document.createElement('div');el.id='tempsfini';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);seanceKid(el);setTimeout(()=>{if(el.isConnected&&el.querySelector('.tfkid'))seanceTell()},G_IN)}
// what the child sees
function seanceKid(el){const t=seanceSays().up,m=t.match(/^(.*?[!！])\s*(.*)$/)||[t,t,''],nb=x=>esc(x).replace(/ (?=[!?:;])/g,'\u00a0');
 el.setAttribute('aria-label',t);
 el.innerHTML=`<div class="tfkid"><button class="tfbub" id="tfsay" type="button"><img class="tfclock" src="art/bord/lw/23f0.webp" alt=""><span><b>${nb(m[1])}</b>${nb(m[2])}</span></button>
  <div class="tfduo"><img class="tfgrib" id="tfgrib" src="${GUIDE.img('point')}" alt="" draggable="false"><img class="tfpar" src="art/bord/lw/1f469.webp" alt="" draggable="false"><img class="tfpar" src="art/bord/lw/1f468.webp" alt="" draggable="false"></div>
  <button class="btn big tfopen" id="tfopen" type="button">🔒 ${tt('Pour les parents')}</button></div>`;
 icoify(el);$('tfsay').onclick=$('tfgrib').onclick=()=>{sfx('pop');seanceTell()};$('tfopen').onclick=()=>{hush();seanceDate(el)}}
// « 12/03/1985 » in French and English, « 1985/03/12 » in Mandarin: the bars come by themselves, the iPad's number pad has none
function seanceBirth(v,zh){const n=v.match(/\d+/g)||[];if(n.length!==3)return null;const [y,m,d]=(zh?n:[n[2],n[1],n[0]]).map(Number),D=new Date(y,m-1,d);
 return y>999&&D.getFullYear()===y&&D.getMonth()===m-1&&D.getDate()===d?D:null}
function seanceAdult(D){const n=new Date(),old=k=>new Date(n.getFullYear()-k,n.getMonth(),n.getDate());return D<=old(18)&&D>old(101)}
function seanceBars(v,zh){v=v.replace(/(^|\/)(\d)[/.\- ]$/,(x,a,b)=>a+'0'+b);const g=v.replace(/\D/g,'').slice(0,8),c=zh?[4,6]:[2,4];return [g.slice(0,c[0]),g.slice(c[0],c[1]),g.slice(c[1])].filter(Boolean).join('/')}
function seanceDate(el){const zh=UIL==='zh';el.setAttribute('aria-label',tt('Pour les parents'));
 el.innerHTML=`<form class="pgcard tfcard" novalidate><h2>🔒 ${tt('Pour les parents')}</h2><p class="pgsub">${tt('Pour débloquer le jeu, un parent tape sa date de naissance.')}</p>
  <input type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="${tt('JJ/MM/AAAA')}" aria-label="${tt('Date de naissance')}">
  <p class="pgmsg" aria-live="polite"></p><div class="pgbtns"><button type="button" class="btn" data-tf="no">${tt('Annuler')}</button><button type="submit" class="btn main">${tt('Valider')}</button></div></form>`;
 icoify(el);const f=el.querySelector('form'),i=f.querySelector('input'),msg=f.querySelector('.pgmsg');
 i.oninput=()=>{const v=seanceBars(i.value,zh);if(v!==i.value)i.value=v};f.querySelector('[data-tf]').onclick=()=>{sfx('pop');seanceKid(el)};
 f.onsubmit=e=>{e.preventDefault();const D=seanceBirth(i.value,zh),no=t=>{f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');msg.textContent=t;i.focus()};
  if(Date.now()<pgateWait)return no(tt("Trop d'essais. Réessaie dans une minute."));
  if(!D)return no(tt('Vérifie la date : le jour, le mois, puis les 4 chiffres de l\'année.'));
  if(seanceAdult(D)){pgateBad=0;return seanceMore(el)}
  i.value='';if(++pgateBad>=3){pgateBad=0;pgateWait=Date.now()+60e3;return no(tt("Trop d'essais. Réessaie dans une minute."))}
  no(tt('Cette page est réservée aux adultes.'))};
 i.focus()}
function seanceMore(el){if(document.activeElement)document.activeElement.blur();
 el.innerHTML=`<div class="pgcard tfcard"><h2>${tt('Encore combien de temps ?')}</h2><div class="tfmin">${[5,10,15].map(n=>`<button type="button" class="btn big" data-n="${n}">${tt('{n} min',{n})}</button>`).join('')}</div>
  <div class="pgbtns"><button type="button" class="btn" data-tf="no">${tt('Annuler')}</button></div></div>`;
 el.querySelector('[data-tf]').onclick=()=>{sfx('pop');seanceKid(el)};
 el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{sfx('pop');seanceNow.plus=Math.max(seanceNow.plus,Math.ceil(seanceNow.s/60)-seanceMin())+ +b.dataset.n;
  seanceNow.warn=false;seanceNow.last=Date.now();seanceNow.d=today();seanceSave();seanceClose();route()})}
// The pages where nothing is under way: the screen may come at once. Elsewhere it waits for the end.
function seanceCalm(){const [a,b]=location.hash.replace(/^#/,'').split('/');if(battle||document.body.classList.contains('in-ftue')||document.querySelector('.reveal,#pgate,.eggpick,.gtour,.mstage'))return false;
 return !a||['perso','album','garderobe','bestiaire','familiers','themes','diplomes','effets','defis'].includes(a)||!!CATS[a]&&!b||a==='minijeux'&&!b||!!view().querySelector('.intro #fight,.affiche:not(.afoff)')}
let seanceFinger=false;
['pointerdown','pointerup','pointercancel'].forEach((e,k)=>document.addEventListener(e,()=>{seanceFinger=!k},{passive:true,capture:true}));
// These buttons start something new without going through route(): once the time is up they bring the screen instead.
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#again,#fight,#mgo,#mnext,#cgo,#voyagain');
 if(!b||!seanceUp()||document.body.classList.contains('in-ftue')||b.closest('#tempsfini'))return;e.preventDefault();e.stopPropagation();route()},true);
// Réglages: the choice of the parents (drawn by settingsTab, wired here)
function seanceSetting(){const m=seanceMin();return `<label class="epr"><span class="ic">⏳</span><b>${tt('Minuteur de séance')}</b><select id="seancesel">${[0,10,15,20,30,45].map(n=>`<option value="${n}"${n===m?' selected':''}>${n?tt('{n} min',{n}):tt('Désactivé')}</option>`).join('')}</select></label>`}
function seanceWire(){const s=$('seancesel');if(s)s.onchange=()=>{store.set('devoirs.minuteur',+s.value);seanceNow=seanceNew();seanceSave()}}
seanceLoad();
setInterval(()=>{if(document.visibilityState!=='visible')return;
 if($('tempsfini')){if(seanceOld(seanceNow))seanceNow=seanceNew();if(!seanceUp()){seanceClose();route()}return} // a new day, or the timer switched off from another device
 if(!seanceMin())return;
 if(seanceUp()&&!seanceFinger&&Date.now()-chronoSeen>1500&&seanceCalm()){route();return}
 if(Date.now()-chronoSeen>=CHRONO_IDLE)return;
 if(seanceOld(seanceNow))seanceNow=seanceNew();
 seanceNow.s++;seanceNow.last=Date.now();seanceNow.d=today();if(seanceNow.s%10===0)seanceSave();
 const left=seanceLeft();if(left<=120&&left>0&&!seanceNow.warn&&!battle){seanceNow.warn=true;seanceSave();guideTip(seanceSays().soon,null,'point')}},1000);
