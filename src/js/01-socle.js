/* The homework content is not in this public page. It lives in the private repo
   Gluminou/devoirs-data (content.json, stored under "devoirs-content" in its data.json),
   and sync.js brings it to devices connected with a key. Without one, only the key screen shows. */
const C=(()=>{try{return JSON.parse(localStorage.getItem('devoirs-content'))}catch(e){return null}})();
const $=id=>document.getElementById(id);
// JEU-40 (Glums 2026-12-22): no pinch zoom on the iPad (Safari's own gesture events; touch-action in the CSS does the rest)
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* « Rejouer le premier lancement » (Espace parents, Glums 2026-12-20): a test profile, empty, kept in this tab's
   sessionStorage only (mm.sandbox) and never synced. Every devoirs.* key the page reads or writes goes there through LS;
   everything else (the content, the sync key, this device's settings) is the real one. The real profile in localStorage
   is never read or written while it runs (tools/check-sandbox.mjs). It ends with « Quitter l'essai », when the app is
   closed, or after 30 minutes without a touch, so Chloé never finds an empty profile. */
/* Several children (PAR-02, 2026-12-21): one profile each. The first child (Chloé) keeps her keys as they always were
   (devoirs.*): nothing of hers moves. Every other child has the same keys under devoirs.@<id>. (synced like hers) and
   devoirs-local.@<id>. (this device), so the sync, the backups and the private repo stay as they are. devoirs.famille
   (synced) lists the other children [{id,at}]; the names are their own devoirs.child. The child who plays is chosen
   once per opening of the app (sessionStorage mm.profil, '-' = the first child). PLS is the storage the page sees: the
   keys of that child only, under their usual names. With no other child it is localStorage itself, as before. */
const FAM_K='devoirs.famille',FAM_SES='mm.profil',FAM_SHARED=['devoirs.famille','devoirs.reset','devoirs-local.bk'];
const famList=()=>{try{const l=JSON.parse(localStorage.getItem(FAM_K));return Array.isArray(l)?l.filter(x=>x&&/^[a-z0-9]{4,12}$/.test(String(x.id))):[]}catch(e){return []}};
const PID=(()=>{try{const s=sessionStorage.getItem(FAM_SES)||'';return s&&famList().some(x=>x.id===s)?s:''}catch(e){return ''}})();
const FAM_RE=/^(devoirs|devoirs-local)\.@([a-z0-9]+)\.(.*)$/s;
// a key of the page -> the key in localStorage for child pid ('' = the first child)
const famRaw=(pid,k)=>{k=String(k);if(!pid||FAM_SHARED.includes(k))return k;if(k.indexOf('devoirs.')===0)return 'devoirs.@'+pid+'.'+k.slice(8);
 if(k.indexOf('devoirs-local.')===0)return 'devoirs-local.@'+pid+'.'+k.slice(14);return k};
const PLS=!PID&&!famList().length?localStorage:(()=>{
 // localStorage key -> the page's name for it, or null when it belongs to another child
 const seen=r=>{const m=FAM_RE.exec(r);if(m)return m[2]===PID?m[1]+'.'+m[3]:null;
  if(PID&&(r.indexOf('devoirs.')===0||r.indexOf('devoirs-local.')===0)&&!FAM_SHARED.includes(r))return null;return r};
 let cache=null,at=-1;const keys=()=>{if(cache&&at===localStorage.length)return cache;const o=[];
  for(let i=0;i<localStorage.length;i++){const r=localStorage.key(i),k=r==null?null:seen(r);if(k!=null)o.push(k)}at=localStorage.length;return cache=o};
 return{getItem:k=>localStorage.getItem(famRaw(PID,k)),setItem:(k,v)=>{cache=null;localStorage.setItem(famRaw(PID,k),v)},
  removeItem:k=>{cache=null;localStorage.removeItem(famRaw(PID,k))},key:i=>keys()[i]??null,get length(){return keys().length}}})();
// The classes open in the app (Glums 26/12, PAR-79 and PAR-80: « ne se concentrer que sur le CP » until v1.0, the version
// for sale, « nous intégrerons les autres niveaux » after). To open the next ones: ['CP','CE1','CE2']. The questions of
// the closed classes stay in the content, a class already chosen stays in devoirs.grade: only gradeNow() ignores it.
const CLASSES=['CP'];
const SBX_KEY='mm.sandbox',SBX_IDLE=30*60e3;
const SBX=(()=>{try{const s=JSON.parse(sessionStorage.getItem(SBX_KEY));if(!s||typeof s!=='object')return null;
 if(Date.now()-(+s.at||0)>SBX_IDLE){sessionStorage.removeItem(SBX_KEY);return null}s.d=s.d&&typeof s.d==='object'?s.d:{};return s}catch(e){return null}})();
const sbxSave=()=>{if(!SBX)return;SBX.at=Date.now();try{sessionStorage.setItem(SBX_KEY,JSON.stringify(SBX))}catch(e){}};
const LS=SBX?(()=>{const m=SBX.d,own=k=>String(k).indexOf('devoirs.')===0,has=k=>Object.prototype.hasOwnProperty.call(m,k);
 const keys=()=>{const o=[];for(let i=0;i<PLS.length;i++){const k=PLS.key(i);if(k&&!own(k))o.push(k)}return o.concat(Object.keys(m))};
 return{getItem:k=>own(k)?(has(k)?m[k]:null):PLS.getItem(k),setItem:(k,v)=>{if(own(k)){m[k]=String(v);sbxSave()}else PLS.setItem(k,v)},
  removeItem:k=>{if(own(k)){delete m[k];sbxSave()}else PLS.removeItem(k)},key:i=>keys()[i]??null,get length(){return keys().length}}})():PLS;
function sbxStart(){try{sessionStorage.setItem(SBX_KEY,JSON.stringify({at:Date.now(),d:{}}))}catch(e){return}location.replace(location.pathname)}
function sbxQuit(){try{sessionStorage.removeItem(SBX_KEY)}catch(e){}location.replace(location.pathname)}
/* LOC-19 (31/12/2026): one progress per curriculum. Maths, science, geography and history follow the app's language, so the level
   reached in French says nothing about Year 2. The curriculum the child began with keeps its keys as they were (nothing is moved);
   devoirs.prog0 = that one, written the first time the language changes (progMark). In another language, the same keys end with
   .@<language> (devoirs.lvl.maths.@en): levels, exercises, fights, naps, first fight, counts and mistakes. The presents, the
   seen ones, the album and the clothes are shared: one present per monster, whatever the curriculum (rowsWon, 08-avatar.js).
   pk = the page's key -> the stored key. A key that names its curriculum is left as it is; .@ alone = the first one. */
const PROG_CATS=['maths','geo','science','histoire'],PROG_RE=/^devoirs\.(?:(?:lvl|ex|place|cd|run|trun|stars)\.(?:maths|geo|science|histoire)(?:\.|$)|[mgsh]\.|[mgsh]miss$)/;
let PROG0='',PROG_X=''; // the first curriculum ('' while there is only one), and the end of the keys of this one
const pk=k=>{k=String(k);return k.endsWith('.@')?k.slice(0,-2):PROG_X&&!/\.@[a-z]+$/.test(k)&&PROG_RE.test(k)?k+PROG_X:k};
const store={get(k,d){k=pk(k);try{const v=LS.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){k=pk(k);let s,b=null;try{s=JSON.stringify(v);b=LS.getItem(k);LS.setItem(k,s);if(b===s||LS.getItem(k)!==b)return SF.m.size?saveDone(k):undefined}catch(e){}try{saveFail(k,s,b)}catch(e){}}};
// TEC-61: the saves this device refuses (61-sauvegarde-refusee.js)
const SF_K='mm.sauvegarde-refusee',SF={m:new Map(),t:0,d:'',was:''};try{if(!localStorage.getItem(SF_K))localStorage.setItem(SF_K,'0000-00-00')}catch(e){}
/* Language of the app (localisation, Glums 2026-12-21; i18n.js holds the translations and tt()). Chosen per profile in
   Espace parents › Choix de la langue (devoirs.lang, synced; in the test profile, its own). Read once here: a change reloads the page.
   en = British English, zh = simplified Chinese. UI_LOC formats dates and numbers, UI_VOICE is the voice of the app's own
   sentences (not of the dictation, whose languages stay the ones chosen for the child). */
const UI_LANGS={fr:{name:'Français',flag:'🇫🇷',loc:'fr-FR',voice:'fr-FR'},en:{name:'English',flag:'🇬🇧',loc:'en-GB',voice:'en-GB'},zh:{name:'中文',sub:'zhōngwén',flag:'🇨🇳',loc:'zh-CN',voice:'zh-CN'}};
const UIL=(l=>UI_LANGS[l]?l:'fr')(store.get('devoirs.lang','fr'));
PROG0=(l=>UI_LANGS[l]?l:'')(store.get('devoirs.prog0',''));PROG_X=PROG0&&PROG0!==UIL?'.@'+UIL:'';
// the curricula a child may have played in a subject, as the language part of the keys ('@' = the first one, '' = the only one)
const progsOf=cat=>PROG0&&PROG_CATS.includes(cat)?['@',...Object.keys(UI_LANGS).filter(l=>l!==PROG0).map(l=>'@'+l)]:[''];
const progHere=()=>PROG_X.slice(1)||(PROG0?'@':''),progLang=p=>p==='@'?PROG0:p.slice(1);
// before the app changes its language: the curriculum she has begun keeps the keys without an end. Until 4.176 a change left
// devoirs.langs as it was (LOC-17): a profile whose languages do not hold the app's one began in the first of them.
function progMark(){if(PROG0||!PROG_CATS.some(c=>store.get('devoirs.lvl.'+c,0)>0||store.get('devoirs.place.'+c,null)))return;
 const ls=store.get('devoirs.langs',null),old=Array.isArray(ls)&&ls.length&&!ls.includes(UI_VOICE)&&Object.keys(UI_LANGS).find(l=>UI_LANGS[l].voice===ls[0]);store.set('devoirs.prog0',old||UIL)}
const UI_LOC=UI_LANGS[UIL].loc,UI_VOICE=UI_LANGS[UIL].voice;
if(!window.I18N||typeof window.tt!=='function'){window.I18N={en:{},zh:{}};window.tt=(fr,v)=>(fr=String(fr).split('|')[0],v?fr.replace(/\{(\w+)\}/g,(m,k)=>Object.prototype.hasOwnProperty.call(v,k)?String(v[k]):m):fr)}
I18N.lang=UIL;document.documentElement.lang=UIL==='zh'?'zh-Hans':UIL==='en'?'en-GB':'fr';
// the app's name per language (Glums 2026-12-21: Clever Monsters, 聪明小怪兽); the installed icon keeps the name it was added with
document.title=tt('Monstres Malins|nom de l\'app');
// The language list says « en préparation » until i18n.js marks the language ready (I18N.ready, when Glums validates it).
// Texts that come from the private content (exercise names, science themes and questions...): tc(text) looks in
// content.json › i18n.<lang> (keyed by the French text, like i18n.js), then in i18n.js, else keeps the French.
const tc=x=>{if(UIL==='fr'||x==null||x==='')return x;const c=((C||{}).i18n||{})[UIL]||{},d=(window.I18N||{})[UIL]||{},k=String(x);return typeof c[k]==='string'&&c[k]?c[k]:typeof d[k]==='string'&&d[k]?d[k]:x};
// a name shouted in a mini-game: French puts a space before the « ! », English and Mandarin do not (LOC-20)
const crie=x=>x+(UIL==='fr'?' !':UIL==='zh'?'！':'!');
const uiDone=l=>l==='fr'||!!((window.I18N||{}).ready||{})[l];
// LOC-13 (Glums 31/12/2026 and 01/01/2027): a parent chooses a curriculum, not a language: « Cursus Français », « Cursus Anglais »,
// « Cursus Chinois » (written so on the first screen too). The Chinese one is greyed, « Bientôt »; an app already in Chinese keeps it.
const CURSUS={fr:{n:'Cursus Français',own:''},en:{n:'Cursus Anglais',own:'English curriculum'},zh:{n:'Cursus Chinois',own:'中国课程 zhōngguó kèchéng'}},cursusSoon=l=>l==='zh'&&UIL!=='zh';
/* Pinyin (Glums 2026-12-21: simplified Chinese, the pinyin ABOVE the characters; 2026-12-22: « ça rend les écrans
   beaucoup trop compliqués à lire », so NOT on the screens of the app any more, only in the exercises and Tests, by the
   child's level, as Chinese school books do: body.pyon, set by route() from pyShown()). The texts hold characters only; pinyin.js (written by tools/pinyin.py) gives the syllables of each run of
   characters (the private content's own texts: content.json › i18n.zhpy, written by the same tool). Whatever the page
   shows is then rewritten here, one <ruby> per character: tt() and tc() keep returning
   plain characters, so speech, aria labels and stored texts never carry pinyin. Skipped: the parents' pages
   (body.padult), any .adult block, [data-nopy], form fields and drawings (svg). A run built from two texts (a name
   put in a sentence) is cut into known runs, longest first; a character met nowhere gets no pinyin. Text under 13 px
   keeps no pinyin. Each character sits in an even cell (ruby>.hz), as in Chinese school books. */
const HAN_RE=/[\u3400-\u4dbf\u4e00-\u9fff]+/g;
function pySyl(r){const P=window.PINYIN||{},Q=((C&&C.i18n)||{}).zhpy||{},g=w=>P[w]||Q[w];if(g(r))return g(r).split(' ');const out=[];
 for(let i=0;i<r.length;){let j=r.length;while(j>i+1&&!g(r.slice(i,j)))j--;const w=r.slice(i,j);out.push(...(g(w)?g(w).split(' '):['']));i=j}return out}
function pyText(t){const v=t.nodeValue;HAN_RE.lastIndex=0;if(!HAN_RE.test(v))return;HAN_RE.lastIndex=0;
 // tiny captions (under 13 px: the pets' « level 23 » lines...) stay without pinyin, it would not fit nor be read
 if(t.parentElement&&parseFloat(getComputedStyle(t.parentElement).fontSize)<13)return;
 const f=document.createDocumentFragment();let k=0,m;
 while((m=HAN_RE.exec(v))){if(m.index>k)f.append(v.slice(k,m.index));const sy=pySyl(m[0]);
  [...m[0]].forEach((c,i)=>{const r=document.createElement('ruby'),b=document.createElement('span');b.className='hz';b.textContent=c;r.append(b);const rt=document.createElement('rt');rt.textContent=sy[i]||'';r.append(rt);f.append(r)});k=m.index+m[0].length}
 if(k<v.length)f.append(v.slice(k));
 // in a flex or grid box (answer buttons...) the text was one item that wraps: keep it one, else each character is an item
 const d=t.parentElement?getComputedStyle(t.parentElement).display:'';
 if(/flex|grid/.test(d)){const w=document.createElement('span');w.className='pyw';w.append(f);t.replaceWith(w)}else t.replaceWith(f)}
const PY_SKIP='.adult,[data-nopy],svg,ruby,script,style,textarea,input,select,option,title';
function pyWalk(n){if(UIL!=='zh'||!document.body.classList.contains('pyon'))return;
 if(n.nodeType===3){const p=n.parentElement;if(p&&!p.closest(PY_SKIP))pyText(n);return}
 if(n.nodeType!==1||n.closest(PY_SKIP))return;
 const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT,{acceptNode:x=>x.parentElement.closest(PY_SKIP)?NodeFilter.FILTER_REJECT:HAN_RE.test(x.nodeValue)?(HAN_RE.lastIndex=0,NodeFilter.FILTER_ACCEPT):NodeFilter.FILTER_SKIP}),l=[];
 while(w.nextNode())l.push(w.currentNode);l.forEach(pyText)}
if(UIL==='zh')new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')pyWalk(m.target);else m.addedNodes.forEach(pyWalk)}}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
/* Usage journal (Glums 2026-12-21, Claude Doc « Monstres Malins : statistiques d'usage après la sortie »). Step 1 of 3:
   events are only written on this device (devoirs-local.track, never synced, never sent); a hidden page of the
   Espace parents (#journal) shows them. Later steps: a beta sends them to our own small server, then the public release.
   Rules of the Doc: no first name, character name, typed text, voice, photo, key, IP or device id in an event; only the
   events and fields listed in TRACK (anything else is dropped), short values. A random id per install, renewed every
   13 months, only counts returns. The parents' switch on that page stops all writing. The test profile of « Rejouer le
   premier lancement » is written too, marked x:1, so the first launch can be checked (tools/check-track.mjs). */
const TRACK={
 session_debut:['v','app','j','cv','en'], // app opened (or back after 30 min, or another child plays): version, tablette|telephone|ordinateur,
                                     // days since install, cv content version (TEC-56: 8 characters drawn from content.json), en the child
                                     // (4 characters drawn from the family's child and the install id, '' with one child: siblings apart)
 arriere_plan:[],                    // app hidden (end of a session, unless it comes back within 30 min)
 ecran:['p','d'],                    // a screen: first part of the address (accueil, maths, garderobe, suivi...), then the next one
 ftue_etape:['etape'],               // first launch: debut, reprise_enfant, parent_ok, enfant, perso, fini
 essai_debut:['c','l','n'],essai_fin:['c','l','n','ok','q'],essai_quitte:['c','l','n'],  // trial (placement) fight
 test_debut:['c','l','n','run'],test_reprise:['c','l','n','p','run'],test_quitte:['c','l','n','run'],
 test_fin:['c','l','n','r','ok','q','p','z','run','re'],   // r gagne|fui, z 1 when the monster falls asleep; re 1 = a monster already beaten, fought again (JEU-162); run = the fight's id (TEC-56), across days
 test_perime:['c','l','n','why','run'], // TEC-57: a saved fight thrown away, its result already written (why fini) or its monster asleep (sieste)
 voix_appareil:['w','l','k'],         // SON-30: read by the device's voice: why (absente: no clip, liste: no list of clips, lecture: clip failed), k its key
 reveil:['c','l','n'],               // backlog JEU-14: a sleeping monster woken by her exercises
 exercice_fin:['c','l','ok','q','sec'],
 exercice_reveil:['c','l','ok','q','r'], // TEC-56: an exercise done to wake a sleeping monster, r 1 when it counted (7 out of 10)
 correction:['c','sec','re'],        // TEC-56: she left a correction after sec seconds, having heard it again re times
 premiere_fin:['r'],                 // PAR-35: end of the first adventure, r encore|bientot
 gratuit_fin:['c'],                  // BIZ-55: free version, the day's challenges are done, c = the subject she opened
 tuto:['e','r'],                     // PAR-25: tutorial fight, e debut|tap|pad|ear|end|fini, r 1|0
 depart_baisse:['c','l','n'],        // CON-147: lost with nothing won since the trial fight, she starts lower (n = new level)
 combat_doux:['n'],                  // PAR-31: one of the first 3 Tests of a new profile, shorter (n = 1, 2 or 3)
 fin_classe:['c','l','n'],            // JEU-60: Test page of a subject whose class is finished (subject, language, monsters beaten)
 bonus_langues:['n'],                 // CON-73: the bonus of all the languages of Orthographe (how many so far)
 minijeu_tot:['c','n'],              // JEU-57: first mini-game given early to a new profile (subject, victories over all subjects)
 defi_fini:['c','l','n'], defi_bouton:['c','l'], coffre_mission:['n'], fete_familier:['c','i'], fete_familier_tenue:['c','i','on'],
 classe_choisie:['g'],               // CON-74: a parent changed the child's class in the Espace parents
 oeuf_choisi:['c'],                  // PAR-27: the egg of the first familiar
 reponse:['c','k','r','sec','m','run','cor'], // one answer: question key (no text), r 1|0, seconds, m test|ex, run (fight id), cor 1 = she fixes her own mistake (not scored)
 deblocage_vu:['c','v','type'],      // unlock reveal: victory number, kind
 theme_choisi:['c','i'],familier_choisi:['c','i'],familier_forme:['c','i','f'],familier_touche:['c','i'],bestiaire_appris:['c','l','n'],mini_ferme:['g','v'],habit_mis:['i'],
 effet_choisi:['c','i'],            // JEU-53: a battle effect chosen (none = {})
 diplome:['id'],                     // 4.105: a diploma won, subject|language|class (e.g. maths||CP)
 erreur_js:['m','f','ln'],           // a JavaScript error: message (80 characters), file, line
 echec_synchro:['code']};
const TRK_K='devoirs-local.track',TRK_ID='devoirs-local.track.id',TRK_SES='devoirs-local.track.ses',TRK_OFF='devoirs-local.track.off',TRK_MAX=1500,TRK_GAP=30*60e3,TRK_RENEW=395*864e5;
const trackOn=()=>localStorage.getItem(TRK_OFF)!=='1';
const trkGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const trkSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const trkRnd=n=>{const a=new Uint8Array(n);(window.crypto||{getRandomValues:x=>x.map(()=>Math.random()*256|0)}).getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')};
let trkReady=false,trkHash=null;const trkQ=[];
function trkDevice(){const w=Math.min(screen.width,screen.height),touch=navigator.maxTouchPoints>0;return !touch?'ordinateur':w>=600?'tablette':'telephone'}
function trkClean(e,p){const o={};(TRACK[e]||[]).filter(f=>!['t','s','e','x'].includes(f)).forEach(f=>{const v=p&&p[f];if(v==null||v==='')return;
 o[f]=typeof v==='number'?Math.round(v*10)/10:typeof v==='boolean'?(v?1:0):String(v).slice(0,f==='m'?80:40)});return o}
// TEC-56: a short fingerprint (FNV-1a), never reversible: the content's version, and the child without her family id
const trkFnv=x=>{let h=0x811c9dc5;for(let i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(16).padStart(8,'0')};
let trkCv=null;const trkContent=()=>trkCv!=null?trkCv:(trkCv=(()=>{try{const c=localStorage.getItem('devoirs-content');return c?trkFnv(c):''}catch(e){return ''}})());
const trkKid=id=>PID?trkFnv(PID+'|'+id).slice(0,4):'';
function trkWrite(e,p,t){if(!trackOn())return;const now=t||Date.now();
 let id=trkGet(TRK_ID,null);if(!id||!id.id||now-id.at>TRK_RENEW){id={id:trkRnd(8),at:now};trkSet(TRK_ID,id)}
 let s=trkGet(TRK_SES,null);const l=trkGet(TRK_K,[]);const push=(ev,pp,tt)=>l.push(Object.assign({t:Math.round(tt/1000),s:s.id,e:ev},trkClean(ev,pp),SBX?{x:1}:{}));
 const en=trkKid(id.id);
 if(!s||!s.id||now-s.last>TRK_GAP||(s.en||'')!==en){s={id:trkRnd(4),last:now,en};let v='';try{v=APP_RELEASE}catch(x){}
  push('session_debut',{v,app:trkDevice(),j:Math.floor((now-id.at)/864e5),cv:trkContent(),en},now)}
 if(e!=='session_debut')push(e,p,now);s.last=now;trkSet(TRK_SES,s);trkSet(TRK_K,l.slice(-TRK_MAX))}
// Write one event of TRACK (unknown names and fields are dropped). Before the page has finished loading, events wait.
function track(e,p){try{if(!TRACK[e])return;if(e==='reponse'&&p&&p.m==='test'&&!p.run&&typeof battle!=='undefined'&&battle&&battle.run&&!battle.trial)p=Object.assign({},p,{run:runId(battle.run)}); // TEC-56
 if(!trkReady){trkQ.push([e,p,Date.now()]);return}trkWrite(e,p)}catch(x){}}
function trackBoot(){if(trkReady)return;trkReady=true;trkQ.splice(0).forEach(([e,p,t])=>{try{trkWrite(e,p,t)}catch(x){}})}
let trkErrs=0;// at most 20 JavaScript errors per page load, so a broken loop cannot fill the journal
window.addEventListener('error',ev=>++trkErrs<=20&&track('erreur_js',{m:ev.message,f:String(ev.filename||'').split('/').pop().split('?')[0],ln:ev.lineno}));
window.addEventListener('unhandledrejection',ev=>++trkErrs<=20&&track('erreur_js',{m:'promesse : '+String(ev.reason&&ev.reason.message||ev.reason||'')}));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')track('arriere_plan')});
// only the HTTP status: the message names the private repo, so its owner
window.addEventListener('appsyncstatus',ev=>{const i=ev.detail||{};if(i.state==='err'){const m=/\b[1-5]\d\d\b/.exec(String(i.message||''));track('echec_synchro',{code:m?m[0]:'err'})}});
// Her real progression as it was when the page opened, before any migration: what an automatic backup saves.
const BOOT_SNAP=SBX?null:(()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('devoirs.')===0)o[k]=localStorage.getItem(k)}}catch(e){}return o})();
/* First launch (FTUE, to be designed with Glums step by step): it is for a profile that was never used. A profile with
   progress is marked done once (devoirs.ftue, synced) and hasProgress() guards it too, so Chloé never sees it. */
