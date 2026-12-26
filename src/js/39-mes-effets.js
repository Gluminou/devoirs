/* ---------- JEU-67: Mes effets ---------- */
/* Glums (23/12, « il faut une catégorie pour les effets de combat »): a page of their own, opened from a tile among the
   treasures of the home page, like Mes thèmes or Mes mini-jeux. Her character faces a straw target; the effects she has
   won are listed by subject: a tap shows the effect on the target and makes it her effect for the fights. The others are shadows with a padlock. Which effects a subject has comes from
   her own ladder (E entries, effects given at once included), never from a fixed list, so the page follows any change of
   the ladder. Function declarations only. */
// the effects a subject can bring her: won, still in her ladder, or given at once (fxbonus)
function fxAllOf(cat){if(!FX[cat]||!CATS[cat])return [];const js=new Set([...gearState(cat).fx,...ladderOf(cat).filter(e=>e[0]==='E').map(e=>+e.slice(1)),...fxBonus(cat).map(e=>+e.slice(1))]);
 return [...js].sort((a,b)=>a-b).map(j=>fxOf(cat,j)).filter(Boolean)}
function fxCats(){return shown().filter(c=>fxAllOf(c).length)}
// the home tile: up to three effects she has won
// JEU-100 (Glums 25/12): the tile showed up to nine small motifs that ran over « Mes mini-jeux ». Now one effect, the
// newest, its three motifs in a triangle inside a square, as big as the drawings of the other tiles (JEU-101)
function fxTri(f){const G=fxGlyphs(f),P=G[0]==='confetti'?[[1,-9.5,12],[-6.5,1.5,-28],[6,8,-8]]:[[0,-6.2,0],[-7.2,6,-10],[7.2,6,10]];
 return '<span class="fxq"><svg viewBox="-16.5 -16.5 33 33" aria-hidden="true">'+P.map(([x,y,r],k)=>{const g=G[k%G.length];return '<g transform="translate('+x+' '+y+') rotate('+r+') scale('+(g==='confetti'?1.45:.95)+')">'+fxGlyph(g,f.c[k%f.c.length],20).replace(/<svg[^>]*>|<\/svg>/g,'')+'</g>'}).join('')+'</svg></span>'}
// JEU-101 back to three drawings (Glums 26/12): the last three effects, each in its own square, so nothing runs over
function fxTile(tile){return tile('#effets','--t-fx',myFx().slice(-3).map(f=>`<span class="stk fxk">${fxTri(f)}</span>`).join('')+(myFx().length?'':fxCats().slice(0,1).map(c=>`<span class="stk fxk soon"><span class="soonp">${fxTri(fxAllOf(c)[0])}</span></span>`).join(''))+(fxUnseen()?`<em class="tnew">${tt('Nouveau !')}</em>`:''),tt('Mes effets'))}
function fxScreen(){header(tt('Mes effets'),'#');const mine=new Set(myFx().map(fxKey)),cur=fxCur();
 const card=f=>mine.has(fxKey(f))?`<button class="fxcard" data-fx="${fxKey(f)}" aria-pressed="${!!cur&&fxKey(cur)===fxKey(f)}"><span class="fxbig">${fxIcon(f,1)}</span><b>${esc(cap(fxName(f)))}</b></button>`
  :`<div class="fxcard locked"><span class="fxbw"><span class="fxbig">${fxIcon(f,1)}</span>${lockBadge(0)}</span><b>???</b></div>`;
 const cats=fxCats(),n=myFx().length;
 view().innerHTML=`<div class="fxpage"><div class="duel fxstage"><div class="mascot m-wave">${avatarSVG(cur?cur.cat:'')}</div><span class="vs">VS</span><div class="monster fxdummy">${fxTargetSVG()}</div></div>
  <p class="note">${n?tt('Touche un effet pour le voir. Il part sur le monstre à chaque bonne réponse.'):tt('Bats des monstres pour gagner tes effets de combat.')}</p>
  <div class="chips fxclassic"><button class="chip fxc" data-fx="" aria-pressed="${!cur}"><span class="fxico" aria-hidden="true"><i>${fxGlyph('sparkle','#F2A900',20)}</i></span><span>${tt('Classique')}</span></button></div>
  ${cats.map(c=>`<p class="sect">${SECTIONS[c]?SECTIONS[c][0]+' ':''}${esc(CATS[c].name)}</p><div class="fxgrid">${fxAllOf(c).map(card).join('')}</div>`).join('')}</div>`;
 fxSee([...mine]);
 view().querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{const v=b.dataset.fx;store.set('devoirs.fx',v);track('effet_choisi',v?{c:v.split(':')[0],i:+v.split(':')[1]}:{});sfx('pop');
  view().querySelectorAll('[data-fx]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  const d=view().querySelector('.fxstage'),me=d&&d.querySelector('.mascot'),mon=d&&d.querySelector('.fxdummy'),f=fxCur();if(!me||!mon||!f)return;
  const t=fxPlay(f,d,fxMid(me,.45),fxMid(mon,fxAim()));setTimeout(()=>{mon.classList.remove('hit');void mon.offsetWidth;mon.classList.add('hit')},t)})}
