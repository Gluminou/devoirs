/* Monstres Malins : les familiers animés un par un, petits et grands (backlog JEU-102, 26/12, Glums).
   Quand on touche un familier, ou quand il sort de son œuf, son dessin (art/pet) est déformé par morceaux :
   tête, pattes, ailes, queue. Aucun dessin en plus ; yeux fermés et effets sont peints en code (direction artistique).
   window.FAMILIERS : peut(cle), touche(cle, g, fete), oeuf(canevas, cle, images). cle = matière:rang pour le petit, matière:rang:2 pour le grand. Appelé par src/js/44-familiers-animes.js.
   Sans WebGL, l'app garde l'ancienne réaction (PET_FX, 05-deblocages.js). */
window.FAMILIERS=(()=>{
'use strict';
// le rectangle arrondi des bulles : Path2D.roundRect n'existe que depuis Safari 16
const rond=(p,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);p.moveTo(x+r,y);p.arcTo(x+w,y,x+w,y+h,r);p.arcTo(x+w,y+h,x,y+h,r);p.arcTo(x,y+h,x,y,r);p.arcTo(x,y,x+w,y,r);p.closePath()};
// ---------- Marionnette ----------
/* Marionnette : une image plate de familier, déformée par morceaux (tête, pattes, queue, ailes), sans aucun dessin en plus.
   Une grille de points est posée sur l'image ; chaque morceau dit, pour chaque point, à quel poids il l'entraîne.
   Les yeux fermés sont peints en code sur une copie de l'image. Tout est rendu par un seul canevas WebGL partagé. */
const INK='#2B1E3F',TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
// distance à une ligne brisée, puis poids 1 dedans, 0 au-delà du bord flou
function near(x,y,pts){let d=1e9;for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],vx=bx-ax,vy=by-ay,k=clamp(((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy));d=Math.min(d,Math.hypot(x-ax-k*vx,y-ay-k*vy))}return d}
const cap=(pts,r,f)=>(x,y)=>1-ss(r,r+f,near(x,y,pts));
const ell=(cx,cy,rx,ry,f)=>(x,y)=>1-ss(1,1+f,Math.hypot((x-cx)/rx,(y-cy)/ry));
const along=(a,b)=>(x,y)=>clamp(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2));
// un membre : poids autour de sa ligne, qui monte doucement à partir de l'articulation (premier point)
function limb(n,pts,r,f,soft=.3,curl=0){const a=pts[0],b=pts[pts.length-1],c=cap(pts,r,f),s=along(a,b);return{n,pv:a,w:(x,y)=>c(x,y)*ss(0,soft,s(x,y)),s:curl?(x,y)=>mix(1-curl,1,s(x,y)):null}}
const N=56;let GL=null,glc=null;
function glInit(){if(GL)return GL;glc=document.createElement('canvas');glc.width=glc.height=1024;const g=glc.getContext('webgl',{premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});if(!g)return null;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},p=g.createProgram();
 g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a,u;varying vec2 v;void main(){v=u;gl_Position=vec4(a,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'));
 g.linkProgram(p);g.useProgram(p);const idx=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*(N+1)+i;idx.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),g.STATIC_DRAW);
 const mk=n=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);const l=g.getAttribLocation(p,n);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);return b};
 const uv=mk('u'),U=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)U.push(i/N,j/N);g.bufferData(g.ARRAY_BUFFER,new Float32Array(U),g.STATIC_DRAW);const pos=mk('a');
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);GL={g,pos,n:idx.length};return GL}
const PAD=128; // marge autour de l'image dans le canevas partagé : une patte peut sortir du cadre
class Marionnette{
 constructor(img,rig){this.img=img;this.rig=rig;this.w=img.naturalWidth;this.h=img.naturalHeight;this.tex={};
  this.V=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i/N*this.w,y=j/N*this.h;this.V.push([x,y,rig.parts.map(p=>p.w?p.w(x,y):1),rig.parts.map(p=>p.s?p.s(x,y):1)])}
  // calque : un morceau redessiné par-dessus (une tête devant des ailes), découpé net, qui ne suit que ses propres articulations
  const K=rig.calque;if(K)this.L=this.V.map(([x,y,W,S])=>[x,y,rig.parts.map((p,i)=>K.morceaux[p.n]==='plein'?1:K.morceaux[p.n]?W[i]:0),S]);
  this.K=(rig.souples||[]).map(K=>({K,V:this.V.map(([x,y,W,S])=>[x,y,rig.parts.map((p,i)=>{const k=K.w[p.n];return k===undefined?(p.n==='corps'?W[i]:0):typeof k==='function'?k(x,y):k}),S])}))}
 /* morceau souple (queue, aile) : découpé avec son liseré, déformé à part, glissé derrière le corps (le liseré du corps passe dessous, pour que la racine reste attachée) ; l'image de base est alors peinte sans lui.
    forme : son contour, au plus juste du côté du corps ; fond(c) : ce qui dépasse sous le corps ; bord(c) : liseré du corps refait à l'endroit libéré */
 souple(K){if(this.tex['S'+K.n])return this.tex['S'+K.n];return this.tex['S'+K.n]=this.envoie(x=>{if(K.fond)K.fond(x);x.save();x.clip(new Path2D(K.forme));x.drawImage(this.img,0,0);x.restore()})}
 texture(k,calque){const cle=k+(calque?'+':'');if(this.tex[cle])return this.tex[cle];return this.tex[cle]=this.envoie(x=>{if(calque)x.clip(new Path2D(this.rig.calque.forme));x.drawImage(this.img,0,0);if(k&&this.rig.paint[k])this.rig.paint[k](x);
  if(!calque)for(const K of this.rig.souples||[]){x.save();x.globalCompositeOperation='destination-out';x.fill(new Path2D(K.forme));x.restore();if(K.trait)K.trait(x)}})}
 envoie(peint){const {g}=GL,S=2,c=document.createElement('canvas');c.width=this.w*S;c.height=this.h*S;const x=c.getContext('2d');x.scale(S,S);x.imageSmoothingQuality='high';x.lineCap=x.lineJoin='round';peint(x);
  const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);for(const [a,b] of [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);return t}
 move(x,y,W,S,pose){const P=this.rig.parts;for(let k=0;k<P.length;k++){const q=pose[P[k].n];if(!q||!W[k])continue;const [px,py]=P[k].pv,r=(q.r||0)*S[k]*Math.PI/180,c=Math.cos(r),s=Math.sin(r),dx=(x-px)*(q.sx??1),dy=(y-py)*(q.sy??1);
   x=mix(x,px+dx*c-dy*s+(q.x||0)*S[k],W[k]);y=mix(y,py+dx*s+dy*c+(q.y||0)*S[k],W[k])}return[x,y]}
 // pièce détachée (chapeau, tête, ailes) : découpée net dans l'image, posée d'un bloc par sa chaîne d'articulations ; la base est alors peinte sans elle (visage 'nu…')
 poser(c,noms,pose){for(const n of [...noms].reverse()){const p=this.rig.parts.find(p=>p.n===n)||this.rig.libres[n],q=pose[n]||{},[x,y]=p.pv;c.translate(x+(q.x||0),y+(q.y||0));c.rotate((q.r||0)*Math.PI/180);c.scale(q.sx??1,q.sy??1);c.translate(-x,-y)}}
 en(n,x,y,pose){const c=this._c=this._c||document.createElement('canvas').getContext('2d');c.setTransform(1,0,0,1,0,0);this.poser(c,this.rig.pieces.find(p=>p.n===n).chaine,pose);const p=c.getTransform();return[p.a*x+p.c*y+p.e,p.b*x+p.d*y+p.f]}
 piece(P,k){const cle='P'+P.n+k;if(this.tex[cle])return this.tex[cle];const S=3,c=document.createElement('canvas');c.width=this.w*S;c.height=this.h*S;const x=c.getContext('2d');x.scale(S,S);x.imageSmoothingQuality='high';x.clip(new Path2D(P.forme));x.drawImage(this.img,0,0);if(P.paint&&P.paint[k])P.paint[k](x);return this.tex[cle]=c}
 at(x,y,pose){const P=this.rig.parts;return this.move(x,y,P.map(p=>p.w?p.w(x,y):1),P.map(p=>p.s?p.s(x,y):1),pose)}
 // dessine dans ctx, dont l'unité est le pixel de l'image
 draw(ctx,pose){const D=pose.det?this.rig.pieces:[],ici=(P,f)=>{ctx.save();if(pose.clip)ctx.clip(pose.clip);this.poser(ctx,P.chaine,pose);f();ctx.restore()};
  for(const P of D)ici(P,()=>{ctx.strokeStyle='#fff';ctx.lineJoin='round';ctx.lineWidth=P.lisere??17;ctx.stroke(new Path2D(P.forme))});
  const mets=P=>ici(P,()=>ctx.drawImage(this.piece(P,pose.piece||''),0,0,this.w,this.h));for(const P of D)if(P.derriere)mets(P);
  this.corps(ctx,pose);if(pose.entre)pose.entre(ctx);for(const P of D)if(!P.derriere)mets(P)}
 corps(ctx,pose){const G=glInit();if(!G){ctx.drawImage(this.img,0,0);return}const {g}=G,B=256+2*PAD;g.viewport(0,0,1024,1024);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
  const passe=(V,tex)=>{const A=new Float32Array(V.length*2);let i=0;for(const [x,y,W,S] of V){const [a,b]=this.move(x,y,W,S,pose);A[i++]=(a+PAD)/B*2-1;A[i++]=1-(b+PAD)/B*2}
   g.bindTexture(g.TEXTURE_2D,tex);g.bindBuffer(g.ARRAY_BUFFER,G.pos);g.bufferData(g.ARRAY_BUFFER,A,g.DYNAMIC_DRAW);g.drawElements(g.TRIANGLES,G.n,g.UNSIGNED_SHORT,0)};
  if(this.K.length)passe(this.V,this.tex.bord||(this.tex.bord=this.envoie(x=>{for(const {K} of this.K)if(K.bord)K.bord(x)})));for(const {K,V} of this.K)passe(V,this.souple(K));passe(this.V,this.texture(pose.face||''));if(this.L)passe(this.L,this.texture(pose.face||'',true));
  ctx.imageSmoothingQuality='high';ctx.drawImage(glc,-PAD,-PAD,B,B)}}
// images clés : kf(t,[0,0],[.3,12],[.6,0]) ; oscillation amortie : wob(t,début,fréquence,amorti)
function kf(t,...K){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0]){const k=(t-K[i-1][0])/(K[i][0]-K[i-1][0]);return mix(K[i-1][1],K[i][1],K[i][2]?K[i][2](k):k*k*(3-2*k))}return K[K.length-1][1]}
const out=k=>1-(1-k)**3,inn=k=>k*k*k,lin=k=>k;
const wob=(t,t0,hz,dec=0)=>t<t0?0:Math.sin((t-t0)*hz*TAU)*Math.exp(-dec*(t-t0));
const during=(t,a,b,e=.12)=>ss(a,a+e,t)*(1-ss(b-e,b,t));
const blink=(t,...T)=>T.some(a=>t>=a&&t<a+.13);

// ---------- Petits effets dessinés ----------
/* Les petits effets autour du familier, dans la direction artistique : contour prune, aplat, une ombre, un reflet. */
const pen=(c,w=4)=>{c.lineWidth=w;c.strokeStyle=INK;c.lineJoin=c.lineCap='round'};
// un trait seul porte aussi le fin liseré blanc : il se voit sur un thème sombre
const lisere=(c,w)=>{c.lineWidth=w+4.5;c.strokeStyle='#fff';c.stroke();pen(c,w);c.stroke()};
const inAt=(c,x,y,s,r,f)=>{if(s<=.01)return;c.save();c.translate(x,y);c.rotate(r||0);c.scale(s,s);f(c);c.restore()};
const star=(c,x,y,s,col='#FDE047',r=0)=>inAt(c,x,y,s,r,c=>{c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4-Math.PI/2,R=k%2?4.6:13;c.lineTo(Math.cos(a)*R,Math.sin(a)*R)}c.closePath();pen(c,3);c.stroke();c.fillStyle=col;c.fill()});
const heart=(c,x,y,s,r=0)=>inAt(c,x,y,s,r,c=>{const p=new Path2D('M0 11 C-17 0 -12 -14 -4 -11 Q-1 -10 0 -6 Q1 -10 4 -11 C12 -14 17 0 0 11Z');pen(c,4);c.stroke(p);c.fillStyle='#F472B6';c.fill(p);c.strokeStyle='#fff';c.lineWidth=2.4;c.beginPath();c.arc(-5,-4,3.4,Math.PI,Math.PI*1.5);c.stroke()});
const bulle=(c,x,y,r,o=1)=>{if(r<1)return;c.save();c.globalAlpha=o;c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle='rgba(186,230,253,.55)';c.fill();pen(c,3.4);c.stroke();c.strokeStyle='#fff';c.lineWidth=Math.max(2.4,r*.1);c.beginPath();c.arc(x,y,r*.68,Math.PI*1.05,Math.PI*1.45);c.stroke();c.beginPath();c.arc(x,y,r*.68,Math.PI*1.6,Math.PI*1.66);c.stroke();c.restore()};
const goutte=(c,x,y,s,r)=>inAt(c,x,y,s,r,c=>{const p=new Path2D('M0 -10 C6 -2 7 1 7 4 A7 7 0 0 1 -7 4 C-7 1 -6 -2 0 -10Z');pen(c,3);c.stroke(p);c.fillStyle='#7DD3FC';c.fill(p)});
const trait=(c,x,y,a,l1,l2,o=1,w=5)=>{if(o<=0)return;c.save();c.globalAlpha=o;pen(c,w);c.beginPath();c.moveTo(x+Math.cos(a)*l1,y+Math.sin(a)*l1);c.lineTo(x+Math.cos(a)*l2,y+Math.sin(a)*l2);lisere(c,w);c.restore()};
const fumee=(c,x,y,r,o=1,col='#E5E7EB')=>{if(r<1||o<=0)return;c.save();c.globalAlpha=o;c.beginPath();for(const [a,b,k] of [[-.7,.15,.6],[0,-.3,.75],[.7,.1,.6],[0,.3,.6]]){c.moveTo(x+a*r+k*r,y+b*r);c.arc(x+a*r,y+b*r,k*r,0,TAU)}pen(c,6);c.stroke();c.fillStyle=col;c.fill();c.restore()};
const galet=(c,x,y,r)=>inAt(c,x,y,1,r,c=>{c.beginPath();c.ellipse(0,0,15.5,20,0,0,TAU);pen(c,4.5);c.stroke();c.fillStyle='#A39A95';c.fill();c.save();c.clip();c.beginPath();c.ellipse(-5,-5,18,21,0,0,TAU);c.rect(40,-40,-80,80);c.fillStyle='#857C7B';c.fill('evenodd');c.restore();c.strokeStyle='#D9D2CD';c.lineWidth=3;c.beginPath();c.arc(-2,-5,8.5,Math.PI*1.05,Math.PI*1.4);c.stroke()});
// la flamme part de (0,0) vers la gauche, longueur 1 = 120 px
function flamme(c,x,y,a,L,t){if(L<=.02)return;const j=k=>Math.sin(t*38+k)*.06;inAt(c,x,y,1,a,c=>{const F=(l,h)=>{const p=new Path2D(),X=-120*l;p.moveTo(6,0);p.bezierCurveTo(X*.25,-h*.55,X*.45,-h*(1+j(1)),X*.78,-h*(.95+j(2)));p.quadraticCurveTo(X*.72,-h*.55,X*.98,-h*(.45+j(3)));p.quadraticCurveTo(X*.86,-h*.12,X*(1.08+j(4)),h*.08);p.quadraticCurveTo(X*.86,h*.2,X*.94,h*(.6+j(5)));p.quadraticCurveTo(X*.72,h*.55,X*.7,h*(.92+j(6)));p.bezierCurveTo(X*.4,h*.9,X*.22,h*.5,6,0);p.closePath();return p};
 const A=F(L,34*Math.sqrt(L)),B=F(L*.78,22*Math.sqrt(L)),C=F(L*.5,11*Math.sqrt(L));pen(c,5);c.stroke(A);c.fillStyle='#F97316';c.fill(A);c.fillStyle='#FDBA3B';c.fill(B);c.fillStyle='#FEF3C7';c.fill(C)})}

// onde sonore : trois arcs qui s'éloignent de (x,y) dans la direction a ; k = 0 à 1
const onde=(c,x,y,a,k,g=1,n=3)=>{if(k<=0||k>=1)return;for(let i=0;i<n;i++){const q=k*1.35-i*.17;if(q<=0||q>=1)continue;c.save();c.globalAlpha=1-ss(.6,1,q);pen(c,6*g);c.beginPath();c.arc(x,y,(16+q*74)*g,a-.5,a+.5);lisere(c,6*g);c.restore()}};
const contour=(c,p,col,w=4)=>{pen(c,w*2);c.stroke(p);c.fillStyle=col;c.fill(p)};
const poussiere=(c,x,y,k,s=1)=>{if(k<=0||k>=1)return;for(const [a,b,r] of [[-1,.3,8],[-.55,1,6],[1,.3,8],[.55,1,6]])fumee(c,x+a*(12+k*44)*s,y-b*k*20*s,r*(.6+k*.7)*s,1-ss(.45,1,k),'#F3EEE6')};
const FEU=['M-34 2 C-20 -26 14 -26 38 0 C14 24 -20 26 -34 2Z','M-34 2 C-22 -24 2 -27 20 -14 Q8 -9 17 -1 Q6 3 14 13 C0 22 -22 22 -34 2Z','M-34 2 C-28 -16 -14 -22 -3 -21 Q-13 -12 -4 -6 Q-15 1 -6 8 Q-13 12 -9 20 C-20 20 -29 13 -34 2Z'];
const feuille=(c,x,y,s,r,mord=0)=>inAt(c,x,y,s,r,c=>{const p=new Path2D(FEU[Math.min(2,mord)]);contour(c,p,'#4ADE80',4);c.save();c.clip(p);c.fillStyle='#22C55E';c.fill(new Path2D('M-34 2 C-14 6 14 6 38 0 V40 H-34Z'));c.restore();pen(c,4);c.beginPath();c.moveTo(-48,6);c.lineTo(-30,2);c.stroke()});
const lune=(c,x,y,s,o=1)=>{c.save();c.globalAlpha=o;inAt(c,x,y,s,0,c=>{const p=new Path2D();p.arc(0,0,40,0,TAU);contour(c,p,'#FDE68A',4);c.save();c.clip(p);c.fillStyle='#FBBF24';c.beginPath();c.rect(-60,-60,120,120);c.arc(-9,-9,42,0,TAU);c.fill('evenodd');for(const [a,b,r] of [[-14,-8,8],[10,12,6],[12,-16,5]]){c.beginPath();c.arc(a,b,r,0,TAU);c.fill()}c.restore()});c.restore()};
const fleur=(c,x,y,s,r=0)=>inAt(c,x,y,s,r,c=>{pen(c,10);c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(10,60,2,120);c.stroke();c.strokeStyle='#4ADE80';c.lineWidth=5;c.stroke();contour(c,new Path2D('M4 92 C16 64 44 66 50 74 C44 94 22 100 4 92Z'),'#4ADE80',3.5);for(let i=0;i<7;i++){const a=i*TAU/7-.3,p=new Path2D();p.ellipse(Math.cos(a)*25,Math.sin(a)*25,16,12,a,0,TAU);contour(c,p,'#F9A8D4',4)}for(let i=0;i<7;i++){const a=i*TAU/7-.3;c.beginPath();c.ellipse(Math.cos(a)*25,Math.sin(a)*25,16,12,a,0,TAU);c.fillStyle='#F9A8D4';c.fill()}const p=new Path2D();p.arc(0,0,15,0,TAU);contour(c,p,'#FDE047',4)});
const flocon=(c,x,y,r)=>{if(r<1)return;const p=new Path2D();p.arc(x,y,r,0,TAU);pen(c,3.4);c.stroke(p);c.fillStyle='#fff';c.fill(p)};
const pollen=(c,x,y,r)=>{if(r<.6)return;const p=new Path2D();p.arc(x,y,r,0,TAU);pen(c,3);c.stroke(p);c.fillStyle='#FDBA3B';c.fill(p)};
// bulle de parole avec un mot (le mot passera par les traductions de l'app)
const parole=(c,x,y,s,mot,cote=1)=>inAt(c,x,y,s,0,c=>{c.font='600 27px Fredoka, Nunito, sans-serif';const w=c.measureText(mot).width+34,p=new Path2D(),l=cote>0?0:-w;rond(p,l,-26,w,46,20);p.moveTo(cote*16,16);p.lineTo(cote*-10,34);p.lineTo(cote*36,18);contour(c,p,'#fff',3.4);c.fillStyle='#fff';c.fill(p);c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';c.fillText(mot,l+w/2,-2)});
const etoile=(c,x,y,s,col='#FDE047',r=0)=>inAt(c,x,y,s,r,c=>{c.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,R=k%2?7:14;c.lineTo(Math.cos(a)*R,Math.sin(a)*R)}c.closePath();pen(c,4);c.stroke();c.fillStyle=col;c.fill()});

// duvet de pollen : une petite boule floconneuse (gros : contour, ombre, reflet ; petit : un grain clair, liseré blanc)
const duvet=(c,x,y,r,a=0)=>{if(r<1)return;c.save();c.translate(x,y);c.rotate(a);const n=r<6?0:7,p=new Path2D();p.arc(0,0,n?r*.72:r,0,TAU);for(let i=0;i<n;i++){const q=i*TAU/n,u=Math.cos(q)*r*.66,v=Math.sin(q)*r*.66;p.moveTo(u+r*.36,v);p.arc(u,v,r*.36,0,TAU)}
 c.lineJoin='round';if(n){pen(c,6);c.stroke(p)}else{c.strokeStyle='#fff';c.lineWidth=2.4;c.stroke(p)}c.fillStyle='#FDE68A';if(!n)c.fillStyle='#FBBF24';c.fill(p);
 if(n){c.save();c.clip(p);c.rotate(-a);c.fillStyle='#FBBF24';c.beginPath();c.rect(-r*2,-r*2,r*4,r*4);c.arc(-r*.22,-r*.26,r*.98,0,TAU);c.fill('evenodd');c.fillStyle='#fff';c.beginPath();c.arc(-r*.34,-r*.4,r*.2,0,TAU);c.fill();c.restore()}c.restore()};
// nuage de poudre : des volutes jaunes sans gros contour, qui gonflent et s'effacent
const poudre=(c,x,y,r,o=1)=>{if(r<1||o<=0)return;c.save();c.globalAlpha=o;const p=new Path2D();for(const [a,b,k] of [[-.75,.12,.55],[-.2,-.42,.62],[.5,-.2,.6],[.1,.35,.6],[.85,.3,.42]]){p.moveTo(x+a*r+k*r,y+b*r);p.arc(x+a*r,y+b*r,k*r,0,TAU)}c.strokeStyle='#fff';c.lineWidth=5;c.stroke(p);c.fillStyle='#FDE68A';c.fill(p);c.save();c.clip(p);c.fillStyle='#FCD34D';c.beginPath();c.ellipse(x+r*.35,y+r*.62,r*.95,r*.42,0,0,TAU);c.fill();c.restore();c.restore()};
// pelote de laine ; a = angle (elle roule), fil : une fonction qui trace le brin
const pelote=(c,x,y,r,a,o=1)=>{c.save();c.globalAlpha=o;c.translate(x,y);const p=new Path2D();p.arc(0,0,r,0,TAU);c.strokeStyle='#fff';c.lineWidth=15;c.stroke(p);contour(c,p,'#F472B6',4.5);c.save();c.clip(p);c.fillStyle='#DB2777';c.beginPath();c.rect(-r*2,-r*2,r*4,r*4);c.arc(-r*.2,-r*.22,r*1.02,0,TAU);c.fill('evenodd');c.rotate(a);c.lineCap='round';
 for(const [q,d] of [[.2,0],[2.2,.1],[4.1,-.05]]){c.save();c.rotate(q);for(let i=0;i<3;i++){c.beginPath();c.ellipse(r*(.95+d),0,r*(.55+i*.27),r*(.75+i*.22),0,Math.PI*.62,Math.PI*1.38);c.strokeStyle=INK;c.lineWidth=2.6;c.stroke()}c.restore()}c.restore();c.strokeStyle='#fff';c.lineWidth=4;c.lineCap='round';c.beginPath();c.arc(0,0,r*.68,Math.PI*1.1,Math.PI*1.42);c.stroke();c.restore()};
const brin=(c,P)=>{const p=new Path2D();p.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)p.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);p.lineTo(...P[P.length-1]);c.lineCap=c.lineJoin='round';for(const [w,k] of [[13,'#fff'],[8,INK],[3.6,'#F472B6']]){c.lineWidth=w;c.strokeStyle=k;c.stroke(p)}};

// ---------- Les quatre premiers ----------
/* Les quatre essais : articulations (en pixels de l'image 256) et mise en scène de chacun. t en secondes.
   scene(t) rend {pose, x, y, r, sx, sy (tout le corps, autour des pieds), arriere(c,M), avant(c,M)} ; M(x,y) = où est ce point du dessin. */
