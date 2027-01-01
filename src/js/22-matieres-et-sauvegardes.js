/* ---------- parents: the subjects and dictation languages of this child ---------- */
// backlog PAR-12 (Glums 2026-12-21): « Choix des matières » and « Choix du cursus » (the app's language and curriculum, LOC-13) are two pages
function subjectsScreen(){header(tt('Choix des matières'),'#espace/reglages');const LL=['fr-FR','en-GB','zh-CN'].filter(l=>KEYS[l]);
 const draw=()=>{const subs=shown().filter(k=>SUBJECTS.includes(k)),langs=dLangs();
  view().innerHTML=`<p class="note" style="text-align:left;margin:0">${tt("Les matières cochées apparaissent sur l'accueil. Retirer une matière n'efface rien : sa progression revient telle quelle si tu la remets.")}</p>
   <p class="sect">${tt('Les matières')}</p><div class="chips">${subjectsAvail().map(k=>`<button class="chip" data-s="${k}" aria-pressed="${subs.includes(k)}">${SECTIONS[k][0]} ${esc(SECTIONS[k][1])}${subjectLocked(k)?' 🔒':''}</button>`).join('')}</div>${orthParentHTML()}
   ${subs.includes('orthographe')||subs.includes('lecture')?`<p class="sect">${langsTitle(subs)}</p><div class="chips">${LL.map(l=>`<button class="chip" data-l="${l}" aria-pressed="${langs.includes(l)}"${l===UI_VOICE?' aria-disabled="true"':''}>${LANGS[l].flag} ${esc(LANGS[l].name)}${LANGS[l].sub?` <small>${esc(LANGS[l].sub.split(' · ')[0])}</small>`:''}${l===UI_VOICE?` <small>(${tt('langue du cursus')})</small>`:''}</button>`).join('')}</div>${/* LOC-14 */langs.includes('zh-CN')&&subs.includes('orthographe')?`<p class="orthz">${LANGS['zh-CN'].flag} ${tt('Orthographe chinoise : seulement les nombres pour le moment.')}</p>`:''}`:''}
   `;
  view().querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const k=b.dataset.s;let n=subs.includes(k)?subs.filter(x=>x!==k):[...subs,k];if(!n.length)return;store.set('devoirs.subjects',SUBJECTS.filter(x=>n.includes(x)));sfx('pop');draw()});
  view().querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{const l=b.dataset.l;if(l===UI_VOICE)return;let n=langs.includes(l)?langs.filter(x=>x!==l):[...langs,l];if(!n.length)return;store.set('devoirs.langs',LL.filter(x=>n.includes(x)));sfx('pop');draw()});orthParentWire(draw)};
 draw()}
// LOC-17 (31/12/2026): changing the app's language also changes the language of Lecture and Orthographe (Glums' rule:
// app language = that country's curriculum). The old app language is unticked, the others the parent ticked stay; the
// progress of every language stays stored and comes back if it is ticked again.
function langFollow(l){const ov=UI_VOICE,nv=(UI_LANGS[l]||{}).voice,cur=store.get('devoirs.langs',null);if(!nv)return;
 const base=Array.isArray(cur)&&cur.length?cur:profLangs(),n=base.filter(x=>x!==ov);if(!n.includes(nv))n.unshift(nv);store.set('devoirs.langs',n)}
function cursusTo(l){progMark();langFollow(l);store.set('devoirs.lang',l);setTimeout(()=>location.reload(),150)}
function languageScreen(){header(tt('Choix du cursus'),'#espace/reglages');
 const nm={fr:tt('Cursus Français'),en:tt('Cursus Anglais'),zh:tt('Cursus Chinois')},sub={fr:tt("Toute l'app en français, avec le programme scolaire français"),en:tt("Toute l'app en anglais, avec le programme scolaire anglais"),zh:tt("Toute l'app en chinois, avec le programme scolaire chinois")},
  more=tt('La Lecture et l’Orthographe chinoises s’ajoutent déjà dans « Choix des matières ».').replace('« ','«\u00a0').replace(' »','\u00a0»');
 view().innerHTML=`<p class="sect">${tt('Le cursus suivi')}</p><div class="cursl">${Object.keys(UI_LANGS).map(l=>{const so=cursusSoon(l),on=l===UIL;return `<button class="cursus${on?' on':''}${so?' off':''}" data-ui="${l}" aria-pressed="${on}"${so?' disabled':''}><span class="fg">${UI_LANGS[l].flag}</span><span class="ct"><b>${nm[l]}</b><small>${so?more:sub[l]}</small></span>${so?`<span class="ck">${tt('Bientôt')}</span>`:on?'<span class="ck" aria-hidden="true">✓</span>':''}</button>`}).join('')}</div>
  <p class="note" style="text-align:left;margin:0">${tt("La Lecture et l'Orthographe passent aussi dans la langue du nouveau cursus. Chaque cursus garde son niveau, et les cadeaux gagnés restent.")}</p>`;
 view().querySelectorAll('[data-ui]').forEach(b=>b.onclick=()=>{const l=b.dataset.ui;if(l===UIL||cursusSoon(l))return;sfx('pop');cursusTo(l)})}

