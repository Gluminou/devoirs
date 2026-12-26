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
function lockSVG(open){if(newLook())return `<svg viewBox="0 0 40 46" aria-hidden="true"><image href="${NL.ui(open?'lock-open':'lock-closed').replace('art/ui/','art/bord/ui/')}" x="0" y="0" width="40" height="46" preserveAspectRatio="xMidYMax meet"/></svg>`;
 const O='#2B1E3F';return `<svg viewBox="0 0 40 46" aria-hidden="true">${open
 ?`<path d="M28 23V12a8 8 0 0 0-16 0V9" transform="rotate(-24 28 23) translate(0 -3)" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M28 23V12a8 8 0 0 0-16 0V9" transform="rotate(-24 28 23) translate(0 -3)" fill="none" stroke="#C9CFDD" stroke-width="3" stroke-linecap="round"/>`
 :`<path d="M12 23V14a8 8 0 0 1 16 0V23" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M12 23V14a8 8 0 0 1 16 0V23" fill="none" stroke="#A9B1C6" stroke-width="3" stroke-linecap="round"/>`}
 <rect x="5" y="20" width="30" height="23" rx="6" fill="${open?'#FFC93C':'#8A93AE'}" stroke="${O}" stroke-width="2.6"/><path d="M9 25.5h14" stroke="${open?'#FFE9A6':'#B9C0D3'}" stroke-width="2.6" stroke-linecap="round"/>
 <circle cx="20" cy="30.5" r="3.4" fill="${O}"/><path d="M20 31v6" stroke="${O}" stroke-width="3" stroke-linecap="round"/></svg>`}
const lockBadge=open=>`<span class="lk${open?' open':''}">${lockSVG(open)}</span>`;
function stripsToNext(){document.querySelectorAll('.mstrip').forEach(s=>{if(s._done)return;s._done=1;const n=s.querySelector('.ms.next');if(n)s.scrollLeft=Math.max(0,n.offsetLeft-s.clientWidth/2+n.offsetWidth/2)})}
function monstersStrip(cat,opt){opt=opt||{};const lang=opt.lang;
 // dictation: one row per language, each with its own monsters
 if(langCat(cat)&&!lang)return catLangs(cat).map(l=>{const n=gotN(cat,l);return `<p class="mlang">${langRow(cat,l)} · ${n>1?tt('{n} battus',{n}):tt('{n} battu',{n})}</p>${monstersStrip(cat,{...opt,lang:l})}`}).join('');
 // JEU-60: the strip ends with the last monster of her class (no shadow of a monster that will not come yet)
 const v=level(cat,lang),top=stopTop(cat,lang),n=Math.max(isFinite(top)?Math.min(monTotal(cat),top+1):monTotal(cat),v,gotTop(cat,lang));setTimeout(stripsToNext,0);
 return `<div class="mstrip${opt.small?' small':''}">${Array.from({length:n},(_,L)=>monCell(L,cat,lang,opt.go)).join('')}</div>`}
// a monster still to beat: its shadow with a padlock, open for the next one (a tap goes to the fight when go is set)
const monsterBox=(L,v,cat,lang,go)=>L===v&&go?`<button class="ms next" data-go="#${cat}/test${lang?'/'+lang:''}" aria-label="${tt('Combattre ce monstre')}"><span class="shadow">${monsterSVG(L,cat,lang)}${lockBadge(1)}</span><small>???</small></button>`
  :`<div class="ms${L===v?' next':''}"><span class="shadow">${monsterSVG(L,cat,lang)}${lockBadge(L===v)}</span><small>???</small></div>`;
const FUN={maths:[tt("Entraîne-toi sur tes tours de magie"),tt("Lance tes sorts contre les monstres")],
 geo:[tt("Explore les continents, les pays et les drapeaux"),tt("Pars à l'aventure contre les monstres")],
 lecture:[tt("Lis des mots et des phrases, comme dans les contes"),tt("Affronte les monstres des contes")],science:[tt("Découvre le monde comme une vraie savante"),tt("Fais tes expériences contre les monstres")],
 histoire:[tt("Remonte le temps, des cavernes aux châteaux forts"),tt("Affronte les monstres du passé")],
 orthographe:[tt("Écris les mots sans faute, comme une vraie écrivaine"),tt("Affronte les monstres des fautes")],
 grammaire:[tt("Mène l'enquête sur les mots, comme une vraie détective"),tt("Affronte les monstres de la grammaire")]};
// JEU-30 (Glums 22/12): Exercice and Test right under the character, the monsters below them
function catHome(cat){if(catSoon(cat))return soonPage(cat);header(CATS[cat].name,'#');if(!langCat(cat)&&placeNeeded(cat))return trialIntro(cat,'');
 const fl=firstDirect(cat);if(fl)return cat==='lecture'?LECT.route('test',fl):trialIntro(cat,fl); // PAR-72
 const v=beaten(cat);
 const L=langCat(cat)?null:level(cat),nextM=L==null?'':classDone(cat)?'🎓 '+tt('{classe} terminé',{classe:CLASS_NAME(gradeNow())}):tt('Niveau {L} : {name}',{L,name:esc(monsterName(L,cat))}); // JEU-60
 const only=ftuePicking(); // PAR-68 (Glums 26/12): before her very first fight, nothing but « Test »
 // JEU-107 (Glums 26/12): a monster asleep after a lost fight (the very first one too): the page says so and the Exercice
 // button shows how to wake it, instead of « Prête pour ton premier monstre ? »
 const napL=catLangs(cat).find(l=>cdOf(cat,langCat(cat)?l:'')),nap=napL!==undefined,napLang=langCat(cat)?napL:'';
 const zzz=()=>newLook()?`<img class="zz" src="${NL.ui('sleep')}" alt="">`:'😴';
 view().innerHTML=`<div class="cathero"><div class="mascot m-wave">${avatarSVG('')}</div>
   <p class="catline">${nap?tt('{name} fait la sieste',{name:esc(monsterName(level(cat,napLang),cat,napLang||undefined))}):v?(v>1?tt('Bravo ! Tu as battu {v} monstres.',{v}):tt('Bravo ! Tu as battu 1 monstre.')):fm(tt('Tu es {hero}. Prête pour ton premier monstre ?',{hero:esc(heroOf(cat))}),tt('Tu es {hero}. Prêt pour ton premier monstre ?',{hero:esc(heroOf(cat))}))}</p></div>
  <div class="subs${only?' onlytest':''}">${only?'':`<button class="sub${nap?' wake':''}" data-go="#${cat}/exercice"><span class="ic">🏋️</span><span class="tx"><b>${tt('Exercice')}</b><small>${nap?`<span class="wakepill">${zzz()} ${tt('Réveille le monstre')}</span>`:FUN[cat][0]}</small></span></button>${defiButton(cat)}`}
   <button class="sub test" data-go="#${cat}/test"><span class="ic">⚔️</span><span class="tx"><b>${tt('Combat')}</b><small>${!langCat(cat)&&runGet(cat)?'⚔️ '+tt("Ton combat t'attend !"):FUN[cat][1]+(nextM?` · ${nextM}`:'')}</small></span></button></div>
  ${cat==='orthographe'?lgBonusLine():''}${monstersStrip(cat,{go:1})}`;
 companion(cat);view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));defiWire(cat); // JEU-68
 if(langCat(cat)&&catLangs(cat).some(l=>placeNeeded(cat,l)))guideTip(cat==='orthographe'&&catLangs(cat).length<2?G_SAY.orthographe1:G_SAY[cat],'.sub.test');
 else if(cat==='lecture'&&ftuePicking())guideTip(G_SAY.lecture,'.sub.test')} // PAR-14: no trial in Lecture, Gribouille still guides
// The list of exercises of a category, the same everywhere: one line with the name, one with the level (4.42, Glums:
// the level stands out in colour, the detail of the exercise is gone, the 8-out-of-10 rule sits at the top).
function exercisePage(cat,items,goPrefix){header(tt('{cat} : exercice',{cat:CATS[cat].name}),'#'+cat);
 // 4.59 (Glums: « on ne voit pas bien où le monstre dort »): the exercises that wake a sleeping monster come first,
 // in their own framed box with the monster snoring beside them, one box per sleeping monster (dictation: per language).
 const naps=catLangs(cat).map(l=>{const c=cdOf(cat,l);return c?{l,c,routes:new Set(c.ex.filter(e=>!e.ok).map(e=>cdRoute(cat,e.id)))}:null}).filter(Boolean);
 const wake=new Set(naps.flatMap(n=>[...n.routes]));
 const route=x=>goPrefix+encodeURIComponent(x.id),z=x=>wake.has(route(x));
 const pick=defiPick(items,z);if(pick){location.replace('#'+route(pick).replace(/^#/,''));return} // JEU-68: the Défi du jour button
 const zz=()=>newLook()?`<img class="zz" src="${NL.ui('sleep')}" alt="">`:'😴';
 const btn=x=>`<button class="item ex${z(x)?' wake':''}" data-go="${route(x)}"><span class="ic">${x.icon}</span><span class="tx"><b>${esc(x.title)}</b><small>${x.nw?`<span class="exnew">${tt('Nouveau !')}</span> `:''}${z(x)?`<span class="wakepill">${zz()} ${tt('Réveille le monstre')}</span> `:''}${x.sub!=null?esc(x.sub):lvHtml(x.j,x.n,x.m,x.v)}</small></span></button>`;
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
/* CON-96 (Glums 25/12): the first fight opens levels she never tried, and the card said « Niveau 6 sur 6 » as if done.
   v = the step her own exercises reached (exKey, -1 = none; lecture gives none): a level above it was opened by the
   fights (« proposé »), a level she reached by a good exercise score says so (« réussi seul(e) »). */
const exOwn=(cat,id)=>{const v=Math.floor(+store.get(exKey(cat,id),-1));return isFinite(v)?v:-1};
const lvHow=(j,v)=>v==null?'':j>0&&j>v?` <span class="lvhow">${tt('proposé')}</span>`:v>=1&&j<=v?` <span class="lvhow own">${fm(tt('réussi seule'),tt('réussi seul'))}</span>`:'';
const lvHtml=(j,n,m,v)=>(n>1?`<span class="lvn">${tt('Niveau {n}',{n:j+1})}</span> <span class="lvof">${tt('sur {n}',{n})}</span>`:`<span class="lvn">${tt('Niveau unique')}</span>`)+(m?' 🏆':lvHow(j,v));

/* ---------- dictation: one line per language, a monster per language ---------- */
const dLangs=()=>profLangs().filter(l=>KEYS[l]);
// 4.80, CON-73: Orthographe and the reading have one row of monsters per language; the others one row
const langCat=c=>c==='orthographe'||c==='lecture';
const catLangs=c=>c==='orthographe'?dLangs():c==='lecture'?(window.LECT?LECT.langs():[]):[''];
// PAR-72 (26/12): the first fight of a subject takes ONE screen, where Gribouille speaks, in every subject. Lecture and
// Orthographe asked for two more taps (Test, then « Combattre ! »), which a child who cannot read has to guess. With one
// language: the language of that first fight, else '' (several languages: she still chooses hers on the Test page).
// Lecture has no placement fight: her first one is the one before any Test, on a profile made by the first launch.
const readFirst=l=>{const f=store.get('devoirs.ftue',null);return !!(f&&f.place)&&level('lecture',l)===0&&!store.get(TKEY,[]).some(t=>isAct(t,'lecture',l))};
const firstDirect=c=>{if(!langCat(c))return '';const L=catLangs(c);return L.length===1&&(c==='lecture'?readFirst(L[0]):placeNeeded(c,L[0]))?L[0]:''};
const langRow=(c,l)=>`${LANGS[l].flag} ${esc(langTitle(l))}`;
const langTitle=l=>LANGS[l].name+(l==='zh-CN'?' (zhōngwén)':'');
const dPen=()=>!!store.get('devoirs.dictee.pen',false);
// Parents: how she writes (keyboard or Apple Pencil) and a free dictation on any range (not recorded).
function parentsDictee(){header(tt('Réglages de la dictée'),'#');let pen=dPen();const langs=dLangs();let lang=langs[0],r=store.get('devoirs.dictee.custom',[0,100]);
 const draw=()=>{view().innerHTML=`<p class="note" style="margin:0;text-align:center">${tt('Pour les parents.')}</p>
  <p class="sect">${childName()?tt('Comment {name} écrit',{name:esc(childName())}):tt("Comment l'enfant écrit")}</p><div class="chips"><button class="chip" id="mKeys" aria-pressed="${!pen}">🔤 ${tt("Clavier à l'écran")}</button><button class="chip" id="mPen" aria-pressed="${pen}">✏️ ${tt('Stylet (Apple Pencil, Griffonner)')}</button></div>
  <p class="sect">${tt('Dictée libre (ne compte pas dans le suivi)')}</p><div class="chips">${langs.map(l=>`<button class="chip" data-l="${l}" aria-pressed="${l===lang}">${LANGS[l].flag} ${esc(LANGS[l].name)}</button>`).join('')}</div>
  <div class="rangebox"><label>${tt('De')} <input type="number" id="rlo" inputmode="numeric" min="0" max="9999" value="${r[0]}"></label><label>${tt('à')} <input type="number" id="rhi" inputmode="numeric" min="1" max="10000" value="${r[1]}"></label><span class="heard" id="rmsg"></span></div>
  <div class="row"><button class="btn main big" id="free">${tt('Lancer la dictée libre')}</button></div>`;
  $('mKeys').onclick=()=>{pen=false;store.set('devoirs.dictee.pen',false);draw()};$('mPen').onclick=()=>{pen=true;store.set('devoirs.dictee.pen',true);draw()};
  view().querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{lang=b.dataset.l;draw()});
  $('free').onclick=()=>{const lo=Math.round(+$('rlo').value),hi=Math.round(+$('rhi').value);
   if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo<0||hi>10000||lo>=hi){$('rmsg').textContent=tt('Deux nombres de 0 à 10 000, le premier plus petit.');return}
   r=[lo,hi];store.set('devoirs.dictee.custom',r);header(tt('Dictée libre'),'#parents');dicteeRound(lang,r,(C.dictee||{}).count||15)}};
 draw()}

