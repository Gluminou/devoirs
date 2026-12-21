/* ---------- 3. reading ---------- */
const muteHTML=s=>esc(s).replace(/\[([^\]]*)\]/g,'<span class="mute">$1</span>');
function sylHTML(text){return String(text).split(/(\s+)/).map(part=>{if(/^\s+$/.test(part)||!part)return part;
 const m=part.match(/^([^\p{L}\[]*)(.*?)([^\p{L}\]]*)$/u);const syl=m[2].split('·');
 return esc(m[1])+syl.map((s,j)=>`<span class="syl${j%2}">${muteHTML(s)}</span>`).join('')+esc(m[3])}).join('')}
function phraseHTML(text){return String(text).split(/\s+/).map(w=>`<span class="w" data-w="${esc(plain(w).replace(/[^\p{L}'’-]/gu,''))}">${sylHTML(w)}</span>`).join(' ')}
const KIND={lettres:tt('Les lettres'),syllabes:tt('Les syllabes'),mots:tt('Les mots'),phrases:tt('Les phrases'),texte:tt('Le texte')};
const LINES=k=>k==='phrases'||k==='texte';

function groups(list,def){const g=[];list.forEach(x=>{const n=x.group||def;let e=g.find(y=>y[0]===n);if(!e)g.push(e=[n,[]]);e[1].push(x)});return g}
function lectureMenu(){header('Lecture','#');
 view().innerHTML=groups(C.reading,'Lecture').map(([g,ls])=>`<p class="sect">${esc(g)}</p><div class="list">${ls.map(l=>{const s=stars('lecture',l.id),b=bestChrono(l.id);
  return `<button class="item" data-id="${esc(l.id)}"><span class="ic">${l.chrono?'⏱️':'📖'}</span><span class="tx"><b>${esc(l.title)}</b><small>${[l.page?'page '+l.page:'',l.week?'semaine '+l.week:'',b!=null?'⏱ '+fmtTime(b):'',s?'⭐ '+s:''].filter(Boolean).join(' · ')}</small></span></button>`}).join('')}</div>`).join('')+
  `<p class="note">Les syllabes sont en bleu et rouge, les lettres muettes en gris, comme dans le manuel. Touche un mot pour l'entendre.</p>`;
 view().querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>go('#lecture/'+b.dataset.id))}

function lecture(id){const L=C.reading.find(x=>x.id===id);if(!L)return go('#lecture');header(L.title,'#lecture');
 view().innerHTML=voiceWarning(L.lang)+chronoBar(L)+L.sections.map((s,si)=>`<h2 class="kindT">${esc(s.title||KIND[s.kind]||s.kind)}</h2>
  ${LINES(s.kind)?`<div class="phr">${s.items.map((t,j)=>`<div class="rt" data-s="${si}" data-i="${j}">${phraseHTML(t)}<button class="btn" data-say="${si}-${j}" aria-label="Écouter la phrase" style="margin-left:auto;min-height:44px;padding:6px 12px">🔊</button></div>`).join('')}</div>`
   :`<div class="tilesR${s.kind==='lettres'?' letters':''}">${s.items.map((t,j)=>`<button class="rt" data-s="${si}" data-i="${j}" ${s.kind==='lettres'?'':'data-tap="1"'}>${sylHTML(t)}</button>`).join('')}</div>`}`).join('')+
  `<div class="row" style="margin-top:8px"><button class="btn main big" id="readAll">🎤 Je lis tout seul</button></div><div class="fb" id="fb"></div>
  <p class="note">Avec 🎤, chaque case s'allume à son tour : lis-la à voix haute.</p>`;
 const item=(si,j)=>L.sections[si].items[j];
 voxPre(L.sections.flatMap(x=>x.items||[]).slice(0,60),L.lang);
 view().querySelectorAll('[data-tap]').forEach(b=>b.onclick=()=>speak(item(+b.dataset.s,+b.dataset.i),L.lang,.7));
 view().querySelectorAll('.phr .w').forEach(w=>w.onclick=e=>{e.stopPropagation();if(w.dataset.w)speak(w.dataset.w,L.lang,.7)});
 view().querySelectorAll('[data-say]').forEach(b=>b.onclick=e=>{e.stopPropagation();const[si,j]=b.dataset.say.split('-').map(Number);speak(item(si,j),L.lang,.75)});
 $('readAll').onclick=()=>readRun(L);wireChrono(L)}

