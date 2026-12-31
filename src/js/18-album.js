/* ---------- Mon album: the sticker book ---------- */
// Stickers: the 10 of each category won in the ladder (S, drawings in stickers.js) and, as a bonus, every monster she beat.
// Keys: 's:<cat>:<j>', 'm:<cat>:<L>', 'm:dictee:<lang>:<L>'. The book: devoirs.album, see albumGet below;
// pages: one per category with its decor, then blank pages. x, y: centre in % of the page; s: width in % of the page; r: degrees.
const STKS=()=>window.STK||{};
// (gotLevels: the monsters really beaten. One skipped by the first fight is not in her album until she beats it, JEU-139)
function myStickers(){const l=[];Object.keys(CATS).filter(hasGear).forEach(c=>{if(STKS()[c])gearState(c).stickers.forEach(j=>l.push('s:'+c+':'+j))});
 // 4.122 (Glums, backlog JEU-39): a monster only once in the list. The Lecture monsters are the same in every language
 // (same drawing, same name): one beaten in two languages is listed once, under the first language it was beaten in.
 // The dictation ones stay one per language: each language has its own family, with its own names and colour.
 // A sticker already stuck in the book keeps its key and its drawing, whatever this list says.
 Object.keys(CATS).filter(isShown).forEach(c=>{if(langCat(c)){const seen=new Set();
  // CON-73: Orthographe keeps the keys it had: its own monsters in French, those of the dictation in the other languages
  // (and the ones she had beaten in the French dictation)
  if(c==='orthographe'){gotLevels('dictee','fr-FR').forEach(L=>l.push(`m:dictee:fr-FR:${L}`));[...new Set([...gotLevels(c),...gotLevels(c,'fr-FR')])].sort((a,b)=>a-b).forEach(L=>l.push(`m:${c}:${L}`));['en-GB','zh-CN'].forEach(g=>gotLevels(c,g).forEach(L=>l.push(`m:dictee:${g}:${L}`)));return}
  catLangs(c).forEach(g=>gotLevels(c,g).forEach(L=>{if(seen.has(L))return;seen.add(L);l.push(`m:${c}:${g}:${L}`)}))}else [...new Set(progsOf(c).flatMap(p=>gotLevels(c,p||undefined)))].sort((a,b)=>a-b).forEach(L=>l.push(`m:${c}:${L}`)) /* LOC-19: beaten in any curriculum */});return l}
function stickerArt(k){const p=String(k).split(':');
 if(p[0]==='s'){const e=(STKS()[p[1]]||[])[+p[2]],nl=newLook()&&NL.sticker&&NL.sticker(p[1],+p[2]);return nl?`<svg viewBox="0 0 64 64" aria-hidden="true">${nl}</svg>`:e?`<svg viewBox="0 0 64 64" aria-hidden="true">${e[1]}</svg>`:''}
 if(p[0]==='m')return p.length>3?monsterSVG(+p[3],p[1],p[2]):monsterSVG(+p[2],p[1]);return ''}
