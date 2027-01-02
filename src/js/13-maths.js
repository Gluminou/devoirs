/* ---------- 4. maths ---------- */
/* Every answer is recorded per theme (synced): totals, the last 20 answers, a day-by-day history and a level.
   A theme's level rises after 8 answers or more at 90 % and falls at 50 % or less, so the numbers grow with her.
   A missed question is kept and asked again from the next day until she gets it right.
   The 15 calculations of the day give more room to the themes where she makes the most mistakes. */
const EMO=['🍎','⭐','🐟','🌸','🚗','🎈','🐞','🍓'];
function frames(n,e){const f=[];for(let s=0;s<n;s+=10){const c=Math.min(10,n-s);f.push(`<div class="frame">${Array.from({length:10},(_,j)=>`<span>${j<c?e:''}</span>`).join('')}</div>`)}return `<div class="frames" aria-label="${n} objets">${f.join('')}</div>`}
// CON-187 (ChatGPT, lot 4; Glums 01/01/2027, from the mockup): after a mistake the picture counts with her: each full box
// turns green with the running total under it (10, 20), the objects left over are circled in blue with the last total (24)
function framesSum(){let t=0;view().querySelectorAll('.frames .frame').forEach(f=>{const F=[...f.children].filter(x=>x.childNodes.length),full=F.length===10;
 t+=F.length;if(full)f.classList.add('f10');else F.forEach(x=>x.classList.add('un'));f.insertAdjacentHTML('beforeend',`<b class="fcum${full?'':' u'}">${t}</b>`)});
 const w=view().querySelector('.frames');if(w&&t)w.classList.add('summed')}
/* Maths monster levels (4.13, set on the 2025 programme, BO n° 41 of 31 October 2024, with Glums): at each level at
   most 3 new things, a theme that opens or a range that grows ("the numbers" = counting, before/after, comparing, tens
   and hundreds), and since 4.14 no wall: a range never more than doubles from one step to the next (Glums: "d'un niveau
   sur l'autre on ne doit pas voir un mur"). Levels 0-23 cover the CP (numbers to 59 by period 2, to 100 by period 3, whole euros to 100, o'clock,
   doubles 1-10 and tens to 50, halves of evens to 20 and 40-100, next ten, counting by 2 and by 10; since 4.111 (backlog CON-18,
   Glums 21/12: 4 levels inserted after 11, where Chloé was) also ordinals, position and the grid, solids, groups, reading a table,
   ruler and balance, sharing, two-step problems at 12-15 and written addition at 23), 24-39 the CE1
   (to 1000, tables, half and quarter hours, doubles and halves of the CE1 lists, written subtraction, cents, unit fractions, m/cm/km and g/kg, sharing), 40 and after
   the CE2 (to 10 000, all tables, minutes, euros with a comma, fractions up to 1/12, unit conversions, written
   multiplication, division as the inverse of the tables, perimeter). Calculations follow a little behind reading the numbers. For each theme, the
   steps [from level, biggest number]; for double and moitie the number names a list of the programme (DLIST, HLIST).
   No top level: past its last step a theme stays.
   Each question has a floor: 2 out of 3 are drawn above the theme's previous step (the new part), 1 out of 3 in the
   whole range, as review. The Test at level L mixes the open themes, with more questions where she makes mistakes;
   a theme mastered and left behind for 5 levels gives at most one question. */
const MSTEPS={count:[[0,10],[2,20],[4,30],[6,59],[8,79],[9,100]],next:[[0,10],[2,20],[4,30],[6,59],[8,79],[9,100],[24,200],[27,400],[31,700],[34,1000],[40,2000],[42,4000],[45,7000],[47,10000]],add:[[0,5],[1,10],[3,20],[6,30],[9,50],[17,100],[26,200],[31,400],[35,700],[38,1000],[41,2000],[45,4000],[48,7000],[49,10000]],prev:[[1,10],[2,20],[4,30],[6,59],[8,79],[9,100],[24,200],[27,400],[31,700],[34,1000],[40,2000],[42,4000],[45,7000],[47,10000]],compare:[[1,10],[2,20],[4,30],[6,59],[8,79],[9,100],[24,200],[27,400],[31,700],[34,1000],[40,2000],[42,4000],[45,7000],[47,10000]],formes:[[2,0]],sub:[[2,5],[4,10],[7,20],[11,30],[19,50],[24,100],[33,200],[37,400],[38,700],[39,1000],[44,2000],[48,4000],[50,7000],[51,10000]],comp:[[3,10],[17,20],[21,30],[22,50],[30,100]],double:[[3,5],[5,10],[16,50],[26,100],[35,500],[41,600]],dizaines:[[4,30],[6,59],[8,79],[9,99]],trou:[[5,10],[8,20],[16,30],[20,50],[28,100]],monnaie:[[5,5],[10,10],[18,15],[21,30],[22,50],[23,100]],droite:[[11,20]],soustrou:[[7,10],[18,20],[21,30],[29,50],[36,100]],probleme:[[7,10],[19,20],[20,30],[23,50],[28,100]],moitie:[[8,20],[18,100],[32,300],[36,1000],[43,1200]],heure:[[9,1],[25,2],[30,3],[42,4]],dizsup:[[10,30],[17,59],[20,100]],saut:[[10,20],[19,40],[22,60],[29,100]],saut10:[[11,100]],rendu:[[16,10],[26,15],[33,19]],centaines:[[24,200],[27,400],[31,700],[34,999],[40,2000],[42,4000],[45,7000],[47,9999]],mult:[[25,1],[27,2],[32,3],[35,4],[38,5],[40,6],[43,7],[46,8],[48,9]],longueur:[[13,0],[25,1],[34,2],[43,3]],cents:[[27,200],[31,400],[34,700],[37,1000],[42,2000]],partage:[[15,10],[28,20],[32,30],[37,50]],fraction:[[29,4],[33,10],[44,12]],masse:[[14,0],[30,1],[36,2],[46,3]],multpose:[[40,50],[44,99],[47,200],[49,500],[50,999]],division:[[41,3],[46,6],[49,9]],perimetre:[[45,10],[47,20],[50,40]],ordinal:[[12,10],[14,20]],reperage:[[12,1],[14,2]],solides:[[12,1]],paquets:[[13,1],[15,2]],donnees:[[13,1]],probleme2:[[15,30]],addpose:[[23,99]],
 collection:[[1,10]],motifs:[[3,1],[17,2]],encadrer:[[6,59],[17,100]],horloge:[[10,1],[19,2],[21,3]],mental:[[17,1],[18,2],[19,3]],bourses:[[18,20],[21,50]],metre:[[20,1]],quadrillage:[[21,1]],alignes:[[22,1]]};
// 4.101 (backlog CON-11, Glums 21/12 : chaque langue suit le programme officiel de son pays). Same levels and the same
// class ranges (CP 0-23 = Year 2 = 一年级, CE1 = Year 3 = 二年级, CE2 = Year 4 = 三年级); only the order of the themes
// changes, still at most 3 new things per level and no range more than doubling. England (National Curriculum 2014):
// time and fractions from Year 2, tables 2, 5, 10 then 3, 4, 8 (Year 3) then 6, 7, 9, 11, 12 (Year 4), written
// multiplication and perimeter in Year 3, no decimetres. China (人教版): 整时 in grade 1, all the 口诀 tables (5, 2, 3, 4, 6,
// 7, 8, 9) and 几时几分 in grade 2, numbers to 10 000 and 表内除法 at the end of grade 2, fractions and 吨 in grade 3.
// CON-39 (一年级 上册): 位置 (上下, 前后, 左右) is its 2nd unit and 认识图形 (长方体, 正方体, 圆柱, 球) its 4th, so the
// positions open at level 1 and the solids at level 3 (France: CE1, level 12); grids and robot paths stay out of grade 1.
// French (Chloé) is unchanged. Some England Year 2 steps land early in the Year 3 levels: the 3-per-level rule wins.
const MSTEPS_PAYS={fr:{motifs:[[3,1],[17,2],[20,3],[23,4]],mystere:[[16,30],[20,59],[23,100]],masse:[[14,0],[18,.5],[30,1],[36,2],[46,3]],probleme:[[7,10],[11,20],[16,30],[20,50],[28,100]],partage:[[15,10],[19,20],[22,30],[37,50]]},en:{cents:[[19,20],[22,100],[27,200],[31,400],[34,700],[37,1000],[42,2000]],mental:[[17,1],[18,2],[19,3],[21,4]],pair:[[16,100]],lettres:[[20,100]],graduations:[[19,1],[22,2]],saut35:[[14,1],[20,2]],fracq:[[14,1],[22,2]],unites:[[23,1]],duree:[[23,1]],horloge:[[10,1],[19,3]],bourses:[[18,20]],quadrillage:null,alignes:null,addpose:[[29,99]],formes:[[2,0],[11,1],[13,2]],solides:[[12,1],[15,2]],reperage:[[12,1],[14,2],[23,3]],donnees:[[7,1],[12,2],[15,3],[22,5]],heure:[[4,1],[6,2],[16,3],[21,4]],fraction:[[9,4],[16,5],[30,10],[38,12]],mult:[[13,1],[18,2],[21,3],[32,4],[34,5],[35,6],[41,7],[43,8],[45,9],[46,10],[48,11]],division:[[21,3],[40,6],[46,9]],longueur:[[13,0],[25,1],[39,2],[43,3]],masse:[[14,0],[27,1],[40,2],[46,3]],multpose:[[33,50],[39,99],[42,200],[44,500],[47,999]],perimetre:[[36,10],[44,20],[47,40]]},zh:{moitie:null,partage:null,paquets:null,metre:null,quadrillage:null,alignes:null,addpose:[[29,99]],reperage:[[1,1]],solides:[[3,1]],donnees:[[11,1],[14,3]],monnaie:[[12,10],[15,20],[18,50],[21,100]],yuanjiao:[[13,1],[16,2],[19,3]],bourses:[[17,20],[21,50]],heure:[[9,1],[23,2],[25,3],[30,4]],mult:[[24,1],[25,2],[27,3],[29,4],[30,5],[32,6],[33,7],[34,8]],division:[[39,5],[40,8]],longueur:[[25,1],[36,2],[43,3]],masse:[[40,1],[42,2],[43,3]],fraction:[[42,4],[44,10],[47,12]],next:[[0,10],[2,20],[4,30],[6,59],[8,79],[9,100],[24,200],[27,400],[31,700],[34,1000],[35,2000],[38,4000],[39,7000],[41,10000]],prev:[[1,10],[2,20],[4,30],[6,59],[8,79],[9,100],[24,200],[27,400],[31,700],[34,1000],[35,2000],[38,4000],[39,7000],[41,10000]],compare:[[1,10],[2,20],[4,30],[6,59],[8,79],[9,100],[24,200],[27,400],[31,700],[34,1000],[35,2000],[38,4000],[39,7000],[41,10000]],centaines:[[24,200],[27,400],[31,700],[34,999],[35,2000],[38,4000],[39,7000],[41,9999]]}};
// CON-31 (22/12): the English Year 2 (levels 0-23) gets its tables of 2, 5 and 10 with their divisions, counting in fives
// and threes, 1/3, 2/4 and 3/4 of a shape and of a quantity, choosing a unit, and lengths of time. To make room, copying on
// a grid and aligned points (not in the English programme) are left out, and column addition waits for Year 3.
// LOC-09 (22/12): halves, sharing, groups, the metre, copying on a grid and aligned points are not in the Chinese grade 1
// (division starts in grade 2), so they are left out there, and column addition waits for grade 2.
Object.assign(MSTEPS,MSTEPS_PAYS[UIL]||{});for(const t in MSTEPS)if(!MSTEPS[t])delete MSTEPS[t];
// SON-03: above range 20 the word problems (probleme, probleme2) come from a fixed bank, the same on every device (seeded
// by the range), so tools/voix.mjs can record each of them: they are read by the recorded voice, not the device's.
// gen() draws one problem's numbers; with a lower bound (Tests), only the bank's problems above it are kept.
const PBANK_N=50,PBANKS={};
function pbBank(key,gen){if(PBANKS[key])return PBANKS[key];const real=Math.random;let s=0;for(const ch of key)s=(s*31+ch.charCodeAt(0))>>>0;
 Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};const out=[],seen=new Set();
 try{for(let i=0;i<PBANK_N*20&&out.length<PBANK_N;i++){const x=gen(),k=x.join();if(!seen.has(k)){seen.add(k);out.push(x)}}}finally{Math.random=real}
 return PBANKS[key]=out}
const firstLevel=t=>(MSTEPS[t]||[[0]])[0][0];
// Floor of a question at step j of a theme: 2 times out of 3 the biggest number of the step before (the new part),
// otherwise the one of two steps before (review, never back to the very first numbers). 0 in the first steps.
// At a theme's first step, once it has been open for 2 levels, the floor is half its biggest number (2 times out of 3).
const stepFloor=(t,j,L)=>{const st=MSTEPS[t];if(!st)return 0;if(j<1)return L!=null&&L-st[0][0]>=2&&st[0][1]>=4&&Math.random()<2/3?Math.floor(st[0][1]/2):0;return Math.random()<2/3?st[j-1][1]:j>=2?st[j-2][1]:0};
const stepAt=(t,L)=>{const st=MSTEPS[t]||[[0,10]];let j=0;st.forEach(([l],k)=>{if(l<=L)j=k});return j};
// Mastered and left behind: the theme's last step is 5 levels back or more, and 80 % right over its last answers.
const mastered=(t,L)=>{const st=MSTEPS[t];if(!st||st[st.length-1][0]>L-5)return false;const s=statOf(mKey(t));return s.t>=5&&rate(s.last)>=.8};
// Biggest number of a theme at level L (at least its first step, for the exercises).
function maxAt(t,L){const st=MSTEPS[t];if(!st)return 10;let m=st[0][1];st.forEach(([l,v])=>{if(l<=L)m=v});return m}
const rng=(a,b,st=1)=>{const r=[];for(let x=a;x<=b;x+=st)r.push(x);return r};
// The numbers whose double (DLIST) or half (HLIST) is asked, per step, from the programme's lists for each year.
const DLIST=m=>m<=20?rng(1,m):m===50?rng(1,10).concat([20,30,40,50]):m===100?rng(1,15).concat(rng(20,50,5)):m===500?rng(1,15).concat(rng(20,50,5),[100,200,300,500]):rng(1,20).concat(rng(25,75,5),rng(100,600,100));
const HLIST=m=>m<=20?rng(2,m,2):m===100?rng(2,20,2).concat([40,60,80,100]):m===300?rng(2,30,2).concat(rng(40,100,10)):m===1000?rng(2,30,2).concat(rng(40,100,10),rng(200,1000,100)):rng(2,40,2).concat(rng(50,150,10),rng(200,1200,100));
// The new part of a list (what the step adds), or the whole list.
const newPart=(L,m,lo)=>{const all=L(m),old=lo>0?new Set(L(lo)):new Set(),n=all.filter(x=>!old.has(x));return n.length?n:all};
const TABLES={en:[2,5,10,3,4,8,6,7,9,11,12],zh:[5,2,3,4,6,7,8,9]}[UIL]||[2,5,10,3,4,6,7,8,9],HOURS=[tt('les heures pile'),tt('et demie'),tt('et quart'),tt('toutes les 5 minutes')];
function lvlText(type,m){return type==='formes'?(m>=1?tt('côtés et sommets'):''):type==='mult'?tt('tables de {l}',{l:TABLES.slice(0,m).join(', ')}):type==='heure'?HOURS.slice(0,m).join(', '):type==='moitie'?(m===1000||m===1200?tt("moitiés jusqu'à {n} (et des centaines)",{n:Math.max(...HLIST(m))}):tt("moitiés jusqu'à {n}",{n:Math.max(...HLIST(m))})):type==='double'&&m>20?({50:tt('doubles de 1 à 10 et des dizaines'),100:tt('doubles de 1 à 15 et de 5 en 5'),500:tt("doubles jusqu'à 15, de 5 en 5 et des centaines")}[m]||tt('doubles du CE2')):type==='comp'?tt('faire {n}',{n:m}):type==='rendu'?tt("prix jusqu'à {n} €",{n:m}):type==='monnaie'?tt("jusqu'à {n} €",{n:m}):type==='cents'?(m>1000?tt('écriture à virgule'):tt("jusqu'à {n} centimes",{n:m})):type==='fraction'?(m<=4?tt('demis et quarts'):m<=10?tt('une part : 1/2 à 1/10'):tt("plusieurs parts, jusqu'à 1/12")):type==='longueur'?[tt('comparer, mesurer en cm'),tt('cm, m ou km'),tt('m et cm'),tt('mm, cm, dm, m, km')][Math.min(3,m)]:type==='masse'?[tt('comparer avec la balance'),tt('g ou kg'),tt('kg et g'),tt('g, kg, t')][Math.min(3,m)]:type==='ordinal'?(m<=10?tt('du 1er au 10e'):tt('du 1er au 20e')):type==='reperage'?(m<2?tt('gauche, droite, sur, sous, devant, derrière'):m<3?tt('le quadrillage'):tt('quarts de tour')):type==='paquets'?(m<2?tt('paquets dessinés'):tt('paquets et problèmes')):type==='donnees'?(m<=1?'':[tt('le tableau'),tt('les bâtons de comptage'),tt('les pictogrammes'),tt('pictogrammes et diagrammes en barres'),tt('comparer et additionner')][Math.min(5,m)-1]):type==='solides'?(m>=2?tt('faces, sommets, arêtes'):''):type==='quadrillage'||type==='alignes'||type==='collection'?'':type==='motifs'?(m<2?tt('motifs simples'):m<3?tt('motifs plus longs'):m<4?tt('motifs de quatre dessins'):tt('le rang d’un dessin')):type==='mental'?[tt('ajouter 9'),tt('ajouter ou retirer des dizaines'),tt('reculer depuis une dizaine')].slice(0,m).join(', '):type==='metre'?tt('m et cm'):type==='bourses'?tt("jusqu'à {n} €",{n:m}):type==='horloge'?(m<2?tt('les heures pile'):tt('les moments de la journée')):type==='division'?tt('tables de {l}',{l:TABLES.slice(0,m).join(', ')}):type==='multpose'?tt("jusqu'à {n} × 9",{n:m}):type==='perimetre'?tt("côtés jusqu'à {n} cm",{n:m}):tt("jusqu'à {n}",{n:m})}
// After a wrong answer the voice reads the correction and the Suivant button (b) stays asleep until it ends (Glums 4.61:
// she hears the whole explanation). say() returns speak()'s promise; with no voice it ends at once. 30 s at most.
// SON-24: it keeps say, so that fixRow can offer « Réécouter » next to Suivant; that button appears when it wakes up.
let fixBtn=null;
function fixWait(b,say){if(!b)return;fixBtn=b;b._say=say;b.disabled=true;b.classList.add('fixwait');const lab=b.innerHTML;b.innerHTML=tt('🔊 Écoute bien…');
 let done=false;const wake=()=>{if(done)return;done=true;if(fixBtn===b)fixBtn=null;if(!document.body.contains(b))return;b.disabled=false;b.classList.remove('fixwait');b.innerHTML=lab;const re=$('nxre');if(re)re.hidden=false};
 setTimeout(()=>{if(!document.body.contains(b)){wake();return}Promise.resolve(say()).then(wake,wake)},300);setTimeout(wake,30000)}
// CON-146: a number typed with zeros in front is the same number (« 05 » is 5)
const noZero=v=>String(v).replace(/^0+(?=\d)/,'');
const fixWaiting=()=>!!(fixBtn&&document.body.contains(fixBtn)&&fixBtn.disabled);
// French spacing: a colon, ! or ? never starts a line
const nbsp=t=>String(t).replace(/ ([:;!?])/g,'\u00a0$1');
// 4.63 (Glums: « améliore les explications »): each correction shows HOW to find the answer, with her numbers.
// 4.81 (languages): every sentence goes through tt(); a count with its noun goes through pl() (the plural rule of the
// language), money through money() (euros in French, pounds and pence in British English: tt('{n} €')).
const tens=n=>pl(n,tt('{n} dizaine',{n}),tt('{n} dizaines',{n})),units=n=>pl(n,tt('{n} unité',{n}),tt('{n} unités',{n})),hundreds=n=>pl(n,tt('{n} centaine',{n}),tt('{n} centaines',{n}));
const money=n=>tt('{n} €',{n}),moneySay=n=>UIL==='fr'?n+' euros':money(n),curParts=()=>tt('{n} €').split('{n}'),centParts=()=>tt('{n} c').split('{n}');
const withUnit=(v,q)=>q.unit==='€'?money(v):String(v)+(q.unit||'');
// CON-177 (31/12/2026): pence in the English Year 2 (theme cents, steps 20 and 100). The programme asks for the £ and p signs,
// making an amount with coins, the same amount with other coins, and giving change in one unit. Real coins: 1p and 2p are
// copper, 5p and 10p silver, 20p and 50p silver with seven sides; drawn as the art direction asks (plum outline, flat fill,
// one darker shade, one highlight).
const PENCE_R={1:36,2:43,5:33,10:42,20:38,50:45};
function coinP(v){const r=PENCE_R[v],cu=v<5,A=cu?'#E09A66':'#D5DAE4',B=cu?'#BF7644':'#A9B2C3',pt=(R,k)=>{const t=(-90+k*360/7)*Math.PI/180;return(50+R*Math.cos(t)).toFixed(1)+' '+(50+R*Math.sin(t)).toFixed(1)},
  hep=R=>`<path d="M${pt(R,0)}${[1,2,3,4,5,6,0].map(k=>`A${(R*1.8).toFixed(1)} ${(R*1.8).toFixed(1)} 0 0 1 ${pt(R,k)}`).join('')}Z"`,form=(R,x)=>v>=20?hep(R)+` ${x}/>`:`<circle cx="50" cy="50" r="${R}" ${x}/>`;
 return`<svg class="penny p${v}" viewBox="0 0 100 100" role="img" aria-label="${v}p">${form(r,`class="edge" fill="${B}" stroke="#2B1E3F" stroke-width="4" stroke-linejoin="round"`)}<g transform="translate(-2 -2)">${form(r-5.5,`fill="${A}"`)}</g><path d="M${50-r*.66} ${50-r*.3}A${r*.74} ${r*.74} 0 0 1 ${50-r*.22} ${50-r*.7}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><text x="49" y="${v>=10?59:60}" text-anchor="middle" font-size="${v>=10?27:29}" fill="#2B1E3F">${v}p</text></svg>`}
const PAY1=[10,5,5,2,2,1,1],PAY2=[50,20,20,10,5,2,2,1],pSum=c=>c.reduce((x,y)=>x+y,0),pList=c=>c.map(v=>v+'p').join(' + ');
// the coins of a purse that make t, biggest first; not: the ways already known
function pWays(purse,t){const out=new Map();for(let b=1;b<1<<purse.length;b++){const c=purse.filter((_,j)=>b>>j&1);if(pSum(c)===t)out.set(c.join(),c)}return[...out.values()].sort((x,y)=>x.length-y.length)}
function pence(m,lo=0){const small=m<=20,D=small?[10,5,2,1]:[50,20,10,5,2,1],k=Math.random(),one=n=>Array.from({length:n},()=>pick(D)).sort((a,b)=>b-a),row=c=>`<div class="pennies">${c.map(coinP).join('')}</div>`;
 // making an amount: every amount can be paid with the purse, often in two ways, and the correction shows the second one
 if(k<.32){const purse=small?PAY1:PAY2,t=redraw(()=>rnd(small?3:Math.max(11,Math.min(60,lo+1)),small?20:99),x=>small||!purse.includes(x)),W=pWays(purse,t),w=W[0],o=W.find(x=>x.join()!==w.join());
  return{money:{target:t,purse,p:1},a:t,k:'p'+t,unit:'p',l:'Make this amount with the coins.',calc:[(w.length>1?pList(w)+' = ':''),t,'p'],
   why:(w.length>1?`Start with the biggest coin that fits, then add more: ${pList(w)} = ${t}p.`:`One coin is enough: ${t}p.`)+(o?` Another way: ${pList(o)} = ${t}p.`:'')}}
 // how much: count the value, not the coins
 if(k<.56){let c;do{c=one(rnd(small?2:3,small?4:5))}while(pSum(c)>(small?20:99)||new Set(c).size<2||c.length===pSum(c));const t=pSum(c);
  return{html:row(c),a:t,k:'h'+c.join('.'),unit:'p',l:'How many pence are there?',calc:[pList(c)+' = ',t,'p'],why:`Count the value of each coin, starting with the biggest: ${pList(c)} = ${t}p.`}}
 // the same amount with other coins
 if(k<.8){for(;;){const ref=one(rnd(1,small?2:3)),t=pSum(ref);if(t<(small?5:15)||t>(small?20:99))continue;
   const g=()=>{for(let i=0;i<200;i++){const c=one(rnd(2,5));if(pSum(c)===t&&c.join()!==ref.join())return c}return null},good=g();if(!good)continue;
   const P=[good],S=new Set([t]);for(let i=0;i<400&&P.length<4;i++){const c=one(rnd(2,5)),s=pSum(c);if(!S.has(s)&&s<=(small?20:99)&&Math.abs(s-t)<=(i<200?small?6:20:99)){S.add(s);P.push(c)}}
   if(P.length<4)continue;const O=shuffle(P),j=O.indexOf(good),ch=[tt('le rouge|porte-monnaie'),tt('le bleu|porte-monnaie'),tt('le vert|porte-monnaie'),tt('le jaune|porte-monnaie')],CL=['red','blue','green','yellow'];
   return{html:row(ref)+`<div class="purses">${O.map((c,n)=>`<div class="pm ${CL[n]}">${pmSign(CL[n])}${c.map(coinP).join('')}</div>`).join('')}</div>`,choices:ch,ci:Object.fromEntries(ch.map((c,n)=>[c,pmSign(CL[n])])),a:ch[j],k:'s'+ref.join('.')+'/'+O.map(c=>c.join('.')).join('/'),l:'Which purse has the same amount?',
    calc:['',ch[j],''],why:`${pList(ref)}${ref.length>1?` = ${t}p`:''}, and ${ch[j]} has ${pList(good)} = ${t}p too. Different coins can make the same amount.`}}}
 // giving change, in pence only
 const pay=pick(small?[[10],[20],[10,5],[10,10]]:[[50],[50],[20,20],[50,20],[50,50]]),tot=pSum(pay),p=small?rnd(Math.max(2,tot-10),tot-1):rnd(Math.max(5,tot-30),tot-1),toy=pick(['🧸','🪣','🎈','🚗','🪀','🧩','⚽']);
 return{inAns:true,html:`<div class="achat"><div><b>${tt('Tu achètes')}</b><span class="toy">${toy}<span class="prix">${p}p</span></span></div>${BUY_ARROW}<div><b>${tt('Tu donnes')}</b><span class="paid">${pay.map(coinP).join('')}</span></div>${BUY_ARROW}<div class="rend"><b>${tt('On te rend')}</b><div class="answer" id="ans"></div></div></div>`,a:tot-p,k:'c'+p+'/'+tot,unit:'p',l:'You pay with these coins. How many pence do you get back?',
  calc:[`${tot} − ${p} = `,tot-p,'p'],why:`You gave ${tot}p and it costs ${p}p. Count on from ${p} to ${tot}: that makes ${tot-p}p.`}}
