/* ---------- Mon personnage: her look, her outfits, the monsters she beat ---------- */
const heroName=()=>String(store.get('devoirs.name','')||'').trim().slice(0,24);
// Which monster brings a ladder entry ("F1" -> 32), to tell her when a locked familiar or theme comes.
const atWin=(e,c)=>ladderOf(c).indexOf(e)+1;
// the monster that brings the next familiar (F) or theme (T) of a category, still to win (0: none left): the first one ahead
// of her, else a skipped one
const nextAt=(c,k)=>{const W=rowsWon(c),n=Math.min(...rowsNext(c),Infinity),L=ladderOf(c).map((e,j)=>e[0]===k&&!W.includes(j+1)?j+1:0).filter(Boolean);return L.find(r=>r>=n)||L[0]||0};
// Familiars and themes, as boxes: what she has first, then what is still hidden (padlock), in the order she will win them.
const orderPicks=l=>l.sort((x,y)=>(y.own-x.own)||(x.n-y.n)).map(x=>x.h).join('');
// what a page of familiars or themes can hold for now: hers, and the ones her class can give (JEU-140)
const pickAll=(T,k,own)=>pickCats().reduce((t,c)=>t+(T[c]||[]).filter((_,i)=>own(c,i)||gearNext(c)&&!rowSoon(c,atWin(k+i,c))).length,0);
// the monsters she can meet first, then the next classes, in order
const rowOrder=(c,n)=>rowSoon(c,n)?n+1000*(1+['CP','CE1','CE2'].indexOf(rowClass(c,n))):n;
const pickCats=()=>Object.keys(CATS).filter(hasGear);
// pform: under each grown familiar, « Petit » and « Grand » to choose its form (JEU-38, Mes familiers only)
function petPicks(pform){const mine=myPets(),cur=myPet(),l=[];
 pickCats().filter(c=>PETS[c]).forEach(c=>PETS[c].forEach((p,i)=>{const m=mine.find(x=>x.cat===c&&x.i===i),n=atWin('F'+i,c),nx=!m&&rowGo(c,n);if(!m&&(!gearNext(c)||rowShut(c,n)))return;
  l.push({own:m?1:0,n:rowOrder(c,n),h:m?((m.grew||petFeteHas(c,i))&&pform?'<div class="pcell">':'')+`<button class="pick" data-pet="${c}:${i}" aria-pressed="${!!cur&&cur.cat===c&&cur.i===i}"><span class="pimg">${petPicture(c,i,m.stage)}</span><b>${esc(p.short)}</b><small>${CATS[c].icon} ${m.grew?tt('a grandi !'):esc(CATS[c].name)}</small></button>`+(m.grew&&pform?`<div class="pform" role="group" aria-label="${esc(p.short)}"><button data-pf="${c}:${i}:1" aria-pressed="${m.stage<2}">${tt('Petit')}</button><button data-pf="${c}:${i}:0" aria-pressed="${m.stage>1}">${tt('Grand')}</button></div>`:'')+((m.grew||petFeteHas(c,i))&&pform?petFeteSwitch(c,i)+'</div>':'')
   :nx?`<button class="pick locked next" data-go="${nx}" aria-label="${tt('Combattre pour le gagner')}"><span class="pimg">${petPicture(c,i,1)}${lockBadge(1)}</span><b>???</b><small>${CATS[c].icon} ${gearWhen(c,n)}</small></button>`
   :`<div class="pick locked"><span class="pimg">${petPicture(c,i,1)}${lockBadge(0)}</span><b>???</b><small>${CATS[c].icon} ${gearWhen(c,n)}</small></div>`})}));
 // PAR-26: the familiar of her first egg comes first, with its own little egg instead of a subject
 const bm=mine.find(x=>x.cat==='bonus');if(bm){const p=PET_BONUS[bm.i];
  l.unshift({own:1,n:0,h:((bm.grew||petFeteHas('bonus',bm.i))&&pform?'<div class="pcell">':'')+`<button class="pick" data-pet="bonus:${bm.i}" aria-pressed="${!!cur&&cur.cat==='bonus'&&cur.i===bm.i}"><span class="pimg">${petPicture('bonus',bm.i,bm.stage)}</span><b>${esc(p.short)}</b><small>🥚 ${bm.grew?tt('a grandi !'):tt('Mon premier œuf')}</small></button>`+(bm.grew&&pform?`<div class="pform" role="group" aria-label="${esc(p.short)}"><button data-pf="bonus:${bm.i}:1" aria-pressed="${bm.stage<2}">${tt('Petit')}</button><button data-pf="bonus:${bm.i}:0" aria-pressed="${bm.stage>1}">${tt('Grand')}</button></div>`:'')+((bm.grew||petFeteHas('bonus',bm.i))&&pform?petFeteSwitch('bonus',bm.i)+'</div>':'')})}
 return `<button class="pick" data-pet="" aria-pressed="${!cur}"><span class="pimg"><span class="none">—</span></span><b>${tt('Aucun')}</b><small>&nbsp;</small></button>`+orderPicks(l)}