const stickerName=k=>{const p=String(k).split(':');if(p[0]==='s'){const e=(STKS()[p[1]]||[])[+p[2]];return e?tc(e[0]):''}return p.length>3?monsterName(+p[3],p[1],p[2]):monsterName(+p[2],p[1])};
const stickerPicture=(cat,j)=>`<span class="stk">${stickerArt('s:'+cat+':'+j)}</span>`;
// Décors (D in the ladder, 3 per category, drawn in decors.js): she starts with the white page only.
const DECS=()=>window.DECOR||{};
const decorSVG=id=>{if(!id)return window.DECOR_BLANK||'';const [c,j]=id.split(':');const d=(DECS()[c]||[])[+j];return d?d[1]:(window.DECOR_BLANK||'')};
// the décors move slowly (4.23); the small pictures in the list stay still, only the page and the reveal move
const decorStillSVG=id=>window.decorStill?window.decorStill(decorSVG(id)):decorSVG(id);
const decorBg=(id,still)=>(newLook()&&NL.decor(id,still))||svgUrl(still?decorStillSVG(id):decorSVG(id));
const decorName=id=>{if(!id)return tt('la page blanche');const [c,j]=id.split(':');const d=(DECS()[c]||[])[+j];return d?tc(d[0]):tt('un décor')};
const myDecors=()=>Object.keys(CATS).filter(hasGear).flatMap(c=>gearState(c).decors.map(j=>c+':'+j));
// devoirs.album (synced) since 4.5: {v:2,pages:[{bg:'' or 'cat:j', s:[{k,x,y,s,r}]}]}, 1 to 8 free pages.
// The 4.1 book (one page per category + blank pages) is kept: every page that held stickers becomes a white page.
const ALBUM_MAX=8;
// 4.63 (Glums): the app slowed down with many stickers on one page, and the smallest were tiny. A page holds at most
// ALBUM_STK stickers (a fuller page keeps what it has, nothing is taken off, it just takes no more), and a sticker is
// ALBUM_SMIN to ALBUM_SMAX % of the page's width (smaller ones are brought up to the minimum when the book is read).
// 4.74 (Glums: 12 % was too big a minimum, « la limite vraiment c'est de toujours pouvoir sélectionner les stickers et
// les bouger »): the drawing can go down to 5 %, and every sticker on the page catches a touch on at least 48 px
// around its centre (.pst::before), whatever the size of its drawing and of the screen.
// 4.100 (Glums, backlog JEU-08): 35 stickers a page (20 before).
const ALBUM_STK=35,ALBUM_SMIN=5,ALBUM_SMAX=48;
const albSize=v=>Math.max(ALBUM_SMIN,Math.min(ALBUM_SMAX,+v||18));
function albumGet(){const a=store.get('devoirs.album',null)||{};
 if(a.v===2&&Array.isArray(a.pages)&&a.pages.length)return{v:2,pages:a.pages.slice(0,ALBUM_MAX).map(p=>({bg:typeof p.bg==='string'?p.bg:'',s:Array.isArray(p.s)?p.s.map(it=>Object.assign({},it,{s:albSize(it.s)})):[]}))};
 const old=a.p&&typeof a.p==='object'?a.p:{},pages=Object.keys(old).filter(k=>Array.isArray(old[k])&&old[k].length).map(k=>({bg:'',s:old[k]}));
 return{v:2,pages:pages.length?pages.slice(0,ALBUM_MAX):[{bg:'',s:[]}]}}
