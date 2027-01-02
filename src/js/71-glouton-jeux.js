/* ---------- JEU-222: four more ways to play « Le Glouton » (Glums, 2 January 2027: levels 4 to 7 were the same gesture) ---------- */
/* Each one is given A, the inside of glouPlay (52-glouton.js), and answers with what makes it different: move = every step,
   item = one thing of its own (state 'own'), back / front = its drawings behind and before the monster, hint = the finger that
   shows the gesture, bot = what a good player would do now (checks and simulated players).
   suck  (space)   hold: he sucks in what is in front of the finger; let go before something alive arrives
   still (night)   hold: he walks; stop dead when the owl opens its eyes, or when something alive crosses the road
   climb (volcano) he bounces by himself from rock to rock, the finger says where; the lava follows, slowly
   belt  (funfair) everything rolls to his mouth by itself: the finger takes the living things off before they get there */
const GLOU_JEUX={
 suck(A){const {S,items}=A,HALF=.2,C=()=>({x:S.W/2,y:A.top()+(S.H-A.top())*.52}),fe=()=>A.mode==='feast',on=()=>A.down&&A.act()&&!A.yuck,
   ring=(o,c=C())=>{const k=[.5,.76,1][o.r],e=A.Rm()*.9;return {x:c.x+Math.cos(o.an)*(S.W*.46-e)*k,y:c.y+Math.sin(o.an)*(Math.min(c.y-A.top(),S.H-c.y)-e*.6)*k}},
   aim=()=>{const c=C();return Math.atan2(A.ty-c.y,A.tx-c.x)},off=(o,a)=>{const c=C(),d=Math.atan2(o.y-c.y,o.x-c.x)-a;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))},inside=(o,a)=>fe()||off(o,a)<HALF;
  let wind=0,hum=0,wait=0;
  function put(live,first){const big=!live&&A.n%(fe()?6:13)===12,near=items().filter(o=>o.st==='own');for(let i=0;i<30;i++){const r=Math.floor(Math.random()*3),an=Math.random()*Math.PI*2;if(near.some(o=>o.r===r&&Math.cos(o.an-an)>.91))continue;
    A.add({k:big?A.big():A.kind(live),live,giant:big,z:A.U*(big?1.5:1),st:'own',r,an,w:(r===1?-1:1)*(.34+.13*(2-r)+Math.random()*.16)*(1+.35*Math.min(1,A.eaten/A.goal))*A.pace(),h:first?-.25:-1.1,hv:0,x:-999,y:-999,a:0,va:0});return}}
  return {by:()=>C().y+A.Rm()*.86,
   move(dt){const c=C();A.x+=(c.x-A.x)*Math.min(1,dt*6);A.by+=(c.y+A.Rm()*.86+Math.sin(S.T*1.6)*A.U*.08-A.by)*Math.min(1,dt*6);if(!A.moving())return;
    const mine=items().filter(o=>o.st==='own'),nl=mine.filter(o=>o.live).length,no=mine.length-nl,first=!A.n;if(A.mode!=='wait'){if(fe()){if(no<24)put(false)}else if((wait-=dt)<=0||first){wait=.3/A.pace();if(no<9)put(false,first);if(nl<Math.min(11,6+Math.floor(A.eaten/14)))put(true,first)}}
    wind=Math.max(0,Math.min(1,wind+(on()?6:-5)*dt));if(on()){hum-=dt;if(hum<0){hum=.5;sfxAt('fx2/souffle',.22,0,1.5)}}else hum=0},
   item(o,dt,{eat}){const c=C(),a=aim(),pulled=on()&&inside(o,a)&&o.h>-.3;o.an+=o.w*dt*(pulled?.35:1);if(o.h<0&&!pulled){o.h=Math.min(0,o.h+dt*1.3);o.hv=0}else{o.hv=pulled?Math.min(fe()?1.5:1.05*A.pace(),o.hv+(fe()?6:2.1)*A.pace()*dt):Math.max(-1,o.hv-4.5*dt);o.h=o.h+o.hv*dt;if(!pulled&&o.h<=0){o.h=0;o.hv=0}}
    const q=ring(o),k=Math.max(-1.5,o.h);o.x=q.x+(c.x-q.x)*k;o.y=q.y+(c.y-q.y)*k;o.a=o.live?Math.sin(o.t*4+o.ph)*.12:o.a+dt*(pulled?7:.5);
    const d=Math.hypot(o.x-A.x,o.y-A.cy());if(pulled)A.near(1-Math.max(0,d-A.Rm())/(A.Rm()*3));if(d<A.Rm()*.82+o.z*.28){if(pulled&&eat())A.swallow(o);else if(o.hv>0){o.hv=-1.1;sfxAt('fx/boink',.25,0,1.4);S.burst((o.x+A.x)/2,(o.y+A.cy())/2,5,['#fff'],.25)}}},
   back(c){if(!wind||A.mode==='lost')return;const p=C(),a=aim(),L=Math.hypot(S.W,S.H),h=fe()?Math.PI:HALF;c.save();c.translate(p.x,p.y);c.globalAlpha=wind;c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.moveTo(0,0);c.arc(0,0,L,a-h,a+h);c.fill();
     c.strokeStyle='rgba(255,255,255,.7)';c.lineCap='round';const st=A.U*.95,R=A.Rm()*1.15;for(let i=0;i<7;i++){const r=R+(i+1-(S.T*3.2)%1)*st,g=h*.3;c.lineWidth=Math.max(2,7-i*.7);[-.62,0,.62].forEach((m,j)=>{const q=a+m*h+(i%2?.1:-.1);c.beginPath();c.arc(0,0,r,q-g*.55,q+g*.55);c.stroke()})}c.restore()},
   hint(c,t){const o=items().filter(o=>o.st==='own'&&!o.live&&o.h>-.1)[0];if(o)A.hand(c,o.x+A.U*.1,o.y+A.U*.1,t%1.6<1)},
   // a good player aims where nothing alive is in the way, and lets go in time
   bot(err){const c=C(),L=items().filter(o=>o.st==='own'&&o.h>-.2),bad=L.filter(o=>o.live),good=L.filter(o=>!o.live);if(A.down&&!err){const a=aim();if(bad.some(o=>inside(o,a)&&o.h>.38)||!good.some(o=>inside(o,a)))return {press:false}}if(A.down)return {};
     const s=good.map(o=>({o,v:good.filter(g=>inside(g,Math.atan2(o.y-c.y,o.x-c.x))).length-2.2*bad.filter(b=>inside(b,Math.atan2(o.y-c.y,o.x-c.x))&&(b.r<=o.r||b.h>.1)).length})).sort((a,b)=>b.v-a.v)[0];return s&&(s.v>0||err)?{press:true,x:s.o.x,y:s.o.y}:{}}}},

 still(A){const {S,items}=A,fe=()=>A.mode==='feast',EYE=.281,owl={s:'sleep',t:0,d:2.2,look:0},B=()=>({z:Math.min(S.H*.3,S.W*.3,A.U*2.7),x:S.W*.7,y:A.top()+Math.min(S.H*.3,S.W*.3,A.U*2.7)*.56});
  let v=0,next=0,stun=0,rows=0,seen=0,bushes=[],ran=9,again=0;const V=()=>A.U*(fe()?6:3.1*A.pace()),safe=fe;
  const say=(s,d)=>{owl.s=s;owl.t=0;owl.d=d};
  function caught(){seen=1;stun=.9;v=0;A.down=false;S.pill(tt('Le hibou t’a vu !'),A.x,A.cy()-A.Rm()*1.6,'#D6455D');sfxAt('fx2/couic',.55,0,.8);A.hurt()}
  function night(dt){owl.t+=dt;owl.look+=((owl.s==='watch'?1:owl.s==='stir'?.15+.4*Math.min(1,owl.t/owl.d):0)-owl.look)*Math.min(1,dt*14);if(safe()){if(owl.s!=='sleep')say('sleep',1.6);owl.t=0;return}
    ran=v>V()*.6?0:ran+dt;if(owl.s==='watch'&&owl.t>.14&&!seen){if(v>A.U*.45)caught();else if(ran<.55&&!stun){ran=9;A.bonus(2,tt('Statue !'))}}if(owl.t<owl.d)return;const p=A.pace();
    if(owl.s==='sleep'){say('stir',Math.max(.95,1.5-.5*A.eaten/A.goal));sfxAt('fx/wings',.5,0,1)}else if(owl.s==='stir'){if(A.eaten>A.goal*.5&&Math.random()<.18)say('sleep',.5+Math.random()*.9);else{seen=0;say('watch',.7+Math.random()*.9);sfxAt('fx/stun',.4,0,1.2)}}else if(!again&&A.eaten>A.goal*.25&&Math.random()<.34){again=1;say('stir',.75);sfxAt('fx/wings',.4,0,1.25)}else{again=0;say('sleep',(.8+Math.random()*1.7)/Math.sqrt(p))}}
  // what waits on the road: rows of objects, a giant one, and things alive that come out of the trees and cross
  function lay(){const X=S.W+A.U,g=A.gy;if(!fe()&&rows++%2){A.add({k:A.kind(true),live:true,z:A.U*.95,x:X,y:g-A.U*.95,st:'own',cross:-1,grow:.8,a:0,va:0});bushes.push(X);next=A.U*1.5;return}
    if(Math.random()<(fe()?.2:.07)){A.add({k:A.big(),giant:true,z:A.U*1.5,x:X+A.U*.3,y:g-A.U*.68,st:'own',a:0,va:0});next=A.U*2;return}
    const n=3+Math.floor(Math.random()*4),k=A.kind(false);for(let i=0;i<n;i++)A.add({k,z:A.U*.82,x:X+i*A.U*.86,y:g-A.U*.36,st:'own',a:0,va:0});next=A.U*(.86*n+(fe()?.2:1))}
  return {move(dt){A.x+=(S.W*.26-A.x)*Math.min(1,dt*8);A.by=A.gy;stun=Math.max(0,stun-dt);if(!A.moving()){v=0;return}night(dt);const go=A.down&&!stun&&A.act()&&!A.yuck;v+=((go?V():0)-v)*Math.min(1,dt*(go?7:13));if(v<A.U*.05)v=0;A.walk=v/V();const d=v*dt;A.road+=d;next-=d;
     items().forEach(o=>{if(o.st==='own')o.x-=d});bushes=bushes.map(b=>b-d).filter(b=>b>-A.U*2);if(A.mode!=='wait'){if(!A.n)for(let x=S.W*.55;x<S.W+A.U;x+=A.U*.86)A.add({k:A.kind(false),z:A.U*.82,x,y:A.gy-A.U*.36,st:'own',a:0,va:0});while(next<=0){const was=next;lay();if(next<=was)break}}},
   item(o,dt,{eat,hug,see}){if(o.cross!==undefined){if(o.cross<0&&o.x-A.x<A.U*3.4)o.cross=0;if(o.cross>=0){o.cross+=dt/(1.9/A.pace());const k=Math.min(1,o.cross);o.y=A.gy-A.U*(.95-1.95*k+.5*Math.sin(Math.min(1,k*2.2)*Math.PI));o.grow=.8+.3*k;o.a=Math.sin(o.t*13)*.13;if(k>=1)o.dead=true}if(o.cross>.12&&o.cross<.7){see();if(eat()&&hug())A.swallow(o)}}
     else{see();if(eat()&&hug())A.swallow(o)}if(o.x<-o.z)o.dead=true},
   bush(c){const y=A.gy,u=A.U;bushes.forEach(x=>{const p=()=>{c.beginPath();c.moveTo(x-u*.8,y);c.bezierCurveTo(x-u*1.05,y-u*.45,x-u*.6,y-u*.66,x-u*.42,y-u*.52);c.bezierCurveTo(x-u*.34,y-u*.95,x+u*.3,y-u*.95,x+u*.36,y-u*.55);c.bezierCurveTo(x+u*.62,y-u*.72,x+u*1.02,y-u*.42,x+u*.8,y);c.closePath()};c.lineJoin='round';p();c.fillStyle='#3E9C78';c.fill();c.save();c.clip();c.fillStyle='#2B7A5E';c.beginPath();c.ellipse(x+u*.25,y+u*.1,u*.85,u*.42,0,0,7);c.fill();c.fillStyle='#7CCBA8';c.beginPath();c.ellipse(x-u*.3,y-u*.52,u*.13,u*.07,-.6,0,7);c.fill();c.restore();p();c.strokeStyle=MS_INK;c.lineWidth=4;c.stroke()})},
   back(c){const {W,H}=S,b=B(),L=owl.look,y=A.gy-A.U*.05;
     // the road
     c.fillStyle='#4B3B78';c.fillRect(-20,y,W+40,H-y+20);c.fillStyle='#3B2D63';const st=A.U*1.5;for(let i=-1;i<W/st+2;i++){const X=i*st-A.road%st;c.beginPath();c.ellipse(X+st*.3,y+(H-y)*.35,st*.2,A.U*.06,0,0,7);c.ellipse(X+st*.85,y+(H-y)*.72,st*.13,A.U*.045,0,0,7);c.fill()}c.strokeStyle=MS_INK;c.lineWidth=4;c.beginPath();c.moveTo(-20,y);c.lineTo(W+20,y);c.stroke();
     // the light of its eyes, over the whole road: nobody may move
     if(L>.05&&A.mode!=='lost'){c.fillStyle=`rgba(253,224,71,${owl.s==='watch'?.34*L:.2*L})`;c.beginPath();c.moveTo(b.x-b.z*.1,b.y-b.z*.2);c.lineTo(-20,H*.62);c.lineTo(-20,H+20);c.lineTo(W+20,H+20);c.lineTo(W+20,H*.62);c.lineTo(b.x+b.z*.1,b.y-b.z*.2);c.fill()}
     // its branch, then the owl: eyelids down while it sleeps
     const by=b.y+b.z*.44;c.lineCap='round';[['#fff',b.z*.17],[MS_INK,b.z*.13],['#8A5A33',b.z*.13-8]].forEach(([s,w])=>{c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(W+40,by+b.z*.16);c.quadraticCurveTo(b.x+b.z*.5,by+b.z*.02,b.x-b.z*.62,by+b.z*.05);c.stroke()});
     const im=A.pic('1f989');if(!im.naturalWidth)return;c.save();c.translate(b.x,b.y+b.z*.48);const sh=owl.s==='stir'?Math.sin(owl.t*46)*.035:0,br=owl.s==='sleep'?Math.sin(S.T*2)*.015:0;c.rotate(sh);c.scale(1+.06*L-br,1+.06*L+br);c.drawImage(im,-b.z/2,-b.z*.98,b.z,b.z);
     [.379,.6].forEach(X=>{const ex=(X-.5)*b.z,ey=(EYE-.98)*b.z,r=b.z*.071;if(L<.9){const open=Math.max(0,L-.1);c.save();c.beginPath();c.arc(ex,ey,r,0,7);c.clip();c.fillStyle='#C58450';c.fillRect(ex-r,ey-r,r*2,r*2*(1-open*.9));c.restore();c.strokeStyle=MS_INK;c.lineWidth=Math.max(2,b.z*.012);c.beginPath();c.arc(ex,ey,r,0,7);c.stroke();c.lineWidth=Math.max(3,b.z*.02);c.beginPath();if(open<.12)c.arc(ex,ey-r*.25,r*.8,.15*Math.PI,.85*Math.PI);else{const q=ey-r+r*2*(1-open*.9),m=Math.sqrt(Math.max(0,r*r-(q-ey)*(q-ey)));c.moveTo(ex-m,q);c.lineTo(ex+m,q)}c.stroke()}});c.restore();
     if(owl.s==='stir'&&A.mode!=='lost'){/* it is about to look: a big sign that grows */const k=Math.min(1,owl.t/owl.d),z=b.z*(.3+.2*k)*(1+.08*Math.sin(owl.t*22)),X=b.x-b.z*.62,Y=b.y-b.z*.1;c.save();c.translate(X,Y);c.rotate(-.12);c.lineJoin='round';const g=()=>{c.beginPath();c.moveTo(-z*.15,-z*.62);c.lineTo(z*.15,-z*.62);c.lineTo(z*.08,z*.08);c.lineTo(-z*.08,z*.08);c.closePath();c.moveTo(z*.12,z*.3);c.arc(0,z*.3,z*.12,0,7)};g();c.strokeStyle='#fff';c.lineWidth=16;c.stroke();g();c.strokeStyle=MS_INK;c.lineWidth=8;c.stroke();c.fillStyle=k>.6?'#E5484D':'#FDB022';c.fill();c.restore()}
     if(owl.s==='sleep'&&A.mode!=='lost'){c.fillStyle='#fff';c.strokeStyle=MS_INK;c.lineJoin='round';for(let i=0;i<3;i++){const k=(S.T*.45+i/3)%1,z=b.z*(.07+.07*k);c.globalAlpha=Math.sin(k*Math.PI);c.font=`700 ${z*1.6}px Fredoka,Nunito,sans-serif`;c.lineWidth=5;const X=b.x+b.z*(.34+.22*k),Y=b.y-b.z*(.22+.3*k);c.strokeText('z',X,Y);c.fillText('z',X,Y)}c.globalAlpha=1}},
   hint(c,t){A.hand(c,S.W*.55,S.H*.6,owl.s==='sleep')},
   run:()=>A.walk||0,watch:()=>owl.s,
   bot(err){const o=items().find(o=>o.cross>=0&&o.x-A.x<A.U*2.3&&o.x-A.x>-A.U*.3&&o.cross<.72);if(safe())return {press:true};return {press:!(err?false:owl.s==='watch'||owl.s==='stir'&&owl.t>owl.d*.45||!!o)}}}},

 climb(A){const {S,items}=A,fe=()=>A.mode==='feast',G=()=>A.U*16,HOP=()=>A.U*3,jump=h=>-Math.sqrt(2*G()*h);
  let rocks=[],top=0,lava=0,vy=0,squash=0,rise=0,burn=0,fly=1.5;const low=()=>S.H-A.U*.3,cols=()=>Math.max(2,Math.round(S.W/(A.U*3.9)));
  // one row of rocks higher up, with what lies on them or hangs above
  function row(y){const n=cols(),w=S.W/n,hard=Math.min(1,A.eaten/A.goal),free=Math.floor(Math.random()*n);for(let i=0;i<n;i++){if(i!==free&&Math.random()<.22*hard)continue;const x=w*(i+.5)+(Math.random()-.5)*w*.3,q=Math.random(),kind=i===free||fe()||hard<.4?'rock':q<.14?'crumb':q<.3?'slide':'rock',r={x,y,w:A.U*(2.5-.3*hard),kind,vx:kind==='slide'?A.U*.7*(Math.random()<.5?-1:1):0,x0:x,t:0};rocks.push(r);
     if(Math.random()<(fe()?.95:.68)){const k=A.kind(false),m=Math.random();if(!fe()&&m<.07)A.add({k:A.big(),giant:true,z:A.U*1.4,x,y:y-A.U*1.7,st:'own',a:0,va:0});else for(let j=0;j<(m<.45||fe()?3:1);j++)A.add({k,z:A.U*.8,x,y:y-A.U*(.45+j*.8),on:j?null:r,st:'own',a:0,va:0})}}}
  // Glums, 2 January 2027: « pourquoi pas des oiseaux qui traversent l'écran ? »: more and more of them, always above him, so
  // that he sees them come; they never turn
  function bird(dt){fly-=dt;const k=Math.min(1,A.eaten/A.goal),L=items().filter(o=>o.fly&&o.st==='own');if(fly>0||L.length>=(S.W>S.H?1+Math.round(3.4*k):1+Math.round(2*k)))return;const d=Math.random()<.5?1:-1,y=A.top()+A.U*.5+Math.random()*Math.max(A.U,S.H*.5-A.top()-A.U*.5);if(L.some(o=>Math.abs(o.y-y)<A.U*1.1)){fly=.1;return}
   A.add({k:A.kind(true),live:true,fly:true,flip:d>0,z:A.U*1.15,x:d>0?-A.U:S.W+A.U,y,vx:d*A.U*(1.6+1*k)*(.85+Math.random()*.4),st:'own',a:0,va:0});fly=(1.5-.9*k)*(.7+Math.random()*.6)}
  const gap=()=>A.U*(1.6+.25*Math.min(1,A.eaten/A.goal));
  return {by:()=>S.H*.62,
   start(){rocks=[{x:S.W/2,y:S.H*.8,w:A.U*5,kind:'rock',vx:0,x0:S.W/2,t:0}];top=S.H*.8;A.by=S.H*.8;lava=low();vy=jump(HOP());while(top>-A.U*3){top-=gap();row(top)}},
   move(dt){if(!A.act()&&A.mode!=='ready'&&A.mode!=='wait'){if(A.mode==='over'){vy=0;A.by+=(S.H*.7-A.by)*Math.min(1,dt*3)}return}
    const V=A.U*8.5;A.x+=Math.max(-V,Math.min(V,(A.tx-A.x)*10))*dt;vy+=G()*dt;const was=A.by;A.by+=vy*dt;squash=Math.max(0,squash-dt*5);burn=Math.max(0,burn-dt);
    rocks.forEach(r=>{r.x+=r.vx*dt;if(Math.abs(r.x-r.x0)>A.U*1.2&&(r.x-r.x0)*r.vx>0)r.vx*=-1;if(r.gone){r.gone+=dt;r.y+=r.gone*A.U*14*dt}});
    if(vy>0){const r=rocks.find(r=>!r.gone&&was<=r.y+3&&A.by>=r.y&&Math.abs(r.x-A.x)<r.w/2+A.Rm()*.75);if(r){A.by=r.y;vy=jump(HOP());squash=1;sfxAt('fx2/ressort',.16,0,1.3);S.burst(A.x,r.y,4,['#FDBA74','#fff'],.18);if(r.kind==='crumb'){r.gone=.01;sfxAt('fx2/bois-chute',.3,0,1.2)}}}
    // the lava: it climbs, and never stays far behind
    if(A.mode==='play')lava-=A.U*(A.eaten<A.goal*.15?0:.25+.4*A.eaten/A.goal)*dt;else lava+=A.U*2*dt;
    const d=Math.max(0,S.H*.46-A.by)*Math.min(1,dt*9);if(d){A.by+=d;lava+=d;top+=d;rise+=d;rocks.forEach(r=>{r.y+=d});items().forEach(o=>{if(!['spit','blown'].includes(o.st))o.y+=d;if(o.fy!==undefined)o.fy+=d})}lava=Math.min(lava,low());
    if(A.by>lava&&vy>0){vy=jump(A.U*6);S.burst(A.x,lava,26,['#F97316','#FDE047','#E5484D'],.7);sfxAt('fx2/gros-pop',.5,0,.7);if(A.mode==='play'&&!burn){burn=1.4;S.pill(tt('Aïe, ça brûle !'),A.x,lava-A.U*1.6,'#D6455D');A.hurt();lava=Math.min(low(),lava+A.U*2.2)}}
    if(A.mode==='play')bird(dt);while(top>-A.U*3){top-=gap();row(top)}rocks=rocks.filter(r=>r.y<S.H+A.U)},
   item(o,dt,{eat,hug,see}){if(o.fly){o.x+=o.vx*dt;o.y+=Math.sin(o.t*3+o.ph)*A.U*.5*dt;if(o.vx>0?o.x>S.W+A.U*1.2:o.x<-A.U*1.2)o.dead=true}if(o.on){o.x+=o.on.vx*dt;if(o.on.gone)o.y=o.on.y-A.U*.42}o.a=o.live?Math.sin(o.t*5+o.ph)*.09:0;see();if(!burn&&o.y>A.top()*.6&&eat()&&hug())A.swallow(o);if(o.y>S.H+o.z||o.y>lava+o.z*.5)o.dead=true},
   back(c){rocks.forEach(r=>{const w=r.w,h=A.U*.36,X=r.x-w/2,[f,s,l]=r.kind==='crumb'?['#D9A36B','#B97F48','#F1CBA0']:r.kind==='slide'?['#8FA3C9','#6C80AB','#C3D0EA']:['#9A7B8F','#775A6E','#C6AEBD'];const P=()=>{c.beginPath();c.moveTo(X+h*.3,r.y);c.lineTo(X+w-h*.3,r.y);c.quadraticCurveTo(X+w+h*.1,r.y+h*.1,X+w-h*.25,r.y+h*.6);c.lineTo(X+w*.68,r.y+h*.95);c.lineTo(X+w*.36,r.y+h*.85);c.lineTo(X+h*.35,r.y+h*.6);c.quadraticCurveTo(X-h*.1,r.y+h*.1,X+h*.3,r.y);c.closePath()};
      c.lineJoin='round';P();c.strokeStyle='#fff';c.lineWidth=10;c.stroke();c.fillStyle=f;c.fill();c.save();c.clip();c.fillStyle=s;c.fillRect(X-9,r.y+h*.5,w+18,h);c.fillStyle=l;c.fillRect(X+w*.08,r.y+h*.12,w*.3,h*.13);c.restore();P();c.strokeStyle=MS_INK;c.lineWidth=4;c.stroke();if(r.kind==='crumb'){c.lineWidth=3;c.beginPath();c.moveTo(r.x-w*.1,r.y);c.lineTo(r.x-w*.02,r.y+h*.35);c.lineTo(r.x-w*.1,r.y+h*.7);c.moveTo(r.x+w*.22,r.y);c.lineTo(r.x+w*.16,r.y+h*.4);c.stroke()}})},
   front(c){if(A.mode==='lost')return;const W=S.W,Y=lava,w=A.U*.8,wave=(k,dy)=>{c.beginPath();c.moveTo(-20,S.H+30);c.lineTo(-20,Y+dy);for(let x=-20,i=0;x<W+20;x+=w,i++)c.quadraticCurveTo(x+w/2,Y+dy+Math.sin(S.T*2.4+i*1.7+k)*A.U*.2-A.U*.06,x+w,Y+dy);c.lineTo(W+40,S.H+30);c.closePath()};wave(0,0);c.fillStyle='#F97316';c.fill();c.strokeStyle=MS_INK;c.lineWidth=4;c.stroke();wave(2,A.U*.22);c.fillStyle='#E0521A';c.fill();c.fillStyle='#FDE047';for(let i=0;i<6;i++){const k=(S.T*.5+i*.37)%1;c.globalAlpha=Math.sin(k*Math.PI);c.beginPath();c.arc(W*(i+.5)/6+Math.sin(i*9)*40,Y+A.U*(.16-.1*k),A.U*.07*(.5+k),0,7);c.fill()}c.globalAlpha=1},
   hint(c,t){A.hand(c,A.x+Math.sin(t*2.2)*A.U*2,S.H*.72)},
   squash:()=>squash,air:()=>vy,
   // a good player goes to the highest rock within reach that nothing alive keeps
   bot(err){const bad=items().filter(o=>o.live&&o.st==='own'),T=v=>{const h=A.by,d=v-h,q=vy*vy+2*G()*d;return q<0?-1:(-vy+Math.sqrt(q))/G()};let best=null;rocks.forEach(r=>{if(r.gone)return;const t=T(r.y);if(t<0||r.y>lava-5)return;const X=r.x+r.vx*t*.5,need=Math.abs(X-A.x)/(A.U*8);if(need>t)return;const k=bad.some(o=>{const ox=o.x+(o.vx||0)*t;return Math.abs(ox-X)<A.U*1.3&&o.y<r.y+A.U*.3&&o.y>r.y-A.U*3.2||Math.abs(o.x+(o.vx||0)*t*.5-(A.x+X)/2)<A.U&&o.y>r.y-A.U*2&&o.y<A.by});const s=-r.y-(k&&!err?A.U*9:0)+items().filter(o=>!o.live&&o.st==='own'&&Math.abs(o.x-X)<A.U*.6&&Math.abs(o.y-r.y)<A.U*2.6).length*A.U*.5;if(!best||s>best.s)best={s,x:X}});return best?{x:best.x}:{}}}},

 belt(A){const {S,items}=A,fe=()=>A.mode==='feast',HOP=.55;let wait=.2,turn=0,last=0;
  // Glums, 2 January 2027: « mettre plus de tapis roulants progressivement »: two at first, eight at the end, each new one
  // slides in from its side; what reaches the end jumps into his mouth
  const ROWS=[[0,1],[1,2],[0,3],[1,0],[0,0],[1,3],[0,2],[1,1]],IN=ROWS.map((_,i)=>i<2?1:0),open=()=>fe()?8:Math.min(8,2+Math.floor(7*A.eaten/A.goal)),V=()=>A.U*(fe()?4.6:2+.7*A.eaten/A.goal)*A.pace()*.8;
  const lanes=()=>{const t=A.top()+A.U*.75,h=A.gy-t-A.U*1.15,e=Math.max(A.U*1.05,S.W*.1);return ROWS.map(([right,row],i)=>{const y=t+h*(row+.35)/3.6,out=(1-IN[i])*S.W*.5,s=right?1:-1,x1=S.W/2+s*(e*(1+.22*row)+out),x0=right?S.W+A.U+out:-A.U-out;return{x0,y0:y-A.U*.3,x1,y1:y,d:-s,row,len:Math.abs(x1-x0)}})};
  const at=p=>items().filter(o=>o.st==='own').map(o=>({o,d:Math.hypot(o.x-p.x,o.y-p.y)})).sort((a,b)=>a.d-b.d)[0];
  function tap(p){const h=at(p);if(!h||h.d>Math.max(h.o.z*.72,A.U*.6)){S.burst(p.x,p.y,4,['#fff'],.15);return}const o=h.o;if(fe()){A.swallow(o);return}
    if(o.live){o.st='spit';o.t=0;o.vy=-S.H*1.1;o.vx=(o.x<S.W/2?-1:1)*S.W*.16;o.va=7;S.burst(o.x,o.y,14,['#86EFAC','#22C55E','#fff'],.45);S.ring(o.x,o.y,A.U*.9,'#86EFAC');sfxAt('fx2/ressort',.35,0,1.3);sfxAt('fx/xylo',.3,40,1.5)}
    else{o.st='blown';o.t=0;o.vy=-S.H*.5;o.vx=(o.x<S.W/2?-1:1)*S.W*.1;o.va=9;S.burst(o.x,o.y,5,['#fff'],.25);sfxAt('fx2/bonk',.3,0,.8)}}
  return {tap,
   move(dt){A.x+=(S.W/2-A.x)*Math.min(1,dt*8);A.by=A.gy;if(!A.moving()||A.mode==='wait')return;const L=lanes(),v=V();turn+=v*dt;IN.forEach((k,i)=>{if(i<open()&&k<1){if(!k)sfxAt('fx2/ressort',.3,0,.8);IN[i]=Math.min(1,k+dt*1.6)}});wait-=dt;if(wait>0)return;const n=open();let i;do{i=Math.floor(Math.random()*n)}while(i===last&&n>1);last=i;if(IN[i]<1||items().some(o=>o.l===i&&o.st==='own'&&o.p<A.U*1.15)){wait=.08;return}
     const c=A.choose(fe()),big=!c.live&&Math.random()<(fe()?.25:.05);A.add({k:big?A.big():c.k,live:c.live,giant:big,z:A.U*(big?1.3:.92),x:L[i].x0,y:L[i].y0,l:i,p:0,j:0,st:'own',a:0,va:0});wait=(fe()?.11:.62-.2*A.eaten/A.goal)/A.pace()*(.75+Math.random()*.5)},
   item(o,dt,{eat}){const l=lanes()[o.l],m=o.z*.46;if(!o.j){o.p+=V()*dt;const k=Math.min(1,o.p/l.len);o.x=l.x0+(l.x1-l.x0)*k;o.y=l.y0+(l.y1-l.y0)*k-m;o.a=o.live?Math.sin(o.t*6+o.ph)*.1:Math.sin(o.t*9+o.ph)*.03;if(k>=1){o.j=.001;o.jx=o.x;o.jy=o.y;sfxAt('fx2/pouic',.14,0,1.4)}return}
     o.j+=dt/HOP;const k=Math.min(1,o.j);A.near(k);o.x=o.jx+(A.x-o.jx)*k;o.y=o.jy+(A.cy()-o.jy)*k-Math.sin(k*Math.PI)*A.U*.75;o.a+=dt*5*l.d;if(k>=.94){if(eat())A.swallow(o);else if(k>=1){o.st='blown';o.vy=-S.H*.4;o.vx=l.d*-S.W*.1}}},
   back(c){const L=lanes(),r=A.U*.15;L.forEach((l,i)=>{if(!IN[i])return;const an=Math.atan2(l.y1-l.y0,l.x1-l.x0),len=Math.hypot(l.x1-l.x0,l.y1-l.y0);
      // the belt and its turning wheels
      c.save();c.translate(l.x0,l.y0+r);c.rotate(an);if(l.d<0)c.scale(1,-1);c.lineCap='round';[['#fff',r*2+14],[MS_INK,r*2+8],['#F472B6',r*2]].forEach(([f,w])=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.stroke()});
      const st=A.U*.62,go=turn%st;for(let x=go;x<len;x+=st){c.fillStyle='#FDE047';c.beginPath();c.arc(x,0,r*.62,0,7);c.fill();c.lineWidth=2.5;c.strokeStyle=MS_INK;c.stroke();c.beginPath();const q=turn/r;c.moveTo(x-Math.cos(q)*r*.5,-Math.sin(q)*r*.5);c.lineTo(x+Math.cos(q)*r*.5,Math.sin(q)*r*.5);c.stroke()}c.restore()})},
   hint(c,t){const o=items().filter(o=>o.st==='own'&&o.live&&o.x>0&&o.x<S.W)[0];if(o)A.hand(c,o.x+A.U*.1,o.y+A.U*.1,t%.8<.3)},
   // a good player takes off the one that is nearest to his mouth
   bot(err){const L=lanes(),o=items().filter(o=>o.st==='own'&&o.live&&o.x>0&&o.x<S.W&&(o.j||o.p>L[o.l].len*.4)).sort((a,b)=>(b.j-a.j)||b.p/L[b.l].len-a.p/L[a.l].len)[0];return o&&!err&&(o.wait=(o.wait||0)+1)>4?{tap:{x:o.x,y:o.y}}:{}}}}
};