function themePicks(){const cur=themeRef(),l=[];
 pickCats().filter(c=>THEMES[c]).forEach(c=>THEMES[c].forEach((t,i)=>{const own=gearState(c).themes.includes(i),n=atWin('T'+i,c),nx=!own&&rowGo(c,n);if(!own&&(!gearNext(c)||rowShut(c,n)))return;
  l.push({own:own?1:0,n:rowOrder(c,n),h:own?`<button class="pick" data-th="${c}:${i}" aria-pressed="${!!cur&&cur.cat===c&&cur.i===i}">${themeSwatch(c,i)}<b>${esc(t.name)}</b><small>${CATS[c].icon} ${esc(CATS[c].name)}</small></button>`
  :nx?`<button class="pick locked next" data-go="${nx}" aria-label="${tt('Combattre pour le gagner')}"><span class="tswbox">${themeSwatch(c,i)}${lockBadge(1)}</span><b>???</b><small>${CATS[c].icon} ${gearWhen(c,n)}</small></button>`
  :`<div class="pick locked"><span class="tswbox">${themeSwatch(c,i)}${lockBadge(0)}</span><b>???</b><small>${CATS[c].icon} ${gearWhen(c,n)}</small></div>`})}));
 return `<button class="pick" data-th="" aria-pressed="${!cur}"><span class="tsw plain"></span><b>${tt('Classique')}</b><small>&nbsp;</small></button>`+orderPicks(l)}
const pickPet=v=>{track('familier_choisi',v?{c:v.split(':')[0],i:+v.split(':')[1]}:{});store.set('devoirs.pet',v?{cat:v.split(':')[0],i:+v.split(':')[1]}:false);companionCat=undefined;companion('')};
const pickTheme=v=>{track('theme_choisi',v?{c:v.split(':')[0],i:+v.split(':')[1]}:{});store.set('devoirs.theme',v?{cat:v.split(':')[0],i:+v.split(':')[1]}:false);applyTheme()};
let persoLater=0;
function persoScreen(){header(heroName()||tt('Mon personnage'),'#');let a=avatar();
 leave=()=>{clearTimeout(persoLater);if(newLook()&&NL.cool)NL.cool()}; // JEU-36: the drawings painted ahead stop when she leaves
 const save=()=>{store.set('devoirs.avatar',a);companionCat=undefined;companion('')};
 const cats=pickCats;
 const row=(k,title,swatch)=>avRow(a,k,title,swatch);
 const draw=()=>{const made=!!store.get('devoirs.avatar',null);
  view().innerHTML=`<div class="moi"><div class="moime"><div class="mascot m-idle" id="bigme">${avatarSVG('',0,a)}</div>${made?'':`<p class="catline">${tt("Crée ton personnage : c'est toi qui combats les monstres !")}</p>`}</div><div class="moirows">
   <div class="nameline"><input id="pname" maxlength="24" value="${esc(heroName())}" placeholder="${tt('Son nom')}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="${tt('Le nom de ton personnage')}"><small>${tt('Le nom de ton personnage')}</small></div>
   ${row('genre',tt('Je suis'))}${row('hair',tt('Ma coiffure'))}${row('hairColor',tt('Mes cheveux'),1)}${row('skin',tt('Ma peau'),1)}${row('outfit',tt('Ma tenue'),1)}</div></div>`; // PAR-102: .moime stays in sight, as in the wardrobe. ART-24 (Glums 26/12): no look per subject any more, her own look is shown everywhere
  const inp=$('pname');inp.addEventListener('input',()=>{const n=inp.value.trim();store.set('devoirs.name',n);$('title').textContent=n||tt('Mon personnage')});
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')inp.blur()});
  view().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;avPick(a,k,b.dataset.v);save();sfx('pop');
   // JEU-36: only her big drawing and the chips change at once
   // (the whole page is drawn again only for boy or girl, or the very first time)
   if(k==='genre'||view().querySelector('.catline')){draw();mascot('happy');return}
   view().querySelectorAll(`[data-k="${k}"]`).forEach(c=>c.setAttribute('aria-pressed',String(a[k]===c.dataset.v)));
   $('bigme').innerHTML=avatarSVG('',0,a);mascot('happy');clearTimeout(persoLater);
   persoLater=setTimeout(()=>{if(!$('bigme'))return;
    if(k!=='hair')view().querySelectorAll('.hairc').forEach(c=>c.querySelector('.hhead').outerHTML=avPic(a,c.dataset.k,c.dataset.v)); // the small pictures take her new colours
    if(newLook())avatarSVG('',0,a,{warm:1})},450)});
  view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  // the other hairstyles are painted ahead, in the background, so the first tap on one is quick (new look)
  if(newLook())avatarSVG('',0,a,{warm:1});
  fitPerso();document.fonts&&document.fonts.ready.then(()=>setTimeout(fitPerso,0))};
 draw()}
