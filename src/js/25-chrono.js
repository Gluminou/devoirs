/* ---------- PAR-17: time spent in the app today ---------- */
/* Glums (backlog PAR-17, 21/12): a switch in Espace parents › Réglages shows a counter of the time spent in the app,
   on every screen. Assumed (to confirm with Glums): the time of TODAY on this device, counted only while the app is
   on screen and in use (no touch for 3 minutes = paused, as when she leaves the iPad on the table), back to 0 each day.
   The switch is synced (devoirs.chrono, a parents' setting for all the devices); the count stays on the device
   (devoirs-local.chrono, written every 10 seconds, so syncing does not run all the time). Neighbour of PAR-05 (a
   session timer set by the parents), which can start from this count. */
// CON-175: a child who cannot read yet: every instruction is said again, even when the same sort of question comes back
const HEARALL_K='devoirs.consignes',hearAll=()=>!!store.get(HEARALL_K,false);
const CHRONO_K='devoirs.chrono',CHRONO_T='devoirs-local.chrono',CHRONO_IDLE=180000;
function chronoOn(){return store.get('devoirs.chrono',false)===true} // a declaration: the home page (Espace parents) draws before this file runs
let chronoSec=0,chronoDay='',chronoSeen=Date.now(),chronoSaved=0;
function chronoLoad(){const t=store.get(CHRONO_T,null)||{};chronoDay=today();chronoSec=t.d===chronoDay?Math.max(0,Math.floor(+t.s||0)):0}
const chronoText=s=>{const m=Math.floor(s/60);return m<60?tt('{m} min',{m}):tt('{h} h {mm}',{h:Math.floor(m/60),mm:String(m%60).padStart(2,'0')})};
// JEU-64 (Glums 2026-12-23): on the home page it sits in the title's line, right after « Parents », as a twin of that
// button; on the other screens it stays alone in the corner. A declaration: header() and home() run before this file.
// ART-41 (Glums 31/12: « le timer est mangé par le haut de l'écran »): on a phone the iPhone blurs what sits just under its
// status bar, and the corner is over the title or the question. There it stands in the title's line too, and leaves with it.
function chronoPlace(){const el=document.getElementById('chrono'),pb=$('parbtn');if(!el)return;
 const own=!!pb&&!pb.hidden,home=own||!!pb&&matchMedia('(max-width:600px)').matches&&!document.body.classList.contains('vicpage');
 el.classList.toggle('inl',home);el.classList.toggle('solo',home&&!own);
 if(home){if(pb.nextElementSibling!==el)pb.after(el)}else if(el.parentNode!==document.body)document.body.appendChild(el)}
function chronoDraw(){let el=document.getElementById('chrono');
 if(!chronoOn()){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='chrono';el.setAttribute('role','timer');document.body.appendChild(el);chronoPlace()}
 const t=chronoText(chronoSec);if(el.dataset.t!==t){el.dataset.t=t;el.innerHTML=`${newLook()?ico('clock'):'<span aria-hidden="true">⏱</span>'}<span>${esc(t)}</span>`;el.setAttribute('aria-label',tt("Temps passé dans l'app aujourd'hui : {t}",{t}))}}
['pointerdown','keydown','touchstart','wheel'].forEach(e=>document.addEventListener(e,()=>{chronoSeen=Date.now()},{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){chronoSeen=Date.now();chronoLoad();chronoDraw()}});
chronoLoad();chronoDraw();
matchMedia('(max-width:600px)').addEventListener('change',chronoPlace);
setInterval(()=>{if(document.visibilityState!=='visible')return;if(today()!==chronoDay)chronoLoad();
 if(Date.now()-chronoSeen<CHRONO_IDLE){chronoSec++;if(chronoSec-chronoSaved>=10){chronoSaved=chronoSec;store.set(CHRONO_T,{d:chronoDay,s:chronoSec})}}
 chronoDraw()},1000);