// CON-184 (31/12/2026): the figures of the English Year 2 (formes, step 2): a line of symmetry in a vertical, horizontal or slanting
// line, the missing half, and shapes sorted by their number of sides. Drawn in code (plum outline, flat fill, one darker shade).
// Each figure = its corners around its centre; sym() folds the corners along the line, so no answer is written by hand.
const FIG=(()=>{const reg=(n,r)=>Array.from({length:n},(_,k)=>{const t=(-90+k*360/n)*Math.PI/180;return[r*Math.cos(t),r*Math.sin(t)]}),
 F={'the square':[[-34,-34],[34,-34],[34,34],[-34,34]],'the rectangle':[[-44,-25],[44,-25],[44,25],[-44,25]],'the triangle':[[0,-42],[40,34],[-40,34]],'the slanted triangle':[[-42,-34],[44,34],[-42,34]],
  'the kite':[[0,-46],[29,-12],[0,46],[-29,-12]],'the arrow':[[0,-46],[36,-6],[15,-6],[15,42],[-15,42],[-15,-6],[-36,-6]],'the star':reg(10,1).map(([x,y],k)=>[x*(k%2?19:46),y*(k%2?19:46)]),'the parallelogram':[[-20,-28],[46,-28],[20,28],[-46,28]],
  'the hexagon':reg(6,44),'the pentagon':reg(5,44),'the house':[[0,-44],[38,-10],[38,40],[-38,40],[-38,-10]],'the trapezium':[[-22,-28],[22,-28],[44,28],[-44,28]],'the L shape':[[-34,-44],[-8,-44],[-8,18],[36,18],[36,44],[-34,44]],
  'the cross':[[-15,-44],[15,-44],[15,-15],[44,-15],[44,15],[15,15],[15,44],[-15,44],[-15,15],[-44,15],[-44,-15],[-15,-15]]};
 for(const k in F){const c=F[k],mx=c.reduce((a,p)=>a+p[0],0)/c.length,my=c.reduce((a,p)=>a+p[1],0)/c.length;F[k]=c.map(([x,y])=>[x-mx,y-my])}return F})();
