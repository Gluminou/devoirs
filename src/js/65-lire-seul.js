/* CON-196 (Glums 01/01/2027, « Dès qu'il sait lire »): once the child reads, the pictures and the loudspeakers of the written
   answers are no longer shown; ten seconds without an answer bring them back. French: after monster 21 of Lecture (nearly all
   the sounds seen); English: after monster 20 (the sounds learnt before Year 2). Before that, nothing changes. A picture which is the
   answer itself (flags, clocks, shapes) stays, and so do the drawings of a plan (q.keepPics: they say what to look for on it).
   The correction is still read in full. « Répéter chaque consigne » (hearAll), turned on by a parent, keeps the help.
   CON-203 (Glums 02/01/2027, « pour le CP enlève cette règle »): never in the CP, in any subject or curriculum; the rule waits
   for the classes after it (gradeNow(), Espace parents « Sa classe »). */
const ALONE={fr:21,en:20};let aloneT=0;
const readsAlone=lg=>{const l=String(lg||UI_VOICE).slice(0,2),k=ALONE[l];return !!k&&gradeNow()!=='CP'&&!hearAll()&&catLangs('lecture').some(x=>x.slice(0,2)===l&&level('lecture',x)>=k)};
function aloneStart(box,lg,keepPics){clearTimeout(aloneT);if(!box||!readsAlone(lg)||!box.querySelector(keepPics?'.hear':'.hear,.cpic'))return;
 // measured a moment later (the help is invisible until then), once the drawings have taken the place of the emojis and the question fits
 box.classList.add('alonewait');requestAnimationFrame(()=>requestAnimationFrame(()=>{box.classList.remove('alonewait');if(box.isConnected&&!box.querySelector('.ok,.no'))aloneHide(box,keepPics)}))}
function aloneHide(box,keepPics){
 // rows and columns keep the size they have with the help: nothing moves under the finger when it comes back
 const rows=[...box.querySelectorAll('.gopt')],cols=getComputedStyle(box).gridTemplateColumns;
 rows.map(r=>r.getBoundingClientRect().height).forEach((h,j)=>{rows[j].style.minHeight=h+'px'});
 if(/px/.test(cols))box.style.gridTemplateColumns=cols;
 addEventListener('resize',()=>{rows.forEach(r=>{r.style.minHeight=''});box.style.gridTemplateColumns=''},{once:true});
 box.classList.add('alone');if(keepPics)box.classList.add('keeppic');
 const t=aloneT=setTimeout(()=>{if(t===aloneT&&box.isConnected&&!box.querySelector('.ok,.no'))box.classList.replace('alone','helped')},window.ALONE_MS||10000)}
