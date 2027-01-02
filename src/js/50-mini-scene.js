/* ---------- JEU-160, JEU-161: the stage shared by the full-screen mini-games ---------- */
/* A canvas over the whole screen, its clock, its bits of confetti, the big words, the drawing helpers of the art
   direction (plum outline, flat fill, one darker shade bottom right, one white highlight top left, white border). */
const MS_INK='#2B1E3F',MS_PARTY=['#F472B6','#FDE047','#38BDF8','#22C55E','#7C3AED','#F97316','#E5484D'];
// host (JEU-168): the stage is only shown inside this box, on the poster of the game; nobody touches it, it goes with the page
// any(): every finger counts (taps, cuts); otherwise one finger plays at a time
function miniStage({cls,hud,onQuit,size,step,draw,down,move,up,host,any}){
 const old=document.getElementById('mstage');if(old)old.remove();
 const el=document.createElement('div');if(!host)el.id='mstage';el.className=(host?'mdemo ':'mstage ')+cls;
 el.innerHTML=`<canvas></canvas><div class="mshud">${hud}</div><div class="msbig" aria-live="polite"></div>`;
 (host||document.body).appendChild(el);if(!host)document.documentElement.classList.add('cataon');
 const cv=el.querySelector('canvas'),cx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const st={el,cv,cx,W:0,H:0,T:0,live:true,shake:0,bits:[],rings:[],pills:[],q:s=>el.querySelector(s),calm};
 st.later=(f,ms)=>setTimeout(()=>{if(st.live)f()},ms);
 st.stop=()=>{if(!st.live)return;st.live=false;if(seen)seen.disconnect();removeEventListener('resize',fit);removeEventListener('hashchange',st.stop);if(!host)document.documentElement.classList.remove('cataon');el.remove()};
 function fit(){if(st.W&&phoneTurned())return;const R=st.R=Math.min(2,devicePixelRatio||1);st.W=el.clientWidth||innerWidth;st.H=el.clientHeight||innerHeight;cv.width=st.W*R;cv.height=st.H*R;size(st)}
 // JEU-172 (Glums, 28/12, on an iPad: « le placement du doigt n'est pas au bon endroit »): the box of the stage is measured, never
 // the window: after a turn, iOS tells the new size of the window late, and the finger was then beside what it moved
 const seen=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(st.live&&st.W&&(Math.abs(el.clientWidth-st.W)>1||Math.abs(el.clientHeight-st.H)>1))fit()}):null;if(seen)seen.observe(el);
 const at=e=>{const b=cv.getBoundingClientRect();return{x:(e.clientX-b.left)*(st.W/b.width||1),y:(e.clientY-b.top)*(st.H/b.height||1),id:e.pointerId}};
 // one finger plays: a palm or a second finger laid on the screen takes nothing. It takes over only from one that rests: at once
 // after a second and a half without a move, or when it slides itself while the first one keeps still
 let fid=null,fT=0;const seat=new Map(),all=()=>any&&any(),mine=e=>all()||e.pointerId===fid||fid==null&&e.pointerType==='mouse';
 if(!host){cv.addEventListener('pointerdown',e=>{e.preventDefault();seat.set(e.pointerId,[e.clientX,e.clientY]);if(!all()&&fid!=null&&fid!==e.pointerId&&!e.isPrimary&&e.timeStamp-fT<1500)return;fid=e.pointerId;fT=e.timeStamp;try{cv.setPointerCapture(e.pointerId)}catch(x){}down&&down(at(e))});
 cv.addEventListener('pointermove',e=>{const p=seat.get(e.pointerId);if(!mine(e)){if(!p||e.timeStamp-fT<400||Math.hypot(e.clientX-p[0],e.clientY-p[1])<14)return;fid=e.pointerId;down&&down(at(e))}
  if(e.pointerId===fid)fT=e.timeStamp;if(move)move(at(e))});
 ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,e=>{seat.delete(e.pointerId);if(!mine(e))return;if(e.pointerId===fid)fid=null;if(up)up(at(e),n==='pointercancel')}));
 el.querySelector('.msquit').onclick=()=>{st.stop();onQuit()}}
 // confetti, shock rings, little written pills
 st.burst=(x,y,n,cols,v=1)=>{for(let i=0;i<n;i++){const a=Math.random()*7,s=(.15+Math.random()*.75)*Math.min(st.H,900)*v;st.bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-st.H*.18*v,r:3+Math.random()*6,a:Math.random()*6,va:(Math.random()-.5)*18,sq:Math.random()<.5,col:cols[i%cols.length],t:0})}};
 st.ring=(x,y,r,col='#fff')=>st.rings.push({x,y,r,col,t:0});
 st.pill=(text,x,y,col='#1E7D43',big=1)=>st.pills.push({text,x,y,col,big,t:0});
 st.shout=(t,ms=1200)=>{const e=st.q('.msbig');e.textContent=t;e.animate([{opacity:0,transform:'scale(.3) rotate(-4deg)'},{opacity:1,transform:'scale(1.12) rotate(2deg)',offset:.18},{opacity:1,transform:'scale(1)',offset:.8},{opacity:0,transform:'scale(1.15)'}],{duration:ms})};
 st.jolt=k=>{if(!calm)st.shake=Math.max(st.shake,k)};
 function tick(dt){st.T+=dt;st.shake=Math.max(0,st.shake-dt*3);step(dt);
  st.bits.forEach(b=>{b.t+=dt;b.vy+=st.H*1.5*dt;b.vx*=1-dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt});st.bits=st.bits.filter(b=>b.y<st.H+20&&b.t<2.2);
  st.rings.forEach(r=>{r.t+=dt});st.rings=st.rings.filter(r=>r.t<.5);st.pills.forEach(p=>{p.t+=dt});st.pills=st.pills.filter(p=>p.t<1.3)}
 function paint(){cx.setTransform(st.R,0,0,st.R,0,0);if(st.shake)cx.translate(Math.sin(st.T*71)*11*st.shake,Math.cos(st.T*63)*9*st.shake);draw(cx);
  st.rings.forEach(r=>{const k=r.t/.5;cx.globalAlpha=1-k;cx.strokeStyle=r.col;cx.lineWidth=10*(1-k)+1;cx.beginPath();cx.arc(r.x,r.y,r.r*(.4+1.3*Math.sqrt(k)),0,7);cx.stroke()});cx.globalAlpha=1;
  st.bits.forEach(b=>{cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.fillStyle=b.col;if(b.sq)cx.fillRect(-b.r,-b.r*.6,b.r*2,b.r*1.2);else{cx.beginPath();cx.arc(0,0,b.r,0,7);cx.fill()}cx.restore()});
  st.pills.forEach(p=>{const k=Math.min(1,p.t/.18),f=p.t>1?Math.max(0,1-(p.t-1)/.3):1,h=Math.max(34,st.W*.045)*p.big;cx.save();cx.globalAlpha=f;cx.font=`700 ${h*.72}px Fredoka,Nunito,sans-serif`;const w=cx.measureText(p.text).width+h*.8;
   cx.translate(Math.max(w/2+8,Math.min(st.W-w/2-8,p.x)),p.y-34*Math.min(1,p.t*1.6));cx.scale(.4+.6*k+.18*Math.sin(k*Math.PI),.4+.6*k+.18*Math.sin(k*Math.PI));msBox(cx,-w/2,-h/2,w,h,h/2);cx.fillStyle='#fff';cx.strokeStyle=MS_INK;cx.lineWidth=3;cx.fill();cx.stroke();cx.fillStyle=p.col;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(p.text,0,h*.04);cx.restore()})}
 let last=0;function loop(t){if(!st.live)return;if(!el.isConnected)return st.stop();let dt=Math.min(.12,(t-last)/1000||0);last=t;
  // the game waits while the phone is turned, and while a bug is being reported (BIZ-60)
  // a slow device draws fewer pictures, the game keeps its speed (it went in slow motion, and seemed never to end)
  if(!phoneTurned()&&!window.mmBugOuvert){for(;dt>.0005&&st.live;dt-=.033)tick(Math.min(.033,dt));if(st.live)paint()}requestAnimationFrame(loop)}
 st.tick=tick;st.paint=paint; // the checks step the clock themselves
 addEventListener('resize',fit);addEventListener('hashchange',st.stop);
 // a poster with fewer movements: one still picture, drawn again when its pictures are there or the screen turns
 const still=()=>{if(st.live&&el.isConnected)paint()};
 st.start=()=>{fit();if(host&&calm){for(let i=0;i<30;i++)tick(1/60);still();addEventListener('resize',still);return}requestAnimationFrame(loop)};return st}