const oeil=(c,x,y,rx,ry,peau,w=5,dy=4)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=peau;c.fill();c.beginPath();c.arc(x,y+dy+rx*.35,rx*.72,Math.PI*1.13,Math.PI*1.87);c.lineWidth=w;c.strokeStyle=INK;c.stroke()};
const masque=(p,f)=>({...p,w:(x,y)=>{const v=p.w(x,y);return v?v*f(x,y):0}});
// Plume : la tête (et ses cornes) passe devant les ailes ; la limite entre l'aile droite et la queue
const TETE_P=(x,y)=>Math.max(ell(114,65,50,48,.12)(x,y),cap([[101,30],[106,12]],13,5)(x,y),cap([[143,34],[154,18]],13,5)(x,y)),LIM_P=x=>x<195?121:121-(x-195)*.85;
const FAM={
 croc:{img:'bonus-2-1',nom:'Croc',oeuf:['#86EFAC','taches'],d:3.3,
  parts:[
   {n:'bouche',pv:[68,113],w:(x,y)=>ell(69,124,25,17,.35)(x,y)*ss(109,117,y)},
   masque(limb('brasG',[[54,156],[28,186]],12,7,.3),(x,y)=>1-ss(43,50,x-Math.max(0,164-y))),limb('brasD',[[116,160],[84,190]],12,12,.5),
   limb('queue',[[138,200],[160,200],[182,166]],22,10,.35,.7),
   {n:'pied',pv:[60,215],w:(x,y)=>ell(58,226,24,20,.4)(x,y)},
   {n:'tete',pv:[88,150],w:(x,y)=>1-ss(138,160,y+Math.max(0,x-118)*.6)},{n:'corps',pv:[92,246]}],
  paint:{clos:c=>{oeil(c,40.5,84,15,18.5,'#92DB62');oeil(c,103.5,88,17.5,19,'#92DB62')}},
  scene(t){ // il gonfle sa poitrine, lâche un rugissement trop grand pour lui, s'étonne lui-même, puis rit
   const rug=during(t,.62,1.42,.1),tr=rug*Math.sin(t*70),rire=during(t,1.98,2.95,.12),hop=rire*Math.abs(Math.sin((t-1.98)*TAU*1.6));
   const pose={bouche:{sy:kf(t,[0,1],[.3,.35],[.58,.3],[.7,1.55],[1.4,1.5],[1.5,.5],[1.9,.5],[2.05,1.25],[2.9,1.25],[3.1,1]),sx:kf(t,[0,1],[.55,.8],[.7,1.12],[1.4,1.1],[1.52,.45],[1.9,.45],[2.05,1.05],[3.1,1])},
    tete:{r:kf(t,[0,0],[.5,9],[.68,-10],[1.4,-9],[1.52,2],[2,0])+tr*.9+rire*Math.sin(t*20)*4,y:kf(t,[0,0],[.5,3],[.68,-3],[1.4,-3],[1.55,-4],[2,0]),sx:kf(t,[.55,1],[.7,1.05],[1.4,1.05],[1.55,1]),sy:kf(t,[.55,1],[.7,1.08],[1.4,1.08],[1.55,1])},
    brasG:{r:kf(t,[0,0],[.5,-12],[.68,32],[1.4,30],[1.55,16],[1.95,16],[2.1,26],[2.9,26],[3.15,0])+rire*Math.sin(t*24)*12},
    brasD:{r:kf(t,[0,0],[.5,8],[.68,-15],[1.4,-14],[1.55,20],[1.95,20],[2.1,-6],[2.9,-6],[3.15,0])-rire*Math.sin(t*24)*6},
    queue:{r:kf(t,[0,0],[.5,14],[.68,-24],[1.4,-22],[1.6,4],[2,0])+rire*Math.sin(t*22)*20},
    corps:{sy:kf(t,[0,1],[.45,.94],[.55,.93],[.7,1.05],[1.4,1.04],[1.52,.95],[1.7,1],[3.3,1]),sx:kf(t,[0,1],[.45,1.05],[.7,.98],[1.4,.98],[1.52,1.04],[1.7,1])},
    face:(t>.18&&t<.6)||rire>.5||blink(t,1.6,1.82)?'clos':''};
   return{pose,y:-hop*17,avant(c,M){const [x,y]=M(66,126);
     if(rug>0)for(let k=0;k<6;k++){const a=Math.PI*(.66+k*.1),g=((t*2.6+k%2*.5)%1);trait(c,x-14,y+6,a,58+g*24,58+g*24+17,rug*(1-g*.7),6)}
     if(t>1.5&&t<1.98){const [u,v]=M(118,40);for(let k=0;k<3;k++)trait(c,u-14,v+20,-Math.PI*(.36-k*.12),50,64,during(t,1.5,1.98,.08),5)}}}}},

 corail:{img:'bonus-0-1',nom:'Corail',oeuf:['#F9A8D4','pois'],d:3.5,
  parts:[
   {n:'bouche',pv:[123,125],w:(x,y)=>ell(123,130,21,14,.4)(x,y)*ss(119,126,y)},
   limb('g1',[[72,62],[48,14]],17,8,.3,.5),limb('g2',[[58,90],[14,66]],15,6,.3,.5),limb('g3',[[56,116],[20,122]],13,6,.3,.5),
   limb('d1',[[180,62],[211,16]],17,8,.3,.5),limb('d2',[[196,90],[241,68]],15,6,.3,.5),limb('d3',[[198,116],[233,124]],13,6,.3,.5),
   masque(limb('queue',[[184,200],[206,184],[234,154]],23,9,.4,.7),(x,y)=>ss(139,147,y)),
   {n:'patte',pv:[96,182],w:(x,y)=>ell(98,216,17,26,.35)(x,y)},
   {n:'joues',pv:[124,122],w:(x,y)=>ell(124,122,50,26,.55)(x,y)},
   {n:'tete',pv:[126,158],w:(x,y)=>1-ss(148,166,y+Math.max(0,x-190)*.25)},{n:'corps',pv:[128,236]}],
  paint:{clos:c=>{for(const x of [89.5,159.5])oeil(c,x,102,19,18.5,'#FEC2CC')},},
  scene(t){ // elle gonfle les joues, souffle une grosse bulle qui l'emporte presque, la suit des yeux, POP, et ses branchies s'ouvrent en éventail
   const souffle=during(t,.55,1.55,.1),pop=2.45,joie=t<pop?0:Math.exp(-(t-pop)*1.5)*ss(0,.08,t-pop),ev=f=>joie*Math.sin((t-pop)*TAU*4+f)*8+ss(0,.1,t-pop)*(1-ss(.5,.9,t-pop))*8;
   const lent=Math.sin(t*5)*2*(1-ss(3.1,3.5,t))*ss(0,.3,t),G=(k,f)=>({r:k*(ev(f)+lent+kf(t,[0,0],[.5,-7],[.7,6],[1.5,5],[1.8,0]))});
   const R=kf(t,[.6,0],[.75,7],[1.5,34]),bx=kf(t,[1.5,0],[2.05,-118],[pop,-142,lin]),by=kf(t,[1.5,0],[1.95,-40],[pop,-138]);
   const hop=t<pop+.12?0:Math.max(0,Math.sin((t-pop-.12)*Math.PI/.36))*(t<pop+.48?1:0);
   const pose={bouche:{sx:kf(t,[0,1],[.5,.42],[1.5,.4],[1.7,.5],[2.4,.6],[2.5,1.2],[3.2,1.1],[3.45,1]),sy:kf(t,[0,1],[.5,.7],[1.5,.75],[1.7,.6],[2.4,.7],[2.5,1.35],[3.2,1.2],[3.45,1])},
    joues:{sx:kf(t,[0,1],[.45,1.13],[.6,1.14],[1.5,1.02],[1.65,1]),sy:kf(t,[0,1],[.45,1.08],[.6,1.08],[1.5,1.01],[1.65,1])},
    g1:G(1,0),g2:G(1,.7),g3:G(1,1.4),d1:G(-1,0),d2:G(-1,.7),d3:G(-1,1.4),
    tete:{r:kf(t,[0,0],[.45,5],[.65,-4],[1.5,-3],[1.9,-7],[2.4,-2],[2.5,6],[2.8,0])+joie*Math.sin(t*22)*3,y:kf(t,[0,0],[.45,-4],[.7,3],[1.5,2],[1.8,-3],[2.4,-6],[2.55,2],[2.8,0])},
    queue:{r:Math.sin(t*6)*8*ss(0,.3,t)*(1-ss(3.1,3.5,t))+joie*Math.sin(t*26)*16},
    corps:{sy:kf(t,[0,1],[.45,1.05],[.7,.96],[1.5,.97],[1.8,1.02],[2.4,1.03],[2.5,.93],[2.6,1.05],[2.95,.95],[3.15,1]),sx:kf(t,[0,1],[.45,.98],[.7,1.03],[1.5,1.02],[2.4,.99],[2.5,1.05],[2.6,.97],[2.95,1.04],[3.15,1])},
    face:(souffle>.5&&t<1.35)||(t>pop&&t<3.2)||blink(t,1.95)?'clos':''};
   return{pose,y:-hop*22,avant(c,M){const [x,y]=M(123,133);
     if(t>.6&&t<pop)bulle(c,x-R*.55+bx+Math.sin(t*7)*(t>1.5?4:0),y+R*.75+by+(t<1.5?Math.sin(t*30)*1:0),R);
     if(t>=pop&&t<pop+.6){const k=t-pop,X=x-R*.55-142,Y=y+R*.75-138;for(let i=0;i<8;i++){const a=i*TAU/8+.2;goutte(c,X+Math.cos(a)*(34+k*110),Y+Math.sin(a)*(34+k*90)+k*k*240,(.9-k*1.2),a+Math.PI/2)}}
     for(let i=0;i<3;i++){const s=1.75+i*.16,k=t-s;if(k>0&&k<1.2)bulle(c,150+i*24,30-i*14-k*60,6+i*2,ss(0,.1,k)*(1-ss(.8,1.2,k)))}}}}},

 noisette:{img:'bonus-1-1',nom:'Noisette',oeuf:['#93C5FD','vagues'],d:3.5,
  parts:[
   {n:'bouche',pv:[89,110],w:(x,y)=>ell(89,119,19,14,.35)(x,y)*ss(108,114,y)},
   limb('orG',[[50,56],[34,44]],19,6,.2),limb('orD',[[150,56],[170,50]],19,6,.2),
   limb('brasG',[[52,152],[50,166],[68,168]],14,6,.25),limb('brasD',[[132,156],[118,170],[97,168]],13,6,.3),
   limb('queue',[[158,212],[176,208],[195,180]],22,9,.35,.7),
   {n:'pied',pv:[128,226],w:(x,y)=>ell(124,238,20,12,.5)(x,y)},
   {n:'tete',pv:[94,142],w:(x,y)=>1-ss(132,150,y)},{n:'corps',pv:[98,246]}],
  paint:{
   vide:c=>{ // le galet est en l'air : la fourrure du ventre à sa place, pattes gardées
    c.save();const p=new Path2D('M69 156.500 C73 149 80 146 87.500 146.300 C96 147 101.500 153 102.800 159.300 Q92 161.500 89.200 168 Q87 176 91.500 181.500 L97 186 L96 196 H66 L67 182 Q73 180 75.300 174 Q78 163 69 156.500Z');c.clip(p);c.fillStyle='#FCDFBA';c.fillRect(60,140,50,60);c.fillStyle='#E0B392';c.fill(new Path2D('M60 140 H110 V150.300 Q88 152 60 146.500Z'));c.restore()},
   clos:c=>{for(const [x,y] of [[59.5,82],[125.5,84]]){c.save();oeil(c,x,y,17.5,19,'#C28560');c.beginPath();c.ellipse(x,y,17.5,19,0,0,TAU);c.clip();c.beginPath();c.ellipse(x<90?42:142,y+27,34,17,x<90?.12:-.12,0,TAU);c.fillStyle='#FFE1B5';c.fill();c.beginPath();c.arc(x,y+4+6,12.5,Math.PI*1.13,Math.PI*1.87);c.lineWidth=5;c.strokeStyle=INK;c.stroke();c.restore()}},
   closvide:c=>{FAM.noisette.paint.vide(c);FAM.noisette.paint.clos(c)}},
  scene(t){ // elle jongle avec son galet : un petit lancer, un grand avec vrille, il lui retombe sur la tête, elle le rattrape
   const A=.42,B=.95,C=1.12,D=1.95,E=2.42,F=2.62; // lancer 1 A→B, lancer 2 C→D (sur la tête), glisse D→E, prise E
   const air=(t>=A&&t<B)||(t>=C&&t<E),fier=during(t,F,3.35,.12),jet=k=>during(t,k-.14,k+.16,.12);
   const bras=kf(t,[0,0],[A-.1,3],[A,2],[A+.1,-20],[A+.25,-9],[B-.1,-9],[B,1],[C-.1,4],[C,2],[C+.1,-24],[C+.4,-10],[D,-10],[E-.12,-10],[E,1],[F,0]);
   const tape=t<D?0:Math.exp(-(t-D)*7),haut=t<A||t>E?0:t<B?4:kf(t,[C,0],[C+.2,8],[D-.2,11],[D,2],[D+.2,-5],[E,-4]);
   const pose={bouche:{sy:kf(t,[0,1],[C,1],[C+.2,.55],[D-.05,.6],[D+.04,1.45],[D+.3,.7],[E,.7],[F,1.2],[3.3,1.2],[3.5,1]),sx:kf(t,[C,1],[C+.2,.6],[D-.05,.6],[D+.04,.8],[E,.8],[F,1.05],[3.4,1])},
    brasG:{r:-bras},brasD:{r:bras},orG:{r:-tape*20+fier*Math.sin(t*20)*8},orD:{r:tape*20-fier*Math.sin(t*20)*8},
    tete:{r:kf(t,[C,0],[C+.25,-3],[D-.1,2],[D,0],[D+.2,8],[E,10],[F,0])+fier*Math.sin(t*11)*5,y:-haut*.6+tape*9,sy:1-tape*.09,sx:1+tape*.05},
    queue:{r:kf(t,[0,0],[A,-8],[A+.2,8],[C,-12],[C+.25,12],[D,0])+tape*-22+fier*Math.sin(t*21)*20},
    corps:{sy:kf(t,[0,1],[A-.1,.95],[A+.08,1.04],[B,1],[B+.08,.95],[C-.03,.92],[C+.1,1.07],[C+.4,1.01],[D,1],[D+.06,.92],[D+.3,1],[E,.97],[F,1]),sx:kf(t,[0,1],[A-.1,1.03],[A+.08,.98],[B+.08,1.03],[C-.03,1.05],[C+.1,.96],[C+.4,1],[D+.06,1.05],[D+.3,1])}};
   const f=(t>D-.02&&t<D+.2)||fier>.5;pose.face=air?(f?'closvide':'vide'):f?'clos':'';
   return{pose,avant(c,M){if(air){const [hx,hy]=M(84,168),[tx,ty]=M(100,8);
      if(t<B){const k=(t-A)/(B-A);galet(c,hx-Math.sin(k*Math.PI)*104,hy-4*k*(1-k)*118,k*TAU)}
      else if(t<D){const k=(t-C)/(D-C),e=1-k;galet(c,e*e*hx+2*k*e*400+k*k*tx,e*e*hy+2*k*e*(-250)+k*k*(ty-14),k*TAU*1.5+k*Math.PI*.5)}
      else{const k=(t-D)/(E-D),[ex,ey]=M(30,72);galet(c,mix(mix(tx,ex-18,ss(0,.7,k)),hx,ss(.6,1,k)),mix(mix(ty-14-Math.sin(clamp(k*2.5)*Math.PI)*16,ey,ss(.3,.75,k)),hy,ss(.65,1,k)),Math.PI*3.5-k*4)}}
     if(t>D&&t<D+.5){const [x,y]=M(100,8),k=(t-D)/.5;for(let i=0;i<4;i++){const a=-Math.PI*(.12+i*.253);star(c,x+Math.cos(a)*(30+k*46),y-14+Math.sin(a)*(22+k*34),1.1*(1-k*k),i%2?'#FDE047':'#93C5FD',k*3)}}
     if(t>F){const k=t-F;for(let i=0;i<2;i++){const q=k-i*.18;if(q>0)heart(c,i?172:22,60-q*46,Math.min(1.25,q*6)*(1-ss(.55,.8,q)),i?.2:-.2)}}}}}},

 plume:{img:'maths-0-1',nom:'Plume',oeuf:['#C4B5FD','pois'],d:3.7,vol:1,
  parts:[
   {n:'bouche',pv:[107,82],w:(x,y)=>ell(108,91,18,13,.35)(x,y)*ss(80,86,y)},
   masque(limb('aileG',[[84,104],[60,86],[14,80]],36,5,.3,.45),(x,y)=>(1-TETE_P(x,y))*(1-ss(122,130,y))),masque(limb('aileD',[[152,100],[180,80],[240,58]],46,5,.3,.45),(x,y)=>(1-TETE_P(x,y))*(1-ss(-3,4,y-LIM_P(x)))),
   limb('brasG',[[88,124],[70,146]],9,7,.35),limb('brasD',[[143,128],[122,146]],11,7,.4),
   masque(limb('queue',[[176,150],[208,142],[234,108]],22,7,.35,.7),(x,y)=>ss(-3,4,y-LIM_P(x))),
   {n:'piedG',pv:[118,172],w:(x,y)=>ell(130,190,17,20,.4)(x,y)*ss(166,180,y)},{n:'piedD',pv:[170,168],w:(x,y)=>ell(180,186,17,18,.4)(x,y)*ss(160,176,y+Math.max(0,x-184))},
   {n:'ventre',pv:[122,146],w:(x,y)=>ell(118,140,26,30,.8)(x,y)},
   {n:'tete',pv:[122,112],w:(x,y)=>(1-ss(100,116,y))*TETE_P(x,y)},{n:'corps',pv:[128,200]}],
  calque:{morceaux:{bouche:1,tete:'plein',corps:1},forme:'M88 32 L97 17 Q104 9 109 11 Q112 20 109 27 Q123 25 133 30 Q143 17 154 14.500 Q160 16 158 26 L151 39 Q162 54 161.500 74 Q159 97 146 105 Q133 112.500 116 112 Q92 110 78 98 Q65 85 65 72 Q66 63 71 57 Q75 41 88 32Z'},
  paint:{clos:c=>{oeil(c,87.5,59.5,13,14.5,'#9568D3',4.4,3);oeil(c,130.5,62.5,13.5,14.5,'#9568D3',4.4,3)}},
  scene(t){ // il inspire, souffle... pfft, un petit nuage ; il se vexe, reprend une énorme inspiration, et la flamme le fait reculer
   const feu=during(t,1.95,2.75,.09),F=ss(1.95,2.12,t)*(1-ss(2.6,2.78,t)),bat=ss(0,.15,t)*(1-ss(3.45,3.7,t)),hz=t>1.9&&t<2.85?5.2:2.6,ph=t<1.9?t*2.6:t<2.85?1.9*2.6+(t-1.9)*5.2:1.9*2.6+.95*5.2+(t-2.85)*2.6;
   const b=Math.sin(ph*TAU)*bat,fier=during(t,2.95,3.6,.12);
   const insp=kf(t,[0,0],[.45,.6],[.55,.6],[.68,0],[1.2,0],[1.85,1.25],[1.95,1.25],[2.1,.2],[2.8,0]);
   const pose={bouche:{sy:kf(t,[0,1],[.45,.5],[.58,1.25],[.8,1.1],[1,.25],[1.8,.3],[1.95,1.7],[2.7,1.6],[2.95,1.2],[3.7,1]),sx:kf(t,[0,1],[.45,.7],[.58,.75],[1,.6],[1.8,.6],[1.95,1.1],[2.7,1.1],[2.95,1])},
    aileG:{r:b*19+insp*5,sx:1-Math.max(0,-b)*.14},aileD:{r:-b*19-insp*5,sx:1-Math.max(0,-b)*.14},
    brasG:{r:kf(t,[1,0],[1.2,-26],[1.6,-26],[1.95,36],[2.7,34],[3,40],[3.5,30],[3.7,0])},brasD:{r:kf(t,[1,0],[1.2,18],[1.6,18],[1.95,-24],[2.7,-24],[3,-30],[3.5,-20],[3.7,0])},
    queue:{r:Math.sin(ph*TAU-1)*7*bat+kf(t,[1.9,0],[2.05,-20],[2.7,-18],[2.95,0])+fier*Math.sin(t*22)*14},
    piedG:{r:-b*6+feu*-20},piedD:{r:-b*6+feu*-24},ventre:{sx:1+insp*.16,sy:1+insp*.1},
    tete:{r:kf(t,[0,0],[.45,6],[.6,-6],[.85,-4],[1.05,6],[1.25,3],[1.85,9],[1.97,-10],[2.7,-9],[2.95,4],[3.5,0])+feu*Math.sin(t*60)*1.2+fier*Math.sin(t*12)*5,y:-insp*3},
    corps:{sy:1+insp*.03,sx:1}};
   pose.face=(t>.2&&t<.58)||(t>1.45&&t<2.0)||fier>.5||blink(t,.95,1.15)?'clos':'';
   return{pose,x:kf(t,[1.93,0],[2.15,20],[2.7,30],[3.1,0]),y:-14*bat-b*7-insp*5,r:kf(t,[1.93,0],[2.1,9],[2.7,10],[3.05,0]),avant(c,M){const [x,y]=M(106,93);
     flamme(c,x-6,y+3,-.22,F*1.05,t);
     if(t>.62&&t<1.35){const k=t-.62;fumee(c,x-26-k*34,y+4-k*26,7+k*12,1-ss(.4,.73,k))}
     if(t>2.72&&t<3.4)for(let i=0;i<2;i++){const k=t-2.72-i*.12,[u,v]=M(95,82);if(k>0)fumee(c,u-24-k*(i?70:95),v+(i?10+k*14:-k*20),4+k*9,(1-ss(.3,.55,k)))}
     if(fier>0)for(let i=0;i<3;i++){const k=t-2.98-i*.1;if(k>0)star(c,[18,205,236][i],[30,20,96][i]-k*10,Math.min(1.1,k*7)*(1-ss(.35,.6,k)),['#FDE047','#F97316','#FDE047'][i],k*2)}}}}}
};
/* Sortie de l'œuf : il tremble, se fend, le bébé apparaît avec la coquille en chapeau, s'ébroue, saute dehors ; la coquille disparaît. */
const ECL=3.35;
function eclosion(F,t){const tr=[[.1,.5,5],[.7,1.1,8],[1.25,1.6,13]].reduce((s,[a,b,g])=>s+during(t,a,b,.08)*Math.sin(t*46)*g,0);
 const o={oeuf:t<1.62,oeufR:tr*.012,fente:kf(t,[.35,0],[.5,.35,out],[.9,.35],[1.02,.7,out],[1.35,.7],[1.5,1,out]),sorti:0};if(t<1.62)return o;
 const secoue=during(t,2.02,2.42,.06),saut=clamp((t-2.62)/.5),P={};for(const p of F.parts)P[p.n]={};
 const pousse=kf(t,[1.62,0],[1.8,1.12,out],[1.95,1]);
 P.tete={r:secoue*Math.sin(t*58)*9+kf(t,[1.9,0],[2,-5],[2.05,0]),y:0};P.queue={r:saut>0&&saut<1?-14:wob(t,3.12,5,5)*18};
 for(const n of ['brasG','brasD','aileG','aileD','orG','orD','antG','antD','g1','g2','d1','d2'])if(P[n]){const k=/G$|^g/.test(n)?1:-1;const v=/^ant/.test(n)?.3:F.leve||1;P[n]={r:v*k*(kf(t,[2.6,0],[2.75,34],[3.02,24],[3.2,0])+secoue*Math.sin(t*50)*8)}}
 P.corps={sy:kf(t,[2.42,1],[2.58,.88],[2.7,1.09],[3.05,1.04],[3.14,.86],[3.26,1.05],[ECL,1]),sx:kf(t,[2.42,1],[2.58,1.06],[2.7,.95],[3.05,.98],[3.14,1.09],[3.26,.98],[ECL,1])};
 P.face=(t<1.92)||(secoue>.4)||blink(t,3.18)?'clos':'';
 return Object.assign(o,{pose:P,dans:t<2.86,ech:mix(Math.min(.74,150/(F.large||0)),1,ss(2.6,3.05,t)),y:mix((1-pousse)*150-62,0,ss(0,1,saut))-Math.sin(saut*Math.PI)*92,chapeau:t<2.12?1:0,chute:t>=2.12?(t-2.12):-1,coque:1-ss(3.0,3.3,t),coqueR:kf(t,[2.62,0],[2.7,-.05],[2.95,.16],[3.3,.22]),bas:pousse})}

// ---------- Leurs sons, et ceux de la sortie de l'œuf ----------
/* [seconde, fichier, volume, hauteur] ; volumes relatifs, chaque fichier étant ramené au même niveau par NIVEAU. */
const SON_OEUF=[[.12,'neuf/lame',.55,1],[.38,'neuf/coquille1',.3,1.15],[.7,'neuf/lame',.6,1.125],[.9,'neuf/coquille1',.35,1.05],[1.25,'neuf/lame',.65,1.26],[1.38,'neuf/coquille2',.4,1],[1.62,'neuf/lame',.7,1],[1.71,'neuf/lame',.7,1.26],[1.8,'neuf/lame',.7,1.5],[1.92,'neuf/lame',.85,2],[2.62,'neuf/lame',.7,1.5],[2.78,'neuf/lame',.7,1.68],[2.94,'neuf/lame',.7,1.89],[3.11,'neuf/lame',.95,2]];
const SON={
 croc:[[.12,'pet-inhale',.8,1.25],[.63,'neuf/rugit',1.35,1],[1.5,'neuf/hoquet',.8,1],[2.02,'neuf/rire',1,1]],
 corail:[[.08,'pet-inhale',.55,1.5],[.6,'neuf/gonfle',.75,1],[1.76,'fx/bubble',.5,1.1],[1.92,'fx/bubble',.5,1.3],[2.08,'fx/bubble',.5,1.5],[2.45,'fx/bpop',1.2,.85],[2.5,'fx/droplet',.6,1.2],[2.58,'fx/swoosh',.6,1.2],[2.74,'neuf/glousse',1,1]],
 noisette:[[.42,'fx/swoosh',.55,1.3],[.95,'fx/plop',.8,1.2],[1.12,'fx/woosh',.8,1.1],[1.95,'fx/bonk',1.1,1.1],[2.04,'fx/stun',.6,1],[2.42,'fx/plop',.9,1],[2.64,'neuf/youpi',1,1]],
 plume:[[.05,'pet-flap',.5,1.1],[.12,'pet-inhale',.5,1.5],[.43,'pet-flap',.5,1.1],[.62,'pet/lecture-1/pet-puff',.9,1.2],[.82,'pet-flap',.45,1.1],[1.2,'pet-flap',.45,1.1],[1.24,'pet-inhale',1,1],[1.58,'pet-flap',.45,1.1],[1.95,'pet-flame',1.25,1],[2.74,'pet/lecture-1/pet-puff',.6,1.4],[2.98,'pet/maths-2/pet-twinkle',.7,1.1],[3.2,'pet-flap',.45,1.1]]
};