/* ---------- parents: backups of her progression ---------- */
/* A copy of every synced devoirs.* key goes into backups/ of the private repo Gluminou/devoirs-data, with the device's
   sync key (Read and write): automatically at the first opening of a new version (her progression as it was before
   that version's migrations, BOOT_SNAP; at most one every 6 hours across all devices), on demand, and before a
   restore. « Restaurer » puts a backup back in one gesture (and a confirmation): the keys are written as this device's
   own changes, so the sync sends them, and the removals, to the other devices. devoirs.reset stays as it is. */
const BK_DIR='backups',BK_GAP=6*3600e3;
const BK_WHY={auto:tt('Automatique (nouvelle version)'),manuel:tt('Faite à la main'),'avant-restauration':tt('Juste avant une restauration'),'avant-retrait-enfant':tt('Juste avant de retirer un enfant')};
const bkRepo=()=>window.appSync?appSync.repo:'Gluminou/devoirs-data';
const bkSnap=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('devoirs.')===0)o[k]=localStorage.getItem(k)}return o};
function bkTime(name){const m=String(name).match(/^(\d{4})-(\d\d)-(\d\d)-(\d\d)(\d\d)(\d\d)?/);return m?Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0)):0}
function bkWhy(name){const r=String(name).replace(/^\d{4}-\d\d-\d\d-\d{4}(\d\d)?-?/,'').replace(/(-\d+)?\.json$/,''); /* TEC-69: -2 when two share a second */return BK_WHY[r]||(/^claude/.test(r)?tt('Faite par Claude')+(r.length>7?' ('+r.slice(7).replace(/-/g,' ')+')':''):r||tt('Sauvegarde'))}
async function bkCall(path,opt={}){const r=await fetch(`https://api.github.com/repos/${bkRepo()}/contents/${path}`,{cache:'no-store',...opt,
 headers:{Authorization:'Bearer '+syncKey(),Accept:'application/vnd.github+json','Content-Type':'application/json'}});
 if(r.status===404&&!opt.method)return null;
 if(!r.ok)throw new Error(r.status===403||r.status===404?tt("Cette clé ne peut pas écrire dans le dépôt des devoirs."):r.status===401?tt('Clé refusée ou expirée.'):tt('Erreur GitHub {n}',{n:r.status}));return r.json()}
async function bkList(){if(window.mmCompte)return mmCompte.bkList(); // BIZ-03: the family account's backups (comptes.js)
 const l=await bkCall(BK_DIR);return (Array.isArray(l)?l:[]).filter(f=>/\.json$/.test(f.name)).map(f=>({name:f.name,path:f.path,t:bkTime(f.name)})).sort((a,b)=>b.t-a.t||(a.name<b.name?1:-1))}
async function bkSave(data,why){if(!syncKey())throw new Error(tt('Aucune clé sur cet appareil.'));
 const d=new Date(),z=n=>String(n).padStart(2,'0'),stamp=`${d.getUTCFullYear()}-${z(d.getUTCMonth()+1)}-${z(d.getUTCDate())}-${z(d.getUTCHours())}${z(d.getUTCMinutes())}${z(d.getUTCSeconds())}`;
 const file={v:1,app:'devoirs',at:d.toISOString(),why,release:typeof APP_RELEASE!=='undefined'?APP_RELEASE:'',by:localStorage.getItem('gsync.device')||'',data};
 const name=`${stamp}-${why}.json`;
 if(window.mmCompte){await mmCompte.bkSave(name,JSON.stringify(file));return name}
 await bkCall(`${BK_DIR}/${name}`,{method:'PUT',body:JSON.stringify({message:`Sauvegarde de la progression (${BK_WHY[why]||why})`,content:btoa(unescape(encodeURIComponent(JSON.stringify(file,null,1))))})});return name}
