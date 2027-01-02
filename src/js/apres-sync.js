/* The ladder of rewards changed on 2026-12-19 (one reward per victory, 7 kinds). The accessories she had already
   won stay hers: noted once in devoirs.keep.<category> (synced), and the ladder skips them when they come up. */
(function(){try{if(store.get('devoirs.ladder',0)>=2)return;Object.keys(CATS).forEach(c=>{const w=winsBefore(c);if(w>0)store.set('devoirs.keep.'+c,Math.min(6,w))});store.set('devoirs.ladder',2);
 companionCat=undefined;route()}catch(e){}})();
// 4.0.3: the victories whose unlock was skipped in 4.0.0 to 4.0.2 (an accessory she already had) are shown again, with what
// her ladder gives now. devoirs.seen.<cat> = the last victory whose unlock she has seen.
(function(){try{if(store.get('devoirs.ladder',0)>=3)return;Object.keys(CATS).forEach(c=>{const w=winsBefore(c),k=keepOf(c);let seen=w;
  for(let v=k+1;v<=w;v++){const e=LADDER29[v-1];if(e&&e[0]==='A'&&+e.slice(1)<k){seen=v-1;break}}
  if(w>0)store.set('devoirs.seen.'+c,seen)});store.set('devoirs.ladder',3)}catch(e){}})();
// 4.1.0: stickers come into the ladder; what she won with the ladder of 4.0 stays hers (devoirs.got.<cat>).
(function(){try{if(store.get('devoirs.ladder',0)>=4)return;Object.keys(CATS).forEach(c=>{const w=winsBefore(c);if(w>0)store.set('devoirs.got.'+c,ladder29Of(c).slice(0,w))});
 store.set('devoirs.ladder',4);companionCat=undefined;route()}catch(e){}})();
// 4.2 (Glums, 2026-12-19): what she has won is exactly the table again, LADDER's first victories in each category.
// What the table gives that she did not have yet is shown to her (devoirs.show); what it does not give comes back
// when she reaches it in the table.
(function(){try{if(store.get('devoirs.ladder',0)>=5)return;const show=store.get('devoirs.show',null)||[];
 Object.keys(CATS).forEach(c=>{const w=winsBefore(c),k=keepOf(c),had=new Set([...ladderOf(c).slice(0,w),...Array.from({length:k},(_,i)=>'A'+i)]);
  store.set('devoirs.got.'+c,[]);store.set('devoirs.keep.'+c,0);
  LADDER.slice(0,w).forEach((e,i)=>{if(!had.has(e))show.push([c,i+1])})});
 store.set('devoirs.show',show);store.set('devoirs.ladder',5);companionCat=undefined;route()}catch(e){}})();
// 4.3: accessories reordered in every category (NEWOF[c][k] = old index k's new index; the crayons of science became the
// magnifier). She keeps the table: what the new order gives her that she did not have is shown to her, and her outfit follows.
(function(){try{if(store.get('devoirs.ladder',0)>=6)return;const NEWOF={maths:[1,0,4,3,2,5],science:[0,3,2,1,4,5],dictee:[0,4,1,2,3,5],geo:[2,4,0,3,5,1]};
 const show=store.get('devoirs.show',null)||[],o=store.get('devoirs.outfit',null);
 Object.keys(CATS).forEach(c=>{if(!NEWOF[c])return;const owned=gearState(c).acc;
  // before: she owned the old items with these same indices; now: the new items at these indices
  const before=new Set(owned);owned.forEach(j=>{const oldIdx=NEWOF[c].indexOf(j);if(!before.has(oldIdx)){const v=atWin('A'+j,c);if(v)show.push([c,v])}})});
 if(o&&typeof o==='object'){const n={};Object.keys(o).forEach(sl=>{const m=String(o[sl]).match(/^(\w+):(\d+)(:g)?$/);if(!m)return;if(sl==='robe'||sl==='shoes'||!NEWOF[m[1]]){n[sl]=o[sl];return}
  const j=NEWOF[m[1]][+m[2]];if(j!=null&&EQUIP[m[1]][j])n[EQUIP[m[1]][j][1]]=m[1]+':'+j+(m[3]||'')});store.set('devoirs.outfit',n)}
 store.set('devoirs.show',show);store.set('devoirs.ladder',6);companionCat=undefined;route()}catch(e){}})();