// ---------- Les vingt autres ----------
/* Les vingt autres familiers. Même principe : articulations, peinture (yeux fermés, morceaux cachés) et mise en scène de chacun. */
const env=(t,d,a=.15,b=.25)=>ss(0,a,t)*(1-ss(d-b,d,t));
const yeux=(L,peau,w=4.6,trait=INK)=>c=>{for(const [x,y,rx,ry,p] of L){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=p||peau;c.fill();c.beginPath();c.arc(x,y+4+rx*.35,rx*.78,Math.PI*1.13,Math.PI*1.87);c.lineWidth=w;c.lineCap='round';c.strokeStyle=trait;c.stroke()}};
// efface de l'image une pièce et son liseré blanc, seulement dans la zone donnée
const efface=(c,forme,zone,l=30)=>{c.save();c.clip(new Path2D(zone));c.globalCompositeOperation='destination-out';c.lineWidth=l;c.lineJoin='round';const p=new Path2D(forme);c.stroke(p);c.fill(p);c.restore()};
const plein=(c,p,col)=>{c.fillStyle=col;c.fill(new Path2D(p))},ligne=(c,p,w=5,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(p))};
const teinte=col=>c=>{const m=c.getTransform(),w=c.canvas.width,h=c.canvas.height,k=document.createElement('canvas');k.width=w;k.height=h;k.getContext('2d').drawImage(c.canvas,0,0);c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='hue';c.fillStyle=col;c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-in';c.drawImage(k,0,0);c.restore()};
const tete=(pv,a,b,f=()=>0)=>({n:'tete',pv,w:(x,y)=>1-ss(a,b,y+f(x,y))});
// Zéro : la limite entre sa joue et sa patte levée, pour que l'une bouge sans tirer l'autre
const ZL=[[-20,147],[18,147],[30,148],[40,155.5],[52,161],[72,168]],zl=x=>{for(let i=1;i<ZL.length;i++)if(x<ZL[i][0]){const [a,b]=ZL[i-1],[c,d]=ZL[i];return b+(d-b)*(x-a)/(c-a)}return 168};
const HPO='M43 10 Q54 20 66 21 Q100 5 134 21 Q147 20 157 10 Q160 14 159 22 L162 28 Q158 36 156 38 Q165 58 167 76 L171 81 Q169 87 166 87 Q166 98 160 98 Q157 107 150 111 Q125 124 100 124 Q75 124 50 111 Q43 107 40 98 Q34 98 34 87 Q31 87 29 81 L33 76 Q35 58 44 38 Q38 34 38 28 L41 22 Q40 14 43 10Z';
const HCA='M21 78 Q20 40 45 20 Q62 10 80 10 Q112 11 128 36 Q137 52 135 78 Q132 105 112 116 Q92 122 70 119 Q40 114 24 98 Q16 88 21 78Z';
const HLU='M108 34 L103 22 Q96 10 84 10 Q67 12 67 34 Q68 55 88 59 L92 58 L88 72 Q87 82 96 90 L99 96 Q102 100 110 99 L117 97 H139 L146 99 Q154 100 157 96 L160 90 Q169 82 168 72 L164 58 L168 59 Q188 55 189 34 Q189 12 172 10 Q160 10 153 22 L148 34 L136 29 L137 24 L128 20 Z';
const BA='M97 124 L78 113 Q66 98 62 90 L58 83 L54 84 L57 92 Q28 98 10 131 Q30 124 40 146 Q56 137 69 154 Q80 142 96 148Z';
const BB='M159 124 L178 113 Q190 98 194 90 L198 83 L202 84 L199 92 Q228 98 246 131 Q226 124 216 146 Q200 137 187 154 Q176 142 160 148Z';
Object.assign(FAM,{
 zero:{img:'maths-1-1',nom:'Zéro',oeuf:['#C4B5FD','taches'],d:5.2,crane:[100,58],
  parts:[{n:'bouche',pv:[84,134],w:ell(84,137,16,8,.5)},limb('orG',[[56,62],[38,40]],20,6,.4),limb('orD',[[132,64],[154,48]],20,6,.4),
   masque(limb('brasG',[[60,180],[24,164]],27,8,.32),(x,y)=>ss(zl(x)-3,zl(x)+2,y)),limb('queue',[[158,222],[172,196],[186,162]],24,8,.35,.4),{n:'tete',pv:[86,162],w:(x,y)=>mix(1-ss(zl(x)-3,zl(x)+2,y),1-ss(150,176,y+(x>150?14:0)),ss(50,84,x))},{n:'corps',pv:[96,246]}],
  paint:{clos:yeux([[57,113,17,17.5],[116.5,116,17,17.5]],'#423651',5,'#FDE047')},
  scene(t){ // une pelote roule jusqu'à lui : il la guette, dandine du derrière, lui donne un coup de patte, la suit des yeux, la rattrape, et ronronne
   const F=5.2,SY=218,guet=during(t,.45,1.28,.12),fr=ss(.5,1.2,t),B1=1.38,B2=2.42,L=3.0,vol1=clamp((t-B1)/(B2-B1)),vol2=clamp((t-B2)/(L-B2)),ron=during(t,3.35,4.75,.2),part=clamp((t-4.3)/.75),tape=x=>t<x?0:Math.exp(-(t-x)*7);
   let bx,by,ba;if(t<B1){const k=out(clamp(t/.55));bx=mix(-190,-14,k);by=SY;ba=k*9}else if(t<B2){bx=mix(-14,-24,vol1)-Math.sin(vol1*Math.PI)*16;by=mix(SY,146,vol1)-Math.sin(vol1*Math.PI)*150;ba=9-vol1*9}else if(t<L){bx=mix(-24,-16,vol2)-Math.sin(vol2*Math.PI)*26;by=mix(146,SY,vol2)-Math.sin(vol2*Math.PI)*60;ba=-vol2*5}else{const r=t<L+.3?-Math.abs(Math.sin((t-L)/.3*Math.PI))*14:0;bx=-16-inn(part)*190;by=SY+r;ba=-5-inn(part)*8}
   const haut=clamp((SY-by)/200)*(t>B1&&t<L?1:0),TR=kf(t,[0,0],[.4,-4],[1.25,-5],[B1,-1],[1.8,7],[2.2,7],[B2,3],[2.65,5],[L,-3],[3.4,-3],[4.3,-3],[4.8,0])+ron*Math.sin(t*4.5)*2.5,TY=guet*4-haut*5+tape(L)*3+ron*1.5;
   // la patte suit la joue qui la frôle : ni chevauchement ni déchirure entre les deux
   const suit=TY+46*Math.sin(-TR*Math.PI/180);
   const pose={orG:{r:guet*-10+Math.sin(t*23)*3*guet+haut*8+ron*3},orD:{r:guet*8-ron*3},bouche:{sy:1+haut*.35+ron*.2,sx:1},
    brasG:{r:kf(t,[0,0],[.5,0],[1.2,3],[1.3,4],[B1,-11],[1.6,-3],[2.2,0],[2.34,-10],[B2,5],[2.7,0],[L,-5],[3.25,-11],[4.2,-11],[4.55,0])+ron*Math.sin(t*7)*2,x:-(tape(B1)*(t>=B1?1:0)+tape(B2))*9,y:suit},
    queue:{r:Math.sin(t*5)*5*env(t,F)+guet*Math.sin(t*15)*13+ron*Math.sin(t*5)*9+tape(B1)*-10},
    tete:{r:TR,y:TY,x:guet*-2},
    corps:{sy:1-guet*.06+tape(B1)*.05+tape(L)*-.03,sx:1+guet*.035},face:ron>.5?'clos':blink(t,.3)?'clos':''};
   const dand=guet*Math.sin(t*TAU*4.6)*fr;pose.corps.x=dand*4.5;
   return{pose,sous:null,arriere(c){const o=1-ss(.7,1,part),x0=-210;c.save();c.globalAlpha=o;const m=(bx+x0)/2,ten=clamp((SY-by)/200);brin(c,[[x0,246],[x0+30,247],[m,246-ten*20],[mix(m,bx,.6),mix(246,by,.5)+20],[bx-4,by+20]]);c.restore();pelote(c,bx,by,29,ba,o)},
    avant(c,M){for(const [T,x,y] of [[B1,-10,186],[B2,-10,146]]){const k=(t-T)/.32;if(k>0&&k<1)for(let i=0;i<4;i++)trait(c,x-14,y,Math.PI*(.72+i*.19),34+k*22,46+k*30,1-k,5)}
     if(guet>.2)for(let i=0;i<2;i++)trait(c,212,212,-.35+i*.5,8,22,guet*(Math.sin(t*28)>0?1:.35),5);
     if(ron>0){for(let i=0;i<2;i++){const k=clamp((t-3.45-i*.4)/1.15);if(k>0&&k<1)heart(c,i?196:178,52-k*56,1.35*Math.min(1,k*6)*(1-ss(.75,1,k)),i?.2:-.15)}}}}}},

 lumi:{img:'maths-2-1',leve:0.3,nom:'Lumi',oeuf:['#C4B5FD','taches'],d:3.8,vol:1,crane:[115,54],
  parts:[limb('antG',[[95,64],[88,40],[62,26]],16,6,.3,.4),limb('antD',[[134,64],[142,40],[166,26]],16,6,.3,.4),{n:'bouche',pv:[111,114],w:ell(111,117,14,8,.5)},
   {n:'brasG',pv:[74,148],w:(x,y)=>ell(52,132,20,18,.6)(x,y)},{n:'brasD',pv:[156,148],w:(x,y)=>ell(178,132,20,18,.6)(x,y)},
   {n:'aileG',pv:[74,152],w:(x,y)=>1-ss(52,74,x+Math.max(0,186-y)*0+(y>190||y<84?99:0))},{n:'aileD',pv:[156,152],w:(x,y)=>ss(156,178,x-(y>190||y<84?99:0))},
   {n:'piedG',pv:[92,212],w:(x,y)=>ell(96,230,20,20,.4)(x,y)},{n:'piedD',pv:[142,204],w:(x,y)=>ell(142,220,18,24,.4)(x,y)*ss(200,210,y)},tete([114,146],132,150),{n:'corps',pv:[115,200]}],
  paint:{clos:yeux([[88,101.5,10.5,12.5],[134,102.5,10.5,12.5]],'#6E5490',4.6)},
  scene(t){ // une antenne s'allume, puis l'autre, puis son ventre brille de plus en plus fort et éclaire tout autour
   const a=during(t,.35,3.4,.12),b=during(t,.85,3.4,.12),g=kf(t,[1.35,0],[1.7,.45],[1.85,.35],[2.3,1,out],[3.1,1],[3.6,0]),joie=during(t,2.2,3.4,.2),v=Math.sin(t*46)*env(t,3.8),fl=Math.sin(t*4.2)*env(t,3.8,.4,.5);
   const pose={antG:{r:-a*6+wob(t,.35,5,5)*22+joie*Math.sin(t*10)*5},antD:{r:b*6+wob(t,.85,5,5)*-22-joie*Math.sin(t*10)*5},bouche:{sy:1+joie*.7,sx:1+joie*.15},
    aileG:{r:v*4.5,sx:1-Math.abs(v)*.05},aileD:{r:-v*4.5,sx:1-Math.abs(v)*.05},brasG:{r:joie*7+Math.sin(t*10)*joie*5},brasD:{r:-joie*7-Math.sin(t*10)*joie*5},piedG:{r:fl*8},piedD:{r:-fl*8+joie*-10},
    tete:{r:kf(t,[.3,0],[.45,-8],[.8,-6],[.95,8],[1.3,5],[1.5,0])+joie*Math.sin(t*6)*4,y:kf(t,[1.35,0],[1.7,3],[2.3,-4],[3.4,0])},corps:{sx:1+g*.05,sy:kf(t,[1.35,1],[1.7,.96],[2.3,1.03],[3.4,1])},face:(t>1.4&&t<1.8)||joie>.5?'clos':''};
   return{pose,y:fl*7-joie*16,arriere(c,M){const [x,y]=M(115,150);for(const [r,col,o] of [[158,'#FEF9C3',.6],[122,'#FEF08A',.6],[88,'#FDE047',.65]]){c.save();c.globalAlpha=o*Math.min(1,g*1.4);c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r*g*(1+Math.sin(t*9+r)*.03)),0,TAU);c.fill();c.restore()}},
    avant(c,M){for(const [k,x,y,t0] of [[a,60,27,.35],[b,166,27,.85]])if(k>0){const [u,v]=M(x,y);etoile(c,u,v,k*1.5*(1+Math.sin(t*9)*.06),'#FEF08A',x<115?-.12:.2);for(let i=0;i<5;i++)trait(c,u,v,-Math.PI*(.02+i*.24),26,36,during(t,t0,t0+.45,.1),4.5)}
     if(g>.05){const [x,y]=M(115,196);c.save();c.globalAlpha=g*.75;c.beginPath();c.ellipse(x-8,y-9,24,12,0,0,TAU);c.fillStyle='#FFFBEB';c.fill();c.restore()}
     if(joie>0)for(let i=0;i<8;i++){const a=i*TAU/8+.35,k=(t-2.2)/1.2;star(c,115+Math.cos(a)*(110+k*46),140+Math.sin(a)*(110+k*40),joie*(.65+.35*Math.sin(t*12+i*2)),i%2?'#FDE047':'#fff',t+i)}}}}},

 echo:{img:'dictee-0-1',nom:'Écho',oeuf:['#FDBA74','vagues'],d:4,crane:[100,38],
  parts:[limb('orG',[[56,72],[28,16]],26,8,.45),limb('orD',[[146,72],[172,16]],26,8,.45),{n:'bouche',pv:[100,126],w:ell(100,133,18,9,.5)},
   limb('queue',[[172,220],[188,200],[186,168],[196,152]],18,8,.35,.6),{n:'patteG',pv:[80,196],w:(x,y)=>ell(78,226,17,24,.35)(x,y)},tete([102,162],150,172,x=>clamp((x-164)/8)*18),{n:'corps',pv:[104,246]}],
  paint:{clos:yeux([[65.5,106,18,18.5],[135,106,18,18.5]],'#F69A49',5),
   miaou:c=>{plein(c,'M82 124 H118 V141 H82Z','#FDDDB0');plein(c,'M92 120 Q100 116 109 120 Q106 128 100 128 Q95 128 92 120Z','#F0878F');ligne(c,'M92 119 Q100 115 109 119 Q106 128 100 128 Q95 128 92 119Z',3.6);plein(c,'M88 132 Q100 126 112 132 Q112 150 100 150 Q88 150 88 132Z','#2B1E3F');plein(c,'M93 143 Q100 138 107 143 Q105 149 100 149 Q95 149 93 143Z','#F47C8A')},
   miaouclos:c=>{FAM.echo.paint.clos(c);FAM.echo.paint.miaou(c)}},
  scene(t){ // une oreille pivote, puis l'autre ; il miaule, l'écho répond de loin, puis de plus loin, et il cherche d'où ça vient
   const m=during(t,1.0,1.5,.08),e1=1.95,e2=2.6,joie=during(t,3.05,3.85,.12);
   const pose={orG:{r:kf(t,[.15,0],[.3,-26],[.6,-22],[.8,0],[e2,0],[e2+.12,-28],[3,-20],[3.2,0])+wob(t,.3,7,7)*10+joie*Math.sin(t*20)*8},orD:{r:kf(t,[.5,0],[.65,26],[.9,22],[1.05,0],[e1,0],[e1+.12,28],[2.4,22],[2.6,0])+wob(t,.65,7,7)*-10-joie*Math.sin(t*20)*8},
    tete:{r:kf(t,[.15,0],[.35,-7],[.5,-7],[.7,7],[.95,4],[1.05,-5],[1.45,-5],[1.7,0],[e1,0],[e1+.18,11],[2.5,10],[2.72,-12],[3,-11],[3.2,0])+joie*Math.sin(t*10)*4,y:-m*6,sy:1+m*.03},patteG:{r:joie*-6,y:0},
    queue:{r:Math.sin(t*5)*9*env(t,4)+joie*Math.sin(t*16)*10},corps:{sy:kf(t,[.85,1],[.97,.95],[1.08,1.03],[1.5,1.02],[1.7,1]),sx:kf(t,[.85,1],[.97,1.03],[1.08,.98],[1.6,1])},face:m>.5?'miaouclos':joie>.5?'clos':blink(t,.45,1.75,2.5)?'clos':''};
   return{pose,avant(c,M){const [x,y]=M(100,140);if(t>1&&t<1.8)for(const s of [-1,1])onde(c,x+s*66,y-6,s>0?-.15:Math.PI+.15,(t-1.02)/.75,1);
     onde(c,330,40,Math.PI*.9,(t-e1+.12)/.6,.72);onde(c,-104,30,Math.PI*.1,(t-e2+.12)/.6,.5);
     for(const [s,x1,x2] of [[e1,196,20],[e2,16,40]]){const [u,v]=M(x1,18);for(let i=0;i<2;i++)trait(c,u,v,x1>100?-Math.PI*(.12+i*.16):-Math.PI*(.88-i*.16),24,38,during(t,s+.1,s+.45,.08),5)}
     if(joie>0)heart(c,-14,62-(t-3.05)*26,joie*1.35,-.2)}}}},

 coco:{img:'dictee-1-1',nom:'Coco',oeuf:['#FDBA74','vagues'],d:3.9,crane:[98,38],
  parts:[{n:'bec',pv:[106,110],w:(x,y)=>ell(114,122,15,12,.35)(x,y)*ss(109,116,y+(x-106)*.25)},limb('huppe',[[100,40],[86,18]],16,5,.3),
   masque(limb('ailG',[[70,152],[44,176],[18,200]],27,7,.4),(x,y)=>(1-ss(72,80,x))*(1-ss(207,214,y))),masque(limb('ailD',[[146,152],[158,176],[150,200]],14,5,.45),(x,y)=>ss(144,150,x)),
   limb('queue',[[56,214],[30,236]],20,8,.3),{n:'piedG',pv:[78,222],w:ell(82,232,20,14,.4)},{n:'piedD',pv:[122,220],w:ell(126,228,22,13,.4)},tete([100,146],134,152),{n:'corps',pv:[104,236]}],
  paint:{clos:yeux([[82,95,16.5,18]],'#EA474D',4.8),},
  scene(t){ // il tend le cou, lance « Bravo ! », bat des ailes, puis se le répète en se dandinant
   const p1=during(t,.5,1.15,.08),p2=during(t,2.35,2.95,.08),bat=during(t,1.15,2.1,.12),dan=during(t,2.2,3.6,.2),B=bat*Math.sin((t-1.15)*TAU*4.2),bec=k=>Math.max(0,Math.sin(k*TAU*3.2));
   const pose={bec:{sy:1+p1*bec(t-.5)*.75+p2*bec(t-2.35)*.6},huppe:{r:p1*-16+B*14+dan*Math.sin(t*9)*10,sy:1+p1*.25},
    ailG:{r:bat*18+B*15+dan*Math.sin(t*9)*7},ailD:{r:-bat*16-B*13+dan*Math.sin(t*9)*7},queue:{r:B*-10+dan*Math.sin(t*9)*-12},
    tete:{y:kf(t,[.1,0],[.35,6],[.52,-10],[1.1,-9],[1.3,0]),r:kf(t,[.35,0],[.52,8],[1.1,8],[1.3,0])+dan*Math.sin(t*9)*9,sy:1+p1*.03},
    corps:{r:dan*Math.sin(t*9)*-3,sy:kf(t,[.1,1],[.35,.94],[.52,1.05],[1.1,1.04],[1.25,.95],[1.4,1])},face:''};
   return{pose,y:-bat*22-Math.abs(B)*7,r:dan*Math.sin(t*9)*6,avant(c,M){const [x,y]=M(150,70);parole(c,172,14,kf(t,[.48,0],[.62,1.12],[.72,1],[1.95,1],[2.1,0]),(typeof tt==='function'?tt('Bravo !'):'Bravo !'));parole(c,4,30,.74*kf(t,[2.33,0],[2.47,1.12],[2.57,1],[3.45,1],[3.6,0]),(typeof tt==='function'?tt('Bravo !'):'Bravo !'),-1);
     if(bat>0)for(const s of [-1,1])for(let i=0;i<2;i++)trait(c,s<0?-6:176,170+i*16,s<0?Math.PI*.95:.15,14,30,bat*(B<0?1:.2),5)}}}},

 bip:{img:'dictee-2-1',nom:'Bip',oeuf:['#FDBA74','vagues'],d:4.2,vol:1,large:256,crane:[128,42],
  parts:[limb('orG',[[96,54],[80,16]],20,6,.35),limb('orD',[[160,54],[176,16]],20,6,.35),{n:'bouche',pv:[128,96],w:(x,y)=>ell(128,103,17,11,.4)(x,y)*ss(93,99,y)},
   {n:'aileG',pv:[94,130],w:(x,y)=>(1-ss(74,98,x))*ss(72,84,y)*(1-ell(128,84,55,45,.14)(x,y))},{n:'aileD',pv:[162,130],w:(x,y)=>ss(158,182,x)*ss(72,84,y)*(1-ell(128,84,55,45,.14)(x,y))},
   {n:'piedG',pv:[110,172],w:ell(108,182,13,10,.5)},{n:'piedD',pv:[148,172],w:ell(149,182,13,10,.5)},tete([128,124],116,132,x=>x<72||x>184?60:0),{n:'corps',pv:[128,150]}],
  pieces:[{n:'g',forme:BA,chaine:['plG','corps']},{n:'d',forme:BB,chaine:['plD','corps']}],libres:{plG:{pv:[96,132]},plD:{pv:[160,132]}},
  paint:{clos:yeux([[105.5,83,10.5,12.5],[150,83,10.5,12.5]],'#8967AF',4.6),
   nu:c=>{for(const [p,z] of [[BA,'M-9 60 H72 L82 112 L93 126 V182 H-9Z'],[BB,'M265 60 H184 L174 112 L163 126 V182 H265Z']])efface(c,p,z,34);ligne(c,'M97 122 Q90 136 92 152',5);ligne(c,'M159 122 Q166 136 164 152',5)},
   nuclos:c=>{FAM.bip.paint.nu(c);FAM.bip.paint.clos(c)}},
  scene(t){ // il monte, se suspend la tête en bas à une branche, s'enroule dans ses ailes, ne bouge plus... et ressort d'un coup : bouh !
   const r=kf(t,[.5,0],[.95,180],[3.15,180],[3.6,360]),pend=during(t,.95,3.15,.05),dodo=kf(t,[1.05,0],[1.45,1],[2.2,1],[2.28,0,out]),bouh=during(t,2.25,2.95,.06),libre=1-during(t,.9,3.2,.1);
   const b=Math.sin(t*TAU*3)*libre*env(t,4.2),f=dodo;
   const G={r:b*20-bouh*16+f*22,sx:mix(1,-.9,f),sy:mix(1,1.3,f),x:f*4,y:f*-20},Dd={r:-b*20+bouh*16-f*22,sx:mix(1,-.9,f),sy:mix(1,1.3,f),x:-f*4,y:f*-20};
   const pose={det:f>.02,...(f>.02?{plG:G,plD:Dd}:{aileG:G,aileD:Dd}),orG:{r:bouh*-14+f*8+b*-4},orD:{r:bouh*14-f*8+b*4},bouche:{sy:1+bouh*.4-f*.3,sx:1+bouh*.15},tete:{r:f*Math.sin(t*3)*2,y:-bouh*4},piedG:{r:b*8,sy:1+pend*.1},piedD:{r:-b*8,sy:1+pend*.1},corps:{sy:1+bouh*.05+f*Math.sin(t*5)*.015},face:(f>.5?'nuclos':f>.02?'nu':t>3.6&&t<4?'clos':'')};
   const haut=kf(t,[.1,0],[.5,-60],[.95,-272],[3.15,-272],[3.6,-46],[4.1,0]);
   return{pose,x:0,y:haut+(libre?b*-6:0),r,avant(c,M){},dessus(c){const o=kf(t,[.35,0],[.7,1],[3.35,1],[3.7,0]);if(o>0){c.save();c.globalAlpha=o;pen(c,20);c.beginPath();c.moveTo(74,112);c.quadraticCurveTo(220,92+pend*4,372,110);c.stroke();c.strokeStyle='#A16207';c.lineWidth=11;c.stroke();c.restore();for(const [x,y,k] of [[92,102,2.6],[350,98,.4]])feuille(c,x,y,o*.62,k)}
     if(bouh>0){const k=(t-2.25)/.6;for(let i=0;i<7;i++){const a=Math.PI*(-.02+i*.173);trait(c,220,225,a,132+k*20,150+k*28,1-ss(.5,1,k),6)}}}}}},
});
Object.assign(SON,{
 zero:[[.02,'fx/spin',.45,.8],[.5,'pet/dictee-0/pet-meow',.55,.86],[.72,'pet/lecture-2/pet-step',.35,1.7],[.94,'pet/lecture-2/pet-step',.35,1.85],[1.3,'swish',.9,1.2],[1.38,'fx/boink',.7,1.25],[2.36,'swish',.7,1.4],[2.42,'fx/boink',.7,1.5],[3.0,'pet/geo-0/pet-thud',.7,1.7],[3.18,'pet/geo-0/pet-thud',.4,1.9],[3.4,'neuf/ronron',1.1,1]],
 lumi:[[.02,'fx/wings',.25,1.4],[.35,'fx/xylo',.9,1],[.85,'fx/xylo',.9,1.26],[1.4,'pet-inhale',.5,1.4],[2.0,'pet/maths-2/pet-chime',1,1],[2.35,'pet/maths-2/pet-twinkle',.8,1]],
 echo:[[.17,'swish',.6,1],[.52,'swish',.6,1.15],[1.0,'pet/dictee-0/pet-meow',1.1,1],[1.95,'pet/dictee-0/pet-meow',.45,1],[2.6,'pet/dictee-0/pet-meow',.2,1],[3.06,'pet/dictee-0/pet-pop',.9,1]],
 coco:[[.15,'pet/lecture-1/pet-hop',.5,.9],[.5,'pet/dictee-1/pet-squawk',1.2,1],[1.16,'pet-flap',.7,1],[1.4,'pet-flap',.7,1.05],[1.64,'pet-flap',.7,1],[1.88,'pet-flap',.7,1.05],[2.1,'pet/geo-2/pet-step',.5,1.2],[2.35,'pet/dictee-1/pet-squawk',.7,1.1]],
 bip:[[.05,'pet-flap',.6,1.2],[.36,'pet-flap',.6,1.2],[.68,'pet/dictee-2/pet-loop',.8,1.1],[1.08,'fx/swoosh',.6,.8],[2.23,'pet/dictee-2/pet-pop',.9,1],[2.28,'pet/dictee-2/pet-cry',1.2,1],[3.2,'pet-whoosh',.6,1.2],[3.6,'pet-flap',.5,1.2],[3.9,'pet-flap',.5,1.2]]
});
const COQ='M141 52 Q112 63 104.500 92 Q101 106 103 119 Q108 132 124 144 Q150 157 184 157 Q214 157 229 143 Q236 132 230 122 L224 118 Q226 96 210 74 Q186 46 141 52Z';
const copie=c=>{const k=document.createElement('canvas');k.width=c.canvas.width;k.height=c.canvas.height;k.getContext('2d').drawImage(c.canvas,0,0);return k},colle=(c,k,p)=>{c.save();c.clip(new Path2D(p));c.setTransform(1,0,0,1,0,0);c.drawImage(k,0,0);c.restore()};
const PEN='M12 53 Q22 56 29 65 Q36 73 35 82 L38 73 Q46 86 44 96 L48.500 98 Q48 112 43 121 L52 138 L58 157 L48 147 L45 137 L37 119 Q28 112 21 99 L26 100 Q16 90 17 80 Q14 64 12 53Z';
const tache=(c,x,y,s)=>inAt(c,x,y,s,.2,c=>{const p=new Path2D('M-4 -20 C4 -28 12 -18 18 -16 C28 -14 24 -2 22 4 C26 14 14 20 6 18 C-2 28 -14 20 -16 12 C-28 10 -24 -4 -18 -8 C-20 -18 -10 -22 -4 -20Z');c.lineWidth=10;c.lineJoin='round';c.strokeStyle='#fff';c.stroke(p);c.fillStyle='#2B4FA8';c.fill(p);c.lineWidth=4;c.strokeStyle=INK;c.stroke(p);c.fillStyle='#fff';c.beginPath();c.ellipse(-7,-7,4.5,3,-.6,0,TAU);c.fill()});
const PLUMES=[[34,52],[48,38],[90,26],[140,28],[178,48],[208,72],[222,104],[224,132],[208,158],[176,172]];
Object.assign(FAM,{
 virgule:{img:'orthographe-0-1',nom:'Virgule',oeuf:['#DDD6FE','vagues'],d:4.2,crane:[86,48],
  parts:[limb('antG',[[66,58],[56,36],[38,28]],15,6,.3,.4),limb('antD',[[101,58],[110,34],[128,24]],15,6,.3,.4),{n:'bouche',pv:[74,113],w:ell(75,116,13,9,.5)},{n:'joue',pv:[60,112],w:ell(66,114,32,20,.6)},
   limb('queue',[[66,226],[34,218],[18,206],[26,182]],22,8,.35,.5),
   {n:'haut',pv:[104,196],w:(x,y)=>1-ss(168,206,y+(x<62?60:0))},tete([92,148],138,158),{n:'corps',pv:[86,244]}],
  paint:{clos:yeux([[52.5,97,11,13],[100.5,99.5,11.5,13.5]],'#B7A0D9',4.6)},
  scene(t){ // elle avance en accordéon jusqu'à la feuille, la grignote en trois bouchées, mâche, ravie
   const pas=[.15,.55,.95],P=pas.reduce((s,a)=>s+Math.sin(clamp((t-a)/.4)*Math.PI),0),B=[1.45,1.85,2.25],mord=B.filter(b=>t>b+.12).length,croc=B.reduce((s,b)=>s+Math.sin(clamp((t-b)/.3)*Math.PI),0),mache=during(t,2.5,3.35,.1),joie=during(t,3.1,4.05,.15),part=kf(t,[.1,0],[.95+.4,-26],[3.3,-26],[4,0]);
   const pose={antG:{r:P*-10+croc*-12+Math.sin(t*7)*4*env(t,4.2)+joie*Math.sin(t*16)*9},antD:{r:P*10+croc*-8+Math.sin(t*7+1)*4*env(t,4.2)-joie*Math.sin(t*16)*9},
    bouche:{sy:1+croc*.9+mache*Math.sin(t*26)*.45,sx:1+croc*.2-mache*.15},joue:{sx:1+mache*(.07+Math.sin(t*26)*.04),sy:1+mache*.06},
    queue:{r:P*24+joie*Math.sin(t*12)*10,x:P*9},haut:{r:kf(t,[1.35,0],[1.5,-7],[2.5,-7],[2.8,0])-croc*5+joie*Math.sin(t*12)*5,sy:1+P*.07},
    tete:{r:P*5-croc*7+joie*Math.sin(t*12)*5,y:-P*3,x:-croc*5,sy:1-P*.12,sx:1+P*.05},corps:{sx:1-P*.09,sy:1+P*.07-croc*.03},face:joie>.4||(mache>.5&&t<2.95)?'clos':''};
   return{pose,x:part,avant(c){const o=kf(t,[.05,0],[.3,1.25],[.4,1.15],[2.38,1.15],[2.45,0]);if(o>0)feuille(c,-40-part*.9-26,116-Math.sin(t*3)*2,o*1.15,croc*.09,mord);
     for(const [i,b] of B.entries())if(t>b+.1&&t<b+.6){const k=(t-b-.1)/.5;for(let j=0;j<4;j++){const a=-1.9+j*.75;inAt(c,10-i*14+Math.cos(a)*(12+k*34),118+Math.sin(a)*(10+k*20)+k*k*50,1-k*.6,k*5+j,c=>contour(c,new Path2D('M-6 2 Q0 -7 7 0 Q1 6 -6 2Z'),'#4ADE80',2.6))}}
     if(joie>0)heart(c,8,30-(t-3.1)*24,joie*1.3,-.2)}}}},

 picot:{img:'orthographe-1-1',nom:'Picot',oeuf:['#DDD6FE','pois'],d:3.9,large:256,crane:[84,56],
  parts:[{n:'bouche',pv:[64,156],w:(x,y)=>ell(64,164,20,13,.35)(x,y)*ss(154,162,y)},{n:'nez',pv:[62,146],w:ell(54,142,18,12,.6)},
   {n:'pics',pv:[104,132],w:(x,y)=>1-ss(16,78,near(x,y,PLUMES)-(x>150?8:0))},
   {n:'patte',pv:[70,194],w:(x,y)=>ell(62,212,22,16,.4)(x,y)*ss(192,204,y)},{n:'tete',pv:[112,166],w:(x,y)=>1-ss(.95,1.75,Math.hypot((x-78)/76,(y-126)/62))},{n:'corps',pv:[128,226]}],
  paint:{clos:yeux([[36.5,123.5,11,14],[94.5,129,13,15]],'#FDE3BE',5)},
  scene(t){ // son nez le chatouille : ah... ah... ATCHOUM ! ses crayons se hérissent et tracent un arc-en-ciel
   const A=1.32,ah=kf(t,[.15,0],[.42,.45],[.58,.25],[.82,.75],[.95,.5],[A-.08,1.15],[A,0,lin]),boum=t<A?0:Math.exp(-(t-A)*2.6),R=kf(t,[A+.05,0],[A+.75,1,out]),fin=1-ss(3.25,3.7,t),joie=during(t,2.0,3.7,.2),tr=boum*Math.sin(t*52);
   const pose={nez:{r:during(t,.1,A,.1)*Math.sin(t*34)*5,y:-ah*4},bouche:{sy:kf(t,[.2,1],[.5,.6],[A-.08,.5],[A+.03,1.6],[A+.3,1.3],[1.9,1]),sx:kf(t,[.2,1],[.5,.7],[A-.08,.6],[A+.03,1],[1.9,1])},
    pics:{sx:1+boum*.17+ah*-.03+tr*.015+joie*Math.sin(t*9)*.012,sy:1+boum*.17+ah*-.03,r:tr*1.4},patte:{r:ah*-6+boum*6},
    tete:{r:ah*5-boum*8,y:-ah*5+boum*5,x:ah*4-boum*6},corps:{sx:1-ah*.02+boum*.03,sy:1+ah*.025-boum*.07},face:(ah>.3&&t<A)||(t>=A&&t<1.8)||joie>.6&&t<3.2?'clos':''};
   return{pose,x:boum*13,arriere(c){if(R>0)for(const [i,col] of ['#F87171','#FBBF24','#4ADE80','#60A5FA','#A78BFA'].entries()){const r=196-i*14;c.save();c.globalAlpha=fin;c.lineCap='butt';const a0=Math.PI*1.02,a1=a0+Math.PI*.96*R;if(i===0){c.beginPath();c.arc(136,190,168,a0,a1);c.lineWidth=79;c.strokeStyle=INK;c.stroke()}c.beginPath();c.arc(136,190,r,a0,a1);c.lineWidth=15;c.strokeStyle=col;c.stroke();c.restore()}},
    avant(c,M){const [x,y]=M(56,156);if(t>=A&&t<A+.55){const k=(t-A)/.55;for(let i=0;i<5;i++){const a=Math.PI*(.86+i*.07);trait(c,x,y,a,26+k*46,44+k*56,1-k,5)}for(let i=0;i<4;i++){const a=Math.PI*(.84+i*.09);goutte(c,x+Math.cos(a)*(34+k*70),y+Math.sin(a)*(34+k*70)+k*k*40,.75*(1-k*.7),a-Math.PI/2)}}
     if(R>.98)for(const [i,p] of [[0,[-20,40]],[1,[290,60]],[2,[136,-26]]])star(c,...p,during(t,2.05+i*.15,3.4,.15)*(1.1+Math.sin(t*9+i)*.15),'#FDE047',t)}}}},

 encrette:{img:'orthographe-2-1',nom:'Encrette',oeuf:['#DDD6FE','vagues'],d:4.4,large:240,crane:[142,14],
  parts:[{n:'bouche',pv:[127,118],w:(x,y)=>ell(127,126,16,12,.4)(x,y)*ss(117,123,y)},
   masque(limb('b1',[[86,166],[52,164],[30,142],[44,120]],20,6,.3),(x,y)=>1-ss(66,78,x)),{n:'pl',pv:[46,126],w:()=>0},
   masque(limb('b2',[[92,188],[54,196],[28,184]],15,5,.35),(x,y)=>ss(172,180,y+Math.max(0,x-70)*.4)),limb('b3',[[108,188],[98,222],[76,222],[70,204]],15,6,.35),
   limb('b4',[[156,188],[168,222],[186,222],[192,204]],15,6,.35),masque(limb('b5',[[176,184],[206,204],[238,186]],15,5,.35),(x,y)=>ss(184,191,y+Math.max(0,x-206)*.5)),
   masque(limb('b6',[[186,164],[214,170],[228,144],[240,128]],17,6,.35),(x,y)=>1-ss(184,191,y+Math.max(0,x-206)*.5)),tete([134,168],146,182,x=>(1-ss(56,64,x)+ss(214,224,x))*60),{n:'corps',pv:[128,234]}],
  libres:{plume:{pv:[57,155]}},pieces:[{n:'plume',forme:PEN,chaine:['plume'],lisere:13,paint:{'':c=>{ligne(c,'M39 113 L49 137',7);ligne(c,'M39 113 L49 137',3,'#E9C9A0')}}}],
  paint:{clos:yeux([[95,97.5,16,18.5],[162.5,102,17,18.5]],'#2252A0',5),
   nu:c=>{efface(c,PEN,'M-9 30 H56 L56 104 L44 112 L22 122 L-9 112 Z',30);ligne(c,'M49 138 L54 151',8,'#2252A0');c.save();c.clip(new Path2D('M26 116 Q38 112 60 116 L60 142 L40 150 L22 140Z'));plein(c,PEN,'#2252A0');ligne(c,PEN,3,'#2252A0');c.restore();ligne(c,'M29 122 Q38 114 48 119',5);ligne(c,'M42 134 Q46 138 45 146',4.5)},
   nuclos:c=>{FAM.encrette.paint.nu(c);FAM.encrette.paint.clos(c)}},
  scene(t){ // ses bras ondulent l'un après l'autre ; sa plume s'envole, trace toute seule une spirale d'encre, pose un point et revient
   const e=env(t,4.4,.3,.4),v=i=>Math.sin(t*5.2-i*.95)*e,E=.95,F=2.3,k=clamp((t-E)/(F-E)),R=2.62,G=3.0,joie=during(t,2.95,4.2,.2),part=kf(t,[.45,0],[E,1],[R,1],[G,0]);
   const spi=q=>{const a=q*TAU*2.3+Math.PI*.6,r=6+q*30;return[Math.cos(a)*r-26,Math.sin(a)*r+34]},[sx,sy]=t<F?spi(k):[kf(t,[F,spi(1)[0]],[F+.16,-34]),kf(t,[F,spi(1)[1]],[F+.16,96])];
   const det=part>.001;
   const pose={det,plume:{x:(sx-57)*part,y:(sy-155)*part-Math.sin(part*Math.PI)*22,r:part*(14+Math.sin(t*15)*5*(t<F?1:0))+kf(t,[R,0],[G,-360])},b1:{r:v(0)*(1-part)*5+part*Math.sin(t*9)*5},b2:{r:v(1)*10},b3:{r:v(2)*8},b4:{r:v(3)*-8},b5:{r:v(4)*-10},b6:{r:v(5)*-12-joie*8},bouche:{sy:1+joie*.4-part*.45,sx:1-part*.35},
    tete:{r:v(1)*2.5-part*5+joie*Math.sin(t*9)*5,y:v(2)*2.5,sy:1+v(3)*.015},corps:{sy:1+v(2)*.02}};
   const f=joie>.5||blink(t,.3,1.6)?'clos':'';pose.face=det?'nu'+f:f;
   return{pose,avant(c,M,P,m){if(t>E&&t<4.3){const o=1-ss(3.9,4.25,t);c.save();c.globalAlpha=o;for(const [w,col] of [[14,'#fff'],[7,INK]]){c.beginPath();for(let i=0;i<=70*k;i++)c.lineTo(...spi(i/70));c.lineCap=c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;c.stroke()}
      const s=kf(t,[F+.14,0],[F+.26,1.25,out],[F+.38,1]);if(s>0){tache(c,-34,98,s*.82);for(const [x,y,r] of [[-64,84,4],[-8,112,3.5],[-58,120,3]])pollenBleu(c,x,y,r*s)}c.restore()}}}}},

 carapace:{img:'geo-1-1',nom:'Carapace',oeuf:['#86EFAC','taches'],d:4.6,large:256,crane:[80,14],
  parts:[{n:'bras',pv:[66,142],w:(x,y)=>(1-ss(56,70,x))*ss(98,106,y)},{n:'p1',pv:[118,150],w:(x,y)=>ell(114,176,30,34,.25)(x,y)*ss(148,164,y+Math.max(0,x-128)*.4)},{n:'p2',pv:[160,166],w:(x,y)=>ell(160,180,20,14,.3)(x,y)*ss(170,176,y)},{n:'p3',pv:[212,152],w:(x,y)=>ell(214,172,26,28,.25)(x,y)*ss(154,164,y)},{n:'queue',pv:[222,142],w:(x,y)=>ss(222,232,x)*ss(124,132,y)*(1-ss(150,158,y))},
   {n:'tete',pv:[88,112],w:(x,y)=>(1-ss(108,124,y))*(1-ss(126,140,x))},{n:'corps',pv:[140,196]}],
  libres:{cou:{pv:[112,96]}},pieces:[{n:'t',forme:HCA,chaine:['cou','corps']}],
  paint:{clos:yeux([[43,68.5,13,14.5],[99,70,13.5,15]],'#85C668',5),
   avantcoque:c=>{c.save();c.clip(new Path2D(COQ));plein(c,'M150 40 L138 50 Q112 62 104 92 Q101 106 100 124 Q120 138 134 142 L148 80 L152 52Z','#3B82F6');plein(c,'M100 108 L98 126 L112 138 L124 143 L121 124Z','#5B4478');c.restore();ligne(c,'M141 52 Q112 63 104.500 92 Q102 106 104 119',5);
    c.save();c.translate(116,102);c.rotate(.2);c.beginPath();c.ellipse(0,0,24,29,0,0,TAU);c.fillStyle='#5B4478';c.fill();ligneP(c,5);c.beginPath();c.ellipse(-2,1,16.5,21,0,0,TAU);c.fillStyle='#1E1430';c.fill();c.restore()},
   nu:c=>{const k=copie(c);efface(c,HCA,'M-9 -9 H144 L140 40 L132 62 L118 108 L100 119 L60 119 L46 112 L-9 104 Z',28);ligne(c,'M138 50 Q110 66 104 118',22,'#fff');colle(c,k,COQ);FAM.carapace.paint.avantcoque(c);ligne(c,'M74 122 Q88 126 106 122',5)},
   coque:c=>{const k=copie(c);c.clearRect(-9,-9,280,280);ligne(c,COQ,20,'#fff');plein(c,COQ,'#5B4478');colle(c,k,COQ);FAM.carapace.paint.avantcoque(c);ligne(c,COQ,5)}},
  scene(t){ // tête et pattes rentrent, la carapace se balance, deux yeux clignent dans le noir, et hop, tout ressort
   const r=kf(t,[.35,0],[.62,1],[3.05,1],[3.22,-.12,out],[3.4,0]),q=clamp(r,0,1),dedans=q>.93,bal=during(t,.75,1.75,.15)*Math.sin((t-.75)*TAU*1.9),peur=kf(t,[.05,0],[.2,1],[.35,1],[.5,0]),regard=t>1.95&&t<3.02,joie=during(t,3.3,4.4,.2);
   const j={sx:mix(1,.6,q),sy:mix(1,.4,q)};
   const pose={det:r>.02||r<-.02,cou:{sx:Math.max(.02,1-r*.98),sy:Math.max(.02,1-r*.98),x:-r*-4,y:q*4,r:-q*8+(r<0?r*30:0)},bras:{...j,x:q*18,y:q*4,r:joie*Math.sin(t*17)*5+joie*3},p1:{...j,y:-q*4},p2:j,p3:{...j,y:-q*4},queue:{sx:mix(1,.1,q),r:joie*Math.sin(t*20)*14},
    tete:{r:joie*Math.sin(t*8.5)*5,y:-peur*5},corps:{sy:1+kf(t,[2.95,0],[3.05,-.07],[3.2,.06],[3.45,0]),sx:1+kf(t,[2.95,0],[3.05,.04],[3.2,-.03],[3.45,0])},face:'',piece:''};
   pose.face=q>.55?'coque':pose.det?'nu':joie>.5?'clos':'';if(dedans)pose.cou.sx=pose.cou.sy=0.001;if(pose.face==='coque')for(const n of ['bras','p1','p2','p3','queue','tete'])pose[n]={};
   return{pose,y:q*45,x:bal*10,r:bal*11,avant(c,M){
     if(dedans&&regard){const o=during(t,1.95,3.0,.1),cl=(t>2.3&&t<2.4)||(t>2.52&&t<2.62)?.12:1,d=kf(t,[2.1,-3],[2.3,-3],[2.65,3],[2.9,0]);for(const x of [109,123]){c.beginPath();c.ellipse(x-1,102,5.8,8*o*cl,0,0,TAU);c.fillStyle='#fff';c.fill();if(cl===1){c.beginPath();c.ellipse(x-1+d*.7,103,3.2,4.6*o,0,0,TAU);c.fillStyle='#2B1E3F';c.fill()}}}
     const [x,y]=M(80,12);for(let i=0;i<3;i++)trait(c,x,y,-Math.PI*(.36+i*.14),14,28,during(t,.06,.4,.06),5);
     if(t>3.05&&t<3.5)for(let i=0;i<5;i++){const k=(t-3.05)/.45;trait(c,80,66,Math.PI*(.95+i*.16),80+k*30,98+k*36,1-k,5.5)}
     poussiere(c,140,214-q*33,(t-.6)/.5,1.6);if(joie>0)heart(c,-2,20-(t-3.3)*22,joie*1.3,-.2)}}}},

 pingo:{img:'geo-2-1',nom:'Pingo',oeuf:['#86EFAC','vagues'],d:4.3,crane:[108,22],
  parts:[{n:'bec',pv:[108,98],w:(x,y)=>ell(108,109,16,11,.35)(x,y)*ss(98,104,y)},limb('houppe',[[112,28],[112,12]],16,4,.3),masque(limb('ailG',[[60,136],[20,122]],26,7,.35),(x,y)=>(1-ss(52,62,x))*(1-ell(108,84,74,51,.1)(x,y))),masque(limb('ailD',[[156,136],[196,122]],26,7,.35),(x,y)=>ss(154,164,x)*(1-ell(108,84,74,51,.1)(x,y))),
   {n:'piedG',pv:[82,226],w:(x,y)=>ell(70,234,26,14,.35)(x,y)*ss(219,229,y)},{n:'piedD',pv:[134,226],w:(x,y)=>ell(146,234,26,14,.35)(x,y)*ss(219,229,y)},tete([108,136],122,146),{n:'corps',pv:[108,240]}],
  paint:{clos:yeux([[78,85.5,10,13.5],[137,85.5,10,13.5]],'#FEF9EF',4.8)},
  scene(t){ // il se dandine, bat des ailerons, prend son élan, glisse sur la glace, et la neige lui tombe sur la tête : il s'ébroue
   const dan=during(t,.05,1.15,.12),D=Math.sin(t*TAU*2.1)*dan,g=clamp((t-1.35)/.95),glisse=during(t,1.35,2.3,.12),neige=t>2.42?1:0,sec=during(t,2.95,3.5,.08),joie=during(t,3.5,4.2,.15),bat=dan*.6+joie;
   const pose={bec:{sy:1+glisse*.5+during(t,2.45,2.9,.08)*-.6+joie*.4},houppe:{r:D*16+glisse*24+sec*Math.sin(t*60)*20},ailG:{r:D*10+Math.sin(t*24)*bat*11+glisse*13+kf(t,[1.1,0],[1.3,-12],[1.45,0])},ailD:{r:D*10-Math.sin(t*24)*bat*11-glisse*13-kf(t,[1.1,0],[1.3,-12],[1.45,0])},
    piedG:{r:D>0?-D*12:0,y:D>0?-D*8:0},piedD:{r:D<0?-D*12:0,y:D<0?D*8:0},tete:{r:-D*6+sec*Math.sin(t*58)*9+glisse*-5,y:during(t,2.42,2.95,.08)*6},
    corps:{r:D*4,sy:kf(t,[1.1,1],[1.3,.92],[1.42,1.03],[2.2,1],[2.42,1],[2.5,.93],[2.7,1]),sx:kf(t,[1.1,1],[1.3,1.05],[1.42,.98],[2.2,1],[2.42,1],[2.5,1.04],[2.7,1])},face:(t>1.42&&t<2.2)||(t>2.42&&t<2.62)||sec>.4||joie>.5?'clos':''};
   const X=kf(t,[1.1,0],[1.32,-52],[1.36,-52],[2.05,66,out],[2.35,60],[3.5,60],[4.2,0]);
   return{pose,x:X,y:joie*-Math.abs(Math.sin(t*11))*9,r:D*5+glisse*-13+kf(t,[2.2,0],[2.33,7],[2.5,0]),avant(c,M){
     if(glisse>0||t<2.7&&t>1.35)for(let i=0;i<9;i++){const s=1.4+i*.09,k=(t-s)/.5;if(k>0&&k<1)flocon(c,40-k*(50+i%3*22),244-Math.sin(k*2.2)*(24+i%4*13),(4+i%3*2.4)*(1-k*.5))}
     const [x,y]=M(108,20);if(t>2.2&&t<3.02){const k=clamp((t-2.2)/.22);inAt(c,x,mix(-150,y+2,k*k),1,pose.tete.r*.017,c=>{const p=new Path2D('M-50 12 C-62 0 -50 -14 -36 -14 C-34 -30 -12 -36 -2 -28 C10 -38 32 -30 34 -14 C52 -14 60 2 48 12 C40 20 30 12 22 16 C12 22 2 12 -8 17 C-20 22 -28 12 -36 16 C-42 18 -46 16 -50 12Z');contour(c,p,'#fff',4);c.fillStyle='#D6E6F7';c.fill(new Path2D('M-46 11 C-30 4 30 6 50 6 C50 14 38 16 22 15 C12 21 2 11 -8 16 C-20 21 -28 11 -36 15Z'))})}
     if(t>2.98&&t<3.75)for(let i=0;i<14;i++){const k=(t-2.98-i%4*.05)/.65,a=-Math.PI*(.04+i*.0708);if(k>0&&k<1)flocon(c,x+Math.cos(a)*(30+k*(80+i%3*22)),y+Math.sin(a)*(16+k*56)+k*k*90,(5+i%3*2.6)*(1-k*.6))}}}}}
});
const pollenBleu=(c,x,y,r)=>{if(r<.6)return;c.beginPath();c.arc(x,y,r,0,TAU);pen(c,3);c.stroke();c.fillStyle='#2B4FA8';c.fill()};
const ligneP=(c,w)=>{c.lineWidth=w;c.strokeStyle=INK;c.stroke()};
Object.assign(SON,{
 virgule:[[.15,'pet/lecture-2/pet-step',.5,1.1],[.55,'pet/lecture-2/pet-step',.5,1.2],[.95,'pet/lecture-2/pet-step',.5,1.3],[1.52,'fx/leaves',.6,1.5],[1.56,'pet/orthographe-0/pet-thud',.7,1],[1.96,'pet/orthographe-0/pet-thud',.7,1.1],[2.36,'pet/orthographe-0/pet-thud',.7,1.2],[2.56,'pet/geo-1/pet-tick',.5,.8],[2.76,'pet/geo-1/pet-tick',.5,.85],[2.96,'pet/geo-1/pet-tick',.5,.8],[3.12,'pet/science-0/pet-gulp',.7,1.1],[3.3,'pet/orthographe-0/pet-hoot',.8,1.1]],
 picot:[[.2,'pet-inhale',.35,1.7],[.62,'pet-inhale',.5,1.6],[1.0,'pet-inhale',.6,1.7],[1.3,'neuf/atchoum',1.35,1],[1.36,'fx/burst',.45,1.2],[1.45,'pet/science-0/pet-colors',.9,1.2],[2.1,'pet/orthographe-0/pet-twinkle',.7,1]],
 encrette:[[.05,'pet/orthographe-2/pet-step',.6,1],[.3,'pet/orthographe-2/pet-step',.6,1.1],[.55,'pet/orthographe-2/pet-step',.6,1.2],[.5,'fx/swoosh',.6,1.2],[.98,'neuf/plume',.8,1],[1.42,'neuf/plume',.8,1.1],[1.86,'neuf/plume',.8,1.2],[2.45,'slap',.8,1.2],[2.64,'fx/swoosh',.6,1.1],[3.0,'pet/orthographe-2/pet-chime',.7,1]],
 carapace:[[.06,'neuf/hoquet',.5,1.2],[.38,'pet/geo-1/pet-hide',1,1],[.62,'pet/geo-2/pet-step',.7,.8],[.8,'pet/geo-1/pet-wobble',.8,1],[1.3,'pet/geo-1/pet-wobble',.6,1.05],[2.3,'pet/geo-1/pet-tick',.8,1],[2.52,'pet/geo-1/pet-tick',.8,1.1],[3.05,'pet/geo-1/pet-spring',1,1],[3.4,'pet/lecture-1/pet-hop',.6,1.2]],
 pingo:[[.12,'pet/geo-2/pet-step',.6,1],[.36,'pet/geo-2/pet-step',.6,1.1],[.6,'pet/geo-2/pet-step',.6,1],[.84,'pet/geo-2/pet-step',.6,1.1],[1.38,'pet/geo-2/pet-slide',1,1],[2.42,'fx/snowhit',1,.9],[2.95,'pet/geo-2/pet-shake',1,1.2],[3.55,'pet/geo-2/pet-cry',.9,1]]
});
const TROMPE='M83 104 Q90 98 101 98 Q113 98 121 108 Q126 118 125 128 Q118 150 108 160 Q92 170 72 162 Q60 154 65 144 Q70 137 79 141 Q86 128 83 104Z';
// tube souple (trompe, langue) : largeur a au départ, b au bout
const tube=(c,P,a,b,col,ombre)=>{const L=[],n=26;for(let i=0;i<=n;i++){const u=i/n*(P.length-1),k=Math.min(P.length-2,Math.floor(u)),q=u-k,g=j=>P[clamp(j,0,P.length-1)],f=d=>.5*((2*g(k)[d])+(-g(k-1)[d]+g(k+1)[d])*q+(2*g(k-1)[d]-5*g(k)[d]+4*g(k+1)[d]-g(k+2)[d])*q*q+(-g(k-1)[d]+3*g(k)[d]-3*g(k+1)[d]+g(k+2)[d])*q**3);L.push([f(0),f(1)])}
 const G=[],Dr=[];L.forEach(([x,y],i)=>{const [u,v]=L[Math.max(0,i-1)],[w,z]=L[Math.min(n,i+1)],h=Math.hypot(w-u,z-v)||1,r=mix(a,b,(i/n)**.8);G.push([x-(z-v)/h*r,y+(w-u)/h*r]);Dr.push([x+(z-v)/h*r,y-(w-u)/h*r])});
 const p=new Path2D();[...G].forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));[...Dr].reverse().forEach(q=>p.lineTo(...q));return{p,G,D:Dr,L,trace(){c.lineJoin=c.lineCap='round';c.lineWidth=20;c.strokeStyle='#fff'},plein(){c.fillStyle=col;c.fill(p);if(ombre){c.save();c.clip(p);c.lineWidth=b*.9;c.strokeStyle=ombre;c.beginPath();G.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();c.restore()}},bord(w=5){c.lineWidth=w;c.strokeStyle=INK;c.beginPath();G.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));[...Dr].reverse().forEach(q=>c.lineTo(...q));c.stroke()}}};
