/* ---------- stars ---------- */
// Stars are gone (the monsters replaced them); the hidden Mots and Lecture menus still ask for a count.
const starKey=(area,id)=>`devoirs.stars.${area}.${id}`;
const stars=()=>0;

/* ---------- voice: the device reads aloud ---------- */
let voices=[];
const hasTTS='speechSynthesis' in window;
function loadVoices(){try{voices=speechSynthesis.getVoices()||[]}catch(e){voices=[]}}
if(hasTTS){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}
const nl=l=>String(l||'').toLowerCase().replace('_','-');
/* Picking the voice. Devices carry many voices of very uneven quality, and a browser left to itself
   may fall back on its default (English) voice. So: only voices of the right language, best first
   (natural/neural, premium/enhanced, then Google, then the rest), novelty voices never. The choice can be
   changed per device on the "Voix" screen (stored locally, not synced: each device has its own voices). */
const NOVELTY=/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|fred|good news|grandma|grandpa|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox|jacques)\b/i;
function langOK(v,lang){const l=nl(v.lang),L=nl(lang);
 if(L==='zh-hk')return l==='zh-hk'||l.startsWith('yue');
 if(L==='zh-cn')return l==='zh-cn'||l.startsWith('cmn')||l==='zh';
 return l.split('-')[0]===L.split('-')[0]}
function voiceScore(v,lang){const n=(v.name||'')+' '+(v.voiceURI||'');let s=0;
 if(/natural|neural/i.test(n))s+=100;if(/premium/i.test(n))s+=90;if(/enhanced|amélior/i.test(n))s+=80;
 if(/google/i.test(n))s+=50;if(/online/i.test(n))s+=30;if(nl(v.lang)===nl(lang))s+=15;if(v.localService)s+=5;
 if(NOVELTY.test(v.name||''))s-=500;return s}
function voicesFor(lang){return voices.filter(v=>langOK(v,lang)).sort((a,b)=>voiceScore(b,lang)-voiceScore(a,lang))}
const pickedKey=lang=>'devoirs-local.voice.'+lang;
function voiceFor(lang){const list=voicesFor(lang);if(!list.length)return null;
 const want=localStorage.getItem(pickedKey(lang));return list.find(v=>v.voiceURI===want)||list[0]}
// What the voice should say: a lone accented letter is read as its name ("a accent grave"), so "à" is said "a".
const SAY_FIX={'à':'a','À':'a','où':'ou','Où':'ou'};
function sayable(text){const t=plain(text).trim();return SAY_FIX[t]||t}
// Everything read aloud is slowed by READ_PACE (4.19, Glums: « lis plus doucement »), on top of each call's own rate.
// 4.59 (Glums: « accélère légèrement ») everything spoken, recorded clips and device voice, goes PACE_UP faster.
const PACE_UP=1.1,READ_PACE=.82*PACE_UP;
// Backlog SON-07 (Glums 2026-12-21): the parents set the speed of every voice of the app (Espace parents › Réglages),
// a factor on top of the rest: 0.7 (much slower) to 1.3 (faster), 1 = as before. The « Lentement » buttons are gone.
const VSPD_K='devoirs.voixvit',VSPD=()=>{const v=+store.get(VSPD_K,1);return v>=.7&&v<=1.3?v:1};
/* ---------- recorded voice (4.37, Glums: Google Chirp 3 HD, voice « Leda », free tier) ----------
   Everything the app says with a fixed text is recorded once into voix/<lang>/<key>.mp3 by tools/voix.mjs
   (key = voxKey of the text as speak() would say it). voix/index.json lists the clips; a text with no clip
   (maths problems with big numbers, a new list not recorded yet, no network) is read by the device's voice as before.
   The clips were recorded at the pace of rate VOX_BASE; other rates play them faster or slower, pitch kept. */
