/* ---------- 4. maths ---------- */
/* Every answer is recorded per theme (synced): totals, the last 20 answers, a day-by-day history and a level.
   A theme's level rises after 8 answers or more at 90 % and falls at 50 % or less, so the numbers grow with her.
   A missed question is kept and asked again from the next day until she gets it right.
   The 15 calculations of the day give more room to the themes where she makes the most mistakes. */
const EMO=['🍎','⭐','🐟','🌸','🚗','🎈','🐞','🍓'];
function frames(n,e){const f=[];for(let s=0;s<n;s+=10){const c=Math.min(10,n-s);f.push(`<div class="frame">${Array.from({length:10},(_,j)=>`<span>${j<c?e:''}</span>`).join('')}</div>`)}return `<div class="frames" aria-label="${n} objets">${f.join('')}</div>`}
/* Maths monster levels (4.13, set on the 2025 programme, BO n° 41 of 31 October 2024, with Glums): at each level at
   most 3 new things, a theme that opens or a range that grows ("the numbers" = counting, before/after, comparing, tens
   and hundreds), and since 4.14 no wall: a range never more than doubles from one step to the next (Glums: "d'un niveau
   sur l'autre on ne doit pas voir un mur"). Levels 0-19 cover the CP (numbers to 59 by period 2, to 100 by period 3, whole euros to 100, o'clock,
   doubles 1-10 and tens to 50, halves of evens to 20 and 40-100, next ten, counting by 2 and by 10), 20-35 the CE1
   (to 1000, tables, half and quarter hours, doubles and halves of the CE1 lists, written subtraction, cents, unit fractions, m/cm/km and g/kg, sharing), 36 and after
   the CE2 (to 10 000, all tables, minutes, euros with a comma, fractions up to 1/12, unit conversions, written
   multiplication, division as the inverse of the tables, perimeter). Calculations follow a little behind reading the numbers. For each theme, the
   steps [from level, biggest number]; for double and moitie the number names a list of the programme (DLIST, HLIST).
   No top level: past its last step a theme stays.
   Each question has a floor: 2 out of 3 are drawn above the theme's previous step (the new part), 1 out of 3 in the
   whole range, as review. The Test at level L mixes the open themes, with more questions where she makes mistakes;
   a theme mastered and left behind for 5 levels gives at most one question. */
const MSTEPS={count:[[0,10],[2,20],[4,30],[6,59],[8,79],[9,100]],next:[[0,10],[2,20],[4,30],[6,59],[8,79],[9,100],[20,200],[23,400],[27,700],[30,1000],[36,2000],[38,4000],[41,7000],[43,10000]],add:[[0,5],[1,10],[3,20],[6,30],[9,50],[13,100],[22,200],[27,400],[31,700],[34,1000],[37,2000],[41,4000],[44,7000],[45,10000]],prev:[[1,10],[2,20],[4,30],[6,59],[8,79],[9,100],[20,200],[23,400],[27,700],[30,1000],[36,2000],[38,4000],[41,7000],[43,10000]],compare:[[1,10],[2,20],[4,30],[6,59],[8,79],[9,100],[20,200],[23,400],[27,700],[30,1000],[36,2000],[38,4000],[41,7000],[43,10000]],formes:[[2,0]],sub:[[2,5],[4,10],[7,20],[11,30],[15,50],[20,100],[29,200],[33,400],[34,700],[35,1000],[40,2000],[44,4000],[46,7000],[47,10000]],comp:[[3,10],[13,20],[17,30],[18,50],[26,100]],double:[[3,5],[5,10],[12,50],[22,100],[31,500],[37,600]],dizaines:[[4,30],[6,59],[8,79],[9,99]],trou:[[5,10],[8,20],[12,30],[16,50],[24,100]],monnaie:[[5,5],[10,10],[14,15],[17,30],[18,50],[19,100]],droite:[[11,20]],soustrou:[[7,10],[14,20],[17,30],[25,50],[32,100]],probleme:[[7,10],[15,20],[16,30],[19,50],[24,100]],moitie:[[8,20],[14,100],[28,300],[32,1000],[39,1200]],heure:[[9,1],[21,2],[26,3],[38,4]],dizsup:[[10,30],[13,59],[16,100]],saut:[[10,20],[15,40],[18,60],[25,100]],saut10:[[11,100]],rendu:[[12,10],[22,15],[29,19]],centaines:[[20,200],[23,400],[27,700],[30,999],[36,2000],[38,4000],[41,7000],[43,9999]],mult:[[21,1],[23,2],[28,3],[31,4],[34,5],[36,6],[39,7],[42,8],[44,9]],longueur:[[21,1],[30,2],[39,3]],cents:[[23,200],[27,400],[30,700],[33,1000],[38,2000]],partage:[[24,20],[28,30],[33,50]],fraction:[[25,4],[29,10],[40,12]],masse:[[26,1],[32,2],[42,3]],multpose:[[36,50],[40,99],[43,200],[45,500],[46,999]],division:[[37,3],[42,6],[45,9]],perimetre:[[41,10],[43,20],[46,40]]};
// 4.101 (backlog CON-11, Glums 21/12 : chaque langue suit le programme officiel de son pays). Same levels and the same
// class ranges (CP 0-19 = Year 2 = 一年级, CE1 = Year 3 = 二年级, CE2 = Year 4 = 三年级); only the order of the themes
// changes, still at most 3 new things per level and no range more than doubling. England (National Curriculum 2014):
// time and fractions from Year 2, tables 2, 5, 10 then 3, 4, 8 (Year 3) then 6, 7, 9, 11, 12 (Year 4), written
// multiplication and perimeter in Year 3, no decimetres. China (人教版): 整时 in grade 1, all the 口诀 tables (5, 2, 3, 4, 6,
// 7, 8, 9) and 几时几分 in grade 2, numbers to 10 000 and 表内除法 at the end of grade 2, fractions and 吨 in grade 3.
// French (Chloé) is unchanged. Some England Year 2 steps land early in the Year 3 levels: the 3-per-level rule wins.
const MSTEPS_PAYS={en:{heure:[[4,1],[6,2],[21,3],[25,4]],fraction:[[9,4],[26,10],[34,12]],mult:[[19,1],[20,2],[21,3],[28,4],[30,5],[31,6],[37,7],[39,8],[41,9],[42,10],[44,11]],division:[[26,3],[36,6],[42,9]],longueur:[[21,1],[35,2],[39,3]],masse:[[23,1],[36,2],[42,3]],multpose:[[29,50],[35,99],[38,200],[40,500],[43,999]],perimetre:[[32,10],[40,20],[43,40]]},zh:{heure:[[9,1],[19,2],[21,3],[26,4]],mult:[[20,1],[21,2],[23,3],[25,4],[26,5],[28,6],[29,7],[30,8]],division:[[35,5],[36,8]],longueur:[[21,1],[32,2],[39,3]],masse:[[36,1],[38,2],[39,3]],fraction:[[38,4],[40,10],[43,12]],next:[[0,10],[2,20],[4,30],[6,59],[8,79],[9,100],[20,200],[23,400],[27,700],[30,1000],[31,2000],[34,4000],[35,7000],[37,10000]],prev:[[1,10],[2,20],[4,30],[6,59],[8,79],[9,100],[20,200],[23,400],[27,700],[30,1000],[31,2000],[34,4000],[35,7000],[37,10000]],compare:[[1,10],[2,20],[4,30],[6,59],[8,79],[9,100],[20,200],[23,400],[27,700],[30,1000],[31,2000],[34,4000],[35,7000],[37,10000]],centaines:[[20,200],[23,400],[27,700],[30,999],[31,2000],[34,4000],[35,7000],[37,9999]]}};
Object.assign(MSTEPS,MSTEPS_PAYS[UIL]||{});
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
function lvlText(type,m){return type==='formes'?'':type==='mult'?tt('tables de {l}',{l:TABLES.slice(0,m).join(', ')}):type==='heure'?HOURS.slice(0,m).join(', '):type==='moitie'?(m===1000||m===1200?tt("moitiés jusqu'à {n} (et des centaines)",{n:Math.max(...HLIST(m))}):tt("moitiés jusqu'à {n}",{n:Math.max(...HLIST(m))})):type==='double'&&m>20?({50:tt('doubles de 1 à 10 et des dizaines'),100:tt('doubles de 1 à 15 et de 5 en 5'),500:tt("doubles jusqu'à 15, de 5 en 5 et des centaines")}[m]||tt('doubles du CE2')):type==='comp'?tt('faire {n}',{n:m}):type==='rendu'?tt("prix jusqu'à {n} €",{n:m}):type==='monnaie'?tt("jusqu'à {n} €",{n:m}):type==='cents'?(m>1000?tt('écriture à virgule'):tt("jusqu'à {n} centimes",{n:m})):type==='fraction'?(m<=4?tt('demis et quarts'):m<=10?tt('une part : 1/2 à 1/10'):tt("plusieurs parts, jusqu'à 1/12")):type==='longueur'?[tt('cm, m ou km'),tt('m et cm'),tt('mm, cm, dm, m, km')][Math.min(3,m)-1]:type==='masse'?[tt('g ou kg'),tt('kg et g'),tt('g, kg, t')][Math.min(3,m)-1]:type==='division'?tt('tables de {l}',{l:TABLES.slice(0,m).join(', ')}):type==='multpose'?tt("jusqu'à {n} × 9",{n:m}):type==='perimetre'?tt("côtés jusqu'à {n} cm",{n:m}):tt("jusqu'à {n}",{n:m})}
// After a wrong answer the voice reads the correction and the Suivant button (b) stays asleep until it ends (Glums 4.61:
// she hears the whole explanation). say() returns speak()'s promise; with no voice it ends at once. 30 s at most.
let fixBtn=null;
function fixWait(b,say){if(!b)return;fixBtn=b;b.disabled=true;b.classList.add('fixwait');const lab=b.innerHTML;b.innerHTML=tt('🔊 Écoute bien…');
 let done=false;const wake=()=>{if(done)return;done=true;if(fixBtn===b)fixBtn=null;if(!document.body.contains(b))return;b.disabled=false;b.classList.remove('fixwait');b.innerHTML=lab};
 setTimeout(()=>{if(!document.body.contains(b)){wake();return}Promise.resolve(say()).then(wake,wake)},300);setTimeout(wake,30000)}
