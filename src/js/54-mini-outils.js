/* ---------- JEU-166, JEU-167: what « Tchac ! » and « La Tour des monstres » share ---------- */
/* a drawing of the app put on the canvas, a hand that shows the gesture, the bar and the hearts, the notes of a scale */
const msPics={},msPic=s=>msPics[s]||(msPics[s]=msImg(s)),msLw=k=>msPic(`art/bord/lw/${k}.webp`);
function msPut(c,i,x,y,h,rot=0,sq=0,foot=1){if(!i.naturalWidth)return;const w=h*i.naturalWidth/i.naturalHeight;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(1+sq,1-sq);c.drawImage(i,-w/2,foot?-h:-h/2,w,h);c.restore()}
function msHand(c,x,y,h,down){c.save();c.translate(x,y);c.rotate(-.35);const k=down?.88:1;c.scale(k,k);c.lineWidth=6;c.lineJoin='round';c.strokeStyle=MS_INK;c.fillStyle='#FFE0C2';const Z=[[-h*.12,0,h*.24,h*.6,h*.12],[-h*.3,h*.42,h*.68,h*.5,h*.2]];Z.forEach(a=>{msBox(c,...a);c.stroke()});Z.forEach(a=>{msBox(c,...a);c.fill()});c.restore()}
function msHud(n){return `<button class="msquit" type="button" aria-label="${esc(tt('Quitter le jeu'))}">✕</button><div class="glbar"><i></i></div><div class="bblives">${n?'<img src="art/bord/lw/2764.webp" alt="">'.repeat(n):''}</div>`}
const msNote=(k,v=.5)=>sfxAt('fx/xylo',v,0,Math.pow(2,[0,2,4,5,7,9,11,12,14,16][Math.min(k,9)]/12));