const VOX_DIR={'fr-FR':'fr','en-GB':'en','zh-CN':'zh','zh-HK':'yue'};
const VOX_BASE=.75;
// SON-22, SON-23 (Glums 25/12: « elle doit faire plus enfantine »): Gribouille has a voice of his own, the rest of the app
// keeps the narrator's. His clips are in their own folders, recorded at his own pace: they play as they are (only the speed
// chosen in the Espace parents changes them). A sentence without such a clip is said by the narrator, as before.
const GVOX_DIR={'fr-FR':'gfr','en-GB':'gen'};
// SON-23, SON-28: one more each time his clips are recorded again under the same keys, so that a device fetches them anew
const GVOX_V='-g4';
// SON-35, SON-36 (Glums 28/12: « pin » said « pine », « l'est » with one syllable too many): narrator's clips changed under
// the same key. Only these are fetched anew: a new VOX.id would make every device fetch the whole reserve again (TEC-62).
const VOX_REDO={'fr/oschgfo5ha':1,'fr/q847gcd8iw':1,'zh/1reykrmoxyj':1,'fr/1fc0ix3f476':1,'fr/emhgni9yrs':1,'fr/162l3sm52hg':1}; // 01/01/2027: 肚 (dù) said with its fourth tone ; 02/01/2027, SON-44: « 1 » heard « ah », « 101 » (Glums chose both new clips)
const voxV=f=>encodeURIComponent(VOX.id)+(VOX_REDO[f]?'-r'+VOX_REDO[f]:'');
function voxKey(t){let a=0xdeadbeef,b=0x41c6ce57;for(const c of String(t)){const k=c.codePointAt(0);a=Math.imul(a^k,2654435761);b=Math.imul(b^k,1597334677)}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
 return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
let VOX=null;
const voxOn=()=>localStorage.getItem('devoirs-local.vox')!=='off';
// SON-14 (4.127.1): ?t= makes even the service worker of an older version fetch the list from the network (it kept its copy)
// SON-15 (Glums 22/12, 4.127.1: the resumed fight still said by the iPad's voice): when the app opens straight on a
// screen that speaks (a reload after an update keeps the page she was on), the sentence came before the list of the
// clips had arrived, and the device's voice read it. speak() now waits for the list, 10 s at most.
// SON-30 (Glums 26/12, « en français j'ai entendu une voix système »): a slow or failed list no longer means the device's
// voice: after 2.5 s the copy kept by sw.js serves, and a failed request is tried again.
let VOX_WAIT=null;
const voxList=j=>{if(!j)return false;const o={id:j.id||''};[...Object.values(VOX_DIR),...Object.values(GVOX_DIR)].forEach(d=>{if(j[d])o[d]=new Set(j[d].split(' '))});VOX=o;return true};
try{const later=ms=>new Promise(r=>setTimeout(r,ms)),
  net=async()=>{for(const ms of [0,1000,3000]){if(ms)await later(ms);try{const r=await fetch('voix/index.json?t='+Date.now(),{cache:'no-cache'});if(r.ok&&voxList(await r.json()))return}catch(e){}}},
  copy=async()=>{await later(2500);if(VOX)return;const r=window.caches&&await caches.match(new URL('voix/index.json',location.href).href),j=r&&await r.json();if(VOX||!j||!voxList(j))return new Promise(()=>{})};
 VOX_WAIT=Promise.race([net(),copy().catch(()=>new Promise(()=>{}))]).then(()=>{VOX_WAIT=null})}catch(e){}
const voxHas=(t,lang)=>{const d=VOX_DIR[lang];return!!(VOX&&voxOn()&&d&&VOX[d]&&VOX[d].has(voxKey(t)))};
const gvoxHas=(t,lang)=>{const d=GVOX_DIR[lang];return!!(VOX&&voxOn()&&d&&VOX[d]&&VOX[d].has(voxKey(t)))};
const voxLang=lang=>{const d=VOX_DIR[lang];return!!(VOX&&voxOn()&&d&&VOX[d]&&VOX[d].size)};
// One audio element for every clip. iOS lets a page start sound by itself (a question read as it appears, after a
// timer) only once a touch has started it: the first touch (touchend or click, the events iOS counts) plays a tiny
// silence on the element and an empty sentence on the device voice, so both can then speak without a tap.
const VA=typeof Audio==='function'?new Audio():null;
if(VA){VA.preload='auto';VA.preservesPitch=true;VA.webkitPreservesPitch=true;VA.mozPreservesPitch=true}
// SON-30: when a sentence was refused before any touch (the app reopened on a question), the element already had a sound and
// the first touch did not free it: every sentence after it was read by the device's voice. It is freed again at each
// refusal (voxLater), and the refused sentence is said after that touch if nothing else was asked meanwhile.
let soundUnlocked=false,voxLater=null;
const UNLOCK_ON=['touchend','click','keydown'];
function unlockSound(){if(soundUnlocked)return;soundUnlocked=true;UNLOCK_ON.forEach(e=>document.removeEventListener(e,unlockSound,true));const L=voxLater;voxLater=null;
 if(L)setTimeout(()=>{if(L.n===speakN&&Date.now()-L.at<20000)speak0(L.text,L.lang,L.rate,undefined,L.grib)},400);
 try{if(hasTTS&&!speechSynthesis.speaking){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){}
 if(VA&&(!VA.src||L)){VA.muted=true;VA.src='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAABQAAAqAAbW1tbW1tbW1tbW1tbW1tbW1tbZKSkpKSkpKSkpKSkpKSkpKSkpKStra2tra2tra2tra2tra2tra2trbb29vb29vb29vb29vb29vb29vb2///////////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQEUAAAAAAAAAKgvT9A1gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
  const back=()=>{VA.muted=false};try{const p=VA.play();if(p&&p.then)p.then(()=>{if(/^data:/.test(VA.src))VA.pause();back()},back);else back()}catch(e){back()}}}
UNLOCK_ON.forEach(e=>document.addEventListener(e,unlockSound,true));
let voxEnd=null;
let speakN=0; // a sentence waiting for the list of the clips is dropped when anything else speaks or stops the voice
function hush(){speakN++;try{if(hasTTS)speechSynthesis.cancel()}catch(e){}if(VA){try{VA.pause()}catch(e){}}if(voxEnd){const f=voxEnd;voxEnd=null;f(false)}}
// 4.59 (Glums: a wait between the tap on 🔊 and the voice): the clips a screen may say (question, each answer,
// correction) are fetched ahead into memory as blob URLs, so a tap plays at once instead of waiting for the network.
const VOXMEM=new Map();
const voxUrl=(t,lang,grib)=>{const f=(grib?GVOX_DIR:VOX_DIR)[lang]+'/'+voxKey(t);return`voix/${f}.mp3?v=${voxV(f)}${grib?GVOX_V:''}`};
function voxPre(texts,lang='fr-FR'){if(!VA||!VOX||typeof fetch!=='function'||!window.URL||!URL.createObjectURL)return;
 (texts||[]).forEach(x=>{const t=sayable(x==null?'':String(x));if(!t||!voxHas(t,lang))return;const u=voxUrl(t,lang);
  if(VOXMEM.has(u)){const v=VOXMEM.get(u);VOXMEM.delete(u);VOXMEM.set(u,v);return}
  VOXMEM.set(u,null);fetch(u).then(r=>r.ok?r.blob():null).then(b=>{if(b&&b.size&&VOXMEM.has(u))VOXMEM.set(u,URL.createObjectURL(b));else VOXMEM.delete(u)}).catch(()=>VOXMEM.delete(u))});
 // the 120 most recent clips stay in memory (a few kB each)
 for(const [k,v] of VOXMEM){if(VOXMEM.size<=120)break;if(v&&VA.src===v)continue;if(v)URL.revokeObjectURL(v);VOXMEM.delete(k)}}
// TEC-62: the copy of a clip kept by sw.js, read straight from its store (without network the audio element may not get it)
async function voxKept(u){try{const r=window.caches&&await caches.match(new URL(u,location.href).href.split('?')[0]),b=r&&await r.blob();return b&&b.size?URL.createObjectURL(b):null}catch(e){return null}}
// Plays the clip of t; resolves true when it ends, false if stopped, null if it could not play (then the device voice reads it).
// SON-30: a clip that fails is asked again before that. The copies kept in memory die when the iPad puts the app aside
// (WebKit drops them), so the first new try takes the file itself; then twice more past the copy of sw.js. Refused for want
// of a touch, the sentence waits for the next touch (unlockSound), never for the device's voice.
function voxPlay(t,lang,rate,grib){return new Promise(res=>{let done=false,n=0,cur=0,kept=false;const fin=ok=>{if(done)return;done=true;if(voxEnd===fin)voxEnd=null;res(ok)};
 voxEnd=fin;VA.muted=false;const u=voxUrl(t,lang,grib);let mem=VOXMEM.get(u);
 const r=Math.min(1.6,Math.max(.5,(grib?1:rate/VOX_BASE*PACE_UP)*VSPD()));
 const bad=(id,e)=>{if(done||id!==cur)return;cur=-1;
  if(e&&e.name==='NotAllowedError'){voxLater={text:t,lang,rate,grib,n:speakN,at:Date.now()};soundUnlocked=false;UNLOCK_ON.forEach(x=>document.addEventListener(x,unlockSound,true));return fin(false)}
  if(mem){VOXMEM.delete(u);mem=null;return play(u)}
  if(++n>2||navigator.onLine===false){if(kept)return fin(null);kept=true;voxKept(u).then(b=>{if(done){if(b)URL.revokeObjectURL(b);return}if(!b)return fin(null);mem=b;play(b)});return}
  setTimeout(()=>{if(!done)play(u+'&r='+n)},n*500)};
 let ids=0;const play=src=>{const id=cur=++ids;VA.onended=()=>fin(true);VA.onerror=()=>bad(id);VA.src=src;VA.defaultPlaybackRate=r;VA.playbackRate=r;
  try{const p=VA.play();if(p&&p.catch)p.catch(e=>bad(id,e))}catch(e){bad(id,e)}};
 setTimeout(()=>fin(true),8000+t.length*250);play(mem||u)})}
// 4.104 (backlog LOC-06): a French or English voice cannot read Chinese characters: the name of a Chinese dictation
// monster, « 咕噜噜 (gūlūlū) », is said from its pinyin without the tone marks (« gululu »); other characters are left out.
const hanSay=(t,lang)=>typeof t!=='string'||/^zh/i.test(lang||'')||!/[\u3400-\u9fff]/.test(t)?t:t.replace(/[\u3400-\u9fff]+\s*[(（]([^)）]+)[)）]/g,(m,py)=>py.normalize('NFD').replace(/[\u0300-\u036f]/g,'')).replace(/[\u3400-\u9fff]+/g,'').replace(/ {2,}/g,' ');
function speak(text,lang,rate=.8,voice,grib){
 if(VOX_WAIT&&!voice&&voxOn()){hush();const n=speakN;return Promise.race([VOX_WAIT,new Promise(r=>setTimeout(r,10000))]).then(()=>n===speakN?speak0(text,lang,rate,voice,grib):false)}
 return speak0(text,lang,rate,voice,grib)}
// what Gribouille says
function gribSpeak(text,lang=UI_VOICE,rate=.9){return speak(text,lang,rate,undefined,true)}
// PAR-46: the loudspeaker being read moves while the voice speaks: the one just touched, else the question's own
let spkEl=null,spkTap=[0,null];
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(b)spkTap=[Date.now(),b]},true);
function spkOn(p){if(spkEl)spkEl.classList.remove('speaking');const b=Date.now()-spkTap[0]<250&&spkTap[1],main=['qsay','lqsay','lhear','hear','lsay'].map(i=>$(i)).find(x=>x&&x.offsetParent);
 const el=spkEl=b&&b.isConnected&&b.matches('#qsay,#lqsay,#lhear,#hear,#lsay,.gh,.pickhear,[data-say],[data-hear]')?b:main||null;if(!el)return p;el.classList.add('speaking');
 const off=()=>{el.classList.remove('speaking');if(spkEl===el)spkEl=null};p.then(off,off);return p}
