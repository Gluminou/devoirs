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
const PERSO_V='4.176.0'; // 4.173.0: feather wings no longer cut at the top (ART-37); 4.176.0: feather mask whole (ART-42)
// 4.113.1: space suit, boy's sleeves and shoulders without the brown hair crescents (ART-03)
// the same for every picture that carries the white outline (art/mon, pet, theme, bord): bump when tools/contour.py changes them all
const BORD_V='4.158'; // ART-32 (Glums 26/12): the outline is 2.75 % of the drawing everywhere
const hex=c=>{c=String(c||'#888').replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255)};
const tint=(id,c)=>{const [r,g,b]=hex(c);return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${r.toFixed(3)} 0 0 0 0 0 ${g.toFixed(3)} 0 0 0 0 0 ${b.toFixed(3)} 0 0 0 0 0 1 0"/></filter>`};
// ART-33: the first 7 have a boy and a girl figure; the next 8 are a boy's only (art/perso/s/), the last 5 a girl's only (art/perso/)
const HAIRS=['long','couettes','queue','court','boucles','brosse','meche','ras','boucles-courtes','banane','crete','bol','mi-longs','afro','locks','nattes','macarons','chignon','pompons','pixie'];
// 4.61 version garçon (Glums 2026-12-21): with « T-shirt et short » (a.body 'short') her figure, arms and patches come from
// art/perso/s/ (Nano Banana 3 edit of base-b: only the dress turned into a T-shirt and shorts, head unchanged), and every
// item that touches the clothes (dress twins = ensembles, capes, vests, necklaces…) from art/perso/s/item/ (ITEMS2S,
// same names as ITEMS2, s:1). Hands, hats, glasses and shoes are shared.
const BD=a=>a&&a.body==='short'?'s/':'';
// Étape 2: wardrobe items and expressions as layers cut from Nano Banana 3 edits of the same image (art/perso/item/).
// ITEMS2[name] = {k: file key, slot, over/under: layers present (skin, hair, dress are tinted, fixed is as drawn), cut: 1
// when the item hides part of her (a hand closing on a wand)}. '@happy' and '@sad' are the faces of the corner mascot.
const ITEMS2={"la baguette magique":{"k":"maths-e0","slot":"rhand","over":["skin","fixed"],"cut":1},"le chapeau de magicienne":{"k":"maths-e1","slot":"head","over":["skin","hair","fixed"],"cut":1},"le grimoire des nombres":{"k":"maths-e2","slot":"lhand","over":["skin","fixed"]},"le collier étoile":{"k":"maths-e3","slot":"neck","over":["skin","dress","fixed"]},"la cape étoilée":{"k":"maths-e4","slot":"back","under":["skin","hair","fixed"],"over":["skin","hair","dress","fixed"]},"la boule de cristal":{"k":"maths-e5","slot":"lhand","over":["skin","fixed"],"cut":1},"les lunettes étoilées":{"k":"maths-e6","slot":"face","over":["skin","fixed"]},"la robe étoilée":{"k":"maths-r0","slot":"robe","over":["skin","fixed"]},"la robe clair de lune":{"k":"maths-r1","slot":"robe","over":["skin","fixed"]},"la robe des comètes":{"k":"maths-r2","slot":"robe","over":["skin","fixed"]},"la robe de grande magicienne":{"k":"maths-r3","slot":"robe","over":["skin","fixed"]},"les bottines pointues":{"k":"maths-s0","slot":"shoes","over":["skin","fixed"]},"les chaussons étoilés":{"k":"maths-s1","slot":"shoes","over":["skin","fixed"]},"les bottes de lune":{"k":"maths-s2","slot":"shoes","over":["skin","fixed"]},"les souliers magiques":{"k":"maths-s3","slot":"shoes","over":["skin","fixed"],"cut":1},"@happy":{"k":"face-happy","slot":"expr","over":["skin","fixed"]},"@sad":{"k":"face-sad","slot":"expr","over":["skin","fixed"]},"le casque pour bien écouter":{"k":"dictee-e0","slot":"head","over":["hair","fixed"]},"le crayon géant":{"k":"dictee-e1","slot":"rhand","over":["skin","fixed"],"cut":1},"l'écharpe":{"k":"dictee-e2","slot":"neck","over":["dress","fixed"]},"le carnet de reporter":{"k":"dictee-e3","slot":"lhand","over":["skin","fixed"],"cut":1},"le béret":{"k":"dictee-e4","slot":"head","over":["hair","fixed"]},"la cape des nombres":{"k":"dictee-e5","slot":"back","under":["fixed"],"over":["skin","hair","dress","fixed"]},"les lunettes de star":{"k":"dictee-e6","slot":"face","over":["skin","fixed"]},"la robe trench de reporter":{"k":"dictee-r0","slot":"robe","over":["skin","fixed"]},"la robe à notes de musique":{"k":"dictee-r1","slot":"robe","over":["fixed"]},"la robe papier journal":{"k":"dictee-r2","slot":"robe","over":["fixed"]},"la robe micro d'or":{"k":"dictee-r3","slot":"robe","over":["fixed"]},"les baskets de reporter":{"k":"dictee-s0","slot":"shoes","over":["skin","fixed"]},"les chaussures à claquettes":{"k":"dictee-s1","slot":"shoes","over":["skin","fixed"]},"les bottes de pluie":{"k":"dictee-s2","slot":"shoes","over":["skin","fixed"],"cut":1},"les baskets lumineuses":{"k":"dictee-s3","slot":"shoes","over":["skin","fixed"]},"le sac à dos":{"k":"geo-e0","slot":"back","under":["fixed"],"over":["hair","dress","fixed"]},"la carte au trésor":{"k":"geo-e1","slot":"lhand","over":["skin","fixed"],"cut":1},"le chapeau d'exploratrice":{"k":"geo-e2","slot":"head","over":["hair","fixed"]},"la boussole":{"k":"geo-e3","slot":"rhand","over":["skin","fixed"]},"les jumelles":{"k":"geo-e4","slot":"neck","over":["dress","fixed"]},"le gilet à poches":{"k":"geo-e5","slot":"body","over":["dress","fixed"]},"le masque de plongée":{"k":"geo-e6","slot":"face","over":["skin","fixed"]},"la robe safari":{"k":"geo-r0","slot":"robe","over":["skin","fixed"]},"la robe de la jungle":{"k":"geo-r1","slot":"robe","over":["fixed"]},"la robe des mers":{"k":"geo-r2","slot":"robe","over":["fixed"]},"la robe des neiges":{"k":"geo-r3","slot":"robe","over":["fixed"]},"les chaussures de marche":{"k":"geo-s0","slot":"shoes","over":["skin","fixed"]},"les sandales du désert":{"k":"geo-s1","slot":"shoes","over":["skin","fixed"]},"les palmes":{"k":"geo-s2","slot":"shoes","over":["skin","fixed"],"cut":1},"les bottes de neige":{"k":"geo-s3","slot":"shoes","over":["skin","fixed"],"cut":1},"les lunettes de laboratoire":{"k":"science-e0","slot":"face","over":["skin","fixed"]},"le nœud papillon":{"k":"science-e1","slot":"neck","over":["dress","fixed"]},"l'éprouvette magique":{"k":"science-e2","slot":"rhand","over":["skin","fixed"]},"la blouse blanche":{"k":"science-e3","slot":"body","over":["dress","fixed"],"cut":1},"la loupe":{"k":"science-e4","slot":"lhand","over":["skin","fixed"],"cut":1},"le chapeau à hélice":{"k":"science-e5","slot":"head","over":["hair","fixed"]},"les lunettes 3D":{"k":"science-e6","slot":"face","over":["skin","fixed"]},"la robe à molécules":{"k":"science-r0","slot":"robe","over":["fixed"]},"la robe fleurie du jardin":{"k":"science-r1","slot":"robe","over":["fixed"]},"la combinaison spatiale":{"k":"science-r2","slot":"robe","over":["skin","fixed"],"cut":1},"la robe arc-en-ciel du prisme":{"k":"science-r3","slot":"robe","over":["fixed"]},"les baskets de labo":{"k":"science-s0","slot":"shoes","over":["skin","fixed"]},"les bottes de jardin":{"k":"science-s1","slot":"shoes","over":["skin","fixed"]},"les baskets à ressorts":{"k":"science-s2","slot":"shoes","over":["skin","fixed"],"cut":1},"les bottes lunaires":{"k":"science-s3","slot":"shoes","over":["skin","fixed"],"cut":1},"les ailes féeriques":{"k":"maths-e8","slot":"back","under":["fixed"],"over":["fixed"]},"le jetpack":{"k":"science-e10","slot":"back","under":["fixed"],"over":["fixed"]},"le micro":{"k":"dictee-e8","slot":"rhand","over":["skin","fixed"],"cut":1},"le poncho":{"k":"geo-e9","slot":"body","over":["skin","fixed"],"cut":1},"la ceinture à étoiles":{"k":"maths-e7","slot":"body","over":["dress","fixed"]},"la couronne de lune":{"k":"maths-e9","slot":"head","over":["hair","fixed"],"cut":1},"la règle magique":{"k":"maths-e10","slot":"rhand","over":["skin","fixed"]},"le filet à papillons":{"k":"science-e7","slot":"rhand","over":["skin","fixed"],"cut":1},"le tablier de jardinière":{"k":"science-e8","slot":"body","over":["dress","fixed"]},"le stéthoscope":{"k":"science-e9","slot":"neck","over":["dress","fixed"]},"l'appareil photo":{"k":"dictee-e7","slot":"neck","over":["dress","fixed"]},"le sac de reporter":{"k":"dictee-e9","slot":"back","under":["fixed"],"over":["skin","hair","dress","fixed"]},"le gilet de reporter":{"k":"dictee-e10","slot":"body","over":["skin","dress","fixed"]},"la lampe frontale":{"k":"geo-e7","slot":"head","over":["hair","fixed"]},"la gourde":{"k":"geo-e8","slot":"neck","over":["dress","fixed"]},"la longue-vue":{"k":"geo-e10","slot":"lhand","over":["skin","fixed"],"cut":1},"le livre de contes":{"k":"lecture-e0","slot":"lhand","over":["skin","fixed"],"cut":1},"le gilet de conteuse":{"k":"lecture-e1","slot":"body","over":["dress","fixed"]},"la cape rouge à capuchon":{"k":"lecture-e2","slot":"back","under":["fixed"],"over":["skin","hair","dress","fixed"]},"le bonnet de nuit":{"k":"lecture-e3","slot":"head","over":["hair","fixed"]},"la plume magique":{"k":"lecture-e4","slot":"rhand","over":["skin","fixed"],"cut":1},"le médaillon cœur":{"k":"lecture-e5","slot":"neck","over":["dress","fixed"]},"les lunettes de lecture":{"k":"lecture-e6","slot":"face","over":["skin","fixed"]},"la lanterne des histoires":{"k":"lecture-e7","slot":"lhand","over":["skin","fixed"],"cut":1},"la couronne de fleurs":{"k":"lecture-e8","slot":"head","over":["hair","fixed"]},"la clé dorée":{"k":"lecture-e9","slot":"rhand","over":["skin","fixed"],"cut":1},"le sac-livre":{"k":"lecture-e10","slot":"back","under":["fixed"],"over":["hair","dress","fixed"]},"la robe de conteuse":{"k":"lecture-r0","slot":"robe","over":["fixed"]},"la robe de princesse des contes":{"k":"lecture-r1","slot":"robe","over":["skin","fixed"]},"les pantoufles douillettes":{"k":"lecture-s0","slot":"shoes","over":["skin","fixed"]},"les bottes de sept lieues":{"k":"lecture-s1","slot":"shoes","over":["skin","fixed"],"cut":1},"la cape de chevalier":{"k":"histoire-e3","slot":"back","under":["fixed"],"over":["hair","dress","fixed"]},"la cuirasse romaine":{"k":"histoire-e4","slot":"body","over":["skin","dress","fixed"]},"le casque romain":{"k":"histoire-e6","slot":"head","over":["skin","hair","fixed"]},"le carquois":{"k":"histoire-e7","slot":"back","under":["fixed"],"over":["hair","dress","fixed"]},"le bouclier":{"k":"histoire-e8","slot":"lhand","over":["skin","fixed"]},"les peintures préhistoriques":{"k":"histoire-e9","slot":"face","over":["skin","fixed"]},"la couronne royale":{"k":"histoire-e10","slot":"head","over":["hair","fixed"]},"la tunique romaine":{"k":"histoire-r0","slot":"robe","over":["skin","fixed"],"cut":1},"la robe de châtelaine":{"k":"histoire-r1","slot":"robe","over":["skin","fixed"],"cut":1},"les sandales romaines":{"k":"histoire-s0","slot":"shoes","over":["skin","fixed"],"cut":1},"les bottes de chevalier":{"k":"histoire-s1","slot":"shoes","over":["skin","fixed"],"cut":1},"le torque gaulois":{"k":"histoire-e0","slot":"neck","over":["dress","fixed"]},"le masque de théâtre romain":{"k":"histoire-e1","slot":"face","over":["skin","fixed"]},"la cotte de mailles":{"k":"histoire-e2","slot":"body","over":["skin","dress","fixed"]},"l'épée de chevalier":{"k":"histoire-e5","slot":"rhand","over":["skin","fixed"],"cut":1},"le foulard à pois d'encre":{"k":"orthographe-e0","slot":"neck","over":["dress","fixed"]},"les lunettes rondes de lecture":{"k":"orthographe-e1","slot":"face","over":["skin","fixed"]},"la cuirasse en origami":{"k":"orthographe-e2","slot":"body","over":["skin","dress","fixed"],"cut":1},"les ailes de plume":{"k":"orthographe-e3","slot":"back","under":["fixed"],"over":["fixed"]},"l'armure de plumes":{"k":"orthographe-e4","slot":"body","over":["skin","dress","fixed"]},"la plume-baguette":{"k":"orthographe-e5","slot":"rhand","over":["skin","fixed"],"cut":1},"le béret d'artiste":{"k":"orthographe-e6","slot":"head","over":["hair","fixed"]},"le dragon de papier":{"k":"orthographe-e7","slot":"back","under":["fixed"],"over":["skin","hair","dress","fixed"]},"le grimoire":{"k":"orthographe-e8","slot":"lhand","over":["skin","fixed"]},"le masque à plumes":{"k":"orthographe-e9","slot":"face","over":["skin","fixed"],"calm":["skin","fixed"]},"la couronne de plumes":{"k":"orthographe-e10","slot":"head","over":["hair","fixed"]},"la robe encrier":{"k":"orthographe-r0","slot":"robe","over":["skin","fixed"],"cut":1},"la robe parchemin":{"k":"orthographe-r1","slot":"robe","over":["skin","fixed"],"cut":1},"les chaussons à plumes":{"k":"orthographe-s0","slot":"shoes","over":["skin","fixed"]},"les bottines d'écrivain":{"k":"orthographe-s1","slot":"shoes","over":["skin","fixed"],"cut":1}};
const ITEMS2S={"la robe trench de reporter":{"k":"dictee-r0","slot":"robe","over":["skin","fixed"],"s":1},"la robe à notes de musique":{"k":"dictee-r1","slot":"robe","over":["fixed"],"s":1},"la robe papier journal":{"k":"dictee-r2","slot":"robe","over":["fixed"],"s":1},"la robe micro d'or":{"k":"dictee-r3","slot":"robe","over":["fixed"],"s":1},"la robe safari":{"k":"geo-r0","slot":"robe","over":["skin","fixed"],"s":1},"la robe de la jungle":{"k":"geo-r1","slot":"robe","over":["fixed"],"s":1},"la robe des mers":{"k":"geo-r2","slot":"robe","over":["fixed"],"s":1},"la robe des neiges":{"k":"geo-r3","slot":"robe","over":["fixed"],"s":1},"la robe étoilée":{"k":"maths-r0","slot":"robe","over":["fixed"],"s":1},"la robe clair de lune":{"k":"maths-r1","slot":"robe","over":["fixed"],"s":1},"la robe des comètes":{"k":"maths-r2","slot":"robe","over":["fixed"],"s":1},"la robe de grande magicienne":{"k":"maths-r3","slot":"robe","over":["fixed"],"s":1},"la robe à molécules":{"k":"science-r0","slot":"robe","over":["fixed"],"s":1},"la robe fleurie du jardin":{"k":"science-r1","slot":"robe","over":["fixed"],"s":1},"la combinaison spatiale":{"k":"science-r2","slot":"robe","over":["skin","fixed"],"cut":1,"s":1},"la robe arc-en-ciel du prisme":{"k":"science-r3","slot":"robe","over":["fixed"],"s":1},"le gilet de reporter":{"k":"dictee-e10","slot":"body","over":["skin","dress","fixed"],"s":1},"l'écharpe":{"k":"dictee-e2","slot":"neck","over":["dress","fixed"],"s":1},"la cape des nombres":{"k":"dictee-e5","slot":"back","under":["fixed"],"over":["skin","dress","fixed"],"s":1},"l'appareil photo":{"k":"dictee-e7","slot":"neck","over":["dress","fixed"],"s":1},"le sac de reporter":{"k":"dictee-e9","slot":"back","under":["fixed"],"over":["skin","dress","fixed"],"s":1},"le sac à dos":{"k":"geo-e0","slot":"back","under":["fixed"],"over":["dress","fixed"],"s":1},"les jumelles":{"k":"geo-e4","slot":"neck","over":["dress","fixed"],"s":1},"la gourde":{"k":"geo-e8","slot":"neck","over":["dress","fixed"],"s":1},"le poncho":{"k":"geo-e9","slot":"body","over":["skin","fixed"],"cut":1,"s":1},"le collier étoile":{"k":"maths-e3","slot":"neck","over":["dress","fixed"],"s":1},"la cape étoilée":{"k":"maths-e4","slot":"back","under":["fixed"],"over":["skin","dress","fixed"],"s":1},"la ceinture à étoiles":{"k":"maths-e7","slot":"body","over":["dress","fixed"],"s":1},"les ailes féeriques":{"k":"maths-e8","slot":"back","under":["fixed"],"over":["fixed"],"s":1},"le nœud papillon":{"k":"science-e1","slot":"neck","over":["dress","fixed"],"s":1},"le jetpack":{"k":"science-e10","slot":"back","under":["fixed"],"over":["dress","fixed"],"s":1},"la blouse blanche":{"k":"science-e3","slot":"body","over":["skin","dress","fixed"],"s":1},"le tablier de jardinière":{"k":"science-e8","slot":"body","over":["dress","fixed"],"s":1},"le stéthoscope":{"k":"science-e9","slot":"neck","over":["dress","fixed"],"s":1},"le gilet à poches":{"k":"geo-e5","slot":"body","over":["dress","fixed"],"s":1},"la robe de conteuse":{"k":"lecture-r0","slot":"robe","over":["fixed"],"s":1},"la robe de princesse des contes":{"k":"lecture-r1","slot":"robe","over":["fixed"],"s":1},"le gilet de conteuse":{"k":"lecture-e1","slot":"body","over":["dress","fixed"],"s":1},"la cape rouge à capuchon":{"k":"lecture-e2","slot":"back","under":["fixed"],"over":["skin","dress","fixed"],"s":1},"le médaillon cœur":{"k":"lecture-e5","slot":"neck","over":["dress","fixed"],"s":1},"le sac-livre":{"k":"lecture-e10","slot":"back","under":["fixed"],"over":["skin","dress","fixed"],"s":1},"la cape de chevalier":{"k":"histoire-e3","slot":"back","under":["fixed"],"over":["hair","dress","fixed"],"s":1},"la cuirasse romaine":{"k":"histoire-e4","slot":"body","over":["skin","dress","fixed"],"s":1},"le carquois":{"k":"histoire-e7","slot":"back","under":["fixed"],"over":["hair","dress","fixed"],"s":1},"la tunique romaine":{"k":"histoire-r0","slot":"robe","over":["skin","fixed"],"cut":1,"s":1},"la robe de châtelaine":{"k":"histoire-r1","slot":"robe","over":["fixed"],"s":1},"le torque gaulois":{"k":"histoire-e0","slot":"neck","over":["dress","fixed"],"s":1},"la cotte de mailles":{"k":"histoire-e2","slot":"body","over":["skin","fixed"],"s":1},"le foulard à pois d'encre":{"k":"orthographe-e0","slot":"neck","over":["dress","fixed"],"s":1},"la cuirasse en origami":{"k":"orthographe-e2","slot":"body","over":["dress","fixed"],"cut":1,"s":1},"les ailes de plume":{"k":"orthographe-e3","slot":"back","under":["fixed"],"over":["hair","fixed"],"s":1},"l'armure de plumes":{"k":"orthographe-e4","slot":"body","over":["skin","dress","fixed"],"s":1},"le dragon de papier":{"k":"orthographe-e7","slot":"back","under":["fixed"],"over":["skin","hair","dress","fixed"],"s":1},"la robe encrier":{"k":"orthographe-r0","slot":"robe","over":["fixed"],"s":1},"la robe parchemin":{"k":"orthographe-r1","slot":"robe","over":["fixed"],"s":1}};
const ORDER=['robe','shoes','back','body','neck','expr','head','face','lhand','rhand'];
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
// An item's 'dress' layer is the thin edge of her own dress around it, tinted with her outfit colour: when she wears a robe
// it would draw a line of that colour over the robe (Glums 2026-12-20: « contour rouge »), so it is left out then.
const robeOn=worn=>worn.some(it=>it.slot==='robe');
const layerKeys=(it,tag,robe)=>(it[tag]||[]).filter(k=>!(robe&&k==='dress'&&it.slot!=='robe'));
const itemLayers=(it,tag,a)=>layerKeys(it,tag,a.robeOn).map(k=>[`art/perso/${it.s?'s/':''}item/${it.k}-${tag}-${k}.webp?v=${PERSO_V}`,{skin:a.skin,hair:a.hairColor,dress:a.outfit}[k]||null]);
// 4.32 (Glums: « les bras qui bougent »): the arms are cut out (art/perso/arm-l/-r masks, from a Nano Banana 3 edit of
// base-b without arms; patch-* closes the sleeves and, for long hair, shows the hair behind) and painted as their own
// pictures, with what she holds in that hand, so the .arm.l/.arm.r animations (wave, cheer, droop) turn them at the
// shoulder. Item pixels lying on an arm (sleeves of the space suit…) go with the arm.
const blob=c=>new Promise(ok=>c.toBlob(b=>ok(b?URL.createObjectURL(b):c.toDataURL()),'image/png'));
const masked=(src,mask,op)=>{const c=canvas(),g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation=op;g.drawImage(mask,0,0,CW,CH);g.globalCompositeOperation='source-over';return c};
// white sticker outline: the silhouette in white, drawn around in a ring (art on top when given)
function ring(sil,art){const out=canvas(),o=out.getContext('2d'),w=canvas(),sg=w.getContext('2d');sg.drawImage(sil,0,0);sg.globalCompositeOperation='source-in';sg.fillStyle='#fff';sg.fillRect(0,0,CW,CH);
 const R=12;for(let i=0;i<24;i++){const t=i/24*Math.PI*2;o.drawImage(w,Math.cos(t)*R,Math.sin(t)*R)}for(let i=0;i<12;i++){const t=i/12*Math.PI*2;o.drawImage(w,Math.cos(t)*R/2,Math.sin(t)*R/2)}
 if(art)o.drawImage(art,0,0);return out}
// 4.61: back items (capes, backpacks…) were cut on the bob haircut; with the two short haircuts, what lay behind the bob
// would float beside the head, so art/perso/headgap.webp (bob minus the short haircuts, above the chin) erases it
const GAP=['brosse','meche','ras','boucles-courtes','banane','crete','bol','afro','locks','nattes','macarons','chignon','pompons','pixie']; // every hairstyle that leaves the cheeks free
// ART-10: the wings and the jetpack went through the head there and were left with a hole where the bob hid them;
// their under layer for the short haircuts is the same, already erased and with that hole filled (-g; -q for the
// ponytail; made by tools/gapfill.py)
const GAPFILL=new Set(['maths-e8','science-e10']);
// ART-10: the ponytail leaves the left side of the bob empty too, where a cape's collar line then floated by her cheek:
// art/perso/gap-queue.webp (bob minus the ponytail haircut, above the chin) erases it
const GAPQ='queue';
// the same lines traced along the bob were left on the clothes too (vests, apron, collar, a dress): erased the same way
const GAPSLOTS=new Set(['back','body','neck','robe']);
// ART-02: the hats were cut on the bob too, so the spikes of the short haircuts rose behind the wizard hat's cone (and a
// little by the explorer and propeller hats): item/<k>-cut-<haircut>.webp erases them (made by tools/cut-courte.py)
const CUTH={"maths-e1":["brosse","meche","ras","boucles-courtes","banane","crete","bol","mi-longs","afro","locks","nattes","macarons","chignon","pompons","pixie"],"dictee-e4":["banane","crete","mi-longs","chignon"],"geo-e2":["brosse","meche","boucles-courtes","banane","crete","mi-longs","afro","locks","macarons","chignon","pompons","pixie"],"science-e5":["brosse","meche","boucles-courtes","banane","crete","bol","mi-longs","locks","chignon","pixie"],"lecture-e3":["boucles-courtes"]};
const cutsOf=(worn,h)=>worn.flatMap(it=>[...(it.cut?[`art/perso/${it.s?'s/':''}item/${it.k}-cut.webp?v=${PERSO_V}`]:[]),...((CUTH[it.k]||[]).includes(h)?[`art/perso/item/${it.k}-cut-${h}.webp?v=${PERSO_V}`]:[])]);
const SUIT='science-r2';
async function paintIt(g,it,tag,a,h){const L=itemLayers(it,tag,a),q=h===GAPQ;if(!(GAPSLOTS.has(it.slot)&&(GAP.includes(h)||q)))return paint(g,L);
 if(tag==='under'&&GAPFILL.has(it.k))return paint(g,L.map(([src,col])=>[src.replace('-under-fixed.webp',`-under-fixed-${q?'q':'g'}.webp`),col]));
 const c=canvas(),cg=c.getContext('2d');await paint(cg,L);cg.globalCompositeOperation='destination-out';cg.drawImage(await pic(`art/perso/${q?'gap-queue':'headgap'}.webp?v=${PERSO_V}`),0,0,CW,CH);g.drawImage(c,0,0)}
async function compose(a,h,worn,faces,flat){a={...a,robeOn:robeOn(worn)};
 const B=k=>`art/perso/${BD(a)}${h}-${k}.webp?v=${PERSO_V}`,PT=k=>`art/perso/${BD(a)}patch-${k}.webp?v=${PERSO_V}`;
 // ART-03: in the space suit the whole long sleeve turns with the arm (its own arm masks, from the shoulder seam), and
 // the suit's shoulders are closed underneath (patch cut from a Nano Banana 3 edit of the suit without arms)
 const suit=worn.some(it=>it.k===SUIT),SA=k=>`art/perso/${BD(a)?'s/':''}item/${SUIT}-${k}.webp?v=${PERSO_V}`; // the boy's own suit layers in s/item (ART-03, 22/12)
 const [mL,mR]=await Promise.all(['l','r'].map(s=>pic(suit?SA('arm-'+s):`art/perso/${BD(a)}arm-${s}.webp?v=${PERSO_V}`)));
 // her whole figure, with holes where an item hides part of her (a hand closing on a wand)
 const full=canvas(),fg=full.getContext('2d');
 await paint(fg,[[B('skin'),a.skin],[B('hair'),a.hairColor],[B('dress'),a.outfit],[B('fixed')],[B('light')]]);
 fg.globalCompositeOperation='destination-out';for(const u of cutsOf(worn,h))fg.drawImage(await pic(u),0,0,CW,CH);fg.globalCompositeOperation='source-over';
 if(flat){const c=canvas(),g=c.getContext('2d');for(const it of worn)await paintIt(g,it,'under',a,h);g.drawImage(full,0,0);
  for(const sl of ORDER)for(const it of worn.filter(it=>it.slot===sl)){await paintIt(g,it,'over',a,h);await paintIt(g,it,'calm',a,h)}return [await blob(ring(c,c))]}
 // the body without its arms, sleeves closed
 const body=canvas(),bg=body.getContext('2d');bg.drawImage(full,0,0);bg.globalCompositeOperation='destination-out';bg.drawImage(mL,0,0,CW,CH);bg.drawImage(mR,0,0,CW,CH);bg.globalCompositeOperation='source-over';
 if(suit)await paint(bg,[...(h==='long'?[[SA('patch-hair'),a.hairColor]]:[]),[SA('patch-fixed')]]);
 else await paint(bg,[...(h==='long'?[[PT('hair'),a.hairColor]]:[]),[PT('fixed')],[PT('light')]]);
 // items: under the body, over it (per face), in each hand
 const under=canvas(),ug=under.getContext('2d');for(const it of worn)await paintIt(ug,it,'under',a,h);
 const over=async face=>{const c=canvas(),g=c.getContext('2d');
  for(const sl of ORDER){if(sl==='lhand'||sl==='rhand')continue;if(sl==='expr'){if(face)await paint(g,itemLayers(face,'over',a));continue}
   for(const it of worn.filter(it=>it.slot===sl)){await paintIt(g,it,'over',a,h);if(!face)await paintIt(g,it,'calm',a,h)}}return c}; // ART-42: 'calm' = what an item shows on the calm face only (the smile under the feather mask)
 const arm=async(m,sl)=>{const c=masked(full,m,'destination-in'),g=c.getContext('2d');g.drawImage(masked(await over(null),m,'destination-in'),0,0);
  for(const it of worn.filter(it=>it.slot===sl))await paintIt(g,it,'over',a,h);return c};
 const arms=[await arm(mL,'lhand'),await arm(mR,'rhand')];
 const bodies=[];for(const f of [null,...faces]){const c=canvas(),g=c.getContext('2d');g.drawImage(under,0,0);g.drawImage(body,0,0);
  let o=await over(f);o=masked(masked(o,mL,'destination-out'),mR,'destination-out');g.drawImage(o,0,0);bodies.push(c)}
 const sil=ring(bodies[0]);
 const pics=[...bodies.map(c=>{const o=canvas(),g=o.getContext('2d');g.drawImage(sil,0,0);g.drawImage(c,0,0);return o}),...arms.flatMap(c=>[c,ring(c)])];
 return Promise.all(pics.map(blob))}
// 4.40 (Glums: « en changeant la coiffure pour la première fois il y a un temps de chargement ») : a look asked with
// low=1 is painted ahead of time, one at a time, after a short pause, so the other hairstyles are ready before she taps.
let WQ=Promise.resolve(),WGEN=0; // a new warm() drops the looks still waiting from the previous one (she changed a colour)
function look(a,h,worn,faces,low){const key=[h,BD(a),a.skin,a.hairColor,a.outfit,faces.length,...worn.map(it=>it.k)].join('|');
 if(!LOOKS.has(key)){const L={key,ready:null};LOOKS.set(key,L);
  L.run=()=>{if(L.started)return;L.started=1;return compose(a,h,worn,faces).then(urls=>{L.ready=urls;
   document.querySelectorAll(`g[data-nlk="${CSS.escape(key)}"]`).forEach(gr=>{gr.innerHTML=lookImgs(urls,faces)})}).catch(()=>{})};
  if(low)WQ=WQ.then(()=>new Promise(ok=>setTimeout(ok,120))).then(()=>{if(low===WGEN)return L.run();if(!L.started)LOOKS.delete(key)});else L.run()}
 else if(!low)LOOKS.get(key).run(); // asked on screen while still waiting its turn: paint it now
 return LOOKS.get(key)}
// paint her look with every other hairstyle (same colours, same clothes) in the background
// JEU-36 (Glums 2026-12-22, « délai quand on change un attribut du personnage »): then her look with each other colour
// of hair, skin and clothes, so the first tap on a colour is quick too. cool() stops the queue when she leaves the page.
function warm(a,p){const worn=(p.names||[]).map(n=>itemOf(a,n)).filter(Boolean),faces=['happy','sad'].map(e=>ITEMS2['@'+e]).filter(Boolean);
 const g=++WGEN,h0=HAIRS.includes(a.hair)?a.hair:'long',O=typeof AV_OPT!=='undefined'?AV_OPT:null;
 if(O)['hairColor','outfit','skin'].forEach(k=>(O[k]||[]).forEach(([v])=>{if(v!==a[k])look({...a,[k]:v},h0,worn,faces,g)}));
 (typeof hairsOf==='function'?hairsOf(a):HAIRS).forEach(h=>look(a,h,worn,faces,g));return ''}
const cool=()=>{WGEN++};
// urls: bodies (neutral, then one per face), then left arm, its outline, right arm, its outline
const lookImgs=(urls,faces)=>{const {x,y,w,h:hh}=PERSO,im=u=>`<image href="${u}" x="${x}" y="${y}" width="${w}" height="${hh}"/>`,n=faces.length+1,[al,alo,ar,aro]=urls.slice(n);
 return `<g class="arm l">${im(alo)}</g><g class="arm r">${im(aro)}</g><g class="n">${im(urls[0])}</g>`+faces.map((f,i)=>`<g class="${f.k==='face-happy'?'h':'s'}">${im(urls[i+1])}</g>`).join('')
  +`<g class="arm l">${im(al)}</g><g class="arm r">${im(ar)}</g>`};
const itemOf=(a,n)=>(BD(a)&&ITEMS2S[n])||ITEMS2[n];
function avatarImg(a,p){const id='nl'+(++uid),h=HAIRS.includes(a.hair)?a.hair:'long',I=k=>`art/perso/${BD(a)}${h}-${k}.webp?v=${PERSO_V}`,{x,y,w,h:hh}=PERSO;
 const worn=(p.names||[]).map(n=>itemOf(a,n)).filter(Boolean),faces=['happy','sad'].map(e=>ITEMS2['@'+e]).filter(Boolean);
 const L=look(a,h,worn,faces),cls=worn.some(it=>it.k===SUIT)?(BD(a)?'av nl suit sb':'av nl suit'):'av nl'; // ART-03: the suit's sleeves turn at the shoulder seam (.suit pivots, the boy's own .sb ones)
 const spk=`<g class="spk h"><path d="M10 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#F2A900"/></g>
 <g class="spk h"><path d="M106 26l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z" fill="#FF7FA3"/></g>
 <g class="spk h"><path d="M110 78l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" fill="#4CC488"/></g>`;
 if(L.ready)return `<svg viewBox="0 0 120 160" class="${cls}" aria-hidden="true"><ellipse class="shd" cx="60" cy="154" rx="27" ry="4" fill="rgba(0,0,0,.14)"/>${spk}<g class="bd"><g data-nlk="${L.key}">${lookImgs(L.ready,faces)}</g></g>${p.pet||''}</svg>`;
 // not painted yet: the layers, without the outline filter, swapped for the picture as soon as it is ready
 const im=(k,f)=>`<image href="${I(k)}" x="${x}" y="${y}" width="${w}" height="${hh}"${f?` filter="url(#${id}${f})"`:''}/>`;
 const T={skin:'s',hair:'c',dress:'o'},J=(it,tag)=>layerKeys(it,tag,robeOn(worn)).map(k=>`<image href="art/perso/${it.s?'s/':''}item/${it.k}-${tag}-${k}.webp?v=${PERSO_V}" x="${x}" y="${y}" width="${w}" height="${hh}"${T[k]?` filter="url(#${id}${T[k]})"`:''}/>`).join('');
 const cuts=cutsOf(worn,h);
 const over=ORDER.map(sl=>sl==='expr'?faces.map(f=>`<g class="${f.k==='face-happy'?'h':'s'}">${J(f,'over')}</g>`).join(''):worn.filter(it=>it.slot===sl).map(it=>J(it,'over')+(it.calm?`<g class="n">${J(it,'calm')}</g>`:'')).join('')).join('');
 return `<svg viewBox="0 0 120 160" class="${cls}" aria-hidden="true"><defs>${tint(id+'s',a.skin)}${tint(id+'c',a.hairColor)}${tint(id+'o',a.outfit)}${cuts.length?`<mask id="${id}m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="200"><rect x="-20" y="-20" width="160" height="200" fill="#fff"/>${cuts.map(u=>`<image href="${u}" x="${x}" y="${y}" width="${w}" height="${hh}"/>`).join('')}</mask>`:''}</defs>
 <ellipse class="shd" cx="60" cy="154" rx="27" ry="4" fill="rgba(0,0,0,.14)"/>${spk}
 <g class="bd"><g data-nlk="${L.key}">${worn.map(it=>J(it,'under')).join('')}<g${cuts.length?` mask="url(#${id}m)"`:''}>${im('skin','s')}${im('hair','c')}${im('dress','o')}${im('fixed')}${im('light')}</g>${over}</g></g>${p.pet||''}</svg>`}
// 4.32 wardrobe pictures: each item worn by her own character (her colours), cropped to the item (TBOX, in the
// 120x160 frame, made by refonte-art/calques/tbox.py); robes show the whole dress. Painted once (queued, one at a time),
// meanwhile and for locked items (shown as a shadow) the item's own layers, untinted.
const TBOX={"maths-e0":[82.7,80.0,116.2,127.0],"maths-e1":[19.1,15.1,98.0,68.5],"maths-e2":[11.7,101.0,38.2,126.1],"maths-e3":[46.6,90.4,70.0,103.9],"maths-e4":[22.5,88.4,94.3,147.4],"maths-e5":[15.9,93.5,37.3,124.5],"maths-e6":[38.0,56.9,78.8,78.5],"maths-r0":[35.7,90.3,81.0,134.9],"maths-r1":[35.5,90.3,81.0,134.9],"maths-r2":[35.7,90.3,81.3,134.7],"maths-r3":[35.7,90.3,81.0,134.9],"maths-s0":[36.2,140.1,80.5,154.4],"maths-s1":[39.7,144.3,76.9,154.1],"maths-s2":[39.0,137.4,77.6,154.8],"maths-s3":[35.7,143.7,81.2,153.8],"dictee-e0":[22.4,29.5,94.3,80.7],"dictee-e1":[74.9,56.7,112.5,128.2],"dictee-e2":[43.6,87.7,74.6,103.9],"dictee-e3":[11.4,99.2,39.0,128.7],"dictee-e4":[25.2,24.2,80.7,55.9],"dictee-e5":[25.2,88.4,91.6,145.7],"dictee-e6":[34.1,55.9,82.5,77.0],"dictee-r0":[33.6,89.9,83.0,136.4],"dictee-r1":[36.2,98.7,80.7,134.9],"dictee-r2":[35.5,90.3,81.5,134.7],"dictee-r3":[35.7,90.3,81.0,134.7],"dictee-s0":[38.5,141.1,78.3,154.9],"dictee-s1":[40.2,143.3,76.4,154.9],"dictee-s2":[40.2,136.1,76.6,154.8],"dictee-s3":[38.0,139.6,78.6,155.4],"geo-e0":[34.8,86.7,82.0,126.8],"geo-e1":[1.3,109.0,34.8,133.7],"geo-e2":[19.0,23.7,97.8,64.3],"geo-e3":[83.7,107.1,103.4,133.0],"geo-e4":[48.3,90.3,68.5,118.9],"geo-e5":[36.5,90.1,80.2,125.1],"geo-e6":[30.9,41.8,88.2,78.3],"geo-r0":[35.5,89.9,81.2,134.9],"geo-r1":[35.5,90.3,81.2,135.1],"geo-r2":[35.7,90.3,81.2,134.7],"geo-r3":[35.7,90.3,81.2,134.7],"geo-s0":[39.4,139.3,77.3,154.9],"geo-s1":[39.5,144.5,77.1,154.8],"geo-s2":[33.3,143.8,83.5,155.8],"geo-s3":[40.6,137.3,76.1,154.1],"science-e0":[31.6,41.8,84.7,60.5],"science-e1":[47.8,92.1,69.0,103.6],"science-e2":[82.2,88.2,111.7,126.8],"science-e3":[27.2,89.9,89.4,131.4],"science-e4":[1.1,85.9,38.9,126.3],"science-e5":[29.9,15.5,86.9,53.5],"science-e6":[31.3,61.5,85.2,76.6],"science-r0":[35.7,90.3,81.2,135.1],"science-r1":[35.5,90.3,81.2,134.7],"science-r2":[27.9,89.6,88.9,142.8],"science-r3":[35.7,90.3,81.2,134.7],"science-s0":[39.0,140.6,77.8,155.1],"science-s1":[39.5,136.6,77.3,154.6],"science-s2":[38.7,141.1,78.3,155.4],"science-s3":[40.2,136.1,76.8,154.9]};
const THUMBS=new Map();let TQ=Promise.resolve();
function thumbLook(a,h,it){const key=[h,a.skin,a.hairColor,a.outfit,it.k].join('|');
 if(!THUMBS.has(key)){const T={key,ready:null};THUMBS.set(key,T);
  TQ=TQ.then(()=>compose(a,h,[it],[],1)).then(u=>{T.ready=u[0];document.querySelectorAll(`g[data-nlt="${CSS.escape(key)}"]`).forEach(g=>{g.innerHTML=timg(u[0])})}).catch(()=>{})}
 return THUMBS.get(key)}
const timg=u=>{const {x,y,w,h}=PERSO;return `<image href="${u}" x="${x}" y="${y}" width="${w}" height="${h}"/>`};
function thumb(name,a,locked,box){const it=ITEMS2[name];let b0=it&&TBOX[it.k];if(!b0)return null;
 if(it.slot==='robe')b0=[Math.min(b0[0],35.5),Math.min(b0[1],89.5),Math.max(b0[2],81.5),Math.max(b0[3],136)];
 const m=it.slot==='robe'||it.slot==='back'?3:4,c=[(b0[0]+b0[2])/2,(b0[1]+b0[3])/2],hw=Math.max((b0[2]-b0[0])/2+m,22),hh=Math.max((b0[3]-b0[1])/2+m,22),b=[c[0]-hw,c[1]-hh,c[0]+hw,c[1]+hh],vb=`${b[0]} ${b[1]} ${b[2]-b[0]} ${b[3]-b[1]}`,[X,Y,W,H]=box||[b[0],b[1],b[2]-b[0],b[3]-b[1]];
 const raw=()=>['under','over'].map(t=>(it[t]||[]).map(k=>timg(`art/perso/item/${it.k}-${t}-${k}.webp?v=${PERSO_V}`)).join('')).join('');
 let inner;if(locked)inner=raw();else{const h=HAIRS.includes(a.hair)?a.hair:'long',T=thumbLook(a,h,it);inner=`<g data-nlt="${T.key}">${T.ready?timg(T.ready):raw()}</g>`}
 return `<svg x="${X}" y="${Y}" width="${W}" height="${H}" viewBox="${vb}" overflow="hidden" style="overflow:hidden;filter:none">${inner}</svg>`}
// p: what avatarSVG worked out (L(slot), front, robe and shoe drawings, sleeve colour, which hands hold something, the familiar)
function avatar(a,p){const id='nl'+(++uid),skin=a.skin,L=p.L;
 const foot=x=>`<path d="M${x-8.5} 151 Q${x-9} 143 ${x-0.5} 142.6 Q${x+8} 142.6 ${x+8.6} 151 Q${x} 153 ${x-8.5} 151Z" fill="#E5484D" ${O}/><path d="M${x-5.5} 145.6 Q${x-2} 144.2 ${x+1.5} 144.6" stroke="${HI}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
 return `<svg viewBox="0 0 120 160" class="av nl" aria-hidden="true"><defs><filter id="${id}w" x="-10%" y="-12%" width="120%" height="124%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter><clipPath id="${id}h"><ellipse cx="60" cy="57" rx="26" ry="24"/></clipPath><clipPath id="${id}d"><path d="${DRESS}"/></clipPath></defs>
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
// 4.32 (Glums chose « réinventé », pilot 3): the 48 maths monsters redrawn by Nano Banana 3 from their code drawing,
// 4.34 the other subjects the same way (art/mon/<cat>-<level>.webp, white outline baked), standing on the shadow.
// Dictée: the monster takes its language's colour (hue, DHUE). The code monsters' language hat is not laid on the
// picture (it looked stuck on, Glums 03:54); DHAT (top of the head, from monproc2.py) is kept for a drawn hat later.
// Wardrobe things drawn ALONE (Glums 03:44: the wardrobe shows the item, never a crop of her wearing it). Keys <cat>-<r|s|e><j>,
// the list is written by the image script; a key missing here keeps the code drawing.
const WEAR=new Set(["dictee-e0", "dictee-e1", "dictee-e10", "dictee-e2", "dictee-e3", "dictee-e4", "dictee-e5", "dictee-e6", "dictee-e7", "dictee-e8", "dictee-e9", "dictee-r0", "dictee-r1", "dictee-r2", "dictee-r3", "dictee-s0", "dictee-s1", "dictee-s2", "dictee-s3", "geo-e0", "geo-e1", "geo-e10", "geo-e2", "geo-e3", "geo-e4", "geo-e5", "geo-e6", "geo-e7", "geo-e8", "geo-e9", "geo-r0", "geo-r1", "geo-r2", "geo-r3", "geo-s0", "geo-s1", "geo-s2", "geo-s3", "histoire-e0", "histoire-e1", "histoire-e10", "histoire-e2", "histoire-e3", "histoire-e4", "histoire-e5", "histoire-e6", "histoire-e7", "histoire-e8", "histoire-e9", "histoire-r0", "histoire-r1", "histoire-s0", "histoire-s1", "lecture-e0", "lecture-e1", "lecture-e10", "lecture-e2", "lecture-e3", "lecture-e4", "lecture-e5", "lecture-e6", "lecture-e7", "lecture-e8", "lecture-e9", "lecture-r0", "lecture-r1", "lecture-s0", "lecture-s1", "maths-e0", "maths-e1", "maths-e10", "maths-e2", "maths-e3", "maths-e4", "maths-e5", "maths-e6", "maths-e7", "maths-e8", "maths-e9", "maths-r0", "maths-r1", "maths-r2", "maths-r3", "maths-s0", "maths-s1", "maths-s2", "maths-s3", "orthographe-e0", "orthographe-e1", "orthographe-e10", "orthographe-e2", "orthographe-e3", "orthographe-e4", "orthographe-e5", "orthographe-e6", "orthographe-e7", "orthographe-e8", "orthographe-e9", "orthographe-r0", "orthographe-r1", "orthographe-s0", "orthographe-s1", "science-e0", "science-e1", "science-e10", "science-e2", "science-e3", "science-e4", "science-e5", "science-e6", "science-e7", "science-e8", "science-e9", "science-r0", "science-r1", "science-r2", "science-r3", "science-s0", "science-s1", "science-s2", "science-s3"]);
// the T-shirt and shorts twins of the dresses (style « T-shirt et short »): art/item/s/<cat>-r<j>.webp
const WEARS=new Set(["dictee-r0", "dictee-r1", "dictee-r2", "dictee-r3", "geo-r0", "geo-r1", "geo-r2", "geo-r3", "histoire-r0", "histoire-r1", "lecture-r0", "lecture-r1", "maths-r0", "maths-r1", "maths-r2", "maths-r3", "orthographe-r0", "orthographe-r1", "science-r0", "science-r1", "science-r3"]);
// ART-21: the version with the white outline drawn in (art/bord); raw = without, for the dark shape of a thing not won yet
const wear=(c,s,j,body,raw)=>{const k=c+'-'+(s==='robe'?'r':s==='shoes'?'s':'e')+j,sh=body==='short'&&s==='robe'&&WEARS.has(k);return sh||WEAR.has(k)?`<image href="${ART}${raw?'':'bord/'}item/${sh?'s/':''}${k}.webp?v=${raw?PERSO_V:BORD_V}" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>`:null};
// Album stickers drawn by AI (Glums OK'd 2026-12-20): art/stk/<cat>-<j>.webp, list written by the image script; shown from art/bord, where
// tools/contour.py draws the white outline (ART-21).
const STKA=new Set(["dictee-0", "dictee-1", "dictee-10", "dictee-11", "dictee-12", "dictee-2", "dictee-3", "dictee-4", "dictee-5", "dictee-6", "dictee-7", "dictee-8", "dictee-9", "geo-0", "geo-1", "geo-10", "geo-11", "geo-12", "geo-2", "geo-3", "geo-4", "geo-5", "geo-6", "geo-7", "geo-8", "geo-9", "histoire-0", "histoire-1", "histoire-10", "histoire-11", "histoire-12", "histoire-2", "histoire-3", "histoire-4", "histoire-5", "histoire-6", "histoire-7", "histoire-8", "histoire-9", "lecture-0", "lecture-1", "lecture-10", "lecture-11", "lecture-12", "lecture-13", "lecture-14", "lecture-15", "lecture-16", "lecture-17", "lecture-2", "lecture-3", "lecture-4", "lecture-5", "lecture-6", "lecture-7", "lecture-8", "lecture-9", "maths-0", "maths-1", "maths-10", "maths-11", "maths-12", "maths-13", "maths-14", "maths-15", "maths-16", "maths-2", "maths-3", "maths-4", "maths-5", "maths-6", "maths-7", "maths-8", "maths-9", "orthographe-0", "orthographe-1", "orthographe-10", "orthographe-11", "orthographe-12", "orthographe-2", "orthographe-3", "orthographe-4", "orthographe-5", "orthographe-6", "orthographe-7", "orthographe-8", "orthographe-9", "science-0", "science-1", "science-10", "science-11", "science-12", "science-2", "science-3", "science-4", "science-5", "science-6", "science-7", "science-8", "science-9", "lecture-18", "lecture-19", "lecture-20", "lecture-21", "lecture-22", "lecture-23", "lecture-24", "lecture-25", "lecture-26", "lecture-27"]);
// own cache version for one redrawn sticker (ART-60: the palm tree's leaves are green)
const STK_V={'geo-1':'4.185'};
const sticker=(c,j)=>STKA.has(c+'-'+j)?`<image href="${ART}bord/stk/${c}-${j}.webp?v=${STK_V[c+'-'+j]||BORD_V}" x="0" y="0" width="64" height="64" preserveAspectRatio="xMidYMid meet"/>`:null;
const MONCATS=['maths','dictee','geo','science','lecture','histoire','orthographe'];
const DHAT={"0":[79.6,3.2,1],"1":[75.9,-6.7,1],"2":[79.8,23.3,1],"3":[86.6,-8.7,1],"4":[84.9,-5.0,1],"5":[98.0,-5.9,1],"6":[92.3,5.2,1],"7":[84.1,-0.1,1],"8":[80.8,-0.1,1],"9":[80.4,-0.1,1],"10":[85.7,-11.2,1],"11":[76.3,4.8,1],"12":[79.6,1.9,1],"13":[82.3,-2.6,1],"14":[79.6,-6.7,1],"15":[70.8,4.4,1],"16":[78.2,-9.9,1],"17":[81.4,-11.2,1],"18":[85.1,-2.2,1],"19":[65.9,12.6,1],"20":[82.0,17.9,1],"21":[75.1,-11.2,1],"22":[83.7,-11.2,1],"23":[87.8,9.7,1],"24":[80.0,17.5,1],"25":[74.7,0.3,1],"26":[75.1,15.1,1],"27":[77.1,-4.6,1],"28":[67.3,10.5,1],"29":[76.5,-11.2,1],"30":[79.6,2.8,1],"31":[73.4,3.2,1],"32":[88.2,-11.2,1],"33":[90.0,-11.2,1],"34":[79.6,14.2,1],"35":[79.6,3.2,1],"36":[88.4,-11.2,1],"37":[78.4,0.7,1],"38":[79.6,16.7,1],"39":[103.4,15.1,1],"40":[79.6,33.5,1],"41":[79.6,25.7,1],"42":[84.1,-9.1,1],"43":[79.6,33.9,1],"44":[79.6,47.0,1],"45":[80.0,-11.2,1],"46":[79.6,8.9,1],"47":[79.6,-4.2,1]};
// 4.111: the maths have 4 more monsters (files 48-51), shown before the emperor (file 47), who stays the last one
// own cache version for one redrawn monster (bump here, not BORD_V)
const MON_V={};
const MONX={maths:4},monFile=(L,cat)=>{const x=MONX[cat]||0;return !x||L<47?L:L===47+x?47:L+1};
// JEU-154 (Glums 26/12): the grand boss at the end of CP has its own picture, a crown laid on top (it loses it half-way
// through the fight) and its throne room behind the fight: art/boss/<cat>-<L>.webp and -decor.webp, one crown for all.
// b, c = where the body and the crown sit in the 164 box: x, y, width, height
const BOSS_V='1',BOSS={"maths-23":{"b":[2.1,19.0,155.8,133.0],"c":[48.8,-12.0,62.3,46.3]},"geo-9":{"b":[11.9,7.0,136.2,145.0],"c":[55.5,-12.0,49.0,36.4]},"science-13":{"b":[8.7,12.1,142.5,139.9],"c":[55.1,-12.0,51.3,38.1]},"lecture-34":{"b":[2.7,2.3,154.7,149.7],"c":[49.8,-12.0,49.5,36.7]},"orthographe-23":{"b":[16.4,-1.8,127.3,153.8],"c":[57.1,-12.0,45.8,34.0]}};
const bossIm=(f,[x,y,w,h])=>`<image href="${ART}boss/${f}.webp?v=${BOSS_V}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const bossDecor=(L,cat)=>BOSS[cat+'-'+L]?`${ART}boss/${cat}-${L}-decor.webp?v=${BOSS_V}`:'';
function monster(L,cat,lang){if(!MONCATS.includes(cat)||!(L>=0&&L<48+(MONX[cat]||0)))return null;
 let im=`<image href="${ART}mon/${cat}-${monFile(L,cat)}.webp?v=${MON_V[cat+'-'+monFile(L,cat)]||BORD_V}" x="-2" y="-12" width="164" height="164" preserveAspectRatio="xMidYMax meet"/>`,defs='';const B=BOSS[cat+'-'+L];
 if(B)im=bossIm(cat+'-'+L,B.b)+`<g class="bcrown">${bossIm('couronne',B.c)}</g>`;
 if(cat==='dictee'&&lang&&typeof dlc==='function'){const l=dlc(lang),id='nlm'+(++uid),h=DHAT[L]||[80,8,1];
  defs=`<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="hueRotate" values="${DHUE[l]}"/></filter></defs>`;
  im=`<g filter="url(#${id})">${im}</g>`}  // the hat laid on top looked wrong (Glums 03:54): language shown by colour only
 return `<svg viewBox="-6 -14 172 172" class="mon nlimg" aria-hidden="true">${defs}<ellipse cx="80" cy="150" rx="46" ry="6" fill="rgba(0,0,0,.18)"/><g class="mb">${im}</g></svg>`}
// Plume, the maths familiar (grown too, the app makes it bigger)
// 4.33 (Glums: « refaire les familiers »): the 12 familiars, baby (stage 1) and grown (stage 2), redrawn by Nano Banana 3,
// the grown one from the new baby (art/pet/<cat>-<i>-<stage>.webp, white outline baked); feet at (0,0) like the code ones
const PET_CATS=['maths','dictee','geo','science','lecture','histoire','orthographe','bonus'];
// a familiar redrawn later gets its own version here, so only its pictures are fetched again (ART-09: Pixel the chameleon)
const PET_V={};
const pet=(cat,i,stage)=>PET_CATS.includes(cat)&&i>=0&&i<3?`<image href="${ART}pet/${cat}-${i}-${stage>1?2:1}.webp?v=${PET_V[cat+'-'+i]||BORD_V}" x="-25" y="-47" width="50" height="48" preserveAspectRatio="xMidYMax meet"/>`:null;
// the Jardin enchanté theme (science, index 1), drawn first (pilot); the 11 others came with the night overhaul
// (Glums 2026-12-20: band, ground, visitor and the 6 icons all by AI, art/theme/<cat>-<i>-<part>.webp).
// THM is written by the image script: band (b) and ground (g) sizes in pixels.
const JARDIN='science:1';
const THM={"dictee:0":{"b":[1043,176],"g":[1184,176]},"dictee:1":{"b":[912,176],"g":[919,176]},"dictee:2":{"b":[840,176],"g":[1047,176]},"geo:0":{"b":[984,176],"g":[1168,176]},"geo:1":{"b":[1168,176],"g":[1173,176]},"geo:2":{"b":[1178,176],"g":[1022,176]},"lecture:0":{"b":[1163,176],"g":[970,176]},"lecture:1":{"b":[1173,176],"g":[1113,176]},"lecture:2":{"b":[903,176],"g":[995,176]},"maths:0":{"b":[1211,176],"g":[1051,176]},"maths:1":{"b":[1055,176],"g":[1398,176]},"maths:2":{"b":[1152,176],"g":[1189,176]},"science:0":{"b":[826,176],"g":[1405,176]},"science:2":{"b":[1361,176],"g":[1178,176]},"histoire:0":{"b":[819,176],"g":[722,176]},"histoire:1":{"b":[811,176],"g":[1095,176]},"histoire:2":{"b":[740,176],"g":[912,176]},"orthographe:0":{"b":[952,176],"g":[762,176]},"orthographe:1":{"b":[1035,176],"g":[691,176]},"orthographe:2":{"b":[848,176],"g":[657,176]}};
const strip=(f,w=1408,h=176)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><image href="${ART}${f}" width="${w}" height="${h}"/></svg>`;
const tf=key=>'theme/'+key.replace(':','-');
const theme=key=>key===JARDIN?{band:strip('t1-bande.webp'),ground:strip('t2-sol.webp')}:THM[key]?{band:strip(`${tf(key)}-band.webp?v=${PERSO_V}`,...THM[key].b),ground:strip(`${tf(key)}-ground.webp?v=${PERSO_V}`,...THM[key].g)}:null;
const visitor=key=>key===JARDIN?`<img src="${ART}t3-escargot.webp" alt="" style="width:100%;display:block">`:THM[key]?`<img src="${ART}${tf(key)}-visitor.webp?v=${BORD_V}" alt="" style="width:100%;display:block">`:null;
const ICONS={maths:'i1-maths-tournesol',dictee:'i2-dictee-abeille',geo:'i3-geo-escargot',science:'i4-science-pot',exo:'i5-exo-graines',test:'i6-test-coccinelle',lecture:'i7-lecture-livre',histoire:'i8-histoire-chateau',orthographe:'i9-orthographe-plume'};
const icon=(key,n)=>key===JARDIN&&ICONS[n]?img(ICONS[n]+'.webp',-3,-3,54,54):THM[key]&&ICONS[n]?img(`${tf(key)}-${n}.webp?v=${BORD_V}`,-3,-3,54,54):null;
// album décors: « le jardin » (science, index 0) from the pilot; the 15 others drawn by AI (art/decor/<cat>-<j>.webp,
// DEC written by the image script). Glums chose « image IA + petites animations »: a light animated SVG laid on top
// (twinkles, bubbles, snow, petals...), left out for the still thumbnails.
const DEC=new Set(["dictee-0", "dictee-1", "dictee-2", "dictee-3", "geo-0", "geo-1", "geo-2", "geo-3", "histoire-0", "histoire-1", "histoire-2", "histoire-3", "lecture-0", "lecture-1", "lecture-2", "lecture-3", "maths-0", "maths-1", "maths-2", "maths-3", "orthographe-0", "orthographe-1", "orthographe-2", "orthographe-3", "science-1", "science-2", "science-3"]);
const decArt=id=>id==='science:0'?`url('${ART}d1-decor-jardin.webp')`:DEC.has(id.replace(':','-'))?`url('${ART}decor/${id.replace(':','-')}.webp?v=${PERSO_V}')`:null;
const DFX={'orthographe:0':'dust','orthographe:1':'bird','orthographe:2':'bird','orthographe:3':'dust','histoire:0':'dust','histoire:1':'bird','histoire:2':'bird','histoire:3':'dust','maths:0':'star','maths:1':'leaf','maths:2':'spark','maths:3':'spark','dictee:0':'bird','dictee:1':'note','dictee:2':'confetti','dictee:3':'dust',
 'geo:0':'gull','geo:1':'bubble','geo:2':'snow','geo:3':'heat','science:0':'petal','science:1':'star','science:2':'leaf','science:3':'bubble'};
function decFx(kind){let r=7;const rnd=()=>((r=(r*9301+49297)%233280)/233280),P=[];
 const sh={star:'<path d="M0-6L1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.5Z" fill="#FFF6C8"/>',spark:'<path d="M0-6L1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.5Z" fill="#fff"/>',
  leaf:'<path d="M-5 0Q0-5 5 0Q0 5-5 0Z" fill="#8FCB5C" stroke="#2B1E3F" stroke-width=".8"/>',petal:'<path d="M-4 0Q0-4 4 0Q0 4-4 0Z" fill="#FFC1DC" stroke="#2B1E3F" stroke-width=".7"/>',
  bubble:'<circle r="4" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="1"/>',snow:'<circle r="2.6" fill="#fff"/>',dust:'<circle r="1.6" fill="#FFF3C4"/>',heat:'<circle r="1.8" fill="#FFF3C4"/>',
  note:'<path d="M0 3a2.6 2 0 1 1 0-.1V-6h4" fill="none" stroke="#FFE07A" stroke-width="1.8"/><ellipse cx="-2.4" cy="3" rx="2.6" ry="2" fill="#FFE07A"/>',
  confetti:'<rect x="-2" y="-3" width="4" height="6" rx="1"/>',bird:'<path d="M-6-1Q-3-4 0 0Q3-4 6-1" fill="none" stroke="#2B1E3F" stroke-width="1.4"/>',gull:'<path d="M-6-1Q-3-4 0 0Q3-4 6-1" fill="none" stroke="#2B1E3F" stroke-width="1.4"/>'}[kind];
 const CC=['#FF6FA8','#FFD23F','#5BC0EB','#9BE564','#B28DFF'],n={star:14,spark:12,bubble:10,snow:26,dust:14,heat:8,leaf:7,petal:9,note:7,confetti:16,bird:3,gull:3}[kind];
 const an={star:'tw',spark:'tw',bubble:'rise',snow:'fall',dust:'fl',heat:'rise',leaf:'fall',petal:'fall',note:'rise',confetti:'fall',bird:'fly',gull:'fly'}[kind];
 for(let k=0;k<n;k++){const x=(rnd()*400).toFixed(0),y=(an==='fall'?rnd()*-60:an==='rise'?260+rnd()*60:kind==='star'||kind==='spark'?rnd()*150:20+rnd()*100).toFixed(0),
  d=(an==='tw'?2+rnd()*3:an==='fly'?18+rnd()*10:8+rnd()*8).toFixed(1),dl=(-rnd()*12).toFixed(1),s=(.7+rnd()*.7).toFixed(2);
  P.push(`<g transform="translate(${x} ${y}) scale(${s})"><g class="${an}" style="animation-duration:${d}s;animation-delay:${dl}s"${kind==='confetti'?` fill="${CC[k%5]}"`:''}>${sh}</g></g>`)}
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><style>
.tw{animation:tw 3s ease-in-out infinite alternate}@keyframes tw{from{opacity:.15}to{opacity:1}}
.rise{animation:rise 10s linear infinite}@keyframes rise{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-300px);opacity:0}}
.fall{animation:fall 12s linear infinite}@keyframes fall{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:1}100%{transform:translate(30px,380px) rotate(300deg);opacity:.8}}
.fl{animation:fl 9s ease-in-out infinite alternate}@keyframes fl{0%{transform:translate(0,0);opacity:.2}50%{opacity:1}100%{transform:translate(18px,-14px);opacity:.3}}
.fly{animation:fly 24s linear infinite}@keyframes fly{from{transform:translateX(-460px)}to{transform:translateX(460px)}}
</style>${P.join('')}</svg>`}
const decor=(id,still)=>{const a=decArt(id);if(!a)return null;if(still||!DFX[id])return a;
 return `url('data:image/svg+xml,${encodeURIComponent(decFx(DFX[id])).replace(/'/g,'%27')}') center/cover,${a}`};
// interface pictures (padlocks, « Réveille le monstre », treasure chest), art/ui/*.webp
const ui=n=>`${ART}ui/${n}.webp?v=${PERSO_V}`;

// images already carry their white outline: no second one from the sticker CSS
// her arms pivot at their new shoulders (42/78,91) in the corner mascot's animations
const st=document.createElement('style');st.textContent='svg.nlimg{filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))!important}.mascot svg.nl .arm.l{transform-origin:34.9px 104.3px}.mascot svg.nl .arm.r{transform-origin:81.8px 104px}.mascot.m-sad svg.nl .arm.l{transform:rotate(-12deg)}.mascot.m-sad svg.nl .arm.r{transform:rotate(12deg)}';
(document.head||document.documentElement).appendChild(st);

window.NL={avatar:avatarImg,warm,cool,thumb,wear,sticker,fxShift:{'maths:0':[-3,-7]},avatarCode:avatar,item,monster,bossDecor,pet,theme,visitor,icon,decor,ui,bordV:BORD_V};
})();
