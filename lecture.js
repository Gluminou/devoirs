/* Lecture sans micro (essai, Glums 21 December 2026), in French, English and Mandarin.
   Reading is checked by what she does, never by her voice: she reads a word or a sentence in her head and touches
   the right picture or word, or puts a sentence back in order. The distractors are chosen to look like the answer
   (loup / loupe / poule, cat / cap / hat, 日 rì / 目 mù / 田 tián), so only reading every letter or stroke finds it.
   A trial: it shows only on a device where a parent turned it on (Espace parents > Matières, devoirs-local.lecture =
   'on'), it has no monster, no Test and no unlock, and its levels stay on this device (devoirs-local.lect.*), so her
   progression is never touched. Pictures are emoji: no image to generate. The languages are the dictation ones.
   Each language is a pack (PACKS): its steps, its words with a picture, how a word and a sentence are drawn, the
   sentences to put back in order. Reading content is written per language, never translated; the interface texts
   go through tt().
   - French: the order of the sounds of her manual (Calimots, content.json > reading). A word opens at the first step
     where every sound it needs is known (graphemes(): silent letters [like this] and doubled consonants are free).
     Sentences to put in order come from the manual pages of that step, so they stay in the private content.
   - English (Glums chose Letters and Sounds): phase 2, 3, 4 then 5, set by set; each word is listed at the step where
     it becomes decodable, tricky words (the, was, said...) are read as wholes, as at school.
   - Mandarin (Glums chose pictographs first, then her first words): small groups of simplified characters; pinyin
     shows above a word while it is new (its step or the one after), then the character alone (Glums' choice); traps
     share a look (a tag per word: 'box' for 日 目 田 口...). */