Object.assign(FAM,{
 pixel:{img:'science-0-1',nom:'Pixel',oeuf:['#99F6E4','pois'],d:4.6,large:256,crane:[90,24],
  parts:[{n:'bouche',pv:[62,110],w:(x,y)=>ell(60,120,24,14,.35)(x,y)*ss(108,115,y)},{n:'regG',pv:[34,81],w:ell(35,81,8,11,.7)},{n:'regD',pv:[93,81],w:ell(93,82,11,13,.6)},
   masque(limb('queue',[[184,164],[222,156],[240,112],[206,70]],36,8,.4,.45),(x,y)=>ss(174,190,x+Math.max(0,y-140)*.4)),{n:'roule',pv:[204,98],w:ell(204,97,26,26,.6)},{n:'p1',pv:[118,166],w:(x,y)=>ell(114,204,26,18,.3)(x,y)},{n:'p2',pv:[60,170],w:(x,y)=>ell(58,196,24,16,.3)(x,y)},
   {n:'tete',pv:[116,132],w:(x,y)=>(1-ss(128,150,y))*(1-ss(126,146,x+Math.max(0,60-y)*.2))},{n:'corps',pv:[128,212]}],
  paint:{clos:c=>{for(const [x,y,rx,ry] of [[33,80,14,18.5],[94.5,81,18,20.5]]){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle='#A4D06E';c.fill();ligne(c,`M${x-rx*.75} ${y+5} Q${x} ${y-9} ${x+rx*.75} ${y+5}`,4.8)}},rose:teinte('#F472B6'),bleu:teinte('#38BDF8'),turq:teinte('#2DD4BF'),violet:teinte('#A78BFA')},
  scene(t){ // ses yeux repèrent l'étoile, sa langue file l'attraper, gloups, et les couleurs passent de la tête à la queue
   const vise=during(t,.15,1.02,.1),L=kf(t,[.92,0],[1.02,1,out],[1.12,1],[1.27,0]),gl=during(t,1.36,1.72,.08),joie=during(t,3.5,4.5,.2),mache=during(t,1.25,1.5,.06),coul=['rose','bleu','violet','turq'],C0=1.75,pas=.42,frem=during(t,1.7,3.7,.2);
   const pose={regG:{x:-vise*4,y:-vise*5},regD:{x:-vise*7,y:-vise*7},bouche:{sy:1+L*.35-gl*.45-mache*.3,sx:1-gl*.1},queue:{r:kf(t,[.15,0],[.8,-7],[1.02,6],[1.4,0])+frem*Math.sin(t*7)*6+joie*Math.sin(t*9)*8},roule:{r:kf(t,[.15,0],[.85,16],[1.05,-20],[1.5,0])+frem*Math.sin(t*7-1)*9+joie*Math.sin(t*9-1)*9},
    p1:{r:kf(t,[.2,0],[.5,8],[.9,8],[1.05,0])},p2:{},tete:{r:vise*5-L*7+gl*3+joie*Math.sin(t*9)*5,x:kf(t,[.2,0],[.85,7],[1,-8],[1.3,0]),y:gl*5-vise*2},corps:{sx:kf(t,[.4,1],[.88,.96],[1,1.04],[1.3,1]),sy:kf(t,[.4,1],[.88,1.03],[1,.97],[1.3,1],[1.4,1.04],[1.6,.97],[1.75,1])},face:gl>.3||joie>.5?'clos':''};
   const cible=[-58,84],T=[];if(t>C0)for(let i=0;i<4;i++){const a=(t-C0-i*pas)/.55,b=(t-C0-(i+1)*pas)/.55;const xa=mix(-20,276,clamp(a)),xb=i===3?mix(-20,276,clamp((t-C0-4*pas-.1)/.55)):mix(-20,276,clamp(b));if(xa>xb)T.push([coul[i],xb,xa])}
   return{pose,teintes:pose.face?[]:T,avant(c,M){const [x,y]=M(58,118),tx=mix(x-6,cible[0],L),ty=mix(y,cible[1],L);
     const s=kf(t,[.02,0],[.16,1.8],[.26,1.6]);if(L>0){c.lineCap='round';for(const [w,col] of [[17,INK],[8.5,'#F472B6']]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+tx)/2-6,(y+ty)/2-16*L,tx,ty);c.lineWidth=w;c.strokeStyle=col;c.stroke()}const p=new Path2D();p.arc(tx,ty,9,0,TAU);contour(c,p,'#F472B6',4)}
     if(t<1.0)star(c,cible[0]+Math.sin(t*5)*3,cible[1]+Math.cos(t*6)*4,s,'#FDE047',Math.sin(t*4)*.2);else if(t<1.27)star(c,tx,ty,1.6,'#FDE047',t*6);
     if(joie>0)for(let i=0;i<3;i++)star(c,[-16,150,262][i],[26,20,40][i],joie*(1+Math.sin(t*9+i*2)*.2),['#F472B6','#38BDF8','#FDE047'][i],t)}}}},

 bzz:{img:'science-1-1',leve:0.5,nom:'Bzz',oeuf:['#99F6E4','vagues'],d:4.5,vol:1,crane:[96,42],
  parts:[limb('antG',[[75,50],[66,30],[48,18]],15,6,.3,.4),limb('antD',[[113,50],[120,30],[140,18]],15,6,.3,.4),{n:'bouche',pv:[86,115],w:(x,y)=>ell(86,122,15,11,.4)(x,y)*ss(114,119,y)},
   masque(limb('brasG',[[62,152],[40,146],[22,134]],16,6,.3),(x,y)=>1-ss(56,66,x)),{n:'brasD',pv:[134,150],w:(x,y)=>ell(164,130,24,18,.4)(x,y)*ss(136,150,x)},
   {n:'aile',pv:[150,142],w:(x,y)=>ss(154,176,x)*(1-ss(176,186,y))},{n:'piedG',pv:[90,214],w:(x,y)=>ell(98,232,16,20,.4)(x,y)*ss(214,224,y)},{n:'piedD',pv:[128,206],w:(x,y)=>ell(140,226,20,22,.35)(x,y)*ss(208,220,y)},tete([94,148],136,154,x=>x>154?40:0),{n:'corps',pv:[104,180]}],
  paint:{clos:yeux([[60.5,95.5,15.5,18],[115.5,98,16.5,18.5]],'#FDCE1F',5)},
  scene(t){ // elle bourdonne jusqu'à la fleur, y plonge le nez, ressort couverte de pollen, et éternue
   const e=env(t,4.5,.2,.3),z=Math.sin(t*TAU*13)*e,va=kf(t,[.1,0],[.9,1],[1.75,1],[2.15,.28],[3.3,.28],[4.2,0]),but=during(t,.9,1.72,.12),A=2.95,ah=kf(t,[2.25,0],[2.45,.5],[2.6,.3],[A-.07,1.1],[A,0,lin]),boum=t<A?0:Math.exp(-(t-A)*3.5),pol=t>1.1&&t<A+.02,joie=during(t,3.4,4.35,.2);
   const pose={antG:{r:but*-7+Math.sin(t*8)*4*e+boum*-8},antD:{r:but*-7-Math.sin(t*8)*4*e+boum*8},bouche:{sy:1-but*.4+boum*.5-ah*.3,sx:1-but*.3-ah*.2},brasG:{r:but*4+Math.sin(t*9)*4*e+boum*6},brasD:{r:-but*4-Math.sin(t*9)*4*e},aile:{r:z*3,sx:1-Math.abs(z)*.05},
    piedG:{r:Math.sin(t*5)*7*e+boum*-14},piedD:{r:Math.sin(t*5+1)*7*e+boum*-14},tete:{r:-but*4+but*Math.sin(t*26)*2+ah*5-boum*7+joie*Math.sin(t*9)*4,y:-ah*5+boum*6},corps:{sy:1+ah*.03-boum*.05},face:but>.4||(ah>.35&&t<A)||(t>=A&&t<A+.35)||joie>.5?'clos':''};
   return{pose,x:mix(0,-6,va)+boum*20,y:kf(t,[.1,0],[.5,-34],[.95,18],[1.75,14],[2.15,-16],[3.3,-10],[4.2,0])+Math.sin(t*6)*5*e,r:-va*17-but*12+boum*-3,avant(c,M){const [x,y]=M(88,110);
     const [nx,ny]=M(87,107),g=t<A?kf(t,[1.2,0],[1.5,1.15,out],[1.65,1])*(1+ah*.12):0;
     if(but>0)for(let i=0;i<3;i++){const k=(t*2.1+i/3)%1;poudre(c,nx-30+[-34,4,-14][i]-k*[26,-8,6][i],ny+[-6,26,-34][i]-k*[10,-14,30][i],(7+k*13)*but,but*(1-ss(.5,1,k)))}
     if(g>0)duvet(c,nx,ny,12.5*g,Math.sin(t*4)*.12);
     if(t>1.75&&t<A)for(let i=0;i<4;i++){const k=((t-1.75)*.85+i*.27)%1.08;if(k<1&&t-k/.85>1.6)duvet(c,nx-26+i*17+Math.sin(k*7+i*2)*7,ny+26+k*86,3.8*(1-ss(.75,1,k)))}
     if(t>=A&&t<A+.95){const k=(t-A)/.95,q=out(k);for(const [an,d,r] of [[.98,120,25],[.84,96,20],[1.12,92,19],[.92,60,17]])poudre(c,nx+Math.cos(Math.PI*an)*(24+q*d),ny+Math.sin(Math.PI*an)*(24+q*d)+k*k*12,r*(.45+q*.85),1-ss(.45,1,k));
      for(let i=0;i<9;i++){const an=Math.PI*(.76+i*.055),d=30+q*(118+i%3*30);duvet(c,nx+Math.cos(an)*d,ny+Math.sin(an)*d+k*k*70,(4+i%3)*(1-ss(.6,1,k)),i)}}},
    sous(c){const f=kf(t,[.05,0],[.35,1.12,out],[.5,1],[3.6,1],[3.95,0]);if(f>0)fleur(c,80,418-128*f,f*1.02,Math.sin(t*3)*.05+but*Math.sin(t*26)*.05-boum*.2)}}}},

 comete:{img:'science-2-1',nom:'Comète',oeuf:['#99F6E4','taches'],d:5,crane:[81,58],
  parts:[limb('orG',[[62,66],[50,22],[28,44]],27,6,.5),limb('orD',[[102,66],[114,22],[136,44]],27,6,.5),{n:'bouche',pv:[81,122],w:(x,y)=>ell(81,127,13,9,.4)(x,y)*ss(120,124,y)},
   masque(limb('brasG',[[42,156],[26,176],[18,190]],19,6,.3),(x,y)=>1-ss(37,46,x)),masque(limb('brasD',[[122,154],[138,142],[150,126]],19,6,.3),(x,y)=>ss(116,124,x)*ss(108,114,y)),
   {n:'piedG',pv:[62,206],w:(x,y)=>(1-ss(76,84,x))*ss(204,224,y)},{n:'piedD',pv:[102,206],w:(x,y)=>ss(80,88,x)*ss(204,224,y)},tete([81,144],134,150,x=>x>132||x<30?20:0),{n:'corps',pv:[81,246]}],
  paint:{clos:yeux([[61,102,9.5,12],[101.5,102,9.5,12]],'#F3F6F9',4.6)},
  scene(t){ // trois voyants s'allument, décollage oreilles plaquées, il flotte au ralenti et fait coucou, puis se repose
   const v=[.15,.6,1.05],D=1.5,pr=during(t,1.2,D,.12),H=kf(t,[D,0],[2.0,-128,out],[3.6,-122],[4.35,0,inn]),feu=kf(t,[D-.05,0],[D+.08,1],[1.95,.8],[2.1,0],[3.75,0],[3.9,.5],[4.3,.4],[4.38,0]),fl=during(t,2.0,3.75,.25),cou=during(t,2.2,3.6,.2),plaq=kf(t,[D,0],[D+.1,1],[1.95,1],[2.2,0]),pos=t<4.35?0:Math.exp(-(t-4.35)*8);
   const pose={orG:{r:-plaq*20+fl*Math.sin(t*3.2)*9+kf(t,[3.7,0],[3.9,12],[4.35,14],[4.5,-8],[4.7,0])+v.reduce((s,a)=>s+wob(t,a,7,9)*7,0)},orD:{r:plaq*20-fl*Math.sin(t*3.2)*9-kf(t,[3.7,0],[3.9,12],[4.35,14],[4.5,-8],[4.7,0])-v.reduce((s,a)=>s+wob(t,a,7,9)*7,0)},
    bouche:{sy:1+cou*.35-pr*.5,sx:1-pr*.2},brasG:{r:fl*(22+Math.sin(t*3)*7)+pr*-10},brasD:{r:cou*Math.sin(t*13)*17+pr*12-plaq*-8},piedG:{r:fl*(8+Math.sin(t*2.6)*5)},piedD:{r:-fl*(8+Math.sin(t*2.6+1)*5)},
    tete:{r:fl*Math.sin(t*2.4)*5,y:pr*7+plaq*4+pos*6},corps:{sy:1-pr*.1+plaq*.05-pos*.1,sx:1+pr*.05-plaq*.03+pos*.06},face:pr>.4||(cou>.5&&t>2.9)||(plaq>.5&&t<1.9)?'clos':''};
   return{pose,y:H+fl*Math.sin(t*3)*7,r:fl*Math.sin(t*2)*7,arriere(c){if(feu>0)for(const x of [60,104])flamme(c,x,240,-Math.PI/2,feu*.62*(1+Math.sin(t*40+x)*.08),t)},
    avant(c,M){const k=v.filter(a=>t>=a).length,al=during(t,.05,D+.25,.1);if(al>0){const [x,y]=M(81,169);c.save();c.globalAlpha=al;for(let i=0;i<3;i++){c.beginPath();c.arc(x-9+i*9,y,3.6,0,TAU);c.fillStyle=i<k?['#EF4444','#FBBF24','#22C55E'][i]:'#1E3A5F';c.fill()}c.restore()}},
    dessus(c){const al=during(t,.03,D+.12,.1);if(al>0)for(let i=0;i<3;i++){const on=t>=v[i],s=al*(1+wob(t,v[i],5,8)*.3);inAt(c,166+i*54,112,s,0,c=>{const p=new Path2D();p.arc(0,0,17,0,TAU);contour(c,p,on?['#F87171','#FBBF24','#4ADE80'][i]:'#CBD5E1',5);if(on){c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.arc(0,0,10,Math.PI*1.05,Math.PI*1.45);c.stroke()}})}
     poussiere(c,220,412,(t-D)/.75,2.2);poussiere(c,220,412,(t-4.33)/.55,1.7);if(fl>0)for(let i=0;i<6;i++)star(c,[60,110,352,392,84,366][i],[90,40,52,140,210,240][i],fl*(.75+.3*Math.sin(t*7+i*2)),i%2?'#FDE047':'#fff',t*.6+i)}}}},

 pompon:{img:'lecture-0-1',nom:'Pompon',oeuf:['#BAE6FD','taches'],d:4.3,crane:[100,20],
  parts:[{n:'bec',pv:[100,86],w:(x,y)=>ell(100,93,12,10,.4)(x,y)*ss(84,90,y)},masque(limb('ailG',[[50,116],[42,140],[42,166]],16,6,.3),(x,y)=>1-ss(50,57,x)),masque(limb('ailD',[[150,116],[158,140],[158,166]],16,6,.3),(x,y)=>ss(143,150,x)),
   {n:'ventre',pv:[100,186],w:(x,y)=>ss(104,124,y)*(1-ss(172,184,y))*(1-ss(146,162,y)*ss(44,56,Math.abs(x-100)))},{n:'tete',pv:[100,112],w:(x,y)=>1-ss(104,124,y)},{n:'corps',pv:[100,244]}],
  libres:{vis:{pv:[100,72]}},pieces:[{n:'t',forme:HPO,chaine:['vis','tete','ventre','corps'],paint:Object.fromEntries(['','clos','clinG','clinD'].map(k=>[k,c=>{if(k)FAM.pompon.paint[k](c);ligne(c,HPO,7)}]))}],
  paint:{clos:yeux([[70.5,70.5,17,18],[129,70.5,17,18]],'#FAEED5',5.2),clinG:yeux([[70.5,70.5,17,18]],'#FAEED5',5.2),clinD:yeux([[129,70.5,17,18]],'#FAEED5',5.2),
   nu:c=>{efface(c,HPO,'M-9 -9 H207 V104 L170 104 L160 110 L148 118 Q100 134 52 118 L40 110 L28 104 H-9Z',28);ligne(c,'M44 113 Q60 97 100 97 Q140 97 156 113',20,'#fff');plein(c,'M42 118 Q54 98 100 98 Q146 98 158 118 L148 128 Q100 136 52 128Z','#C99C74');ligne(c,'M44 114 Q60 98 100 98 Q140 98 156 114',5)}},
  scene(t){ // il penche la tête, encore, encore... jusqu'à l'envers, cligne d'un œil puis de l'autre, revient d'un coup et gonfle ses plumes
   const R=kf(t,[.15,0],[.42,32],[.6,30],[.88,86],[1.04,84],[1.38,168,out],[2.35,166],[2.62,-14,out],[2.8,0]),gonf=kf(t,[2.72,0],[2.92,1,out],[3.55,.9],[3.8,0]),sec=during(t,2.9,3.5,.1),det=Math.abs(R)>.5,joie=during(t,3.0,4.1,.15);
   const oeil=(t>1.6&&t<1.8)?'clinG':(t>1.98&&t<2.18)?'clinD':joie>.4?'clos':blink(t,.7)?'clos':'';
   const pose={det,vis:{r:R},piece:oeil,bec:{sy:1+joie*.35},ailG:{r:gonf*11+sec*Math.sin(t*44)*8},ailD:{r:-gonf*11-sec*Math.sin(t*44)*8},ventre:{sx:1+gonf*.09+sec*Math.sin(t*44)*.02,sy:1+gonf*.05},tete:{r:sec*Math.sin(t*40)*4,y:-gonf*4},corps:{},face:det?'nu':oeil};
   return{pose,avant(c,M){for(const s of [.18,.64,1.1])for(const q of [-1,1])for(let i=0;i<2;i++)trait(c,100,66,q>0?-.5+i*.24:Math.PI-.5+i*.24,92,110,during(t,s+.05,s+.32,.06),5);
     if(sec>0)for(let i=0;i<5;i++){const k=((t-2.9)*1.1+i*.2)%1,q=i%2?1:-1;inAt(c,100+q*(70+k*46),110+i*12-k*20+k*k*50,sec*(1-k*.4),q*(k*2+i),c=>{contour(c,new Path2D('M0 -12 Q9 -2 0 12 Q-9 -2 0 -12Z'),'#D9A877',3);ligne(c,'M0 -6 V11',2)})}}}}},

 filou:{img:'geo-0-1',nom:'Filou',oeuf:['#86EFAC','vagues'],d:4.6,crane:[92,42],
  parts:[limb('orG',[[52,70],[36,16]],24,7,.4),limb('orD',[[138,70],[156,16]],24,7,.4),{n:'bouche',pv:[86,132],w:(x,y)=>ell(87,138,14,9,.4)(x,y)*ss(130,135,y)},
   masque(limb('queue',[[170,204],[190,190],[198,158],[212,126]],30,7,.3,.6),(x,y)=>ss(160,170,x)*ss(112,118,y+ss(176,186,x)*22)),{n:'pG',pv:[66,190],w:(x,y)=>ell(62,226,18,22,.3)(x,y)*(1-ss(78,86,x))},{n:'pD',pv:[104,194],w:(x,y)=>ell(100,228,18,22,.3)(x,y)*ss(84,90,x)},
   tete([92,158],150,170,x=>ss(150,166,x)*18+ss(174,184,x)*60),{n:'corps',pv:[110,246]}],
  paint:{clos:c=>{yeux([[59,103,11,14],[117,104,11.5,14.5]],'#FF7922',4.8)(c)},
   sonne:c=>{for(const [x,y] of [[59,103],[117,104]]){c.beginPath();c.ellipse(x,y,11.5,14,0,0,TAU);c.fillStyle='#FF7922';c.fill();c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU*2.1,r=1+i/40*11;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.lineWidth=3.4;c.strokeStyle=INK;c.lineCap='round';c.stroke()}}},
  scene(t){ // il aperçoit sa queue, se tapit, bondit et tourne après elle, puis se rassied, étourdi
   const vu=during(t,.2,.75,.1),tapi=during(t,.7,1.3,.15),S=1.3,F=2.5,T=clamp((t-S)/(F-S)),tourne=t>S&&t<F,sonne=during(t,F,3.65,.1),joie=during(t,3.75,4.5,.15),ang=T*T*(3-2*T)*TAU*3,SX=tourne?Math.cos(ang):1,sq=Math.abs(SX)<.14?(SX<0?-.14:.14):SX;
   const pose={orG:{r:vu*-8+tapi*-16+sonne*(12+Math.sin(t*8)*6)+(tourne?-14:0)},orD:{r:vu*14+tapi*12-sonne*(12+Math.sin(t*8+1)*6)+(tourne?14:0)},bouche:{sy:1+(tourne?.5:0)-tapi*.4-sonne*.3},
    queue:{r:Math.sin(t*(t<.75?9:5))*(t<1.3?9:4)*env(t,4.6)+(tourne?-10+Math.sin(t*20)*8:0)+joie*Math.sin(t*15)*9},pG:{r:tourne?Math.sin(t*34)*13:0},pD:{r:tourne?-Math.sin(t*34)*13:0},
    tete:{r:vu*9+tapi*4+(tourne?7:0)+sonne*Math.sin(t*5.5)*9+joie*Math.sin(t*9)*4,x:vu*5+tapi*3,y:tapi*9+sonne*3},corps:{sy:1-tapi*.12+tapi*Math.sin(t*30)*.006,sx:1+tapi*.06,r:tapi*Math.sin(t*26)*1.4},face:sonne>.3?'sonne':joie>.5?'clos':''};
   return{pose,sx:sq,x:tourne?Math.sin(ang)*20:sonne*Math.sin(t*5.5)*6,y:tourne?-Math.abs(Math.sin(ang))*20-6*Math.sin(T*Math.PI):0,r:sonne*Math.sin(t*5.5)*3.5,
    avant(c,M){const [x,y]=M(168,40);for(let i=0;i<3;i++)trait(c,x,y-6,-Math.PI*(.12+i*.16),14,28,during(t,.25,.7,.06),5)},
    sous(c){if(tourne){const o=Math.sin(T*Math.PI);c.save();c.globalAlpha=Math.min(1,o*1.6);for(const [y,rx,a] of [[402,150,0],[330,164,2],[258,150,4]]){pen(c,6);c.beginPath();c.ellipse(220,y,rx,20,0,ang+a,ang+a+1.5);c.stroke()}c.restore();for(let i=0;i<3;i++)poussiere(c,140+i*80,414,((t-S)*2+i*.33)%1,1)}},
    dessus(c){if(sonne>0)for(let i=0;i<4;i++){const a=t*4+i*TAU/4;if(Math.sin(a)>-1.1)star(c,220+Math.cos(a)*92+Math.sin(t*5.5)*12,170+Math.sin(a)*20,sonne*(1.05+Math.sin(a)*.25),i%2?'#FDE047':'#93C5FD',t*3)}}}}},
});
Object.assign(SON,{
 pixel:[[.05,'pet/science-0/pet-twinkle',.5,1.2],[.92,'pet/science-0/pet-tongue',1.2,1],[1.38,'pet/science-0/pet-gulp',1.1,1],[1.78,'pet/science-0/pet-colors',1.1,1],[3.5,'pet/science-0/pet-chime',.9,1]],
 bzz:[[.05,'pet/science-1/pet-buzz',.9,1],[1.0,'pet/science-1/pet-pop',.7,1.1],[1.12,'fx/leaves',.35,1.6],[1.8,'pet/science-1/pet-buzz',.7,1.1],[2.3,'pet-inhale',.4,1.8],[2.7,'pet-inhale',.55,1.8],[2.93,'neuf/atchoum',1.2,1.15],[3.4,'pet/science-1/pet-chime',.8,1]],
 comete:[[.15,'pet/science-2/pet-tick',1,1],[.6,'pet/science-2/pet-tick',1,1],[1.05,'pet/science-2/pet-tick',1.1,1.35],[1.48,'pet/science-2/pet-rocket',1.4,1],[2.25,'pet/science-2/pet-chime',.8,1],[3.75,'fx/swoosh',.6,.7],[4.35,'pet/science-2/pet-thud',1,1]],
 pompon:[[.18,'fx/key',.7,.8],[.64,'fx/key',.7,.9],[1.1,'fx/key',.8,1],[1.62,'pet/lecture-0/pet-pop',.8,1],[2.0,'pet/lecture-0/pet-pop',.8,1.2],[2.36,'pet-whoosh',.8,1.2],[2.75,'pet/lecture-1/pet-puff',.8,1],[2.9,'pet/geo-2/pet-shake',.7,1.1],[3.1,'pet-hoot',.9,1.15]],
 filou:[[.22,'pet/geo-0/pet-pop',.8,1],[.8,'pet/lecture-2/pet-step',.4,1.2],[1.0,'pet/lecture-2/pet-step',.4,1.3],[1.28,'pet/geo-0/pet-spring',.9,1],[1.4,'pet/geo-0/pet-roll',1,1],[1.9,'fx/spin',.8,1],[2.5,'pet/geo-0/pet-thud',1,1],[2.6,'fx/stun',.6,.9],[2.95,'fx/stun',.5,1],[3.3,'fx/stun',.4,1.1],[3.8,'neuf/glousse',.7,1.1]]
});
Object.assign(FAM,{
 nounours:{img:'lecture-1-1',nom:'Nounours',oeuf:['#BAE6FD','vagues'],d:5.2,crane:[98,20],
  parts:[limb('orG',[[52,54],[36,30]],27,6,.5),limb('orD',[[146,54],[162,30]],27,6,.5),{n:'bouche',pv:[98,112],w:ell(98,115,18,8,.5)},{n:'coussin',pv:[98,184],w:ell(98,184,48,36,.3)},
   {n:'piedG',pv:[60,222],w:(x,y)=>ell(38,220,26,30,.3)(x,y)},{n:'piedD',pv:[136,222],w:(x,y)=>ell(160,220,26,30,.3)(x,y)},{n:'ventre',pv:[98,234],w:(x,y)=>(1-ss(194,216,y))*ss(130,150,y)},tete([98,146],134,154),{n:'corps',pv:[98,246]}],
  paint:{clos:yeux([[66,91.5,12,14],[131,91.5,12,14]],'#E1995F',5),
   mi:c=>{for(const x of [66,131]){c.save();c.beginPath();c.ellipse(x,91.5,12,14,0,0,TAU);c.clip();c.fillStyle='#E1995F';c.fill(new Path2D(`M${x-20} 70 H${x+20} V89 Q${x} 96 ${x-20} 89Z`));c.restore();ligne(c,`M${x-11} 90.5 Q${x} 95 ${x+11} 90.5`,4.4)}},
   dodo:c=>{for(const x of [66,131]){c.beginPath();c.ellipse(x,91.5,12,14,0,0,TAU);c.fillStyle='#E1995F';c.fill();ligne(c,`M${x-9} 92 Q${x} 101 ${x+9} 92`,5)}},
   oh:c=>{plein(c,'M80 106 H94 V103 H102 V106 H116 V122 H80Z','#FFD7A0');ligne(c,'M98 105 V109',4);c.beginPath();c.ellipse(98,117,7,7.5,0,0,TAU);c.fillStyle=INK;c.fill();c.beginPath();c.ellipse(98,119.5,4,3.6,0,0,TAU);c.fillStyle='#F47C8A';c.fill()}},
  scene(t){ // ses yeux se ferment, sa tête tombe tout doucement, une bulle gonfle à son nez... pop ! il sursaute et serre son coussin
   const P=3.05,s1=kf(t,[.2,0],[.75,.45],[.9,.2],[1.5,1]),som=t<P?s1:0,ronf=t>1.5&&t<P?Math.sin((t-1.5)*TAU/.98-Math.PI/2)*.5+.5:0,peur=during(t,P,3.7,.05),saut=t<P?0:Math.max(0,Math.sin(clamp((t-P)/.34)*Math.PI)),calin=during(t,3.75,5.1,.2);
   const pose={orG:{r:som*-10+peur*16+calin*Math.sin(t*9)*5},orD:{r:som*14-peur*16-calin*Math.sin(t*9)*5},bouche:{sx:1-som*.15},coussin:{sx:1-calin*.1+ronf*.03,sy:1+calin*.05+ronf*.04},
    piedG:{r:peur*-10+calin*Math.sin(t*8)*7},piedD:{r:peur*10-calin*Math.sin(t*8)*7},ventre:{sx:1+ronf*.03-calin*.03,sy:1+ronf*.035},
    tete:{r:som*13-ronf*2+calin*(-7+Math.sin(t*4.5)*4),y:som*9-ronf*3-peur*5+calin*5,x:som*3},corps:{sy:kf(t,[P,1],[P+.06,1.05],[P+.34,1],[P+.42,.94],[P+.6,1])},
    face:t<P?(t>1.3?'dodo':(t>.5&&t<.86)||t>1.12?'mi':''):t<3.72?'oh':calin>.4?'clos':''};
   const R=t>1.55&&t<P?5+ss(1.55,2.9,t)*7+ronf*10:0;
   return{pose,y:-saut*30,avant(c,M){const [x,y]=M(108,103);if(R>0)bulle(c,x+R*.85,y+R*.55,R);
     if(t>=P&&t<P+.4){const k=(t-P)/.4;for(let i=0;i<7;i++)goutte(c,x+22+Math.cos(i*TAU/7)*(22+k*34),y+10+Math.sin(i*TAU/7)*(22+k*34),.6*(1-k),i*TAU/7+1.57)}
     for(let i=0;i<4;i++)trait(c,98,40,-Math.PI*(.2+i*.2),62,80,during(t,P,P+.4,.05),6);if(calin>0)for(let i=0;i<2;i++){const k=clamp((t-3.85-i*.25)/1.1);if(k>0&&k<1)heart(c,i?206:-8,120-k*60,1.4*Math.min(1,k*6)*(1-ss(.75,1,k)),i?.2:-.2)}}}}},

 lulu:{img:'lecture-2-1',nom:'Lulu',oeuf:['#BAE6FD','pois'],d:4.6,large:256,crane:[128,28],
  parts:[limb('orG',[[106,50],[84,32]],24,5,.35),limb('orD',[[150,50],[172,32]],24,5,.35),{n:'tete',pv:[128,90],w:(x,y)=>(1-ss(80,90,y))*(1-ss(38,50,Math.abs(x-128)-(y<58?22:0)))},{n:'corps',pv:[128,166]}],
  libres:{lift:{pv:[128,96]}},pieces:[{n:'t',forme:HLU,chaine:['lift','corps'],paint:{clos:c=>FAM.lulu.paint.clos(c),'':c=>0}}],
  paint:{clos:yeux([[109,63,11,12.5],[147,63,11,12.5]],'#D8C3B8',4.4),
   sansqueue:c=>{c.save();c.clip(new Path2D('M176 127 H211 L212 150 L208 166 L206 178 L166 190 H134 V170.500 L146 165 L180 161 L189 150 L186 138Z'));const I=document.createElement('canvas');I.width=c.canvas.width;I.height=c.canvas.height;I.getContext('2d').drawImage(c.canvas,0,0);c.clearRect(0,0,256,200);c.translate(256,0);c.scale(-1,1);c.drawImage(I,0,0,256,c.canvas.height/c.canvas.width*256);c.restore()},sansqueueclos:c=>{FAM.lulu.paint.sansqueue(c);FAM.lulu.paint.clos(c)},
   nu:c=>{FAM.lulu.paint.sansqueue(c);efface(c,'M50 -9 H206 V57 L168 61 L128 66 L88 61 L50 57 Z','M50 -9 H206 V57 L168 61 L128 66 L88 61 L50 57 Z',2);ligne(c,'M56 57 Q100 58 128 68 Q156 58 200 57',18,'#fff');plein(c,'M64 57 Q104 58 128 69 Q152 58 192 57 L190 100 L142 101 L128 107 L114 101 L66 100Z','#FDEFD3');for(const q of [1,-1]){c.save();if(q<0){c.translate(256,0);c.scale(-1,1)}for(const [x,y,b] of [[63,69,104],[62,77,117],[71,84,113],[67,91,118],[92,98,112]]){let d=`M${x} ${y}`;for(let u=x,i=0;u+7<=b;u+=7,i++)d+=` q3.5 ${i%2?-2.6:3.6} 7 ${.7}`;ligne(c,d,1.9,'#C2A98C')}c.restore()}ligne(c,'M56 57.500 Q100 57 128 69 Q156 57 200 57.500',4.4);ligne(c,'M128 69 V110',3.4)}},
  scene(t){ // elle bondit, plonge derrière son livre, ses oreilles puis ses yeux guettent par-dessus, et hop, elle revient : coucou !
   const S1=.62,S2=2.5,HA=-88,Y=[[.2,0],[.3,3],[S1,HA,out],[.98,42,inn],[1.45,42],[1.62,-13,out],[2.14,-13],[2.32,26],[S2+.02,HA,out],[2.92,0,inn]],y=kf(t,...Y),derr=t>=S1&&t<S2,det=t>.2&&t<2.94,guet=during(t,1.6,2.15,.1),joie=during(t,2.98,4.45,.2),cou=during(t,2.5,3.05,.08),pos=t<2.92?0:Math.exp(-(t-2.92)*8);
   const pose={det,clip:derr?DERRIERE:null,lift:{y,x:guet*Math.sin((t-1.6)*TAU*1.9)*13,sy:kf(t,[.2,1],[.3,.94],[.45,1.07],[S1,1],[.9,1.06],[1.1,1]),r:guet*Math.sin((t-1.6)*TAU*1.9)*4},piece:blink(t,1.84,2.02)?'clos':'',orG:{r:joie*Math.sin(t*14)*9-pos*10},orD:{r:-joie*Math.sin(t*14)*9+pos*10},tete:{r:joie*Math.sin(t*7)*6,y:joie*-2+pos*5},corps:{sy:1-pos*.04-(t>.94?Math.exp(-(t-.94)*9)*.03:0)},face:det?'nu':joie>.5?'sansqueueclos':'sansqueue'};
   // son petit corps, quand elle est en l'air devant le livre : il sort des pages et y rentre avec elle
   const corps=c=>{const h=Math.min(46,-y);if(h<2)return;c.save();if(derr)c.clip(DERRIERE);else{c.beginPath();c.rect(60,-200,136,299);c.clip()}const p=new Path2D(),X=128+pose.lift.x,Y=92+y;p.moveTo(X-20,Y);p.bezierCurveTo(X-32,Y+h*.55,X-26,Y+h+8,X,Y+h+8);p.bezierCurveTo(X+26,Y+h+8,X+32,Y+h*.55,X+20,Y);p.closePath();c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=17;c.stroke(p);contour(c,p,'#B7A9A3',4);const v=new Path2D();v.ellipse(X,Y+h*.62,13,Math.max(1,h*.4),0,0,TAU);c.fillStyle='#EADAD0';c.fill(v);if(h>30)for(const q of [-1,1]){const f=new Path2D();f.ellipse(X+q*12,Y+h+8,9,5.5,q*.2,0,TAU);contour(c,f,'#F4A6A6',3.6)}c.restore();if(!derr&&Y+h+8>99&&h>5)ligne(c,`M${X-31} 99 H${X+31}`,4)};
   // sa queue : elle rentre sous la page quand elle bondit, suit son corps en l'air, dépasse derrière le livre avec elle, et ressort à l'atterrissage
   const vy=x=>kf(x,...Y),vit=clamp((vy(t)-vy(t-.07))/.07/420,-1,1),der=during(t,1.0,2.36,.14),lon=clamp((-y-8)/34),dx=pose.lift.x;
   const queue=c=>{const f=t<1?1-inn(clamp((t-.2)/.2)):out(clamp((t-2.9)/.3)),peint=(P,a,b,blanc)=>{const W=tube(c,P,a,b,'#FBB4B2','#EE9A9C');c.lineJoin=c.lineCap='round';if(blanc)blanc(W);c.strokeStyle=INK;c.lineWidth=4.8;c.stroke(W.p);W.plein()};
     if(f>.04){const L=tube(c,QLU,5,1,'#fff').L,o=(t>2.9?wob(t,2.98,3.2,5)*6:0)+Math.sin(t*(joie?11:5))*(joie?6:3)*env(t,4.6),V=L.slice(0,Math.max(3,Math.ceil(f*26)+1)).map(([a,b],i)=>[a+o*i/26,b]);c.save();c.clip(SOUS_PAGE);peint(V,mix(1.6,4.3,f),.7,W=>{c.save();c.beginPath();c.rect(100,165.500,130,60);c.clip();c.strokeStyle='#fff';c.lineWidth=23;c.stroke(W.p);c.restore()});c.restore()}
     if(!det||t<.3||t>2.92)return;
     const k=Math.max(lon,der);if(k<.12)return;const w=Math.sin((t-1.55)*TAU*2.6)*during(t,1.55,2.3,.1),A=[[128+dx+13,Math.min(92+y+Math.min(46,-y)-1,98)]];let an=.15;for(let i=0;i<6;i++){A.push([A[i][0]+Math.cos(an)*13*k,A[i][1]+Math.sin(an)*13*k]);an-=.24+vit*.3}
     const D=[[142,92],[166,99],[186,94],[198,77],[200+w*2,57],[196+w*6,38],[201+w*11,21]].map(([a,b])=>[a,b+y+13]),V=A.map((p,i)=>[mix(p[0],D[i][0],der),mix(p[1],D[i][1],der)]);
     c.save();if(derr)c.clip(DERRIERE);else{c.beginPath();c.rect(40,-240,260,339);c.clip()}peint(V,4.3,.9,W=>{c.strokeStyle='#fff';c.lineWidth=20;c.stroke(W.p)});c.restore()};
   pose.entre=c=>{queue(c);corps(c)};return{pose,avant(c){for(let i=0;i<5;i++)trait(c,128,-10,-Math.PI*(.1+i*.2),84+cou*10,104+cou*14,cou,6);
     if(joie>0){heart(c,12,34-(t-3)*14,joie*1.35,-.2);star(c,236,30,joie*(1.2+Math.sin(t*8)*.15),'#FDE047',t)}}}}},

 frisou:{img:'histoire-0-1',nom:'Frisou',oeuf:['#FCD9B0','taches'],d:4.8,crane:[108,18],
  parts:[{n:'orG',pv:[46,86],w:(x,y)=>(1-ss(34,48,x))*(1-ss(104,116,y))},{n:'orD',pv:[172,86],w:(x,y)=>ss(170,184,x)*(1-ss(104,116,y))},{n:'touffe',pv:[108,42],w:(x,y)=>(1-ss(22,44,y))*ss(52,62,x)*(1-ss(156,166,x))},
   {n:'brasG',pv:[58,166],w:(x,y)=>ell(68,182,20,16,.4)(x,y)},{n:'brasD',pv:[152,166],w:(x,y)=>ell(140,182,20,16,.4)(x,y)},tete([106,152],146,172),{n:'corps',pv:[108,246]}],
  paint:{clos:yeux([[72.5,93.5,16.5,17.5],[139,94,16.5,17.5]],'#D7814B',5),
   nu:c=>{const p=new Path2D(TROMPE);c.save();c.lineWidth=5;c.strokeStyle='#D8824C';c.fillStyle='#D8824C';c.fill(p);c.stroke(p);c.restore();plein(c,'M56 148 Q100 166 148 148 L146 166 Q100 182 58 166Z','#B9633A');ligne(c,'M56 147 Q78 158 102 158 Q128 158 150 147',4.6,'#4A1D24');
     for(const q of [1,-1]){c.save();if(q<0){c.translate(204,0);c.scale(-1,1)}plein(c,'M63 121 Q66 138 80 137 Q90 135 88 124 Q86 119 82 121 Q74 128 70 121 Q65 116 63 121Z','#FFF3DC');ligne(c,'M63 121 Q66 138 80 137 Q90 135 88 124 Q86 119 82 121 Q74 128 70 121 Q65 116 63 121Z',4.4,'#4A1D24');c.restore()}
     plein(c,'M88 140 Q102 134 116 140 Q115 155 102 155 Q89 155 88 140Z','#4A1D24');plein(c,'M93 149 Q102 143 111 149 Q108 154 102 154 Q96 154 93 149Z','#F47C8A')},
   nuclos:c=>{FAM.frisou.paint.nu(c);FAM.frisou.paint.clos(c)}},
  scene(t,X={}){ // il plonge la trompe dans une flaque, la lève bien haut, s'arrose en jet d'eau, et secoue tous ses poils
   const L=kf(t,[.1,0],[.5,1],[1.15,1],[1.5,2,out],[2.75,2],[3.05,3],[4.35,3],[4.7,0]),asp=during(t,.5,1.15,.08),jet=during(t,1.55,2.65,.12),sec=during(t,3.0,3.75,.1),joie=during(t,3.75,4.6,.15),fini=t>4.68||t<.08;
   // quatre formes de la trompe, en points : repos, dans la flaque, levée, enroulée de joie
   const O=X.o||[101,104],F=X.F||[[[101,104],[104,128],[100,150],[82,155],[70,150]],[[101,104],[96,130],[74,150],[34,170],[2,214]],[[101,104],[86,136],[46,140],[18,108],[22,58]],[[101,104],[100,132],[78,146],[52,138],[50,116]]],i=Math.min(2,Math.floor(L)),q=L-i,A=t>4.35?F[0]:F[i],B=t>4.35?F[3]:F[i+1],k=t>4.35?L/3:q;
   const T=A.map((p,j)=>[mix(p[0],B[j][0],k)+(asp+jet)*Math.sin(t*22-j)*j*.7+joie*Math.sin(t*9)*j*1.4,mix(p[1],B[j][1],k)+sec*Math.sin(t*40-j)*j*.9]);
   const pose={orG:{r:asp*4+jet*Math.sin(t*9)*10-jet*8+sec*Math.sin(t*38)*13+joie*Math.sin(t*10)*8,sx:1+jet*.04},orD:{r:-asp*4-jet*Math.sin(t*9)*10+jet*8-sec*Math.sin(t*38)*13-joie*Math.sin(t*10)*8,sx:1+jet*.04},touffe:{r:sec*Math.sin(t*40)*9+jet*Math.sin(t*12)*3,sy:1-jet*.12+sec*.16},
    brasG:{r:jet*-8+joie*Math.sin(t*10)*8},brasD:{r:jet*8-joie*Math.sin(t*10)*8},tete:{r:kf(t,[.1,0],[.5,-7],[1.15,-7],[1.5,7],[2.75,6],[3,0])+sec*Math.sin(t*38)*7+joie*Math.sin(t*9)*4,y:asp*4-jet*4},
    corps:{sx:1+asp*.03*Math.sin(t*16)+sec*Math.sin(t*38+1)*.02,sy:kf(t,[1.15,1],[1.38,.95],[1.55,1.03],[2.7,1])},face:fini?'':(jet>.4||sec>.4||joie>.5)?'nuclos':'nu'};
   return{pose,avant(c,M){if(fini)return;const N=T.map(([x,y],j)=>j<2?M(x,y):[x+(M(...O)[0]-O[0])*(1-j*.12),y+(M(...O)[1]-O[1])*(1-j*.12)]),W=tube(c,N,X.a||19,X.b||10,X.col||'#D9844E',X.ombre||'#C06E3C');
     W.plein();c.lineWidth=5;c.lineCap=c.lineJoin='round';c.strokeStyle='#4A1D24';for(const g of [W.G,W.D]){c.beginPath();g.slice(4).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()}
     const [ex,ey]=N[4],[px,py]=N[3],a=Math.atan2(ey-py,ex-px);inAt(c,ex,ey,1,a,c=>{c.beginPath();c.ellipse(1,0,6.5,11.5,0,0,TAU);c.fillStyle='#E59A66';c.fill();c.lineWidth=4.6;c.strokeStyle='#4A1D24';c.stroke();c.beginPath();c.ellipse(1.5,0,2.4,5,0,0,TAU);c.fillStyle='#4A1D24';c.fill()});
     for(const j of [9,12,15]){const [x1,y1]=W.G[j],[x2,y2]=W.D[j];c.beginPath();c.moveTo(mix(x1,x2,.3),mix(y1,y2,.3));c.lineTo(mix(x1,x2,.7),mix(y1,y2,.7));c.lineWidth=2.6;c.strokeStyle='#B3622F';c.stroke()}
     if(jet>0)for(let i=0;i<20;i++){const s=1.52+i*.055,k=(t-s)/.78;if(k>0&&k<1){const vx=34+i%5*42;goutte(c,ex+k*vx,ey-14-k*150+k*k*(215+i%3*30),(1.05-i%3*.16)*Math.min(1,k*8),Math.atan2(-150+k*430,vx)-Math.PI/2)}}
     if(sec>0)for(let i=0;i<12;i++){const k=((t-3)*1.7+i*.083)%1,a=-Math.PI*(.02+i*.087);goutte(c,108+Math.cos(a)*(84+k*62),96+Math.sin(a)*(76+k*52)+k*k*50,.75*sec*(1-k*.6),a+Math.PI/2)}},
    sous(c){const f=kf(t,[.02,0],[.25,1],[1.1,.7],[2.9,.7],[3.3,0]);if(f>0)inAt(c,112,404,f,0,c=>{const p=new Path2D('M-52 0 C-52 -14 -20 -15 -4 -12 C24 -18 52 -10 50 2 C48 14 18 13 2 12 C-22 17 -52 14 -52 0Z');contour(c,p,'#7DD3FC',4);c.strokeStyle='#fff';c.lineWidth=3.4;c.beginPath();c.moveTo(-34,-3);c.quadraticCurveTo(-24,-9,-10,-7);c.stroke();if(asp>0){c.strokeStyle='#0EA5E9';c.lineWidth=3;c.beginPath();c.ellipse(-2,0,((t*2)%1)*26,((t*2)%1)*7,0,0,TAU);c.stroke()}})}}}},

 romu:{img:'histoire-1-1',nom:'Romu',oeuf:['#FCD9B0','vagues'],d:5,crane:[84,36],
  parts:[limb('orG',[[46,72],[34,16]],23,7,.45),limb('orD',[[122,74],[140,20]],23,7,.45),{n:'bouche',pv:[74,124],w:(x,y)=>ell(74,130,16,10,.4)(x,y)*ss(122,127,y)},masque(limb('queue',[[152,164],[172,162],[174,140],[166,118]],20,8,.3,.6),(x,y)=>ss(146,156,x)),
   {n:'patte',pv:[60,186],w:(x,y)=>ell(36,206,28,24,.25)(x,y)*(1-ss(54,68,x))},{n:'foulard',pv:[72,164],w:(x,y)=>ell(72,180,24,16,.4)(x,y)*ss(164,174,y)},tete([84,150],142,160,x=>ss(140,168,x)*50),{n:'corps',pv:[104,246]}],
  paint:{clos:yeux([[50,97,15.5,18],[106,99,16.5,18]],'#F6E5CD',5),
   hou:c=>{FAM.romu.paint.clos(c);plein(c,'M55 116 Q56 112 60 116 Q72 118 86 117 Q94 114 96 120 L92 134 Q82 143 73 143 Q60 142 54 128Z','#F9E7CF');ligne(c,'M73 117 V121',4);c.beginPath();c.ellipse(74,130,9,9.5,0,0,TAU);c.fillStyle=INK;c.fill();c.beginPath();c.ellipse(74,134,5,4,0,0,TAU);c.fillStyle='#F47C8A';c.fill()}},
  scene(t){ // la lune se lève, il pointe le museau et hurle ; un hurlement lui répond au loin, ses oreilles se dressent, il répond, tout heureux
   const H=during(t,.75,1.95,.12),R=2.35,rep=during(t,R,3.15,.1),H2=during(t,3.35,3.85,.08),h=Math.max(H,H2*.8),joie=during(t,3.95,4.9,.15);
   const pose={orG:{r:h*-24+rep*13+joie*Math.sin(t*10)*7},orD:{r:h*13+rep*9+wob(t,R+.05,7,6)*-14-joie*Math.sin(t*10)*7},bouche:{sy:1+h*(.12+Math.sin(t*30)*.05)},queue:{r:Math.sin(t*6)*5*env(t,5)+h*-8+rep*-14+joie*Math.sin(t*17)*17},patte:{r:h*10+joie*Math.sin(t*12)*9},foulard:{r:h*7+Math.sin(t*7)*3*env(t,5)},
    tete:{r:kf(t,[.4,0],[.66,-6],[.84,17],[1.9,17],[2.1,0],[R,0],[R+.15,11],[3.1,10],[3.24,-4],[3.42,14],[3.8,14],[4,0])+h*Math.sin(t*26)*.7+joie*Math.sin(t*9)*5,y:-h*5-rep*4,x:rep*4},
    corps:{sy:kf(t,[.45,1],[.66,.95],[.84,1.04],[1.9,1.03],[2.1,1]),sx:kf(t,[.45,1],[.66,1.03],[.84,.98],[1.9,.98],[2.1,1])},face:h>.4?'hou':joie>.4?'clos':''};
   return{pose,avant(c,M){const [x,y]=M(66,128);for(const s of [.8,1.2,1.6])onde(c,x-46,y-38,-Math.PI*.8,(t-s)/.6,.95,2);onde(c,x-46,y-38,-Math.PI*.8,(t-3.38)/.55,.8,3);
     for(const s of [R-.12,R+.3])onde(c,318,50,Math.PI*.93,(t-s)/.62,.62);const [u,v]=M(142,14);for(let i=0;i<2;i++)trait(c,u,v,-Math.PI*(.18+i*.18),16,30,during(t,R,R+.45,.06),5);if(joie>0)heart(c,196,60-(t-4)*26,joie*1.35,.2)},
    sous(c){const k=kf(t,[.05,0],[.55,1],[4.2,1],[4.7,0]);if(k>0){lune(c,92,mix(210,108,k),1.18,Math.min(1,k*1.5));for(let i=0;i<4;i++)star(c,[160,40,236,30][i],[60,60,84,190][i],k*(.62+.2*Math.sin(t*6+i*2)),'#fff',i)}}}}},

 galop:{img:'histoire-2-1',nom:'Galop',oeuf:['#FCD9B0','pois'],d:5,large:246,crane:[78,22],
  parts:[limb('orG',[[38,48],[32,20]],13,5,.35),limb('orD',[[124,56],[130,22]],18,6,.35),{n:'meche',pv:[94,42],w:(x,y)=>(1-ss(60,72,y+Math.max(0,x-70)*.1))*(1-ss(96,112,x))*ss(28,40,y+Math.max(0,x-40))},{n:'criniere',pv:[138,72],w:(x,y)=>ss(133,142,x)*ss(66,96,y)*(1-ss(128,140,y))*(1-ss(158,170,x))},
   limb('queue',[[182,146],[204,142],[212,170],[222,186]],24,8,.3,.6),{n:'pA',pv:[56,188],w:(x,y)=>ell(46,210,24,26,.3)(x,y)*(1-ss(62,74,x))},{n:'pB',pv:[98,204],w:(x,y)=>ell(98,228,20,22,.3)(x,y)*ss(200,214,y)},{n:'pC',pv:[142,206],w:(x,y)=>ell(136,224,17,18,.3)(x,y)*ss(206,216,y)*(1-ss(150,158,x))},{n:'pD',pv:[172,196],w:(x,y)=>ell(176,226,20,24,.3)(x,y)*ss(198,212,y)},
   {n:'tapis',pv:[146,134],w:(x,y)=>ell(147,158,26,24,.3)(x,y)*ss(140,156,y)},{n:'tete',pv:[104,148],w:(x,y)=>(1-ss(136,160,y+Math.max(0,x-118)*.7))},{n:'corps',pv:[124,240]}],
  paint:{clos:yeux([[34.5,98,11.5,13.5],[95,102,12.5,14.5]],'#D4854E',5)},
  scene(t){ // il gratte le sol, trotte sur place, se cabre en agitant les sabots, et retombe, fier
   const gr=during(t,.15,1.15,.1),G=Math.sin((t-.15)*TAU*2.6)*gr,tr=during(t,1.25,2.55,.12),T=Math.sin((t-1.25)*TAU*3.1)*tr,cab=kf(t,[2.6,0],[2.75,-.12],[3.0,1,out],[3.6,.94],[3.85,0,inn]),pat=during(t,2.85,3.75,.1),pos=t<3.85?0:Math.exp(-(t-3.85)*7),joie=during(t,4.05,4.9,.15),b=Math.abs(T);
   const pose={orG:{r:gr*-8+cab*-14+joie*Math.sin(t*10)*7},orD:{r:gr*8+cab*16-joie*Math.sin(t*10)*7},meche:{r:T*4+cab*9+pos*-7+joie*Math.sin(t*9)*3},criniere:{r:-T*7-cab*13+pos*9+joie*Math.sin(t*9-1)*7},queue:{r:Math.sin(t*5)*6*env(t,5)+T*9-cab*-7+pos*-8+joie*Math.sin(t*12)*12},
    pA:{r:G*15+T*20+pat*Math.sin(t*24)*20,y:-Math.max(0,G)*5},pB:{r:-T*17+pat*(12-Math.sin(t*24)*20)},pC:{r:T*13},pD:{r:-T*12},tapis:{r:T*2.5,y:b*-2},
    tete:{r:gr*(-4+G*2)+T*3+cab*-6+pos*-5+joie*Math.sin(t*9)*5,y:gr*4-b*2+pos*5},corps:{sy:1+pos*-.06+kf(t,[2.6,0],[2.75,-.06],[2.95,.03],[3.6,0]),sx:1+pos*.04}};pose.face=(cab>.4&&t<3.7)||joie>.5?'clos':blink(t,1.18)?'clos':'';
   const A=cab*24*Math.PI/180;return{pose,r:cab*24,x:52*(1-Math.cos(A))+cab*8,y:-b*15-52*Math.sin(A)*-1*0+cab*-2+52*Math.sin(A)*-1+cab*20,avant(c){},
    dessus(c){for(const s of [.35,.73,1.12])poussiere(c,116,412,(t-s)/.4,.8);for(const s of [1.45,1.77,2.09,2.41])poussiere(c,210,414,(t-s)/.32,.95);poussiere(c,170,412,(t-3.84)/.6,1.8);
     for(let i=0;i<4;i++)trait(c,206,262,Math.PI*(1.02+i*.12),134,154,during(t,2.95,3.5,.08),6);if(joie>0)for(let i=0;i<3;i++)star(c,[70,250,372][i],[150,118,200][i],joie*(1.2+Math.sin(t*9+i*2)*.2),'#FDE047',t+i)}}}}
});
const QLU=[[193,131],[198,141],[199,149],[196,157],[188,163.500],[177,167],[165,168.500],[156,171.500],[150,175.500],[147,179]];
const SOUS_PAGE=new Path2D('M100 150 Q150 131 192 131.500 L240 130 V230 H100Z');
const DERRIERE=new Path2D('M-60 -260 H320 V55 H200 Q156 55 128 66.500 Q100 55 56 55 H-60Z');
Object.assign(SON,{
 nounours:[[.35,'pet/lecture-1/pet-inhale',1,1],[1.6,'neuf/ronfle',.7,1],[2.45,'neuf/ronfle',.7,1.06],[3.05,'fx/bpop',1.2,1],[3.08,'neuf/hoquet',.7,.85],[3.42,'pet/geo-2/pet-step',.6,.8],[3.85,'pet/lecture-1/pet-chime',.8,1]],
 lulu:[[.28,'pet/lecture-1/pet-hop',.8,1.35],[.84,'fx/swoosh',.6,1.4],[.98,'pet/lecture-2/pet-hide',.7,1.2],[1.6,'pet/lecture-2/pet-step',.45,1.4],[1.86,'pet/lecture-2/pet-step',.45,1.5],[2.08,'pet/lecture-2/pet-step',.45,1.4],[2.32,'pet/lecture-2/pet-spring',1.2,1],[2.5,'neuf/couic',.9,1],[2.92,'pet/geo-0/pet-thud',.4,1.9],[3.05,'pet/lecture-2/pet-twinkle',.6,1]],
 frisou:[[.3,'fx/droplet',.6,.8],[.52,'neuf/gonfle',.35,1.5],[.8,'fx/bubble',.6,.8],[1.0,'fx/bubble',.6,.9],[1.5,'pet/histoire-0/pet-hoot',1.2,1],[1.62,'fx/splash',.8,1.1],[2.1,'fx/splash',.6,1.3],[3.0,'pet/geo-2/pet-shake',1,1],[3.8,'pet/histoire-0/pet-twinkle',.7,1]],
 romu:[[.78,'pet/histoire-1/pet-cry',1.25,1],[2.28,'pet/histoire-1/pet-cry',.32,.86],[2.42,'swish',.5,1],[3.36,'pet/histoire-1/pet-cry',.9,1.35],[4.0,'pet/histoire-1/pet-hop',.7,1.1]],
 galop:[[.25,'pet/lecture-2/pet-step',.7,.7],[.64,'pet/lecture-2/pet-step',.7,.75],[1.02,'pet/lecture-2/pet-step',.7,.7],...[0,1,2,3,4,5,6,7].map(i=>[1.33+i*.16,'pet/histoire-2/pet-step',.9,i%2?1.15:.95]),[2.75,'pet/histoire-2/pet-spring',1.2,1],[3.85,'pet/histoire-2/pet-step',1.3,.7],[3.87,'pet/science-2/pet-thud',.6,1],[4.1,'pet/histoire-2/pet-chime',.7,1]]
});