/* TEC-66 (31/12, campagne de test du CP, A04 et A05): a copy whose data part is empty was taken, and wiped the progression
   once the parent confirmed; a copy with impossible values was taken too, then the game failed. Refused now, before the
   button that replaces the progression. '' = the copy can be taken. */
function bkCheck(data){if(!data||typeof data!=='object'||Array.isArray(data))return tt("Ce fichier n'est pas une copie de Monstres Malins.");
 const ks=Object.keys(data).filter(k=>/^devoirs\./.test(k)&&k!=='devoirs.reset');if(!ks.length)return tt('Cette copie est vide : la progression de cet appareil est gardée.');
 const J=v=>{try{return JSON.parse(v)}catch(e){return undefined}},bad=ks.find(k=>{const v=data[k];if(typeof v!=='string')return true;const n=k.replace(/^devoirs\.@[^.]+\./,'devoirs.');
  /* TEC-66 again (31/12, ChatGPT lot 3): a level of 2.5, a level of -1 (« 0 » in the summary) and a fight with nothing
     in it ([{}]) were still offered, a level of 900 too (no fight left), and a list of presents that is not a list left
     the app blank. A level is a whole number from 0 (-1 for an exercise not started) to the subject's monsters, a fight
     names its subject and its score. */
  if(/^devoirs\.(lvl|ex|seen)\./.test(n)){const x=J(v),c=n.split('.')[2],top=/^devoirs\.lvl\./.test(n)&&typeof monTotal==='function'?monTotal(c==='dictee'?'orthographe':c)+5:999;
   return !Number.isInteger(x)||x<(/^devoirs\.lvl\./.test(n)?0:-1)||x>top}
  // a list read with .filter or .includes: anything else left the app blank at every opening, its backups page too
  if(/^devoirs\.(got|plus)\./.test(n)||n==='devoirs.guide'){const x=J(v);return x!==null&&!Array.isArray(x)}
  if(n==='devoirs.tests'){const x=J(v),N=y=>Number.isInteger(y)&&y>=0&&y<=999;
   return !Array.isArray(x)||x.some(t=>!t||typeof t!=='object'||Array.isArray(t)||typeof t.a!=='string'||!t.a||!N(t.ok)||!N(t.n)||!t.n||t.ok>t.n||typeof t.d!=='string'||!/^\d{4}-\d\d-\d\d/.test(t.d))}
  return false});
 return bad?tt('Cette copie est abîmée ({k}) : la progression de cet appareil est gardée.',{k:bad}):''}
async function bkRead(path){let f;if(window.mmCompte)f=await mmCompte.bkRead(path);
 else{const j=await bkCall(path);if(!j||!j.content)throw new Error('Sauvegarde introuvable.');
  f=JSON.parse(decodeURIComponent(escape(atob(j.content.replace(/\s/g,'')))));if(!f||!f.data||typeof f.data!=='object')throw new Error('Sauvegarde illisible.')}
 const no=bkCheck(f.data);if(no)throw new Error(no);return f}
function bkSummary(data){const g=k=>{try{return JSON.parse(data[k])}catch(e){return null}},nm=g('devoirs.name'),t=g('devoirs.tests');
 const lv=Object.keys(data).filter(k=>k.startsWith('devoirs.lvl.')).sort().map(k=>{const [c,l]=k.slice(12).split('.');return `${CATS[c]?CATS[c].name:c}${l&&LANGS[l]?' '+LANGS[l].flag:l&&UI_LANGS[l.slice(1)]?' '+UI_LANGS[l.slice(1)].flag:''} ${(+g(k)||0)+1}`});
 return `${nm?`<b>${esc(nm)}</b> · `:''}${Array.isArray(t)?pl(t.length,tt('{n} combat',{n:t.length}),tt('{n} combats',{n:t.length})):tt('aucun combat')}${lv.length?` · ${tt('niveaux : {l}',{l:esc(lv.join(', '))})}`:''}`}
async function bkRestore(path){if(SBX)throw new Error(tt("Pas pendant l'essai du premier lancement."));const f=await bkRead(path);
 await bkSave(bkSnap(),'avant-restauration');
 const keep='devoirs.reset',now=bkSnap();
 try{localStorage.setItem('devoirs-local.retour',JSON.stringify({at:Date.now(),data:now}))}catch(e){} // TEC-71: the way back
 Object.keys(now).forEach(k=>{if(k!==keep&&!(k in f.data))localStorage.removeItem(k)});
 Object.keys(f.data).forEach(k=>{if(k!==keep&&k.indexOf('devoirs.')===0&&typeof f.data[k]==='string')localStorage.setItem(k,f.data[k])});
 try{if(window.appSync)await appSync.sync()}catch(e){}
 location.replace(location.pathname)}
