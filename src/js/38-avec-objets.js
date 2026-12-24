// CON-83, « Avec des objets »: a button in the exercise (never in a fight) opens a mat where the child moves things to
// understand the question. First mat: « Dizaines et unités ». Loose counters on one side, a box of ten in the middle, the
// packets made on the other. A counter goes in the box with a tap or a finger slid to it; the tenth closes the box, which
// becomes a packet: one ten. At most 19 counters are loose (47 = 3 packets ready, 17 counters), so there is always one
// packet to make, never forty counters to carry. The mat shows the packets and the counters left, not the number: she
// writes it herself.
const objBtn=q=>`<div class="row obtn"><button class="btn" id="obgo" aria-expanded="false"><i class="jet"></i> ${tt('Avec des objets')}</button></div><div id="obmat"></div>`;
function objWire(q){const go=$('obgo'),mat=$('obmat');if(!go)return;
 go.onclick=()=>{const on=go.getAttribute('aria-expanded')!=='true';go.setAttribute('aria-expanded',on);sfx('pop');view().classList.toggle('obon',on);if(typeof hush==='function')hush();
  if(on){objTens(mat,q.obj);speak(objSay()[0],UI_VOICE,.8)}else mat.innerHTML=''}}
// the two sentences she hears (tools/voix.mjs records them)
const objSay=()=>[tt('Mets les jetons dans la boîte. À dix, elle se ferme.'),tt('Dix jetons, ça fait un paquet : une dizaine !')];
function objTens(mat,n){const t=Math.floor(n/10),u=n%10,start=Math.max(0,t-1);let packs=start,loose=n-start*10,box=0,busy=false;
 const pack=k=>`<span class="opack${k?' new':''}">${'<i></i>'.repeat(10)}</span>`;
 const msg=()=>busy?objSay()[1]:loose+box<10?(loose+box?tt('Il reste {j} : pas assez pour un paquet.',{j:pl(loose+box,tt('{n} jeton',{n:loose+box}),tt('{n} jetons',{n:loose+box}))}):tt('Tous les jetons sont dans les paquets.')):objSay()[0];
 const draw=k=>{mat.innerHTML=`<div class="omat${t>5?' many':''}"><div class="oz ol"><small>${tt('Jetons')}</small><div class="ojs">${`<button class="jet" aria-label="${esc(tt('Un jeton'))}"></button>`.repeat(loose)}</div></div>
   <div class="oz ob"><small>${tt('Boîte de dix')}</small><div class="obox${busy?' full':''}">${Array.from({length:10},(_,j)=>`<span>${j<box?'<i class="jet"></i>':''}</span>`).join('')}</div></div>
   <div class="oz op"><small>${tt('Paquets de dix')}</small><div class="opks">${Array.from({length:packs},(_,j)=>pack(k&&j===packs-1)).join('')}</div></div>
   <p class="omsg">${esc(msg())}</p></div>`;wire()};
 const put=()=>{if(busy||!loose||box>9)return;loose--;box++;sfx('pop');if(box<10)return draw();
  busy=true;draw();speak(objSay()[1],UI_VOICE,.8);setTimeout(()=>{if(!mat.isConnected||!mat.firstChild)return;busy=false;box=0;packs++;sfx('good');draw(true)},1300)};
 const wire=()=>mat.querySelectorAll('.ojs .jet').forEach(b=>{let x0=0,y0=0,mv=false;
  b.onpointerdown=e=>{x0=e.clientX;y0=e.clientY;mv=false;try{b.setPointerCapture(e.pointerId)}catch(x){}b.classList.add('drag')};
  b.onpointermove=e=>{if(!b.classList.contains('drag'))return;const dx=e.clientX-x0,dy=e.clientY-y0;if(Math.hypot(dx,dy)>8)mv=true;b.style.transform=`translate(${dx}px,${dy}px) scale(1.15)`};
  b.onpointerup=e=>{b.classList.remove('drag');b.style.transform='';const r=mat.querySelector('.ob').getBoundingClientRect(),m=14;
   if(!mv||e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m)put()};
  b.onpointercancel=()=>{b.classList.remove('drag');b.style.transform=''};
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();put()}}});
 draw()}
