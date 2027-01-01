/* After a mistake in maths, a picture that shows instead of telling (CON-69: no number line under the calculations;
   these only come with the correction). CON-118/119: on a strip of numbers a counter takes one step forward (the
   number just after) or back (just before). CON-122: the number takes its place on the strip between its two tens,
   which light up as the counter passes them. CON-120: a double is a row of things and the same row in a mirror.
   CON-114: a square drawn on its point turns back flat: it was a square all along. Written and drawn only. */
function fixPic(q){const o=q.fixp;if(!o)return '';
 if(o.k==='step'||o.k==='line'){const a=Math.max(0,o.from),b=o.to,n=[];for(let x=a;x<=b;x++)n.push(x);
  return `<div class="fixp fstrip" data-k="${o.k}" data-start="${o.start}" data-end="${o.end}"${o.lo!=null?` data-lo="${o.lo}" data-hi="${o.hi}"`:''}>${n.map(x=>`<span class="fcell${x===o.start?' here':''}" data-n="${x}">${x}</span>`).join('')}<span class="ftok" aria-hidden="true">${fixWalker()}</span></div>`}
 if(o.k==='mirror'){const row=`<span class="frow">${('<i class="jet"></i>').repeat(o.n)}</span>`;return `<div class="fixp fmirror">${row}<span class="fglass" aria-hidden="true"></span>${row}</div>`}
 // CON-192: the pattern cut into its pieces, each drawing with its place, the one asked for lit
 if(o.k==='rang'){const U=o.unit.length,g=[];for(let x=0;x<o.n;x+=U)g.push(`<span class="frg">${o.unit.slice(0,Math.min(U,o.n-x)).map((e,j)=>`<span class="frd${x+j+1===o.at?' end':''}"><b>${e}</b><i>${x+j+1}</i></span>`).join('')}</span>`);
  return `<div class="fixp frang" aria-hidden="true">${g.join('')}</div>`}
 return ''}
// The child's own character walks on the strip (her outfit, no familiar so it stays small).
function fixWalker(){try{return avatarSVG('',null,null,{noPet:1})}catch(e){return '<i class="jet"></i>'}}
function fixPicPlay(q,right){const box=$('fb')&&$('fb').querySelector('.fixp');
 if(!right&&q.fixp&&q.fixp.k==='square'){const r=view().querySelector('svg.shape rect');if(r&&r.animate){const m=/rotate\((-?[\d.]+)/.exec(r.getAttribute('transform')||''),deg=m?+m[1]:0;
  r.style.transformBox='view-box';r.style.transformOrigin='100px 100px';r.removeAttribute('transform');
  r.animate([{transform:`rotate(${deg}deg)`},{transform:`rotate(${deg}deg)`,offset:.25},{transform:'rotate(0deg)'}],{duration:1600,easing:'ease-in-out',fill:'forwards'});
  setTimeout(()=>{if(!r.isConnected)return;const g=r.parentNode,x=+r.getAttribute('x'),y=+r.getAttribute('y'),w=+r.getAttribute('width'),t=9;g.setAttribute('stroke','var(--ok)');
   // one small mark across each side: the four sides are the same length
   g.insertAdjacentHTML('beforeend',`<path class="fticks" d="M${x+w/2} ${y-t}v${2*t}M${x+w+t} ${y+w/2}h${-2*t}M${x+w/2} ${y+w-t}v${2*t}M${x-t} ${y+w/2}h${2*t}"/>`)},1650)}return}
 if(!box||!box.classList.contains('fstrip'))return;const tok=box.querySelector('.ftok'),cells=[...box.querySelectorAll('.fcell')],at=n=>cells.find(c=>+c.dataset.n===n);
 const place=n=>{const c=at(n);if(!c)return;tok.style.left=(c.offsetLeft+c.offsetWidth/2)+'px';tok.style.top=(c.offsetTop-4)+'px'};
 const s=+box.dataset.start,e=+box.dataset.end,lo=box.dataset.lo,hi=box.dataset.hi,d=e>=s?1:-1;place(s);let x=s;
 const step=()=>{if(!box.isConnected||x===e){const c=at(e),h=hi!=null&&at(+hi);if(c)c.classList.add('end');if(h)h.classList.add('bound');return}x+=d;place(x);sfx('pop');const c=at(x);if(c&&(String(x)===lo||String(x)===hi))c.classList.add('bound');setTimeout(step,box.dataset.k==='line'?260:700)};
 if(lo!=null){const c=at(+lo);if(c)c.classList.add('bound')}
 setTimeout(step,600)}