// 4.17 (Glums, 2026-12-19): the first theme comes at the 7th victory, the first familiar moves up to the 5th. Nothing she
// won is taken back: in each category, what the old order had given her is pinned (devoirs.got.<cat>), and the rest
// of her ladder follows the new order, so what she missed comes at her next victories and she is back on the table.
(function(){try{if(store.get('devoirs.ladder',0)>=7)return;const OLD=['A0','A1','C0','S0','A2','F0','S1','R0','A3','D0','S2','C1','A4','T0'];
 Object.keys(CATS).forEach(c=>{const w=winsBefore(c),got=(store.get('devoirs.got.'+c,null)||[]);if(w<=0||w>=OLD.length||got.length||keepOf(c))return;
  const had=OLD.slice(0,w);if(had.join()!==LADDER.slice(0,w).join())store.set('devoirs.got.'+c,had)});
 store.set('devoirs.ladder',7);companionCat=undefined;route()}catch(e){}})();
// 4.99 (Glums, backlog JEU-03): the first theme moves from the 7th victory to the 3rd. Nothing she won is taken back and
// nothing she has moves: where the new order would give her first victories differently, what the old order gave her is
// pinned in devoirs.got.<cat>, and the theme comes at her next victory there.
(function(){try{if(store.get('devoirs.ladder',0)>=8)return;const OLD=['A0','A1','C0','S0','F0','A2','T0','S1','D0',...LADDER.slice(9)];
 Object.keys(CATS).forEach(c=>{const w=winsBefore(c);if(w<=0)return;const had=ladderOf(c,OLD).slice(0,w);
  if(had.join()!==ladderOf(c).slice(0,w).join())store.set('devoirs.got.'+c,had)});
 store.set('devoirs.ladder',8);companionCat=undefined;route()}catch(e){}})();
// 4.107 (Glums' card, backlog JEU-10): in a subject with a mini-game, the 12th victory gives the game instead of a
// sticker. Where she already has 12 victories or more there, what she won is pinned (the sticker stays hers) and the
// game comes at her next victory in that subject.
(function(){try{if(store.get('devoirs.ladder',0)>=9)return;
 // MINI_CATS of 4.107, written out: the list grows, and an old migration must not see the new games (JEU-59)
 ['maths','lecture'].forEach(c=>{const w=winsBefore(c);if(w<=0)return;const had=ladderOf(c,LADDER).slice(0,w);
  if(had.join()!==ladderOf(c).slice(0,w).join())store.set('devoirs.got.'+c,had)});
 store.set('devoirs.ladder',9);companionCat=undefined;route()}catch(e){}})();
// 4.121 (backlog JEU-27, JEU-31): Dictée, Science and Geography get their mini-game at the 12th victory, in place of a
// sticker, like maths and Lecture in 4.107. Where she already has 12 victories or more, what she won is pinned (the
// sticker stays hers) and the game comes at her next victory there.
(function(){try{if(store.get('devoirs.ladder',0)>=10)return;
 ['dictee','science','geo'].forEach(c=>{const w=winsBefore(c);if(w<=0)return;const had=ladderOf(c,LADDER).slice(0,w);
  if(had.join()!==ladderOf(c).slice(0,w).join())store.set('devoirs.got.'+c,had)});
 store.set('devoirs.ladder',10);companionCat=undefined;route()}catch(e){}})();
// 4.122 (Glums' card, backlog JEU-32): the levels of the games take the place of gold objects O0, O2, O4, O6 (victories
// 24, 33, 40, 45). Where she already has 24 victories or more in a subject with a game, what she won is pinned.
(function(){try{if(store.get('devoirs.ladder',0)>=11)return;
 // MINI_CATS of 4.122, written out (JEU-59)
 ['maths','lecture','dictee','science','geo'].forEach(c=>{const w=winsBefore(c);if(w<24)return;const had=ladderOf(c,LADDER_M10).slice(0,w);
  if(had.join()!==ladderOf(c).slice(0,w).join())store.set('devoirs.got.'+c,had)});
 store.set('devoirs.ladder',11);companionCat=undefined;route()}catch(e){}})();
