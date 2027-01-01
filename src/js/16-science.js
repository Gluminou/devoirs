/* ---------- science ---------- */
/* Questions from content.json (science.questions): a theme, a level (0-5 CP, 6-9 CE1, 10-13 CE2), the question
   (spoken), a picture, 2 to 4 choices (each can be heard) and the reason shown after a mistake. */
// 4.106 (backlog CON-09): Histoire is a subject of the same kind (content.json histoire.themes / .questions): every
// function takes the subject, science by default, so science keeps its keys (devoirs.s.<theme>, devoirs.smiss).
const QCM={science:{key:'devoirs.s.',miss:'devoirs.smiss',title:()=>tt('Science : combat')},histoire:{key:'devoirs.h.',miss:'devoirs.hmiss',title:()=>tt('Histoire : combat')},
 orthographe:{key:'devoirs.o.',miss:'devoirs.omiss',title:()=>tt('Orthographe : combat')},
 grammaire:{key:'devoirs.g.',miss:'devoirs.gmiss',title:()=>tt('Grammaire : combat')}};
const QCM_CATS=Object.keys(QCM);
// 4.112: in Orthographe and Grammaire a choice is shown as written (its case is part of the question), the correction is the reason
const RAWCASE=['orthographe','grammaire'];
const sKey=(t,cat='science')=>QCM[cat].key+t, SMISS='devoirs.smiss';
// 4.112 (Orthographe): only the themes that have questions in the app language (French words, English tricky words)
// CON-73: Orthographe has its themes per language (lang; none given: those of every language chosen), written in that
// language, and the numbers in letters
const sThemes=(cat='science',lang)=>{if(cat==='orthographe')return (lang?[lang]:dLangs()).flatMap(l=>{const q=new Set(sQs(cat,l).map(x=>x.th));
  return [...(((C[cat]||{}).themes)||[]).filter(t=>q.has(t.id)),{id:numTheme(l),title:tt('Les nombres en lettres'),icon:'🔢',num:1}]});
 const q=new Set(sQs(cat).map(x=>x.th));return(((C[cat]||{}).themes)||[]).filter(t=>q.has(t.id)).map(t=>UIL==='fr'?t:{...t,title:tc(t.title)})};
// 4.102 (backlog CON-11): a question can belong to one country's programme only, "pays":["en"] (England: rocks and
// fossils, light, sound, circuits in Year 3-4) or ["zh"] (China: weather, air, movement, silkworms); the UI language
// stands for the country. French questions have no "pays" and are asked in every language.
// LOC-09 (Glums 22/12): in English and in Mandarin, a shared question that is not in the country's programme is not asked
// ("hors":["en"]); the French app keeps them all.
const sQs=(cat='science',lang)=>(((C[cat]||{}).questions)||[]).filter(cat==='orthographe'?q=>lang?(q.pays||['fr']).includes(orthShort(lang)):dLangs().some(l=>(q.pays||['fr']).includes(orthShort(l))):q=>(!q.pays||q.pays.includes(UIL))&&!(q.hors||[]).includes(UIL));
const sLevels=(t,cat='science')=>/^nombres-/.test(t||'')?numLevels(orthLang(t)):[...new Set(sQs(cat).filter(q=>!t||q.th===t).map(q=>q.lvl))].sort((a,b)=>a-b);
function sStep(t,cat='science'){const lv=sLevels(t,cat),g=cat==='orthographe'?orthLang(t):undefined,L=cL(cat,level(cat,g),g);return exStep(cat,t,Math.max(0,lv.filter(x=>x<=L).length-1),exLast(cat,t))}
const tcUI=x=>tc(x);
function makeSci(sp,cat='science'){if(sp&&sp.n!=null&&sp.l)return makeNum(sp);const Q=(cat==='orthographe'?((C[cat]||{}).questions)||[]:sQs(cat)).find(x=>x.id===sp.id);if(!Q)return null;
 // CON-73: a question of Orthographe stays in its own language, whatever the language of the app
 const tc=cat==='orthographe'?x=>x:tcUI,lg=cat==='orthographe'?((Q.pays||[])[0]==='en'?'en-GB':'fr-FR'):undefined;const real=Math.random;Math.random=seeded('s'+sp.s);
 // 4.20 (Glums): answer choices are text only, no picture; the question keeps its picture.
 // 4.63 (Glums: « la réponse est visible via l'icône »): the question's picture never shows the answer (pictures checked
 // one by one in devoirs-data content.json), and the theme's icon is left out of the question's header (the heart of
 // « Le corps humain » gave away « le cœur », the ice cube of « La matière » « la glace »).
 try{const ids=Q.ch.map((_,j)=>String(j)),labels={},pics={};Q.ch.forEach((c,j)=>{labels[j]=tc(c[0]);pics[j]=c[1]||''});
  const th=(cat==='orthographe'?((C[cat]||{}).themes)||[]:sThemes(cat)).find(t=>t.id===Q.th)||{title:'',icon:'🔬'};
  const order=Q.ch.length===2&&/^(oui|non|il flotte|il coule)$/.test(Q.ch[0][0])?ids:shuffle(ids.slice());
  return{type:Q.th,kind:Q.th,form:'sci',id:Q.id,spec:{id:Q.id,s:sp.s},k:'sci:'+Q.id,say:tc(Q.q),voice:Q.v?tc(Q.v):'',noHear:!!Q.noear,pic:/^th:/.test(Q.pic||'')?thermoSVG(...Q.pic.slice(3).split(':').map(Number)):Q.pic,choices:order,labels,a:String(Q.a),
   fix:RAWCASE.includes(cat)?tc(Q.why||''):`${cap(labels[Q.a])}. ${tc(Q.why||'')}`.trim(),ans:RAWCASE.includes(cat)?labels[Q.a]:cap(labels[Q.a]),raw:RAWCASE.includes(cat),why:tc(Q.why||''),cat:th.title,icon:th.icon,statKey:sKey(Q.th,cat),missKey:QCM[cat].miss,catId:cat,lg,chg:Array.isArray(Q.chg)&&Q.chg.length===2?Q.chg:null,punct:typeof Q.punct==='string'?Q.punct:null}}finally{Math.random=real}}
