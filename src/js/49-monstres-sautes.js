/* JEU-86 (Glums 26/12: « Les monstres sautés »; 27/12: right after JEU-148): a child whose first fight started her further on
   skipped the monsters before. Since each monster gives the present of its own row, those presents could no longer be won.
   A skipped monster stays a shadow in the bestiary and in the strip of its subject, under the same open padlock as the
   next one: a tap opens its fight (#saute/<subject>/<level>[/<language>]), with its own questions and its own present.
   Her level does not move: won, the monster joins the ones she has beaten (place.b); lost, no nap and no easier start,
   she tries again when she likes. Its unfinished fight is saved under a key of its own, beside the one of her level. */
function isBack(cat,lang){return !!backFight&&backFight.cat===cat&&(backFight.lang||'')===(lang||'')}
// JEU-162 (28/12, asked by Chloe): a monster already beaten, fought again from its card in the bestiary, for the pleasure: no
// present, no diploma, no challenge ticked, no nap, no change of level. Same screens and same questions as any fight.
function isAgain(cat,lang){return isBack(cat,lang)&&!!backFight.re}
// where the arrow and « Terminer » lead: the page she came from, the bestiary or the page of the subject (its row of monsters)
let againFrom='';
function backPage(cat){return backFight&&backFight.re&&backFight.from||'#bestiaire/'+cat}
function againHash(cat,lang,L){return '#revanche/'+cat+'/'+L+(lang?'/'+lang:'')}
// the level of the fight on screen: the skipped monster she went back to, else the one of her level
function fightAt(cat,lang){return isBack(cat,lang)?backFight.L:level(cat,lang)}
function isSkipped(cat,lang,L){return Number.isInteger(L)&&L>=0&&L<level(cat,lang)&&!gotMon(cat,lang,L)}
function backHash(cat,lang,L){return '#saute/'+cat+'/'+L+(lang?'/'+lang:'')}
function skipCell(L,cat,lang,go){const s=`<span class="shadow">${monsterSVG(L,cat,lang)}${go?lockBadge(1):''}</span><small>???</small>`;
 return go?`<button class="ms skip" data-go="${backHash(cat,lang,L)}" aria-label="${tt('Combattre ce monstre')}">${s}</button>`:`<div class="ms skip">${s}</div>`}
function backRoute(cat,L,lang,re){if(!CATS[cat]||!isShown(cat))return go('#');if(subjectLocked(cat)){orthLockPage();return}
 if(!re&&freeOver()){companion('');freeEnd();return} // BIZ-17: a skipped monster is a new one; one already beaten stays free
 if(re?!gotMon(cat,lang||undefined,L):!isSkipped(cat,lang||undefined,L))return go('#bestiaire/'+cat); // already beaten, or never skipped
 companion(cat);backFight={cat,lang,L};if(re){backFight.re=1;backFight.from=againFrom}
 if(cat==='maths')maths('test');else if(cat==='geo')geo('test');else if(cat==='lecture')LECT.route('test',lang);else if(cat==='orthographe')orthographe('test',lang);
 else({science,histoire,grammaire})[cat]('test');}
// she won: that monster joins the beaten ones, with its row
function backWin(cat,lang,L){const k=placeKey(cat,lang),p=store.get(k,null)||{L:0};store.set(k,Object.assign({},p,{b:[...(p.b||[]),[L,L+1]]}))}
// what comes after a victory: the next skipped one (the first above, else the last below), else her own next monster
function backThen(cat,lang,L){const S=isAgain(cat,lang)?[]:Array.from({length:level(cat,lang)},(_,i)=>i).filter(i=>isSkipped(cat,lang,i)),n=S.find(i=>i>L)??S[S.length-1];
 if(n!=null)return{L:n,go:backHash(cat,lang,n)};
 return classDone(cat,lang)||cdOf(cat,lang)?null:{L:level(cat,lang),go:'#'+cat+'/test'+(lang?'/'+lang:'')}}
// where a tap on a present still to win leads: the fight of her next monster, or of the skipped one that gives it; '' = later
function rowGo(c,n){if(rowsNext(c).includes(n))return gearGo(c);if(sumCat(c))return '';
 const l=(c==='orthographe'?catLangs(c):[undefined]).find(l=>isSkipped(c,l,n-1));return l===undefined&&!isSkipped(c,undefined,n-1)?'':backHash(c,l,n-1)}