// 4.130 (backlog CON-71, Glums 22/12 07:38: « on fait un reset complet de Histoire pour Chloé »): the CP questions of
// Histoire (time) are now in « Science et vie » and Histoire starts in CE1 with its own levels 0-19 (old 14-33). Its
// progress starts again from zero: levels, monsters beaten and what they unlocked. Nothing else moves (Science and every
// other subject stay as they are). The automatic backup of this new version keeps her progress as it was just before.
// What she wore or chose from Histoire goes back to nothing; the album keeps no Histoire sticker or decor.
(function(){try{if(store.get('devoirs.ladder',0)>=12)return;const H='histoire',isH=v=>typeof v==='string'&&v.split(':')[0]===H;
 // her Histoire keys (levels, unlocks seen, Test in progress, naps, exercises, placement, questions, mistakes) are removed
 const mine=k=>/^devoirs\.(lvl|seen|run|got|keep|cd|ex|place)\.histoire(\.|$)/.test(k)||k.indexOf('devoirs.h.')===0||k==='devoirs.hmiss';
 const ks=[];for(let i=0;i<LS.length;i++){const k=LS.key(i);if(k&&mine(k))ks.push(k)}ks.forEach(k=>LS.removeItem(k));
 const show=store.get('devoirs.show',null);if(Array.isArray(show))store.set('devoirs.show',show.filter(x=>!(Array.isArray(x)&&x[0]===H)));
 const o=store.get('devoirs.outfit',null);if(o&&typeof o==='object'){const n={};Object.keys(o).forEach(k=>{if(!isH(o[k]))n[k]=o[k]});store.set('devoirs.outfit',n)}
 const pt=store.get('devoirs.pet',null);if(pt&&pt.cat===H)store.set('devoirs.pet',null);
 const th=store.get('devoirs.theme',null);if(th&&th.cat===H)store.set('devoirs.theme',false);
 const A=store.get('devoirs.album',null);if(A&&Array.isArray(A.pages)){A.pages.forEach(pg=>{if(isH(pg.bg))pg.bg=null;if(Array.isArray(pg.s))pg.s=pg.s.filter(x=>!(x&&typeof x.k==='string'&&x.k.split(':')[1]===H))});store.set('devoirs.album',A)}
 const tg=store.get('devoirs.toutgagne',null);if(Array.isArray(tg))store.set('devoirs.toutgagne',tg.filter(c=>c!==H));
 store.set('devoirs.ladder',12);companionCat=undefined;route()}catch(e){}})();
// Migration 13, 4.13x (Glums' choice 22/12, backlog JEU-53): the gold objects still in the ladder become battle effects. Nothing she
// won is taken back: where she has passed a gold object, what she won is pinned (the gold object stays hers), and the
// effects of the levels she has already passed are given to her at once (devoirs.fxbonus.<cat>), « Nouveau ! » on the
// « Combattre ! » screen.
(function(){try{if(store.get('devoirs.ladder',0)>=13)return;
 Object.keys(CATS).forEach(c=>{const w=winsBefore(c);if(w<=0)return;const had=ladderOf(c,ladderBaseOr(c)).slice(0,w),now=ladderOf(c).slice(0,w);
  if(had.join()===now.join())return;store.set('devoirs.got.'+c,had);const bon=now.filter(e=>e[0]==='E'&&!had.includes(e));if(bon.length)store.set('devoirs.fxbonus.'+c,bon)});
 store.set('devoirs.ladder',13);companionCat=undefined;route()}catch(e){}})();