/* ---------- Mes familiers, Mes thèmes, Mon bestiaire (home tiles since 4.40, Glums): what she has, and what is still
   to win under a padlock (open for what her next victory brings: a tap goes to that fight) ---------- */
function petsScreen(){header(tt('Mes familiers'),'#');
 const draw=()=>{const n=myPets().length,all=pickAll(PETS,'F',(c,i)=>gearState(c).pets.includes(i))+(petBonus()?1:0);
  view().innerHTML=`<div class="pagehero"><div class="mascot m-idle" id="bigme">${avatarSVG('')}</div></div>
   <p class="pageline">${n?(n>1?tt("{n} familiers sur {all} · touche-en un pour qu'il t'accompagne",{n,all}):tt("{n} familier sur {all} · touche-en un pour qu'il t'accompagne",{n,all})):tt('Bats des monstres pour gagner ton premier familier !')}</p>
   <div class="picks full">${petPicks(true)}</div>`;
  view().querySelectorAll('[data-pet]').forEach(b=>b.onclick=()=>{pickPet(b.dataset.pet);sfx('pop');draw();mascot('party')});
  view().querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{const [c,i,sm]=b.dataset.pf.split(':');setPetSmall(c,+i,sm==='1');track('familier_forme',{c,i:+i,f:sm==='1'?'petit':'grand'});companionCat=undefined;companion('');sfx('pop');draw();mascot('happy')});
  view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));petFeteWire(()=>{draw();mascot('happy')});
  fitPerso();document.fonts&&document.fonts.ready.then(()=>setTimeout(fitPerso,0))};
 draw()}
function themesScreen(){header(tt('Mes thèmes'),'#');
 const draw=()=>{const n=pickCats().reduce((t,c)=>t+(THEMES[c]?gearState(c).themes.length:0),0),all=pickAll(THEMES,'T',(c,i)=>gearState(c).themes.includes(i));
  view().innerHTML=`<p class="pageline">${n?(n>1?tt("{n} thèmes sur {all} · touche-en un pour changer tout l'écran",{n,all}):tt("{n} thème sur {all} · touche-en un pour changer tout l'écran",{n,all})):tt('Bats des monstres pour gagner ton premier thème !')}</p>
   <div class="picks full thg">${themePicks()}</div>`;
  view().querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{pickTheme(b.dataset.th);sfx('swish');draw()});
  view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  fitPerso();document.fonts&&document.fonts.ready.then(()=>setTimeout(fitPerso,0))};
 draw()}
