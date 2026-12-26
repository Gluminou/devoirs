/* ---------- JEU-59: « La catapulte à peinture », the mini-game of the Orthographe ---------- */
/* Glums (22/12/2026): « pour le mini jeu de l'orthographe, un jeu fun »; he chose this one after playing a test page.
   A word is said and shown with its picture and a hole; four monsters on swings (three before CON-141) each hold a way to write the missing
   sound; she pulls the slingshot and throws a ball of paint at the right one. The child never sees a whole word badly
   written. A right one falls, painted, and its letters fly into the word; a wrong one leaves with its swing and the paint
   splashes the screen. After 8 words, a paint battle of 12 seconds: every tap throws a ball. Nothing to lose.
   The words are those of the Lecture packs (their voice and their drawing are already in the app): nothing to record
   but the rule. Function declarations only: miniName() and the unlocks read MINI before this file runs. */
// before|right letters|after|drawing (art/lw)|three other ways to write the same sound (CON-141: four swings), by step of difficulty;
// never one that makes a real word of the same sound (« ballons », « tee », « beard », « short »)
function cataWords(){return {fr:[
 'cha|t||1f431|d,s,x m|o|to|1f3cd|au,eau,ô v|é|lo|1f6b2|è,ê,ai r|o|be|1f457|au,eau,ô lou|p||1f43a|t,d,x |é|cole|1f3eb|è,ê,ai li|t||1f6cf|p,d,x r|o|se|1f339|au,eau,ô b|é|bé|1f476|è,ê,ai sa|c||1f392|k,q,ck t|o|mate|1f345|au,eau,ô p|o|mme|1f34e|au,eau,ô rob|o|t|1f916|au,eau,ô |k|oala|1f428|c,qu,q',
 'm|ai|son|1f3e0|è,ei,ê bat|eau||26f5|au,o,ô ois|eau||1f426|au,o,ô cad|eau||1f381|au,o,ô |c|itron|1f34b|s,ss,ç |g|irafe|1f992|j,ge,gg lap|in||1f430|ain,un,ein tr|ain||1f686|in,un,ein ball|on||1f388|om,ont,ond mout|on||1f411|om,ont,ond b|on|bon|1f36c|om,ont,ond sav|on||1f9fc|om,ont,ond r|oi||1f934|oua,wa,oy va|ch|e|1f404|sh,j,sch ét|oi|le|2b50|oua,wa,oy sap|in||1f332|ain,un,ein',
 'p|ain||1f35e|in,un,ein m|ain||270b|in,un,ein chap|eau||1f452|au,o,ô gât|eau||1f382|au,o,ô mant|eau||1f9e5|au,o,ô d|au|phin|1f42c|o,eau,ô ch|au|ssure|1f45f|o,eau,ô poi|ss|on|1f41f|s,ç,sc ta|ss|e|2615|s,c,ç gla|ç|on|1f9ca|c,ss,s serp|en|t|1f40d|an,em,am d|en|t|1f9b7|an,em,am |gu|itare|1f3b8|g,j,gh fr|ai|se|1f353|è,ei,ê n|ei|ge|2744|è,ai,ê',
 'éléph|an|t|1f418|en,am,em ch|am|pignon|1f344|an,en,em sol|eil||2600|eille,ei,eye ab|eille||1f41d|eil,ei,eye or|eille||1f442|eil,ei,eye gren|ouille||1f438|ouil,ouye,ouy citr|ouille||1f383|ouil,ouye,ouy pap|ill|on|1f98b|y,il,i f|euille||1f343|euil,eille,euye cra|y|on|270f|ill,i,il cana|rd||1f986|r,re,rt'],
 en:[
 '|c|at|1f431|k,ck,q du|ck||1f986|k,c,q so|ck||1f9e6|k,c,q clo|ck||23f0|k,c,q |k|ing|1f934|c,ck,q be|ll||1f514|l,le,el fi|sh||1f41f|ch,s,ss |sh|ip|1f6a2|ch,s,sch |sh|ell|1f41a|ch,s,sch |ch|ick|1f424|sh,tch,tsh bu|s||1f68c|ss,z,ce bo|x||1f4e6|ks,cks,cs',
 'r|ai|n|1f327|ay,a,ae tr|ai|n|1f686|ay,a,ae sn|ai|l|1f40c|ay,a,ae sh|ee|p|1f411|ea,e,ie tr|ee||1f333|ea,y,ie b|ee||1f41d|ea,y,ie s|ee|d|1f331|ea,e,ie m|oo|n|1f319|ue,ew,ou sp|oo|n|1f944|ue,ew,ou b|oa|t|26f5|ow,oe,oh g|oa|t|1f410|ow,oe,oh c|oa|t|1f9e5|ow,oe,oh s|oa|p|1f9fc|ow,oe,oh st|ar||2b50|a,or,arr c|or|n|1f33d|aw,ore,oor sh|ar|k|1f988|a,or,arr',
 'c|ow||1f42e|ou,au,aow |ow|l|1f989|ou,au,aow h|ou|se|1f3e0|ow,au,aow m|ou|se|1f42d|ow,au,aow cl|ou|d|2601|ow,au,aow c|oi|n|1fa99|oy,oe,oye b|oy||1f466|oi,oe,oye t|oy||1f9f8|oi,oe,oye b|ir|d|1f426|er,ur,or g|ir|l|1f467|er,ur,or sh|ir|t|1f455|er,ur,ear c|a|ke|1f382|ai,ay,ei sn|a|ke|1f40d|ai,ay,ei b|i|ke|1f6b2|ie,igh,y k|i|te|1fa81|ie,igh,y b|o|ne|1f9b4|oa,ow,oh r|o|se|1f339|oa,ow,oh',
 '|ph|one|1f4f1|f,ff,gh dol|ph|in|1f42c|f,ff,gh |wh|ale|1f433|w,wr,ww l|igh|t|1f4a1|ie,i,y l|ea|f|1f343|ee,e,ei t|ea||1f375|ey,ie,ei ch|air||1fa91|are,ear,aire t|oo|th|1f9b7|ue,ew,ou b|oo|k|1f4d6|u,ou,ue ra|bb|it|1f430|b,dd,p']}}