const FIG_COL=[['#7DB8F5','#4F8FD6'],['#F9A8C4','#E07BA0'],['#FFD166','#E3AE3B'],['#8FDDA6','#5FBB7C'],['#C4B5FD','#9C88E8']];
// a: the line, in degrees from the vertical (0 vertical, 90 horizontal, 45 and 135 slanting)
const figSym=(n,a)=>{const t=(a-90)*Math.PI/180,c=Math.cos(2*t),d=Math.sin(2*t),P=FIG[n];return P.every(([x,y])=>{const X=x*c+y*d,Y=x*d-y*c;return P.some(q=>Math.hypot(q[0]-X,q[1]-Y)<1.5)})};
let figN=0;
// o: {line: angle, half: 'l' or 'r', flip: upside down, c: colour}
function figSVG(n,o={}){const id='fg'+(++figN),[A,B]=FIG_COL[o.c||0],pts=FIG[n].map(([x,y])=>x.toFixed(1)+' '+((o.flip?-1:1)*y).toFixed(1)).join('L'),d='M'+pts+'Z',h=o.half,vb=h?h==='l'?'-60 -60 66 120':'-6 -60 66 120':'-60 -60 120 120',
  t=o.line==null?null:(o.line-90)*Math.PI/180,x=t==null?0:56*Math.cos(t),y=t==null?0:56*Math.sin(t);
 return`<svg viewBox="${vb}" class="fig${h?' half':''}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${d}"/></clipPath>${h?`<clipPath id="${id}h"><rect x="${h==='l'?-60:0}" y="-60" width="60" height="120"/></clipPath>`:''}</defs>
  <g${h?` clip-path="url(#${id}h)"`:''}><g clip-path="url(#${id})"><rect x="-60" y="-60" width="120" height="120" fill="${B}"/><path d="${d}" transform="translate(-4 -4)" fill="${A}"/></g><path d="${d}" fill="none" stroke="#2B1E3F" stroke-width="4" stroke-linejoin="round"/></g>
  ${h?`<path d="M0 -56V56" stroke="#D6455B" stroke-width="3.5" stroke-dasharray="7 6" stroke-linecap="round"/>`:t==null?'':`<path d="M${-x} ${-y}L${x} ${y}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/><path d="M${-x} ${-y}L${x} ${y}" stroke="#D6455B" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round"/>`}</svg>`}
const FIG_WAY={0:'top to bottom',90:'side to side',45:'slanting',135:'slanting'};
function figures(){const N=Object.keys(FIG),cap=s=>s[0].toUpperCase()+s.slice(1),r=Math.random(),cols=shuffle([0,1,2,3,4]);
 const done=(L,ok,q)=>({choices:shuffle(L.map(x=>x.n)),pics:Object.fromEntries(L.map((x,j)=>[x.n,figSVG(x.f||x.n,{c:cols[j],...x.o})])),a:ok,calc:['',ok,''],...q});
 if(r<.4){const A=[0,90,45,135],good=pick(N.flatMap(n=>A.filter(a=>figSym(n,a)).map(a=>[n,a]))),L=[{n:good[0],o:{line:good[1]}}];
  // the wrong ones: another figure, with a line that does not fold it well (the slanting line of the rectangle comes often)
  shuffle(N.filter(n=>n!==good[0])).sort((a,b)=>(b==='the rectangle')*Math.random()*2-(a==='the rectangle')*Math.random()*2).forEach(n=>{const bad=A.filter(a=>!figSym(n,a));if(L.length<4&&bad.length)L.push({n,o:{line:n==='the rectangle'?pick([45,135]):pick(bad)}})});
  return done(L,good[0],{k:'y'+good.join('/')+L.map(x=>x.n).join(),l:'On which picture is the dotted line a line of symmetry?',why:`Fold ${good[0]} along the dotted line: both halves match exactly.${L.some(x=>x.n==='the rectangle'&&good[0]!=='the rectangle')?' Fold the rectangle along its slanting line: the corners do not match.':''}`})}
 if(r<.7){const V=N.filter(n=>figSym(n,0)),n=pick(V),c=cols[0],up=x=>!figSym(x,90),L=[{n,o:{half:'r',c}}];if(up(n))L.push({n:n.replace('the ','the upside-down '),f:n,o:{half:'r',flip:1,c}});
  shuffle(V.filter(x=>x!==n)).forEach(x=>{if(L.length<4)L.push({n:x,o:{half:'r',c}})});
  return done(L,n,{html:`<div class="figq">${figSVG(n,{half:'l',c})}</div>`,k:'z'+L.map(x=>x.n).join(),l:'Which piece makes the other half?',why:`The line of symmetry is a mirror: the other half is the same shape, the other way round. It makes ${n}.`})}
 const n=pick([3,4,5,6]),sd=x=>FIG[x].length,IN=N.filter(x=>sd(x)===n),OUT=N.filter(x=>sd(x)!==n&&sd(x)<8),box=`<div class="figbox">${n} sides</div>`;
 if(IN.length>=3&&r<.85){const w=pick(OUT),L=[{n:w},...shuffle(IN).slice(0,3).map(x=>({n:x}))];
  return done(L,w,{html:box,k:'w'+n+L.map(x=>x.n).join(),l:'One shape is in the wrong box. Which one?',why:`${cap(w)} has ${sd(w)} sides. The others have ${n} sides.`})}
 const g=pick(IN),L=[{n:g},...shuffle(OUT).slice(0,3).map(x=>({n:x}))];
 return done(L,g,{html:box,k:'g'+n+L.map(x=>x.n).join(),l:'Which shape goes in this box?',why:`Count the straight sides: ${g} has ${n} sides.`})}
function cmpMeasure(){const U=pick([['cm',2,99],['m',2,20],['g',10,500],['kg',1,20],['ml',10,500],['l',1,10]]),[u,lo,hi]=U,st=u==='g'||u==='ml'?10:1,
  a=st*rnd(lo/st,hi/st),b=Math.random()<.15?a:st*rnd(lo/st,hi/st),s=a<b?'<':a>b?'>':'=';
 return{q:`${a} ${u} ? ${b} ${u}`,a:s,k:`${a}${u}?${b}`,cmp:1,l:tt('Plus petit, plus grand ou pareil ?'),calc:[`${a} ${u} `,s,` ${b} ${u}`],
  why:s==='='?`They are the same: ${a} ${u} = ${b} ${u}.`:s==='<'?`${a} ${u} is less than ${b} ${u}, because ${a} is less than ${b}.`:`${a} ${u} is more than ${b} ${u}, because ${a} is more than ${b}.`}}
// CON-182 (31/12/2026): the English Year 2 programme tells the time with « quarter past », « half past » and « quarter to »
const hm=(h,m)=>UIL==='en'&&(m===15||m===30||m===45)?(m===15?'quarter past '+h:m===30?'half past '+h:'quarter to '+(h%12+1)):m?tt('{h} h {m}',{h,m:String(m).padStart(2,'0')}):tt('{h} h',{h});
function gapWhy(a,t){const g=t-a;if(g<=0)return `${a} + 0 = ${t}.`;
 if(g<=4)return tt('Compte à partir de {a} : {list}.',{a,list:Array.from({length:g},(_,j)=>a+j+1).join(', ')})+' '+pl(g,tt('Cela fait {n} bond.',{n:g}),tt('Cela fait {n} bonds.',{n:g}));
 if(t===10&&a)return tt('La boîte de 10 a {A} et {g} cases vides : {a} + {g} = 10.',{A:pl(a,tt('{n} jeton',{n:a}),tt('{n} jetons',{n:a})),a,g});
 if(t%10===0&&a%10&&g<10)return tt('{u} + {g} = 10, donc {a} + {g} = {t}.',{u:a%10,g,a,t});
 if(t%10===0&&a%10===0)return tt('En dizaines : {x} + {y} = {z}. Il manque donc {g}.',{x:tens(a/10),y:tens(g/10),z:tens(t/10),g});
 if(t%10===0){const up=a+10-a%10;return tt("D'abord jusqu'à {up} : {a} + {d1} = {up}. Puis {up} + {d2} = {t}. En tout : {d1} + {d2} = {g}.",{up,a,d1:up-a,d2:t-up,t,g})}
 return tt('Il manque {t} − {a} = {g}. Vérifie : {a} + {g} = {t}.',{t,a,g})}
function clockWhy(h,m){const nx=h%12+1;
 if(!m)return tt("La petite aiguille est sur le {h} : {hh}. La grande aiguille est tout en haut, sur le 12 : c'est pile.",{h,hh:pl(h,tt('{n} heure',{n:h}),tt('{n} heures',{n:h}))});
 const g=m===30?tt("sur le 6 : c'est et demie, trente minutes"):m===15?tt("sur le 3 : c'est et quart, quinze minutes"):m===45?tt('sur le 9 : quarante-cinq minutes'):tt('sur le {k} : on compte de 5 en 5, cela fait {m} minutes',{k:m/5,m});
 return tt('La grande aiguille est {g}. La petite aiguille est entre le {h} et le {nx} : elle a passé le {h}, il est donc {time}.',{g,h,nx,time:hm(h,m)})}
function countWhy(n){if(n<10)return tt("Compte en touchant chaque objet une seule fois : {list}. Le dernier nombre dit, c'est combien il y en a.",{list:Array.from({length:n},(_,j)=>j+1).join(', ')});
 const t=Math.floor(n/10),u=n%10,v={t,x:t*10,u,n};
 return u?pl(t,tt('Il y a {t} boîte pleine de 10, donc {x}, et encore {u} : {x} + {u} = {n}.',v),tt('Il y a {t} boîtes pleines de 10, donc {x}, et encore {u} : {x} + {u} = {n}.',v))
  :pl(t,tt('Il y a {t} boîte pleine de 10, donc {x}.',v),tt('Il y a {t} boîtes pleines de 10, donc {x}.',v))}
function cmpWhy(a,b){if(a===b)return tt("{a} et {b}, c'est le même nombre : on écrit =.",{a,b});
 const lo=Math.min(a,b),hi=Math.max(a,b),tip=' '+tt('La pointe du signe montre toujours le plus petit.');
 if(hi<10)return tt('Quand on compte, {lo} vient avant {hi} : {lo} est plus petit.',{lo,hi})+tip;
 const sa=String(a),sb=String(b);if(sa.length!==sb.length)return tt("{hi} s'écrit avec {dh} chiffres, {lo} avec {dl} seulement : {hi} est plus grand.",{hi,lo,dh:String(hi).length,dl:String(lo).length})+tip;
 const P=[tt('unités|rang'),tt('dizaines|rang'),tt('centaines|rang'),tt('milliers|rang')],L=sa.length;for(let j=0;j<L;j++)if(sa[j]!==sb[j]){const v={p:P[L-1-j],x:sa[j],a,y:sb[j],b,lo,hi};
  return (j?tt('Même début, alors on regarde les {p} : {x} pour {a}, {y} pour {b}. Donc {lo} est plus petit que {hi}.',v):tt("On regarde d'abord les {p} : {x} pour {a}, {y} pour {b}. Donc {lo} est plus petit que {hi}.",v))+tip}
 return ''}
// 4.59 (Glums: « apporte plus de précisions »): after a wrong addition, subtraction or double, a way to find it.
function addWhy(a,b){const big=Math.max(a,b),sm=Math.min(a,b),c=a+b;
 if(!sm)return tt('Ajouter zéro ne change rien : {c}.',{c});
 if(sm<=4&&c<=20)return tt('Pars de {big} et avance de {sm} : {list}.',{big,sm,list:Array.from({length:sm},(_,j)=>big+j+1).join(', ')});
 if(big<100&&sm<10&&big%10+sm>10){const to=10-big%10;return tt('Passe par {x} : {big} + {to} = {x}, puis {x} + {r} = {c}.',{x:big+to,big,to,r:sm-to,c})}
 if(a<100&&b<100&&a>=10&&b>=10){const ta=a-a%10,tb=b-b%10,u=a%10+b%10;return tt('Les dizaines : {ta} + {tb} = {s}. Les unités : {ua} + {ub} = {u}. Ensemble : {s} + {u} = {c}.',{ta,tb,s:ta+tb,ua:a%10,ub:b%10,u,c})}
 if(sm<10&&big<100)return tt('Pars de {big} et avance de {sm} : tu arrives à {c}.',{big,sm,c});
 return tt('Vérifie : {c} − {b} = {a}.',{c,b,a})}
function subWhy(a,b){const c=a-b;
 if(!b)return tt('Enlever zéro ne change rien : {a}.',{a});
 if(b<=4&&a<=20)return tt('Pars de {a} et recule de {b} : {list}. Vérifie : {c} + {b} = {a}.',{a,b,c,list:Array.from({length:b},(_,j)=>a-j-1).join(', ')});
 if(a<100&&b<10&&a%10>0&&a%10<b){const to=a%10;return tt('Passe par {x} : {a} − {to} = {x}, puis {x} − {r} = {c}.',{x:a-to,a,to,r:b-to,c})}
 if(a<100&&b>=10&&a%10>=b%10){const ta=a-a%10,tb=b-b%10;return tt('Les dizaines : {ta} − {tb} = {d}. Les unités : {ua} − {ub} = {u}. Ensemble : {c}.',{ta,tb,d:ta-tb,ua:a%10,ub:b%10,u:a%10-b%10,c})}
 return tt('Vérifie : {c} + {b} = {a}.',{c,b,a})}
function doubleWhy(a){if(a<10||a>=100)return tt("Le double de {a}, c'est {a} + {a} = {d}.",{a,d:2*a});
 const t=a-a%10,u=a%10;if(!u)return tt("Le double de {a}, c'est {x} + {x} = {y}, donc {d}.",{a,x:tens(a/10),y:tens(a/5),d:2*a});
 return tt("Le double de {t}, c'est {t2}. Le double de {u}, c'est {u2}. Ensemble : {t2} + {u2} = {d}.",{t,t2:2*t,u,u2:2*u,d:2*a})}
const SHAPES={carré:tt('carré'),rectangle:tt('rectangle'),triangle:tt('triangle'),cercle:tt('cercle'),pentagone:tt('pentagone'),hexagone:tt('hexagone')};
// CON-169 (31/12), French CP: what the official programme of 2024 asks. Above 20, a child of the CP takes away or completes by
// less than ten without crossing a ten (or down from, or up to, a whole ten), or by whole tens; 43 − 24 and 19 + ? = 43 are
// CE1. Two numbers of two digits are added with a carry (37 + 18) only at the step 100, at the end of the year.
const CPN=m=>UIL==='fr'&&(m===30||m===50),cpGap=(c,b)=>b%10===0||(b<10&&(c%10===0||c%10>=b)),
 cpSub=(a,b,m)=>cpGap(a,b)||(m===50&&b>9&&a%10>=b%10),cpAdd=(a,b)=>a<10||b<10||a%10+b%10<=10;
const redraw=(f,ok)=>{let x=f();for(let t=0;t<300&&!ok(x);t++)x=f();return x};
const PBH_N=24;
function pbHidden(m){const no1=x=>x>1&&(x===11||x%10!==1),hi=m===30?20:30;
 return redraw(()=>{const j=rnd(5,7),b=rnd(2,m===30?9:20),c=rnd(3,m-b);return [j,b,c]},([j,b,c])=>b+c>hi&&no1(b)&&no1(c)&&no1(b+c)&&(j===5?cpAdd(b,c):cpGap(b+c,b)))}
function pbHiddenQ([j,b,c]){const t=b+c,txt=j===5?tt('Tom a mangé {b} bonbons. Il lui en reste {c}. Combien de bonbons avait-il au début ?',{b,c}):
  j===6?tt("Il y avait {t} oiseaux sur l'arbre. Il n'en reste que {c}. Combien d'oiseaux se sont envolés ?",{t,c}):
  tt('Ce matin, Lola avait {c} billes. Ce soir, elle en a {t}. Combien de billes a-t-elle gagnées ?',{c,t});
 return{html:`<p class="pb">${esc(txt)}</p>`,say:txt,a:j===5?t:b,k:'c'+j+'-'+b+'-'+c,l:tt('Fais un dessin dans ta tête, puis écris la réponse.'),
  calc:j===5?[`${b} + ${c} = `,t,'']:j===6?[`${t} − `,b,` = ${c}`]:[`${c} + `,b,` = ${t}`],
  why:j===5?tt('Au début, il avait les bonbons mangés et ceux qui restent : {b} + {c} = {t}.',{b,c,t}):j===6?tt('Les oiseaux envolés, c’est ce qui manque : {t} − {c} = {b}.',{t,c,b}):tt('Les billes gagnées, c’est ce qui manque pour aller de {c} à {t} : {c} + {b} = {t}.',{b,c,t})}}
const PMS={red:['#E5484D','M24 41C12 32 6 26 6 18 6 12 10.500 8 15.500 8c3.500 0 6.500 2 8.500 5 2-3 5-5 8.500-5C37.500 8 42 12 42 18c0 8-6 14-18 23z'],blue:['#2B5CC8','M9 9h30v30H9z'],green:['#2F9E5B','M24 7l19 33H5z'],yellow:['#F2B705','M24 5l5.700 12.400 13.500 1.600-10 9.200 2.700 13.400L24 34.900l-11.900 6.700 2.700-13.400-10-9.200 13.500-1.600z']};
const pmSign=cl=>`<svg class="pmsg" viewBox="0 0 48 48" aria-hidden="true"><path d="${PMS[cl][1]}" fill="${PMS[cl][0]}" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="${PMS[cl][1]}" fill="${PMS[cl][0]}" stroke="#2B1E3F" stroke-width="3.500" stroke-linejoin="round"/></svg>`;
const GEN={
 add:(m,lo=0)=>{const [a,b]=redraw(()=>{if(lo>0){const c=rnd(lo+1,m),a=rnd(1,c-1);return [a,c-a]}const a=rnd(0,m);return [a,rnd(0,m-a)]},([a,b])=>!CPN(m)||cpAdd(a,b));return{q:`${a} + ${b} = ?`,a:a+b,k:`${a}+${b}`,obj:objAdd(a,b),calc:[`${a} + ${b} = `,a+b,''],why:addWhy(a,b)}},
 sub:(m,lo=0)=>{const [a,b]=redraw(()=>{const a=rnd(Math.max(1,lo+1),m);return [a,lo>0?rnd(1,a-1):rnd(0,a)]},([a,b])=>!CPN(m)||a<=20||cpSub(a,b,m));return{q:`${a} − ${b} = ?`,a:a-b,k:`${a}-${b}`,obj:a<30?{k:'take',n:a,b}:undefined,calc:[`${a} − ${b} = `,a-b,''],why:subWhy(a,b)}},
 comp:m=>{const a=m>=100?5*rnd(1,m/5-1):redraw(()=>rnd(1,m-1),a=>!CPN(m)||cpGap(m,m-a));return{q:`${a} + ? = ${m}`,a:m-a,k:a,obj:m<=20?{k:'fill',a,c:m}:undefined,l:tt('Combien pour faire {m} ?',{m}),calc:[`${a} + `,m-a,` = ${m}`],why:gapWhy(a,m)}},
 count:(m,lo=0)=>{const n=rnd(Math.max(1,lo+1),m),t=Math.floor(n/10),u=n%10,e=pick(EMO);return{html:frames(n,e),a:n,k:n, /* CON-189 (Glums 01/01/2027): no « Avec des objets » here, the things to count are already drawn */l:tt('Combien y en a-t-il ?'),
  calc:n<=10?['',n,'']:[`${Array(t).fill(10).join(' + ')}${u?' + '+u:''} = `,n,''],why:countWhy(n)}},
 // CON-184 (31/12/2026): the English Year 2 also compares measures with <, > and = (lengths, masses, capacities, same unit)
 compare:(m,lo=0)=>{if(UIL==='en'&&m>=100&&Math.random()<.3)return cmpMeasure();const a=rnd(lo,m),b=Math.random()<.15?a:rnd(lo,m),s=a<b?'<':a>b?'>':'=';return{q:`${a} ? ${b}`,a:s,k:`${a}?${b}`,cmp:1,l:tt('Plus petit, plus grand ou pareil ?'),
  calc:[`${a} `,s,` ${b}`],why:cmpWhy(a,b)}},
 next:(m,lo=0)=>{const a=rnd(Math.min(lo,m-1),m-1);return{q:`${a} → ?`,a:a+1,k:a,fixp:{k:'step',from:a-2,to:a+2,start:a,end:a+1},l:tt('Le nombre juste après'),calc:[`${a} → `,a+1,''],why:a%10===9?tt('Après {a}, on dit {b} : les unités repartent à zéro et on passe à la dizaine suivante.',{a,b:a+1}):tt("Après {a}, on dit {b} : c'est {a} + 1.",{a,b:a+1})}},
 prev:(m,lo=0)=>{const a=rnd(Math.max(1,lo+1),m);return{q:`? → ${a}`,a:a-1,k:a,fixp:{k:'step',from:a-3,to:a+1,start:a,end:a-1},l:tt('Le nombre juste avant'),calc:['',a-1,` → ${a}`],why:a%10===0?tt("Juste avant {a}, il y a {b} : on revient à la dizaine d'avant, et les unités finissent par 9.",{a,b:a-1}):tt("Juste avant {a}, il y a {b} : c'est {a} − 1.",{a,b:a-1})}},
 double:(m,lo=0)=>{const a=pick(newPart(DLIST,m,lo));return{q:`${a} + ${a} = ?`,a:2*a,k:a,fixp:a<=10?{k:'mirror',n:a}:undefined,l:tt('Le double'),calc:[`${a} + ${a} = `,2*a,''],why:doubleWhy(a)}},
 trou:(m,lo=0)=>{const side=Math.random()<.5,[c,a]=redraw(()=>{const c=rnd(Math.max(2,lo+1),m);return [c,lo>0?rnd(1,c-1):rnd(0,c)]},([c,a])=>!CPN(m)||c<=20||cpGap(c,side?c-a:a)),b=c-a;return side
  ?{q:`${a} + ? = ${c}`,a:b,k:`${a}+?=${c}`,obj:c<=20?{k:'fill',a,c}:undefined,l:tt("Complète l'addition à trou"),calc:[`${a} + `,b,` = ${c}`],why:gapWhy(a,c)}
  :{q:`? + ${b} = ${c}`,a:a,k:`?+${b}=${c}`,obj:c<=20?{k:'fill',a:b,c}:undefined,l:tt("Complète l'addition à trou"),calc:['',a,` + ${b} = ${c}`],why:tt("Le nombre caché, c'est {c} − {b} = {a}. Vérifie : {a} + {b} = {c}.",{c,b,a})}},
 dizaines:(m,lo=0)=>{const n=rnd(Math.max(11,lo+1),Math.max(11,m)),t=Math.floor(n/10),u=n%10,calc=[tt('{tens} = {x}, puis {x} + {u} = ',{tens:tens(t),x:t*10,u}),n,''];
  if(Math.random()<.35)return{obj:n,q:tt('{tens} et {units} = ?',{tens:tens(t),units:units(u)}),a:n,k:'t'+n,l:tt('Quel nombre ?'),calc,why:tt('{tens} = {x}, et {units} : {x} + {u} = {n}.',{tens:tens(t),x:t*10,units:units(u),u,n})};
  return{obj:n,html:`<div class="blocks" aria-label="${tens(t)}, ${units(u)}">${'<span class="rod"></span>'.repeat(t)}<span class="units">${'<span class="cube"></span>'.repeat(u)}</span></div>`,a:n,k:n,l:tt("Combien de dizaines et d'unités ? Écris le nombre."),calc,why:tt('Il y a {bars} de 10, donc {x}, et {cubes} de 1 : {x} + {u} = {n}.',{bars:pl(t,tt('{n} barre',{n:t}),tt('{n} barres',{n:t})),x:t*10,cubes:pl(u,tt('{n} cube',{n:u}),tt('{n} cubes',{n:u})),u,n})}},
 monnaie:(m,lo=0)=>{const r=m>=50&&UIL!=='zh'&&rnd(0,2)?payRule(m,lo):null;if(r)return r;
  const purse=(UIL==='zh'?(m>50?[50,20,20,10,5,1,1,1,1]:m>15?[20,10,10,5,1,1,1,1]:[10,5,1,1,1,1]):m>50?[50,20,20,10,5,2,2,1,1]:m>15?[20,10,10,5,2,2,1,1]:[5,2,2,2,1,1,1,1]).filter(v=>v<=m||v===1),max=purse.reduce((a,b)=>a+b,0),top=Math.min(m,max);
  // CON-193: past the first step, never a sum that one coin or one note pays (50 € with a 50 € note in the purse)
  let t;do t=rnd(Math.min(top,Math.max(2,lo+1)),top);while(lo&&purse.includes(t));
  const parts=payBest(purse,t),[b4,af]=curParts();
  return{money:{target:t,purse,parts},a:t,k:'€'+t,unit:'€',l:purse.filter(v=>v>=5).length>1?tt('Fais {m} avec les pièces et les billets',{m:money(t)}):tt('Fais {m} avec les pièces et le billet',{m:money(t)}),calc:[(parts.length>1?parts.join(' + ')+' = ':'')+b4,t,af],why:parts.length>1?tt("Prends d'abord la plus grosse pièce ou le plus gros billet qui ne dépasse pas, puis complète : {sum} = {m}.",{sum:parts.map(money).join(' + '),m:money(t)}):t<(UIL==='zh'?1:5)?tt('Une seule pièce suffit : {m}.',{m:money(t)}):tt('Un seul billet suffit : {m}.',{m:money(t)})}},
 probleme:(m,lo=0)=>{// 4.69 (Glums heard « un fille »): with 1 the noun is singular and the article agrees (une fille, un garçon)
  const P=[
   (a,b)=>[tt("Il y a {A} dans le bus. À l'arrêt, {B}. Combien reste-t-il de personnes dans le bus ?",{A:pl(a,tt('un passager'),tt('{n} passagers',{n:a})),B:pl(b,tt('une personne descend'),tt('{n} personnes descendent',{n:b}))}),'-',tt('Des personnes descendent : on enlève.')],
   (a,b)=>[tt("Il y a {A} sur l'arbre. {B}. Combien d'oiseaux restent sur l'arbre ?",{A:pl(a,tt('un oiseau'),tt('{n} oiseaux',{n:a})),B:pl(b,tt("Un oiseau s'envole"),tt("{n} s'envolent",{n:b}))}),'-',tt('Des oiseaux partent : on enlève.')],
   (a,b)=>[tt('Lola a {A}. Amine lui en donne {B}. Combien de billes a Lola maintenant ?',{A:pl(a,tt('une bille'),tt('{n} billes',{n:a})),B:pl(b,tt('une|bille'),String(b))}),'+',tt('Lola en reçoit : on ajoute.')],
   (a,b)=>[tt('Mamie a fait {A}. Elle en fait encore {B}. Combien de crêpes y a-t-il en tout ?',{A:pl(a,tt('une crêpe'),tt('{n} crêpes',{n:a})),B:pl(b,tt('une|crêpe'),String(b))}),'+',tt('Il y en a encore : on ajoute.')],
   (a,b)=>[tt("Dans la classe, il y a {A} et {B}. Combien d'enfants y a-t-il ?",{A:pl(a,tt('une fille'),tt('{n} filles',{n:a})),B:pl(b,tt('un garçon'),tt('{n} garçons',{n:b}))}),'+',tt('On réunit les filles et les garçons : on ajoute.')]];
  // CON-169: from the step 30, one problem out of three looks for the start or for what changed (the programme's « il m'en
  // reste 21, combien en avais-je ? »), from a bank of its own so that the clips of the others stay the same
  if(CPN(m)&&Math.random()<1/3){const x=pick(pbBank('problemecache'+m,()=>pbHidden(m)).slice(0,PBH_N));return pbHiddenQ(x)}
  const draw=lo=>{const j=rnd(0,P.length-1),a=j<2?rnd(Math.max(3,lo+1),m):rnd(1,m-1),b=j<2?rnd(1,a-1):rnd(Math.max(1,lo+1-a),m-a);return [j,a,b]};
  // CON-161: a class of 18 girls and one boy sounds odd: for the class, one side is at most three times the other
  const even=([j,a,b])=>j!==4||m<5||Math.max(a,b)<=3*Math.min(a,b);
  let nb=draw(lo);for(let t=0;t<60&&!even(nb);t++)nb=draw(lo);if(m>20){const ok=pbBank('probleme'+m,()=>draw(0)).filter(x=>(x[0]<2?x[1]:x[1]+x[2])>lo&&even(x)&&(!CPN(m)||(x[0]<2?x[1]<=20||cpSub(x[1],x[2],50):cpAdd(x[1],x[2]))));if(ok.length>=3)nb=ok[Math.floor(Math.random()*ok.length)]}
  const [j,a,b]=nb,sub=j<2,[txt,op,why]=P[j](a,b),ans=sub?a-b:a+b;
  return{html:`<p class="pb">${esc(txt)}</p>`,say:txt,a:ans,k:j+'-'+a+'-'+b,obj:j<3&&(sub?a:a+b)<=20?{k:'story',j,a,b}:undefined,l:tt('Fais un dessin dans ta tête, puis écris la réponse.'),calc:[`${a} ${op==='-'?'−':'+'} ${b} = `,ans,''],why:`${why} ${a} ${op==='-'?'−':'+'} ${b} = ${ans}.`}},
 soustrou:(m,lo=0)=>{const [a,c]=redraw(()=>{const a=rnd(Math.max(2,lo+1),m);return [a,rnd(0,a)]},([a,c])=>m!==30||!CPN(m)||a<=20||cpSub(a,a-c,m));/* TEC-34: 7 − ? = 7 too, 0 is an answer */return{q:`${a} − ? = ${c}`,a:a-c,k:`${a}-?=${c}`,obj:a<30?{k:'take',n:a,c}:undefined,l:tt('Complète la soustraction'),calc:[`${a} − `,a-c,` = ${c}`],why:tt("Le nombre caché, c'est ce qu'on enlève : {a} − {c} = {d}. Vérifie : {a} − {d} = {c}.",{a,c,d:a-c})}},
 droite:(m,lo=0)=>{const a=rnd(Math.max(2,lo+1),m),b=rnd(1,a),hops=[];for(let x=a-1;x>=a-b;x--)hops.push(x);
  // CON-69 (Glums 22/12): no number line under the calculation any more, she goes back in her head
  return{q:`${a} − ${b} = ?`,a:a-b,k:`${a}-${b}`,l:tt('Pars de {a} et recule de {b} dans ta tête',{a,b}),
   calc:[`${a} − ${b} = `,a-b,''],why:b<=8?tt('Pars de {a} et recule de {B} : {list}.',{a,B:pl(b,tt('{n} bond',{n:b}),tt('{n} bonds',{n:b})),list:hops.join(', ')}):tt('Pars de {a} et recule de {b} petits bonds : tu arrives à {c}.',{a,b,c:a-b})}},
 saut:(m,lo=0)=>{const hi=Math.max(0,Math.floor((m-6)/2)),st=2*rnd(Math.min(hi,Math.max(0,Math.ceil((lo-5)/2))),hi),seq=[st,st+2,st+4,st+6],h=rnd(1,3),show=seq.map((x,j)=>j===h?'?':x).join(', ');
  return{q:show,a:seq[h],k:show,l:tt('Compte de 2 en 2'),calc:[seq.slice(0,h).join(', ')+', ',seq[h],h<3?', '+seq.slice(h+1).join(', '):''],why:tt("De 2 en 2 : chaque nombre, c'est celui d'avant + 2. {x} + 2 = {y}.",{x:seq[h-1],y:seq[h]})}},
 rendu:(m,lo=0)=>{const top=Math.min(m,19),p=rnd(Math.min(top,Math.max(2,lo+1)),top),pay=p<10?[10]:p<15?[10,5]:[20],tot=pay.reduce((a,b)=>a+b,0);if(tot===p||p===10)return GEN.rendu(m,lo); /* nobody gives 10 and 5 for a toy at 10 */const toy=pick(['🧸','🪣','🎈','🚗','🪀','🧩','⚽']);
  const txt=tt('Le jouet coûte {p}. Tu paies avec {pay}. Combien est-ce que le vendeur te rend ?',{p:moneySay(p),pay:pay.map(b=>tt('un billet de {m}',{m:moneySay(b)})).join(' '+tt('et|liste')+' ')}),[b4,af]=curParts();
  return{inAns:true,html:`<div class="achat"><div><b>${tt('Tu achètes')}</b><span class="toy">${toy}<span class="prix">${money(p)}</span></span></div>${BUY_ARROW}<div><b>${tt('Tu donnes')}</b><span class="paid">${pay.map(b=>`<span class="bill b${b}">${money(b)}</span>`).join('')}</span></div>${BUY_ARROW}<div class="rend"><b>${tt('On te rend')}</b><div class="answer" id="ans"></div></div></div><p class="pb">${tt('Combien est-ce que le vendeur te rend ?')}</p>`,
   say:txt,a:tot-p,k:p+'/'+tot,unit:'€',l:tt('Rendre la monnaie'),calc:[`${tot} − ${p} = `+b4,tot-p,af],why:tt('Tu as donné {gave}, le jouet coûte {cost} : de {p} à {tot}, il manque {d}.',{gave:money(tot),cost:money(p),p,tot,d:tot-p})}},
 cents:(m,lo=0)=>{if(m<=100)return pence(m,lo);let c;do{c=rnd(Math.max(101,lo+1),m)}while(c%100===0||c%5!==0&&m<=200);const e=Math.floor(c/100),r=c%100,cs=String(r).padStart(2,'0'),cc=centParts();
  if(m>1000)return{q:tt('{e},{c} € = ? centimes',{e,c:cs}),a:c,k:'v'+c,l:tt('Écris la somme en centimes'),calc:[tt('{e},{c} €',{e,c:cs})+' = ',c,cc[1]],why:tt('{e} € = {x} c, plus {r} c : {c} c.',{e,x:e*100,r,c})};
  return Math.random()<.5?{q:tt('{e} € et {r} c = ? centimes',{e,r}),a:c,k:'c'+c,l:tt('1 € = 100 centimes'),calc:[`${e*100} + ${r} = `,c,cc[1]],why:tt('{e} € = {x} centimes, plus {r} : {c}.',{e,x:e*100,r,c})}
   :{q:tt('{c} centimes = ? € et {r} c',{c,r}),a:e,k:'e'+c,l:tt("Combien d'euros entiers ?"),calc:[tt('{c} c = |calcul',{c}),e,tt(' € et {r} c|calcul',{r})],why:tt('{x} centimes font {e} €, il reste {r} c.',{x:e*100,e,r})}},
 fraction:m=>{if(m===5){const W={'1/2':tt('un demi'),'2/4':tt('deux quarts'),'1/4':tt('un quart'),'3/4':tt('trois quarts'),'1/3':tt('un tiers')};
   // English Year 2 (CON-31): 1/3, 1/4, 2/4, 3/4 of a shape, and 2/4 is the same as 1/2
   if(Math.random()<.2)return{html:pbq(tt('Quelle fraction est égale à {f} ?',{f:'1/2'}))+fracSVG(2,1)+fracSVG(4,2),choices:shuffle(['2/4','1/4','3/4','1/3']),a:'2/4',k:'e'+rnd(0,99),l:tt('Deux fractions égales'),calc:['1/2 = ','2/4',''],why:tt('Deux quarts, c’est la même part qu’un demi : les deux bandes sont coloriées jusqu’au même endroit.')};
   const f=pick(['1/3','1/4','2/4','3/4','1/3','3/4']),[k,n]=f.split('/').map(Number),ch=shuffle([f,...shuffle(['1/2','1/3','1/4','3/4','2/4'].filter(x=>x!==f&&!(f==='2/4'&&x==='1/2'))).slice(0,3)]);
   return{html:Math.random()<.5?pieSVG(n,k):fracSVG(n,k),choices:ch,a:f,k:'y'+f+rnd(0,99),l:tt('Quelle part est coloriée ?'),calc:['',f,''],why:pl(k,tt('Il y a {n} parts égales, {k} sur {n} est coloriée : {f}, {w}.',{n,k,f,w:W[f]}),tt('Il y a {n} parts égales, {k} sur {n} sont coloriées : {f}, {w}.',{n,k,f,w:W[f]}))}}
  const ns=m<=4?[2,4]:m<=10?[2,3,4,5,6,8,10]:[2,3,4,5,6,8,10,12],n=pick(ns),k=m<=10?1:rnd(1,n-1),ans=`${k}/${n}`,W={2:tt('demis'),3:tt('tiers'),4:tt('quarts')};
  // wrong answers: other fractions of the same year, never one worth the same (2/4 and 1/2)
  const cand=[];ns.forEach(nn=>{for(let kk=1;kk<nn;kk++)if(Math.abs(kk/nn-k/n)>1e-9)cand.push({f:`${kk}/${nn}`,w:(nn===n?2:0)+(kk===k?2:0)+Math.random()*2})});
  if(cand.length<3)cand.push({f:'1/3',w:0}); // a half, among halves and quarters: 2/4 cannot be offered
  const ch=[ans,...cand.sort((x,y)=>y.w-x.w).slice(0,3).map(x=>x.f)],v={n,k,f:ans,w:W[n]};
  return{html:fracSVG(n,k),choices:shuffle(ch),a:ans,k:'f'+ans+rnd(0,99),l:tt('Quelle part est coloriée ?'),calc:['',ans,''],why:k===1&&W[n]?tt('La bande est coupée en {n} parts égales (des {w}) et {k} est coloriée : {f}.',v):pl(k,tt('La bande est coupée en {n} parts égales et {k} est coloriée : {f}.',v),tt('La bande est coupée en {n} parts égales et {k} sont coloriées : {f}.',v))}},
 longueur:m=>{if(m===0)return lenCP();if(m<=1){const O=[['un crayon','cm',tt('un crayon')],['une gomme','cm',tt('une gomme')],['un livre','cm',tt('un livre')],['ta main','cm',tt('ta main')],['la salle de classe','m',tt('la salle de classe')],['une piscine','m',tt('une piscine')],['un grand arbre','m',tt('un grand arbre')],['la cour de récréation','m',tt('la cour de récréation')],['la route entre deux villes','km',tt('la route entre deux villes')],['un voyage en voiture','km',tt('un voyage en voiture')]],[o,u,s]=pick(O);
   return{choices:['cm','m','km'],a:u,k:'u'+o,l:tt('Quelle unité pour mesurer ?'),q:s[0].toUpperCase()+s.slice(1),calc:[tt('On mesure en')+' ',u,''],why:tt('Petit objet : cm. Pièce, arbre, piscine : m. Entre deux villes : km.')}}
  const C=m<=2?[['m','cm',100]]:[['m','cm',100],['km','m',1000],['cm','mm',10],['dm','cm',10],['m','dm',10]].filter(c=>UIL!=='en'||!c.includes('dm')),[big,small,f]=pick(C),x=rnd(2,9);
  return Math.random()<.5?{q:`${x} ${big} = ? ${small}`,a:x*f,k:big+x,l:tt('Convertis'),calc:[`${x} ${big} = `,x*f,` ${small}`],why:tt('1 {big} = {f} {small}, donc {x} {big} = {y} {small}.',{big,f,small,x,y:x*f})}
   :{q:`${x*f} ${small} = ? ${big}`,a:x,k:small+x*f,l:tt('Convertis'),calc:[`${x*f} ${small} = `,x,` ${big}`],why:`${f} ${small} = 1 ${big}.`}},
 masse:m=>{if(m===0)return masseCP();if(m===.5)return masse3();if(m<=1){const O=[['une plume','g',tt('une plume')],['une pomme','g',tt('une pomme')],['un bonbon','g',tt('un bonbon')],['une lettre','g',tt('une lettre')],['un sac de pommes de terre','kg',tt('un sac de pommes de terre')],['un enfant','kg',tt('un enfant')],['une valise','kg',tt('une valise')],['un chien','kg',tt('un chien')]],[o,u,s]=pick(O);
   return{choices:['g','kg'],a:u,k:'u'+o,l:tt('Quelle unité pour peser ?'),q:s[0].toUpperCase()+s.slice(1),calc:[tt('On pèse en')+' ',u,''],why:tt('Léger : en grammes (g). Lourd : en kilogrammes (kg).')}}
  const [big,small,f]=m<=2?['kg','g',1000]:pick([['kg','g',1000],['t','kg',1000]]),x=rnd(2,9);
  return Math.random()<.5?{q:`${x} ${big} = ? ${small}`,a:x*f,k:big+x,l:tt('Convertis'),calc:[`${x} ${big} = `,x*f,` ${small}`],why:`1 ${big} = ${f} ${small}.`}
   :{q:`${x*f} ${small} = ? ${big}`,a:x,k:small+x*f,l:tt('Convertis'),calc:[`${x*f} ${small} = `,x,` ${big}`],why:`${f} ${small} = 1 ${big}.`}},
 partage:(m,lo=0)=>{let n,q;do{n=rnd(2,5);q=rnd(2,Math.floor(m/n))}while(n*q<=lo&&lo<m-5);const t=n*q,it=pick([[tt('bonbons'),tt('enfants')],[tt('billes'),tt('amis')],[tt('images'),tt('copains')],[tt('gâteaux'),tt('assiettes'),1]]);
  // CON-172: plates are not people, « chacun » does not fit them in French
  const txt=it[2]&&UIL==='fr'?tt('On met {t} gâteaux dans {n} assiettes, autant dans chaque assiette. Combien de gâteaux y a-t-il par assiette ?',{t,n}):tt('On partage {t} {a} entre {n} {b}, chacun autant. Combien chacun en a-t-il ?',{t,a:it[0],n,b:it[1]});
  return{html:`<p class="pb">${esc(txt)}</p>`,say:txt,a:q,k:'p'+t+'/'+n,obj:t<=30?{k:'share',t,n}:undefined,l:tt('Partage en parts égales'),calc:UIL==='fr'?['',q,` + ${q}`.repeat(n-1)+` = ${t}`]:[`${n} × `,q,` = ${t}`],why:it[2]&&UIL==='fr'?tt('Mets les gâteaux un par un, une assiette après l’autre : à la fin, il y en a {q} par assiette. Vérifie : {n} fois {q}, ça fait {t}.',{q,n,t}):tt('Distribue un par un, chacun son tour : à la fin, chacun en a {q}. Vérifie : {n} fois {q}, ça fait {t}.',{q,n,t})}},
 multpose:(m,lo=0)=>{const a=rnd(Math.max(11,lo+1),m),b=rnd(2,9),T=a-a%10,u=a%10;return{q:`${a} × ${b} = ?`,a:a*b,k:`${a}x${b}`,l:tt("Calcule (tu peux poser l'opération)"),calc:[`${a} × ${b} = `,a*b,''],why:u===0?tt("{a} × {b}, c'est {x} dizaines × {b} = {y} dizaines, donc {p}.",{a,b,x:a/10,y:a/10*b,p:a*b}):tt('Coupe {a} en {t} et {u} : {t} × {b} = {tb}, {u} × {b} = {ub}, puis {tb} + {ub} = {p}.',{a,t:T,u,b,tb:T*b,ub:u*b,p:a*b})}},
 division:(m,lo=0)=>{const t=pick(TABLES.slice(lo>0&&lo<m?lo:0,Math.max(1,m))),b=rnd(1,10);return{q:`${b*t} ÷ ${t} = ?`,a:b,k:`${b*t}/${t}`,l:tt("La division, c'est la table à l'envers"),calc:[`${b*t} ÷ ${t} = `,b,''],why:tt("{p} ÷ {t}, c'est chercher combien de fois {t} il y a dans {p}. Dans la table de {t} : {b} × {t} = {p}, donc {b}.",{p:b*t,t,b})}},
 perimetre:(m,lo=0)=>{const sq=Math.random()<.3,a=rnd(Math.max(2,Math.floor(lo/2)),m),b=sq?a:rnd(2,m),p=2*(a+b);
  return{html:rectSVG(a,b),a:p,k:'r'+a+'x'+b,unit:' cm',l:tt('Quel est le périmètre ? (le tour de la figure)'),calc:[`${a} + ${b} + ${a} + ${b} = `,p,' cm'],why:tt("Le périmètre, c'est la longueur du tour : on additionne les 4 côtés, {a} + {b} + {a} + {b} = {p} cm.",{a,b,p})}},
 dizsup:(m,lo=0)=>{let a;do{a=rnd(Math.max(11,lo+1),m-1)}while(a%10===0);const t=Math.ceil(a/10)*10;return{q:`${a} + ? = ${t}`,a:t-a,k:'d'+a,obj:{k:'fill',a,c:t},l:tt('Combien pour aller à la dizaine suivante ?'),calc:[`${a} + `,t-a,` = ${t}`],why:gapWhy(a,t)}},
 saut10:(m,lo=0)=>{const st=rnd(Math.max(0,lo-30),m-30),seq=[st,st+10,st+20,st+30],h=rnd(1,3),show=seq.map((x,j)=>j===h?'?':x).join(', ');
  return{q:show,a:seq[h],k:'x'+show,l:tt('Compte de 10 en 10'),calc:[seq.slice(0,h).join(', ')+', ',seq[h],h<3?', '+seq.slice(h+1).join(', '):''],why:tt('De 10 en 10 : on ajoute 10, le chiffre des dizaines avance de 1 et les unités ne bougent pas. {x} + 10 = {y}.',{x:seq[h-1],y:seq[h]})}},
 mult:(m,lo=0)=>{const t=pick(TABLES.slice(lo>0&&lo<m?lo:0,Math.max(1,m))),b=rnd(1,10);return{q:`${b} × ${t} = ?`,a:b*t,k:`${b}x${t}`,l:tt('La table de {t}',{t}),calc:[`${b} × ${t} = `,b*t,''],why:b<=5?tt("{b} fois {t}, c'est {sum} = {p}.",{b,t,sum:Array(b).fill(t).join(' + '),p:b*t}):tt("{b} × {t}, c'est {b1} × {t} = {x}, plus encore {t} : {p}.",{b,t,b1:b-1,x:(b-1)*t,p:b*t})}},
 moitie:(m,lo=0)=>{const a=pick(newPart(HLIST,m,lo));return{q:tt('La moitié de {a} = ?',{a}),a:a/2,k:'h'+a,l:tt('Partage en deux parts égales'),calc:UIL==='fr'?['',a/2,` + ${a/2} = ${a}`]:[`${a} ÷ 2 = `,a/2,''],why:tt("La moitié, c'est partager en deux parts égales : {h} et {h}, car {h} + {h} = {a}.",{h:a/2,a})}},
 centaines:(m,lo=0)=>{const n=rnd(Math.max(100,lo+1),m),c=Math.floor(n/100),d=Math.floor(n/10)%10,u=n%10,v={C:hundreds(c),D:tens(d),U:units(u),x:c*100,y:d*10,u,n};return{q:tt('{C}, {D} et {U} = ?',v),a:n,k:'c'+n,l:tt('Quel nombre ?'),calc:[`${c*100} + ${d*10} + ${u} = `,n,''],why:tt('{C} = {x}, {D} = {y}, {U} = {u} : {x} + {y} + {u} = {n}.',v)}},
 heure:(m,lo=0)=>{const H=[[0],[0,30],[0,15,30,45],Array.from({length:12},(_,j)=>j*5)],k=Math.min(4,Math.max(1,m))-1,fresh=lo>0&&lo<=k?H[k].filter(x=>!H[lo-1].includes(x)):[],h=rnd(1,12),opts=fresh.length?fresh:H[k],mm=pick(opts),f=hm;
  const ans=f(h,mm),alt=shuffle([f(h%12+1,mm),f(h,(mm+30)%60),f(h===1?12:h-1,mm),f(h,(mm+15)%60)]);const ch=[...new Set([ans,...alt])].slice(0,4);
  return{html:clockSVG(h,mm),choices:shuffle(ch),a:ans,k:'t'+h+':'+mm,l:tt('Quelle heure est-il ?'),calc:[tt('Il est|heure')+' ',ans,''],why:clockWhy(h,mm)}},
 // m 1 (English Year 2, backlog CON-29): count the sides and the corners (vertices), pentagon and hexagon too
 formes:(m=0)=>{if(m>=2&&Math.random()<.8)return figures();if(m>=1&&Math.random()<.75){const P={triangle:3,carré:4,rectangle:4,pentagone:5,hexagone:6,cercle:0},kd=pick(Object.keys(P)),n=P[kd],side=Math.random()<.5;
   if(Math.random()<.3&&kd!=='cercle'){const txt=side?tt('Quelle forme a {n} côtés ?',{n}):tt('Quelle forme a {n} sommets ?',{n}),opts=['triangle','carré','pentagone','hexagone'].filter(x=>P[x]!==n||x===kd);
    const ch=shuffle([kd,...shuffle(opts.filter(x=>x!==kd&&P[x]!==n)).slice(0,3)]).map(x=>SHAPES[x]);
    return{html:pbq(txt),say:txt,choices:ch,a:SHAPES[kd],k:'f'+kd+side,l:tt('Les côtés et les sommets'),calc:['',SHAPES[kd],''],why:tt('Un {f} a {n} côtés et {n} sommets.',{f:SHAPES[kd],n})}}
   const txt=side?tt('Combien de côtés a cette forme ?'):tt('Combien de sommets a cette forme ?');
   return{html:pbq(txt)+shapeSVG(kd),say:txt,a:n,k:(side?'c':'v')+kd+'-'+rnd(0,999),l:tt('Les côtés et les sommets'),calc:['',n,''],
    why:kd==='cercle'?tt('Le cercle est tout rond : aucun côté droit, aucun sommet.'):side?tt('Compte les traits droits : un {f} a {n} côtés.',{f:SHAPES[kd],n}):tt('Compte les coins : un {f} a {n} sommets.',{f:SHAPES[kd],n})}}
  const kinds=['carré','rectangle','triangle','cercle'],kd=pick(kinds),W={carré:tt('4 côtés pareils et 4 coins bien droits.'),rectangle:tt('4 côtés : 2 longs et 2 courts.'),triangle:tt('3 côtés et 3 pointes.'),cercle:tt('Tout rond, sans aucun coin.')};
  return{html:shapeSVG(kd),choices:kinds.map(x=>SHAPES[x]),a:SHAPES[kd],k:kd+'-'+rnd(0,9999),fixp:kd==='carré'?{k:'square'}:undefined,l:tt('Quelle est cette forme ?'),calc:[tt("C'est un|forme")+' ',SHAPES[kd],''],why:W[kd]}}};
// 4.111 (backlog CON-12 to CON-17, « pour finir le CP », programme of 2025): ordinals, position words and the grid, solids,
// groups (the meaning of multiplication), reading a table, two-step problems, written addition, and lengths with a ruler
// and masses with a balance before the units of the CE1 (longueur and masse, step 0). Drawn in code, no images.
// The questions that a CP child cannot read yet are spoken (say), and their sentences are few, so tools/voix.mjs records them.
const ANIMS=()=>[['🐱',tt('le chat'),tt('du chat')],['🐶',tt('le chien'),tt('du chien')],['🐰',tt('le lapin'),tt('du lapin')],['🐸',tt('la grenouille'),tt('de la grenouille')],
 ['🐥',tt('le poussin'),tt('du poussin')],['🐻',tt("l'ours"),tt("de l'ours")],['🦊',tt('le renard'),tt('du renard')],['🐷',tt('le cochon'),tt('du cochon')],
 ['🐮',tt('la vache'),tt('de la vache')],['🐵',tt('le singe'),tt('du singe')],['🐼',tt('le panda'),tt('du panda')],['🐯',tt('le tigre'),tt('du tigre')]];
const ORDW=()=>[tt('premier'),tt('deuxième'),tt('troisième'),tt('quatrième'),tt('cinquième'),tt('sixième'),tt('septième'),tt('huitième'),tt('neuvième'),tt('dixième'),
 tt('onzième'),tt('douzième'),tt('treizième'),tt('quatorzième'),tt('quinzième'),tt('seizième'),tt('dix-septième'),tt('dix-huitième'),tt('dix-neuvième'),tt('vingtième')];
// 1er, 2e… (1st, 2nd… ; 第1, 第2…)
const ordAbbr=n=>UIL==='en'?n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th'):n===1?tt('1er|rang'):tt('{n}e|rang',{n});
const capF=s=>{s=String(s);return s.charAt(0).toUpperCase()+s.slice(1)};
const pbq=txt=>`<p class="pb">${esc(txt)}</p>`;
// four different answers, the right one among them
// four squares of the grid: the likely mistakes first, then any other square
const fourCells=(a,near)=>{const o=fourOf(a,near);while(o.length<4){const c=cellName(rnd(0,3),rnd(0,3));if(!o.includes(c))o.push(c)}return shuffle(o)};
const fourOf=(a,others)=>{const out=[a];shuffle(others).forEach(x=>{if(out.length<4&&!out.includes(x))out.push(x)});return shuffle(out)};
// the animals in a queue, the flag at the front; rows of ten so that she can count them
function queueHTML(row){const L=[];for(let s=0;s<row.length;s+=10)L.push(row.slice(s,s+10));
 return `<div class="ordq" aria-hidden="true">${L.map((r,j)=>`<div class="ordl">${j?'<span class="ordf"></span>':'<span class="ordf">🏁</span>'}${r.map(e=>`<span>${e}</span>`).join('')}</div>`).join('')}</div>`}
// a little grid, columns A-D and rows 1-4 (1 at the bottom); things = [[col,row,emoji]]; path = arrows drawn from a cell
function gridSVG(things,path){const S=52,X=40,Y=10,cx=c=>X+c*S+S/2,cy=r=>Y+(3-r)*S+S/2;
 let s=`<svg class="shape grid4" viewBox="0 0 260 260" role="img" aria-label="${tt('un quadrillage')}"><g fill="#fff" stroke="${PLUM}" stroke-width="2">`;
 for(let c=0;c<4;c++)for(let r=0;r<4;r++)s+=`<rect x="${X+c*S}" y="${Y+r*S}" width="${S}" height="${S}"/>`;
 s+='</g><g font-family="Fredoka,sans-serif" font-size="20" font-weight="700" fill="currentColor" text-anchor="middle">';
 for(let c=0;c<4;c++)s+=`<text x="${cx(c)}" y="${Y+4*S+24}">${'ABCD'[c]}</text>`;
 for(let r=0;r<4;r++)s+=`<text x="${X-16}" y="${cy(r)+7}">${r+1}</text>`;
 s+='</g>';things.forEach(([c,r,e])=>s+=`<text x="${cx(c)}" y="${cy(r)+12}" font-size="32" text-anchor="middle">${e}</text>`);
 return s+'</svg>'}
const cellName=(c,r)=>'ABCD'[c]+(r+1);
// the six solids, drawn in perspective; the hidden edges dashed
function solidSVG(kind,[col,lt,dk]){const O='stroke="currentColor" stroke-width="4" stroke-linejoin="round"',H='stroke="currentColor" stroke-width="2.5" stroke-dasharray="7 6" fill="none"';let el='';
 // the art direction (backlog ART-30): one darker shade at the bottom right, one white highlight at the top left
 const SH=d=>`<path d="${d}" fill="${dk}"/>`,HI=d=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
 const box=(x,y,w,h,d)=>{const p=(a,b)=>a+','+b;
  return `<path d="M${p(x,y)} L${p(x+d,y-d)} L${p(x+w+d,y-d)} L${p(x+w,y)}Z" fill="${lt}" ${O}/><path d="M${p(x+w,y)} L${p(x+w+d,y-d)} L${p(x+w+d,y+h-d)} L${p(x+w,y+h)}Z" fill="${dk}" ${O}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" ${O}/>`+
   `<path d="M${p(x+d,y-d)} V${y+h-d} H${x+w+d}" ${H}/><path d="M${p(x,y+h)} L${p(x+d,y+h-d)}" ${H}/>`+HI(`M${x+12} ${y+13} H${x+30}`)};
 if(kind==='cube')el=box(48,72,86,86,36);
 else if(kind==='pave')el=box(28,92,118,62,40);
 else if(kind==='boule')el=`<circle cx="100" cy="102" r="70" fill="${col}"/>${SH('M149.5 52.5 A70 70 0 0 1 50.5 151.5 A75 75 0 0 0 149.5 52.5Z')}<circle cx="100" cy="102" r="70" fill="none" ${O}/><path d="M30 102 A70 22 0 0 0 170 102" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M30 102 A70 22 0 0 1 170 102" ${H} opacity=".5"/>${HI('M52 78 Q60 58 80 50')}`;
 else if(kind==='cylindre')el=`<path d="M48 52 V152 A52 16 0 0 0 152 152 V52Z" fill="${col}"/>${SH('M135 63.8 A52 16 0 0 0 152 52 V152 A52 16 0 0 1 135 163.8Z')}<path d="M48 52 V152 A52 16 0 0 0 152 152 V52Z" fill="none" ${O}/><path d="M48 152 A52 16 0 0 1 152 152" ${H}/>${HI('M61 84 V108')}<ellipse cx="100" cy="52" rx="52" ry="16" fill="${lt}" ${O}/>`;
 else if(kind==='cone')el=`<path d="M100 28 L44 156 A56 17 0 0 0 156 156Z" fill="${col}"/>${SH('M100 28 L156 156 A56 17 0 0 1 136 169 Q132 104 100 28Z')}<path d="M100 28 L44 156 A56 17 0 0 0 156 156Z" fill="none" ${O}/><path d="M44 156 A56 17 0 0 1 156 156" ${H}/>${HI('M86 82 L77 103')}`;
 else el=`<path d="M104 30 L40 160 L130 160Z" fill="${col}" ${O}/><path d="M104 30 L130 160 L168 132Z" fill="${dk}" ${O}/><path d="M40 160 L82 132 L168 132" ${H}/><path d="M104 30 L82 132" ${H}/>${HI('M85 98 L78 114')}`;
 return `<svg class="shape" viewBox="0 0 200 200" role="img" aria-label="${tt('un solide')}">${el}</svg>`}
const SOLIDS=['cube','pave','boule','cylindre','cone','pyramide'];
const solName=k=>({cube:tt('cube'),pave:tt('pavé'),boule:tt('boule'),cylindre:tt('cylindre'),cone:tt('cône'),pyramide:tt('pyramide')})[k];
const solOf=k=>({cube:tt("d'un cube"),pave:tt("d'un pavé"),boule:tt("d'une boule"),cylindre:tt("d'un cylindre"),cone:tt("d'un cône"),pyramide:tt("d'une pyramide")})[k];
const solWhy=k=>({cube:tt('Le cube a 6 faces carrées, toutes pareilles.'),pave:tt('Le pavé a 6 faces rectangulaires, comme une boîte.'),boule:tt('La boule est toute ronde : elle roule dans tous les sens.'),
 cylindre:tt('Le cylindre a un disque à chaque bout et un côté arrondi qui roule, comme une boîte de conserve.'),cone:tt('Le cône a un disque en bas et une pointe en haut, comme un chapeau de clown.'),
 pyramide:tt('La pyramide a une base et des faces en triangle qui se rejoignent en une pointe.')})[k];
const SOL_OBJ={cube:['🎲','🧊'],pave:['📦','🧱'],boule:['⚽','🏀'],cylindre:['🥫','🥁'],cone:['🍦']};
// ART-38 (Glums 31/12: « La règle est pas visible », « les chiffres de l'horloge sont à peine visibles »): what is drawn ON a
// light shape (ruler, clock face, grid, cake, band) keeps the plum outline of the art direction; currentColor follows the
// page's ink, nearly white on a dark device or theme. Only what sits on the page itself may use currentColor.
const PLUM='#2B1E3F';
// a ruler in cm with a line to measure (from 0), or three lines to compare
function rulerSVG(n,col){const U=21,X=22;let s=`<svg class="shape wide" viewBox="0 0 300 120" role="img" aria-label="${tt('une règle')}"><line x1="${X}" y1="26" x2="${X+n*U}" y2="26" stroke="${col}" stroke-width="8" stroke-linecap="butt"/>`+
 `<rect x="${X-12}" y="48" width="${12*U+24}" height="56" rx="6" fill="#FDE68A" stroke="${PLUM}" stroke-width="2.5"/>`;
 for(let k=0;k<=12;k++){s+=`<line x1="${X+k*U}" y1="48" x2="${X+k*U}" y2="66" stroke="${PLUM}" stroke-width="2"/><text x="${X+k*U}" y="86" font-size="14" font-family="Fredoka,sans-serif" text-anchor="middle" fill="${PLUM}">${k}</text>`;
  if(k<12)s+=`<line x1="${X+k*U+U/2}" y1="48" x2="${X+k*U+U/2}" y2="58" stroke="${PLUM}" stroke-width="1.2"/>`}
 return s+`<line x1="${X}" y1="14" x2="${X}" y2="48" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/></svg>`}
const LCOL=()=>[['#E5484D',tt('le rouge')],['#2B5CC8',tt('le bleu')],['#16A34A',tt('le vert')],['#F2B705',tt('le jaune')]];
function barsSVG(ls){return `<svg class="shape wide" viewBox="0 0 300 170" role="img" aria-label="${tt('quatre traits')}"><line x1="20" y1="8" x2="20" y2="162" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>${ls.map(([n,c],j)=>`<line x1="20" y1="${26+j*40}" x2="${20+n*21}" y2="${26+j*40}" stroke="${c}" stroke-width="12" stroke-linecap="round"/>`).join('')}</svg>`}
function lenCP(lo){if(Math.random()<.6){const n=rnd(2,12),c=pick(LCOL());
  return{html:pbq(tt('Combien mesure le trait ? Réponds en centimètres.'))+rulerSVG(n,c[0]),say:tt('Combien mesure le trait ? Réponds en centimètres.'),a:n,k:'r'+n,unit:' cm',l:tt('Mesure avec la règle'),
   calc:['',n,' cm'],why:tt("Le trait part du 0 et s'arrête au {n} : il mesure {n} cm.",{n})}}
 // two lines of the same length among four (backlog CON-68: « de même longueur »)
 if(Math.random()<.35){const C=LCOL(),n=rnd(4,11),o=pick([n-3,n-2,n+2,n+3].filter(x=>x>=2&&x<=12)),o2=pick([n-5,n-4,n-3,n-2,n+2,n+3,n+4].filter(x=>x>=1&&x<=12&&Math.abs(x-o)>1)),odd=shuffle([0,1,2,3]).slice(0,2),
  ns=C.map((_,j)=>j===odd[0]?o:j===odd[1]?o2:n),pair=C.filter((_,j)=>!odd.includes(j)).map(c=>c[1]);
  const two=(a,b)=>tt('{a} et {b}',{a,b}),all=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]].map(([a,b])=>two(C[a][1],C[b][1])),ans=two(...pair),P=fourOf(ans,all),txt=tt('Quels traits ont la même longueur ?');
  return{html:pbq(txt)+barsSVG(ns.map((x,j)=>[x,C[j][0]])),say:txt,choices:P,a:ans,k:'e'+ns.join('-'),l:tt('Compare les longueurs'),calc:['',ans,''],
   why:tt('Les traits partent tous du même endroit. {a} s’arrêtent au même endroit : ils ont la même longueur.',{a:capF(ans)})}}
 const C=LCOL(),ns=shuffle([3,6,9,12]).map(x=>x+rnd(-1,0)),long=Math.random()<.5,best=ns.indexOf(long?Math.max(...ns):Math.min(...ns)),txt=long?tt('Quel trait est le plus long ?'):tt('Quel trait est le plus court ?');
 return{html:pbq(txt)+barsSVG(ns.map((n,j)=>[n,C[j][0]])),say:txt,choices:shuffle(C.map(c=>c[1])),a:C[best][1],k:'b'+ns.join('-')+long,l:tt('Compare les longueurs'),calc:['',C[best][1],''],
  why:long?tt("Les traits partent tous du même endroit : le plus long est celui qui va le plus loin, {c}.",{c:C[best][1]}):tt("Les traits partent tous du même endroit : le plus court est celui qui s'arrête le plus tôt, {c}.",{c:C[best][1]})}}