// one category at a time (tabs), every monster of its ladder: beaten ones in colour with their name
function bestiaryScreen(cat){header(tt('Mon bestiaire'),'#');const cats=Object.keys(CATS).filter(isShown);
 if(!cats.includes(cat))cat=store.get('devoirs-local.best',cats[0]);if(!cats.includes(cat))cat=cats[0];store.set('devoirs-local.best',cat);
 const grid=(lang)=>{const n=Math.max(monShown(cat,lang),gotTop(cat,lang)); /* JEU-180 */
  return `<div class="mgrid">${Array.from({length:n},(_,L)=>monCell(L,cat,lang,1)).join('')}</div>`};
 // LOC-19: the monsters beaten in another curriculum stay here, under its name, to look at
 const others=progsOf(cat).filter(p=>p&&p!==progHere()).map(p=>[p,gotLevels(cat,p)]).filter(x=>x[1].length);
 const v=beaten(cat),old=cat==='orthographe'?level('dictee','fr-FR'):0;
 view().innerHTML=`<div class="besttabs">${cats.map(c=>`<button class="chip" data-go="#bestiaire/${c}" aria-pressed="${c===cat}">${CATS[c].icon} ${esc(CATS[c].name)}</button>`).join('')}</div>
  <p class="pageline">${pl(v,tt('{n} monstre battu',{n:v}),tt('{n} monstres battus',{n:v}))}</p>
  ${langCat(cat)?catLangs(cat).map(l=>{const n=gotN(cat,l);return `<p class="mlang">${langRow(cat,l)} · ${n>1?tt('{n} battus',{n}):tt('{n} battu',{n})}</p>${grid(l)}`}).join(''):grid()}${old?`<p class="mlang">${LANGS['fr-FR'].flag} ${tt('Les monstres des nombres')} · ${old>1?tt('{n} battus',{n:old}):tt('{n} battu',{n:old})}</p><div class="mgrid">${Array.from({length:old},(_,L)=>`<div class="ms got"><span>${monsterSVG(L,'dictee','fr-FR')}</span><small>${esc(monsterName(L,'dictee','fr-FR'))}</small></div>`).join('')}</div>`:''}${others.map(([p,G])=>`<p class="mlang">${UI_LANGS[progLang(p)].flag} ${UI_LANGS[progLang(p)].name} · ${G.length>1?tt('{n} battus',{n:G.length}):tt('{n} battu',{n:G.length})}</p><div class="mgrid">${G.map(L=>`<div class="ms got"><span>${monsterSVG(L,cat)}</span><small>${esc(monsterName(L,cat))}</small></div>`).join('')}</div>`).join('')}`;
 icoify(view());learnedWire(cat); // JEU-91: a beaten monster recalls what it taught
 view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))}
// One line per text in each box (Glums): same letter size for every box of a row, as big as fits.
function fitPerso(){view().querySelectorAll('.picks.two,.picks.full,.looks').forEach(g=>{
 const B=[...g.querySelectorAll('b')],S=[...g.querySelectorAll('small')],over=l=>l.some(e=>e.scrollWidth>e.clientWidth+.5);
 // the biggest size from max down to min where no text overflows its box. 4.102 (TEC-09): the first guess comes from how
 // much the widest text is too wide (text width follows the font size), then one step at a time: 2 or 3 layouts instead of
 // up to 6 per row, same result.
 const fit=(els,k,max,min)=>{let z=max;g.style.setProperty(k,z+'px');if(z<=min||!over(els))return;
  const r=Math.max(...els.map(e=>e.clientWidth?e.scrollWidth/e.clientWidth:1));z=Math.max(min,Math.min(max-1,Math.floor(max/r)));g.style.setProperty(k,z+'px');
  if(over(els)){while(z>min&&over(els))g.style.setProperty(k,(--z)+'px');return}
  while(z+1<max){g.style.setProperty(k,(z+1)+'px');if(over(els)){g.style.setProperty(k,z+'px');return}z++}};
 if(g.classList.contains('two')){g.style.setProperty('--pb','14px');g.style.setProperty('--ps','12px');g.style.setProperty('--cw','108px');
  const need=Math.max(...B.map(e=>e.scrollWidth),...S.map(e=>e.scrollWidth))+12;g.style.setProperty('--cw',Math.min(160,Math.max(108,need))+'px');
  fit(B,'--pb',14,11);fit(S,'--ps',12,10)}
 else if(g.classList.contains('full')){fit(B,'--pb',15,10);fit(S,'--ps',12,9)}
 else{fit(B,'--pb',17,11);fit(S,'--ps',14,9)}})}
