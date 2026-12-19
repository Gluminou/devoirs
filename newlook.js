/* Nouveau look (essai), décembre 2026: the vertical slice of the art overhaul (Claude Doc "Monstres Malins : refonte
   artistique par IA"). Shown only when the parents' switch « Nouveau look (essai) » is on, on this device only
   (localStorage devoirs-local.newlook, never synced). Switched off, the app is exactly as before.
   What it changes:
   - her character, redrawn in the new style (navy outline, one shade, one highlight, white sticker outline), on the
     same anchors as avatarSVG so every wardrobe item still lands in place; every hairstyle, skin and colour stays;
   - her character follows « Variante 2 » (4.28), the hat follows « Variante 4 »;
   - three maths items redrawn the same way: le chapeau de magicienne, la baguette magique, la cape étoilée;
   - images made with Gemini (art/*.webp, white outline baked in): monsters 1 (Pluchon) and 48 (Empereur Calculus)
     of maths, Plume the familiar, the Jardin enchanté theme (band, ground, snail visitor, its six icons) and the
     album décor « le jardin ».
   window.NL is read by hooks in index.html: avatar(), item(), monster(), pet(), theme(), visitor(), icon(), decor(). */
(function(){
const INK='#2A2340',O=`stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`,SH='rgba(42,35,64,.17)',HI='rgba(255,255,255,.5)',ART='art/';
let uid=0;
const img=(f,x,y,w,h,cls)=>`<image href="${ART}${f}" x="${x}" y="${y}" width="${w}" height="${h}"${cls?` class="${cls}"`:''} preserveAspectRatio="xMidYMid meet"/>`;

/* ---------- her character ---------- */
// Variante 2 (Glums 16:40): the reference drawn with Nano Banana 3 (refonte-art/pilote/perso-v2.png). The head is a
// wide oval (rx 26, ry 24) drawn in the old head frame through HEAD (so every head and face item follows it), the
// hair frames the face with a side parting, the A-line dress flares, the arms are longer and held out a little, the
// hands are mittens with a thumb. Hands sit at 25/95,114 (they were 30/90,119): hand items are moved by HAND_L/HAND_R.
const HEAD='translate(60 64) scale(1.12) translate(-60 -58)',NECK='translate(0 2)',
 HL=[25,114],HR=[95,114],HAND_L='translate(-5 -5)',HAND_R='translate(5 -5)',SHL=[42,91],SHR=[78,91];
function hairBack(a){const c=a.hairColor;switch(a.hair){
 case 'long':return `<path d="M35 50 Q24 78 28 106 Q29 114 37 115 Q45 116 49 110 L71 110 Q75 116 83 115 Q91 114 92 106 Q96 78 85 50 Z" fill="${c}" ${O}/><path d="M77 58 Q92 76 89 106 Q88 112 83 113 Q86 84 77 58Z" fill="${SH}"/><path d="M37 78 Q33 94 36 108" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M83 80 Q86 94 83 106 M43 96 Q42 102 44 108" stroke="rgba(42,35,64,.3)" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
 case 'couettes':return `<path d="M31 58 Q20 62 21 78 Q22 92 31 95 Q36 90 34 80 Q38 68 31 58Z M89 58 Q100 62 99 78 Q98 92 89 95 Q84 90 86 80 Q82 68 89 58Z" fill="${c}" ${O}/><path d="M93 66 Q99 78 92 92 M27 70 Q25 78 27 86" stroke="${SH}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="34" cy="60" r="4" fill="#F28CA0" ${O} stroke-width="1.6"/><circle cx="86" cy="60" r="4" fill="#F28CA0" ${O} stroke-width="1.6"/>`;
 case 'queue':return `<path d="M78 38 Q104 46 99 78 Q97 92 89 96 Q86 88 90 80 Q94 60 76 48 Z" fill="${c}" ${O}/><path d="M95 58 Q99 74 92 90" stroke="${SH}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="81" cy="43" r="4" fill="#F28CA0" ${O} stroke-width="1.6"/>`;
 case 'court':return `<path d="M35 50 Q29 70 33 82 Q35 87 41 86 L79 86 Q85 87 87 82 Q91 70 85 50 Z" fill="${c}" ${O}/><path d="M77 58 Q89 70 84 84 L78 85 Q83 72 77 58Z" fill="${SH}"/>`;
 default:return `<g fill="${c}" ${O}>${[[36,48],[33,60],[35,72],[40,82],[84,48],[87,60],[85,72],[80,82],[44,38],[76,38]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9"/>`).join('')}</g>`}}
// side parting a little right of the middle, the fringe sweeps down to the left temple, a lock frames each cheek
function hairFront(a){const c=a.hairColor;return a.hair==='boucles'
 ?`<g fill="${c}" ${O}>${[[37,49],[42,39],[81,46],[75,36],[51,32],[63,31]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8.5"/>`).join('')}</g><path d="M47 29 Q51 26 55 27" stroke="${HI}" stroke-width="2" fill="none" stroke-linecap="round"/>`
 :`<path d="M33.5 66 C30 42 42 31 60 31 C78 31 90 42 86.5 66 C85 57 82 51 77 47.5 C72 45 67 43 64 38.5 C61 44 54 48 46 50 C40.5 52.5 36 58 33.5 66 Z" fill="${c}" ${O}/>`
  +`<path d="M77 47.5 Q84 53 86.5 66 Q89 44 73 35 Q78 41 77 47.5Z" fill="${SH}"/><path d="M41 41 Q48 34.5 57 33.5" stroke="${HI}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M64 38.5 Q66 35 69 34" stroke="rgba(42,35,64,.35)" stroke-width="1.2" fill="none" stroke-linecap="round"/>`}
// the same classes as avatarSVG (eyes n, h, s, tear) so the corner mascot's expressions still work
const FACE=`
  <path d="M45.5 53.5 Q49.5 51 53.5 52.8 M66.5 52.8 Q70.5 51 74.5 53.5" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="42.5" cy="68.5" rx="4.6" ry="2.8" fill="#FF6B9A" opacity=".6"/><ellipse cx="77.5" cy="68.5" rx="4.6" ry="2.8" fill="#FF6B9A" opacity=".6"/>
  <g class="eyes n"><ellipse cx="49.5" cy="61" rx="3.6" ry="4.5" fill="#1F2A44"/><ellipse cx="70.5" cy="61" rx="3.6" ry="4.5" fill="#1F2A44"/><circle cx="50.8" cy="59.2" r="1.5" fill="#fff"/><circle cx="71.8" cy="59.2" r="1.5" fill="#fff"/><circle cx="48.4" cy="63.2" r=".75" fill="#fff" opacity=".75"/><circle cx="69.4" cy="63.2" r=".75" fill="#fff" opacity=".75"/></g>
  <g class="h" fill="none" stroke="#1F2A44" stroke-width="2.6" stroke-linecap="round"><path d="M45 62 Q49.5 56.5 54 62"/><path d="M66 62 Q70.5 56.5 75 62"/></g>
  <g class="s"><ellipse cx="49.5" cy="63" rx="3.2" ry="3.8" fill="#1F2A44"/><ellipse cx="70.5" cy="63" rx="3.2" ry="3.8" fill="#1F2A44"/><path d="M44.5 54.5 L54 52.5 M66 52.5 L75.5 54.5" stroke="#1F2A44" stroke-width="2" stroke-linecap="round"/></g>
  <path class="n" d="M55 70.5 Q60 74.5 65 70.5" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path class="h" d="M54 69.5 Q60 80 66 69.5 Z" fill="#B23A48" ${O} stroke-width="1.6"/>
  <path class="s" d="M55 75 Q60 70.5 65 75" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path class="s tear" d="M77.5 65 C77.5 65 74.5 70 74.5 72 A3 3 0 0 0 80.5 72 C80.5 70 77.5 65 77.5 65Z" fill="#6FB7FF" ${O} stroke-width="1.2"/>`;
// a mitten hand with a thumb pointing to the body, at (x,y)
const hand=(x,y,skin,t)=>`<path d="M${x-4.6} ${y-3} Q${x-5.2} ${y+5.4} ${x} ${y+5.4} Q${x+5.2} ${y+5.4} ${x+4.6} ${y-3} Q${x} ${y-6} ${x-4.6} ${y-3}Z" fill="${skin}" ${O}/><path d="M${x+3.4*t} ${y-1.5} Q${x+7.4*t} ${y-1.2} ${x+6.6*t} ${y+2.6} Q${x+5.4*t} ${y+4} ${x+3.6*t} ${y+2.8}" fill="${skin}" ${O} stroke-width="1.6"/>`;
// arm: puffed sleeve, thin arm held out a little (about 36°), pivoting at the shoulder; the mitten stays upright
function arm(side,sleeve,skin){const l=side==='l',[sx,sy]=l?SHL:SHR,[hx,hy]=l?HL:HR,t=l?1:-1,r=l?36.5:-36.5;
 return `<g class="arm ${side}"><g transform="rotate(${r} ${sx} ${sy})"><path d="M${sx-3.2} ${sy+4} L${sx-2.6} ${sy+25} Q${sx} ${sy+26.5} ${sx+2.6} ${sy+25} L${sx+3.2} ${sy+4} Z" fill="${skin}" ${O}/><path d="M${sx-8} ${sy+9} Q${sx-9} ${sy-3} ${sx} ${sy-4} Q${sx+9} ${sy-3} ${sx+8} ${sy+9} Q${sx} ${sy+12.5} ${sx-8} ${sy+9}Z" fill="${sleeve}" ${O}/><path d="M${sx+2.5*t} ${sy-1.5} Q${sx+6*t} ${sy+2} ${sx+5.5*t} ${sy+7.5}" stroke="${SH}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M${sx-3.5*t} ${sy-1} Q${sx-5.5*t} ${sy+1} ${sx-5.5*t} ${sy+4}" stroke="${HI}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>${hand(hx,hy,skin,t)}</g>`}
const DRESS='M46.5 86.5 Q60 92 73.5 86.5 L78.5 89.5 L89.5 123.5 Q60 132 30.5 123.5 L41.5 89.5 Z';
/* Étape 1 de la refonte par calques (Glums 16:52): her character is now the image drawn by Nano Banana 3 (Variante 2 in a
   rest pose, one image per hairstyle), cut into layers in art/perso/: <hair>-skin, -hair, -dress are grey shading
   (white = the base colour) tinted with her colours through a colour matrix, -fixed holds outline, eyes, mouth,
   blush and shoes, -light the highlights. Wardrobe items, expressions and arm movements are not drawn yet (next steps). */
const PERSO={x:-2.42,y:11.945,w:124.7,h:143.84};
// bump when the images of art/perso change: the iPad keeps old images with the same name in its cache otherwise
const PERSO_V='4.31.0';
const hex=c=>{c=String(c||'#888').replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255)};
const tint=(id,c)=>{const [r,g,b]=hex(c);return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${r.toFixed(3)} 0 0 0 0 0 ${g.toFixed(3)} 0 0 0 0 0 ${b.toFixed(3)} 0 0 0 0 0 1 0"/></filter>`};
const HAIRS=['long','couettes','queue','court','boucles'];
// Étape 2: wardrobe items and expressions as layers cut from Nano Banana 3 edits of the same image (art/perso/item/).
// ITEMS2[name] = {k: file key, slot, over/under: layers present (skin, hair, dress are tinted, fixed is as drawn), cut: 1
// when the item hides part of her (a hand closing on a wand)}. '@happy' and '@sad' are the faces of the corner mascot.
const ITEMS2={"la baguette magique":{"k":"maths-e0","slot":"rhand","over":["skin","fixed"],"cut":1},"le chapeau de magicienne":{"k":"maths-e1","slot":"head","over":["skin","hair","fixed"],"cut":1},"le grimoire des nombres":{"k":"maths-e2","slot":"lhand","over":["skin","fixed"]},"le collier étoile":{"k":"maths-e3","slot":"neck","over":["skin","dress","fixed"]},"la cape étoilée":{"k":"maths-e4","slot":"back","under":["skin","hair","fixed"],"over":["skin","hair","dress","fixed"]},"la boule de cristal":{"k":"maths-e5","slot":"lhand","over":["skin","fixed"],"cut":1},"les lunettes étoilées":{"k":"maths-e6","slot":"face","over":["skin","fixed"]},"la robe étoilée":{"k":"maths-r0","slot":"robe","over":["skin","fixed"]},"la robe clair de lune":{"k":"maths-r1","slot":"robe","over":["skin","fixed"]},"la robe des comètes":{"k":"maths-r2","slot":"robe","over":["skin","fixed"]},"la robe de grande magicienne":{"k":"maths-r3","slot":"robe","over":["skin","fixed"]},"les bottines pointues":{"k":"maths-s0","slot":"shoes","over":["skin","fixed"]},"les chaussons étoilés":{"k":"maths-s1","slot":"shoes","over":["skin","fixed"]},"les bottes de lune":{"k":"maths-s2","slot":"shoes","over":["skin","fixed"]},"les souliers magiques":{"k":"maths-s3","slot":"shoes","over":["skin","fixed"],"cut":1},"@happy":{"k":"face-happy","slot":"expr","over":["skin","fixed"]},"@sad":{"k":"face-sad","slot":"expr","over":["skin","fixed"]},"le casque pour bien écouter":{"k":"dictee-e0","slot":"head","over":["hair","fixed"]},"le crayon géant":{"k":"dictee-e1","slot":"rhand","over":["skin","fixed"],"cut":1},"l'écharpe":{"k":"dictee-e2","slot":"neck","over":["dress","fixed"]},"le carnet de reporter":{"k":"dictee-e3","slot":"lhand","over":["skin","fixed"],"cut":1},"le béret":{"k":"dictee-e4","slot":"head","over":["hair","fixed"]},"la cape des nombres":{"k":"dictee-e5","slot":"back","under":["fixed"],"over":["skin","hair","dress","fixed"]},"les lunettes de star":{"k":"dictee-e6","slot":"face","over":["skin","fixed"]},"la robe trench de reporter":{"k":"dictee-r0","slot":"robe","over":["skin","fixed"]},"la robe à notes de musique":{"k":"dictee-r1","slot":"robe","over":["fixed"]},"la robe papier journal":{"k":"dictee-r2","slot":"robe","over":["fixed"]},"la robe micro d'or":{"k":"dictee-r3","slot":"robe","over":["fixed"]},"les baskets de reporter":{"k":"dictee-s0","slot":"shoes","over":["skin","fixed"]},"les chaussures à claquettes":{"k":"dictee-s1","slot":"shoes","over":["skin","fixed"]},"les bottes de pluie":{"k":"dictee-s2","slot":"shoes","over":["skin","fixed"],"cut":1},"les baskets lumineuses":{"k":"dictee-s3","slot":"shoes","over":["skin","fixed"]},"le sac à dos":{"k":"geo-e0","slot":"back","under":["fixed"],"over":["hair","dress","fixed"]},"la carte au trésor":{"k":"geo-e1","slot":"lhand","over":["skin","fixed"],"cut":1},"le chapeau d'exploratrice":{"k":"geo-e2","slot":"head","over":["hair","fixed"]},"la boussole":{"k":"geo-e3","slot":"rhand","over":["skin","fixed"]},"les jumelles":{"k":"geo-e4","slot":"neck","over":["dress","fixed"]},"le gilet à poches":{"k":"geo-e5","slot":"body","over":["dress","fixed"]},"le masque de plongée":{"k":"geo-e6","slot":"face","over":["skin","fixed"]},"la robe safari":{"k":"geo-r0","slot":"robe","over":["skin","fixed"]},"la robe de la jungle":{"k":"geo-r1","slot":"robe","over":["fixed"]},"la robe des mers":{"k":"geo-r2","slot":"robe","over":["fixed"]},"la robe des neiges":{"k":"geo-r3","slot":"robe","over":["fixed"]},"les chaussures de marche":{"k":"geo-s0","slot":"shoes","over":["skin","fixed"]},"les sandales du désert":{"k":"geo-s1","slot":"shoes","over":["skin","fixed"]},"les palmes":{"k":"geo-s2","slot":"shoes","over":["skin","fixed"],"cut":1},"les bottes de neige":{"k":"geo-s3","slot":"shoes","over":["skin","fixed"],"cut":1},"les lunettes de laboratoire":{"k":"science-e0","slot":"face","over":["skin","fixed"]},"le nœud papillon":{"k":"science-e1","slot":"neck","over":["dress","fixed"]},"l'éprouvette magique":{"k":"science-e2","slot":"rhand","over":["skin","fixed"]},"la blouse blanche":{"k":"science-e3","slot":"body","over":["skin","dress","fixed"],"cut":1},"la loupe":{"k":"science-e4","slot":"lhand","over":["skin","fixed"],"cut":1},"le chapeau à hélice":{"k":"science-e5","slot":"head","over":["hair","fixed"]},"les lunettes 3D":{"k":"science-e6","slot":"face","over":["skin","fixed"]},"la robe à molécules":{"k":"science-r0","slot":"robe","over":["fixed"]},"la robe fleurie du jardin":{"k":"science-r1","slot":"robe","over":["fixed"]},"la combinaison spatiale":{"k":"science-r2","slot":"robe","over":["skin","fixed"],"cut":1},"la robe arc-en-ciel du prisme":{"k":"science-r3","slot":"robe","over":["fixed"]},"les baskets de labo":{"k":"science-s0","slot":"shoes","over":["skin","fixed"]},"les bottes de jardin":{"k":"science-s1","slot":"shoes","over":["skin","fixed"]},"les baskets à ressorts":{"k":"science-s2","slot":"shoes","over":["skin","fixed"],"cut":1},"les bottes lunaires":{"k":"science-s3","slot":"shoes","over":["skin","fixed"],"cut":1}};
const ORDER=['robe','shoes','back','body','neck','expr','face','head','lhand','rhand'];
// 4.30.1 (Glums 17:35, « l'application commence à ramer »): the layers are painted ONCE into one picture per look
// (hairstyle, colours, worn items), with its white sticker outline, on a canvas; the SVG then shows a single image
// (three of them: neutral, happy, sad faces, toggled by the .n/.h/.s classes like before). No SVG filter is left on
// the animated character. Until a look is ready (first time it is seen) the layers are shown as before, then swapped.
const CW=740,CH=854,LOOKS=new Map(),PICS=new Map();
const pic=src=>{if(!PICS.has(src))PICS.set(src,new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=src}));return PICS.get(src)};
const canvas=()=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;return c};
// a grey shading layer tinted with a colour (white = the colour itself), keeping the layer's own transparency
async function tinted(src,col){const i=await pic(src),c=canvas(),g=c.getContext('2d');g.drawImage(i,0,0,CW,CH);
 g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,CW,CH);g.globalCompositeOperation='destination-in';g.drawImage(i,0,0,CW,CH);return c}
