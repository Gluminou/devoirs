/* Backlog JEU-91 (25/12, rapport ChatGPT): in « Mon bestiaire », touching a beaten monster recalls one thing learned
   against it: « Avec Pluchon, tu as appris », then « Additions ». It gives the collection a meaning. What a monster taught =
   what its level brings new (its Test asks more of it): the maths exercises that open there, the Lecture sound of the
   level, the geography theme (and its new places), the themes that start there, else one question of that level with
   its answer. SON-32 (Glums 26/12, « c'est beaucoup trop »): Gribouille said the same sentence at every touch. The monster
   itself is shown instead, with the picture of what was learned, and the narrator says that alone (« Lire l'heure »),
   different for each monster (his choice, 26/12). */
// → [[icon, text], …], at most two
function learnedAt(cat,lang,L){try{if(bossClass(cat,lang,L))return []; // JEU-154: a grand boss teaches nothing new
 const two=a=>a.filter(x=>x&&x[1]).filter((x,i,l)=>l.findIndex(y=>y[1]===x[1])===i).slice(0,2);
 if(cat==='maths')return two(exList().filter(e=>newLv('maths',L).includes(firstLevel(e.type))).map(e=>[MICON[e.type]||'➕',e.title]));
 // « les sons f et j », but « révision » alone: it is no sound
 if(cat==='lecture'){const n=window.LECT&&LECT.stepName?LECT.stepName(lang,L):'';return two([['',n&&lang==='fr-FR'&&UIL==='fr'&&!/^(les|la|le|l’|l'|des|un|une|révision)(\s|$)/i.test(n)?'les sons '+n:n]])}
 if(cat==='geo'){const lv=geoLevels(),l=lv[L];if(!l||!GKIND[l.kind])return [];const [name,icon]=GKIND[l.kind],before=new Set(lv.slice(0,L).filter(x=>x.kind===l.kind).flatMap(x=>x.items));
  // the places the level adds; the drawn questions of geoq.js have no name (« main », « dessus »): their theme is enough
  const fresh=!before.size||GBANK(l.kind)?[]:[...new Set(l.items.filter(i=>!before.has(i)).map(i=>gname(i).n).filter(n=>n&&!/[-_]/.test(n)))].slice(0,2);
  return two([[icon,name+(fresh.length?(UIL==='zh'?'：':' : ')+fresh.join(UIL==='zh'?'、':UIL==='en'?' and ':' et '):'')]])}
 if(QCM_CATS.includes(cat)){const qs=sQs(cat,lang),first={};qs.forEach(q=>{if(!(q.th in first)||q.lvl<first[q.th])first[q.th]=q.lvl});
  return two(sThemes(cat,lang).filter(t=>!t.num&&first[t.id]===L).map(t=>[t.icon||'',t.title]))}
}catch(e){}return []}
// when the level brings no new theme (science, history...: every theme goes on at every level), one thing really asked
// at that level, with its answer: « Le petit de la vache s'appelle le veau. » Always the same one for the same monster.
// Orthographe asks a lot of « Écoute et complète » : the sentence once filled is shown, or the word alone, never the
// instruction, and in its own language. A question on the one that does not fit, or on a mute letter, teaches nothing out of its exercise.
function learnedFact(cat,lang,L){try{if(!QCM_CATS.includes(cat)||bossClass(cat,lang,L))return '';const own=cat==='orthographe',tx=x=>UIL==='fr'||own?x:tc(x),end=t=>/[.!?。！？]$/.test(t)?t:t+(UIL==='zh'&&!own?'。':'.'),up=t=>t.charAt(0).toUpperCase()+t.slice(1);
 const ok=sQs(cat,lang).filter(q=>q.lvl===L&&Array.isArray(q.ch)&&q.ch[q.a]&&/\p{L}|\d/u.test(String(q.ch[q.a][0]||''))&&!/[<{]/.test(q.q||'')),qs=own?ok.filter(q=>!/n'est pas|is not|isn't|lettre muette|silent letter/i.test(q.q)):ok;if(!qs.length)return '';
 const fact=q=>{const a=tx(String(q.ch[q.a][0]).trim()),t=tx(String(q.q).trim());
 if(own){const gap=/…|\.\.\./;if(gap.test(t)){const body=t.replace(/^[^:…]*:\s*/,'').replace(/^«\s*|\s*»\.?$/g,'');return up(end(body.replace(gap,a).trim()))}
  if(!/\?/.test(t)||/bien écrite?|correct|well written|spelled/i.test(t))return up(end(a))}
 if(/(…|\.\.\.)$/.test(t))return end(t.replace(/\s*(…|\.\.\.)$/,'')+' '+a);
 return t+' '+end(up(a))};
 // the first one that already has its clip: a question added or taken away never leaves a monster silent (CON-158)
 const l=qs.map((_,i)=>fact(qs[(L*7+3+i)%qs.length])),d=VOX_DIR[learnedVoice(cat,lang)];return l.find(t=>VOX&&VOX[d]&&VOX[d].has(voxKey(sayable(t))))||l[0]}catch(e){}return ''}
// what the narrator says: the titles or the fact, with no introduction. Never the device's voice: a text without a clip stays
// written (Mandarin, the classes after the CP). Lecture is silent: a list of letters (« fl, fr, bl ») is not said well.
// Orthographe has its titles in its own language.
const learnedVoice=(cat,lang)=>cat==='orthographe'&&lang?lang:UI_VOICE;
function learnedSay(cat,lang,L){if(cat==='lecture')return '';const w=learnedAt(cat,lang,L);return w.length?w.map(x=>x[1].replace(/…$/,'')+'.').join(' '):learnedFact(cat,lang,L)}
// JEU-154: the maths monster just before a grand boss teaches two levels (newLv): its titles are said level by level,
// each with the clip it already had, rather than one new sentence for the pair
function learnedSays(cat,lang,L){const lv=cat==='maths'&&typeof newLv==='function'?newLv('maths',L):[];if(lv.length<2)return [learnedSay(cat,lang,L)].filter(Boolean);
 return lv.map(l=>[...new Set(exList().filter(e=>firstLevel(e.type)===l).map(e=>e.title).filter(Boolean))].slice(0,2).map(t=>t.replace(/…$/,'')+'.').join(' ')).filter(Boolean)}
// every one of them, for the monsters of the CP: [voice, text] (tools/voix.mjs records them)
function learnedSayAll(){const out=[];['maths','geo','science','histoire','orthographe'].forEach(cat=>{if(!CATS[cat])return;(cat==='orthographe'?['fr-FR','en-GB']:[undefined]).forEach(lang=>{
  let R=CLASS_RANGES[cat];if(R&&!Array.isArray(R))R=R[lang];const r=(R||[]).find(x=>x[0]==='CP');if(!r)return;
  for(let L=r[1];L<=Math.min(r[2],levelsOf(cat,lang)-1);L++)learnedSays(cat,lang,L).forEach(t=>out.push([learnedVoice(cat,lang),t]))})});return out}
// the card at the bottom of the screen: the monster, « Avec Pluchon, tu as appris », and what it was. The
// page gets room under its last row, and the touched monster never stays hidden behind the card.
function learnedNote(cat,lang,L,cell){const old=$('ftip');if(old)old.remove();const name=monsterName(L,cat,lang),what=learnedAt(cat,lang,L),fact=what.length?'':learnedFact(cat,lang,L),l=fact?[['',fact]]:what;
 const tip=document.createElement('div');tip.className='ftip lnote';tip.id='ftip';tip.setAttribute('role','status');
 tip.innerHTML=`<span class="lnmon">${monsterSVG(L,cat,lang)}</span><div class="lntx"><small>${esc(l.length?tt('Avec {name}, tu as appris',{name}):tt('Contre {name}, tu as revu tout ce que tu savais déjà. Bravo !',{name}))}</small>${l.map(([i,t])=>`<b${fact?' class="lnfact"':''}>${i?`<span class="ic">${i}</span>`:''}<span>${esc(t.charAt(0).toUpperCase()+t.slice(1))}</span></b>`).join('')}</div><button class="btn main lnfight">${subPic('1f5e1')} ${tt('Combattre !')}</button><button class="ftipx" aria-label="${tt('Fermer')}">✕</button>`;
 document.body.appendChild(tip);icoify(tip);
 const room=h=>{view().style.paddingBottom=h?h+'px':''},off=()=>{if(tip.isConnected)hush();tip.remove();if(!$('ftip'))room(0);window.removeEventListener('hashchange',off)};
 tip.querySelector('.ftipx').onclick=off;window.addEventListener('hashchange',off);tip.querySelector('.lnfight').onclick=()=>{off();againFrom=location.hash==='#'+cat?'#'+cat:'#bestiaire/'+cat;go(againHash(cat,lang,L))};
 room(tip.offsetHeight+24);const over=cell.getBoundingClientRect().bottom+12-(innerHeight-tip.offsetHeight-12);if(over>0)window.scrollBy({top:over,behavior:'smooth'});
 const v=learnedVoice(cat,lang),says=learnedSays(cat,lang,L).filter(t=>voxHas(sayable(t),v));hush();
 says.reduce((p,t)=>p.then(ok=>ok!==false&&tip.isConnected?speak(t,v,.8):false),Promise.resolve(true))}
// the bubble of Gribouille, near the bottom of the screen; one at a time, gone with the page (also JEU-93); only on screens without a Gribouille of their own (DA: one per screen)
function gribNote(text,link,say){const old=$('ftip');if(old)old.remove();const tip=document.createElement('div');tip.className='ftip gnote';tip.id='ftip';
 tip.innerHTML=guideHTML(text,'cheer',say)+(link?`<div class="row gnlink"><button class="btn main" data-go="${esc(link.go)}">${esc(link.label)}</button></div>`:'')+`<button class="ftipx" aria-label="${tt('Fermer')}">✕</button>`;document.body.appendChild(tip);guideWire(tip);if(say)gSpeak(say);
 const off=()=>{tip.remove();window.removeEventListener('hashchange',off)};tip.querySelector('.ftipx').onclick=off;window.addEventListener('hashchange',off);
 const b=tip.querySelector('.gnlink [data-go]');if(b)b.onclick=()=>{off();go(b.dataset.go)}}
/* JEU-93 (25/12): a familiar just won, touched for the first time, gets one sentence of Gribouille on what it does, and a
   button to its page. What it really does today: it follows her everywhere, into her fights too, and plays when
   touched (it has no power in the fight: giving it one would be a game design choice). Said without its name (SON-28). */
function petNewMark(cat,i){const k=cat+':'+i,l=store.get('devoirs-local.petnew',null)||[];if(!l.includes(k))store.set('devoirs-local.petnew',[...l,k].slice(-6))}
function petNewTake(cat,i){const k=cat+':'+i,l=store.get('devoirs-local.petnew',null)||[];if(!l.includes(k))return false;store.set('devoirs-local.petnew',l.filter(x=>x!==k));return true}
function petNewSay(cat,i){const P=cat==='bonus'?PET_BONUS[i]:(PETS[cat]||[])[i];if(!P||!$)return;const n=P.short||P.name;
 gribNote(tt('{n} te suit partout, même dans tes combats contre les monstres. Touche-le quand tu veux pour le voir jouer !',{n}),{label:tt('Voir {n}',{n}),go:'#familiers'},G_SAY.petNew)}
// bestiaryScreen: every beaten monster of the page answers a touch
function learnedWire(cat){view().querySelectorAll('.mgrid .ms.got[data-l],.mstrip .ms.got[data-l]').forEach(m=>{m.setAttribute('role','button');m.tabIndex=0;
 const open=()=>{const L=+m.dataset.l,lang=m.dataset.lang||undefined;sfx('pop');m.classList.remove('mtap');void m.offsetWidth;m.classList.add('mtap');
  learnedNote(cat,lang,L,m);track('bestiaire_appris',{c:cat,l:lang||'',n:L})};
 m.onclick=open;m.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}})}