// a balance: the heavier side goes down
const WEIGHTS=()=>[['🪶',tt('la plume'),1],['🎈',tt('le ballon'),2],['🍓',tt('la fraise'),3],['🍎',tt('la pomme'),5],['📕',tt('le livre'),7],['🪨',tt('le caillou'),8],['🍉',tt('la pastèque'),10],['🎃',tt('la citrouille'),11]];
function balanceSVG(l,r,tilt){const a=tilt*14,rad=a*Math.PI/180,dx=80*Math.cos(rad),dy=80*Math.sin(rad),L=[150-dx,60-dy],R=[150+dx,60+dy];
 const O='stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"',C='#A78BFA',D='#7349F5',HI=(d,w=3)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round"/>`;
 const pan=([x,y],e)=>{const p=`M${x-34} ${y+40} H${x+34} Q${x+26} ${y+58} ${x} ${y+58} Q${x-26} ${y+58} ${x-34} ${y+40}Z`;
  return `<path d="M${x} ${y} L${x-28} ${y+40} M${x} ${y} L${x+28} ${y+40}" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="${p}" fill="#FDE047"/><path d="M${x+20} ${y+40} H${x+34} Q${x+26} ${y+58} ${x} ${y+58} Q${x-8} ${y+58} ${x-14} ${y+56} Q${x+16} ${y+54} ${x+20} ${y+40}Z" fill="#FAC70D"/><path d="${p}" fill="none" ${O}/>${HI(`M${x-24} ${y+45} H${x-14}`)}<text x="${x}" y="${y+36}" font-size="34" text-anchor="middle">${e}</text>`};
 return `<svg class="shape wide" viewBox="0 0 300 190" role="img" aria-label="${tt('une balance')}"><path d="M143 60 H157 L168 172 H132Z" fill="${C}"/><path d="M152 60 H157 L168 172 H156Z" fill="${D}"/><path d="M143 60 H157 L168 172 H132Z" fill="none" ${O}/><rect x="102" y="168" width="96" height="16" rx="7" fill="${D}"/><rect x="102" y="168" width="92" height="12" rx="6" fill="${C}"/><rect x="102" y="168" width="96" height="16" rx="7" fill="none" ${O}/>${HI('M112 173.5 H124')}${HI('M145.5 84 L143.5 106')}`+
  `<path d="M${L[0]} ${L[1]} L${R[0]} ${R[1]}" stroke="currentColor" stroke-width="12" stroke-linecap="round"/><path d="M${L[0]} ${L[1]} L${R[0]} ${R[1]}" stroke="${C}" stroke-width="5.5" stroke-linecap="round"/><circle cx="150" cy="60" r="9" fill="#FAC70D"/><circle cx="149" cy="59" r="7" fill="#FDE047"/><circle cx="150" cy="60" r="9" fill="none" ${O}/>${pan(L,l)}${pan(R,r)}</svg>`}
function masseCP(){let x,y;do{[x,y]=shuffle(WEIGHTS())}while(Math.abs(x[2]-y[2])<2);const heavy=Math.random()<.6,ans=heavy?(x[2]>y[2]?x:y):(x[2]<y[2]?x:y),txt=heavy?tt('Quel est le plus lourd ?'):tt('Quel est le plus léger ?');
 return{html:pbq(txt)+balanceSVG(x[0],y[0],x[2]>y[2]?-1:1),say:txt,choices:shuffle([x[1],y[1]]),a:ans[1],k:'b'+x[0]+y[0]+heavy,l:tt('Regarde la balance'),calc:['',ans[1],''],
  why:heavy?tt('Sur une balance, le côté le plus lourd descend. Ici, c’est {x}.',{x:ans[1]}):tt('Sur une balance, le côté le plus léger monte. Ici, c’est {x}.',{x:ans[1]})}}
// CON-169: three objects to put in order from two scales (« comparer et ranger deux ou trois objets selon leur masse », CP)
function masse3(){let o;do{o=shuffle(WEIGHTS()).slice(0,3).sort((a,b)=>b[2]-a[2])}while(o[0][2]-o[1][2]<2||o[1][2]-o[2][2]<2);
 const [x,y,z]=o,heavy=Math.random()<.5,ans=heavy?x:z,txt=heavy?tt('Quel est le plus lourd des trois ?'):tt('Quel est le plus léger des trois ?');
 const pair=(p,q)=>Math.random()<.5?balanceSVG(p[0],q[0],-1):balanceSVG(q[0],p[0],1),two=shuffle([pair(x,y),pair(y,z)]);
 return{html:pbq(txt)+`<svg class="shape wide" viewBox="0 0 620 190" role="img" aria-label="${tt('deux balances')}">${two.map((v,j)=>v.replace(/^<svg [^>]*>/,`<svg x="${j*320}" y="0" width="300" height="190" viewBox="0 0 300 190">`)).join('')}</svg>`,say:txt,choices:shuffle([x[1],y[1],z[1]]),a:ans[1],k:'b3'+x[0]+y[0]+z[0]+heavy,l:tt('Regarde les deux balances'),calc:['',ans[1],''],
  why:tt('Du plus lourd au plus léger : {x}, {y}, {z}.',{x:x[1],y:y[1],z:z[1]})}}
const PACK=()=>[['🍎',(n,k)=>tt("Il y a {n} boîtes. Dans chaque boîte, il y a {k} pommes. Combien de pommes y a-t-il en tout ?",{n,k})],
 ['🌷',(n,k)=>tt('Léa fait {n} bouquets de {k} fleurs. Combien de fleurs utilise-t-elle ?',{n,k})],['🔵',(n,k)=>tt('Il y a {n} enfants. Chaque enfant a {k} billes. Combien de billes y a-t-il en tout ?',{n,k})]];
const DATA=()=>[{t:tt('Le fruit préféré des enfants de la classe'),r:[['🍎',tt('la pomme')],['🍌',tt('la banane')],['🍓',tt('la fraise')],['🍒',tt('la cerise')]]},
 {t:tt("L'animal préféré des enfants de la classe"),r:[['🐱',tt('le chat')],['🐶',tt('le chien')],['🐰',tt('le lapin')],['🐟',tt('le poisson')]]}];