async function paint(ctx,list){for(const [src,col] of list){ctx.drawImage(col?await tinted(src,col):await pic(src),0,0,CW,CH)}}
// list of [src, colour or null] for a layer set of an item
const itemLayers=(it,tag,a)=>(it[tag]||[]).map(k=>[`art/perso/item/${it.k}-${tag}-${k}.webp?v=${PERSO_V}`,{skin:a.skin,hair:a.hairColor,dress:a.outfit}[k]||null]);
async function compose(a,h,worn,face){
 const B=k=>`art/perso/${h}-${k}.webp?v=${PERSO_V}`,out=canvas(),o=out.getContext('2d');
 // her body, with holes where an item hides part of her
 const body=canvas(),bg=body.getContext('2d');
 await paint(bg,[[B('skin'),a.skin],[B('hair'),a.hairColor],[B('dress'),a.outfit],[B('fixed')],[B('light')]]);
 bg.globalCompositeOperation='destination-out';for(const it of worn)if(it.cut)bg.drawImage(await pic(`art/perso/item/${it.k}-cut.webp?v=${PERSO_V}`),0,0,CW,CH);bg.globalCompositeOperation='source-over';
 const art=canvas(),g=art.getContext('2d');
 for(const it of worn)await paint(g,itemLayers(it,'under',a));
 g.drawImage(body,0,0);
 for(const sl of ORDER){if(sl==='expr'){if(face)await paint(g,itemLayers(face,'over',a));continue}
  for(const it of worn.filter(it=>it.slot===sl))await paint(g,itemLayers(it,'over',a))}
 // white sticker outline: the silhouette in white, drawn around in a ring
 const sil=canvas(),sg=sil.getContext('2d');sg.drawImage(art,0,0);sg.globalCompositeOperation='source-in';sg.fillStyle='#fff';sg.fillRect(0,0,CW,CH);
 const R=12;for(let i=0;i<24;i++){const t=i/24*Math.PI*2;o.drawImage(sil,Math.cos(t)*R,Math.sin(t)*R)}for(let i=0;i<12;i++){const t=i/12*Math.PI*2;o.drawImage(sil,Math.cos(t)*R/2,Math.sin(t)*R/2)}
 o.drawImage(art,0,0);
 return new Promise(ok=>out.toBlob(b=>ok(b?URL.createObjectURL(b):out.toDataURL()),'image/png'))}