(()=>{
const ON_KEY='devoirs-local.lecture';
const on=()=>localStorage.getItem(ON_KEY)==='on';
const plainW=w=>String(w).replace(/[·\[\]]/g,'');

/* ---------- French ---------- */
const FR_STEPS=[
 {n:'les voyelles, l et r',g:['a','e','i','o','u','é','l','r']},
 {n:'les sons f et m',g:['f','m']},
 {n:'le son ou',g:['ou']},
 {n:'le son v',g:['v']},
 {n:'le son ch',g:['ch']},
 {n:'le son j',g:['j']},
 {n:'le son s',g:['s']},
 {n:'le son n',g:['n']},
 {n:'le son p',g:['p']},
 {n:'le son t',g:['t']},
 {n:'le son b',g:['b']},
 {n:'les sons on et om',g:['on']},
 {n:'les sons c et k',g:['c']},
 {n:'le son au',g:['au']}];
const FR_KNOWN=FR_STEPS.map((_,k)=>new Set(FR_STEPS.slice(0,k+1).flatMap(s=>s.g)));
const VOW='aeiouyéèêëâàîïôûù';
function graphemes(w){
 const s=String(w).toLowerCase().replace(/\[[^\]]*\]/g,'').replace(/[·'’\-\s!?.,;:«»"]/g,''),out=[];
 for(let i=0;i<s.length;){
  const two=s.slice(i,i+2),nx=s[i+2]||'';
  if(two==='ch'||two==='ou'||two==='au'){out.push(two);i+=2;continue}
  // on / om sound only before a consonant other than n, m, or at the end (pont, pompier; not kimono, pomme)
  if((two==='on'||two==='om')&&!(nx&&(VOW+'nm').includes(nx))){out.push('on');i+=2;continue}
  const c=s[i];
  if(s[i+1]===c&&!VOW.includes(c)){out.push(c);i+=2;continue}
  out.push(c);i++}
 return out.map(g=>({y:'i','î':'i','â':'a','ô':'o','û':'u',k:'c'}[g]||g))}
const frStep=w=>{const g=graphemes(w);const k=FR_KNOWN.findIndex(K=>g.every(x=>K.has(x)));return k<0?Infinity:k};
// notation | emoji | gender (le / la) | a: can be the one on or under something, s: a thing to be on or under.
// One emoji per word within a language, never shared, so a picture always names one word.
const FR_WORDS=`ra[t]|🐀|m|a
ri[z]|🍚|m|
li[t]|🛏️|m|s
îl[e]|🏝️|f|s
li·la[s]|🪻|m|
fé[e]|🧚|f|a
fil|🧵|m|
mur|🧱|m|s
la·ma|🦙|m|a
ma·mi[e]|👵|f|a
fu·mé[e]|💨|f|
lou[p]|🐺|m|a
rou[e]|🛞|f|
four·mi|🐜|f|a
fou·lar[d]|🧣|m|
vé·lo|🚲|m|s
o·liv[e]|🫒|f|
lav[e]|🌋|f|
cha[t]|🐱|m|a
chou|🥬|m|
che·val|🐴|m|a
[h]ach[e]|🪓|f|
vach[e]|🐄|f|a
mouch[e]|🪰|f|a
ju[s]|🧃|m|
os|🦴|m|
sou·ri[s]|🐭|f|a
ours|🐻|m|a
ni[d]|🪺|m|
ân[e]|🫏|m|a
lun[e]|🌙|f|s
a·na·nas|🍍|m|
nou·nour[s]|🧸|m|a
na·vir[e]|🚢|m|s
pomm[e]|🍎|f|
poul[e]|🐔|f|a
pa·pa|👨|m|a
é·pé[e]|🗡️|f|
pil[e]|🔋|f|
soup[e]|🍲|f|
loup[e]|🔍|f|
tor·tu[e]|🐢|f|a
to·mat[e]|🍅|f|
mo·to|🏍️|f|s
tart[e]|🥧|f|
tu·lip[e]|🌷|f|
patt[e]|🐾|f|
tass[e]|☕|f|
pi·rat[e]|🏴‍☠️|m|
sty·lo|🖊️|m|
rout[e]|🛣️|f|
bé·bé|👶|m|a
bull[e]|🫧|f|
rob[e]|👗|f|
bol|🥣|m|s
ba·nan[e]|🍌|f|
ball[e]|🎾|f|
barb[e]|🧔|f|
bus|🚌|m|s
bouch[e]|👄|f|
bott[es]|👢|f|
ro·bo[t]|🤖|m|a
pon[t]|🌉|m|s
pom·pie[r]|🧑‍🚒|m|a
bon·bon|🍬|m|
bal·lon|🎈|m|s
mou·ton|🐑|m|a
me·lon|🍈|m|
sa·von|🧼|m|
bi·be·ron|🍼|m|
vi·o·lon|🎻|m|
li·on|🦁|m|a
a·vion|✈️|m|s
montr[e]|⌚|f|
ko·a·la|🐨|m|a
ki·mo·no|👘|m|
ski|🎿|m|
co·li[s]|📦|m|s
ca·rott[e]|🥕|f|
ca·nar[d]|🦆|m|a
cac·tus|🌵|m|
co·chon|🐷|m|a
ca·mion|🚚|m|s
sac|👜|m|
co·co|🥥|f|
é·col[e]|🏫|f|
au·to|🚗|f|s
chau·ssur[e]|👟|f|
as·tro·naut[e]|🧑‍🚀|m|a`.split('\n').map(l=>{const[w,e,g,r]=l.split('|');return{w,e,g,a:r==='a',s:r==='s',k:frStep(w),p:plainW(w)}});
/* The sentences of the manual: the step of a page is the sound it teaches; a page with no number takes the step
   of the numbered pages of its week. A new page beyond the last step goes to the last step. */
const PAGE_STEP=[[20,0],[22,1],[25,2],[26,3],[27,4],[28,5],[29,6],[30,7],[31,8],[33,9],[34,10],[35,11]];
function pageStep(L,all){if(L.page){const e=PAGE_STEP.find(([p])=>L.page<=p);return e?e[1]:FR_STEPS.length-1}
 if(L.week!=null){const s=all.filter(x=>x.page&&x.week===L.week).map(x=>pageStep(x,all));if(s.length)return Math.max(...s)}return Infinity}
function frSentences(){const all=(typeof C!=='undefined'&&C&&C.reading)||[],out=[],seen=new Set();
 all.filter(L=>(L.lang||'fr-FR').startsWith('fr')).forEach(L=>{const k=pageStep(L,all);if(!isFinite(k))return;
  (L.sections||[]).filter(s=>s.kind==='phrases'||s.kind==='texte').forEach(s=>s.items.forEach(t=>String(t).split(/(?<=[.!?])\s+/).forEach(x=>{
   x=x.trim();const key=plainW(x);
   // a lone ! or ? (French spacing) stays with the word before it, so it never becomes a tile of its own
   const w=x.split(/\s+/).reduce((a,t)=>{if(/^[!?.,]+$/.test(t)&&a.length)a[a.length-1]+='\u00a0'+t;else a.push(t);return a},[]);
   // Glums (4.69): « Il lit, Kali ? » or « Et Kali, lui, rit. » were hard to rebuild:
   // only plain statements of 4 to 7 words with one possible order: a full stop at the end, no « et », « mais », « ou »,
   // at most one place or company (« dans la rue avec Kali » could be said both ways)
   if(w.length<4||w.length>7||!/\.$/.test(x)||/[«»":;…,?!\d]/.test(x)||/(^|\s)(et|mais|ou)\s/i.test(plainW(x))||(plainW(x).match(/(^|\s)(à|dans|sur|sous|avec|chez|en)\s/gi)||[]).length>1||seen.has(key))return;seen.add(key);out.push({w:w.map(t=>({t})),k,p:key})})))});
 FR_OWN.forEach(x=>{if(!seen.has(x.p)){seen.add(x.p);out.push(x)}});
 return out}
/* Sentences written for the app (Glums 4.70: natural, one order only, no comma): each opens at the step where
   every word can be read, the little words of the chenille des mots outils and the manual's names aside. */
const FR_TOOLS=new Set(['à','là','est','un','une','il','y','a','elle','sur','et','dans','avec',"c'est",'le','la','les','l']);
const FR_NAMES=new Set(['lola','amine','kali','léo','mamie','papa','julie','nina','tonton','tatie']);
const frSentStep=x=>Math.max(0,...x.replace(/[.!?]/g,'').split(/\s+/).flatMap(t=>t.split(/['’]/)).map(t=>t.toLowerCase()).filter(t=>t&&!FR_TOOLS.has(plainW(t))&&!FR_NAMES.has(plainW(t))).map(frStep));
const FR_OWN=`Lo·la est là.|Il y a un ra[t].|Lo·la a un li[t].|Le ra[t] est sur le li[t].|Lo·la ri[t] a·vec A·min[e].|Le ra[t] est dans la ru[e].
Le la·ma est sur le mur.|La fé[e] ri[t] a·vec Lo·la.|Ma·mi[e] li[t] sur le li[t].|Il y a un[e] fé[e] sur l'îl[e].
Le lou[p] est sur le mur.|La four·mi est sur la rou[e].|Il y a un fou·lar[d] sur le li[t].
Lo·la a un vé·lo.|Le vé·lo est dans la ru[e].|Ma·mi[e] lav[e] le vé·lo.|A·min[e] a vu un lou[p].
Le cha[t] est sur le vé·lo.|Ma·mi[e] a un cha[t] rou[x].|Le che·val est dans l'al·lé[e].
Lo·la jou[e] a·vec le cha[t].|Ju·li[e] a un jo·li vé·lo.|Ju·li[e] est un[e] a·mi[e].
La sou·ri[s] est sur le mur.|Le cha[t] est sous le li[t].|Lo·la sou·ri[t] à Ma·mi[e].|L'ours est sur l'îl[e].
La lun[e] lui[t] sur la ru[e].|Le nou·nour[s] est sur le li[t].|Il y a un ni[d] sur le mur.|L'ân[e] est dans la ru[e].
Pa·pa ré·par[e] le vé·lo.|Lo·la a un[e] pomm[e].|La soup[e] est sur la napp[e].|La poul[e] est sous le li[t].
La tor·tu[e] est sous le ta·pi[s].|Lo·la a un[e] tart[e] à la to·mat[e].|Le pi·rat[e] est sur la mo·to.
Le bé·bé jou[e] a·vec la ball[e].|Le ro·bo[t] est sur le bus.|Lo·la a un[e] jo·li[e] rob[e].|Il y a un[e] bull[e] sur le bol.
Le mou·ton est sur le pon[t].|Le cha·ton jou[e] a·vec un bal·lon.|Le pom·pie[r] mon·t[e] sur le mur.|Ton·ton a un bon·bon.
Le ca·nar[d] est sur le lac.|Le co·chon est dans la cour.|Le ca·mion est sur le pon[t].|Le ko·a·la est sur l'ar·br[e].
Pa·pa est dans l'au·to.|La chau·ssur[e] est sous le li[t].|L'au·to est dans la ru[e].`
 .split(/[|\n]/).map(x=>({w:x.split(' ').map(t=>({t})),k:frSentStep(x),p:plainW(x)})).filter(x=>isFinite(x.k));
// « sur » is a word of the chenille des mots outils (read from the start); « sous » needs s and ou.
const frDet=(x,cap)=>{const v=/^[aeiouyéâîô]/i.test(x.w.replace(/^\[h\]/,''))?"l'":x.g==='f'?'la ':'le ';return cap?v[0].toUpperCase()+v.slice(1):v};
const FR={code:'fr-FR',steps:FR_STEPS,words:FR_WORDS,sp:' ',
 word:x=>sylHTML(x.w),tok:t=>sylHTML(t.t),plain:t=>plainW(t),
 rels:k=>k>=6?['on','under']:['on'],
 sent:(a,rel,b)=>(frDet(a,1)+a.w+' est '+(rel==='on'?'sur':'sous')+' '+frDet(b)+b.w+'.').split(' ').map(t=>({t})),
 sentences:frSentences};

/* ---------- English: Letters and Sounds (Glums' choice) ---------- */
const EN_STEPS=[
 {n:'s a t p i n m d'},{n:'g o c k ck'},{n:'e u r'},{n:'h b f ff l ll ss'},{n:'j v w x y z zz qu'},
 {n:'ch sh th ng'},{n:'ai ee igh oa oo'},{n:'ar or ur ow oi ear air er'},{n:'phase 4 : st, fr, nd…'},{n:'phase 5 : ay ou ie ea oy ir, a-e i-e o-e'}];
// '# step' then one word a line: word | emoji | a (on or under something) or s (a thing to be on or under)
const EN_WORDS=(()=>{let k=-1;return `# 0
map|🗺️
pan|🍳
ant|🐜|a
tap|🚰
pin|📌
tin|🥫
dad|👨
sad|😢
mad|😠
nap|😴
# 1
dog|🐶|a
cat|🐱|a
pig|🐷|a
cap|🧢
sock|🧦
tick|✔️
pot|🍯
kid|🧒|a
# 2
sun|☀️
nut|🥜
cup|🥤
rat|🐀|a
red|🔴
pen|🖊️
egg|🥚
duck|🦆|a
run|🏃
rock|🪨|s
net|🥅
mug|☕
rocket|🚀|s
# 3
hat|👒
bat|🦇|a
bed|🛏️|s
bus|🚌|s
bag|👜
fan|🪭
leg|🦵
log|🪵|s
bell|🔔
doll|🪆
hen|🐔|a
hut|🛖|s
bin|🗑️|s
kiss|💋
hug|🫂
hippo|🦛|a
lemon|🍋
rabbit|🐰|a
button|🔘
muffin|🧁
# 4
jug|🫗
van|🚐|s
web|🕸️
box|📦|s
fox|🦊|a
yak|🐃|a
jet|✈️|s
yo-yo|🪀
taxi|🚕|s
# 5
chips|🍟
chick|🐤|a
ship|🚢|s
fish|🐟|a
shell|🐚
shop|🏪
bath|🛁|s
ring|💍
king|🤴|a
wing|🪽
cash|💵
chess|♟️
# 6
rain|🌧️
nail|💅
bee|🐝|a
feet|🦶
sheep|🐑|a
seed|🌱
queen|👑|a
night|🌃
light|💡
boat|⛵|s
goat|🐐|a
coat|🧥
soap|🧼
moon|🌙|s
book|📖
cook|🧑‍🍳|a
hook|🪝
tooth|🦷
# 7
car|🚗|s
jar|🫙
fork|🍴
corn|🌽
horn|📯
cow|🐄|a
owl|🦉|a
coin|🪙
oil|🛢️
ear|👂
beard|🧔
hair|💇
chair|🪑|s
letter|✉️
hammer|🔨
ladder|🪜
butter|🧈
tower|🗼|s
farmer|🧑‍🌾|a
popcorn|🍿
shark|🦈|a
surf|🏄
church|⛪|s
torch|🔦
# 8
frog|🐸|a
crab|🦀|a
drum|🥁|s
flag|🚩
tent|⛺|s
nest|🪺
milk|🥛
hand|✋
lamp|🪔
tree|🌳|s
star|⭐
snail|🐌|a
train|🚆|s
sweets|🍬
spoon|🥄
skunk|🦨|a
clock|🕐
plant|🪴
gift|🎁
shrimp|🦐|a
plug|🔌
swim|🏊
sled|🛷|s
tractor|🚜|s
scarf|🧣
# 9
house|🏠|s
mouse|🐭|a
cloud|☁️|s
pie|🥧
tie|👔
leaf|🍃
tea|🍵
toy|🧸
boy|👦|a
bird|🐦|a
shirt|👕
girl|👧|a
whale|🐳|a
phone|📱
screw|🔩
cake|🎂|s
snake|🐍|a
kite|🪁
bike|🚲|s
nose|👃
bone|🦴
rose|🌹
cube|🧊
flute|🪈
skate|⛸️
grapes|🍇
saw|🪚
paw|🐾
dolphin|🐬|a
smile|😊
crayon|🖍️
mouth|👄`.split('\n').flatMap(l=>{if(l[0]==='#'){k=+l.slice(1);return[]}const[w,e,r]=l.split('|');return[{w,e,a:r==='a',s:r==='s',k,p:w}]})})();
// Sentences to put back in order, decodable at their step (tricky words: the, to, I, no, go, into from the start;
// he she we me be was you they all are my her from phase 3; said have like so do some come were there little one
// when out what from phase 4).
const EN_SENT=`0|Sam is sad.|I tap the tin.|Dad and Pam sit.|I sit in a pit.|Tim and Sid nap.|Pip is mad at Dad.
1|The cat is on a mat.|Dad got a big dog.|I can pat the pig.|Go and pat the cat.|The dog sat on a sock.|Tom can kick it.
2|The duck can run.|Mum got a red cup.|The rat is in the mud.|I got ten eggs.|Pop the pen in a cup.|The rocket is red.
3|The hen is in the hut.|Dad has a big red bus.|Kim fell off the bed.|A bat can fit in a bag.|Ben had a doll and a bell.|Get the lemon in the bag.
4|The fox is in the box.|A yak can get wet.|Jim has a red van.|Zak can zip up the bag.|The jet is quick.|Get the jug and the cup.
5|The chick is on the ship.|I can sing a song.|The king has a ring.|I had chips with fish.|This shell is thin.|The fish is in the bath.
6|The goat is in the rain.|She can see the moon.|We are all in the boat.|My feet are wet.|He has a book and a coat.|You can see the sheep.
7|The cow is on the farm.|The owl sat on the chair.|Her hair is long.|My car is in the park.|I can hear a horn.|They are in the garden.
8|The frog is in the pond.|I like the little star.|Come and swim in the pond.|What is in the tent?|There is a crab on the sand.|We have some sweets.
9|The snake is in the cake.|A mouse is in my house.|The boy has a toy kite.|I like to ride my bike.|Can you see the whale?|The girl has a pink shirt.`
 .split('\n').flatMap(l=>{const[k,...s]=l.split('|');return s.map(x=>({w:x.split(' ').map(t=>({t})),k:+k,p:x}))});
const EN={code:'en-GB',steps:EN_STEPS,words:EN_WORDS,sp:' ',
 word:x=>esc(x.w),tok:t=>esc(t.t),plain:t=>t,
 rels:k=>k>=7?['on','under']:['on'], // under needs er
 sent:(a,rel,b)=>`The ${a.w} is ${rel} the ${b.w}.`.split(' ').map(t=>({t})),
 sentences:()=>EN_SENT};

/* ---------- Mandarin: pictographs first, then her first words (Glums' choice) ---------- */
const ZH_STEPS=[{n:'premiers pictogrammes'},{n:'la nature'},{n:'les animaux'},{n:'le corps et la maison'},{n:'mes premiers mots'},
 {n:'fleurs, étoiles et livres'},{n:'encore des animaux'},{n:'la maison et les voyages'}];
// '# step' then: characters | pinyin | emoji | a or s (as in English) | look (words with the same look make the traps)
const ZH_WORDS=(()=>{let k=-1;return `# 0
人|rén|🧍|a|person
口|kǒu|👄||box
山|shān|⛰️|s|tri
水|shuǐ|💧||water
火|huǒ|🔥||water
日|rì|☀️||box
# 1
月|yuè|🌙|s|box
木|mù|🌳|s|tree
目|mù|👁️||box
手|shǒu|✋||horn
田|tián|🌾||box
雨|yǔ|🌧️||water
石|shí|🪨|s|tri
# 2
鱼|yú|🐟|a|bird
马|mǎ|🐴|a|bird
牛|niú|🐮|a|horn
羊|yáng|🐑|a|horn
鸟|niǎo|🐦|a|bird
虫|chóng|🐛|a|box
# 3
耳|ěr|👂||box
心|xīn|❤️||water
门|mén|🚪|s|door
车|chē|🚗|s|door
刀|dāo|🔪||person
米|mǐ|🍚||tree
# 4
猫|māo|🐱|a|dog
狗|gǒu|🐶|a|dog
苹果|píngguǒ|🍎||fruit
妈妈|māma|👩|a|ma
爸爸|bàba|👨|a|ma
老师|lǎoshī|🧑‍🏫|a|old
学校|xuéxiào|🏫|s|school
朋友|péngyǒu|🧑‍🤝‍🧑||ma
你好|nǐ hǎo|👋||hi
谢谢|xièxie|🙏||hi
红色|hóngsè|🟥||hi
# 5
花|huā|🌸||grass
草|cǎo|🌿||grass
云|yún|☁️|s|tri
星|xīng|⭐||box
书|shū|📖|s|book
球|qiú|⚽|s|book
# 6
鸡|jī|🐔|a|bird
鸭|yā|🦆|a|bird
兔|tù|🐰|a|bird
熊猫|xióngmāo|🐼|a|dog
老虎|lǎohǔ|🐯|a|old
猴子|hóuzi|🐒|a|dog
# 7
飞机|fēijī|✈️|s|fly
船|chuán|🚢|s|fly
房子|fángzi|🏠|s|house
床|chuáng|🛏️|s|house
椅子|yǐzi|🪑|s|tree
杯子|bēizi|🥤||tree
蛋|dàn|🥚||egg
面包|miànbāo|🍞||egg`.split('\n').flatMap(l=>{if(l[0]==='#'){k=+l.slice(1);return[]}const[w,py,e,r,v]=l.split('|');return[{w,py,e,a:r==='a',s:r==='s',v,k,p:w}]})})();
// Little words of the sentences, with the step where they first come (their pinyin shows while they are new).
const ZH_FUNC={'我':['wǒ',2],'是':['shì',2],'有':['yǒu',2],'在':['zài',2],'上':['shàng',2],'很':['hěn',2],'大':['dà',2],
 '下':['xià',3],'小':['xiǎo',3],'吃':['chī',3],'的':['de',3],'爱':['ài',4],'好':['hǎo',4],'红':['hóng',4],'看':['kàn',5],'天':['tiān',5]};
const zhTok=t=>{const x=ZH_WORDS.find(w=>w.w===t);if(x)return{t,py:x.py,k:x.k};const f=ZH_FUNC[t];return f?{t,py:f[0],k:f[1]}:{t,k:0}};
const ZH_SENT=`2|我 有 鱼|牛 在 山 上|鸟 在 木 上|我 是 人|羊 很 大|马 在 山 上
3|我 有 车|我 吃 米|虫 在 门 下|我 的 手 很 小|马 在 车 下|牛 在 车 上
4|我 爱 妈妈|爸爸 有 狗|猫 在 学校|我 有 朋友|我 吃 苹果|我 的 老师 很 好
5|我 看 书|猫 在 草 上|天 上 有 云|我 有 球|花 很 红|天 上 有 星
6|熊猫 吃 草|兔 在 花 下|猴子 在 木 上|老虎 很 大|鸡 吃 米|鸭 在 水 上
7|我 的 床 很 小|船 在 水 上|飞机 在 天 上|我 吃 蛋|爸爸 吃 面包|猫 在 椅子 下`
 .split('\n').flatMap(l=>{const[k,...s]=l.split('|');return s.map(x=>({w:x.split(' ').map(zhTok),k:+k,p:x.replace(/ /g,'')}))});
// pinyin above a word while it is new: at its own step and the next one (Glums: « au début, puis masqué »)
const ruby=(t,py,kw,k)=>py&&k-kw<=1?`<ruby>${esc(t)}<rt>${esc(py)}</rt></ruby>`:esc(t);
// Glums 2026-12-21: putting a Chinese sentence back in order is too hard at her level, so not offered yet.
const ZH={code:'zh-CN',steps:ZH_STEPS,words:ZH_WORDS,sp:'',han:1,no:['ordre'],
 word:(x,k)=>ruby(x.w,x.py,x.k,k),tok:(t,k)=>ruby(t.t,t.py,t.k,k),plain:t=>t,
 like:(a,b)=>(a.v&&a.v===b.v?3:0)+([...a.w].some(c=>b.w.includes(c))?2:0)+(a.w.length===b.w.length?1:0),
 rels:k=>k>=3?['on','under']:['on'],
 sent:(a,rel,b)=>[{t:a.w,py:a.py,k:a.k},zhTok('在'),{t:b.w,py:b.py,k:b.k},zhTok(rel==='on'?'上':'下')],
 sentences:()=>ZH_SENT};

/* ---------- the exercises, the same in every language ---------- */
const PACKS={'fr-FR':FR,'en-GB':EN,'zh-CN':ZH};
const langs=()=>{const l=(typeof dLangs==='function'?dLangs():['fr-FR']).filter(x=>PACKS[x]);return l.length?l:['fr-FR']};
const curLang=()=>{const l=langs(),c=localStorage.getItem('devoirs-local.lect.lang');return l.includes(c)?c:l[0]};
const P=()=>PACKS[curLang()];
const lastOf=p=>p.steps.length-1;

// How much two words look alike (same beginning, same end, shared letters, close length): the best traps.
function like(a,b){let p=0,q=0;while(p<a.length&&a[p]===b[p])p++;while(q<a.length&&q<b.length&&a[a.length-1-q]===b[b.length-1-q])q++;
 const sh=[...new Set(a)].filter(c=>b.includes(c)).length;return p*2+q*1.5+sh*.6-Math.abs(a.length-b.length)*.8}
function traps(pk,t,pool,n){const c=pool.filter(x=>x!==t&&x.e!==t.e).map(x=>({x,v:(pk.like?pk.like(t,x):like(t.p,x.p))+Math.random()*1.2})).sort((u,v)=>v.v-u.v);
 return shuffle(c.slice(0,n+2)).slice(0,n).map(o=>o.x)}

// The picture of « A on B »: A small over B; « A under B »: B over A small.
const scene=(top,bot)=>`<span class="lscene"><span class="t">${top}</span><span class="u">${bot}</span></span>`;
const pic=(a,rel,b)=>rel==='on'?scene(`<i class="sm">${a.e}</i>`,b.e):scene(b.e,`<i class="sm">${a.e}</i>`);

const EX=[
 {id:'mot-image',icon:'🖼️',title:()=>tt('Lis le mot, trouve l\'image'),say:()=>tt('Lis le mot dans ta tête, puis touche la bonne image.')},
 {id:'image-mot',icon:'🔤',title:()=>tt('Regarde l\'image, trouve le mot'),say:()=>tt('Regarde l\'image et touche le mot qui va avec.')},
 {id:'phrase-image',icon:'🧩',title:()=>tt('Lis la phrase, trouve l\'image'),say:()=>tt('Lis toute la phrase, puis touche le bon dessin.')},
 {id:'ordre',icon:'🔀',title:()=>tt('Remets la phrase dans l\'ordre'),say:()=>tt('Touche les mots dans l\'ordre pour faire la phrase.')}];
// The exercises a language offers (a pack can leave some out for now).
const exOf=pk=>EX.filter(e=>!(pk.no||[]).includes(e.id));
const wordsAt=(pk,k)=>pk.words.filter(x=>x.k<=k);
function firstStep(pk,id){const L=lastOf(pk);
 for(let k=0;k<=L;k++){const w=wordsAt(pk,k);
  if((id==='mot-image'||id==='image-mot')&&w.length>=4)return k;
  if(id==='phrase-image'&&w.filter(x=>x.a).length>=2&&w.filter(x=>x.s).length>=2)return k;
  if(id==='ordre'&&pk.sentences().filter(x=>x.k<=k).length>=4)return k}
 return L}
// French keeps the keys of 4.56 (devoirs-local.lect.<exercise>); the other languages have their own.
const lvKey=(pk,id)=>'devoirs-local.lect.'+(pk===FR?'':pk.code+'.')+id;
const stepFor=(pk,id)=>{const f=firstStep(pk,id),L=lastOf(pk),v=+store.get(lvKey(pk,id),f);return Math.max(f,Math.min(L,isFinite(v)?Math.floor(v):f))};
const mastered=(pk,id)=>+store.get(lvKey(pk,id),-1)>lastOf(pk);

/* The sentences with a picture are a fixed bank (12 a step, drawn once with a fixed seed), so each one can have its
   recorded voice for the correction (tools/voix.mjs, LECT.sayAll): every animal on every thing would be thousands. */
function rng(seed){let h=1779033703^seed.length;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),3432918353),h=h<<13|h>>>19;
 return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
const banks=new Map();
function phraseBank(pk){if(banks.has(pk))return banks.get(pk);const out=[],seen=new Set(),r=rng('lect-'+pk.code),pk1=a=>a[Math.floor(r()*a.length)];
 pk.steps.forEach((_,k)=>{const W=wordsAt(pk,k),A=W.filter(x=>x.a),S=W.filter(x=>x.s),rels=pk.rels(k);if(A.length<2||S.length<2)return;
  // what the step brings first: a new animal or a new thing, or « under » when it comes
  const isNew=(a,b,rel)=>a.k===k||b.k===k||(rel==='under'&&!pk.rels(k-1).includes('under'));
  for(let n=0,t=0;n<12&&t<600;t++){const a=pk1(A),b=pk1(S.filter(x=>x!==a)),rel=pk1(rels);if(!b)break;const key=a.p+'|'+rel+'|'+b.p;
   if(seen.has(key)||(t<300&&!isNew(a,b,rel)))continue;seen.add(key);out.push({a,rel,b,k,key});n++}});
 banks.set(pk,out);return out}
const sayOf=(pk,toks)=>toks.map(t=>pk.plain(t.t)).join(pk.sp);

// Ten questions; half on what the step brings (when there is enough), never twice the same.
function build(pk,id,k){const qs=[],used=new Set(),N=10;
 const take=(pool,fresh,keyOf)=>{const src=fresh.filter(x=>!used.has(keyOf(x))).length&&Math.random()<.5?fresh:pool,left=src.filter(x=>!used.has(keyOf(x)));
  const l=left.length?left:pool.filter(x=>!used.has(keyOf(x)));if(!l.length)return null;const x=pick(l);used.add(keyOf(x));return x};
 if(id==='mot-image'||id==='image-mot'){const pool=wordsAt(pk,k),fresh=pool.filter(x=>x.k===k);
  for(let j=0;j<N;j++){const t=take(pool,fresh,x=>x.p);if(!t)break;qs.push({t,opts:shuffle([t,...traps(pk,t,pool,3)])})}}
 else if(id==='phrase-image'){const pool=wordsAt(pk,k),A=pool.filter(x=>x.a),S=pool.filter(x=>x.s),bank=phraseBank(pk),fresh=bank.filter(x=>x.k===k),all=bank.filter(x=>x.k<=k);
  for(let tries=0;qs.length<N&&tries<200;tries++){const x=take(all,fresh,x=>x.key);if(!x)break;const{a,rel,b}=x;
   // Glums (4.70): four pictures. Always the same two upside down, then another one on top, another thing under
   const [a2,a3]=traps(pk,a,A.filter(x=>x!==b),2),[b2,b3]=traps(pk,b,S.filter(x=>x!==a),2);
   const more=shuffle([[a2,rel,b],[a,rel,b2]]).concat(shuffle([[a2,rel,b2],[a3,rel,b],[a,rel,b3]])).filter(o=>o[0]&&o[2]&&o[0]!==o[2]);
   const alt=[[a,rel==='on'?'under':'on',b],...more.slice(0,2)];
   const opts=shuffle([[a,rel,b],...alt]);if(opts.length<4)continue;
   qs.push({s:pk.sent(a,rel,b),opts:opts.map(o=>({h:pic(...o),ok:o[0]===a&&o[1]===rel&&o[2]===b}))})}}
 else{const pool=pk.sentences().filter(x=>x.k<=k),fresh=pool.filter(x=>x.k===k);
  for(let j=0;j<N;j++){const t=take(pool,fresh,x=>x.p);if(!t)break;const w=t.w;let o;
   for(let z=0;z<20;z++){o=shuffle(w.map((x,i)=>({x,i})));if(o.some((y,i)=>y.x.t!==w[i].t))break}qs.push({t,w,o})}}
 return qs}

const CSS=`.lword{font-family:var(--display);font-weight:700;font-size:clamp(46px,12vw,84px);text-align:center;margin:6px 0 16px;line-height:1.15}
.lsent{font-family:var(--display);font-weight:600;font-size:clamp(26px,6.4vw,44px);text-align:center;margin:6px auto 16px;line-height:1.35;max-width:900px}
.lpics{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:min(820px,100%);margin:0 auto}@media (max-width:620px){.lpics{grid-template-columns:repeat(2,1fr);width:min(420px,100%)}}
.lpic{border:3px solid var(--line);background:var(--paper);border-radius:22px;font-size:clamp(50px,14vw,86px);line-height:1;padding:14px 0;min-height:118px;display:flex;align-items:center;justify-content:center}
.lpic.ok{border-color:var(--ok);box-shadow:0 0 0 5px color-mix(in srgb,var(--ok) 35%,transparent)}.lpic.no{border-color:var(--bad);opacity:.55}
.lscene{display:inline-flex;flex-direction:column;align-items:center;line-height:.95}.lscene .sm{font-style:normal;font-size:.62em}.lscene .t,.lscene .u{display:block}
.lpics.sc .lpic{font-size:clamp(44px,11vw,72px)}
.lwords{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(720px,100%);margin:0 auto}
.lwords .gc{justify-content:center;font-size:clamp(26px,6.4vw,44px);min-height:76px;min-width:0}
.lbig{font-size:clamp(90px,24vw,150px);line-height:1.1;text-align:center;margin:4px 0 14px}
.lline{min-height:78px;border-bottom:3px dashed var(--line);display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:flex-end;padding:8px;width:min(900px,100%);margin:0 auto}
.lbank{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:18px auto 8px;width:min(900px,100%)}
.ltile{border:2px solid var(--line);background:var(--paper);border-radius:14px;padding:8px 14px;font-family:var(--display);font-weight:600;font-size:clamp(24px,5.8vw,36px);min-height:58px}
.lfix{font-family:var(--display);font-weight:700;font-size:clamp(24px,5.6vw,36px);text-align:center;line-height:1.3}
.ltile.gone{visibility:hidden}.lline .ltile{border-color:var(--accent)}
.lline.ok .ltile{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,var(--paper))}.lline.no .ltile{border-color:var(--bad)}
.lconsigne{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--muted);font-size:18px;text-align:center;margin:4px 0 6px}
.ltrial{display:inline-block;background:var(--t-lecture);color:#fff;border-radius:999px;padding:2px 10px;font-size:14px;font-weight:700;margin-left:6px;vertical-align:middle}
.lhan .lword{font-size:clamp(70px,18vw,120px)}.lhan .lwords .gc{font-size:clamp(36px,9vw,56px)}.lhan .ltile{font-size:clamp(30px,7vw,44px)}.lhan .lsent{font-size:clamp(34px,8vw,56px)}
.lfix.lhan{font-size:clamp(38px,9vw,58px)}
.lhan ruby rt{font-family:var(--body,inherit);font-weight:600;font-size:.36em;color:var(--muted);letter-spacing:0}
.llangs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 4px}`;
function css(){const old=document.getElementById('lectcss');if(old&&old.dataset.v==='2')return;if(old)old.remove();
 const s=document.createElement('style');s.id='lectcss';s.dataset.v='2';s.textContent=CSS;document.head.appendChild(s)}

const uiVoice=()=>typeof UI_VOICE!=='undefined'?UI_VOICE:'fr-FR';
const sayUI=t=>speak(t,uiVoice(),.8);
// step names are reading content (written per language), not interface texts
const stepName=(pk,k)=>pk===EN?tt('les sons {s}',{s:pk.steps[k].n}):pk.steps[k].n;
const langName=l=>(typeof LANGS!=='undefined'&&LANGS[l])?`${LANGS[l].flag} ${esc(LANGS[l].name)}${l==='zh-CN'?' <small>zhōngwén</small>':''}`:l;

function menu(){css();header(tt('Lecture'),'#');const pk=P(),L=langs();
 view().innerHTML=`<p class="note exrule">${tt('Lecture sans micro')} <span class="ltrial">${tt('essai')}</span><br>${tt('Lis dans ta tête et touche la bonne réponse. Avec 8 bonnes réponses sur 10, l\'exercice passe au niveau suivant.')}</p>
  ${L.length>1?`<div class="llangs">${L.map(l=>`<button class="chip" data-lang="${l}" aria-pressed="${l===pk.code}">${langName(l)}</button>`).join('')}</div>`:''}
  <p class="sect">${tt('Choisis ton exercice')}</p><div class="list">${exOf(pk).map(e=>{const f=firstStep(pk,e.id),k=stepFor(pk,e.id);
   return `<button class="item ex" data-go="#lecture/${e.id}"><span class="ic">${e.icon}</span><span class="tx"><b>${esc(e.title())}</b><small>${lvHtml(k-f,lastOf(pk)-f+1,mastered(pk,e.id))} · ${esc(stepName(pk,k))}</small></span></button>`}).join('')}</div>
  <p class="note">${pk===FR?tt('Les niveaux suivent l\'ordre des sons du manuel Calimots.'):pk===EN?tt('Les niveaux suivent l\'ordre Letters and Sounds de l\'école anglaise.'):tt('Les niveaux commencent par les caractères qui ressemblent à ce qu\'ils dessinent. Le pinyin aide au début, puis le caractère reste seul.')} ${tt('Essai : rien ne se gagne ici, et la progression reste sur cet appareil.')}</p>`;
 view().querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{localStorage.setItem('devoirs-local.lect.lang',b.dataset.lang);sfx('pop');menu()});
 view().querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))}

function run(id){css();const E=exOf(P()).find(e=>e.id===id);if(!E)return menu();
 const pk=P(),k=stepFor(pk,id),qs=build(pk,id,k),L=lastOf(pk);header(E.title(),'#lecture');
 if(!qs.length){view().innerHTML=`<p class="note">${tt('Pas encore assez de mots pour cet exercice.')}</p>`;return}
 let i=0,ok=0,locked=false,t0=0,ms=0,alive=true;const res=[];
 leave=()=>{alive=false;hush()};
 // One sentence shows pinyin on all its words or on none: while one word is new, every word has it (Glums saw a tile without).
 const tk=toks=>{const on=pk.han&&toks.some(t=>t.py&&k-t.k<=1);return t=>pk.tok(on?Object.assign({},t,{k}):t,k)};
 const sent=toks=>toks.map(tk(toks)).join(pk.sp);
 const plainOf=toks=>sayOf(pk,toks);
 const dots=()=>`<div class="dots">${qs.map((_,j)=>`<span class="dot${j===i?' cur':''}${res[j]===true?' ok':res[j]===false?' no':''}"></span>`).join('')}</div>`;
 const top=()=>`${dots()}<div class="lconsigne"><span>${esc(E.say())}</span><button class="btn" id="lsay" aria-label="${esc(tt('Réécouter la consigne'))}">🔊</button></div>`;
 const draw=()=>{locked=false;const q=qs[i];let h='';
  if(id==='mot-image')h=`<div class="lword">${pk.word(q.t,k)}</div><div class="lpics">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="${j+1}">${o.e}</button>`).join('')}</div>`;
  else if(id==='image-mot')h=`<div class="lbig" aria-hidden="true">${q.t.e}</div><div class="lwords">${q.opts.map((o,j)=>`<button class="gc" data-j="${j}"><span>${pk.word(o,k)}</span></button>`).join('')}</div>`;
  else if(id==='phrase-image')h=`<div class="lsent">${sent(q.s)}</div><div class="lpics sc">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="${j+1}">${o.h}</button>`).join('')}</div>`;
  else h=`<div class="lline" id="lline"></div><div class="lbank">${q.o.map((o,j)=>`<button class="ltile" data-j="${j}">${tk(q.w)(o.x)}</button>`).join('')}</div>
   <div class="row" style="justify-content:center"><button class="btn" id="lundo">↩️ ${tt('Retirer le dernier mot')}</button><button class="btn main big" id="lok" disabled>${tt('Valider ✓')}</button></div>`;
  view().innerHTML=`<div class="${pk.han?'lhan':''}">${top()+h}</div><div class="fb" id="fb"></div>`;
  $('lsay').onclick=()=>sayUI(E.say());if(i===0)setTimeout(()=>{if(alive)sayUI(E.say())},250);
  t0=Date.now();
  if(id==='ordre')wireOrder(q);else view().querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>answer(+b.dataset.j,b))};
 function wireOrder(q){const placed=[],line=$('lline');
  const paint=()=>{const v=$('lok');if(v)v.disabled=placed.length<q.o.length;line.innerHTML=placed.map((j,n)=>`<button class="ltile" data-p="${n}">${tk(q.w)(q.o[j].x)}</button>`).join('');
   view().querySelectorAll('.lbank .ltile').forEach(b=>b.classList.toggle('gone',placed.includes(+b.dataset.j)));
   line.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{if(locked)return;placed.splice(+b.dataset.p,1);paint()})};
  view().querySelectorAll('.lbank .ltile').forEach(b=>b.onclick=()=>{if(locked)return;const j=+b.dataset.j;if(placed.includes(j))return;placed.push(j);sfx('pop');paint();
   });
  // Glums (4.70): she checks herself with « Valider », once every word is placed; nothing is judged before
  $('lok').onclick=()=>{if(locked||placed.length<q.o.length)return;const good=placed.every((j,n)=>q.o[j].x.t===q.w[n].t);line.classList.add(good?'ok':'no');answer(good?1:0,null,good)};
  $('lundo').onclick=()=>{if(locked||!placed.length)return;placed.pop();paint()}}
 function answer(j,el,orderOk){if(locked)return;locked=true;const q=qs[i];ms+=Math.min(60000,Date.now()-t0);
  const right=id==='ordre'?!!orderOk:id==='phrase-image'?q.opts[j].ok:q.opts[j]===q.t;res[i]=right;if(right)ok++;beep(right);
  if(id!=='ordre')view().querySelectorAll('[data-j]').forEach(b=>{const n=+b.dataset.j,good=id==='phrase-image'?q.opts[n].ok:q.opts[n]===q.t;
   if(n===j)b.classList.add(right?'ok':'no');if(!right&&good)b.classList.add('ok')});
  const d=view().querySelectorAll('.dot')[i];if(d)d.classList.add(right?'ok':'no');
  // the correction always shows the pinyin (she needs to hear and see the right answer)
  const toks=id==='ordre'?q.w:id==='phrase-image'?q.s:[{t:q.t.w,py:q.t.py,k:k}];
  const fixHTML=toks.map(t=>pk.tok(Object.assign({},t,{k}),k)).join(pk.sp),fixSay=plainOf(toks);
  if(right){$('fb').innerHTML=`<div class="say ok">${tt('Bravo !')}</div>`;const at=i;setTimeout(()=>{if(alive&&i===at)next()},id==='ordre'?1500:1100);return}
  $('fb').innerHTML=`<div class="corr"><div class="say no">${tt('Pas tout à fait')}</div><div class="lfix ${pk.han?'lhan':''}">${fixHTML}</div></div><button class="btn main big" id="nx">${i===qs.length-1?tt('Fini ★'):tt('Suivant ▶')}</button>`;
  const sayFix=()=>alive?speak(fixSay,pk.code,.8):null;
  if(typeof fixWait==='function')fixWait($('nx'),sayFix);else setTimeout(sayFix,450);$('nx').onclick=next;$('fb').scrollIntoView({block:'nearest',behavior:'smooth'})}
 function next(){if(typeof hush==='function')hush();i++;if(i<qs.length)draw();else finish()}
 function finish(){const n=qs.length,good=ok/n>=.8,cur=+store.get(lvKey(pk,id),-1);let msg;
  if(good&&k<L){store.set(lvKey(pk,id),k+1);msg=`<p class="lvlmove up">🚀 ${tt('Niveau supérieur ! Prochain exercice : {step}',{step:esc(stepName(pk,k+1))})}</p>`}
  else if(good){if(!(cur>L))store.set(lvKey(pk,id),L+1);msg=`<p class="lvlmove up">🏆 ${tt('Exercice maîtrisé : tu as lu tout ce qui est prévu jusqu\'ici !')}</p>`}
  else msg=`<p class="lvlmove down">${tt('On garde ce niveau ({step}). Encore un essai ?',{step:esc(stepName(pk,k))})}</p>`;
  const avg=Math.round(ms/n/100)/10,log=store.get('devoirs-local.lect.log',[]);log.push({d:new Date().toISOString().slice(0,10),lang:pk.code,id,k,ok,n,s:avg});store.set('devoirs-local.lect.log',log.slice(-60));
  endCard(ok,n,'lecture',id,()=>run(id),'#lecture',msg+`<p class="note">⏱ ${tt('{s} s en moyenne par question',{s:String(avg).replace('.',',')})}</p>`)}
 draw()}

function route(b){if(!b)return menu();run(b)}
function toggle(){localStorage.setItem(ON_KEY,on()?'off':'on')}
// Everything the Lecture says, for tools/voix.mjs: the instructions (in French, the app's language) and, in each
// language, every word, every sentence of the bank and every sentence to put in order (what a correction says).
function sayAll(){const out=EX.map(e=>['fr-FR',e.say()]);
 for(const pk of Object.values(PACKS)){pk.words.forEach(x=>out.push([pk.code,pk.plain(x.w)]));
  phraseBank(pk).forEach(x=>out.push([pk.code,sayOf(pk,pk.sent(x.a,x.rel,x.b))]));
  pk.sentences().forEach(x=>out.push([pk.code,sayOf(pk,x.w)]))}
 return out}
window.LECT={on,toggle,route,sayAll,phraseBank,PACKS,graphemes,frSentences,build,firstStep,pageStep};
})();
