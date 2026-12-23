/* ---------- Battle effects (backlog JEU-53, Glums' choice 22/12) ----------
   The gold objects still in the ladder become battle effects (E): at every right answer of a fight, the chosen effect
   flies to the monster (digits, letters, bubbles, lightning, confetti…), each subject with its own style. She wins
   them like the rest (3 in a subject with a game, 7 elsewhere) and chooses hers on the « Combattre ! » screen.
   Drawn in code: no image, no cost. Functions only (the ladder and the reveal call them later). */
// [name, motion, glyphs, colours, extra]. Glyphs: shape names, or 't:' then the characters to draw.
// Motions: volee (a stream along an arc), pluie (falls on the monster), bulles (float and pop), eclair (strikes from
// above), confettis (a packet bursts on the monster), spirale (turns around it and closes in), etoiles (a ring bursts).
const FX={
 maths:[[/*i18n*/'les chiffres volants','volee','t:123456789',['#7C3AED','#EC4899','#F59E0B','#10B981']],
  [/*i18n*/"la pluie d'étoiles",'pluie',['star','sparkle'],['#FDE047','#F59E0B','#FFFFFF']],
  [/*i18n*/"l'éclair magique",'eclair',['sparkle'],['#A78BFA','#F0ABFC']]],
 dictee:[[/*i18n*/'la pluie de lettres','pluie','t:ABCDEFGHIJLMNOPRSTUVZ',['#E5484D','#3D8BF2','#F2C230','#10B981']],
  [/*i18n*/'les flashs photo','etoiles',['sparkle','star'],['#FFFFFF','#FDE047'],{flash:1}],
  [/*i18n*/'les bulles de BD','bulles',['speech'],['#FFFFFF','#FDE68A']]],
 geo:[[/*i18n*/'la tornade de feuilles','spirale',['leaf'],['#22C55E','#84CC16','#F59E0B']],
  [/*i18n*/'les boules de neige','volee',['ball'],['#FFFFFF','#E0F2FE']],
  [/*i18n*/'la pluie tropicale','pluie',['drop'],['#38BDF8','#0EA5E9','#7DD3FC']]],
 science:[[/*i18n*/'les bulles','bulles',['bubble'],['#2DD4BF','#38BDF8','#A78BFA']],
  [/*i18n*/"l'éclair",'eclair',['bolt'],['#FDE047','#FACC15']],
  [/*i18n*/'les atomes','spirale',['atom'],['#0E9F8E','#3B82F6','#EC4899']]],
 lecture:[[/*i18n*/'les lettres volantes','volee','t:abcdefghijlmnoprstuv',['#0E9F8E','#E5484D','#7C3AED','#F59E0B']],
  [/*i18n*/'les papillons','volee',['butterfly'],['#F472B6','#A78BFA','#FB923C']],
  [/*i18n*/'la poussière de fée','pluie',['sparkle','star'],['#F9A8D4','#FDE68A','#C4B5FD']]],
 histoire:[[/*i18n*/'les flèches','volee',['arrow'],['#92400E','#B45309']],
  [/*i18n*/"la pluie de pièces d'or",'pluie',['coin'],['#F5C542']],
  [/*i18n*/'les confettis du roi','confettis',['confetti'],['#2563EB','#FDE047','#DC2626','#FFFFFF']],
  [/*i18n*/"les feux d'artifice",'etoiles',['sparkle','star'],['#F472B6','#60A5FA','#FDE047','#34D399']],
  [/*i18n*/'la pluie de couronnes','pluie',['crown'],['#F5C542','#FCD34D']],
  [/*i18n*/"l'éclair des dieux",'eclair',['bolt'],['#FDE047','#FFFFFF']],
  [/*i18n*/'les étincelles de la forge','confettis',['sparkle'],['#F97316','#FDE047','#EF4444']]],
 orthographe:[[/*i18n*/'les accents volants','volee','t:éèêàùçë',['#7C3AED','#2563EB','#DB2777']],
  [/*i18n*/"les gouttes d'encre",'pluie',['drop'],['#1E3A8A','#4338CA','#7C3AED']],
  [/*i18n*/'les plumes','volee',['feather'],['#FFFFFF','#C4B5FD','#FDE68A']],
  [/*i18n*/"les bulles d'encre",'bulles',['bubble'],['#4338CA','#7C3AED','#2563EB']],
  [/*i18n*/'les confettis de lettres','confettis','t:ABCDEFGHIJ',['#F59E0B','#10B981','#EC4899','#3B82F6']],
  [/*i18n*/"l'éclair d'encre",'eclair',['bolt'],['#6366F1','#A5B4FC']],
  [/*i18n*/'la tornade de lettres','spirale','t:abcdefghij',['#7C3AED','#0EA5E9','#DB2777']]],
 grammaire:[[/*i18n*/'les confettis','confettis',['confetti'],['#F5C542','#F472B6','#60A5FA','#34D399']],
  [/*i18n*/'les étoiles filantes','volee',['star'],['#FDE047','#F59E0B']],
  [/*i18n*/'les bulles de savon','bulles',['bubble'],['#F9A8D4','#A5F3FC','#DDD6FE']],
  [/*i18n*/"l'éclair bleu",'eclair',['bolt'],['#60A5FA','#BFDBFE']],
  [/*i18n*/'la tornade','spirale',['sparkle'],['#2DD4BF','#A78BFA']],
  [/*i18n*/'la pluie de cœurs','pluie',['heart'],['#F43F5E','#F472B6']],
  [/*i18n*/"les points d'exclamation",'volee','t:!?',['#E5484D','#2563EB','#F59E0B']]]};