// Migration 14 (backlog JEU-59, Glums 22/12): Orthographe has its game, « La catapulte à peinture », at the 12th, 24th, 33rd,
// 40th and 45th victories, in place of S2, E0, E2, E4 and E6. Nothing she has won is taken back: where she has passed one
// of those victories, what she won is pinned (devoirs.got.<cat>), and the game comes at her next victory.
(function(){try{if(store.get('devoirs.ladder',0)>=14)return;
 ['orthographe'].forEach(c=>{const w=winsBefore(c);if(w<=0)return;const had=ladderOf(c,LADDER_E).slice(0,w);
  if(had.join()!==ladderOf(c).slice(0,w).join())store.set('devoirs.got.'+c,had)});
 store.set('devoirs.ladder',14);companionCat=undefined;route()}catch(e){}})();
// Migration 15 (backlog JEU-60, Glums 22/12): the game comes at the 8th victory (sticker S1 goes to the 12th). Nothing
// she has won is taken back: where her victories already passed the 8th, what she won is pinned (devoirs.got.<cat>), and the game comes at
// her next victory. The list of subjects is written out, so that a subject added later does not change this migration.
(function(){try{if(store.get('devoirs.ladder',0)>=15)return;
 ['maths','lecture','dictee','science','geo','histoire','orthographe','grammaire'].forEach(c=>{if(!CATS[c])return;const w=winsBefore(c);if(w<=0)return;
  const had=ladderOf(c,ladderBase60Or(c)).slice(0,w);if(had.join()!==ladderOf(c).slice(0,w).join())store.set('devoirs.got.'+c,had)});
 store.set('devoirs.ladder',15);companionCat=undefined;route()}catch(e){}})();
// Migration 16, 4.139 (JEU-63, Glums' own table of 23/12): the new order of the presents (ladder63), the same for every subject.
// Nothing she has won is taken back: where the old order gave something else, what she won is pinned (devoirs.got.<cat>),
// and the new order gives the rest. Before the fusion of the dictation (below), which changes the count of Orthographe.
// JEU-66 (Glums: no gold object at all any more): a gold object won with an old ladder becomes the battle effect that
// replaced it. Migration 13 had already given her that effect (devoirs.fxbonus), so it only takes its place in her ladder; else
// it is shown to her as a new present. The accessory itself stays hers, and she keeps wearing it, in its colours.
(function(){try{if(store.get('devoirs.ladder',0)>=16)return;
 ['maths','lecture','science','geo','histoire','orthographe','grammaire'].forEach(c=>{if(!CATS[c])return;const w=winsBefore(c);if(w<=0)return;
  const had=ladderOf(c,ladderBase60(c)).slice(0,w);if(had.join()!==ladderOf(c).slice(0,w).join())store.set('devoirs.got.'+c,had)});
 const show=store.get('devoirs.show',null)||[];let shown=0;
 Object.keys(CATS).forEach(c=>{const got=store.get('devoirs.got.'+c,null);if(!Array.isArray(got)||!got.some(e=>String(e)[0]==='O'))return;
  const bon=fxBonus(c),had=new Set(got),base=ladderBase(c),next=[...bon,...base.filter(e=>e[0]==='E'),...base];
  store.set('devoirs.got.'+c,got.map((e,i)=>{if(String(e)[0]!=='O')return e;const x=next.find(y=>!had.has(y));if(!x)return e;had.add(x);if(!bon.includes(x)){show.push([c,i+1]);shown=1}return x}));
  if(bon.length)store.set('devoirs.fxbonus.'+c,bon.filter(e=>!had.has(e)))});
 if(shown)store.set('devoirs.show',show);
 const o=store.get('devoirs.outfit',null);if(o&&typeof o==='object'&&Object.values(o).some(v=>/:g$/.test(v)))store.set('devoirs.outfit',Object.fromEntries(Object.entries(o).map(([k,v])=>[k,String(v).replace(/:g$/,'')])));
 store.set('devoirs.ladder',16);companionCat=undefined;route()}catch(e){}})();
