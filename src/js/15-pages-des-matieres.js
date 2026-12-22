/* ---------- progress: statistics per category ---------- */
// Little bars, one per day she practised (the last 12): height = share of right answers.
function spark(hist){const h=(hist||[]).filter(x=>x.t).slice(-12);if(!h.length)return '';
 const o=(12-h.length)*10;return `<svg class="spark" viewBox="0 0 120 30" aria-hidden="true">${h.map((x,j)=>{const r=x.ok/x.t,hh=Math.max(3,Math.round(r*28));
  return `<rect x="${o+j*10+1}" y="${30-hh}" width="8" height="${hh}" rx="2" class="${r>=.8?'g':r>=.5?'m':'b'}"><title>${x.id} : ${x.ok} sur ${x.t}</title></rect>`}).join('')}</svg>`}
function trend(s){const l=s.last||'';if(l.length<10)return '';const h=Math.floor(l.length/2),a=rate(l.slice(0,h)),b=rate(l.slice(h)),d=b-a;
 return d>=.15?'<span class="tr up" title="en progrès">↗</span>':d<=-.15?'<span class="tr down" title="en baisse">↘</span>':'<span class="tr" title="stable">→</span>'}
function statRow(icon,title,sub,s){const r=rate(s.last);
 return `<div class="srow"><span class="ic">${icon}</span><span class="tx"><b>${esc(title)}</b><small>${sub}</small></span>
  <span class="sv"><span class="pc ${r==null?'':r>=.8?'g':r>=.5?'m':'b'}">${r==null?'–':pct(r)}</span>${trend(s)}<small>${s.t} réponse${s.t>1?'s':''}</small></span>${spark(s.hist)}</div>`}
