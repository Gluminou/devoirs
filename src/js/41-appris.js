/* Backlog JEU-91 (25/12, rapport ChatGPT): in « Mon bestiaire », touching a beaten monster recalls one thing learned
   against it: « Avec Pluchon, tu as appris : les dizaines. » It gives the collection a meaning. What a monster taught =
   what its level brings new (its Test asks more of it): the maths exercises that open there, the Lecture sound of the
   level, the geography theme (and its new places), the themes that start there, else one question of that level with
   its answer. Since SON-28 Gribouille says a sentence without the name nor the thing learned (they are written). */
function learnedAt(cat,lang,L){try{if(bossClass(cat,lang,L))return ''; // JEU-154: a grand boss teaches nothing new
 const join=a=>[...new Set(a.filter(Boolean))].slice(0,2).join(UIL==='zh'?'、':UIL==='en'?' and ':' et ');
 if(cat==='maths')return join(exList().filter(e=>newLv('maths',L).includes(firstLevel(e.type))).map(e=>e.title));
 if(cat==='lecture'){const n=window.LECT&&LECT.stepName?LECT.stepName(lang,L):'';return n&&lang==='fr-FR'&&UIL==='fr'&&!/^(les|la|le|l’|l'|des|un|une)\s/i.test(n)?'les sons '+n:n}
 if(cat==='geo'){const lv=geoLevels(),l=lv[L];if(!l||!GKIND[l.kind])return '';const before=new Set(lv.slice(0,L).filter(x=>x.kind===l.kind).flatMap(x=>x.items));
  if(!before.size)return GKIND[l.kind][0];const fresh=l.items.filter(i=>!before.has(i)).map(i=>gname(i).n).filter(n=>n&&!/[-_]/.test(n));
  return fresh.length?GKIND[l.kind][0]+(UIL==='zh'?'：':' : ')+join(fresh):GKIND[l.kind][0]}
 if(QCM_CATS.includes(cat)){const qs=sQs(cat,lang),first={};qs.forEach(q=>{if(!(q.th in first)||q.lvl<first[q.th])first[q.th]=q.lvl});
  return join(sThemes(cat,lang).filter(t=>!t.num&&first[t.id]===L).map(t=>t.title))}
}catch(e){}return ''}
// when the level brings no new theme (science, history...: every theme goes on at every level), one thing really asked
// at that level, with its answer: « Le petit de la vache s'appelle le veau. » Always the same one for the same monster.
function learnedFact(cat,lang,L){try{if(!QCM_CATS.includes(cat)||bossClass(cat,lang,L))return '';
 const qs=sQs(cat,lang).filter(q=>q.lvl===L&&Array.isArray(q.ch)&&q.ch[q.a]&&String(q.ch[q.a][0]||'').trim()&&!/[<{]/.test(q.q||''));if(!qs.length)return '';
 const q=qs[(L*7+3)%qs.length],tx=x=>UIL==='fr'?x:tc(x),a=tx(String(q.ch[q.a][0]).trim()),t=tx(String(q.q).trim());
 if(/(…|\.\.\.)$/.test(t))return t.replace(/\s*(…|\.\.\.)$/,'')+' '+a+(UIL==='zh'?'。':'.');
 return t+' '+a.charAt(0).toUpperCase()+a.slice(1)+(/[.!?。！？]$/.test(a)?'':UIL==='zh'?'。':'.')}catch(e){}return ''}
function learnedText(cat,lang,L){const name=monsterName(L,cat,lang),what=learnedAt(cat,lang,L);if(what)return tt('Avec {name}, tu as appris : {what}.',{name,what});
 const fact=learnedFact(cat,lang,L);return fact?tt('{name} t’a appris ça : {fact}',{name,fact}):tt('Contre {name}, tu as revu tout ce que tu savais déjà. Bravo !',{name})}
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
function learnedWire(cat){view().querySelectorAll('.mgrid .ms.got[data-l]').forEach(m=>{m.setAttribute('role','button');m.tabIndex=0;
 const open=()=>{const L=+m.dataset.l,lang=m.dataset.lang||undefined;sfx('pop');m.classList.remove('mtap');void m.offsetWidth;m.classList.add('mtap');
  gribNote(learnedText(cat,lang,L),null,learnedAt(cat,lang,L)||learnedFact(cat,lang,L)?G_SAY.learned:G_SAY.learnedAll);track('bestiaire_appris',{c:cat,l:lang||'',n:L})};
 m.onclick=open;m.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}})}
