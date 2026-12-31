/* ---------- TEC-62: the reserve for playing without network ---------- */
/* Glums, 31 December 2026, an iPad without network: the device's voice in the exercises (« très préoccupant ») and « ? » in place
   of the drawings of geography. sw.js kept only what had already been met. With network, the page now asks ahead for the
   voices and drawings of the class, listed in hors-ligne.json (tools/hors-ligne.mjs, made at each release), and sw.js keeps
   them. First the levels around the child's own in each subject, then the drawings and Gribouille, then the rest of the class.
   A phone (often on a paid connection, which Safari does not tell) takes the first part only, until a parent asks for all:
   Espace parents > Réglages > « Jouer sans réseau », which also says how far it is. Nothing is fetched twice. */
const HL_K='devoirs-local.horsligne';
let hlRun=null,hlHave=0,hlAll=0,hlAgain=0;
const hlPhone=()=>trkDevice()==='telephone'&&localStorage.getItem(HL_K)!=='tout';
// the files to keep, in the order they are fetched: [address, 0 near | 1 drawings, Gribouille | 2 the rest]
function hlFiles(j){const out=[],V=(j.voix||{})[UIL]||(j.voix||{}).fr||{},id=encodeURIComponent(VOX.id);
 for(const k in V){const [c,l]=k.split('.');if(l?!catLangs(c).includes(l):UIL==='zh')continue;
  const L=c==='*'?0:level(c,l||undefined);
  for(const [n,d,keys] of V[k]){const near=c==='*'||n>=L-1&&n<=L+2;keys.split(' ').forEach(x=>out.push([`voix/${d}/${x}.mp3?v=${voxV(d+'/'+x)}`,near?0:2]))}}
 (j.art||'').split(' ').forEach(f=>f&&out.push(['art/'+f,/^(lw|lieux)\//.test(f)?0:1]));
 const g=(j.grib||{})[UIL];if(g&&VOX[g])VOX[g].forEach(x=>out.push([`voix/${g}/${x}.mp3?v=${id}${GVOX_V}`,1]));
 return out.sort((a,b)=>a[1]-b[1])}
const hlPath=u=>new URL(u,location.href).pathname;
async function hlStored(){const s=new Set();for(const n of await caches.keys())if(/^mm-/.test(n))for(const r of await(await caches.open(n)).keys())s.add(new URL(r.url).pathname);return s}
async function hlWork(){if(VOX_WAIT)await VOX_WAIT;if(!VOX||typeof C==='undefined'||!C)return;
 const r=await fetch('hors-ligne.json');if(!r.ok)return;
 const all=hlFiles(await r.json()).filter(x=>!hlPhone()||x[1]===0),have=await hlStored(),todo=all.filter(x=>!have.has(hlPath(x[0])));hlAll=all.length;hlHave=hlAll-todo.length;hlShow();
 // a clip changed under the same name (VOX_REDO) counts as kept: asked again, sw.js fetches it only if its copy is the old one
 if(navigator.onLine!==false)for(const [u] of all)if(/-r\d+$/.test(u)&&!todo.some(x=>x[0]===u))await fetch(u).then(x=>x.blob()).catch(()=>{});
 if(!todo.length||navigator.onLine===false)return;let miss=0;
 // three at a time, and none while the app is aside or once the network is gone
 await Promise.all([0,1,2].map(async()=>{while(todo.length&&miss<6&&navigator.onLine!==false&&!document.hidden){const [u]=todo.shift();
  try{const x=await fetch(u);if(!x.ok)throw 0;await x.blob();hlHave++;miss=0}catch(e){miss++}if(hlHave%20===0)hlShow()}}));
 // what is really kept (the device may refuse for want of room)
 const now=await hlStored();hlHave=all.filter(x=>now.has(hlPath(x[0]))).length;hlShow();
 if(hlHave<hlAll&&!document.hidden&&navigator.onLine!==false&&hlAgain++<5)setTimeout(hlGo,60000*hlAgain)}
function hlGo(){if(hlRun||!window.caches||!(navigator.serviceWorker&&navigator.serviceWorker.controller))return;
 hlRun=hlWork().catch(()=>{}).then(()=>{hlRun=null})}
const hlText=()=>hlAll&&hlHave>=hlAll?(hlPhone()?tt('Télécharger'):tt('Prêt')):hlAll?Math.min(99,Math.floor(100*hlHave/hlAll))+' %':hlPhone()?tt('Télécharger'):'…';
function hlShow(){const x=$('hlst');if(x)x.textContent=hlText()}
const hlRow=()=>window.caches&&'serviceWorker' in navigator?`<button class="epr" id="hlrow"><span class="ic">✈️</span><b>${tt('Jouer sans réseau')}</b><span id="hlst">${hlText()}</span></button>`:'';
function hlWire(){const b=$('hlrow');if(!b)return;hlGo();b.onclick=()=>{localStorage.setItem(HL_K,'tout');hlAgain=0;hlAll=0;const go=()=>{hlGo();hlShow()};hlRun?hlRun.then(go):go()}}
addEventListener('load',()=>setTimeout(hlGo,6000));
addEventListener('online',()=>{hlAgain=0;setTimeout(hlGo,2000)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(hlGo,3000)});
// iOS keeps the files of an app of the home screen; asking for it costs nothing there (no question to the user)
if(navigator.standalone&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
// A drawing that cannot come (no network, never met) leaves its place empty instead of the « ? » of Safari, and comes with the network.
addEventListener('error',e=>{const x=e.target;if(x&&x.tagName&&/^(img|image)$/i.test(x.tagName)&&!x.getAttribute('onerror'))x.classList.add('imgout')},true);
addEventListener('load',e=>{const x=e.target;if(x&&x.classList&&x.classList.contains('imgout'))x.classList.remove('imgout')},true);
addEventListener('online',()=>document.querySelectorAll('.imgout').forEach(x=>{const a=x.hasAttribute('src')?'src':'href',v=x.getAttribute(a);if(v)x.setAttribute(a,v)}));