// JEU-163 (Glums 28/12, « les boutons en bas de page ne sont plus visibles »; he chose « à droite de la page »): on a wide
// screen the four buttons of a sticker stand on the right of the page, so a theme's ground never covers them. The list has
// three tabs, stickers first; « Supprimer la page » is at the end of the décors. Checked by tools/check-album.mjs.
let albTab='';
function albumScreen(pageId){header(tt('Mon album'),'#');if(!pageId)albTab='';let A=albumGet(),pi=Math.max(0,Math.min(A.pages.length-1,(+pageId||1)-1)),sel=-1;
 const mine=myStickers(),themed=mine.filter(k=>k[0]==='s'),mons=mine.filter(k=>k[0]==='m'),canWin=c=>hasGear(c)&&gearNext(c),toWin=k=>Object.keys(CATS).filter(canWin).reduce((t,c)=>{const g=gearState(c)[k==='S'?'stickers':'decors'];return t+ladderOf(c).filter((e,i)=>e[0]===k&&!g.includes(+e.slice(1))&&!rowSoon(c,i+1)).length},0),left=toWin('S');
 const decs=myDecors(),decLeft=toWin('D');
 const page=()=>A.pages[pi];
 const items=()=>page().s;
 const save=()=>store.set('devoirs.album',A);
 const tray=l=>`<div class="tray">${l.map(k=>`<button class="tst" data-k="${k}" aria-label="${esc(stickerName(k))}"><span class="stk">${stickerArt(k)}</span></button>`).join('')}</div>`;
 const decPic=()=>`${decorBg(page().bg||decs[0]||'',1)} center/cover`;
 const kinds=[['s',tt('Stickers'),themed.length?`<span class="stk">${stickerArt(themed[0])}</span>`:`<span class="stk soon"><span class="soonp">${stickerArt('s:'+(Object.keys(CATS).find(c=>STKS()[c])||'maths')+':0')}</span></span>`],...(mons.length?[['m',tt('Monstres'),`<span class="stk">${stickerArt(mons[0])}</span>`]]:[]),['d',tt('Décor'),`<span class="kdec" id="kdec" style="background:${decPic()}"></span>`]];
 if(!kinds.some(k=>k[0]===albTab))albTab=themed.length||!mons.length?'s':'m';
 view().innerHTML=`<div class="alb"><div class="albtop"><div class="albtabs" role="tablist">${A.pages.map((p,i)=>`<button class="albtab" role="tab" data-p="${i+1}" aria-selected="${i===pi}" aria-label="${tt('Page {n}',{n:i+1})}">${ico('page')}${i===pi?tt('Page {n}',{n:i+1}):i+1}</button>`).join('')}${A.pages.length<ALBUM_MAX?`<button class="albtab add" id="addpage" aria-label="${tt('Ajouter une page')}">${ico('addpage')}${tt('Nouvelle page')}</button>`:''}</div>
  <div class="albpage" id="albpage"></div>
  <div class="albtools" id="albtools"><button class="btn" data-t="big">${ico('grow')}<span>${tt('Plus grand')}</span></button><button class="btn" data-t="small">${ico('shrink')}<span>${tt('Plus petit')}</span></button><button class="btn" data-t="turn">${ico('rotate')}<span>${tt('Tourner')}</span></button><button class="btn" data-t="del">${ico('peeloff')}<span>${tt('Enlever')}</span></button></div></div>
  <div class="alblist"><div class="albkinds" id="albkinds">${kinds.map(([k,t,pic])=>`<button class="albkind" data-kind="${k}" aria-pressed="${k===albTab}">${pic}<b>${t}</b></button>`).join('')}</div>
  <p class="note albfull" id="albfull" hidden>${tt('Ta page est pleine : {n} stickers !',{n:ALBUM_STK})} ${A.pages.length<ALBUM_MAX?tt("Ajoute une nouvelle page pour en coller d'autres."):tt('Enlève un sticker pour en coller un autre.')}</p>
  <div class="albbox" data-box="s">${themed.length?tray(themed):`<p class="note">${tt('Bats des monstres pour gagner tes premiers stickers !')}</p>`}
  ${left>0?`<p class="note">${pl(left,tt('Encore {n} sticker à gagner en battant des monstres.',{n:left}),tt('Encore {n} stickers à gagner en battant des monstres.',{n:left}))}</p>`:''}</div>
  ${mons.length?`<div class="albbox" data-box="m">${tray(mons)}</div>`:''}
  <div class="albbox" data-box="d"><div class="decs">${['',...decs].map(id=>`<button class="dec" data-bg="${id}" aria-pressed="${page().bg===id}" aria-label="${esc(cap(decorName(id)))}"><span class="dimg" style="background:${decorBg(id,1)} center/cover"></span><small>${esc(cap(decorName(id)))}</small></button>`).join('')}</div>
  ${decLeft>0?`<p class="note">${pl(decLeft,tt('Encore {n} décor à gagner en battant des monstres.',{n:decLeft}),tt('Encore {n} décors à gagner en battant des monstres.',{n:decLeft}))}</p>`:''}
  ${A.pages.length>1?`<div class="delrow"><button class="btn del" id="delpage">${ico('peeloff')}<span>${tt('Supprimer la page {n}',{n:pi+1})}</span></button></div>`:''}</div></div></div>`;
 const showTab=()=>{view().querySelectorAll('[data-box]').forEach(b=>b.hidden=b.dataset.box!==albTab);view().querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===albTab))};
 view().querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{albTab=b.dataset.kind;showTab();const l=view().querySelector('.alblist');if(l)l.scrollTop=0});showTab();
 const P=$('albpage');
 let bgOn=null;
 const draw=()=>{if(bgOn!==page().bg){bgOn=page().bg;P.style.background=`${decorBg(page().bg)} center/cover`}
  P.innerHTML=items().map((it,i)=>`<div class="pst${i===sel?' on':''}" data-i="${i}" style="left:${it.x}%;top:${it.y}%;width:${it.s}%;transform:translate(-50%,-50%) rotate(${it.r||0}deg)"><span class="stk">${stickerArt(it.k)}</span></div>`).join('')+(items().length?'':`<p class="albhint">${tt('Touche un sticker en dessous pour le coller ici, ou fais-le glisser.')}</p>`);
  $('albtools').classList.toggle('off',sel<0);
  const it=items()[sel];view().querySelectorAll('[data-t="big"],[data-t="small"]').forEach(b=>b.disabled=!!it&&(b.dataset.t==='big'?it.s>=ALBUM_SMAX:it.s<=ALBUM_SMIN));
  const fn=$('albfull');if(fn)fn.hidden=!full();view().querySelectorAll('.tray').forEach(t=>t.classList.toggle('full',full()));
  P.querySelectorAll('.pst').forEach(el=>el.addEventListener('pointerdown',e=>grab(e,+el.dataset.i)))};
 // move a sticker already on the page; it comes to the front
 function grab(e,i){e.preventDefault();e.stopPropagation();const l=items(),it=l.splice(i,1)[0];l.push(it);sel=l.length-1;draw();
  const el=P.querySelector(`.pst[data-i="${sel}"]`),r=P.getBoundingClientRect(),x0=e.clientX,y0=e.clientY,ix=it.x,iy=it.y;let moved=false;
  const mv=ev=>{const dx=(ev.clientX-x0)/r.width*100,dy=(ev.clientY-y0)/r.height*100;if(Math.abs(dx)+Math.abs(dy)>.8)moved=true;it.x=Math.max(0,Math.min(100,ix+dx));it.y=Math.max(0,Math.min(100,iy+dy));el.style.left=it.x+'%';el.style.top=it.y+'%'};
  const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);if(moved)save()};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)}
 const full=()=>items().length>=ALBUM_STK;
 const fullNote=()=>{const n=$('albfull');if(n){n.hidden=false;n.classList.remove('shake');void n.offsetWidth;n.classList.add('shake')}sfx('swish');
  // also said on the page itself, which stays on screen while the trays scroll
  const P=$('albpage');if(P){P.querySelectorAll('.albmsg').forEach(e=>e.remove());const m=document.createElement('p');m.className='albhint albmsg';m.textContent=tt('Page pleine !')+' '+(A.pages.length<ALBUM_MAX?tt('Ajoute une nouvelle page.'):tt('Enlève un sticker.'));P.appendChild(m);setTimeout(()=>m.remove(),2700)}};
 const place=(k,x,y)=>{if(full()){fullNote();return}items().push({k,x:Math.round(x*10)/10,y:Math.round(y*10)/10,s:k[0]==='m'?20:18,r:0});sel=items().length-1;save();sfx('pop');draw()};
 // a sticker from the tray: a tap puts it in the middle, a drag puts it where it is dropped
 view().querySelectorAll('.tst').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();const k=b.dataset.k,x0=e.clientX,y0=e.clientY;let ghost=null;
  const mv=ev=>{if(!ghost&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>8){ghost=document.createElement('div');ghost.className='ghost';ghost.innerHTML=`<span class="stk">${stickerArt(k)}</span>`;document.body.appendChild(ghost)}
   if(ghost){ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px'}};
  const up=ev=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);
   if(ev.type==='pointercancel'){if(ghost)ghost.remove();return}
   if(ghost){ghost.remove();const r=P.getBoundingClientRect();if(ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom)place(k,(ev.clientX-r.left)/r.width*100,(ev.clientY-r.top)/r.height*100)}
   else place(k,40+Math.random()*20,40+Math.random()*20)};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)}));
 P.addEventListener('pointerdown',e=>{if(e.target===P||e.target.classList.contains('albhint')){sel=-1;draw()}});
 view().querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const it=items()[sel];if(!it)return;const t=b.dataset.t;
  if(t==='big')it.s=Math.min(ALBUM_SMAX,Math.round(it.s*1.25*10)/10);else if(t==='small')it.s=Math.max(ALBUM_SMIN,Math.round(it.s/1.25*10)/10);else if(t==='turn')it.r=((it.r||0)+30)%360;
  else{items().splice(sel,1);sel=-1;sfx('swish')}save();draw()});
 view().querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>go('#album/'+b.dataset.p));
 // delete the page shown (never the last one). Its stickers stay in her trays. A page with stickers asks a second tap.
 if($('delpage')){let armed=0;$('delpage').onclick=()=>{const b=$('delpage');if(page().s.length&&Date.now()-armed>4000){armed=Date.now();b.classList.add('sure');b.querySelector('span').textContent=tt('Touche encore pour supprimer');sfx('swish');setTimeout(()=>{if(b.isConnected&&Date.now()-armed>=4000){b.classList.remove('sure');b.querySelector('span').textContent=tt('Supprimer la page {n}',{n:pi+1})}},4100);return}
  if(A.pages.length<=1)return;A.pages.splice(pi,1);save();sfx('swish');go('#album/'+Math.min(pi+1,A.pages.length))}}
 if($('addpage'))$('addpage').onclick=()=>{if(A.pages.length>=ALBUM_MAX)return;A.pages.push({bg:'',s:[]});save();go('#album/'+A.pages.length)};
 view().querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{page().bg=b.dataset.bg;save();sfx('swish');view().querySelectorAll('[data-bg]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('kdec').style.background=decPic();draw()});
 draw()}