// ---------- Les vingt-quatre devenus grands ----------
/* Les vingt-quatre familiers devenus grands : la même mise en scène que le petit, posée sur le dessin du grand.
   A = [échelle, dx, dy] : où tombe un point du dessin du petit sur celui du grand (repère : la tête) ; miroir : la scène se joue de l'autre côté.
   A2 et coupe : sous cette hauteur, un second repère, calé sur le sol. pts : points précis (bouche, bout d'antenne...). pose(p,t,o) : ce qui change dans les gestes. */
const TAILLES={"zero":[200,256,188,256],"bzz":[217,256,256,236],"lulu":[256,191,204,256],"lumi":[230,256,256,243],"echo":[217,256,208,256],"coco":[178,256,246,256],"bip":[256,199,256,186],"virgule":[162,256,256,230],"picot":[256,242,205,256],"encrette":[256,246,224,256],"filou":[229,256,222,256],"carapace":[256,211,256,224],"pingo":[216,256,221,256],"pixel":[256,229,209,256],"comete":[172,256,139,256],"pompon":[198,256,256,214],"nounours":[198,256,215,256],"frisou":[218,256,201,256],"romu":[199,256,201,256],"galop":[246,256,203,256],"croc":[195,256,202,256],"corail":[256,250,256,243],"noisette":[212,256,180,256],"plume":[256,213,256,231]};
const grand=(cle,G)=>{const P=FAM[cle],[w1,h1,w2]=TAILLES[cle],pts=G.pts||{};
 const rep=([k,dx,dy],f,zone)=>f&&((c,M,Q,m)=>{const kx=G.miroir?-k:k;c.save();if(zone){c.beginPath();c.rect(-400,zone[0],1100,zone[1]-zone[0]);c.clip()}c.translate(dx,dy);c.scale(kx,k);
  f(c,(x,y)=>{const [X,Y]=pts[x+','+y]||[kx*x+dx,k*y+dy],[u,v]=M(X,Y);return[(u-dx)/kx,(v-dy)/k]},Q,m);c.restore()});
 const toile=(f,B)=>f&&(c=>{const k=G.A[0],kx=G.miroir?-k:k,[a,x,y]=B||[k,kx*(w1/2-220)+G.A[1]-w2/2+220,SOL*(1-k)];c.save();c.translate(x,y);c.scale(B?a:kx,a);f(c);c.restore()});
 FAM[cle+'2']={nom:P.nom,oeuf:P.oeuf,d:P.d,vol:P.vol,petit:cle,...G,scene(t){const o=(G.scene||P.scene)(t);if(G.scene)return o;
  const av=o.avant;o.avant=G.coupe?((c,M,Q,m)=>{rep(G.A,av,[-600,G.coupe])(c,M,Q,m);rep(G.A2,av,[G.coupe,900])(c,M,Q,m)}):rep(G.A,av);o.arriere=rep(G.A,o.arriere);o.sous=toile(o.sous,G.S);o.dessus=toile(o.dessus,G.B);
  if(G.pose)G.pose(o.pose,t,o);return o}}};
