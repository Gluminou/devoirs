/* ---------- BIZ-05: usage journal, step 2 (the beta): sending to our own small server ---------- */
/* Step 2 of the Claude Doc « Monstres Malins : statistiques d'usage après la sortie ». The journal itself does not change
   (01-socle.js, track()). TRK_URL empty = nothing is ever sent: that is the family app, and it stays so until Glums opens
   the beta (privacy policy BIZ-04 first, then the server of serveur-stats/, then its address here or in the beta build).
   With an address: when the app is hidden, and a few seconds after it opens, the events not sent yet leave in one POST
   (plain text JSON, no cookie, no extra header, so the browser sends no preflight), 300 at most, the oldest first.
   Never the test profile's events (x:1), never while the parents' switch is off. devoirs-local.track.envoi {t,k} marks
   the last event sent (its time in seconds, and how many events of that same second), so nothing leaves twice; when the
   send fails, the mark goes back. What leaves: {app, v (version), id (the journal's random install id, renewed every 13
   months), ev (the events as the journal keeps them: t, s, e and the fields of TRACK)}. No name, text, voice or key.
   tools/check-track.mjs checks that the page sends nothing while TRK_URL is empty; tools/test-serveur-stats.mjs checks
   the server against TRACK. Function declarations and var only: the journal page may draw before this file runs. */
var TRK_URL='';
var TRK_SENT='devoirs-local.track.envoi',TRK_BATCH=300,trkSending=false;
// the events not sent yet (and the mark after them)
function trkPending(){const l=trkGet(TRK_K,[]),m=trkGet(TRK_SENT,null)||{t:0,k:0},out=[];let same=0;
 for(const x of l){if(!x||x.x)continue;if(x.t<m.t)continue;if(x.t===m.t){same++;if(same<=m.k)continue}out.push(x)}
 const ev=out.slice(0,TRK_BATCH);if(!ev.length)return {ev,mark:m};
 const last=ev[ev.length-1].t,k=(last===m.t?m.k:0)+ev.filter(x=>x.t===last).length;return {ev,mark:{t:last,k}}}
function trkSend(){if(!TRK_URL||trkSending||!trackOn()||SBX)return;let p;try{p=trkPending()}catch(e){return}if(!p.ev.length)return;
 const id=(trkGet(TRK_ID,null)||{}).id;if(!id)return;let v='';try{v=APP_RELEASE}catch(e){}
 const before=trkGet(TRK_SENT,null);trkSet(TRK_SENT,p.mark);trkSending=true;
 const body=JSON.stringify({app:'devoirs',v,id,ev:p.ev.map(x=>{const o=Object.assign({},x);delete o.x;return o})});
 const back=()=>{trkSending=false;if(JSON.stringify(trkGet(TRK_SENT,null))===JSON.stringify(p.mark))before?trkSet(TRK_SENT,before):localStorage.removeItem(TRK_SENT)};
 try{fetch(TRK_URL,{method:'POST',body,keepalive:true,credentials:'omit',cache:'no-store',headers:{'Content-Type':'text/plain'}})
  .then(r=>{if(!r.ok)back();else trkSending=false},back)}catch(e){back()}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')trkSend()});
window.addEventListener('load',()=>setTimeout(trkSend,5000));