window.addEventListener('resize',()=>{if(!['#perso','#familiers','#themes','#garderobe'].includes(location.hash))return;clearTimeout(fitPerso._t);fitPerso._t=setTimeout(fitPerso,120)});

/* ---------- Ma garde-robe: she dresses her own character ---------- */
// A picture of one thing, cropped to its drawing (things are drawn where they sit on her body).
// Glums 03:44: the wardrobe shows the item on its own (the 4.32 crops of her wearing it confused Chloé), so the drawings stay
// the items drawn alone by AI (NL.wear, art/item), else the code drawings.
function wearPicture(x,locked){const nw=newLook()&&NL.wear&&NL.wear(x.c,x.s,x.j,avatar().body,locked);if(nw)return `<svg viewBox="0 0 100 100" class="itm" aria-hidden="true">${nw}</svg>`;
 const a=avatar(),d=x.s==='robe'?robeSVG(ROBES[x.c][x.j][1]):x.s==='shoes'?shoeSVG(SHOES[x.c][x.j][1],a.skin):eqd(x.c,x.j,2);
 return `<svg viewBox="0 0 120 160" class="itm fitbox" aria-hidden="true"><g class="fit">${d}</g></svg>`}
function fitBoxes(root){root.querySelectorAll('svg.fitbox').forEach(sv=>{try{const b=sv.querySelector('g.fit').getBBox(),m=Math.max(b.width,b.height)*.12+2,w=Math.max(b.width,b.height)+2*m;
 sv.setAttribute('viewBox',`${b.x+b.width/2-w/2} ${b.y+b.height/2-w/2} ${w} ${w}`)}catch(e){}})}
const wearName=x=>x.s==='robe'?robeName(x.c,x.j):x.s==='shoes'?shoeName(x.c,x.j):itemName(x.c,x.j);
// JEU-122 (Glums 26/12): a tab per place of the body, a picture and a word, instead of one long page; both hands together.
let wTab='';
const WTABS=()=>[{s:['head'],i:'1f452',n:tt('Tête')},{s:['face'],i:'1f453',n:tt('Yeux')},{s:['neck'],i:'1f9e3',n:tt('Cou')},{s:['body'],i:'1f9e5',n:tt('Dessus')},{s:['back'],i:'1f392',n:tt('Dos')},
 {s:['lhand','rhand'],i:'270b',n:tt('Mains')},shortsOn()?{s:['robe'],i:'1f455',n:tt('Ensemble')}:{s:['robe'],i:'1f457',n:tt('Robe')},{s:['shoes'],i:'1f45f',n:tt('Chaussures')}];
function wardrobeTab(k){const B=[...view().querySelectorAll('[data-wt]')];if(!B.length)return;const t=WTABS().find(x=>x.s.includes(k)&&B.some(b=>b.dataset.wt===x.s[0]))||WTABS().find(x=>x.s[0]===B[0].dataset.wt);wTab=t.s[0];
 B.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.wt===wTab)));
 const G=[...view().querySelectorAll('.wgrp')];G.forEach(g=>g.hidden=!t.s.includes(g.dataset.wg));
 const on=G.filter(g=>!g.hidden);on.forEach(g=>g.classList.toggle('alone',on.length<2)); // the title only says which hand
 fitPerso()}