const fixWaiting=()=>!!(fixBtn&&document.body.contains(fixBtn)&&fixBtn.disabled);
// French spacing: a colon, ! or ? never starts a line
const nbsp=t=>String(t).replace(/ ([:;!?])/g,'\u00a0$1');
// 4.63 (Glums: « améliore les explications »): each correction shows HOW to find the answer, with her numbers.
// 4.81 (languages): every sentence goes through tt(); a count with its noun goes through pl() (the plural rule of the
// language), money through money() (euros in French, pounds and pence in British English: tt('{n} €')).
const tens=n=>pl(n,tt('{n} dizaine',{n}),tt('{n} dizaines',{n})),units=n=>pl(n,tt('{n} unité',{n}),tt('{n} unités',{n})),hundreds=n=>pl(n,tt('{n} centaine',{n}),tt('{n} centaines',{n}));
const money=n=>tt('{n} €',{n}),moneySay=n=>UIL==='fr'?n+' euros':money(n),curParts=()=>tt('{n} €').split('{n}'),centParts=()=>tt('{n} c').split('{n}');
const withUnit=(v,q)=>q.unit==='€'?money(v):String(v)+(q.unit||'');
const hm=(h,m)=>m?tt('{h} h {m}',{h,m:String(m).padStart(2,'0')}):tt('{h} h',{h});
function gapWhy(a,t){const g=t-a;if(g<=0)return `${a} + 0 = ${t}.`;
 if(g<=4)return tt('Compte à partir de {a} : {list}.',{a,list:Array.from({length:g},(_,j)=>a+j+1).join(', ')})+' '+pl(g,tt('Cela fait {n} bond.',{n:g}),tt('Cela fait {n} bonds.',{n:g}));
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
const SHAPES={carré:tt('carré'),rectangle:tt('rectangle'),triangle:tt('triangle'),cercle:tt('cercle')};
const GEN={
 add:(m,lo=0)=>{let a,b;if(lo>0){const c=rnd(lo+1,m);a=rnd(1,c-1);b=c-a}else{a=rnd(0,m);b=rnd(0,m-a)}return{q:`${a} + ${b} = ?`,a:a+b,k:`${a}+${b}`,calc:[`${a} + ${b} = `,a+b,''],why:addWhy(a,b)}},
 sub:(m,lo=0)=>{const a=rnd(Math.max(1,lo+1),m),b=lo>0?rnd(1,a-1):rnd(0,a);return{q:`${a} − ${b} = ?`,a:a-b,k:`${a}-${b}`,calc:[`${a} − ${b} = `,a-b,''],why:subWhy(a,b)}},
 comp:m=>{const a=m>=100?5*rnd(1,m/5-1):rnd(1,m-1);return{q:`${a} + ? = ${m}`,a:m-a,k:a,l:tt('Combien pour faire {m} ?',{m}),calc:[`${a} + `,m-a,` = ${m}`],why:gapWhy(a,m)}},
 count:(m,lo=0)=>{const n=rnd(Math.max(1,lo+1),m),t=Math.floor(n/10),u=n%10;return{html:frames(n,pick(EMO)),a:n,k:n,l:tt('Combien y en a-t-il ?'),
  calc:n<10?['',n,'']:[`${Array(t).fill(10).join(' + ')}${u?' + '+u:''} = `,n,''],why:countWhy(n)}},
 compare:(m,lo=0)=>{const a=rnd(lo,m),b=Math.random()<.15?a:rnd(lo,m),s=a<b?'<':a>b?'>':'=';return{q:`${a} ? ${b}`,a:s,k:`${a}?${b}`,cmp:1,l:tt('Plus petit, plus grand ou pareil ?'),
  calc:[`${a} `,s,` ${b}`],why:cmpWhy(a,b)}},
 next:(m,lo=0)=>{const a=rnd(Math.min(lo,m-1),m-1);return{q:`${a} → ?`,a:a+1,k:a,l:tt('Le nombre juste après'),calc:[`${a} → `,a+1,''],why:a%10===9?tt('Après {a}, on dit {b} : les unités repartent à zéro et on passe à la dizaine suivante.',{a,b:a+1}):tt("Après {a}, on dit {b} : c'est {a} + 1.",{a,b:a+1})}},
 prev:(m,lo=0)=>{const a=rnd(Math.max(1,lo+1),m);return{q:`? → ${a}`,a:a-1,k:a,l:tt('Le nombre juste avant'),calc:['',a-1,` → ${a}`],why:a%10===0?tt("Juste avant {a}, il y a {b} : on revient à la dizaine d'avant, et les unités finissent par 9.",{a,b:a-1}):tt("Juste avant {a}, il y a {b} : c'est {a} − 1.",{a,b:a-1})}},
 double:(m,lo=0)=>{const a=pick(newPart(DLIST,m,lo));return{q:`${a} + ${a} = ?`,a:2*a,k:a,l:tt('Le double'),calc:[`${a} + ${a} = `,2*a,''],why:doubleWhy(a)}},
 trou:(m,lo=0)=>{const c=rnd(Math.max(2,lo+1),m),a=lo>0?rnd(1,c-1):rnd(0,c),b=c-a;return Math.random()<.5
  ?{q:`${a} + ? = ${c}`,a:b,k:`${a}+?=${c}`,l:tt("Complète l'addition à trou"),calc:[`${a} + `,b,` = ${c}`],why:gapWhy(a,c)}
  :{q:`? + ${b} = ${c}`,a:a,k:`?+${b}=${c}`,l:tt("Complète l'addition à trou"),calc:['',a,` + ${b} = ${c}`],why:tt("Le nombre caché, c'est {c} − {b} = {a}. Vérifie : {a} + {b} = {c}.",{c,b,a})}},
 dizaines:(m,lo=0)=>{const n=rnd(Math.max(11,lo+1),Math.max(11,m)),t=Math.floor(n/10),u=n%10,calc=[tt('{tens} = {x}, puis {x} + {u} = ',{tens:tens(t),x:t*10,u}),n,''];
  if(Math.random()<.35)return{q:tt('{tens} et {units} = ?',{tens:tens(t),units:units(u)}),a:n,k:'t'+n,l:tt('Quel nombre ?'),calc,why:tt('{tens} = {x}, et {units} : {x} + {u} = {n}.',{tens:tens(t),x:t*10,units:units(u),u,n})};
  return{html:`<div class="blocks" aria-label="${tt('{t} dizaines et {u} unités',{t,u})}">${'<span class="rod"></span>'.repeat(t)}<span class="units">${'<span class="cube"></span>'.repeat(u)}</span></div>`,a:n,k:n,l:tt("Combien de dizaines et d'unités ? Écris le nombre."),calc,why:tt('Il y a {bars} de 10, donc {x}, et {cubes} de 1 : {x} + {u} = {n}.',{bars:pl(t,tt('{n} barre',{n:t}),tt('{n} barres',{n:t})),x:t*10,cubes:pl(u,tt('{n} cube',{n:u}),tt('{n} cubes',{n:u})),u,n})}},
 monnaie:(m,lo=0)=>{const purse=(m>50?[50,20,20,10,5,2,2,1,1]:m>15?[20,10,10,5,2,2,1,1]:[5,2,2,2,1,1,1,1]).filter(v=>v<=m||v===1),max=purse.reduce((a,b)=>a+b,0),top=Math.min(m,max),t=rnd(Math.min(top,Math.max(2,lo+1)),top);
  let need=t;const parts=[];purse.forEach(v=>{if(v<=need){need-=v;parts.push(v)}});const [b4,af]=curParts();
  return{money:{target:t,purse},a:t,k:'€'+t,unit:'€',l:tt('Fais {m} avec les pièces et le billet',{m:money(t)}),calc:[(parts.length>1?parts.join(' + ')+' = ':'')+b4,t,af],why:parts.length>1?tt("Prends d'abord la plus grosse pièce ou le plus gros billet qui ne dépasse pas, puis complète : {sum} = {m}.",{sum:parts.map(money).join(' + '),m:money(t)}):tt('Une seule pièce suffit : {m}.',{m:money(t)})}},
 probleme:(m,lo=0)=>{// 4.69 (Glums heard « un fille »): with 1 the noun is singular and the article agrees (une fille, un garçon)
  const P=[
   (a,b)=>[tt("Il y a {A} dans le bus. À l'arrêt, {B}. Combien reste-t-il de personnes dans le bus ?",{A:pl(a,tt('un passager'),tt('{n} passagers',{n:a})),B:pl(b,tt('une personne descend'),tt('{n} personnes descendent',{n:b}))}),'-',tt('Des personnes descendent : on enlève.')],
   (a,b)=>[tt("Il y a {A} sur l'arbre. {B}. Combien d'oiseaux restent sur l'arbre ?",{A:pl(a,tt('un oiseau'),tt('{n} oiseaux',{n:a})),B:pl(b,tt("Un oiseau s'envole"),tt("{n} s'envolent",{n:b}))}),'-',tt('Des oiseaux partent : on enlève.')],
   (a,b)=>[tt('Lola a {A}. Amine lui en donne {B}. Combien de billes a Lola maintenant ?',{A:pl(a,tt('une bille'),tt('{n} billes',{n:a})),B:pl(b,tt('une|bille'),String(b))}),'+',tt('Lola en reçoit : on ajoute.')],
   (a,b)=>[tt('Mamie a fait {A}. Elle en fait encore {B}. Combien de crêpes y a-t-il en tout ?',{A:pl(a,tt('une crêpe'),tt('{n} crêpes',{n:a})),B:pl(b,tt('une|crêpe'),String(b))}),'+',tt('Il y en a encore : on ajoute.')],
   (a,b)=>[tt("Dans la classe, il y a {A} et {B}. Combien d'enfants y a-t-il ?",{A:pl(a,tt('une fille'),tt('{n} filles',{n:a})),B:pl(b,tt('un garçon'),tt('{n} garçons',{n:b}))}),'+',tt('On réunit les filles et les garçons : on ajoute.')]];
  const j=rnd(0,P.length-1),sub=j<2,a=sub?rnd(Math.max(3,lo+1),m):rnd(1,m-1),b=sub?rnd(1,a-1):rnd(Math.max(1,lo+1-a),m-a),[txt,op,why]=P[j](a,b),ans=sub?a-b:a+b;
  return{html:`<p class="pb">${esc(txt)}</p>`,say:txt,a:ans,k:j+'-'+a+'-'+b,l:tt('Fais un dessin dans ta tête, puis écris la réponse.'),calc:[`${a} ${op==='-'?'−':'+'} ${b} = `,ans,''],why:`${why} ${a} ${op==='-'?'−':'+'} ${b} = ${ans}.`}},
 soustrou:(m,lo=0)=>{const a=rnd(Math.max(2,lo+1),m),c=rnd(0,a-1);return{q:`${a} − ? = ${c}`,a:a-c,k:`${a}-?=${c}`,l:tt('Complète la soustraction'),calc:[`${a} − `,a-c,` = ${c}`],why:tt("Le nombre caché, c'est ce qu'on enlève : {a} − {c} = {d}. Vérifie : {a} − {d} = {c}.",{a,c,d:a-c})}},
 droite:(m,lo=0)=>{const a=rnd(Math.max(2,lo+1),m),b=rnd(1,a),hops=[];for(let x=a-1;x>=a-b;x--)hops.push(x);
  return{q:`${a} − ${b} = ?`,html:`<div class="q" id="qq">${a} − ${b} = ?</div>${numberLine(m,a)}`,a:a-b,k:`${a}-${b}`,l:tt('Pars de {a} et recule de {b} sur la droite',{a,b}),
   calc:[`${a} − ${b} = `,a-b,''],why:b<=8?tt('Pars de {a} et recule de {B} : {list}.',{a,B:pl(b,tt('{n} bond',{n:b}),tt('{n} bonds',{n:b})),list:hops.join(', ')}):tt('Pars de {a} et recule de {b} petits bonds : tu arrives à {c}.',{a,b,c:a-b})}},
 saut:(m,lo=0)=>{const hi=Math.max(0,Math.floor((m-6)/2)),st=2*rnd(Math.min(hi,Math.max(0,Math.ceil((lo-5)/2))),hi),seq=[st,st+2,st+4,st+6],h=rnd(1,3),show=seq.map((x,j)=>j===h?'?':x).join(', ');
  return{q:show,a:seq[h],k:show,l:tt('Compte de 2 en 2'),calc:[seq.slice(0,h).join(', ')+', ',seq[h],h<3?', '+seq.slice(h+1).join(', '):''],why:tt("De 2 en 2 : chaque nombre, c'est celui d'avant + 2. {x} + 2 = {y}.",{x:seq[h-1],y:seq[h]})}},
 rendu:(m,lo=0)=>{const top=Math.min(m,19),p=rnd(Math.min(top,Math.max(2,lo+1)),top),pay=p<10?[10]:p<15?[10,5]:[20],tot=pay.reduce((a,b)=>a+b,0);if(tot===p)return GEN.rendu(m,lo);const toy=pick(['🧸','🪣','🎈','🚗','🪀','🧩','⚽']);
  const txt=tt('Le jouet coûte {p}. Tu paies avec {pay}. Combien le vendeur te rend-il ?',{p:moneySay(p),pay:pay.map(b=>tt('un billet de {m}',{m:moneySay(b)})).join(' '+tt('et|liste')+' ')}),[b4,af]=curParts();
  return{html:`<div class="shop"><span class="toy">${toy}</span><span class="tag">${money(p)}</span><span class="paid">${pay.map(b=>`<span class="bill b${b}">${money(b)}</span>`).join('')}</span></div><p class="pb">${esc(txt.replace(/ euros/g,' €'))}</p>`,
   say:txt,a:tot-p,k:p+'/'+tot,unit:'€',l:tt('Rendre la monnaie'),calc:[`${tot} − ${p} = `+b4,tot-p,af],why:tt('Tu as donné {gave}, le jouet coûte {cost} : de {p} à {tot}, il manque {d}.',{gave:money(tot),cost:money(p),p,tot,d:tot-p})}},
 cents:(m,lo=0)=>{let c;do{c=rnd(Math.max(101,lo+1),m)}while(c%100===0||c%5!==0&&m<=200);const e=Math.floor(c/100),r=c%100,cs=String(r).padStart(2,'0'),cc=centParts();
  if(m>1000)return{q:tt('{e},{c} € = ? centimes',{e,c:cs}),a:c,k:'v'+c,l:tt('Écris la somme en centimes'),calc:[tt('{e},{c} €',{e,c:cs})+' = ',c,cc[1]],why:tt('{e} € = {x} c, plus {r} c : {c} c.',{e,x:e*100,r,c})};
  return Math.random()<.5?{q:tt('{e} € et {r} c = ? centimes',{e,r}),a:c,k:'c'+c,l:tt('1 € = 100 centimes'),calc:[`${e*100} + ${r} = `,c,cc[1]],why:tt('{e} € = {x} centimes, plus {r} : {c}.',{e,x:e*100,r,c})}
   :{q:tt('{c} centimes = ? € et {r} c',{c,r}),a:e,k:'e'+c,l:tt("Combien d'euros entiers ?"),calc:[tt('{c} c = |calcul',{c}),e,tt(' € et {r} c|calcul',{r})],why:tt('{x} centimes font {e} €, il reste {r} c.',{x:e*100,e,r})}},
 fraction:m=>{const ns=m<=4?[2,4]:m<=10?[2,3,4,5,6,8,10]:[2,3,4,5,6,8,10,12],n=pick(ns),k=m<=10?1:rnd(1,n-1),ans=`${k}/${n}`,W={2:tt('demis'),3:tt('tiers'),4:tt('quarts')};
  // wrong answers: other fractions of the same year, never one worth the same (2/4 and 1/2)
  const cand=[];ns.forEach(nn=>{for(let kk=1;kk<nn;kk++)if(Math.abs(kk/nn-k/n)>1e-9)cand.push({f:`${kk}/${nn}`,w:(nn===n?2:0)+(kk===k?2:0)+Math.random()*2})});
  const ch=[ans,...cand.sort((x,y)=>y.w-x.w).slice(0,3).map(x=>x.f)],v={n,k,f:ans,w:W[n]};
  return{html:fracSVG(n,k),choices:shuffle(ch),a:ans,k:'f'+ans+rnd(0,99),l:tt('Quelle part est coloriée ?'),calc:['',ans,''],why:k===1&&W[n]?tt('La bande est coupée en {n} parts égales (des {w}) et {k} est coloriée : {f}.',v):pl(k,tt('La bande est coupée en {n} parts égales et {k} est coloriée : {f}.',v),tt('La bande est coupée en {n} parts égales et {k} sont coloriées : {f}.',v))}},
 longueur:m=>{if(m<=1){const O=[['un crayon','cm',tt('un crayon')],['une gomme','cm',tt('une gomme')],['un livre','cm',tt('un livre')],['ta main','cm',tt('ta main')],['la salle de classe','m',tt('la salle de classe')],['une piscine','m',tt('une piscine')],['un grand arbre','m',tt('un grand arbre')],['la cour de récréation','m',tt('la cour de récréation')],['la route entre deux villes','km',tt('la route entre deux villes')],['un voyage en voiture','km',tt('un voyage en voiture')]],[o,u,s]=pick(O);
   return{choices:['cm','m','km'],a:u,k:'u'+o,l:tt('Quelle unité pour mesurer ?'),q:s[0].toUpperCase()+s.slice(1),calc:[tt('On mesure en')+' ',u,''],why:tt('Petit objet : cm. Pièce, arbre, piscine : m. Entre deux villes : km.')}}
  const C=m<=2?[['m','cm',100]]:[['m','cm',100],['km','m',1000],['cm','mm',10],['dm','cm',10],['m','dm',10]].filter(c=>UIL!=='en'||!c.includes('dm')),[big,small,f]=pick(C),x=rnd(2,9);
  return Math.random()<.5?{q:`${x} ${big} = ? ${small}`,a:x*f,k:big+x,l:tt('Convertis'),calc:[`${x} ${big} = `,x*f,` ${small}`],why:tt('1 {big} = {f} {small}, donc {x} {big} = {y} {small}.',{big,f,small,x,y:x*f})}
   :{q:`${x*f} ${small} = ? ${big}`,a:x,k:small+x*f,l:tt('Convertis'),calc:[`${x*f} ${small} = `,x,` ${big}`],why:`${f} ${small} = 1 ${big}.`}},
 masse:m=>{if(m<=1){const O=[['une plume','g',tt('une plume')],['une pomme','g',tt('une pomme')],['un bonbon','g',tt('un bonbon')],['une lettre','g',tt('une lettre')],['un sac de pommes de terre','kg',tt('un sac de pommes de terre')],['un enfant','kg',tt('un enfant')],['une valise','kg',tt('une valise')],['un chien','kg',tt('un chien')]],[o,u,s]=pick(O);
   return{choices:['g','kg'],a:u,k:'u'+o,l:tt('Quelle unité pour peser ?'),q:s[0].toUpperCase()+s.slice(1),calc:[tt('On pèse en')+' ',u,''],why:tt('Léger : en grammes (g). Lourd : en kilogrammes (kg).')}}
  const [big,small,f]=m<=2?['kg','g',1000]:pick([['kg','g',1000],['t','kg',1000]]),x=rnd(2,9);
  return Math.random()<.5?{q:`${x} ${big} = ? ${small}`,a:x*f,k:big+x,l:tt('Convertis'),calc:[`${x} ${big} = `,x*f,` ${small}`],why:`1 ${big} = ${f} ${small}.`}
   :{q:`${x*f} ${small} = ? ${big}`,a:x,k:small+x*f,l:tt('Convertis'),calc:[`${x*f} ${small} = `,x,` ${big}`],why:`${f} ${small} = 1 ${big}.`}},
 partage:(m,lo=0)=>{let n,q;do{n=rnd(2,5);q=rnd(2,Math.floor(m/n))}while(n*q<=lo&&lo<m-5);const t=n*q,it=pick([[tt('bonbons'),tt('enfants')],[tt('billes'),tt('amis')],[tt('images'),tt('copains')],[tt('gâteaux'),tt('assiettes')]]);
  const txt=tt('On partage {t} {a} entre {n} {b}, chacun autant. Combien chacun en a-t-il ?',{t,a:it[0],n,b:it[1]});
  return{html:`<p class="pb">${esc(txt)}</p>`,say:txt,a:q,k:'p'+t+'/'+n,l:tt('Partage en parts égales'),calc:[`${n} × `,q,` = ${t}`],why:tt('Distribue un par un, chacun son tour : à la fin, chacun en a {q}. Vérifie : {n} fois {q}, ça fait {t}.',{q,n,t})}},
 multpose:(m,lo=0)=>{const a=rnd(Math.max(11,lo+1),m),b=rnd(2,9),T=a-a%10,u=a%10;return{q:`${a} × ${b} = ?`,a:a*b,k:`${a}x${b}`,l:tt("Calcule (tu peux poser l'opération)"),calc:[`${a} × ${b} = `,a*b,''],why:u===0?tt("{a} × {b}, c'est {x} dizaines × {b} = {y} dizaines, donc {p}.",{a,b,x:a/10,y:a/10*b,p:a*b}):tt('Coupe {a} en {t} et {u} : {t} × {b} = {tb}, {u} × {b} = {ub}, puis {tb} + {ub} = {p}.',{a,t:T,u,b,tb:T*b,ub:u*b,p:a*b})}},
 division:(m,lo=0)=>{const t=pick(TABLES.slice(lo>0&&lo<m?lo:0,Math.max(1,m))),b=rnd(1,10);return{q:`${b*t} ÷ ${t} = ?`,a:b,k:`${b*t}/${t}`,l:tt("La division, c'est la table à l'envers"),calc:[`${b*t} ÷ ${t} = `,b,''],why:tt("{p} ÷ {t}, c'est chercher combien de fois {t} il y a dans {p}. Dans la table de {t} : {b} × {t} = {p}, donc {b}.",{p:b*t,t,b})}},
 perimetre:(m,lo=0)=>{const sq=Math.random()<.3,a=rnd(Math.max(2,Math.floor(lo/2)),m),b=sq?a:rnd(2,m),p=2*(a+b);
  return{html:rectSVG(a,b),a:p,k:'r'+a+'x'+b,unit:' cm',l:tt('Quel est le périmètre ? (le tour de la figure)'),calc:[`${a} + ${b} + ${a} + ${b} = `,p,' cm'],why:tt("Le périmètre, c'est la longueur du tour : on additionne les 4 côtés, {a} + {b} + {a} + {b} = {p} cm.",{a,b,p})}},
 dizsup:(m,lo=0)=>{let a;do{a=rnd(Math.max(11,lo+1),m-1)}while(a%10===0);const t=Math.ceil(a/10)*10;return{q:`${a} + ? = ${t}`,a:t-a,k:'d'+a,l:tt('Combien pour aller à la dizaine suivante ?'),calc:[`${a} + `,t-a,` = ${t}`],why:gapWhy(a,t)}},
 saut10:(m,lo=0)=>{const st=rnd(Math.max(0,lo-30),m-30),seq=[st,st+10,st+20,st+30],h=rnd(1,3),show=seq.map((x,j)=>j===h?'?':x).join(', ');
  return{q:show,a:seq[h],k:'x'+show,l:tt('Compte de 10 en 10'),calc:[seq.slice(0,h).join(', ')+', ',seq[h],h<3?', '+seq.slice(h+1).join(', '):''],why:tt('De 10 en 10 : on ajoute 10, le chiffre des dizaines avance de 1 et les unités ne bougent pas. {x} + 10 = {y}.',{x:seq[h-1],y:seq[h]})}},
 mult:(m,lo=0)=>{const t=pick(TABLES.slice(lo>0&&lo<m?lo:0,Math.max(1,m))),b=rnd(1,10);return{q:`${b} × ${t} = ?`,a:b*t,k:`${b}x${t}`,l:tt('La table de {t}',{t}),calc:[`${b} × ${t} = `,b*t,''],why:b<=5?tt("{b} fois {t}, c'est {sum} = {p}.",{b,t,sum:Array(b).fill(t).join(' + '),p:b*t}):tt("{b} × {t}, c'est {b1} × {t} = {x}, plus encore {t} : {p}.",{b,t,b1:b-1,x:(b-1)*t,p:b*t})}},
 moitie:(m,lo=0)=>{const a=pick(newPart(HLIST,m,lo));return{q:tt('La moitié de {a} = ?',{a}),a:a/2,k:'h'+a,l:tt('Partage en deux parts égales'),calc:[`${a} ÷ 2 = `,a/2,''],why:tt("La moitié, c'est partager en deux parts égales : {h} et {h}, car {h} + {h} = {a}.",{h:a/2,a})}},
 centaines:(m,lo=0)=>{const n=rnd(Math.max(100,lo+1),m),c=Math.floor(n/100),d=Math.floor(n/10)%10,u=n%10,v={C:hundreds(c),D:tens(d),U:units(u),x:c*100,y:d*10,u,n};return{q:tt('{C}, {D} et {U} = ?',v),a:n,k:'c'+n,l:tt('Quel nombre ?'),calc:[`${c*100} + ${d*10} + ${u} = `,n,''],why:tt('{C} = {x}, {D} = {y}, {U} = {u} : {x} + {y} + {u} = {n}.',v)}},
 heure:(m,lo=0)=>{const H=[[0],[0,30],[0,15,30,45],Array.from({length:12},(_,j)=>j*5)],k=Math.min(4,Math.max(1,m))-1,fresh=lo>0&&lo<=k?H[k].filter(x=>!H[lo-1].includes(x)):[],h=rnd(1,12),opts=fresh.length?fresh:H[k],mm=pick(opts),f=hm;
  const ans=f(h,mm),alt=shuffle([f(h%12+1,mm),f(h,(mm+30)%60),f(h===1?12:h-1,mm),f(h,(mm+15)%60)]);const ch=[...new Set([ans,...alt])].slice(0,4);
  return{html:clockSVG(h,mm),choices:shuffle(ch),a:ans,k:'t'+h+':'+mm,l:tt('Quelle heure est-il ?'),calc:[tt('Il est|heure')+' ',ans,''],why:clockWhy(h,mm)}},
 formes:()=>{const kinds=['carré','rectangle','triangle','cercle'],kd=pick(kinds),W={carré:tt('4 côtés tous pareils.'),rectangle:tt('4 côtés : 2 longs et 2 courts.'),triangle:tt('3 côtés et 3 pointes.'),cercle:tt('Tout rond, sans aucun coin.')};
  return{html:shapeSVG(kd),choices:kinds.map(x=>SHAPES[x]),a:SHAPES[kd],k:kd+'-'+rnd(0,9999),l:tt('Quelle est cette forme ?'),calc:[tt("C'est un|forme")+' ',SHAPES[kd],''],why:W[kd]}}};
// A band cut in n equal parts, k coloured (fractions).
function fracSVG(n,k){const w=300/n;return `<svg class="shape wide" viewBox="0 0 320 90" role="img" aria-label="${tt('une bande en {n} parts',{n})}">${Array.from({length:n},(_,j)=>`<rect x="${10+j*w}" y="15" width="${w}" height="60" fill="${j<k?'#F2A900':'#fff'}" stroke="currentColor" stroke-width="3"/>`).join('')}</svg>`}
// A rectangle with its sides written in cm (perimeter).
function rectSVG(a,b){const k=Math.min(220/a,130/b),W=Math.max(50,a*k),H=Math.max(40,b*k);return `<svg class="shape wide" viewBox="0 0 300 200" role="img" aria-label="${tt('un rectangle de {a} cm sur {b} cm',{a,b})}"><rect x="${150-W/2}" y="${100-H/2}" width="${W}" height="${H}" fill="none" stroke="currentColor" stroke-width="4"/><text x="150" y="${100-H/2-8}" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor" font-family="sans-serif">${a} cm</text><text x="${150+W/2+8}" y="106" font-size="20" font-weight="700" fill="currentColor" font-family="sans-serif">${b} cm</text></svg>`}
// A clock face: small hand for the hours, big hand for the minutes.
function clockSVG(h,m){const ang=(v,r)=>[100+r*Math.sin(v*Math.PI/180),100-r*Math.cos(v*Math.PI/180)].map(x=>x.toFixed(1)),hh=ang((h%12)*30+m/2,48),mh=ang(m*6,72);
 return `<svg class="shape" viewBox="0 0 200 200" role="img" aria-label="${tt('une horloge')}"><circle cx="100" cy="100" r="92" fill="#fff" stroke="currentColor" stroke-width="6"/>${Array.from({length:12},(_,j)=>{const p=ang((j+1)*30,74);return `<text x="${p[0]}" y="${(+p[1]+7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="700" fill="currentColor" font-family="sans-serif">${j+1}</text>`}).join('')}
  ${Array.from({length:60},(_,j)=>{const a=ang(j*6,88),b=ang(j*6,j%5?84:80);return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="currentColor" stroke-width="${j%5?1.5:3}"/>`}).join('')}
  <line x1="100" y1="100" x2="${hh[0]}" y2="${hh[1]}" stroke="#E5484D" stroke-width="8" stroke-linecap="round"/><line x1="100" y1="100" x2="${mh[0]}" y2="${mh[1]}" stroke="#2B5CC8" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="currentColor"/></svg>`}
function numberLine(m,a){return `<div class="nline" aria-hidden="true">${Array.from({length:m+1},(_,j)=>`<span class="tk${j===a?' here':''}"><i></i>${j}</span>`).join('')}</div>`}
function shapeSVG(kd){const r=rnd(-35,35),c='currentColor';let el;
 if(kd==='cercle'){const R=rnd(45,80);el=`<circle cx="100" cy="100" r="${R}"/>`}
 else if(kd==='carré'){const a=rnd(80,130),rot=Math.random()<.3?45:r;el=`<rect x="${100-a/2}" y="${100-a/2}" width="${a}" height="${a}" transform="rotate(${rot} 100 100)"/>`}
 else if(kd==='rectangle'){const w=rnd(130,170),h=Math.round(w/(1.6+Math.random()));el=`<rect x="${100-w/2}" y="${100-h/2}" width="${w}" height="${h}" transform="rotate(${r} 100 100)"/>`}
 else{const T=pick([[[40,160],[160,160],[100,45]],[[40,160],[160,160],[40,50]],[[30,150],[170,160],[120,40]],[[90,30],[120,170],[70,160]]]);el=`<polygon points="${T.map(q=>q.join(',')).join(' ')}" transform="rotate(${r} 100 100)"/>`}
 return `<svg class="shape" viewBox="0 0 200 200" role="img" aria-label="${tt('une forme')}"><g fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round">${el}</g></svg>`}
const MICON={cents:'🪙',fraction:'🍕',longueur:'📏',masse:'⚖️',partage:'🍬',multpose:'✖️',division:'➗',perimetre:'📐',dizsup:'🔟',saut10:'🐸',mult:'✖️',heure:'⏳',moitie:'🍰',centaines:'💯',soustrou:'❓',droite:'📏',saut:'🦘',rendu:'🧾',formes:'🔷',add:'➕',sub:'➖',comp:'🔟',count:'🍎',compare:'⚖️',next:'⏩',prev:'⏪',double:'✌️',trou:'❓',dizaines:'🧱',monnaie:'💶',probleme:'🚌'};

const mKey=t=>'devoirs.m.'+t, MMISS='devoirs.mmiss';
function exList(){return((C.maths||{}).exercises||[]).filter(e=>GEN[e.type]).map(e=>UIL==='fr'?e:{...e,title:tc(e.title)})}
const mMax=e=>maxAt(e.type,level('maths'));
// A question is kept as a small recipe {t: theme, m: biggest number, s: seed} and rebuilt the same way from it,
// so the list of the day and the mistakes to see again stay light in the synced data.
function seeded(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const spec=e=>{const L=level('maths');return{t:e.type,m:mMax(e),lo:stepFloor(e.type,stepAt(e.type,L),L),s:Math.floor(Math.random()*1e9)}};

function make(sp){if(!GEN[sp.t])return null;const real=Math.random;Math.random=seeded('q'+sp.s);let q;
 try{q=GEN[sp.t](sp.m,Math.min(sp.lo||0,sp.m-1))}finally{Math.random=real}
 const e=exList().find(x=>x.type===sp.t);q.type=sp.t;q.spec={t:sp.t,m:sp.m,s:sp.s};if(sp.lo)q.spec.lo=sp.lo;q.cat=e?e.title:'';q.icon=MICON[sp.t]||'➕';if(sp.r)q.recycled=sp.r;return q}
const recycledSpecs=(filter,n)=>missDue(MMISS,filter,n).map(x=>Object.assign({},x.spec,{r:x.id}));

/* The maths Test: 15 questions, up to 4 missed in earlier tests (from the next day), then one question per theme,
   drawn with more weight where she gets the most wrong (and where there are few answers yet). A new list each time. */
const TEST_N=15;
function buildTest(L){const ex=exList().filter(e=>firstLevel(e.type)<=L);if(!ex.length)return[];
 const sp=recycledSpecs(x=>ex.some(e=>e.type===x.spec.t),4).map(x=>Object.assign(x,{m:Math.min(x.m,maxAt(x.t,L))},x.lo>=Math.min(x.m,maxAt(x.t,L))?{lo:0}:{}));
 const w=e=>{const s=statOf(mKey(e.type)),r=rate(s.last);return s.t<5?2.5:1+4*(1-r)};
 const capped=new Set(ex.filter(e=>mastered(e.type,L)).map(e=>e.type)),used=new Set(sp.map(x=>x.t));
 const fresh=()=>ex.filter(e=>!(capped.has(e.type)&&used.has(e.type)));let pool=fresh(),guard=0;
 while(sp.length<TEST_N&&guard++<200){if(!pool.length)pool=fresh();if(!pool.length)break;const tot=pool.reduce((a,e)=>a+w(e)*(firstLevel(e.type)===L?1.5:1),0);let x=Math.random()*tot,j=0;
  for(;j<pool.length-1;j++){x-=w(pool[j])*(firstLevel(pool[j].type)===L?1.5:1);if(x<=0)break}if(capped.has(pool[j].type)&&used.has(pool[j].type)){pool.splice(j,1);continue}sp.push(spec(pool[j]));used.add(pool[j].type);pool.splice(j,1)}
 const more=()=>{const e=pick(ex.filter(x=>!(capped.has(x.type)&&used.has(x.type))));return e?make(spec(e)):null};
 return shuffle(uniqFill(shuffle(sp).map(make),TEST_N,more))}
const dailyKey=d=>'devoirs.daily.'+d;

// Maths exercise level of a theme: a step of MSTEPS (at least the step the Tests have reached).
function mStep(t){const st=MSTEPS[t]||[[0,10]],L=level('maths');let fromTests=0;st.forEach(([l],j)=>{if(l<=L)fromTests=j});return exStep('maths',t,fromTests,st.length-1)}
const mStepMax=(t,j)=>(MSTEPS[t]||[[0,10]])[j][1];
// 4.42 (Glums): only the themes her Tests have opened; the ones opened by the last victory say « Nouveau ! ».
function mathsThemes(){const L=level('maths');return exercisePage('maths',exList().filter(e=>firstLevel(e.type)<=L).map(e=>{const j=mStep(e.type),n=(MSTEPS[e.type]||[1]).length;return{id:e.id,icon:MICON[e.type]||'➕',title:e.title,j,n,m:exMastered('maths',e.type,n-1),nw:L>0&&firstLevel(e.type)===L}}),'#maths/exercice/')}
function mathsThemesOld(){header('Maths : exercice','#maths');const ex=exList();
 view().innerHTML=`<p class="sect">Choisis un thème</p><div class="list">${ex.map(e=>{const j=mStep(e.type),n=(MSTEPS[e.type]||[1]).length,lt=lvlText(e.type,mStepMax(e.type,j));
   return `<button class="item ex" data-id="${esc(e.id)}" title="${esc(lt||'')}"><span class="ic">${MICON[e.type]||'➕'}</span><span class="tx"><b>${esc(e.title)}</b><small>${n>1?`Niveau ${j+1} sur ${n}`:'Niveau unique'}</small></span></button>`}).join('')}</div>
  <p class="note">Avec 8 bonnes réponses sur 10, l'exercice passe au niveau suivant. Les exercices ne comptent pas dans le suivi.</p>`;
 view().querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>go('#maths/exercice/'+encodeURIComponent(b.dataset.id)))}
function mathsTestIntro(){header(tt('Maths : test'),'#maths');const L=level('maths'),open=exList().filter(e=>firstLevel(e.type)===L);
 testIntro('maths','',L,()=>runMaths({id:'test',title:'Test'},buildTest(L),true),open.length&&L>0?`<p class="heard">Nouveau dans ce niveau : ${open.map(e=>esc(e.title)).join(', ')}</p>`:'',
  r=>{const qs=runQs(r,make);if(!qs){runClear('maths');return mathsTestIntro()}runMaths({id:'test',title:'Test'},qs,true,r)})}
function maths(b,c){
 if(b==='test'||b==='jour')return mathsTestIntro();
 if(b!=='exercice')return catHome('maths');
 if(!c)return mathsThemes();
 let E=exList().find(x=>x.id===c);if(!E)return go('#maths/exercice');header(E.title,'#maths/exercice');
 const N=(C.maths||{}).count||10,qs=[],seen=new Set();let guard=0;
 const step=mStep(E.type),m=mStepMax(E.type,step);E=Object.assign({},E,{step});
 while(qs.length<N&&guard++<500){const q=make({t:E.type,m,lo:stepFloor(E.type,step,level('maths')),s:Math.floor(Math.random()*1e9)});if(seen.has(q.k))continue;seen.add(q.k);qs.push(q)}
 runMaths(E,qs,false)}

// test: the answers count (results, levels, mistakes to see again); otherwise it is practice.
function runMaths(E,qs,test,run){if(test&&!run)battleFit(qs.length);
 let i=0,typed='',ok=0,locked=false,unwire=null,secs=0;const res=[],day=today();leave=()=>{if(unwire)unwire()};tickStart();
 const R=test?runOpen(run,'maths','',qs.map(runSpec)):null;if(R&&run){i=run.i;ok=run.ok;secs=run.secs||0;[...run.res].forEach((c,j)=>res[j]=c==='1')}
 const dots=()=>`<div class="dots">${qs.map((_,j)=>`<span class="dot${j===i?' cur':''}${res[j]===true?' ok':res[j]===false?' no':''}"></span>`).join('')}</div>`;
 const head=q=>`${dots()}${q.cat&&test?`<div class="qcat">${q.icon} ${esc(q.cat)}</div>`:''}${q.recycled?`<div class="again">🔁 ${tt('On revoit une erreur')}</div>`:''}`;
 const draw=()=>{if(unwire)unwire();unwire=null;typed='';locked=false;const q=qs[i];
  window.__mathQ=q;window.__mathAnswer=q.a;
  if(q.money)return drawMoney(q);
  const kp=(q.cmp||q.choices)?null:keypad(d=>{if(locked||typed.length>=5)return;typed+=d;$('ans').textContent=typed},()=>{if(locked)return;typed=typed.slice(0,-1);$('ans').textContent=typed||' '},()=>answer(typed));
  view().innerHTML=`${head(q)}${q.l?`<div class="ql">${esc(q.l)}</div>`:''}${q.html||`<div class="q" id="qq">${esc(q.q)}</div>`}${q.say?`<div class="row"><button class="btn" id="qsay">🔊 ${tt('Écouter')}</button></div>`:''}
   ${q.choices?`<div class="choices">${q.choices.map(c=>`<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:q.cmp?`<div class="cmp">${['<','=','>'].map(s=>`<button data-c="${s}">${s}</button>`).join('')}</div>`:'<div class="answer" id="ans">&nbsp;</div>'}
   <div class="fb" id="fb"></div>${kp?kp.html:''}`;
  if(kp)unwire=kp.wire(view());else view().querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>answer(b.dataset.c));
  if(q.say){voxPre([q.say]);$('qsay').onclick=()=>speak(q.say,UI_VOICE,.8);setTimeout(()=>speak(q.say,UI_VOICE,.8),300)}};
 // Paying with coins: no running total on screen, she adds up in her head.
 const drawMoney=q=>{const sel=new Set();
  view().innerHTML=`${head(q)}<div class="ql">${esc(q.l)}</div><div class="target">${money(q.money.target)}</div>
   <div class="purse">${q.money.purse.map((v,j)=>`<button class="${v>=5?'bill b'+v:'coin c'+v}" data-j="${j}" aria-pressed="false">${money(v)}</button>`).join('')}</div>
   <div class="fb" id="fb"></div><div class="row"><button class="btn big ok" id="mok">✓ ${tt('Valider')}</button></div>`;
  const sum=()=>[...sel].reduce((a,j)=>a+q.money.purse[j],0);
  view().querySelectorAll('.purse button').forEach(b=>b.onclick=()=>{if(locked)return;const j=+b.dataset.j;sel.has(j)?sel.delete(j):sel.add(j);b.setAttribute('aria-pressed',sel.has(j))});
  $('mok').onclick=()=>{if(locked){next();return}if(!sel.size)return;answer(sum())}};
 function answer(v){if(locked){next();return}if(v===''||v==null)return;locked=true;const q=qs[i],right=String(v)===String(q.a);
  res[i]=right;if(right)ok++;beep(right);secs+=tick();track('reponse',{c:'maths',k:qKey(q),r:right,sec:tickLast,m:test?'test':'ex'});
  if(!right)logError('maths',q.cat||E.title,q.q||q.say||q.l||'',withUnit(v,q),(q.calc||['',q.a,'']).join(''),test);
  if(test){record(mKey(q.type),right);const mid=q.type+':'+q.k;
   if(right){if(q.recycled)missFix(MMISS,q.recycled)}else missAdd(MMISS,mid,{spec:q.spec});right?battleHit():battleMiss(q.type);runTick(R,i+1,ok,res.map(x=>x?'1':'0').join(''),secs)}
  if(q.cmp)$('qq').textContent=q.q.replace('?',v);
  else if(q.choices)view().querySelectorAll('[data-c]').forEach(b=>{if(b.dataset.c===String(v))b.classList.add(right?'ok':'no');if(!right&&b.dataset.c===String(q.a))b.classList.add('ok')});
  else if($('ans'))$('ans').classList.add(right?'ok':'no');
  const d=view().querySelectorAll('.dot')[i];if(d)d.classList.add(right?'ok':'no');
  const c=q.calc||['',q.a,''];
  $('fb').innerHTML=right?`<div class="say ok">${tt('Bravo !')}</div>`
   :`<div class="corr"><div class="say no">${tt('Pas tout à fait')}</div><div class="yours">${tt('Ta réponse :')} <s>${esc(withUnit(v,q))}</s></div>
     <div class="calc">${esc(c[0])}<b>${esc(c[1])}</b>${esc(c[2])}</div>${q.why?`<div class="why">💡 ${nbsp(esc(q.why))}</div>`:''}</div>
     <button class="btn main big" id="nx">${i===qs.length-1?tt('Fini ★'):tt('Suivant ▶')}</button>`;
  if(right){const at=i,fbAt=$('fb');setTimeout(()=>{if(i===at&&locked&&fbAt&&document.body.contains(fbAt)){if(test&&battle&&battle.dead)finish();else next()}},1300)}else{$('nx').onclick=next;$('fb').scrollIntoView({block:'nearest',behavior:'smooth'})}}
 function next(){i++;if(i<qs.length)draw();else finish()}
 function finish(){if(unwire)unwire();const n=res.filter(x=>x!=null).length;sessionDone('maths',test,n,ok,secs);
  if(test){const prev=store.get(dailyKey(day),null);if(!prev||ok>prev.ok)store.set(dailyKey(day),{ok,n});
   const ex=exList(),done=qs.slice(0,n),types=[...new Set(done.map(q=>q.type))];
   const rows=types.map(t=>{const e=ex.find(x=>x.type===t),js=done.map((q,j)=>q.type===t?j:-1).filter(j=>j>=0),good=js.filter(j=>res[j]).length;
    return `<tr class="${good===js.length?'ok':'no'}"><td>${MICON[t]||''} ${esc(e?e.title:t)}</td><td>${good} / ${js.length}</td></tr>`}).join('');
   return battleEnd(ok,n,()=>mathsTestIntro(),'#maths',`<table class="recap wide"><thead><tr><th>${tt('Thème')}</th><th>${tt('Juste')}</th></tr></thead><tbody>${rows}</tbody></table>`)}
  const last=(MSTEPS[E.type]||[1]).length-1,msg=exResult('maths',E.type,ok,qs.length,E.step||0,last,j=>lvlText(E.type,mStepMax(E.type,j))||tt('niveau {n}',{n:j+1}));
  endCard(ok,qs.length,'maths',E.id,()=>maths('exercice',E.id),'#maths/exercice',msg)}
 if(R&&run&&(i>=qs.length||battle.dead))finish();else draw()}

