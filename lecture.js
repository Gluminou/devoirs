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
   - French: the order of the official CP guide (Éducation nationale). A word opens at the first step
     where every sound it needs is known (graphemes(): silent letters [like this] and doubled consonants are free).
     A sentence to put in order opens at the step where all its words can be read.
   - English (Glums chose Letters and Sounds): phase 2, 3, 4 then 5, set by set; each word is listed at the step where
     it becomes decodable, tricky words (the, was, said...) are read as wholes, as at school.
   - Mandarin (Glums chose pictographs first, then her first words): small groups of simplified characters; pinyin
     shows above a word while it is new (its step or the one after), then the character alone (Glums' choice); traps
     share a look (a tag per word: 'box' for 日 目 田 口...). */
(()=>{
const plainW=w=>String(w).replace(/[·\[\]]/g,'');

/* ---------- French ---------- */
// The order of the official guide « Pour enseigner la lecture et l'écriture au CP » (Éducation nationale, focus
// « Un exemple de progression dans l'étude des correspondances graphèmes-phonèmes », periods 1 to 5): the app is sold,
// so it follows no manual (Glums 21 December). Vowels come with l and r so that the first level has words to read.
const FR_STEPS=[
 {n:'les voyelles, l et r',g:['a','é','i','o','u','l','r']},
 {n:'les sons f et j',g:['f','j']},
 {n:'le son ou',g:['ou']},
 {n:'e et eu',g:['e','eu']},
 {n:'fl, fr, bl, cl…',g:['Cl']},
 {n:'les sons v et ch',g:['v','ch']},
 {n:'les sons p et t',g:['p','t']},
 {n:'les sons b et d',g:['b','d']},
 {n:'révision : b, d, p, q',g:[]},
 {n:'les sons m et n',g:['m','n']},
 {n:'les sons gn et z',g:['gn','z']},
 {n:'s, ss et s qui fait z',g:['s']},
 {n:'révision',g:[]},
 {n:'c, k et qu',g:['c']},
 {n:'g et gu',g:['g']},
 {n:'an, am, en, em',g:['an']},
 {n:'on, om et un',g:['on','un']},
 {n:'in, im, ain, ein',g:['in']},
 {n:'oi et oin',g:['oi','oin']},
 {n:'au et eau',g:['au']},
 {n:'è, ê, ai, ei, ent muet',g:['è','ent']},
 {n:'révision',g:[]},
 {n:'elle, esse, ette, er, ec',g:['èc']},
 {n:'er, ez, et à la fin',g:['er']},
 {n:'ph et h',g:['ph','h']},
 {n:'c et ç qui font s',g:['ç']},
 {n:'g et ge qui font j',g:['gj']},
 {n:'i qui fait y : ciel, ien',g:['yod']},
 {n:'le son x',g:['x']},
 {n:'révision : in, ain, ein, yn',g:['yn']},
 {n:'tion',g:['tion']},
 {n:'ay, oy, uy, ail, eil',g:['ay','ail']},
 {n:'ill, aille, eille',g:['ill','aill']},
 {n:'le son w',g:['w']},
 {n:'révision',g:[]}];
const FR_KNOWN=FR_STEPS.map((_,k)=>new Set(FR_STEPS.slice(0,k+1).flatMap(s=>s.g)));
const VOW='aeiouyéèêëâàîïôûùœ';
/* The sounds a word needs. A silent letter [like this] costs nothing but still counts as what
   follows (ba·nan[e]: no « an »; ro·s[e]: s between vowels is z); a syllable dot stops a digraph (li·on is not « ion »).
   'Cl' marks two consonants read together (fl, br, tr…); 'èc' is e read è before two consonants or a last one (sel, ette). */
function graphemes(w){
 const A=[];let mute=0,b=0;
 for(const ch of String(w).toLowerCase()){if(ch==='['){mute=1;continue}if(ch===']'){mute=0;continue}
  if(ch==='·'){b=1;continue}if(/['’\-\s!?.,;:«»"]/.test(ch))continue;A.push({c:ch,m:mute,b});b=0}
 const n=A.length,out=[],c=i=>i>=0&&i<n?A[i].c:'',V=i=>VOW.includes(c(i)||'#');
 // the pronounced letters s from i, with no syllable dot inside unless br
 const at=(i,x,br)=>{for(let j=0;j<x.length;j++){const y=A[i+j];if(!y||y.c!==x[j]||y.m||(j&&y.b&&!br))return false}return true};
 const nas=i=>!(V(i)||c(i)==='n'||c(i)==='m');
 const multi=A.some(x=>x.b),last=i=>!A.slice(i).some(x=>!x.m);
 if(n>=3&&A.slice(-3).every(x=>x.m)&&A.slice(-3).map(x=>x.c).join('')==='ent')out.push('ent');
 for(let i=0;i<n;){
  if(A[i].m){i++;continue}
  const go=(l,...g)=>{out.push(...g);i+=l},C=A[i].c,R=x=>at(i,x),RB=x=>at(i,x,1);
  if(R('eau'))go(3,'au');
  else if(RB('euill')&&V(i+5))go(5,'aill');else if(RB('œill')&&V(i+4))go(4,'aill');
  else if((RB('aill')||RB('eill'))&&V(i+4))go(4,'aill');
  else if(RB('ouill'))go(5,'ou','ill');
  else if(R('euil')&&!V(i+4)&&c(i+4)!=='l')go(4,'ail');else if(R('œil')&&!V(i+3)&&c(i+3)!=='l')go(3,'ail');
  else if((R('ail')||R('eil'))&&!V(i+3)&&c(i+3)!=='l')go(3,'ail');
  else if(R('oin')&&nas(i+3))go(3,'oin');
  else if((R('ain')||R('aim')||R('ein'))&&nas(i+3))go(3,'in');
  else if(R('ien')&&nas(i+3))go(3,'yod','in');
  else if(R('ti')&&at(i+2,'on'))go(2,'tion');
  else if((RB('oy')||RB('ay')||RB('uy'))&&V(i+2))go(2,'ay');
  else if(R('oi'))go(2,'oi');
  else if(R('ou'))go(2,'ou');else if(R('au'))go(2,'au');
  else if(R('eu')||R('œu'))go(2,'eu');else if(C==='œ')go(1,'eu');
  else if(R('ai')||R('ei'))go(2,'è');
  else if(R('ch'))go(2,'ch');else if(R('ph'))go(2,'ph');else if(R('gn'))go(2,'gn');
  else if(R('qu'))go(2,'c');
  else if(R('gu')&&'eiyéèê'.includes(c(i+2)||'#'))go(2,'g');
  else if(R('ge')&&'aou'.includes(c(i+2)||'#'))go(2,'gj');
  else if((R('an')||R('am')||R('en')||R('em'))&&nas(i+2))go(2,'an');
  else if((R('in')||R('im'))&&nas(i+2))go(2,'in');
  else if((R('yn')||R('ym'))&&nas(i+2))go(2,'yn');
  else if((R('on')||R('om'))&&nas(i+2))go(2,'on');
  else if((R('un')||R('um'))&&nas(i+2))go(2,'un');
  else if((R('er')||R('ez'))&&last(i+2))go(2,R('ez')||multi?'er':'èc');
  else if(C==='e'&&A[i+1]&&A[i+1].m&&last(i+1)&&'rz'.includes(c(i+1)))go(1,'er');
  else if(C==='e'&&A[i+1]&&A[i+1].m&&last(i+1)&&c(i+1)==='t')go(1,'è');
  else if(RB('ill')&&(V(i+3)||i+3>=n))go(3,'ill');
  else if(C==='i'&&A[i+1]&&!A[i+1].m&&!A[i+1].b&&V(i+1))go(1,'yod');
  else if(C==='e'){const x=c(i+1),y=c(i+2),cons=z=>z&&!VOW.includes(z);
   const ec=cons(x)&&!A[i+1].m&&(x==='x'||y===x||(cons(y)&&!(('bcdfgptv'.includes(x))&&'lr'.includes(y)&&!A[i+2].b))||last(i+2));
   go(1,ec?'èc':'e')}
  else if(C==='è'||C==='ê')go(1,'è');
  else if(C==='c'&&'eiyéèê'.includes(c(i+1)||'#'))go(1,'ç');
  else if(C==='g'&&'eiyéèê'.includes(c(i+1)||'#'))go(1,'gj');
  else if(!VOW.includes(C)&&c(i+1)===C&&!A[i+1].m)go(2,C);
  else if(C==='s'&&V(i-1)&&V(i+1))go(1,'z');
  else{go(1,C);if('bcdfgkptv'.includes(C)&&A[i]&&'lr'.includes(c(i))&&!A[i].b&&!A[i].m)out.push('Cl')}}
 return out.map(g=>({y:'i','î':'i','ï':'i','â':'a','à':'a','ô':'o','û':'u','ù':'u','ë':'e',k:'c'}[g]||g))}
const frStep=w=>{const g=graphemes(w);const k=FR_KNOWN.findIndex(K=>g.every(x=>K.has(x)));return k<0?Infinity:k};
// notation | emoji | gender (le / la) | a: can be the one on or under something, s: a thing to be on or under.
// One emoji per word within a language, never shared, so a picture always names one word.
const FR_WORDS=`ra[t]|🐀|m|a
ri[z]|🍚|m|
li[t]|🛏️|m|s
îl[e]|🏝️|f|s
fé[e]|🧚|f|a
fil|🧵|m|
mur|🧱|m|s
la·ma|🦙|m|a
ma·mi[e]|👵|f|a
lou[p]|🐺|m|a
rou[e]|🛞|f|
four·mi|🐜|f|a
fou·lar[d]|🧣|m|
vé·lo|🚲|m|s
o·liv[e]|🫒|f|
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
bé·bé|👶|m|a
bull[e]|🫧|f|
rob[e]|👗|f|
bol|🥣|m|s
ba·nan[e]|🍌|f|
ball[e]|🎾|f|
bus|🚌|m|s
bouch[e]|👄|f|
bott[es]|👢|f|
ro·bo[t]|🤖|m|a
pon[t]|🌉|m|s
pom·pier|🧑‍🚒|m|a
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
as·tro·naut[e]|🧑‍🚀|m|a
dé|🎲|m|s
dou·ch[e]|🚿|f|
lé·zar[d]|🦎|m|a
ca·deau|🎁|m|s
ro·s[e]|🌹|f|
di·no·sau·r[e]|🦕|m|a
den[t]|🦷|f|
pan·da|🐼|m|a
man·teau|🧥|m|
tam·bour|🥁|m|s
ru·ban|🎀|m|
ten·t[e]|⛺|f|s
di·a·man[t]|💎|m|
frit[e]|🍟|f|
crab[e]|🦀|m|a
dra·peau|🚩|m|
cloch[e]|🔔|f|
bro·co·li|🥦|m|
ar·br[e]|🌳|m|s
flût[e]|🪈|f|
gâ·teau|🎂|m|s
gui·tar[e]|🎸|f|
ba·gu[e]|💍|f|
ti·gr[e]|🐯|m|a
dra·gon|🐉|m|a
kan·gou·rou|🦘|m|a
la·pin|🐰|m|a
sa·pin|🎄|m|s
main|✋|f|
pain|🍞|m|
train|🚆|m|s
pou·ssin|🐥|m|a
pin·gouin|🐧|m|a
ro·cher|🪨|m|s
nez|👃|m|
dan·ser|💃|m|
chan·ter|🎤|m|
ra·mer|🚣|m|
frai·s[e]|🍓|f|
lai[t]|🥛|m|
chai·s[e]|🪑|f|s
fê·t[e]|🎉|f|
zè·br[e]|🦓|m|a
ba·lai|🧹|m|
mai·son|🏠|f|s
rei·n[e]|👸|f|a
ba·lei·n[e]|🐋|f|a
crê·p[e]|🥞|f|
é·lé·phan[t]|🐘|m|a
dau·phin|🐬|m|a
fleur|🌸|f|
feu|🔥|m|
cœur|❤️|m|
œuf|🥚|m|
roi|👑|m|a
oi·seau|🐦|m|a
poi·sson|🐟|m|a
é·toil[e]|⭐|f|
poir[e]|🍐|f|
mi·roir|🪞|m|
poin[g]|👊|m|
ci·tron|🍋|m|
gla·çon|🧊|m|
ce·ri·s[e]|🍒|f|
ci·seau[x]|✂️|m|
pou·c[e]|👍|m|
cir·qu[e]|🎪|m|
glac[e]|🍦|f|
o·ran·g[e]|🍊|f|
gi·raf[e]|🦒|f|a
an·g[e]|👼|m|a
fro·ma·g[e]|🧀|m|
nei·g[e]|❄️|f|
na·ger|🏊|m|
a·rai·gné[e]|🕷️|f|a
mon·ta·gn[e]|🏔️|f|s
cham·pi·gnon|🍄|m|s
cy·gn[e]|🦢|m|a
pei·gn[e]|🪮|m|
lu·nett[es]|👓|f|
chau·ssett[e]|🧦|f|
ser·pen[t]|🐍|m|a
sel|🧂|m|
mer|🌊|f|
é·chell[e]|🪜|f|
pou·bell[e]|🗑️|f|s
trom·pett[e]|🎺|f|
chien|🐶|m|a
pa·nier|🧺|m|s
ma·gi·cien|🧙|m|a
po·tion|🧪|f|
cra·yon|✏️|m|
fill[e]|👧|f|a
che·nill[e]|🐛|f|a
pa·pi·llon|🦋|m|a
co·quill[e]|🐚|f|
gre·nouill[e]|🐸|f|a
go·rill[e]|🦍|m|a
ci·trouill[e]|🎃|f|s
so·leil|☀️|m|
ré·veil|⏰|m|
ail|🧄|m|
é·cu·reuil|🐿️|m|a
œil|👁️|m|
fau·teuil|💺|m|s
a·beill[e]|🐝|f|a
bou·teill[e]|🍾|f|
o·reill[e]|👂|f|
feuill[e]|🍃|f|s
mé·daill[e]|🏅|f|
ta·xi|🚕|m|s
box[e]|🥊|f|
sa·xo·phon[e]|🎷|m|
ki·wi|🥝|m|
wa·gon|🚃|m|s`.split('\n').map(l=>{const[w,e,g,r]=l.split('|');return{w,e,g,a:r==='a',s:r==='s',k:frStep(w),p:plainW(w)}});
/* Sentences from the private content (content.json > reading), if any: each opens at the step where every word
   can be read, like the app's own sentences (no manual page order since the official order, 21 December). */
function frSentences(){const all=(typeof C!=='undefined'&&C&&C.reading)||[],out=[],seen=new Set();
 all.filter(L=>(L.lang||'fr-FR').startsWith('fr')).forEach(L=>{
  (L.sections||[]).filter(s=>s.kind==='phrases'||s.kind==='texte').forEach(s=>s.items.forEach(t=>String(t).split(/(?<=[.!?])\s+/).forEach(x=>{
   x=x.trim();const key=plainW(x),k=frSentStep(x);if(!isFinite(k))return;
   // a lone ! or ? (French spacing) stays with the word before it, so it never becomes a tile of its own
   const w=x.split(/\s+/).reduce((a,t)=>{if(/^[!?.,]+$/.test(t)&&a.length)a[a.length-1]+='\u00a0'+t;else a.push(t);return a},[]);
   // Glums (4.69): « Il lit, Kali ? » or « Et Kali, lui, rit. » were hard to rebuild:
   // only plain statements of 4 to 7 words with one possible order: a full stop at the end, no « et », « mais », « ou »,
   // at most one place or company (« dans la rue avec Kali » could be said both ways)
   if(w.length<4||w.length>7||!/\.$/.test(x)||/[«»":;…,?!\d]/.test(x)||/(^|\s)(et|mais|ou)\s/i.test(plainW(x))||(plainW(x).match(/(^|\s)(à|dans|sur|sous|avec|chez|en)\s/gi)||[]).length>1||seen.has(key))return;seen.add(key);out.push({w:w.map(t=>({t})),k,p:key})})))});
 FR_OWN.forEach(x=>{if(!seen.has(x.p)){seen.add(x.p);out.push(x)}});
 return out}
/* Sentences written for the app (Glums 4.70: natural, one order only, no comma): each opens at the step where
   every word can be read, the little words read as wholes and the characters' names aside. */
// Little words read as wholes from the start; the others open when they can be read; c, l, d, j, qu are elisions (c'est, l'île).
const FR_TOOLS=new Map([...['à','là','est','un','une','il','y','a','elle','sur','et','dans','avec',"c'est",'c','le','la','les','des','l','j'].map(w=>[w,0]),
 ...['en','son','de','d','chez','mais','trop','mon','non','bien','ce','très','rien','qu','quelle','ces','tes','quelques','quel','être','ses','mes','cet','leur'].map(w=>[w,frStep(w)])]);
const FR_NAMES=new Set(['lola','amine','kali','léo','mamie','papa','julie','nina','tonton','tatie']);
const frSentStep=x=>Math.max(0,...x.replace(/[.!?]/g,'').split(/\s+/).flatMap(t=>t.split(/['’]/)).map(t=>t.toLowerCase()).filter(t=>t&&!FR_NAMES.has(plainW(t))).map(t=>FR_TOOLS.has(plainW(t))?FR_TOOLS.get(plainW(t)):frStep(t)));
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
Le mou·ton est sur le pon[t].|Le cha·ton jou[e] a·vec un bal·lon.|Le pom·pier mon·t[e] sur le mur.|Ton·ton a un bon·bon.
Le ca·nar[d] est sur le lac.|Le co·chon est dans la cour.|Le ca·mion est sur le pon[t].|Le ko·a·la est sur l'ar·br[e].
Pa·pa est dans l'au·to.|La chau·ssur[e] est sous le li[t].|L'au·to est dans la ru[e].
Le lé·zar[d] est sur le dé.|Lo·la a un ca·deau.|Le di·no·sau·r[e] est dans la dou·ch[e].|Ma·mi[e] a un[e] ro·s[e].
Le pan·da a un ru·ban.|Ma·man est dans la ten·t[e].|Lo·la a mal à la den[t].|Le tam·bour est sous le li[t].
Le cra·b[e] est sur le sa·bl[e].|Lo·la a un[e] frit[e].|La cloch[e] est dans l'ar·br[e].|Pa·pa a un dra·peau.
Le bé·bé dor[t] dans le li[t].|Le dé est sous le bol.
Le dra·gon a un gâ·teau.|Le kan·gou·rou a un[e] gui·tar[e].|La ba·gu[e] est sur le gâ·teau.|Le ti·gr[e] est sous l'ar·br[e].
Le la·pin est sous le sa·pin.|Le train est sur le pon[t].|Le pou·ssin est dans ma main.|Lo·la a du pain.
Lo·la va dan·ser a·vec Lé·o.|Le pin·gouin est sur le ro·cher.|A·min[e] a·dor[e] chan·ter.|Il va ra·mer sur le lac.
La rei·n[e] est dans la mai·son.|Lo·la a un[e] frai·s[e].|Pa·pa fai[t] un[e] crê·p[e].|Le zè·br[e] est dans la fo·rê[t].
L'é·lé·phan[t] a un[e] fleur.|Le dau·phin sau·t[e] dans l'eau.|La poul[e] a pon·du un œuf.|Le feu est dans la che·mi·né[e].
Le roi est sur la chai·s[e].|Les oi·seau[x] chan·t[ent].|Le poi·sson est dans l'eau.|Les en·fan[ts] jou[ent] dans la cour.
Le che·val est loin.|Le cha[t] est dans un coin.|Le pin·gouin a un poin[g] fer·mé.
La ce·ri·s[e] est sur le gâ·teau.|Le ci·tron est sur la ta·bl[e].|Lo·la a un[e] glac[e] au ci·tron.
La gi·raf[e] man·g[e] un[e] o·ran·g[e].|L'an·g[e] a un[e] ro·s[e].|Le pi·geon est sur le toi[t].|Lo·la na·g[e] a·vec Pa·pa.
L'a·rai·gné[e] est sur le mur.|Il y a de la nei·g[e] sur la mon·ta·gn[e].|Le cy·gn[e] est sur le lac.|Le cham·pi·gnon est sous l'ar·br[e].
La ba·lei·n[e] est dans la mer.|Le ser·pen[t] est sous la chai·s[e].|La chau·ssett[e] est sous le li[t].|L'é·chell[e] est contr[e] le mur.
Le chien est dans la ni·ch[e].|Le ma·gi·cien a un[e] po·tion.|L'a·vion est dans le ciel.|Le pom·pier mon·t[e] sur l'é·chell[e].
Le pa·pi·llon est sur la fleur.|La gre·nouill[e] est dans l'eau.|La fill[e] a un cra·yon.|Le go·rill[e] est dans l'ar·br[e].
Le so·leil bri·ll[e] dans le ciel.|L'é·cu·reuil est dans l'ar·br[e].|Le ré·veil est sur la ta·bl[e].|Pa·pa dor[t] dans le fau·teuil.
L'a·beill[e] est sur la fleur.|La feuill[e] tom·b[e] de l'ar·br[e].|Lo·la a un[e] mé·daill[e].|Le la·pin a de gran·d[es] o·reill[es].|Lun·di Lo·la va à l'é·col[e].
Le ta·xi est dans la ru[e].|Le wa·gon est der·riè·r[e] le train.|Pa·pa jou[e] du sa·xo·phon[e].|Lo·la man·g[e] un ki·wi.`
 .split(/[|\n]/).map(x=>({w:x.split(' ').map(t=>({t})),k:frSentStep(x),p:plainW(x)})).filter(x=>isFinite(x.k));
// « sur » is a word of the chenille des mots outils (read from the start); « sous » needs s and ou.
const FR_SOUS=frStep('sous');

/* Little texts to understand (CON-19, Glums 21 Dec: the CP programme asks for short decodable texts with questions).
   Written for the app, 3 to 7 sentences each, every word readable at the step of the text (frSentStep: the step is the
   highest of its title, its sentences and its written answers; pictures need no reading). After « ? » a question
   (heard and shown, read aloud for her: it checks what she understood, not her reading of the question), then the
   right answer and three others. An answer that is a word of FR_WORDS shows as its picture when all four are. */
// 4.120 (CON-58, compréhension fine): the first 7 texts ask what the text does not say outright (why, how old, who
// « il » or « elle » is, what a word means) and include a documentary text, a recipe and the rules of a game.
// CON-64 (Glums 22/12, compréhension plus poussée): six longer texts (8 to 10 sentences: stories, documentaries,
// instructions, a letter), questions to infer, and « ?? » questions: touch the sentence that gives the answer.
const FR_TEXTS_SRC=`## La ca·ba·n[e] de Tom et Li·li
Sa·me·di, Tom et Li·li cons·trui·s[ent] u·ne ca·ba·n[e]. Pa·pi leur don·n[e] des plan·ch[es] et des clou[s]. À mi·di, la ca·ba·n[e] n'a pa[s] en·cor[e] de toi[t]. Le soir, il co·mmen·c[e] à pleu·voir. Les deux en·fan[ts] cour[ent] vi·t[e] sous la ca·ba·n[e], mai[s] il[s] son[t] tou[t] mouill·é[s] ! Di·man·ch[e], Pa·pi les ai·d[e] à po·ser un toi[t] en boi[s].
> Samedi, Tom et sa sœur Lili construisent une cabane dans le jardin. Papi leur donne des planches et des clous. Tom tient l'échelle, Lili tape avec le marteau. À midi, la cabane n'a pas encore de toit. Le soir, il commence à pleuvoir. Les deux enfants courent vite sous la cabane, mais ils sont tout mouillés ! Ils rient et rentrent à la maison. Dimanche, Papi les aide à poser un toit en bois. Maintenant, Tom et Lili peuvent jouer dans leur cabane, même quand il pleut.
? Qui donne les planches ? | Pa·pi | Tom | Li·li | Ma·man
? Pourquoi les enfants sont-ils mouillés ? | la ca·ba·n[e] n'a pa[s] de toi[t] | il[s] jou[ent] dans l'eau | il[s] se la·v[ent] | il nei·g[e]
?? Quelle phrase dit quand la pluie commence ? | 4
? Quel jour posent-ils le toit ? | di·man·ch[e] | sa·me·di | lun·di | mar·di
## Les a·beill[es]
Les a·beill[es] vi·v[ent] dans u·ne ru·ch[e]. Dans u·ne ru·ch[e], il y a u·ne rei·n[e] et des mi·llier[s] d'ou·vri·è·r[es]. La rei·n[e] pon[d] des œu[fs]. Les ou·vri·è·r[es] vol[ent] de fleur en fleur. El·l[es] boi·v[ent] le nec·tar des fleur[s]. A·vec le nec·tar, el·l[es] fon[t] le miel dans la ru·ch[e].
> Les abeilles vivent dans une ruche. Dans une ruche, il y a une reine et des milliers d'ouvrières. La reine pond des œufs. Les ouvrières volent de fleur en fleur. Elles boivent le nectar des fleurs. Avec le nectar, elles font le miel dans la ruche. L'hiver, les abeilles restent au chaud et mangent leur miel. Les abeilles sont très utiles : elles aident les fleurs à donner des fruits.
? Où vivent les abeilles ? | dans u·ne ru·ch[e] | dans un ni[d] | sous la te·rr[e] | dans l'eau
? Qui pond les œufs ? | la rei·n[e] | les ou·vri·è·r[es] | les fleur[s] | le miel
?? Quelle phrase dit comment les abeilles font le miel ? | 6
? À quoi sert ce texte ? | à con·naî·tr[e] les a·beill[es] | à ra·con·ter u·ne [h]is·toi·r[e] | à fai·r[e] un gâ·teau | à do·nner des nou·ve·ll[es]
## Le ba·teau en pa·pier
Pren[ds] u·ne feuill[e] de pa·pier. D'a·bor[d], pli[e] la feuill[e] en deux. En·sui·t[e], pli[e] les deux coin[s] du [h]au[t] ver[s] le mi·lieu : tu ob·tien[s] un tri·an·gl[e]. Pui[s], re·pli[e] le ba[s] ver[s] le [h]au[t], de cha·qu[e] cô·té. Ou·vr[e] le cha·peau par le ba[s] et a·pla·ti[s]-le. En·fin, ti·r[e] dou·ce·men[t] sur les deux poin·t[es]. Voi·là ton ba·teau !
> Prends une feuille de papier. D'abord, plie la feuille en deux. Ensuite, plie les deux coins du haut vers le milieu : tu obtiens un triangle. Puis, replie le bas de la feuille vers le haut, de chaque côté. Ouvre le chapeau par le bas et aplatis-le. Enfin, tire doucement sur les deux pointes. Voilà ton bateau ! Pose-le sur l'eau d'une bassine et souffle dessus.
? Que faut-il pour faire le bateau ? | u·ne feuill[e] de pa·pier | des ci·seau[x] | de la co·ll[e] | du boi[s]
? Que fait-on en premier ? | on pli[e] la feuill[e] en deux | on ti·r[e] sur les poin·t[es] | on sou·ffl[e] | on ou·vr[e] le cha·peau
?? Quelle phrase dit ce qu'on fait à la fin, avant de jouer ? | 6
? À quoi sert ce texte ? | à fa·bri·quer un ba·teau | à ra·con·ter u·ne [h]is·toi·r[e] | à fai·r[e] un gâ·teau | à do·nner des nou·ve·ll[es]
## Pi·rou·e·tt[e] a di·spa·ru
Ce ma·tin, Zo·é ne trou·v[e] plu[s] son cha[t] Pi·rou·e·tt[e]. El·l[e] de·man·d[e] à son voi·sin Paul. Il n'a pa[s] vu le cha[t]. Sou·dain, Zo·é en·ten[d] un pe·ti[t] mi·a·ou. Le brui[t] vien[t] du pa·nier à lin·g[e]. El·l[e] sou·lè·v[e] les drap[s] : Pi·rou·e·tt[e] dor[t] au chau[d] a·vec troi[s] pe·ti[ts] cha·ton[s] ! Zo·é com·pren[d] pour·quoi son cha[t] se ca·chai[t].
> Ce matin, Zoé ne trouve plus son chat Pirouette. Elle cherche sous le lit, dans le placard et derrière le canapé. Pas de Pirouette ! Zoé est très triste. Elle demande à son voisin Paul. Il n'a pas vu le chat. Soudain, Zoé entend un petit miaou. Le bruit vient du panier à linge. Elle soulève les draps : Pirouette dort au chaud avec trois petits chatons ! Zoé comprend pourquoi son chat se cachait.
? Qui est Pirouette ? | le cha[t] de Zo·é | la sœur de Zo·é | le voi·sin | u·ne pou·pé[e]
? Pourquoi le chat se cachait-il ? | il a·vai[t] des cha·ton[s] | il a·vai[t] peur | il a·vai[t] froi[d] | il jou·ai[t]
?? Quelle phrase dit d'où vient le bruit ? | 5
? Dans « Il n'a pas vu le chat », « il », c'est qui ? | Paul | Zo·é | Pi·rou·e·tt[e] | un cha·ton | #2
## Du tê·tar[d] à la gre·nouill[e]
Au prin·tem[ps], la gre·nouill[e] pon[d] des œu[fs] dans l'eau. Des œu[fs] sor·t[ent] des tê·tar[ds]. Un tê·tar[d] a u·ne gro·ss[e] tê·t[e] et u·ne lon·gu[e] queu[e]. Il res·pi·r[e] dans l'eau, com·m[e] un poi·sson. Peu à peu, il lui pou·ss[e] des pa·tt[es]. Sa queu[e] de·vien[t] trè[s] pe·ti·t[e]. A·prè[s] troi[s] moi[s], c'est u·ne pe·ti·t[e] gre·nouill[e].
> La grenouille vit près des mares. Au printemps, elle pond des œufs dans l'eau. Des œufs sortent des têtards. Un têtard a une grosse tête et une longue queue. Il respire dans l'eau, comme un poisson. Peu à peu, il lui pousse des pattes. Sa queue devient de plus en plus petite. Après trois mois, le têtard est devenu une petite grenouille. Elle peut sortir de l'eau et sauter dans l'herbe.
? Où la grenouille pond-elle ses œufs ? | dans l'eau | dans un ni[d] | sous la te·rr[e] | dans un ar·br[e]
? Comment s'appelle le bébé de la grenouille ? | tê·tar[d] | pou·ssin | cha·ton | ca·ne·ton | #2
?? Quelle phrase dit comment le têtard respire ? | 4
? Que perd le têtard en grandissant ? | sa queu[e] | ses pa·tt[es] | sa tê·t[e] | ses yeu[x] | #6
## La let·tr[e] de Ju·l[es]
Cher Pa·pi, je sui[s] en cla·ss[e] de mer a·vec mon é·col[e]. I·ci, il fai[t] beau et le ven[t] sou·ffl[e] for[t]. Hi·er, nou[s] a·von[s] pê·ché des cra·b[es] dans les ro·cher[s]. J'en ai a·ttra·pé qua·tr[e] ! Nou[s] les a·von[s] re·mi[s] dans l'eau. Je ren·tr[e] sa·me·di. Gro[s] bi·sou[s], Ju·l[es].
> Cher Papi, je suis en classe de mer avec mon école. Ici, il fait beau et le vent souffle fort. Hier, nous avons pêché des crabes dans les rochers. J'en ai attrapé quatre ! Nous les avons remis dans l'eau. Ce matin, nous avons fait du char à voile sur la plage. J'ai eu un peu peur, mais c'était super. Je rentre samedi. Gros bisous, Jules.
? À qui Jules écrit-il ? | à Pa·pi | à Ma·man | à son a·mi | à la maî·tre·ss[e]
? Où est Jules ? | au bor[d] de la mer | à la mon·ta·gn[e] | à la mai·son | au zoo
?? Quelle phrase dit ce que les enfants font des crabes ? | 5
? À quoi sert ce texte ? | à do·nner des nou·ve·ll[es] à Pa·pi | à fai·r[e] un gâ·teau | à jou·er à un jeu | à con·naî·tr[e] les cra·b[es]
## Le hé·ri·sson
Le hé·ri·sson est un pe·ti[t] a·ni·mal. Il a des pi·quan[ts] sur le do[s]. La nui[t], il cher·ch[e] des vers et des in·sec·t[es]. L'hi·ver, il dor[t] sous les feuill[es].
? Qu'est-ce que mange le hérisson ? | des vers et des in·sec·t[es] | du pain | de l'her·b[e] | des fleur[s]
? Où dort le hérisson l'hiver ? | sous les feuill[es] | dans un li[t] | sur un mur | dans l'eau
? Dans le texte, « il », c'est qui ? | le hé·ri·sson | le ver | la nui[t] | l'in·sec·t[e]
?? Quelle phrase dit où sont les piquants ? | 2
## La sa·la·d[e] de frui[ts]
Pour fai·r[e] u·ne sa·la·d[e] de frui[ts], il fau[t] u·ne pomm[e], u·ne ba·nan[e] et u·ne o·ran·g[e]. D'a·bor[d], on la·v[e] la pomm[e]. En·sui·t[e], on cou·p[e] les frui[ts]. À la fin, on mé·lan·g[e] tou[t] dans un bol.
? Que fait-on en premier ? | on la·v[e] la pomm[e] | on cou·p[e] les frui[ts] | on mé·lan·g[e] tou[t] | on man·g[e]
? Dans quoi mélange-t-on les fruits ? | bol | li[t] | vé·lo | mur
? À quoi sert ce texte ? | à fai·r[e] u·ne sa·la·d[e] de frui[ts] | à ra·con·ter u·ne [h]is·toi·r[e] | à do·nner des nou·ve·ll[es] | à jou·er à un jeu
## Le jeu du lou[p]
Un en·fan[t] est le lou[p]. Il comp·t[e] jus·qu'à dix. Les au·tr[es] en·fan[ts] cour[ent] se ca·ch[er]. Le lou[p] les cher·ch[e]. S'il tou·ch[e] un en·fan[t], c'est lui le lou[p] !
? Qu'est-ce que le loup fait en premier ? | il comp·t[e] jus·qu'à dix | il se ca·ch[e] | il dor[t] | il man·g[e]
? Qu'est-ce que font les autres enfants ? | ils se ca·ch[ent] | ils comp·t[ent] | ils dor·m[ent] | ils chan·t[ent]
? À quoi sert ce texte ? | à jou·er à un jeu | à ra·con·ter u·ne [h]is·toi·r[e] | à fai·r[e] un gâ·teau | à do·nner des nou·ve·ll[es]
## Le pa·ra·pluie
Il pleu[t]. Lo·la prend son pa·ra·pluie et ses bo·tt[es]. Dans la ru[e], el·le sau·t[e] dans les fla·qu[es]. Ma·mi[e] ri[t] : « Tu es tou·t[e] mouill·é[e] ! »
? Quel temps fait-il ? | il pleu[t] | il fai[t] chau[d] | il y a du so·leil | il nei·g[e]
? Pourquoi est-ce que Lola est mouillée ? | el·le a sau·té dans les fla·qu[es] | el·le a pris un bain | el·le a bu de l'eau | el·le a dor·mi
? Dans le texte, « elle », c'est qui ? | Lo·la | Ma·mi[e] | la ru[e] | la fla·qu[e]
## Le gâ·teau d'A·mi·n[e]
Pa·pa a fai[t] un gâ·teau pour l'an·ni·ver·sai·r[e] d'A·mi·n[e]. Il y a six bou·gi[es] sur le gâ·teau. A·mi·n[e] souf·fl[e] tou·t[es] les bou·gi[es] d'un cou[p]. Tou[t] le mon·d[e] ap·plau·di[t].
? Quel âge a Amine ? | six an[s] | dix an[s] | deux an[s] | un an
? Pourquoi tout le monde applaudit ? | A·mi·n[e] a souf·flé les bou·gi[es] | le gâ·teau est tom·bé | pa·pa chan·t[e] | il pleu[t]
## Le pe·ti[t] cha·peau
Lé·o a un cha·peau mi·nus·cul[e]. Il est si pe·ti[t] qu'il ne va que sur la tê·t[e] du cha[t]. Le cha[t] a l'air très fier.
? « Minuscule », ça veut dire… | très pe·ti[t] | très grand | très beau | très vieux
? Qui porte le chapeau ? | cha[t] | lou[p] | che·val | vach[e]
## La pou·l[e]
La pou·l[e] vi[t] à la fer·m[e]. El·le pon[d] des œu[fs]. Le ma·tin, le fer·mier lui don·n[e] du grain. Les pou·ssin[s] sui·v[ent] leur ma·man : el·le les pro·tè·g[e].
? Qu'est-ce que pond la poule ? | des œu[fs] | du lai[t] | du pain | du miel
? Qui donne du grain le matin ? | le fer·mier | la pou·l[e] | le pou·ssin | la vach[e]
? « Elle les protège » : « elle », c'est qui ? | la pou·l[e] | la fer·m[e] | le fer·mier | le pou·ssin
## Le cha[t] et le ra[t]
Lo·la a un cha[t]. Le cha[t] est sur le li[t]. Il a vu un ra[t]. Le ra[t] a fui sur l'î·l[e]. Le cha[t] va sur le vé·lo.
? Qui a un chat ? | Lo·la | A·mi·n[e] | Ma·mi[e] | Ju·li[e]
? Qu'est-ce que le chat a vu ? | ra[t] | lou[p] | che·val | vach[e]
? Où va le rat ? | îl[e] | li[t] | vé·lo | mur
## Le pi·rat[e]
Le pi·rat[e] a u·ne é·pé[e]. Il va sur l'î·l[e]. Sur l'î·l[e], il y a u·ne tor·tu[e]. La tor·tu[e] a u·ne fleur. Le pi·rat[e] ri[t].
? Qui a une épée ? | pi·rat[e] | fé[e] | pa·pa | tor·tu[e]
? Où va le pirate ? | îl[e] | li[t] | vé·lo | mur
? Qu'est-ce que la tortue a ? | fleur | tu·lip[e] | frit[e] | o·liv[e]
## Le bé·bé
Pa·pa la·v[e] le bé·bé. Le bé·bé a un bol. Dans le bol, il y a du ri[z]. Le bé·bé jou[e] a·vec u·ne bull[e]. La bull[e] vol[e] sur l'ar·br[e]. Le bé·bé ri[t].
? Qui lave le bébé ? | pa·pa | ma·mi[e] | pi·rat[e] | fé[e]
? Qu'y a-t-il dans le bol ? | ri[z] | ju[s] | frit[e] | o·liv[e]
? Où vole la bulle ? | ar·br[e] | li[t] | îl[e] | vé·lo
## La lu·n[e]
C'est la nui[t]. Lo·la est dans le li[t] a·vec le nou·nour[s]. Ma·mi[e] li[t] un li·vr[e] à Lo·la. Lo·la a vu la lu·n[e]. Pui[s] Lo·la dor[t].
? Avec qui est-ce que Lola est dans le lit ? | nou·nour[s] | cha[t] | poul[e] | ro·bo[t]
? Qu'est-ce que Mamie lit ? | un li·vr[e] | u·ne ro·b[e] | un bol | u·ne tar·t[e]
? Qu'est-ce que Lola a vu ? | lun[e] | fleur | ar·br[e] | é·pé[e]
## Les fruits
Ma·mi[e] a u·ne pomm[e], u·ne ba·nan[e] et u·ne to·mat[e]. A·mi·n[e] a·dor[e] la ba·nan[e]. Lo·la a·dor[e] la pomm[e]. La to·mat[e] est pour pa·pa.
? Qu'adore Amine ? | ba·nan[e] | pomm[e] | to·mat[e] | o·liv[e]
? Pour qui est la tomate ? | pa·pa | Lo·la | A·mi·n[e] | Ma·mi[e]
? Qu'adore Lola ? | pomm[e] | ba·nan[e] | to·mat[e] | tart[e]
## L'ours et la sou·ri[s]
L'ours a u·ne tass[e] de soup[e]. Il a·dor[e] la soup[e]. U·ne sou·ri[s] a vu la tass[e]. La sou·ri[s] va dans la soup[e] ! L'ours ri[t] : « Sors de là, pe·ti·t[e] sou·ri[s] ! »
? Qu'est-ce que l'ours a ? | tass[e] | bol | os | a·na·nas
? Où va la souris ? | soup[e] | bus | sty·lo | a·na·nas
? Qu'est-ce que l'ours dit ? | Sors de là | Va dor·mir | Lis un li·vr[e] | Va dans le bus
## Le na·vi·r[e]
Le na·vi·r[e] est là. Pa·pa est le pi·lo·t[e] du na·vi·r[e]. Dans le na·vi·r[e], il y a Lo·la, A·mi·n[e] et Ju·li[e]. Ju·li[e] a un sty·lo. A·mi·n[e] a sa pomm[e]. Le na·vi·r[e] va vi·t[e].
? Qui est le pilote du navire ? | pa·pa | Lo·la | Ju·li[e] | A·mi·n[e]
? Qu'est-ce que Julie a ? | sty·lo | pomm[e] | loup[e] | pil[e]
? Qu'est-ce qu'Amine a ? | pomm[e] | sty·lo | ba·nan[e] | tart[e]
## Le ca·nar[d] et le cro·co·dil[e]
Le ca·nar[d] est sur le lac. Un cro·co·dil[e] ar·ri·v[e] sur le lac. Le ca·nar[d] a peur. Il va vi·t[e] sur la ri·v[e]. Le cro·co·dil[e] a ra·té le ca·nar[d] !
? Où est le canard au début ? | sur le lac | sur le li[t] | dans le bus | sur le mur
? Qui arrive sur le lac ? | un cro·co·dil[e] | un cha[t] | un koa·la | un lou[p]
? Qu'est-ce que le canard ressent ? | Il a peur. | Il ri[t]. | Il dor[t]. | Il li[t].
## Ta·ti[e] et le ti·gr[e]
Ta·ti[e] a u·ne gui·tar[e]. Elle jou[e] dans la cour. Un ti·gr[e] ar·ri·v[e]. Il a·dor[e] la mu·si·qu[e]. Le ti·gr[e] dor[t] à cô·té de Ta·ti[e].
? Qu'est-ce que Tatie a ? | gui·tar[e] | vi·o·lon | trom·pett[e] | tam·bour
? Qui arrive ? | ti·gr[e] | li·on | che·val | lou[p]
? Qu'est-ce que le tigre fait à la fin ? | Il dor[t]. | Il ri[t]. | Il li[t]. | Il a fui.
## La ten·t[e]
Pa·pa a u·ne ten·t[e]. Il la plan·t[e] dans le pré. La nui[t], Lo·la en·ten[d] un brui[t]. C'est un pan·da ! Il a un ru·ban dans la patt[e]. Le pan·da dan·s[e] a·vec Lo·la.
? Qu'est-ce que papa a ? | ten·t[e] | tam·bour | di·a·man[t] | kan·gou·rou
? Qui est là dans la nuit ? | pan·da | kan·gou·rou | li·on | ti·gr[e]
? Où est le ruban ? | dans la patt[e] du pan·da | sur la ten·t[e] | dans le li[t] | sur le mur
## Le dra·gon à la cam·pa·gn[e]
À la cam·pa·gn[e], il y a un mou·ton, un co·chon et un dra·gon ! Le dra·gon a un bal·lon rond. Le co·chon mon·t[e] sur le bal·lon. Boum ! Le bal·lon é·cla·t[e].
? Qu'est-ce que le dragon a ? | bal·lon | bon·bon | me·lon | sa·von
? Qui monte sur le ballon ? | co·chon | mou·ton | dra·gon | li·on
? Qu'est-ce que le ballon fait à la fin ? | Il é·cla·t[e]. | Il vol[e]. | Il roul[e]. | Il dor[t].
## Le la·pin a faim
Le la·pin a faim. Il trou·v[e] du pain sous le sa·pin. Un pou·ssin ar·ri·v[e]. Le pou·ssin a faim. Le la·pin don·n[e] un bout de pain à son a·mi le pou·ssin.
? Qui trouve du pain ? | la·pin | pin·gouin | li·on | ti·gr[e] | #1
? Où est le pain ? | sa·pin | train | li[t] | pon[t]
? À qui est-ce que le lapin donne du pain ? | pou·ssin | pin·gouin | ca·nar[d] | poul[e]
## Le roi et son poi·sson
Le roi a un poi·sson dans un bo·cal. Le soir, le roi re·gar·d[e] les é·toil[es]. Le poi·sson, lui, re·gar·d[e] le roi.
? Qu'est-ce que le roi a dans un bocal ? | poi·sson | é·toil[e] | poir[e] | mi·roir
? Qu'est-ce que le roi regarde le soir ? | é·toil[e] | poir[e] | lun[e] | mi·roir
? Qui a un poisson ? | roi | bé·bé | la·pin | pi·rat[e]
## Le ca·deau d'A·mi·n[e]
C'est le jour d'A·mi·n[e]. Pa·pa a un ca·deau pour lui. Dans le ca·deau, il y a un di·no·sau·r[e] ! Ma·mi[e] a un gâ·teau au cho·co·lat. A·mi·n[e] sau·t[e] de joi[e].
? Qu'y a-t-il dans le cadeau ? | di·no·sau·r[e] | as·tro·nau·t[e] | oi·seau | au·to
? Qu'est-ce que Mamie a ? | gâ·teau | ca·deau | man·teau | dra·peau
? Pour qui est le cadeau ? | A·mi·n[e] | Lo·la | pa·pa | Ma·mi[e]
## La fê·t[e] de la rei·n[e]
La rei·n[e] fai[t] u·ne fê·t[e] dans sa mai·son. Les a·mi[s] ar·ri·v[ent]. Il y a des crê·p[es] et des frai·s[es]. Un zè·br[e] dan·s[e] a·vec la rei·n[e]. Mais u·ne a·rai·gné[e] est sur la chai·s[e] ! Tout le mon·d[e] cri[e].
? Qui fait une fête ? | rei·n[e] | fé[e] | roi | ba·lei·n[e]
? Qui danse avec la reine ? | zè·br[e] | che·val | li·on | pan·da
? Où est l'araignée ? | chai·s[e] | vé·lo | ba·lai | li[t]
## Le lai[t] du cha[t]
Lé·o a du lai[t]. Il rem·pli[t] un bol pour son cha[t]. Le cha[t] boi[t] tout le lai[t]. Pui[s] il dor[t] sur la chai·s[e].
? Qu'est-ce que Léo a ? | lai[t] | ju[s] | soup[e] | frai·s[e]
? Pour qui est le bol ? | cha[t] | chien | la·pin | poi·sson
? Où dort le chat ? | chai·s[e] | li[t] | ba·lai | fau·teuil
## À la mer
Lé·o est à la mer a·vec Ma·mi[e]. Ma·mi[e] a ses lu·nett[es] et un li·vr[e]. Lé·o fai[t] un châ·teau de sa·bl[e]. Un cra·b[e] mon·t[e] sur le châ·teau. Lé·o ri[t] et jou[e] de la trom·pett[e].
? Où est Léo ? | à la mer | à l'é·col[e] | dans le bus | dans la mai·son
? Qu'est-ce que Mamie a ? | lu·nett[es] | chau·ssett[e] | é·chell[e] | trom·pett[e]
? Qui monte sur le château ? | cra·b[e] | ser·pen[t] | tor·tu[e] | ca·nar[d]
## Le lé·zar[d] qui chan·t[e]
Ni·na veu[t] ra·mer sur le lac. Pa·pa et Ni·na mon·t[ent] dans la bar·qu[e]. Sur un ro·cher, il y a un lé·zar[d]. Le lé·zar[d] a·dor[e] chan·ter. Pa·pa et Ni·na chan·t[ent] a·vec lui.
? Que veut faire Nina ? | ra·mer | dan·ser | dor·mir | li·r[e]
? Qui est sur le rocher ? | lé·zar[d] | ca·nar[d] | tor·tu[e] | cra·b[e]
? Qu'est-ce que fait le lézard ? | Il chan·t[e]. | Il ram[e]. | Il dan·s[e]. | Il dor[t].
## Le dau·phin et l'é·lé·phan[t]
Un é·lé·phan[t] est au bor[d] de la mer. Un dau·phin sau·t[e] dans l'eau. « Bon·jour ! » di[t] le dau·phin. L'é·lé·phan[t] a·rro·s[e] son a·mi a·vec sa trom·p[e]. Un hé·ron les re·gar·d[e]. Les a·mi[s] ri[ent].
? Qui saute dans l'eau ? | dau·phin | é·lé·phan[t] | ba·lei·n[e] | poi·sson
? Avec quoi est-ce que l'éléphant arrose son ami ? | sa trom·p[e] | sa patt[e] | un seau | un bol
? Qui les regarde ? | un hé·ron | un ca·nar[d] | un lé·zar[d] | un ra[t]
## Au cir·qu[e]
Ce soir, Lo·la va au cir·qu[e] a·vec Ta·ti[e]. Un gar·çon jon·gl[e] a·vec trois ci·tron[s]. U·ne dan·seu·s[e] fai[t] le tour de la pist[e]. Pen·dan[t] le spec·ta·cl[e], Lo·la a u·ne gla·c[e] à la ce·ri·s[e].
? Où va Lola ? | au cir·qu[e] | à la mer | à l'é·col[e] | dans la fo·rê[t]
? Avec quoi est-ce que le garçon jongle ? | ci·tron | ce·ri·s[e] | gla·çon | o·ran·g[e]
? Quelle glace a Lola ? | à la ce·ri·s[e] | au ci·tron | à la frai·s[e] | au cho·co·lat
## La gi·raf[e] a froi[d]
Il nei·g[e]. La gi·raf[e] a froi[d]. Elle a un lon[g] cou. Elle met u·ne é·char·p[e]. Sur son nez, il y a un flo·con de nei·g[e]. Pui[s] elle man·g[e] du fro·ma·g[e] et u·ne o·ran·g[e].
? Quel temps fait-il ? | Il nei·g[e]. | Il pleu[t]. | Il fai[t] chau[d]. | Il y a du ven[t].
? Qu'est-ce que la girafe met ? | u·ne é·char·p[e] | un man·teau | des lu·nett[es] | u·ne ro·b[e]
? Qu'est-ce que la girafe mange avec le fromage ? | o·ran·g[e] | ci·tron | pomm[e] | ce·ri·s[e]
## Le chien du ma·gi·cien
Le ma·gi·cien a un chien. Un jour, il di[t] un mot ma·gi·qu[e]. Le chien vol[e] dans le ciel ! Il pa·ss[e] à cô·té d'un a·vion. Le pi·lot[e] n'en re·vien[t] pas. À la fin, le chien a·tte·rri[t] dans un pa·nier.
? Qui a un chien ? | ma·gi·cien | pom·pier | pi·rat[e] | roi
? Où vole le chien ? | dans le ciel | dans la mer | sous le li[t] | dans le ca·mion
? Où atterrit le chien ? | pa·nier | ca·mion | a·vion | li[t]
## Le ta·xi de Pa·pi
Pa·pi est chau·ffeur de ta·xi. Un jour, un ti·gr[e] mon·t[e] dans le ta·xi a·vec un sa·xo·phon[e]. « Au cir·qu[e], s'il vous plaî[t] ! » Pen·dan[t] le tra·je[t], le ti·gr[e] jou[e] du sa·xo·phon[e]. Pa·pi a·dor[e] !
? Qu'est-ce que Papi conduit ? | ta·xi | bus | ca·mion | train
? Qui monte dans le taxi ? | ti·gr[e] | li·on | zè·br[e] | é·lé·phan[t]
? De quoi joue le tigre ? | sa·xo·phon[e] | trom·pett[e] | gui·tar[e] | vi·o·lon
## La po·tion de la sor·ciè·r[e]
La sor·ciè·r[e] pré·pa·r[e] u·ne po·tion. Elle met u·ne patt[e] de cra·pau[d], u·ne plu·m[e] de hi·bou et u·ne ca·rott[e]. At·ten·tion ! La po·tion fai[t] des bull[es]. La sor·ciè·r[e] boi[t] la po·tion. Et voi·là la sor·ciè·r[e] chan·gé[e] en la·pin !
? Qu'est-ce que la sorcière prépare ? | po·tion | soup[e] | gâ·teau | crê·p[e]
? Quel légume met-elle ? | ca·rott[e] | to·mat[e] | chou | bro·co·li
? En quoi est-ce que la sorcière est changée ? | la·pin | cha[t] | gre·nouill[e] | sou·ri[s]
## Le ré·veil
Le ré·veil son·n[e]. Le so·leil est dé·jà là. Lo·la ou·vr[e] un œil, pui[s] deux. Pa·pa est dans le fau·teuil. Lo·la pren[d] un cra·yon et de·ssi·n[e] un é·cu·reuil.
? Qu'est-ce qui sonne ? | ré·veil | so·leil | cloch[e] | trom·pett[e]
? Où est papa ? | fau·teuil | chai·s[e] | li[t] | vé·lo
? Qu'est-ce que Lola dessine ? | é·cu·reuil | la·pin | oi·seau | cha[t]
## La che·nill[e]
Dans le jar·din de Ma·mi[e], il y a u·ne gro·ss[e] ci·trouill[e]. Sur u·ne feuill[e], u·ne che·nill[e] man·g[e] sans a·rrê[t]. Un jour, elle dor[t] dans un co·con. Pui[s] elle sor[t] : c'est un pa·pi·llon !
? Qu'y a-t-il dans le jardin de Mamie ? | ci·trouill[e] | to·mat[e] | ca·rott[e] | chou
? Qui mange sur une feuille ? | che·nill[e] | a·beill[e] | four·mi | gre·nouill[e]
? Qu'est-ce que devient la chenille ? | pa·pi·llon | a·beill[e] | mouch[e] | oi·seau
## La mé·daill[e] de Ni·na
Au·jour·d'hui, c'est la cour·s[e] de l'é·col[e]. Ni·na a sa bou·teill[e] d'eau. Ni·na cour[t] vi·t[e], com·m[e] u·ne a·beill[e]. Elle a·rri·v[e] la pre·miè·r[e] ! Elle ga·gn[e] u·ne mé·daill[e]. Pa·pa est si con·ten[t] qu'il a les o·reill[es] tou·t[es] rou·g[es].
? Qu'est-ce que Nina gagne ? | mé·daill[e] | bou·teill[e] | ca·deau | di·a·man[t]
? Qu'est-ce que Nina a avant la course ? | bou·teill[e] | mé·daill[e] | bal·lon | sac
? Comment est-ce que Nina arrive ? | la pre·miè·r[e] | la der·niè·r[e] | en re·tar[d] | a·vec Pa·pa
## Le train de Lé·o
Lé·o a un pe·ti[t] train a·vec trois wa·gon[s]. Dans le pre·mier wa·gon, il y a un ki·wi. Dans le deu·xiè·m[e], il y a un ours en pe·luch[e]. Dans le der·nier, il y a un pin·gouin. Le train fai[t] le tour du sa·lon. Tchou tchou !
? Combien de wagons a le train ? | trois | deux | qua·tr[e] | un
? Qu'y a-t-il dans le premier wagon ? | ki·wi | pin·gouin | ours | ba·nan[e]
? Qui est dans le dernier wagon ? | pin·gouin | ours | ki·wi | cha[t]
## Le pi·que-ni·qu[e]
Di·man·ch[e], Lo·la, Pa·pa et Ma·man von[t] pi·que-ni·quer dans la fo·rê[t]. Pa·pa por·t[e] le pa·nier. Dans le pa·nier, il y a du pain, du fro·ma·g[e] et des frai·s[es]. Lo·la é·tal[e] la napp[e] sous un gran[d] chê·n[e]. Sou·dain, un é·cu·reuil de·scen[d] de l'ar·br[e]. Il pren[d] u·ne frai·s[e] et re·mon·t[e] vi·t[e]. Lo·la é·cla·t[e] de ri·r[e].
? Où va la famille ? | dans la fo·rê[t] | à la mer | au cir·qu[e] | à l'é·col[e]
? Qui porte le panier ? | Pa·pa | Lo·la | Ma·man | Ma·mi[e]
? Qui prend une fraise ? | é·cu·reuil | oi·seau | la·pin | sou·ri[s]
?? Quelle phrase dit ce qu'il y a dans le panier ? | 3
## Le dra·gon en·rhu·mé
Il é·tai[t] u·ne foi[s] un dra·gon qui a·vai[t] le r[h]u·m[e]. Quand il é·ter·nu·ai[t], il cra·chai[t] du feu. Les a·ni·mau[x] a·vai[ent] peur. U·ne pe·ti·t[e] fill[e] lui a ap·por·té du lai[t] chau[d] a·vec du miel. Le dra·gon l'a bu d'un cou[p]. Le len·de·main, il é·tai[t] gué·ri. Il a re·mer·cié la fill[e] a·vec un gran[d] sou·ri·r[e].
? Qu'est-ce que le dragon a ? | le r[h]u·m[e] | soif | mal au ven·tr[e] | som·meil
? Qui aide le dragon ? | fill[e] | roi | ma·gi·cien | pom·pier
? Qu'est-ce que le dragon boit ? | du lai[t] chau[d] | de la soup[e] | du ju[s] | de l'eau
?? Quelle phrase dit pourquoi les animaux ont peur ? | 2`;
const FRW=new Map(FR_WORDS.map(w=>[w.p.toLowerCase(),w]));
const wordOf=a=>FRW.get(plainW(a).toLowerCase());
// a sentence ends after . ! ? (or after a closing » that follows them), when the next one starts with a capital or «
const splitSent=b=>b.split(/(?<=[.!?]|[.!?]\s»)\s+(?=[A-ZÀ-ÖØ-Þ«])/);
// the content words of an answer (no little words), to find the sentence of the text that holds it
const LITTLE=new Set(['il','elle','le','la','les','un','une','de','du','des','à','au','a','est','dans','sur','sous','avec','en','sa','son','ses','l','d','y',
 'qui','que','qu','où','quoi','quel','quelle','t','ce','est-ce','fait','faire']);
const cw=x=>plainW(x).toLowerCase().replace(/[«».!?,:;]/g,' ').split(/[\s'’-]+/).filter(w=>w&&!LITTLE.has(w));
// a word of the answer or the question is in a sentence when one of its words starts with it (chante, chanter; étoile, étoiles)
const hits=(ws,sw)=>ws.filter(w=>sw.some(x=>x.startsWith(w)&&x.length-w.length<=2)).length;
const FR_TEXTS=FR_TEXTS_SRC.split(/^## /m).filter(Boolean).map(b=>{const L=b.trim().split('\n'),title=L[0];
 const body=L.slice(1).filter(l=>!/^[?>]/.test(l)).join(' ');
 // CON-164: a text read alone has 55 words at most; « > » keeps the longer story, only heard in « Écoute et comprends »
 const long=(L.find(l=>l.startsWith('> '))||'').slice(2);
 const s=splitSent(body).map(x=>({w:x.split(' ').map(t=>({t})),p:plainW(x)}));
 // CON-64 (Glums 22/12, « retrouver la phrase du texte qui donne la réponse »): « ?? question | n » = she touches the
 // sentence n of the text (from 1) that answers; nothing to read in the choices, the text is the choice
 const qs=L.filter(l=>l.startsWith('? ')||l.startsWith('?? ')).map(l=>{if(l.startsWith('?? ')){const [q,n]=l.slice(3).split(' | ').map(x=>x.trim());
   return{q,a:[],pic:false,fix:+n-1,find:true}}
  // CON-84: a last « | #n » names the sentence that proves the answer (as in English) when the words alone point to another one
  let [q,...a]=l.slice(2).split(' | ').map(x=>x.trim());const at=/^#\d+$/.test(a[a.length-1])?+a.pop().slice(1)-1:-1,pic=a.every(wordOf);
  // the sentence that holds the right answer: the one with the most of its words (-1 if none, then the answer is said)
  // (the words of the question count less: they say where to look, the answer says what to find)
  const want=pic?[plainW(a[0]).toLowerCase()]:cw(a[0]),asked=cw(q);let fix=-1,best=0;
  s.forEach((x,n)=>{const sw=cw(x.p),c=hits(want,sw)+.4*hits(asked,sw);if(c>best){best=c;fix=n}});
  // « À quoi sert ce texte ? » (CON-165: a six-year-old does not know « un documentaire ») is about the whole text: no sentence lights up
  if(/^À quoi sert ce texte/.test(q))fix=-1;if(at>=0)fix=at;
  return{q,a,pic,fix}});
 const k=Math.max(frSentStep(title),...s.map(x=>frSentStep(x.w.map(t=>t.t).join(' '))),
  ...qs.flatMap(Q=>Q.pic?[]:Q.a.map(frSentStep)));
 return{title,s,qs,k,p:plainW(title),story:plainW(title)+'. '+(long||s.map(x=>x.p).join(' '))}}).filter(x=>isFinite(x.k));
// CON-82: « la hache », never « l'hache » (the h of hache is aspirated; no other word of the list starts with an h)
const frDet=(x,cap)=>{const v=/^[aeiouyéâîô]/i.test(x.w)?"l'":x.g==='f'?'la ':'le ';return cap?v[0].toUpperCase()+v.slice(1):v};
/* Vocabulary (CON-22, programme of CP: words sorted by themes and categories, the generic word and its specific
   words). Pictures only, so it needs no reading: the question is heard and shown. A word belongs to one big family
   (animal, fruit…) and maybe to smaller ones (ferme, oiseau…). Three tiers, by the step of the exercise: big families
   far apart, then close ones (fruit or légume, oiseau or insecte), then the animals by where they live. */
const VOC_CAT={animal:'un animal',ferme:'un animal de la ferme',sauvage:'un animal sauvage',mer:'un animal de la mer',
 oiseau:'un oiseau',insecte:'un insecte',fruit:'un fruit',legume:'un légume',vetement:'un vêtement',
 instrument:'un instrument de musique',transport:'un moyen de transport',corps:'une partie du corps',meuble:'un meuble',
 personne:'une personne',plante:'une plante',jouet:'un jouet'};
const VOC_SRC=`animal: rat lama loup fourmi chat cheval vache mouche souris ours âne poule tortue mouton lion koala canard cochon lézard panda crabe tigre kangourou lapin poussin pingouin zèbre baleine éléphant dauphin girafe araignée cygne serpent chien papillon grenouille gorille écureuil abeille
ferme: vache poule mouton cochon âne poussin cheval
sauvage: loup lion tigre panda kangourou zèbre éléphant girafe gorille koala ours
mer: baleine dauphin crabe
oiseau: poule canard pingouin cygne poussin
insecte: fourmi mouche abeille papillon
fruit: pomme ananas banane melon coco fraise cerise orange citron poire kiwi
legume: chou carotte brocoli citrouille ail
vetement: foulard robe manteau kimono chaussette
instrument: violon tambour flûte guitare trompette saxophone
transport: vélo moto bus avion camion auto train navire taxi
corps: bouche dent main nez œil oreille pouce
meuble: lit chaise fauteuil
personne: mamie papa bébé pompier astronaute pirate reine roi magicien fille
plante: tulipe rose fleur sapin arbre cactus
jouet: ballon nounours robot`;
const VOC_BIG=['animal','fruit','legume','vetement','instrument','transport','corps','meuble','personne','plante','jouet'],VOC_SMALL=['ferme','sauvage','mer','oiseau','insecte'];
const VOC_IN={};VOC_SRC.split('\n').forEach(l=>{const [c,ws]=l.split(': ');VOC_IN[c]=ws.split(' ').map(w=>FRW.get(w)).filter(Boolean)});
const vocHas=(c,x)=>VOC_IN[c].includes(x);
const vocBig=x=>VOC_BIG.find(c=>vocHas(c,x));
// the tier of a step: 1 big families, 2 close families, 3 where animals live
const vocTier=k=>k<9?1:k<20?2:3;
const VOC_TIER={1:['animal','fruit','vetement','instrument','transport','corps','personne','plante','jouet'],2:['legume','meuble','oiseau','insecte'],3:['ferme','sauvage','mer']};
// what a word is, said at the level of the question (« Le lion est un animal sauvage. » when the question was about the farm)
function vocSay(x,c){const subs=c==='oiseau'||c==='insecte'?['oiseau','insecte']:['ferme','sauvage','mer'];
 const cat=(VOC_SMALL.includes(c)&&subs.find(t=>vocHas(t,x)))||vocBig(x);
 return (frDet(x,1)+x.w+' est '+VOC_CAT[cat]+'.').split(' ').map(t=>({t}))}
const VOC_ALL=[...new Set(Object.values(VOC_IN).flat())];
// the words that can stand against a family (never one of it): near = the most tempting ones (fruit against légume,
// another animal against oiseau, an animal living elsewhere against ferme)
function vocOthers(c){const not=VOC_ALL.filter(x=>!vocHas(c,x));
 if(c==='legume'||c==='fruit')return{near:VOC_IN[c==='fruit'?'legume':'fruit'],all:not};
 if(c==='oiseau'||c==='insecte')return{near:VOC_IN.animal.filter(x=>!vocHas(c,x)),all:not};
 if(VOC_SMALL.includes(c)){const a=VOC_IN.animal.filter(x=>!vocHas(c,x));return{near:a.filter(x=>['ferme','sauvage','mer'].some(t=>vocHas(t,x))),all:a}}
 const far=not.filter(x=>vocBig(x)!==c);return{near:far,all:far}}
const vocQ=(c,f)=>f==='in'?`Lequel est ${VOC_CAT[c]} ?`:`Lequel n'est pas ${VOC_CAT[c]} ?`;
// one question: f 'out' (three of the family and one intruder to find) or 'in' (one of the family among three others)
function vocMake(c,f,t,opts){return{c,f,t,opts,Q:vocQ(c,f),fx:vocSay(t,c)}}
// CON-60 « sens des mots » held back (22/12 03:47): Glums asks whether vocabulary belongs in Lecture (CON-63, to sort).
// Remove 'mots' from this list to show it again.
const FR={code:'fr-FR',steps:FR_STEPS,words:FR_WORDS,sp:' ',no:['mots','vocab','pinyin','hanzi'],
 word:x=>sylHTML(x.w),tok:t=>sylHTML(t.t),plain:t=>plainW(t),
 rels:k=>k>=FR_SOUS?['on','under']:['on'],
 sent:(a,rel,b)=>(frDet(a,1)+a.w+' est '+(rel==='on'?'sur':'sous')+' '+frDet(b)+b.w+'.').split(' ').map(t=>({t})),
 sentences:frSentences,texts:FR_TEXTS,voc:1,
 // spelling (CON-20): words she can write from what she hears: no silent letter but a final e, no double consonant
 spell:x=>{const w=x.w.replace(/·/g,''),br=w.match(/\[[^\]]*\]/g)||[],pl=w.replace(/[\[\]]/g,'');
  return /^[a-zàâçéèêëîïôûùœ]+$/.test(pl)&&br.every(b=>b==='[e]')&&(!br.length||w.endsWith('[e]'))&&!/([bcdfgklmnprstvz])\1/.test(pl)&&pl.length<=8}};

/* ---------- English: 35 levels, as many as the French CP (CON-204, Glums 2/1/2027: « Ok pour 35 niveaux, tous marqués en
   Year 2 pour simplifier la gestion de l'app »; 20 until 4.183). Order: Little Wandle Letters and Sounds Revised (a
   DfE-validated phonics programme) up to step 19, then the Year 2 of the National Curriculum (English, Appendix 1);
   the last one revises the year (grand boss). A child who had begun with the 20 levels is moved by lectEn35 (apres-sync.js). */
const EN_STEPS=[
 {n:'s a t p i n m d'},
 {n:'g o c k ck e'},
 {n:'u r h b f l'},
 {n:'ff ll ss j'},
 {n:'v w x y z zz qu'},
 {n:'ch sh th ng nk'},
 {n:'ai ee igh oa oo'},
 {n:'ar or ur'},
 {n:'ow oi ear air er'},
 {n:'st, fr, nd…'},
 {n:'ay ou oy'},
 {n:'ea ie ir'},
 {n:'a-e i-e'},
 {n:'o-e u-e e-e'},
 {n:'ew ue aw au'},
 {n:'ph wh tch ve'},
 {n:'y (baby), ea (bread), ow (snow), oe'},
 {n:'ear (bear), are, ore'},
 {n:'i (lion), o, a, oo, ie (field)'},
 {n:'sunflower, -s, -ing, -ed, un-',m:1},
 {n:'g (giraffe), ge, dge (bridge)'},
 {n:'c (ice)'},
 {n:'kn gn wr mb'},
 {n:'-le (apple)'},
 {n:'-el, -al, -il'},
 {n:'y (fly), ies (cherries)'},
 {n:'-ing, -ed'},
 {n:'-er, -est'},
 {n:'al, all, wa, qua'},
 {n:'o (monkey), ey, wor, war'},
 {n:'can’t, Megan’s',m:1},
 {n:'-ful, -less, -ly, -ness, -ment',m:1},
 {n:'-tion, s (treasure)'},
 {n:'here / hear, hospital',m:1},
 {n:()=>tt('révision de tous les sons')}];
const EN_WORDS=(()=>{let k=-1;return `# 0
map|🗺️
pan|🍳
ant|🐜|a
pin|📌
dad|👨
sad|😢
nap|😴
# 1
dog|🐶|a
cat|🐱|a
pig|🐷|a
cap|🧢
sock|🧦
tick|✔️
pen|🖊️
egg|🥚
net|🥅
# 2
sun|☀️
nut|🥜
cup|🥤
rat|🐀|a
red|🔴
duck|🦆|a
run|🏃
rock|🪨|s
mug|☕
rocket|🚀|s
hat|👒
bat|🦇|a
bed|🛏️|s
bus|🚌|s
bag|👜
leg|🦵
log|🪵|s
hen|🐔|a
hut|🛖|s
bin|🗑️|s
hippo|🦛|a
lemon|🍋
rabbit|🐰|a
# 3
bell|🔔
doll|🪆
kiss|💋
jug|🫗
jet|✈️|s
# 4
van|🚐|s
web|🕸️
box|📦|s
fox|🦊|a
taxi|🚕|s
yak|🐃|a
yo-yo|🪀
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
cash|💵||x
chess|♟️
# 6
rain|🌧️
nail|💅
bee|🐝|a
feet|🦶
sheep|🐑|a
seed|🌱
queen|👸|a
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
popcorn|🍿
shark|🦈|a
church|⛪|s
torch|🔦
# 8
cow|🐄|a
owl|🦉|a
coin|🪙
ear|👂
beard|🧔
chair|🪑|s
letter|✉️
hammer|🔨
ladder|🪜
butter|🧈
tower|🗼|s
farmer|🧑‍🌾|a
# 9
frog|🐸|a
crab|🦀|a
drum|🥁|s
flag|🚩
tent|⛺|s
nest|🪺
milk|🥛
hand|✋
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
plug|🔌||x
swim|🏊
sled|🛷|s|x
tractor|🚜|s
scarf|🧣
# 10
house|🏠|s
mouse|🐭|a
cloud|☁️|s
toy|🧸
boy|👦|a
crayon|🖍️
mouth|👄
# 11
pie|🥧
tie|👔
leaf|🍃
tea|🍵
bird|🐦|a
shirt|👕
girl|👧|a
# 12
cake|🎂|s
snake|🐍|a
kite|🪁
bike|🚲|s
skate|⛸️
grapes|🍇
wave|🌊
# 13
nose|👃
bone|🦴
rose|🌹
cube|🧊
flute|🪈
# 14
screw|🔩
saw|🪚
paw|🐾
prawn|🦐|a
jewel|💎
glue|🧴
# 15
whale|🐳|a
phone|📱
dolphin|🐬|a
wheel|🛞
# 16
baby|👶|a
bread|🍞
fairy|🧚|a
pony|🐴|a
lorry|🚚|s
snowflake|❄️
# 17
bear|🐻|a
pear|🍐
square|🟦
hare|🐇|a
# 18
lion|🦁|a
tiger|🐯|a
school|🏫|s
tomato|🍅
koala|🐨|a
panda|🐼|a
kangaroo|🦘|a
balloon|🎈
broom|🧹
# 19
motorbike|🏍️|s
pancakes|🥞
seashell|🐚
handbag|👜
sailboat|⛵|s|x
sleeping|😴
rowing|🚣
teacher|🧑‍🏫|a
# 20
bridge|🌉|s
giraffe|🦒|a
orange|🍊
gem|💎
cabbage|🥬
hedgehog|🦔|a
# 21
juice|🧃
princess|👸|a
prince|🤴|a
circus|🎪|s
ice|🧊
# 22
knife|🔪
comb|🪮
thumb|👍
knight|🤺|a
gnome|🧌|a
knot|🪢
# 23
apple|🍎
turtle|🐢|a
bottle|🍾
bubbles|🫧
pineapple|🍍
# 24
squirrel|🐿️|a
medal|🏅
pencil|✏️
hospital|🏥|s
camel|🐫|a
tunnel|🚇|s
# 25
fly|🪰|a
butterfly|🦋|a
strawberry|🍓
battery|🔋
cherries|🍒
cry|😢
# 26
swimming|🏊
running|🏃
waving|👋
dancing|💃
skating|⛸️
crying|😢
# 27
# 28
football|⚽
swan|🦢|a
watch|⌚
wall|🧱|s
# 29
monkey|🐒|a
donkey|🫏|a
money|💵||x
worm|🪱|a
glove|🧤
key|🔑
honey|🍯
# 30
grandma|👵|a
# 31
mushroom|🍄
banana|🍌
guitar|🎸
violin|🎻
trumpet|🎺
# 32
elephant|🐘|a
spider|🕷️|a
penguin|🐧|a
coconut|🥥
broccoli|🥦
potion|🧪
station|🚉|s
television|📺
treasure|💰
# 33
dinosaur|🦕|a
astronaut|🧑‍🚀|a
firefighter|🧑‍🚒|a
saxophone|🎷
mountain|⛰️|s
scissors|✂️
# 34`.split('\n').flatMap(l=>{if(l[0]==='#'){k=+l.slice(1);return[]}const[w,e,r,h]=l.split('|');return[{w,e,a:r==='a',s:r==='s',k,p:w,hide:h==='x'}]})})();
// Sentences to put back in order, decodable at their step (tricky words as in Little Wandle: is, I, the from the
// start; as, and, has, his, her, go, no, to, into, she, he, of, we, me, be in autumn 2; was, you, they, my, by, all,
// are in spring; said, so, have, like, some, come, do, were, here, little, there, when, what, one, out in summer).
const EN_SENT=`0|Sam is sad.|I tap the tin.|Dad and Pam sit.|I sit in a pit.|Tim and Sid nap.|Pip is mad at Dad.|Nan sits in the tin.|Sid did a dip.|Pip did nip Nan.
1|The cat is on a mat.|I can pat the pig.|Go and pat the cat.|The dog sat on a sock.|Tom can kick it.|I got ten eggs.|The dog can dig a pit.|The sock is in the pan.|Can the cat nap?|Dad can pick ten pegs.
2|Dad got a big dog.|The duck can run.|Mum got a red cup.|The rat is in the mud.|Pop the pen in a cup.|The rocket is red.|Mum is on the red rug.|A duck sat on Ken.|The hen is in the hut.|Dad has a big red bus.|A bat can fit in a bag.|Get the lemon in the bag.|The bug hid in the rug.|Ben fed his big rabbit.|A bat bit Rob on the leg.
3|Kim fell off the bed.|Ben had a doll and a bell.|Get the jug and the cup.|Jill ran up the hill.|The jug is full of jam.|Jeff fell in the mud.|I can fill the bag.|The doll is in the jug.|Nell got off the bus.
4|The fox is in the box.|Jim has a red van.|The bus will not stop.|Jess has a pet fox.|Jeff can fix the van.|A yak can get wet.|Zak can zip up the bag.|The jet is quick.|Max is in the van.
5|The chick is on the ship.|I can sing a song.|The king has a ring.|I had chips with fish.|This shell is thin.|The fish is in the bath.|I wish I had a yak.|Dad sang a long song.|We can sing with the fish.
6|The goat is in the rain.|She can see the moon.|We are all in the boat.|My feet are wet.|He has a book and a coat.|You can see the sheep.|The moon is high tonight.|I need a good book.|The coach is on the road.
7|My car is in the park.|They are in the garden.|The shark is in the dark.|Mark has a torch.|We need a fork for the corn.|The goat is in the barn.|She hurt her arm.|Turn off the torch.|The car is too far.
8|The cow is on the farm.|The owl sat on the chair.|Her hair is long.|I can hear a horn.|My dad has a short beard.|The farmer fed her cow.|I hear an owl at night.|We sat down near the tower.|The coin is in the soil.
9|The frog is in the pond.|I like the little star.|Come and swim in the pond.|What is in the tent?|There is a crab on the sand.|We have some sweets.|A frog jumps from the plant.|The train stops at the tent.|We swim when it is hot.
10|The boy has a toy.|A mouse is in my house.|A cloud is in the sky today.|We play out in the sun.|Roy has a loud toy.|The mouse ran out of the house.|You can stay and play.|I found a crayon on the ground.|The boy shouts out loud.
11|I can see a bird in the tree.|The girl has a pie.|My shirt is red.|The girl has a pink shirt.|The bird sits on a leaf.|Dad had a cup of tea.|We had meat pie for tea.|The girl sat in the dirt.|Can you eat the first pie?
12|The boy has a toy kite.|I like to ride my bike.|Jane made a big cake.|The snake hides in the shade.|We can skate on the lake.|Mike has a game for five.|I hide my kite in the cave.|Can I take a slide?|The snake is in the cake.
13|The boy found a round stone.|The snake woke up at nine.|The dog hid his bone in a hole.|June rode home on her bike.|Steve broke his red flute.|I hope the cube is mine.|We rode home at nine.|Pete woke up at home.|These stones are mine.
14|We saw a prawn in the pool.|I can draw a blue jewel.|The dog hurt his paw.|Sue has a new coat.|The cat drew blood with its claw.|Paul threw a stick for the dog.|We saw the dog chew a bone.|The screw fell on the lawn.|I drew a house with blue glue.
15|Can you see the whale?|Phil has a new phone.|When will the phone ring?|The dolphin swims with the whale.|The wheel came off the bike.|I can catch five fish.|The witch has a black cat.|We have a white kitchen.|Give the dolphin a fish.
16|The baby is very happy.|The fairy flies over the snow.|The pony eats the yellow corn.|My baby brother is very sleepy.|The yellow lorry is so slow.|Snow fell on the windy hill.|I had bread and jelly for tea.|Joe hurt his big toe.
17|There are two bears in the wood.|I share my pear with you.|We wore our coats at school.|Put the pears in the square box.|The baby bear was scared.|Can I have one more pear?|The hare ran to the shore.|Take care on the stairs.|We saw a bear at the store.
18|The kangaroo jumps over the rock.|Where did you put my balloon?|Who left the door open?|A lion is asleep in the shade.|The tiger hid in the field.|The thief stole a gold ring.|The koala holds on to the tree.|We told the chief about the tiger.
19|We picked seashells at the seaside.|Mum is cooking pancakes.|The farmer unlocked the barn.|I was resting under the sunflower.|The teacher helped me unpack.|She is jumping over the handbag.|He is rowing to the lighthouse.|We looked up at the rainbow.|My toothbrush is in the bathroom.
20|The giraffe has a long neck.|Can you cross the bridge?|A mouse ran behind the fridge.|The giant sat on the edge.|The hedgehog ate the cabbage.|George has a badge on his coat.|The orange fell off the stage.|The magic gem is in the cage.
21|The princess lives in a huge palace.|My nose is as cold as ice.|These five mice like cheese.|Grace won the bike race.|I saw six mice at the circus.|We went to the city centre.|The prince drinks juice with ice.|Cut me a slice of cake.
22|I know how to write my name.|The brave knight knocked at the gate.|The lamb climbed up the hill.|I hurt my knee and my thumb.|A gnome knocked at my door.|She knows how to tie a knot.|Wrap the comb in the paper.|He wrote the wrong number.
23|The apple fell in a puddle.|She ate the middle of the apple.|We saw a castle on the hill.|The turtle hid in the bubbles.|The eagle sat on the table.|I can juggle three apples.|The kettle is on the table.|Uncle Joe gave me a puzzle.
24|The squirrel hides under the table.|I drew a little turtle in pencil.|She won a medal at the hospital.|My little camel drinks from a bottle.|I write with a large pencil.|The camel went into the tunnel.|I found a fossil in the sand.|We travel to the hospital by bus.
25|A butterfly lands on the daisies.|The babies cry all night.|Why is the sky so blue?|I carried the strawberries home.|Seven puppies play in the field.|Birds fly high in the dry sky.|The spy tried to hide.|My reply made the ladies laugh.
26|The children are running to the beach.|He stopped and patted the dog.|She was hoping to go swimming.|We were hopping like rabbits.|The baby is smiling at me.|He dropped the plate and it smashed.|They are dancing in the rain.|The dog wagged his tail.
27|My sister is taller than me.|This is the biggest cake ever!|The smallest kitten was sleeping.|Dad baked the nicest bread.|The puppy is heavier than before.|The puppy is happier now.|Today is hotter than yesterday.|My bag is bigger than yours.
28|I want to walk to the football match.|Mother swan watches her babies.|She wants to watch the swans.|The ball went over the wall.|What did you talk about?|We always walk to school.|The wasp landed on my hand.|A small swan swam past us.
29|The monkey stole the money.|A worm lives in warm soil.|My brother lost a glove on Monday.|All my brothers can walk fast.|The donkey is in the valley.|The bear looked for some honey.|My mother has the key.|He works hard at school.
30|I can't find my football.|We didn't see grandma's handbag.|It's time to make some pancakes.|They're sailing around the island.|We don't like thunderstorms.|I'll bring my raincoat tomorrow.|Grandpa isn't in the bedroom.|The cat's bed is in the kitchen.|The boy's hat blew away.
31|The kind teacher smiled happily.|Be careful with the sharp knife.|The spider moved slowly and quietly.|The fearless firefighter climbed up.|She opened the box carefully.|Your kindness made me happy.|The old bike is useless now.|We were thankful for the sunshine.
32|The station was full of excitement.|The train stopped at the station.|We watched television after dinner.|The pirate hid his treasure.|Pay attention to the teacher.|He usually reads in bed.|I drank the magic potion.|We measured the length of the table.
33|The astronaut looked down at the Earth.|Dinosaurs lived millions of years ago.|The firefighter climbed the tall ladder.|We stayed inside because it was raining.|When the bell rings, we line up.|The elephant sprayed everyone with water.|My favourite animal is the octopus.|Our teacher told us an exciting story.|I can hear the sea from here.
34|The knight rode his donkey to the castle.|The swans swam under the bridge.|The princess opened the box carefully.|The monkey was running after a butterfly.|My sister can't find her purple pencil.|We were jumping in the muddy puddles.|My brother's kitten is smaller than mine.|The children watched the circus in silence.`
 .split('\n').flatMap(l=>{const[k,...s]=l.split('|');return s.map(x=>({w:x.split(' ').map(t=>({t})),k:+k,p:x}))});
/* CON-34: little texts in English, for the comprehension of Years 1 and 2 (stories, instructions, facts, a letter, a
   poem): who, where, when, why, the order of events, what a word means, what may happen next. « ## step | title », the
   text, then « ? question | right answer | three wrong ones » or « ?? question | n » (she touches sentence n). A last
   « | #n » gives the sentence that proves the answer, lit up in the correction (without it, the answer is said). */
const EN_TEXTS=`## 12 | Mike and the kite
Mike has a big red kite. He takes it to the hill with his mum. The wind is strong and the kite goes up, up, up! Then it gets stuck in a tree. Mum shakes the tree and the kite falls down. Mike has a big smile.
? What colour is the kite? | red | blue | green | yellow | #1
? Where does the kite get stuck? | in a tree | on a house | in a lake | on a bus | #4
?? Which sentence tells you who helps Mike? | 5
## 12 | The lake in the shade
Jake and Kate like to skate on the lake. Jake slides on his side and bumps into a pile of snow. Kate helps him up. “Time for a big slice of cake!” she tells him. They take off the skates and run to the cabin.
? Where do Jake and Kate skate? | on the lake | on the road | in the park | in the cabin | #1
? What does Jake bump into? | a pile of snow | a tree | a gate | a big cake | #2
?? Which sentence tells you who helps Jake? | 3
## 12 | Five white mice
Five mice hide in a cave. A snake glides by. “I smell mice,” it hisses. The mice do not make a sound. The snake waits and waits, but at last it slides away. The mice grin and have a slice of ripe plum.
? How many mice are there? | five | nine | ten | two | #1
? Why do the mice keep quiet? | They do not want the snake to find them. | They are all asleep. | They are mad at the plum. | They cannot speak. | #3
? What do the mice do at the end? | They eat some plum. | They run to a lake. | They bite the snake. | They bake a cake. | #6
## 13 | The snail race
Two snails have a race to the rose. Jade is quick for a snail. Pete stops to eat a leaf. Jade gets to the rose, but she is alone. She waits for Pete and they smell the rose side by side.
? Who gets to the rose first? | Jade | Pete | a bee | no one | #4
? Why is Pete late? | He stops to eat. | He is asleep. | He gets lost. | He is sad. | #3
? What does Jade do at the end? | She waits for Pete. | She goes home. | She eats the rose. | She hides. | #5
## 13 | A note for Dad
Dad, I am at the shop with Mum. We need five things to make a cake. The dog is in his bed, so do not wake him. Can you turn the oven on at three? Love, Rose
? Who wrote the note? | Rose | Mum | Dad | the dog | #5
? What will Rose and Mum make? | a cake | a bed | a note | a shop | #2
? Why must Dad be quiet? | The dog is asleep. | The cake is hot. | Mum is ill. | It is late. | #3
## 13 | The mole and the rose
A mole woke up in his hole. His nose hit a root. He dug up and up and came out next to a rose. “Did I wake you?” asked the mole. “No,” said the rose, “but you broke my pot!” The mole went home and made her a new one.
? What did the mole's nose hit? | a root | a pot | a stone | a bone | #2
? Where did the mole come out? | next to a rose | in a lake | in a house | on a road | #3
? What was broken? | the pot | the rose | the root | the nose | #5
? What did the mole make? | a new pot | a new hole | a cake | a flute | #6
## 14 | The blue jewel
Sue saw a blue jewel on the lawn. She threw a stick and a crow flew off. “That crow took it from Aunt Dawn!” said Sue. She put the jewel in her pocket and ran to the next house. Aunt Dawn gave her a big hug and a new drawing book.
? Where was the jewel? | on the lawn | in a tree | in a shop | in the pool | #1
? Who had taken the jewel? | a crow | Sue | a dog | Aunt Dawn | #3
? What did Aunt Dawn give Sue? | a drawing book | a blue jewel | a stick | a crow | #5
## 14 | Paws in the paint
Paul drew a boat with blue paint. Then he went to get a drink. His cat walked on the wet paint and then on the chair, the rug and the bed. When Paul came back, he saw blue paws all over the room. “You drew more than I did!” he said.
? What colour was the paint? | blue | red | green | white | #1
? Why did Paul leave the room? | to get a drink | to feed the cat | to play out | to go to bed | #2
? What did the cat leave all over the room? | blue paw marks | drops of milk | bits of fish | its toys | #4
?? Which sentence tells you where the cat walked? | 3
## 14 | Prawns
Prawns live in the sea and in rivers. A prawn has ten legs for walking and a hard shell. When it grows, the shell gets too small. The prawn crawls out of it and grows a new one. Prawns eat plants and very small animals.
? How many legs does a prawn walk with? | ten | two | four | eight | #2
? Why does a prawn leave its shell? | It is too small. | It is too wet. | It is broken. | It is lost. | #3
? What do prawns eat? | plants and very small animals | stones | sharks | shells and sand | #5
## 15 | The white whale
A white whale swims close to the shore. Jake waves at her from the rocks. She makes a big splash and Jake gets wet! He grins and shakes his coat. The whale dives back home.
? Where is Jake? | on the rocks | on a boat | in the sea | at home | #2
? Why does Jake get wet? | The whale makes a splash. | It rains. | He falls in. | He has a bath. | #3
?? Which sentence tells you that the whale goes away? | 5
## 15 | The dolphin and the whale
A dolphin called Phil swam up to a whale. “Which of us is the best at jumping?” he asked. Phil jumped high and did a flip. Then the whale jumped. Splash! A huge wave threw Phil onto a rock. “You win,” said Phil with a laugh, “but next time, tell me when to hold on!”
? What did Phil do in his jump? | a flip | a splash | a dance | a dive | #3
? What threw Phil onto the rock? | a huge wave | the wind | a shark | a boat | #6
? How did Phil feel at the end? | He thought it was funny. | He was very angry. | He was asleep. | He was hungry. | #7
## 15 | The witch's phone
The witch in the white house has a new phone. When it rings, it makes a sound like a frog. Ten frogs hear it and hop into her kitchen! She hides the phone under a dish. It rings again. Now there are forty frogs. The witch picks up the phone and turns it off.
? What sound does the phone make? | a sound like a frog | a sound like a bell | a sound like a cat | a sound like the sea | #2
? Where do the frogs go? | into the kitchen | into the pond | onto the roof | under the bed | #3
? What does the witch do at the end? | She turns the phone off. | She cooks the frogs. | She leaves the house. | She gets one more phone. | #7
?? Which sentence tells you where she hides the phone? | 4
## 16 | Snow on Sunday
On Sunday, Ellie opened the curtains. The garden was all white! She put on her yellow boots and ran outside. She made a snowman with a carrot for a nose. Then the sun came out. By the evening, only the carrot was left on the grass.
? Why was the garden white? | It had snowed. | Someone painted it. | There were white flowers. | It was foggy. | #2
? What did the snowman have for a nose? | a carrot | a stone | a stick | a pear | #4
? What happened to the snowman? | It melted in the sun. | A dog ate it. | It walked away. | Ellie broke it. | #6
## 16 | Breakfast for a baby bird
A baby bird sat in a windy nest. He opened his yellow beak and waited. Mother bird flew low over the meadow. She came back with a juicy worm. “Ready?” she said. The baby bird was so greedy that he asked for six more!
? What did the baby bird eat? | a worm | some bread | a leaf | an egg | #4
? Where did the mother look for food? | over the meadow | in a shop | in the river | under the nest | #3
? What does greedy mean here? | wanting a lot of food | very sad | very small | full of sleep | #6
## 16 | How to grow a sunflower
Fill a pot with soil. Push one seed into it with your finger. Put the pot by a sunny window and give it a little water every day. In about ten days you will see a tiny green shoot. When it is too big for the pot, plant it outside. Soon it may be taller than you!
? What do you do with the seed? | push it into the soil | eat it | put it in water | give it to a bird | #2
? How often do you water it? | every day | one time only | every ten days | never | #3
? When do you plant it outside? | when it is too big for the pot | on the first day | when it snows | before the shoot comes | #5
? What is this text for? | It tells you how to do something. | It tells a funny story. | It is a poem. | It is a letter.
## 17 | Bear's square cake
Bear wanted to bake a cake for his friend Panda. He looked everywhere, but he had no round tin. So he used a square one. Bear was scared that Panda would laugh. But Panda said, “A square cake has four corners, so there is a corner for you, me, Koala and Kangaroo!”
? Why was the cake square? | Bear had no round tin. | Panda likes squares. | Bear dropped it. | Koala asked for it. | #2
? How did Bear feel before Panda saw the cake? | worried | sleepy | angry | proud | #4
? How many animals will eat the cake? | four | two | three | ten | #5
## 17 | The hare and the tortoise
A hare laughed at a tortoise because she was so slow. “Let us have a race,” said the tortoise. The hare ran off at top speed. He was so sure he would win that he lay down for a nap. The tortoise did not stop. Step by step, she went past the sleeping hare. When he woke up, she was already at the end.
? Why did the hare laugh? | The tortoise was slow. | The tortoise was lost. | The race was over. | He heard a joke. | #1
? What did the hare do in the race? | He had a nap. | He had lunch. | He hid. | He went home. | #4
? Who won the race? | the tortoise | the hare | both of them | nobody | #7
? What can we learn from this story? | Keep going and do not show off. | Always run fast. | Never have a race. | Sleep in the daytime.
## 17 | Who wears what?
Firefighters wear a hard hat and a thick coat to stay safe near flames. Divers wear a tank of air on their back so they can breathe under the sea. Bees can sting, so beekeepers cover their face with a net. In the kitchen, cooks tie back their hair and wear a white apron.
? Why do divers need a tank? | to breathe under the sea | to keep warm | to carry fish | to swim faster | #2
? Who covers their face with a net? | beekeepers | cooks | divers | firefighters | #3
?? Which sentence is about people who work in the kitchen? | 4
## 18 | The lazy lion
Leo the lion was very lazy. All day he slept under a shady tree. A fly landed on his nose. Leo did not move. A pony ran past. Leo did not move. Then Leo could smell his dinner. He jumped up and ran faster than the wind!
?? Which sentence tells you where Leo slept? | 2
? What made Leo get up? | the smell of dinner | the fly | the pony | the rain | #7
? What does lazy mean? | not wanting to do much | very hungry | very fast | full of joy | #2
## 18 | How to make a pom-pom bird
You will need yellow wool, card, glue and scissors. First, wind the wool around your fingers thirty times. Next, tie it in the middle and cut the loops. Then cut two eyes and a beak out of card. Finally, glue them on your bird.
? What is this text for? | It tells you how to make something. | It tells a story. | It tells you about real birds. | It is a letter.
? What do you do first? | wind the wool | cut the loops | glue the eyes | cut the beak | #2
? What are the eyes made of? | card | wool | glue | buttons | #4
## 18 | A cold night in the field
It was a cold night. The old shepherd told his dog to find the lost lamb. The dog ran over the field and under the gate. At last he found the lamb next to a post, cold and scared. He gave it a soft push with his nose, all the way home.
? What was the dog told to find? | a lost lamb | an old gate | a ball | a bone | #2
? Where was the lamb? | next to a post | in the house | under a bed | up a tree | #4
? How did the dog help the lamb to go home? | He pushed it with his nose. | He carried it on his back. | He pulled it with a rope. | He sang to it. | #5
## 19 | The sandcastle
Amina and Tom were building a sandcastle at the seaside. They added seashells and a little flag. A big wave was coming. “Stop!” shouted Tom, but the wave knocked it all down. Amina picked up the flag. “Now we can make a bigger one,” she said.
? What were the children building? | a sandcastle | a boat | a snowman | a treehouse | #1
? What did they add to it? | seashells and a flag | a door and a bell | sweets | a toy boat | #2
? What knocked it down? | a wave | Tom | a dog | the wind | #4
?? Which sentence tells you what Amina plans to do? | 6
## 19 | How to make a pancake
Ask a grown-up to help you. Mix some flour, an egg and some milk in a bowl. The grown-up melts a little butter in a pan. Pour some of the mix into the hot pan. When the top looks dry, flip the pancake over. Wait one minute, then eat it with jam.
? What goes in the bowl? | flour, an egg and milk | jam and butter | bread and jam | an egg and a pan | #2
? When do you flip the pancake? | when the top looks dry | when it is cold | when you add the jam | before you mix it | #5
? What is this text for? | It tells you how to cook something. | It tells you a sad story. | It is a letter to a friend. | It tells you about a place.
## 19 | The untidy bedroom
Ruby's bedroom was so untidy that she could not see the floor. Her toothbrush was in a teapot. Her raincoat was in the goldfish bowl! Mum said, “No playground until this is done.” Ruby picked up, folded and packed for an hour. Under it all, she found a sandwich from last weekend.
? Where was the toothbrush? | in a teapot | in the bathroom | in a bag | in a shoe | #2
? What did Mum want? | a tidy bedroom | a sandwich | a new raincoat | a goldfish | #4
? What did Ruby find under it all? | an old sandwich | a teapot | a football | her goldfish | #6
? What does untidy mean? | in a mess | very small | painted blue | locked | #1
## 20 | Giraffes
Giraffes are the tallest animals in the world. They live in hot, dry parts of Africa. Their long necks help them reach leaves at the top of the trees. A giraffe has a dark tongue that is as long as your arm. A baby giraffe can stand up an hour after it is born.
? Where do giraffes live? | in Africa | in the sea | in cold places | in England | #2
? How does a long neck help a giraffe? | It can reach high leaves. | It can swim fast. | It can sleep better. | It can dig holes. | #3
?? Which sentence is about baby giraffes? | 5
? Is this text a story or facts? | facts about an animal | a fairy tale | a poem | a joke
## 20 | The gentle giant
At the edge of the village lived a giant called Bridget. Her knees were as high as the bridge. Everyone was scared of her huge voice. One night the river rose and the bridge broke. Bridget lay down across the water. All the children walked over her back to the other side. Nobody was scared of her after that.
? Why were people scared of Bridget? | She had a huge voice. | She ate children. | She broke the bridge. | She lived in a cage. | #3
? What happened to the bridge? | It broke. | It was painted. | It was burnt. | It was sold. | #4
? How did Bridget help? | She lay across the water. | She made a boat. | She called for help. | She carried the bridge. | #5
? Why was nobody scared after that? | They knew that she was kind. | She went away. | She became small. | She lost her voice. | #7
## 20 | Hedgehogs
A hedgehog has about five thousand spines on its back. When it is afraid, it rolls up into a ball. It sleeps in the daytime and comes out at night to eat beetles and slugs. When winter comes, it finds a nice dry place under some leaves. There it sleeps until spring.
? What does a hedgehog do when it is afraid? | It rolls up into a ball. | It climbs a tree. | It runs to the river. | It digs a hole. | #2
? When does a hedgehog look for food? | at night | at noon | in the morning | in winter | #3
? How long does its winter sleep last? | until spring | one night | one hour | until Monday | #5
? Is this text a story or facts? | facts about an animal | a fairy tale | a poem | a list of jokes
## 21 | Alice at the ice rink
Alice went to the ice rink in the city. She held the fence twice as hard as the other children. Then a man in a fancy penguin costume came by. “Bend your knees and face me,” he said. Alice let go. Once, she slipped. Then she danced across the ice!
? Where was the ice rink? | in the city | in a palace | in the country | at the seaside | #1
? Why did Alice hold the fence? | She was afraid of falling. | She was tired. | She was cold. | She wanted to break it. | #2
? Who helped Alice? | a man in a penguin costume | a real penguin | her mother | a princess | #3
? What did Alice do at the end? | She danced across the ice. | She went home in tears. | She ate an ice cream. | She climbed over the fence. | #7
## 21 | The mice in the palace
Three mice lived behind the fireplace of a palace. Each night they raced across the dance floor to find rice and slices of cheese. One night the princess saw them. She did not scream. She put down three tiny place mats and a saucer of juice. “There is space for us all,” she said.
? Where did the mice live? | behind the fireplace | in a circus | under the bed | in a fence | #1
? When did the mice look for food? | at night | at noon | in the morning | on Sundays | #2
? What is the princess like? | She is kind. | She is afraid of mice. | She is greedy. | She is lazy. | #5
?? Which sentence tells you what the princess did not do? | 4
## 21 | Ice
When water gets very cold, it turns into ice. Ice is hard, but it floats. In some places near the top of the Earth, the sea is covered with ice. White bears walk on it to look for food. When the ice gets warm, it melts and becomes water once more.
? What does water become when it gets very cold? | ice | juice | sand | fire | #1
? What can ice do on water? | It floats. | It sinks. | It burns. | It grows legs. | #2
? Why do the bears walk on the ice? | to look for food | to get warm | to sleep | to learn to swim | #4
? What happens when ice gets warm? | It melts. | It gets harder. | It flies away. | It turns into a stone. | #5
## 22 | The knight who could not sleep
Sir Giles was a brave knight, but at night he was afraid of the dark. He could hear a strange noise. Scratch, scratch, scratch! He took his sword and knocked on the cupboard door. Out came three little mice with a piece of cheese. “Sorry,” they said, “we were hungry.” Sir Giles laughed and went back to bed.
? What was Sir Giles afraid of? | the dark | the mice | dragons | his sword | #1
? What made the noise? | three mice | the wind | a ghost | a cat | #5
? How did Sir Giles feel at the end? | He was not afraid any more. | He was still scared. | He was very angry. | He was hungry. | #7
## 22 | The gnome who knew everything
A gnome sat on a rock with a sign: “I know everything.” A little girl walked by with her lamb. “How many knots are there in my wool?” she asked. The gnome looked and looked. He did not know. “You were wrong,” said the girl. The gnome wrote a new sign: “I know a lot.”
? What did the first sign say? | I know everything. | I know a lot. | Keep out. | Lamb for sale. | #1
? What did the girl ask about? | the knots in her wool | the age of her lamb | the way home | the name of the gnome | #3
? What did the gnome learn? | that he did not know everything | that lambs can speak | how to tie a knot | how to climb a rock | #5
?? Which sentence tells you what the gnome did at the end? | 7
## 22 | Wrapping a present
To wrap a present, you need paper, scissors and sticky tape. Put the box in the middle of the paper. Fold the paper over it and stick it down. Fold in the two ends. Then put a ribbon around the box and tie a knot with your thumb on it. Write a name on the label.
? What do you do first? | put the box on the paper | tie a knot | write a name | fold in the ends | #2
? What goes around the box? | a ribbon | a comb | a label | a thumb | #5
? What do you write on the label? | a name | a story | a number | a song | #6
? Who is this text for? | someone who has a present to give | someone who wants to bake | someone who is lost | someone who is ill
## 23 | The little turtle
A little turtle wanted to travel. “You are too slow,” said the squirrel. “It is a long way,” said the camel. The turtle just smiled and set off. She walked for a year. She saw jungles, castles and tunnels. When she came home, all the animals sat in a circle to listen to her tales.
? What did the squirrel say? | The turtle was too slow. | The turtle was too small. | It was too cold. | It was too late. | #2
? How long did the turtle walk for? | a year | a day | a week | an hour | #5
? What do you think the turtle is like? | She does not give up. | She is afraid of everything. | She is unkind. | She is always angry. | #4
? What are tales? | stories | long tails | animals | maps | #7
## 23 | Simple apple crumble
Ask a grown-up to help you. Peel four apples and cut them into little pieces. Put them in a dish with a little sugar. Rub the butter and flour in a bowl until it looks like crumbs. Sprinkle the crumbs on top. The grown-up puts the dish in a hot oven for half an hour.
? Who should put the dish in the oven? | a grown-up | a child | the cat | nobody | #6
? What goes on top of the apples? | the crumbs | the sugar | the peel | more apples | #5
? Why should a grown-up help? | The oven is hot. | Apples are heavy. | It is a secret. | It is late. | #6
## 23 | The castle in the puddle
After the storm, there was a big puddle in the middle of the playground. Anil looked into it and saw a castle with purple towers. He put one little finger in the water. The castle began to wobble! A tiny voice said, “Please do not tickle the castle.” Anil giggled and promised to be careful. The next morning, the puddle was gone.
? What did Anil see in the puddle? | a castle | a fish | a bottle | a camel | #2
? What happened when he touched the water? | The castle wobbled. | The castle fell down. | It began to snow. | The bell rang. | #4
? Why was the puddle gone the next day? | The water had dried up. | Someone had sold it. | Anil drank it. | It was night. | #7
## 24 | At the animal hospital
Mr Daniel is a vet. On Tuesday morning he looked after a camel with a cough, a turtle with a cracked shell and a squirrel with a sore nostril. The camel had a spoonful of honey. He put a small label on the turtle that said, “Please handle with care.” The squirrel just needed a cuddle. “What an unusual morning!” said Mr Daniel.
? What is a vet? | a doctor for animals | a doctor for teeth | a zoo | a teacher | #2
? What was wrong with the turtle? | Its shell was cracked. | It had a cough. | It was lost. | It had a sore leg. | #2
? What did the camel get? | some honey | a label | a cuddle | a nut | #3
? What did the squirrel need? | a cuddle | a spoon | a shell | a plaster | #5
## 24 | The camel in the tunnel
A camel had to travel to the animal festival. The road went through a tunnel. The camel was too tall! A squirrel sat on a signal and giggled. “Bend your legs,” she said. The camel went in on its knees. At the festival it won a medal for the funniest walk.
? Where was the camel going? | to a festival | to a hospital | to a school | to the seaside | #1
? What was the problem? | The camel was too tall. | The tunnel was closed. | The camel was lost. | The squirrel was angry. | #3
? How did the camel get through the tunnel? | on its knees | on a train | with a jump | by swimming | #6
? What did the camel win? | a medal | a pencil | a jewel | a tunnel | #7
## 24 | Fossils
A fossil is what is left of an animal or a plant that lived long ago. When the animal died, mud covered it. After a very long time, the mud became rock. People find fossil shells, bones and even footprints. You may find a small fossil on a beach, next to the cliffs.
? What is a fossil? | what is left of an old animal or plant | a kind of pencil | a new kind of animal | a hole in a beach | #1
? What did the mud become? | rock | water | sand | a shell | #3
? Where may you find a small fossil? | on a beach | in a cloud | in a pencil case | in a hospital | #5
? Is this text a story or facts? | facts about fossils | a fairy tale | a poem | a letter
## 25 | The spy and the cherry pies
Molly spied on the kitchen. Dad had made two cherry pies. One of the pies was gone! Molly looked for clues. There were crumbs on the floor, then muddy paw prints, then a very full dog asleep in his basket. “Oh, Toby!” cried Molly.
? How many pies did Dad make? | two | one | three | ten | #2
? Who ate the pie? | the dog | Dad | Molly | a fox | #5
?? Which sentence gives the clues? | 5
? What does muddy mean? | covered in wet earth | very small | made of cherries | very clean | #5
## 25 | From caterpillar to butterfly
First, a butterfly lays tiny eggs on a leaf. A caterpillar hatches out of each egg. It eats and eats, and it grows very quickly. Then it makes a hard case around its body. Inside, it slowly changes. After about two weeks, a butterfly comes out, dries its wings and flies away.
? What comes out of the egg? | a caterpillar | a butterfly | a bird | a leaf | #2
? What does the caterpillar do before it makes its case? | It eats a lot. | It flies away. | It lays eggs. | It dries its wings. | #3
? Why does the butterfly wait before it flies? | Its wings must dry. | It is lost. | It is raining. | It is looking for its mother. | #6
## 25 | Why the sky cries
“Why does the sky cry?” asked Lily. “It does not cry,” said Grandpa. “The Sun warms the sea, and tiny drops of water fly up into the sky. Up there it is cold, so the drops join together and make clouds. When the clouds get too heavy, the drops fall down again.” “So the rain is the sea on holiday!” said Lily.
? What warms the sea? | the Sun | the clouds | Grandpa | the Moon | #3
? What are clouds made of? | tiny drops of water | cotton wool | smoke | feathers | #4
? When does it rain? | when the clouds are too heavy | when the sky is sad | when Lily cries | when it is night | #5
?? Which sentence is Lily's funny idea? | 6
## 25 | Five little ladies
Five little ladies went up in the sky. One met a bird and it taught her to fly. One met a cloud and she used it to dry. One met the Moon and it let out a sigh. One met a star and she gave it some pie. One met the Sun and she waved him goodbye.
? Which word rhymes with fly? | dry | bird | cloud | star | #3
? What did the star get? | some pie | a bird | a cloud | a hat | #5
? What kind of text is this? | a poem | a letter | a recipe | a list of facts
## 26 | The swimming lesson
Yusuf was standing at the edge of the pool. His legs were shaking. The other children were splashing and shouting. “I am the smallest and the slowest,” he said. His teacher held his hand. “Just try one step,” she said. He stepped in. The water was warmer than he had hoped! At the end, he was the last one to get out.
? Why were Yusuf's legs shaking? | He was scared. | He was cold and wet. | He was dancing. | He had been running. | #2
? What did the teacher do? | She held his hand. | She pushed him in. | She went home. | She laughed at him. | #5
? Why was Yusuf the last to get out? | He was enjoying himself. | He was stuck. | He was asleep. | He could not hear. | #9
## 26 | Stuck in the mud
It had rained all week, and the field was getting muddier and muddier. Dad's car stopped in the middle. He tried to go forwards, but the wheels were spinning. Everyone got out and pushed. Mud splashed on Grandma's glasses! Then a farmer came by with her tractor. She tied a rope to the car and pulled. Grandma was still laughing when they got home.
? Why was the field muddy? | It had rained all week. | The farmer watered it. | There was a river. | It was night. | #1
? What did everyone do first? | They pushed the car. | They called a taxi. | They walked home. | They sat down. | #4
? Who pulled the car out? | the farmer | Grandma | Dad | the children | #7
? How did Grandma feel about the day? | She thought it was funny. | She was angry. | She was scared. | She was bored. | #8
## 26 | The Great Fire of London
In September 1666, a fire started in a bakery in Pudding Lane. The houses were made of wood and were built very close together. A strong wind was blowing, so the flames jumped from roof to roof. People carried water from the river in leather buckets. After four days, the fire stopped at last. New houses were built with brick and stone.
? Where did the fire start? | in a bakery | in a boat | in a church | in a school | #1
? Why did the flames move so fast? | The wind was strong. | People were running. | It was raining. | The river was full. | #3
? How did people carry the water? | in leather buckets | in bottles | with a hose | in cups | #4
? Why were the new houses built with brick? | Brick does not burn like wood. | Brick is pretty. | There was no more stone. | The king lived in one. | #6
## 27 | The biggest and the fastest
The blue whale is the biggest animal that has ever lived. It is longer than two buses! The cheetah is the fastest animal on land. It can run faster than a car in town. The snail is one of the slowest. It would need more than a day to cross a big park.
? Which animal is the biggest? | the blue whale | the cheetah | the snail | the elephant | #1
? What is longer than two buses? | a blue whale | a cheetah | a snail | a car | #2
?? Which sentence compares the cheetah with a car? | 4
## 27 | The tallest tower
Ravi built a tower with ten bricks. Lola built a taller one. So Ravi added his lunch box, and his tower was the tallest. Then Lola added her shoe. Hers was even taller, but it was the wobbliest too! Both towers fell down at the same time. The two children laughed louder than ever.
? How many bricks did Ravi use first? | ten | two | five | twenty | #1
? What did Lola add to her tower? | her shoe | her lunch box | a brick | her hat | #4
? What happened at the end? | Both towers fell down. | Ravi won a medal. | Lola was sad. | The bricks were lost. | #6
? What does wobbliest mean? | moving the most from side to side | made of the most bricks | painted the best | the easiest to see | #5
## 27 | Hot and cold places
The coldest place on Earth is near the South Pole. It is colder than your freezer! The hottest places are deserts. The driest desert may not see rain for years. The highest mountain is called Everest. The higher you climb, the colder it gets.
? Where is the coldest place on Earth? | near the South Pole | in a desert | on a beach | in a freezer | #1
? What is Everest? | the highest mountain | the driest desert | the coldest sea | the biggest town | #5
? What happens when you climb higher? | It gets colder. | It gets hotter. | It gets darker. | It starts to rain. | #6
?? Which sentence tells you about rain? | 4
## 28 | Dear Grandad
Dear Grandad, Thank you for the watch. I wear it to school every day. On Monday I was late, but now I always know the time! Mum says we can visit you in autumn. I want to walk by the canal and see the swans again. Love from Oscar. PS Please make your worm joke again.
? Who wrote this letter? | Oscar | Grandad | Mum | a swan | #6
? What present did Oscar get? | a watch | a swan | a ball | a book | #1
? When will Oscar visit Grandad? | in autumn | on Monday | tomorrow | in summer | #4
## 28 | The swan who wanted to walk
All the other swans on the lake were happy, but Wanda wanted to see the world. “You cannot walk all the way to the valley,” said her mother. She waddled past the wall, over the hill and along the warm road. She met a donkey, two turkeys and a worm. In the evening her feet hurt. She unfolded her wings. “Oh!” she said. “I forgot that I could fly.”
? What did Wanda want to do? | see the world | eat a worm | find a lake | learn to swim | #1
? How did Wanda travel all day? | She walked. | She flew. | She swam. | She rode a donkey. | #3
? Why did her feet hurt? | She had walked a long way. | A turkey bit her. | The road was icy. | She had new shoes. | #3
? What had Wanda forgotten? | that she could fly | her lunch | her mother | the way home | #8
## 28 | Saturday at the market
Every Saturday I go to the market with Nana. First we always say hello to the man who sells honey. Then Nana wants tomatoes, and she smells each one. Last week it was so warm that we stopped for a watermelon juice. My favourite part is the walk home, when Nana tells me about the market in Jamaica where she grew up.
? When do they go to the market? | on Saturday | on Monday | every day | on Sunday | #1
? Why does Nana smell the tomatoes? | to choose the best ones | to make them clean | to make people laugh | because she is hungry | #3
? Where did Nana grow up? | in Jamaica | in London | in Wales | at the market in England | #5
? What does the child like best? | the walk home | the honey | the juice | the tomatoes | #5
## 29 | Monkey's money
Monkey found some money under a walnut tree. He wanted to buy a football. On the way he met Donkey, who was crying. “I lost all my money,” said Donkey, “and I wanted to buy my mother some honey.” Monkey looked at the coins in his hand. He was quiet for a moment. Then he gave them all to Donkey.
? What did Monkey want to buy? | a football | some honey | a walnut | a watch | #2
? Whose money was it? | Donkey's | Monkey's | his mother's | the shop's | #4
? What sort of person is Monkey? | honest and kind | lazy | greedy | rude | #7
? What will Donkey probably do next? | buy some honey | buy a football | go to sleep | cry even more | #4
## 29 | The key in the honey
Mother Bear lost the key to the front door. “Nothing is worse than a locked door,” said Brother Bear. They looked in the chimney and under the turkey's nest. On Monday, Brother Bear had some honey for breakfast. Crunch! “Mother,” he said, “I have found the key.”
? What did Mother Bear lose? | a key | a glove | some money | some honey | #1
? Where did they look? | in the chimney | in the valley | in the car | in a shop | #3
? Where was the key? | in the honey | in the door | under the nest | in the chimney | #6
?? Which sentence tells you when Brother Bear ate honey? | 4
## 29 | A worm's work
Worms do important work. A worm pushes its way through warm, wet soil and makes little tunnels. Air and water can go down the tunnels to the roots of the plants. Worms also eat dead leaves and make the soil better. So if you see a worm on the path, help it back to the grass!
? What do worms make in the soil? | little tunnels | nests | honey | big holes for birds | #2
? What goes down the tunnels? | air and water | dead leaves | birds | money | #3
? What do worms eat? | dead leaves | fresh fish | roots | stones | #4
?? Which sentence asks you to do something? | 5
## 30 | The lighthouse keeper's cat
Grandpa Joe lives in a lighthouse with his cat, Raincoat. One night there was a thunderstorm and the big light wouldn't turn on. “The boats won't see the rocks!” said Grandpa Joe. Raincoat ran upstairs and pawed at a cable. It wasn't plugged in! Grandpa Joe pushed the plug in, and light swept across the sea. “You're a clever cat,” he said.
? Why was Grandpa Joe worried? | The boats could hit the rocks. | The cat was lost. | He was hungry. | He was cold. | #3
? What was wrong with the light? | It wasn't plugged in. | It was broken. | It was too bright. | Someone stole it. | #5
? What does wouldn't mean? | would not | will not | was not | want to | #2
## 30 | Rainy day poem
Drip, drop, the raindrops fall, On my wellies, on the wall. Splish, splash, I jump about, Mum says, “Don't!” but I can't help but shout! Now the sunshine's peeping through, Look, a rainbow, just for you!
? Which word rhymes with wall? | fall | shout | through | about | #1
? What comes out at the end? | a rainbow | the moon | a frog | the snow | #3
? What are wellies? | boots for the rain | big hats | raindrops | windows | #1
## 30 | The snowman's holiday
“I'm fed up with winter,” said the snowman. “I've never seen the seaside.” So he packed his toothbrush and set off. At the bus stop, Mrs Goodman said, “You can't go to the beach! You'll melt!” The snowman thought about it. “Then I'll go to the North Pole instead,” he said. “It's the only seaside for me!”
? What did the snowman want to see? | the seaside | the city | a football match | a rainbow | #2
? Why can't he go to the beach? | He would melt. | It is closed. | He has no bus. | He cannot swim. | #5
? What does I've mean? | I have | I will | I am | I was | #2
? Why is the North Pole better for him? | It is very cold there. | It is near his house. | He has a friend there. | There is a bus.
## 30 | Moonlight and the night animals
At sunset, daytime animals go to bed, but others wake up. Owls don't make a sound when they fly, so mice can't hear them coming. Bats find their way in the dark by listening to the echo of their own voice. Moths fly towards the streetlight. If you leave a window open, you'll hear foxes calling in the distance. The night isn't empty at all!
? Why can't mice hear owls? | Owls fly without a sound. | Mice are asleep. | Owls are far away. | Mice have no ears. | #2
? How do bats find their way? | They listen to an echo. | They follow the moths. | They use a light. | They ask an owl. | #3
? What does isn't mean? | is not | is it | it is | was not | #6
?? Which sentence is about moths? | 4
## 31 | The kindness jar
Our teacher put an empty jar on her desk. Each time we did something kind, she dropped in a marble. Amir helped a boy who had fallen. Grace quietly shared her lunch. I was thoughtful and picked up the coats. Slowly, the jar filled up. When it was full, there was great excitement: we had a party in the playground!
? What did the teacher put in the jar? | marbles | coins | sweets | pencils | #2
? What did Grace do? | She shared her lunch. | She fell over. | She broke the jar. | She picked up coats. | #4
? Why did the class have a party? | The jar was full. | It was a birthday. | It was Christmas. | The teacher was leaving. | #7
? What does thoughtful mean? | thinking of other people | very noisy | without any thoughts | full of food | #5
## 31 | The careless wizard
Wizard Wilf was careless. He never read his spell book carefully. One day he wanted to make the kitchen spotless. He waved his wand and shouted, “Spotful!” Suddenly the walls, the floor and even his beard were covered in purple spots. “Oh, this is hopeless!” he said sadly. He opened his book and, for once, read every word.
? What did Wilf want to do? | clean the kitchen | paint the walls | cut his beard | find his book | #3
? Why did the spell go wrong? | He said the wrong word. | He lost his wand. | The book was wrong. | It was too dark. | #4
? What did Wilf learn? | to read carefully | to paint better | to shout louder | to hate spots | #7
## 31 | The colourful kite
Nadia's kite was the most colourful one on the hill. Suddenly the wind pulled it out of her hands. It flew playfully over the trees and landed on the roof of the fire station. Nadia was speechless. A firefighter smiled and climbed up fearlessly. To say thank you, Nadia painted a beautiful picture for the station wall.
? Why did Nadia lose her kite? | The wind pulled it away. | She sold it. | It was broken. | A bird took it. | #2
? Where did the kite land? | on the fire station | on the hill | in a tree | in the river | #3
? What does speechless mean? | not able to say a word | talking a lot | very loud | very happy | #4
? How did Nadia say thank you? | She painted a picture. | She sang a song. | She gave her kite. | She baked a cake. | #6
## 31 | Florence Nightingale
Long ago, Florence Nightingale wanted to be a nurse. During a war, she went to a hospital where soldiers were lying in the darkness and the dirt. Florence and her nurses worked tirelessly. They cleaned the floors and cooked healthy food. At night she walked quietly from bed to bed with her lamp. Because of her kindness, many soldiers got better.
? What job did Florence want to do? | nurse | soldier | cook | teacher | #1
? What was the hospital like when she came? | dark and dirty | clean and bright | empty | full of children | #2
? What did she carry at night? | a lamp | a sword | a tray | a book | #5
? What does tirelessly mean? | without stopping to rest | very slowly | without any help | in the rain | #3
## 32 | The treasure at the station
On Saturday, Nadia found a map in an old book. “Treasure: under the clock at the station,” it said. She made an action plan and put on her detective hat. Under the clock there was a small door. Inside, she found a tin with a message: “Congratulations! Now hide your own treasure.”
? Where was the map? | in an old book | on television | in a tin | on a train | #1
? Where was the treasure? | under the clock | in a book | on a train | in a hat | #2
? What was in the tin? | a message | gold coins | a clock | a map of the sea | #5
? What do you think Nadia will do next? | She will hide a treasure. | She will break the clock. | She will throw away the book. | She will miss her train. | #6
## 32 | No television
On Tuesday the television stopped working. “What shall we do?” said Leon. “Use your imagination,” said Grandma. They turned the sofa into a pirate ship. They measured the kitchen in bananas. They had a competition to find the best invention. On Wednesday the television was mended, but nobody noticed.
? What stopped working? | the television | the cooker | the sofa | the clock | #1
? What did the sofa become? | a pirate ship | a bed | a train | a castle | #4
? Why did nobody notice that the television was mended? | They were having too much fun. | They were asleep. | They were at school. | They were on holiday. | #7
?? Which sentence tells you what they used to measure the kitchen? | 5
## 32 | At the railway station
A railway station is a busy place. Look at the big board to find the time and the number of your platform. Stand behind the yellow line. Listen to the information from the loudspeaker. When the train stops, let the other people get off first. Then get on and find your seat.
? What does the big board tell you? | the time and the platform | the price of lunch | the name of the driver | the weather | #2
? Where should you stand? | behind the yellow line | on the yellow line | next to the driver | on the board | #3
? Who should get off first? | the people on the train | the people waiting | the dogs | nobody | #5
? What do you do last? | find your seat | look at the board | listen to the loudspeaker | stand behind the line | #6
## 33 | The first people on the Moon
In July 1969, a rocket took three astronauts to the Moon. It took them about four days to get there. Neil Armstrong was the first person to step onto the Moon. Buzz Aldrin followed him, while Michael Collins stayed in the spacecraft. They collected rocks and put up a flag. Millions of people watched them on television.
? How long did it take to get to the Moon? | about four days | one hour | a year | ten minutes | #2
? Who was the first person on the Moon? | Neil Armstrong | Buzz Aldrin | Michael Collins | the King | #3
? What did Michael Collins do? | He stayed in the spacecraft. | He put up a flag. | He collected rocks. | He watched television. | #4
? What is an astronaut? | a person who travels in space | a kind of rocket | a person who sells rocks | a big star | #1
## 33 | The lost dinosaur
At the museum, Priya heard someone crying behind the biggest skeleton. It was a very small, very green dinosaur. “I can't find my mum,” it said. Priya knew exactly what to do. She took it to the information desk. “Would the mother of a small green dinosaur please come to the entrance?” said the loudspeaker. The floor began to shake. Boom. Boom. Boom.
? Where does the story happen? | in a museum | at school | in a zoo | at the beach | #1
? Why was the dinosaur crying? | It had lost its mum. | It was hungry. | It had hurt its foot. | It was tired. | #3
? Why did the floor begin to shake? | The mother dinosaur was coming. | A train went past. | Priya was jumping. | It was a storm. | #7
? What do you think will happen next? | The dinosaur will find its mum. | Priya will go to sleep. | The museum will move away. | The skeleton will talk. | #7
## 33 | The library at the bottom of the sea
An octopus called Octavia owned a library under the sea. With eight arms, she could put away eight books at once. One afternoon a shark swam in and everybody hid. “Please,” he whispered, “do you have a book about making friends?” Octavia found three. The shark read them all. When he looked up, a small crab was next to him, waiting for the next page.
? Why could Octavia put away eight books at once? | She has eight arms. | She is very strong. | The books are small. | The fish help her. | #2
? Why did everybody hide? | They were afraid of the shark. | They were playing a game. | The library was closed. | It was dark. | #3
? What did the shark want? | a book about making friends | something to eat | a quiet place to sleep | a map of the ocean | #4
? What do you think will happen next? | The shark will read to the crab. | The shark will eat the books. | Octavia will close the library. | The crab will run away. | #7
## 33 | From a bean to a chocolate bar
Chocolate begins on a tree. Cacao trees grow in hot, rainy countries such as Ghana. Farmers cut down the big pods and take out the beans. The beans are left in the sunshine to dry, and then they go by ship to a factory. There, they are roasted and crushed into a paste. Sugar and milk are added to make it sweet. Finally, it is poured into moulds and left to cool.
? Where do cacao trees grow? | in hot, rainy countries | in cold countries | in the sea | in a factory | #2
? Why are the beans left in the sunshine? | to dry | to grow | to melt | to get sweet | #4
? What makes the chocolate sweet? | sugar and milk | the sunshine | the big pods | the ship | #6
? What happens last? | The chocolate cools in moulds. | The beans are roasted. | The pods are cut down. | The beans travel by ship. | #7
## 34 | The knight's new job
Sir Cedric was the kindest knight in the country, but he hated fighting. One morning, he wrote a notice: “Knight for hire. I can carry shopping, rescue kittens and read stories.” Soon there was a long queue at the castle gate. Even the dragon was waiting. “Would you read me the one about the princess?” it asked quietly.
? What did Sir Cedric hate? | fighting | reading | kittens | shopping | #1
? Why did he write a notice? | to find a new job | to scare the dragon | to sell his castle | to find his kitten | #3
? What did the dragon want? | a story | a fight | a kitten | some shopping | #6
? How do we know that people liked his idea? | There was a long queue. | The dragon was angry. | The gate was closed. | He went to sleep. | #4
## 34 | Bees
Bees are small, but their work is very useful. They fly from flower to flower to collect a sweet juice called nectar. Back in the hive, they change it into honey. They carry a yellow powder too, which helps plants to make fruit and seeds. Without bees, we would have fewer apples and strawberries.
? What do bees collect from flowers? | nectar | apples | seeds | water | #2
? Where do bees make honey? | in the hive | in a flower | on a strawberry | in the soil | #3
? How do bees help plants? | They carry a yellow powder. | They water them. | They eat the leaves. | They keep them warm. | #4
? What might happen without bees? | There would be less fruit. | There would be more honey. | It would rain more. | Flowers would fly. | #5
## 34 | The last day of term
It was the last day of term. Everyone was tidying the classroom. Behind the cupboard, Maya found a dusty envelope. “To the children of Year 2,” it said. Inside was a letter that the class had written in September: “By July, we hope we can read a whole book.” Maya looked at the bookshelf and smiled. They had read forty-two.
? When does the story take place? | on the last day of term | in September | on a Sunday | at Christmas | #1
? What did Maya find? | an envelope | a book | a cupboard | a photo | #3
? Who had written the letter? | the class | the teacher | Maya's mother | the postman | #5
? Why did Maya smile? | They had done much more than they hoped. | She wanted to go home. | The letter was funny. | The classroom was clean. | #7`.split(/^## /m).filter(Boolean).map(b=>{const L=b.trim().split('\n'),[k,title]=L[0].split(' | ');
 const s=L.slice(1).filter(l=>!l.startsWith('?')).join(' ').split(/(?<=[.!?]”?)\s+(?=[A-Z“])/).map(x=>({w:x.split(' ').map(t=>({t})),p:x}));
 const qs=L.filter(l=>l.startsWith('?')).map(l=>{const [q,...a]=l.replace(/^\?+ /,'').split(' | ').map(x=>x.trim());
  if(l.startsWith('??'))return{q,a:[],pic:false,fix:+a[0]-1,find:true};
  const f=/^#\d+$/.test(a[a.length-1])?+a.pop().slice(1)-1:-1;return{q,a,pic:false,fix:f}});
 return{title,s,qs,k:+k,p:title}});
// CON-204: the picture sentences of the 20 steps (drawn by chance until 4.183), kept as they were so that their recorded voices
// stay good; a sentence comes with the last learnt of its words (« under » needs er, step 8).
const EN_BANK=`cat on rocket|pig on rock|dog on rock|rat on rock|rat on rocket|ant on rock|duck on rock|pig on rocket|duck on rocket|ant on rocket|cat on rock|dog on rocket|rabbit on hut|hen on rock|hen on hut|bat on bed|rat on log|duck on log|pig on hut|rat on bed|duck on bed|pig on bed|hippo on rocket|ant on hut|
 rabbit on jet|cat on jet|
 rabbit on taxi|fox on jet|dog on taxi|dog on van|bat on van|duck on box|pig on box|rabbit on van|fox on bus|cat on van|yak on van|yak on hut|
 cat on ship|fish on van|fox on bath|bat on bath|fish on bed|king on log|chick on bed|rabbit on ship|duck on ship|king on ship|
 sheep on van|cook on bus|bee on van|bee on moon|cook on boat|bee on boat|bee on bin|queen on hut|queen on bed|king on boat|cook on moon|goat on bin|sheep on bath|
 chick on church|cat on church|shark on bed|
 queen under church|fox under bed|cow on ship|bee under moon|owl under log|hippo under tower|pig under rocket|chick under van|queen under boat|sheep under van|rabbit under car|
 dog on tree|cow under tree|shrimp under chair|snail on church|frog under church|shrimp on box|hippo on tree|shrimp under van|skunk under car|
 mouse under car|boy on rocket|boy under rock|farmer on cloud|fox under cloud|chick on cloud|mouse on church|boy on tractor|
 bird under bin|girl on ship|bird on bin|
 bat under bike|king on cake|snake on moon|skunk on bike|snake on bike|snake under tower|shrimp on cake|farmer on bike|bird on cake|
 dolphin under log|dolphin on hut|dolphin under bath|
 fairy under tractor|fairy under bath|pony under bed|snail under lorry|fairy on bin|baby on tent|pony under bin|frog on lorry|fairy on bath|baby on ship|
 bear on train|bear under bike|
 tiger under rocket|lion under bin|whale under school|koala under chair|kangaroo under cloud|kangaroo under house|panda on house|koala under school|tiger under school|koala on jet|koala on van|panda under car|
 teacher under box|teacher on car|teacher under drum|teacher on van|boy on motorbike|cow under motorbike|cook on motorbike|bat under motorbike|tiger under motorbike|goat on motorbike|
 sheep on bridge|koala under bridge|mouse on bridge|giraffe under bin|giraffe on log|teacher on bridge|
 prince on house|prince under chair|prince under train|prince under rocket|prince under van|bird on circus|lion under circus|princess on cake|princess under bath|
 turtle under bridge|turtle on tower|turtle on bath|turtle on circus|turtle under bus|
 kangaroo on hospital|squirrel on log|squirrel under lorry|squirrel on tower|owl under hospital|pony under hospital|squirrel under motorbike|camel on bridge|camel on boat|camel under tree|
 fly under tree|butterfly on bed|butterfly on van|butterfly under jet|fly on tree|butterfly under hospital|butterfly under rock|fly on bike|butterfly on circus|butterfly under box|butterfly under drum|butterfly on house|
 swan under drum|swan under moon|camel on wall|squirrel on wall|swan under wall|
 monkey under boat|donkey on tent|donkey on ship|donkey under bed|monkey under cloud|monkey under bike|monkey under log|monkey on bridge|
 grandma on school|
 spider on motorbike|spider under motorbike|penguin under train|spider under hospital|spider on van|elephant on hut|penguin under school|spider on bus|elephant on bridge|elephant under bed|penguin under house|
 bird under mountain|dinosaur under box|dinosaur under circus|firefighter on drum|sheep on mountain|astronaut on train|panda under mountain|dinosaur on log|astronaut under bin|dinosaur under bin|firefighter on taxi|firefighter under lorry|camel under mountain`.split(/\|\s*/).map(x=>x.split(' '));
const EN={code:'en-GB',steps:EN_STEPS,words:EN_WORDS,sp:' ',no:['vocab','dictee','mots','pinyin','phrases','hanzi'],texts:EN_TEXTS,spell:x=>/^[a-z]+$/.test(x.w)&&x.w.length<=8,
 word:x=>esc(x.w),tok:t=>esc(t.t),plain:t=>t,
 bank:EN_BANK,rels:k=>k>=8?['on','under']:['on'], // under needs er
 sent:(a,rel,b)=>`The ${a.w} is ${rel} the ${b.w}.`.split(' ').map(t=>({t})),
 sentences:()=>EN_SENT};

/* ---------- Mandarin: the order of the national first-grade textbook (统编版 一年级上册, 2024 edition: 识字 lessons
   1 to 7 first, then the reading units), Glums 21 Dec: follow each country's official programme. Pictographs come
   first in the textbook too. Steps 4 to 7 gather the picturable first-grade words of the reading units. ---------- */
// LOC-15: said in the parent's language before a fight, without the lesson numbers of the textbook (they changed in 2024)
const ZH_STEPS=[{n:()=>tt('les gens, le corps, le soleil et la lune')},{n:()=>tt('la nature')},{n:()=>tt('le temps qu’il fait, les plantes')},
 {n:()=>tt('le cartable')},{n:()=>tt('les animaux')},{n:()=>tt('l’école et la famille')},{n:()=>tt('les animaux et les voyages')},{n:()=>tt('la maison')}];
// '# step' then: characters | pinyin | emoji | a or s (as in English) | look (words with the same look make the traps)
const ZH_WORDS=(()=>{let k=-1;return `# 0
人|rén|🧍|a|person
口|kǒu|👄||box
耳|ěr|👂||box
目|mù|👁️||box
手|shǒu|✋||horn
足|zú|🦶||box
日|rì|☀️||box
月|yuè|🌙|s|box
# 1
山|shān|⛰️|s|tri
川|chuān|🏞️||tri
水|shuǐ|💧||water
火|huǒ|🔥||water
田|tián|🟩||box
禾|hé|🌾||tree
# 2
云|yún|☁️|s|tri
雨|yǔ|🌧️||water
风|fēng|🌬️||person
花|huā|🌸||grass
鸟|niǎo|🐦|a|bird
虫|chóng|🐛|a|box
木|mù|🌳|s|tree
林|lín|🌲||tree
心|xīn|❤️||water
# 3
刀|dāo|🔪||person
尺|chǐ|📏||person
笔|bǐ|✏️||grass
书|shū|📖|s|book
书包|shūbāo|🎒|s|book
米|mǐ|🍚||tree
门|mén|🚪|s|door
# 4
鱼|yú|🐟|a|bird
鸡|jī|🐔|a|bird
鸭|yā|🦆|a|bird
狗|gǒu|🐶|a|dog
猫|māo|🐱|a|dog
马|mǎ|🐴|a|bird
牛|niú|🐮|a|horn
羊|yáng|🐑|a|horn
草|cǎo|🌿||grass
雪|xuě|❄️||water
星|xīng|⭐||box
石|shí|🪨|s|tri
# 5
老师|lǎoshī|🧑‍🏫|a|old
学校|xuéxiào|🏫||school
医院|yīyuàn|🏥||school
朋友|péngyou|🧑‍🤝‍🧑||ma
妈妈|māma|👩|a|ma
爸爸|bàba|👨|a|ma
你好|nǐ hǎo|👋||hi
谢谢|xièxie|🙏||hi
红色|hóngsè|🟥||hi
苹果|píngguǒ|🍎||fruit
球|qiú|⚽|s|book
# 6
兔|tù|🐰|a|bird
熊猫|xióngmāo|🐼|a|dog
老虎|lǎohǔ|🐯|a|old
猴子|hóuzi|🐒|a|dog
车|chē|🚗|s|door
船|chuán|🚢|s|fly
飞机|fēijī|✈️|s|fly
# 7
房子|fángzi|🏠|s|house
床|chuáng|🛏️|s|house
椅子|yǐzi|🪑|s|tree
杯子|bēizi|🥤||tree
蛋|dàn|🥚||egg
面包|miànbāo|🍞||egg`.split('\n').flatMap(l=>{if(l[0]==='#'){k=+l.slice(1);return[]}const[w,py,e,r,v]=l.split('|');return[{w,py,e,a:r==='a',s:r==='s',v,k,p:w}]})})();
// Little words of the sentences, with the step where they first come (their pinyin shows while they are new).
const ZH_FUNC={'我':['wǒ',0],'上':['shàng',0],'下':['xià',0],'天':['tiān',0],'是':['shì',1],'有':['yǒu',1],'在':['zài',1],
 '很':['hěn',2],'大':['dà',2],'小':['xiǎo',2],'红':['hóng',2],'吃':['chī',3],'的':['de',3],'爱':['ài',4],'好':['hǎo',4],'看':['kàn',4]};
const zhTok=t=>{const x=ZH_WORDS.find(w=>w.w===t);if(x)return{t,py:x.py,k:x.k};const f=ZH_FUNC[t];return f?{t,py:f[0],k:f[1]}:{t,k:0}};
const ZH_SENT=`1|我 有 手|人 在 山 上|我 是 人|日 在 山 上|水 在 田 上
2|鸟 在 木 上|虫 在 花 上|云 在 山 上|林 很 大
4|我 有 鱼|牛 在 山 上|羊 很 大|马 在 山 上
3|我 有 车|我 吃 米|虫 在 门 下|我 的 手 很 小|马 在 车 下|牛 在 车 上
4|我 爱 妈妈|爸爸 有 狗|猫 在 学校|我 有 朋友|我 吃 苹果|我 的 老师 很 好
5|我 看 书|猫 在 草 上|天 上 有 云|我 有 球|花 很 红|天 上 有 星
6|熊猫 吃 草|兔 在 花 下|猴子 在 木 上|老虎 很 大|鸡 吃 米|鸭 在 水 上
7|我 的 床 很 小|船 在 水 上|飞机 在 天 上|我 吃 蛋|爸爸 吃 面包|猫 在 椅子 下`
 .split('\n').flatMap(l=>{const[,...s]=l.split('|');return s.map(x=>{const w=x.split(' ').map(zhTok);return{w,k:Math.max(...w.map(t=>t.k)),p:x.replace(/ /g,'')}})});
// pinyin above a word while it is new: at its own step and the next one (Glums: « au début, puis masqué »)
const ruby=(t,py,kw,k)=>py&&k-kw<=1?`<ruby>${esc(t)}<rt>${esc(py)}</rt></ruby>`:esc(t);
// Glums 2026-12-21: putting a Chinese sentence back in order is too hard at her level, so not offered yet.
const ZH={code:'zh-CN',steps:ZH_STEPS,words:ZH_WORDS,sp:'',han:1,no:['ordre','texte','ecrire','vocab','dictee','sons','ecoute','mots','flash','phrases'],
 word:(x,k)=>ruby(x.w,x.py,x.k,k),tok:(t,k)=>ruby(t.t,t.py,t.k,k),plain:t=>t,
 like:(a,b)=>(a.v&&a.v===b.v?3:0)+([...a.w].some(c=>b.w.includes(c))?2:0)+(a.w.length===b.w.length?1:0),
 rels:k=>k>=1?['on','under']:['on'],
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
// CON-82: pictures that both fit the word (a rose is a flower, a pine is a tree, a cap is a hat): never offered together
const TWINS=['fleur rose tulipe','arbre sapin','rat souris','auto taxi','ours nounours','main pouce poing patte','oiseau canard poule poussin pingouin cygne',
 'colis cadeau','bol riz soupe','bottes chaussure','crayon stylo','train wagon','robe kimono','fille bébé','papa pompier magicien','ail oignon',
 'cap hat','cup mug tea','pen pencil crayon','hut house school','boy baby girl princess','dad king prince knight man','queen princess','bird chick duck hen owl swan penguin','boat ship sailboat','car taxi van','van lorry',
 'rabbit hare','prawn shrimp','gnome wizard','treasure box chest gift','tunnel train','television screen','rat mouse','tree plant','plant rose leaf seed','doll toy','box gift','money coin cash','cry crying sad','nap sleeping','run running','swim swimming','skate skating','hand glove thumb','bike motorbike','nut coconut','shell seashell','bag handbag','foot feet leg','teacher farmer cook',
 '木 林','鸟 鸡 鸭','房子 学校 医院','川 水','草 禾','人 老师 朋友 妈妈 爸爸','云 雨'].map(l=>new Set(l.split(' ')));
const twin=(a,b)=>TWINS.some(t=>t.has(a.p)&&t.has(b.p));
function traps(pk,t,pool,n){const c=pool.filter(x=>x!==t&&x.e!==t.e&&!twin(x,t)).map(x=>({x,v:(pk.like?pk.like(t,x):like(t.p,x.p))+Math.random()*1.2})).sort((u,v)=>v.v-u.v);
 return shuffle(c.slice(0,n+2)).slice(0,n).map(o=>o.x)}

// Word pictures drawn in the game's style (art/lw/<code points>.webp, Glums 21 Dec): LW lists the drawn ones, written by
// the image script; an emoji with no drawing shows as itself.
const LW=new Set(["1f309", "1f30a", "1f319", "1f327", "1f32c", "1f331", "1f332", "1f333", "1f335", "1f337", "1f338", "1f339", "1f33d", "1f33e", "1f33f", "1f343", "1f344", "1f345", "1f347", "1f348", "1f34a", "1f34b", "1f34c", "1f34d", "1f34e", "1f350", "1f352", "1f353", "1f35a", "1f35e", "1f35f", "1f366", "1f36c", "1f36f", "1f372", "1f373", "1f374", "1f375", "1f37c", "1f37e", "1f37f", "1f380", "1f381", "1f382", "1f383", "1f384", "1f388", "1f389", "1f392", "1f3a4", "1f3aa", "1f3b2", "1f3b7", "1f3b8", "1f3ba", "1f3bb", "1f3be", "1f3bf", "1f3c3", "1f3c5", "1f3ca", "1f3cd", "1f3d4", "1f3dd", "1f3de", "1f3e0", "1f3e5", "1f3ea", "1f3eb", "1f3f4-200d-2620", "1f400", "1f403", "1f404", "1f407", "1f409", "1f40b", "1f40c", "1f40d", "1f410", "1f411", "1f412", "1f414", "1f418", "1f41a", "1f41b", "1f41c", "1f41d", "1f41f", "1f422", "1f424", "1f425", "1f426", "1f427", "1f428", "1f42b", "1f42c", "1f42d", "1f42e", "1f42f", "1f430", "1f431", "1f433", "1f434", "1f436", "1f437", "1f438", "1f43a", "1f43b", "1f43c", "1f43e", "1f43f", "1f441", "1f442", "1f443", "1f444", "1f44a", "1f44b", "1f44d", "1f451", "1f452", "1f453", "1f454", "1f455", "1f457", "1f458", "1f45c", "1f45f", "1f462", "1f466", "1f467", "1f468", "1f469", "1f475", "1f476", "1f478", "1f47c", "1f483", "1f485", "1f48b", "1f48d", "1f48e", "1f4a1", "1f4a7", "1f4b0", "1f4b5", "1f4ba", "1f4cc", "1f4cf", "1f4d6", "1f4e6", "1f4f1", "1f4fa", "1f50b", "1f50c", "1f50d", "1f511", "1f514", "1f525", "1f526", "1f528", "1f529", "1f52a", "1f534", "1f550", "1f577", "1f578", "1f58a", "1f58d", "1f5d1", "1f5e1", "1f5fa", "1f5fc", "1f622", "1f634", "1f64f", "1f680", "1f683", "1f686", "1f687", "1f689", "1f68c", "1f690", "1f695", "1f697", "1f69a", "1f69c", "1f6a2", "1f6a3", "1f6a9", "1f6aa", "1f6b2", "1f6bf", "1f6c1", "1f6cf", "1f6d6", "1f6de", "1f6f7", "1f7e5", "1f7e6", "1f7e9", "1f916", "1f934", "1f93a", "1f941", "1f944", "1f945", "1f94a", "1f955", "1f95a", "1f95b", "1f95c", "1f95d", "1f95e", "1f963", "1f964", "1f965", "1f966", "1f967", "1f96c", "1f980", "1f981", "1f986", "1f987", "1f988", "1f989", "1f98a", "1f98b", "1f98d", "1f98e", "1f990", "1f992", "1f993", "1f994", "1f995", "1f998", "1f999", "1f99b", "1f9a2", "1f9a8", "1f9b4", "1f9b5", "1f9b6", "1f9b7", "1f9c0", "1f9c2", "1f9c3", "1f9c4", "1f9c8", "1f9ca", "1f9cc", "1f9cd", "1f9d1-200d-1f33e", "1f9d1-200d-1f373", "1f9d1-200d-1f3eb", "1f9d1-200d-1f680", "1f9d1-200d-1f692", "1f9d1-200d-1f91d-200d-1f9d1", "1f9d4", "1f9d9", "1f9da", "1f9e2", "1f9e3", "1f9e4", "1f9e5", "1f9e6", "1f9ea", "1f9f1", "1f9f4", "1f9f5", "1f9f8", "1f9f9", "1f9fa", "1f9fc", "1fa80", "1fa81", "1fa86", "1fa88", "1fa91", "1fa93", "1fa99", "1fa9a", "1fa9c", "1fa9d", "1fa9e", "1faa2", "1faa8", "1faae", "1fab0", "1fab1", "1fab4", "1fab5", "1faba", "1fabd", "1facf", "1fad2", "1fad7", "1fad9", "1fae7", "231a", "23f0", "2600", "2601", "2615", "265f", "26bd", "26ea", "26f0", "26f5", "26f8", "26fa", "2702", "2708", "2709", "270b", "270f", "2714", "2744", "2764", "2b50"]),LW_V='2';
const lwKey=e=>[...String(e)].filter(c=>c!=='\ufe0f').map(c=>c.codePointAt(0).toString(16)).join('-');
const pe=e=>LW.has(lwKey(e))?`<img class="lwi" src="art/lw/${lwKey(e)}.webp?v=${LW_V}" alt="" draggable="false">`:e;
// The picture of « A on B »: A small over B; « A under B »: B over A small.
const scene=(top,bot)=>`<span class="lscene"><span class="t">${top}</span><span class="u">${bot}</span></span>`;
const pic=(a,rel,b)=>rel==='on'?scene(`<i class="sm">${pe(a.e)}</i>`,pe(b.e)):scene(pe(b.e),`<i class="sm">${pe(a.e)}</i>`);

const EX=[
 {id:'mot-image',icon:'🖼️',title:()=>tt('Lis le mot, trouve l\'image'),say:()=>tt('Lis le mot dans ta tête, puis touche la bonne image.')},
 {id:'image-mot',icon:'🔤',title:()=>tt('Regarde l\'image, trouve le mot'),say:()=>tt('Regarde l\'image et touche le mot qui va avec.')},
 {id:'phrase-image',icon:'🧩',title:()=>tt('Lis la phrase, trouve l\'image'),say:()=>tt('Lis toute la phrase, puis touche le bon dessin.')},
 {id:'ordre',icon:'🔀',title:()=>tt('Remets la phrase dans l\'ordre'),say:()=>tt('Touche les mots dans l\'ordre pour faire la phrase.')},
 {id:'ecrire',icon:'✏️',title:()=>tt('Écris le mot que tu entends'),say:()=>tt('Écoute le mot, puis écris-le avec les lettres.')},
 {id:'vocab',icon:'🗂️',title:()=>tt('Les catégories'),say:()=>tt('Écoute la question, puis touche le bon dessin.')},
 {id:'texte',icon:'📖',title:()=>tt('Lis un petit texte'),say:()=>tt('Lis le texte dans ta tête, puis réponds à la question.')},
 {id:'dictee',icon:'📝',title:()=>tt('Petite dictée'),say:()=>tt('Écoute bien, puis touche ce qui est bien écrit.')},
 {id:'sons',icon:'👂',title:()=>tt('Les sons et les syllabes'),say:()=>tt('Écoute le mot ou la phrase, puis réponds.')},
 {id:'ecoute',icon:'🎧',title:()=>tt('Écoute et comprends'),say:()=>tt('Écoute bien l’histoire ou la phrase, puis réponds.')},
 {id:'mots',icon:'🔎',title:()=>tt('Le sens des mots'),say:()=>tt('Lis la question, puis touche la bonne réponse.')},
 {id:'flash',icon:'⚡',title:()=>tt('Lecture éclair'),say:()=>tt('Le mot va disparaître très vite : lis-le, puis touche son image.')},
 {id:'phrases',icon:'✍️',title:()=>tt('Écrire des phrases'),say:()=>tt('Écoute ou lis, puis écris ou touche la bonne réponse.')},
 {id:'pinyin',icon:'🎵',title:()=>tt('Le pinyin et les tons'),say:()=>tt('Écoute bien, puis touche le bon pinyin.')},
 {id:'hanzi',icon:'🏮',title:()=>tt('Les caractères'),say:()=>tt('Écoute ou lis, puis touche la bonne réponse.')}];
/* ---------- 4.120 (backlog CON-56, CON-57, CON-59, CON-60, CON-61, « pour atteindre 100 % du CP ») ----------
   Five more exercises, French only, all questions with choices: one generic kind of question (q.g) so each new
   exercise is only a maker. A question: Q (shown), say (spoken, the whole question), stem (HTML above the choices),
   opts [{h: HTML, t: text}], r (the right one), fix {h, say} (the correction), key (never twice in a Test), flash (ms:
   the stem shows that long, then hides). The phonology and listening ones are oral: she hears, she does not read. */
const GQ={};
// ART-17 (Glums' photo 23/12): above a question she hears, the drawn ear and headphones of the app, never the emoji
const EAR=`<div class="lbig lsm" aria-hidden="true">${pe('👂')}</div>`;
const PHONES='<div class="lbig lsm" aria-hidden="true"><img class="lwi" src="art/ui/ico-dictee.webp" alt="" draggable="false"></div>';
const nrm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const gOpts=(right,others)=>{const o=shuffle([right,...others]);return{opts:o,r:o.indexOf(right)}};
// P0 22/12 (Glums' photo: « ca » and « ka » offered together): how a short written syllable SOUNDS, so a wrong choice
// never sounds like the right one (ca/ka, sa/ça, gé/jé, fa/pha, o/au/eau, é/er/ez, è/ai/ei, in/ain/ein, an/en, s/ss)
const sndKey=w=>String(w).toLowerCase().replace(/qu/g,'k').replace(/c(?=[eéèêiy])/g,'s').replace(/ç/g,'s').replace(/c/g,'k')
 .replace(/g(?=[eéèêiy])/g,'j').replace(/gu(?=[eéèêi])/g,'g').replace(/ph/g,'f').replace(/eau|au/g,'o').replace(/(ain|ein|aim|im|in)$/,'1')
 .replace(/(en|em|an|am)$/,'2').replace(/(er|ez)$/,'é').replace(/ai|ei|ê/g,'è').replace(/y/g,'i').replace(/ss/g,'s').replace(/h/g,'');
const sylOf=w=>String(w).replace(/\[[^\]]*\]/g,'').split('·').filter(Boolean);
// CON-82: the syllables she HEARS. The end of « ro·s[e] » has no vowel to say, so it goes with the syllable before: rose has
// one syllable, like robe; orange two, montagne two (before, rose was counted 2 and robe 1).
const sylHeard=w=>{const out=[];String(w).split('·').filter(Boolean).forEach(y=>{const v=/[aeiouyàâéèêëîïôûùœ]/i.test(y.replace(/\[[^\]]*\]/g,'').replace(/[qg]u$/,''));if(v||!out.length)out.push([y]);else out[out.length-1].push(y)});return out};
const heardTxt=p=>p.join('').replace(/[\[\]]/g,'');
// tigre, arbre, zèbre: one or two syllables, both can be defended, so their syllables are never counted
const sylUnsure=w=>/[bcdfgkptv][rl]\[e\]$/.test(w);
// SON-10: the syllables as written, silent letters kept (« zè - bre », not « zè - br »)
const sylSee=w=>String(w).replace(/[\[\]]/g,'').split('·').filter(Boolean);
const frWordsPic=()=>FR_WORDS.filter(x=>LW.has(lwKey(x.e)));
/* CON-170 (31/12, reports of ChatGPT and Claude): what is HEARD never comes from the letters any more (« lion » is one
   syllable and has no « i », « crayon » is said « crè-yon », « banane » has two « a »). Each word with a picture has its
   pronunciation here, syllable by syllable (phonetic alphabet, checked against eSpeak NG on 31/12); « how many syllables »
   and « where do you hear » read it. A word without it is never asked; tools/check-sons.mjs checks the list. */
const FR_ORAL=Object.fromEntries(`rat:ʁa riz:ʁi lit:li île:il fée:fe fil:fil mur:myʁ lama:la.ma mamie:ma.mi loup:lu roue:ʁu fourmi:fuʁ.mi foulard:fu.laʁ vélo:ve.lo olive:o.liv chat:ʃa chou:ʃu cheval:ʃə.val hache:aʃ vache:vaʃ
mouche:muʃ jus:ʒy os:ɔs souris:su.ʁi ours:uʁs nid:ni âne:an lune:lyn ananas:a.na.na nounours:nu.nuʁ navire:na.viʁ pomme:pɔm poule:pul papa:pa.pa épée:e.pe pile:pil soupe:sup loupe:lup tortue:tɔʁ.ty tomate:to.mat
moto:mo.to tarte:taʁt tulipe:ty.lip patte:pat tasse:tas pirate:pi.ʁat stylo:sti.lo bébé:be.be bulle:byl robe:ʁɔb bol:bɔl banane:ba.nan balle:bal bus:bys bouche:buʃ bottes:bɔt robot:ʁo.bo pont:pɔ̃ pompier:pɔ̃.pje bonbon:bɔ̃.bɔ̃
ballon:ba.lɔ̃ mouton:mu.tɔ̃ melon:mə.lɔ̃ savon:sa.vɔ̃ biberon:bi.bʁɔ̃ violon:vjo.lɔ̃ lion:ljɔ̃ avion:a.vjɔ̃ montre:mɔ̃tʁ koala:kɔ.a.la kimono:ki.mo.no ski:ski colis:ko.li carotte:ka.ʁɔt canard:ka.naʁ cactus:kak.tys cochon:ko.ʃɔ̃ camion:ka.mjɔ̃ sac:sak coco:ko.ko
école:e.kɔl auto:o.to chaussure:ʃo.syʁ astronaute:as.tʁo.not dé:de douche:duʃ lézard:le.zaʁ cadeau:ka.do rose:ʁɔz dinosaure:di.no.zɔʁ dent:dɑ̃ panda:pɑ̃.da manteau:mɑ̃.to tambour:tɑ̃.buʁ ruban:ʁy.bɑ̃ tente:tɑ̃t diamant:dja.mɑ̃ frite:fʁit crabe:kʁab drapeau:dʁa.po
cloche:klɔʃ brocoli:bʁo.ko.li arbre:aʁbʁ flûte:flyt gâteau:ɡa.to guitare:ɡi.taʁ bague:baɡ tigre:tiɡʁ dragon:dʁa.ɡɔ̃ kangourou:kɑ̃.ɡu.ʁu lapin:la.pɛ̃ sapin:sa.pɛ̃ main:mɛ̃ pain:pɛ̃ train:tʁɛ̃ poussin:pu.sɛ̃ pingouin:pɛ̃.ɡwɛ̃ rocher:ʁo.ʃe nez:ne danser:dɑ̃.se
chanter:ʃɑ̃.te ramer:ʁa.me fraise:fʁɛz lait:lɛ chaise:ʃɛz fête:fɛt zèbre:zɛbʁ balai:ba.lɛ maison:mɛ.zɔ̃ reine:ʁɛn baleine:ba.lɛn crêpe:kʁɛp éléphant:e.le.fɑ̃ dauphin:do.fɛ̃ fleur:flœʁ feu:fø cœur:kœʁ œuf:œf roi:ʁwa oiseau:wa.zo
poisson:pwa.sɔ̃ étoile:e.twal poire:pwaʁ miroir:mi.ʁwaʁ poing:pwɛ̃ citron:si.tʁɔ̃ glaçon:ɡla.sɔ̃ cerise:sə.ʁiz ciseaux:si.zo pouce:pus cirque:siʁk glace:ɡlas orange:o.ʁɑ̃ʒ girafe:ʒi.ʁaf ange:ɑ̃ʒ fromage:fʁo.maʒ neige:nɛʒ nager:na.ʒe araignée:a.ʁɛ.ɲe montagne:mɔ̃.taɲ
champignon:ʃɑ̃.pi.ɲɔ̃ cygne:siɲ peigne:pɛɲ lunettes:ly.nɛt chaussette:ʃo.sɛt serpent:sɛʁ.pɑ̃ sel:sɛl mer:mɛʁ échelle:e.ʃɛl poubelle:pu.bɛl trompette:tʁɔ̃.pɛt chien:ʃjɛ̃ panier:pa.nje magicien:ma.ʒi.sjɛ̃ potion:po.sjɔ̃ crayon:kʁɛ.jɔ̃ fille:fij chenille:ʃə.nij papillon:pa.pi.jɔ̃ coquille:ko.kij
grenouille:ɡʁə.nuj gorille:ɡo.ʁij citrouille:si.tʁuj soleil:so.lɛj réveil:ʁe.vɛj ail:aj écureuil:e.ky.ʁœj œil:œj fauteuil:fo.tœj abeille:a.bɛj bouteille:bu.tɛj oreille:o.ʁɛj feuille:fœj médaille:me.daj taxi:tak.si boxe:bɔks saxophone:sak.so.fɔn kiwi:ki.wi wagon:va.ɡɔ̃`.split(/\s+/).map(x=>{const[w,p]=x.split(':');return[w,p.split('.')]}));
// two ways to say it, both right: the « e » of cheval, melon, cerise, chenille may vanish (« ch'val »)
const oralUnsure=p=>/^[^aeiouyɛɔøœəɑ]?ə/.test(p[0]);
// the heard syllables of a word, null when they can be argued: another cut than the written one (li-on, vi-o-lon, bi-be-ron)
const oralOf=x=>{const p=FR_ORAL[x.p];return p&&!oralUnsure(p)&&!sylUnsure(x.w)&&p.length===sylHeard(x.w).length?p:null};
// the vowel sounds asked « where do you hear… », and the neighbours that would blur the question: « wa » (roi) is not
// « a », « è » is too close to « é » (araignée), a « y » sound is not quite « i » (papillon), a « w » not « ou » (oiseau)
const SND={a:/[aɑ](?!\u0303)/g,i:/i/g,ou:/u/g,on:/ɔ\u0303/g,u:/y/g,'é':/e/g,o:/o|ɔ(?!\u0303)/g};
const SND_BLUR={a:/w/,i:/j/,ou:/w/,'é':/ɛ/};
// the syllable where the sound is heard, -1 when it is not there, there twice, or blurred by a neighbour
const sndAt=(p,s)=>{if(SND_BLUR[s]&&SND_BLUR[s].test(p.join('')))return -1;const c=p.map(y=>(y.match(SND[s])||[]).length);return c.reduce((a,b)=>a+b,0)===1?c.indexOf(1):-1};
const boxes=(n,j)=>`<span class="gbox">${Array.from({length:n},(_,m)=>`<i${m===j?' class="on"':''}></i>`).join('')}</span>`;
const fixW=(x,extra)=>({h:`${pe(x.e)} ${esc(plainW(x.w))}${extra?' · '+extra:''}`,say:plainW(x.w)});
// SON-11 (Glums 22/12: the sound was hard to pick out of the spoken sentence): the sound alone, twice, then a word
// that has it (never the word asked), then the question on the word
const SND_ANCHOR={a:'chat',i:'lit',ou:'loup',on:'pont',u:'lune','é':'bébé',o:'vélo'};
const sndSay=(s,w)=>{const a=SND_ANCHOR[s]!==w?SND_ANCHOR[s]:{a:'rat',i:'nid',ou:'chou',on:'mouton',u:'tutu','é':'café',o:'moto'}[s];
 return['Écoute bien le son :',s,`comme dans ${a}.`,`Où l'entends-tu dans : ${w} ?`]};
const EN_GS={bb:'b',c:'k',ck:'k',dd:'d',ff:'f',ph:'f',gg:'g',dge:'j',ll:'l',mm:'m',mb:'m',kn:'n',pp:'p',ss:'s',se:'s',tt:'t',wh:'w',a_e:'ai',ea:'ee',ie:'igh',i_e:'igh',o_e:'oa',aw:'or',ir:'ur',ou:'ow',oy:'oi',ew:'oo',u_e:'oo'};
const EN_VOW=new Set('a e i o u ai ee igh oa oo uu ar or ur ow oi ear air er'.split(' '));
// sounds a child mixes up: the best wrong answers; and the pairs never offered together (too close, or said the same by many)
const EN_NEAR={p:'b t d',b:'p d g',t:'d p k',d:'t b g',k:'g t p',g:'k d b',f:'v s',v:'f b w',s:'z f sh',z:'s v',sh:'s ch',ch:'sh t j',j:'g ch d',th:'t s d',m:'n b',n:'m l',ng:'g k',l:'r w n',r:'w l',w:'r v l',h:'f k',y:'w j',
 a:'e u o',e:'i a',i:'e ee',o:'u a',u:'o a',ai:'igh ee a',ee:'ai i igh',igh:'ai oi ee',oa:'ow o oo',oo:'oa ow',uu:'oa ow',ar:'or a',or:'ar oa',ur:'ar or',ow:'oa oi',oi:'igh ow',ear:'ee ar',air:'ai ar',er:'ar or'};
const EN_NOT='th-f th-v ng-n oo-uu u-uu o-or ur-er ear-air ear-er air-er ch-j'.split(' ').flatMap(x=>{const [a,b]=x.split('-');return[a+' '+b,b+' '+a]});
/* ---------- CON-178 (31/12/2026): the sounds in English (phonics) ----------
   English schools teach reading by the sounds: hear them in a word, blend them to read it, put them in order to build it. Each
   word is cut here into its sounds, as it is written (a_e = the two letters of « cake »); « =x » when the letters make another
   sound than usual (nose: the s is said z). Checked against the CMU dictionary on 31/12; tools/check-sons-anglais.mjs keeps it
   true. Not cut here: the words with a sound that can be argued (queen, box, lemon, tower, skunk). The words are already recorded. */
const EN_SND=`m.a.p p.a.n a.n.t p.i.n d.a.d s.a.d n.a.p
d.o.g c.a.t p.i.g c.a.p s.o.ck t.i.ck s.u.n n.u.t c.u.p r.a.t r.e.d p.e.n e.gg d.u.ck r.u.n r.o.ck n.e.t m.u.g r.o.ck.e.t
h.a.t b.a.t b.e.d b.u.s b.a.g l.e.g l.o.g h.e.n h.u.t b.i.n h.i.pp.o=oa r.a.bb.i.t
b.e.ll d.o.ll k.i.ss j.u.g v.a.n w.e.b j.e.t
y.a.k ch.i.p.s ch.i.ck sh.i.p f.i.sh sh.e.ll sh.o.p b.a.th r.i.ng k.i.ng w.i.ng c.a.sh ch.e.ss
r.ai.n n.ai.l b.ee f.ee.t sh.ee.p s.ee.d l.igh.t b.oa.t g.oa.t c.oa.t s.oa.p m.oo.n b.oo=uu.k c.oo=uu.k h.oo=uu.k t.oo.th
c.ar j.ar f.or.k c.or.n c.ow c.oi.n b.ear.d ch.air l.e.tt.er h.a.mm.er l.a.dd.er b.u.tt.er f.ar.m.er sh.ar.k ch.ur.ch t.or.ch
f.r.o.g c.r.a.b d.r.u.m f.l.a.g t.e.n.t n.e.s.t m.i.l.k h.a.n.d t.r.ee s.t.ar s.n.ai.l t.r.ai.n s.w.ee.t.s s.p.oo.n c.l.o.ck p.l.a.n.t g.i.f.t sh.r.i.m.p p.l.u.g s.w.i.m s.l.e.d s.c.ar.f
h.ou.se m.ou.se c.l.ou.d p.ie t.ie l.ea.f t.ea t.oy b.oy b.ir.d sh.ir.t g.ir.l m.ou.th
p.r.aw.n wh.a_e.l ph.o_e.n s.c.r.ew c.a_e.k s.n.a_e.k k.i_e.t b.i_e.k n.o_e.s=z b.o_e.n r.o_e.s=z f.l.u_e.t s.k.a_e.t g.r.a_e.p.s s.aw p.aw
b.r.ea=e.d
b.ear=air p.ear=air w.a_e.v b.r.oo.m
kn.i_e.f c.o=oa.mb th.u.mb b.r.i.dge
f.l.y=igh c.r.y=igh`.split(/\s+/).map(t=>{let w='',end='';const S=t.split('.').map(x=>{const [g,o]=x.split('='),split=g.includes('_');w+=(split?g[0]:g)+(split?'':end);if(!split)end='';if(split)end='e';
 return{g:g.replace('_','-'),s:o||EN_GS[g]||g,odd:!!o}});return{w:w+end,S}});
const enSounds=k=>EN_SND.map(x=>({x:EN.words.find(y=>y.w===x.w),S:x.S})).filter(o=>o.x&&o.x.k<=k&&!o.x.hide&&LW.has(lwKey(o.x.e)));
const EN_ASK={first:()=>tt('Quel son entends-tu au début ?'),last:()=>tt('Quel son entends-tu à la fin ?'),mid:()=>tt('Quel son entends-tu au milieu ?'),count:()=>tt('Combien de sons entends-tu ?'),
 blend:()=>tt('Assemble les sons, puis touche le bon dessin.'),build:()=>tt('Mets les sons dans l’ordre pour faire le mot.')};
const sndTiles=(S,on)=>S.map((o,j)=>`<span class="gw${j===on?' on':''}">${esc(o.g)}</span>`).join(' ');
function enSons(k){const P=enSounds(k),out=[],seen=new Set(),tiles=[];
 P.forEach(o=>o.S.forEach(y=>{if(!y.odd&&!seen.has(y.g)){seen.add(y.g);tiles.push(y)}})); // only the sounds already taught
 // the wrong sounds: same kind (vowel or consonant), another sound, three different ones, the easily mixed up first
 // (CON-199: « rose », « nose » end with an s said z: « ss » and « se » would look right too)
 // and only letters seen at that place in a word (no word starts with « dd » or « ck »)
 const at={first:new Set(P.map(o=>o.S[0].g)),last:new Set(P.map(o=>o.S[o.S.length-1].g)),mid:new Set(P.filter(o=>o.S.length>2).flatMap(o=>o.S.slice(1,-1).map(y=>y.g)))};
 const wrong=(y,S,t)=>{const near=(EN_NEAR[y.s]||'').split(' '),tr=S.length>1&&/^[td]$/.test(S[0].s)&&S[1].s==='r',used=new Set([y.s]),r=[];
  tiles.filter(z=>z.g!==y.g&&at[t].has(z.g)&&EN_VOW.has(z.s)===EN_VOW.has(y.s)&&!EN_NOT.includes(y.s+' '+z.s)&&!(y.odd&&y.g==='s'&&/^(ss|se)$/.test(z.g))&&!(tr&&/^(ch|j)$/.test(z.s))).map(z=>({z,v:(near.includes(z.s)?1:0)+Math.random()*1.3})).sort((a,b)=>b.v-a.v)
   .forEach(({z})=>{if(r.length<3&&!used.has(z.s)){used.add(z.s);r.push(z.g)}});return r};
 P.forEach(({x,S})=>{const n=S.length,ear=`<div class="lbig lsm">${pe(x.e)}</div>`,base={fresh:x.k===k,say:[x.w]},fix=on=>({h:`${pe(x.e)} ${sndTiles(S,on)}`,say:x.w}),Q=[];
  const where=(t,j)=>{const w=wrong(S[j],S,t);if(w.length<3)return;const {opts,r}=gOpts(S[j].g,w);Q.push({...base,key:t+':'+x.p,Q:EN_ASK[t](),ask:EN_ASK[t](),stem:ear,opts:opts.map(v=>({h:`<b class="gnum">${esc(v)}</b>`,t:v})),r,fix:fix(j)})};
  if(k<10||x.k>=5)where('first',0);
  if(!(S[n-1].odd&&EN_VOW.has(S[n-1].s)))where('last',n-1);
  if(n===3&&EN_VOW.has(S[1].s)&&!/^(bath|book|cook|hook)$/.test(x.w))where('mid',1);
  if(n>=2&&(k<10||n>=3)){const {opts,r}=gOpts(String(n),shuffle([n-1,n+1,n+2,n-2].filter(v=>v>0)).slice(0,3).map(String));Q.push({...base,key:'count:'+x.p,Q:EN_ASK.count(),ask:EN_ASK.count(),stem:ear,opts:opts.map(v=>({h:`<b class="gnum">${v}</b>`,t:v})),r,fix:{h:`${pe(x.e)} ${sndTiles(S)} : ${n}`,say:x.w}})}
  if(n>=3){const {opts,r}=gOpts(x,traps(EN,x,P.map(o=>o.x),3));if(opts.length===4)Q.push({...base,key:'blend:'+x.p,Q:EN_ASK.blend(),ask:EN_ASK.blend(),say:'',stem:`<div class="lsnds">${sndTiles(S)}</div>`,opts:opts.map(o=>({h:pe(o.e),t:o.e,pic:1})),r,fix:fix()});
   let o;do{o=shuffle(S.slice())}while(o.map(y=>y.g).join()===S.map(y=>y.g).join());
   Q.push({...base,key:'build:'+x.p,Q:EN_ASK.build(),ask:EN_ASK.build(),stem:ear,tiles:1,again:0,w:S.map(y=>({t:y.g})),o:o.map(y=>({x:{t:y.g}})),opts:[],r:-1,fix:fix()})}
  out.push(...shuffle(Q).slice(0,P.length<20?4:2))});
 return shuffle(out)}
GQ.sons={first:()=>true,make(pk,k){if(pk===EN)return enSons(k==null?lastOf(pk):k);const out=[],W=frWordsPic();
 // how many syllables (1 to 4)
 W.filter(oralOf).forEach(x=>{const S=sylHeard(x.w),n=S.length;if(n<1||n>4)return;const {opts,r}=gOpts(String(n),['1','2','3','4'].filter(v=>v!==String(n)).slice(0,3));
  out.push({key:'syl:'+x.p,Q:'Combien de syllabes entends-tu ?',say:`Combien de syllabes entends-tu dans : ${x.p} ?`,stem:`<div class="lbig lsm">${pe(x.e)}</div>`,
   opts:opts.map(v=>({h:`<b class="gnum">${v}</b>`,t:v})),r,show:{w:x.p,S:S.map(heardTxt),syl:'count'},fix:{h:`${pe(x.e)} ${S.map(y=>esc(heardTxt(y))).join(' - ')} : ${n}`,say:plainW(x.w)}})});
 // in which syllable is the sound (2 to 4 syllables, the sound in one syllable only)
 W.filter(oralOf).forEach(x=>{const S=sylHeard(x.w);if(S.length<2||S.length>4)return;Object.keys(SND).forEach(s=>{const j=sndAt(oralOf(x),s);if(j<0)return;
  out.push({key:'pos:'+x.p+'|'+s,Q:`Où entends-tu le son « ${s} » ? Touche la bonne case.`,say:sndSay(s,x.p),stem:`<div class="lbig lsm">${pe(x.e)}</div><button class="btn lsnd" data-lsay="${s}" aria-label="${esc(tt('Réécouter le son'))}">🔈 ${esc(s)}</button>`,
   opts:S.map((_,m)=>({h:boxes(S.length,m),t:String(m+1)})),r:j,show:{w:x.p,s,j,S:S.map(heardTxt)},fix:{h:`${pe(x.e)} ${S.map((y,m)=>m===j?`<b>${esc(heardTxt(y))}</b>`:esc(heardTxt(y))).join(' - ')}`,say:plainW(x.w)}})})});
 // how many words in a sentence she hears (no apostrophe: « c'est » would be one word or two)
 pk.sentences().filter(x=>!/['’]/.test(x.p)).forEach(x=>{const n=x.p.replace(/[.!?,]/g,'').trim().split(/\s+/).length;if(n<3||n>8)return;
  const {opts,r}=gOpts(String(n),[n-1,n+1,n+2].map(String));
  out.push({key:'mots:'+x.p,Q:'Écoute la phrase. Combien de mots a-t-elle ?',say:`Combien de mots dans cette phrase : ${x.p}`,stem:EAR,
   opts:opts.map(v=>({h:`<b class="gnum">${v}</b>`,t:v})),r,fix:{h:x.p.replace(/[.!?]/g,'').trim().split(/\s+/).map(w=>`<span class="gw">${esc(w)}</span>`).join(' ')+` : ${n}`,say:x.p}})});
 // CON-169: the listening grows with the year too. From the middle of the CP: 3 syllables or more, sentences of 5 words or more;
 // from step 20: mostly where a sound is in a word of 3 syllables or more, sentences of 6 words or more
 const hard=q=>{const c=q.key.slice(0,3),n=q.opts.length;return c==='mot'?+q.opts[q.r].t>=(k>=20?6:5):c==='syl'?+q.opts[q.r].t>=3:k<20||n>=3};
 return shuffle(k===0?out.filter(q=>!q.key.startsWith('pos:')):k>=12?out.filter(hard):out)},sayAll:pk=>pk===EN?[]:['Combien de syllabes entends-tu ?','Écoute la phrase. Combien de mots a-t-elle ?']};
// lecture flash: the word shows a short time, then hides; she finds its picture (shorter as the steps go)
GQ.flash={first:(pk,k)=>wordsAt(pk,k).length>=4,make(pk,k){const pool=wordsAt(pk,k),ms=Math.max(700,1500-k*25);
 return shuffle(pool.filter(x=>LW.has(lwKey(x.e)))).map(x=>{const {opts,r}=gOpts(x,traps(pk,x,pool,3));
  return{key:'w:'+x.p,Q:tt('Regarde bien le mot, il va disparaître !'),say:'',stem:`<div class="lword lflash">${pk.word(x,k)}</div>`,flash:ms,fresh:x.k===k,
   opts:opts.map(o=>({h:pe(o.e),t:o.e,pic:1})),r,fix:pk===FR?fixW(x):{h:`${pe(x.e)} ${esc(x.w)}`,say:x.w}}})}};
// listening: she hears a sentence (an animal on or under a thing) or a whole little text, then answers
/* ---------- CON-67 (Glums 22/12, oral without a microphone, in « Écoute et comprends ») ----------
   After a story she heard: the right summary, or its steps put back in order (labels); an instruction in several
   steps (touch the pictures in the right order); the right words for who she speaks to (a friend, the teacher). */
const EC_STORY={
 'La cabane de Tom et Lili':['Deux enfants construisent une cabane, la pluie les mouille, puis Papi les aide à faire un toit.','Deux enfants construisent un bateau en bois et partent tout seuls sur la mer.','Papi construit une maison pour les oiseaux, puis il la peint en rouge.','Tom et Lili jouent sous la pluie toute la journée et rentrent malades.',
  'Les enfants construisent la cabane.','La pluie mouille les enfants.','Papi aide à poser un toit.','Tom et Lili jouent dans la cabane.'],
 'Pirouette a disparu':['Zoé cherche son chat partout et le trouve dans le panier à linge, avec ses chatons.','Zoé perd son chien dans le jardin et le retrouve chez le voisin Paul.','Le chat de Zoé part dans la forêt et ne revient jamais à la maison.','Zoé va au magasin avec Paul et achète trois petits chatons.',
  'Zoé ne trouve plus son chat.','Elle demande au voisin.','Elle entend un miaou.','Elle trouve le chat et ses chatons.'],
 'Le dragon enrhumé':['Un dragon enrhumé crache du feu, et une petite fille le soigne avec du lait chaud et du miel.','Un dragon affamé mange tous les animaux de la forêt, puis il s\'endort.','Une petite fille a peur du dragon et elle se cache chez le roi.','Un dragon boit du lait avec du miel et devient tout petit.',
  'Le dragon a le rhume.','Il crache du feu quand il éternue.','Une fille lui apporte du lait chaud.','Le dragon est guéri et il remercie la fille.'],
 'Le pique-nique':['La famille pique-nique dans la forêt, et un écureuil vient prendre une fraise.','La famille va à la mer et fait un grand château de sable.','Lola perd le panier dans la forêt et pleure sous un chêne.','Un écureuil invite Lola à manger des fraises dans son arbre.',
  'La famille va dans la forêt.','Lola étale la nappe.','Un écureuil descend de l\'arbre.','Il prend une fraise et remonte.'],
 'Le taxi de Papi':['Un tigre monte dans le taxi de Papi et joue du saxophone pendant le trajet.','Papi conduit un bus plein d\'enfants qui chantent jusqu\'au cirque.','Un tigre vole le taxi de Papi et part au cirque tout seul.','Papi joue du saxophone au cirque devant un tigre qui danse.',
  'Un tigre monte dans le taxi.','Il demande d\'aller au cirque.','Il joue du saxophone.','Papi adore la musique.'],
 'La potion de la sorcière':['Une sorcière prépare une potion, la boit, et elle se change en lapin.','Une sorcière fait une soupe de carottes pour ses amis les crapauds.','Un lapin prépare une potion magique et se change en sorcière.','La sorcière change un crapaud en prince avec une plume.',
  'La sorcière met une patte de crapaud.','Elle ajoute une plume et une carotte.','La potion fait des bulles.','La sorcière devient un lapin.'],
 'La chenille':['Une chenille mange une feuille, dort dans un cocon, puis devient un papillon.','Une chenille mange toute la citrouille de Mamie dans le jardin.','Un papillon s\'endort dans un cocon et devient une chenille.','Mamie plante une citrouille, puis elle attrape un papillon.',
  'La chenille mange une feuille.','Elle dort dans un cocon.','Elle sort du cocon.','C\'est un papillon !'],
 'La médaille de Nina':['Nina court très vite à la course de l\'école et gagne une médaille.','Nina perd sa bouteille d\'eau pendant la course et elle pleure.','Papa fait la course avec une abeille et il gagne une médaille.','Nina arrive la dernière à la course, et elle est très triste.',
  'C\'est le jour de la course.','Nina court vite.','Elle arrive la première.','Elle gagne une médaille.']};
const EC_TALK=[
 ['Tu veux sortir de la classe. Que dis-tu à la maîtresse ?','Madame, est-ce que je peux sortir, s\'il vous plaît ?','Hé, je sors !','Salut, je peux sortir ?','Au revoir, je m\'en vais !'],
 ['Tu dis bonjour au directeur de l\'école. Que dis-tu ?','Bonjour, monsieur le directeur.','Salut, ça va ?','Coucou !','Bonne nuit, monsieur !'],
 ['Ton copain te prête son vélo. Que lui dis-tu ?','Merci, c\'est sympa !','Je vous remercie infiniment, monsieur.','Donne !','De rien !'],
 ['Tu demandes de l\'eau à la dame de la cantine. Que dis-tu ?','S\'il vous plaît, madame, je peux avoir de l\'eau ?','De l\'eau !','Hé, donne-moi de l\'eau !','Merci, au revoir !'],
 ['Tu bouscules un monsieur dans la rue. Que dis-tu ?','Pardon, monsieur.','Pousse-toi !','Coucou !','Merci, monsieur !'],
 ['Tu veux jouer avec ta copine. Que lui dis-tu ?','Tu viens jouer avec moi ?','Madame, voulez-vous jouer avec moi ?','Viens ici tout de suite !','Pardon, c\'est ma faute.'],
 ['Tu as cassé le crayon de ton voisin. Que lui dis-tu ?','Pardon, je l\'ai cassé sans faire exprès.','C\'est pas moi !','Bof, c\'est rien.','Merci, c\'est gentil !'],
 ['Le soir, tu quittes la maîtresse. Que dis-tu ?','Au revoir, madame, à demain !','Salut, à plus !','Bye bye !','Bonjour, madame !']];
// the instructions in several steps: always the same ones (a recorded clip each), made from the first picture words
const ecOrders=pk=>{const A=frWordsPic().filter(x=>x.g&&x.k<=12).slice().sort((a,b)=>a.p.localeCompare(b.p)),W=A.filter((_,j)=>j%Math.max(1,Math.floor(A.length/12))===0).slice(0,12),n=W.length,out=[];if(n<6)return out;
 for(let j=0;j<16;j++){const a=W[j%n],b=W[(j*5+3)%n],c=W[(j*7+1)%n],three=j>=8&&c!==a&&c!==b;if(a===b)continue;const L=three?[a,b,c]:[a,b];
  const say=three?`Touche ${frDet(a)}${a.p}, puis ${frDet(b)}${b.p}, et enfin ${frDet(c)}${c.p}.`:`Touche d'abord ${frDet(a)}${a.p}, puis ${frDet(b)}${b.p}.`;
  const others=W.filter(x=>!L.includes(x)).slice(j%4,j%4+(three?2:3));out.push({L,say,o:[...L,...others]})}return out};
const ecTile=t=>({x:{t,h:`<span class="lstp">${esc(t)}</span>`}});
// the story as it is told: a text cut short for reading (CON-164) keeps its full story here
const ecStory=t=>t.story||[plainW(t.title)+'.',...t.s.map(x=>x.p)].join(' ');
// CON-178: the English one: a sentence and its picture, then the little texts, heard sentence by sentence before the question
function enEcoute(K){const out=[],L=lastOf(EN),q1=tt('Écoute bien, puis touche le bon dessin.');
 build(EN,'phrase-image',Math.min(L,Math.max(K,8)),true).forEach(q=>{if(!q.s)return;const s=sayOf(EN,q.s),r=q.opts.findIndex(o=>o.ok);if(r<0)return;
  out.push({key:'p:'+q.src.join('|'),Q:q1,ask:q1,say:[s],stem:EAR,opts:q.opts.map(o=>({h:o.h,t:'',pic:1})),r,fix:{h:esc(s),say:s},sc:1,fresh:!!q.fresh})});
 EN.texts.filter(t=>t.k<=Math.max(K,13)).forEach(t=>t.qs.forEach((Q,qi)=>{if(Q.find)return;const {opts,r}=gOpts(Q.a[0],Q.a.slice(1));
  out.push({key:'x:'+t.p+'|'+qi,Q:Q.q,say:[...t.s.map(x=>x.p),Q.q],stem:`${PHONES}<p class="note">${esc(t.title)}</p>`,opts:opts.map(a=>Q.pic?{h:pe(wordOf(a).e),t:a,pic:1}:{h:esc(a),t:a}),r,fix:{h:esc(Q.a[0]),say:Q.fix>=0?t.s[Q.fix].p:Q.a[0]},fresh:t.k===K})}));
 return shuffle(out)}
GQ.ecoute={first:()=>true,make(pk,k){if(pk===EN)return enEcoute(k==null?lastOf(pk):k);const out=[],L=lastOf(pk),K=k==null?L:k;
 build(pk,'phrase-image',L,true).forEach(q=>{const s=sayOf(pk,q.s),r=q.opts.findIndex(o=>o.ok);
  out.push({key:'p:'+q.src.join('|'),Q:'Écoute bien, puis touche le bon dessin.',say:s,stem:EAR,opts:q.opts.map(o=>({h:o.h,t:'',pic:1})),r,fix:{h:esc(s),say:s},sc:1})});
 (pk.texts||[]).forEach(t=>{const story=ecStory(t);t.qs.forEach((Q,qi)=>{if(Q.find||/^À quoi sert ce texte/.test(Q.q))return;const {opts,r}=gOpts(Q.a[0],Q.a.slice(1)); // CON-76: « ?? » questions touch a sentence of a text on the screen; here there is none
  out.push({key:'x:'+t.p+'|'+qi,Q:Q.q,say:story+' '+Q.q,stem:`${PHONES}<p class="note">${esc(plainW(t.title))}</p>`,
   opts:opts.map(a=>Q.pic?{h:pe(wordOf(a).e),t:plainW(a),pic:1}:{h:esc(plainW(a)),t:plainW(a)}),r,fix:{h:esc(plainW(Q.a[0])),say:Q.fix>=0?t.s[Q.fix].p:plainW(Q.a[0])}})})});
 // CON-67: the summary and the order of a story (from step 20: the choices are read), instructions in steps, the right words
 (pk.texts||[]).forEach(t=>{const E=EC_STORY[t.p];if(!E||K<20)return;const story=ecStory(t),stem=`${PHONES}<p class="note">${esc(plainW(t.title))}</p>`;
  const {opts,r}=gOpts(E[0],E.slice(1,4));out.push({key:'rs:'+t.p,Q:'Quel est le bon résumé de l’histoire ?',say:story,stem,opts:opts.map(a=>({h:esc(a),t:a})),r,fix:{h:esc(E[0]),say:E[0]}});
  const st=E.slice(4);out.push({key:'ro:'+t.p,Q:'Remets l’histoire dans l’ordre.',say:story,stem,tiles:1,again:0,w:st.map(x=>({t:x})),o:shuffle(st.map(ecTile)),opts:[],r:-1,fix:{h:st.map(esc).join('<br>'),say:st.join(' ')}})});
 ecOrders(pk).forEach((x,j)=>out.push({key:'co:'+j,Q:'Écoute la consigne : touche les dessins dans le bon ordre.',say:x.say,stem:EAR,tiles:1,again:0,
  w:x.L.map(y=>({t:y.p})),o:shuffle(x.o.map(y=>({x:{t:y.p,h:pe(y.e)}}))),opts:[],r:-1,fix:{h:x.L.map(y=>pe(y.e)+' '+esc(y.p)).join(' → '),say:x.say}}));
 if(K>=20)EC_TALK.forEach(([q,...a],j)=>{const {opts,r}=gOpts(a[0],a.slice(1));out.push({key:'ta:'+j,Q:q,say:q,stem:EAR,opts:opts.map(x=>({h:esc(x),t:x})),r,fix:{h:esc(a[0]),say:a[0]}})});
 // CON-169 (French): from the middle of the year, no more single sentence to match with a picture nor two-step instruction
 if(pk===FR&&K>=12){const h=out.filter(q=>!q.key.startsWith('p:')&&!(q.key.startsWith('co:')&&q.w.length<3));if(h.length>=10)return shuffle(h)}
 return shuffle(K<EARLY?out.filter(q=>!q.key.startsWith('x:')||K>0&&q.opts.every(o=>o.pic)):out)},sayAll:pk=>pk===EN?[]:['Écoute bien, puis touche le bon dessin.',...(pk.texts||[]).map(t=>ecStory(t)),
 ...(pk.texts||[]).flatMap(t=>[...t.qs.filter(Q=>!Q.find&&!Q.pic).flatMap(Q=>Q.a.map(plainW)),...(EC_STORY[t.p]||[]).slice(0,4)]),...EC_TALK.flatMap(x=>x.slice(1))]};
// dictation: a syllable, a word with a silent letter (picture + voice), a short sentence; she picks the right spelling
const SILENT={t:['d','s','x'],d:['t','s'],s:['t','x'],x:['s','t'],p:['t','s'],z:['s','t'],c:['t','s'],g:['d','t']};
// « Laquelle est bien écrite ? » : plausible misspellings of the words of the sentences, one table for the whole CP. Each one
// is wrong in every sentence of the list (a real word is there only when it cannot fit). Names of people have none.
const DP_MISS=Object.fromEntries(("est:et es|la:là|là:la lat|a:à as|sur:surt sure|dans:dan dent|un:in ein|une:unne hune|lit:li litt|il:ils|avec:avek avaic|sous:sou sout|vélo:vélau vélot|"
 +"elle:ele elles|de:dé deu|chat:cha chats|y:i|rue:ru rues|l'arbre:larbre l'arbe|les:lé lait|joue:jou jout|mur:murt mure|loup:lou lout|va:vat vas|son:sont|"
 +"amie:amit ammie|ami:amie amit|à:a|fée:fé fait|vu:vut vue|chez:ché cher|pas:pat|tapis:tapi tapit|rat:ra ratt|pont:pon pond|lac:lak laq|"
 +"gâteau:gâto gâtau|fleur:flor fleure|l'eau:l'au leau|l'allée:l'allé lallée|c'est:s'est cé|roux:rou rout|souris:souri sourit|en:an ent|"
 +"cheminée:cheminé chemminé|roule:roul roulent|répare:répar réparre|mots:mos mo|tortue:tortu tortut|tomate:tomat tomatte|robot:robo robeau|"
 +"chaton:chatton chatom|joli:joly jolit|rit:ri rie|l'île:lîle l'ille|cheval:cheuval chevale|poule:poul poulle|bébé:béber bébét|pompier:pompié ponpier|"
 +"monte:mont montte|cour:cours courre|l'auto:l'oto lauto|dé:der dès|rose:roze rosse|dort:dor dorre|lapin:lapain lapein|train:trin trein|du:dut due|"
 +"pingouin:pinguouin pingoin|chaise:chèse chaize|citron:sitron cintron|table:tabl tabble|mange:manje menge|l'échelle:léchelle l'échèle|ciel:siel cièle|"
 +"fila:filat phila|lilas:lila lilat|foulard:foular foulare|des:dé dès|loups:lous louts|hurlent:hurle hurlen|fort:for forre|chasse:chase chass|"
 +"mousse:mouse mouce|allumé:allumer alumé|journal:journale jourrnal|vis:viss visse|partie:parti partit|n'a:na n'as|ajouté:ajouter ajoutet|"
 +"vite:vitte vitt|taché:tacher tachet|pull:pul pulle|préféré:préférer préfèré|apporté:aporté apporter|venu:venut venue|l'amie:lamie l'amit|"
 +"tomates:tomate tomattes|poussent:pousse pouse|pot:peau pau|n'est:nez n'et|pyjama:pijama pyjamat|séché:sécher sèché|fil:file fill|lama:lamat lamma|"
 +"fourmi:fourmie fourmit|roue:rou rout|lave:lav lavve|sourit:souri sourie|l'ours:lours l'our|lune:lunne lun|luit:lui luie|nounours:nounour nounourse|"
 +"l'âne:lâne l'ane|pomme:pome ponme|soupe:soup souppe|nappe:nape napp|tarte:tart tartte|pirate:pirat piratte|moto:motot moteau|balle:bale bal|"
 +"bus:buss busse|jolie:joli jolit|robe:rob robbe|mouton:mouthon moutton|ballon:balon ballont|bonbon:bombon bonbont|canard:canar canare|"
 +"cochon:cauchon cochont|camion:kamion camiont|koala:coala koalat|chaussure:chossure chaussur|lézard:lézar lésard|cadeau:cado cadau|"
 +"dinosaure:dinosore dinosaur|douche:douch dousche|panda:pandat penda|ruban:rubant ruben|maman:mamen mamant|tente:tent tentte|mal:male mall|"
 +"dent:dant den|tambour:tanbour tambourt|crabe:crab krabe|sable:sabl sabble|frite:frit fritte|cloche:cloch klauche|drapeau:drapo drapau|bol:bole boll|"
 +"dragon:dragont dragom|kangourou:kangouroux cangourou|guitare:gitare guitar|bague:bage bag|tigre:tigr tygre|sapin:sapain sapein|poussin:poussain pousin|"
 +"ma:mat m'a|main:min mein|pain:pein paint|danser:dansé danssé|rocher:roché rochet|adore:ador adorre|chanter:chanté chantet|ramer:ramé rammer|"
 +"reine:rène raine|maison:maizon mèson|fraise:fraize frèse|fait:fai fé|crêpe:crèpe craipe|zèbre:zaibre zébre|forêt:forè foraît|"
 +"l'éléphant:l'éléfant léléphant|dauphin:dofin daufin|saute:sote saut|pondu:pondut pondue|œuf:euf œufe|feu:feut feux|roi:roit rois|oiseaux:oiseau oisaux|"
 +"chantent:chante chanttent|poisson:poison poissont|enfants:enfant anfants|jouent:joue joues|loin:loint louin|coin:coint couin|poing:poin poingt|"
 +"fermé:fermer fairmé|cerise:serise ceriz|glace:glasse glase|au:o eau|girafe:jirafe giraphe|orange:oranje aurange|l'ange:lange l'anje|pigeon:pijon pigon|"
 +"toit:toi toie|nage:naje nagge|l'araignée:l'araigné laraignée|cygne:cigne cygn|champignon:chanpignon champinion|baleine:balène balaine|mer:mère maire|"
 +"serpent:serpan cerpent|chaussette:chossette chaussète|contre:contr kontre|chien:chein chient|niche:nich niches|magicien:majicien magicient|"
 +"potion:possion potiont|l'avion:lavion l'aviont|papillon:papiyon papilon|grenouille:grenouye grenouile|fille:fiye filie|crayon:créyon craion|"
 +"gorille:goriye gorile|soleil:soleille solèy|brille:briye brile|l'écureuil:l'écureil lécureuil|réveil:réveille révèy|fauteuil:foteuil fauteil|"
 +"l'abeille:l'abeil labeille|feuille:feuil feuye|tombe:tonbe tomb|médaille:médail médaye|grandes:grande grendes|oreilles:oreille aureilles|"
 +"lundi:lundit l'undi|l'école:lécole l'écolle|taxi:taxie taksi|wagon:vagon wagont|derrière:derière dérrière|saxophone:saxofone saxophonne|"
 +"kiwi:kiwie quiwi|papa:papat pappa|tonton:tontom")
 .split('|').map(e=>{const [w,m]=e.split(':');return[w,m.split(' ')]}));
// the sentence with one word misspelled, up to 3 of them, on different words as far as possible
const dpWrong=p=>{const T=p.split(' '),L=[],low=t=>t.toLowerCase().replace(/[.!?,;:]+$/,'');
 T.forEach((t,j)=>{const w=low(t),tail=t.slice(w.length),nx=low(T[j+1]||'');
  let m=DP_MISS[w]||[];if(!j&&/^(la|a|là)$/.test(w))m=[];
  if(w==='est'&&/^(une?|les?|la|son)$/.test(nx))m=m.filter(y=>y!=='et'); // « Lola et une amie » is well written
  shuffle(m).forEach((y,n)=>L.push({n,s:T.map((x,i)=>i===j?(j||x[0]===w[0]?y:y[0].toUpperCase()+y.slice(1))+tail:x).join(' ')}))});
 return[...new Set(shuffle(L).sort((a,b)=>a.n-b.n).map(x=>x.s))].filter(x=>x!==p).slice(0,3)};
GQ.dictee={first:(pk,k)=>wordsAt(pk,k).length>=6,make(pk,k){const out=[],W=wordsAt(pk,k),K=FR_KNOWN[Math.min(k,FR_KNOWN.length-1)];
 // syllables of the words she can read: consonant(s) + vowel, heard alone
 const syls=[...new Set(W.flatMap(x=>sylOf(x.w)).filter(s=>{if(!/^[a-zéèê]{2,3}$/.test(s))return false;const g=graphemes(s);return g.length===2&&g.join('')===s&&!VOW.includes(g[0][0])&&['a','i','o','u','é','è','ou','on','an','oi'].includes(g[1])&&g.every(x=>K.has(x))}))];
 syls.forEach(s=>{const L=[...s],v=[...new Set([L.slice().reverse().join(''),L.map((c,j)=>j===0?[...(LOOK[c]||'')].find(d=>!VOW.includes(d))||c:c).join(''),
   L.map((c,j)=>j===L.length-1?({a:'o',o:'a',i:'u',u:'i',é:'è',è:'é',e:'a'}[c]||c):c).join('')])].filter(x=>x!==s&&!/(.)\1/.test(x)&&sndKey(x)!==sndKey(s)).slice(0,3);if(v.length<3)return;
  const {opts,r}=gOpts(s,v);out.push({key:'ds:'+s,Q:'Écoute la syllabe. Comment s’écrit-elle ?',say:s,stem:EAR,opts:opts.map(o=>({h:`<b class="gsyl">${esc(o)}</b>`,t:o})),r,fix:{h:`<b class="gsyl">${esc(s)}</b>`,say:s},fresh:1})});
 // a word with a silent letter at the end (not a mute e): the picture tells which word it is
 W.filter(x=>/\[([a-z]+)\]$/.test(x.w)&&!/\[e\]$/.test(x.w)&&LW.has(lwKey(x.e))).forEach(x=>{const m=x.w.match(/\[([a-z]+)\]$/)[1],base=plainW(x.w).slice(0,-m.length),last=m[m.length-1];
  const v=[...new Set([base+m.slice(0,-1),...(SILENT[last]||['t','s']).map(c=>base+m.slice(0,-1)+c)])].filter(y=>y!==x.p).slice(0,3);if(v.length<3)return;
  const {opts,r}=gOpts(x.p,v);out.push({key:'dw:'+x.p,Q:'Comment s’écrit ce mot ? Attention à la lettre muette !',say:x.p,stem:`<div class="lbig lsm">${pe(x.e)}</div>`,opts:opts.map(o=>({h:`<b class="gsyl">${esc(o)}</b>`,t:o})),r,fix:fixW(x,'la lettre '+m+' ne s’entend pas'),fresh:x.k===k})});
 // a short sentence among four: every wrong one sounds the same and has ONE word misspelled (DP_MISS), on different words first
 pk.sentences().filter(x=>x.k<=k&&x.w.length>=3&&x.w.length<=7).forEach(x=>{const v=dpWrong(x.p);if(v.length<3)return;
  const {opts,r}=gOpts(x.p,v);
  out.push({key:'dp:'+x.p,Q:'Écoute la phrase. Laquelle est bien écrite ?',say:x.p,stem:EAR,opts:opts.map(o=>({h:esc(o),t:o})),r,fix:{h:esc(x.p),say:x.p},fresh:x.k===k})});
 return shuffle(out)},sayAll:()=>['Écoute la syllabe. Comment s’écrit-elle ?','Comment s’écrit ce mot ? Attention à la lettre muette !','Écoute la phrase. Laquelle est bien écrite ?']};
/* ---------- CON-65 (Glums 22/12, « écrire » for 100 % of the CP): Écrire des phrases, French only ----------
   She writes rather than picks: a heard sentence built with word labels (with two traps: a sound-alike word, a word
   without its silent letter), and if she gets it wrong she may correct it herself once; where the spaces go; a new
   word written like one she knows (lapin, sapin); a list continued on a model (un lit, des lits); a sentence turned
   to the plural (Le chat mange. Les chats mangent.). */
// words of the list that are actions: « un ramer, des ramers » is not French (CON-82)
const PL_NOT=new Set(['danser','chanter','ramer','nager']);
const PH_SAME={et:'est',est:'et',a:'à','à':'a',son:'sont',sont:'son',on:'ont',ont:'on',ou:'où','où':'ou',ces:'ses',ses:'ces',la:'là',ce:'se',se:'ce'};
const phWords=x=>x.w.map(t=>plainW(t.t).replace(/[.!?,;:«»]/g,'')).filter(Boolean);
const phPlural=w=>/(s|x|z|au|eu|al|ou)$/.test(w)?null:w+'s';
// a word spelled another way that sounds the same (ain for in, eau for o, ss for s…): the traps of « like a word you know »
const phLike=w=>{const out=new Set(),sub=(a,b)=>{const i=w.lastIndexOf(a);if(i>0)out.add(w.slice(0,i)+b+w.slice(i+a.length))};
 sub('in','ain');sub('in','ein');sub('ain','in');sub('an','en');sub('en','an');sub('eau','o');sub('au','o');sub('o','au');sub('ss','s');sub('s','ss');
 sub('qu','k');sub('c','k');sub('ph','f');sub('f','ph');sub('é','er');sub('er','é');sub('ille','iye');
 if(/[td]$/.test(w))out.add(w.slice(0,-1));else if(/[aiou]$/.test(w))out.add(w+'t');out.add(w+'e');out.delete(w);
 return[...out].filter(y=>!/[aeiouéè]{3}/.test(y)&&!/[ae]ein|[ae]ain/.test(y))};
const PH_ANI=[['chat','m'],['chien','m'],['lapin','m'],['loup','m'],['rat','m'],['mouton','m'],['canard','m'],['cochon','m'],['poisson','m'],['lion','m'],
 ['vache','f'],['poule','f'],['chèvre','f'],['tortue','f'],['girafe','f'],['grenouille','f']];
const PH_VERB=['mange','joue','saute','nage','danse','chante','grimpe','galope'].map(v=>[v,v+'nt']);
GQ.phrases={first:(pk,k)=>pk===FR&&k>=4,make(pk,k){const out=[];if(pk!==FR)return out;
 const S=frSentences().filter(x=>x.k<=k&&phWords(x).length>=3&&phWords(x).length<=7),known=FR_KNOWN[Math.min(k,FR_KNOWN.length-1)];
 S.forEach(x=>{const ws=phWords(x),say=sayOf(pk,x.w),fresh=x.k===k;
  // 1. the dictation with word labels: the words of the sentence and two traps
  const traps=[];ws.forEach(w=>{const s=PH_SAME[w.toLowerCase()];if(s&&!ws.includes(s))traps.push(s)});
  x.w.forEach(t=>{const m=String(t.t).replace(/[.!?,;:]/g,'').match(/\[([a-z]+)\]$/);if(m&&m[1]!=='e'){const p=plainW(t.t).replace(/[.!?,;:]/g,'');traps.push(p.slice(0,-m[1].length))}});
  const tr=[...new Set(shuffle(traps))].filter(t=>t&&!ws.includes(t)).slice(0,2);
  if(tr.length)out.push({key:'dt:'+x.p,Q:'Écoute la phrase, puis écris-la avec les étiquettes.',say,stem:EAR,
   tiles:1,again:0,dot:1,w:ws.map(t=>({t})),o:shuffle([...ws,...tr,'.'].map(t=>({x:{t}}))),opts:[],r:-1,fix:{h:esc(ws.join(' ')+'.'),say},fresh});
  // 2. where the spaces go (read, and heard)
  if(ws.length>=3){const glued=ws.join(''),v=new Set(),j=1+Math.floor(Math.random()*(ws.length-1));
   v.add([...ws.slice(0,j-1),ws[j-1]+ws[j],...ws.slice(j+1)].join(' '));
   const long=ws.findIndex(w=>w.length>=4);if(long>=0){const w=ws[long],c=2;v.add([...ws.slice(0,long),w.slice(0,c),w.slice(c),...ws.slice(long+1)].join(' '))}
   const j2=Math.max(1,ws.length-1);v.add([...ws.slice(0,j2-1),ws[j2-1]+ws[j2],...ws.slice(j2+1)].join(' '));
   if(ws.length>=4)v.add([ws[0]+ws[1],...ws.slice(2,-2),ws[ws.length-2]+ws[ws.length-1]].join(' '));
   const right=ws.join(' '),o=[...v].filter(y=>y!==right&&y.replace(/ /g,'')===glued).slice(0,3);
   if(o.length===3){const {opts,r}=gOpts(right,o);out.push({key:'sp:'+x.p,Q:'Où vont les espaces ? Touche la phrase bien écrite.',say,
    stem:`<div class="lsent" style="word-break:break-all"><b>${esc(glued[0].toUpperCase()+glued.slice(1))}.</b></div>`,opts:opts.map(t=>({h:esc(t[0].toUpperCase()+t.slice(1))+'.',t})),r,fix:{h:esc(right)+'.',say},fresh})}}});
 // 3. a new word written like a word she knows: same end, another start (lapin, sapin)
 const W=wordsAt(pk,k).map(x=>({p:plainW(x.w),k:x.k})).filter(x=>/^[a-zéèêç]+$/.test(x.p)&&x.p.length>=3);
 W.forEach(a=>W.forEach(b=>{if(a===b||a.p.length!==b.p.length)return;let n=0;while(n<a.p.length&&a.p[a.p.length-1-n]===b.p[b.p.length-1-n])n++;
  if(n<a.p.length-2||n>=a.p.length||!VOW.includes(a.p[a.p.length-n]))return;
  const o=shuffle(phLike(b.p)).filter(y=>y!==a.p&&!W.some(z=>z.p===y)).slice(0,3);if(o.length<3)return;const {opts,r}=gOpts(b.p,o);
  out.push({key:'an:'+a.p+'|'+b.p,Q:`Tu sais écrire « ${a.p} ». Écoute le mot qui rime, et touche-le bien écrit.`,say:b.p,
   stem:`<div class="lbig lsm"><b class="gw">${esc(a.p)}</b> ${pe('👂')}</div>`,opts:opts.map(t=>({h:`<b>${esc(t)}</b>`,t})),r,fix:{h:`${esc(a.p)} → <b>${esc(b.p)}</b>`,say:b.p},fresh:b.k===k})}));
 // 4. a list on a model (from step 10: the s of the plural is read from there on)
 if(k>=10){const N=wordsAt(pk,k).filter(x=>x.g&&!PL_NOT.has(x.p)&&/^[a-zéèêç]+$/.test(x.p)).map(x=>({p:plainW(x.w),g:x.g,k:x.k})).filter(x=>phPlural(x.p)&&x.p.length>=3);
  N.forEach((x,n)=>{const m=N[(n+7)%N.length];if(!m||m===x)return;const un=y=>y.g==='f'?'une':'un',pl=phPlural(x.p);
   const {opts,r}=gOpts(pl,[x.p,x.p+'x',x.p+'nt']);
   out.push({key:'pl:'+x.p,Q:'Continue la liste comme le modèle.',say:'',stem:`<div class="lsent">${un(m)} ${esc(m.p)} → des ${esc(phPlural(m.p))}<br>${un(x)} ${esc(x.p)} → des …</div>`,
    opts:opts.map(t=>({h:`<b>des ${esc(t)}</b>`,t})),r,fix:{h:`${un(x)} ${esc(x.p)} → des <b>${esc(pl)}</b>`,say:`${un(x)} ${x.p}, des ${pl}`},fresh:x.k===k})})}
 // 5. a sentence turned to the plural (from step 14: ent read silent)
 if(k>=14)PH_ANI.forEach(([a,g],n)=>{const [v,vs]=PH_VERB[n%PH_VERB.length],le=g==='f'?'La':'Le',from=`${le} ${a} ${v}.`,right=`Les ${a}s ${vs}.`;
  const {opts,r}=gOpts(right,[`Les ${a}s ${v}.`,`Les ${a} ${vs}.`,`${le} ${a}s ${vs}.`]);
  out.push({key:'tr:'+a,Q:`Écris la phrase au pluriel : il y a plusieurs ${a}s.`,say:'',stem:`<div class="lsent">${esc(from)}</div>`,
   opts:opts.map(t=>({h:esc(t),t})),r,fix:{h:`${esc(from)} → <b>${esc(right)}</b>`,say:right},fresh:k===14})});
 return shuffle(out)},sayAll:()=>['Écoute la phrase, puis écris-la avec les étiquettes.','Où vont les espaces ? Touche la phrase bien écrite.','Continue la liste comme le modèle.','Bravo, tu as corrigé ton erreur !']};
// vocabulary (CON-60): opposites, words that mean nearly the same, everyday words, alphabetical order, a word with
// two meanings (pictures), sayings
const VOC2={contraire:`grand petit|chaud froid|jour nuit|ouvert fermé|plein vide|gentil méchant|rapide lent|haut bas|propre sale|lourd léger|mouillé sec|long court|dur mou|fort faible|triste joyeux|vieux jeune|monter descendre|entrer sortir|rire pleurer|allumer éteindre|gagner perdre|devant derrière|dedans dehors|avant après|toujours jamais|beaucoup peu|premier dernier|clair sombre`,
 pareil:`content joyeux|joli beau|rapide vite|peur frayeur|voiture auto|grand immense|petit minuscule|habiter vivre|commencer débuter|crier hurler|regarder observer|parler discuter|maison logis|ami camarade|cadeau présent|bizarre étrange|fatigué épuisé|calme tranquille`,
 courant:`rigoler rire|bouquin livre|bagnole voiture|flotte eau|boulot travail|copain ami|fringues vêtements|godasses chaussures|bouffer manger|frangin frère|pote ami|môme enfant`};
const VOC_SENS=[['souris','La souris mange du fromage.','🐭','Papa clique avec la souris.','🖱️'],['glace','Je mange une glace à la fraise.','🍦','Je me regarde dans la glace.','🪞'],
 ['feuille','Une feuille tombe de l’arbre.','🍃','J’écris sur une feuille.','📄'],['avocat','Maman coupe un avocat.','🥑','L’avocat parle au juge.','🧑‍⚖️'],
 ['pêche','Je croque dans une pêche.','🍑','Papi part à la pêche.','🎣'],['carte','Le pirate lit sa carte.','🗺️','Je joue aux cartes.','🃏'],['bouton','J’appuie sur le bouton.','🔘','Ma chemise a perdu un bouton.','👔']];
const FIG=[['Il pleut des cordes.','Il pleut très fort.','Des cordes tombent du ciel.','Il ne pleut pas.'],['J’ai un chat dans la gorge.','J’ai du mal à parler.','J’ai avalé un chat.','J’ai faim.'],
 ['Il a la tête dans les nuages.','Il rêve, il ne fait pas attention.','Sa tête touche les nuages.','Il est très grand.'],['Elle a donné sa langue au chat.','Elle ne trouve pas la réponse.','Elle a nourri son chat.','Elle a mal à la langue.'],
 ['Je suis tout ouïe.','J’écoute très bien.','J’ai de grandes oreilles.','Je n’entends rien.'],['Il a un poil dans la main.','Il est paresseux.','Sa main est poilue.','Il est très fort.']];
GQ.mots={first:()=>true,make(pk,k){const out=[],P=t=>VOC2[t].split('|').map(x=>x.split(' '));
 [['contraire','Quel est le contraire de « {w} » ?'],['pareil','Quel mot veut presque dire la même chose que « {w} » ?'],['courant','« {w} », c’est un mot familier. Quel mot veut dire la même chose ?']].forEach(([t,q])=>{const L=P(t);
  L.forEach(([a,b],n)=>[[a,b],...(t==='contraire'?[[b,a]]:[])].forEach(([w,ans])=>{const pool=[...new Set(L.filter((_,m)=>m!==n).flat())].filter(x=>x!==ans&&x!==w),{opts,r}=gOpts(ans,shuffle(pool).slice(0,3)),Q=q.replace('{w}',w);
   out.push({key:t+':'+w,Q,say:Q,stem:'',opts:opts.map(o=>({h:esc(o),t:o})),r,fix:{h:`${esc(w)} → <b>${esc(ans)}</b>`,say:`${w} : ${ans}`}})}))});
 // alphabetical order on the first letter, with words she can read
 const W=wordsAt(pk,k).filter(x=>!/\s/.test(x.p));for(let n=0;n<40&&W.length>=8;n++){const three=[];shuffle([...W]).forEach(x=>{if(three.length<3&&!three.some(y=>nrm(y.p)[0]===nrm(x.p)[0]))three.push(x)});if(three.length<3)break;
  const first=[...three].sort((a,b)=>nrm(a.p).localeCompare(nrm(b.p)))[0],{opts,r}=gOpts(first,three.filter(x=>x!==first));
  out.push({key:'abc:'+three.map(x=>x.p).sort().join('|'),Q:'Quel mot vient en premier dans le dictionnaire ?',say:'Quel mot vient en premier dans le dictionnaire ?',stem:'<p class="note">a b c d e f g h i j k l m n o p q r s t u v w x y z</p>',
   opts:opts.map(o=>({h:pk.word(o,k),t:o.p})),r,fix:{h:three.map(x=>x.p).sort((a,b)=>nrm(a).localeCompare(nrm(b))).map((p,m)=>m?esc(p):`<b>${esc(p)}</b>`).join(', '),say:first.p}})}
 VOC_SENS.forEach(([w,s1,e1,s2,e2])=>[[s1,e1,e2],[s2,e2,e1]].forEach(([s,e,o2])=>{const other=shuffle(['🐶','🍎','🚗','⚽','🌳','🏠'].filter(x=>x!==e&&x!==o2)).slice(0,2),{opts,r}=gOpts(e,[o2,...other]);
  out.push({key:'sens:'+s,Q:`${s} Dans cette phrase, « ${w} », c’est quoi ?`,say:`${s} Dans cette phrase, ${w}, c’est quoi ?`,stem:'',opts:opts.map(o=>({h:pe(o),t:o,pic:1})),r,fix:{h:`${esc(s)} ${pe(e)}`,say:s}})}));
 FIG.forEach(([s,ok,...no])=>{const {opts,r}=gOpts(ok,no),Q=`« ${s} » Qu’est-ce que cela veut dire ?`;
  out.push({key:'fig:'+s,Q,say:Q,stem:'',opts:opts.map(o=>({h:esc(o),t:o})),r,fix:{h:`${esc(s)} → <b>${esc(ok)}</b>`,say:ok}})});
 return shuffle(out)},sayAll(){const out=['Quel mot vient en premier dans le dictionnaire ?'];const P=t=>VOC2[t].split('|').map(x=>x.split(' '));
 [['contraire','Quel est le contraire de « {w} » ?'],['pareil','Quel mot veut presque dire la même chose que « {w} » ?'],['courant','« {w} », c’est un mot familier. Quel mot veut dire la même chose ?']].forEach(([t,q])=>P(t).forEach(([a,b])=>{out.push(q.replace('{w}',a),`${a} : ${b}`);if(t==='contraire')out.push(q.replace('{w}',b),`${b} : ${a}`)}));
 VOC_SENS.forEach(([w,s1,,s2])=>[s1,s2].forEach(s=>out.push(`${s} Dans cette phrase, ${w}, c’est quoi ?`,s)));FIG.forEach(([s,ok])=>out.push(`« ${s} » Qu’est-ce que cela veut dire ?`,ok));return out}};

/* CON-144 (26/12): the first three monsters (levels 0 to 2) must be playable by a child who cannot read yet. Three
   questions out of eight were « put the sentence in order », often the very first one, and losing sent her to that same
   exercise to wake the monster. Until level 3: no sentence to put in order; « Écoute et comprends » keeps the questions
   answered with pictures (at level 0, no story: one short sentence at a time), and « Les sons » leaves out, at level 0,
   the boxes to touch, whose instruction is not said. The first fights of a new child start with these heard questions
   (softPick), and so does the exercise that wakes the monster (cdStart). */
const EARLY=3;
const testFirst=(pk,id)=>id==='ordre'?Math.max(EARLY,firstStep(pk,id)):firstStep(pk,id);
// The exercises a language offers (a pack can leave some out for now).
const exOf=pk=>EX.filter(e=>!(pk.no||[]).includes(e.id));
/* CON-183 (31/12/2026, check of the English app): a word marked x (4th field) is never shown, because its drawing does not
   show it or the word is American (worm = a caterpillar, queen was a boy, glove = a boxer, square = a vegetable patch, plug
   and cash/money = American, sled, sailboat). It is still read when a saved question names it, and the picture-sentence
   bank is still drawn with it, then its sentences are left out: the other sentences stay the same, so no new voice. */
const wordsAt=(pk,k)=>pk.words.filter(x=>x.k<=k&&!x.hide);
function firstStep(pk,id){const L=lastOf(pk);
 for(let k=0;k<=L;k++){const w=wordsAt(pk,k);
  if((id==='mot-image'||id==='image-mot')&&w.length>=4)return k;
  if(id==='phrase-image'&&w.filter(x=>x.a).length>=2&&w.filter(x=>x.s).length>=2)return k;
  if(id==='ordre'&&pk.sentences().filter(x=>x.k<=k).length>=4)return k
  if(id==='texte'&&(pk.texts||[]).filter(x=>x.k<=k).length>=2)return k
  if(id==='ecrire'&&pk.spell&&w.filter(pk.spell).length>=4)return k
  if(id==='vocab'&&pk.voc)return k
  if(GQ[id]&&GQ[id].first(pk,k))return k}
 return L}
// Levels of the exercises (4.80, Lecture is a subject): synced with the rest of her progress, devoirs.lect.<lang>.<exercise>.
// The trial kept them on the device (devoirs-local.lect.[<lang>.]<exercise>): copied once, nothing lost.
const lvKey=(pk,id)=>'devoirs.lect.'+pk.code+'.'+id;
const oldKey=(pk,id)=>'devoirs-local.lect.'+(pk===FR?'':pk.code+'.')+id;
let moved=false;
function migrate(){if(moved)return;moved=true;
 for(const pk of Object.values(PACKS))for(const e of EX){const o=store.get(oldKey(pk,e.id),null);if(o!=null&&store.get(lvKey(pk,e.id),null)==null)store.set(lvKey(pk,e.id),+o)}}
// CON-153 (full review 4.159, Glums OK 26/12 15:02): an exercise starts at the level reached in the fights, as in every other
// subject (exStep, 07-exercices-et-sieste.js), never below what she reached in the exercise itself. One that wakes a sleeping
// monster stays exactly at that monster's level: until then the nap after the monster 31 made her read « feu, île » again.
const stepFor=(pk,id)=>{migrate();const f=firstStep(pk,id),L=lastOf(pk),t=lTest(pk),v=Math.floor(+store.get(lvKey(pk,id),f));
 return Math.max(f,Math.min(L,cdPending('lecture',pk.code+'|'+id)?t:Math.max(isFinite(v)?v:f,t)))};
const mastered=(pk,id)=>+store.get(lvKey(pk,id),-1)>lastOf(pk);
// CON-77 (Glums 23/12): an exercise shows once the Tests have reached its first step (one begun before this rule stays),
const lTest=pk=>Math.min(level('lecture',pk.code),lastOf(pk));
const lOpen=(pk,id)=>testFirst(pk,id)<=lTest(pk)||store.get(lvKey(pk,id),null)!=null||cdPending('lecture',pk.code+'|'+id);
// and never has fewer than EX_MIN questions. CON-197: no other exercise under this title, and no word with letters she has not
// learnt: the same words come back once more, in the same order, with other wrong answers (q.bis)
const lId=q=>q.key||(q.src?q.src.join('|'):q.tx?q.tx.p+'|'+q.qi:q.t&&q.t.p?q.t.p:q.p||JSON.stringify(q.s||q.w));
function lSeries(pk,id,k){const own=build(pk,id,k).map(q=>Object.assign(q,{id}));if(!own.length||own.length>=EX_MIN)return own;
 const n=own.length;let at=0;for(let r=0;r<30&&own.length<EX_MIN;r++){const again=build(pk,id,k);
  for(;own.length<EX_MIN;at++){const q=again.find(q=>lId(q)===lId(own[at%n]));if(!q)break;own.push(Object.assign(q,{id,bis:1}));if(at%n===n-1){at++;break}}}
 return own}

/* The sentences with a picture are a fixed bank (12 a step, drawn once with a fixed seed), so each one can have its
   recorded voice for the correction (tools/voix.mjs, LECT.sayAll): every animal on every thing would be thousands. */
function rng(seed){let h=1779033703^seed.length;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),3432918353),h=h<<13|h>>>19;
 return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
const banks=new Map();
// CON-108: the four sentences of a picture, each one word away from the right one
function revOpts(a,rel,b,a2,b2){if(!a2||!b2||a2===b||b2===a)return null;return shuffle([[a,rel,b],[a,rel==='on'?'under':'on',b],[a2,rel,b],[a,rel,b2]])}
function revQ(pk,a,rel,b,rv,fresh){return{rev:1,s:pk.sent(a,rel,b),src:[a.p,rel,b.p],srcs:rv.map(o=>[o[0].p,o[1],o[2].p]),fresh,pic:pic(a,rel,b),opts:rv.map(o=>({t:pk.sent(...o),ok:o[0]===a&&o[1]===rel&&o[2]===b}))}}
function phraseBank(pk){if(banks.has(pk))return banks.get(pk);
 if(pk.bank){const at=w=>pk.words.find(x=>x.p===w),l=pk.bank.map(([a,rel,b])=>({a:at(a),rel,b:at(b),key:a+'|'+rel+'|'+b})).filter(o=>o.a&&o.b&&!o.a.hide&&!o.b.hide);
  l.forEach(o=>{let k=Math.max(o.a.k,o.b.k);while(!pk.rels(k).includes(o.rel))k++;o.k=k});banks.set(pk,l);return l}
 const out=[],seen=new Set(),r=rng('lect-'+pk.code),pk1=a=>a[Math.floor(r()*a.length)];
 pk.steps.forEach((_,k)=>{const W=pk.words.filter(x=>x.k<=k),A=W.filter(x=>x.a),S=W.filter(x=>x.s),rels=pk.rels(k);if(A.length<2||S.length<2)return;
  // what the step brings first: a new animal or a new thing, or « under » when it comes
  const isNew=(a,b,rel)=>a.k===k||b.k===k||(rel==='under'&&!pk.rels(k-1).includes('under'));
  for(let n=0,t=0;n<12&&t<600;t++){const a=pk1(A),b=pk1(S.filter(x=>x!==a)),rel=pk1(rels);if(!b)break;const key=a.p+'|'+rel+'|'+b.p;
   if(seen.has(key)||(t<300&&!isNew(a,b,rel)))continue;seen.add(key);out.push({a,rel,b,k,key});n++}});
 const kept=out.filter(o=>!o.a.hide&&!o.b.hide);banks.set(pk,kept);return kept}
const sayOf=(pk,toks)=>toks.map(t=>pk.plain(t.t)).join(pk.sp);

// Ten questions; half on what the step brings (when there is enough), never twice the same. pics: only questions answered
// with a picture (« Écoute et comprends » asks for a drawing: a CON-108 question has four sentences and no drawing, CON-152)
let NEW_P=.5; // the share of questions on what step k brings (the exercises: half; what a Test asks as new: all)
function build(pk,id,k,pics){const qs=[],used=new Set(),N=10;
 const take=(pool,fresh,keyOf)=>{const src=fresh.filter(x=>!used.has(keyOf(x))).length&&Math.random()<NEW_P?fresh:pool,left=src.filter(x=>!used.has(keyOf(x)));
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
   // CON-108 (25/12): one question in three the other way round: one picture, four sentences that differ by one word
   // only (sur / sous, the animal, the thing), so she must read the whole sentence
   const rv=!pics&&(pk===FR&&k>=20?qs.length%3!==1:qs.length%3===2)?revOpts(a,rel,b,a2,b2):null;
   if(rv){qs.push(revQ(pk,a,rel,b,rv,x.k===k));continue}
   qs.push({s:pk.sent(a,rel,b),src:[a.p,rel,b.p],srcs:opts.map(o=>[o[0].p,o[1],o[2].p]),fresh:x.k===k,opts:opts.map(o=>({h:pic(...o),ok:o[0]===a&&o[1]===rel&&o[2]===b}))})}}
 else if(id==='vocab'){const T=vocTier(k),cats=[1,2,3].filter(t=>t<=T).flatMap(t=>VOC_TIER[t]),fresh=VOC_TIER[T];
  // half the questions on the families of her tier; « in » (find the one of the family) is the easier form
  for(let tries=0;qs.length<N&&tries<200;tries++){const c=Math.random()<NEW_P?pick(fresh):pick(cats),f=Math.random()<(T===1?.5:.3)?'in':'out';
   const O=vocOthers(c),src=O.near.length>=3&&(Math.random()<.6||['ferme','sauvage','mer'].includes(c))?O.near:O.all;let t,opts;
   if(f==='out'){t=pick(src);opts=[t,...shuffle(VOC_IN[c]).slice(0,3)]}else{t=pick(VOC_IN[c]);opts=[t,...shuffle(src).slice(0,3)]}
   const key='v:'+c+'|'+f+'|'+t.p;if(used.has(key)||new Set(opts.map(o=>o.e)).size<4)continue;used.add(key);qs.push(vocMake(c,f,t,shuffle(opts)))}}
 else if(id==='ecrire'){const pool=wordsAt(pk,k).filter(pk.spell||(()=>false)),fresh=pool.filter(x=>x.k===k);
  for(let j=0;j<N;j++){const t=take(pool,fresh,x=>x.p);if(!t)break;qs.push(spellQ(pk,t))}}
 else if(id==='texte'){const pool=(pk.texts||[]).filter(x=>x.k<=k),fresh=pool.filter(x=>x.k===k);
  // three texts, each with its questions in order (the text stays on screen for all of them)
  for(let j=0;j<3||qs.length<EX_MIN;j++){const t=take(pool,fresh,x=>x.p);if(!t)break;t.qs.forEach((Q,qi)=>qs.push(textQ(t,qi)))}}
 else if(GQ[id]){let l=GQ[id].make(pk,k);
  // 4.121.2 (Glums 2026-12-22, « rien ne joue »): a question she must hear (a syllable, a sentence) is asked only when its
  // recorded voice is there; the device's voice may stay silent on the iPad, and then she could only guess
  if(clipsKnown()){const h=l.filter(q=>gqHeard(pk,q));if(h.length)l=h}
  const fresh=l.filter(x=>x.fresh);
  for(let j=0;j<N;j++){const x=take(l,fresh,x=>x.key);if(!x)break;qs.push(Object.assign({g:1},x))}}
 else{const pool=pk.sentences().filter(x=>x.k<=k),fresh=pool.filter(x=>x.k===k);
  for(let j=0;j<N;j++){const t=take(pool,fresh,x=>x.p);if(!t)break;const w=t.w;let o;
   for(let z=0;z<20;z++){o=shuffle(w.map((x,i)=>({x,i})));if(o.some((y,i)=>y.x.t!==w[i].t))break}qs.push({t,w,o})}}
 return qs}

// A word to spell: its letters, plus 2 or 3 letters that look or sound like them (b d p q, m n, f v, s z…), shuffled.
const LOOK={b:'dp',d:'bt',p:'bq',q:'pg',m:'n',n:'mu',f:'v',v:'f',s:'zc',z:'s',t:'d',c:'ks',k:'c',g:'j',j:'g',u:'no',o:'au',a:'oe',e:'éa',é:'èe',è:'ée',ê:'èe',i:'ly',l:'ir',r:'l',h:'n',w:'v',x:'s',y:'i'};
// CON-180: no accent in an English word (« é » was offered to write « beard »)
const lookOf=(pk,c)=>pk===EN?(c==='e'?'ao':LOOK[c]||''):LOOK[c]||'';
// CON-179: sentences whose words have a second right order (31/12, every sentence read again without its answer): both are
// accepted. When the last word may move, its full stop stays at the end of the line, not on the word (looseEnd).
const ORDER_ALSO={'Pip did nip Nan.':['Nan did nip Pip.'],'My dad has a short beard.':['My short dad has a beard.'],'The boy found a round stone.':['The round boy found a stone.'],'Put the pears in the square box.':['Put the square pears in the box.'],'Who left the door open?':['Who left open the door?'],'The yellow lorry is so slow.':['The slow lorry is so yellow.'],'We saw a castle on the hill.':['We saw the castle on a hill.'],'She opened the box carefully.':['She carefully opened the box.'],'My little camel drinks from a bottle.':['My camel drinks from a little bottle.'],
 'Dad and Pam sit.':['Pam and Dad sit.'],'Tim and Sid nap.':['Sid and Tim nap.'],'Pip is mad at Dad.':['Dad is mad at Pip.'],'Pop the pen in a cup.':['Pop a pen in the cup.'],
 'Get the jug and the cup.':['Get the cup and the jug.'],'Ben had a doll and a bell.':['Ben had a bell and a doll.'],'I had chips with fish.':['I had fish with chips.'],'Zak can zip up the bag.':['Zak can zip the bag up.'],
 'He has a book and a coat.':['He has a coat and a book.'],'We are all in the boat.':['We all are in the boat.'],'I can see a bird in the tree.':['I can see the bird in a tree.'],
 'She won a medal at the hospital.':['She won the medal at a hospital.'],'I carried the strawberries home.':['I carried home the strawberries.'],'The kind teacher smiled happily.':['The kind teacher happily smiled.'],
 'Turn off the torch.':['Turn the torch off.'],'You can stay and play.':['You can play and stay.'],'We saw a prawn in the pool.':['We saw the prawn in a pool.'],'Paul threw a stick for the dog.':['Paul threw the stick for a dog.'],'We saw a bear at the store.':['We saw the bear at a store.'],'Give the dolphin a fish.':['Give a dolphin the fish.'],'We saw the dog chew a bone.':['We saw a dog chew the bone.'],'I drew a house with blue glue.':['I drew a blue house with glue.'],'The dolphin swims with the whale.':['The whale swims with the dolphin.'],'The witch has a black cat.':['The black witch has a cat.'],'I had bread and jelly for tea.':['I had jelly and bread for tea.'],'The pony eats the yellow corn.':['The yellow pony eats the corn.'],'We told the chief about the tiger.':['We told the tiger about the chief.'],'The magic gem is in the cage.':['The gem is in the magic cage.'],'I hurt my knee and my thumb.':['I hurt my thumb and my knee.'],'We travel to the hospital by bus.':['We travel by bus to the hospital.'],'The puppy is happier now.':['The puppy is now happier.'],'The old bike is useless now.':['The old bike is now useless.'],'The princess opened the box carefully.':['The princess carefully opened the box.'],'The princess lives in a huge palace.':['The huge princess lives in a palace.'],
 'The spider moved slowly and quietly.':['The spider moved quietly and slowly.'],
 'Lola rit avec Amine.':['Amine rit avec Lola.'],'Lola sourit à Mamie.':['Mamie sourit à Lola.'],'Lola va danser avec Léo.':['Léo va danser avec Lola.'],'Lola nage avec Papa.':['Papa nage avec Lola.'],
 'Il y a un foulard sur le lit.':['Il y a le foulard sur un lit.'],'Il y a un nid sur le mur.':['Il y a le nid sur un mur.']};
const noEnd=t=>t.replace(/[.!?]$/,''),lastOfS=t=>noEnd(t).split(' ').pop();
const looseEnd=q=>q.id==='ordre'&&(ORDER_ALSO[q.t.p]||[]).some(y=>lastOfS(y)!==lastOfS(q.t.p))?q.t.p.slice(-1):'';
const orderTile=q=>looseEnd(q)?x=>Object.assign({},x,{t:noEnd(x.t)}):x=>x;
function spellQ(pk,t,order){const L=[...pk.plain(t.w).toLowerCase()],w=L.map(c=>({t:c}));
 if(order)return{t,w,o:order.map(c=>({x:{t:c},i:-1}))};
 const near=[...new Set(L.flatMap(c=>[...lookOf(pk,c)]))].filter(c=>!L.includes(c)),extra=shuffle(near).slice(0,L.length<=4?2:3);
 return{t,w,o:shuffle([...L,...extra]).map(c=>({x:{t:c},i:-1}))}}
// CON-84: the words of the sentence that give the answer (their places in it), lit up after her answer. The content words
// of the right answer, and the little words of the answer right next to them (« dans une ruche », not « ruche »). None
// when the text says it in other words (fewer than half of them found): the whole sentence lights up, as before.
const LITTLE_EN=new Set(['the','an','in','on','at','to','of','it','is','he','she','they','his','her','and','with','for','are','was','by','its','their']);
function clue(T,Q){const S=Q.fix>=0&&!Q.find?T.s[Q.fix]:null;if(!S)return[];const right=Q.a[0],ws=t=>plainW(t).toLowerCase().replace(/[«».!?,:;]/g,' ').split(/[\s'’-]+/).filter(Boolean);
 const all=ws(right),want=cw(right).filter(w=>!LITTLE_EN.has(w)),toks=S.w.map(t=>ws(t.t)),
  // the same word in another form: chat, chats; soufflé, souffle; cachent, cacher
  flat=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,''),near=(x,y)=>{const a=flat(x),b=flat(y);let n=0;while(n<a.length&&a[n]===b[n])n++;const u=a.length-n,v=b.length-n;return n>=(u&&v?4:u||v?3:1)&&u<=(v?3:2)&&v<=(u?3:2)};
 if(!want.length)return[];const on=toks.map(t=>t.some(x=>want.some(w=>near(x,w))));
 if(want.filter(w=>toks.some(t=>t.some(x=>near(x,w)))).length*2<want.length)return[];
 const add=(n,d)=>{for(let j=n+d;j>=0&&j<toks.length&&!on[j]&&toks[j].length&&toks[j].every(x=>all.includes(x));j+=d)on[j]=true};
 on.map((x,n)=>x?n:-1).filter(n=>n>=0).forEach(n=>{add(n,-1);add(n,1)});return on.map((x,n)=>x?n:-1).filter(n=>n>=0)}
// One question on a text: its answers in a shuffled order (or the order of a Test being resumed)
function textQ(t,qi,order){const Q=t.qs[qi];if(Q.find)return{tx:t,qi,Q,opts:t.s.map((_,n)=>String(n)),right:String(Q.fix)};
 return{tx:t,qi,Q,opts:order?order.map(i=>Q.a[i]):shuffle([...Q.a]),right:Q.a[0]}}
const CSS=`.lsnd{display:block;margin:0 auto 8px}.lnear{margin-top:10px}.gshow{display:grid;grid-template-columns:1fr;gap:12px}.gshow .gstx{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}.gshow .gsrow{grid-column:1/-1;justify-content:center;margin:0}
.gsyls{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.gsy{display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px 12px;border-radius:16px;transition:transform .15s,background .15s}.gsy b{font-family:var(--read);font-size:clamp(34px,8vw,54px);line-height:1.1}.gsy i{width:40px;height:40px;border:3px solid currentColor;border-radius:9px;opacity:.5}
.gsn{font-family:var(--display);font-style:normal;font-weight:700;font-size:24px;line-height:1;min-height:24px;color:var(--accent)}.gsy.hit .gsn{color:var(--ok)}.gsv{color:var(--accent);text-decoration:underline;text-underline-offset:4px}.gspic .lwi,.gspic{display:block;width:72px;height:72px;font-size:56px;line-height:72px;text-align:center}.gsy.now{background:#FFF1C2;color:#1F2A44;transform:scale(1.1)}.gsy.now i{background:var(--accent);border-color:var(--accent);opacity:1}.gsy.hit b{color:var(--ok)}.gsy.hit i{background:var(--ok);border-color:var(--ok);opacity:1}
.gbox{display:inline-flex;gap:6px}.gbox i{width:34px;height:34px;border:3px solid currentColor;border-radius:8px;opacity:.5}.gbox i.on{background:var(--accent);border-color:var(--accent);opacity:1}
.gnum{font-family:var(--display);font-size:34px}.lsnds{text-align:center;font-family:var(--display);font-size:46px;line-height:1.5}.gw.on{background:color-mix(in srgb,var(--ok) 22%,transparent);border-color:var(--ok)}.gsyl{font-family:var(--display);font-size:30px;letter-spacing:1px}.gpy{font-family:var(--read)}.ghzgap{display:inline-block;width:.9em;height:.9em;border:3px dashed #94A3B8;border-radius:10px;vertical-align:-.1em;margin:0 .05em}.ghz{font-size:64px;line-height:1.15;font-weight:700}.ghzo{font-size:40px;font-weight:700}.gw{display:inline-block;border:2px solid var(--line);border-radius:8px;padding:0 6px;margin:2px}
.lwords.gq .gc span{font-size:20px;line-height:1.25}.lflash{transition:opacity .15s}#lagain .lleft{font-size:15px;min-width:1.2em;display:inline-block}#lagain:disabled{opacity:.4}.lflash.gone{opacity:0}.lready{display:block;margin:-58px auto 18px;position:relative}.lplain1 :is(.syl0,.syl1){color:inherit}.lplain2 .mute{color:inherit;opacity:1}
.lcopy{display:flex;flex-direction:column;align-items:center;gap:2px;margin:0 0 6px}.lcopyt{color:var(--muted);font-size:16px}.lmodel{font-size:clamp(34px,8vw,52px);letter-spacing:.08em;padding:2px 18px;border:3px dashed var(--line);border-radius:16px;background:var(--paper)}
.lword{font-family:var(--display);font-weight:700;font-size:clamp(46px,12vw,84px);text-align:center;margin:6px 0 16px;line-height:1.15}
.lone{grid-template-columns:1fr!important;justify-items:center}.lone .lpic{width:min(320px,70vw)}.lsopts{display:grid;gap:10px;max-width:760px;margin:10px auto}.lsopt{font-family:var(--display);font-weight:600;font-size:clamp(22px,5vw,34px);padding:10px 16px;border-radius:16px;border:2px solid var(--line);background:var(--card);color:inherit;cursor:pointer;text-align:center;line-height:1.3}.lsopt.ok{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 14%,var(--card))}.lsopt.no{border-color:var(--bad,#E5484D);background:color-mix(in srgb,var(--bad,#E5484D) 12%,var(--card))}.lsent{font-family:var(--display);font-weight:600;font-size:clamp(26px,6.4vw,44px);text-align:center;margin:6px auto 16px;line-height:1.35;max-width:900px}
.lpics{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:min(820px,100%);margin:0 auto}@media (max-width:620px){.lpics{grid-template-columns:repeat(2,1fr);width:min(420px,100%)}}
.lpic{border:3px solid var(--line);background:var(--paper);border-radius:22px;font-size:clamp(50px,14vw,86px);line-height:1;padding:14px 0;min-height:118px;display:flex;align-items:center;justify-content:center}
.lpic.ok{border-color:var(--ok);box-shadow:0 0 0 5px color-mix(in srgb,var(--ok) 35%,transparent)}.lpic.no{border-color:var(--bad);opacity:.55}
.lwi{width:1.15em;height:1.15em;object-fit:contain;vertical-align:middle;-webkit-user-drag:none;user-select:none}
.lscene{display:inline-flex;flex-direction:column;align-items:center;line-height:.95}.lscene .sm{font-style:normal;font-size:.62em}.lscene .t,.lscene .u{display:block}
.lpics.sc .lpic{font-size:clamp(44px,11vw,72px)}
.lwords{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(720px,100%);margin:0 auto}
.lwords .gc{justify-content:center;font-size:clamp(26px,6.4vw,44px);min-height:76px;min-width:0}
.lbig{font-size:clamp(90px,24vw,150px);line-height:1.1;text-align:center;margin:4px 0 14px}
.lline{min-height:78px;border-bottom:3px dashed var(--line);display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:flex-end;padding:8px;width:min(900px,100%);margin:0 auto}
.lbank{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:18px auto 8px;width:min(900px,100%)}
.ltile{border:2px solid var(--line);background:var(--paper);border-radius:14px;padding:8px 14px;font-family:var(--display);font-weight:600;font-size:clamp(24px,5.8vw,36px);min-height:58px}
.lfix{font-family:var(--display);font-weight:700;font-size:clamp(24px,5.6vw,36px);text-align:center;line-height:1.3}
.lbank .ltile{min-width:56px}.ltile.gone{visibility:hidden}.lline[data-end]::before{content:attr(data-end);order:9;align-self:center;font-family:var(--display);font-weight:700;font-size:clamp(24px,5vw,38px);line-height:1}.lline[data-end]::after{order:10}.lline .ltile{border-color:var(--accent)}
.lline.ok .ltile{border-color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,var(--paper))}.lline.no .ltile{border-color:var(--bad)}
.lconsigne{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--muted);font-size:18px;text-align:center;margin:4px 0 6px}
.ltrial{display:inline-block;background:var(--t-lecture);color:#fff;border-radius:999px;padding:2px 10px;font-size:14px;font-weight:700;margin-left:6px;vertical-align:middle}
.lhan .lword{font-size:clamp(70px,18vw,120px)}.lhan .lwords .gc{font-size:clamp(36px,9vw,56px)}.lhan .ltile{font-size:clamp(30px,7vw,44px)}.lhan .lsent{font-size:clamp(34px,8vw,56px)}
.lfix.lhan{font-size:clamp(38px,9vw,58px)}
.lhan ruby rt{font-family:var(--body,inherit);font-weight:600;font-size:.36em;color:var(--muted);letter-spacing:0}
.llangs{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 4px}
.ltext{background:var(--paper);border:2px solid var(--line);border-radius:18px;padding:12px 18px 14px;width:min(900px,100%);margin:4px auto 10px;font-family:var(--display);font-weight:600;font-size:clamp(21px,4.6vw,30px);line-height:1.6;text-align:left}
.ltext .lttl{text-align:center;font-weight:700;margin:0 0 4px;font-size:1.08em}.ltext .lts{border-radius:8px;transition:background .3s}
.ltile .lstp{display:block;font-size:17px;line-height:1.25;white-space:normal;text-align:left;max-width:320px}.lbank .ltile .lwi,.lline .ltile .lwi{width:56px;height:56px;vertical-align:middle}
.ltext.lfind button.lts{display:inline;font:inherit;color:inherit;text-align:left;line-height:inherit;border:0;border-radius:8px;padding:1px 3px;margin:1px 0;cursor:pointer;background:color-mix(in srgb,var(--accent) 9%,transparent);box-shadow:inset 0 -2px 0 color-mix(in srgb,var(--accent) 45%,transparent);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.ltext.lfind button.lts.ok{background:color-mix(in srgb,var(--ok) 30%,transparent)}.ltext.lfind button.lts.no{background:color-mix(in srgb,var(--bad) 28%,transparent)}.lhint{text-align:center;color:var(--muted);margin:6px 0 0}
.say.ldot{display:block;font-size:20px;font-weight:700;text-align:center;border-radius:12px;padding:6px 10px;margin:8px 0;background:color-mix(in srgb,var(--ok) 18%,transparent)}.ltile.lcall{animation:lcall 1s ease-in-out 3;box-shadow:0 0 0 4px #FFE08A}@keyframes lcall{50%{transform:scale(1.18)}}
.ltext .ltk{border-radius:7px;transition:background .3s}.ltext .ltk.lclue{background:#FFE08A;color:#3A2E05;box-shadow:0 0 0 3px #FFE08A}
.ltext .lts.lhl{background:color-mix(in srgb,var(--ok) 24%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--ok) 24%,transparent)}
.lq{display:flex;align-items:center;justify-content:center;gap:10px;font-weight:700;font-size:clamp(20px,4.4vw,28px);text-align:center;margin:4px auto 12px;max-width:900px}
.lbig.lsm{font-size:clamp(70px,18vw,110px);margin:0 0 6px}.lspell .ltile{min-width:56px;font-size:clamp(28px,7vw,40px);text-transform:none}.lline.lspell{gap:6px}
.lpics.tx .lpic{font-size:clamp(42px,10vw,66px);min-height:92px;padding:10px 0}.lwords.tx .gc{font-size:clamp(20px,4.6vw,30px);min-height:64px}`;
function css(){const old=document.getElementById('lectcss');if(old&&old.dataset.v==='5')return;if(old)old.remove();
 const s=document.createElement('style');s.id='lectcss';s.dataset.v='5';s.textContent=CSS;document.head.appendChild(s)}

const uiVoice=()=>typeof UI_VOICE!=='undefined'?UI_VOICE:'fr-FR';
const sayUI=t=>speak(t,uiVoice(),.8);
// step names are reading content (written per language), not interface texts
const stepName=(pk,k)=>pk===EN&&typeof pk.steps[k].n!=='function'?(s=>pk.steps[k].m?tt('les mots {s}',{s}):tt('les sons {s}',{s}))(UIL==='fr'?pk.steps[k].n:pk.steps[k].n.replace(' : ',': ')):typeof pk.steps[k].n==='function'?pk.steps[k].n():UIL==='fr'?pk.steps[k].n:''; // LOC-15: the French sounds are named in French only
const langName=l=>(typeof LANGS!=='undefined'&&LANGS[l])?`${LANGS[l].flag} ${esc(LANGS[l].name)}${l==='zh-CN'?' <small>zhōngwén</small>':''}`:l;

// The exercises of one language, in the page every subject has (sleeping monster first, mastered ones below), with a
// chip per language on top (😴 where a monster of that language sleeps).
function menu(){css();migrate();const pk=P(),L=langs(),lang=pk.code;
 exercisePage('lecture',exOf(pk).filter(e=>lOpen(pk,e.id)).map(e=>{const f=firstStep(pk,e.id),k=stepFor(pk,e.id);
  return{id:lang+'|'+e.id,icon:e.icon,title:e.title(),j:k-f,n:lastOf(pk)-f+1,m:mastered(pk,e.id)}}),'#lecture/exercice/');
 const v=view();
 if(L.length>1){const d=document.createElement('div');d.className='llangs';
  d.innerHTML=L.map(l=>`<button class="chip" data-lang="${l}" aria-pressed="${l===lang}">${langName(l)}${cdOf('lecture',l)?' 😴':''}</button>`).join('');
  v.prepend(d)}
 const n=document.createElement('p');n.className='note';
 n.textContent=pk===FR?tt('Les niveaux suivent la progression du guide officiel du CP (Éducation nationale).'):pk===EN?tt('Les niveaux suivent l\'ordre Letters and Sounds de l\'école anglaise.'):tt('Les niveaux commencent par les caractères qui ressemblent à ce qu\'ils dessinent. Le pinyin aide au début, puis le caractère reste seul.');
 v.appendChild(n);
 v.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{P1(b.dataset.lang);sfx('pop');menu()})}

/* One run of questions, for an exercise (10 of one kind) or a Test (4.80: 15 mixing the kinds, against the monster of
   the language, with the arena above; also the placement trial). Each question carries its kind (q.id). */
// CON-110 (atelier 2): the colour help goes away little by little at the end of the French guide: from « tion » the
// syllables are no longer coloured, from the last revision the silent letters are no longer grey. A wrong answer
// brings the colours back on that question (they are help, given when she needs it).
const FR_PLAIN_SYL=30,FR_PLAIN_MUTE=34;
const lPlain=(pk,k)=>pk===FR?(k>=FR_PLAIN_SYL?' lplain1':'')+(k>=FR_PLAIN_MUTE?' lplain2':''):'';
// CON-112 (atelier 6): before her first dictations, she copies the word with its model in view; the copy does not count,
// then she writes the same word without the model (that one counts). Three times, then never again. After two wrong
// copies the model goes away too: the copy is never a wall.
const COPY_N=3,copyKey=pk=>'devoirs.lcopy.'+pk.code;
function play(pk,qs,k,M){css();if(!qs.length){view().innerHTML=`<p class="note">${tt('Pas encore assez de mots pour cet exercice.')}</p>`;return}
 const test=!!M.test,lang=pk.code;if(test&&!M.run&&typeof battleFit==='function')battleFit(qs.length);
 if(!test&&qs[0]&&qs[0].id==='ecrire'&&pk===FR&&(+store.get(copyKey(pk),0)||0)<COPY_N)qs[0].copy=1; // CON-112
 let i=0,ok=0,locked=false,t0=0,ms=0,alive=true,help=0;const G=guided(!test&&M.guide),res=[]; // JEU-89: 3rd try of a nap exercise, done with her
  // PAR-54: help = right only after Gribouille showed how
 const R=test&&typeof runOpen==='function'?runOpen(M.run,'lecture',lang,qs.map(q=>q.spec)):null;
 if(R&&M.run){i=M.run.i;ok=M.run.ok;ms=(M.run.secs||0)*1000;[...M.run.res].forEach((c,j)=>res[j]=c==='1')}
 leave=()=>{alive=false;hush()};
 // One sentence shows pinyin on all its words or on none: while one word is new, every word has it (Glums saw a tile without).
 const tk=toks=>{const on=pk.han&&toks.some(t=>t.py&&k-t.k<=1);return t=>pk.tok(on?Object.assign({},t,{k}):t,k)};
 const sent=toks=>toks.map(tk(toks)).join(pk.sp);
 const plainOf=toks=>sayOf(pk,toks);
 const exOfQ=q=>EX.find(e=>e.id===q.id),said=new Set();
 const why=test||!M.id||typeof whyGoal!=='function'?null:whyGoal('lecture',pk.code+'|'+M.id);const dots=()=>`${typeof trialAt==='function'?trialAt(i):''}<div class="dots${why?" why w-"+why.k:""}">${qs.map((_,j)=>`<span class="dot${j===i?' cur':''}${res[j]===true?' ok':res[j]===false?' no':''}"></span>`).join('')}${why?why.h:''}</div>`;
 // CON-84: in an exercise, the first word of Lecture éclair stays as long as she wants; the next ones hide
 const asked=new Set(),calm=q=>!!q.flash&&!test&&i===0,sayQ=q=>calm(q)?tt('Lis le mot dans ta tête, puis touche la bonne image.'):q.rev?tt('Regarde le dessin, puis touche la bonne phrase.'):exOfQ(q).say();
 const top=q=>`${dots()}${guideTop(G.on&&q.again?{again:true}:G)}${q.near&&!q.again?`<div class="again lnear">${tt('Essaie avec un autre mot')}</div>`:''}<div class="lconsigne"><span>${esc(sayQ(q))}</span><button class="btn" id="lsay" aria-label="${esc(tt('Réécouter la consigne'))}">🔊</button></div>`;
 const draw=()=>{locked=false;if(M.levels)k=M.levels[i];const q=qs[i],id=q.id;let h=''; // JEU-213: a starting fight writes each word as its own level does
  if(q.g&&q.tiles)h=`${q.stem||''}<div class="lq"><span>${esc(q.Q)}</span><button class="btn" id="lqsay" aria-label="${esc(tt('Réécouter la question'))}">🔊</button></div>
   <div class="lline" id="lline"></div><div class="lbank">${q.o.map((o,j)=>`<button class="ltile" data-j="${j}"${q.dot&&o.x.t==='.'?' data-dot="1"':''}>${o.x.h||esc(o.x.t)}</button>`).join('')}</div>
   <div class="row" style="justify-content:center"><button class="btn" id="lundo">↩️ ${q.id==='sons'?tt('Retirer le dernier son'):tt('Retirer le dernier mot')}</button><button class="btn main big" id="lok" disabled>${tt('Valider ✓')}</button></div>`;
  else if(q.g)h=`${q.stem||''}<div class="lq"><span>${esc(calm(q)?tt('Prends ton temps pour ce mot. Les suivants vont disparaître !'):q.Q)}</span><button class="btn" id="lqsay" aria-label="${esc(tt('Réécouter la question'))}">🔊</button>${q.flash&&!calm(q)?`<button class="btn" id="lagain" aria-label="${esc(tt('Revoir le mot'))}">👁️${test?` <b class="lleft">2</b>`:''}</button>`:''}</div>`+(q.opts.every(o=>o.pic)
   ?`<div class="lpics${q.sc?' sc':''}">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="${j+1}">${o.h}</button>`).join('')}</div>`
   // SON-27: in « Écoute et comprends » every written answer can be heard too (it checks what she understood, not how she reads)
   :`<div class="lwords gq">${q.opts.map((o,j)=>{const b=`<button class="gc" data-j="${j}"><span>${o.h}</span></button>`;return q.id==='ecoute'&&!o.pic&&voxHas(sayable(o.t),pk.code)?`<div class="gopt">${b}<button class="hear" data-lsay="${esc(o.t)}" aria-label="${esc(tt('Écouter {x}',{x:o.t}))}">🔊</button></div>`:b}).join('')}</div>`);
  else if(id==='mot-image')h=`<div class="lword">${pk.word(q.t,k)}</div><div class="lpics">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="${j+1}">${pe(o.e)}</button>`).join('')}</div>`;
  else if(id==='image-mot')h=`<div class="lbig" aria-hidden="true">${pe(q.t.e)}</div><div class="lwords">${q.opts.map((o,j)=>`<button class="gc" data-j="${j}"><span>${pk.word(o,k)}</span></button>`).join('')}</div>`;
  else if(id==='phrase-image'&&q.rev)h=`<div class="lpics sc lone"><span class="lpic">${q.pic}</span></div><div class="lsopts">${q.opts.map((o,j)=>`<button class="lsopt" data-j="${j}">${sent(o.t)}</button>`).join('')}</div>`;
  else if(id==='phrase-image')h=`<div class="lsent">${sent(q.s)}</div><div class="lpics sc">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="${j+1}">${o.h}</button>`).join('')}</div>`;
  else if(id==='vocab')h=`<div class="lq"><span>${esc(q.Q)}</span><button class="btn" id="lqsay" aria-label="${esc(tt('Réécouter la question'))}">🔊</button></div>
   <div class="lpics">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="${j+1}">${pe(o.e)}</button>`).join('')}</div>`;
  else if(id==='ecrire')h=`${q.copy?`<div class="lcopy"><span class="lcopyt">${esc(tt('Recopie le mot :'))}</span><b class="lmodel">${esc(pk.plain(q.t.w))}</b></div>`:''}<div class="lbig lsm" aria-hidden="true">${pe(q.t.e)}</div><div class="row" style="justify-content:center"><button class="btn big" id="lhear">🔊 ${tt('Réécouter le mot')}</button></div>
   <div class="lline lspell" id="lline"></div><div class="lbank lspell">${q.o.map((o,j)=>`<button class="ltile" data-j="${j}">${esc(o.x.t)}</button>`).join('')}</div>
   <div class="row" style="justify-content:center"><button class="btn" id="lundo">↩️ ${tt('Retirer la dernière lettre')}</button><button class="btn main big" id="lok" disabled>${tt('Valider ✓')}</button></div>`;
  else if(id==='texte'){const T=q.tx;
   h=`<div class="ltext${q.Q.find?' lfind':''}" id="ltext"><p class="lttl">${pk.tok({t:T.title},k)}</p>${T.s.map((x,n)=>q.Q.find?`<button class="lts" data-s="${n}" data-j="${n}">${sent(x.w)}</button>`:`<span class="lts" data-s="${n}">${x.w.map(tk(x.w)).map((h,j)=>`<span class="ltk" data-w="${j}">${h}</span>`).join(pk.sp)}</span>`).join(' ').replace(/ (?=(?:<[^>]*>)*[:;!?»])/g,'\u00a0')}</div>
   <div class="lq"><span>${esc(q.Q.q)}</span><button class="btn" id="lqsay" aria-label="${esc(tt('Réécouter la question'))}">🔊</button></div>`+(q.Q.find?`<p class="lhint">${esc(tt('Touche la phrase du texte qui donne la réponse.'))}</p>`:q.Q.pic
    ?`<div class="lpics tx">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="${j+1}">${pe(wordOf(o).e)}</button>`).join('')}</div>`
    :`<div class="lwords tx">${q.opts.map((o,j)=>`<button class="gc" data-j="${j}"><span>${pk.tok({t:o},k)}</span></button>`).join('')}</div>`)}
  else h=`<div class="lline" id="lline"${looseEnd(q)?` data-end="${looseEnd(q)}"`:''}></div><div class="lbank">${q.o.map((o,j)=>`<button class="ltile" data-j="${j}"${q.dot&&o.x.t==='.'?' data-dot="1"':''}>${tk(q.w)(orderTile(q)(o.x))}</button>`).join('')}</div>
   <div class="row" style="justify-content:center"><button class="btn" id="lundo">↩️ ${tt('Retirer le dernier mot')}</button><button class="btn main big" id="lok" disabled>${tt('Valider ✓')}</button></div>`;
  view().innerHTML=`<div class="lwrap${pk.han?' lhan':''}${lPlain(pk,k)}">${top(q)+h}</div><div class="fb" id="fb"></div>`;
  const say=sayQ(q);$('lsay').onclick=()=>sayUI(say);
  // Glums (21 Dec): each instruction is read aloud once per Test or exercise, the first time its kind of question
  // comes; after that only the 🔊 button reads it again
  // a question on a text is read aloud each time (it checks what she understood, not how she reads the question);
  // its instruction then only plays from its 🔊 button
  // the generic questions: the whole question is said each time (an oral exercise is nothing without it); a flash
  // word hides after its time, the 👁️ button shows it again for the same time
  // SON-11: q.say may be a list, said one after the other with a short pause (the sound to find, alone, then the word)
  if(q.g){const askOk=q.ask&&voxHas(sayable(q.ask),uiVoice()),sq0=()=>!q.say?(q.ask?Promise.resolve():sayUI(say)):Array.isArray(q.say)?q.say.reduce((P,t,n)=>P.then(()=>alive&&qs[i]===q?(n?new Promise(r=>setTimeout(r,t.length<4||q.say[n-1].length<4?600:350)):Promise.resolve()).then(()=>alive&&qs[i]===q&&speak(t,pk.code,.8)):null),Promise.resolve()):speak(q.say,pk.code,.8),
   // CON-178: q.ask = what to do, in the language of the app, before what she must hear; said once per series, then by the button; never by the device's voice
   sq=ev=>{if(!askOk||!ev&&asked.has(q.ask)&&!hearAll())return sq0();asked.add(q.ask);return sayUI(q.ask).then(()=>alive&&qs[i]===q?sq0():null)};
   view().querySelectorAll('[data-lsay]').forEach(b=>b.onclick=()=>speak(b.dataset.lsay,pk.code,.8));$('lqsay').onclick=sq;if(!G.demo)aloneStart(view().querySelector('.lwords'),pk.code); // CON-196
   setTimeout(()=>{if(alive&&qs[i]===q&&!G.demo)sq()},250);
   if(q.flash&&!calm(q)&&!G.demo){const fl=()=>{const w=view().querySelector('.lflash');if(!w)return;w.classList.remove('gone');setTimeout(()=>{if(alive&&qs[i]===q)w.classList.add('gone')},q.flash)};
    // CON-113 (atelier 10): the word waits until she is ready and touches « Montre le mot »; then it shows for its time
    const fw=view().querySelector('.lflash'),ag=$('lagain');if(fw){fw.classList.add('gone');ag.hidden=true;fw.insertAdjacentHTML('afterend',`<button class="btn main big lready" id="lready">${esc(tt('Montre le mot'))}</button>`);
     $('lready').onclick=()=>{$('lready').remove();ag.hidden=false;sfx('pop');t0=Date.now();fl()}}
    // JEU-51 (Glums 22/12): in a Test the word comes back 2 times at most; the button shows how many are left
    let left=2;$('lagain').onclick=()=>{if(test){if(left<=0)return;left--;const b=$('lagain');b.querySelector('.lleft').textContent=left;if(!left)b.disabled=true}fl()}}}
  else if(id==='texte'||id==='vocab'){const sq=()=>speak(id==='vocab'?q.Q:q.Q.q,pk.code,.8);$('lqsay').onclick=sq;setTimeout(()=>{if(alive&&qs[i]===q&&!G.demo)sq()},250)}
  // the word to write is said each time (that is the question); the instruction only from its 🔊 button
  else if(id==='ecrire'){const sw=()=>speak(pk.plain(q.t.w),pk.code,.8);$('lhear').onclick=sw;setTimeout(()=>{if(alive&&qs[i]===q&&!G.demo)sw()},250)}
  else if(!G.demo&&(!said.has(id)||hearAll())){said.add(id);setTimeout(()=>{if(alive)sayUI(say)},250)}
  t0=Date.now();
  if(id==='ordre'||id==='ecrire'||q.tiles)wireOrder(q,id==='ecrire');else view().querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>answer(+b.dataset.j,b))};
 function wireOrder(q,letters){const placed=[],line=$('lline'),need=letters?1:q.tiles?q.w.length:q.o.length,tile=o=>letters?esc(o.x.t):o.x.h||tk(q.w)(orderTile(q)(o.x));
  const paint=()=>{const v=$('lok');if(v)v.disabled=placed.length<need;line.innerHTML=placed.map((j,n)=>`<button class="ltile" data-p="${n}">${tile(q.o[j])}</button>`).join('');
   view().querySelectorAll('.lbank .ltile').forEach(b=>b.classList.toggle('gone',placed.includes(+b.dataset.j)));
   line.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{if(locked)return;placed.splice(+b.dataset.p,1);paint()})};
  view().querySelectorAll('.lbank .ltile').forEach(b=>b.onclick=()=>{if(locked)return;const j=+b.dataset.j;if(placed.includes(j))return;placed.push(j);sfx('pop');paint()});
  // Glums (4.70): she checks herself with « Valider », once every word is placed; nothing is judged before
  // (letters: she may leave some tiles, the word is right when its letters are all there, in order, and nothing more)
  $('lok').onclick=()=>{if(locked||placed.length<need)return;// CON-84: the full stop is a label too (q.dot). Every word right but no full stop at the end: she is told so, her words
   // stay in place and she adds it; it is not a mistake
   const isDot=j=>!!q.dot&&q.o[j].x.t==='.',ws=placed.filter(j=>!isDot(j)),also=q.id==='ordre'&&ORDER_ALSO[q.t.p]||[],words=ws.length===q.w.length&&(ws.every((j,n)=>q.o[j].x.t===q.w[n].t)||!!also.length&&also.includes(noEnd(ws.map(j=>noEnd(pk.plain(q.o[j].x.t))).join(pk.sp))+q.t.p.slice(-1))),end=!q.dot||isDot(placed[placed.length-1]);
   if(words&&!end){const m=tt('Tes mots sont justes ! Mets le point à la fin.');if(!$('ldot'))line.insertAdjacentHTML('afterend',`<div class="say ldot" id="ldot">${esc(m)}</div>`);sayUI(m);
    if(ws.length<placed.length){placed.splice(0,placed.length,...ws);paint()}
    view().querySelectorAll('.lbank .ltile').forEach(b=>b.classList.toggle('lcall',isDot(+b.dataset.j)));return}
   const good=words&&end;if($('ldot'))$('ldot').remove();line.classList.add(good?'ok':'no');
   // CON-112: the copy is not judged: right, the same word comes back without its model; wrong, she tries again
   if(letters&&q.copy){locked=true;const m=good?tt('Bravo ! Maintenant, écris-le sans le modèle.'):tt('Regarde bien le modèle, lettre après lettre.');
    $('fb').innerHTML=`<div class="say ${good?'ok':'no'}">${esc(m)}</div>`;if(UIL==='zh'||voxHas(m,UI_VOICE))sayUI(m); /* SON-30: written only until it is recorded */if(good){sfx('good');store.set(copyKey(pk),(+store.get(copyKey(pk),0)||0)+1)}
    const at=i,tries=q.copyTry=(q.copyTry||0)+(good?0:1);setTimeout(()=>{if(!alive||i!==at)return;if(good||tries>=2){q.copy=0;draw()}else{locked=false;line.classList.remove('no');placed.length=0;paint();$('fb').innerHTML=''}},good?1800:1500);return}
   answer(good?1:0,null,good,placed.map(j=>pk.plain(q.o[j].x.t)).join(letters?'':pk.sp).replace(/ \./g,'.'))};
  $('lundo').onclick=()=>{if(locked||!placed.length)return;placed.pop();paint()}}
 // the right answer of a question, written and said, for its correction and for the example (JEU-89)
 const okOpt=(q,n)=>q.g?n===q.r:q.id==='phrase-image'?q.opts[n].ok:q.id==='texte'?q.opts[n]===q.right:q.opts[n]===q.t;
 function fixOf(q){const id=q.id;
  // a text: the sentence that holds the answer lights up in the text, and it is what the voice says
  const fs=id==='texte'&&q.Q.fix>=0?q.tx.s[q.Q.fix]:null;
  // 4.121.1 (P0, Glums 2026-12-22): a generic question (q.g) has no word q.t: reading q.t.w here stopped the answer,
  // the screen stayed on the right answer with no way on (Test and exercise alike)
  const toks=q.g?[]:id==='vocab'?q.fx:id==='ordre'?q.w:id==='phrase-image'?q.s:id==='texte'?(fs?fs.w:[{t:q.right}]):[{t:q.t.w,py:q.t.py,k:k}];
  const fixHTML=q.g?q.fix.h:id==='texte'&&q.Q.find?fs.w.map(t=>pk.tok(Object.assign({},t,{k}),k)).join(pk.sp):id==='texte'?(q.Q.pic?pe(wordOf(q.right).e)+' ':'')+pk.tok({t:q.right},k):(id==='vocab'?pe(q.t.e)+' ':'')+toks.map(t=>pk.tok(Object.assign({},t,{k}),k)).join(pk.sp),fixSay=q.g?q.fix.say:plainOf(toks);
  return{fs,fixHTML,fixSay}}
 function answer(j,el,orderOk,orderTxt){if(locked)return;locked=true;const q=qs[i],id=q.id;ms+=Math.min(60000,Date.now()-t0);
  const isOk=n=>okOpt(q,n);
  const byTiles=id==='ordre'||id==='ecrire'||!!q.tiles,right=byTiles?!!orderOk:isOk(j);beep(right);
  // TEC-56: every answer in the usage journal, as in the other subjects (question key = language, exercise and word, never what she typed)
  if(typeof track==='function')track('reponse',{c:'lecture',k:(pk.code+'|'+id+':'+String(q.t&&q.t.w||q.right||'')).slice(0,40),r:right,sec:Math.round(Math.min(60000,Date.now()-t0)/1000),m:test?'test':'ex',cor:q.again===1?1:0});
  // CON-65: her own correction after a wrong answer (q.again 1) changes nothing to the score; she just sees she fixed it
  if(q.again===1){if(right){if(q.show){help++;q.helped=1}if(el&&!byTiles)el.classList.add('ok');$('fb').innerHTML=`<div class="say ok">${q.show?tt('Bravo, tu as trouvé !'):tt('Bravo, tu as corrigé ton erreur !')}</div>`;const at=i;setTimeout(()=>{if(alive&&i===at)next()},1600);return}q.again=2}
  else{res[i]=right;if(right)ok++}
  if(!right){const w=view().querySelector('.lwrap');if(w)w.classList.remove('lplain1','lplain2')} // CON-110
  if(!right&&!test){sameShow(q,pk,j);readShow(q,pk)} // CON-111, CON-91
  const helped=!right&&!test&&!!q.show&&!q.again&&typeof fixWait==='function';
  if(!byTiles)view().querySelectorAll('[data-j]').forEach(b=>{const n=+b.dataset.j,good=isOk(n);
   if(n===j)b.classList.add(right?'ok':'no');if(!right&&good&&!helped)b.classList.add('ok')});
  const d=view().querySelectorAll('.dot')[i];if(d)d.classList.add(right?'ok':'no');
  // the correction always shows the pinyin (she needs to hear and see the right answer)
  const {fs,fixHTML,fixSay}=fixOf(q);
  // CON-84: right or wrong, the words that gave the answer light up in the text (the whole sentence when it says it in other words)
  if(fs){const el=view().querySelector(`#ltext [data-s="${q.Q.fix}"]`),on=clue(q.tx,q.Q);if(el){if(!right||!on.length&&!q.Q.find)el.classList.add('lhl');
   on.forEach(n=>{const w=el.querySelector(`[data-w="${n}"]`);if(w)w.classList.add('lclue')})}}
  if(test){if(right)battleHit();else battleMiss(lang+'|'+id);if(R)runTick(R,i+1,ok,res.map(x=>x?'1':'0').join(''),ms/1000)}
  if(!right&&typeof logError==='function'&&q.g&&q.again!==2)logError('lecture',exOfQ(q).title(),[].concat(q.say||q.Q).join(' '),q.tiles?orderTxt:q.opts[j].t,q.tiles?q.w.map(t=>t.t).join(' ')+(q.dot?'.':''):q.opts[q.r].t,test,pk.code);
  else if(!right&&!q.g&&typeof logError==='function'){const you=byTiles?orderTxt:id==='phrase-image'?'':id==='vocab'?pk.plain(q.opts[j].w):id==='texte'?(q.Q.find?(q.tx.s[j]||{}).p:pk.plain(q.opts[j])):id==='image-mot'?pk.plain(q.opts[j].w):q.opts[j].e;
   logError('lecture',exOfQ(q).title(),id==='texte'?q.tx.p+' : '+q.Q.q:id==='vocab'?q.Q+' ('+q.opts.map(o=>pk.plain(o.w)).join(', ')+')':id==='image-mot'||id==='ecrire'?q.t.e:id==='mot-image'?pk.plain(q.t.w):fixSay,you,id==='texte'?(q.Q.find?fs.p:pk.plain(q.right)):fixSay,test,pk.code)}
  if(right){$('fb').innerHTML=`<div class="say ok">${tt('Bravo !')}</div>`;const at=i,w=byTiles?1500:fs&&!q.Q.find?2200:1100; // JEU-150: in a fight, the effect is seen to the end, like in the other subjects
   setTimeout(()=>{if(alive&&i===at){if(test&&typeof battle!=='undefined'&&battle&&battle.dead)finish();else next()}},w+(test&&typeof hitWait==='function'?hitWait(w):0));return}
  if(helped)return teach(q);
  const redo=G.on&&!q.again; // JEU-89: explained, then the same question again
  $('fb').innerHTML=`<div class="corr"><div class="say no">${tt('Pas tout à fait')}</div><div class="lfix ${pk.han?'lhan':''}">${fixHTML}</div></div><button class="btn main big" id="nx">${redo?tt('À toi !'):i===qs.length-1?tt('Fini ★'):tt('Suivant ▶')}</button>`;
  const sayFix=()=>alive?speak(fixSay,pk.code,.8):null;
  if(typeof fixWait==='function')fixWait($('nx'),sayFix);else setTimeout(sayFix,450);$('nx').onclick=redo?()=>{hush();q.again=1;draw()}:next;if(typeof fixCard==='function')fixCard('lecture');else $('fb').scrollIntoView({block:'nearest',behavior:'smooth'})
  // CON-65: after a wrong dictation with labels, she may write the sentence again herself (not scored)
  if(q.tiles&&!test&&!q.again&&!redo&&$('nx')){$('nx').insertAdjacentHTML('beforebegin',`<button class="btn big" id="lretry">✏️ ${esc(tt('Je corrige'))}</button>`);
   $('lretry').onclick=()=>{if(typeof hush==='function')hush();q.again=1;draw()}}}
 /* CON-81 (« après une erreur, Gribouille montre comment faire, puis l'enfant réessaie »), in an exercise only, first on
    « where do you hear the sound »: the right box is not given away; the narrator says the word slowly while its
    syllables light up one after the other, she answers the same question again, then a near one, where the sound is in
    another syllable, takes the place of a later question. The score keeps her first answer. */
 // SON-31 (Glums 26/12: « quand l'enfant apprend, c'est la narratrice, pas Gribouille »): the narrator alone, from the first
 // sentence to the last, which is said as it is written; written only as long as it has no recording
 const tell=t=>UIL==='zh'||voxHas(t,UI_VOICE)?speak(t,UI_VOICE,.9):Promise.resolve();
 function teach(q){const D=q.show,rate=.5;if(D.syl==='same')return teachSame(q);if(D.syl)return teachSyl(q);
  $('fb').innerHTML=`<div class="fixc gshow"><div class="gstx"><div class="ld">${tt('Regarde et écoute.')}</div>
   <div class="gsyls">${D.S.map((y,m)=>`<span class="gsy" data-m="${m}"><b>${esc(y)}</b><i></i></span>`).join('')}</div><div class="wh" id="gswh">&nbsp;</div></div></div>`;
  const old=view().querySelector('.lwords');if(old)old.remove(); // the demonstration takes the place of the boxes, she gets them back to answer again
  const card=view().querySelector('.gshow'),b=document.createElement('div');b.className='row gsrow';b.innerHTML=`<button class="btn" id="gsre">🔊 ${tt('Encore')}</button><button class="btn main big" id="gsgo">${tt('À toi !')}</button>`;card.appendChild(b);
  const E=[...card.querySelectorAll('.gsy')],wait=t=>new Promise(r=>setTimeout(r,t)),here=()=>alive&&qs[i]===q&&document.body.contains(card);
  const demo=async()=>{E.forEach(x=>x.className='gsy');$('gswh').innerHTML='&nbsp;';await tell(tt('Regarde et écoute.'));if(!here())return;await wait(250);
   const len=D.S.map(y=>Math.max(2,y.length)),sum=len.reduce((a,c)=>a+c,0),ms=Math.max(1300,D.S.length*650);let t=120;
   E.forEach((x,m)=>{setTimeout(()=>{if(here()){E.forEach(z=>z.classList.remove('now'));x.classList.add('now')}},t);t+=ms*len[m]/sum});
   await Promise.all([speak(D.w,pk.code,rate),wait(t)]);if(!here())return;E.forEach(x=>x.classList.remove('now'));E[D.j].classList.add('hit');
   const say=tt('Le son est ici.');$('gswh').textContent=say;await wait(200);if(here())await tell(say);if(here())await speak(D.s,pk.code,.8)};
  const go=$('gsgo');fixWait(go,demo);go.onclick=()=>{hush();q.again=1;draw()};$('gsre').onclick=()=>{hush();fixWait(go,demo)};
  // the near question: the same sound in another syllable, among the questions to come or a new one
  if(!q.near){const far=x=>x.show&&x.show.s===D.s&&x.show.j!==D.j,keys=new Set(qs.map(x=>x.key));let n=qs.findIndex((x,m)=>m>i&&far(x)),nq=n>0?qs.splice(n,1)[0]:null;
   if(!nq&&i+1<qs.length){nq=GQ.sons.make(pk,k).find(x=>far(x)&&!keys.has(x.key)&&(!clipsKnown()||gqHeard(pk,x)));if(nq){nq.id=q.id;nq.g=1;let last=qs.length-1;qs.splice(last,1)}}
   if(nq){nq.near=1;qs.splice(i+1,0,nq)}}
  requestAnimationFrame(()=>card.scrollIntoView({block:'nearest',behavior:'smooth'}))}
 /* CON-91 (25/12): the same help in two more exercises, in French. « How many syllables »: the syllables light up one
    by one while the narrator says the word slowly, each one gets its number; « read the word, find the picture »: the
    written word lights up syllable by syllable while she reads it. Then the same question again; the score keeps her
    first answer. What is written is also said (SON-31). */
 function teachSyl(q){const D=q.show,rate=.5,count=D.syl==='count';
  $('fb').innerHTML=`<div class="fixc gshow"><div class="gstx"><div class="ld">${tt('Regarde et écoute.')}</div>
   <div class="gsyls">${D.S.map((y,m)=>`<span class="gsy" data-m="${m}"><b>${esc(y)}</b>${count?'<em class="gsn">&nbsp;</em>':''}<i></i></span>`).join('')}</div><div class="wh" id="gswh">&nbsp;</div></div></div>`;
  view().querySelectorAll('.lwords,.lpics').forEach(x=>x.remove());
  const card=view().querySelector('.gshow'),b=document.createElement('div');b.className='row gsrow';b.innerHTML=`<button class="btn" id="gsre">🔊 ${tt('Encore')}</button><button class="btn main big" id="gsgo">${tt('À toi !')}</button>`;card.appendChild(b);
  const E=[...card.querySelectorAll('.gsy')],wait=t=>new Promise(r=>setTimeout(r,t)),here=()=>alive&&qs[i]===q&&document.body.contains(card),n=D.S.length;
  const demo=async()=>{E.forEach(x=>{x.className='gsy';const c=x.querySelector('.gsn');if(c)c.innerHTML='&nbsp;'});$('gswh').innerHTML='&nbsp;';await tell(tt('Regarde et écoute.'));if(!here())return;await wait(250);
   const len=D.S.map(y=>Math.max(2,y.length)),sum=len.reduce((a,c)=>a+c,0),ms=Math.max(1300,n*650);let t=120;
   E.forEach((x,m)=>{setTimeout(()=>{if(!here())return;E.forEach(z=>z.classList.remove('now'));x.classList.add('now');const c=x.querySelector('.gsn');if(c)c.textContent=String(m+1)},t);t+=ms*len[m]/sum});
   await Promise.all([speak(D.w,pk.code,rate),wait(t)]);if(!here())return;E.forEach(x=>{x.classList.remove('now');x.classList.add('hit')});
   const say=count?pl(n,tt('Il y a {n} syllabe.',{n}),tt('Il y a {n} syllabes.',{n})):tt('On lit une syllabe après l’autre.');$('gswh').textContent=say;await wait(200);if(here())await tell(say)};
  const go=$('gsgo');fixWait(go,demo);go.onclick=()=>{hush();q.again=1;draw()};$('gsre').onclick=()=>{hush();fixWait(go,demo)};
  requestAnimationFrame(()=>card.scrollIntoView({block:'nearest',behavior:'smooth'}))}
 /* CON-111 (25/12): she took « riz » for « rat ». Both words with their picture, the sound after the common start in
    colour; the narrator reads each word and its sound (clips of the words and of the single sounds, already recorded),
    then the same question again, then two other words that start the same take the place of a later question. */
 function teachSame(q){const D=q.show,o=[D.a,D.b],hl=(x,v)=>{const w=plainW(x.w),n=D.on.length;return`${esc(w.slice(0,n))}<span class="gsv">${esc(w.slice(n,n+v.length))}</span>${esc(w.slice(n+v.length))}`};
  $('fb').innerHTML=`<div class="fixc gshow gsame"><div class="gstx"><div class="ld">${tt('Regarde et écoute.')}</div>
   <div class="gsyls">${o.map((x,m)=>`<span class="gsy" data-m="${m}"><span class="gspic">${pe(x.e)}</span><b>${hl(x,D.v[m])}</b></span>`).join('')}</div><div class="wh" id="gswh">&nbsp;</div></div></div>`;
  view().querySelectorAll('.lpics').forEach(x=>x.remove());
  const card=view().querySelector('.gshow'),b=document.createElement('div');b.className='row gsrow';b.innerHTML=`<button class="btn" id="gsre">🔊 ${tt('Encore')}</button><button class="btn main big" id="gsgo">${tt('À toi !')}</button>`;card.appendChild(b);
  const E=[...card.querySelectorAll('.gsy')],wait=t=>new Promise(r=>setTimeout(r,t)),here=()=>alive&&qs[i]===q&&document.body.contains(card);
  const demo=async()=>{E.forEach(x=>x.className='gsy');$('gswh').innerHTML='&nbsp;';await tell(tt('Regarde et écoute.'));if(!here())return;
   for(let m=0;m<2;m++){await wait(250);if(!here())return;E.forEach(z=>z.classList.remove('now'));E[m].classList.add('now');
    await speak(pk.plain(o[m].w),pk.code,.6);if(!here())return;await wait(200);if(voxHas(D.v[m],pk.code))await speak(D.v[m],pk.code,.8);if(!here())return}
   E.forEach(x=>x.classList.remove('now'));E[0].classList.add('hit');
   const say=tt('Ces deux mots commencent pareil. Écoute bien le son d’après.');$('gswh').textContent=say;await wait(200);if(here())await tell(say)};
  const go=$('gsgo');fixWait(go,demo);go.onclick=()=>{hush();q.again=1;draw()};$('gsre').onclick=()=>{hush();fixWait(go,demo)};
  if(!q.near&&i+1<qs.length){const P=wordsAt(pk,k).filter(x=>x!==D.a&&x!==D.b&&!qs.some(y=>y.t===x)),C=shuffle(P.map(x=>[x,sameStart(x)]).filter(c=>c[1]));
   const pair=(on)=>{for(const [x,s1] of C){if(on&&s1.on!==on)continue;const y=C.find(([z,s2])=>z!==x&&z.e!==x.e&&s2.on===s1.on&&s2.v!==s1.v&&!twin(z,x));if(y)return[x,y[0]]}return null};
   const ab=pair(D.on)||pair(null);
   if(ab){const [a2,b2]=ab,more=traps(pk,a2,wordsAt(pk,k).filter(x=>x!==b2),2);
    if(more.length===2){qs.splice(qs.length-1,1);qs.splice(i+1,0,Object.assign(finishQ({id:q.id,t:a2,opts:shuffle([a2,b2,...more])}),{near:1}))}}}
  requestAnimationFrame(()=>card.scrollIntoView({block:'nearest',behavior:'smooth'}))}
 // JEU-89: the first question, solved in front of her; it comes back last, for her
 function demo(){draw();locked=true;const q=qs[0],id=q.id,{fs,fixHTML,fixSay}=fixOf(q),L=[].concat(q.g?q.say||q.ask||sayQ(q):id==='texte'?q.Q.q:id==='vocab'?q.Q:id==='ecrire'?pk.plain(q.t.w):sayQ(q)),lang2=q.g&&q.say||['texte','vocab','ecrire'].includes(id)?pk.code:UI_VOICE,here=()=>alive&&G.demo;
  const lok=$('lok');if(lok)lok.closest('.row').hidden=true;
  guideDemo('lecture',{ask:()=>L.reduce((p,t)=>p.then(()=>here()?speak(t,lang2,.8):null),Promise.resolve()),fix:()=>here()?speak(fixSay,pk.code,.8):null,corr:`<div class="lfix ${pk.han?'lhan':''}">${fixHTML}</div>`,
   mark(){if(q.opts)view().querySelectorAll('[data-j]').forEach(b=>{if(okOpt(q,+b.dataset.j))b.classList.add('ok')});const e=fs&&view().querySelector(`#ltext [data-s="${q.Q.fix}"]`);if(e)e.classList.add('lhl')},
   start(){G.demo=false;qs.push(qs.shift());if(q.copy){q.copy=0;if(qs[0].id==='ecrire')qs[0].copy=1}draw()}})}
 function next(){if(typeof hush==='function')hush();i++;if(i<qs.length&&!(M.levels&&trialStuck()))draw();else finish()}
 function finish(){const n=res.filter(x=>x!=null).length,secs=Math.round(ms/1000);
  // PAR-55: listened to (Écoute et comprends) and read alone (a text, a sentence and its picture) told apart for the parents
  const K={};qs.forEach((q,j)=>{const m={ecoute:'ec',texte:'lu','phrase-image':'ph',ordre:'ph','mot-image':'mo','image-mot':'mo',flash:'mo'}[q.id]||'';if(!m||(res[j]==null&&!q.helped))return;const e=K[m]||(K[m]=[0,0,0]);e[0]++;if(res[j])e[1]++;if(q.helped)e[2]++});
  if(typeof sessionDone==='function')sessionDone('lecture',test,n,ok,secs,lang,help,Object.keys(K).length?K:null);
  if(test)return battleEnd(ok,n,()=>testPage(lang),'#lecture','',lang);
  M.done(ok,n,ms)}
 if(i>=qs.length)return finish();
 if(G.demo)demo();else draw()}

// An exercise: 10 questions of one kind at her level of that exercise, in the language chosen on the page.
function run(id){const pk=P(),E=exOf(pk).find(e=>e.id===id);if(!E)return menu();
 const k=stepFor(pk,id),L=lastOf(pk);header(E.title(),'#lecture/exercice');
 const guide=cdHelp('lecture',pk.code+'|'+id); // JEU-89
 const go1=f=>typeof whyCard==='function'?whyCard('lecture',pk.code+'|'+id,E.title(),f):f(); // JEU-207
 go1(()=>play(pk,lSeries(pk,id,k),k,{id,guide,done(ok,n,ms){const good=ok/n>=.8,cur=+store.get(lvKey(pk,id),-1);let msg='';window._exLv=null;const lvl=()=>{const f=firstStep(pk,id);exLevel(k-f,L-f,good,cur-f)};
  if(cur>k&&k<L&&cdPending('lecture',pk.code+'|'+id)); // a nap below her own level of the exercise never lowers it
  else if(good&&k<L){store.set(lvKey(pk,id),k+1);lvl()}
  else{lvl();if(good){if(cur>L)msg=`<p class="lvlmove up">${tt('Exercice déjà maîtrisé : bonne révision !')}</p>`;else store.set(lvKey(pk,id),L+1)}
   else msg=lvlAim(n,k>=L,cur>L)}
  // one more done for a monster asleep in this language (the exercises of the kinds she missed in the fight)
  const cd=typeof cdAfter==='function'?cdAfter('lecture',pk.code+'|'+id,ok,n):'';
  const avg=Math.round(ms/n/100)/10,log=store.get('devoirs-local.lect.log',[]);log.push({d:new Date().toISOString().slice(0,10),lang:pk.code,id,k,ok,n,s:avg});store.set('devoirs-local.lect.log',log.slice(-60));
  endCard(ok,n,'lecture',id,()=>run(id),'#lecture/exercice',cd&&(guide||ok/n<CD_MIN)?cd:cd+msg)}}))}

/* ---------- Tests (4.80): the monsters of Lecture, one row per language like the dictation ---------- */
// 15 questions mixing the exercises the language offers at the monster's step (each kind in turn, half on what the
// step brings); past the last step every step is revised. A word, a picture sentence or a sentence to put in order
// comes once only (a Test never repeats a question, Glums): the key is the word, whatever the kind.
const qKeyOf=q=>q.g?'g:'+q.key:q.id==='mot-image'||q.id==='image-mot'||q.id==='ecrire'?'w:'+q.t.p:q.id==='phrase-image'?'p:'+q.src.join('|'):q.id==='texte'?'x:'+q.tx.p+'|'+q.qi:q.id==='vocab'?'v:'+q.c+'|'+q.f+'|'+q.t.p:'s:'+q.t.p;
function specOf(q){if(q.g){const g=Object.assign({},q);delete g.spec;delete g.k;delete g.type;return{x:q.id,g}}if(q.id==='vocab')return{x:q.id,c:q.c,f:q.f,t:q.t.p,o:q.opts.map(o=>o.p)};if(q.id==='ecrire')return{x:q.id,t:q.t.p,o:q.o.map(y=>y.x.t)};if(q.id==='texte')return{x:q.id,t:q.tx.p,q:q.qi,o:q.Q.find?[]:q.opts.map(a=>q.Q.a.indexOf(a))};if(q.id==='phrase-image')return{x:q.id,s:q.src,o:q.srcs,r:q.rev?1:undefined};if(q.id==='ordre')return{x:q.id,t:q.t.p,o:q.o.map(y=>y.i)};return{x:q.id,t:q.t.p,o:q.opts.map(o=>o.p)}}
// CON-111: the start of a written word (its first consonants) and the vowel letters right after: « rat » = r + a
const SAME_V='aeiouyàâéèêëîïôûùœ';
function sameStart(x){const w=plainW(x.w).toLowerCase(),m=w.match(new RegExp(`^([^${SAME_V}]+)([${SAME_V}]+)`));return m&&/^[a-zç]+$/.test(m[1])?{on:m[1],v:m[2]}:null}
// « read the word »: she took a word that starts the same as the right one, with another sound after (rat, riz)
function sameShow(q,pk,j){if(q.id!=='mot-image'||q.show||!q.t||!pk||pk.code!=='fr-FR'||!q.opts||!q.opts[j]||q.opts[j]===q.t)return;
 const A=sameStart(q.t),B=sameStart(q.opts[j]);if(A&&B&&A.on===B.on&&A.v!==B.v)q.show={syl:'same',a:q.t,b:q.opts[j],on:A.on,v:[A.v,B.v]}}
// CON-91: « read the word » in French gets Gribouille's help after a mistake (teachSyl), whatever built the question
function readShow(q,pk){if(q.id!=='mot-image'||q.show||!q.t||!pk||pk.code!=='fr-FR'||!oralOf(q.t))return;const S=sylHeard(q.t.w);if(S.length>1)q.show={w:q.t.p,S:S.map(heardTxt),syl:'read'}}
function finishQ(q){q.k=qKeyOf(q);q.type='lect';q.spec=specOf(q);return q}
function makeQ(pk,sp){const W=p=>pk.words.find(x=>x.p===p);
 if(sp.g)return GQ[sp.x]&&Array.isArray(sp.g.opts)?finishQ(Object.assign({},sp.g,{id:sp.x,g:1})):null;
 if(sp.x==='vocab'){const t=W(sp.t),opts=(sp.o||[]).map(W);if(!t||!VOC_CAT[sp.c]||opts.length!==4||opts.some(o=>!o))return null;return finishQ(Object.assign(vocMake(sp.c,sp.f,t,opts),{id:'vocab'}))}
 if(sp.x==='ecrire'){const t=W(sp.t);if(!t||!Array.isArray(sp.o))return null;return finishQ(Object.assign(spellQ(pk,t,sp.o),{id:'ecrire'}))}
 if(sp.x==='texte'){const t=(pk.texts||[]).find(x=>x.p===sp.t);if(!t||!t.qs[sp.q])return null;
  // CON-78: « touch the sentence » has no answers to put back in order (a Test saved before the fix holds -1 for each sentence)
  if(!t.qs[sp.q].find&&(sp.o.length!==t.qs[sp.q].a.length||sp.o.some(i=>i<0)))return null;return finishQ(Object.assign(textQ(t,sp.q,sp.o),{id:'texte'}))}
 if(sp.x==='mot-image'||sp.x==='image-mot'){const t=W(sp.t),opts=sp.o.map(W);if(!t||opts.some(o=>!o))return null;return finishQ({id:sp.x,t,opts})}
 if(sp.x==='phrase-image'){const [a,rel,b]=[W(sp.s[0]),sp.s[1],W(sp.s[2])];if(!a||!b)return null;const opts=sp.o.map(([x,r,y])=>[W(x),r,W(y)]);if(opts.some(o=>!o[0]||!o[2]))return null;
  if(sp.r)return finishQ(Object.assign(revQ(pk,a,rel,b,opts,false),{id:sp.x}));
  return finishQ({id:sp.x,s:pk.sent(a,rel,b),src:sp.s,srcs:sp.o,opts:opts.map(o=>({h:pic(...o),ok:o[0]===a&&o[1]===rel&&o[2]===b}))})}
 const t=pk.sentences().find(x=>x.p===sp.t);if(!t||sp.o.length!==t.w.length)return null;return finishQ({id:'ordre',t,w:t.w,o:sp.o.map(i=>({x:t.w[i],i}))})}
const N_TEST=15;
// JEU-154: the grand boss (year) takes each exercise at several steps, from the first one to the last: the whole year again
// JEU-141: a few questions on what step k brings (testMix), the others built as at the step before, the one she has beaten.
// rev = past the last step (nothing new): every question on the steps she knows.
const isNew=(pk,q,k)=>testFirst(pk,q.id)===k||(q.id==='vocab'?vocTier(k)>vocTier(k-1)&&VOC_TIER[vocTier(k)].includes(q.c):q.id==='texte'?q.tx.k===k:q.g||q.id==='phrase-image'?!!q.fresh&&!String(q.key||'').startsWith('ds:'):q.t.k===k); // the syllables of the dictation: all of sounds she can read
function testQs(pk,k,n,year,rev){const one=(e,s)=>build(pk,e.id,s).map(q=>finishQ(Object.assign(q,{id:e.id}))),ex=exOf(pk).filter(e=>testFirst(pk,e.id)<=k),R=Math.max(1,Math.ceil(n/Math.max(1,ex.length)));
 const out=[],seen=new Set(),deal=(lists,m)=>{for(let r=0;m>0&&r<12;r++)lists.forEach(l=>{const q=l[r];if(q&&m>0&&!seen.has(q.k)){seen.add(q.k);out.push(q);m--}})};
 if(year){deal(ex.map((e,j)=>{const last=one(e,k),f=testFirst(pk,e.id),N=ex.length*R;
  return Array.from({length:R},(_,r)=>one(e,f+Math.round((k-f)*((r*ex.length+j*5)%N)/Math.max(1,N-1)))[0]).concat(last).filter(Boolean)}),n);return out}
 let news=[];if(!rev&&k>0){NEW_P=1;try{deal(shuffle(ex.slice()).map(e=>one(e,k).filter(q=>isNew(pk,q,k)).slice(0,pk===FR&&k>=2?2:10)),Math.round(testMix().fresh*n/N_TEST))}finally{NEW_P=.5}news=out.splice(0)}
 const s=rev||!k?k:k-1,known=ex.filter(e=>testFirst(pk,e.id)<=s);
 // CON-169 (French, last third of the year): the exercises where she reads and writes sentences first, the single words last
 if(pk===FR&&s>=20){const R=['texte','phrases','ordre','ecrire','dictee','phrase-image'],W=['mot-image','image-mot'],rank=e=>R.includes(e.id)?0:W.includes(e.id)?2:1;known.splice(0,99,...shuffle(known).sort((a,b)=>rank(a)-rank(b)))}
 deal(known.map(e=>one(e,s)),n-news.length);
 if(out.length+news.length<n)deal(ex.map(e=>one(e,k)),n-news.length-out.length);
 news.forEach(q=>out.splice(1+Math.floor(Math.random()*out.length),0,q));return out}
const levels=lang=>PACKS[lang]?PACKS[lang].steps.length:0;
// The Test page of one language: the monster, then the fight (or the one left unfinished, or the sleeping monster)
// the recorded voices are known (index loaded, voice on): only then can a question be judged « without a clip »
const clipsKnown=()=>typeof voxHas==='function'&&typeof VOX!=='undefined'&&!!VOX&&typeof voxOn==='function'&&voxOn()&&typeof sayable==='function';
// a generic question she must hear has its recorded clip (the iPad's own voice may stay silent on a syllable), and a
// syllable to spell has no choice that sounds like the right one
const gqHeard=(pk,q)=>(!q.say||[].concat(q.say).every(t=>voxHas(sayable(t),pk.code)))&&!(String(q.key||'').startsWith('ds:')&&Array.isArray(q.opts)&&q.opts.some((o,j)=>j!==q.r&&o&&sndKey(o.t)===sndKey(q.opts[q.r].t)));
// P0 22/12: a Test begun before a fix keeps its questions. At the resume, a question not asked yet that can no longer be
// asked (its exercise left the Lecture, CON-63; an « undefined » choice, CON-76 and CON-152; a syllable without its voice; two choices that sound the same) is
// swapped for a new question of the same Test level; the answers given, the monster and her progress do not change.
// CON-78: a question that cannot be rebuilt (its text or its word left the content) is swapped too, already asked or not:
// it must never erase the whole Test.
function runMend(pk,run,qs,k){if(!run||!qs)return qs;const bad=q=>!q||(pk.no||[]).includes(q.id)||(q.g&&!q.tiles&&(q.opts.length<2||q.opts.some(o=>!o||!o.h)))||(q.g&&clipsKnown()&&!gqHeard(pk,q));
 const todo=qs.map((q,j)=>(!q||j>=run.i&&bad(q))?j:-1).filter(j=>j>=0);if(!todo.length)return qs;
 const have=new Set(qs.filter(Boolean).map(q=>q.k)),pool=testQs(pk,k,N_TEST*2,false,true).filter(q=>!have.has(q.k)&&!bad(q));
 todo.forEach(j=>{const n=pool.shift();if(!n)return;qs[j]=n;run.qs[j]=n.spec});runSave(run);return qs.every(Boolean)?qs:null}
// TEC-44 (P0, 26/12): with one language, #lecture/test opens this page again at once (testList), so the back arrow
// went nowhere and the child was stuck: back to the subject's page then
// PAR-72: her very first fight opens straight from the home page, so the arrow goes back there
function testBack(){return langs().length>1?'#lecture/test':firstDirect('lecture')?'#':'#lecture'}
function testPage(lang){const pk=PACKS[lang];if(!pk)return go(testBack());P1(lang);css();
 header(firstDirect('lecture')?CATS.lecture.name:tt('Lecture : combat'),testBack());const L=fightAt('lecture',lang),last=lastOf(pk),k=Math.min(L,last);
 const year=!!bossClass('lecture',lang,L),start=run=>{const qs=run?runMend(pk,run,runQs(run,sp=>makeQ(pk,sp),true),k):null;if(run&&!qs){runClear('lecture',lang);return testPage(lang)}
  let fresh=qs?null:testQs(pk,k,L<EARLY&&typeof softN==='function'&&softN()?N_TEST*2:N_TEST,year,L>last);if(fresh&&typeof softCut==='function'){fresh=softCut(fresh);if(battle&&battle.soft)battleFit(fresh.length)} // PAR-31: first 3 Tests shorter
  play(pk,qs||fresh,k,{test:1,run:qs?run:null})};
 testIntro('lecture',lang,L,()=>start(null),`<p class="heard">${[langName(lang),esc(L>last||year?tt('révision de tous les sons'):stepName(pk,k))].filter(Boolean).join(' · ')}</p>${lgBonusLine('lecture')}`,r=>start(r))}
function testList(){const L=langs();if(L.length<2)return testPage(L[0]);header(tt('Lecture : combat'),'#lecture');
 view().innerHTML=`<p class="sect">${tt('Choisis ta langue de combat')}</p><div class="list">${L.map(l=>{const n=level('lecture',l);
  return `<button class="item ex fight" data-go="#lecture/test/${l}"><span class="mini">${monsterSVG(n,'lecture',l)}</span><span class="tx"><b>${langName(l)}</b><small>${tt('Niveau {L} : {name}',{L:n+1,name:esc(monsterName(n,'lecture',l))})}${runGet('lecture',l)?' · ⚔️ '+tt('combat à finir'):cdOf('lecture',l)?' · 😴 '+tt('fait la sieste'):''}</small></span></button>`}).join('')}</div>${lgBonusLine('lecture')}`;
 view().querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>go(x.dataset.go))}
// The starting fight (JEU-213): one question a probe level, on the newest words of that level. Only what she reads alone: a
// word and its picture, a picture and its word, a sentence and its picture. Nothing heard (a child who cannot read would be
// placed too high), nothing long (« ordre », a text). A level of revision brings no word: the latest ones learnt then.
const TRIAL_EX=['mot-image','image-mot','phrase-image'];
function trialQs(lang,lv){const pk=PACKS[lang],seen=new Set(),qs=[],out=[],was=NEW_P;
 const age=(q,k)=>q.t?k-q.t.k:q.fresh?0:3; // how far below the probe level what she must read was learnt
 NEW_P=1;try{lv.forEach(L=>{const k=Math.min(L,lastOf(pk)),ids=TRIAL_EX.filter(id=>firstStep(pk,id)<=k);let best=null;
  for(let g=0;g<12&&ids.length&&!(best&&age(best,k)<=0);g++){const id=pick(ids);
   build(pk,id,k).forEach(q=>{finishQ(Object.assign(q,{id}));if(!seen.has(q.k)&&(!best||age(q,k)<age(best,k)))best=q})}
  if(best){seen.add(best.k);qs.push(best);out.push(L)}})}finally{NEW_P=was}
 return {qs,levels:out}}
function playTrial(lang,qs,levels,run){const pk=PACKS[lang];P1(lang);play(pk,qs,lastOf(pk),{test:1,levels,run})}

const P1=l=>{if(PACKS[l])localStorage.setItem('devoirs-local.lect.lang',l)};
// #lecture/exercice[/<lang>[|<exercise>]], #lecture/test[/<lang>]; the old #lecture/<exercise> of the trial still opens
function route(b,c){migrate();
 if(b==='test')return c?testPage(c):testList();
 if(b==='exercice'){if(c){const [l,id]=c.split('|');if(langs().includes(l))P1(l);if(id)return run(id)}return menu()}
 if(EX.some(e=>e.id===b))return run(b);return menu()}
// Everything the Lecture says, for tools/voix.mjs: the instructions (in French, the app's language) and, in each
// language, every word, every sentence of the bank and every sentence to put in order (what a correction says).
function sayAll(){const out=EX.map(e=>['fr-FR',e.say()]);
 for(const pk of Object.values(PACKS)){pk.words.forEach(x=>out.push([pk.code,pk.plain(x.w)]));
  phraseBank(pk).forEach(x=>out.push([pk.code,sayOf(pk,pk.sent(x.a,x.rel,x.b))]));
  pk.sentences().forEach(x=>out.push([pk.code,sayOf(pk,x.w)]));
  // the questions on the texts and what their corrections say (the sentence that holds the answer, or the answer)
  if(pk.voc)Object.keys(VOC_CAT).forEach(c=>{out.push([pk.code,vocQ(c,'in')],[pk.code,vocQ(c,'out')]);VOC_ALL.forEach(x=>out.push([pk.code,sayOf(pk,vocSay(x,c))]))});
  exOf(pk).forEach(e=>{if(GQ[e.id]&&GQ[e.id].sayAll)GQ[e.id].sayAll(pk).forEach(x=>out.push([pk.code,x]))});
  // 4.121.2 (Glums 2026-12-22: « la voix française n'est pas du tout la bonne » in the Test): what the generic questions
  // say (a syllable, a word, a sentence, the question about it) and their corrections, at every step, so each has its
  // recorded clip; before, only their three instructions were listed and the rest was read by the device's voice
  exOf(pk).forEach(e=>{const G=GQ[e.id];if(!G||!G.make)return;for(let k=0;k<=lastOf(pk);k++){if(G.first&&!G.first(pk,k))continue;
   for(let n=0;n<2;n++)try{G.make(pk,k).forEach(q=>{if(q.say)[].concat(q.say).forEach(t=>out.push([pk.code,t]));if(q.fix&&q.fix.say)out.push([pk.code,q.fix.say])})}catch(err){}}});
  (pk.texts||[]).forEach(t=>t.qs.forEach(Q=>{out.push([pk.code,Q.q]);out.push([pk.code,Q.fix>=0?sayOf(pk,t.s[Q.fix].w):pk.plain(Q.a[0])])}))}
 return out}
// The names of the 48 monsters of Lecture (world of tales, drawn 2026-12-21); in English and Mandarin: i18n.js, I18N.monsters.
const MON=['Pagelot','Gribouillon','Marque-Pou','Encrinou','Plumichon','Croque-Page','Bavardou','Syllabulle','Feuillou','Tourne-Page','Versifou','Contapoil',
 'Lunettor','Fabulo','Pantouflard','Ogrelet','Loupiot','Citrouillard','Lanterno','Reine Bavarde','Dragonnet des Contes','Miroiro','Haricouille','Sorcinette',
 'Trollivre',"Pain d'Épicier",'Grenouillot','Chat Bottard','Pantin Menteur','Grand Méchant Lourd','Licornette',"Génie de l'Encrier",'Tapis Volard','Plumassier','Capitaine Chapitre','Géant Grimoire',
 'Fée Rature','Bouquinosaure','Sphinx Devinette','Kraken des Pages','Roi Grimoire','Dame Dictionnaire','Chimère Conteuse','Phénix Plume',"Golem d'Encre",'Hydre Bavarde','Dragon Bibliothécaire','Empereur des Histoires'];
// pic (ART-15): the app draws its other emoji with these word drawings when one exists
/* ---------- CON-41 (一年级 yī niánjí, 汉语拼音 Hànyǔ pīnyīn): Mandarin only ----------
   She hears a character read by the recorded voice (a character, never pinyin letters, so the voice says the right
   syllable with its tone) and finds its tone, its first sound (声母 shēngmǔ), its last sound (韵母 yùnmǔ); she also
   puts a first sound and a last sound together (拼读 pīndú), read only. One character per syllable of first grade. */
const PY_SYL=`妈 mā|麻 má|马 mǎ|骂 mà|八 bā|拔 bá|把 bǎ|爸 bà|衣 yī|姨 yí|椅 yǐ|亿 yì|屋 wū|无 wú|五 wǔ|雾 wù|大 dà|打 dǎ|他 tā|塔 tǎ|
拉 lā|辣 là|哥 gē|个 gè|喝 hē|河 hé|渴 kě|课 kè|发 fā|法 fǎ|你 nǐ|泥 ní|爬 pá|怕 pà|书 shū|熟 shú|鼠 shǔ|树 shù|鱼 yú|雨 yǔ|
吃 chī|池 chí|尺 chǐ|字 zì|三 sān|伞 sǎn|山 shān|田 tián|日 rì|木 mù|口 kǒu|耳 ěr|米 mǐ|绿 lǜ|女 nǚ|七 qī|骑 qí|起 qǐ|气 qì|西 xī|
洗 xǐ|细 xì|鸡 jī|记 jì|猪 zhū|竹 zhú|住 zhù|草 cǎo|四 sì|牛 niú|月 yuè|飞 fēi|白 bái|黑 hēi|水 shuǐ|猫 māo|狗 gǒu|刀 dāo|
走 zǒu|笔 bǐ|门 mén|云 yún|人 rén|心 xīn|羊 yáng|风 fēng|星 xīng|虫 chóng|跑 pǎo|好 hǎo|红 hóng|看 kàn|学 xué|雪 xuě`.split('|').map(x=>{const [c,p]=x.trim().split(' ');return{c,p}});
const PY_TONE={'ā':['a',1],'á':['a',2],'ǎ':['a',3],'à':['a',4],'ē':['e',1],'é':['e',2],'ě':['e',3],'è':['e',4],'ī':['i',1],'í':['i',2],'ǐ':['i',3],'ì':['i',4],
 'ō':['o',1],'ó':['o',2],'ǒ':['o',3],'ò':['o',4],'ū':['u',1],'ú':['u',2],'ǔ':['u',3],'ù':['u',4],'ǖ':['ü',1],'ǘ':['ü',2],'ǚ':['ü',3],'ǜ':['ü',4]};
const PY_MARK={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
// the 23 first sounds and the 24 last sounds taught in first grade (y and w count as first sounds)
const PY_INI=['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','j','q','x','r','z','c','s','y','w'];
const PY_FIN=['a','o','e','i','u','ü','ai','ei','ui','ao','ou','iu','ie','üe','er','an','en','in','un','ün','ang','eng','ing','ong'];
// the 16 syllables Chinese pupils learn whole (整体认读音节 zhěngtǐ rèndú yīnjié): never cut into two sounds
const PY_WHOLE=new Set('zhi chi shi ri zi ci si yi wu yu ye yue yuan yin yun ying'.split(' '));
const pyBare=p=>[...p].map(ch=>PY_TONE[ch]?PY_TONE[ch][0]:ch).join('');
const pyTone=p=>{for(const ch of p)if(PY_TONE[ch])return PY_TONE[ch][1];return 0};
// the tone mark goes on a, else on o or e, else on the last of i, u, ü (iu: on u, ui: on i)
const pyMark=(bare,t)=>{if(!t)return bare;const at=bare.includes('a')?bare.indexOf('a'):bare.includes('o')?bare.indexOf('o'):bare.includes('e')?bare.indexOf('e'):Math.max(bare.lastIndexOf('i'),bare.lastIndexOf('u'),bare.lastIndexOf('ü'));
 return bare.slice(0,at)+PY_MARK[bare[at]][t-1]+bare.slice(at+1)};
// first and last sound; after j, q, x, y the written u is ü
const pySplit=p=>{const b=pyBare(p),ini=PY_INI.find(x=>b.startsWith(x))||'';let fin=b.slice(ini.length);if(/^[jqxy]$/.test(ini))fin=fin.replace(/^u/,'ü');
 if(ini==='y'&&fin==='i'||ini==='w'&&fin==='u')fin=ini==='y'?'i':'u';return{ini,fin,t:pyTone(p)}};
const pyQ=(key,Q,x,opts0,right,fresh)=>{const {opts,r}=gOpts(right,opts0);
 return{key,Q,say:x.c,stem:EAR,opts:opts.map(o=>({h:`<b class="gsyl gpy">${esc(o)}</b>`,t:o})),r,
  fix:{h:`<b class="gsyl gpy">${esc(x.c)}</b> <b class="gsyl gpy">${esc(x.p)}</b>`,say:x.c},fresh}};
GQ.pinyin={first:pk=>pk===ZH,make(pk,k){const out=[];if(pk!==ZH)return out;
 PY_SYL.forEach(x=>{const b=pyBare(x.p),t=pyTone(x.p),sp=pySplit(x.p),whole=PY_WHOLE.has(b);if(!t)return;
  // the tone: the same syllable with the four marks
  out.push(pyQ('pt:'+x.p,tt('Écoute. Quel ton entends-tu ?'),x,[1,2,3,4].filter(v=>v!==t).map(v=>pyMark(b,v)),x.p,k===0));
  // the first sound (from the second group of lessons)
  if(k>=1&&sp.ini&&!whole){const o=shuffle(PY_INI.filter(v=>v!==sp.ini)).slice(0,3);out.push(pyQ('pi:'+x.p,tt('Écoute. Par quel son commence ce mot ?'),x,o,sp.ini,k===1))}
  // the last sound (third group)
  if(k>=2&&!whole&&PY_FIN.includes(sp.fin)){const o=shuffle(PY_FIN.filter(v=>v!==sp.fin&&v[0]!==sp.fin[0])).slice(0,3);out.push(pyQ('pf:'+x.p,tt('Écoute. Quel son entends-tu à la fin ?'),x,o,sp.fin,k===2))}
  // reading: first sound + last sound with its tone = the syllable (no voice needed to answer)
  if(k>=1&&sp.ini&&!whole&&PY_FIN.includes(sp.fin)&&!/^[yw]$/.test(sp.ini)){const fm=pyMark(sp.fin.replace('ü',/^[jqx]$/.test(sp.ini)?'u':'ü'),t),
    near=PY_SYL.filter(y=>{const z=pySplit(y.p);return y.p!==x.p&&(z.ini===sp.ini||z.fin===sp.fin)}).map(y=>y.p),o=[...new Set([pyMark(b,t%4+1),pyMark(b,(t+1)%4+1),...shuffle(near)])].filter(v=>v!==x.p).slice(0,4);
   const v=shuffle(o).slice(0,3);if(v.length===3)out.push({key:'pr:'+x.p,Q:tt('Assemble les deux sons : quel pinyin ?'),say:'',stem:`<div class="lbig lsm"><b class="gsyl gpy">${esc(sp.ini)} + ${esc(fm)}</b></div>`,
    ...(({opts,r})=>({opts:opts.map(o=>({h:`<b class="gsyl gpy">${esc(o)}</b>`,t:o})),r}))(gOpts(x.p,v)),fix:{h:`<b class="gsyl gpy">${esc(sp.ini)} + ${esc(fm)} = ${esc(x.p)}</b> ${esc(x.c)}`,say:x.c},fresh:k===1})}});
 return shuffle(out)},sayAll:()=>PY_SYL.map(x=>x.c)};
/* ---------- CON-42 (一年级 yī niánjí, 识字 shízì): more characters of first grade, Mandarin only ----------
   Glums' card of 22/12: no new drawings. A character without a picture is learnt by ear and by its pinyin: she
   hears « 太阳的太 » (the way a Chinese teacher names a character) and finds it; she sees it and finds its pinyin;
   she reads the pinyin of a word and finds its missing character. Characters open with the lesson groups (k).
   Source: the official lists of the 统编版 (tǒngbiānbǎn) textbook, 识字表 (shízìbiǎo) of 一年级上册 (300 characters, groups 0-3)
   and 下册 (400, groups 4-7), in their order, minus the characters the other exercises already teach (615 left).
   One line per group: « character pinyin word pinyin_of_the_word [other readings] »; other readings are never offered as wrong answers.
   The pinyin of a word follows the textbook: 一 and 不 carry the tone really said (一片 yí piàn, 一群 yì qún), and the
   second syllable said without a tone has no mark (月亮 yuè liang, 奶奶 nǎi nai). */
const HZ_SRC=`# 0
地 dì 大地 dà_dì de|他 tā 他们 tā_men tuó|一 yī 第一 dì_yī yí yì|二 èr 第二 dì_èr|三 sān 三个 sān_gè|四 sì 四个 sì_gè|五 wǔ 五个 wǔ_gè|站 zhàn 车站 chē_zhàn zhān|坐 zuò 坐下 zuò_xià|对 duì 不对 bú_duì|六 liù 六个 liù_gè lù|七 qī 七个 qī_gè qí|八 bā 八个 bā_gè bá|九 jiǔ 九个 jiǔ_gè jiū|十 shí 十个 shí_gè|棋 qí 下棋 xià_qí jī|土 tǔ 泥土 ní_tǔ dù chǎ tú|不 bù 不好 bù_hǎo fǒu fōu fū bú|字 zì 写字 xiě_zì|词 cí 词语 cí_yǔ|语 yǔ 语文 yǔ_wén yù|句 jù 句子 jù_zi gōu gòu qú|画 huà 图画 tú_huà|打 dǎ 打开 dǎ_kāi dá|桌 zhuō 桌子 zhuō_zi|纸 zhǐ 白纸 bái_zhǐ|文 wén 语文 yǔ_wén|数 shù 数学 shù_xué shǔ shuò|音 yīn 声音 shēng_yīn|乐 lè 快乐 kuài_lè yuè|妹 mèi 妹妹 mèi_mei|奶 nǎi 奶奶 nǎi_nai|白 bái 白色 bái_sè bó|家 jiā 家人 jiā_rén jia jià jie gū|桥 qiáo 小桥 xiǎo_qiáo|台 tái 台灯 tái_dēng tāi yí sì|路 lù 马路 mǎ_lù luò|灯 dēng 电灯 diàn_dēng dīng|走 zǒu 走路 zǒu_lù|儿 ér 儿歌 ér_gē er rén|秋 qiū 秋天 qiū_tiān|气 qì 天气 tiān_qì qǐ|了 le 好了 hǎo_le liǎo liào|树 shù 大树 dà_shù|叶 yè 树叶 shù_yè xié|片 piàn 一片 yí_piàn piān pàn|会 huì 不会 bú_huì kuài|个 gè 一个 yí_gè gě gàn|两 liǎng 两个 liǎng_gè|头 tóu 头发 tóu_fa tou|里 lǐ 这里 zhè_lǐ li|见 jiàn 看见 kàn_jiàn xiàn|闪 shǎn 闪光 shǎn_guāng|江 jiāng 长江 cháng_jiāng|南 nán 南方 nán_fāng nā|可 kě 可以 kě_yǐ kè gē|采 cǎi 采花 cǎi_huā cài
# 1
莲 lián 莲花 lián_huā|东 dōng 东方 dōng_fāng|西 xī 西瓜 xī_guā|北 běi 北方 běi_fāng bèi|尖 jiān 笔尖 bǐ_jiān|说 shuō 说话 shuō_huà shuì yuè|春 chūn 春天 chūn_tiān chǔn|青 qīng 青草 qīng_cǎo jīng|蛙 wā 青蛙 qīng_wā jué|夏 xià 夏天 xià_tiān jiǎ|弯 wān 弯月 wān_yuè|皮 pí 皮球 pí_qiú|冬 dōng 冬天 dōng_tiān|男 nán 男孩 nán_hái|女 nǚ 女孩 nǚ_hái nǜ rǔ|开 kāi 开门 kāi_mén|关 guān 关门 guān_mén|正 zhèng 正好 zhèng_hǎo zhēng|反 fǎn 反面 fǎn_miàn fàn|远 yuǎn 远方 yuǎn_fāng|近 jìn 附近 fù_jìn|听 tīng 听见 tīng_jiàn yǐn yí|无 wú 无数 wú_shù mó|声 shēng 声音 shēng_yīn qìng|去 qù 出去 chū_qù qū|还 hái 还有 hái_yǒu huán fú|来 lái 起来 qǐ_lái|多 duō 多少 duō_shǎo|少 shǎo 多少 duō_shǎo shào|黄 huáng 黄色 huáng_sè|只 zhī 一只 yì_zhī zhǐ|边 biān 旁边 páng_biān bian|杏 xìng 杏子 xìng_zi|桃 táo 桃花 táo_huā tiāo zhào|作 zuò 作业 zuò_yè zuō zuó|业 yè 作业 zuò_yè|本 běn 本子 běn_zi bēn|课 kè 上课 shàng_kè|早 zǎo 早上 zǎo_shang|明 míng 明天 míng_tiān mèng|力 lì 力气 lì_qi|尘 chén 灰尘 huī_chén|从 cóng 从前 cóng_qián zòng|众 zhòng 大众 dà_zhòng yín|双 shuāng 一双 yì_shuāng|森 sēn 森林 sēn_lín|条 tiáo 一条 yì_tiáo|升 shēng 上升 shàng_shēng|国 guó 中国 zhōng_guó|旗 qí 国旗 guó_qí|中 zhōng 中国 zhōng_guó zhòng|歌 gē 唱歌 chàng_gē|起 qǐ 起来 qǐ_lái|么 me 什么 shén_me yāo mó ma|美 měi 美丽 měi_lì|丽 lì 美丽 měi_lì lí|立 lì 站立 zhàn_lì wèi
# 2
午 wǔ 中午 zhōng_wǔ|晚 wǎn 晚上 wǎn_shang|昨 zuó 昨天 zuó_tiān|今 jīn 今天 jīn_tiān|年 nián 新年 xīn_nián nìng|影 yǐng 影子 yǐng_zi|前 qián 前面 qián_miàn jiǎn|后 hòu 后面 hòu_miàn|黑 hēi 黑色 hēi_sè|左 zuǒ 左边 zuǒ_biān|右 yòu 右边 yòu_biān|它 tā 它们 tā_men tuó yí|比 bǐ 比赛 bǐ_sài bì pí pǐ|尾 wěi 尾巴 wěi_ba yǐ|巴 ba 尾巴 wěi_ba bā|谁 shuí 是谁 shì_shuí shéi|长 cháng 长短 cháng_duǎn zhǎng|短 duǎn 长短 cháng_duǎn|把 bǎ 一把 yì_bǎ bà pá|伞 sǎn 雨伞 yǔ_sǎn|最 zuì 最好 zuì_hǎo cuō|公 gōng 公园 gōng_yuán|写 xiě 写字 xiě_zì xiè|诗 shī 古诗 gǔ_shī|点 diǎn 一点 yì_diǎn|要 yào 想要 xiǎng_yào yāo yǎo|过 guò 过去 guò_qù guō|给 gěi 送给 sòng_gěi jǐ|当 dāng 当时 dāng_shí dàng|串 chuàn 一串 yí_chuàn guàn quàn|们 men 我们 wǒ_men mén|以 yǐ 可以 kě_yǐ sì|成 chéng 成长 chéng_zhǎng|彩 cǎi 彩色 cǎi_sè|半 bàn 一半 yí_bàn pàn|空 kōng 天空 tiān_kōng kòng kǒng|问 wèn 问好 wèn_hǎo|到 dào 到达 dào_dá|方 fāng 方向 fāng_xiàng fáng fǎng páng wǎng fēng|没 méi 没有 méi_yǒu mò me|更 gèng 更好 gèng_hǎo gēng|绿 lǜ 绿色 lǜ_sè lù|出 chū 出来 chū_lái|睡 shuì 睡觉 shuì_jiào|那 nà 那里 nà_lǐ nā nuó nuò nèi nǎ něi né nǎi nè|海 hǎi 大海 dà_hǎi|真 zhēn 真好 zhēn_hǎo|吗 ma 好吗 hǎo_ma má mǎ|同 tóng 同学 tóng_xué tòng|什 shén 什么 shén_me shí|才 cái 刚才 gāng_cái zāi|亮 liàng 月亮 yuè_liang liáng|时 shí 时间 shí_jiān|候 hòu 时候 shí_hou|觉 jué 觉得 jué_de jiào|得 dé 得到 dé_dào de děi|自 zì 自己 zì_jǐ
# 3
己 jǐ 自己 zì_jǐ qǐ|穿 chuān 穿衣 chuān_yī chuàn yuān|衣 yī 衣服 yī_fu yì|服 fú 衣服 yī_fu fù bì bó|快 kuài 快乐 kuài_lè|蓝 lán 蓝天 lán_tiān la|又 yòu 又来 yòu_lái|笑 xiào 笑声 xiào_shēng|着 zhe 看着 kàn_zhe zhāo zháo zhuó|向 xiàng 方向 fāng_xiàng|和 hé 和平 hé_píng hè hú huó huò huo|贝 bèi 贝壳 bèi_ké|娃 wá 娃娃 wá_wa wā guì|挂 guà 挂着 guà_zhe|活 huó 生活 shēng_huó guō|金 jīn 金色 jīn_sè jìn|哥 gē 哥哥 gē_ge|姐 jiě 姐姐 jiě_jie jù xù zū|弟 dì 弟弟 dì_di tì tuí|叔 shū 叔叔 shū_shu|爷 yé 爷爷 yé_ye|群 qún 一群 yì_qún|竹 zhú 竹子 zhú_zi|牙 yá 牙齿 yá_chǐ yà|用 yòng 用力 yòng_lì|几 jǐ 几个 jǐ_gè jī|步 bù 跑步 pǎo_bù|为 wèi 因为 yīn_wèi wéi|参 cān 参加 cān_jiā cēn shēn|加 jiā 参加 cān_jiā|洞 dòng 山洞 shān_dòng tóng|乌 wū 乌云 wū_yún wù|鸦 yā 乌鸦 wū_yā|处 chù 到处 dào_chù chǔ|找 zhǎo 找到 zhǎo_dào huá|办 bàn 办法 bàn_fǎ|旁 páng 旁边 páng_biān pēng bēng bàng|许 xǔ 许多 xǔ_duō hǔ|法 fǎ 办法 bàn_fǎ|放 fàng 放学 fàng_xué fǎng fāng|进 jìn 进来 jìn_lái|高 gāo 高兴 gāo_xìng gào|住 zhù 记住 jì_zhù|孩 hái 孩子 hái_zi|玩 wán 玩具 wán_jù|吧 ba 好吧 hǎo_ba bā pā|发 fā 发芽 fā_yá fà|芽 yá 发芽 fā_yá|爬 pá 爬山 pá_shān|呀 yā 天呀 tiān_yā ya xiā|久 jiǔ 很久 hěn_jiǔ|回 huí 回家 huí_jiā|全 quán 全家 quán_jiā|变 biàn 变化 biàn_huà|工 gōng 工人 gōng_rén|厂 chǎng 工厂 gōng_chǎng hǎn yán ān|生 shēng 学生 xué_shēng
# 4
霜 shuāng 冰霜 bīng_shuāng|吹 chuī 吹风 chuī_fēng chuì|落 luò 落叶 luò_yè là lào luō|降 jiàng 下降 xià_jiàng xiáng xiàng|飘 piāo 飘落 piāo_luò|游 yóu 游泳 yóu_yǒng liú|池 chí 水池 shuǐ_chí tuó chè|入 rù 进入 jìn_rù|姓 xìng 姓名 xìng_míng shēng|氏 shì 姓氏 xìng_shì zhī jīng|李 lǐ 李子 lǐ_zi|张 zhāng 一张 yì_zhāng|古 gǔ 古诗 gǔ_shī gù kū|吴 wú 姓吴 xìng_wú tūn|赵 zhào 姓赵 xìng_zhào|钱 qián 钱包 qián_bāo|孙 sūn 孙子 sūn_zi|周 zhōu 周末 zhōu_mò|王 wáng 国王 guó_wáng wàng yù|官 guān 法官 fǎ_guān|清 qīng 清水 qīng_shuǐ qìng|晴 qíng 晴天 qíng_tiān|眼 yǎn 眼睛 yǎn_jing wěn|睛 jīng 眼睛 yǎn_jing jǐng|保 bǎo 保护 bǎo_hù|护 hù 保护 bǎo_hù|害 hài 害怕 hài_pà hé|事 shì 事情 shì_qing zì|情 qíng 心情 xīn_qíng|请 qǐng 请问 qǐng_wèn|让 ràng 让开 ràng_kāi|病 bìng 生病 shēng_bìng|相 xiāng 相信 xiāng_xìn xiàng|遇 yù 遇见 yù_jiàn yóng ǒu|喜 xǐ 喜欢 xǐ_huan xī chì|欢 huān 欢乐 huān_lè|怕 pà 害怕 hài_pà bó|言 yán 语言 yǔ_yán yàn yín|互 hù 互相 hù_xiāng|令 lìng 口令 kǒu_lìng líng lǐng lián|动 dòng 动物 dòng_wù|万 wàn 一万 yí_wàn mò|纯 chún 纯净 chún_jìng|净 jìng 干净 gān_jìng chēng|阴 yīn 阴天 yīn_tiān|雷 léi 打雷 dǎ_léi lèi|电 diàn 电灯 diàn_dēng|阵 zhèn 一阵 yí_zhèn|冰 bīng 冰块 bīng_kuài níng|冻 dòng 冰冻 bīng_dòng|夹 jiā 夹子 jiā_zi gā jiá|忘 wàng 忘记 wàng_jì wáng|井 jǐng 水井 shuǐ_jǐng jìng|村 cūn 村子 cūn_zi|叫 jiào 叫声 jiào_shēng|毛 máo 毛巾 máo_jīn mào|主 zhǔ 主人 zhǔ_rén zhù|席 xí 主席 zhǔ_xí|乡 xiāng 家乡 jiā_xiāng|亲 qīn 亲人 qīn_rén qìng|战 zhàn 战士 zhàn_shì|士 shì 战士 zhàn_shì|想 xiǎng 想要 xiǎng_yào|告 gào 告诉 gào_su jū gù|诉 sù 告诉 gào_su|就 jiù 就是 jiù_shì|京 jīng 北京 běi_jīng|安 ān 平安 píng_ān|广 guǎng 广场 guǎng_chǎng yǎn ān|非 fēi 非常 fēi_cháng fěi|常 cháng 非常 fēi_cháng|壮 zhuàng 强壮 qiáng_zhuàng|观 guān 参观 cān_guān guàn|接 jiē 接着 jiē_zhe xié shà chā|再 zài 再见 zài_jiàn|做 zuò 做饭 zuò_fàn|各 gè 各种 gè_zhǒng gě|种 zhǒng 种子 zhǒng_zi chóng zhòng|样 yàng 样子 yàng_zi yáng|伙 huǒ 伙伴 huǒ_bàn huo|伴 bàn 伙伴 huǒ_bàn pàn|却 què 却是 què_shì|也 yě 也是 yě_shì yí|趣 qù 有趣 yǒu_qù cù qū cǒu zōu|这 zhè 这个 zhè_ge zhèi|太 tài 太阳 tài_yáng tā|阳 yáng 阳光 yáng_guāng|道 dào 知道 zhī_dào dǎo|送 sòng 送给 sòng_gěi|忙 máng 很忙 hěn_máng|尝 cháng 品尝 pǐn_cháng|香 xiāng 香味 xiāng_wèi|甜 tián 香甜 xiāng_tián|温 wēn 气温 qì_wēn yùn|暖 nuǎn 温暖 wēn_nuǎn xuān|该 gāi 应该 yīng_gāi|颜 yán 颜色 yán_sè
# 5
因 yīn 因为 yīn_wèi|辆 liàng 一辆 yí_liàng|匹 pǐ 一匹 yì_pǐ|册 cè 画册 huà_cè zhà|支 zhī 一支 yì_zhī zhì qí|铅 qiān 铅笔 qiān_bǐ yán|棵 kē 一棵 yì_kē kuǎn kě|架 jià 书架 shū_jià|块 kuài 一块 yí_kuài yué|捉 zhuō 捉鱼 zhuō_yú|急 jí 着急 zháo_jí|直 zhí 一直 yì_zhí|河 hé 小河 xiǎo_hé|行 xíng 行走 xíng_zǒu háng héng xìng hàng|死 sǐ 死去 sǐ_qù|信 xìn 写信 xiě_xìn shēn|跟 gēn 跟着 gēn_zhe|忽 hū 忽然 hū_rán|喊 hǎn 喊叫 hǎn_jiào kàn jiān|身 shēn 身体 shēn_tǐ juān|窝 wō 鸟窝 niǎo_wō|孤 gū 孤单 gū_dān|单 dān 简单 jiǎn_dān chán shàn|都 dōu 都是 dōu_shì dū|邻 lín 邻居 lín_jū|居 jū 邻居 lín_jū jī|招 zhāo 招手 zhāo_shǒu qiáo sháo|呼 hū 招呼 zhāo_hu xiāo xū hè xià|静 jìng 安静 ān_jìng|怎 zěn 怎么 zěn_me|独 dú 单独 dān_dú|跳 tiào 跳绳 tiào_shéng diào táo|绳 shéng 绳子 shéng_zi|讲 jiǎng 讲话 jiǎng_huà|羽 yǔ 羽毛 yǔ_máo hù|戏 xì 游戏 yóu_xì hū|排 pái 排队 pái_duì pǎi bài|篮 lán 篮球 lán_qiú|连 lián 连接 lián_jiē|运 yùn 运动 yùn_dòng yǔn|夜 yè 夜晚 yè_wǎn|思 sī 思念 sī_niàn sāi|光 guāng 月光 yuè_guāng guàng|疑 yí 怀疑 huái_yí níng|举 jǔ 举手 jǔ_shǒu|望 wàng 希望 xī_wàng|低 dī 低头 dī_tóu|故 gù 故事 gù_shi|胆 dǎn 胆小 dǎn_xiǎo tán tǎn dá|敢 gǎn 勇敢 yǒng_gǎn|往 wǎng 往来 wǎng_lái wàng|外 wài 外面 wài_miàn|勇 yǒng 勇敢 yǒng_gǎn|窗 chuāng 窗口 chuāng_kǒu cōng|乱 luàn 乱跑 luàn_pǎo|偏 piān 偏要 piān_yào|散 sàn 散步 sàn_bù sǎn sān|原 yuán 原来 yuán_lái|像 xiàng 好像 hǎo_xiàng|微 wēi 微笑 wēi_xiào|端 duān 端午 duān_wǔ|粽 zòng 粽子 zòng_zi|节 jié 节日 jié_rì jiē|总 zǒng 总是 zǒng_shì|间 jiān 中间 zhōng_jiān jiàn|分 fēn 分开 fēn_kāi fèn fén|豆 dòu 豆子 dòu_zi|肉 ròu 牛肉 niú_ròu rù|带 dài 带来 dài_lái|知 zhī 知道 zhī_dào zhì|据 jù 据说 jù_shuō jū|念 niàn 想念 xiǎng_niàn|虹 hóng 彩虹 cǎi_hóng jiàng hòng gòng|座 zuò 一座 yí_zuò|浇 jiāo 浇水 jiāo_shuǐ|提 tí 提水 tí_shuǐ dī chí shí dǐ|洒 sǎ 洒水 sǎ_shuǐ xǐ xiǎn sěn cuǐ xùn|挑 tiāo 挑水 tiāo_shuǐ tiǎo táo diào tiáo tiao|兴 xìng 高兴 gāo_xìng xīng|镜 jìng 镜子 jìng_zi|拿 ná 拿着 ná_zhe|照 zhào 照片 zhào_piàn|千 qiān 一千 yì_qiān|裙 qún 裙子 qún_zi|眉 méi 眉毛 méi_mao|鼻 bí 鼻子 bí_zi|嘴 zuǐ 嘴巴 zuǐ_ba|脖 bó 脖子 bó_zi bō|臂 bì 手臂 shǒu_bì bei|肚 dù 肚子 dù_zi dǔ|腿 tuǐ 大腿 dà_tuǐ|脚 jiǎo 小脚 xiǎo_jiǎo jué|蜻 qīng 蜻蜓 qīng_tíng jīng|蜓 tíng 蜻蜓 qīng_tíng diàn|迷 mí 迷路 mí_lù mì|藏 cáng 躲藏 duǒ_cáng zàng zāng|造 zào 建造 jiàn_zào cào cāo
# 6
蚂 mǎ 蚂蚁 mǎ_yǐ mà mā|蚁 yǐ 蚂蚁 mǎ_yǐ|食 shí 食物 shí_wù sì yì|粮 liáng 粮食 liáng_shi|蜘 zhī 蜘蛛 zhī_zhū|蛛 zhū 蜘蛛 zhī_zhū|网 wǎng 球网 qiú_wǎng|圆 yuán 圆形 yuán_xíng|严 yán 严寒 yán_hán|寒 hán 寒冷 hán_lěng|酷 kù 酷热 kù_rè|暑 shǔ 暑假 shǔ_jià|凉 liáng 凉快 liáng_kuai liàng|晨 chén 早晨 zǎo_chén|细 xì 细小 xì_xiǎo|朝 zhāo 朝霞 zhāo_xiá cháo zhū|霞 xiá 朝霞 zhāo_xiá|夕 xī 夕阳 xī_yáng yì|杨 yáng 杨树 yáng_shù|操 cāo 操场 cāo_chǎng|场 chǎng 操场 cāo_chǎng cháng|拔 bá 拔河 bá_hé bō bié fá bèi|拍 pāi 拍手 pāi_shǒu bó|跑 pǎo 跑步 pǎo_bù páo bó|踢 tī 踢球 tī_qiú dié|铃 líng 铃声 líng_shēng|热 rè 很热 hěn_rè|闹 nào 热闹 rè_nao|锻 duàn 锻炼 duàn_liàn|炼 liàn 锻炼 duàn_liàn|体 tǐ 体育 tǐ_yù tī bèn cuì|之 zhī 之后 zhī_hòu zhū zhì|初 chū 初一 chū_yī|性 xìng 本性 běn_xìng|善 shàn 善良 shàn_liáng|习 xí 学习 xué_xí|教 jiào 教室 jiào_shì jiāo|迁 qiān 搬迁 bān_qiān|贵 guì 宝贵 bǎo_guì|专 zhuān 专心 zhuān_xīn|幼 yòu 幼小 yòu_xiǎo yào|玉 yù 玉石 yù_shí|器 qì 乐器 yuè_qì|义 yì 意义 yì_yì|饭 fàn 米饭 mǐ_fàn|能 néng 能力 néng_lì tái nái nài xióng|饱 bǎo 吃饱 chī_bǎo|茶 chá 喝茶 hē_chá|泡 pào 水泡 shuǐ_pào pāo páo|轻 qīng 轻声 qīng_shēng|鞭 biān 鞭炮 biān_pào|炮 pào 鞭炮 biān_pào bāo páo|首 shǒu 一首 yì_shǒu|踪 zōng 踪影 zōng_yǐng|迹 jì 足迹 zú_jì jī|浮 fú 浮萍 fú_píng|萍 píng 浮萍 fú_píng|泉 quán 泉水 quán_shuǐ|流 liú 流水 liú_shuǐ|柔 róu 温柔 wēn_róu|荷 hé 荷花 hé_huā hè hē|露 lù 露水 lù_shuǐ lòu|角 jiǎo 牛角 niú_jiǎo jué lù gǔ|珠 zhū 露珠 lù_zhū|摇 yáo 摇头 yáo_tóu|躺 tǎng 躺下 tǎng_xià tàng|晶 jīng 水晶 shuǐ_jīng|停 tíng 停下 tíng_xià|展 zhǎn 展开 zhǎn_kāi|透 tòu 透明 tòu_míng shū|翅 chì 翅膀 chì_bǎng|膀 bǎng 翅膀 chì_bǎng pāng páng bàng pǎng|唱 chàng 唱歌 chàng_gē|朵 duǒ 花朵 huā_duǒ|腰 yāo 弯腰 wān_yāo|坡 pō 山坡 shān_pō|沉 chén 沉下 chén_xià|伸 shēn 伸手 shēn_shǒu|潮 cháo 潮湿 cháo_shī|湿 shī 潮湿 cháo_shī|呢 ne 你呢 nǐ_ne ní nǐ nī|闷 mēn 闷热 mēn_rè mèn|消 xiāo 消息 xiāo_xi|息 xī 休息 xiū_xi|搬 bān 搬家 bān_jiā sù|响 xiǎng 响声 xiǎng_shēng|棍 gùn 木棍 mù_gùn hùn āo gǔn|汤 tāng 喝汤 hē_tāng shāng|扇 shàn 扇子 shàn_zi shān|萤 yíng 萤火 yíng_huǒ|牵 qiān 牵手 qiān_shǒu|织 zhī 编织 biān_zhī|斗 dǒu 北斗 běi_dǒu dòu zhǔ|具 jù 玩具 wán_jù|次 cì 一次 yí_cì zī cí|丢 diū 丢下 diū_xià|哪 nǎ 哪里 nǎ_lǐ na né nuó nǎi nà niè něi
# 7
新 xīn 新年 xīn_nián|每 měi 每天 měi_tiān|平 píng 平安 píng_ān pián bìng bēng|她 tā 她们 tā_men jiě chí|些 xiē 一些 yì_xiē suò suō|仔 zǐ 仔细 zǐ_xì zǎi zī|检 jiǎn 检查 jiǎn_chá|查 chá 检查 jiǎn_chá zhā chái|所 suǒ 所以 suǒ_yǐ|钟 zhōng 时钟 shí_zhōng|丁 dīng 园丁 yuán_dīng zhēng|元 yuán 一元 yì_yuán|迟 chí 迟到 chí_dào|洗 xǐ 洗手 xǐ_shǒu xiǎn|背 bèi 后背 hòu_bèi bēi|刚 gāng 刚才 gāng_cái|共 gòng 一共 yí_gòng gōng gǒng hóng|汽 qì 汽车 qì_chē gài yǐ|决 jué 决定 jué_dìng|定 dìng 一定 yí_dìng|已 yǐ 已经 yǐ_jīng sì|经 jīng 已经 yǐ_jīng jìng|物 wù 动物 dòng_wù|通 tōng 交通 jiāo_tōng tòng|注 zhù 注意 zhù_yì zhòu|意 yì 意思 yì_si yī|遍 biàn 一遍 yí_biàn|百 bǎi 一百 yì_bǎi bó mò|舌 shé 舌头 shé_tou guā|鬼 guǐ 鬼脸 guǐ_liǎn|脸 liǎn 洗脸 xǐ_liǎn|准 zhǔn 准备 zhǔn_bèi|第 dì 第一 dì_yī|结 jié 结果 jié_guǒ jiē|掰 bāi 掰开 bāi_kāi|扛 káng 扛起 káng_qǐ gāng|满 mǎn 满月 mǎn_yuè|扔 rēng 扔掉 rēng_diào rèng|摘 zhāi 摘花 zhāi_huā|捧 pěng 捧着 pěng_zhe fèng|瓜 guā 西瓜 xī_guā|抱 bào 抱住 bào_zhù pāo pǒu|蹦 bèng 蹦跳 bèng_tiào|追 zhuī 追赶 zhuī_gǎn duī tuī|吵 chǎo 吵闹 chǎo_nào chāo miǎo chào|胖 pàng 长胖 zhǎng_pàng pán pàn|岁 suì 几岁 jǐ_suì|现 xiàn 现在 xiàn_zài|票 piào 车票 chē_piào piāo|交 jiāo 交通 jiāo_tōng|弓 gōng 弓箭 gōng_jiàn|甘 gān 甘甜 gān_tián hān|棉 mián 棉花 mián_huā|娘 niáng 姑娘 gū_niang|治 zhì 治病 zhì_bìng chí|燕 yàn 燕子 yàn_zi yān|别 bié 别人 bié_rén biè|干 gān 干净 gān_jìng gàn àn|然 rán 然后 rán_hòu|奇 qí 奇怪 qí_guài jī ǎi yǐ|颗 kē 一颗 yì_kē|瓢 piáo 水瓢 shuǐ_piáo|碧 bì 碧绿 bì_lǜ|吐 tǔ 吐出 tǔ_chū tù|啦 la 好啦 hǎo_la lā|咕 gū 咕咚 gū_dōng gu|咚 dōng 咕咚 gū_dōng|熟 shú 成熟 chéng_shú shóu|掉 diào 掉下 diào_xià nuó|吓 xià 吓人 xià_rén hè hà|鹿 lù 小鹿 xiǎo_lù lǘ|逃 táo 逃跑 táo_pǎo|命 mìng 生命 shēng_mìng|象 xiàng 大象 dà_xiàng|野 yě 野花 yě_huā shù|拦 lán 拦住 lán_zhù|领 lǐng 带领 dài_lǐng|壁 bì 墙壁 qiáng_bì|墙 qiáng 墙上 qiáng_shàng|蚊 wén 蚊子 wén_zi|咬 yǎo 咬人 yǎo_rén jiāo yāo jiǎo|断 duàn 断开 duàn_kāi|您 nín 您好 nín_hǎo|拨 bō 拨开 bō_kāi|甩 shuǎi 甩开 shuǎi_kāi|赶 gǎn 赶快 gǎn_kuài qián|傻 shǎ 傻瓜 shǎ_guā|转 zhuǎn 转身 zhuǎn_shēn zhuàn zhuǎi|卫 wèi 卫生 wèi_shēng|刷 shuā 牙刷 yá_shuā shuà|梳 shū 梳子 shū_zi|巾 jīn 毛巾 máo_jīn|擦 cā 擦手 cā_shǒu|皂 zào 肥皂 féi_zào|澡 zǎo 洗澡 xǐ_zǎo cāo|盆 pén 脸盆 liǎn_pén`;
const HZ=(()=>{let k=-1;const out=[];HZ_SRC.split('\n').forEach(l=>{if(l.startsWith('#')){k=+l.slice(1);return}
 l.split('|').forEach(e=>{const [c,p,w,wp,...alt]=e.trim().split(' ');if(c)out.push({c,p,w,wp:wp.replace(/_/g,' '),alt,k})})});return out})();
// a character with no tone of its own (了 le, 们 men) is never said alone: only its word, and no « hear it » question
const hzSay=x=>pyTone(x.p)?x.w+'的'+x.c:x.w;
const hzQ=(key,Q,say,stem,right,others,fix,fresh,h)=>{const {opts,r}=gOpts(right,others);
 return{key,Q,say,stem,opts:opts.map(o=>({h:h(o),t:o})),r,fix,fresh}};
GQ.hanzi={first:pk=>pk===ZH,make(pk,k){const out=[];if(pk!==ZH)return out;
 const pool=HZ.filter(x=>x.k<=k),bare=x=>pyBare(x.p);
 const ch=o=>`<b class="ghzo">${esc(o)}</b>`,py=o=>`<b class="gsyl gpy">${esc(o)}</b>`;
 pool.forEach(x=>{const fresh=x.k===k,fix={h:`<b class="ghzo">${esc(x.c)}</b> <b class="gsyl gpy">${esc(x.p)}</b> · ${ruby(x.w,'',0,0)}`,say:hzSay(x)};
  // hear it, find it: never a character that sounds the same (他 她 tā), nor another one of the word said
  const near=shuffle(pool.filter(y=>!x.w.includes(y.c)&&y.c!==x.c&&bare(y)!==bare(x)&&!y.alt.includes(x.p))).slice(0,3).map(y=>y.c);
  if(near.length===3&&pyTone(x.p))out.push(hzQ('hl:'+x.c,tt('Écoute. Quel caractère entends-tu ?'),hzSay(x),EAR,x.c,near,fix,fresh,ch));
  // see it, find its pinyin: the other tones of the same syllable, never another reading of the character
  const t=pyTone(x.p);if(t){const b=bare(x),o=[1,2,3,4].filter(v=>v!==t).map(v=>pyMark(b,v)).filter(v=>!x.alt.includes(v));
   if(o.length<3)o.push(...shuffle(pool.filter(y=>bare(y)!==b).map(y=>y.p)).slice(0,3-o.length));
   out.push(hzQ('hp:'+x.c,tt('Comment se lit ce caractère ?'),'',`<div class="lbig lsm"><b class="ghz">${esc(x.c)}</b></div>`,x.p,o.slice(0,3),fix,fresh,py))}
  // read the pinyin of a word, find the missing character (from the second group)
  if(k>=1&&near.length===3&&[...x.w].filter(c=>c===x.c).length===1){const i=[...x.w].indexOf(x.c),ps=pinyinOf(x);if(ps){const gap=[...x.w].map((c,j)=>j===i?'<span class="ghzgap"></span>':esc(c)).join('');
   out.push(hzQ('hw:'+x.c,tt('Lis le pinyin. Quel caractère manque ?'),'',`<div class="lbig lsm"><ruby><b class="ghz">${gap}</b><rt>${esc(ps)}</rt></ruby></div>`,x.c,near,fix,fresh,ch))}}});
 return shuffle(out)},sayAll:()=>HZ.map(hzSay)};
// the pinyin of the whole word, as read in that word (睡觉 shuì jiào, not the jué of 觉得)
const pinyinOf=x=>x.wp;
// CON-42: a character with several readings (朝 zhāo/cháo) said alone after its word can come out in the wrong one
// (« 朝霞的朝 » read « … de cháo »); tools/voix.mjs gives Chirp the reading in numbered pinyin (zhao1, ü written v)
const zhPron=()=>Object.fromEntries(HZ.filter(x=>x.alt.length).map(x=>[hzSay(x),[x.c,pyBare(x.p).replace('ü','v')+(pyTone(x.p)||5)]]));
window.LECT={css,sonsEN:()=>({mots:EN_SND,voyelles:[...EN_VOW],jamais:EN_NOT,questions:enSons}),ORDER_ALSO,spellQ,series:(l,id,k)=>lSeries(PACKS[l],id,k),sons:k=>({oral:FR_ORAL,mots:frWordsPic().map(x=>x.p),questions:GQ.sons.make(FR,k)}),zhPron,consignes:()=>[...EX.map(e=>e.say()),...(UIL==='en'?[...Object.values(EN_ASK).map(f=>f()),tt('Écoute bien, puis touche le bon dessin.')]:[]),tt('Tes mots sont justes ! Mets le point à la fin.'),tt('Regarde le dessin, puis touche la bonne phrase.'),tt('Bravo ! Maintenant, écris-le sans le modèle.'),tt('Regarde bien le modèle, lettre après lettre.'),
 tt('Regarde et écoute.'),tt('Le son est ici.'),tt('On lit une syllabe après l’autre.'),tt('Ces deux mots commencent pareil. Écoute bien le son d’après.'),...[1,2,3,4].map(n=>pl(n,tt('Il y a {n} syllabe.',{n}),tt('Il y a {n} syllabes.',{n})))],sndKey,pic:e=>LW.has(lwKey(e))?pe(e):null,route,sayAll,phraseBank,PACKS,graphemes,frSentences,build,firstStep,langs,levels,trialQs,playTrial,maker:l=>PACKS[l]?sp=>makeQ(PACKS[l],sp):null,testQs,makeQ,MON,
 exStep:(l,id)=>{const pk=PACKS[l],f=firstStep(pk,id);return{step:stepFor(pk,id)-f,last:lastOf(pk)-f,had:mastered(pk,id)}},lastOf:l=>PACKS[l]?lastOf(PACKS[l]):0,exLabel:(l,id)=>{const e=EX.find(x=>x.id===id);return e?[e.icon,e.title()+(langs().length>1&&LANGS[l]?' '+LANGS[l].flag:'')]:['📖',id]},
 has:(l,id)=>!!PACKS[l]&&exOf(PACKS[l]).some(e=>e.id===id),exIds:l=>PACKS[l]?exOf(PACKS[l]).map(e=>e.id):[],
 stepName:(l,L)=>{const pk=PACKS[l];return pk&&pk.steps&&pk.steps.length?stepName(pk,Math.max(0,Math.min(L,lastOf(pk)))):''}}; // JEU-91: what a monster of the level taught
})();