function speak0(text,lang,rate=.8,voice,grib){return spkOn(speak1(text,lang,rate,voice,grib))}
// SON-37 (Glums, 28/12, Le Glouton without network: « j'entends la voix par défaut »): in French and English, a sentence of
// Gribouille is his voice or the narrator's, never the device's. With no clip at hand, his bubble is enough: he stays silent.
function speak1(text,lang,rate=.8,voice,grib,late){const quiet=(grib||late)&&!voice&&GVOX_DIR[lang]&&voxOn(),none=why=>{if(!quiet)return devSpeak(text,lang,rate,voice,why);track('voix_appareil',{w:'muette',l:lang,k:voxKey(sayable(text))});return Promise.resolve(false)};
 hush();text=hanSay(text,lang);const t=sayable(text);window.__lastSpoken=plain(text);
 if(!voice&&VA&&t&&grib&&gvoxHas(t,lang))return voxPlay(t,lang,rate,true).then(ok=>ok===null?speak1(text,lang,rate,undefined,false,true):ok);
 if(!voice&&VA&&t&&voxHas(t,lang))return voxPlay(t,lang,rate).then(ok=>ok===null?none('lecture'):ok);
 return none(VOX?'absente':'liste')}
// SON-30: each French or English sentence left to the device's voice is written in the usage log, with why and the key of its clip
function devSpeak(text,lang,rate=.8,voice,why){if(!voice&&why&&GVOX_DIR[lang]&&voxOn())track('voix_appareil',{w:why,l:lang,k:voxKey(sayable(text))});return new Promise(res=>{
 if(!hasTTS){res(false);return}
 const v=voice||voiceFor(lang);
 if(!v&&voices.length){res(false);return} // never let the browser fall back on a voice of another language
 try{speechSynthesis.cancel()}catch(e){}
 const t=sayable(text);const u=new SpeechSynthesisUtterance(t);u.lang=v?v.lang:lang;if(v)u.voice=v;u.rate=Math.max(.3,rate*READ_PACE*VSPD());
 let done=false;const fin=ok=>{if(!done){done=true;res(ok)}};
 u.onend=()=>fin(true);
 // an online voice that fails (no network): retry once with the best voice installed on the device
 u.onerror=e=>{if(!voice&&v&&!v.localService&&e&&e.error!=='interrupted'&&e.error!=='canceled'){const loc=voicesFor(lang).find(x=>x.localService);if(loc){done=true;devSpeak(text,lang,rate,loc).then(res);return}}fin(false)};
 setTimeout(()=>fin(true),6000+t.length*200);
 setTimeout(()=>{try{speechSynthesis.speak(u)}catch(e){fin(false)}},60)})}