const sspec=id=>({id,s:Math.floor(Math.random()*1e9)});
// The science Test at level L (testMix, JEU-141): a few questions of level L, a few missed before, the rest from the levels already beaten, themes shared out.
// CON-105: a question that first asks what changed (chg) is for exercises only
function buildSciTest(L,cat='science',lang,N=TEST_N,mon=L,mix=testMix()){const open=sQs(cat,lang).filter(q=>q.lvl<=L&&!sciExOnly(q));if(!open.length)return[]; const sp=missDue(QCM[cat].miss,x=>open.some(q=>q.id===x.spec.id),mix.miss).map(x=>Object.assign({},x.spec,{r:x.id}));
 const nw=newLv(cat,mon,lang),boss=!nw.length,fresh=open.filter(q=>nw.includes(q.lvl)),nFresh=L>0?Math.min(mix.fresh,fresh.length):0,beaten=boss?open:open.filter(q=>q.lvl<Math.min(...nw)),known=beaten.length?beaten:open,ths=[...new Set(known.map(q=>q.th))],used=new Set(sp.map(x=>x.id));
 const take=pool=>{let p=pool.filter(q=>!used.has(q.id));if(!p.length)p=known.filter(q=>!used.has(q.id));if(!p.length)p=open.filter(q=>!used.has(q.id));if(!p.length)return null;const q=pick(p);used.add(q.id);return sspec(q.id)};
 for(let j=0;j<nFresh;j++){const x=take(fresh);if(x)sp.push(x)}
 // the grand boss: one question every so many levels, from the first monster to the last, on another theme each time
 if(boss){const seen={},lv=[...new Set(open.map(q=>q.lvl))].sort((a,b)=>a-b),n=N-sp.length;for(let j=0;j<n;j++){const l=lv[Math.round(j*(lv.length-1)/Math.max(1,n-1))],p=open.filter(q=>q.lvl===l&&!used.has(q.id)),
  lo=Math.min(...p.map(q=>seen[q.th]||0)),x=take(p.filter(q=>(seen[q.th]||0)===lo));if(!x)break;const th=open.find(q=>q.id===x.id).th;seen[th]=(seen[th]||0)+1;sp.push(x)}}
 let ks=shuffle(ths.slice()),i=0,g=0;while(sp.length<N&&g++<200){if(i>=ks.length){ks=shuffle(ths.slice());i=0}const t=ks[i++],x=take(known.filter(q=>q.th===t));if(!x)break;sp.push(x)}
 return shuffle(uniqFill(sp.map(x=>{const q=makeSci(x,cat);if(q&&x.r)q.recycled=x.r;return q}),N,()=>null,0))}