/* ---------- the child's pages: a category, its exercises, its tests ---------- */
// A category page: her character large in the middle, dressed for the category, the monsters beaten and the
// ones still waiting in the shadows, then two big buttons: Exercice (practice) and Test (the fight).
// each strip opens on the next monster to beat
// 4.40 padlocks over what is still to win (Glums): closed = not yet, open = her next victory brings it. Temporary drawing in
// the app's style (plum outline, flat fills); the final art is queued at the end of the art overhaul.
function lockSVG(open){if(newLook())return `<svg viewBox="0 0 40 46" aria-hidden="true"><image href="${NL.ui(open?'lock-open':'lock-closed')}" x="0" y="0" width="40" height="46" preserveAspectRatio="xMidYMax meet"/></svg>`;
 const O='#2B1E3F';return `<svg viewBox="0 0 40 46" aria-hidden="true">${open
 ?`<path d="M28 23V12a8 8 0 0 0-16 0V9" transform="rotate(-24 28 23) translate(0 -3)" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M28 23V12a8 8 0 0 0-16 0V9" transform="rotate(-24 28 23) translate(0 -3)" fill="none" stroke="#C9CFDD" stroke-width="3" stroke-linecap="round"/>`
 :`<path d="M12 23V14a8 8 0 0 1 16 0V23" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M12 23V14a8 8 0 0 1 16 0V23" fill="none" stroke="#A9B1C6" stroke-width="3" stroke-linecap="round"/>`}
 <rect x="5" y="20" width="30" height="23" rx="6" fill="${open?'#FFC93C':'#8A93AE'}" stroke="${O}" stroke-width="2.6"/><path d="M9 25.5h14" stroke="${open?'#FFE9A6':'#B9C0D3'}" stroke-width="2.6" stroke-linecap="round"/>
 <circle cx="20" cy="30.5" r="3.4" fill="${O}"/><path d="M20 31v6" stroke="${O}" stroke-width="3" stroke-linecap="round"/></svg>`}
const lockBadge=open=>`<span class="lk${open?' open':''}">${lockSVG(open)}</span>`;
function stripsToNext(){document.querySelectorAll('.mstrip').forEach(s=>{if(s._done)return;s._done=1;const n=s.querySelector('.ms.next');if(n)s.scrollLeft=Math.max(0,n.offsetLeft-s.clientWidth/2+n.offsetWidth/2)})}
function monstersStrip(cat,opt){opt=opt||{};const lang=opt.lang;
 // dictation: one row per language, each with its own monsters
 if(langCat(cat)&&!lang)return catLangs(cat).map(l=>{const n=level(cat,l);return `<p class="mlang">${langRow(cat,l)} · ${n>1?tt('{n} battus',{n}):tt('{n} battu',{n})}</p>${monstersStrip(cat,{...opt,lang:l})}`}).join('');
 // JEU-60: the strip ends with the last monster of her class (no shadow of a monster that will not come yet)
 const v=lang?level(cat,lang):wins(cat),top=stopTop(cat,lang),n=Math.max(isFinite(top)?Math.min(monTotal(cat),top+1):monTotal(cat),v);setTimeout(stripsToNext,0);
 return `<div class="mstrip${opt.small?' small':''}">${Array.from({length:n},(_,L)=>L<v
  ?`<div class="ms got"><span>${monsterSVG(L,cat,lang)}</span><small>${esc(monsterName(L,cat,lang))}</small></div>`
  :monsterBox(L,v,cat,lang,opt.go)).join('')}</div>`}
// a monster still to beat: its shadow with a padlock, open for the next one (a tap goes to the fight when go is set)
const monsterBox=(L,v,cat,lang,go)=>L===v&&go?`<button class="ms next" data-go="#${cat}/test${lang?'/'+lang:''}" aria-label="${tt('Combattre ce monstre')}"><span class="shadow">${monsterSVG(L,cat,lang)}${lockBadge(1)}</span><small>???</small></button>`
  :`<div class="ms${L===v?' next':''}"><span class="shadow">${monsterSVG(L,cat,lang)}${lockBadge(L===v)}</span><small>???</small></div>`;
const FUN={dictee:[tt("Écoute bien et écris le nombre en lettres !"),tt("Combats les monstres des nombres")],maths:[tt("Entraîne-toi sur tes tours de magie"),tt("Lance tes sorts contre les monstres")],
 geo:[tt("Explore les continents, les pays et les drapeaux"),tt("Pars à l'aventure contre les monstres")],
 lecture:[tt("Lis des mots et des phrases, comme dans les contes"),tt("Affronte les monstres des contes")],science:[tt("Découvre le monde comme une vraie savante"),tt("Fais tes expériences contre les monstres")],
 histoire:[tt("Remonte le temps, des cavernes aux châteaux forts"),tt("Affronte les monstres du passé")],
 orthographe:[tt("Écris les mots sans faute, comme une vraie écrivaine"),tt("Affronte les monstres des fautes")],
 grammaire:[tt("Mène l'enquête sur les mots, comme une vraie détective"),tt("Affronte les monstres de la grammaire")]};
// JEU-30 (Glums 22/12): Exercice and Test right under the character, the monsters below them
function catHome(cat){header(CATS[cat].name,'#');if(!langCat(cat)&&placeNeeded(cat))return trialIntro(cat,'');const v=wins(cat);
 const L=langCat(cat)?null:level(cat),nextM=L==null?'':classDone(cat)?'🎓 '+tt('{classe} terminé',{classe:CLASS_NAME(gradeNow())}):tt('Niveau {L} : {name}',{L,name:esc(monsterName(L,cat))}); // JEU-60
 view().innerHTML=`<div class="cathero"><div class="mascot m-wave">${avatarSVG(cat)}</div>
   <p class="catline">${v?(v>1?tt('Bravo ! Tu as battu {v} monstres.',{v}):tt('Bravo ! Tu as battu 1 monstre.')):fm(tt('Tu es {hero}. Prête pour ton premier monstre ?',{hero:esc(heroOf(cat))}),tt('Tu es {hero}. Prêt pour ton premier monstre ?',{hero:esc(heroOf(cat))}))}</p></div>
  <div class="subs"><button class="sub" data-go="#${cat}/exercice"><span class="ic">🏋️</span><span class="tx"><b>${tt('Exercice')}</b><small>${FUN[cat][0]}</small></span></button>
   <button class="sub test" data-go="#${cat}/test"><span class="ic">⚔️</span><span class="tx"><b>${tt('Test')}</b><small>${!langCat(cat)&&runGet(cat)?'⚔️ '+tt("Ton combat t'attend !"):FUN[cat][1]+(nextM?` · ${nextM}`:'')}</small></span></button></div>
  ${monstersStrip(cat,{go:1})}`;
 companion(cat);view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 if(langCat(cat)&&catLangs(cat).some(l=>placeNeeded(cat,l)))guideTip(G_SAY[cat],'.sub.test');
 else if(cat==='lecture'&&ftuePicking())guideTip(G_SAY.lecture,'.sub.test')} // PAR-14: no trial in Lecture, Gribouille still guides
// The list of exercises of a category, the same everywhere: one line with the name, one with the level (4.42, Glums:
// the level stands out in colour, the detail of the exercise is gone, the 8-out-of-10 rule sits at the top).
function exercisePage(cat,items,goPrefix){header(tt('{cat} : exercice',{cat:CATS[cat].name}),'#'+cat);
 // 4.59 (Glums: « on ne voit pas bien où le monstre dort »): the exercises that wake a sleeping monster come first,
 // in their own framed box with the monster snoring beside them, one box per sleeping monster (dictation: per language).
 const naps=catLangs(cat).map(l=>{const c=cdOf(cat,l);return c?{l,c,routes:new Set(c.ex.filter(e=>!e.ok).map(e=>cdRoute(cat,e.id)))}:null}).filter(Boolean);
 const wake=new Set(naps.flatMap(n=>[...n.routes]));
 const route=x=>goPrefix+encodeURIComponent(x.id),z=x=>wake.has(route(x));
 const zz=()=>newLook()?`<img class="zz" src="${NL.ui('sleep')}" alt="">`:'😴';
 const btn=x=>`<button class="item ex${z(x)?' wake':''}" data-go="${route(x)}"><span class="ic">${x.icon}</span><span class="tx"><b>${esc(x.title)}</b><small>${x.nw?`<span class="exnew">${tt('Nouveau !')}</span> `:''}${z(x)?`<span class="wakepill">${zz()} ${tt('Réveille le monstre')}</span> `:''}${lvHtml(x.j,x.n,x.m)}</small></span></button>`;
 const napBox=n=>{const L=level(cat,n.l||undefined),mine=items.filter(x=>n.routes.has(route(x)));if(!mine.length)return '';
  return `<section class="wakebox"><div class="wakehead"><div class="sleepmon"><div class="monster sleep" style="--s:${monScale(L)}">${monsterSVG(L,cat,n.l||undefined)}</div><span class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span></div>
   <div><b>${tt('{name} fait la sieste',{name:esc(monsterName(L,cat,n.l||undefined))})}${n.l?' '+LANGS[n.l].flag:''}</b><small>${mine.length>1?tt('Pour le réveiller, réussis ces exercices avec 7 bonnes réponses sur 10.'):tt('Pour le réveiller, réussis cet exercice avec 7 bonnes réponses sur 10.')}</small></div></div>
   <div class="list">${mine.map(btn).join('')}</div></section>`};
 // mastered exercises go down to their own list
 const todo=items.filter(x=>!x.m&&!z(x)),done=items.filter(x=>x.m&&!z(x));
 view().innerHTML=`<p class="note exrule">${tt("Avec 8 bonnes réponses sur 10, l'exercice passe au niveau suivant. Plus tu réussis, plus ça monte !")}</p>
  ${naps.map(napBox).join('')}
  ${todo.length?`<p class="sect">${wake.size?tt('Les autres exercices'):tt('Choisis ton exercice')}</p><div class="list">${todo.map(btn).join('')}</div>`:''}
  ${done.length?`<p class="sect exdone">${tt('Déjà maîtrisés')} 🏆</p><div class="list">${done.map(btn).join('')}</div>`:''}`;
 view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))}
// « Niveau 3 sur 14 »: the level in colour, the top in grey; a 🏆 once the exercise is mastered (8/10 at its last level).
const lvHtml=(j,n,m)=>(n>1?`<span class="lvn">${tt('Niveau {n}',{n:j+1})}</span> <span class="lvof">${tt('sur {n}',{n})}</span>`:`<span class="lvn">${tt('Niveau unique')}</span>`)+(m?' 🏆':'');

/* ---------- dictation: one line per language, a monster per language ---------- */
const dLangs=()=>profLangs().filter(l=>KEYS[l]);
// 4.80: the dictation and the reading have one row of monsters per language; the others one row
const langCat=c=>c==='dictee'||c==='lecture';
const catLangs=c=>c==='dictee'?dLangs():c==='lecture'?(window.LECT?LECT.langs():[]):[''];
const langRow=(c,l)=>`${LANGS[l].flag} ${esc(langTitle(l))}`;
const langTitle=l=>LANGS[l].name+(l==='zh-CN'?' (zhōngwén)':'');
const dPen=()=>!!store.get('devoirs.dictee.pen',false);
function dictee(b,c){const N=(C.dictee||{}).count||15;
 if(b==='exercice'){if(c&&dLangs().includes(c)){header(tt('Dictée : {lang}',{lang:LANGS[c].name}),'#dictee/exercice');const j=dStep(c);return dicteeRound(c,nRange(j,c),N,dPen(),j)}
  return exercisePage('dictee',dLangs().map(l=>({id:l,icon:LANGS[l].flag,title:langTitle(l),j:dStep(l),n:nLad(l).length,m:exMastered('dictee',l,nLad(l).length-1)})),'#dictee/exercice/')}
 if(b==='test'){if(c&&dLangs().includes(c)){header(tt('Dictée : test'),'#dictee/test');const L=nLevel(c);
   return testIntro('dictee',c,L,()=>dicteeRound(c,null,N,dPen()),`<p class="heard">${LANGS[c].flag} ${esc(langTitle(c))} · ${tt('nombres {r}',{r:rangeText(nRange(cL('dictee',L,c),c))})}</p>${voiceWarning(c)}`,r=>dicteeRound(c,null,N,dPen(),undefined,r))}
  header(tt('Dictée : test'),'#dictee');
  view().innerHTML=`<p class="sect">Choisis ta langue de combat</p><div class="list">${dLangs().map(l=>{const L=nLevel(l);
   return `<button class="item ex fight" data-go="#dictee/test/${l}"><span class="mini">${monsterSVG(L,'dictee',l)}</span><span class="tx"><b>${LANGS[l].flag} ${esc(langTitle(l))}</b><small>Niveau ${L} · ${esc(monsterName(L,'dictee',l))}${runGet('dictee',l)?' · ⚔️ combat à finir':cdOf('dictee',l)?' · 😴 fait la sieste':''}</small></span></button>`}).join('')}</div>`;
  return view().querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>go(x.dataset.go))}
 catHome('dictee')}
// Parents: how she writes (keyboard or Apple Pencil) and a free dictation on any range (not recorded).
function parentsDictee(){header(tt('Réglages de la dictée'),'#');let pen=dPen();const langs=dLangs();let lang=langs[0],r=store.get('devoirs.dictee.custom',[0,100]);
 const draw=()=>{view().innerHTML=`<p class="note" style="margin:0;text-align:center">${tt('Pour les parents.')}</p>
  <p class="sect">${childName()?tt('Comment {name} écrit',{name:esc(childName())}):tt("Comment l'enfant écrit")}</p><div class="chips"><button class="chip" id="mKeys" aria-pressed="${!pen}">⌨️ ${tt("Clavier à l'écran")}</button><button class="chip" id="mPen" aria-pressed="${pen}">✏️ ${tt('Stylet (Apple Pencil, Griffonner)')}</button></div>
  <p class="sect">${tt('Dictée libre (ne compte pas dans le suivi)')}</p><div class="chips">${langs.map(l=>`<button class="chip" data-l="${l}" aria-pressed="${l===lang}">${LANGS[l].flag} ${esc(LANGS[l].name)}</button>`).join('')}</div>
  <div class="rangebox"><label>${tt('De')} <input type="number" id="rlo" inputmode="numeric" min="0" max="9999" value="${r[0]}"></label><label>${tt('à')} <input type="number" id="rhi" inputmode="numeric" min="1" max="10000" value="${r[1]}"></label><span class="heard" id="rmsg"></span></div>
  <div class="row"><button class="btn main big" id="free">${tt('Lancer la dictée libre')}</button></div>`;
  $('mKeys').onclick=()=>{pen=false;store.set('devoirs.dictee.pen',false);draw()};$('mPen').onclick=()=>{pen=true;store.set('devoirs.dictee.pen',true);draw()};
  view().querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{lang=b.dataset.l;draw()});
  $('free').onclick=()=>{const lo=Math.round(+$('rlo').value),hi=Math.round(+$('rhi').value);
   if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo<0||hi>10000||lo>=hi){$('rmsg').textContent=tt('Deux nombres de 0 à 10 000, le premier plus petit.');return}
   r=[lo,hi];store.set('devoirs.dictee.custom',r);header(tt('Dictée libre'),'#parents');dicteeRound(lang,r,(C.dictee||{}).count||15,pen)}};
 draw()}

