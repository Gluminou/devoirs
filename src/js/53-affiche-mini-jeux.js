/* ---------- JEU-168: the poster of a mini-game, the screen before « Jouer ! » ---------- */
/* Glums (28/12/2026): « Le premier écran d'accès au mini-jeu mériterait d'être amélioré », then his choice of the poster (A)
   over the path of levels. One screen for every mini-game: the place of the game fills the page, the game itself is shown
   big in the middle and moves (a child who cannot read sees what to do), Gribouille says the rule. The bubble only writes
   its first sentence, the voice says it whole, again with the loudspeaker. Then what to reach, her record, the levels,
   « Jouer ! ».
   A game gives: say (its rule, a sentence recorded whole), decor (a picture of art/decor, or of another folder: lieux/parc), hero (what moves in the
   middle), but (what to reach), start (what « Jouer ! » launches) and, if it needs it, live (called once the page is
   drawn). Function declarations only, as the other mini-games. */
function miniShort(say){const m=say.match(/^.*?[!！。]/);return miniGlue(m?m[0]:say)}
function miniGlue(t){return t.replace(/ ([:!?])/g,'\u00a0$1')} // « : » and « ! » stay on the line of their word
function miniAffiche(id,{say,decor,hero,but,start,live}){const best=miniBest(id),short=miniShort(say),again=()=>MINI[miniCat(id)].play(miniCat(id));
 view().innerHTML=`<div class="minigame affiche af-${id}" style="--af:url(art/${decor.includes('/')?decor:'decor/'+decor}.webp)">
  <div class="aftop"><img class="mguide" src="${GUIDE.img('point')}" alt="" draggable="false"><div class="afbub"><p class="minirule${short.length>50?' long':''}">${esc(short)}</p><button class="afear" id="afear" type="button" aria-label="${esc(tt('Réécouter'))}">${ico('speaker')}</button></div></div>
  <div class="afhero" aria-hidden="true">${hero}</div>
  <div class="afchips"><span><img src="art/ui/cible.webp" alt="">${esc(tt('But : {g}',{g:but}))}</span>${best?`<span>${MINI_STAR}${esc(tt('Record : {n}',{n:best}))}</span>`:''}</div>
  <div class="afgo">${miniLevels(id)}<button class="afplay" id="cgo" type="button"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 6.5 33 20 10 33.5Z"/></svg>${tt('Jouer !')}</button></div></div>`;
 gSpeak(say);miniLevelsWire(id,again);$('afear').onclick=()=>gSpeak(say);
 // JEU-171 (Glums, 28/12: Chloé played on without end, no levels in sight): the poster looks like the game, so a finger put on it
 // starts the game, as « Jouer ! » does
 view().querySelector('.afhero').onclick=()=>$('cgo').click();
 $('cgo').onclick=()=>{hush();clearTimeout(miniWhyT);view().querySelectorAll('.mdemo').forEach(e=>e.remove());view().querySelector('.affiche').classList.add('afoff');sfx('tick');start()};if(live)live()}
// drawings that fall towards the mouth of the monster, one after the other; a living one only passes by
function afGlouton(l){const P=GLOU_LV[l],F=shuffle([...(P.o||GLOU_OBJ)]).slice(0,4),im=(k,c,s)=>`<img class="${c}" style="${s}" src="art/bord/lw/${k}.webp" alt="" draggable="false">`;
 return `<div class="afglou">${F.map((k,i)=>im(k,'affall',`--i:${i};--x:${[-34,26,-12,38][i]}%;--r:${[-14,12,8,-10][i]}deg`)).join('')}${im(pick(P.a),'afpass','')}${im('glouton','aftutti','')}</div>`}
// two cards turn over, the word and its picture; the third one keeps its back
function afMemory(){const x=pick(miniWords(4))||{w:'?',e:'🍎',lang:'fr-FR'};
 const card=(c,f)=>`<span class="memc ${c}"><span class="mback"><i class="mbi">${MINI_IMG('1f4d6')}</i></span>${f}</span>`;
 return `<div class="afmem">${card('m1',`<span class="mface mw" lang="${x.lang.slice(0,2)}" style="--n:${Math.max(4,[...x.w].length)}">${esc(x.w)}</span>`)}${card('m2',`<span class="mface">${miniLw(x.e)}</span>`)}${card('m3','')}</div>`}
// a little grid: a finger slides over the letters of a number
function afMots(){const {words}=miniWordList(),L=words.filter(x=>[...x.w].length<=5&&x.n>0),x=pick(L.length?L:words),w=[...x.w],n=Math.max(4,w.length),AB=w.join('')+'AEIORSTLN',zh=/[\u4e00-\u9fff]/.test(x.w),fill=()=>zh?pick(words.flatMap(y=>[...y.w])):pick([...AB]);
 return `<div class="afmots" style="--n:${n};--w:${w.length}"><b class="mmclue">${x.n}</b><div>${Array.from({length:3*n},(_,i)=>{const j=i-n;return j>=0&&j<w.length?`<span class="hit" style="--i:${j}">${esc(w[j])}</span>`:`<span>${esc(fill())}</span>`}).join('')}</div></div>`}