/* Timed reading (lecture fluence): start, read everything aloud, stop. Each time is kept and synced. */
const fmtTime=s=>{s=Math.round(s);const m=Math.floor(s/60),r=s%60;return m?`${m}'${String(r).padStart(2,'0')}"`:`${r}"`};
const chronoKey=id=>'devoirs.chrono.'+id;
function bestChrono(id){const l=store.get(chronoKey(id),[]);return l.length?Math.min(...l.map(x=>x.s)):null}
function chronoBar(L){const l=store.get(chronoKey(L.id),[]),last=l[l.length-1],best=bestChrono(L.id);
 return `<div class="chrono${L.chrono?' main':''}"><button class="btn big${L.chrono?' main':''}" id="chr">⏱ Chrono</button><span class="clock" id="clock">0"</span>
  <span class="heard" id="chrInfo">${last?`Dernier : ${fmtTime(last.s)}${best!=null?` · Meilleur : ${fmtTime(best)}`:''}`:(L.chrono?'Lis tout le tableau, un adulte lance le chrono.':'')}</span></div>`}
function wireChrono(L){let t0=0,tick=null;const b=$('chr');if(!b)return;
 const prevLeave=leave;leave=()=>{clearInterval(tick);if(prevLeave)prevLeave()};
 b.onclick=()=>{if(!t0){t0=Date.now();b.textContent='■ Stop';b.classList.add('rec');tick=setInterval(()=>{$('clock').textContent=fmtTime((Date.now()-t0)/1000)},250);return}
  clearInterval(tick);const sec=Math.max(1,Math.round((Date.now()-t0)/1000));t0=0;b.textContent='⏱ Chrono';b.classList.remove('rec');
  const before=bestChrono(L.id),l=store.get(chronoKey(L.id),[]);l.push({id:String(Date.now()),d:new Date().toISOString().slice(0,10),s:sec});store.set(chronoKey(L.id),l.slice(-30));
  $('clock').textContent=fmtTime(sec);const better=before!=null&&sec<before;beep(true);
  $('chrInfo').innerHTML=`${better?`<b>${tt('Record battu !')} </b>`:''}${tt('Temps : {t}',{t:fmtTime(sec)})}${before!=null?` · ${tt('Meilleur avant : {t}',{t:fmtTime(before)})}`:''}`;}}

async function readRun(L){const all=[];L.sections.forEach((s,si)=>{if(s.kind!=='lettres')s.items.forEach((t,j)=>all.push({si,j,t}))});
 let k=0,ok=0;const fb=$('fb'),btn=$('readAll');btn.hidden=true;let stop=false;leave=()=>{stop=true;stopListening()};
 const el=x=>view().querySelector(`.rt[data-s="${x.si}"][data-i="${x.j}"]`);
 const step=()=>{if(stop)return;view().querySelectorAll('.rt.cur').forEach(e=>e.classList.remove('cur'));
  if(k>=all.length){endCard(ok,all.length,'lecture',L.id,()=>lecture(L.id),'#lecture');return}
  const x=all[k],e=el(x);e.classList.add('cur');e.scrollIntoView({block:'center',behavior:'smooth'});
  fb.innerHTML=`<div class="row"><button class="btn main big" id="go">🎤 Je lis</button><button class="btn" id="model">🔊 Aide</button><button class="btn" id="skip">Passer ▶</button></div><div class="heard">${k+1} sur ${all.length}</div>`;
  $('model').onclick=()=>speak(x.t,L.lang,.7);$('skip').onclick=()=>{k++;step()};
  $('go').onclick=async()=>{if(!SR){mark(true);return}const g=$('go');g.textContent='● Je t\'écoute…';g.classList.add('rec');
   try{const heard=await listen(L.lang);const j=judge(heard,x.t,L.lang);
    if(j.score>=.7)mark(true);else{beep(false);fb.innerHTML=`<div class="say no">Essaie encore</div><div class="heard">J'ai entendu : « ${esc(j.said||'…')} »</div><div class="row"><button class="btn main" id="re">🎤 Encore</button><button class="btn ok" id="fine">C'était bien ✓</button><button class="btn" id="model2">🔊 Aide</button></div>`;
     $('re').onclick=step;$('fine').onclick=()=>mark(true);$('model2').onclick=()=>speak(x.t,L.lang,.7)}}
   catch(err){fb.innerHTML=`<div class="heard">${micError(err)}</div><div class="row"><button class="btn main" id="re">🎤 Encore</button><button class="btn ok" id="fine">C'était bien ✓</button></div>`;$('re').onclick=step;$('fine').onclick=()=>mark(true)}}};
 const mark=good=>{const e=el(all[k]);if(good){ok++;e.classList.add('done');beep(true)}k++;setTimeout(step,good?450:0)};
 step()}