const entre=(a,b,f=8)=>x=>ss(a,a+f,x)*(1-ss(b-f,b,x));
grand('zero',{img:'maths-1-2',A:[.95,187,12],miroir:1,crane:[78,58],
 souples:[{n:'queue',w:{queue:(x,y)=>1-ss(196,216,y)*.7},forme:'M138 135 L141 122 L141 108 L148 96 L190 96 L190 206 L176 214 L171 217 L157 217 L153 212 L149 205 L147 199 L143 192 L136 180 L131 168 L129 156 L130 144Z',
  fond:c=>{ligne(c,'M159 200 L156 214 L144 226',17);ligne(c,'M159 200 L156 214 L144 226',12,'#40354F')},bord:c=>ligne(c,'M132 104 Q128 124 112 138 L113 146 L126 168 L140 188 L149 205 L157 217 L166 226',21,'#fff')}],
 parts:[{n:'queue',pv:[155,208],w:()=>0,s:(x,y)=>mix(1.05,.8,ss(200,120,y))},{n:'tete',pv:[78,138],w:(x,y)=>(1-ss(128,142,y))*(1-ss(130,136,x)*ss(100,106,y))},{n:'corps',pv:[92,246]}],
 paint:{clos:yeux([[53,99.5,11.5,12.5],[98,101.5,11.5,12.5]],'#423651',4.2,'#FDE047')},
 // assis, il n'a pas de patte levée : c'est sa queue étoilée qui frappe la pelote
 pose(p,t){p.tete.r*=-1;p.tete.x*=-1;p.queue={r:p.queue.r*.4+kf(t,[.4,0],[1.2,-12],[1.3,-18],[1.38,54,lin],[1.65,22],[2.2,6],[2.33,-8],[2.42,26,lin],[2.7,10],[3,22],[3.25,40],[4.2,40],[4.7,0])}}});
grand('bzz',{img:'science-1-2',A:[.93,33,0],crane:[120,40],
 parts:[limb('antG',[[104,50],[98,30],[78,18]],14,6,.3,.4),limb('antD',[[138,50],[146,30],[164,18]],14,6,.3,.4),{n:'bouche',pv:[113,105],w:(x,y)=>ell(113,113,14,10,.4)(x,y)*ss(104,109,y)},
  masque(limb('brasG',[[86,142],[66,134],[50,124]],12,5,.3),(x)=>1-ss(80,88,x)),masque(limb('brasD',[[150,140],[172,132],[192,118]],12,5,.3),(x)=>ss(150,158,x)),
  {n:'aileG',pv:[82,130],w:(x,y)=>(1-ss(60,72,x))*(1-ss(154,162,y))},{n:'aileD',pv:[158,130],w:(x,y)=>ss(174,186,x)*(1-ss(154,162,y))},
  {n:'piedG',pv:[112,198],w:(x,y)=>ell(122,214,14,18,.4)(x,y)*ss(200,208,y)},{n:'piedD',pv:[150,192],w:(x,y)=>ell(160,210,16,20,.4)(x,y)*ss(196,206,y)},
  {n:'tete',pv:[118,134],w:(x,y)=>(1-ss(128,142,y))*entre(58,186)(x)},{n:'corps',pv:[128,176]}],
 paint:{clos:yeux([[89.5,88,12.5,14],[141,90,13.5,14.5]],'#FDCE1F',4.6)},
 pose(p,t){const a=p.aile;p.aileG={r:-a.r*1.7,sx:a.sx};p.aileD={r:a.r*1.7,sx:a.sx}}});
grand('lumi',{img:'maths-2-2',A:[.85,30,11],crane:[108,56],pts:{'60,27':[60,28],'166,27':[146,25],'115,150':[166,168],'115,196':[166,176]},
 parts:[limb('antG',[[94,58],[86,38],[62,28]],15,6,.3,.4),limb('antD',[[113,58],[120,38],[146,24]],15,6,.3,.4),{n:'bouche',pv:[102,94],w:ell(102,96,11,6,.5)},
  limb('brasG',[[98,128],[88,148],[58,162]],10,5,.3),limb('brasD',[[128,122],[132,146],[112,172]],9,5,.3),limb('piedG',[[126,172],[128,192],[150,222]],9,5,.3),limb('piedD',[[146,164],[152,190],[181,226]],9,5,.35),
  {n:'aileG',pv:[92,112],w:(x,y)=>(1-ss(72,86,x))*ss(42,46,y+(x<44?20:0))*(1-ss(140,148,y))},{n:'aileD',pv:[134,112],w:(x,y)=>ss(136,150,x)*(1-ss(134,142,y))*(x<164?ss(42,48,y):1)},
  {n:'ventre',pv:[138,146],w:(x,y)=>ss(134,156,x)*ss(134,142,y)},{n:'tete',pv:[106,108],w:(x,y)=>(1-ss(100,114,y))*(y<43?entre(42,164)(x):entre(74,140)(x))},{n:'corps',pv:[128,150]}],
 paint:{clos:yeux([[88,84,6.8,8.5],[115.5,84,6.8,8.5]],'#6E5490',3.6)},
 pose(p,t){const s=p.corps.sx;p.ventre={sx:1+(s-1)*1.6,sy:1+(s-1)*2,r:p.tete.r*.8};p.aileG.r*=1.3;p.aileD.r*=1.3;p.corps.sx=1}});
grand('echo',{img:'dictee-0-2',A:[.72,19,6],crane:[90,24],
 souples:[{n:'queue',w:{queue:(x,y)=>1-ss(172,196,y)*.7},forme:'M163 126 L165 112 L166 96 L176 88 L210 88 L210 186 L202 192 L193 192 L190.5 188.5 L185 181 L178.5 173.5 L174 168 L172 158 L165 140Z',
  fond:c=>{ligne(c,'M185 170 L186 184 L176 200',19);ligne(c,'M185 170 L186 184 L176 200',13,'#EE8A35')},bord:c=>ligne(c,'M166 88 Q160 104 142 118 L139 126 L150 139 L166 160 L178 173 L192 191 L199 206',21,'#fff')}],
 parts:[limb('orG',[[56,44],[42,14]],16,6,.45),limb('orD',[[136,44],[149,14]],16,6,.45),{n:'bouche',pv:[88,97],w:ell(88,102,14,8,.5)},{n:'queue',pv:[186,186],w:()=>0,s:(x,y)=>mix(1.1,.5,ss(110,186,y))},
  {n:'tete',pv:[90,126],w:(x,y)=>(1-ss(112,130,y))*(1-ss(160,166,x)*ss(92,98,y))},{n:'corps',pv:[96,246]}],
 paint:{clos:yeux([[66,80.5,12.5,13],[114.5,81,13,13]],'#F69A49',4.4),miaou:c=>{c.save();c.translate(16,7);c.scale(.72,.72);FAM.echo.paint.miaou(c);c.restore()},miaouclos:c=>{FAM.echo2.paint.clos(c);FAM.echo2.paint.miaou(c)}},
 pose(p){p.orG.r*=.7;p.orD.r*=.7;p.queue.r*=p.queue.r<0?.35:.8}});
grand('coco',{img:'dictee-1-2',A:[.78,72,9],crane:[140,36],
 souples:[{n:'ailD',w:{ailD:1},forme:'M183 112 L190 110 L194 102 L196 92 H250 V230 H214 L192 206 L190 188 L178 189 L174.5 183 L180 173 L185 162 L187.5 148 L187 134 L185 124 L181 117Z',
  fond:c=>{ligne(c,'M190 122 L170 128',14,'#3DB858')},bord:c=>ligne(c,'M196 88 Q190 104 180 110 L184 120 L187 140 L186 160 L178 180 L168 190 L164 206',21,'#fff')}],
 parts:[{n:'bec',pv:[158,90],w:(x,y)=>ell(166,99,12,10,.35)(x,y)*ss(89,96,y+(x-160)*.1)},{n:'huppe',pv:[136,50],w:(x,y)=>ss(0,20,(138-x)*.75+(48-y)*.6)*(1-ss(56,64,y))},
  masque(limb('ailG',[[126,124],[106,160],[74,202]],28,7,.35),(x,y)=>(1-ss(134,143,x))*ss(110,118,y)*(1-ss(202,208,y))),{n:'ailD',pv:[186,122],w:()=>0},
  masque(limb('queue',[[108,204],[70,222],[20,238]],22,7,.25),(x,y)=>ss(198,206,y)),{n:'piedG',pv:[124,212],w:ell(126,230,24,14,.35)},{n:'piedD',pv:[156,208],w:(x,y)=>ell(170,222,20,13,.35)(x,y)*ss(146,152,x)},
  {n:'tete',pv:[150,120],w:(x,y)=>(1-ss(106,128,y))*(1-ss(192,198,x))},{n:'corps',pv:[146,240]}],
 paint:{clos:yeux([[144.5,75.5,9.5,10.5]],'#EA474D',4)},
 pose(p){p.ailG.r*=.45;p.ailD={r:-Math.abs(p.ailD.r)*1.5-p.ailD.r*.3}}});