function fxOf(cat,j){const f=(FX[cat]||[])[j];return f?{cat,j,n:f[0],m:f[1],g:f[2],c:f[3],x:f[4]||{}}:null}
const fxName=f=>tc(f.n);
// the effects she has, every subject; the one she chose (devoirs.fx = 'cat:j', '' or absent = the classic star)
function myFx(){const l=[];Object.keys(FX).forEach(c=>{if(!CATS[c])return;gearState(c).fx.forEach(j=>{const f=fxOf(c,j);if(f)l.push(f)})});return l}
function fxCur(){const v=String(store.get('devoirs.fx','')||'');if(!v)return null;const [c,j]=v.split(':');const f=fxOf(c,+j);
 return f&&CATS[c]&&gearState(c).fx.includes(+j)?f:null}
// the effects given at once for levels she had already passed (migration 13): shown « Nouveau ! » until she sees the row
function fxBonus(cat){return (store.get('devoirs.fxbonus.'+cat,null)||[]).filter(e=>typeof e==='string'&&e[0]==='E');}
const fxKey=f=>f.cat+':'+f.j;

// one glyph, as a small SVG (viewBox -10 -10 20 20). k: a shape name or a character; c: its colour
function fxGlyph(k,c,size){const S='stroke="#2A2340" stroke-width="1.1" stroke-linejoin="round"';let d;
 if(k.length===1||k==='!?')d=`<text x="0" y="6.6" text-anchor="middle" font-size="18" font-weight="700" font-family="var(--display,inherit)" fill="${c}" stroke="#fff" stroke-width="2.6" paint-order="stroke">${esc(k)}</text>`;
 else if(k==='star')d=`<path d="M0 -9 L2.6 -3 L9 -2.6 L4 1.6 L5.6 8.4 L0 4.8 L-5.6 8.4 L-4 1.6 L-9 -2.6 L-2.6 -3Z" fill="${c}" ${S}/>`;
 else if(k==='sparkle')d=`<path d="M0 -9 Q1.2 -1.2 9 0 Q1.2 1.2 0 9 Q-1.2 1.2 -9 0 Q-1.2 -1.2 0 -9Z" fill="${c}" stroke="${c==='#FFFFFF'?'#F5C542':'#fff'}" stroke-width=".8"/>`;
 else if(k==='drop')d=`<path d="M0 -9 C4 -3 7 1 7 3.6 A7 7 0 0 1 -7 3.6 C-7 1 -4 -3 0 -9Z" fill="${c}" ${S}/><ellipse cx="-2.6" cy="2.4" rx="1.4" ry="2.4" fill="#fff" opacity=".7"/>`;
 else if(k==='bubble')d=`<circle r="8" fill="${c}" fill-opacity=".35" stroke="${c}" stroke-width="1.6"/><path d="M-4.6 -2.6 A5.4 5.4 0 0 1 -1 -5.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`;
 else if(k==='speech')d=`<path d="M-8.5 -7 H8.5 Q9.5 -7 9.5 -6 V3 Q9.5 4 8.5 4 H-1 L-5.5 8.5 L-4.5 4 H-8.5 Q-9.5 4 -9.5 3 V-6 Q-9.5 -7 -8.5 -7Z" fill="${c}" ${S}/><text x="0" y="2.4" text-anchor="middle" font-size="9.5" font-weight="700" font-family="var(--display,inherit)" fill="#E5484D">!</text>`;
 else if(k==='leaf')d=`<path d="M-7 7 Q-8 -6 7 -7 Q8 6 -7 7Z" fill="${c}" ${S}/><path d="M-7 7 L3 -3" stroke="#2A2340" stroke-width=".9" fill="none"/>`;
 else if(k==='ball')d=`<circle r="7.5" fill="${c}" ${S}/><circle cx="-2.6" cy="-2.6" r="2" fill="#fff"/><circle cx="2.4" cy="2.8" r="1.2" fill="#BAE6FD"/>`;
 else if(k==='bolt')d=`<path d="M2.4 -9.5 L-6 1.2 H-0.6 L-3 9.5 L6.4 -2 H1.2 L3.6 -9.5Z" fill="${c}" ${S}/>`;
 else if(k==='atom')d=`<g fill="none" stroke="${c}" stroke-width="1.5"><ellipse rx="8.6" ry="3.4"/><ellipse rx="8.6" ry="3.4" transform="rotate(60)"/><ellipse rx="8.6" ry="3.4" transform="rotate(-60)"/></g><circle r="2.4" fill="${c}" ${S}/>`;
 else if(k==='butterfly')d=`<g ${S}><path d="M0 -1 Q-9 -10 -9 -2 Q-9 3 0 1Z" fill="${c}"/><path d="M0 -1 Q9 -10 9 -2 Q9 3 0 1Z" fill="${c}"/><path d="M0 1 Q-7 8 -4 8 Q-1 8 0 2Z" fill="${c}"/><path d="M0 1 Q7 8 4 8 Q1 8 0 2Z" fill="${c}"/></g><rect x="-.9" y="-4" width="1.8" height="9" rx=".9" fill="#2A2340"/>`;
 else if(k==='arrow')d=`<path d="M-9 0 H5" stroke="${c}" stroke-width="2" stroke-linecap="round"/><path d="M9 0 L3 -3.6 L3 3.6Z" fill="#9CA3AF" ${S}/><path d="M-9 0 L-6 -3.6 M-9 0 L-6 3.6 M-6.6 0 L-3.6 -3.6 M-6.6 0 L-3.6 3.6" stroke="#E5484D" stroke-width="1.6" stroke-linecap="round"/>`;
 else if(k==='coin')d=`<circle r="7.6" fill="${c}" ${S}/><circle r="4.8" fill="none" stroke="#B7791F" stroke-width="1.2"/><path d="M-1.6 -3 L1 -3.6 L1 3.6" stroke="#B7791F" stroke-width="1.3" fill="none"/>`;
 else if(k==='crown')d=`<path d="M-8 5 L-8 -5 L-4 -1 L0 -7 L4 -1 L8 -5 L8 5Z" fill="${c}" ${S}/><circle cx="0" cy="1.6" r="1.6" fill="#E5484D"/><circle cx="-4.6" cy="2.4" r="1.1" fill="#3B82F6"/><circle cx="4.6" cy="2.4" r="1.1" fill="#3B82F6"/>`;
 else if(k==='confetti')d=`<rect x="-5" y="-2.2" width="10" height="4.4" rx="1" fill="${c}" stroke="#2A2340" stroke-width=".6"/>`;
 else if(k==='heart')d=`<path d="M0 7.6 C-9 1.4 -8.6 -6.8 -3.6 -6.8 C-1.6 -6.8 0 -5 0 -3.6 C0 -5 1.6 -6.8 3.6 -6.8 C8.6 -6.8 9 1.4 0 7.6Z" fill="${c}" ${S}/>`;
 else if(k==='feather')d=`<path d="M-7 8 Q-6 -4 7 -9 Q5 3 -7 8Z" fill="${c}" ${S}/><path d="M-8 9 Q-1 1 5 -6" stroke="#2A2340" stroke-width=".9" fill="none"/>`;
 else d=`<circle r="6" fill="${c}" ${S}/>`;
 return `<svg viewBox="-10 -10 20 20" width="${size}" height="${size}" aria-hidden="true" style="overflow:visible">${d}</svg>`}
