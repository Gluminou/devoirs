/* ---------- BIZ-55: the free version, prepared SWITCHED OFF (Glums 26/12, his choice on the card) ---------- */
/* Glums' idea of 26/12: the free version is the day's challenges (31-mission.js), then the « À bientôt » screen closes
   the day; the subjects open again the next day. No offer and no price are ever shown to the child: that will live in
   the Espace parents only. MM_GRATUIT (src/index.html) is false in every build today, because no build can be bought yet
   (BIZ-16 decides between a one-time purchase and a recurring plan): nothing changes for Chloé nor for the testers.
   tools/build.mjs --vente --gratuit turns it on. A family that bought (devoirs.achat, written by the future purchase) is
   never limited. Function declarations only: route() may call them before this file runs. */
function freeOn(){return typeof MM_GRATUIT!=='undefined'&&MM_GRATUIT===true&&store.get('devoirs.achat',false)!==true}
// all the challenges of today are done (her stamp is counted at the last one, missionMark)
function freeDayOver(){if(!freeOn())return false;const m=missionToday();return !!m&&m.list.length>0&&m.done.length>=m.list.length}
function freeSay(){return firstEndSay()[1]} // « À bientôt ! Tes monstres t'attendent… »: already translated and in his voice
// instead of a subject: Gribouille says goodbye until tomorrow, one button back home
function freeBye(cat){track('gratuit_fin',{c:cat||''});header('','#');const say=freeSay();
 view().innerHTML=`<div class="party freebye"><div class="fsg bye">${guideHTML(say,'wave')}</div><div class="row"><button class="btn main big" id="freehome">${tt('Terminer')}</button></div></div>`;
 guideWire(view());setTimeout(()=>{if(view().querySelector('.freebye'))gSpeak(say)},G_IN);$('freehome').onclick=()=>go('#')}