function voiceWarning(lang){
 if(voxLang(lang))return '';
 if(!hasTTS)return '<p class="warn">Cet appareil ne sait pas lire à voix haute.</p>';
 if(voices.length&&!voiceFor(lang)){const n=LANGS[lang]?LANGS[lang].sub||LANGS[lang].name:lang;
  return `<p class="warn">Pas de voix ${esc(n)} sur cet appareil, l'app reste muette plutôt que de lire avec un mauvais accent. Voir l'écran <a href="#voix">🔊 Voix</a>.</p>`}
 return ''}

/* ---------- microphone: the device listens ---------- */
// BIZ-13: the sold version never uses the browser's recognition, which sends the child's voice to Apple or Google
const SR=typeof MM_SANS_RECO!=='undefined'&&MM_SANS_RECO?null:window.SpeechRecognition||window.webkitSpeechRecognition;
const webkitOnly=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Safari/.test(navigator.userAgent)&&!/Chrome|CriOS|Android|Edg/.test(navigator.userAgent));
// Cantonese: Safari knows it as zh-HK, Chrome as yue-Hant-HK.
const recLang=l=>l==='zh-HK'&&!webkitOnly?'yue-Hant-HK':l;
let listening=null;
function listen(lang){return new Promise((res,rej)=>{
 if(!SR){rej('none');return}
 const r=new SR();r.lang=recLang(lang);r.interimResults=false;r.maxAlternatives=5;r.continuous=false;
 const got=[];let failed=null;
 r.onresult=e=>{for(const x of e.results)for(const a of x)got.push(a.transcript)};
 r.onerror=e=>{failed=e.error||'error'};
 r.onend=()=>{listening=null;if(failed&&!got.length)rej(failed);else res(got)};
 try{r.start();listening=r}catch(e){rej('start')}
 setTimeout(()=>{try{r.stop()}catch(e){}},9000)})}