function cataLang(){return UIL==='en'?'en':'fr'} // Orthographe has no word in Mandarin yet: the French ones there
function cataList(l){const T=cataWords()[cataLang()];return T[l].split(' ').map(x=>{const [a,g,z,im,w]=x.split('|');return {a,g,z,im,w:w.split(','),say:a+g+z}})}
// the words of a game: 5 of the step of this level, 3 of the steps before (step 0 has only its own)
function cataPick(lv,n=8){const s=lv>=9?3:Math.floor(lv/3),now=shuffle(cataList(s)),old=shuffle(Array.from({length:s},(_,i)=>cataList(i)).flat());
 return shuffle([...now.slice(0,n-Math.min(3,old.length)),...old.slice(0,3)]).slice(0,n)}
function cataRule(){return tt('Écoute le mot, tire sur la balle et vise le monstre qui porte les bonnes lettres !')}
function cataGoal(l){return l<6?5:6}

// the page of the game: the rule, the levels, « Jouer ! »; the game itself fills the screen
function miniCatapulte(cat){const say=cataRule();
 view().innerHTML=`<div class="minigame catap">${miniGuide(say)}${miniLevels('catapulte')}<div class="catapic"><img src="art/mon/orthographe-1.webp" alt="" draggable="false"><img src="art/mon/orthographe-3.webp" alt="" draggable="false"><img src="art/mon/orthographe-4.webp" alt="" draggable="false"></div>
  <button class="btn main big" id="cgo">${tt('Jouer !')}</button></div>`;
 speak(say,UI_VOICE,.9);miniLevelsWire('catapulte',()=>miniCatapulte(cat));$('cgo').onclick=()=>{hush();cataPlay(cat)}}