grand('bip',{img:'dictee-2-2',A:[.8,22,6],B:[1,0,0],crane:[132,48],
 souples:[{n:'aileG',w:{aileG:1},forme:'M-2 -2 H96 V40 L90 52 L90 66 L96 80 L104 91 L102 95 L100.5 99 L103 102 L98.5 105 L94 112 L91 120 L90 127 L84 131 L81 134 L74 126 L66 120 L40 124 L-2 110Z',
   fond:c=>plein(c,'M100 96 L112 110 L104 132 L88 130 L94 112Z','#7E57A4'),bord:c=>ligne(c,'M99 60 L103 88 L101 99 L93 112 L90 128 L82 134 L78 148',19,'#fff')},
  {n:'aileD',w:{aileD:1},forme:'M148 103 L160 102 L166 97 L172 86 L184 66 L262 60 V172 H160 L150 154 L136 152 L128 149 L127 146 L130 140 L134 132 L138 124 L142 119 L146 114 L148.5 108 L146.5 105Z',
   fond:c=>plein(c,'M146 104 L130 110 L122 134 L128 146 L140 130Z','#7E57A4'),bord:c=>ligne(c,'M165 76 Q162 96 147 104 L147 112 L138 124 L127 146 L126 160',19,'#fff')}],
 parts:[limb('orG',[[116,62],[110,24]],17,5,.35),limb('orD',[[154,66],[172,38]],17,6,.35),{n:'bouche',pv:[130,84],w:(x,y)=>ell(130,90,12,8,.4)(x,y)*ss(82,87,y)},
  {n:'aileG',pv:[98,108],w:()=>0},{n:'aileD',pv:[140,116],w:()=>0},
  {n:'piedG',pv:[84,146],w:ell(75,157,12,11,.4)},{n:'piedD',pv:[112,156],w:ell(112,167,11,11,.4)},{n:'tete',pv:[130,106],w:(x,y)=>(1-ss(94,110,y))*(y<76?entre(92,186)(x):entre(94,170)(x))},{n:'corps',pv:[112,130]}],
 paint:{clos:yeux([[120.5,75.5,6.8,8.5],[147,80.5,6.8,8.5]],'#8967AF',3.6)},
 // ses grandes ailes se replient le long du corps, puis s'ouvrent d'un coup
 pose(p,t,o){const f=kf(t,[1.05,0],[1.45,1],[2.2,1],[2.28,0,out]),bouh=during(t,2.25,2.95,.06);p.det=false;const b=p.aileG?p.aileG.r:0;p.aileG={r:b*.8-f*46,sx:1-f*.62,sy:1-f*.12};p.aileD={r:-b*.8+f*38,sx:1-f*.62,sy:1-f*.12};if(bouh>0){p.aileG.r+=bouh*10;p.aileD.r-=bouh*10}p.face=p.face==='nuclos'||p.face==='clos'?'clos':'';p.piedG={r:p.piedG.r};p.piedD={r:p.piedD.r}}});
grand('virgule',{img:'orthographe-0-2',A:[.9,54,1],crane:[130,42],
 parts:[limb('antG',[[113,52],[104,28],[86,26]],14,6,.3,.4),limb('antD',[[145,52],[152,28],[170,18]],14,6,.3,.4),{n:'bouche',pv:[121,98],w:ell(121,103,12,8,.5)},{n:'joue',pv:[112,100],w:ell(114,102,26,16,.6)},
  {n:'aileG',pv:[98,128],w:(x,y)=>(y<122?1-ss(72,84,x):1-ss(90,102,x))*ss(40,48,y+Math.max(0,62-x)*2)},{n:'aileD',pv:[160,128],w:(x,y)=>(y<122?ss(178,190,x):ss(160,170,x))*ss(40,48,y+Math.max(0,x-198)*2)},
  {n:'tete',pv:[130,126],w:(x,y)=>(1-ss(118,134,y))*(y<44?entre(56,206)(x):entre(72,190)(x))},{n:'corps',pv:[130,216]}],
 paint:{clos:yeux([[101.5,87,8,10],[144,89,8.5,10.5]],'#B7A0D9',4)},
 // papillon : il arrive en voletant au lieu de ramper
 pose(p,t,o){const e=env(t,4.2,.25,.4),j=during(t,3.1,4.05,.15),v=Math.sin(t*TAU*(j>.5?3.4:2.4)),f=(.5+.5*v)*e;p.aileG={sx:1-f*.26,r:f*6};p.aileD={sx:1-f*.26,r:-f*6};o.y=-20*e-v*5*e;p.corps={r:p.tete.r*.2}}});
grand('picot',{img:'orthographe-1-2',A:[.85,31,-14],crane:[98,60],
 parts:[{n:'bouche',pv:[82,111],w:(x,y)=>ell(82,117,15,10,.35)(x,y)*ss(109,115,y)},{n:'nez',pv:[74,110],w:ell(71,104,13,9,.6)},
  {n:'pics',pv:[100,112],w:(x,y)=>Math.max((1-ss(52,68,y))*ss(48,54,x),ss(138,156,x))*(1-ss(216,226,y))},masque(limb('patte',[[56,144],[32,130],[18,112]],18,6,.3),(x)=>1-ss(46,56,x)),
  {n:'tete',pv:[96,130],w:(x,y)=>(1-ss(116,136,y))*(1-ss(140,150,x))*ss(38,42,x+(y<96?40:0))},{n:'corps',pv:[100,244]}],
 paint:{clos:yeux([[61.5,92,8,10],[101.5,94,9,10.5]],'#FDE3BE',4)},
 pose(p,t){p.patte={r:p.patte.r+during(t,2.0,3.7,.2)*(Math.sin(t*13)*13+6)}}});
const PEN2='M30 47 Q34 52 39 57 Q50 66 53 76 L52 80 Q56 84 53 92 L56 105 L52 105 L48 93 Q40 90 38 84 L41 83 Q33 76 34 70 Q30 58 30 47Z';
grand('encrette',{img:'orthographe-2-2',A:[.85,6.5,-27.7],crane:[118,54],
 parts:[{n:'bouche',pv:[109,119],w:(x,y)=>ell(109,126,13,10,.4)(x,y)*ss(118,123,y)},masque(limb('b1',[[86,160],[50,158],[38,132],[38,102]],17,6,.3),(x,y)=>1-ss(166,174,y+Math.max(0,x-56)*.25)),
  masque(limb('b6',[[150,160],[178,158],[188,132],[194,64]],18,6,.3),(x,y)=>1-ss(166,174,y+Math.max(0,150-x)*.25)),
  masque(limb('b2',[[86,174],[46,190],[16,180],[24,160]],17,6,.3),(x,y)=>ss(156,164,y+Math.max(0,40-x)*.9)),masque(limb('b5',[[144,174],[186,192],[210,180],[204,162]],17,6,.3),(x,y)=>ss(156,164,y+Math.max(0,x-188)*.9)),
  masque(limb('b3',[[76,198],[58,226],[40,214]],12,5,.35),(x)=>1-ss(62,68,x)),masque(limb('b4',[[152,198],[168,226],[184,214]],12,5,.35),(x)=>ss(158,164,x)),
  {n:'jongle',pv:[118,120],w:(x,y)=>(1-ss(42,50,y+Math.abs(x-118)*.02))*entre(56,184)(x)},{n:'tete',pv:[116,150],w:(x,y)=>(1-ss(134,156,y))*(1-ss(1.04,1.2,Math.hypot((x-118)/50,Math.min(0,y-100)/52)))},{n:'corps',pv:[114,240]}],
 libres:{plume:{pv:[55,104]}},pieces:[{n:'plume',forme:PEN2,chaine:['plume'],lisere:12}],
 paint:{clos:yeux([[89,108,9.5,10.5,'#224E9A'],[131,110.5,9.5,10.5,'#244E9B']],'',4),nu:c=>{const z='M8 34 H46 L49 55 L60 62 L66 78 L66 97 L55 104 L49 99 L42 96.5 L31 97 L22 100 L8 100Z';efface(c,z,z,1);c.save();c.globalCompositeOperation='destination-over';ligne(c,'M71 124 Q68 98 75 82 Q83 66 96 58',20,'#fff');ligne(c,'M31 109 Q29 99 40 99.500 Q50 102 50 116',20,'#fff');ligne(c,'M51 45 L53 53 L64 50',12,'#fff');c.restore()},nuclos:c=>{FAM.encrette2.paint.nu(c);FAM.encrette2.paint.clos(c)}},
 pose(p,t){p.plume.x*=.85;p.plume.y*=.85;const e=env(t,4.4,.3,.4);p.jongle={y:Math.sin(t*4)*4*e,r:Math.sin(t*2.6)*4*e};p.b6.r*=.6;p.b1.r*=.8}});
grand('filou',{img:'geo-0-2',A:[.8,-3.4,-3],S:[1,0,0],B:[.8,0,49],crane:[66,38],pts:{'168,40':[118,24]},
 parts:[limb('orG',[[40,54],[24,16]],19,6,.4),limb('orD',[[96,54],[114,16]],19,6,.4),{n:'bouche',pv:[66,105],w:(x,y)=>ell(66,111,13,9,.4)(x,y)*ss(103,108,y)},
  masque(limb('queue',[[160,140],[196,132],[196,90],[180,50]],48,7,.25,.55),(x,y)=>ss(0,9,x-mix(137,149,ss(105,128,y)))*(1-ss(146,154,y))),
  {n:'pG',pv:[62,182],w:(x,y)=>(1-ss(72,78,x))*ss(186,208,y)},{n:'pD',pv:[92,184],w:(x,y)=>ss(72,78,x)*(1-ss(106,112,x))*ss(188,210,y)},{n:'pE',pv:[132,184],w:(x,y)=>ss(108,114,x)*(1-ss(145,151,x))*ss(188,208,y)},{n:'pF',pv:[166,182],w:(x,y)=>ss(147,153,x)*ss(186,208,y)},
  {n:'tete',pv:[70,122],w:(x,y)=>(1-ss(110,128,y))*(1-ss(130,136,x))},{n:'corps',pv:[110,246]}],
 paint:{clos:yeux([[47.5,79,7,9.5,'#FE7624'],[87.5,79,7,9.5,'#FB7624']],'',3.8),sonne:c=>{FAM.filou2.paint.clos(c);for(const [x,y] of [[47.5,79],[87.5,79]]){c.beginPath();c.ellipse(x,y,8,9.8,0,0,TAU);c.fillStyle='#FF7922';c.fill();c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU*2.1,r=1+i/40*8;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.lineWidth=2.8;c.strokeStyle=INK;c.lineCap='round';c.stroke()}}},
 pose(p){p.pE={r:-p.pG.r*.8};p.pF={r:-p.pD.r*.8}}});
const HCA2='M12 52 Q11 30 28 18 Q46 8 64 13 Q84 21 88 44 Q90 60 84 74 L82 86 Q86 94 92 98 L98 104 Q98 118 88 128 Q72 138 58 128 Q50 114 45 98 Q42 88 40 82 Q22 76 14 64Z';
const COQ2='M84 74 Q86 58 104 51 Q126 42 152 45 Q178 49 200 74 Q216 92 224 118 Q236 124 234 132 Q226 142 218 146 Q200 154 186 153 Q160 152 138 140 Q112 124 102 106 Q94 97 84 94 Q80 88 84 74Z';
grand('carapace',{img:'geo-1-2',A:[.86,.2,12.3],crane:[50,16],pts:{'80,12':[52,12]},
 parts:[{n:'bras',pv:[48,136],w:(x,y)=>(1-ss(68,76,x))*ss(136,150,y)},{n:'p1',pv:[126,146],w:(x,y)=>ell(126,182,24,38,.2)(x,y)*ss(148,164,y)},{n:'p2',pv:[158,166],w:(x,y)=>ell(160,180,14,14,.3)(x,y)*ss(168,174,y)},{n:'p3',pv:[208,152],w:(x,y)=>ell(212,180,26,34,.2)(x,y)*ss(152,164,y)},{n:'queue',pv:[222,146],w:(x,y)=>ss(220,228,x)*ss(134,140,y)*(1-ss(158,164,y))},
  {n:'tete',pv:[74,106],w:(x,y)=>(1-ss(88,116,y))*(1-ss(80,90,x-Math.max(0,y-84)*.3))},{n:'corps',pv:[136,208]}],
 libres:{cou:{pv:[94,96]}},pieces:[{n:'t',forme:HCA2,chaine:['cou','corps']}],
 paint:{clos:yeux([[26,45.5,7.5,10,'#83C763'],[63.5,46,8.5,10,'#84C763']],'',4),
  avantcoque:c=>{c.save();c.translate(101,100);c.rotate(.12);c.beginPath();c.ellipse(0,0,21,27,0,0,TAU);c.fillStyle='#5B4478';c.fill();ligneP(c,4.4);c.beginPath();c.ellipse(-2,1,14.5,20,0,0,TAU);c.fillStyle='#1E1430';c.fill();c.restore()},
  nu:c=>{const k=copie(c);efface(c,HCA2,'M-9 -9 H110 V46 L90 60 L84 78 L84 98 L98 108 L90 124 L70 132 L54 124 L42 100 L-9 90Z',24);plein(c,'M52 122 Q72 112 100 104 L104 124 L84 140 L58 134Z','#6FAE58');colle(c,k,COQ2);FAM.carapace2.paint.avantcoque(c)},
  coque:c=>{const k=copie(c);c.clearRect(-9,-9,280,280);ligne(c,COQ2,18,'#fff');plein(c,COQ2,'#5B4478');colle(c,k,COQ2);FAM.carapace2.paint.avantcoque(c);ligne(c,COQ2,4)}},
 pose(p,t,o){o.y*=1.35}});
grand('pingo',{img:'geo-2-2',A:[.88,15,-26],A2:[.9,13,25],coupe:150,crane:[110,20],pts:{'108,20':[110,14]},
 parts:[{n:'bec',pv:[110,61],w:(x,y)=>ell(110,68,13,10,.35)(x,y)*ss(61,65,y)},masque(limb('ailG',[[66,96],[40,122],[14,160]],22,7,.35),(x)=>1-ss(56,66,x)),masque(limb('ailD',[[154,96],[180,122],[206,160]],22,7,.35),(x)=>ss(154,164,x)),
  {n:'piedG',pv:[86,224],w:(x,y)=>ell(80,234,22,13,.35)(x,y)*ss(221,229,y)},{n:'piedD',pv:[134,224],w:(x,y)=>ell(142,234,22,13,.35)(x,y)*ss(221,229,y)},tete([110,86],78,98),{n:'corps',pv:[110,240]}],
 paint:{clos:yeux([[91,53.5,6.8,8.6],[129.5,53.5,6.8,8.6]],'#FEF9EF',3.8)}});
grand('pixel',{img:'science-0-2',A:[.8,33.6,-2.4],crane:[100,26],
 parts:[{n:'bouche',pv:[84,81],w:(x,y)=>ell(84,90,24,12,.35)(x,y)*ss(79,85,y)},{n:'regG',pv:[61,57],w:ell(61,55,7,8,.6)},{n:'regD',pv:[104,60],w:ell(104,60,10,12,.5)},
  {n:'roule',pv:[168,156],w:ell(168,156,19,20,.5)},{n:'queue',pv:[140,200],w:(x,y)=>ss(132,158,x)*ss(124,132,y)},{n:'bras',pv:[64,128],w:(x,y)=>(1-ss(48,64,x))*ss(70,78,y)*(1-ss(142,150,y))*(x>44?ss(98,110,y):1)},
  {n:'tete',pv:[98,106],w:(x,y)=>(1-ss(92,114,y))*(1-ss(140,146,x))*ss(36,44,x)},{n:'corps',pv:[100,240]}],
 paint:{clos:c=>{yeux([[61.5,55,9.5,10.5,'#A1D563'],[104.5,60,13,15,'#A3D36A']],'',4)(c)},rose:teinte('#F472B6'),bleu:teinte('#38BDF8'),turq:teinte('#2DD4BF'),violet:teinte('#A78BFA')},
 pose(p,t){for(const n of ['regG','regD']){p[n].x*=.45;p[n].y*=.45}p.queue.r*=.8;p.bras={r:p.tete.r*.6+during(t,3.5,4.5,.2)*Math.sin(t*11)*7}}});
grand('comete',{img:'science-2-2',A:[.85,-9,34],crane:[63,56],pts:{'81,169':[67.5,132]},
 parts:[masque(limb('orG',[[46,60],[34,16]],23,6,.5),x=>1-ss(57,63,x)),masque(limb('orD',[[74,58],[86,16]],23,6,.5),x=>ss(57,63,x)),{n:'bouche',pv:[66,91],w:(x,y)=>ell(66,96,11,6,.4)(x,y)*ss(90,94,y)},masque(limb('brasG',[[34,116],[16,138],[34,162]],14,5,.3),(x)=>1-ss(32,40,x)),masque(limb('brasD',[[86,120],[106,134],[118,96]],18,6,.25),(x,y)=>ss(82,92,x)*ss(80,86,y)),
  {n:'piedG',pv:[50,188],w:(x,y)=>(1-ss(56,64,x))*ss(184,216,y)},{n:'piedD',pv:[76,188],w:(x,y)=>ss(56,64,x)*ss(184,216,y)},{n:'tete',pv:[62,110],w:(x,y)=>(1-ss(102,116,y))*(1-ss(96,102,x))},{n:'corps',pv:[62,244]}],
 paint:{clos:yeux([[51.5,83.5,5.6,7.6],[77,83.5,5.6,7.6]],'#F3F6F9',3.6)},
 pose(p){p.brasG.r*=.4}});
const HPO2='M80 11 Q90 18 97 27 Q128 14 159 27 Q166 18 175 11 L176 28 Q174 36 170 40 Q176 52 177 62 L181 73 L177 80 L174 86 Q166 96 156 98 Q128 106 100 98 Q90 96 82 86 L79 80 L75 73 L79 62 Q80 50 86 40 Q80 34 80 28Z';
grand('pompon',{img:'lecture-0-2',A:[.8,48,6],crane:[128,24],
 parts:[{n:'bec',pv:[128,77],w:(x,y)=>ell(128,84,11,9,.4)(x,y)*ss(76,81,y)},{n:'ailG',pv:[84,100],w:(x,y)=>(y<90?1-ss(64,74,x):1-ss(80,90,x))*ss(30,40,y+Math.max(0,58-x))*(1-ss(142,152,y))},{n:'ailD',pv:[172,100],w:(x,y)=>(y<90?ss(182,192,x):ss(166,176,x))*ss(30,40,y+Math.max(0,x-198))*(1-ss(142,152,y))},
  {n:'ventre',pv:[128,152],w:(x,y)=>ss(98,114,y)*(1-ss(158,172,y))*(1-ss(36,46,Math.abs(x-128)))},{n:'tete',pv:[128,98],w:(x,y)=>(1-ss(90,106,y))*(y<48?1-ss(64,74,Math.abs(x-128)):1-ss(52,60,Math.abs(x-128)))},{n:'corps',pv:[128,200]}],
 libres:{vis:{pv:[128,62]}},pieces:[{n:'t',forme:HPO2,chaine:['vis','tete','ventre','corps'],paint:Object.fromEntries(['','clos','clinG','clinD'].map(k=>[k,c=>{if(k)FAM.pompon2.paint[k](c);ligne(c,HPO2,6)}]))}],
 paint:{clos:yeux([[105,62.5,13,13.5,'#FDEDD4'],[151.5,62.5,13,13.5,'#FDEDD4']],'',4.4),clinG:yeux([[105,62.5,13,13.5,'#FDEDD4']],'',4.4),clinD:yeux([[151.5,62.5,13,13.5,'#FDEDD4']],'',4.4),
  nu:c=>{efface(c,HPO2,'M66 -9 H190 V80 L176 90 L164 97 Q128 106 92 97 L80 90 L66 80Z',26);ligne(c,'M88 95 Q104 82 128 82 Q152 82 168 95',18,'#fff');plein(c,'M86 98 Q102 82 128 82 Q154 82 170 98 L164 108 Q128 114 92 108Z','#C08B5E');ligne(c,'M88 95 Q104 82 128 82 Q152 82 168 95',4.4)}},
 pose(p){p.ailG.r*=.8;p.ailD.r*=.8}});
const mi2=(L,peau,rx,ry)=>c=>{for(const [x,y] of L){c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.clip();c.fillStyle=peau;c.fillRect(x-rx-2,y-ry-2,rx*2+4,ry+1);c.restore();ligne(c,`M${x-rx} ${y-.5} Q${x} ${y+2.5} ${x+rx} ${y-.5}`,3.6)}};
const dodo2=(L,peau,rx,ry)=>c=>{for(const [x,y] of L){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=peau;c.fill();ligne(c,`M${x-rx*.85} ${y} Q${x} ${y+rx*.8} ${x+rx*.85} ${y}`,4)}};
const YNO=[[86,62],[129,62]];
grand('nounours',{img:'lecture-1-2',A:[.8,29.6,-10],crane:[108,18],pts:{'108,103':[116,72]},
 parts:[limb('orG',[[82,42],[60,24]],22,6,.5),limb('orD',[[134,42],[156,24]],22,6,.5),{n:'bouche',pv:[108,81],w:ell(108,83,15,6,.5)},masque(limb('brasG',[[64,122],[40,136],[16,154]],40,9,.35),(x,y)=>(1-ss(46,66,x))*ss(100,108,y)),masque(limb('brasD',[[152,122],[176,136],[200,154]],40,9,.35),(x,y)=>ss(150,170,x)*ss(100,108,y)),
  limb('echarpe',[[130,120],[138,154]],15,5,.4),{n:'ventre',pv:[108,212],w:(x,y)=>(1-ss(188,212,y))*ss(118,138,y)},tete([108,100],92,112),{n:'corps',pv:[108,246]}],
 paint:{clos:yeux([[86,62,7.8,9.4,'#CE8855'],[129,62,7.8,9.4,'#CC8854']],'',4),mi:mi2(YNO,'#C97F48',7.6,9.2),dodo:dodo2(YNO,'#C97F48',7.8,9.4),
  oh:c=>{plein(c,'M92 79 H105 V77 H111 V79 H124 V90 Q108 95 92 90Z','#F6CE98');ligne(c,'M108 77 V81',3.4);c.beginPath();c.ellipse(108,87,5.6,6,0,0,TAU);c.fillStyle=INK;c.fill();c.beginPath();c.ellipse(108,89,3.2,2.8,0,0,TAU);c.fillStyle='#F47C8A';c.fill()}},
 // debout et sans coussin : ses bras tombent quand il s'endort, se lèvent quand il sursaute, s'ouvrent pour un câlin
 pose(p,t){const som=t<3.05?kf(t,[.2,0],[.75,.45],[.9,.2],[1.5,1]):0,peur=during(t,3.05,3.7,.05),ca=during(t,3.75,5.1,.2);p.brasG={r:-som*15+peur*15+ca*(9+Math.sin(t*9)*8)};p.brasD={r:som*15-peur*15-ca*(9+Math.sin(t*9)*8)};p.echarpe={r:p.tete.r*-.5+peur*-14+ca*Math.sin(t*7)*5}}});
const TR2='M82 86 Q79 104 79 126 Q78 142 70 147 Q62 142 60 128 Q54 118 45 121 Q38 128 41 138 Q46 141 50 141 Q52 158 66 166 Q84 172 98 160 Q112 146 119 112 L117 86Z';
const DEF2='M121 121 Q124 115 132 116 L138 117 Q138 134 150 140 Q166 142 173 126 Q177 112 171 99 Q174 96 178 101 Q188 118 183 138 Q174 158 154 159 Q134 156 126 138Z';
grand('frisou',{img:'histoire-0-2',A:[1,0,0],crane:[100,18],
 parts:[{n:'orG',pv:[60,74],w:(x,y)=>(1-ss(48,62,x))*(1-ss(90,98,y))},{n:'orD',pv:[152,74],w:(x,y)=>ss(150,164,x)*(1-ss(90,98,y))},{n:'touffe',pv:[100,52],w:(x,y)=>(1-ss(34,56,y))*entre(56,156)(x)},
  {n:'tete',pv:[100,136],w:(x,y)=>(1-ss(136,166,y))*(1-ss(156,166,x)*ss(96,104,y)*.6)},{n:'corps',pv:[104,246]}],
 paint:{clos:yeux([[76,83,8.8,10.5,'#D97D48'],[129.5,83,9.2,10.5,'#D97D48']],'',4),
  nu:c=>{const k=copie(c);c.save();c.lineWidth=5;c.strokeStyle=c.fillStyle='#D87C47';const p=new Path2D(TR2);c.save();c.clip(new Path2D('M60 84 H122 V112 L118 172 H60Z'));c.fill(p);c.stroke(p);c.restore();c.clip(new Path2D('M30 112 H122 V176 H30Z'));c.fillStyle=c.strokeStyle='#B25F31';c.fill(p);c.stroke(p);c.restore();
   plein(c,'M74 112 Q98 122 122 112 L120 124 Q98 136 76 124Z','#C9703A');ligne(c,'M76 122 Q98 134 120 122',4,'#4A1D24');plein(c,'M86 127 Q98 131 110 127 Q108 140 98 141 Q88 140 86 127Z','#4A1D24');plein(c,'M91 136 Q98 131 105 136 Q103 140 98 140 Q93 140 91 136Z','#F47C8A');
   ligne(c,'M70 152 Q84 164 100 160',3.4,'#F3D9C4');
   c.save();c.translate(196.5,0);c.scale(-1,1);ligne(c,DEF2,4,'#4A1D24');c.clip(new Path2D(DEF2));c.setTransform(1,0,0,1,0,0);const S=c.canvas.width/201;c.setTransform(-S,0,0,S,196.5*S,0);c.drawImage(k,0,0,201,k.height/S);c.restore()},
  nuclos:c=>{FAM.frisou2.paint.nu(c);FAM.frisou2.paint.clos(c)}},
 scene(t){const o=FAM.frisou.scene(t,{F:[[[98,96],[98,126],[86,154],[62,152],[47,130]],[[98,96],[92,136],[66,172],[26,206],[-4,232]],[[98,96],[82,128],[46,132],[18,104],[22,52]],[[98,96],[98,128],[76,146],[50,136],[47,108]]],o:[98,96],a:20,b:9,col:'#D67A44',ombre:'#B9632F'});const p=o.pose;p.tete.r*=.7;return o}});
grand('romu',{img:'histoire-1-2',A:[.8,-2.4,-6],S:[1,0,0],crane:[64,28],pts:{'66,128':[50,100],'142,14':[102,14]},
 parts:[limb('orG',[[38,48],[28,14]],17,6,.45),limb('orD',[[86,48],[102,14]],18,6,.45),{n:'bouche',pv:[56,98],w:(x,y)=>ell(56,103,17,9,.4)(x,y)*ss(97,101,y)},masque(limb('queue',[[152,140],[186,132],[186,106],[160,84]],26,7,.3,.6),(x,y)=>ss(140,150,x)*(1-ss(146,156,y))),
  {n:'patte',pv:[52,184],w:(x,y)=>(1-ss(62,68,x))*ss(188,212,y)},{n:'foulard',pv:[53,148],w:(x,y)=>ell(53,158,18,13,.4)(x,y)*ss(146,154,y)},{n:'tete',pv:[66,122],w:(x,y)=>(1-ss(102,126,y))*(1-ss(122,130,x))},{n:'corps',pv:[104,246]}],
 paint:{clos:yeux([[39.5,70,8.8,10.6,'#F8E6CD'],[76,71,10.5,11,'#F9E5CC']],'',4),
  hou:c=>{FAM.romu2.paint.clos(c);plein(c,'M37 97 Q44 101 52 100 Q62 102 70 90 L77 92 Q76 104 66 109 Q54 114 42 108 Q36 104 37 97Z','#F9E7CF');ligne(c,'M50 95 V101',3.4);c.beginPath();c.ellipse(52,106,7,7.5,0,0,TAU);c.fillStyle=INK;c.fill();c.beginPath();c.ellipse(52,109,4,3.2,0,0,TAU);c.fillStyle='#F47C8A';c.fill()}}});
grand('galop',{img:'histoire-2-2',A:[.85,-10,8],crane:[52,44],
 souples:[{n:'queue',w:{queue:1},forme:'M144 132 L145 122 L156 104 L203 104 V216 H166 L159 202 L157.5 192 L156 182 L157.5 172 L158.5 160 L157 150 L152 140Z',fond:c=>ligne(c,'M156 132 L142 140',12,'#A34D2A'),bord:c=>ligne(c,'M140 124 L149 134 L156 150 L157 166 L154 184 L158 200 L158 226',19,'#fff')}],
 parts:[limb('orG',[[33,58],[28,40]],9,4,.35),limb('orD',[[71,64],[75,42]],10,4,.35),{n:'meche',pv:[53,48],w:(x,y)=>(1-ss(36,48,y))*entre(38,92)(x)*(1-ss(64,70,x)*ss(34,38,y))},{n:'criniere',pv:[80,72],w:(x,y)=>ss(76,88,x)*ss(64,86,y)*(1-ss(126,136,y))*(1-ss(108,114,x))},
  {n:'queue',pv:[152,136],w:()=>0,s:(x,y)=>mix(.5,1.1,ss(136,200,y))},{n:'pA',pv:[58,180],w:(x,y)=>(1-ss(66,73,x))*ss(184,210,y)},{n:'pB',pv:[84,186],w:(x,y)=>ss(66,73,x)*(1-ss(93,101,x))*ss(190,214,y)},{n:'pC',pv:[122,186],w:(x,y)=>ss(100,107,x)*(1-ss(132,139,x))*ss(188,210,y)},{n:'pD',pv:[148,182],w:(x,y)=>ss(134,141,x)*ss(186,210,y)},
  {n:'tapis',pv:[122,130],w:(x,y)=>ell(122,154,26,22,.3)(x,y)*ss(136,152,y)},{n:'tete',pv:[74,140],w:(x,y)=>1-ss(122,152,y+Math.max(0,x-86)*.9)},{n:'corps',pv:[104,240]}],
 paint:{clos:yeux([[28,86,5.8,7.6,'#D78147'],[55,87.5,6.6,8.2,'#D6824A']],'',3.8)},
 pose(p){for(const n of ['pA','pB','pC','pD'])if(p[n]){const r=p[n].r||0;p[n].r=clamp(r*.6,-17,17);p[n].sy=(p[n].sy??1)*(1-Math.max(0,Math.abs(r)-28)*.006)}}});