function stopListening(){if(listening)try{listening.stop()}catch(e){}}
function clean(s,lang){s=plain(s).toLowerCase();
 if(isHan(lang))return s.replace(/[^㐀-鿿0-9a-z]/g,'');
 return s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function lev(a,b){const m=[...a],n=[...b];let p=Array.from({length:n.length+1},(_,i)=>i);
 for(let i=1;i<=m.length;i++){const c=[i];for(let j=1;j<=n.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(m[i-1]===n[j-1]?0:1));p=c}return p[n.length]}
function judge(heard,target,lang){const t=clean(target,lang);let best=0,said=heard[0]||'';
 for(const h of heard){const c=clean(h,lang);if(!c)continue;let s=c===t?1:1-lev(c,t)/Math.max([...c].length,[...t].length);
  if(t.length>=2&&(` ${c} `).includes(` ${t} `))s=Math.max(s,.95);if(isHan(lang)&&c.includes(t))s=Math.max(s,.95);
  if(s>best){best=s;said=h}}
 return{score:best,said}}
const micError=e=>e==='not-allowed'||e==='service-not-allowed'?tt("Le micro n'est pas autorisé. Autorise-le dans les réglages du navigateur, puis réessaie."):e==='no-speech'?tt("Je n'ai rien entendu. Parle un peu plus fort, tout près."):e==='language-not-supported'?tt("Cet appareil ne sait pas écouter cette langue. Enregistre-toi et compare."):tt("Je n'ai pas réussi à écouter. Réessaie.");

/* Record and play back: works even where the device can't recognise speech. */
async function recordClip(ms=3500){const st=await navigator.mediaDevices.getUserMedia({audio:true});
 const mr=new MediaRecorder(st),ch=[];mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
 return new Promise(res=>{mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());res(URL.createObjectURL(new Blob(ch,{type:mr.mimeType||'audio/mp4'})))};mr.start();setTimeout(()=>{if(mr.state!=='inactive')mr.stop()},ms)})}
const canRecord=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);

