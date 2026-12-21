/* Monsters of each category drawn from parts: 38 of them, which with the ten drawn by hand in index.html make 48 (one per victory of the ladder).
   Each one is put together from drawn parts in the same style (round shapes, thick dark outline, flat colours,
   the eyes and mouths of index.html: mEye, mMouth, mix, SW, OL), from one line of SPEC below:
     shape colour eyes head arms legs pattern extras
   They grow and get fiercer level after level: eyebrows, yellow eyes, more teeth; crowned chiefs and an emperor last. Names: NAMES2 (dictation: one list per language).
   Used by monsterSVG() and monsterName() in index.html; without this file the old variants come back. */
(function(){
const f=v=>(+v).toFixed(1);
const S=()=>SW;
const dark=(c,t)=>mix(c,'#000000',t||.35),light=(c,t)=>mix(c,'#ffffff',t||.45);
const txt=(x,y,t,size,fill,sw)=>`<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="900" fill="${fill}" stroke="${OL}" stroke-width="${sw==null?1.6:sw}" paint-order="stroke" font-family="Arial Rounded MT Bold,Arial,sans-serif">${t}</text>`;
function scallop(cx,cy,rx,ry,n,k){let d='';for(let i=0;i<=n;i++){const a=-Math.PI/2+2*Math.PI*i/n,x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a);
 if(!i){d=`M${f(x)} ${f(y)}`;continue}const m=a-Math.PI/n;d+=` Q${f(cx+rx*k*Math.cos(m))} ${f(cy+ry*k*Math.sin(m))} ${f(x)} ${f(y)}`}return d+'Z'}
const poly=p=>'M'+p.map(([x,y])=>f(x)+' '+f(y)).join(' L')+'Z';
const star5=(cx,cy,R,r)=>poly(Array.from({length:10},(_,i)=>{const a=-Math.PI/2+Math.PI*i/5,q=i%2?r:R;return [cx+q*Math.cos(a),cy+q*Math.sin(a)]}));

/* Body shapes. t: top of the body, w: half width, H: height (the body stands on y=142).
   Each gives the body, the middle of the face (fy), the half width at the face (hw), the top for the head parts (ty). */
const SH={
 egg:(g,t,w,H)=>({d:`<path d="M80 ${f(t)} C${f(80+w*1.3)} ${f(t)} ${f(80+w*1.05)} 142 80 142 C${f(80-w*1.05)} 142 ${f(80-w*1.3)} ${f(t)} 80 ${f(t)} Z" fill="url(#${g})" ${S()}/>`,fy:t+H*.42,hw:w*.8,ty:t}),
 ball:(g,t,w,H)=>({d:`<circle cx="80" cy="${f(t+H/2)}" r="${f(H/2)}" fill="url(#${g})" ${S()}/>`,fy:t+H*.42,hw:H*.4,ty:t}),
 box:(g,t,w,H)=>({d:`<rect x="${f(80-w)}" y="${f(t)}" width="${f(2*w)}" height="${f(H)}" rx="18" fill="url(#${g})" ${S()}/>`,fy:t+H*.36,hw:w*.8,ty:t}),
 tri:(g,t,w,H)=>{w*=1.2;return{d:`<path d="M80 ${f(t)} Q86 ${f(t)} 90 ${f(t+8)} L${f(80+w)} 132 Q${f(80+w+3)} 142 ${f(80+w-10)} 142 L${f(80-w+10)} 142 Q${f(80-w-3)} 142 ${f(80-w)} 132 L70 ${f(t+8)} Q74 ${f(t)} 80 ${f(t)} Z" fill="url(#${g})" ${S()}/>`,fy:t+H*.56,hw:w*.42,ty:t+2}},
 hexa:(g,t,w,H)=>({d:`<path d="${poly([[80,t],[80+w,t+H*.24],[80+w,t+H*.76],[80,t+H],[80-w,t+H*.76],[80-w,t+H*.24]])}" fill="url(#${g})" ${S()}/>`,fy:t+H*.42,hw:w*.75,ty:t+2}),
 star:(g,t,w,H)=>{const R=H*.6,cy=142-R*.81;return{d:`<path d="${star5(80,cy,R,R*.56)}" fill="url(#${g})" ${S()}/>`,fy:cy+2,hw:R*.36,ty:cy-R+4}},
 cloud:(g,t,w,H)=>({d:`<path d="${scallop(80,t+H/2+2,w*1.1,H/2-2,10,1.2)}" fill="url(#${g})" ${S()}/>`,fy:t+H*.45,hw:w*.75,ty:t-2}),
 drop:(g,t,w,H)=>({d:`<path d="M80 ${f(t)} C${f(80+w*.35)} ${f(t+H*.3)} ${f(80+w)} ${f(t+H*.42)} ${f(80+w)} ${f(t+H*.7)} C${f(80+w)} 146 ${f(80-w)} 146 ${f(80-w)} ${f(t+H*.7)} C${f(80-w)} ${f(t+H*.42)} ${f(80-w*.35)} ${f(t+H*.3)} 80 ${f(t)} Z" fill="url(#${g})" ${S()}/>`,fy:t+H*.6,hw:w*.65,ty:t+H*.12}),
 bean:(g,t,w,H)=>({d:`<ellipse cx="80" cy="${f(t+H*.56)}" rx="${f(w*1.2)}" ry="${f(H*.44)}" fill="url(#${g})" ${S()}/>`,fy:t+H*.46,hw:w*.85,ty:t+H*.12}),
 pear:(g,t,w,H)=>({d:`<path d="M80 ${f(t)} C${f(80+w*.75)} ${f(t)} ${f(80+w*.55)} ${f(t+H*.42)} ${f(80+w*.95)} ${f(t+H*.66)} C${f(80+w*1.25)} 142 ${f(80+w*.3)} 142 80 142 C${f(80-w*.3)} 142 ${f(80-w*1.25)} 142 ${f(80-w*.95)} ${f(t+H*.66)} C${f(80-w*.55)} ${f(t+H*.42)} ${f(80-w*.75)} ${f(t)} 80 ${f(t)} Z" fill="url(#${g})" ${S()}/>`,fy:t+H*.42,hw:w*.62,ty:t}),
 diamond:(g,t,w,H)=>({d:`<path d="${poly([[80,t],[80+w*1.1,t+H*.48],[80,142],[80-w*1.1,t+H*.48]])}" fill="url(#${g})" ${S()}/>`,fy:t+H*.42,hw:w*.62,ty:t+3}),
 can:(g,t,w,H)=>({d:`<path d="M${f(80-w)} ${f(t+10)} L${f(80-w)} 134 Q80 148 ${f(80+w)} 134 L${f(80+w)} ${f(t+10)} Z" fill="url(#${g})" ${S()}/><ellipse cx="80" cy="${f(t+10)}" rx="${f(w)}" ry="10" fill="${light('#ffffff',0)}" opacity=".35" ${S()}/>`,fy:t+H*.44,hw:w*.78,ty:t+2}),
 spiky:(g,t,w,H)=>({d:`<path d="${fluff(80,t+H/2+4,H/2-8,14,9)}" fill="url(#${g})" ${S()}/>`,fy:t+H*.5,hw:H*.32,ty:t+4}),
 gear:(g,t,w,H)=>{const cy=t+H/2+2,R=H/2-2;return{d:`<path d="${poly(Array.from({length:40},(_,i)=>{const a=2*Math.PI*i/40,q=(i%5<2)?R:R-9;return [80+q*Math.cos(a),cy+q*Math.sin(a)]}))}" fill="url(#${g})" ${S()}/>`,fy:cy-2,hw:R*.55,ty:t+2}},
 rock:(g,t,w,H)=>({d:`<path d="${poly([[80-w*.2,t],[80+w*.6,t+H*.08],[80+w*1.15,t+H*.45],[80+w*1.05,142],[80-w*1.1,142],[80-w*1.2,t+H*.5],[80-w*.75,t+H*.12]])}" fill="url(#${g})" ${S()}/>`,fy:t+H*.42,hw:w*.75,ty:t+4}),
 ghost:(g,t,w,H)=>({d:`<path d="M${f(80-w)} 140 L${f(80-w)} ${f(t+w)} A${f(w)} ${f(w)} 0 0 1 ${f(80+w)} ${f(t+w)} L${f(80+w)} 140 Q${f(80+w*.75)} 130 ${f(80+w*.5)} 140 Q${f(80+w*.25)} 150 80 140 Q${f(80-w*.25)} 130 ${f(80-w*.5)} 140 Q${f(80-w*.75)} 150 ${f(80-w)} 140 Z" fill="url(#${g})" ${S()}/>`,fy:t+H*.4,hw:w*.7,ty:t,float:1})};

/* Parts. c: the body colour, P: the body ({fy,hw,ty}), s: size, i: rank among the new monsters (0 to 32). */
const legs={
 stub:(c)=>`<ellipse cx="62" cy="146" rx="12" ry="5" fill="${dark(c)}" ${S()}/><ellipse cx="98" cy="146" rx="12" ry="5" fill="${dark(c)}" ${S()}/>`,
 claw:(c)=>[62,98].map(x=>`<path d="M${x} 134 L${x} 144" ${S()} stroke-width="8"/><path d="M${x-10} 148 Q${x-8} 140 ${x} 140 Q${x+8} 140 ${x+10} 148 Z" fill="${dark(c)}" ${S()}/><path d="M${x-4} 148 L${x-5} 151 M${x+4} 148 L${x+5} 151" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>`).join(''),
 spider:(c)=>[0,1,2].map(k=>`<path d="M${50-k*3} ${116+k*6} L${28-k*6} ${120+k*7} L${20-k*4} 147" fill="none" ${S()} stroke-width="5"/><path d="M${110+k*3} ${116+k*6} L${132+k*6} ${120+k*7} L${140+k*4} 147" fill="none" ${S()} stroke-width="5"/>`).join(''),
 wheels:(c)=>[56,104].map(x=>`<circle cx="${x}" cy="142" r="11" fill="#374151" ${S()}/><circle cx="${x}" cy="142" r="4" fill="#D1D5DB" stroke="${OL}" stroke-width="2"/>`).join(''),
 tentacles:(c)=>[46,64,96,114].map((x,k)=>`<path d="M${x} 126 Q${x+(k<2?-8:8)} 140 ${x+(k<2?-2:2)} 148 Q${x+(k<2?-10:10)} 152 ${x+(k<2?-16:16)} 144" fill="none" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M${x} 126 Q${x+(k<2?-8:8)} 140 ${x+(k<2?-2:2)} 148 Q${x+(k<2?-10:10)} 152 ${x+(k<2?-16:16)} 144" fill="none" stroke="${light(c,.15)}" stroke-width="7" stroke-linecap="round"/>`).join(''),
 none:()=>''};
const arms={
 stick:(c,P)=>{const y=P.fy+18,x=P.hw+4;return [-1,1].map(d=>`<path d="M${f(80+d*x)} ${f(y)} L${f(80+d*(x+26))} ${f(y-14)}" ${S()} stroke-width="8"/><circle cx="${f(80+d*(x+28))}" cy="${f(y-15)}" r="8" fill="url(#G)" ${S()}/>`).join('')},
 claw:(c,P)=>{const y=P.fy+18,x=P.hw+4;return [-1,1].map(d=>`<path d="M${f(80+d*x)} ${f(y)} L${f(80+d*(x+24))} ${f(y+4)}" ${S()} stroke-width="9"/><path transform="translate(${f(80+d*(x+30))} ${f(y+2)}) scale(${d} 1)" d="M-8 -2 Q2 -18 14 -8 L4 -4 L14 2 Q2 14 -8 4 Z" fill="${light(c,.25)}" ${S()}/>`).join('')},
 wings:(c,P)=>{const y=P.fy-6;return [-1,1].map(d=>`<path transform="translate(80 ${f(y)}) scale(${d} 1)" d="M${f(P.hw-4)} 6 Q${f(P.hw+30)} -40 ${f(P.hw+62)} -26 Q${f(P.hw+52)} -14 ${f(P.hw+58)} 0 Q${f(P.hw+42)} -6 ${f(P.hw+40)} 10 Q${f(P.hw+26)} 0 ${f(P.hw+16)} 18 Z" fill="${dark(c,.45)}" ${S()}/>`).join('')},
 bwings:(c,P)=>{const y=P.fy;return [-1,1].map(d=>`<g transform="translate(80 ${f(y)}) scale(${d} 1)"><path d="M${f(P.hw-6)} -4 Q${f(P.hw+30)} -56 ${f(P.hw+56)} -30 Q${f(P.hw+60)} -6 ${f(P.hw+4)} 4 Z" fill="${light(c,.35)}" ${S()}/><path d="M${f(P.hw-6)} 6 Q${f(P.hw+40)} 20 ${f(P.hw+34)} 44 Q${f(P.hw+14)} 46 ${f(P.hw-4)} 14 Z" fill="${light(c,.15)}" ${S()}/><circle cx="${f(P.hw+34)}" cy="-26" r="6" fill="#fff" opacity=".8"/></g>`).join('')},
 fins:(c,P)=>{const y=P.fy+16;return [-1,1].map(d=>`<path transform="translate(80 ${f(y)}) scale(${d} 1)" d="M${f(P.hw)} -6 Q${f(P.hw+30)} -4 ${f(P.hw+34)} 18 Q${f(P.hw+16)} 12 ${f(P.hw)} 12 Z" fill="${dark(c,.2)}" ${S()}/>`).join('')},
 leafy:(c,P)=>{const y=P.fy+16;return [-1,1].map(d=>`<path transform="translate(80 ${f(y)}) scale(${d} 1)" d="M${f(P.hw)} 0 Q${f(P.hw+20)} -26 ${f(P.hw+44)} -16 Q${f(P.hw+30)} 10 ${f(P.hw)} 6 Z" fill="#4ADE80" ${S()}/><path transform="translate(80 ${f(y)}) scale(${d} 1)" d="M${f(P.hw+4)} 2 Q${f(P.hw+22)} -10 ${f(P.hw+38)} -14" fill="none" stroke="#166534" stroke-width="2"/>`).join('')},
 panels:(c,P)=>{const y=P.fy+8;return [-1,1].map(d=>`<g transform="translate(80 ${f(y)}) scale(${d} 1)"><path d="M${f(P.hw)} 0 L${f(P.hw+12)} 0" ${S()} stroke-width="5"/><rect x="${f(P.hw+12)}" y="-16" width="34" height="32" rx="3" fill="#1D4ED8" ${S()}/><path d="M${f(P.hw+23)} -16 V16 M${f(P.hw+35)} -16 V16 M${f(P.hw+12)} 0 H${f(P.hw+46)}" stroke="#93C5FD" stroke-width="2"/></g>`).join('')},
 none:()=>''};
// head parts: drawn before the body (their foot hides behind it) or after it (they sit on top)
const crown=(y,s,big)=>`<g transform="translate(80 ${f(y)}) scale(${s})"><path d="M-22 4 L-26 -18 L-12 -6 L0 -24 L12 -6 L26 -18 L22 4 Z" fill="#F5C542" ${S()}/>${big?'<circle cx="0" cy="-24" r="4" fill="#EF4444" stroke="#2A2340" stroke-width="2"/><circle cx="-26" cy="-18" r="3" fill="#60A5FA" stroke="#2A2340" stroke-width="1.5"/><circle cx="26" cy="-18" r="3" fill="#60A5FA" stroke="#2A2340" stroke-width="1.5"/>':''}<rect x="-22" y="-2" width="44" height="7" rx="2" fill="#E9B52A" stroke="#2A2340" stroke-width="2"/></g>`;
const headBefore={
 horns:(c,P)=>[-1,1].map(d=>`<path d="M${f(80+d*14)} ${f(P.ty+14)} Q${f(80+d*30)} ${f(P.ty-10)} ${f(80+d*22)} ${f(P.ty-26)} Q${f(80+d*20)} ${f(P.ty-6)} ${f(80+d*4)} ${f(P.ty+10)} Z" fill="#F3E6C8" ${S()}/>`).join(''),
 horn1:(c,P)=>`<path d="M72 ${f(P.ty+10)} L80 ${f(P.ty-30)} L88 ${f(P.ty+10)} Z" fill="#FDE68A" ${S()}/><path d="M75 ${f(P.ty-2)} L85 ${f(P.ty-6)} M77 ${f(P.ty-14)} L83 ${f(P.ty-17)}" stroke="#D97706" stroke-width="2"/>`,
 antennae:(c,P)=>[-1,1].map(d=>`<path d="M${f(80+d*10)} ${f(P.ty+8)} Q${f(80+d*14)} ${f(P.ty-14)} ${f(80+d*24)} ${f(P.ty-22)}" fill="none" ${S()}/><circle cx="${f(80+d*25)}" cy="${f(P.ty-24)}" r="5" fill="#F472B6" stroke="${OL}" stroke-width="2"/>`).join(''),
 ears:(c,P)=>[-1,1].map(d=>`<circle cx="${f(80+d*(P.hw+2))}" cy="${f(P.ty+12)}" r="14" fill="url(#G)" ${S()}/><circle cx="${f(80+d*(P.hw+2))}" cy="${f(P.ty+12)}" r="7" fill="#F9A8D4"/>`).join(''),
 pointy:(c,P)=>[-1,1].map(d=>`<path d="M${f(80+d*(P.hw-14))} ${f(P.ty+16)} L${f(80+d*(P.hw+8))} ${f(P.ty-16)} L${f(80+d*(P.hw+6))} ${f(P.ty+22)} Z" fill="url(#G)" ${S()}/><path d="M${f(80+d*(P.hw-4))} ${f(P.ty+14)} L${f(80+d*(P.hw+5))} ${f(P.ty-6)} L${f(80+d*(P.hw+4))} ${f(P.ty+16)} Z" fill="#F9A8D4"/>`).join(''),
 spikes:(c,P)=>[-2,-1,0,1,2].map(k=>`<path d="M${f(80+k*13-7)} ${f(P.ty+12+Math.abs(k)*4)} L${f(80+k*15)} ${f(P.ty-14+Math.abs(k)*7)} L${f(80+k*13+7)} ${f(P.ty+12+Math.abs(k)*4)} Z" fill="${dark(c,.3)}" ${S()}/>`).join(''),
 mohawk:(c,P)=>`<path d="M62 ${f(P.ty+10)} L64 ${f(P.ty-12)} L71 ${f(P.ty-2)} L76 ${f(P.ty-22)} L82 ${f(P.ty-4)} L89 ${f(P.ty-20)} L92 ${f(P.ty-2)} L99 ${f(P.ty-10)} L98 ${f(P.ty+10)} Z" fill="#EF4444" ${S()}/>`,
 crystals:(c,P)=>[[-16,-14,-18],[0,-30,0],[16,-14,18]].map(([x,h,r])=>`<path transform="rotate(${r} ${80+x} ${f(P.ty+8)})" d="M${f(80+x-7)} ${f(P.ty+10)} L${f(80+x-6)} ${f(P.ty+h+8)} L${f(80+x)} ${f(P.ty+h)} L${f(80+x+6)} ${f(P.ty+h+8)} L${f(80+x+7)} ${f(P.ty+10)} Z" fill="#A5F3FC" ${S()}/>`).join(''),
 sprout:(c,P)=>`<path d="M80 ${f(P.ty+6)} L80 ${f(P.ty-14)}" stroke="#15803D" stroke-width="4" stroke-linecap="round"/><path d="M80 ${f(P.ty-12)} Q66 ${f(P.ty-30)} 58 ${f(P.ty-18)} Q68 ${f(P.ty-8)} 80 ${f(P.ty-12)} Z M80 ${f(P.ty-12)} Q94 ${f(P.ty-30)} 102 ${f(P.ty-18)} Q92 ${f(P.ty-8)} 80 ${f(P.ty-12)} Z" fill="#4ADE80" ${S()}/>`,
 palm:(c,P)=>`<path d="M80 ${f(P.ty+6)} Q82 ${f(P.ty-10)} 80 ${f(P.ty-22)}" fill="none" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>${[-150,-110,-70,-30].map(a=>`<path transform="rotate(${a+90} 80 ${f(P.ty-22)})" d="M80 ${f(P.ty-22)} Q90 ${f(P.ty-48)} 80 ${f(P.ty-60)} Q72 ${f(P.ty-46)} 80 ${f(P.ty-22)} Z" fill="#22C55E" ${S()}/>`).join('')}`,
 coral:(c,P)=>`<path d="M80 ${f(P.ty+6)} L80 ${f(P.ty-20)} M80 ${f(P.ty-8)} L68 ${f(P.ty-20)} L66 ${f(P.ty-30)} M80 ${f(P.ty-14)} L92 ${f(P.ty-24)} L96 ${f(P.ty-32)}" fill="none" stroke="${OL}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M80 ${f(P.ty+6)} L80 ${f(P.ty-20)} M80 ${f(P.ty-8)} L68 ${f(P.ty-20)} L66 ${f(P.ty-30)} M80 ${f(P.ty-14)} L92 ${f(P.ty-24)} L96 ${f(P.ty-32)}" fill="none" stroke="#FB923C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
 flame:(c,P)=>`<path d="M80 ${f(P.ty+8)} Q60 ${f(P.ty-2)} 70 ${f(P.ty-22)} Q72 ${f(P.ty-12)} 78 ${f(P.ty-12)} Q74 ${f(P.ty-30)} 86 ${f(P.ty-40)} Q86 ${f(P.ty-22)} 94 ${f(P.ty-20)} Q100 ${f(P.ty)} 80 ${f(P.ty+8)} Z" fill="#F97316" ${S()}/><path d="M80 ${f(P.ty+4)} Q72 ${f(P.ty-4)} 78 ${f(P.ty-14)} Q82 ${f(P.ty-6)} 86 ${f(P.ty-10)} Q88 ${f(P.ty)} 80 ${f(P.ty+4)} Z" fill="#FDE047"/>`,
 spout:(c,P)=>`<path d="M74 ${f(P.ty+8)} Q70 ${f(P.ty-20)} 62 ${f(P.ty-34)} M86 ${f(P.ty+8)} Q90 ${f(P.ty-20)} 98 ${f(P.ty-34)} M80 ${f(P.ty+8)} L80 ${f(P.ty-42)}" fill="none" stroke="#38BDF8" stroke-width="6" stroke-linecap="round"/>${[[62,-36],[98,-36],[80,-46],[70,-48],[90,-48]].map(([x,y])=>`<circle cx="${x}" cy="${f(P.ty+y)}" r="4" fill="#BAE6FD" stroke="${OL}" stroke-width="1.5"/>`).join('')}`};
const headAfter={
 crownS:(c,P)=>crown(P.ty-2,.85),
 crownB:(c,P)=>crown(P.ty-4,1.15,1),
 snow:(c,P)=>`<path d="M${f(80-P.hw*.95)} ${f(P.ty+16)} Q${f(80-P.hw)} ${f(P.ty-2)} 80 ${f(P.ty-4)} Q${f(80+P.hw)} ${f(P.ty-2)} ${f(80+P.hw*.95)} ${f(P.ty+16)} Q${f(80+P.hw*.6)} ${f(P.ty+10)} ${f(80+P.hw*.4)} ${f(P.ty+18)} Q${f(80+P.hw*.1)} ${f(P.ty+10)} 80 ${f(P.ty+16)} Q${f(80-P.hw*.3)} ${f(P.ty+8)} ${f(80-P.hw*.5)} ${f(P.ty+18)} Q${f(80-P.hw*.7)} ${f(P.ty+10)} ${f(80-P.hw*.95)} ${f(P.ty+16)} Z" fill="#F8FAFC" ${S()}/>`,
 propeller:(c,P)=>`<path d="M62 ${f(P.ty+8)} Q62 ${f(P.ty-12)} 80 ${f(P.ty-12)} Q98 ${f(P.ty-12)} 98 ${f(P.ty+8)} Z" fill="#60A5FA" ${S()}/><path d="M80 ${f(P.ty-12)} L80 ${f(P.ty-20)}" ${S()}/><path d="M80 ${f(P.ty-21)} Q66 ${f(P.ty-28)} 60 ${f(P.ty-22)} Q66 ${f(P.ty-16)} 80 ${f(P.ty-21)} Z M80 ${f(P.ty-21)} Q94 ${f(P.ty-14)} 100 ${f(P.ty-20)} Q94 ${f(P.ty-26)} 80 ${f(P.ty-21)} Z" fill="#F87171" ${S()}/>`,
 flask:(c,P)=>`<path d="M74 ${f(P.ty-26)} L74 ${f(P.ty-14)} L64 ${f(P.ty+4)} Q62 ${f(P.ty+10)} 68 ${f(P.ty+10)} L92 ${f(P.ty+10)} Q98 ${f(P.ty+10)} 96 ${f(P.ty+4)} L86 ${f(P.ty-14)} L86 ${f(P.ty-26)} Z" fill="#E0F2FE" ${S()}/><path d="M67 ${f(P.ty+2)} L93 ${f(P.ty+2)} L96 ${f(P.ty+8)} L64 ${f(P.ty+8)} Z" fill="#A3E635"/><circle cx="76" cy="${f(P.ty-34)}" r="3" fill="#A3E635" stroke="${OL}" stroke-width="1.5"/><circle cx="84" cy="${f(P.ty-42)}" r="4" fill="#A3E635" stroke="${OL}" stroke-width="1.5"/>`,
 flower:(c,P)=>`<g>${[0,60,120,180,240,300].map(a=>`<ellipse cx="80" cy="${f(P.ty-16)}" rx="6" ry="10" transform="rotate(${a} 80 ${f(P.ty-6)})" fill="#fff" stroke="${OL}" stroke-width="2"/>`).join('')}<circle cx="80" cy="${f(P.ty-6)}" r="7" fill="#FDE047" stroke="${OL}" stroke-width="2"/></g>`};
const patterns={
 sym:(c,P,a)=>{const y=Math.min(P.fy+44,131);return `<circle cx="80" cy="${f(y)}" r="12" fill="#fff" stroke="${OL}" stroke-width="2.5"/>`+txt(80,y+1,a,a.length>1?12:17,dark(c,.4),0)},
 spots:(c,P)=>[[-.7,-.5,6],[.75,-.2,8],[-.5,.9,5],[.6,1,6]].map(([x,y,r])=>`<circle cx="${f(80+x*P.hw)}" cy="${f(P.fy+y*22)}" r="${r}" fill="${light(c,.35)}" opacity=".85"/>`).join(''),
 stripes:(c,P)=>[26,36,46].map(dy=>`<path d="M${f(80-P.hw*.8)} ${f(P.fy+dy)} Q80 ${f(P.fy+dy+6)} ${f(80+P.hw*.8)} ${f(P.fy+dy)}" fill="none" stroke="${dark(c,.3)}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`).join(''),
 belly:(c,P)=>`<ellipse cx="80" cy="${f(P.fy+38)}" rx="${f(P.hw*.7)}" ry="14" fill="${light(c,.5)}" opacity=".9"/>`,
 dice:(c,P)=>[[-1,-1],[0,0],[1,1],[1,-1],[-1,1]].map(([x,y])=>`<circle cx="${f(80+x*13)}" cy="${f(P.fy+40+y*9)}" r="4.5" fill="${OL}"/>`).join(''),
 dots:(c,P)=>Array.from({length:9},(_,k)=>`<circle cx="${f(80+((k%3)-1)*P.hw*.55)}" cy="${f(P.fy+28+Math.floor(k/3)*10)}" r="3" fill="${dark(c,.35)}"/>`).join(''),
 grid:(c,P)=>{const y0=P.fy+28,l=80-P.hw*.6,r=80+P.hw*.6;let s=`<rect x="${f(l)}" y="${f(y0)}" width="${f(r-l)}" height="22" rx="3" fill="#fff" opacity=".85" stroke="${OL}" stroke-width="2"/>`;for(let x=l+7;x<r-2;x+=7)s+=`<path d="M${f(x)} ${f(y0)} V${f(y0+22)}" stroke="#93C5FD" stroke-width="1"/>`;return s+`<path d="M${f(l)} ${f(y0+11)} H${f(r)}" stroke="#93C5FD" stroke-width="1"/><path d="M${f(l+4)} ${f(y0+18)} L${f(80)} ${f(y0+5)} L${f(r-4)} ${f(y0+14)}" fill="none" stroke="#EF4444" stroke-width="2"/>`},
 ruler:(c,P)=>{const y=P.fy+32,l=80-P.hw*.8,r=80+P.hw*.8;let s=`<rect x="${f(l)}" y="${f(y)}" width="${f(r-l)}" height="14" rx="2" fill="#FEF3C7" stroke="${OL}" stroke-width="2"/>`;for(let x=l+5,k=0;x<r-2;x+=5,k++)s+=`<path d="M${f(x)} ${f(y)} V${f(y+(k%2?4:7))}" stroke="${OL}" stroke-width="1.2"/>`;return s},
 clock:(c,P)=>{const y=P.fy+38;return `<circle cx="80" cy="${f(y)}" r="15" fill="#fff" stroke="${OL}" stroke-width="2.5"/>${[0,1,2,3].map(k=>`<circle cx="${f(80+11*Math.cos(k*Math.PI/2))}" cy="${f(y+11*Math.sin(k*Math.PI/2))}" r="1.6" fill="${OL}"/>`).join('')}<path d="M80 ${f(y)} L80 ${f(y-9)} M80 ${f(y)} L87 ${f(y+3)}" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>`},
 spiral:(c,P)=>{const y=P.fy+38;let d='';for(let k=0;k<=36;k++){const a=k*.5,r=1+k*.38;d+=(k?' L':'M')+f(80+r*Math.cos(a))+' '+f(y+r*Math.sin(a))}return `<path d="${d}" fill="none" stroke="${dark(c,.35)}" stroke-width="3" stroke-linecap="round"/>`},
 cracks:(c,P)=>`<path d="M${f(80-P.hw*.6)} ${f(P.fy+22)} L${f(80-P.hw*.4)} ${f(P.fy+34)} L${f(80-P.hw*.55)} ${f(P.fy+44)} M${f(80+P.hw*.5)} ${f(P.fy+26)} L${f(80+P.hw*.3)} ${f(P.fy+38)} M${f(80+P.hw*.1)} ${f(P.fy+46)} L${f(80+P.hw*.25)} ${f(P.fy+52)}" fill="none" stroke="${OL}" stroke-width="2.2" opacity=".55" stroke-linecap="round"/>`,
 scales:(c,P)=>[0,1,2].map(r=>[-1,0,1].map(k=>`<path d="M${f(80+k*14-7+r%2*7)} ${f(P.fy+28+r*9)} Q${f(80+k*14+r%2*7)} ${f(P.fy+36+r*9)} ${f(80+k*14+7+r%2*7)} ${f(P.fy+28+r*9)}" fill="none" stroke="${dark(c,.3)}" stroke-width="2.5"/>`).join('')).join(''),
 waves:(c,P)=>[28,38].map(dy=>`<path d="M${f(80-P.hw*.8)} ${f(P.fy+dy)} q7 -6 14 0 t14 0 t14 0 t14 0" fill="none" stroke="${light(c,.55)}" stroke-width="3.5" stroke-linecap="round"/>`).join(''),
 dunes:(c,P)=>`<path d="M${f(80-P.hw*.9)} ${f(P.fy+40)} Q${f(80-P.hw*.4)} ${f(P.fy+26)} 80 ${f(P.fy+38)} Q${f(80+P.hw*.4)} ${f(P.fy+28)} ${f(80+P.hw*.9)} ${f(P.fy+40)}" fill="none" stroke="${dark(c,.25)}" stroke-width="3.5" stroke-linecap="round"/>`,
 shine:(c,P)=>`<path d="M${f(80-P.hw*.7)} ${f(P.fy-14)} L${f(80-P.hw*.4)} ${f(P.fy-30)} M${f(80-P.hw*.5)} ${f(P.fy-6)} L${f(80-P.hw*.25)} ${f(P.fy-20)}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
 stars:(c,P)=>[[-.7,30,5],[.6,26,4],[0,44,4],[.75,46,3]].map(([x,y,r])=>`<path d="${star5(80+x*P.hw,P.fy+y,r,r*.45)}" fill="#FDE047"/>`).join(''),
 craters:(c,P)=>[[-.6,28,7],[.55,22,5],[.2,42,6]].map(([x,y,r])=>`<circle cx="${f(80+x*P.hw)}" cy="${f(P.fy+y)}" r="${r}" fill="${dark(c,.18)}" stroke="${dark(c,.35)}" stroke-width="1.5"/>`).join(''),
 atom:(c,P)=>{const y=P.fy+38;return [0,60,120].map(a=>`<ellipse cx="80" cy="${f(y)}" rx="16" ry="6" transform="rotate(${a} 80 ${f(y)})" fill="none" stroke="#fff" stroke-width="2.2"/>`).join('')+`<circle cx="80" cy="${f(y)}" r="4" fill="#F472B6" stroke="${OL}" stroke-width="1.5"/>`},
 compass:(c,P)=>{const y=P.fy+38;return `<circle cx="80" cy="${f(y)}" r="14" fill="#fff" stroke="${OL}" stroke-width="2.5"/><path d="M80 ${f(y-11)} L84 ${f(y)} L80 ${f(y+11)} L76 ${f(y)} Z" fill="#EF4444" stroke="${OL}" stroke-width="1.2"/><path d="M80 ${f(y)} L84 ${f(y)} L80 ${f(y+11)} L76 ${f(y)} Z" fill="#94A3B8"/>`},
 continents:(c,P)=>`<path d="M${f(80-P.hw*.7)} ${f(P.fy+24)} q8 -6 14 2 q6 8 -2 14 q-10 4 -12 -16 Z M${f(80+P.hw*.2)} ${f(P.fy+30)} q10 -8 18 0 q2 12 -8 16 q-8 0 -10 -16 Z" fill="#15803D" opacity=".75"/>`,
 ruled:(c,P)=>{const l=80-P.hw*.7,r=80+P.hw*.7;return `<rect x="${f(l)}" y="${f(P.fy+26)}" width="${f(r-l)}" height="26" rx="3" fill="#fff" stroke="${OL}" stroke-width="2"/>`+[33,40,47].map(dy=>`<path d="M${f(l+4)} ${f(P.fy+dy)} H${f(r-4)}" stroke="#93C5FD" stroke-width="1.5"/>`).join('')+`<path d="M${f(l+6)} ${f(P.fy+38)} q4 -6 8 0 t8 0 t8 0" fill="none" stroke="#1D4ED8" stroke-width="1.6"/>`},
 drum:(c,P)=>[-1,0,1].map(k=>`<path d="M${f(80+k*16-8)} ${f(P.fy+26)} L${f(80+k*16+8)} ${f(P.fy+50)} M${f(80+k*16+8)} ${f(P.fy+26)} L${f(80+k*16-8)} ${f(P.fy+50)}" stroke="#FDE68A" stroke-width="2.5"/>`).join(''),
 none:()=>''};
const ex={
 aura:(c)=>`<circle cx="80" cy="84" r="80" fill="${c}" opacity=".16"/><circle cx="80" cy="84" r="66" fill="${c}" opacity=".12"/>`,
 cape:(c,P)=>`<path d="M${f(80-P.hw-6)} ${f(P.fy-6)} Q${f(80-P.hw-30)} 110 ${f(80-P.hw-26)} 148 L${f(80+P.hw+26)} 148 Q${f(80+P.hw+30)} 110 ${f(80+P.hw+6)} ${f(P.fy-6)} Z" fill="#B91C1C" ${S()}/>`,
 tail:(c)=>`<path d="M112 130 Q150 136 148 104 L158 98 L146 92 L140 102 Q142 122 110 118 Z" fill="url(#G)" ${S()}/>`,
 trail:(c)=>[[96,44,150,-4,10,'#FDBA74'],[106,58,162,22,8,'#FDE047'],[100,74,156,52,6,'#FB923C']].map(([x1,y1,x2,y2,w,col])=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${OL}" stroke-width="${w+5}" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`).join(''),
 ringB:(c,P)=>`<path d="M14 ${f(P.fy+14)} Q80 ${f(P.fy-22)} 146 ${f(P.fy+14)}" fill="none" stroke="${OL}" stroke-width="8"/><path d="M14 ${f(P.fy+14)} Q80 ${f(P.fy-22)} 146 ${f(P.fy+14)}" fill="none" stroke="#FDE68A" stroke-width="4.5"/>`,
 ringF:(c,P)=>`<path d="M14 ${f(P.fy+14)} Q80 ${f(P.fy+46)} 146 ${f(P.fy+14)}" fill="none" stroke="${OL}" stroke-width="8"/><path d="M14 ${f(P.fy+14)} Q80 ${f(P.fy+46)} 146 ${f(P.fy+14)}" fill="none" stroke="#FDE68A" stroke-width="4.5"/>`,
 shell:(c)=>`<circle cx="104" cy="96" r="30" fill="#F59E0B" ${S()}/><path d="M104 96 m-4 0 a4 4 0 1 1 8 0 a10 10 0 1 1 -18 2 a16 16 0 1 1 30 -4 a22 22 0 1 1 -38 8" fill="none" stroke="${OL}" stroke-width="2.5"/>`,
 floaters:(c,P,a)=>[[14,30,-14],[146,40,12],[22,108,8]].map(([x,y,r])=>`<g transform="rotate(${r} ${x} ${y})">${txt(x,y,a,22,'#F5C542')}</g>`).join(''),
 bolt:()=>bolt(16,34,1.2)+bolt(146,46,1.1),
 bubbles:()=>[[20,40,7],[30,20,4],[142,30,6],[150,56,4]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#E0F2FE" opacity=".85" stroke="${OL}" stroke-width="1.6"/><circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.3}" fill="#fff"/>`).join(''),
 notes:()=>txt(18,40,'♪',30,'#F472B6')+txt(146,30,'♫',28,'#60A5FA')+txt(140,112,'♪',22,'#FBBF24'),
 waves:()=>waves(14,86,-1,'#14B8A6')+waves(146,86,1,'#14B8A6'),
 speech:(c,P,a)=>`<rect x="100" y="0" width="${Math.max(36,a.length*10+16)}" height="26" rx="13" fill="#fff" ${S()}/><path d="M110 26 L104 36 L120 26" fill="#fff" ${S()}/>`+txt(100+Math.max(36,a.length*10+16)/2,13.5,a,13,'#2A2340',0),
 hail:()=>[[20,30],[36,12],[140,20],[150,48],[128,6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#E0F2FE" stroke="${OL}" stroke-width="1.8"/>`).join(''),
 stars:()=>[[16,24,6],[148,18,5],[150,100,4],[10,96,4]].map(([x,y,r])=>`<path d="${star5(x,y,r,r*.45)}" fill="#FDE047" stroke="${OL}" stroke-width="1"/>`).join('')};

/* One line per monster, in order from the weakest to the fiercest (index.html spreads the ten drawn by hand among them). */
const SPEC={
 maths:[
  'hexa #F59E0B 2 horns stick stub sym:6 -','ball #38BDF8 1 antennae none stub sym:+ floaters:+','tri #F472B6 3 pointy stick claw sym:3 -',
  'box #F8FAFC 2 none stick stub dice -','star #FBBF24 2 none stick none none floaters:★','drop #A78BFA 2 antennae stick stub sym:÷ -',
  'egg #F87171 2 pointy stick stub sym:% -','egg #FDE68A 1 none none stub sym:0 floaters:0','bean #34D399 2 ears stick stub sym:½ -',
  'tri #6366F1 2 horns stick claw grid -','box #FCD34D 2 antennae stick stub ruler -','diamond #EC4899 4 none stick stub sym:2 -',
  'star #8B5CF6 2 horns stick claw sym:× floaters:×','bean #22C55E 2 spikes stick claw grid tail','diamond #0EA5E9 2 horn1 stick claw sym:4 -',
  'can #94A3B8 2 propeller stick wheels sym:8 -','ball #84CC16 2 sprout stick stub sym:π -','tri #F97316 2 spikes claw claw ruler -',
  'ghost #C4B5FD 2 none fins none stars stars','hexa #4F46E5 3 crownS stick claw grid cape','bean #10B981 2 spikes stick claw sym:9 tail',
  'cloud #60A5FA 2 antennae stick stub sym:= floaters:+','box #F43F5E 2 horns claw claw sym:− -','box #A855F7 2 ears stick stub grid floaters:×',
  'spiky #FACC15 3 none none stub dots floaters:0','hexa #14B8A6 2 horns wings claw sym:12 -','ball #E879F9 2 horn1 stick stub spiral -',
  'pear #FB923C 2 antennae stick claw ruler -','ball #FEF3C7 2 antennae stick stub clock -','diamond #7C3AED 3 crownS wings claw sym:x aura,cape',
  'drop #DB2777 2 horns wings claw sym:√ -','box #312E81 2 spikes claw claw dice aura','hexa #BE185D 3 spikes wings claw sym:∑ aura','diamond #0F172A 2 horns claw claw grid bolt','star #B91C1C 2 horn1 wings claw sym:% aura',
  'spiky #4C1D95 3 horns wings claw sym:√ stars','box #111827 3 crownS wings claw dice aura,cape','star #6D28D9 3 crownB wings claw sym:∞ aura,cape,stars'],
 science:[
  'spiky #F472B6 1 none none none spots -','cloud #86EFAC 2 none none none spots bubbles','bean #B45309 2 antennae stick spider stripes -',
  'egg #F9A8D4 2 antennae bwings stub spots -','drop #22D3EE 2 antennae bwings none stripes -','ball #FDE047 2 flower stick stub spots -',
  'cloud #CBD5E1 2 none none none none hail','tri #F0ABFC 3 none stick stub stars -','box #EF4444 2 antennae stick wheels none bolt',
  'can #0EA5E9 3 crownS claw wheels grid -','ball #60A5FA 2 none none stub atom -','ball #34D399 2 antennae stick stub spots bubbles',
  'box #9CA3AF 2 antennae claw wheels grid bolt','gear #F59E0B 2 none stick stub none -','pear #A78BFA 2 flask stick stub spots bubbles',
  'ball #67E8F9 1 none fins none none bubbles','tri #FACC15 2 mohawk stick claw none bolt','ball #E5E7EB 2 none none none craters stars',
  'drop #FB923C 2 flame none none none trail','ball #4338CA 3 crownS stick claw stars ring,cape','cloud #C084FC 2 horns none none stars aura',
  'box #94A3B8 2 antennae panels none grid -','rock #78716C 2 flame none none craters trail','rock #D6D3D1 2 spikes stick claw spiral -',
  'bean #16A34A 2 spikes stick claw belly tail','diamond #67E8F9 2 crystals stick stub shine -','can #F43F5E 1 antennae claw wheels grid bolt',
  'ball #1E1B4B 2 none none none stars ring,aura','star #F97316 2 none none none none aura,stars','rock #57534E 3 crownS claw stub craters aura,cape',
  'spiky #A855F7 3 horns wings claw stars aura','star #22D3EE 3 horns wings claw none bolt,aura','star #DB2777 3 horns wings claw stars aura','can #DC2626 2 horns claw wheels grid bolt,aura','spiky #22D3EE 3 mohawk wings claw none bolt',
  'pear #7C3AED 3 flask wings claw spots bubbles,aura','ball #0F172A 3 crownS wings claw stars ring,aura,cape','ball #312E81 3 crownB wings claw stars ring,aura,cape'],
 geo:[
  'rock #A8A29E 2 none none stub cracks -','egg #FDBA74 2 antennae none none none shell','ghost #22C55E 2 sprout fins none none bubbles',
  'bean #FCD34D 2 none none none dunes -','pear #84CC16 2 palm stick stub belly -','box #BAE6FD 2 none stick stub shine -',
  'star #E0F2FE 2 snow stick none none floaters:❄','ball #FB7185 2 coral fins none spots bubbles','pear #A16207 2 sprout leafy stub stripes -',
  'ball #0EA5E9 3 crownS stick stub compass -','egg #F0ABFC 2 none none tentacles spots bubbles','box #E0F2FE 2 snow claw stub none floaters:❄',
  'pear #15803D 2 sprout leafy stub stripes -','drop #38BDF8 2 none fins none waves -','rock #A8A29E 2 spout stick stub cracks -',
  'tri #F8FAFC 2 snow claw stub cracks floaters:❄','ghost #0EA5E9 2 mohawk fins none waves bubbles','pear #FBBF24 2 none stick stub dunes -',
  'drop #22D3EE 2 palm stick none waves -','diamond #7DD3FC 3 crownS claw stub shine cape','tri #475569 2 snow stick claw cracks -',
  'rock #EA580C 2 horns stick claw stripes -','diamond #A78BFA 2 crystals stick claw cracks -','ball #2DD4BF 2 palm fins none waves -',
  'pear #92400E 2 sprout leafy stub stripes -','tri #166534 2 spikes leafy claw scales -','cloud #34D399 2 none none none stars aura,stars',
  'rock #DC2626 2 flame claw claw cracks aura','ball #22C55E 2 horns stick stub continents -','ghost #1D4ED8 3 crownS fins tentacles waves cape,bubbles',
  'bean #14B8A6 3 crystals wings claw spots -','tri #64748B 3 snow claw claw cracks aura','rock #7C2D12 3 horns claw claw cracks aura','cloud #475569 3 mohawk wings none none bolt,aura','diamond #BAE6FD 3 crystals wings claw shine floaters:❄',
  'tri #B91C1C 3 flame wings claw cracks aura','ghost #1E3A8A 3 crownS wings tentacles waves cape,bolt','ball #16A34A 3 crownB wings claw continents ring,aura,cape'],
 // dictation monsters wear their language's hat: no crown on them
 dictee:[
  'egg #2DD4BF 2 none stick stub sym:é -','drop #5EEAD4 2 none none stub sym:, -','ball #F59E0B 2 ears stick stub sym:ç -',
  'bean #14B8A6 2 antennae stick claw sym:ë waves','box #0D9488 2 horns stick stub sym:A -','tri #FB923C 2 none stick stub sym:\' notes',
  'ball #F472B6 4 none none stub dots -','cloud #A78BFA 2 ears none none none speech:?!','ghost #94A3B8 2 none fins none sym:h -',
  'box #7C3AED 3 horns stick stub sym:Z cape','egg #22C55E 2 antennae stick stub sym:ba -','can #EF4444 2 none stick wheels sym:er -',
  'star #FBBF24 2 none stick stub sym:s floaters:s','box #EC4899 2 ears stick stub stripes notes','ball #38BDF8 2 pointy stick stub none notes',
  'spiky #84CC16 2 none none stub sym:B floaters:A','cloud #F472B6 2 mohawk stick claw spiral -','box #F8FAFC 2 antennae stick wheels ruled -',
  'box #2563EB 2 horns stick stub sym:D -','hexa #1E3A8A 3 horns stick claw sym:G cape,aura','egg #F97316 3 ears stick stub sym:O waves',
  'diamond #0EA5E9 2 horns stick claw sym:K -','tri #E11D48 2 spikes stick claw sym:! -','bean #A3E635 2 antennae stick spider stripes -',
  'cloud #FDE68A 2 none none none none speech:«_»','box #8B5CF6 2 spikes stick stub ruled -','star #14B8A6 2 horn1 wings claw sym:? -',
  'pear #F59E0B 2 pointy stick stub none waves,speech:OH_!','can #DC2626 2 spikes claw stub drum notes','diamond #0F766E 3 horns wings claw sym:A cape,aura',
  'spiky #EA580C 3 horns stick claw none notes,waves','tri #BE123C 3 spikes wings claw sym:!! bolt,waves','cloud #C2410C 3 horns wings claw none speech:BLA_!,waves','box #475569 3 spikes claw claw sym:X bolt','hexa #7E22CE 3 horn1 wings claw sym:Z aura,notes',
  'spiky #B91C1C 3 horns wings claw none bolt,waves,aura','diamond #1E293B 3 spikes wings claw sym:!? aura,cape','star #134E4A 3 horn1 wings claw sym:Ω aura,cape,stars']};

const NAMES2={
 maths:['Hexagor','Plusbulle','Triplouf','Dézinzin','Étoilix','Divizou','Pourcentor','Zérovo','Fractionnette','Capitaine Compas',
  'Règlemine','Pairimpair','Multiplix','Calculodon','Losangor','Cylindrok','Pistache-Pi','Équerrex','Demi-Lune','Général Géomètre',
  'Chiffrozaure','Sommator','Soustracto','Tablix','Millionix','Dodécator','Spiralix','Kilomètrus','Horlogor','Amiral Algèbre',
  'Hyperbolix','Gigacube','Sigmator','Théorémus','Exponentor','Algorithmor','Duc Diviseur','Empereur Calculus'],
 science:['Virussou','Amibor','Fourmidable','Papillor','Libellor','Pollenix','Grêlor','Prismor','Aimantor','Capitaine Microscope',
  'Atomix','Moléculor','Robotik','Engrenor','Fiolor','Bulleur','Électrix','Lunor','Cométor','Général Galaxie',
  'Nébulor','Satellix','Météorix','Fossilor','Dinosaurus','Cristallix','Laserus','Gravitor','Novastor','Amiral Astéro',
  'Quasarix','Pulsator','Supernovix','Magnétor','Plasmator','Chimérix','Duc Galactique','Empereur Univers'],
 geo:['Galetou','Coquillor','Algueron','Dunor','Palmiflor','Glaçonnet','Flocor','Corailleur','Mangrovor','Capitaine Boussole',
  'Méduzon','Banquisor','Lianor','Cascador','Geyserix','Avalanchor','Vaguelor','Désertor','Oasix','Général Glacier',
  'Fjordor','Canyonix','Stalactor','Atollix','Baobabor','Séquoïor','Aurorix','Magmator','Continentor','Amiral Océan',
  'Archipélor','Himalayor','Séismor','Typhonix','Glaciator','Volcanaute','Duc des Tempêtes','Empereur Planétaire'],
 dictee:['Accentor','Virgulon','Cédillou','Trémolo','Majuscor','Apostrofou','Pointillé','Homophonix','Muettor','Capitaine Grimoire',
  'Syllabus','Conjugator','Plurielix','Accordéon','Rimailleur','Alphabête','Gribouillor','Ratureur','Dicodingue','Général Grammaire',
  'Voyellor','Consonnix','Ponctuor','Tiretix','Guillemor','Paragraphon','Orthographix','Hurlemot','Tintamarre','Amiral Alphabet',
  'Charivari','Raffutor','Bavardor','Orthogrognon','Dictatrix','Tonitruor','Duc Brouhaha','Empereur Vocabulus'],
 en:['Accento','Commaroo','Squiggle','Dotty','Capitalor','Apostrophus','Dot-a-lot','Homophonix','Silentium','Captain Spellbook',
  'Syllablob','Verbinator','Pluralizer','Squeezebox','Rhymezilla','Alphabeast','Scribbler','Eraserus','Dictionutty','General Grammar',
  'Vowelor','Consonox','Punctuor','Hyphenator','Quotus','Paragrump','Spellosaurus','Hollerword','Din-a-saur','Admiral Alphabet',
  'Racketron','Ruckus','Blabberon','Grumpspell','Dictatrix','Thunderword','Duke Hubbub','Emperor Vocabulus'],
 zh:['小点点 (xiǎo diǎndiǎn)','逗号怪 (dòuhào guài)','句号球 (jùhào qiú)','拼音精 (pīnyīn jīng)','声调王子 (shēngdiào wángzǐ)','偏旁怪 (piānpáng guài)','笔画虫 (bǐhuà chóng)','同音怪 (tóngyīn guài)','错字精 (cuòzì jīng)','字典队长 (zìdiǎn duìzhǎng)',
  '音节怪 (yīnjié guài)','部首兽 (bùshǒu shòu)','生字龙 (shēngzì lóng)','手风琴怪 (shǒufēngqín guài)','押韵怪 (yāyùn guài)','字母兽 (zìmǔ shòu)','涂鸦怪 (túyā guài)','橡皮怪 (xiàngpí guài)','词语迷 (cíyǔ mí)','语法将军 (yǔfǎ jiāngjūn)',
  '元音怪 (yuányīn guài)','辅音怪 (fǔyīn guài)','标点兽 (biāodiǎn shòu)','横线怪 (héngxiàn guài)','引号怪 (yǐnhào guài)','段落怪 (duànluò guài)','写字龙 (xiězì lóng)','大嗓门 (dà sǎngmén)','吵翻天 (chǎo fāntiān)','汉字司令 (hànzì sīlìng)',
  '叮叮当 (dīngdīngdāng)','轰隆隆 (hōnglōnglōng)','大话精 (dàhuà jīng)','错别字王 (cuòbiézì wáng)','听写魔王 (tīngxiě mówáng)','雷声怪 (léishēng guài)','喧闹公爵 (xuānnào gōngjué)','汉字皇帝 (hànzì huángdì)']};
// Histoire (backlog CON-09)
NAMES2.histoire=['Silexou','Coquillou','Ossoufou','Mammouchou','Peinturlou','Menhirou','Dolmenor','Amphoron','Mosaïquor','Capitaine Parchemin','Lampador','Sandalor','Tunicor','Gladiatroll','Colisor','Légionor','Catapultor','Bouclior','Gaulophage','Général Centurion','Blasonor','Écuyor','Herseor','Armurix','Donjonor','Gargouillor','Pont-Levisor','Chevalor Noir','Dragonnier','Amiral Bombarde','Fantômanoir','Roi Sablier','Chronophage','Oubliettor','Spectre des Siècles','Grimoiror','Duc du Passé','Empereur Chronos'];
// Orthographe (backlog CON-07)
NAMES2.orthographe=['Pâtou','Gribouilleur','Mélangeot','Inversor','Oublitou','Lettrou','Doublor','Muettou','Cédillor','Capitaine Rature','Pointillou','Virgulor','Apostrophor','Trémator','Circonflor','Homophor','Pluriel Farceur','Syllabor','Barbouilleur','Amiral Pâté','Encrapod','Plumor','Taillecrayon','Papivore','Gommeur Fou','Effaçor','Encreur Masqué','Graphomane','Lexicor','Grand Ratureur','Calligrafou','Orthogrogne','Accordéor','Conjugor','Spectre des Fautes','Bibliothor','Duc du Dictionnaire','Empereur Alphabet'];
// Grammaire (backlog CON-44)
NAMES2.grammaire=['Mélimot','Désordou','Majuscou','Interrogou','Exclamor','Nepasou','Nomou','Propror','Déterminor','Inspecteur Virgule','Groupinou','Complétor','Genrix','Nombrix','Accordou','Présentor','Futurix','Imparfaitou','Passécompor','Commissaire Point','Infinitor','Radicor','Terminor','Impératou','Guillemor','Jamaisor','Adverbix','Invariablor','Pluraux','Fémininor','Faisor','Allor','Disor','Venor','Spectre des Temps','Voyor','Duc de la Phrase','Empereur Verbe'];
NAMES2.fr=NAMES2.dictee;

const COUNT=38;
/* The monster at level L (10 to 42) of a category: {body, col, hat:[x,y,size]} (hat: where a dictation hat sits). */
function draw(cat,L,g){const i=L-10,line=(SPEC[cat]||SPEC.maths)[i];if(!line)return null;
 const [shape,col,eyes,head,arm,leg,pat,extra]=line.split(' '),ne=+eyes||2,s=1+i/32*.22,H=80*s,t=142-H,w=40*s;
 const P=(SH[shape]||SH.egg)(g,t,w,H),fierce=i>=6,iris=i>=14?'#FDE047':i>=24?'#FCA5A5':'';
 const exs=extra==='-'?[]:extra.split(',');const has=k=>exs.find(e=>e.split(':')[0]===k);const arg=k=>{const e=has(k);return e?e.slice(e.indexOf(':')+1).replace(/_/g,' '):''};
 const [pk,pa]=pat.includes(':')?[pat.slice(0,pat.indexOf(':')),pat.slice(pat.indexOf(':')+1)]:[pat,''];
 let o='';
 if(has('aura'))o+=ex.aura(col);
 if(has('cape'))o+=ex.cape(col,P);
 if(has('trail'))o+=ex.trail(col);
 if(has('tail'))o+=ex.tail(col);
 if(has('ring'))o+=ex.ringB(col,P);
 if(arm==='wings'||arm==='bwings')o+=arms[arm](col,P);
 if(has('shell'))o+=ex.shell(col);
 if(headBefore[head])o+=headBefore[head](col,P);
 if(!P.float)o+=(legs[leg]||legs.none)(col);else if(leg==='tentacles')o+=legs.tentacles(col);
 if(arm!=='wings'&&arm!=='bwings')o+=(arms[arm]||arms.none)(col,P);
 o+=P.d;
 o+=(patterns[pk]||patterns.none)(col,P,pa);
 // the face: one, two, three or four eyes, eyebrows and teeth that get fiercer
 const fy=P.fy,er=ne===1?13:ne>=3?8:9+Math.min(2,i/12),brow=fierce?-1:0,dx=Math.min(P.hw*.45,16);
 if(ne===1)o+=mEye(80,fy,er,fierce?1:0,iris);
 else if(ne===2)o+=mEye(80-dx,fy,er,brow,iris)+mEye(80+dx,fy,er,-brow,iris);
 else if(ne===3)o+=mEye(80-dx-2,fy+2,er,brow,iris)+mEye(80+dx+2,fy+2,er,-brow,iris)+mEye(80,fy-er-6,er*.8,0,iris);
 else o+=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>mEye(80+a*dx*.8,fy+b*8-4,6.5,0,iris)).join('');
 const my=fy+(ne===4?14:er+9),mw=Math.min(P.hw*1.1,16+i*.6);
 o+=mMouth(80,my,mw,7+i*.12,2+Math.floor(i/6),i%3===0);
 if(headAfter[head])o+=headAfter[head](col,P);
 if(has('ring'))o+=ex.ringF(col,P);
 ['floaters','bolt','bubbles','notes','waves','speech','hail','stars'].forEach(k=>{if(has(k))o+=ex[k](col,P,arg(k))});
 // hands and ears use the body gradient: #G stands for it
 return{body:o.split('url(#G)').join(`url(#${g})`),col,hat:[80,P.ty+4,.9+i*.006],shadow:Math.round(44+i*.5)}}
window.MON2={count:COUNT,draw,names:NAMES2};
})();