function cataPlay(cat){
 const lv=miniLv('catapulte'),list=cataPick(lv),lang=cataLang()==='en'?'en-GB':'fr-FR',BATTLE=12,INK='#2A2340',PAINT=['#ff4f8b','#ffb400','#23b5d3','#7ac143','#9b5de5','#ff6b35','#2f7bff'];
 const sway=.09+lv*.018,speed=.85+lv*.075,DOTS=Math.max(8,26-lv*2),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const u=(a,b)=>a+Math.random()*(b-a),img=s=>{const i=new Image();i.src=s;return i};
 // the monsters she has met in Orthographe (the first ten at least)
 const MON=shuffle(Array.from({length:Math.max(10,Math.min(48,level('orthographe')+1))},(_,i)=>i)).slice(0,10).map(i=>img(`art/mon/orthographe-${i}.webp`)),ROOM=img('art/decor/orthographe-2.webp');list.forEach(w=>img(`art/lw/${w.im}.webp`));
 const old=$('cata');if(old)old.remove();
 const el=document.createElement('div');el.id='cata';el.className='cata';el.innerHTML=`<canvas></canvas><button class="cataq" type="button" aria-label="${esc(tt('Quitter le jeu'))}">✕</button>
  <div class="catah"><div class="catac" hidden><img alt="" draggable="false"><span class="cataw" lang="${lang}"></span><button class="catas" type="button" aria-label="${esc(tt('Réécouter le mot'))}">${ico('speaker')}</button></div><div class="catad"></div><div class="mclockw catat" hidden><i></i></div><b class="catan" hidden>0</b></div><div class="catax" aria-live="polite"></div>`;
 document.body.appendChild(el);document.documentElement.classList.add('cataon');
 const q=s=>el.querySelector(s),cv=q('canvas'),cx=cv.getContext('2d'),card=q('.catac');
 let live=true,mode='wait',W=0,H=0,R=1,S=100,wall=document.createElement('canvas'),wx=wall.getContext('2d'),swings=[],balls=[],bits=[],glass=[],jumpers=[],pull=null,colour=pick(PAINT),wi=0,first=true,clean=0,hits=0,busy=false,tries=0,left=0,spawn=0,shake=0,T=0,amp=0,last=0;
 const later=(f,ms)=>setTimeout(()=>{if(live)f()},ms),sayWord=()=>{if(live&&list[wi])speak(list[wi].say,lang,.8)};
 const stop=()=>{live=false;removeEventListener('resize',size);removeEventListener('hashchange',stop);document.documentElement.classList.remove('cataon');hush();el.remove()};
 const sling=()=>({x:W/2,y:H-Math.max(104,H*.21)}),reach=()=>Math.min(H-sling().y-S*.24,130),G=()=>H*2.1;

 function size(){if(W&&phoneTurned())return;const before=wall,was=W;W=innerWidth;H=innerHeight;R=Math.min(2,devicePixelRatio||1);cv.width=W*R;cv.height=H*R;
  wall=document.createElement('canvas');wall.width=W*R;wall.height=H*R;wx=wall.getContext('2d');if(was)wx.drawImage(before,0,0,wall.width,wall.height);wx.scale(R,R);S=Math.max(58,Math.min(W/5.6,H*.19,150));place()} // CON-141: four swings, so a smaller S (the hit boxes never overlap)
 // four swings (CON-141), side by side at different heights; the swing never takes a sign out of a narrow screen
 function place(){const n=swings.length||4,gap=Math.min((W-S*.4)/n,S*2.1),edge=(n-1)/2*gap;amp=Math.min(sway,Math.max(.04,(W/2-edge-S*.6)/(H*.52)));swings.forEach((s,i)=>{s.px=W/2+(i-(n-1)/2)*gap;s.len=H*(.40+[.03,.13,0,.09][(i+s.k)%4])+(H<620?20:0)})}
 function newWord(){const w=list[wi];busy=false;first=true;mode='play';card.hidden=false;q('.catac img').src=`art/lw/${w.im}.webp`;q('.cataw').innerHTML=`${esc(w.a)}<i class="catag">?</i>${esc(w.z)}`;
  q('.catad').innerHTML=list.map((_,i)=>`<i${i<wi?` style="background:${PAINT[i%7]}"`:''}></i>`).join('');
  const m=shuffle(MON),ph=u(0,6);swings=shuffle([w.g,...w.w]).map((t,i)=>({t,good:t===w.g,im:m[i],k:wi,ph:ph+i*.25,drop:-1,state:'in',sq:0}));place();later(sayWord,350)}
 const pos=s=>{const a=Math.sin(T*speed*1.5+s.ph)*amp,l=s.len*(1+s.drop);return{a,x:s.px+Math.sin(a)*l,y:Math.cos(a)*l}};
 // the monster (a circle) or its sign (a box)
 const touches=(s,x,y)=>{const p=pos(s),r=S*.17;return Math.hypot(x-p.x,y-(p.y-S*.42))<S*.46+r||(Math.abs(x-p.x)<S*.46+r&&y>p.y-r&&y<p.y+S*.7+r)};
 function hit(s,b){const p=pos(s);b.dead=true;s.sq=1;
  if(!s.good){first=false;s.state='out';sfx('flee');sfx('slap');glass.push({x:Math.max(S,Math.min(W-S,p.x+u(-60,60))),y:H*u(.42,.6),r:S*1.1,col:b.col,t:0});later(()=>{if(!busy)sayWord()},900);return}
  busy=true;if(first)clean++;Object.assign(s,{state:'fall',fx:p.x,fy:p.y,vx:b.vx*.35,vy:-H*.75,rot:0,paint:b.col});splat(wx,p.x,p.y-S*.3,S*u(.62,.8),b.col);burst(p.x,p.y-S*.3,b.col,30);shake=calm?0:1;sfx('slap');sfx('ok');
  swings.forEach(o=>{if(o!==s)o.state='out'});fly(s.t,p.x,p.y+S*.2);later(sayWord,700);later(()=>{wi++;if(wi<list.length)newWord();else battle()},2100)}
 // the letters of the sign go into the hole of the word
 function fly(t,x,y){const g=q('.catag'),r=g.getBoundingClientRect(),e=document.createElement('div');e.className='cataf';e.textContent=t;el.appendChild(e);e.style.left=x-e.offsetWidth/2+'px';e.style.top=y-e.offsetHeight/2+'px';
  const end=()=>{e.remove();g.textContent=t;g.classList.add('ok');if(live)sfx('coin')};
  e.animate([{transform:'scale(1)'},{transform:'scale(1.6) rotate(-8deg)',offset:.3},{transform:`translate(${r.x+r.width/2-x}px,${r.y+r.height/2-y}px) scale(.9)`}],{duration:650,easing:'ease-in-out'}).onfinish=end}
 function shout(t,ms){const e=q('.catax');e.textContent=t;e.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.1)',offset:.2},{opacity:1,transform:'scale(1)',offset:.85},{opacity:0,transform:'scale(1.2)'}],{duration:ms})}

 // the battle: monsters jump up, a tap throws a ball there
 function battle(){mode='wait';swings=[];card.hidden=true;q('.catad').innerHTML='';shout(tt('Bataille de peinture !'),1600);sfx('open');
  later(()=>{shout(tt('Touche les monstres !'),1200);mode='battle';left=BATTLE;spawn=0;q('.catat').hidden=false;q('.catan').hidden=false;q('.cataq').hidden=true},1500)}
 function leap(){const x=u(S*.7,W-S*.7),g=H*1.15;jumpers.push({im:pick(MON),x,y:H+S*.6,vx:(W/2-x)*u(.05,.4),vy:-Math.sqrt(2*g*H*u(.5,.72)),g,rot:u(-.3,.3),vr:u(-1.4,1.4)})}
 function land(b){let n=0;jumpers.forEach(j=>{if(!j.paint&&Math.hypot(j.x-b.tx,j.y-b.ty)<S*.72){j.paint=b.col;j.vy=-H*.55;j.vr*=6;n++}});splat(wx,b.tx,b.ty,S*u(.38,.58),b.col);sfx(n?'hit':'slap');if(n){hits+=n;q('.catan').textContent=hits;burst(b.tx,b.ty,b.col,16)}}
 function finish(){mode='wait';q('.catat').hidden=true;q('.catan').hidden=true;shout(tt('Quelle belle peinture !'),2200);
  later(()=>{stop();miniEnd('catapulte',clean*5+hits,()=>cataPlay(cat),pl(clean,tt('{n} mot du premier coup',{n:clean}),tt('{n} mots du premier coup',{n:clean}))+' · '+pl(hits,tt('{n} monstre touché',{n:hits}),tt('{n} monstres touchés',{n:hits}))+' · '+tt('{n} points',{n:clean*5+hits}),clean>=cataGoal(lv))},2200)}

 // aiming: the ball leaves on the other side of the pull, harder when pulled further
 const held=p=>{const s=sling(),d=Math.hypot(p.x-s.x,p.y-s.y),k=d>reach()?reach()/d:1;return{x:s.x+(p.x-s.x)*k,y:s.y+(p.y-s.y)*k}};
 const speedOf=p=>{const s=sling(),dx=s.x-p.x,dy=s.y-p.y,d=Math.hypot(dx,dy)||1,v=Math.sqrt(2*G()*H*.92)*(.35+.65*Math.min(1,d/reach()));return{vx:dx/d*v,vy:dy/d*v,d}};
 cv.addEventListener('pointerdown',e=>{const s=sling();if(mode==='battle'){balls.push({x:s.x,y:s.y,sx:s.x,sy:s.y,tx:e.clientX,ty:e.clientY,t:0,col:colour,tap:true});colour=pick(PAINT);sfx('swish');return}
  if(mode!=='play'||busy||Math.hypot(e.clientX-s.x,e.clientY-s.y)>Math.max(110,S))return;pull={x:e.clientX,y:e.clientY,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(x){}});
 cv.addEventListener('pointermove',e=>{if(pull&&e.pointerId===pull.id){pull.x=e.clientX;pull.y=e.clientY}});
 cv.addEventListener('pointerup',e=>{if(!pull||e.pointerId!==pull.id)return;const p=held(pull),v=speedOf(p),s=sling();pull=null;if(busy||mode!=='play'||v.d<18)return;tries++;balls.push({x:s.x,y:s.y,vx:v.vx,vy:v.vy,t:0,col:colour});sfx('swish');colour=pick(PAINT.filter(c=>c!==colour))});
 cv.addEventListener('pointercancel',()=>{pull=null});
 q('.catas').onclick=()=>{if(mode==='play')sayWord()};q('.cataq').onclick=()=>{stop();miniCatapulte(cat)};

 // paint: a round blot with drops around it and drips under it
 function splat(c,x,y,r,col){c.save();c.translate(x,y);c.fillStyle=col;const n=13,o=u(0,6),P=[];for(let i=0;i<n*2;i++){const a=o+i*Math.PI/n,k=r*(i%2?u(.66,.76):u(.86,1.18));P.push([Math.cos(a)*k,Math.sin(a)*k])}
  const mid=i=>{const p=P[i%P.length],z=P[(i+1)%P.length];return[(p[0]+z[0])/2,(p[1]+z[1])/2]};c.beginPath();c.moveTo(...mid(0));for(let i=1;i<=P.length;i++)c.quadraticCurveTo(...P[i%P.length],...mid(i));c.closePath();c.fill();
  const dot=(a,d,k)=>{c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d,r*k,0,7);c.fill()};for(let i=0;i<9;i++)dot(u(0,7),r*u(1.25,1.9),u(.05,.17));
  for(let i=0;i<3;i++){const w=r*u(.07,.12),x0=u(-.5,.5)*r,l=r*u(.9,1.7);c.fillRect(x0-w,0,w*2,l);c.beginPath();c.arc(x0,l,w,0,7);c.fill()}
  c.fillStyle='rgba(255,255,255,.38)';c.beginPath();c.ellipse(-r*.32,-r*.36,r*.2,r*.11,-.6,0,7);c.fill();c.restore()}
 function burst(x,y,col,n){for(let i=0;i<n;i++){const a=u(0,7),v=u(.2,.85)*H;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-H*.3,r:u(3,9),col:i%4?col:pick(PAINT),t:0})}}
 function box(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()} // roundRect is missing before iPadOS 16
 function mon(im,x,y,h,rot,sq,paint){if(!im.naturalWidth)return;const w=h*im.naturalWidth/im.naturalHeight;cx.save();cx.translate(x,y);cx.rotate(rot);cx.scale(1+sq*.22,1-sq*.22);cx.drawImage(im,-w/2,-h/2,w,h);
  if(paint){cx.fillStyle=paint;[[-.08,-.12,.2],[.13,.05,.15],[-.17,.12,.12],[.05,.24,.1],[.2,-.17,.07],[-.25,-.06,.06]].forEach(([a,b,r])=>{cx.beginPath();cx.arc(a*h,b*h,r*h,0,7);cx.fill()})}cx.restore()}
 function ball(x,y,r,col){cx.fillStyle=col;cx.strokeStyle=INK;cx.lineWidth=3;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.65)';cx.beginPath();cx.ellipse(x-r*.35,y-r*.4,r*.25,r*.15,-.6,0,7);cx.fill()}
 // a line with the ink outline of the app's drawings
 function cord(path,w,col,edge){[[INK,w+edge],[col,w]].forEach(([c,l])=>{cx.strokeStyle=c;cx.lineWidth=l;cx.beginPath();path();cx.stroke()})}
 function drawSwing(s){const p=pos(s),rope=S*.42,here=s.state!=='fall',f=s.t.length>4?.24:s.t.length>3?.3:.42;cx.save();cx.lineCap='round';cx.translate(p.x,p.y);cx.rotate(-p.a);
  cord(()=>{[-rope,rope].forEach(x=>{cx.moveTo(x,0);cx.lineTo(x,-H)})},3.5,'#d9a566',3.5);if(here)mon(s.im,0,-S*.44,S*.98,0,Math.sin(s.sq*9)*s.sq);
  cx.fillStyle='#b8743c';cx.strokeStyle=INK;cx.lineWidth=3;box(-S*.52,-S*.05,S*1.04,S*.12,5);cx.fill();cx.stroke();
  if(here){cx.beginPath();[-S*.25,S*.25].forEach(x=>{cx.moveTo(x,S*.07);cx.lineTo(x,S*.16)});cx.stroke();cx.fillStyle='#fff8ea';box(-S*.46,S*.15,S*.92,S*.56,12);cx.fill();cx.stroke();cx.fillStyle=INK;cx.font=`700 ${S*f}px Andika,sans-serif`;cx.textAlign='center';cx.fillText(s.t,0,S*(.43+f*.29))}
  cx.restore();if(!here)mon(s.im,s.fx,s.fy-S*.44,S*.98,s.rot,0,s.paint)}
 function drawSling(){const s=sling(),ready=mode==='play'&&!busy,p=pull?held(pull):{x:s.x,y:s.y+(ready?Math.sin(T*3)*2:0)},w=S*.34,top=s.y-S*.1,band=x=>cord(()=>{cx.moveTo(x,top);cx.lineTo(p.x,p.y)},6,'#e0574f',5);cx.lineCap=cx.lineJoin='round';
  if(ready)band(s.x+w);
  cord(()=>{cx.moveTo(s.x-w,top);cx.quadraticCurveTo(s.x-w,s.y+S*.36,s.x,s.y+S*.42);cx.quadraticCurveTo(s.x+w,s.y+S*.36,s.x+w,top);cx.moveTo(s.x,s.y+S*.42);cx.lineTo(s.x,H+20)},S*.23-7,'#a5642f',7);
  if(mode==='battle')ball(s.x,s.y,S*.2,colour);if(!ready)return;
  if(pull){const v=speedOf(p);if(v.d>18)for(let i=1;i<=DOTS;i++){const t=i*.045,x=s.x+v.vx*t,y=s.y+v.vy*t+G()*t*t/2;if(y>H||swings.some(o=>o.state==='in'&&touches(o,x,y)))break;cx.fillStyle='#fff';cx.strokeStyle=INK;cx.lineWidth=2;cx.beginPath();cx.arc(x,y,Math.max(2.5,7-i*.17),0,7);cx.fill();cx.stroke()}}
  band(s.x-w);ball(p.x,p.y,S*.2,colour);
  // before her first throw, a finger shows the pull
  if(!pull&&!tries){const k=(T%1.9)/1.9,e=1-Math.pow(1-Math.min(1,k/.65),2),h=S*.5;cx.save();cx.globalAlpha=k>.8?(1-k)*5:1;cx.translate(s.x+S*.34*e,s.y+reach()*.8*e+S*.08);cx.rotate(-.35);cx.lineWidth=6;cx.strokeStyle=INK;cx.fillStyle='#ffe0c2';
   const F=[[-h*.12,0,h*.24,h*.6,h*.12],[-h*.3,h*.42,h*.68,h*.5,h*.2]];F.forEach(a=>{box(...a);cx.stroke()});F.forEach(a=>{box(...a);cx.fill()});cx.restore()}}

 function step(dt){T+=dt;shake=Math.max(0,shake-dt*3.5);
  swings.forEach(s=>{s.sq=Math.max(0,s.sq-dt*1.8);if(s.state==='in')s.drop+=(0-s.drop)*Math.min(1,dt*5);else if(s.state==='out'){if(s.drop>-1.6&&s.sq<=.55)s.drop-=dt*2.2}else{s.vy+=G()*dt;s.fx+=s.vx*dt;s.fy+=s.vy*dt;s.rot+=dt*9}});
  balls.forEach(b=>{b.t+=dt;if(b.tap){const k=Math.min(1,b.t/.2);b.x=b.sx+(b.tx-b.sx)*k;b.y=b.sy+(b.ty-b.sy)*k-Math.sin(k*3.1)*30;if(k>=1){b.dead=true;land(b)}return}
   b.vy+=G()*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(!busy){const s=swings.find(s=>s.state==='in'&&touches(s,b.x,b.y));if(s)hit(s,b)}
   // a ball that touches nobody paints the wall
   if(!b.dead&&((b.vy>0&&(b.t>1.05||b.y>H*.7))||b.x<0||b.x>W)){b.dead=true;if(b.y<H){splat(wx,Math.max(10,Math.min(W-10,b.x)),b.y,S*u(.3,.42),b.col);sfx('slap')}}});
  balls=balls.filter(b=>!b.dead);bits.forEach(b=>{b.t+=dt;b.vy+=G()*dt;b.x+=b.vx*dt;b.y+=b.vy*dt});bits=bits.filter(b=>b.y<H+20&&b.t<2);glass.forEach(g=>{g.t+=dt});glass=glass.filter(g=>g.t<1.7);
  jumpers.forEach(j=>{j.vy+=j.g*dt;j.x+=j.vx*dt;j.y+=j.vy*dt;j.rot+=j.vr*dt});jumpers=jumpers.filter(j=>j.y<H+S||j.vy<0);
  if(mode==='battle'){left-=dt;spawn-=dt;q('.catat i').style.width=Math.max(0,left/BATTLE*100)+'%';if(spawn<=0&&left>.8){leap();if(Math.random()<.4)leap();spawn=u(.38,.7)}if(left<=0&&!balls.length)finish()}}
 function draw(){cx.setTransform(R,0,0,R,0,0);if(shake)cx.translate(Math.sin(T*70)*9*shake,Math.cos(T*61)*7*shake);
  if(ROOM.naturalWidth){const k=Math.max((W+30)/ROOM.naturalWidth,(H+30)/ROOM.naturalHeight),w=ROOM.naturalWidth*k,h=ROOM.naturalHeight*k;cx.drawImage(ROOM,(W-w)/2,(H-h)*.6,w,h)}
  cx.drawImage(wall,0,0,W,H);swings.forEach(drawSwing);jumpers.forEach(j=>mon(j.im,j.x,j.y,S*1.1,j.rot,0,j.paint));drawSling();
  bits.forEach(b=>{cx.fillStyle=b.col;cx.beginPath();cx.arc(b.x,b.y,b.r,0,7);cx.fill()});balls.forEach(b=>ball(b.x,b.y,S*(b.tap?.2:Math.max(.15,.2-b.t*.05)),b.col));
  // the paint on the screen: it slides down and goes
  glass.forEach(g=>{if(!g.c){g.c=document.createElement('canvas');g.c.width=g.c.height=g.r*5;splat(g.c.getContext('2d'),g.r*2.5,g.r*2.2,g.r,g.col)}const z=g.r*5*Math.min(1,g.t*9);cx.globalAlpha=g.t>1.1?Math.max(0,1-(g.t-1.1)/.6):.94;cx.drawImage(g.c,g.x-z/2,g.y-z/2+Math.max(0,g.t-.3)*H*.13,z,z);cx.globalAlpha=1})}
 function loop(t){if(!live)return;if(!el.isConnected)return stop();const dt=Math.min(.033,(t-last)/1000||0);last=t;if(phoneTurned())return requestAnimationFrame(loop);step(dt);if(live){draw();requestAnimationFrame(loop)}}
 addEventListener('resize',size);addEventListener('hashchange',stop);size();newWord();requestAnimationFrame(loop);
 window._cata={state:()=>({mode,wi,busy,clean,hits,n:list.length,S,balls:balls.length,swings:swings.map(s=>({t:s.t,good:s.good,state:s.state,...pos(s)}))}),sling,reach,speedOf,touches:(i,x,y)=>touches(swings[i],x,y),G}} // for the checks
