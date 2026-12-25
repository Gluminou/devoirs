/* ---------- CON-99: the trip around the world (geography, optional) ----------
   Glums (25/12, from ChatGPT's suggestions): the cities and the flags become a walk. Four stops among the nine big
   cities of the world map (four different continents when it can): she touches the continent of the city (a wrong one
   brings the continent's clue, its GFACT sentence), the map comes closer to that continent, she touches the country,
   the map comes closer again and her pin drops on the city, with its sentence and its flag, kept in the passport at
   the top. No score, no level, never in a fight: a walk for pleasure, opened with the continents (French app only,
   like the flags and capitals). New sentences speak only once recorded (voyageSayAll); until then they are written. */
const VOY=[['paris','fr','eu'],['newyork','us','amn'],['tokyo','jp','as'],['lecaire','eg','af'],['saopaulo','br','ams'],['sydney','au','oc'],['mexico','mx','amn'],['hongkong','cn','as'],['lagos','ng','af']];
// the view of each continent, about as wide as the world map is (960 x 500), so the map keeps its shape
const VOY_VIEW={eu:[405,30,200,104],as:[520,78,365,190],af:[305,132,442,230],oc:[690,248,270,140],amn:[75,30,355,185],ams:[190,222,384,200]};
const voyOpen=()=>UIL==='fr'&&!!window.GEO&&!geoDebut()&&kindLevels('continents').some(a=>a<=level('geo'));
const voyQ1=v=>tt('Où est la ville {d} ? Touche son continent.',{d:gname(v).d});
const voyQ2=c=>tt('Bravo ! Maintenant, touche {p}.',{p:gname(c).a});
const voyEnd=()=>tt('Bravo, tu as fait le tour du monde ! Voici les drapeaux de ton voyage.');
function voyageSayAll(){return [...VOY.flatMap(([v,c])=>[voyQ1(v),voyQ2(c)]),voyEnd()]}
function voySay(t){if(typeof hush==='function')hush();if(t&&voxHas(t,UI_VOICE))speak(t,UI_VOICE)}
// the viewBox slides from where it is to `to` (instant when the device asks for less motion)
function voyZoom(svg,to,ms){return new Promise(res=>{const b=svg.viewBox.baseVal,from=[b.x,b.y,b.width,b.height],t0=performance.now(),rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const f=now=>{if(!svg.isConnected)return res();const t=rm?1:Math.min(1,(now-t0)/ms),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  svg.setAttribute('viewBox',from.map((a,j)=>(a+(to[j]-a)*e).toFixed(2)).join(' '));t<1?requestAnimationFrame(f):res()};requestAnimationFrame(f)})}
// around a country: the biggest piece of it (not its far islands), with room, in the shape of the map
function voyBox(id){const r=GEO.regions.find(x=>x.id===id);if(!r)return null;let best=null;
 r.d.split('M').filter(Boolean).forEach(p=>{const n=p.match(/-?\d+(\.\d+)?/g)||[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let j=0;j+1<n.length;j+=2){const x=+n[j],y=+n[j+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const a=(x1-x0)*(y1-y0);if(isFinite(a)&&(!best||a>best.a))best={a,x0,y0,x1,y1}});if(!best)return null;
 const w=Math.max((best.x1-best.x0)*1.9,(best.y1-best.y0)*1.9*1.92,40),h=w/1.92;return [(best.x0+best.x1-w)/2,(best.y0+best.y1-h)/2,w,h]}
function voyage(){header(tt('Le voyage autour du monde'),'#geo/exercice');if(!voyOpen())return geoThemes();
 const all=shuffle(VOY.map(([v,c,w])=>({v,c,w,k:contOf(c)}))),st=[];
 all.forEach(s=>{if(st.length<4&&!st.some(x=>x.k===s.k))st.push(s)});all.forEach(s=>{if(st.length<4&&!st.includes(s))st.push(s)});
 let i=0;
 const pass=()=>`<div class="voypass" aria-label="${esc(tt('Ton passeport'))}">${st.map((s,j)=>`<span class="voyst${j<i?' done':j===i?' now':''}">${j<i?`<img src="flags/${s.c}.svg" alt="${esc(gname(s.c).n)}">`:''}</span>`).join('')}</div>`;
 const draw=(say,map,foot)=>{view().innerHTML=`<div class="voy">${pass()}<div class="lq voyq"><span id="voytx">${esc(say)}</span><button class="btn" id="voysay" aria-label="${esc(tt('Réécouter'))}">🔊</button></div>
  <div class="mapbox">${map}</div><p class="voyfact" id="voyfact" hidden></p><div class="row voyfoot" id="voyfoot">${foot||''}</div></div>`;
  let cur=say;$('voysay').onclick=()=>voySay(cur);voySay(say);const svg=view().querySelector('svg.map');if(svg)mapLift(svg);
  return {svg,say:t=>{cur=t;$('voytx').textContent=t;voySay(t)}}};
 const fact=t=>{const p=$('voyfact');if(!p||!t)return;p.textContent=t;p.hidden=false;voySay(t)};
 const flash=r=>{r.classList.add('bad');setTimeout(()=>r.classList.remove('bad'),600)};
 function step1(){const s=st[i];const D=draw(voyQ1(s.v),mapSVG({view:'world',tap:true,mode:'cont'}),`<button class="btn" id="voyhint">${tt('Un indice')}</button>`),svg=D.svg;
  $('voyhint').onclick=()=>fact(GFACT[s.k]);
  svg.onclick=e=>{const r=e.target.closest('.rg');if(!r||svg.classList.contains('solved'))return;
   if(r.dataset.c!==s.k){beep(false);flash(r);return fact(GFACT[s.k])}
   beep(true);svg.classList.add('solved');svg.querySelectorAll(`.rg[data-c="${s.k}"]`).forEach(p=>p.classList.add('good'));setTimeout(step2,800)}}
 function step2(){const s=st[i];let miss=0;GEO.views.voy=VOY_VIEW[s.w];
  const D=draw(voyQ2(s.c),mapSVG({view:'voy',tap:true}),''),svg=D.svg;svg.setAttribute('viewBox',GEO.views.world.join(' '));voyZoom(svg,VOY_VIEW[s.w],1100);
  svg.onclick=e=>{const r=e.target.closest('.rg');if(!r||svg.classList.contains('solved'))return;
   if(r.dataset.id!==s.c){beep(false);flash(r);if(++miss>=2){const g=svg.querySelector(`.rg[data-id="${s.c}"]`);if(g)g.classList.add('voyhelp')}return}
   beep(true);svg.classList.add('solved');r.classList.add('good');arrive(svg)}}
 function arrive(svg){const s=st[i],b=voyBox(s.c);$('voyfoot').innerHTML='';
  (b?voyZoom(svg,b,1100):Promise.resolve()).then(()=>{if(!svg.isConnected)return;mapReward(svg,{pinF:s.v});sfx('pop');i++;
   const box=view().querySelector('.voypass');if(box)box.outerHTML=pass();
   $('voytx').textContent=GFACT[s.v]||gname(s.v).n;voySay(GFACT[s.v]);
   $('voyfoot').innerHTML=`<div class="voyarr"><img class="voyflag" src="flags/${s.c}.svg" alt=""><span>${tt('Le drapeau {d}',{d:esc(gname(s.c).d)})}</span></div><button class="btn main big" id="voynext">${i<st.length?tt('Étape suivante'):tt('Fin du voyage')}</button>`;
   $('voynext').onclick=()=>{sfx('pop');i<st.length?step1():end()}})}
 function end(){const say=voyEnd();view().innerHTML=`<div class="voy voyend">${pass()}<div class="lq voyq"><span>${esc(say)}</span><button class="btn" id="voysay" aria-label="${esc(tt('Réécouter'))}">🔊</button></div>
  <div class="voyflags">${st.map(s=>`<figure><img src="flags/${s.c}.svg" alt=""><figcaption>${esc(gname(s.v).n)}</figcaption></figure>`).join('')}</div>
  <div class="row"><button class="btn main big" id="voyagain">${tt('Refaire un voyage')}</button><button class="btn big" id="voydone">${tt('Terminer')}</button></div></div>`;
  $('voysay').onclick=()=>voySay(say);voySay(say);$('voyagain').onclick=()=>voyage();$('voydone').onclick=()=>go('#geo/exercice')}
 step1()}
