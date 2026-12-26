/* ---------- JEU-102: the familiars, animated one by one ---------- */
/* Glums (26/12): « L'animation des familiers sera à revoir complètement et un par un ». Each familiar has its own
   scene, played by familiers.js (its picture bent part by part) when she touches it and when it comes out of its egg.
   A grown one plays the same scene with its own drawing (Glums 26/12: « Mêmes scènes, version grande »).
   « Réduire les animations », a device without WebGL or a familiar not reviewed yet keep PET_FX.
   Function declarations only: 05-deblocages.js and 10-combats.js call them. */
function petAnimable(cat,i,stage){try{return newLook()&&!!window.FAMILIERS&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&FAMILIERS.peut(petCle(cat,i,stage))}catch(e){return false}}
function petCle(cat,i,stage){return cat+':'+i+(stage>1?':2':'')}
function petAnimeSrc(cat,i,stage){const m=/href="([^"]+)"/.exec(NL.pet(cat,i,stage>1?2:1)||'');return m?m[1]:null}
// the touch: true when its scene has started (petReact then leaves it alone until the end)
function petAnime(g,cat,i){const st=+(g.dataset.p||'').split(':')[2]>1?2:1;if(!petAnimable(cat,i,st))return false;const src=petAnimeSrc(cat,i,st);if(!src)return false;
 petAudio();g.classList.add('preacting');FAMILIERS.touche(petCle(cat,i,st),g,src,petFeteOn(cat,i,st)?`art/pet/fete/acc/${cat}-${i}-${st}.webp?v=2`:null).catch(()=>{}).then(()=>g.classList.remove('preacting'));return true}
function petAudio(){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state!=='running')actx.resume();sfxLoad()}catch(e){}}
// the egg of the reveal: a canvas instead of the egg and the prize; null = the usual scene
function petEclot(el,cat,i,col,motif){const cv=el.querySelector('canvas.eclot'),d=document.createElement('div');if(!cv)return null;d.innerHTML=eggSVG(cat,col,motif);
 const half=q=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 116 136" width="580" height="680">'+d.querySelector(q).outerHTML.replace(/ class="[^"]*"/,'')+'</svg>';
 return FAMILIERS.oeuf(cv,cat+':'+i,petAnimeSrc(cat,i),['.egg-whole','.egg-top','.egg-bottom'].map(half))}