function msBox(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()} // roundRect is missing before iPadOS 16
/* the place behind a game, faded and a little out of focus, so that nothing in it is taken for something to touch (Glums 2
   January 2027: « pour tous les mini jeux et tous les niveaux »). Light places go to cream, dark ones to plum. Made once. */
const msFade=new WeakMap();
function msSoft(im){let v=msFade.get(im);if(v)return v;v=document.createElement('canvas');v.width=300;v.height=Math.round(300*im.naturalHeight/im.naturalWidth);const x=v.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,v.width,v.height);
 let lum=150;try{const d=x.getImageData(0,0,v.width,v.height).data;if(!d[3])return im;/* not decoded yet: try again at the next picture */let t=0,n=0;for(let i=0;i<d.length;i+=116){t+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;n++}lum=t/n}catch(e){}
 x.fillStyle=lum<100?'rgba(43,30,63,.62)':'rgba(255,250,240,.6)';x.fillRect(0,0,v.width,v.height);msFade.set(im,v);return v}
function msCover(c,im,W,H,dy=.6,dx=.5){if(!im.complete||!im.naturalWidth)return;const k=Math.max((W+30)/im.naturalWidth,(H+30)/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;c.drawImage(msSoft(im),(W-w)*dx,(H-h)*dy,w,h)}
// what does not move, drawn once in a picture of its own: f draws it in a W x H box; key says when to draw it again
function msKeep(box,key,W,H,R,f){if(box.key!==key){const v=box.cv||(box.cv=document.createElement('canvas'));v.width=Math.ceil(W*R);v.height=Math.ceil(H*R);const x=v.getContext('2d');x.setTransform(R,0,0,R,0,0);f(x);box.key=key}return box.cv}
// a shape in the style of the app: white border, outline, flat fill, darker shade bottom right, highlight top left
function msShape(c,path,r,fill,shade,lw){c.lineJoin=c.lineCap='round';path();c.strokeStyle='#fff';c.lineWidth=lw*2+r*.09;c.stroke();path();c.fillStyle=fill;c.fill();
 c.save();path();c.clip();c.fillStyle=shade;c.beginPath();c.rect(-r*3,-r*3,r*6,r*6);c.moveTo(r*.82,-r*.22);c.ellipse(-r*.2,-r*.22,r*1.02,r*1.02,0,0,7,true);c.fill('evenodd');c.restore();
 path();c.strokeStyle=MS_INK;c.lineWidth=lw;c.stroke();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-r*.5,-r*.58,r*.17,r*.09,-.7,0,7);c.fill()}
