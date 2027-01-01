/* JEU-207 (Glums 01/01/2027, video on the iPad: « on ne sait pas lequel c'est ni quel est le contexte exact, s'agit-il d'un défi,
   d'un exercice déjà fait, d'un exercice pour réveiller un monstre ») : an exercise says why she is in it, without a word to read.
     1. it opens on a card (whyCard): the drawing and the name of the exercise, and its reason, one colour and one picture each;
     2. then the reason stays at the end of the row of dots (whyGoal): what she is walking to.
   Four reasons, always read from the real state, whatever the button that opened it:
     wake = a sleeping monster waits for this exercise; defi = it finishes a challenge of the day (any exercise of the subject
     does, missionMark); top = already mastered; free = the next level of the exercise. */
function whyLang(cat,id){return cat==='lecture'?String(id).split('|')[0]:cat==='orthographe'?orthLang(id):cdSub(cat,id)||''}
function whyOf(cat,id){const lang=whyLang(cat,id),m=missionToday(),i=m?m.list.findIndex((x,k)=>x.c===cat&&(!x.l||x.l===lang)&&!m.done.includes(k)):-1,d=i<0?null:{m,i};
 if(cdPending(cat,id)){const c=cdOf(cat,cdSub(cat,id));return{k:'wake',L:c.L,sub:cdSub(cat,id)||undefined,left:c.ex.filter(e=>!e.ok).length,n:c.ex.length,d}}
 if(d)return{k:'defi',d};
 if(cat==='lecture'&&window.LECT){const [l,e]=String(id).split('|'),lv=LECT.exStep(l,e);return{k:lv.had?'top':'free',lv}}
 const last=exLast(cat,id),cur=Math.floor(+store.get(exKey(cat,id),-1)),lv={step:Math.min(Math.max(0,cur),last),last,had:cur>last};
 return{k:cur>last?'top':'free',lv}}
function whyStars(d,cls){return d.m.list.map((x,j)=>misStar(d.m.done.includes(j),j===d.i?'now':'')).join('')}
// asleep for good: the drawings have their eyes open, so the monster is in bed, the quilt pulled up over its eyes
const WHY_DEEP=['maths24','maths30','lecture10','lecture26']; // their eyes are on top of their heads
function whyBed(L,cat,lang){const k='stroke="#2B1E3F" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"',moon=(x,y,r)=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M4 -9A9 9 0 1 0 9 5A7.5 7.5 0 0 1 4 -9Z" fill="#FFE08A"/>`,st=(x,y)=>`<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`;
 return `<span class="wbed${WHY_DEEP.includes(cat+L)?' deep':''}"><svg class="wb1" viewBox="0 0 200 190"><path d="M14 180V58Q14 26 46 26H154Q186 26 186 58V180Z" fill="#C98548" ${k}/><path d="M28 180V64Q28 40 52 40H148Q172 40 172 64V180Z" fill="#E0A468"/><rect x="34" y="52" width="132" height="62" rx="26" fill="#fff" ${k}/></svg>
  <span class="wclip"><span class="monster">${monsterSVG(L,cat,lang)}</span></span>
  <svg class="wb2" viewBox="0 0 200 190"><path class="wq" d="M8 168V112Q8 92 30 90Q100 78 170 90Q192 92 192 112V168Q192 182 178 182H22Q8 182 8 168Z" fill="#7C6BE0" ${k}/><path class="wq" d="M8 120V110Q8 88 30 86Q100 74 170 86Q192 88 192 110V120Q100 102 8 120Z" fill="#EDE9FF" ${k}/>${moon(50,148,0)}${moon(146,144,20)}${st(80,136)}${st(104,160)}${st(122,132)}${st(28,136)}${st(172,166)}</svg>
  <span class="zzz"><i>z</i><i>z</i><i>Z</i></span></span>`}
// a wide drawing starts lower in its square: it is slid up so that the top of its head shows above the quilt, no more
function whyTuck(root){root.querySelectorAll('.wbed .monster').forEach(m=>{const im=m.querySelector('image');if(!im)return;const i=new Image();
 i.onload=()=>m.style.setProperty('--up',Math.max(0,1-i.naturalHeight/i.naturalWidth).toFixed(3));i.src=im.getAttribute('href')})}
function whyPic(w,cat){return w.k==='wake'?whyBed(w.L,cat,w.sub)
 :w.k==='defi'?`<span class="wstar">${misStar(true)}</span>`:w.k==='top'?'<span class="wtop">🏆</span>':''}
// the end of the row of dots
function whyGoal(cat,id){const w=whyOf(cat,id);return{k:w.k,h:`<span class="wgoal" aria-hidden="true">${whyPic(w,cat)||`<span class="wlv"><svg viewBox="0 0 48 48"><path d="M13 44V6" stroke="#2B1E3F" stroke-width="5" stroke-linecap="round"/><path d="M14 7H42L34 17L42 27H14Z" fill="#86EFAC" stroke="#2B1E3F" stroke-width="3.4" stroke-linejoin="round"/></svg><b>${w.lv.last?w.lv.step+1:''}</b></span>`}</span>`}}
// the opening card: 2 seconds, a touch goes on at once
const WHY_C={wake:['#4C3A9E','#33256F'],defi:['#F08A00','#B86300'],top:['#24965F','#1A7147'],free:['#2F6FDB','#1F4E9E']};
// « Recommencer » does not show it again; neither do the robots that play the app (they set __why to see it)
let whySkip=0;
function whyCard(cat,id,title,then){if(Date.now()-whySkip<2000||(navigator.webdriver&&!window.__why)){whySkip=0;return then()}
 const w=whyOf(cat,id),el=document.createElement('button'),[a,b]=WHY_C[w.k],lv=w.lv;el.className='whyc w-'+w.k;el.type='button';view().innerHTML='';
 const t=w.k==='wake'?tt('Réveille-moi !'):w.k==='defi'?tt('Défi du jour'):w.k==='top'?tt('Déjà réussi !'):lv.last?tt('Niveau {n}',{n:lv.step+1}):tt('Exercice');
 el.innerHTML=`<span class="ribbon">${ribbonSVG(a,b)}<span>${t}</span></span>
  <span class="wduo"><span class="wwhy">${w.k==='defi'?`<span class="wstars">${whyStars(w.d)}</span>`:w.k==='free'?`<img src="${GUIDE.img('wave')}" alt="">`:whyPic(w,cat)}</span>
  <span class="excard"><span class="ic" aria-hidden="true">${exIcon(cat,cat==='lecture'?String(id).split('|').pop():id)}</span><b>${esc(title)}</b>${lv?exBar(lv):w.k==='wake'&&w.n>1?`<span class="wzs">${Array.from({length:w.n},(_,j)=>`<i class="${j<w.n-w.left?'on':''}"></i>`).join('')}</span>`:''}</span></span>
  <span class="wgo" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M16 8L38 24L16 40Z" fill="#FFC93C" stroke="#2B1E3F" stroke-width="4" stroke-linejoin="round"/></svg></span>`;
 let ok=false;const off=()=>{ok=true;clearTimeout(whyT);el.classList.add('out');setTimeout(()=>el.remove(),250)},end=()=>{if(ok)return;off();then()};
 el.setAttribute('aria-label',t+' '+title);el.onclick=end;leave=off;let whyT=0; // leaving the page (back gesture) cancels it
 document.body.appendChild(el);whyTuck(el);if(!whyCard.still)whyT=setTimeout(end,2200)}