function look(a,h,worn,faces){const key=[h,a.skin,a.hairColor,a.outfit,...worn.map(it=>it.k)].join('|');
 if(!LOOKS.has(key)){const L={key,ready:null};LOOKS.set(key,L);
  Promise.all([null,...faces].map(f=>compose(a,h,worn,f))).then(urls=>{L.ready=urls;
   document.querySelectorAll(`g[data-nlk="${CSS.escape(key)}"]`).forEach(gr=>{gr.innerHTML=lookImgs(urls,faces)})}).catch(()=>{})}
 return LOOKS.get(key)}
const lookImgs=(urls,faces)=>{const {x,y,w,h:hh}=PERSO,im=u=>`<image href="${u}" x="${x}" y="${y}" width="${w}" height="${hh}"/>`;
 return `<g class="n">${im(urls[0])}</g>`+faces.map((f,i)=>`<g class="${f.k==='face-happy'?'h':'s'}">${im(urls[i+1])}</g>`).join('')};
function avatarImg(a,p){const id='nl'+(++uid),h=HAIRS.includes(a.hair)?a.hair:'long',I=k=>`art/perso/${h}-${k}.webp?v=${PERSO_V}`,{x,y,w,h:hh}=PERSO;
 const worn=(p.names||[]).map(n=>ITEMS2[n]).filter(Boolean),faces=['happy','sad'].map(e=>ITEMS2['@'+e]).filter(Boolean);
 const L=look(a,h,worn,faces);
 const spk=`<g class="spk h"><path d="M10 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F2A900"/></g>
 <g class="spk h"><path d="M106 26l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z" fill="#FF7FA3"/></g>
 <g class="spk h"><path d="M110 78l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" fill="#4CC488"/></g>`;
 if(L.ready)return `<svg viewBox="0 0 120 160" class="av nl" aria-hidden="true"><ellipse class="shd" cx="60" cy="154" rx="27" ry="4" fill="rgba(0,0,0,.14)"/>${spk}<g class="bd"><g data-nlk="${L.key}">${lookImgs(L.ready,faces)}</g></g>${p.pet||''}</svg>`;
 // not painted yet: the layers, without the outline filter, swapped for the picture as soon as it is ready
 const im=(k,f)=>`<image href="${I(k)}" x="${x}" y="${y}" width="${w}" height="${hh}"${f?` filter="url(#${id}${f})"`:''}/>`;
 const T={skin:'s',hair:'c',dress:'o'},J=(it,tag)=>(it[tag]||[]).map(k=>`<image href="art/perso/item/${it.k}-${tag}-${k}.webp?v=${PERSO_V}" x="${x}" y="${y}" width="${w}" height="${hh}"${T[k]?` filter="url(#${id}${T[k]})"`:''}/>`).join('');
 const cuts=worn.filter(it=>it.cut);
 const over=ORDER.map(sl=>sl==='expr'?faces.map(f=>`<g class="${f.k==='face-happy'?'h':'s'}">${J(f,'over')}</g>`).join(''):worn.filter(it=>it.slot===sl).map(it=>J(it,'over')).join('')).join('');
 return `<svg viewBox="0 0 120 160" class="av nl" aria-hidden="true"><defs>${tint(id+'s',a.skin)}${tint(id+'c',a.hairColor)}${tint(id+'o',a.outfit)}${cuts.length?`<mask id="${id}m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="200"><rect x="-20" y="-20" width="160" height="200" fill="#fff"/>${cuts.map(it=>`<image href="art/perso/item/${it.k}-cut.webp?v=${PERSO_V}" x="${x}" y="${y}" width="${w}" height="${hh}"/>`).join('')}</mask>`:''}</defs>
 <ellipse class="shd" cx="60" cy="154" rx="27" ry="4" fill="rgba(0,0,0,.14)"/>${spk}
 <g class="bd"><g data-nlk="${L.key}">${worn.map(it=>J(it,'under')).join('')}<g${cuts.length?` mask="url(#${id}m)"`:''}>${im('skin','s')}${im('hair','c')}${im('dress','o')}${im('fixed')}${im('light')}</g>${over}</g></g>${p.pet||''}</svg>`}
// p: what avatarSVG worked out (L(slot), front, robe and shoe drawings, sleeve colour, which hands hold something, the familiar, golden items)
function avatar(a,p){const id='nl'+(++uid),skin=a.skin,L=p.L;
 const foot=x=>`<path d="M${x-8.5} 151 Q${x-9} 143 ${x-0.5} 142.6 Q${x+8} 142.6 ${x+8.6} 151 Q${x} 153 ${x-8.5} 151Z" fill="#E5484D" ${O}/><path d="M${x-5.5} 145.6 Q${x-2} 144.2 ${x+1.5} 144.6" stroke="${HI}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
 return `<svg viewBox="0 0 120 160" class="av nl" aria-hidden="true"><defs>${p.gold||''}<filter id="${id}w" x="-10%" y="-12%" width="120%" height="124%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter><clipPath id="${id}h"><ellipse cx="60" cy="57" rx="26" ry="24"/></clipPath><clipPath id="${id}d"><path d="${DRESS}"/></clipPath></defs>
 <ellipse class="shd" cx="60" cy="154" rx="30" ry="4.5" fill="rgba(0,0,0,.14)"/>
 <g class="spk h"><path d="M10 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F2A900"/></g>
 <g class="spk h"><path d="M106 26l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z" fill="#FF7FA3"/></g>
 <g class="spk h"><path d="M110 78l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" fill="#4CC488"/></g>
 <g class="bd" filter="url(#${id}w)">${L('back')}<g transform="${HEAD}">${hairBack(a)}</g>
  <path d="M49.5 125 L49.5 144 Q53.5 146 57.5 144 L57.5 125 Z M62.5 125 L62.5 144 Q66.5 146 70.5 144 L70.5 125 Z" fill="${skin}" ${O}/>
  ${p.shoe||foot(52)+foot(68)}
  ${arm('l',p.sleeve,skin)}${arm('r',p.sleeve,skin)}
  ${p.robe||`<path d="${DRESS}" fill="${a.outfit}" ${O}/><g clip-path="url(#${id}d)"><path d="M66 84 L95 84 L95 140 L74 140 Q78 110 66 84Z" fill="${SH}"/><path d="M28 122.5 Q60 130.5 92 122.5 L92 140 L28 140Z" fill="${SH}"/></g><path d="M44.5 95 L39 117" stroke="${HI}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}
  ${L('body')}<g transform="${NECK}">${p.front}</g>
  ${p.lhand?`<g class="arm l"><g transform="${HAND_L}">${L('lhand')}</g>${hand(HL[0],HL[1],skin,1)}</g>`:''}${p.rhand?`<g class="arm r"><g transform="${HAND_R}">${L('rhand')}</g>${hand(HR[0],HR[1],skin,-1)}</g>`:''}
  <path d="M55.5 80 L55.5 89 Q60 91 64.5 89 L64.5 80 Z" fill="${skin}" ${O}/>${p.robe?'':`<path d="M49.5 87.6 Q60 93.5 70.5 87.6" fill="none" ${O} stroke-width="1.6"/>`}<g transform="${NECK}">${L('neck')}</g>
  <g transform="${HEAD}">
   <ellipse cx="34.5" cy="62" rx="4" ry="4.6" fill="${skin}" ${O}/><ellipse cx="85.5" cy="62" rx="4" ry="4.6" fill="${skin}" ${O}/><path d="M34 60 Q32.5 62 34 64.5 M86 60 Q87.5 62 86 64.5" stroke="${SH}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
   <ellipse cx="60" cy="57" rx="26" ry="24" fill="${skin}" ${O}/>
   <g clip-path="url(#${id}h)"><path d="M0 0H120V160H0Z M33 52.5a25.5 23.5 0 1 0 51 0a25.5 23.5 0 1 0 -51 0Z" fill-rule="evenodd" fill="${SH}"/></g>
   <ellipse cx="60" cy="57" rx="26" ry="24" fill="none" ${O}/>
   ${FACE}${hairFront(a)}${L('face')}${L('head')}
  </g>
 </g>${p.pet||''}</svg>`}

/* ---------- three maths items in the new style (same slots and anchors as EQUIP.maths) ---------- */
const star=(cx,cy,R,r,f,s)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r:R;d+=(i?'L':'M')+(cx+k*Math.cos(a)).toFixed(1)+' '+(cy+k*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="${f}" ${s||''} stroke-linejoin="round"/>`};
const ITEMS={
 // Variante 4's hat (Glums 16:42): wide brim tipped down on the right, crown leaning right, soft tip folded over, five stars
 'le chapeau de magicienne':[`<g><path d="M41 38 Q45 25 53 15 Q60 6 69 5 Q78 4.5 84 10 Q88 14 94 12.5 Q92 19.5 84 19.5 Q79 19.5 76.5 16.5 Q76 27 80 39.5 Z" fill="#7C3AED" ${O}/><path d="M69 8 Q76 9 76.5 16.5 Q76 27 80 39.5 L72 39 Q68 22 69 8Z" fill="${SH}"/><path d="M47 31 Q51 22 58 14" stroke="${HI}" stroke-width="2.2" fill="none" stroke-linecap="round"/>${star(53,28,3.6,1.6,'#FDE047')}${star(64,17,3,1.3,'#FDE047')}${star(71,30,3,1.3,'#FDE047')}${star(60,34,2.2,1,'#FDE047')}${star(85,14.5,2,.9,'#FDE047')}<g transform="rotate(7 60 40)"><ellipse cx="60" cy="40" rx="33.5" ry="7.6" fill="#6D28D9" ${O}/><path d="M28 41.5 Q60 49.5 92 41.5" stroke="${SH}" stroke-width="3.2" fill="none"/><path d="M36 37.5 Q44 34.8 52 34.4" stroke="${HI}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g></g>`],
 'la baguette magique':[`<g transform="rotate(28 90 117)"><rect x="87.5" y="86" width="5" height="34" rx="2.5" fill="#9A6B3A" ${O} stroke-width="1.6"/><path d="M89 90 V112" stroke="${HI}" stroke-width="1.2"/>${star(90,79,10,4.6,'#FDE047',`stroke="${INK}" stroke-width="1.8"`)}<path d="M86.5 76 L88.5 73.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></g><path d="M104 74l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#FDE047"/>`],
 'la cape étoilée':[`<g><path d="M42 88 L24 144 Q60 152 96 144 L78 88 Z" fill="#5B21B6" ${O}/><path d="M78 88 L96 144 Q88 146.5 82 147.5 Q84 116 74 90Z" fill="${SH}"/>${star(31,128,2.6,1.1,'#FDE047')}${star(89,132,2.8,1.2,'#FDE047')}${star(28,112,1.8,.8,'#FDE047')}${star(92,114,2,.9,'#FDE047')}</g>`,
   `<g fill="none" stroke-linecap="round"><path d="M45 88 Q60 96 75 88" stroke="${INK}" stroke-width="5.5"/><path d="M45 88 Q60 96 75 88" stroke="#6D28D9" stroke-width="3.2"/></g>${star(60,92,4.2,1.9,'#FDE047',`stroke="${INK}" stroke-width="1.2"`)}`]};