// TEC-71: the progression came back by itself after a copy that stopped the app: said once, to the parent
function bkRetourDit(){const t=+localStorage.getItem('devoirs-local.retourfait')||0;if(!t)return;localStorage.removeItem('devoirs-local.retourfait');
 const b=document.createElement('div');b.className='bkretour';b.setAttribute('role','status');
 b.textContent=tt("La copie reprise empêchait l'app de s'ouvrir : la progression d'avant est revenue.");document.body.appendChild(b);
 b.onclick=()=>b.remove();setTimeout(()=>b.remove(),12000)}
async function autoBackup(){try{if(SBX||!syncKey()||!BOOT_SNAP||!Object.keys(BOOT_SNAP).length)return;
 const v=typeof APP_VERSION!=='undefined'?APP_VERSION:'';if(store.get('devoirs-local.bk',null)===v)return;
 const l=await bkList();if(!(l[0]&&Date.now()-l[0].t<BK_GAP))await bkSave(BOOT_SNAP,'auto');store.set('devoirs-local.bk',v)}catch(e){}}
// « 📈 Journal d'usage » (Espace parents): what the usage journal has written on this device. Nothing is sent anywhere.
function journalScreen(){header(tt("Journal d'usage"),'#');
 const l=trkGet(TRK_K,[]),on=trackOn(),wk=Date.now()/1000-7*86400,cnt={};l.filter(x=>x.t>=wk).forEach(x=>{cnt[x.e]=(cnt[x.e]||0)+1});
 const ses=new Set(l.map(x=>x.s)).size,first=l[0]?new Date(l[0].t*1000).toLocaleDateString(UI_LOC,{day:'numeric',month:'long'}):'';
 const when=t=>new Date(t*1000).toLocaleString(UI_LOC,{weekday:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
 const fields=x=>Object.keys(x).filter(k=>!['t','s','e','x'].includes(k)).map(k=>k+'='+x[k]).join(' ');
 view().innerHTML=`<p class="note" style="text-align:left;margin:0">${typeof TRK_URL==='string'&&TRK_URL?tt("Des statistiques anonymes d'usage (écrans ouverts, combats, réponses justes ou fausses, déblocages, erreurs de l'app) sont notées sur cet appareil et envoyées à notre propre petit serveur, pour améliorer l'app pendant la bêta. Aucun prénom, nom de personnage, texte tapé ni voix n'y figure. Le bouton ci-dessous arrête l'envoi.")+(()=>{const n=trkPending().ev.length;return n?' '+tt('{n} en attente d\'envoi.',{n}):''})():tt("Des statistiques anonymes d'usage (écrans ouverts, combats, réponses justes ou fausses, déblocages, erreurs de l'app) sont notées sur cet appareil seulement. Rien n'est envoyé. Aucun prénom, nom de personnage, texte tapé ni voix n'y figure. Plus tard, avec des familles testeuses, ces mêmes données anonymes iront vers notre propre petit serveur.")}</p>
  <div class="row"><button class="chip" id="trksw" aria-pressed="${on}">${on?tt('Statistiques anonymes : activées sur cet appareil'):tt('Statistiques anonymes : désactivées sur cet appareil')}</button></div>
  <p class="sect">${tt('{n} événements, {s} sessions',{n:l.length,s:ses})}${first?' · '+tt('depuis le {d}',{d:esc(first)}):''}</p>
  <div class="cdpar">${Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).map(e=>`<div class="cdrow"><span>${esc(e)}</span><b>${cnt[e]}</b></div>`).join('')||`<p class="heard">${tt('Rien ces 7 derniers jours.')}</p>`}</div>
  <p class="sect">${tt('Les 40 derniers')}</p>
  <div class="cdpar">${l.slice(-40).reverse().map(x=>`<div class="cdrow"><span><b>${esc(x.e)}</b>${x.x?` <small>(${tt('essai')})</small>`:''}<br><small>${esc(fields(x))}</small></span><small>${esc(when(x.t))}</small></div>`).join('')}</div>
  <div class="row"><button class="btn del" id="trkclr">${tt('Vider le journal')}</button></div>`;
 $('trksw').onclick=()=>{on?localStorage.setItem(TRK_OFF,'1'):localStorage.removeItem(TRK_OFF);journalScreen()};
 let sure=false;$('trkclr').onclick=()=>{if(!sure){sure=true;$('trkclr').textContent=tt('Toucher encore pour vider');return}trkSet(TRK_K,[]);journalScreen()}}
function backupsScreen(){header(tt('Restauration des sauvegardes'),'#espace/reglages');
 if(SBX){view().innerHTML=`<p class="note">${tt("Pendant l'essai du premier lancement, les sauvegardes sont fermées : sa vraie progression n'est pas sur cet écran.")}</p>`;return}
 view().innerHTML=`<p class="note" style="text-align:left;margin:0">${window.mmCompte&&mmCompte.local?tt("Les trois dernières sauvegardes gardées sur cet appareil. « Restaurer » remet la progression de ce moment-là."):tt("Une copie de toute sa progression (niveaux, résultats, déblocages, personnage, album, garde-robe) est rangée dans le dépôt privé à chaque nouvelle version de l'app, au plus une toutes les 6 heures. Tu peux en faire une maintenant. « Restaurer » remet la progression de ce moment-là sur tous les appareils ; juste avant, une copie de l'état actuel est faite, donc rien n'est perdu.")}</p>
  <div class="row"><button class="btn big main" id="bksave">💾 ${tt('Sauvegarder maintenant')}</button></div><div class="fb" id="bkfb"></div>
  <div class="cdpar" id="bklist"><p class="heard">${tt('Chargement des sauvegardes…')}</p></div>`;
 const fb=(ok,t)=>{$('bkfb').innerHTML=`<div class="say ${ok?'ok':'no'}">${esc(t)}</div>`};
 const draw=async()=>{try{const l=await bkList();$('bklist').innerHTML=l.length?l.slice(0,20).map(x=>`<div class="cdrow bkrow" data-p="${esc(x.path)}"><span><b>${esc(new Date(x.t).toLocaleString(UI_LOC,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))}</b><br><small>${esc(bkWhy(x.name))}</small><span class="bksum"></span></span><button class="btn" data-r>↩️ ${tt('Restaurer')}</button></div>`).join(''):`<p class="heard">${tt('Pas encore de sauvegarde.')}</p>`;
   $('bklist').querySelectorAll('[data-r]').forEach(b=>b.onclick=async()=>{const row=b.closest('.bkrow'),p=row.dataset.p,sum=row.querySelector('.bksum');
    if(b.dataset.sure){b.disabled=true;b.textContent=tt('Restauration…');try{await bkRestore(p)}catch(e){b.disabled=false;b.textContent='↩️ '+tt('Restaurer');fb(false,e.message||tt('Vérifie la connexion.'))}return}
    b.disabled=true;try{const f=await bkRead(p);sum.innerHTML=`<br><small>${bkSummary(f.data)}</small>`;b.dataset.sure=1;b.classList.add('del');b.textContent=tt('Oui, restaurer')}catch(e){fb(false,e.message||tt('Vérifie la connexion.'))}b.disabled=false})}
  catch(e){$('bklist').innerHTML=`<p class="heard">${esc(e.message||tt('Vérifie la connexion.'))}</p>`}};
 $('bksave').onclick=async()=>{const b=$('bksave');b.disabled=true;try{await bkSave(bkSnap(),'manuel');fb(true,tt('Sauvegardé !'));draw()}catch(e){fb(false,e.message||tt('Vérifie la connexion.'))}b.disabled=false};
 if(!syncKey()){$('bklist').innerHTML=`<p class="heard">${tt('Aucune clé sur cet appareil.')}</p>`;return}
 draw()}

// lecture.js missing (a download that failed, e.g. during a publication: Glums lost the Lecture tile at 4.97.0):
// fetch it once more, then draw the page again
if(!window.LECT){const s=document.createElement('script');s.src='lecture.js?v='+Date.now();s.onload=()=>{if(C&&window.LECT)route()};document.head.appendChild(s)}
// An app reopened on « Mes mini-jeux » (a reload after an update keeps the page) drew it before 24-mini-jeux.js had run:
// the error stopped the rest of this script, and no game opened until the app was closed. That page waits for the end.
// The same for an exercise reloaded half-way (review 4.159: « Additions » and an empty page): every page but the home waits.
if(C){if(location.hash.length>1)setTimeout(route);else route()} // without the content (no key yet), sync.js shows the key screen
