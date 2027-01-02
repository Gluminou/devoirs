/* ---------- JEU-160: « Les Bouboules », the mini-game of the Maths ---------- */
/* Glums (28/12/2026) replaced « Attrape les nombres », « absolument pas amusant », by this one after playing a trial page. */
/* Little round monsters sleep in a big jar. The one she drops is awake: if the first one it touches is its friend (the
   two make the number shown above, 5 or 6 at level 0, up to 20), they hug and burst, and the blast wakes the ones
   around, who may find a friend too: chains. Otherwise it falls asleep there. So dropping at random fills the jar (misses
   also bring newcomers) and thinking empties it. No clock. When the jar is too full, it sneezes and spits half of them out (three times at most).
   Three bursts in a row bring the Star, friend of everybody: it shows the number that was missing. */
// The number changes during a game (Glums, 28/12): once at level 0, then more and more often. [a change every n pairs,
// the numbers, the first one opens the game]; from level 5 to 7, every other number is 10 (the friends of 10).
const BOUB_T=[[8,[5,6]],[7,[6,7,5]],[6,[7,6,8]],[5,[8,7,9]],[5,[9,8,10]],[4,[10,9,8,7]],[4,[10,8,9,12]],[4,[10,12,9,11]],[3,[12,10,11,9,14]],[3,[15,10,12,14,11]],[3,[20,10,15,12,18]]];
function boubSuite(l){const [n,T]=BOUB_T[l],out=[T[0]],N=Math.floor((boubGoal(l)-1)/n);let bag=[];while(out.length<=N){if(l>=5&&l<=7&&out.length%2===0){out.push(10);continue}
  if(!bag.length)bag=l<5?[...T.slice(1),T[0]]:shuffle(T.slice(l<=7?1:0));const i=bag.findIndex(x=>x!==out[out.length-1]);out.push(i<0?T[0]:bag.splice(i,1)[0])}return out}
function boubGoal(l){return 14+Math.floor(l/2)}
function boubRule(){return tt('Fais le nombre du haut avec deux Bouboules ! Lâche la tienne sur celle qui va avec. Attention, le nombre change !')}
// the new number, said by the narrator like every number of the app
function boubSay(n){speak(String(n),UI_VOICE,.9)}
const BOUB_SONS='fx/coin3 fx/popper fx/xylo fx2/bois-toc fx2/coussin fx2/gros-pop fx2/plop3 fx2/pouic fx2/ressort neuf/atchoum neuf/youpi'.split(' ');
// two friends hugging: the picture of the game (no digit in a drawing, DA)
function boubArt(){const one=(x,y,f,s,k)=>`<g transform="translate(${x} ${y})"><circle r="27" fill="#fff"/><circle r="24" fill="${f}"/><path d="M17-17A24 24 0 0 1-17 17 25 25 0 0 0 17-17Z" fill="${s}"/><circle r="24" fill="none" stroke="#2B1E3F" stroke-width="3"/><ellipse cx="-11" cy="-15" rx="5" ry="2.6" transform="rotate(-38 -11 -15)" fill="#fff"/><path d="M-13-1q4-6 8 0M5-1q4-6 8 0" transform="translate(${k} 0)" fill="none" stroke="#2B1E3F" stroke-width="3" stroke-linecap="round"/><path d="M-5 6a5 5 0 0 0 10 0Z" transform="translate(${k} 0)" fill="#5B1033" stroke="#2B1E3F" stroke-width="2.4" stroke-linejoin="round"/></g>`;
 return `<svg viewBox="0 0 108 80" aria-hidden="true">${one(32,46,'#38BDF8','#1B98D6',3)}${one(76,40,'#F472B6','#D94F97',-3)}</svg>`}