/* ---------- little sounds ---------- */
// Sound files Glums chose on 2026-12-20 and 2026-12-21 (Freesound, CC0, list in art/sfx/README.md). They are fetched and decoded
// at her first touch; until one is ready, or if it fails, the synthesised sound below plays instead.
// Volume of each file, set so they sit together: frequent ones (pop, swish, tick, coin, step) softer, the error soft, the fire and the big fanfare a little louder.
const SFX_FILES={ok:.84,ko:.21,hit:.46,victory:.55,flee:.9,pop:.23,swish:.7,tick:.17,open:.38,step:.25,coin:.14,bell:.38,crack:.86,grow:.47,peel:.68,slap:.41,fanfare:.6,bigfanfare:.35,'pet-whoosh':.6,'pet-hoot':.37,'pet-flap':.54,'pet-inhale':.37,'pet-flame':.39,'pet-puff':.49},SFX_V=5,sfxBuf={};
// Each familiar's own sounds (Glums' choices, 2026-12-21), art/sfx/pet/<category>-<n>/<sound>.mp3, with their volume.
// A familiar's sound not listed here uses the shared one above (the wing flap, first Pixel the owl's, for Bip and Pompon), or the synthesised one.
const PET_SFX={'maths-1':{'pet-poof':0.63,'pet-pop':0.44,'pet-swirl':0.68},
 'maths-2':{'pet-chime':0.68,'pet-twinkle':0.62},
 'dictee-0':{'pet-meow':0.68,'pet-pop':0.51},
 'dictee-1':{'pet-hop':0.52,'pet-squawk':0.76},
 'dictee-2':{'pet-cry':0.59,'pet-loop':0.56,'pet-pop':0.31},
 'geo-0':{'pet-pop':0.68,'pet-roll':0.6,'pet-spring':0.75,'pet-thud':0.25},
 'geo-1':{'pet-hide':0.65,'pet-spring':0.36,'pet-tick':0.74,'pet-wobble':0.37},
 'geo-2':{'pet-cry':0.72,'pet-shake':0.91,'pet-slide':0.79,'pet-step':0.3},
 'science-1':{'pet-buzz':0.26,'pet-chime':0.58,'pet-pop':0.51},
 'science-2':{'pet-chime':0.68,'pet-rocket':0.59,'pet-thud':0.23,'pet-tick':0.21},
 // SON-12 (Glums' choices, 2026-12-22): Pixel the chameleon and the familiars of Lecture, Histoire and Orthographe.
 // They share one pop, little jump, sparkle and chime; until then Nounours yawned with Plume's breath and Romu and Picot were silent.
 'science-0':{'pet-chime':0.44,'pet-colors':0.44,'pet-gulp':0.3,'pet-hop':0.24,'pet-tongue':0.81,'pet-twinkle':0.62},
 'lecture-0':{'pet-chime':0.44,'pet-pop':0.76},
 'lecture-1':{'pet-chime':0.44,'pet-hop':0.24,'pet-inhale':0.45,'pet-pop':0.76,'pet-puff':0.87},
 'lecture-2':{'pet-hide':0.76,'pet-spring':0.46,'pet-step':0.47,'pet-twinkle':0.62,'pet-wobble':0.53},
 'histoire-0':{'pet-hoot':0.65,'pet-puff':0.67,'pet-thud':0.63,'pet-twinkle':0.62},
 'histoire-1':{'pet-cry':0.34,'pet-hop':0.24},
 'histoire-2':{'pet-chime':0.44,'pet-spring':0.72,'pet-step':1,'pet-twinkle':0.62},
 'orthographe-0':{'pet-hoot':0.33,'pet-puff':0.67,'pet-thud':0.63,'pet-twinkle':0.62},
 'orthographe-1':{'pet-cry':0.22,'pet-hop':0.24},
 'orthographe-2':{'pet-chime':0.44,'pet-spring':0.24,'pet-step':0.7,'pet-twinkle':0.62}};
// The same file played again more softly: Écho's meow echoes, Coco's second « Bravo ! ».
const PET_ECHO={'pet-meow2':['pet-meow',.5],'pet-meow3':['pet-meow',.25],'pet-squawk2':['pet-squawk',.8]};
let actx;
function sfxLoad(){if(sfxLoad.done)return;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}sfxLoad.done=1;
 [...Object.keys(SFX_FILES),...Object.entries(PET_SFX).flatMap(([k,o])=>Object.keys(o).map(n=>k+'/'+n)),...(typeof FX_EL!=='undefined'?FX_EL.map(n=>'fx/'+n):[]),...(window.FAMILIERS?FAMILIERS.sons:[])].filter((n,k,l)=>l.indexOf(n)===k).forEach(n=>fetch(`art/sfx/${n.includes('/')&&!/^(fx|neuf)\//.test(n)?'pet/':''}${n}.mp3?v=${SFX_V}`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(a=>new Promise((ok,ko)=>actx.decodeAudioData(a,ok,ko))).then(b=>{sfxBuf[n]=b}).catch(()=>{}))}
addEventListener('pointerdown',sfxLoad,{once:true,capture:true});
function sfxFile(n,vol){const b=sfxBuf[n];if(!b||!actx)return false;const s=actx.createBufferSource(),g=actx.createGain();g.gain.value=vol??SFX_FILES[n];s.buffer=b;s.connect(g);g.connect(actx.destination);s.start();sfxFile.last=s;return true}
// a loaded file, later (ms) and at another speed (rate): the battle effects' sounds follow their animation (SON-20)
function sfxAt(n,vol,ms,rate){const b=sfxBuf[n];if(!b||!actx)return false;try{if(actx.state!=='running')actx.resume();const s=actx.createBufferSource(),g=actx.createGain();g.gain.value=vol;s.buffer=b;s.playbackRate.value=rate||1;s.connect(g);g.connect(actx.destination);s.start(actx.currentTime+Math.max(0,ms||0)/1000)}catch(e){return false}return true}
function beep(ok){mascot(ok?'happy':'sad');if(ok)themeBurst();try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state!=='running')actx.resume();sfxLoad();
 if(sfxFile(ok?'ok':'ko'))return;
 const t=actx.currentTime,notes=ok?[660,880]:[300,220];notes.forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.type='triangle';o.frequency.value=f;
 g.gain.setValueAtTime(0,t+i*.12);g.gain.linearRampToValueAtTime(.18,t+i*.12+.01);g.gain.exponentialRampToValueAtTime(.001,t+i*.12+.25);o.connect(g);g.connect(actx.destination);o.start(t+i*.12);o.stop(t+i*.12+.3)})}catch(e){}}