const fxGlyphs=f=>typeof f.g==='string'&&f.g.startsWith('t:')?[...f.g.slice(2)].map(ch=>ch==='!'||ch==='?'?ch:ch):f.g;
// the small picture of an effect (choice chips, end of the Test): three of its glyphs
function fxIcon(f,big){const G=fxGlyphs(f),s=big?44:20,pos=big?[[-26,10,-14],[0,-12,8],[26,8,18]]:[[-10,4,-14],[0,-5,8],[10,4,18]];
 return `<span class="fxico${big?' big':''}" aria-hidden="true">${pos.map(([x,y,r],i)=>`<i style="transform:translate(${x}px,${y}px) rotate(${r}deg)">${fxGlyph(G[i%G.length],f.c[i%f.c.length],s)}</i>`).join('')}</span>`}

// Plays an effect in host (a positioned box), from point A to point B (page coordinates of host's rectangle).
// Returns the time (ms) when it reaches the monster: the rain, the bubbles and the spiral hit it when they really reach it
// (SON-20). Its sounds follow the animation: o.ev(kind,ms,i) is told when it starts ('go'), when each glyph arrives
// ('land'), when it bursts ('burst') and when it hits ('hit'); by default fxSound plays the effect's own sounds.
function fxPlay(f,host,A,B,o){o=o||{};const ev=o.ev||fxSound(f);if(!host||!host.animate)return 0;const H=host.getBoundingClientRect(),a={x:A.x-H.left,y:A.y-H.top},b={x:B.x-H.left,y:B.y-H.top};
 const reduce=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,G=fxGlyphs(f),sz=o.size||Math.round(Math.min(44,Math.max(30,Math.hypot(b.x-a.x,b.y-a.y)/7))),R=(x,y)=>x+Math.random()*(y-x);
 const layer=document.createElement('div');layer.className='fxlayer';layer.setAttribute('aria-hidden','true');host.appendChild(layer);
 let n=0;const add=(x,y)=>{const e=document.createElement('i');e.className='fxp';e.innerHTML=fxGlyph(G[n%G.length],f.c[n%f.c.length],sz);n++;e.style.left=x+'px';e.style.top=y+'px';layer.appendChild(e);return e};
 const go=(e,k,ms,delay,ease)=>e.animate(k,{duration:reduce?1:ms,delay:reduce?0:delay,easing:ease||'ease-in',fill:'both'});
 let end=0,hitAt=380;
 if(f.m==='volee'){for(let i=0;i<6;i++){const e=add(a.x,a.y),lift=R(50,120),dx=b.x-a.x+R(-18,18),dy=b.y-a.y+R(-18,18),K=[];
   for(let t=0;t<=1.001;t+=.2){const x=dx*t,y=dy*t-lift*4*t*(1-t);K.push({transform:`translate(${x}px,${y}px) rotate(${t*R(180,400)}deg) scale(${.6+.6*t})`,opacity:t<.9?1:0})}
   go(e,K,430,i*55,'linear');ev('land',i*55+390,i);end=Math.max(end,430+i*55)}ev('go',0);hitAt=430}
 else if(f.m==='pluie'){for(let i=0;i<10;i++){const dl=R(0,230),x=b.x+R(-70,70),e=add(x,b.y),fall=Math.max(90,b.y-sz/2);
   go(e,[{transform:`translateY(${-fall}px) rotate(0deg)`,opacity:0},{opacity:1,offset:.2},{transform:`translateY(${R(-10,20)}px) rotate(${R(-90,90)}deg)`,opacity:1,offset:.85},{transform:`translateY(${R(10,30)}px) scale(.6)`,opacity:0}],520,dl);ev('land',dl+440,i);end=Math.max(end,760)}hitAt=520}
 else if(f.m==='bulles'){for(let i=0;i<7;i++){const e=add(a.x,a.y),dx=b.x-a.x+R(-30,30),dy=b.y-a.y+R(-30,30),w=R(14,26),K=[];
   for(let t=0;t<=1.001;t+=.25)K.push({transform:`translate(${dx*t}px,${dy*t+Math.sin(t*9)*w}px) scale(${.5+.7*t})`,opacity:1});K.push({transform:`translate(${dx}px,${dy}px) scale(1.9)`,opacity:0});
   go(e,K,560,i*40,'ease-out');ev('land',i*40+500,i);end=Math.max(end,560+i*40)}ev('go',0);hitAt=540}
 else if(f.m==='eclair'){const h=Math.max(120,b.y+10),bolt=document.createElement('i');bolt.className='fxbolt';
   const pts=[[0,0],[-14,h*.3],[8,h*.32],[-10,h*.66],[10,h*.68],[0,h]].map(p=>p.join(',')).join(' ');
   bolt.innerHTML=`<svg width="60" height="${h}" viewBox="-30 0 60 ${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${f.c[0]}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" opacity=".5"/><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
   bolt.style.left=(b.x-30)+'px';bolt.style.top=(b.y-h)+'px';layer.appendChild(bolt);
   go(bolt,[{opacity:0},{opacity:1,offset:.15},{opacity:.2,offset:.35},{opacity:1,offset:.5},{opacity:0}],520,300,'linear');
   for(let i=0;i<8;i++){const e=add(b.x,b.y),an=i/8*Math.PI*2,r=R(40,75);go(e,[{transform:'scale(.3)',opacity:0},{transform:'scale(1)',opacity:1,offset:.2},{transform:`translate(${Math.cos(an)*r}px,${Math.sin(an)*r}px) scale(.7)`,opacity:0}],480,400,'ease-out')}
   ev('go',300);ev('burst',400);end=900;hitAt=360}
 else if(f.m==='confettis'||f.m==='etoiles'){const p=add(a.x,a.y),dx=b.x-a.x,dy=b.y-a.y;
   go(p,[{transform:'translate(0,0) scale(.8)'},{transform:`translate(${dx/2}px,${dy/2-60}px) scale(1.1) rotate(200deg)`},{transform:`translate(${dx}px,${dy}px) scale(1.3) rotate(400deg)`,opacity:1},{transform:`translate(${dx}px,${dy}px) scale(2)`,opacity:0}],400,0,'ease-in');
   const N=f.m==='confettis'?16:10;for(let i=0;i<N;i++){const e=add(b.x,b.y),an=f.m==='etoiles'?i/N*Math.PI*2:R(0,Math.PI*2),r=f.m==='etoiles'?72:R(40,110),down=f.m==='confettis'?R(20,60):0;
    go(e,[{transform:'scale(.2) rotate(0deg)',opacity:0},{transform:`translate(${Math.cos(an)*r*.7}px,${Math.sin(an)*r*.7}px) scale(1) rotate(${R(90,360)}deg)`,opacity:1,offset:.45},{transform:`translate(${Math.cos(an)*r}px,${Math.sin(an)*r+down}px) scale(.8) rotate(${R(360,720)}deg)`,opacity:0}],560,360,'ease-out')}
   ev('go',0);ev('burst',360);end=940;hitAt=380}
 else{for(let i=0;i<8;i++){const e=add(b.x,b.y),a0=i/8*Math.PI*2,K=[];for(let t=0;t<=1.001;t+=.125){const r=95*(1-t),an=a0+t*Math.PI*2.2;K.push({transform:`translate(${Math.cos(an)*r}px,${Math.sin(an)*r*.8}px) rotate(${t*360}deg) scale(${.7+.5*t})`,opacity:t<.92?1:0})}
   go(e,K,520,0,'ease-in');end=560}ev('go',0);ev('land',480);hitAt=480}
 if(f.x.flash){const fl=document.createElement('i');fl.className='fxflash';layer.appendChild(fl);go(fl,[{opacity:0},{opacity:.85,offset:.2},{opacity:0}],320,hitAt-80,'linear')}
 ev('hit',hitAt);setTimeout(()=>layer.remove(),end+400);return reduce?0:hitAt}
// ---------- Their sounds (backlog SON-20, Glums' choices of 23/12, Freesound CC0, list in art/sfx/README.md) ----------
// Each effect is a little sequence that follows its animation: go = when it starts, land = each glyph that arrives (each
// one a little higher or lower: up = a rising scale, pent = random notes of a pentatonic scale, jit = slightly varied,
// low = lower), burst = when it bursts, hit = its own impact on the monster, in place of the common hit (Glums 23/12:
// the bip of the right answer first, then the effect with its impact). [file in art/sfx/fx, level in dB, mode or speed].
// The files are stored at -18 dB (loudest 100 ms), so the level is what the game plays.
const FX_SND={
 'maths:0':{go:["sent",-28],land:["xylo",-28,"up"],hit:["bonk",-23]}, // les chiffres volants
 'science:0':{land:["bpop",-29,"jit"],hit:["bpop",-21,0.7]}, // les bulles
 'lecture:0':{go:["swoosh",-27],land:["key",-27,"jit"],hit:["bonk",-23]}, // les lettres volantes
 'lecture:1':{go:["wings",-25],hit:["wink",-25]}, // les papillons
 'orthographe:1':{land:["drip2",-27,"jit"],hit:["dropsplash",-22]}, // les gouttes d'encre
 'maths:1':{land:["dink",-29,"pent"],hit:["burst",-24]}, // la pluie d'étoiles
 'maths:2':{go:["laser",-25],hit:["burst",-24]}, // l'éclair magique
 'geo:0':{go:["spin",-25],land:["leaves",-28],hit:["boink",-23]}, // la tornade de feuilles
 'geo:1':{land:["snowhit",-28,"jit"],hit:["snowhit",-21]}, // les boules de neige
 'geo:2':{land:["droplet",-29,"low"],hit:["splash",-23]}, // la pluie tropicale
 'science:1':{go:["zap7",-25],hit:["crack",-22]}, // l'éclair
 'science:2':{go:["teleport",-26],land:["blip2",-27],hit:["burst",-24]}, // les atomes
 'lecture:2':{land:["diamond",-30,"pent"],hit:["wink",-25]}, // la poussière de fée
 'orthographe:3':{land:["bubble",-29,"low"],hit:["plopw",-21,0.75]}, // les bulles d'encre
 'orthographe:5':{go:["zap7",-26],burst:["plop",-27]}, // l'éclair d'encre
 'histoire:1':{land:["coin3",-29,"jit"],hit:["coinshower",-23]}, // la pluie de pièces d'or
 'histoire:3':{go:["swoosh",-27],burst:["popper",-25]}, // les feux d'artifice
 'histoire:5':{go:["zap9",-25],burst:["thunder",-25]}, // l'éclair des dieux
 'grammaire:1':{go:["woosh",-27],land:["glass",-31,"up"],hit:["burst",-24]}, // les étoiles filantes
 'grammaire:3':{go:["stun",-25],hit:["crack",-22]}, // l'éclair bleu
 'grammaire:5':{land:["pluck",-28,"pent"],hit:["boink",-23,1.15]}, // la pluie de cœurs
 'dictee:0':{land:["key",-27,"jit"],hit:["bonk",-23]}, // la pluie de lettres
 'dictee:1':{go:["swoosh",-28],burst:["shutter",-24]}, // les flashs photo
 'dictee:2':{land:["cpop",-28,"jit"],hit:["bpop",-21,0.8]}, // les bulles de BD
};
// an effect without its own sounds (one won before the new ladder) takes those of an effect that moves the same way
const FX_SND_MOVE={volee:'maths:0',pluie:'orthographe:1',bulles:'science:0',eclair:'science:1',confettis:'histoire:3',etoiles:'histoire:3',spirale:'geo:0'};
const FX_EL=[...new Set(Object.values(FX_SND).flatMap(r=>['go','land','burst','hit'].map(k=>r[k]&&r[k][0]).filter(Boolean)))];
const FX_PENT=[1,1.122,1.26,1.498,1.682,2];
function fxSound(f){const r=FX_SND[f.cat+':'+f.j]||FX_SND[FX_SND_MOVE[f.m]]||{};let n=0;
 const rate=(m,i)=>m==='up'?FX_PENT[i%6]:m==='pent'?FX_PENT[Math.floor(Math.random()*6)]:m==='jit'?.9+Math.random()*.22:m==='low'?.78+Math.random()*.16:typeof m==='number'?m:1;
 return (k,ms,i)=>{const s=r[k];if(!s||(k==='hit'&&r.burst))return;sfxAt('fx/'+s[0],Math.min(1.6,Math.pow(10,(s[1]+18)/20)),k==='hit'?ms-20:ms,rate(s[2],i==null?n++:i))}}
// Glums 23/12: the bip of the right answer first, then the effect (ms)
const FX_AFTER_BIP=400;
// the middle of an element, in page coordinates
const fxMid=(el,fy)=>{const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height*(fy==null?.5:fy)}};

// The choice, on the « Combattre ! » screen: the classic star, then her effects. A tap chooses and shows it on the monster.
function fxPickHTML(){const L=myFx();if(!L.length)return'';const cur=fxCur(),seen=store.get('devoirs.fxseen',null)||[];
 const chip=(v,on,ico,name,isNew)=>`<button class="chip fxc" data-fx="${v}" aria-pressed="${on}">${ico}<span>${esc(name)}</span>${isNew?`<em class="fxnew">${tt('Nouveau !')}</em>`:''}</button>`;
 return `<div class="fxpick"><p class="sect">✨ ${tt('Ton effet de combat')}</p><div class="chips">${chip('',!cur,`<span class="fxico" aria-hidden="true"><i>${fxGlyph('sparkle','#F2A900',20)}</i></span>`,tt('Classique'),0)}${L.map(f=>chip(fxKey(f),!!cur&&fxKey(cur)===fxKey(f),fxIcon(f),cap(fxName(f)),!seen.includes(fxKey(f)))).join('')}</div></div>`}
function fxPickWire(){const box=view().querySelector('.fxpick');if(!box)return;store.set('devoirs.fxseen',[...new Set([...(store.get('devoirs.fxseen',null)||[]),...myFx().map(fxKey)])]);
 box.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>{const v=b.dataset.fx;store.set('devoirs.fx',v);track('effet_choisi',v?{c:v.split(':')[0],i:+v.split(':')[1]}:{});
  box.querySelectorAll('[data-fx]').forEach(x=>{x.setAttribute('aria-pressed',String(x===b));const nw=x.querySelector('.fxnew');if(nw&&x===b)nw.remove()});sfx('pop');
  const d=view().querySelector('.duel'),me=d&&d.querySelector('.mascot'),mon=d&&d.querySelector('.monster'),f=fxCur();if(!me||!mon)return;
  if(f){const t=fxPlay(f,d,fxMid(me,.45),fxMid(mon,.5));setTimeout(()=>{mon.classList.remove('hit');void mon.offsetWidth;mon.classList.add('hit')},t)}})}
// the target of the reveal: a straw dummy with a bullseye, drawn in code
function fxTargetSVG(){return `<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M50 70 V116 M34 116 H66" stroke="#8B5A2B" stroke-width="7" stroke-linecap="round"/>
 <circle cx="50" cy="48" r="40" fill="#fff" stroke="#2A2340" stroke-width="2.4"/><circle cx="50" cy="48" r="30" fill="#E5484D"/><circle cx="50" cy="48" r="20" fill="#fff"/><circle cx="50" cy="48" r="10" fill="#E5484D"/></svg>`}