function science(b,c){return qcmSubject('science',b,c)}
function histoire(b,c){return qcmSubject('histoire',b,c)}
function grammaire(b,c){return qcmSubject('grammaire',b,c)}
function qcmSubject(cat,b,c){
 if(b==='test'){const L=fightAt(cat);header(QCM[cat].title(),'#'+cat);return testIntro(cat,'',L,()=>runChoice({id:'test',title:'Test'},buildSciTest(cL(cat,L),cat,undefined,TEST_N,L),true,{cat}),'',
  r=>{const qs=runQs(r,sp=>makeSci(sp,cat));if(!qs){runClear(cat);return qcmSubject(cat,'test')}runChoice({id:'test',title:'Test'},qs,true,{cat},r)})}
 if(b==='exercice'){const T=sThemes(cat).find(t=>t.id===c);
  if(!T||!exOpen(cat,T.id))return exercisePage(cat,exItems(cat),'#'+cat+'/exercice/');
  header(T.title,'#'+cat+'/exercice');const step=sStep(T.id,cat);return runChoice({id:T.id,title:T.title,step},exerciseQs(T.id,cat,step),false,{cat})}
 catHome(cat)}
// the exercises a child can open in a subject (in a language, for Orthographe)
function exItems(cat,lang){return sThemes(cat,lang).filter(t=>exOpen(cat,t.id)).map(t=>({id:t.id,icon:t.icon,title:t.title,j:sStep(t.id,cat),n:exLast(cat,t.id)+1,m:exMastered(cat,t.id,exLast(cat,t.id)),v:exOwn(cat,t.id)}))}
// the 10 questions of an exercise: one theme, about half on its newest level
function exerciseQs(th,cat,step){const top=sLevels(th,cat)[step],pool=sQs(cat).filter(q=>q.th===th&&q.lvl<=top),fresh=pool.filter(q=>q.lvl===top),qs=[],used=new Set();for(let j=0;j<10&&pool.length;j++){const src=j%2===0&&fresh.length?fresh:pool,p=src.filter(q=>!used.has(q.id)).length?src.filter(q=>!used.has(q.id)):pool.filter(q=>!used.has(q.id));if(!p.length)break;const q=pick(p);used.add(q.id);const m=makeSci(sspec(q.id),cat);if(m)qs.push(m)}
 // CON-77: a theme short of questions is completed with the others the Tests have opened, first those asked the same way
 // (« Écoute et choisis le mot bien écrit » for the verbs: nouns, adjectives, little words)
 const lang=cat==='orthographe'?orthLang(th):undefined,L=cL(cat,level(cat,lang),lang),same=new Set(pool.map(q=>q.q));
 const others=shuffle(sQs(cat,lang).filter(q=>q.th!==th&&q.lvl<=L)).sort((a,b)=>same.has(b.q)-same.has(a.q));
 return exFill(qs,()=>{const q=others.shift();return q?makeSci(sspec(q.id),cat):null})}

