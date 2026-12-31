/* ---------- JEU-168, JEU-185: the screen before « Jouer ! » of every mini-game ---------- */
/* Glums' choice of 31/12/2026, « B. La fenêtre »: the same structure for every game. A window shows the game in its own place,
   where it plays by itself with a finger (a child who cannot read sees what to do; the frame says that it is a picture, not
   the game yet, JEU-171). Beside it, or under it on an upright screen, a white card, always in the same order: the rule said
   by Gribouille, the levels, what to reach, her record, « Jouer ! ». The card only writes the first sentence of the rule, the
   voice says it whole, again with the loudspeaker.
   A game gives: say (its rule, a sentence recorded whole), decor (a picture of art/decor, or of another folder: lieux/parc),
   hero (what moves in the window; empty when live draws it), but (what to reach, one to three words) and pic (its picture),
   start (what « Jouer ! » launches) and, if it needs it, live (called once the page is drawn). Function declarations only, as
   the other mini-games. */
function miniShort(say){const m=say.match(/^.*?[!！。]/);return miniGlue(m?m[0]:say)}
function miniGlue(t){return t.replace(/ ([:!?])/g,'\u00a0$1')} // « : » and « ! » stay on the line of their word
function afPic(k){return `<img src="art/bord/lw/${k}.webp" alt="" draggable="false">`}
function miniAffiche(id,{say,decor,hero,but,pic,start,live}){const best=miniBest(id),short=miniShort(say),again=()=>MINI[miniCat(id)].play(miniCat(id));
 const fact=(p,k,v)=>`<div class="affact"><span class="afpic" aria-hidden="true">${p}</span><span><small>${esc(k)}</small>${esc(v)}</span></div>`;
 view().innerHTML=`<div class="minigame affiche af-${id}" style="--af:url(art/${decor.includes('/')?decor:'decor/'+decor}.webp)">
  <div class="afwin"><div class="afhero" aria-hidden="true">${hero}</div></div>
  <div class="afside"><div class="afsay"><img class="mguide" src="${GUIDE.img('point')}" alt="" draggable="false"><p class="minirule${short.length>50?' long':''}">${esc(short)}</p><button class="afear" id="afear" type="button" aria-label="${esc(tt('Réécouter'))}">${ico('speaker')}</button></div>
   <div class="aflv"><p>${esc(tt('Choisis ton niveau'))}</p>${miniLevels(id)}</div>
   <div class="affacts">${fact(pic,tt('But'),but)}${best?fact(afPic('1f3c5'),tt('Record'),best):''}</div>
   <button class="afplay" id="cgo" type="button"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 6.5 33 20 10 33.5Z"/></svg>${tt('Jouer !')}</button></div></div>`;
 view().querySelectorAll('.afhand').forEach(c=>{const x=c.getContext('2d');x.scale(2,2);msHand(x,40,18,56,false)});
 gSpeak(say);miniLevelsWire(id,again);$('afear').onclick=()=>gSpeak(say);
 // JEU-171 (Glums, 28/12: Chloé played on without end, no levels in sight): a finger put on the game that plays by itself
 // starts the real one, as « Jouer ! » does
 view().querySelector('.afwin').onclick=()=>$('cgo').click();
 $('cgo').onclick=()=>{hush();clearTimeout(miniWhyT);view().querySelectorAll('.mdemo').forEach(e=>e.remove());view().querySelector('.affiche').classList.add('afoff');sfx('tick');start()};if(live)live()}
// the finger that shows the gesture in a window made of drawings; the others draw the same one on their canvas (msHand)
function afHand(c){return `<canvas class="afhand ${c}" width="184" height="184"></canvas>`}
// drawings that fall towards the mouth of the monster, one after the other; a living one only passes by
function afGlouton(l){const P=GLOU_LV[l],F=shuffle([...(P.o||GLOU_OBJ)]).slice(0,4),im=(k,c,s)=>`<img class="${c}" style="${s}" src="art/bord/lw/${k}.webp" alt="" draggable="false">`;
 return `<div class="afglou">${F.map((k,i)=>im(k,'affall',`--i:${i};--x:${[-34,26,-12,38][i]}%;--r:${[-14,12,8,-10][i]}deg`)).join('')}${im(pick(P.a),'afpass','')}<span class="afmon ${/^(run|tongue|fly|bounce)$/.test(P.k)?'tap':'slide'}">${im('glouton','aftutti','')}${afHand('')}</span></div>`}
// two cards turn over, the word and its picture; the third one keeps its back
function afMemory(){const x=pick(miniWords(4))||{w:'?',e:'🍎',lang:'fr-FR'};
 const card=(c,f)=>`<span class="memc ${c}"><span class="mback"><i class="mbi">${MINI_IMG('1f4d6')}</i></span>${f}</span>`;
 return `<div class="afmem">${card('m1',`<span class="mface mw" lang="${x.lang.slice(0,2)}" style="--n:${Math.max(4,[...x.w].length)}">${esc(x.w)}</span>`)}${card('m2',`<span class="mface">${miniLw(x.e)}</span>`)}${card('m3','')}${afHand('')}</div>`}
// a little grid: a finger slides over the letters of a number
function afMots(){const {words}=miniWordList(),L=words.filter(x=>[...x.w].length<=5&&x.n>0),x=pick(L.length?L:words),w=[...x.w],n=Math.max(4,w.length),AB=w.join('')+'AEIORSTLN',zh=/[\u4e00-\u9fff]/.test(x.w),fill=()=>zh?pick(words.flatMap(y=>[...y.w])):pick([...AB]);
 return `<div class="afmots" style="--n:${n};--w:${w.length}"><b class="mmclue">${x.n}</b><div>${Array.from({length:3*n},(_,i)=>{const j=i-n;return j>=0&&j<w.length?`<span class="hit" style="--i:${j}">${esc(w[j])}</span>`:`<span>${esc(fill())}</span>`}).join('')}${afHand('')}</div></div>`}