Object.assign(GEN,{
 ordinal:(m,lo=0)=>{const A=ANIMS(),n=m<=10?rnd(5,10):rnd(12,20),idx=shuffle(A.map((_,j)=>j));let row=idx.slice(0,Math.min(n,A.length));
  while(row.length<n)row.push(rnd(0,A.length-1));row=shuffle(row);const W=ORDW(),once=row.map((x,j)=>row.filter(y=>y===x).length===1?j:-1).filter(j=>j>=0);
  const pFrom=Math.min(n,Math.max(1,lo+1)),who=Math.random()<.5||!once.length;
  if(who){const p=rnd(pFrom,n),e=A[row[p-1]][0],txt=tt('Qui est le {o} dans la file ?',{o:W[p-1]}),near=[row[p-2],row[p],row[p-3],row[p+1]].filter(x=>x!=null).map(x=>A[x][0]);
   return{html:pbq(txt)+queueHTML(row.map(x=>A[x][0])),say:txt,choices:fourOf(e,[...near,...row.map(x=>A[x][0])]),a:e,k:'o'+row.join('.')+'/'+p,l:tt('Les rangs'),calc:['',e,''],
    why:tt('Compte depuis le drapeau, un animal après l’autre, jusqu’au {o} : c’est {a}.',{o:W[p-1],a:A[row[p-1]][1]})}}
  const cand=once.filter(j=>j+1>=pFrom),p=1+(cand.length?pick(cand):pick(once)),an=A[row[p-1]],txt=tt('À quelle place est {a} dans la file ?',{a:an[1]}),ch=[p-1,p+1,p-2,p+2,p+3,p-3].filter(x=>x>=1&&x<=n).map(ordAbbr);
  return{html:pbq(txt)+queueHTML(row.map(x=>A[x][0])),say:txt,choices:fourOf(ordAbbr(p),ch),a:ordAbbr(p),k:'p'+row.join('.')+'/'+p,l:tt('Les rangs'),calc:['',ordAbbr(p),''],
   why:tt('Compte depuis le drapeau : {a} est le {o}.',{a:an[1],o:W[p-1]})}},
 // m 3 (English Year 2, backlog CON-29): quarter, half and three-quarter turns, clockwise or anticlockwise
 reperage:(m,lo=0)=>{if(m>=3&&(lo>=2||Math.random()<.5)){const AR=['↑','→','↓','←'],s0=rnd(0,3),q=pick([1,1,2,3]),cw=Math.random()<.6,e=(s0+(cw?q:4-q))%4;
   const turn=[tt('un quart de tour'),tt('un demi-tour'),tt('trois quarts de tour')][q-1],dir=q===2?'':' '+(cw?tt('dans le sens des aiguilles d’une montre'):tt('dans le sens inverse des aiguilles d’une montre'));
   const txt=tt('La flèche fait {t}{d}. Où montre-t-elle ?',{t:turn,d:dir});
   return{html:pbq(txt)+`<div class="arrows big" aria-hidden="true"><span>${AR[s0]}</span></div>`,say:txt,choices:AR,a:AR[e],k:'t'+s0+q+cw,l:tt('Les quarts de tour'),calc:['',AR[e],''],
    why:tt('Fais tourner la flèche {t}{d} : {a} devient {b}.',{t:turn,d:dir,a:AR[s0],b:AR[e]})}}
  const A=shuffle(ANIMS());
  if(m>=2&&(lo>=1||Math.random()<.5)){if(Math.random()<.5){const cells=shuffle(Array.from({length:16},(_,j)=>[j%4,Math.floor(j/4)])).slice(0,3),[c,r]=cells[0],an=A[0],txt=tt('Dans quelle case est {a} ?',{a:an[1]}),ans=cellName(c,r);
    return{html:pbq(txt)+gridSVG(cells.map(([x,y],j)=>[x,y,A[j][0]])),say:txt,choices:fourCells(ans,[cellName(r<4?Math.min(3,r):0,c),cellName(cells[1][0],cells[1][1]),cellName((c+1)%4,r),cellName(c,(r+1)%4),cellName(c,(r+3)%4)]),a:ans,k:'g'+cells.flat().join('')+an[0],l:tt('Le quadrillage'),calc:['',ans,''],
     why:tt('Descends sous {a} pour lire la lettre de la colonne, {l}, puis va à gauche pour lire le nombre de la ligne, {n} : {c}.',{a:an[1],l:'ABCD'[c],n:r+1,c:ans})}}
   const D={'→':[1,0],'←':[-1,0],'↑':[0,1],'↓':[0,-1]};let c,r,path,ec,er,out;
   // CON-168 (Glums 31/12): the robot never leaves the grid on the way (up, up, up from row 2, then down), not only at the end
   do{c=rnd(0,3);r=rnd(0,3);path=Array.from({length:rnd(2,4)},()=>pick(Object.keys(D)));ec=c;er=r;out=false;path.forEach(k=>{ec+=D[k][0];er+=D[k][1];if(ec<0||ec>3||er<0||er>3)out=true})}while(out||(ec===c&&er===r));
   const txt=tt('Le robot suit les flèches. Dans quelle case arrive-t-il ?'),ans=cellName(ec,er);
   return{html:pbq(txt)+`<div class="arrows" aria-label="${path.join(' ')}">${path.map(k=>`<span>${k}</span>`).join('')}</div>`+gridSVG([[c,r,'🤖']]),say:txt,choices:fourCells(ans,[cellName(c,r),cellName(Math.max(0,Math.min(3,ec+1)),er),cellName(ec,Math.max(0,Math.min(3,er-1))),cellName(er,ec),cellName(Math.max(0,ec-1),er)]),a:ans,k:'m'+c+r+path.join(''),l:tt('Le quadrillage'),calc:['',ans,''],
    why:tt('Le robot part de {s}. Fais avancer ton doigt d’une case pour chaque flèche, dans l’ordre : il arrive en {e}.',{s:cellName(c,r),e:ans})}}
  const kind=pick(['lr','lr','sur','devant']);
  if(kind==='lr'){const three=A.slice(0,3),mid=three[1],left=Math.random()<.5,txt=left?tt('Qui est juste à gauche {d} ?',{d:mid[2]}):tt('Qui est juste à droite {d} ?',{d:mid[2]}),ans=left?three[0]:three[2];
   return{html:pbq(txt)+`<div class="shelf" aria-hidden="true">${three.map(x=>`<span>${x[0]}</span>`).join('')}</div>`,say:txt,choices:fourOf(ans[0],[three[0][0],three[2][0],mid[0],A[3][0]]),a:ans[0],k:'l'+three.map(x=>x[0]).join('')+left,l:tt('Gauche et droite'),calc:['',ans[0],''],
    why:(left?tt('La gauche, c’est le côté de ta main gauche, quand tu regardes l’image : {a} est à gauche {d}.',{a:capF(ans[1]),d:mid[2]}):tt('La droite, c’est le côté de ta main droite, quand tu regardes l’image : {a} est à droite {d}.',{a:capF(ans[1]),d:mid[2]}))}}
  const an=A[0],txt=tt('Où est {a} ?',{a:an[1]});
  if(kind==='sur'){const up=Math.random()<.5,ch=[tt('sur la table'),tt('sous la table'),tt('à gauche de la table'),tt('à droite de la table')];
   return{html:pbq(txt)+`<svg class="shape wide" viewBox="0 0 300 190" role="img" aria-label="${tt('une table')}">${TABLE_ART}<text x="150" y="${up?78:170}" font-size="56" text-anchor="middle">${an[0]}</text></svg>`,
    say:txt,choices:ch,a:ch[up?0:1],k:'s'+an[0]+up,l:tt('Sur, sous, devant, derrière'),calc:['',ch[up?0:1],''],why:up?tt("L'animal est posé sur le dessus de la table : sur la table."):tt("L'animal est en dessous, entre les pieds : sous la table.")}}
  const front=Math.random()<.5,ch=[tt('devant la boîte'),tt('derrière la boîte'),tt('à gauche de la boîte'),tt('à droite de la boîte')],box=BOX_ART,a=`<text x="${front?150:150}" y="${front?178:80}" font-size="${front?62:56}" text-anchor="middle">${an[0]}</text>`;
  return{html:pbq(txt)+`<svg class="shape wide" viewBox="0 0 300 190" role="img" aria-label="${tt('une boîte')}">${front?box+a:a+box}</svg>`,say:txt,choices:ch,a:ch[front?0:1],k:'d'+an[0]+front,l:tt('Sur, sous, devant, derrière'),calc:['',ch[front?0:1],''],
   why:front?tt("L'animal se voit en entier et cache le bas de la boîte : devant la boîte."):tt("La boîte cache une partie de l'animal : derrière la boîte.")}},
 // m 2 (English Year 2, backlog CON-29): faces, vertices and edges of the cube, the cuboid and the square-based pyramid;
 // a cylinder, a cone and a sphere have curved surfaces, so only their flat faces and vertices are asked
 solides:(m=1)=>{if(m>=2&&Math.random()<.6){const F={cube:[6,8,12],pave:[6,8,12],pyramide:[5,5,8],cylindre:[2,0,null],cone:[1,1,null],boule:[0,0,null]},k=pick(Object.keys(F)),
   ask=pick(F[k][2]==null?[0,1]:[0,1,2]),n=F[k][ask],txt=[tt('Combien de faces plates a ce solide ?'),tt('Combien de sommets a ce solide ?'),tt('Combien d’arêtes a ce solide ?')][ask];
   const col=pick([['#F2A900','#F8CF6B','#B57F00'],['#60A5FA','#A0C9FC','#2F7FE0'],['#F472B6','#F9A9D3','#D9468F'],['#4ADE80','#8FEBB0','#22A95A']]);
   return{html:pbq(txt)+solidSVG(k,col),say:txt,a:n,k:'p'+k+ask,l:tt('Faces, sommets, arêtes'),calc:['',n,''],
    why:tt('{s} : {f}, {v}{e}.',{s:capF(solName(k)),f:pl(F[k][0],tt('{n} face plate',{n:F[k][0]}),tt('{n} faces plates',{n:F[k][0]})),v:pl(F[k][1],tt('{n} sommet',{n:F[k][1]}),tt('{n} sommets',{n:F[k][1]})),e:F[k][2]==null?'':tt(', {n} arêtes',{n:F[k][2]})})}} // CON-182: « 1 face plate, 1 sommet » for the cone
  // describe a solid (backlog CON-68): a curved surface rolls, flat faces only do not
  if(Math.random()<.3){const R=['boule','cylindre','cone'],F=['cube','pave','pyramide'],roll=Math.random()<.5,k=pick(roll?R:F),set=[k,...(roll?F:R)],col=['#F2A900','#F8CF6B','#B57F00'],pics={};
   set.forEach(x=>pics[solName(x)]=solidSVG(x,col));const ans=solName(k),txt=roll?tt('Lequel de ces solides peut rouler ?'):tt('Lequel de ces solides ne peut pas rouler ?');
   return{html:pbq(txt),say:txt,choices:shuffle(set.map(solName)),pics,a:ans,k:'r'+k,l:tt('Rouler ou pas'),calc:['',ans,''],
    why:roll?tt('La boule, le cylindre et le cône ont une partie arrondie : ils peuvent rouler. Le cube, le pavé et la pyramide n’ont que des faces plates.'):
     tt('Le cube, le pavé et la pyramide n’ont que des faces plates : ils ne roulent pas. La boule, le cylindre et le cône ont une partie arrondie.')}}
  const k=pick(SOLIDS);
  if(SOL_OBJ[k]&&Math.random()<.4){const e=pick(SOL_OBJ[k]),txt=tt('Lequel a la forme {d} ?',{d:solOf(k)}),others=Object.keys(SOL_OBJ).filter(x=>x!==k).map(x=>pick(SOL_OBJ[x]));
   return{html:pbq(txt),say:txt,choices:fourOf(e,others),a:e,k:'o'+k+e,l:tt('Les solides'),calc:['',e,''],why:solWhy(k)}}
  const nm=solName(k),txt=tt('Quel est ce solide ?');
  return{html:pbq(txt)+solidSVG(k,pick([['#F2A900','#F8CF6B','#B57F00'],['#60A5FA','#A0C9FC','#2F7FE0'],['#F472B6','#F9A9D3','#D9468F'],['#4ADE80','#8FEBB0','#22A95A'],['#A78BFA','#CBBAFC','#7C5BE0']])),say:txt,choices:fourOf(nm,SOLIDS.filter(x=>x!==k).map(solName)),a:nm,k:'s'+k+rnd(0,99),l:tt('Les solides'),calc:['',nm,''],why:solWhy(k)}},
 paquets:(m,lo=0)=>{const words=m>=2&&(lo>=1||Math.random()<.5),n=rnd(2,5),k=rnd(2,words?6:5),sum=Array(n).fill(k).join(' + '),p=n*k,pj=rnd(0,2),[e,tx]=PACK()[pj];
  const why=tt('{n} paquets de {k}, c’est {sum} = {p}. On dit aussi {n} fois {k}.',{n,k,sum,p});
  if(words){const txt=tx(n,k);return{html:pbq(txt),say:txt,a:p,k:'w'+pj+'/'+n+'x'+k,l:tt('Fais un dessin dans ta tête, puis écris la réponse.'),calc:[sum+' = ',p,''],why}}
  return{html:pbq(tt('Combien y en a-t-il en tout ?'))+`<div class="packs" aria-hidden="true">${Array.from({length:n},()=>`<span class="pk">${Array(k).fill(e).join('')}</span>`).join('')}</div>`,say:tt('Combien y en a-t-il en tout ?'),a:p,k:'d'+n+'x'+k,l:tt('Les paquets'),calc:[sum+' = ',p,''],why}},
 // English Year 2 (backlog CON-30), English only (MSTEPS_PAYS.en): odd and even, numbers in words to 100, reading scales
 pair:(m=100)=>{const n=rnd(2,m),even=n%2===0,P=tt('pair'),I=tt('impair');
  if(Math.random()<.5){const txt=tt('{n} est-il pair ou impair ?',{n});return{html:pbq(txt),say:txt,choices:[P,I],a:even?P:I,k:'p'+n,l:tt('Pair ou impair'),calc:['',even?P:I,''],
   why:even?tt('{n} finit par {u} : il est pair, on peut le partager en deux parts égales.',{n,u:n%10}):tt('{n} finit par {u} : il est impair, il en reste toujours un.',{n,u:n%10})}}
  const want=Math.random()<.5,set=new Set();while(set.size<3){const x=rnd(2,m);if((x%2===0)!==want)set.add(x)}let a;do{a=rnd(2,m)}while((a%2===0)!==want||set.has(a));
  const txt=want?tt('Quel nombre est pair ?'):tt('Quel nombre est impair ?');
  return{html:pbq(txt),say:txt,choices:shuffle([a,...set]),a,k:(want?'e':'o')+a+'-'+[...set].sort().join('.'),l:tt('Pair ou impair'),calc:['',a,''],
   why:tt('Un nombre pair finit par 0, 2, 4, 6 ou 8 ; un nombre impair par 1, 3, 5, 7 ou 9. {a} finit par {u}.',{a,u:a%10})}},
 lettres:(m=100)=>{const lg={en:'en-GB',zh:'zh-CN'}[UIL]||'fr-FR',W=x=>NumWords.say(x,lg),n=rnd(11,Math.min(99,m)),t=Math.floor(n/10),u=n%10;
  const cand=[u*10+t,n+1,n-1,n+10,n-10].filter(x=>x>10&&x<100&&x!==n),three=[...new Set(shuffle(cand))].slice(0,3);while(three.length<3){const x=rnd(11,99);if(x!==n&&!three.includes(x))three.push(x)}
  if(Math.random()<.5){const txt=tt('Quel nombre est écrit « {w} » ?',{w:W(n)});return{html:pbq(txt),say:tt('Quel nombre est écrit ici ?'),choices:shuffle([n,...three]),a:n,k:'w'+n,l:tt('Les nombres en lettres'),calc:['',n,''],
   why:tt('« {w} » s’écrit {n}.',{w:W(n),n})}}
  const txt=tt('Comment s’écrit {n} en lettres ?',{n});
  return{html:pbq(txt),say:txt,choices:shuffle([n,...three]).map(W),a:W(n),k:'n'+n,l:tt('Les nombres en lettres'),calc:['',W(n),''],why:tt('{n} s’écrit « {w} ».',{n,w:W(n)})}},
 graduations:(m=1)=>{if(m<2||Math.random()<.5){const step=pick(m<2?[1,2,5]:[2,5]),top=step===1?20:step===2?30:50,v=step*rnd(1,top/step-1);
   const txt=tt('Quelle température montre le thermomètre ?');
   return{html:pbq(txt)+thermoSVG(v,step,top),
    say:txt,a:v,k:'t'+step+'-'+v,l:tt('Lire une graduation'),calc:['',v,' °C'],why:tt('Chaque petit trait vaut {s}. Le liquide rouge s’arrête à {v} : il fait {v} degrés.',{s:step,v})}}
  const v=100*rnd(1,9),txt=tt('Combien de millilitres d’eau y a-t-il dans le verre doseur ?');
  return{html:pbq(txt)+jugSVG(v),
   say:txt,a:v,k:'j'+v,l:tt('Lire une graduation'),calc:['',v,' ml'],why:tt('Les grands traits vont de 200 en 200, les petits sont à mi-chemin (100). L’eau arrive à {v} ml.',{v})}},
 // CON-31, English only (MSTEPS_PAYS.en): counting in fives (m 1) and threes (m 2) from 0
 saut35:(m=1,lo=0)=>{const n=m>=2&&(lo>=1||Math.random()<.6)?3:5,st=n*rnd(0,n===5?9:8),seq=[0,1,2,3].map(j=>st+j*n),h=rnd(1,3),show=seq.map((x,j)=>j===h?'?':x).join(', ');
  return{q:show,a:seq[h],k:'x'+show,l:n===5?tt('Compte de 5 en 5'):tt('Compte de 3 en 3'),calc:[seq.slice(0,h).join(', ')+', ',seq[h],h<3?', '+seq.slice(h+1).join(', '):''],why:tt('On ajoute {n} à chaque fois : {x} + {n} = {y}.',{n,x:seq[h-1],y:seq[h]})}},
 // a fraction of a quantity: m 1 a half or a quarter, m 2 a third, two and three quarters too
 fracq:(m=1,lo=0)=>{const F=m<2?['1/2','1/4']:lo>=1?['1/3','2/4','3/4']:['1/2','1/4','1/3','2/4','3/4'],f=pick(F),[k,n]=f.split('/').map(Number),q=rnd(n===4?1:2,n===2?10:n===3?6:5),t=n*q,a=k*q,e=pick(EMO);
  return{html:pbq(tt('Combien font {f} de {t} ?',{f,t}))+`<div class="packs" aria-hidden="true">${Array.from({length:n},()=>`<span class="pk">${e.repeat(q)}</span>`).join('')}</div>`,a,k:f+'o'+t,l:tt('Une fraction d’une quantité'),calc:[tt('{f} de {t} = |calcul',{f,t}),a,''],
   why:k===1?tt('On partage {t} en {n} parts égales : chaque part a {q}. {f} de {t}, c’est {a}.',{t,n,q,f,a}):tt('On partage {t} en {n} parts égales de {q}. On en prend {k} : {k} × {q} = {a}.',{t,n,q,k,a})}},
 // choosing the unit: m, cm, kg, g, l, ml, °C
 unites:()=>{const O=[[tt('la longueur d’un crayon'),'cm'],[tt('la hauteur d’une porte'),'m'],[tt('la longueur d’un autobus'),'m'],[tt('la longueur de ton pouce'),'cm'],[tt('le poids d’un vélo'),'kg'],[tt('le poids d’une fraise'),'g'],[tt('le poids d’une lettre'),'g'],[tt('le poids d’un gros chien'),'kg'],[tt('l’eau d’une baignoire'),'l'],[tt('le sirop dans une petite cuillère'),'ml'],[tt('l’eau d’un seau'),'l'],[tt('la chaleur du bain'),'°C'],[tt('le froid qu’il fait dehors'),'°C']],
   N={cm:tt('en centimètres'),m:tt('en mètres'),kg:tt('en kilogrammes'),g:tt('en grammes'),l:tt('en litres'),ml:tt('en millilitres'),'°C':tt('en degrés')},
   NEAR={cm:['m','kg','l'],m:['l','g','°C'],kg:['g','m','l'],g:['kg','cm','ml'],l:['ml','kg','m'],ml:['l','g','cm'],'°C':['kg','cm','l']},[o,u]=pick(O),txt=tt('Comment mesure-t-on {o} ?',{o});
  return{html:pbq(txt),say:txt,choices:shuffle([u,...NEAR[u]]).map(x=>N[x]),a:N[u],k:'u'+o,l:tt('Choisis l’unité'),calc:['',N[u],''],
   why:tt('Longueur : centimètres (petit) ou mètres (grand). Poids : grammes ou kilogrammes. Liquide : millilitres ou litres. Température : degrés.')}},
 // lengths of time: how many minutes in an hour, when something ends, which lasts longer
 duree:()=>{const r=Math.random();
  if(r<.4){const [txt,a,o,w]=pick([[tt('Combien de minutes y a-t-il dans une heure ?'),60,[12,24,30],tt('La grande aiguille fait le tour du cadran en 60 minutes : c’est une heure.')],[tt('Combien de minutes y a-t-il dans une demi-heure ?'),30,[15,60,12],tt('Une heure, c’est 60 minutes. La moitié de 60, c’est 30.')],[tt('Combien de minutes y a-t-il dans un quart d’heure ?'),15,[4,30,45],tt('Une heure, c’est 60 minutes. Le quart de 60, c’est 15.')],[tt('Combien d’heures y a-t-il dans une journée ?'),24,[12,60,7],tt('Une journée entière, avec la nuit, dure 24 heures.')],[tt('Combien de jours y a-t-il dans une semaine ?'),7,[5,12,24],tt('Du lundi au dimanche, il y a 7 jours.')]]);
   return{html:pbq(txt),say:txt,choices:shuffle([a,...o]),a,k:'d'+a,l:tt('Le temps'),calc:['',a,''],why:w}}
  if(r<.7){const h=rnd(1,9),d=rnd(1,3),a=h+d,txt=d===1?tt('Le film commence à {h} heures et dure 1 heure. À quelle heure finit-il ?',{h}):tt('Le film commence à {h} heures et dure {d} heures. À quelle heure finit-il ?',{h,d});
   return{html:pbq(txt),say:txt,choices:shuffle([a,h,a+1,a+2]).map(x=>hm(x>12?x-12:x,0)),a:hm(a>12?a-12:a,0),k:'f'+h+'+'+d,l:tt('Le temps'),calc:['',hm(a>12?a-12:a,0),''],why:tt('Avance la petite aiguille de {d} : {h} + {d} = {a}.',{h,d,a})}}
  const L=[[tt('10 minutes'),10],[tt('un quart d’heure'),15],[tt('une demi-heure'),30],[tt('45 minutes'),45],[tt('une heure'),60],[tt('une heure et demie'),90],[tt('2 heures'),120],[tt('une journée'),1440]],p=shuffle(L).slice(0,4),long=Math.random()<.5,s=[...p].sort((x,y)=>x[1]-y[1]),a=(long?s[3]:s[0])[0],txt=long?tt('Qu’est-ce qui dure le plus longtemps ?'):tt('Qu’est-ce qui dure le moins longtemps ?');
  return{html:pbq(txt),say:txt,choices:p.map(x=>x[0]),a,k:(long?'l':'c')+s.map(x=>x[1]).join('.'),l:tt('Le temps'),calc:['',a,''],why:tt('Du plus court au plus long : {l}.',{l:s.map(x=>x[0]).join(', ')})}},
 // donnees: m 1 a table (CP); the English Year 2 (backlog CON-28) goes on: m 2 tally chart, m 3 pictogram (one picture
 // each), m 4 pictogram where a picture counts 2 or block diagram, m 5 any of them with « how many more » and « altogether »
 // m 1 also (backlog CON-68): the pictures are mixed up, she counts them to fill the empty box of the table
 donnees:(m=1)=>{if(m<=1&&Math.random()<.35){const D=pick(DATA()),k=rnd(3,4),R=D.r.slice(0,k);let v;do{v=R.map(()=>rnd(2,7))}while(new Set(v).size<2);
   const gap=rnd(0,k-1),mix=shuffle(R.flatMap((r,j)=>Array(v[j]).fill(r[0]))),txt=tt('Compte les dessins. Quel nombre faut-il écrire dans la case vide ?');
   const tbl=`<table class="tbl">${R.map((r,j)=>`<tr><th>${r[0]} ${esc(capF(r[1]))}</th><td>${j===gap?'<b class="gap">?</b>':v[j]}</td></tr>`).join('')}</table>`;
   return{html:pbq(txt)+`<div class="mixb" aria-hidden="true">${mix.map(e=>`<span>${e}</span>`).join('')}</div>`+tbl,say:txt,a:v[gap],k:'g'+R.map(r=>r[0]).join('')+v.join('.')+gap,
    l:tt('Range dans le tableau'),calc:['',v[gap],''],why:tt('Compte seulement les {e} : il y en a {n}.',{e:R[gap][0],n:v[gap]})}}
  const D=pick(DATA()),rep=m<=1?'t':m===2?'y':m===3?'p':m===4?pick(['p2','b']):pick(['t','y','p','p2','b']),even=rep==='p2';
  let v;do{v=D.r.map(()=>even?2*rnd(1,6):rnd(2,12))}while(new Set(v).size<v.length);const rows=D.r.map((r,j)=>[...r,v[j]]);
  const kind=m>=5?pick(['n','more','more','total','max']):pick(['n','n','max','min']),cap=`<caption>${esc(D.t)}</caption>`;
  const tally=n=>`<svg class="tly" viewBox="0 0 ${Math.ceil(n/5)*44} 40" width="${Math.ceil(n/5)*44}" height="40" aria-hidden="true">${Array.from({length:n},(_,j)=>{const g=Math.floor(j/5),i=j%5,x=g*44+6+i*8;
   return i<4?`<line x1="${x}" y1="6" x2="${x}" y2="34"/>`:`<line x1="${g*44+2}" y1="30" x2="${g*44+34}" y2="10"/>`}).join('')}</svg>`;
  const name=r=>`${r[0]} ${esc(capF(r[1]))}`;let chart;
  if(rep==='t')chart=`<table class="tbl">${cap}<tbody>${rows.map(r=>`<tr><th>${name(r)}</th><td>${r[2]}</td></tr>`).join('')}</tbody></table>`;
  else if(rep==='y')chart=`<table class="tbl tally">${cap}<tbody>${rows.map(r=>`<tr><th>${name(r)}</th><td>${tally(r[2])}</td></tr>`).join('')}</tbody></table>`;
  else if(rep==='p'||rep==='p2'){const u=rep==='p2'?2:1;chart=`<table class="tbl picto" style="--n:${Math.max(...v)/u}">${cap}<tbody>${rows.map(r=>`<tr><th>${esc(capF(r[1]))}</th><td>${Array(r[2]/u).fill(r[0]).join('')}</td></tr>`).join('')}</tbody></table>`+
   (u>1?`<p class="pkey">${tt('Chaque dessin compte pour {n} enfants',{n:u})}</p>`:'')}
  else{const W=56,H=150,top=12;chart=`<figure class="bars"><figcaption>${esc(D.t)}</figcaption><svg viewBox="0 0 ${40+rows.length*W} ${H+50}" aria-hidden="true">
   ${[0,2,4,6,8,10,12].map(t=>{const y=top+H-t*H/12;return `<line class="g" x1="34" y1="${y}" x2="${40+rows.length*W}" y2="${y}"/><text x="28" y="${y+5}" text-anchor="end">${t}</text>`}).join('')}
   ${rows.map((r,j)=>{const h=r[2]*H/12;return `<rect x="${44+j*W}" y="${top+H-h}" width="${W-14}" height="${h}" rx="3"/><text class="e" x="${44+j*W+(W-14)/2}" y="${top+H+30}" text-anchor="middle">${r[0]}</text>`}).join('')}</svg></figure>`}
  const L=tt('Lis le tableau'),tag=rep+v.join('.');
  if(kind==='n'){const r=pick(rows),txt=tt("Combien d'enfants ont choisi {x} ?",{x:r[1]});return{html:pbq(txt)+chart,say:txt,a:r[2],k:'n'+tag+r[0],l:L,calc:['',r[2],''],
   why:rep==='p2'?tt('Sur la ligne « {x} » il y a {d} dessins, et chacun compte pour 2 : {n}.',{x:capF(r[1]),d:r[2]/2,n:r[2]}):rep==='y'?tt('Compte les bâtons de la ligne « {x} » : {n}.',{x:capF(r[1]),n:r[2]}):
    rep==='p'?tt('Compte les dessins de la ligne « {x} » : {n}.',{x:capF(r[1]),n:r[2]}):rep==='b'?tt('La barre de « {x} » monte jusqu’à {n}.',{x:capF(r[1]),n:r[2]}):tt('Trouve la ligne « {x} » : on y lit {n}.',{x:capF(r[1]),n:r[2]})}}
  if(kind==='more'){const [r1,r2]=shuffle([...rows]).slice(0,2).sort((a,b)=>b[2]-a[2]),d=r1[2]-r2[2],txt=tt('Combien d’enfants de plus ont choisi {x} plutôt que {y} ?',{x:r1[1],y:r2[1]});
   return{html:pbq(txt)+chart,say:txt,a:d,k:'m'+tag+r1[0]+r2[0],l:L,calc:[r1[2]+' − '+r2[2]+' = ',d,''],why:tt('{x} : {a}, {y} : {b}. {a} − {b} = {d}.',{x:capF(r1[1]),y:r2[1],a:r1[2],b:r2[2],d})}}
  if(kind==='total'){const t=v.reduce((a,b)=>a+b,0),txt=tt('Combien d’enfants ont répondu en tout ?');return{html:pbq(txt)+chart,say:txt,a:t,k:'t'+tag,l:L,calc:[v.join(' + ')+' = ',t,''],
   why:tt('On ajoute toutes les lignes : {s} = {t}.',{s:v.join(' + '),t})}}
  const b=kind==='max'?Math.max(...v):Math.min(...v),r=rows.find(x=>x[2]===b),txt=kind==='max'?tt('Lequel a été le plus choisi ?'):tt('Lequel a été le moins choisi ?');
  return{html:pbq(txt)+chart,say:txt,choices:shuffle(rows.map(x=>x[1])),a:r[1],k:kind+tag,l:L,calc:['',r[1],''],
   why:rep!=='t'?(kind==='max'?tt('La ligne ou la barre la plus longue est celle de {x} : {n}.',{n:b,x:r[1]}):tt('La ligne ou la barre la plus courte est celle de {x} : {n}.',{n:b,x:r[1]})):
    kind==='max'?tt('Le plus grand nombre du tableau est {n} : c’est {x}.',{n:b,x:r[1]}):tt('Le plus petit nombre du tableau est {n} : c’est {x}.',{n:b,x:r[1]})}},
 probleme2:(m)=>{let a,b,c,ans,op;
  const draw=()=>{const j=rnd(0,3);
   if(j<2){a=rnd(5,m-6);b=rnd(2,Math.min(9,m-a));c=rnd(2,Math.min(9,a+b-1))}
   else if(j===2){a=rnd(3,m-6);b=rnd(2,Math.min(9,m-a-2));c=rnd(2,Math.min(9,m-a-b))}
   else{a=rnd(8,m);b=rnd(2,Math.min(9,a-4));c=rnd(2,Math.min(9,a-b-1))}return [j,a,b,c]};
  const bank=pbBank('probleme2-'+m,draw),j=(([J,A,B,C])=>(a=A,b=B,c=C,J))(bank[Math.floor(Math.random()*bank.length)]);
  if(j<2){ans=a+b-c;op=['+','−']}else if(j===2){ans=a+b+c;op=['+','+']}else{ans=a-b-c;op=['−','−']}
  const T=[tt('Léo a {a} billes. Il en gagne {b} à la récré, puis il en perd {c}. Combien de billes a-t-il maintenant ?',{a,b,c}),
   tt("Dans le bus, il y a {a} personnes. À l'arrêt, {b} personnes montent, puis {c} personnes descendent. Combien de personnes y a-t-il maintenant dans le bus ?",{a,b,c}),
   tt('Nina a {a} images. Sa sœur lui en donne {b}, puis son papi lui en donne {c}. Combien d’images a-t-elle en tout ?',{a,b,c}),
   tt('Il y a {a} gâteaux sur la table. Tom en mange {b}, puis Zoé en mange {c}. Combien de gâteaux reste-t-il ?',{a,b,c})][j];
  const s1=op[0]==='+'?a+b:a-b;
  return{html:pbq(T),say:T,a:ans,k:j+'-'+a+'-'+b+'-'+c,l:tt('Un problème en deux étapes'),calc:[`${a} ${op[0]} ${b} ${op[1]} ${c} = `,ans,''],
   why:tt('Deux étapes. D’abord {a} {o1} {b} = {s}. Puis {s} {o2} {c} = {r}.',{a,b,c,s:s1,r:ans,o1:op[0],o2:op[1]})}},
 addpose:(m,lo=0)=>{const carry=Math.random()<.6;let a,b;do{a=rnd(11,m-11);b=rnd(11,m-a)}while(((a%10+b%10)>=10)!==carry||a+b>m);
  const s=a+b,u=a%10+b%10,cell=x=>`<span>${x}</span>`;
  return{col:1,html:`<div class="pose" aria-label="${a} + ${b}">${cell('')}${cell(Math.floor(a/10))}${cell(a%10)}${cell('+')}${cell(Math.floor(b/10))}${cell(b%10)}</div>`,
   a:s,k:`${a}+${b}p`,obj:objAdd(a,b),l:tt('Calcule en colonnes : les unités d’abord'),calc:[`${a} + ${b} = `,s,''],
   why:carry?tt('Les unités : {u1} + {u2} = {u}, on écrit {w} et on retient 1 dizaine. Les dizaines : 1 + {t1} + {t2} = {t}. Résultat : {s}.',{u1:a%10,u2:b%10,u,w:u-10,t1:Math.floor(a/10),t2:Math.floor(b/10),t:1+Math.floor(a/10)+Math.floor(b/10),s})
    :tt('Les unités : {u1} + {u2} = {u}. Les dizaines : {t1} + {t2} = {t}. Résultat : {s}.',{u1:a%10,u2:b%10,u,t1:Math.floor(a/10),t2:Math.floor(b/10),t:Math.floor(a/10)+Math.floor(b/10),s})}}});
