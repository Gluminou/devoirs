/* ---------- PAR-05: session timer set by the parents ---------- */
/* Glums' backlog (PAR-05, « minuteur de séance réglable par les parents »). Assumed (to confirm with Glums):
   - in Espace parents › Réglages, « Minuteur de séance »: off, 10, 15, 20, 30 or 45 minutes (devoirs.minuteur, synced:
     a parents' setting for all the devices);
   - the time counts like the PAR-17 counter (25-chrono.js): only while the app is on screen and used, 3 minutes without a
     touch = paused; it is kept on the device (devoirs-local.seance) and a session ends after 30 minutes away;
   - two minutes before the end, Gribouille says so; when the time is up she is never stopped in the middle of something:
     the next screen she opens (except the parents' pages) is a pause screen, where Gribouille says it is time for a break;
   - « Encore 5 minutes » is for the parents, behind the parental gate (PAR-04).
   Function declarations only: the home page (Espace parents) draws before this file runs. */
const SEANCE_GAP=1800000; // keys written out in the functions: devoirs.minuteur (synced), devoirs-local.seance (this device)
var seanceNow=null; // var: route() may ask seanceUp() before this file has run
function seanceMin(){const m=+store.get('devoirs.minuteur',0);return [10,15,20,30,45].includes(m)?m:0}
function seanceLoad(){const x=store.get('devoirs-local.seance',null)||{};seanceNow={s:+x.s||0,last:+x.last||0,plus:+x.plus||0,warn:!!x.warn};
 if(Date.now()-seanceNow.last>1800000)seanceNow={s:0,last:0,plus:0,warn:false};return seanceNow}
function seanceSave(){store.set('devoirs-local.seance',seanceNow)}
function seanceLeft(){const m=seanceMin();if(!m)return Infinity;const x=seanceNow||seanceLoad();return (m+x.plus)*60-x.s}
function seanceUp(){return seanceLeft()<=0}
function seanceSays(){return {pause:tt("C'est l'heure de faire une pause ! Tu as bien travaillé. Reviens jouer un peu plus tard."),
 soon:tt("Encore deux minutes, puis ce sera l'heure de faire une pause.")}}
function seanceScreen(){const t=seanceSays().pause;
 view().innerHTML=`<div class="fcard seance">${guideHTML(t,'cheer')}<button class="btn" id="seplus">🔒 ${tt('Encore 5 minutes')}<small>${tt('Pour les parents')}</small></button></div>`;
 guideWire(view());setTimeout(()=>gSpeak(t),G_IN);
 $('seplus').onclick=()=>pgateAsk(()=>{seanceLoad();seanceNow.plus=Math.max(seanceNow.plus,Math.ceil(seanceNow.s/60)-seanceMin())+5;seanceNow.warn=false;seanceSave();route()},()=>{})}
// Réglages: the choice of the parents (drawn by parentsPanel, wired here)
function seanceSetting(){const m=seanceMin();return `<label class="pspeed pseance"><span>⏳ ${tt('Minuteur de séance')}<small>${tt("Après ce temps passé dans l'app, Gribouille propose une pause. Il ne coupe jamais un combat en cours.")}</small></span>
 <select id="seancesel">${[0,10,15,20,30,45].map(n=>`<option value="${n}"${n===m?' selected':''}>${n?tt('{n} min',{n}):tt('Désactivé')}</option>`).join('')}</select></label>`}
function seanceWire(){const s=$('seancesel');if(s)s.onchange=()=>{store.set('devoirs.minuteur',+s.value);seanceLoad();seanceNow.plus=0;seanceNow.warn=false;seanceSave()}}
seanceLoad();
setInterval(()=>{if(document.visibilityState!=='visible'||!seanceMin())return;if(Date.now()-chronoSeen>=CHRONO_IDLE)return;
 if(Date.now()-seanceNow.last>SEANCE_GAP)seanceNow={s:0,last:0,plus:0,warn:false};
 seanceNow.s++;seanceNow.last=Date.now();if(seanceNow.s%10===0)seanceSave();
 const left=seanceLeft();if(left<=120&&left>0&&!seanceNow.warn&&!battle){seanceNow.warn=true;seanceSave();guideTip(seanceSays().soon,null,'point')}},1000);