// an eye: looks towards (lx,ly) in -1..1; mood 'joy' = closed and happy, 'sleep' = asleep
function msEye(c,x,y,r,lx,ly,mood,lw){c.strokeStyle=MS_INK;c.lineCap='round';if(mood==='joy'||mood==='sleep'){c.lineWidth=lw*1.25;c.beginPath();if(mood==='joy')c.arc(x,y+r*.35,r*.75,Math.PI*1.1,Math.PI*1.9);else c.arc(x,y-r*.2,r*.75,Math.PI*.1,Math.PI*.9);c.stroke();return}
 c.fillStyle='#fff';c.lineWidth=lw;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke();const p=r*(mood==='fear'?.38:.6),d=r-p-lw*.4;c.fillStyle=MS_INK;c.beginPath();c.arc(x+lx*d,y+ly*d,p,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+lx*d-p*.3,y+ly*d-p*.35,p*.34,0,7);c.fill()}
// the sounds of a full-screen game, loaded when its page opens (names under art/sfx/), not with those of the whole app
function msSounds(names){sfxLoad();names.forEach(n=>{if(!sfxBuf[n]&&actx)fetch(`art/sfx/${n}.mp3?v=${SFX_V}`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(a=>new Promise((ok,ko)=>actx.decodeAudioData(a,ok,ko))).then(b=>{sfxBuf[n]=b}).catch(()=>{})})}
const msImg=s=>{const i=new Image();i.src=s;return i};