// 4.120 (backlog CON-48 to CON-52, « pour atteindre 100 % du CP », programme of 2025): building a collection, patterns,
// ordering and framing numbers, mental tricks (+9, whole tens, back from a ten), metres and centimetres, comparing two
// purses, whole hours on the clock and the moments of the day, copying a figure on a grid, aligned points. Drawn in code.
// They fit in the CP levels that had room (3 new things per level at most): no new level, no new monster or sticker.
// CON-94 (25/12): ten different SHAPES, not six discs of colour: a child who tells colours apart badly still sees the motif
const MOTIF=['🔴','🟦','🔺','⭐','❤️','🌙','💧','☁️','⚡','🌸'];
const fives=(e,n)=>Array.from({length:Math.ceil(n/5)},(_,j)=>e.repeat(Math.min(5,n-5*j))).join(' '),
 fivesPic=(e,n)=>`<span class="mcoll" aria-label="${n}">${Array.from({length:Math.ceil(n/5)},(_,j)=>`<span>${e.repeat(Math.min(5,n-5*j))}</span>`).join('')}</span>`;
const pileWhy=h=>h===1?tt('À 1 heure pile, la grande aiguille est sur le 12 et la petite aiguille montre le 1.'):tt('À {h} heures pile, la grande aiguille est sur le 12 et la petite aiguille montre le {h}.',{h}); // CON-172
const MOMENTS=()=>[[7,tt('Léa prend son petit-déjeuner avant l’école.'),tt('7 heures du matin')],[12,tt('Léa mange à la cantine.'),tt('midi')],
 [16,tt('Léa goûte en sortant de l’école.'),tt('4 heures de l’après-midi')],[20,tt('Léa se couche.'),tt('8 heures du soir')],[3,tt('Tout le monde dort, il fait nuit noire.'),tt('3 heures du matin')]];
// CON-82: a door can be measured in metres AND in centimetres, so the number is given (« Une porte mesure à peu près 2… »):
// only one unit fits it
// [picture, name, 0 cm / 1 m, length, CON-141: three wrong lengths, never right by accident and never above 100 (CP numbers)]
const METRE_OBJ=()=>[['✏️',tt('un crayon'),0,15,'15 m|1 cm|90 cm'],['🥄',tt('une cuillère'),0,20,'20 m|2 cm|90 cm'],['📕',tt('un livre'),0,25,'25 m|2 cm|90 cm'],['🧸',tt('un ourson en peluche'),0,30,'30 m|1 cm|100 m'],['🖍️',tt('une craie'),0,8,'8 m|80 cm|80 m'],
 ['🚪',tt('une porte'),1,2,'2 cm|20 cm|20 m'],['🚌',tt('un bus'),1,12,'12 cm|1 cm|1 m'],['🌳',tt('un grand arbre'),1,10,'10 cm|1 cm|1 m'],['🏊',tt('une piscine'),1,25,'25 cm|2 cm|5 cm'],['🛝',tt('un toboggan'),1,3,'3 cm|1 cm|5 cm']];