function wardrobeScreen(){header(tt('Ma garde-robe'),'#');
 const o={};Object.entries(myOutfit()).forEach(([k,x])=>o[k]=outfitId(x));
 const save=()=>{store.set('devoirs.outfit',o);companionCat=undefined;companion('')};
 const draw=()=>{const have=wardrobe(),cur=myOutfit(),n=Object.keys(cur).length;
  // what she has not won yet, as silhouettes with the monster that brings it and a padlock; the next one in each category has an open padlock and leads to the test
  const locked=[];Object.keys(EQUIP).filter(c=>hasGear(c)&&gearNext(c)).forEach(c=>{const st=gearState(c),NX=rowsNext(c); // open padlock: what her very next victory there brings
   EQUIP[c].forEach((_,j)=>{if(!st.acc.includes(j)){const n=atWin('A'+j,c);if(n&&!rowShut(c,n))locked.push({s:slotOf(c,j),c,j,n,next:NX.includes(n)})}});
   (ROBES[c]||[]).forEach((_,j)=>{if(!st.robes.includes(j)){const n=atWin('R'+j,c);if(n&&!rowShut(c,n))locked.push({s:'robe',c,j,n,next:NX.includes(n)})}});
   (SHOES[c]||[]).forEach((_,j)=>{if(!st.shoes.includes(j)){const n=atWin('C'+j,c);if(n&&!rowShut(c,n))locked.push({s:'shoes',c,j,n,next:NX.includes(n)})}})});
  locked.sort((a,b)=>rowOrder(a.c,a.n)-rowOrder(b.c,b.n));
  view().innerHTML=`<div class="wrd"><div class="wrdme"><div class="mascot m-idle" id="bigme">${avatarSVG('')}</div></div><div class="wrdlist">
   <div class="wtabs">${WTABS().filter(t=>t.s.some(sl=>have.some(x=>x.s===sl)||locked.some(x=>x.s===sl))).map(t=>`<button data-wt="${t.s[0]}"><img src="art/bord/lw/${t.i}.webp" alt="">${t.n}</button>`).join('')}</div>
   ${OUTFIT_SLOTS.map(([sl,label])=>{if(sl==='robe'&&shortsOn())label=tt('Mon ensemble');const l=have.filter(x=>x.s===sl),lk=locked.filter(x=>x.s===sl);if(!l.length&&!lk.length)return '';
    return `<div class="wgrp" data-wg="${sl}"><p class="sect">${label}</p><div class="picks full wr">${l.map(x=>`<button class="pick wpick" data-w="${sl}|${outfitId(x)}" aria-pressed="${o[sl]===outfitId(x)}"><span class="pimg">${wearPicture(x)}</span><b>${esc(cap(wearName(x)))}</b><small>${CATS[x.c].icon} ${esc(CATS[x.c].name)}</small></button>`).join('')}${lk.map(x=>x.next
     ?`<button class="pick wpick locked next" data-go="${gearGo(x.c)}" aria-label="${tt('Combattre pour le gagner')}"><span class="pimg">${wearPicture(x,1)}${lockBadge(1)}</span><b>???</b><small>${CATS[x.c].icon} ${gearWhen(x.c,x.n)}</small></button>`
     :`<div class="pick wpick locked"><span class="pimg">${wearPicture(x,1)}${lockBadge(0)}</span><b>???</b><small>${CATS[x.c].icon} ${gearWhen(x.c,x.n)}</small></div>`).join('')}</div></div>`}).join('')}</div></div>`;
  fitBoxes(view());icoify(view()); // before the tabs: a hidden drawing has no size
  wardrobeTab(wTab);document.fonts&&document.fonts.ready.then(()=>setTimeout(fitPerso,0));
  view().querySelectorAll('[data-wt]').forEach(b=>b.onclick=()=>{sfx('pop');wardrobeTab(b.dataset.wt)});
  view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
  // 4.102 (backlog TEC-09): a tap only changes what it touches, the pressed boxes of that place and the big character.
  // Redrawing the 75 boxes and their 200 drawings on every tap took about 6 s on a slow iPad (CPU / 6).
  view().querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const [sl,id]=b.dataset.w.split('|');if(o[sl]===id){delete o[sl];sfx('swish')}else{o[sl]=id;sfx('pop')}save();
   view().querySelectorAll('[data-w]').forEach(x=>{const [s2,i2]=x.dataset.w.split('|');if(s2===sl)x.setAttribute('aria-pressed',String(o[sl]===i2))});
   const me=$('bigme');if(me)me.innerHTML=avatarSVG('');mascot('happy')});
  // 4.63 (Glums): no « Tout enlever » button; a tap on a worn thing still takes it off.
  };
 // JEU-77: « Je le mets ! » puts it on at once; the wardrobe opens to show it worn (a tap still takes it off)
 const nw=window._wrdNew;if(nw){const [sl,id]=nw.split('|');if(sl&&id){o[sl]=id;save()}}
 draw();
 // 4.104 (PAR-01): coming from the present of the first launch, the thing she has just won glows, in view
 if(nw){const b=view().querySelector(`[data-w="${CSS.escape(nw)}"]`);window._wrdNew=null;if(b){wardrobeTab(nw.split('|')[0]);b.classList.add('fresh');setTimeout(()=>b.scrollIntoView({behavior:'smooth',block:'center'}),300);mascot('happy');sfx('pop')}}}


