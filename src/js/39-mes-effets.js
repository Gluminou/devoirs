/* ---------- JEU-67: Mes effets ---------- */
/* Glums (23/12, « il faut une catégorie pour les effets de combat »): a page of their own, opened from a tile among the
   treasures of the home page, like Mes thèmes or Mes mini-jeux. Her character faces a wooden target; the effects she has
   won are listed by subject, the others are shadows with a padlock. JEU-152 (Glums' « Oui », 26/12): a tap only tries the
   effect on the target, « Je le choisis ! » makes it hers for the fights, and the page always shows which one is chosen.
   The bench (character, target, button) stays at the top while the list scrolls. Which effects a subject has comes from
   her own ladder (E entries, effects given at once included), never from a fixed list, so the page follows any change of
   the ladder. Function declarations only. */
// the effects a subject can bring her: won, still in her ladder, or given at once (fxbonus)
function fxAllOf(cat){if(!FX[cat]||!CATS[cat])return [];const js=new Set([...gearState(cat).fx,...ladderOf(cat).filter(e=>e[0]==='E').map(e=>+e.slice(1)),...fxBonus(cat).map(e=>+e.slice(1))]);
 return [...js].sort((a,b)=>a-b).map(j=>fxOf(cat,j)).filter(Boolean)}
function fxCats(){return shown().filter(c=>fxAllOf(c).length)}
// the home tile: up to three effects she has won
// ART-35 (26/12): the icons with a face; the effects without one keep their three motifs in a triangle (JEU-100)
function fxTri(f){if(FX2.dessine(f))return '<span class="fxq">'+fxFun(f)+'</span>';const G=fxGlyphs(f),P=G[0]==='confetti'?[[1,-9.5,12],[-6.5,1.5,-28],[6,8,-8]]:[[0,-6.2,0],[-7.2,6,-10],[7.2,6,10]];
 return '<span class="fxq"><svg viewBox="-16.5 -16.5 33 33" aria-hidden="true">'+P.map(([x,y,r],k)=>{const g=G[k%G.length];return '<g transform="translate('+x+' '+y+') rotate('+r+') scale('+(g==='confetti'?1.45:.95)+')">'+fxGlyph(g,f.c[k%f.c.length],20).replace(/<svg[^>]*>|<\/svg>/g,'')+'</g>'}).join('')+'</svg></span>'}
// JEU-101 back to three drawings (Glums 26/12): the last three effects, each in its own square, so nothing runs over
function fxTile(tile){return tile('#effets','--t-fx',myFx().slice(-3).map(f=>`<span class="stk fxk">${fxTri(f)}</span>`).join('')+(myFx().length?'':fxCats().slice(0,1).map(c=>`<span class="stk fxk soon"><span class="soonp">${fxTri(fxAllOf(c)[0])}</span></span>`).join('')),tt('Mes effets')+(fxUnseen()?`<em class="tnew">${tt('Nouveau !')}</em>`:''))} // « Nouveau ! » beside the title, not among the drawings: counted as one of them, it pushed them out of the tile
// an icon hops once (.vif), a character jumps for joy
function fxLive(e){if(!e)return;e.classList.remove('vif');void e.getBoundingClientRect();e.classList.add('vif')}
function fxJoy(e){if(e&&e.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)e.animate([{transform:'none'},{transform:'scale(1.1,.9)'},{transform:'translateY(-16px) scale(.96,1.06)'},{transform:'scale(1.05,.95)'},{transform:'none'}],{duration:450,easing:'ease-out'})}
// the wooden target takes an effect (null = the classic star of a child who has not chosen any); returns when it is hit (ms)
function fxTry(f,host,me,mon){const A=fxMid(me,.45),B=fxMid(mon,fxAim()),hit=()=>{mon.classList.remove('hit');void mon.offsetWidth;mon.classList.add('hit')};let t;
 if(FX2.has(f))return fxPlay(f,host,A,B,{me,mon});
 if(f)t=fxPlay(f,host,A,B);
 else{const H=host.getBoundingClientRect(),e=document.createElement('i');t=matchMedia('(prefers-reduced-motion: reduce)').matches?0:380;e.className='fx2p';e.style.cssText=`left:${A.x-H.left-17}px;top:${A.y-H.top-17}px;width:34px;height:34px;z-index:6`;e.innerHTML=FX2.fx2Star('#FDD835');host.appendChild(e);
  if(e.animate)e.animate([{transform:'none'},{transform:`translate(${(B.x-A.x)/2}px,${(B.y-A.y)/2-46}px) rotate(200deg) scale(1.15)`},{transform:`translate(${B.x-A.x}px,${B.y-A.y}px) rotate(400deg)`}],{duration:t||1,easing:'linear',fill:'both'});setTimeout(()=>e.remove(),t+20);setTimeout(()=>sfx('hit'),Math.max(0,t-20))}
 setTimeout(hit,t);return t}