// a small grid of dots (n x n) with a polyline over it; pts in grid units
function gridFig(pts,n=5,cls=''){const s=34,o=14,W=o*2+s*(n-1),P=pts.map(([x,y])=>`${o+x*s},${o+y*s}`).join(' ');
 return `<svg class="gfig${cls?' '+cls:''}" viewBox="0 0 ${W} ${W}" role="img" aria-label="${tt('une figure sur un quadrillage')}">${Array.from({length:n*n},(_,j)=>`<circle cx="${o+(j%n)*s}" cy="${o+Math.floor(j/n)*s}" r="3" fill="currentColor" opacity=".45"/>`).join('')}<polyline points="${P}" fill="none" stroke="#E5484D" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
// the drawing of a polyline as a set of segments, to know when two figures look the same
// (moved to the corner first: a mirror that only looks shifted would be the same drawing for a child)
const segSet=P=>{const mx=Math.min(...P.map(p=>p[0])),my=Math.min(...P.map(p=>p[1])),Q=P.map(([x,y])=>[x-mx,y-my]);return Q.slice(1).map((p,i)=>[String(Q[i]),String(p)].sort().join('>')).sort().join('|')};
const col3=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])===0;
// every drawing of the pattern is among the four answers: a drawing that is not in it is too easy to put aside
const motifCh=u=>{const c=[...new Set(u)];return shuffle([...c,...shuffle(MOTIF.filter(x=>!c.includes(x))).slice(0,4-c.length)])};
const motifAsk=p=>tt('Si on continue la suite, quel est le {o} dessin ?',{o:ORDW()[p-1]});
const motifHTML=(txt,cells,n,cl='')=>pbq(txt)+`<div class="motif${cl}" style="--n:${n}" aria-hidden="true">${cells}</div>`;
function motif4(){const sy=shuffle(MOTIF).slice(0,4),unit=pick([[0,1,2,3],[0,1,2,3],[0,1,0,2],[0,1,2,2],[0,0,1,2]]).map(j=>sy[j]),seq=Array.from({length:12},(_,j)=>unit[j%4]),pos=rnd(4,11),ans=seq[pos],txt=tt('Quel dessin va à la place du point d’interrogation ?');
 return{html:motifHTML(txt,seq.map((x,j)=>`<span${j===pos?' class="hole"':''}>${j===pos?'?':x}</span>`).join(''),12),say:txt,choices:motifCh(unit),a:ans,k:'m'+seq.join('')+pos,l:tt('Suites et motifs'),calc:['',ans,''],
  fixp:{k:'rang',unit,n:12,at:pos+1},why:tt('Cherche le morceau qui se répète, {u}, puis continue-le jusqu’au point d’interrogation.',{u:unit.join('')})}}
// the rank of a drawing: only once its sentence is recorded (null before)
// CON-193 (programme of the CP): sums up to 100 € under one condition, the fewest coins and notes, or no 1 € coin. The purse
// always holds the means to fail (small change for the first, a tempting 1 € for the second). Asked only once its sentence is
// recorded (or window.PAY_RULE, for the tests). payBest: the fewest pieces of the purse that make t, biggest first; null: none.
function payBest(purse,t){const B=Array(t+1).fill(null);B[0]=[];for(const v of purse)for(let x=t;x>=v;x--)if(B[x-v]&&(!B[x]||B[x].length>B[x-v].length+1))B[x]=[...B[x-v],v];return B[t]&&B[t].sort((a,b)=>b-a)}
const payAsk=r=>r==='moins'?tt('Fais cette somme avec le moins de pièces et de billets possible.'):tt('Fais cette somme sans utiliser de pièce de un euro.');
function payRule(m,lo){const rule=m>50&&rnd(0,1)?'sans1':'moins';if(!voxHas(sayable(payAsk(rule)),UI_VOICE)&&!window.PAY_RULE)return null;
 const purse=rule==='sans1'?[50,20,20,10,5,2,2,2,2,1,1]:m>50?[50,20,20,10,10,5,5,2,2,1,1]:[20,20,10,10,5,5,2,2,1,1],no1=purse.filter(v=>v>1),[b4,af]=curParts();
 for(let k=0;k<60;k++){const t=rnd(Math.max(11,lo+1),m),best=payBest(purse,t),parts=rule==='sans1'?payBest(no1,t):best;
  if(!parts||parts.length<3||parts.length>6||rule==='sans1'&&!best.includes(1))continue;const sum=parts.map(money).join(' + ');
  return{money:{target:t,purse,parts,rule},a:t,k:'€'+rule+t,unit:'€',l:rule==='sans1'?tt('Fais {m} sans pièce de {one}',{m:money(t),one:money(1)}):tt('Fais {m} avec le moins de pièces et de billets possible',{m:money(t)}),
   calc:[parts.join(' + ')+' = '+b4,t,af],why:rule==='sans1'?tt('Sans pièce de {one}, termine avec des pièces de {two} : {sum} = {m}.',{one:money(1),two:money(2),sum,m:money(t)}):tt("Prends d'abord la plus grosse pièce ou le plus gros billet qui ne dépasse pas, puis complète : {sum} = {m}.",{sum,m:money(t)})}}
 return null}
function motifRang(m){const p=m>=4?rnd(13,20):rnd(9,12),txt=motifAsk(p);if(!voxHas(sayable(txt),UI_VOICE)&&!window.MOTIF_RANG)return null;
 const sy=shuffle(MOTIF).slice(0,4),unit=pick(m>=4?[[0,1],[0,1,2],[0,0,1],[0,1,2,3],[0,0,1,1]]:[[0,1],[0,1,2],[0,0,1]]).map(j=>sy[j]),ans=unit[(p-1)%unit.length],S=m>=4?8:6,
  cell=(x,j,c='')=>`<span class="rk${c}"><b>${x}</b><i>${j}</i></span>`,hole=cell('?',ordAbbr(p),' ask');
 const shown=Array.from({length:S},(_,j)=>cell(unit[j%unit.length],j+1)).join('');
 return{html:motifHTML(txt,shown+(m>=4?'<span class="rkd">…</span>':Array.from({length:p-1-S},(_,j)=>cell('',S+j+1,' void')).join(''))+hole,m>=4?10:p,' rang'),say:txt,choices:motifCh(unit),a:ans,k:'r'+unit.join('')+p,l:tt('Suites et motifs'),calc:['',ans,''],
  fixp:{k:'rang',unit,n:p,at:p},why:tt('Le morceau {u} se répète. Compte les dessins un par un, jusqu’au {o}.',{u:unit.join(''),o:ORDW()[p-1]})}}
Object.assign(GEN,{
 collection:(m)=>{const e=pick(EMO),n=rnd(3,Math.max(4,m)),opts=[n,...shuffle([n-2,n-1,n+1,n+2].filter(x=>x>=1)).slice(0,3)],txt=tt('Quelle boîte a exactement {n} objets ?',{n});
  return{html:pbq(txt)+`<div class="bignum">${n}</div>`,say:txt,choices:shuffle(opts.map(x=>fives(e,x))),/* CON-190: no mat either, the boxes to choose from are objects */pics:Object.fromEntries(opts.map(x=>[fives(e,x),fivesPic(e,x)])),a:fives(e,n),k:'c'+e+n,l:tt('Fais une collection'),calc:['',n,''],
   why:tt('Compte un par un, en touchant chaque objet : la bonne boîte en a {n}. Les paquets de 5 aident à compter vite.',{n})}},
 // CON-192 (Glums 01/01/2027, maths programme of the CP), French only: patterns of four drawings, then « dans la suite ABABAB,
 // quelle est la dix-neuvième lettre ? »: up to the 12th with empty boxes to count, then up to the 20th without them
 motifs:(m,lo=0)=>{if(m>=3&&(lo>=2||Math.random()<.6)){const r=Math.random()<(m>=4?.7:.5)&&motifRang(m);return r||motif4()}
  m=Math.min(m,2);const hard=m>=2&&(lo>=1||Math.random()<.5),sy=shuffle(MOTIF).slice(0,3),unit=pick(hard?[[0,1,2],[0,0,1,1],[0,1,1,2]]:[[0,1],[0,0,1],[0,1,1]]).map(j=>sy[j]);
  const len=unit.length*3,seq=Array.from({length:len},(_,j)=>unit[j%unit.length]),pos=hard?rnd(unit.length,len-2):len-1,ans=seq[pos],txt=tt('Quel dessin va à la place du point d’interrogation ?');
  return{html:pbq(txt)+`<div class="motif" style="--n:${len}" aria-hidden="true">${seq.map((x,j)=>`<span${j===pos?' class="hole"':''}>${j===pos?'?':x}</span>`).join('')}</div>`,say:txt,
   choices:motifCh(unit),a:ans,k:'m'+seq.join('')+pos,l:tt('Suites et motifs'),calc:['',ans,''],why:tt('Cherche le morceau qui se répète, {u}, puis continue-le jusqu’au point d’interrogation.',{u:unit.join('')})}},
 encadrer:(m,lo=0)=>{const kind=pick(['entre','encadre','range']),top=Math.max(20,m);
  if(kind==='entre'){const a=rnd(Math.max(0,Math.min(lo,top-3)),top-2),b=a+2,txt=tt('Quel nombre est entre {a} et {b} ?',{a,b});
   return{html:pbq(txt),say:txt,choices:fourOf(String(a+1),[a,b,a-1,b+1,a+10].filter(x=>x>=0).map(String)),a:String(a+1),k:'e'+a,fixp:{k:'line',from:a-1,to:b+1,start:a,end:a+1,lo:a,hi:b},l:tt('Intercaler'),calc:[`${a} < `,a+1,` < ${b}`],why:tt('Après {a}, on dit {c}, puis {b} : {c} est entre les deux.',{a,b,c:a+1})}}
  if(kind==='encadre'){let n;do{n=rnd(Math.max(11,lo+1),top-1)}while(n%10===0);const t=n-n%10,f=x=>tt('entre {a} et {b}',{a:x,b:x+10}),txt=tt('Entre quelles dizaines est {n} ?',{n});
   return{html:pbq(txt),say:txt,choices:fourOf(f(t),[f(t-10),f(t+10),t>=20?f(t-20):f(t+20)].filter((x,j)=>j>0||t>=10)),a:f(t),k:'d'+n,fixp:{k:'line',from:t,to:t+10,start:t,end:n,lo:t,hi:t+10},l:tt('Encadrer entre deux dizaines'),calc:[`${t} < ${n} < `,t+10,''],
    why:tt('{n}, c’est {d} et {u} : il est après {t} et avant {t2}.',{n,d:tens(t/10),u:units(n%10),t,t2:t+10})}}
  let v;do{v=Array.from({length:4},()=>rnd(Math.max(0,lo),top))}while(new Set(v).size<4);const ok=[...v].sort((a,b)=>a-b),show=x=>x.join(' · '),sw=(i,j)=>{const c=[...ok];[c[i],c[j]]=[c[j],c[i]];return c};
  const txt=tt('Quelle liste est rangée du plus petit au plus grand ?');
  return{html:pbq(txt),say:txt,choices:fourOf(show(ok),[show(sw(0,1)),show(sw(2,3)),show([...ok].reverse()),show(sw(1,2))]),a:show(ok),k:'r'+ok.join('.'),l:tt('Ranger des nombres'),calc:['',show(ok),''],
   why:tt('Le plus petit est {a}, le plus grand est {d} : {l}.',{a:ok[0],d:ok[3],l:show(ok)})}},
 mental:(m,lo=0)=>{const f=rnd(Math.min(m,Math.max(1,lo+1)),m);
  // CON-184 (31/12/2026): step 4, English Year 2 only, adds three one-digit numbers, two of them making 10 when possible
  if(f===4){const p=rnd(1,9),q=Math.random()<.6?10-p:rnd(1,9),r=rnd(1,9),o=shuffle([p,q,r]),[x,y,z]=o,ten=x+y===10?[x,y]:x+z===10?[x,z]:y+z===10?[y,z]:null,t=x+y+z;
   return{q:`${x} + ${y} + ${z} = ?`,a:t,k:'3/'+o.join('+'),l:'Adding three numbers',calc:[`${x} + ${y} + ${z} = `,t,''],
    why:ten?`Look for two numbers that make 10: ${ten[0]} + ${ten[1]} = 10. Then add the last one: 10 + ${t-10} = ${t}.`:`Add the first two: ${x} + ${y} = ${x+y}. Then add the last one: ${x+y} + ${z} = ${t}.`}}
  if(f===1){const n=rnd(11,80);return{q:`${n} + 9 = ?`,a:n+9,k:'n'+n,l:tt('Calcul malin'),calc:[`${n} + 9 = `,n+9,''],why:tt('Ajouter 9, c’est ajouter 10 puis enlever 1 : {n} + 10 = {x}, puis {x} − 1 = {r}.',{n,x:n+10,r:n+9})}}
  if(f===2){const plus=Math.random()<.5,d=10*rnd(2,plus?7:8);let n;do{n=rnd(plus?10:d+1,plus?99-d:99)}while(n%10===0&&Math.random()<.7);const r=plus?n+d:n-d,u=n%10;
   return{q:`${n} ${plus?'+':'−'} ${d} = ?`,a:r,k:(plus?'p':'m')+n+'/'+d,l:tt('Calcul malin'),calc:[`${n} ${plus?'+':'−'} ${d} = `,r,''],
    why:plus?tt('Seules les dizaines changent : {a} + {b} = {c}. Les unités ne changent pas : {r}.',{a:tens(Math.floor(n/10)),b:tens(d/10),c:tens(Math.floor(r/10)),r}):tt('Seules les dizaines changent : {a} − {b} = {c}. Les unités ne changent pas : {r}.',{a:tens(Math.floor(n/10)),b:tens(d/10),c:tens(Math.floor(r/10)),r})}}
  const T=10*rnd(2,9),u=rnd(1,9);return{q:`${T} − ${u} = ?`,a:T-u,k:'t'+T+'/'+u,l:tt('Calcul malin'),calc:[`${T} − ${u} = `,T-u,''],why:tt('Recule de {u} depuis {T} : tu arrives à {r}. Vérifie : {r} + {u} = {T}.',{u,T,r:T-u})}},
 metre:()=>{const kind=pick(['unite','unite','conv','ref']),U=[tt('centimètres'),tt('mètres')];
  // CON-141: four lengths to choose from (« 15 cm », « 15 m », …) instead of the two units
  if(kind==='unite'){const o=pick(METRE_OBJ()),txt=tt('Combien mesure {o}, à peu près ?',{o:o[1]}),ok=o[3]+' '+(o[2]?'m':'cm');
   return{html:pbq(txt)+`<div class="bignum emo">${o[0]}</div>`,say:txt,choices:shuffle([ok,...o[4].split('|')]),a:ok,k:'u'+o[0],l:tt('Mètres et centimètres'),calc:['',ok,''],
    why:o[2]?tt('C’est grand : on mesure en mètres. Un mètre, c’est à peu près un grand pas.'):tt('C’est petit : on mesure en centimètres. Un centimètre, c’est à peu près la largeur d’un ongle.')}}
  if(kind==='conv'){const back=Math.random()<.5,txt=back?tt('100 centimètres, c’est combien de mètres ?'):tt('1 mètre, c’est combien de centimètres ?');
   return{html:pbq(txt),say:txt,a:back?1:100,k:'c'+back,l:tt('Mètres et centimètres'),calc:back?['100 cm = ',1,' m']:['1 m = ',100,' cm'],why:tt('Dans 1 mètre, il y a 100 centimètres : 1 m = 100 cm.')}}
  const cm=Math.random()<.5,R=[tt('la largeur d’un ongle'),tt('un grand pas'),tt('un crayon'),tt('une maison')],ans=R[cm?0:1],txt=cm?tt('Qu’est-ce qui mesure à peu près 1 centimètre ?'):tt('Qu’est-ce qui mesure à peu près 1 mètre ?');
  return{html:pbq(txt),say:txt,choices:shuffle(R),a:ans,k:'r'+cm,l:tt('Mètres et centimètres'),calc:['',ans,''],why:cm?tt('Un centimètre, c’est tout petit : à peu près la largeur d’un ongle.'):tt('Un mètre, c’est à peu près un grand pas d’adulte, ou la hauteur d’une table et demie.')}},
 // MM5-01 (ChatGPT, lot 5): each purse wears a sign (heart, square, triangle, star), the same one on its answer: the colour is
 // no longer the only link between them
 // CON-141: four purses (red, blue, green, yellow), one richest; half the time the purse with the most coins is not the richest
 bourses:(m)=>{const D=UIL==='zh'?(m>20?[20,10,5,1]:[10,5,1]):(m>20?[20,10,5,2,1]:[10,5,2,1]),make=()=>{const k=rnd(2,5),c=Array.from({length:k},()=>pick(D));return c.sort((a,b)=>b-a)},sum=c=>c.reduce((x,y)=>x+y,0);
  const trap=Math.random()<.5;let P,S,best;do{P=[make(),make(),make(),make()];S=P.map(sum);best=S.indexOf(Math.max(...S))}
   while(new Set(S).size<4||S.some(v=>v>m)||(trap&&P.some((c,j)=>j!==best&&c.length>P[best].length)===false));
  const ch=[tt('le rouge|porte-monnaie'),tt('le bleu|porte-monnaie'),tt('le vert|porte-monnaie'),tt('le jaune|porte-monnaie')],ans=ch[best],txt=tt('Quel porte-monnaie contient le plus d’argent ?'),
   CL=['red','blue','green','yellow'],pm=(c,cl)=>`<div class="pm ${cl}">${pmSign(cl)}${c.map(v=>`<span class="${v>=5?'bill b'+v:'coin c'+v}">${money(v)}</span>`).join('')}</div>`;
  return{html:pbq(txt)+`<div class="purses">${P.map((c,j)=>pm(c,CL[j])).join('')}</div>`,say:txt,choices:ch,ci:Object.fromEntries(ch.map((c,j)=>[c,pmSign(CL[j])])),a:ans,k:'b'+P.map(c=>c.join('.')).join('/'),l:tt('Comparer des porte-monnaie'),calc:['',ans,''],
   why:tt('Le plus riche est {p} : {a} = {s}. Compte la valeur, pas le nombre de pièces.',{p:ans,a:P[best].map(money).join(' + '),s:money(S[best])})}},
 // m 3 (backlog CON-68): she places the small hand herself on a whole hour, the big hand stays on 12 (drawClock)
 horloge:(m,lo=0)=>{if(m>=3&&Math.random()<(lo>=2?.6:.4)){const h=rnd(1,12),txt=(h===1?tt('Place la petite aiguille pour qu’il soit 1 heure.'):tt('Place la petite aiguille pour qu’il soit {h} heures.',{h}));
   return{setclock:{from:pick([1,2,3,4,5,6,7,8,9,10,11].filter(x=>x!==h&&Math.abs(x-h)!==1))},html:pbq(txt),say:txt,a:h,k:'s'+h,l:tt('Place la petite aiguille'),calc:[tt('La petite aiguille montre le|horloge')+' ',h,''],
    why:pileWhy(h)}}
  const f=m>=2&&(lo>=1||Math.random()<.5)?2:1;
  if(f===1){const h=rnd(1,12),ids=[hm(h,0),hm(h%12+1,0),hm(h===1?12:h-1,0),h===12?hm(6,0):hm(12,h*5)],pics={},sp=[[h,0],[h%12+1,0],[h===1?12:h-1,0],h===12?[6,0]:[12,h*5]];
   ids.forEach((x,j)=>pics[x]=clockSVG(...sp[j]));const txt=(h===1?tt('Quelle horloge montre 1 heure ?'):tt('Quelle horloge montre {h} heures ?',{h}));
   return{html:pbq(txt),say:txt,choices:shuffle([...new Set(ids)]),pics,a:ids[0],k:'h'+h,l:tt('Les heures pile'),calc:['',ids[0],''],
    why:pileWhy(h)}}
  const M=MOMENTS(),x=pick(M),txt=x[1]+' '+tt('Quelle heure est-il ?');
  return{html:pbq(txt),say:txt,choices:fourOf(x[2],M.map(y=>y[2])),a:x[2],k:'j'+x[0],l:tt('Les moments de la journée'),calc:['',x[2],''],
   why:tt('Le matin, on se lève et on va à l’école ; à midi, on déjeune ; l’après-midi, on goûte ; le soir, on se couche ; la nuit, on dort.')}},
 quadrillage:()=>{let pts,bad=null,bad2=null;const mirror=P=>P.map(([x,y])=>[4-x,y]);
  while(!bad||!bad2){bad=bad2=null;do{pts=[[rnd(0,2),rnd(0,2)]];for(let j=0;j<rnd(3,4);j++){const [x,y]=pts[pts.length-1],d=pick([[1,0],[0,1],[-1,0],[0,-1],[1,1],[2,0],[0,2]]);pts.push([x+d[0],y+d[1]])}}
   while(pts.some(([x,y])=>x<0||y<0||x>4||y>4)||new Set(pts.map(String)).size<pts.length||segSet(pts)===segSet(mirror(pts)));
   // the two wrong copies: one point moved by one square, still on the grid, and they must look different from the model, its mirror and each other
   for(let t=0;t<40&&!bad2;t++){const j=rnd(1,pts.length-1),dx=pick([1,-1]),b=pts.map((p,i)=>i===j?[p[0]+dx,p[1]]:p);
    if(!b.some(([x])=>x<0||x>4)&&new Set(b.map(String)).size===b.length&&segSet(b)!==segSet(pts)&&segSet(b)!==segSet(mirror(pts))){if(!bad)bad=b;else if(segSet(b)!==segSet(bad))bad2=b}}}
  const mir=mirror(pts),ids=['1','2','3','4'],figs=shuffle([pts,bad,bad2,mir]),pics={};
  ids.forEach((id,i)=>pics[id]=`<span class="cpy"><b>${id}</b>${gridFig(figs[i],5,'sm')}</span>`);const ans=ids[figs.indexOf(pts)],txt=tt('Quelle copie est exactement comme le modèle ?');
  return{html:pbq(txt)+gridFig(pts),say:txt,choices:ids,pics,row:1,a:ans,k:'q'+pts.join('|'),l:tt('Reproduire sur quadrillage'),calc:['',ans,''],
   why:tt('Compte les points, un trait après l’autre : à droite ou à gauche, en haut ou en bas, combien de carreaux. Une seule copie fait exactement le même chemin.')}},
 // CON-195: the line is drawn with the finger (63-points-alignes.js); until the new sentence is recorded, the former one is said
 alignes:()=>{const T=tracePts(),full=tt('Trois points sont alignés. Trace la droite avec ton doigt.'),txt=voxHas(sayable(full),UI_VOICE)?full:tt('Quels trois points sont alignés ?'),ans=tt('la droite qui passe par trois points');
  return{trace:T,html:pbq(txt),say:txt,a:ans,k:'a'+T.pts.join('|'),l:tt('Trace la droite avec ton doigt'),calc:['',ans,''],why:tt('Pose ta règle sur deux points : si le troisième touche aussi la règle, les trois points sont alignés.')}}});
// A band cut in n equal parts, k coloured (fractions).
// CON-31: the same part of a whole as a cake cut in n equal slices, k of them coloured
// ART-57 (Glums 1/1/2027, « comme proposé »): thick outline, round corners, shade and shine like the rest of the app; the clip
// names carry a number of their own, two drawings of the same fraction can stand on one page
let fracN=0;const FRAC_ON=['#FFC53D','#E59A00'],FRAC_OFF=['#FFFDF7','#EBE2F7'];
function pieSVG(n,k){const Q=(r,j)=>{const a=j*2*Math.PI/n-Math.PI/2;return (100+r*Math.cos(a)).toFixed(1)+' '+(100+r*Math.sin(a)).toFixed(1)},id='frc'+fracN++,S=j=>`M100 100L${Q(140,j)}A140 140 0 0 1 ${Q(140,j+1)}Z`,all=f=>Array.from({length:n},(_,j)=>f(j,j<k?FRAC_ON:FRAC_OFF)).join('');
 return `<svg class="shape" viewBox="0 0 200 200" role="img" aria-label="${tt('un rond en {n} parts',{n})}"><defs><clipPath id="${id}"><circle cx="100" cy="100" r="84"/></clipPath><clipPath id="${id}i"><circle cx="95" cy="95" r="82"/></clipPath></defs><g clip-path="url(#${id})">${all((j,c)=>`<path d="${S(j)}" fill="${c[1]}"/>`)}<g clip-path="url(#${id}i)">${all((j,c)=>`<path d="${S(j)}" fill="${c[0]}"/>`)}</g></g>${all(j=>`<path d="M100 100L${Q(84,j)}" stroke="${PLUM}" stroke-width="4" stroke-linecap="round"/>`)}<circle cx="100" cy="100" r="84" fill="none" stroke="${PLUM}" stroke-width="4.5"/><path d="M31 78A74 74 0 0 1 52 43" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`}
function fracSVG(n,k){const w=300/n,id='frc'+fracN++,P=f=>Array.from({length:n},(_,j)=>f(10+j*w,j<k?FRAC_ON:FRAC_OFF,j)).join('');
 return `<svg class="shape wide" viewBox="0 0 320 96" role="img" aria-label="${tt('une bande en {n} parts',{n})}"><defs><clipPath id="${id}"><rect x="10" y="12" width="300" height="72" rx="16"/></clipPath></defs><g clip-path="url(#${id})">${P((x,c)=>`<rect x="${x}" y="12" width="${w+.5}" height="72" fill="${c[1]}"/><rect x="${x}" y="12" width="${w-7}" height="63" fill="${c[0]}"/>`)}${P((x,c,j)=>j?`<path d="M${x} 12V84" stroke="${PLUM}" stroke-width="4"/>`:'')}</g><rect x="10" y="12" width="300" height="72" rx="16" fill="none" stroke="${PLUM}" stroke-width="4.5"/><path d="M19 36V31Q19 21 30 21H46" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`}
// A rectangle with its sides written in cm (perimeter).
function rectSVG(a,b){const k=Math.min(220/a,130/b),W=Math.max(50,a*k),H=Math.max(40,b*k);return `<svg class="shape wide" viewBox="0 0 300 200" role="img" aria-label="${tt('un rectangle de {a} cm sur {b} cm',{a,b})}"><rect x="${150-W/2}" y="${100-H/2}" width="${W}" height="${H}" fill="none" stroke="currentColor" stroke-width="4"/><text x="150" y="${100-H/2-8}" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor" font-family="sans-serif">${a} cm</text><text x="${150+W/2+8}" y="106" font-size="20" font-weight="700" fill="currentColor" font-family="sans-serif">${b} cm</text></svg>`}
// A clock face: small hand for the hours, big hand for the minutes.
// ART-54: the purple clock (Glums, 1 January). A short wide hand, a long thin one: told apart without their colour
function clockSVG(h,m){const pt=(a,r)=>[100+r*Math.sin(a*Math.PI/180),100-r*Math.cos(a*Math.PI/180)].map(x=>x.toFixed(1)),
  hand=(a,l,w,c,t)=>`<path transform="rotate(${a} 100 100)" d="M${100-w} 110V${100-l+t}L100 ${100-l}L${100+w} ${100-l+t}V110Z" fill="${c}" stroke="${PLUM}" stroke-width="3" stroke-linejoin="round"/>`;
 return `<svg class="shape clock" viewBox="0 0 200 200" role="img" aria-label="${tt('une horloge')}"><circle cx="100" cy="100" r="95" fill="#7654C6"/><circle cx="97" cy="97" r="91" fill="#9B7BEA"/><circle cx="100" cy="100" r="95" fill="none" stroke="${PLUM}" stroke-width="4"/><path d="M${pt(-72,87.5)}A87.5 87.5 0 0 1 ${pt(-28,87.5)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="79" fill="#FFFDF7" stroke="${PLUM}" stroke-width="3"/>
  ${Array.from({length:12},(_,j)=>{const p=pt((j+1)*30,64);return `<text x="${p[0]}" y="${(+p[1]+7.5).toFixed(1)}" text-anchor="middle" font-size="${j%3===2?24:21}" font-weight="600" fill="${PLUM}">${j+1}</text>`}).join('')}
  ${hand(m*6,50,3.8,'#3B7DE8',9)}${hand((h%12)*30+m/2,33,7.5,'#F0525A',11)}<circle cx="100" cy="100" r="8" fill="#FFC233" stroke="${PLUM}" stroke-width="3"/></svg>`}
function numberLine(m,a){return `<div class="nline" aria-hidden="true">${Array.from({length:m+1},(_,j)=>`<span class="tk${j===a?' here':''}"><i></i>${j}</span>`).join('')}</div>`}
function shapeSVG(kd){const r=rnd(-35,35),c='currentColor';let el;
 if(kd==='cercle'){const R=rnd(45,80);el=`<circle cx="100" cy="100" r="${R}"/>`}
 else if(kd==='carré'){const a=rnd(80,130),rot=Math.random()<.3?45:r;el=`<rect x="${100-a/2}" y="${100-a/2}" width="${a}" height="${a}" transform="rotate(${rot} 100 100)"/>`}
 else if(kd==='rectangle'){const w=rnd(130,170),h=Math.round(w/(1.6+Math.random()));el=`<rect x="${100-w/2}" y="${100-h/2}" width="${w}" height="${h}" transform="rotate(${r} 100 100)"/>`}
 else if(kd==='pentagone'||kd==='hexagone'){const n=kd==='pentagone'?5:6,R=rnd(60,80),o=Math.random()*Math.PI;el=`<polygon points="${Array.from({length:n},(_,j)=>[100+R*Math.cos(o+j*2*Math.PI/n),100+R*Math.sin(o+j*2*Math.PI/n)].map(Math.round).join(',')).join(' ')}"/>`}
 else{const T=pick([[[40,160],[160,160],[100,45]],[[40,160],[160,160],[40,50]],[[30,150],[170,160],[120,40]],[[90,30],[120,170],[70,160]]]);el=`<polygon points="${T.map(q=>q.join(',')).join(' ')}" transform="rotate(${r} 100 100)"/>`}
 return `<svg class="shape" viewBox="0 0 200 200" role="img" aria-label="${tt('une forme')}"><g fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round">${el}</g></svg>`}
// CON-40: 元角分 (yuán jiǎo fēn), the Chinese money of 一年级下册 (yī niánjí xià cè): 1 yuan = 10 jiao, 1 jiao = 10 fen.
// Mandarin only (MSTEPS_PAYS.zh.yuanjiao): without GEN.yuanjiao the theme is left out of the French and English lists.
// m 1 yuans <-> jiaos, m 2 yuans and jiaos into jiaos, jiaos into fens, m 3 adding two prices in jiaos (up to 1 yuan).
if(UIL==='zh')GEN.yuanjiao=(m=1)=>{const r=Math.random(),k=m>=3&&r<.4?'s':m>=2&&r<.55?'yj':m>=2&&r<.75?'f':r<.5?'y':'j';
 if(k==='s'){const a=rnd(1,8),b=rnd(1,9-a+1),c=a+b,t=tt('Un crayon coûte {a} jiǎos et une gomme {b} jiǎos. Combien de jiǎos en tout ?',{a,b});
  return{html:pbq(t),q:t,a:c,k:'s'+a+'+'+b,l:tt('Ajoute les deux prix'),calc:[`${a} + ${b} = `,c,tt(' jiǎos|calcul')],why:c===10?tt('{a} + {b} = 10 jiǎos, et 10 jiǎos font 1 yuan.',{a,b}):tt('{a} jiǎos et {b} jiǎos font {c} jiǎos.',{a,b,c})}}
 if(k==='yj'){const y=rnd(1,9),j=rnd(1,9),a=10*y+j;return{q:tt('{y} yuans {j} jiǎos = ? jiǎos',{y,j}),a,k:'yj'+a,l:tt('1 yuan = 10 jiǎos'),calc:[tt('{y} yuans {j} jiǎos = |calcul',{y,j}),a,tt(' jiǎos|calcul')],why:tt('{y} yuans font {x} jiǎos, plus {j} jiǎos : {a} jiǎos.',{y,x:10*y,j,a})}}
 if(k==='f'){const j=rnd(1,9);return{q:tt('{j} jiǎos = ? fēns',{j}),a:10*j,k:'f'+j,l:tt('1 jiǎo = 10 fēns'),calc:[tt('{j} jiǎos = |calcul',{j}),10*j,tt(' fēns|calcul')],why:tt('1 jiǎo, c’est 10 fēns, donc {j} jiǎos font {a} fēns.',{j,a:10*j})}}
 const y=rnd(1,9);return k==='y'?{q:tt('{y} yuans = ? jiǎos',{y}),a:10*y,k:'y'+y,l:tt('1 yuan = 10 jiǎos'),calc:[tt('{y} yuans = |calcul',{y}),10*y,tt(' jiǎos|calcul')],why:tt('1 yuan, c’est 10 jiǎos, donc {y} yuans font {a} jiǎos.',{y,a:10*y})}
  :{q:tt('{j} jiǎos = ? yuans',{j:10*y}),a:y,k:'j'+y,l:tt('10 jiǎos = 1 yuan'),calc:[tt('{j} jiǎos = |calcul',{j:10*y}),y,tt(' yuans|calcul')],why:tt('10 jiǎos font 1 yuan, donc {j} jiǎos font {y} yuans.',{j:10*y,y})}};
// CON-70 (Glums 22/12): « Le nombre mystère ». A grid of numbers in rows of ten (the CP's table of numbers) and clues
// that come one after the other; she crosses out the numbers a clue rules out (a tap, or a finger slid along a row),
// and the last clue leaves only one. Clues of the CP programme only: bigger / smaller than, between, the units digit
// and the tens digit, and from 59 the two digits compared. French only for now (MSTEPS_PAYS.fr): the clues are read
// by the recorded voice, every possible clue is listed by GEN.mystere.texts() for tools/voix.mjs.
const MYS={
 gt:[(x,n)=>x>n,n=>tt('Je suis plus grand que {n}.',{n}),(t,n)=>tt('{t} est plus grand que {n}',{t,n})],
 lt:[(x,n)=>x<n,n=>tt('Je suis plus petit que {n}.',{n}),(t,n)=>tt('{t} est plus petit que {n}',{t,n})],
 bt:[(x,a,b)=>x>a&&x<b,(a,b)=>tt('Je suis entre {a} et {b}.',{a,b}),(t,a,b)=>tt('{t} est entre {a} et {b}',{t,a,b})],
 u:[(x,u)=>x%10===u,u=>tt('Mon chiffre des unités est {u}.',{u}),(t,u)=>tt('son chiffre des unités est {u}',{u})],
 d:[(x,d)=>x>=10&&Math.floor(x/10)===d,d=>tt('Mon chiffre des dizaines est {d}.',{d}),(t,d)=>tt('son chiffre des dizaines est {d}',{d})],
 same:[x=>x>=10&&x%11===0,()=>tt('Mes deux chiffres sont pareils.'),()=>tt('ses deux chiffres sont pareils')],
 dgu:[x=>x>=10&&Math.floor(x/10)>x%10,()=>tt('Mon chiffre des dizaines est plus grand que mon chiffre des unités.'),t=>tt('{d} est plus grand que {u}',{d:Math.floor(t/10),u:t%10})],
 dlu:[x=>x>=10&&Math.floor(x/10)<x%10,()=>tt('Mon chiffre des dizaines est plus petit que mon chiffre des unités.'),t=>tt('{d} est plus petit que {u}',{d:Math.floor(t/10),u:t%10})]};
const mysOk=(c,x)=>MYS[c[0]][0](x,...c.slice(1)),mysTxt=c=>MYS[c[0]][1](...c.slice(1));
// m = biggest number (30, 59, 100): a window of 3 or 4 rows of ten; 2 to 4 clues, each one rules out some numbers
if(UIL==='fr')GEN.mystere=(m=30,lo=0)=>{const rows=m>=100?4:3,top=m>=100?99:m===30?29:m;
 for(let tries=0;tries<400;tries++){
  const t=rnd(Math.max(1,lo>0?lo+1:1),top),r0=Math.max(0,Math.min(Math.floor(t/10)-rnd(0,rows-1),Math.floor(top/10)-rows+1)),W=Array.from({length:rows*10},(_,j)=>r0*10+j).filter(x=>x<=top);
  const d=Math.floor(t/10),u=t%10,P=[],f5=x=>5*Math.floor(x/5),c5=x=>5*Math.ceil(x/5);
  // bigger / smaller than a round number (a multiple of 5), between two tens or two multiples of 5
  if(t-1>=W[0]+5){const n=f5(rnd(W[0]+5,t-1));if(n>W[0])P.push(['gt',n])}
  if(t+1<=W[W.length-1]-4){const n=c5(rnd(t+1,W[W.length-1]-4));if(n<=W[W.length-1])P.push(['lt',n])}
  if(u)P.push(['bt',10*d,10*d+10]);else if(t>=5)P.push(['bt',t-5,t+5]);
  if(t%5){const a=Math.max(0,f5(t)-5*rnd(0,1));P.push(['bt',a,a+10])}
  P.push(['u',u]);if(t>=10)P.push(['d',d]);
  if(m>=59&&t>=10){if(d===u)P.push(['same']);else P.push([d>u?'dgu':'dlu'])}
  // range clues first, then the digits, in a shuffled order inside each group
  const order=[...shuffle(P.filter(c=>/gt|lt|bt/.test(c[0]))).slice(0,2),...shuffle(P.filter(c=>!/gt|lt|bt/.test(c[0])))];
  let cand=W.slice();const C=[];
  for(const c of order){const nx=cand.filter(x=>mysOk(c,x));if(nx.length<cand.length&&nx.length>=1){C.push(c);cand=nx;if(cand.length===1)break}}
  if(cand.length!==1||C.length<2||C.length>4)continue;
  if(W.filter(x=>mysOk(C[0],x)).length===1)continue;
  const why=tt('Seul {t} va avec tous les indices.',{t}); // each card says it for its own clue (Y.end)
  return{mystery:{grid:W,clues:C.map(mysTxt),raw:C},say:tt('Trouve le nombre mystère. Barre les nombres qui ne vont pas.'),a:t,k:'y'+t+':'+C.map(c=>c.join('.')).join('/'),
   l:tt('Le nombre mystère'),calc:['',t,''],why}}
 return GEN.mystere(30,0)};
// every sentence the voice may say in this theme (tools/voix.mjs)
if(GEN.mystere)GEN.mystere.texts=()=>{const o=[tt('Trouve le nombre mystère. Barre les nombres qui ne vont pas.'),tt('Indice suivant'),mysTxt(['same']),mysTxt(['dgu']),mysTxt(['dlu'])];
 for(let n=5;n<=95;n+=5)o.push(mysTxt(['gt',n]),mysTxt(['lt',n]));for(let k=0;k<=9;k++)o.push(mysTxt(['u',k]),mysTxt(['d',k]));
 for(let a=0;a<=95;a+=5)o.push(mysTxt(['bt',a,a+10]));return [...new Set(o)]};
const MICON={saut35:'🦘',fracq:'🍕',unites:'📏',duree:'⏳',pair:'⚖️',lettres:'🔤',graduations:'🌡️',mystere:'🕵️',collection:'🧺',motifs:'🔁',encadrer:'↔️',mental:'🧠',metre:'🧵',bourses:'👛',horloge:'🕐',quadrillage:'🔲',alignes:'📍',ordinal:'🥇',reperage:'🧭',solides:'🧊',paquets:'📦',donnees:'📊',probleme2:'🧮',addpose:'✏️',cents:'🪙',fraction:'🍕',longueur:'📏',masse:'⚖️',partage:'🍬',multpose:'✖️',division:'➗',perimetre:'📐',dizsup:'🔟',saut10:'🐸',mult:'✖️',heure:'⏳',moitie:'🍰',centaines:'💯',soustrou:'⬜',droite:'📏',saut:'🦘',rendu:'🧾',formes:'🔷',add:'➕',sub:'➖',comp:'🔟',count:'🍎',compare:'⚖️',next:'⏩',prev:'⏪',double:'✌️',trou:'🔳',dizaines:'🧱',monnaie:'💶',yuanjiao:'💴',probleme:'🚌'};

const mKey=t=>'devoirs.m.'+t, MMISS='devoirs.mmiss';
// a theme with no steps in this language (MSTEPS_PAYS only, e.g. the English Year 2 of CON-30) does not show there
function exList(){return((C.maths||{}).exercises||[]).filter(e=>GEN[e.type]&&MSTEPS[e.type]).map(e=>UIL==='fr'?e:{...e,title:tc(e.title)})}
// A question is kept as a small recipe {t: theme, m: biggest number, s: seed} and rebuilt the same way from it,
// so the list of the day and the mistakes to see again stay light in the synced data.
function seeded(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
// Spaced review (backlog CON-08, 2026-12-21): a mastered theme gets at most one question per Test (above), and with its
// lower weight it can vanish for weeks. So once it has rested long enough, the Test brings it back for one question,
// the one that rested longest first. The rest grows with the days it was practised (statOf(key).hist, one entry per
// day): 3 days while it has fewer than 4 days of practice, 7 days under 8, then 14 days. Answering it resets the rest.
function recallDue(ex,L){const due=[];
 ex.forEach(e=>{if(!mastered(e.type,L))return;const h=statOf(mKey(e.type)).hist||[];if(!h.length)return;
  const rest=Math.round((new Date(today()+'T12:00')-new Date(h[h.length-1].id+'T12:00'))/864e5),gap=h.length<4?3:h.length<8?7:14;
  if(rest>=gap)due.push({e,over:rest-gap})});
 due.sort((a,b)=>b.over-a.over);return due.length?due[0].e:null}
const spec=(e,L=cL('maths',level('maths')))=>({t:e.type,m:maxAt(e.type,L),lo:stepFloor(e.type,stepAt(e.type,L),L),s:Math.floor(Math.random()*1e9)});

// SON-26: the instruction of a sum is written (« Le nombre juste après »), a child who cannot read yet has to hear it. One
// short sentence per theme, the same whatever the numbers (the numbers are on the screen); a number written in words is
// said whole. Said the first time that sentence comes, then from the 🔊 button. Nothing when it has no recorded clip.
const MATH_HEAR={count:()=>tt('Combien y en a-t-il ?'),next:()=>tt('Quel nombre vient juste après ?'),prev:()=>tt('Quel nombre vient juste avant ?'),
 add:()=>tt('Combien ça fait en tout ?'),mental:()=>tt('Combien ça fait ?'),sub:()=>tt('Combien reste-t-il ?'),compare:()=>tt('Plus petit, plus grand ou pareil ?'),
 double:()=>tt('Quel est le double ?'),moitie:()=>tt('Quelle est la moitié ?'),trou:()=>tt('Quel nombre manque ?'),soustrou:()=>tt('Quel nombre manque ?'),
 saut:()=>tt('Compte de 2 en 2. Quel nombre manque ?'),saut10:()=>tt('Compte de 10 en 10. Quel nombre manque ?'),
 monnaie:q=>q.money&&q.money.rule?payAsk(q.money.rule):tt('Touche les pièces et les billets pour faire cette somme.'),droite:()=>tt('Pars du premier nombre et recule. Où arrives-tu ?'),
 cents:q=>q.unit==='p'||/^s/.test(q.k)?q.l:'',
 dizaines:q=>/^t/.test(q.k)?q.q.replace(/\s*[=＝].*$/,'')+(UIL==='zh'?'。':'.'):q.l,comp:q=>q.l,dizsup:q=>q.l,heure:q=>q.l,formes:q=>q.l,addpose:q=>q.l};
const mathHear=q=>{if(q.say)return'';const t=MATH_HEAR[q.type]?MATH_HEAR[q.type](q):'';return t&&voxHas(sayable(t),UI_VOICE)?t:''};
// the choices written in words (the names of the shapes, « à gauche de la table ») have a loudspeaker each
const chWord=(q,c)=>!q.pics&&/\p{L}{3}/u.test(c),hearCh=(q,c)=>chWord(q,c)&&voxHas(sayable(c),UI_VOICE);
// every sentence and word above, for tools/voix.mjs: the steps of the CP only (level 23 and below)
function mathHearAll(){const S=new Set();for(const t of Object.keys(MATH_HEAR))for(const [l,m] of MSTEPS[t]||[]){if(l>23||!GEN[t])continue;
 for(let s=0,calm=0,n=0;calm<1500;s++,calm=S.size>n?0:calm+1,n=S.size){const q=make({t,m,s});if(!q||q.say)continue;const h=MATH_HEAR[t](q);if(h)S.add(h);(q.choices||[]).forEach(c=>{if(chWord(q,c)&&(UIL==='fr'||/^\p{L}/u.test(c)))S.add(String(c))})}}
 // CON-163: the answers in words of the questions already said (« sous la table », « le cube ») have their loudspeaker too.
 // In French only: the other languages have no clip for them, so no loudspeaker (hearCh), and nothing is asked to be recorded
 if(UIL==='fr')for(const t in MSTEPS)for(const [l,m] of MSTEPS[t]){if(l>23||!GEN[t])continue;for(let s=0;s<400;s++){const q=make({t,m,s});if(q&&q.say)(q.choices||[]).forEach(c=>{if(chWord(q,c))S.add(String(c))})}}
 return[...S]}
function make(sp){if(!GEN[sp.t])return null;const real=Math.random;Math.random=seeded('q'+sp.s);let q;
 try{q=GEN[sp.t](sp.m,Math.min(sp.lo||0,sp.m-1))}finally{Math.random=real}
 const e=exList().find(x=>x.type===sp.t);q.type=sp.t;q.spec={t:sp.t,m:sp.m,s:sp.s};if(sp.lo)q.spec.lo=sp.lo;q.cat=e?e.title:'';q.icon=MICON[sp.t]||'➕';if(sp.r)q.recycled=sp.r;if(sp.rappel)q.rappel=1;return q}
const recycledSpecs=(filter,n)=>missDue(MMISS,filter,n).map(x=>Object.assign({},x.spec,{r:x.id}));

/* The maths Test: 15 questions shared out by testMix (JEU-141): some missed in earlier tests (from the next day), some on what
   this monster brings (a new theme, or a new step of a theme), the others one per theme she has already beaten, asked at the
   step she reached before this monster. A new list each time. */
const TEST_N=15;
function buildTest(L,mon=L){const ex=exList().filter(e=>firstLevel(e.type)<=L);if(!ex.length)return[];const mix=testMix();
 const sp=recycledSpecs(x=>ex.some(e=>e.type===x.spec.t),mix.miss).map(x=>Object.assign(x,{m:Math.min(x.m,maxAt(x.t,L))},x.lo>=Math.min(x.m,maxAt(x.t,L))?{lo:0}:{}));
 const used=new Set(sp.map(x=>x.t)),nw=newLv('maths',mon),steps=e=>MSTEPS[e.type]||[[0,10]];
 // the grand boss: one question a theme, the themes taken all along the year, more often those she gets wrong
 if(!nw.length){const w=e=>{const s=statOf(mKey(e.type));return s.t<5?2.5:1+4*(1-rate(s.last))};
  yearPicks(ex.filter(e=>!used.has(e.type)),TEST_N-sp.length,e=>firstLevel(e.type),a=>{let x=Math.random()*a.reduce((t,e)=>t+w(e),0);return a.find(e=>(x-=w(e))<=0)||a[a.length-1]}).forEach(e=>{sp.push(spec(e));used.add(e.type)})}
 // what this monster brings: the new part of each of its themes, in turn
 const news=shuffle(ex.filter(e=>steps(e).some(([l])=>nw.includes(l))));
 for(let j=0;news.length&&j<mix.fresh&&sp.length<TEST_N;j++){const e=news[j%news.length],k=stepAt(e.type,L);sp.push(Object.assign(spec(e),{lo:k?steps(e)[k-1][1]:0}));used.add(e.type)}
 // what she has beaten: her good themes a little more often (the missed questions above and the naps work on the others)
 const old=nw.length?Math.min(...nw)-1:L,beaten=ex.filter(e=>firstLevel(e.type)<=old),known=beaten.length?beaten:ex,sure=e=>beaten.length?spec(e,old):spec(e);
 const w=e=>{const s=statOf(mKey(e.type));return s.t<5?1.3:.4+rate(s.last)},capped=new Set(ex.filter(e=>mastered(e.type,L)).map(e=>e.type));
 {const r=recallDue(known,L);if(r&&!used.has(r.type)&&sp.length<TEST_N){sp.push(Object.assign(sure(r),{rappel:1}));used.add(r.type)}}
 const left=()=>known.filter(e=>!(capped.has(e.type)&&used.has(e.type)));let pool=left(),guard=0;
 while(sp.length<TEST_N&&guard++<200){if(!pool.length)pool=left();if(!pool.length)break;let x=Math.random()*pool.reduce((a,e)=>a+w(e),0),j=0;
  for(;j<pool.length-1;j++){x-=w(pool[j]);if(x<=0)break}if(capped.has(pool[j].type)&&used.has(pool[j].type)){pool.splice(j,1);continue}sp.push(sure(pool[j]));used.add(pool[j].type);pool.splice(j,1)}
 // a question drawn twice is replaced by another one she knows; when these run out (first levels), by any open theme
 let tries=0;const more=()=>{const l=tries++<200?left():ex,e=l.length?pick(l):pick(ex);return make(l===ex?spec(e):sure(e))};
 return shuffle(uniqFill(shuffle(sp).map(make),TEST_N,more))}
const dailyKey=d=>'devoirs.daily.'+d;

// Maths exercise level of a theme: a step of MSTEPS (at least the step the Tests have reached).
function mStep(t){const st=MSTEPS[t]||[[0,10]],L=cL('maths',level('maths'));let fromTests=0;st.forEach(([l],j)=>{if(l<=L)fromTests=j});return exStep('maths',t,fromTests,exLast('maths',t))}
const mStepMax=(t,j)=>(MSTEPS[t]||[[0,10]])[j][1];
// 4.42 (Glums): only the themes her Tests have opened; the ones opened by the last victory say « Nouveau ! ».
function mathsThemes(){const L=cL('maths',level('maths')),nw=newLv('maths',level('maths'));return exercisePage('maths',exList().filter(e=>firstLevel(e.type)<=L).map(e=>{const j=mStep(e.type),n=exLast('maths',e.type)+1;return{id:e.id,icon:MICON[e.type]||'➕',title:e.title,j,n,m:exMastered('maths',e.type,n-1),v:exOwn('maths',e.type),nw:L>0&&nw.includes(firstLevel(e.type))}}),'#maths/exercice/')}
function mathsThemesOld(){header('Maths : exercice','#maths');const ex=exList();
 view().innerHTML=`<p class="sect">Choisis un thème</p><div class="list">${ex.map(e=>{const j=mStep(e.type),n=(MSTEPS[e.type]||[1]).length,lt=lvlText(e.type,mStepMax(e.type,j));
   return `<button class="item ex" data-id="${esc(e.id)}" title="${esc(lt||'')}"><span class="ic">${MICON[e.type]||'➕'}</span><span class="tx"><b>${esc(e.title)}</b><small>${n>1?`Niveau ${j+1} sur ${n}`:'Niveau unique'}</small></span></button>`}).join('')}</div>
  <p class="note">Avec 8 bonnes réponses sur 10, l'exercice passe au niveau suivant. Les exercices ne comptent pas dans le suivi.</p>`;
 view().querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>go('#maths/exercice/'+encodeURIComponent(b.dataset.id)))}
function mathsTestIntro(){header(tt('Maths : combat'),'#maths');const L=fightAt('maths'),C=cL('maths',L),nw=newLv('maths',L),open=C<L||isAgain('maths')?[]:exList().filter(e=>nw.includes(firstLevel(e.type)));
 testIntro('maths','',L,()=>runMaths({id:'test',title:'Test'},buildTest(C,L),true),open.length&&L>0?`<p class="heard">${tt('Nouveau dans ce niveau : {l}',{l:open.map(e=>esc(e.title)).join(UIL==='zh'?'、':', ')})}</p>`:'',
  r=>{const qs=runQs(r,make);if(!qs){runClear('maths');return mathsTestIntro()}runMaths({id:'test',title:'Test'},qs,true,r)})}
function maths(b,c){
 if(b==='test'||b==='jour')return mathsTestIntro();
 if(b!=='exercice')return catHome('maths');
 if(!c)return mathsThemes();
 let E=exList().find(x=>x.id===c);if(!E)return go('#maths/exercice');header(E.title,'#maths/exercice');
 const N=(C.maths||{}).count||10,qs=[],seen=new Set();let guard=0;
 const step=mStep(E.type),m=mStepMax(E.type,step);E=Object.assign({},E,{step});
 while(qs.length<N&&guard++<500){const q=make({t:E.type,m,lo:stepFloor(E.type,step,cL('maths',level('maths'))),s:Math.floor(Math.random()*1e9)});if(seen.has(q.k))continue;seen.add(q.k);qs.push(q)}
 // CON-197: few different sums (the first doubles, the first coins): completed with the next steps of the same theme
 const end=exLast('maths',E.type);let n=0;
 const all=exFill(qs,()=>{const j=Math.min(end,step+1+Math.floor(n++/60));return j>step?make({t:E.type,m:mStepMax(E.type,j),lo:0,s:Math.floor(Math.random()*1e9)}):null},q=>make({t:E.type,m,lo:0,s:Math.floor(Math.random()*1e9)}));
 whyCard('maths',E.type,E.title,()=>runMaths(E,all,false))}

// test: the answers count (results, levels, mistakes to see again); otherwise it is practice.
function runMaths(E,qs,test,run){if(test&&!run){qs=softCut(qs);battleFit(qs.length)}
 let i=0,typed='',ok=0,locked=false,lockAt=0,unwire=null,secs=0;const res=[],day=today(),heardT=new Set();leave=()=>{if(unwire)unwire()};tickStart();const G=guided(!test&&cdHelp('maths',E.type)); // JEU-89
 const R=test?runOpen(run,'maths','',qs.map(runSpec)):null;if(R&&run){i=run.i;ok=run.ok;secs=run.secs||0;[...run.res].forEach((c,j)=>res[j]=c==='1')}
 const why=test?null:whyGoal('maths',E.type);const dots=()=>`${trialAt(i)}<div class="dots${why?" why w-"+why.k:""}">${qs.map((_,j)=>`<span class="dot${j===i?' cur':''}${res[j]===true?' ok':res[j]===false?' no':''}"></span>`).join('')}${why?why.h:''}</div>`;
 const head=q=>`${dots()}${guideTop(G)}${q.cat&&test?`<div class="qcat">${q.icon} ${esc(q.cat)}</div>`:''}${q.recycled?`<div class="again">🔁 ${tt('On revoit une erreur')}</div>`:''}`;
 const draw=()=>{if(unwire)unwire();unwire=null;typed='';locked=false;const q=qs[i];
  window.__mathQ=q;window.__mathAnswer=q.a;
  if(q.money)return drawMoney(q);
  if(q.setclock)return drawClock(q);
  if(q.mystery)return drawMystery(q);
  if(q.trace)return drawTrace(q);
  // CON-79: a sum set out in columns (q.col) is filled from the right, « les unités d'abord »: the first digit goes under
  // the units, the next one under the tens; Effacer takes back the last digit written
  const shown=()=>{if(!q.col)return $('ans').textContent=typed||(q.inAns?'':'\u00a0');$('ans').querySelectorAll('span').forEach((x,k)=>x.textContent=typed[2-k]||'')},
   value=()=>noZero(q.col?[...typed].reverse().join(''):typed);
  const kp=(q.cmp||q.choices)?null:keypad(d=>{if(locked||typed.length>=(q.col?3:5))return;typed+=d;shown()},()=>{if(locked)return;typed=typed.slice(0,-1);shown()},()=>answer(value()));
  const ob=!!q.obj&&!test&&objOpen(q.type||E.type),mh=mathHear(q),chs=!!q.choices&&q.choices.some(c=>hearCh(q,c))&&q.choices.every(c=>!chWord(q,c)||hearCh(q,c)),wrap=(c,b)=>chs?`<div class="gopt">${b}${hearCh(q,c)?`<button class="hear" data-say="${esc(c)}" aria-label="${tt('Écouter {x}',{x:esc(c)})}">🔊</button>`:''}</div>`:b;
  view().innerHTML=`${head(q)}${q.l?`<div class="ql">${esc(q.l)}</div>`:''}${q.html||`<div class="q" id="qq">${esc(q.q)}</div>`}${q.say||mh||ob?`<div class="row${ob?' obtn':''}">${q.say||mh?`<button class="btn" id="qsay">🔊 ${tt('Écouter')}</button>`:''}${ob?objBtn():''}</div>`:''}${ob?'<div id="obmat"></div>':''}
   ${q.choices?`<div class="choices${chs?' heard':''}${q.pics?' pics':''}${q.row?' c4':''}"${q.pics?` style="--pc:${q.choices.length===3?3:2}"`:''}>${q.choices.map(c=>wrap(c,`<button data-c="${esc(c)}"${q.pics?' class="pic"':/^\p{Extended_Pictographic}/u.test(c)?' class="emo"':''}>${q.pics&&q.pics[c]!=null?q.pics[c]:q.ci&&q.ci[c]?`<span class="chsg">${q.ci[c]}${esc(c)}</span>`:esc(c)}</button>`)).join('')}</div>`:q.cmp?`<div class="cmp">${['<','=','>'].map(s=>`<button data-c="${s}">${s}</button>`).join('')}</div>`:q.inAns?'':q.col?'<div class="pose posr" id="ans"><span></span><span></span><span></span></div>':'<div class="answer" id="ans">&nbsp;</div>'}
   <div class="fb" id="fb"></div>${kp?kp.html:''}`;
  view().classList.remove('obon');view().classList.toggle('obq',ob);if(ob)objWire(q);
  if(kp)unwire=kp.wire(view());else view().querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>answer(b.dataset.c));
  if(q.say){voxPre([q.say]);$('qsay').onclick=()=>speak(q.say,UI_VOICE,.8);setTimeout(()=>{if(!G.demo)speak(q.say,UI_VOICE,.8)},300)}
  else if(mh)hearIt(q,mh);
  view().querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>speak(b.dataset.say,UI_VOICE,.8));
  if(!G.demo)aloneStart(view().querySelector('.choices.heard'),UI_VOICE)};
 // SON-26: each instruction is read once per Test or exercise, as in Lecture; then the button reads it again (CON-175: each
 // time when the parent asks for it, hearAll)
 const hearIt=(q,t)=>{voxPre([t]);$('qsay').onclick=()=>speak(t,UI_VOICE,.8);if(heardT.has(t)&&!hearAll())return;heardT.add(t);setTimeout(()=>{if(qs[i]===q&&!locked)speak(t,UI_VOICE,.8)},300)};
 // Paying with coins: no running total on screen, she adds up in her head.
 const drawMoney=q=>{const sel=new Set(),mh=mathHear(q),pm=q.money.p;let told=false;
  view().innerHTML=`${head(q)}<div class="ql">${esc(q.l)}</div>${mh?`<div class="row"><button class="btn" id="qsay">🔊 ${tt('Écouter')}</button></div>`:''}<div class="target">${pm?q.money.target+'p':money(q.money.target)}</div>
   <div class="purse">${q.money.purse.map((v,j)=>`<button class="${pm?'pbtn':v>=5?'bill b'+v:'coin c'+v}" data-j="${j}" aria-pressed="false">${pm?coinP(v):money(v)}</button>`).join('')}</div>
   <div class="fb" id="fb"></div><div class="row"><button class="btn big ok" id="mok">✓ ${tt('Valider')}</button></div>`;
  const sum=()=>[...sel].reduce((a,j)=>a+q.money.purse[j],0);
  view().querySelectorAll('.purse button').forEach(b=>b.onclick=()=>{if(locked)return;const j=+b.dataset.j;sel.has(j)?sel.delete(j):sel.add(j);b.setAttribute('aria-pressed',sel.has(j))});
  $('mok').onclick=()=>{if(locked){if(tapLate(lockAt))next();return}if(!sel.size)return;
   const t=sum(),R=q.money.rule,got=[...sel].map(j=>q.money.purse[j]),kept=R==='moins'?got.length<=q.money.parts.length:R==='sans1'?!got.includes(1):true;
   // CON-193: the sum is right but not the condition: told once, without a mistake; the second time it is one
   if(t===q.money.target&&!kept&&!told){told=true;$('fb').innerHTML=`<div class="say paymsg">${R==='moins'?tt('Le compte est bon ! Maintenant, fais-le avec moins de pièces et de billets.'):tt('Le compte est bon ! Maintenant, fais-le sans pièce de {one}.',{one:money(1)})}</div>`;if(mh)speak(mh,UI_VOICE,.8);return}
   answer(kept||t!==q.money.target?t:got.sort((a,b)=>b-a).join(' + ')+' = '+t);
   // after a mistake, the purse shows one good way to pay, no longer what she had taken
   if(!kept||t!==q.money.target){const left=q.money.parts?[...q.money.parts]:[];view().querySelectorAll('.purse button').forEach((b,j)=>{const at=left.indexOf(q.money.purse[j]);b.setAttribute('aria-pressed',false);b.classList.toggle('sol',at>=0);b.classList.toggle('off',at<0);if(at>=0)left.splice(at,1)})}};if(mh)hearIt(q,mh)};
 // Placing the small hand (horloge m 3): a tap or a drag on the clock turns it to the nearest hour; the big hand stays on 12.
 // After a wrong answer the clock shows the right time.
 const drawClock=q=>{let cur=q.setclock.from;
  view().innerHTML=`${head(q)}<div class="ql">${esc(q.l)}</div>${q.html}<div class="row"><button class="btn" id="qsay">🔊 ${tt('Écouter')}</button></div>
   <div class="setclk" id="clk">${clockSVG(cur,0)}</div><div class="fb" id="fb"></div><div class="row"><button class="btn big ok" id="mok">✓ ${tt('Valider')}</button></div>`;
  const clk=$('clk');let down=false;
  const turn=e=>{if(locked)return;const r=clk.querySelector('svg').getBoundingClientRect(),a=Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY)*180/Math.PI;
   const h=(Math.round(((a+360)%360)/30)+11)%12+1;if(h!==cur){cur=h;clk.innerHTML=clockSVG(cur,0)}};
  clk.onpointerdown=e=>{down=true;try{clk.setPointerCapture(e.pointerId)}catch(x){}turn(e)};clk.onpointermove=e=>{if(down)turn(e)};clk.onpointerup=clk.onpointercancel=()=>{down=false};
  $('mok').onclick=()=>{if(locked){if(tapLate(lockAt))next();return}answer(cur);if(String(cur)!==String(q.a))clk.innerHTML=clockSVG(q.a,0)};
  voxPre([q.say]);$('qsay').onclick=()=>speak(q.say,UI_VOICE,.8);setTimeout(()=>{if(!G.demo)speak(q.say,UI_VOICE,.8)},300)};
 // CON-195: a line through the points, drawn with the finger
 const drawTrace=q=>{view().innerHTML=`${head(q)}<div class="ql">${esc(q.l)}</div>${q.html}<div class="row"><button class="btn" id="qsay">🔊 ${tt('Écouter')}</button></div>${traceHTML(q.trace)}<div class="fb" id="fb"></div>`;
  traceWire(q.trace,()=>!locked,(i,j)=>{const ok=q.trace.trip.includes(i)&&q.trace.trip.includes(j);answer(ok?q.a:tt('une droite qui passe par deux points'));traceShow(q.trace,ok?null:[i,j])});
  voxPre([q.say]);$('qsay').onclick=()=>speak(q.say,UI_VOICE,.8);setTimeout(()=>{if(!G.demo)speak(q.say,UI_VOICE,.8)},300)};
 // CON-70, the mystery number, its screen redone for JEU-215 (Glums 2/1/2027: « Améliore l'interface »). Each clue is a card she
 // touches to hear it again; the next one is a card to open (« Indice 2 »). A tap crosses a number out or back, a finger slid along
 // the grid crosses (or brings back) every number it passes, even when it goes fast; « Annuler » takes back the last gesture. The
 // green button says how many numbers are left and answers only when there is one. After the answer each card says whether the
 // right number, and hers, go with its clue. In an exercise a monster hides behind the « ? »: one she has met, seen once found.
 const drawMystery=q=>{const Y=q.mystery,x=new Set(),past=[];let shown=1,cur=0,done=null;
  const mk=(j,n)=>{const ok=mysOk(Y.raw[j],+n);return `<span class="mckd ${ok?'ok':'no'}">${n} ${ok?'✓':'✗'}</span>`};
  const card=(c,j)=>j<shown?`<button class="mcl${j===cur?' cur':''}" data-j="${j}"><i>${j+1}</i><span class="t">${esc(c).replace(/\d+/g,'<b>$&</b>')}</span>${done===null?'<span class="hear" aria-hidden="true">🔊</span>':`<span class="mks">${mk(j,q.a)}${String(done)===String(q.a)?'':mk(j,done)}</span>`}</button>`
   :`<button class="mcl shut${j===shown?' nxt':''}"${j===shown?' id="mnext"':' disabled'}><i>${j+1}</i><span class="t">${tt('Indice {n}',{n:j+1})}</span></button>`;
  const who=test?'':`<div class="mwho" id="mwho" aria-hidden="true">${monsterSVG((q.spec?q.spec.s:0)%Math.max(1,level('maths')),'maths')}<b>?</b></div>`;
  view().innerHTML=`${head(q)}<div class="myst${test?'':' solo'}" id="myst">${who}<p class="pb">${tt('Barre les nombres qui ne vont pas.')}</p><div class="mclues" id="mcl"></div>
   <div class="mysgrid" id="mg">${Y.grid.map(n=>`<button class="mc" data-n="${n}" aria-pressed="false">${n}</button>`).join('')}</div></div>
   <div class="fb" id="fb"></div><div class="row mbar"><button class="btn" id="mundo" disabled>↩️ ${tt('Annuler')}</button><button class="btn big ok" id="mok"></button></div>`;
  const g=$('mg'),left=()=>Y.grid.filter(n=>!x.has(n));
  const paint=()=>{const L=left(),one=L.length===1;g.classList.toggle('last',one);$('mundo').disabled=!past.length;$('mok').classList.toggle('wait',!one);
   $('mok').textContent=one?'✓ '+tt('C’est le {n} !',{n:L[0]}):L.length?tt('Il reste {n} nombres',{n:L.length}):tt('Tout est barré')};
  const clues=()=>{const M=$('mcl');M.innerHTML=Y.clues.map(card).join('');$('myst').classList.toggle('more',shown>1);
   M.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{cur=+b.dataset.j;clues();say([Y.clues[cur]])});
   if($('mnext'))$('mnext').onclick=()=>{if(locked)return;cur=shown++;clues();say([Y.clues[cur]])}};
  const set=(b,on)=>{if(!b||locked)return;const n=+b.dataset.n;if(x.has(n)===on)return;on?x.add(n):x.delete(n);b.setAttribute('aria-pressed',on);past[past.length-1].push([b,on]);if($('fb').innerHTML)$('fb').innerHTML='';paint()};
  const at=(X,Z)=>{const t=document.elementFromPoint(X,Z),b=t&&t.closest?t.closest('.mc'):null;return b&&g.contains(b)?b:null};
  let mode=null,px=0,py=0;
  g.onpointerdown=e=>{const b=at(e.clientX,e.clientY);if(!b||locked)return;mode=b.getAttribute('aria-pressed')!=='true';past.push([]);set(b,mode);px=e.clientX;py=e.clientY;try{g.setPointerCapture(e.pointerId)}catch(z){}};
  // a quick finger leaves only a few points: every cell between two of them is crossed too
  g.onpointermove=e=>{if(mode===null)return;const n=Math.ceil(Math.hypot(e.clientX-px,e.clientY-py)/14)||1;for(let k=1;k<=n;k++)set(at(px+(e.clientX-px)*k/n,py+(e.clientY-py)*k/n),mode);px=e.clientX;py=e.clientY};
  g.onpointerup=g.onpointercancel=()=>{mode=null};
  g.onclick=e=>{if(e.detail===0){const b=e.target.closest('.mc');if(b&&!locked){past.push([]);set(b,b.getAttribute('aria-pressed')!=='true')}}}; // keyboard
  $('mundo').onclick=()=>{if(locked)return;const l=past.pop();if(!l)return;l.forEach(([b,on])=>{const n=+b.dataset.n;on?x.delete(n):x.add(n);b.setAttribute('aria-pressed',!on)});paint()};
  let sn=0;const say=L=>{const me=++sn;return L.reduce((p,t)=>p.then(()=>me===sn&&speak(t,UI_VOICE,.8)),Promise.resolve())};
  // the end of the question: every clue open, with its marks, the right number in green, the monster seen if she found it
  Y.end=v=>{done=v;shown=Y.clues.length;cur=-1;clues();g.classList.remove('last');$('myst').classList.add('end');const ok=g.querySelector(`[data-n="${q.a}"]`),no=String(v)===String(q.a)?null:g.querySelector(`[data-n="${v}"]`);if(ok)ok.classList.add('ok');if(no)no.classList.add('no');const ten=n=>Math.floor(n/10);g.querySelectorAll('.mc').forEach(b=>{b.setAttribute('aria-pressed',b!==ok&&b!==no)});g.querySelectorAll('.mc').forEach(b=>b.classList.toggle('gone',ten(b.dataset.n)!==ten(q.a)&&ten(b.dataset.n)!==ten(v)));
   const w=$('mwho');if(w){w.querySelector('b').textContent=q.a;w.classList.toggle('found',!no)}const bar=view().querySelector('.mbar');if(bar)bar.hidden=true};
  $('mok').onclick=()=>{if(locked){if(tapLate(lockAt))next();return}const L=left();
   if(L.length!==1){$('fb').innerHTML=`<div class="say">${esc(L.length?tt('Il reste plusieurs nombres : barre ceux qui ne vont pas avec les indices.'):tt('Tu as tout barré : touche un nombre pour le remettre.'))}</div>`;return}
   sn++;answer(L[0]);Y.end(L[0])};
  clues();paint();voxPre([q.say,...Y.clues]);setTimeout(()=>{if(!G.demo&&!locked)say([q.say,Y.clues[0]])},300)};
 function answer(v){if(locked){if(tapLate(lockAt))next();return}if(v===''||v==null)return;locked=true;lockAt=performance.now(); // TEC-45: a double tap on an answer does not skip its correction
  const q=qs[i],right=String(v)===String(q.a),ag=G.again;
  if(!ag){res[i]=right;if(right)ok++}G.pend=G.on&&!ag&&!right;beep(right);secs+=tick();track('reponse',{c:'maths',k:qKey(q),r:right,sec:tickLast,m:test?'test':'ex',cor:ag?1:0});
  if(!right&&!ag)logError('maths',q.cat||E.title,q.q||q.say||q.l||'',withUnit(v,q),(q.calc||['',q.a,'']).join(''),test);
  if(test){record(mKey(q.type),right);const mid=q.type+':'+q.k;
   if(right){if(q.recycled)missFix(MMISS,q.recycled)}else missAdd(MMISS,mid,{spec:q.spec});right?battleHit():battleMiss(q.type);runTick(R,i+1,ok,res.map(x=>x?'1':'0').join(''),secs)}
  if(q.cmp)$('qq').textContent=q.q.replace('?',v);
  else if(q.choices)view().querySelectorAll('[data-c]').forEach(b=>{if(b.dataset.c===String(v))b.classList.add(right?'ok':'no');if(!right&&b.dataset.c===String(q.a))b.classList.add('ok')});
  else if($('ans'))$('ans').classList.add(right?'ok':'no');
  const d=view().querySelectorAll('.dot')[i];if(d&&!ag)d.classList.add(right?'ok':'no');
  const c=q.calc||['',q.a,''];
  $('fb').innerHTML=right?`<div class="say ok">${ag?tt('Bravo, tu as corrigé ton erreur !'):tt('Bravo !')}</div>`
   :`<div class="corr"><div class="say no">${tt('Pas tout à fait')}</div><div class="yours">${tt('Ta réponse :')} <s>${esc(withUnit(v,q))}</s></div>
     <div class="calc">${esc(c[0])}<b>${esc(c[1])}</b>${esc(c[2])}</div>${test?'':fixPic(q)}${q.why?`<div class="why">💡 ${nbsp(esc(q.why))}</div>`:''}</div>
     <button class="btn main big" id="nx">${G.pend?tt('À toi !'):i===qs.length-1?tt('Fini ★'):tt('Suivant ▶')}</button>`;
  if(right){const at=i,fbAt=$('fb');setTimeout(()=>{if(i===at&&locked&&fbAt&&document.body.contains(fbAt)){if(test&&battle&&battle.dead)finish();else next()}},1300+hitWait(1300))}else{const sayIt=corrSay(q);if(sayIt)fixWait($('nx'),sayIt); // SON-41
   $('nx').onclick=next;framesSum();fixCard('maths');if(!test)fixPicPlay(q,false)}}
 function next(){if(G.demo||fixWaiting())return;hush();if(G.pend){G.pend=false;G.again=true;return draw()}G.again=false;i++;if(i<qs.length)draw();else finish()}
 // JEU-89: the first question, solved in front of her; it comes back last, for her
 function demo(){draw();locked=true;const q=qs[0],c=q.calc||['',q.a,''],t=q.say||mathHear(q),L=q.mystery?[q.say,...q.mystery.clues]:t?[t]:[];if($('mok'))$('mok').closest('.row').hidden=true;
  guideDemo('maths',{ask:L.length?()=>L.reduce((p,x)=>p.then(()=>G.demo&&qs[0]===q?speak(x,UI_VOICE,.8):null),Promise.resolve()):null,
   mark(){if(q.cmp)$('qq').textContent=q.q.replace('?',q.a);view().querySelectorAll('[data-c]').forEach(b=>{if(b.dataset.c===String(q.a))b.classList.add('ok')});
    if(q.setclock)$('clk').innerHTML=clockSVG(q.a,0);if(q.trace)traceShow(q.trace);if(q.mystery)q.mystery.end(q.a)},
   corr:`<div class="calc">${esc(c[0])}<b>${esc(c[1])}</b>${esc(c[2])}</div>${fixPic(q)}${q.why?`<div class="why">💡 ${nbsp(esc(q.why))}</div>`:''}`,after:()=>fixPicPlay(q,false),fix:corrSay(q),
   start(){G.demo=false;qs.push(qs.shift());draw()}})}
 function finish(){if(unwire)unwire();const n=res.filter(x=>x!=null).length;sessionDone('maths',test,n,ok,secs);
  if(test){const prev=store.get(dailyKey(day),null);if(!prev||ok>prev.ok)store.set(dailyKey(day),{ok,n});
   const ex=exList(),done=qs.slice(0,n),types=[...new Set(done.map(q=>q.type))];
   const rows=types.map(t=>{const e=ex.find(x=>x.type===t),js=done.map((q,j)=>q.type===t?j:-1).filter(j=>j>=0),good=js.filter(j=>res[j]).length;
    return `<tr class="${good===js.length?'ok':'no'}"><td>${MICON[t]||''} ${esc(e?e.title:t)}</td><td>${good} / ${js.length}</td></tr>`}).join('');
   return battleEnd(ok,n,()=>mathsTestIntro(),'#maths',`<table class="recap wide"><thead><tr><th>${tt('Thème')}</th><th>${tt('Juste')}</th></tr></thead><tbody>${rows}</tbody></table>`)}
  const last=exLast('maths',E.type),msg=exResult('maths',E.type,ok,qs.length,E.step||0,last);
  endCard(ok,qs.length,'maths',E.id,()=>maths('exercice',E.id),'#maths/exercice',msg)}
 if(R&&run&&(i>=qs.length||battle.dead))finish();else if(G.demo)demo();else draw()}