// A familiar's sound when she touches it: its own file, else the shared sound (a cry only plays from its own file).
function sfxPet(k,n){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state!=='running')actx.resume();sfxLoad();
 const [f,v]=PET_ECHO[n]||[n,1],o=PET_SFX[k];if(o&&o[f]&&sfxFile(k+'/'+f,o[f]*v))return;if(n==='pet-cry')return}catch(e){}sfx(n)}
// Little synthesised sounds for the game: tick, open, fanfare, victory, flee. A chosen sound file (SFX_FILES) plays instead when it is loaded.
function sfx(name,vol){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state!=='running')actx.resume();sfxLoad();const t0=actx.currentTime;
 if(sfxFile(name,vol)||(name==='bigfanfare'&&sfxFile('fanfare')))return;
 const note=(f,t,d,type,vol,f2)=>{const o=actx.createOscillator(),g=actx.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f,t0+t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+t+d);
  g.gain.setValueAtTime(0,t0+t);g.gain.linearRampToValueAtTime(vol||.16,t0+t+.015);g.gain.exponentialRampToValueAtTime(.001,t0+t+d);o.connect(g);g.connect(actx.destination);o.start(t0+t);o.stop(t0+t+d+.05)};
 const noise=(t,d,f1,f2,vol)=>{const n=actx.sampleRate*d,buf=actx.createBuffer(1,n,actx.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1;
  const src=actx.createBufferSource(),bp=actx.createBiquadFilter(),g=actx.createGain();src.buffer=buf;bp.type='bandpass';bp.Q.value=2;bp.frequency.setValueAtTime(f1,t0+t);bp.frequency.exponentialRampToValueAtTime(f2,t0+t+d);
  g.gain.setValueAtTime(vol||.25,t0+t);g.gain.exponentialRampToValueAtTime(.001,t0+t+d);src.connect(bp);bp.connect(g);g.connect(actx.destination);src.start(t0+t);src.stop(t0+t+d)};
 if(name==='tick'){note(520,0,.07,'square',.08);note(780,.02,.06,'square',.05)}
 else if(name==='open'){noise(0,.5,400,4000,.3);note(300,0,.35,'sawtooth',.06,1200)}
 else if(name==='fanfare'){[[523,0],[659,.13],[784,.26],[1047,.39]].forEach(([f,t])=>{note(f,t,.2,'square',.07);note(f,t,.22,'triangle',.12)});
  [523,659,784,1047].forEach(f=>{note(f,.55,1.1,'triangle',.09);note(f*2,.55,.9,'sine',.03)});
  [1568,2093,2637,3136,2637,3136,4186].forEach((f,i)=>note(f,.6+i*.07,.18,'sine',.05))}
 else if(name==='victory'){[[392,0],[523,.11],[659,.22],[784,.33]].forEach(([f,t])=>note(f,t,.25,'triangle',.14));note(1047,.45,.6,'triangle',.12)}
 else if(name==='flee'){note(500,0,.5,'sawtooth',.06,160);noise(.1,.4,2000,300,.12)}
 else if(name==='hit'){noise(0,.12,1500,300,.22);note(180,0,.12,'square',.08,80)}
 else if(name==='peel'){noise(0,.45,7000,1200,.22)}
 else if(name==='slap'){noise(0,.09,900,200,.45);note(140,0,.1,'square',.1,60)}
 else if(name==='pop'){note(400,0,.14,'sine',.2,1000)}
 else if(name==='step'){noise(0,.06,900,500,.2);note(150,0,.06,'square',.05)}
 else if(name==='swish'){noise(0,.5,300,3500,.22)}
 else if(name==='coin'){note(1760,0,.07,'square',.04);note(2637,.04,.2,'triangle',.07)}
 else if(name==='bell'){[1318,1976,2637].forEach((f,i)=>note(f,i*.02,1.3,'sine',.08))}
 else if(name==='crack'){noise(0,.08,3000,1200,.35);noise(.1,.06,2500,900,.3);noise(.22,.1,2000,600,.3)}
 else if(name==='grow'){note(200,0,1.5,'sine',.08,900);note(300,.1,1.4,'triangle',.05,1350)}
 // the familiars' sounds when she touches them
 else if(name==='pet-flame'){noise(0,.7,500,180,.35);note(110,0,.5,'sawtooth',.04,70)}
 else if(name==='pet-poof'){noise(0,.35,2500,600,.3);[1318,1568,2093].forEach((f,i)=>note(f,.5+i*.08,.25,'sine',.06))}
 else if(name==='pet-twinkle'){[2093,2637,3136,2637,3520,4186].forEach((f,i)=>note(f,i*.09,.22,'sine',.06))}
 else if(name==='pet-meow'){note(650,0,.18,'sawtooth',.05,900);note(900,.16,.35,'sawtooth',.05,520);note(500,.55,.15,'triangle',.04,700)}
 else if(name==='pet-squawk'){note(900,0,.12,'square',.06,1400);note(1300,.14,.16,'square',.06,800);noise(.3,.15,2000,900,.12)}
 else if(name==='pet-loop'){[523,659,784,988,1175,988].forEach((f,i)=>note(f,i*.12,.16,'square',.045))}
 else if(name==='pet-roll'){noise(0,.6,300,1800,.18);note(240,.55,.15,'sine',.12,480)}
 else if(name==='pet-hide'){note(400,0,.3,'sine',.14,150)}
 else if(name==='pet-inhale'){noise(0,.5,300,1400,.12);note(180,0,.5,'sine',.05,360)}
 else if(name==='pet-puff'){noise(0,.18,1200,400,.15);noise(.14,.18,1200,400,.12)}
 else if(name==='pet-swirl'){note(400,0,.35,'sine',.08,1200)}
 else if(name==='pet-pop'){note(500,0,.12,'sine',.18,1200)}
 else if(name==='pet-chime'){[1568,2093,2637].forEach((f,i)=>note(f,i*.07,.6,'sine',.06))}
 else if(name==='pet-meow2'){note(780,0,.14,'sawtooth',.03,1000);note(1000,.12,.25,'sawtooth',.03,620)}
 else if(name==='pet-meow3'){note(900,0,.12,'sawtooth',.016,1150);note(1150,.1,.2,'sawtooth',.016,720)}
 else if(name==='pet-hop'){note(300,0,.12,'sine',.14,700)}
 else if(name==='pet-squawk2'){note(1000,0,.1,'square',.05,1500);note(1400,.12,.14,'square',.05,900)}
 else if(name==='pet-flap'){[0,.1,.2,.3].forEach(t=>noise(t,.07,1500,600,.12))}
 else if(name==='pet-spring'){note(200,0,.35,'sine',.14,900)}
 else if(name==='pet-thud'){noise(0,.12,500,150,.3);note(90,0,.12,'sine',.18,50)}
 else if(name==='pet-tick'){note(880,0,.06,'square',.05)}
 else if(name==='pet-wobble'){[0,.12,.24,.36].forEach((t,i)=>note(i%2?260:320,t,.1,'triangle',.08))}
 else if(name==='pet-step'){note(260,0,.06,'triangle',.1);noise(0,.05,1200,600,.08)}
 else if(name==='pet-shake'){[0,.08,.16,.24].forEach(t=>noise(t,.06,5000,2500,.08))}
 else if(name==='pet-whoosh'){noise(0,.4,500,2500,.12)}
 else if(name==='pet-slide'){noise(0,.9,3500,800,.15);note(700,0,.5,'sine',.06,300)}
 // Pixel the chameleon (ART-09): the tongue flicks out, a gulp, a rising sparkle while it changes colour
 else if(name==='pet-tongue'){note(260,0,.12,'sine',.16,1500);noise(0,.1,3000,1500,.08)}
 else if(name==='pet-gulp'){note(520,0,.16,'sine',.18,150);note(180,.14,.1,'sine',.12,110)}
 else if(name==='pet-colors'){[784,988,1175,1397,1568,1976].forEach((f,i)=>note(f,i*.16,.3,'sine',.06,f*1.06))}
 else if(name==='pet-hoot'){note(420,0,.28,'sine',.18,380);note(420,.4,.4,'sine',.18,360)}
 else if(name==='pet-buzz'){const o=actx.createOscillator(),g=actx.createGain(),l=actx.createOscillator(),lg=actx.createGain();o.type='sawtooth';o.frequency.value=220;l.frequency.value=9;lg.gain.value=30;l.connect(lg);lg.connect(o.frequency);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.06,t0+.05);g.gain.setValueAtTime(.06,t0+.9);g.gain.exponentialRampToValueAtTime(.001,t0+1.1);o.connect(g);g.connect(actx.destination);o.start(t0);l.start(t0);o.stop(t0+1.15);l.stop(t0+1.15)}
 else if(name==='pet-rocket'){noise(0,.7,200,3000,.3);note(150,0,.6,'sawtooth',.05,900);note(500,.9,.2,'sine',.12,250)}
 else if(name==='bigfanfare'){sfx('fanfare');[[784,1.2],[988,1.35],[1175,1.5],[1568,1.7]].forEach(([f,t])=>{note(f,t,.35,'square',.06);note(f,t,.4,'triangle',.1)});[784,988,1175,1568].forEach(f=>note(f,1.9,1.4,'triangle',.08))}
}catch(e){}}