/* ---------- questions with choices (geography and science) ---------- */
// Each answer has its own big 🔊 beside it (a separate button, so listening never answers).
function runChoice(E,qs,test,cfg,run){if(test&&!run){qs=softCut(qs);battleFit(qs.length)}const cat=cfg.cat,lang=cfg.lang||'',qcm=QCM_CATS.includes(cat),SAY=qcm?.72:.85; // science questions are longer sentences: read a little slower
 let i=0,ok=0,locked=false,lockAt=0,secs=0;const res=[],wrote=[];let numOff=null;const numStop=()=>{if(numOff)numOff();numOff=null};leave=numStop;tickStart();const G=guided(!test&&cdHelp(cat,E.id)); // JEU-89
 const R=test?runOpen(run,cat,lang,qs.map(runSpec)):null;if(R&&run){i=run.i;ok=run.ok;secs=run.secs||0;[...run.res].forEach((c,j)=>res[j]=c==='1')}
 const label=(q,id)=>q.labels?q.labels[id]:cap(gname(id).n);
 // what she chose, in words, for the correction (none for a flag: the right flag is shown instead)
 const yourTxt=(q,v)=>{if(q.form==='flag'||q.flags||(q.labels?q.labels[v]==null:!(window.GEO&&GEO.names[v])))return '';try{const t=label(q,v);return t?(q.raw?t:cap(t)):''}catch(e){return ''}};
 const dots=()=>`<div class="dots">${qs.map((_,j)=>`<span class="dot${j===i?' cur':''}${res[j]===true?' ok':res[j]===false?' no':''}"></span>`).join('')}</div>`;
 // 4.112 (Orthographe): the spellings of one word sound the same, so they have no 🔊 (q.noHear); the question can be
 // spoken differently from what is written (q.voice: the word to write is said, never shown)
 const opt=(q,id)=>`<div class="gopt${q.noHear?' noear':''}"><button class="gc" data-ch="${id}">${q.pics&&q.pics[id]?`<span class="cpic">${q.pics[id]}</span>`:''}${esc(q.noHear||q.raw?label(q,id):cap(label(q,id)))}</button>${q.noHear?'':`<button class="hear" data-say="${esc(id)}" aria-label="${tt('Écouter {x}',{x:esc(label(q,id))})}">🔊</button>`}</div>`;
 const draw=()=>{numStop();locked=false;const q=qs[i];if(q.form==='num')return drawNum(q);const V=q.lg||UI_VOICE;window.__geoQ=q;window.__mathAnswer=q.a;
  view().innerHTML=`${dots()}${guideTop(G)}<div class="qcat">${QCM_CATS.includes(q.catId)?'':q.icon+' '}${esc(q.cat)}</div>${q.recycled?`<div class="again">🔁 ${tt('On revoit une erreur')}</div>`:''}
   <div class="gq"><span>${esc(q.say)}</span> <button class="btn" id="qsay" aria-label="${tt('Réécouter')}">🔊</button></div>
   ${q.pic?`<div class="bigpic">${q.pic}</div>`:''}${q.map?`<div class="mapbox">${mapSVG(q.map)}</div>`:''}${q.flag?`<div class="bigflag"><img src="flags/${q.flag}.svg" alt="${tt('un drapeau')}"></div>`:''}
   ${q.flags?`<div class="flags">${q.flags.map(id=>`<button class="gf" data-ch="${id}"><img src="flags/${id}.svg" alt=""></button>`).join('')}</div>`:''}
   ${q.chg&&!test&&!q.chgDone?chgHTML(q):''}${q.punct&&!test?punctHTML(q):''}${q.choices&&!(q.punct&&!test)?`<div class="gchoices${qcm||q.choices.length===4?' grid2':''}${q.chg&&!test&&!q.chgDone?' chgwait':''}">${q.choices.map(id=>opt(q,id)).join('')}</div>`:''}<div class="fb" id="fb"></div>`;
  view().querySelectorAll('[data-say]').forEach(x=>x.onclick=e=>{e.stopPropagation();speak(cap(label(q,x.dataset.say)),V,qcm?.72:.8)});
  view().querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>answer(x.dataset.ch,x));
  if(q.chg&&!test&&!q.chgDone)chgWire(q);if(q.punct&&!test)punctWire(q,answer);
  if(q.map&&q.map.tap)mapLift(view().querySelector('.map'));
  // CON-138 (atelier 54): on a map, a first touch only aims (the place gets a thick outline, mapAim), a second
  // touch on the same place, or « C'est ici ! », answers: a finger a little too big is no longer a mistake
  if(q.map&&q.map.tap){const mp=view().querySelector('.map');let aim=null,aimEl=null;
   mp.insertAdjacentHTML('afterend',`<div class="maim" id="maim" hidden><span>${esc(tt('Touche encore au même endroit pour valider.'))}</span><button class="btn main" id="maimok">${esc(tt('C’est ici !'))}</button></div>`);
   const go=()=>{if(aim==null)return;const v=aim,el=aimEl;aim=null;mapAimOff(mp);const m=$('maim');if(m)m.remove();answer(v,el)};
   $('maimok').onclick=go;
   mp.addEventListener('click',e=>{if(locked)return answer(1);let v,t,parts;
    if(q.map.feats){t=e.target.closest('[data-f]');if(!t)return;v=t.dataset.f;parts=[t]}
    else{t=e.target.closest('[data-id],[data-o]');if(!t)return;v=q.kind==='oceans'?t.dataset.o:q.kind==='continents'?t.dataset.c:t.dataset.id;
     parts=q.kind==='continents'&&t.dataset.c?[...mp.querySelectorAll(`.rg[data-c="${t.dataset.c}"]`)]:[t]}
    if(!v)return;if(v===aim)return go();
    aim=v;aimEl=t;mapAim(mp,parts);sfx('pop');const m=$('maim');if(m)m.hidden=false})}
  const said=q.voice||q.say;voxPre([said,...(q.noHear?[]:(q.choices||[]).map(id=>cap(label(q,id)))),q.fix],V);
  $('qsay').onclick=()=>speak(said,V,SAY);setTimeout(()=>{if(!G.demo)speak(said,V,SAY)},250);if(!G.demo)aloneStart(view().querySelector('.gchoices'),V,q.keepPics)};
 // the right place on a map, in green
 const mapSolve=(svg,q)=>{if(svg&&q.kind!=='continent'){svg.classList.add('solved');svg.querySelectorAll(q.good||(q.kind==='oceans'?`[data-o="${q.a}"]`:q.kind==='continents'?`[data-c="${q.a}"]`:`[data-id="${q.a}"]`)).forEach(p=>p.classList.add('good'))}};
 const goodHTML=q=>`<div class="good">${q.ans!=null?`${tt('La bonne réponse :')} <b>${esc(q.ans)}</b>`:`<b>${esc(q.fixShow||q.fix)}</b>`}</div>${q.why?`<div class="why">💡 ${nbsp(esc(q.why))}</div>`:''}`;
 function answer(v,el){if(locked){if(!fixWaiting()&&tapLate(lockAt))next();return}if(!v)return;locked=true;lockAt=performance.now();const q=qs[i],right=v===q.a,ag=G.again;if(!ag){res[i]=right;if(right)ok++}G.pend=G.on&&!ag&&!right;beep(right);secs+=tick();track('reponse',{c:cat,k:qKey(q),r:right,sec:tickLast,m:test?'test':'ex',cor:ag?1:0});
  if(test){record(q.statKey,right);if(right){if(q.recycled)missFix(q.missKey,q.recycled)}else missAdd(q.missKey,q.k,{spec:q.spec});right?battleHit():battleMiss(q.kind);runTick(R,i+1,ok,res.map(x=>x?'1':'0').join(''),secs)}
  if(!right&&!ag)logError(cat,q.cat,q.say,q.form==='flag'?gname(v).n:label(q,v),q.form==='flag'?gname(q.a).n:q.labels?label(q,q.a):q.fixShow||q.fix,test,q.lg);
  const svg=view().querySelector('.map');
  // after the answer the right place turns green, everything else keeps a pale tint of its own colour (grey until 4.158, CON-151)
  mapSolve(svg,q);
  if(svg){const l=svg.querySelector('.lift');if(l)l.remove();if(right)mapReward(svg,q)}
  view().querySelectorAll('[data-ch]').forEach(b=>{if(b.dataset.ch===v)b.classList.add(right?'ok':'no');if(!right&&b.dataset.ch===q.a)b.classList.add('ok')});
  const d=view().querySelectorAll('.dot')[i];if(d&&!ag)d.classList.add(right?'ok':'no');
  $('fb').innerHTML=right?`<div class="say ok">${ag?tt('Bravo, tu as corrigé ton erreur !'):tt('Bravo !')}</div>`
   :`<div class="corr"><div class="say no">${tt('Pas tout à fait')}</div>${yourTxt(q,v)?`<div class="yours">${tt('Ta réponse :')} <s>${esc(yourTxt(q,v))}</s></div>`:''}${q.form==='flag'?`<div class="bigflag small"><img src="flags/${q.a}.svg" alt=""></div>`:''}
     ${goodHTML(q)}</div>
     <button class="btn main big" id="nx">${G.pend?tt('À toi !'):i===qs.length-1?tt('Fini ★'):tt('Suivant ▶')}</button>`;
  if(right){const at=i,fbAt=$('fb');setTimeout(()=>{if(i===at&&locked&&fbAt&&document.body.contains(fbAt)){if(test&&battle&&battle.dead)finish();else next()}},(svg?2300:1300)+hitWait(svg?2300:1300))}
  // 4.61 (Glums: « je veux que l'utilisateur entende l'explication de la correction dans son intégralité »): Suivant
  // waits until the voice has read the whole correction (fixWait), then wakes up
  else{fixWait($('nx'),()=>speak(q.fix,q.lg||UI_VOICE,SAY));$('nx').onclick=next;fixCard(cat)}}
 // CON-73: a number to write in letters, among the questions of Orthographe
 function drawNum(q){const at=i;numOff=numAsk(q.n,q.lg,{last:i===qs.length-1,quiet:G.demo,redo:G.on&&!G.again,next,head:`${dots()}${guideTop(G)}<div class="qcat">${esc(q.cat)}</div>${q.recycled?`<div class="again">🔁 ${tt('On revoit une erreur')}</div>`:''}`,
  done(typed,right){const ag=G.again;locked=true;if(!ag){wrote[at]=typed;res[at]=right;if(right)ok++}G.pend=G.on&&!ag&&!right;beep(right);secs+=tick();track('reponse',{c:cat,k:qKey(q),r:right,sec:tickLast,m:test?'test':'ex',cor:ag?1:0});
   if(test){record(q.statKey,right);if(right)missFix(q.missKey,q.missId);else missAdd(q.missKey,q.missId,q.missItem);right?battleHit():battleMiss(q.kind);runTick(R,at+1,ok,res.map(x=>x?'1':'0').join(''),secs)}
   if(!right&&!ag)logError(cat,q.cat,q.say,typed,q.a,test,q.lg);
   const d=view().querySelectorAll('.dot')[at];if(d&&!ag)d.classList.add(right?'ok':'no');
   if(right){const fb=$('fb');setTimeout(()=>{if(i===at&&fb&&document.body.contains(fb)){if(test&&battle&&battle.dead)finish();else next()}},1300+hitWait(1300))}}})}
 function next(){if(G.demo)return;hush();if(G.pend){G.pend=false;G.again=true;return draw()}G.again=false;i++;if(i<qs.length)draw();else finish()}
 // JEU-89: the first question, solved in front of her; it comes back last, for her
 function demo(){draw();locked=true;const q=qs[0],num=q.form==='num',V=q.lg||UI_VOICE,said=q.voice||q.say,start=()=>{G.demo=false;qs.push(qs.shift());draw()};
  if(num){numStop();const w=NumWords.say(q.n,q.lg),say=()=>speak(String(q.n),q.lg,.7);return guideDemo('dictee',{ask:say,fix:say,start,
   corr:`<div class="calc">${tt('{n} s\'écrit',{n:`<span class="num">${q.n}</span>`})}</div><div class="model">${isHan(q.lg)?`<span class="han">${w}</span> <span class="pyn">${NumWords.pinyin(q.n)}</span>`:esc(w)}</div>`})}
  guideDemo(cat,{ask:()=>speak(said,V,SAY),fix:()=>speak(q.fix,V,SAY),start,corr:(q.form==='flag'?`<div class="bigflag small"><img src="flags/${q.a}.svg" alt=""></div>`:'')+goodHTML(q),
   mark(){mapSolve(view().querySelector('.map'),q);view().querySelectorAll('[data-ch]').forEach(b=>{if(b.dataset.ch===q.a)b.classList.add('ok')})}})}
 function finish(){numStop();const n=res.filter(x=>x!=null).length;sessionDone(cat,test,n,ok,secs,lang||undefined);
  const recap=`<table class="recap wide"><thead><tr><th>${tt('Question')}</th><th>${tt('Réponse')}</th></tr></thead><tbody>${qs.slice(0,n).map((q,j)=>`<tr class="${res[j]?'ok':'no'}"><td>${q.icon} ${q.form==='num'?`${q.n} <button class="btn" data-n="${q.n}" data-l="${q.lg}" aria-label="${tt('Réécouter {n}',{n:q.n})}">🔊</button>`:esc(q.say)}</td><td>${res[j]?'✓':'✗'} ${q.form==='num'?(res[j]?'':`<s>${esc(wrote[j]||'')}</s> `)+numWordHTML(q.n,q.lg):esc(cap(q.labels?label(q,q.a):gname(q.form==='cont'||q.form==='capof'||q.form==='q'?q.a:q.id).n))}</td></tr>`).join('')}</tbody></table>`;
  if(test)return battleEnd(ok,n,cat==='geo'?()=>geo('test'):cat==='orthographe'?()=>orthTest(lang):()=>qcmSubject(cat,'test'),'#'+cat,recap,lang);
  let msg='';
  if(cat==='geo'){msg=exResult('geo',E.id,ok,qs.length,E.step||0,exLast('geo',E.id),j=>tt('niveau {n}',{n:j+1}))}
  else if(/^nombres-/.test(E.id))msg=exResult(cat,E.id,ok,qs.length,E.step||0,exLast(cat,E.id),j=>tt('nombres {r}',{r:rangeText(nRange(j,lang))}));
  else msg=exResult(cat,E.id,ok,qs.length,E.step||0,exLast(cat,E.id),j=>tt('niveau {n}',{n:j+1}));
  endCard(ok,qs.length,cat,E.id,cat==='geo'?()=>geo('exercice',E.id):cat==='orthographe'?()=>orthExercise(E.id):()=>qcmSubject(cat,'exercice',E.id),'#'+cat+'/exercice',msg)}
 if(R&&run&&(i>=qs.length||battle.dead))finish();else if(G.demo)demo();else draw()}