grand('croc',{img:'bonus-2-2',A:[.85,-11,1],crane:[80,30],pts:{'66,126':[36,110],'118,40':[92,34]},
 parts:[{n:'bouche',pv:[78,100],w:(x,y)=>ell(54,119,34,20,.25)(x,y)*ss(102,112,y+Math.max(0,x-70)*.3)*(1-ss(126,136,y))},masque(limb('brasG',[[56,150],[40,156],[28,168]],13,5,.3),(x)=>1-ss(46,54,x)),limb('brasD',[[112,152],[102,166],[82,172]],12,5,.35),
  masque(limb('queue',[[140,190],[176,178],[188,150],[184,112]],22,8,.3,.6),(x,y)=>ss(136,150,x)*(1-ss(204,212,y))),{n:'tete',pv:[92,136],w:(x,y)=>1-ss(118,146,y+Math.max(0,x-96)*.5)},{n:'corps',pv:[92,246]}],
 paint:{clos:yeux([[36,58.5,8,11,'#93D466'],[88,65.5,11,13,'#93D467']],'',4.4)},pose(p){p.bouche.sy=mix(1,p.bouche.sy,.55);p.bouche.sx=mix(1,p.bouche.sx,.35)}});
grand('corail',{img:'bonus-0-2',A:[.8,1.6,-.4],crane:[106,50],
 parts:[{n:'bouche',pv:[100,102],w:(x,y)=>ell(100,108,18,11,.4)(x,y)*ss(100,105,y)},limb('g1',[[74,60],[56,14]],17,6,.3,.5),masque(limb('g2',[[60,82],[14,52]],18,6,.3,.5),(x,y)=>1-ss(88,94,y)),masque(limb('g3',[[58,104],[16,104]],13,5,.3,.5),(x,y)=>ss(88,94,y)),
  limb('d1',[[140,60],[166,16]],17,6,.3,.5),masque(limb('d2',[[152,82],[204,54]],18,6,.3,.5),(x,y)=>1-ss(89,95,y)),masque(limb('d3',[[152,104],[194,108]],14,5,.3,.5),(x,y)=>ss(89,95,y)),
  masque(limb('queue',[[186,188],[226,178],[238,140],[230,84]],30,7,.3,.6),(x,y)=>ss(178,190,x)*ss(66,74,y)),{n:'patte',pv:[82,170],w:ell(78,206,17,28,.3)},{n:'joues',pv:[102,98],w:ell(102,98,42,22,.55)},{n:'tete',pv:[106,130],w:(x,y)=>(1-ss(112,134,y))*(1-ss(196,206,x))},{n:'corps',pv:[128,226]}],
 paint:{clos:yeux([[77,86.5,10,11.5,'#FFC1CC'],[127.5,87,10,11.5,'#FFC1CB']],'',4.4)}});
grand('noisette',{img:'bonus-1-2',A:[.8,-21,-8],crane:[62,18],pts:{'84,168':[46,126],'100,8':[62,14],'30,72':[24,46]},
 parts:[{n:'bouche',pv:[52,59],w:(x,y)=>ell(52,65,16,8,.35)(x,y)*ss(58,62,y)},limb('orG',[[38,40],[25,28]],12,5,.3),limb('orD',[[88,40],[99,28]],12,5,.3),
  masque(limb('brasG',[[34,98],[22,122],[36,126]],14,5,.3),(x)=>1-ss(40,44,x)),limb('brasD',[[94,110],[78,132],[56,127]],13,5,.35),masque(limb('queue',[[108,198],[150,202],[164,222],[112,240]],26,8,.3,.7),(x,y)=>ss(0,9,x-mix(105,92,ss(231,239,y)))),tete([62,82],72,94),{n:'corps',pv:[70,238]}],
 paint:{clos:yeux([[39,43,7.8,8.8,'#C6825E'],[74,43,7.8,8.8,'#C6845D']],'',3.8),
  vide:c=>{const k=copie(c);c.save();c.beginPath();c.ellipse(47.5,126,15.5,21.5,0,0,TAU);c.fillStyle='#FCDFBA';c.fill();c.restore();colle(c,k,'M10 100 L33 116 L38 117 L41.5 121 L42 128 L40 134.500 L34 138.500 L10 140Z');colle(c,k,'M80 104 L62 118.500 L57 118.500 L51 121.500 L49 126 L49 131 L51.500 136.500 L58 140 L80 146Z');ligne(c,'M31.500 139 L31 148',3.4)},
  closvide:c=>{FAM.noisette2.paint.vide(c);FAM.noisette2.paint.clos(c)}}});
const LIM2=x=>x<195?140:140-(x-195)*.7;
grand('plume',{img:'maths-0-2',A:[.85,18,9],vol:0,crane:[122,40],
 souples:[{n:'aileG',w:{aileG:1},forme:'M-5 46 H70 L76 62 L79 70 L80 80 L84 92 L92 103 L102 112 L103.5 114 L100 122 L89 129 L81 126 L80 115 L77 112 L69 110 L61 117 L60 126 L62 142 L40 150 H-5Z',
   fond:c=>{plein(c,'M60 116 L82 108 L100 124 L88 134 L70 132Z','#CDB2E6');plein(c,'M92 104 L112 116 L106 130 L88 122Z','#8E5CC4')},bord:c=>ligne(c,'M92 32 Q78 56 83 82 L100 102 L106 110 L98 124 L88 132 L80 116 L68 110 L60 118 L62 132 Q74 146 92 146',18,'#fff')},
  {n:'aileD',w:{aileD:1},forme:'M168 58 L176 46 H261 V120 L228 121 L210 128 L196 138 L188 142 L176 136 L160 136 L152 141 L146 135 L142 127 L138.500 119 L138 115.500 L150 110 L160 101 L165 90 L166 76Z',
   fond:c=>plein(c,'M142 114 L126 118 L132 134 L148 136Z','#8E5CC4'),bord:c=>ligne(c,'M166 38 L162 58 L157 90 L140 104 L138 118 L147 134 L160 148 L200 152 L234 130',18,'#fff')}],pts:{'106,93':[104,90],'95,82':[100,78]},
 parts:[{n:'bouche',pv:[112,81],w:(x,y)=>ell(111,88,16,8.5,.25)(x,y)*ss(80,85,y)},{n:'aileG',pv:[98,118],w:()=>0},{n:'aileD',pv:[142,120],w:()=>0},limb('brasD',[[142,140],[120,160]],12,5,.4),
  masque(limb('queue',[[166,180],[206,168],[222,140],[236,128]],20,7,.3,.7),(x,y)=>ss(-4,4,y-LIM2(x))*ss(160,170,x)),{n:'ventre',pv:[116,146],w:ell(116,142,20,26,.8)},{n:'tete',pv:[124,108],w:(x,y)=>(1-ss(92,114,y))*entre(66,182)(x)},{n:'corps',pv:[128,222]}],
 paint:{clos:yeux([[98.5,63.5,8,10.4,'#9867CD'],[129,65.5,9,10.6,'#9867CC']],'',4)},
 pose(p,t,o){p.aileG.r*=.6;p.aileD.r*=.6;p.bouche.sy=Math.max(.72,p.bouche.sy??1)}});
// Lulu n'est plus dans son livre : il se dresse devant elle, elle s'accroupit derrière, guette, et bondit
const livre=(c,k)=>{if(k<=.02)return;c.save();c.translate(102,247);c.scale(1,k);const P=new Path2D('M-92 -118 Q-46 -128 0 -114 Q46 -128 92 -118 V0 Q46 -8 0 4 Q-46 -8 -92 0Z');c.lineJoin='round';c.lineWidth=20;c.strokeStyle='#fff';c.stroke(P);contour(c,P,'#EF6B6B',4.4);
  c.save();c.clip(P);plein(c,'M0 -130 H12 V10 H-12 V-130Z','#C94F55');for(const q of [-1,1]){plein(c,`M${q*92} -130 H${q*64} L${q*94} -88Z`,'#5FB3B3');plein(c,`M${q*92} 8 H${q*64} L${q*94} -32Z`,'#4A9A9C');ligne(c,`M${q*64} -128 L${q*94} -86`,4);ligne(c,`M${q*64} 6 L${q*94} -34`,4)}plein(c,'M-92 -12 Q-46 -20 0 -8 Q46 -20 92 -12 V8 H-92Z','rgba(43,30,63,.14)');c.restore();
  ligne(c,'M-12 -116 V2',3.6);ligne(c,'M12 -116 V2',3.6);ligne(c,'M-80 -106 Q-64 -110 -50 -109',5,'#fff');for(const q of [-1,1])star(c,q*50,-60,1.7,'#FDE047',0);c.restore()};
grand('lulu',{img:'lecture-2-2',A:[1,0,0],crane:[82,30],
 parts:[limb('orG',[[48,52],[24,34]],27,6,.35),limb('orD',[[114,52],[138,34]],27,6,.35),masque(limb('queue',[[126,206],[178,220],[192,232],[156,243]],12,6,.25),(x,y)=>ss(124,134,x)*ss(198,206,y)),{n:'cape',pv:[122,128],w:(x,y)=>ss(126,142,x)*ss(134,156,y)*(1-ss(204,212,y))},
  {n:'tete',pv:[80,112],w:(x,y)=>1-ss(100,118,y)},{n:'corps',pv:[92,246]}],
 paint:{clos:yeux([[59,72.5,10.5,11.5,'#D1BDAF'],[103,72.5,10.5,11.5,'#CEBEAD']],'',4.4)},
 scene(t){const S=2.5,s=kf(t,[.42,1],[.55,1.04],[.86,.2,inn],[1.5,.2],[1.68,.72,out],[2.14,.72],[2.34,.3],[S,.62],[2.62,1.1],[2.95,1],[3.02,.92],[3.15,1]),guet=during(t,1.6,2.16,.1),joie=during(t,3.05,4.45,.2),cou=during(t,2.52,3.05,.08),L=kf(t,[.05,0],[.28,1.12,out],[.38,1],[2.46,1],[2.6,1.06],[2.8,0,inn]),saut=Math.sin(clamp((t-2.52)/.42)*Math.PI),w=Math.sin((t-1.6)*TAU*1.9);
  const pose={orG:{r:joie*Math.sin(t*14)*8+guet*w*4},orD:{r:-joie*Math.sin(t*14)*8+guet*w*4},queue:{r:Math.sin(t*(joie?11:5))*(joie?9:5)*env(t,4.6)},cape:{r:Math.sin(t*4)*4*env(t,4.6)-saut*16+joie*Math.sin(t*9)*5,sx:1+saut*.12},
   tete:{sy:1/s,r:joie*Math.sin(t*7)*6+guet*w*4,x:guet*w*13},corps:{sy:s,sx:s<1?1:1},face:blink(t,.3,1.84)?'clos':joie>.5?'clos':''};
  return{pose,y:-saut*62,avant(c){c.save();c.translate(0,saut*62);livre(c,L);c.restore();for(let i=0;i<5;i++)trait(c,82,40,-Math.PI*(.1+i*.2),92+cou*10,112+cou*14,cou,6);if(joie>0){heart(c,-14,44-(t-3)*14,joie*1.35,-.2);star(c,186,40,joie*(1.2+Math.sin(t*8)*.15),'#FDE047',t)}}}}});
for(const k of Object.keys(TAILLES))SON[k+'2']=SON[k];
{const st=['pet/lecture-2/pet-step',.45];
SON.lulu2=[[.04,'fx/swoosh',.6,1.1],[.6,'pet/lecture-2/pet-hide',.7,1.2],[1.6,...st,1.4],[1.86,...st,1.5],[2.08,...st,1.4],[2.4,'pet/lecture-2/pet-spring',1.2,1],[2.5,'neuf/couic',.9,1],[2.64,'fx/swoosh',.4,1.3],[3,'pet/geo-0/pet-thud',.4,1.9],[3.1,'pet/lecture-2/pet-twinkle',.6,1]];
SON.virgule2=SON.virgule.map(([t,n,v,h])=>t<1.2?[t,'pet-flap',.5,1.1+t*.2]:[t,n,v,h])}
// ---------- La scène : un canevas ----------
/* Une scène = un canevas : le familier au repos, sa réaction au toucher, ou sa sortie de l'œuf suivie de sa réaction. */
const LW=440,LH=470,SOL=418,EGG=2.15;
class Scene{
 constructor(cv,F,img,oeuf,marge){this.marge=marge;this.cv=cv;this.c=cv.getContext('2d');this.F=F;this.cle=F.cle=Object.keys(FAM).find(k=>FAM[k]===F);this.m=new Marionnette(img,F);this.oeuf=oeuf;this.fermee=false;this.dessine(null,0)}
 fam(o,ech=1){const c=this.c,m=this.m,w=m.w,h=m.h,M=(x,y)=>m.at(x,y,o.pose);c.save();c.translate(LW/2+(o.x||0),SOL-(this.F.vol&&!o.sol?38:0)+(o.y||0));c.rotate((o.r||0)*Math.PI/180);c.scale(ech*(o.sx??1),ech*(o.sy??1));c.translate(-w/2,-h+7);const Q=(n,x,y)=>m.en(n,x,y,o.pose);if(o.arriere)o.arriere(c,M,Q);m.draw(c,o.pose);
  if(o.teintes)for(const [f,a,b] of o.teintes)if(b>a){c.save();c.beginPath();c.rect(a,-80,b-a,h+160);c.clip();m.draw(c,{...o.pose,face:f});c.restore()}
  if(this.acc)this.accessoire(c,M,o.pose);
  if(o.avant)o.avant(c,M,Q,m);
  if(o.coiffe){const X=this.F.crane||[w/2-(this.F.cle==='plume'?14:0),30],[x,y]=M(...X),[u,v]=M(X[0],X[1]+78);o.coiffe(c,x,y,Math.atan2(x-u,v-y))}c.restore()}
 ombre(k=1,y=0,x=0){if(this.sansOmbre)return;const c=this.c,s=clamp(1+y/260,.45,1);c.save();c.globalAlpha=.16*k;c.fillStyle=INK;c.beginPath();c.ellipse(LW/2+x,SOL+3,78*s,10*s,0,0,TAU);c.fill();c.restore()}
 coq(i,x,y,r,o=1,s=1){if(o<=0)return;const c=this.c,E=EGG*s;c.save();c.globalAlpha=o;c.translate(x,y);c.rotate(r);c.drawImage(this.oeuf[i],-58*E,-122*E,116*E,136*E);c.restore()}
 dessine(mode,t){const c=this.c,[mx,my]=this.marge||[0,0],k=this.k=this.cv.width/(LW+2*mx);c.setTransform(k,0,0,k,mx*k,my*k);c.clearRect(-mx,-my,LW+2*mx,LH+my);this.t=t;this.mode=mode;
  if(mode==='oeuf'&&t<ECL){const e=eclosion(this.F,t),bas=[LW/2,SOL+4];
   if(e.oeuf){this.ombre(1);this.coq(0,...bas,e.oeufR);if(e.fente>0){c.save();c.translate(...bas);c.rotate(e.oeufR);c.scale(EGG,EGG);c.translate(-50,-114);const L=[[10,68],[21,63],[32,77],[44,62],[56,77],[68,62],[79,76],[90,68]],n=e.fente*7;c.beginPath();c.moveTo(...L[0]);for(let i=1;i<L.length&&i-1<n;i++){const q=Math.min(1,n-i+1);c.lineTo(mix(L[i-1][0],L[i][0],q),mix(L[i-1][1],L[i][1],q))}pen(c,2.4);c.stroke();c.restore()}return}
   this.ombre(1);const o={pose:e.pose,y:e.y,sol:1},S=e.ech;
   if(e.chapeau)o.coiffe=(c,x,y,r)=>{c.save();c.translate(x,y);{const T=c.getTransform(),k=this.k,[mx,my]=this.marge||[0,0],bas=(SOL+4-48*EGG+my)*k;if(T.f>bas){r=0;c.setTransform(T.a,T.b,T.c,T.d,(LW/2+mx)*k,bas)}}c.rotate(r);const E=EGG*.92/S;c.drawImage(this.oeuf[1],-58*E,-(8+66)*E,116*E,136*E);c.restore()};
   if(e.dans){c.save();c.beginPath();c.rect(-200,-200,LW+400,SOL+200-8);c.clip();this.fam(o,S);c.restore();this.coq(2,bas[0],bas[1],0)}
   else{this.coq(2,bas[0]-34*e.coqueR*4,bas[1],-e.coqueR*1.6,e.coque);this.fam(o,S)}
   if(e.chute>=0&&e.chute<.75){const q=e.chute;this.coq(1,LW/2+30+q*250,SOL-60-q*210+q*q*620,.3+q*4.6,1-ss(.45,.75,q),.92)}
   if(t<2.1)for(let i=0;i<9;i++){const q=t-1.62,a=-Math.PI*(.06+i*.11);trait(c,LW/2,SOL-130,a,105+q*150,125+q*150,1-ss(.15,.42,q),7)}
   return}
  if(mode==='oeuf')t-=ECL;
  if(!mode||t<=0||t>=this.F.d){this.ombre(1,this.F.vol?-60:0);this.fam({pose:{}});if(mode==='oeuf'&&t<=0);return}
  const o=this.F.scene(t);if(this.F.vol&&mode==='oeuf')o.y=(o.y||0)+38*(1-ss(0,.4,t));this.ombre(1,(this.F.vol?-60:0)+(o.y||0)*1.6,o.x||0);if(o.sous)o.sous(c);this.fam(o);if(o.dessus)o.dessus(c)}
 duree(mode){return this.F.d+(mode==='oeuf'?ECL:0)}
 sons(mode){const L=(typeof SON!=='undefined'&&SON[this.cle])||[];return mode==='oeuf'?[...SON_OEUF,...L.map(([t,...r])=>[t+ECL,...r])]:L}
}
// L'accessoire de fête (JEU-73) : découpé dans le dessin de fête (art/pet/fete/acc), posé d'un bloc sur la tête ou au cou, il suit la pose.
const ANCRES={"zero":[90,174,0],"bzz":[121,67,0],"lulu":[127,43,4],"lumi":[113,57,0],"echo":[59,87,0],"coco":[64,54,1],"bip":[129,95,0],"virgule":[91,56,23],"picot":[89,87,31],"encrette":[163,28,26],"filou":[93,174,0],"carapace":[78,42,0],"pingo":[107,68,20],"pixel":[103,50,42],"comete":[80,63,0],"pompon":[117,24,22],"nounours":[61,70,14],"frisou":[121,36,18],"romu":[84,88,0],"galop":[92,81,0],"croc":[117,61,18],"corail":[128,170,0],"noisette":[106,82,19],"plume":[128,33,30],"zero2":[78,164,0],"bzz2":[145,61,0],"lulu2":[80,51,3],"lumi2":[104,57,0],"echo2":[55,68,0],"coco2":[114,47,0],"bip2":[133,85,0],"virgule2":[136,54,40],"picot2":[97,63,22],"encrette2":[126,59,0],"filou2":[72,162,0],"carapace2":[52,29,0],"pingo2":[109,42,13],"pixel2":[102,31,26],"comete2":[64,63,0],"pompon2":[127,28,50],"nounours2":[66,71,14],"frisou2":[116,36,28],"romu2":[66,57,0],"galop2":[59,76,0],"croc2":[122,43,18],"corail2":[108,135,0],"noisette2":[63,23,18],"plume2":[128,39,5]}; // [x, y du point d'attache, décalage du haut du dessin de fête]
Scene.prototype.accessoire=function(c,M,pose){const [x,y,dy]=ANCRES[this.cle],m=this.m,P=pose.det&&(m.rig.pieces||[]).find(p=>p.n==='t'),img=()=>c.drawImage(this.acc,0,-dy);
 c.save();if(P){if(pose.clip)c.clip(pose.clip);m.poser(c,P.chaine,pose);img()}
 else{const [a,b]=M(x,y),[u,v]=M(x,y+30),k=clamp(Math.hypot(u-a,v-b)/30,.8,1.2);c.translate(a,b);c.rotate(Math.atan2(a-u,v-b));c.scale(k,k);c.translate(-x,-y);img()}c.restore()};
// ---------- Le lien avec l'app ----------
const CLES={"maths:1": "zero", "science:1": "bzz", "lecture:2": "lulu", "maths:2": "lumi", "dictee:0": "echo", "dictee:1": "coco", "dictee:2": "bip", "orthographe:0": "virgule", "orthographe:1": "picot", "orthographe:2": "encrette", "geo:0": "filou", "geo:1": "carapace", "geo:2": "pingo", "science:0": "pixel", "science:2": "comete", "lecture:0": "pompon", "lecture:1": "nounours", "histoire:0": "frisou", "histoire:1": "romu", "histoire:2": "galop", "bonus:2": "croc", "bonus:0": "corail", "bonus:1": "noisette", "maths:0": "plume", "maths:1:2": "zero2", "science:1:2": "bzz2", "lecture:2:2": "lulu2", "maths:2:2": "lumi2", "dictee:0:2": "echo2", "dictee:1:2": "coco2", "dictee:2:2": "bip2", "orthographe:0:2": "virgule2", "orthographe:1:2": "picot2", "orthographe:2:2": "encrette2", "geo:0:2": "filou2", "geo:1:2": "carapace2", "geo:2:2": "pingo2", "science:0:2": "pixel2", "science:2:2": "comete2", "lecture:0:2": "pompon2", "lecture:1:2": "nounours2", "histoire:0:2": "frisou2", "histoire:1:2": "romu2", "histoire:2:2": "galop2", "bonus:2:2": "croc2", "bonus:0:2": "corail2", "bonus:1:2": "noisette2", "maths:0:2": "plume2"},NON=[],NIVEAU={"fx/boink":0.7,"fx/bonk":0.7,"fx/bpop":0.7,"fx/bubble":0.71,"fx/burst":0.71,"fx/droplet":0.7,"fx/key":0.77,"fx/leaves":0.7,"fx/plop":0.7,"fx/snowhit":0.7,"fx/spin":0.7,"fx/splash":0.84,"fx/stun":0.7,"fx/swoosh":0.7,"fx/wings":0.7,"fx/woosh":0.7,"fx/xylo":0.7,"neuf/atchoum":0.7,"neuf/coquille1":0.92,"neuf/coquille2":0.77,"neuf/couic":0.7,"neuf/glousse":0.69,"neuf/gonfle":0.71,"neuf/hoquet":0.71,"neuf/lame":0.71,"neuf/plume":0.71,"neuf/rire":0.7,"neuf/ronfle":0.74,"neuf/ronron":0.71,"neuf/rugit":0.7,"neuf/youpi":0.7,"pet-flame":0.31,"pet-flap":0.64,"pet-hoot":0.35,"pet-inhale":0.41,"pet-whoosh":0.68,"pet/dictee-0/pet-meow":0.68,"pet/dictee-0/pet-pop":0.51,"pet/dictee-1/pet-squawk":0.76,"pet/dictee-2/pet-cry":0.59,"pet/dictee-2/pet-loop":0.55,"pet/dictee-2/pet-pop":0.31,"pet/geo-0/pet-pop":0.68,"pet/geo-0/pet-roll":0.6,"pet/geo-0/pet-spring":0.75,"pet/geo-0/pet-thud":0.25,"pet/geo-1/pet-hide":0.66,"pet/geo-1/pet-spring":0.36,"pet/geo-1/pet-tick":0.93,"pet/geo-1/pet-wobble":0.37,"pet/geo-2/pet-cry":0.73,"pet/geo-2/pet-shake":0.92,"pet/geo-2/pet-slide":0.79,"pet/geo-2/pet-step":0.38,"pet/histoire-0/pet-hoot":0.65,"pet/histoire-0/pet-twinkle":0.62,"pet/histoire-1/pet-cry":0.34,"pet/histoire-1/pet-hop":0.24,"pet/histoire-2/pet-chime":0.44,"pet/histoire-2/pet-spring":0.72,"pet/histoire-2/pet-step":1.29,"pet/lecture-0/pet-pop":0.76,"pet/lecture-1/pet-chime":0.44,"pet/lecture-1/pet-hop":0.24,"pet/lecture-1/pet-inhale":0.45,"pet/lecture-1/pet-puff":0.87,"pet/lecture-2/pet-hide":0.76,"pet/lecture-2/pet-spring":0.46,"pet/lecture-2/pet-step":0.59,"pet/lecture-2/pet-twinkle":0.62,"pet/maths-2/pet-chime":0.68,"pet/maths-2/pet-twinkle":0.62,"pet/orthographe-0/pet-hoot":0.33,"pet/orthographe-0/pet-thud":0.63,"pet/orthographe-0/pet-twinkle":0.62,"pet/orthographe-2/pet-chime":0.44,"pet/orthographe-2/pet-step":0.89,"pet/science-0/pet-chime":0.44,"pet/science-0/pet-colors":0.44,"pet/science-0/pet-gulp":0.3,"pet/science-0/pet-tongue":0.81,"pet/science-0/pet-twinkle":0.62,"pet/science-1/pet-buzz":0.29,"pet/science-1/pet-chime":0.58,"pet/science-1/pet-pop":0.51,"pet/science-2/pet-chime":0.68,"pet/science-2/pet-rocket":0.47,"pet/science-2/pet-thud":0.23,"pet/science-2/pet-tick":0.26,"slap":0.41,"swish":0.93}; // NON : pas encore validés par Glums, ancienne réaction
const nom=k=>CLES[k];
const MARGE=[110,60]; // de la place de chaque côté et au-dessus : la coquille ou un galet lancé ne sont pas coupés
let webgl=null;
const peut=k=>{if(!nom(k)||NON.includes(nom(k)))return false;if(GL&&GL.g.isContextLost()){GL=null;garde.clear()}if(webgl===null||!GL)webgl=!!glInit();return webgl};
const image=src=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src});
// les scènes prêtes : trois au plus, les textures des autres sont rendues (mémoire de l'iPad)
const garde=new Map();
function range(cle,s){garde.delete(cle);garde.set(cle,s);while(garde.size>3){const [k,v]=garde.entries().next().value;garde.delete(k);if(GL)for(const t of Object.values(v.m.tex))if(t instanceof WebGLTexture)GL.g.deleteTexture(t);v.m.tex={}}return s}
async function scene(k,src,acc){const cle=k+(acc?'+':'');if(garde.has(cle))return range(cle,garde.get(cle));const [i,a]=await Promise.all([image(src),acc?image(acc):null]),cv=document.createElement('canvas');cv.width=(LW+2*MARGE[0])*1.5;cv.height=(LH+MARGE[1])*1.5;
 const s=new Scene(cv,FAM[nom(k)],i,null,MARGE);s.acc=a;return range(cle,s)}
const sonne=(n,v,h)=>{if(typeof sfxAt==='function')sfxAt(n.replace(/^pet\/(?=\w+-\d\/)/,''),NIVEAU[n]*v,0,h)};
// joue une scène image par image ; les sons partent quand l'image atteint leur seconde ; vivant() faux = on arrête
function deroule(s,mode,D,L,vivant,chaque,depart=0){return new Promise(fin=>{let t0=null,i=0;const pas=n=>{t0=t0??n;const t=(n-t0)/1000;if(!vivant())return fin(false);while(i<L.length&&L[i][0]<=t){if(t-L[i][0]<.4)sonne(...L[i].slice(1));i++}
 if(t>=D)return fin(true);if(chaque)chaque();s.dessine(mode,t+depart);requestAnimationFrame(pas)};requestAnimationFrame(pas)})}
/* Au toucher : un canevas posé exactement sur le familier (il le suit si la page défile), le temps de la scène. Il déborde
   du familier, donc les effets passent devant le reste, et il ne prend aucun toucher. */
async function touche(k,g,src,acc){const s=await scene(k,src,acc),im=g.querySelector('.preact image'),P=g.querySelector('.preact');if(!im||!g.isConnected)return false;
 const cv=s.cv,vol=s.F.vol?38:0;let pose=false;s.sansOmbre=true;cv.className='famcv';cv.setAttribute('aria-hidden','true');
 const place=()=>{const m=im.parentNode.getScreenCTM();if(!m)return;const e=Math.hypot(m.a,m.b)*Math.min(50/s.m.w,48/s.m.h),x=m.c+m.e,y=m.d+m.f;
  cv.style.width=(LW+2*MARGE[0])*e+'px';cv.style.height=(LH+MARGE[1])*e+'px';cv.style.transform=`translate(${(x-(LW/2+MARGE[0])*e).toFixed(2)}px,${(y-(SOL-vol+7+MARGE[1])*e).toFixed(2)}px)`;if(!pose){pose=true;document.body.appendChild(cv);P.style.visibility='hidden'}};
 s.dessine(null,0);const ok=await deroule(s,'touche',s.F.d,SON[nom(k)]||[],()=>g.isConnected&&!document.querySelector('.reveal'),place);P.style.visibility='';cv.remove();return ok}
/* La sortie de l'œuf, dans le canevas donné. repos : l'œuf fermé ; ouvre() : la sortie ; montre() : sa réaction. */
async function oeuf(cv,k,src,oeufs){const [i,...o]=await Promise.all([image(src),...oeufs.map(x=>image('data:image/svg+xml,'+encodeURIComponent(x)))]),s=new Scene(cv,FAM[nom(k)],i,o,MARGE),la=()=>cv.isConnected;s.dessine('oeuf',0);
 return{ouvre:()=>deroule(s,'oeuf',ECL,SON_OEUF,la),montre:()=>deroule(s,'oeuf',s.F.d,SON[nom(k)]||[],la,null,ECL).then(v=>{if(v)s.dessine(null,0);return v})}}
return{peut,touche,oeuf,ECL,sons:Object.keys(NIVEAU).map(n=>n.replace(/^pet\/(?=\w+-\d\/)/,'')),essai:{scene,garde,FAM,CLES}}})();