// PAR-32 (Glums 22/12): after « Je le mets ! », Gribouille showed the new thing in the wardrobe, on a first-launch profile.
// JEU-77: no longer called, the thing is already on her (kept for a later tip)
function wearTipMaybe(b){const x=store.get('devoirs.ftue',null);if(!x||!x.place||typeof guideTip!=='function')return;
 const seen=store.get('devoirs.guide',null)||[];if(seen.includes('wear'))return;store.set('devoirs.guide',[...seen,'wear']);
 setTimeout(()=>{if(b.isConnected&&location.hash==='#garderobe')guideTip(wearSay(),'.wpick.fresh','point')},700)}
function wearSay(){return tt('Le voici ! Touche-le pour le mettre.')}
// JEU-94 (25/12): her very first piece of clothing goes on straight away, from the end of the fight, without a visit of
// the wardrobe (nothing to choose there yet); the wardrobe is shown at the second one, when there is a choice (its own
// sentence comes on that first visit, 36-explications.js)
function wearFirst(){return wardrobe().length===1}
// ART-24: her own look with one new thing tried on (the reveal of a reward), and a little joy when she puts it on
function avatarTry(cat,r,opt){const sl=r.kind==='item'?slotOf(cat,r.j):r.kind,id=cat+':'+r.j,it=wardrobe().find(x=>x.s===sl&&outfitId(x)===id),o=Object.assign({},myOutfit());if(it)o[sl]=it;
 return avatarSVG('',0,null,Object.assign({outfit:o},opt||{}))}
function wearJoy(el){if(!el)return;el.innerHTML=avatarSVG('');el.classList.remove('wearjoy');void el.offsetWidth;el.classList.add('wearjoy');sfx('good');mascot('happy')}
function wearNow(slot,id){const o={};Object.entries(myOutfit()).forEach(([k,x])=>o[k]=outfitId(x));o[slot]=id;store.set('devoirs.outfit',o);companionCat=undefined;companion('');sfx('pop');track('habit_mis',{i:id})}

/* ART-26 (Glums 26/12): a child who cannot read yet chooses the hairstyle by sight: each hairstyle is a small head drawn
   with her own character (her skin, hair colour, boy or girl), its name kept small underneath (one word per button, Glums:
   « on ne comprend plus ce qu'il faut faire » with icons alone). The faces of joy and sadness are hidden in the heads.
   Used by Mon personnage (17) and the character made at the first launch (21). */
// JEU-123: girl and boy as a small whole character too, each with a usual hairstyle and outfit, in her own colours
function avPic(a,k,v){const see=(o,box)=>avatarSVG('',0,Object.assign({},a,o),{noPet:true,outfit:{}}).replace(/viewBox="[^"]*"/,`viewBox="${box}"`);
 if(k==='hair')return `<span class="hhead" aria-hidden="true">${see({hair:v},v==='pompons'?'5 2 106 106':'16 14 88 88')}</span>`;
 if(k==='genre')return `<span class="hhead body" aria-hidden="true">${see(v==='m'?{genre:v,hair:'brosse',body:'short'}:{genre:v,hair:'long',body:'robe'},'-14 0 152 156')}</span>`;
 return ''}
function avRow(a,k,title,sw){const pics=k==='hair'||k==='genre';
 return `<p class="sect">${title}</p><div class="chips${pics?' hairs':''}">${(k==='hair'?hairsOf(a).map(h=>AV_OPT.hair.find(o=>o[0]===h)).filter(Boolean):AV_OPT[k]).map(([v,l])=>`<button class="chip${sw?' sw':''}${pics?' hairc':''}" data-k="${k}" data-v="${v}" aria-pressed="${a[k]===v}" ${sw?`style="--c:${v}" aria-label="${l||tt('couleur')}"`:''}>${sw?'':pics?`${avPic(a,k,v)}<small>${esc(l)}</small>`:esc(l)}</button>`).join('')}</div>`}