// k: 2 = the drawing, 3 = its front part (cape clasp)
const item=(name,k)=>{const r=ITEMS[name];return r?(k===3?r[1]||'':r[0]):null};

/* ---------- Gemini images ---------- */
// maths monsters: level 0 Pluchon, level 47 Empereur Calculus (the 48th); same frame as monsterSVG
const MON={'maths:0':'m1-pluchon.webp','maths:47':'m2-empereur-calculus.webp'};
function monster(L,cat,lang){const f=MON[cat+':'+L];if(!f)return null;
 return `<svg viewBox="-6 -14 172 172" class="mon nlimg" aria-hidden="true"><ellipse cx="80" cy="150" rx="46" ry="6" fill="rgba(0,0,0,.18)"/><g class="mb">${img(f,-2,-12,164,164)}</g></svg>`}
// Plume, the maths familiar (grown too, the app makes it bigger)
const pet=(cat,i)=>cat==='maths'&&i===0?img('p1-plume.webp',-22,-42,44,44):null;
// the Jardin enchanté theme (science, index 1)
const JARDIN='science:1';
const strip=f=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1408 176" preserveAspectRatio="xMidYMid slice"><image href="${ART}${f}" width="1408" height="176"/></svg>`;
const theme=key=>key===JARDIN?{band:strip('t1-bande.webp'),ground:strip('t2-sol.webp')}:null;
const visitor=key=>key===JARDIN?`<img src="${ART}t3-escargot.webp" alt="" style="width:100%;display:block">`:null;
const ICONS={maths:'i1-maths-tournesol',dictee:'i2-dictee-abeille',geo:'i3-geo-escargot',science:'i4-science-pot',exo:'i5-exo-graines',test:'i6-test-coccinelle'};
const icon=(key,n)=>key===JARDIN&&ICONS[n]?img(ICONS[n]+'.webp',-3,-3,54,54):null;
// album décor « le jardin » (science, index 0): a CSS background
const decor=id=>id==='science:0'?`url('${ART}d1-decor-jardin.webp')`:null;

// images already carry their white outline: no second one from the sticker CSS
// her arms pivot at their new shoulders (42/78,91) in the corner mascot's animations
const st=document.createElement('style');st.textContent='svg.nlimg{filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))!important}.mascot svg.nl .arm.l{transform-origin:42px 91px}.mascot svg.nl .arm.r{transform-origin:78px 91px}';
(document.head||document.documentElement).appendChild(st);

window.NL={avatar:avatarImg,avatarCode:avatar,item,monster,pet,theme,visitor,icon,decor};
})();