const FTUE_KEY='devoirs.ftue';
// (migrations write empty devoirs.got/keep/show keys on any profile: they are not progress)
function hasProgress(){const v=k=>store.get(k,null);for(let i=0;i<LS.length;i++){const k=LS.key(i)||'',x=v(k);
 if(k==='devoirs.avatar'||k==='devoirs.name'&&x||(k==='devoirs.tests'||k==='devoirs.sessions')&&(Array.isArray(x)?x.length:x&&Object.keys(x).length)||k.startsWith('devoirs.lvl.')&&+x>0)return true}return false}
const ftueNeeded=()=>!store.get(FTUE_KEY,null)&&!hasProgress();
const ftueDone=()=>store.set(FTUE_KEY,{done:new Date().toISOString().slice(0,10),place:1});
// A profile made by the first launch chooses its dictation languages (devoirs.langs) and gives the child's first name
// (devoirs.child); without them (Chloé), the content's choices stay.
// LOC-17 (31/12/2026, Glums' language rule): the app's own language is always among them, whatever was saved before.
const profLangs=()=>{const l=store.get('devoirs.langs',null),b=Array.isArray(l)&&l.length?l:(((C||{}).dictee||{}).langs||['fr-FR']);return LANGS[UI_VOICE]&&!b.includes(UI_VOICE)?[UI_VOICE,...b]:b};
const childName=()=>String(store.get('devoirs.child','')||'').trim()||(SBX||PID?'':(C||{}).child||'');
// The AI art (newlook.js) is the app's look for everyone since 4.47 (Glums adopted it; the parents' switch is gone).
// The code drawings stay as the fallback if newlook.js fails to load.
const newLook=()=>!!window.NL;
const eqd=(c,j,k)=>{if(newLook()){const r=NL.item(EQUIP[c][j][0],k);if(r!=null)return r}return EQUIP[c][j][k]};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const LANGS={'fr-FR':{name:'Français',flag:'🇫🇷'},'zh-CN':{name:'中文',sub:'zhōngwén · mandarin',flag:'🇨🇳'},'en-GB':{name:'English',flag:'🇬🇧'},'zh-HK':{name:'廣東話',sub:'cantonais',flag:'🇭🇰'}};
const isHan=l=>/^zh/.test(l);
// Reading notation: · between syllables, [x] for a silent letter (shown grey). plain() gives the text to read aloud or to compare.
const plain=t=>String(t??'').replace(/[·\[\]]/g,'');

// 4.103 (backlog TEC-08): sw.js keeps a copy of the page, the scripts, and the drawings and voices already seen, so the
// app opens without network; online, everything still comes from the network first (updates as before).
if('serviceWorker' in navigator&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