// JEU-148 (Glums 26/12): the monster n° N gives the row N of the ladder. Nothing won is taken back: a child who won them in the
// order of her victories (placed by a first fight) keeps them all, now held by the monsters she has beaten. From there every
// row gives what the Excel says, but a present she already has gives the ones her own monsters left (else the next one she
// lacks). A child placed at the very beginning was one row ahead: that present is kept in devoirs.plus.<cat>.
// Never changes a profile without a first fight (Chloé): there the n-th victory was already the monster n° n.
// rowsPin(c, w, W, show): her first w presents of a subject, now held by the rows W of the monsters she has beaten
function rowsPin(c,w,W,show){if(w<=0||W.length===w&&W[w-1]===w)return;
  const had=ladderOf(c).slice(0,w),own=new Set([...had,...fxBonus(c),...plusOf(c)]),T=[...ladderBase(c),...(TAILS[c]||[])],N=[],extra=had.filter(e=>!W.some(r=>T[r-1]===e));
  W.forEach(r=>{N[r-1]=had.includes(T[r-1])?T[r-1]:extra.length?extra.shift():(show.push([c,r]),T[r-1])});
  const free=T.map((_,i)=>i+1).filter(r=>!W.includes(r)),used=new Set(N.filter(Boolean)),left=W.map(r=>T[r-1]).filter(e=>e&&!own.has(e)&&!used.has(e));
  let rows=free.map(r=>own.has(T[r-1])?left.shift()||null:T[r-1]);const k=rows.indexOf(null);if(k>=0)rows=[...rows.slice(0,k),...rows.slice(k).filter(Boolean)];
  free.forEach((r,i)=>{if(rows[i])N[r-1]=rows[i]});while(N.length&&!N[N.length-1])N.pop();
  const seen=store.get('devoirs.seen.'+c,null),last=had[w-1];if(seen!=null&&+seen<w&&N.includes(last))show.push([c,N.indexOf(last)+1]);
  store.set('devoirs.got.'+c,N);if(extra.length)store.set('devoirs.plus.'+c,[...plusOf(c),...extra]);store.set('devoirs.seen.'+c,W[W.length-1]||0)}
(function(){try{if(store.get('devoirs.ladder',0)>=17)return;const show=showList();
 Object.keys(CATS).filter(c=>c!=='dictee').forEach(c=>rowsPin(c,winsBefore(c),c==='lecture'?Array.from({length:lectSum()},(_,i)=>i+1):rowsWon(c),show));
 if(show.length)store.set('devoirs.show',show);store.set('devoirs.ladder',17);companionCat=undefined;route()}catch(e){track('erreur_js',{m:'echelle 17 : '+e.message})}})();
// JEU-209 (Glums 2/1/2027: a second language of Lecture gives only bonuses): the monsters of every language no longer add up,
// the level N gives the row N once. Nothing won is taken back: the presents her other languages had brought are kept in
// devoirs.plus.lecture, and the rows that would give them again give the next ones she lacks. One language: nothing changes.
(function(){try{if(store.get('devoirs.ladder',0)>=18)return;const show=showList(),n=show.length;
 rowsPin('lecture',lectSum(),rowsWon('lecture'),show);
 if(show.length>n)store.set('devoirs.show',show);store.set('devoirs.ladder',18);companionCat=undefined;route()}catch(e){track('erreur_js',{m:'echelle 18 : '+e.message})}})();
// JEU-211 (Glums 2/1/2027): Histoire has its mini-game, « La Catapulte », on the rows where a sticker and 4 effects stood in for it.
// Nothing won is taken back: what those rows had given is kept in devoirs.plus.histoire, and the game comes on top, as a new
// present to open.
(function(){try{if(store.get('devoirs.ladder',0)>=19)return;const H='histoire',show=showList(),n=show.length,SW={S2:'M0',E0:'M1',E2:'M2',E4:'M3',E6:'M4'};
 if(CATS[H]){const got=arrOf('devoirs.got.'+H);if(got.some(e=>SW[e]))store.set('devoirs.got.'+H,got.map(e=>SW[e]||e));
  const L=ladderOf(H),plus=plusOf(H).slice();rowsWon(H).forEach(r=>{const e=Object.keys(SW).find(k=>SW[k]===L[r-1]);if(!e)return;if(!plus.includes(e)&&!fxBonus(H).includes(e))plus.push(e);show.push([H,r])});
  if(show.length>n){store.set('devoirs.plus.'+H,plus);store.set('devoirs.show',show)}}
 store.set('devoirs.ladder',19);companionCat=undefined;route()}catch(e){track('erreur_js',{m:'echelle 19 : '+e.message})}})();
