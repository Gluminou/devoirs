/* ---------- JEU-73: la tenue de fête des familiers ---------- */
/* Glums (23/12): each medal of the Défis du jour (10 stamps) is also a real gift for a familiar. A first test with an
   accessory laid on top by the code was « très mal positionné », so every familiar is DRAWN wearing its own festive
   accessory (NB3 edit of its picture, baby and grown: art/pet/fete/<cat>-<i>-<stage>.webp). The familiar she has with
   her when the medal comes wins it (else the first of hers that has none yet); she can take it off in Mes familiers.
   devoirs.petfete = keys « cat:i » won, devoirs.petfeteoff = keys taken off, devoirs.petfetenew = the one to show in
   the medal's reveal. Outside the ladder: nothing of the progression changes. Function declarations only. */
// [w, h, dx, dy, W, H]: the original picture's size, where it sits in the festive one, the festive one's size (px)
function petFeteTab(){return {"bonus-0-1":[256,250,0.0,0.0,256,250],"bonus-0-2":[256,243,0.0,0.0,256,243],"bonus-1-1":[212,256,0.0,18.6,212,275],"bonus-1-2":[180,256,0.0,17.5,180,274],"bonus-2-1":[195,256,0.0,17.5,195,274],"bonus-2-2":[202,256,0.0,17.5,202,274],"dictee-0-1":[217,256,0.0,0.0,217,256],"dictee-0-2":[208,256,0.0,0.0,208,256],"dictee-1-1":[178,256,0.0,0.6,178,257],"dictee-1-2":[246,256,0.0,0.0,246,256],"dictee-2-1":[256,199,0.0,0.0,256,199],"dictee-2-2":[256,186,0.0,0.0,256,186],"geo-0-1":[229,256,0.0,0.0,229,256],"geo-0-2":[222,256,0.0,0.0,222,256],"geo-1-1":[256,211,0.0,0.0,256,211],"geo-1-2":[256,224,0.0,0.0,256,224],"geo-2-1":[216,256,0.0,19.8,216,276],"geo-2-2":[221,256,0.0,13.4,221,269],"histoire-0-1":[218,256,0.0,17.5,218,274],"histoire-0-2":[201,256,0.0,27.9,201,284],"histoire-1-1":[199,256,0.0,0.0,199,256],"histoire-1-2":[201,256,0.0,0.0,201,256],"histoire-2-1":[246,256,0.0,0.0,246,256],"histoire-2-2":[203,256,0.0,0.0,203,256],"lecture-0-1":[198,256,0.0,22.1,198,278],"lecture-0-2":[256,214,0.0,50.0,256,264],"lecture-1-1":[198,256,0.0,14.0,198,270],"lecture-1-2":[215,256,0.0,14.0,215,270],"lecture-2-1":[256,191,0.0,3.5,256,194],"lecture-2-2":[204,256,0.0,2.9,204,259],"maths-0-1":[256,213,0.0,30.3,256,243],"maths-0-2":[256,231,0.0,4.7,256,235],"maths-1-1":[200,256,0.0,0.0,200,256],"maths-1-2":[188,256,0.0,0.0,188,256],"maths-2-1":[230,256,0.0,0.0,230,256],"maths-2-2":[256,243,0.0,0.0,256,243],"orthographe-0-1":[162,256,0.0,22.7,162,279],"orthographe-0-2":[256,230,0.0,40.1,256,270],"orthographe-1-1":[256,242,0.0,31.4,256,273],"orthographe-1-2":[205,256,0.0,21.5,205,278],"orthographe-2-1":[256,246,0.0,25.6,256,271],"orthographe-2-2":[224,256,0.0,0.0,224,256],"science-0-1":[256,229,0.0,41.9,256,271],"science-0-2":[209,256,0.0,25.6,209,282],"science-1-1":[217,256,0.0,0.0,217,256],"science-1-2":[256,236,0.0,0.0,256,236],"science-2-1":[172,256,0.0,0.0,172,256],"science-2-2":[139,256,0.0,0.0,139,256]}}
function petFeteKey(c,i){return c+':'+i}
function petFeteList(k){const l=store.get('devoirs.'+k,null);return Array.isArray(l)?l:[]}
function petFeteHas(c,i){return petFeteList('petfete').includes(petFeteKey(c,i))}
function petFeteDrawn(c,i,stage){return !!petFeteTab()[c+'-'+i+'-'+(stage>1?2:1)]}
function petFeteOn(c,i,stage){return petFeteHas(c,i)&&!petFeteList('petfeteoff').includes(petFeteKey(c,i))&&petFeteDrawn(c,i,stage)}
// the same box as NL.pet (x -25, y -47, 50 x 48, xMidYMax), the festive picture overflowing it where its accessory goes
function petFeteImg(c,i,stage){const st=stage>1?2:1,t=petFeteTab()[c+'-'+i+'-'+st];if(!t)return null;const [w,h,dx,dy,W,H]=t,k=Math.min(50/w,48/h),x0=-25+(50-w*k)/2,y0=1-h*k;
 return `<image href="art/pet/fete/${c}-${i}-${st}.webp?v=1" x="${(x0-dx*k).toFixed(2)}" y="${(y0-dy*k).toFixed(2)}" width="${(W*k).toFixed(2)}" height="${(H*k).toFixed(2)}" preserveAspectRatio="none"/>`}
// a medal has just been won (missionMark): which familiar gets its festive outfit
function petFeteGive(){const cur=myPet(),all=[cur,...myPets()].filter(Boolean),p=all.find(x=>!petFeteHas(x.cat,x.i)&&petFeteDrawn(x.cat,x.i,1));if(!p)return null;
 const k=petFeteKey(p.cat,p.i);store.set('devoirs.petfete',[...petFeteList('petfete'),k]);store.set('devoirs.petfetenew',k);track('fete_familier',{c:p.cat,i:p.i});return p}
function petFeteName(c,i){const p=c==='bonus'?PET_BONUS[i]:(PETS[c]||[])[i];return p?p.short:''}
// Mes familiers: the switch under a familiar that has won its outfit
function petFeteSwitch(c,i){if(!petFeteHas(c,i))return '';const on=!petFeteList('petfeteoff').includes(petFeteKey(c,i));
 return `<div class="pform pfete" role="group" aria-label="${esc(petFeteName(c,i))}"><button data-pfete="${c}:${i}:0" aria-pressed="${!on}">${tt('Normal')}</button><button data-pfete="${c}:${i}:1" aria-pressed="${on}">🎉 ${tt('Fête')}</button></div>`}
function petFeteWire(after){view().querySelectorAll('[data-pfete]').forEach(b=>b.onclick=()=>{const [c,i,on]=b.dataset.pfete.split(':'),k=petFeteKey(c,i),off=petFeteList('petfeteoff').filter(x=>x!==k);
 if(on!=='1')off.push(k);store.set('devoirs.petfeteoff',off);track('fete_familier_tenue',{c,i:+i,on:on==='1'?1:0});companionCat=undefined;companion('');sfx('pop');after()})}
// the medal's reveal: the familiar in its new outfit, under the medal
function petFeteReveal(){const k=store.get('devoirs.petfetenew',null);if(!k)return '';store.set('devoirs.petfetenew',null);const [c,i]=k.split(':'),p=myPets().find(x=>x.cat===c&&x.i===+i);if(!p)return '';
 return `<div class="mfete"><svg viewBox="-30 -58 60 62" aria-hidden="true">${petFeteImg(c,+i,p.stage)||''}</svg><span>${tt('{n} a gagné sa tenue de fête !',{n:petFeteName(c,+i)})}</span></div>`}