function fxScreen(){header(tt('Mes effets'),'#');const l=myFx(),mine=new Set(l.map(fxKey)),n=l.length,cats=fxCats(),de=v=>v?fxOf(v.split(':')[0],+v.split(':')[1]):null,nom=v=>v?cap(fxName(de(v))):tt('Classique');
 let cur=fxCur(),own=cur?fxKey(cur):'',vu=own,tour=0;
 const card=(v,ok)=>ok?`<button class="fxcard${v===own?' own':''}${v===vu?' try':''}" data-fx="${v}" aria-pressed="${v===own}">${fxFun(de(v))}<b>${esc(nom(v))}</b>${v===own?FX_TICK:''}</button>`
  :`<div class="fxcard locked"><span class="fxbw"><span class="fxbig">${fxFun(de(v))}</span>${lockBadge(0)}</span><b>???</b></div>`;
 view().innerHTML=`<div class="fxpage"><div class="fxbench"><div class="duel fxstage"><div class="mascot m-wave">${avatarSVG('')}</div><div class="monster fxdummy">${fxTargetSVG()}</div></div><div class="fxnow" aria-live="polite"></div></div>
  <p class="note">${n?tt('Touche un effet pour le voir, puis choisis celui de tes combats.'):tt('Bats des monstres pour gagner tes effets de combat.')}</p><div class="fxlist"></div></div>`;
 fxSee([...mine]);const d=view().querySelector('.fxstage'),me=d.querySelector('.mascot'),mon=d.querySelector('.fxdummy');
 const list=()=>{view().querySelector('.fxlist').innerHTML=(n?`<div class="fxgrid">${card('',1)}</div>`:'')+cats.map(c=>`<p class="sect">${SECTIONS[c]?SECTIONS[c][0]+' ':''}${esc(CATS[c].name)}</p><div class="fxgrid">${fxAllOf(c).map(f=>card(fxKey(f),mine.has(fxKey(f)))).join('')}</div>`).join('');
  view().querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{const v=b.dataset.fx,k=++tour;vu=v;view().querySelectorAll('.fxcard.try').forEach(x=>x.classList.remove('try'));b.classList.add('try');now();fxLive(b.querySelector('.fun'));sfx('ok');
   d.querySelectorAll('.fxlayer,.fx2layer').forEach(x=>x.remove());[me,mon].forEach(e=>e.getAnimations&&e.getAnimations().forEach(a=>a.cancel()));
   // her right-answer sound first, then the effect, as in a fight
   Promise.all([FX2.charge(de(v)),new Promise(o=>setTimeout(o,FX_AFTER_BIP))]).then(()=>{if(k===tour&&d.isConnected)fxTry(de(v),d,me,mon)})})};
 const now=()=>{const z=view().querySelector('.fxnow');if(!n){z.remove();return}z.innerHTML=fxFun(de(vu))+`<b>${esc(nom(vu))}</b>`+(vu===own?`<span class="fxown">${FX_TICK}${tt('Choisi')}</span>`:`<button class="btn main" id="fxkeep">${tt('Je le choisis !')}</button>`);fxLive(z.querySelector('.fun'));
  if($('fxkeep'))$('fxkeep').onclick=()=>{own=vu;store.set('devoirs.fx',own);track('effet_choisi',own?{c:own.split(':')[0],i:+own.split(':')[1]}:{});sfx('pop');setTimeout(()=>sfx('fanfare',.4),250);list();now();fxJoy(me)}};
 list();now()}