// CON-73 (Glums 22/12): the number dictation becomes part of Orthographe (orthMigrate, 35-orthographe.js)
(function(){try{if(orthMigrate()){companionCat=undefined;route()}}catch(e){track('erreur_js',{m:'fusion : '+e.message})}})();
/* CON-204 (Glums 2/1/2027): the English Lecture goes from 20 to 35 levels. Nothing won is taken back: the monsters she has beaten
   stay beaten, each with its row (place.b); she goes on at the first level whose main content is new to her, and the monsters
   added behind her wait under an open padlock with their present, like the ones a first fight skips (49-monstres-sautes.js).
   EN35[n] = the new level of a child who had beaten n of the 20. A nap or a Test left unfinished is over, the monster is awake.
   devoirs.en35 (08-avatar.js, per child) marks a child already on the 35: moved here, or begun on them. Another device still
   on the older version may send its old level afterwards: then the level is under the new start (place.v = 35), and it is moved
   again, with the monsters beaten meanwhile. */
const EN35=[0,1,2,3,4,6,7,9,10,12,16,17,19,23,25,26,28,30,31,33,34];
function lectEn35(){const c='lecture',l='en-GB',n=level(c,l),K=placeKey(c,l),p=store.get(K,null),moved=!!p&&p.v===35;
 if(moved?!(n>0&&n<p.L):!(n>0)||store.get(EN35_KEY,0))return false;
 const B=gotLevels(c,l).filter(L=>L<20),b=[];if(moved)for(let L=0;L<n;L++)if(!B.includes(L))B.push(L);
 B.sort((x,y)=>x-y).forEach(L=>{const r=b[b.length-1];if(r&&r[1]===L)r[1]++;else b.push([L,L+1])});
 if(moved)(p.b||[]).forEach(r=>{if(Array.isArray(r)&&r[1]>20)b.push(r)});
 const to=Math.max(moved?p.L:0,EN35[Math.min(20,n)]);
 store.set(K,{...(p||{}),L:to,m:p&&p.m!=null?p.m:-1,b,v:35});store.set(lvlKey(c,l),to);store.set(EN35_KEY,1);
 if(!moved&&window.LECT)LECT.exIds(l).forEach(id=>{const k='devoirs.lect.'+l+'.'+id,v=store.get(k,null);if(v!=null&&isFinite(+v))store.set(k,+v>19?35:EN35[Math.max(0,Math.floor(+v))])});
 runClear(c,l);if(store.get(cdKey(c,l),null))store.set(cdKey(c,l),null);return true}
(function(){try{if(lectEn35()){companionCat=undefined;route()}}catch(e){track('erreur_js',{m:'lecture 35 : '+e.message})}})();
// 4.38 (Glums, 2026-12-20): the first launch (FTUE) is for new profiles only. A profile that already has progress is
// marked as having done it, once, so it never plays for Chloé.
(function(){try{if(store.get(FTUE_KEY,null)||!hasProgress())return;store.set(FTUE_KEY,{done:new Date().toISOString().slice(0,10),was:'profil existant'})}catch(e){}})();
// The test profile of « Rejouer le premier lancement »: a band says so on every screen, with a way out.
if(SBX){const bar=document.createElement('div');bar.id='sbxbar';bar.setAttribute('role','status');
 bar.innerHTML=`<span>🧪 Essai du premier lancement</span><button type="button" data-x="again">Recommencer</button><button type="button" data-x="quit">Quitter</button>`;
 bar.onclick=e=>{const b=e.target.closest('[data-x]');if(!b)return;if(b.dataset.x==='quit')sbxQuit();else{SBX.d={};sbxSave();location.replace(location.pathname)}};
 document.body.appendChild(bar);document.body.classList.add('sbx');let lb=0;
 addEventListener('pointerdown',()=>{if(Date.now()-lb>30e3){lb=Date.now();sbxSave()}},true);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-SBX.at>SBX_IDLE)sbxQuit()})}
else setTimeout(autoBackup,5000);