// host (JEU-168): the game plays by itself, without a sound, in the middle of its poster: a finger brings each one to her
// friend. Same rules, same drawing; the number stays the first one of the level, and it never ends.
// O (70-bouboules-jeux.js): P = the level (d: how hard, 0 to 10; bg: the place; goal; lean: the jar rocks; pour: one more falls in every so many seconds; miss: how many after a mistake; ami: how often she gets a friend of somebody on top; when nobody in the jar goes with her, putting her down is no mistake; sulk: how long a mistake is nobody's friend), lives, before/all/score (the
// games already won of the big parade), won, lost
function boubPlay(cat,host,O={}){const P=O.P||{};
 const demo=!!host,sfxAt=demo?()=>true:window.sfxAt,sfx=demo?()=>{}:window.sfx;
 const lv=P.d??miniLv('bouboules'),EVERY=BOUB_T[lv][0],GO=P.goal||boubGoal(lv),SUITE=demo?boubSuite(lv).slice(0,1):boubSuite(lv).slice(0,Math.ceil(GO/EVERY)),TM=Math.max(...SUITE),GOAL=demo?Infinity:GO,COL=[['#F472B6','#D94F97'],['#F97316','#D65A08'],['#FDE047','#E9BE1B'],['#22C55E','#17A04A'],['#38BDF8','#1B98D6'],['#A78BFA','#8464E0'],['#E5484D','#C2313A'],['#86EFAC','#58CC84'],['#F2A900','#CC8A00']];
 const ROOM=msPic(`art/${P.bg||'decor/maths-0'}.webp`),STAR=msImg('art/bord/lw/2b50.webp'),HEART=msImg('art/bord/lw/2764.webp');
 let J={},balls=[],hugs=[],stars=[],hand=null,next=null,hx=0,held=false,cool=0,drops=0,pairs=0,chain=0,chainT=0,misses=0,TG=SUITE[0],turn=0,due=false,wow=0,best=0,lives=O.lives||3,danger=0,mode='play',lastP=0,mouth=0,score=O.score||0,sneeze=0,glad=0,auto=0,want=0;const BACK={},SKIN={};
 // the jar rocks (on the boat): everything in it slides, the finger is read in the jar's own axis
 let tilt=0,pourT=P.pour||0;const flat=p=>{if(!tilt)return p.x;const x=p.x-S.W/2,y=p.y-S.H;return S.W/2+x*Math.cos(tilt)+y*Math.sin(tilt)};
 const face=()=>`${TG<=10?`<span class="bbten">${Array.from({length:TG},()=>'<i></i>').join('')}</span>`:''}<b>${TG}</b>`;
 const S=miniStage({cls:'bb',host,onQuit:()=>{hush();miniBouboules(cat)},size,step,draw,down:p=>{if(mode!=='play')return;held=true;want=0;aim(flat(p))},move:p=>{if(held)aim(flat(p))},up:(p,no)=>{if(!held)return;held=false;if(!no){aim(flat(p));if(!drop()&&mode==='play'&&!due)want=.5}},
  hud:`<button class="msquit" type="button" aria-label="${esc(tt('Quitter le jeu'))}">✕</button><div class="bbcard">${face()}</div><div class="bbnext"><canvas width="140" height="140"></canvas></div><div class="bbline"><span class="bbbar"><i></i>${SUITE.slice(1).map((_,i)=>`<u style="left:${(i+1)*EVERY/GOAL*100}%"></u>`).join('')}</span><span class="bblives"></span></div>`});
 const R=n=>J.w*(.066+.05*Math.sqrt(n/TM)),RJ=()=>J.w*.095;
 function size(){const {W,H}=S,h=demo&&H<=235?0:S.q('.mshud').getBoundingClientRect().bottom-S.el.getBoundingClientRect().top+(demo?0:6),was=J.w?{...J}:null;J={};
  let w=Math.min(W*.86,620);for(let i=0;i<40;i++){J.w=w;const top=h+w*.25,ht=H-top-w*.2-10;if(ht>=w*.92||w<(demo?90:200)){J.y=top;J.h=Math.min(ht,w*1.45);break}w*=.96}
  J.x=(W-J.w)/2;J.y=H-J.w*.2-10-J.h;J.c=J.w*.2;J.b=J.y+J.h;J.r=J.x+J.w;J.line=J.y+J.w*.06;
  if(was)balls.forEach(b=>{b.x=J.x+(b.x-was.x)*J.w/was.w;b.y=J.b+(b.y-was.b)*J.w/was.w;b.r=b.joker?RJ():R(b.n)});if(hand)hand.r=hand.joker?RJ():R(hand.n);hx=hx?Math.max(J.x+30,Math.min(J.r-30,hx)):W/2;showNext()}
 const mk=(n,joker)=>({n,joker,r:joker?RJ():R(n),x:0,y:0,vx:0,vy:0,t:0,sq:0,in:false,up:0,blink:Math.random()*4});
 // what comes next: most of the time a friend of somebody she can reach
 function draw1(){const top=balls.filter(b=>!b.hug&&!b.joker&&!b.out&&!b.sulk&&b.n<TG&&!balls.some(o=>o!==b&&o.y<b.y-b.r*.6&&Math.abs(o.x-b.x)<b.r*.8)),k=Math.random()<(P.ami||.62)&&top.length?TG-pick(top).n:rnd(1,TG-1);return mk(k)}
 function showNext(){const c=S.q('.bbnext canvas');if(!c||!next)return;const x=c.getContext('2d');x.clearRect(0,0,140,140);x.save();x.translate(70,70);ball(x,{...next,r:46,sq:0},0,0);x.restore()}
 function lifeRow(){S.q('.bblives').innerHTML=[0,1,2].map(i=>`<img src="art/bord/lw/2764.webp" alt="" class="${i<lives?'':'off'}">`).join('')}
 function aim(x){const r=hand?hand.r:20;hx=Math.max(J.x+r+4,Math.min(J.r-r-4,x))}
 // JEU-172: let go a little too early (the next one is not there yet), she falls as soon as she can: no touch is lost
 function drop(){if(!hand||cool>0||due||mode!=='play')return false;want=0;Object.assign(hand,{x:hx+(Math.random()-.5),y:J.y-hand.r-6,vy:J.w*.5,up:9,free:!balls.some(b=>!b.out&&!b.hug&&friends(b,hand))});balls.push(hand);hand=null;cool=.34;drops++;sfxAt('fx2/plop3',.5,0,1.1+Math.random()*.2)||sfx('pop');
  S.later(()=>{if(mode==='play'&&!due&&balls.length<8)rain(3);else if(lv>=7&&drops%7===0)rain(2)},900);return true}
 function rain(n){for(let i=0;i<n;i++)S.later(()=>{const b=mk(rnd(1,TG-1));b.x=J.x+J.w*(.2+.6*Math.random());b.y=-b.r;balls.push(b)},i*160)}
 // the one just dropped met no friend first: she falls asleep there
 function nap(b,s){b.up=s;if(b.free)return;b.nap=1;if(P.sulk)b.sulk=P.sulk}
 // a mistake sulks for a while, grey: nobody can be her friend (dropping them anywhere, quickly, won almost every game)
 const friends=(a,b)=>!a.sulk&&!b.sulk&&(a.joker||b.joker||a.n+b.n===TG);
 function hug(a,b){a.hug=b.hug=1;hugs.push({a,b,t:0});sfxAt('fx2/pouic',.35,0,1.2+Math.min(chain,6)*.1)}
 function pop(h){const {a,b}=h,x=(a.x+b.x)/2,y=(a.y+b.y)/2;balls=balls.filter(o=>o!==a&&o!==b);chain=chainT>0?chain+1:1;chainT=1;best=Math.max(best,chain);pairs++;score+=chain;glad=1;mouth=1;
  const joker=a.joker||b.joker,o=a.joker?b:a,p=o.joker?0:o.n,z=a.joker||b.joker?TG-p:b.n;S.pill(p?`${p} + ${z} = ${TG}`:'★ + ★',x,y-J.w*.06,'#1E7D43',demo?Math.min(1.4,S.H/230):1.4);
  S.burst(x,y,joker?46:24,joker?MS_PARTY:[col(a)[0],col(b)[0],'#FDE047'],joker?1:.7);S.ring(x,y,J.w*(joker?.42:.24));S.jolt(joker?.9:.25+chain*.15);
  sfxAt('fx2/gros-pop',.7,0,.9+Math.min(chain,7)*.12)||sfx('pop');sfxAt('fx/xylo',.55,60,Math.pow(2,[0,2,4,5,7,9,11,12][Math.min(chain-1,7)]/12));
  const reach=J.w*(joker?.42:.3),kick=J.w*(joker?1.7:.85);balls.forEach(q=>{const dx=q.x-x,dy=q.y-y,d=Math.hypot(dx,dy)||1;if(d<reach+q.r&&!q.hug){q.up=Math.max(q.up,1.3);q.vx+=dx/d*kick*(1-d/(reach+q.r)*.6);q.vy+=dy/d*kick*.7-kick*.25;q.sq=1}});
  if(!demo)stars.push({x,y,t:0});if(chain>=2){S.shout(chain>=4?tt('INCROYABLE !'):chain===3?tt('Super combo !'):tt('Combo !'),1000);sfxAt('neuf/youpi',.5,120,1+chain*.05);if(chain>=3&&(!next||!next.joker)){next=mk(0,true);showNext()}}
  if(pairs>=GOAL&&mode==='play')S.later(party,650);else if(turn+1<SUITE.length&&pairs>=(turn+1)*EVERY)due=true}
 // the number changes: once the chain is over, the card turns over, the narrator says it, and those too big for it hop out
 function change(){due=false;want=0;turn=Math.min(SUITE.length-1,Math.floor(pairs/EVERY));TG=SUITE[turn];wow=1.2;cool=1.1;hand=null;chain=0;const c=S.q('.bbcard');c.innerHTML=face();
  c.animate([{transform:'rotateX(90deg) scale(1)'},{transform:'rotateX(0) scale(1.9) translateY(18%)',offset:.3},{transform:'scale(1.75) translateY(18%)',offset:.75},{transform:'scale(1)'}],{duration:1300,easing:'ease-out'});
  S.shout(tt('Maintenant, {n} !',{n:TG}),1300);sfxAt('fx2/ressort',.4,0,1.1);S.later(()=>boubSay(TG),350);
  balls.forEach(b=>{b.up=0;b.nap=0;if(b.n>=TG&&!b.joker){b.out=1;b.vy=-S.H*(.9+Math.random()*.4);b.vx=(b.x-S.W/2)*1.6+(Math.random()-.5)*90;S.burst(b.x,b.y,6,[col(b)[0],'#fff'],.4)}else b.vy-=J.w*(.35+Math.random()*.25)});next=null;next=draw1();showNext()}
 // the goal: everybody bursts, one after the other
 function party(){if(mode!=='play')return;mode='party';held=false;hand=null;S.shout(tt('Bouquet final !'),1500);sfx('open');
  // twelve more fall in, for the fireworks
  for(let i=0;i<12;i++)S.later(()=>{const b=mk(rnd(1,TG-1));b.x=J.x+J.w*(.15+.7*Math.random());b.y=J.y-b.r;b.joy=1;balls.push(b)},i*75);S.later(()=>{const all=[...balls].sort((a,b)=>a.y-b.y);balls.forEach(b=>b.joy=1);
  all.forEach((b,i)=>S.later(()=>{balls=balls.filter(o=>o!==b);score++;S.burst(b.x,b.y,20,MS_PARTY,.9);S.ring(b.x,b.y,b.r*2);S.jolt(.4);sfxAt('fx/popper',.4,0,.9+Math.random()*.3)||sfx('pop');sfxAt('fx/xylo',.5,0,Math.pow(2,(i%8)*2/12))},i*Math.min(170,2300/all.length)));
  S.later(()=>end(true),700+Math.min(170*all.length,2300))},1350)}
 function end(won){if(mode==='end')return;mode='end';S.later(()=>{S.stop();const f=won?O.won:O.lost;f&&f();/* the same scale as the other ways to play, for the record */miniEnd('bouboules',(O.score||0)+(score-(O.score||0))*8+(won?lives*20:0),()=>boubStart(cat),(O.all?`${(O.before||0)+pairs} / ${O.all}`:pl(pairs,tt('{n} paire',{n:pairs}),tt('{n} paires',{n:pairs})))+(best>1?' · '+tt('meilleur combo : {n}',{n:best}):''),won)},won?500:1300)}
 function atchoum(){if(demo){S.stop();if(host.isConnected)boubPlay(cat,host,O);return}lives--;lifeRow();danger=0;sneeze=1;S.shout(tt('ATCHOUM !'),1300);sfxAt('neuf/atchoum',.9,0,.85);S.jolt(1);const top=[...balls].filter(b=>!b.hug).sort((a,b)=>a.y-b.y).slice(0,Math.ceil(balls.length*.55));
  top.forEach(b=>{b.out=1;b.vy=-S.H*(1.1+Math.random()*.5);b.vx=(Math.random()-.5)*S.W*1.3});S.burst(S.W/2,J.y+J.w*.2,30,['#fff','#BAE6FD','#86EFAC']);if(lives<=0){mode='over';end(false)}}

 function step(dt){if(P.pour&&!demo&&mode==='play'&&!due&&drops&&(pourT-=dt)<0){pourT=P.pour*(1-.3*pairs/GOAL)/BOUB_PACE;rain(1)}if(P.lean&&!demo&&!S.calm)tilt=Math.sin(S.T*.64)*.085*Math.min(1,S.T/6);cool-=dt;want=Math.max(0,want-dt);chainT-=dt;wow=Math.max(0,wow-dt);if(due&&!hugs.length&&chainT<=0&&mode==='play')change();glad=Math.max(0,glad-dt*1.4);mouth=Math.max(0,mouth-dt*2);sneeze=Math.max(0,sneeze-dt*1.2);
  if(!hand&&cool<=.2&&!due&&mode==='play'){hand=next||draw1();next=draw1();showNext();aim(hx);hand.t=0}if(hand)hand.t+=dt;if(want>0&&!held&&cool<=0)drop();
  hugs.forEach(h=>{h.t+=dt;const mx=(h.a.x+h.b.x)/2,my=(h.a.y+h.b.y)/2;[h.a,h.b].forEach(b=>{b.vx=b.vy=0;b.x+=(mx-b.x)*dt*4;b.y+=(my-b.y)*dt*4});if(h.t>.32){h.done=1;pop(h)}});hugs=hugs.filter(h=>!h.done);
  stars.forEach(s=>{s.t+=dt*1.7});stars=stars.filter(s=>{if(s.t<1)return true;S.q('.bbbar i').style.width=Math.min(100,pairs/GOAL*100)+'%';sfxAt('fx/coin3',.25,0,1.2);return false});
  const n=5,d=dt/n,g=J.w*(P.pour?3.7:4.4);for(let k=0;k<n;k++){balls.forEach(b=>{if(b.hug)return;b.vy+=g*d;if(tilt)b.vx+=g*d*Math.sin(tilt)*.9;b.vx*=1-d*.9;b.x+=b.vx*d;b.y+=b.vy*d});for(let i=0;i<2;i++)solve()}
  let high=false;balls.forEach(b=>{if(b.nap&&!b.hug&&b.up<=dt){b.nap=0;if(mode==='play'&&++misses%(P.miss?1:lv<3?3:lv<5?2:1)===0)S.later(()=>{if(mode==='play')rain(P.miss||1)},500)}b.t+=dt;b.up=Math.max(0,b.up-dt);b.sq=Math.max(0,b.sq-dt*3);if(b.sulk)b.sulk=Math.max(0,b.sulk-dt);b.blink-=dt;if(b.blink<-.13)b.blink=2+Math.random()*4;if(b.in&&!b.out&&!b.hug&&b.t>1.1&&b.y-b.r<J.line&&(b.t>2.6/* squeezed, they shake without end: the jar overflowed and never sneezed */||Math.abs(b.vy)<J.w*.35))high=true});balls=balls.filter(b=>!b.out||b.y<S.H+90&&b.y>-S.H);
  if(mode==='play'){danger=high?danger+dt:Math.max(0,danger-dt*2);if(danger>2.4)return atchoum()}
  if(demo&&hand&&mode==='play'){const f=balls.filter(b=>!b.hug&&!b.out&&(hand.joker||b.n+hand.n===TG)).sort((a,b)=>a.y-b.y)[0],r=hand.r+4,to=Math.max(J.x+r,Math.min(J.r-r,f?f.x:hx));auto+=dt;hx+=(to-hx)*Math.min(1,dt*3.2);if(auto>1.9){aim(to);drop();auto=0}}}
 function solve(){for(let i=0;i<balls.length;i++){const a=balls[i];if(a.out)continue;
   for(let j=i+1;j<balls.length;j++){const b=balls[j];if(b.out)continue;const dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r;if(Math.abs(dx)>m+3||Math.abs(dy)>m+3)continue;const d=Math.hypot(dx,dy)||.01;if(d>m+2)continue;
    if(!a.hug&&!b.hug&&(a.up||b.up)&&mode==='play'&&friends(a,b)&&a.y>J.y-a.r&&b.y>J.y-b.r){hug(a,b);a.in=b.in=true;continue}
    if(a.up>2)nap(a,.1);if(b.up>2)nap(b,.1);
    if(a.hug&&b.hug||d>=m)continue;const nx=dx/d,ny=dy/d,ma=a.hug?1e9:a.r*a.r,mb=b.hug?1e9:b.r*b.r,s=ma+mb,o=(m-d)*.8;a.x-=nx*o*mb/s;a.y-=ny*o*mb/s;b.x+=nx*o*ma/s;b.y+=ny*o*ma/s;
    const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(vn<0){const f=vn<-J.w*.5?1.22:1,p=-vn*f/s;a.vx-=nx*p*mb;a.vy-=ny*p*mb;b.vx+=nx*p*ma;b.vy+=ny*p*ma;if(vn<-J.w*.9){if(!a.in||!b.in)sfxAt('fx2/bois-toc',.12,0,1.4);a.sq=Math.max(a.sq,.6);b.sq=Math.max(b.sq,.6)}}if(a.in||b.in)a.in=b.in=true}
   if(a.hug)continue;const top=a.y<J.y;if(a.x-a.r<J.x){a.x=J.x+a.r;a.vx=Math.abs(a.vx)*.25}if(a.x+a.r>J.r){a.x=J.r-a.r;a.vx=-Math.abs(a.vx)*.25}
   if(!top){const cy=J.b-J.c,left=a.x<J.x+J.c,right=a.x>J.r-J.c;if(a.y>cy&&(left||right)){const px=left?J.x+J.c:J.r-J.c,dx=a.x-px,dy=a.y-cy,d=Math.hypot(dx,dy)||.01,lim=J.c-a.r;if(d>lim){const nx=dx/d,ny=dy/d;a.x=px+nx*lim;a.y=cy+ny*lim;const v=a.vx*nx+a.vy*ny;if(v>0){a.vx-=nx*v*1.1;a.vy-=ny*v*1.1}a.in=true}}
    if(a.y+a.r>J.b){a.y=J.b-a.r;if(a.vy>J.w*.8){a.sq=1;if(!a.in)sfxAt('fx2/coussin',.3,0,1.2)}a.vy*=-.18;a.vx*=.97;a.in=true;if(a.up>2)nap(a,.7)}}}}

 const col=b=>COL[(b.n-1+COL.length)%COL.length];
 function skin(c,b,r,lw){if(b.joker){const P=()=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=r*(i%2?.66:1.16);c[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}c.closePath()};msShape(c,P,r,MS_PARTY[Math.floor(S.T*5)%5],'rgba(43,30,63,.16)',lw)}
  else{const [f,s]=col(b);msShape(c,()=>{c.beginPath();c.arc(0,0,r*.95,0,7)},r,f,s,lw);c.font=`700 ${r*(b.n>9?.92:1.12)}px Fredoka,Nunito,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=MS_INK;c.lineWidth=r*.2;c.strokeText(b.n,0,r*.3);c.fillStyle='#fff';c.fillText(b.n,0,r*.3)}}
 function ball(c,b,lx,ly){const r=b.r,lw=Math.max(2,r*.075),q=b.sq?Math.sin(b.sq*9)*b.sq*.16:0,joy=b.hug||b.joy,fear=!joy&&danger>.4&&b.y-b.r<J.line+J.w*.15;c.save();c.scale(1+q+(b.hug?.06*Math.sin(S.T*40):0),1-q);
  // her body and her number are drawn once, then copied: with fifteen of them an iPad was late behind the finger
  const z=r*1.4,id=(b.joker?'j'+Math.floor(S.T*5)%5:b.n)+' '+Math.round(r*S.R),K=SKIN[id]||(SKIN[id]={});if(b.joker)c.rotate(Math.sin(S.T*3)*.12);
  c.drawImage(msKeep(K,'x',z*2,z*2,S.R,x=>{x.translate(z,z);skin(x,b,r,lw)}),-z,-z,z*2,z*2);
  const e=r*(b.joker?.2:.19),ey=b.joker?-r*.12:-r*.44,shut=b.in&&!b.up&&!b.out&&!wow||b.blink<0&&b.blink>-.13?'sleep':'';msEye(c,-r*.3,ey,e,lx,ly,joy?'joy':fear?'fear':shut,lw*.75);msEye(c,r*.3,ey,e,lx,ly,joy?'joy':fear?'fear':shut,lw*.75);
  if(b.joker){c.strokeStyle=MS_INK;c.lineWidth=lw;c.beginPath();c.arc(0,r*.2,r*.22,.15,Math.PI-.15);c.stroke()}
  c.restore()}
 function jarPath(c,o){const x=J.x-o,r=J.r+o,b=J.b+o,k=J.c+o,y=J.y;c.beginPath();c.moveTo(x,y);c.lineTo(x,b-k);c.arcTo(x,b,x+k,b,k);c.lineTo(r-k,b);c.arcTo(r,b,r,b-k,k);c.lineTo(r,y)}
 function draw(c){const {W,H,T}=S,t=J.w*.05,lw=Math.max(3,J.w*.009),cxm=W/2,lx=Math.max(-1,Math.min(1,(hx-cxm)/(J.w*.4))),wob=sneeze?Math.sin(T*50)*sneeze*8:danger>1?Math.sin(T*45)*danger*1.6:0;
  {c.drawImage(msKeep(BACK,W+' '+H+' '+ROOM.naturalWidth,W+40,H+40,S.R,x=>{x.translate(20,20);x.fillStyle='#2a1a5e';x.fillRect(-20,-20,W+40,H+40);msCover(x,ROOM,W,H)}),-20,-20,W+40,H+40)}c.save();if(tilt){c.translate(W/2,H);c.rotate(tilt);c.translate(-W/2,-H)}c.save();c.translate(wob,0);
  // the monster whose belly is the jar: feet, horns, purple skin, glass, face under the glass
  const F=J.w*.2;[[-1],[1]].forEach(([s])=>{c.save();c.translate(cxm+s*J.w*.3,J.b+F*.86);c.beginPath();c.ellipse(0,0,J.w*.1,F*.2,0,0,7);c.fillStyle='#5B21B6';c.fill();c.strokeStyle=MS_INK;c.lineWidth=lw;c.stroke();c.restore()});
  const body=()=>{const x=J.x-t,r=J.r+t,b=J.b+F*.84,k=J.c+t;c.beginPath();c.moveTo(x,J.y);c.lineTo(x,b-k);c.arcTo(x,b,x+k,b,k);c.lineTo(r-k,b);c.arcTo(r,b,r,b-k,k);c.lineTo(r,J.y);c.closePath()};
  body();c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=lw*3.2;c.stroke();c.fillStyle='#7C3AED';c.fill();c.save();body();c.clip();c.fillStyle='#6427CC';c.beginPath();c.moveTo(J.r+t*.35,J.y);c.lineTo(J.r+t*2,J.y);c.lineTo(J.r+t*2,H);c.lineTo(J.x,H);c.lineTo(J.x+J.w*.3,J.b+F*.66);c.lineTo(J.r-J.c*.3,J.b+F*.62);c.closePath();c.fill();c.restore();body();c.strokeStyle=MS_INK;c.lineWidth=lw;c.stroke();
  jarPath(c,0);c.closePath();c.fillStyle='#F3EEFF';c.fill();c.save();jarPath(c,0);c.closePath();c.clip();c.fillStyle='#DDD3FA';c.fillRect(J.x,J.b-J.w*.035,J.w,J.w*.04);
  // too full: the line turns red
  c.setLineDash([J.w*.03,J.w*.025]);c.lineWidth=lw;c.strokeStyle=danger>.3&&Math.sin(T*14)>0?'#E5484D':'#C4B5FD';c.beginPath();c.moveTo(J.x,J.line);c.lineTo(J.r,J.line);c.stroke();c.setLineDash([]);c.restore();
  if(hand&&mode==='play'){c.strokeStyle='rgba(124,58,237,.4)';c.lineWidth=lw*1.1;c.setLineDash([2,J.w*.03]);c.lineCap='round';let y=J.b-hand.r;balls.forEach(b=>{const dx=Math.abs(b.x-hx),m=b.r+hand.r;if(dx<m&&!b.out)y=Math.min(y,b.y-Math.sqrt(m*m-dx*dx))});c.beginPath();c.moveTo(hx,J.y+4);c.lineTo(hx,Math.max(J.y+4,y));c.stroke();c.setLineDash([]);c.beginPath();c.arc(hx,y,hand.r*.9,0,7);c.stroke()}
  balls.filter(b=>!b.out).sort((a,b)=>(b.hug||0)-(a.hug||0)).forEach(b=>{c.save();c.translate(b.x,b.y);if(b.sulk)c.globalAlpha=.5;ball(c,b,Math.max(-1,Math.min(1,(hx-b.x)/J.w*1.6)),-.5);c.restore()});
  jarPath(c,0);c.strokeStyle=MS_INK;c.lineWidth=lw;c.stroke();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=J.w*.018;c.lineCap='round';c.beginPath();c.moveTo(J.x+J.w*.035,J.y+J.h*.12);c.lineTo(J.x+J.w*.035,J.y+J.h*.42);c.moveTo(J.x+J.w*.035,J.y+J.h*.48);c.lineTo(J.x+J.w*.035,J.y+J.h*.52);c.stroke();
  [[J.x-t,1],[J.r+t,-1]].forEach(([x,s])=>{c.save();c.translate(x+s*t*.5,J.y);msBox(c,-t*.95,-t*.45,t*1.9,t*.9,t*.45);c.fillStyle='#F2A900';c.fill();c.strokeStyle=MS_INK;c.lineWidth=lw;c.stroke();c.restore()});
  // its face
  const fy=J.b+F*.34,er=F*.25;c.fillStyle='#F472B6';[-1,1].forEach(s=>{c.beginPath();c.ellipse(cxm+s*J.w*.2,fy+F*.2,F*.17,F*.1,0,0,7);c.fill()});const mood=sneeze>.2||glad>.35?'joy':danger>.8?'fear':'';msEye(c,cxm-J.w*.105,fy,er,lx,-.7,mood,lw*.9);msEye(c,cxm+J.w*.105,fy,er,lx,-.7,mood,lw*.9);
  c.fillStyle='#5b1033';c.strokeStyle=MS_INK;c.lineWidth=lw*.9;c.beginPath();const mo=Math.max(mouth,sneeze);if(danger>.8&&!mo)c.ellipse(cxm,fy+F*.2,F*.09,F*.1,0,0,7);else{c.arc(cxm,fy+F*.08,F*(.17+.1*mo),0,Math.PI);c.closePath()}c.fill();c.stroke();c.restore();
  if(hand&&mode==='play'){const k=Math.min(1,hand.t*5);c.save();c.translate(hx,J.y-hand.r-6+Math.sin(T*3)*3);c.scale(k,k);ball(c,hand,0,.8);c.restore();if(demo||!drops&&!held)finger(c)}
  balls.filter(b=>b.out).forEach(b=>{c.save();c.translate(b.x,b.y);ball(c,b,0,-1);c.restore()});
  c.restore();if(!stars.length)return;const g=S.q('.bbbar').getBoundingClientRect();stars.forEach(s=>{const k=s.t*s.t,x=s.x+(g.x+g.width*Math.min(1,pairs/GOAL)-s.x)*k,y=s.y+(g.y+g.height/2-s.y)*k-Math.sin(s.t*3.1)*60,z=J.w*.12*(1.2-.5*s.t);if(STAR.naturalWidth)c.drawImage(STAR,x-z/2,y-z/2,z,z)})}
 // before her first throw, a finger slides to the friend
 function finger(c){const f=demo?null:balls.find(b=>b.n+(hand.n||0)===TG),k=(S.T%2.2)/2.2,e=Math.min(1,k/.6),to=f?f.x:S.W/2+J.w*.2,x=demo?hx:hx+(to-hx)*(1-Math.pow(1-e,2)),h=J.w*.1,y=J.y+J.w*(demo?.05:.03);c.save();c.globalAlpha=!demo&&k>.82?(1-k)*5.5:1;c.translate(x,y);c.rotate(-.3);c.lineWidth=5;c.strokeStyle=MS_INK;c.fillStyle='#ffe0c2';const P=[[-h*.12,0,h*.24,h*.6,h*.12],[-h*.3,h*.42,h*.68,h*.5,h*.2]];P.forEach(a=>{msBox(c,...a);c.stroke()});P.forEach(a=>{msBox(c,...a);c.fill()});c.restore()}
 S.start();lifeRow();
 // a few are already there; the first one in her hand has a friend she can see
 const n0=lv>=6?12:10;for(let i=0;i<n0;i++){let k;do{k=rnd(1,TG-1)}while(balls.some(b=>b.n+k===TG)||k*2===TG||balls.filter(b=>b.n===k).length>=Math.ceil(n0/Math.floor((TG-1)/2)));const b=mk(k);b.x=J.x+J.w*(.17+.66*((i%4)/3)+(i>>2&1?.07:0));b.y=J.b-J.w*(.14+.24*(i>>2));b.in=true;balls.push(b)}
 hand=mk(TG-balls[n0-1].n);next=draw1();showNext();hx=S.W/2;
 window[demo?'_miniDemo':'_mini']={S, // for the checks
  state:()=>({mode,due,turn,SUITE,pairs,GOAL,TG,lives,danger,balls:balls.map(b=>({n:b.n,x:b.x,y:b.y,r:b.r,in:b.in,joker:!!b.joker})),hand:hand&&{n:hand.n,r:hand.r,joker:!!hand.joker},J}),tap:x=>{aim(x);drop()},hx:()=>hx,friends}}
