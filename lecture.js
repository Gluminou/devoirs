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
const frDet=(x,cap)=>{const v=/^[aeiouyéâîô]/i.test(x.w.replace(/^\[h\]/,''))?"l'":x.g==='f'?'la ':'le ';return cap?v[0].toUpperCase()+v.slice(1):v};
const FR={code:'fr-FR',steps:FR_STEPS,words:FR_WORDS,sp:' ',
 word:x=>sylHTML(x.w),tok:t=>sylHTML(t.t),plain:t=>plainW(t),
 rels:k=>k>=FR_SOUS?['on','under']:['on'],
 sent:(a,rel,b)=>(frDet(a,1)+a.w+' est '+(rel==='on'?'sur':'sous')+' '+frDet(b)+b.w+'.').split(' ').map(t=>({t})),
 sentences:frSentences};

/* ---------- English: Little Wandle Letters and Sounds Revised (a DfE-validated phonics programme, Glums 21 Dec:
   follow each country's official programme) ---------- */
// Reception autumn 1 and 2 (phase 2), spring (phase 3), summer (phase 4), then Year 1 (phase 5).
const EN_STEPS=[
 {n:'s a t p i n m d'},{n:'g o c k ck e u r'},{n:'h b f l'},{n:'ff ll ss j v w x'},{n:'y z zz qu ch sh th ng nk'},
 {n:'ai ee igh oa oo'},{n:'ar or ur ow oi ear air er'},{n:'phase 4 : st, fr, nd…'},{n:'Year 1 : ay ou oy ea ir ie'},{n:'Year 1 : a-e i-e o-e u-e ew aw wh ph'}];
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
# 2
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
van|🚐|s
web|🕸️
box|📦|s
fox|🦊|a
jet|✈️|s
taxi|🚕|s
# 4
yak|🐃|a
yo-yo|🪀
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
# 5
rain|🌧️
nail|💅
bee|🐝|a
feet|🦶
sheep|🐑|a
seed|🌱
queen|👑|a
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
# 6
car|🚗|s
jar|🫙
fork|🍴
corn|🌽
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
popcorn|🍿
shark|🦈|a
church|⛪|s
torch|🔦
# 7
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
plug|🔌
swim|🏊
sled|🛷|s
tractor|🚜|s
scarf|🧣
# 8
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
crayon|🖍️
mouth|👄
# 9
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
dolphin|🐬|a`.split('\n').flatMap(l=>{if(l[0]==='#'){k=+l.slice(1);return[]}const[w,e,r]=l.split('|');return[{w,e,a:r==='a',s:r==='s',k,p:w}]})})();
// Sentences to put back in order, decodable at their step (tricky words as in Little Wandle: is, I, the from the
// start; as, and, has, his, her, go, no, to, into, she, he, of, we, me, be in autumn 2; was, you, they, my, by, all,
// are in spring; said, so, have, like, some, come, do, were, here, little, there, when, what, one, out in summer).
const EN_SENT=`0|Sam is sad.|I tap the tin.|Dad and Pam sit.|I sit in a pit.|Tim and Sid nap.|Pip is mad at Dad.
1|The cat is on a mat.|Dad got a big dog.|I can pat the pig.|Go and pat the cat.|The dog sat on a sock.|Tom can kick it.|The duck can run.|Mum got a red cup.|The rat is in the mud.|I got ten eggs.|Pop the pen in a cup.|The rocket is red.
2|The hen is in the hut.|Dad has a big red bus.|A bat can fit in a bag.|Get the lemon in the bag.
3|Kim fell off the bed.|Ben had a doll and a bell.|The fox is in the box.|Jim has a red van.|Get the jug and the cup.
4|A yak can get wet.|Zak can zip up the bag.|The jet is quick.|The chick is on the ship.|I can sing a song.|The king has a ring.|I had chips with fish.|This shell is thin.|The fish is in the bath.
5|The goat is in the rain.|She can see the moon.|We are all in the boat.|My feet are wet.|He has a book and a coat.|You can see the sheep.
6|The cow is on the farm.|The owl sat on the chair.|Her hair is long.|My car is in the park.|I can hear a horn.|They are in the garden.
7|The frog is in the pond.|I like the little star.|Come and swim in the pond.|What is in the tent?|There is a crab on the sand.|We have some sweets.
8|The boy has a toy.|I can see a bird in the tree.|The girl has a pie.|My shirt is red.|A mouse is in my house.|The girl has a pink shirt.
9|The snake is in the cake.|The boy has a toy kite.|I like to ride my bike.|Can you see the whale?`
 .split('\n').flatMap(l=>{const[k,...s]=l.split('|');return s.map(x=>({w:x.split(' ').map(t=>({t})),k:+k,p:x}))});
const EN={code:'en-GB',steps:EN_STEPS,words:EN_WORDS,sp:' ',
 word:x=>esc(x.w),tok:t=>esc(t.t),plain:t=>t,
 rels:k=>k>=6?['on','under']:['on'], // under needs er
 sent:(a,rel,b)=>`The ${a.w} is ${rel} the ${b.w}.`.split(' ').map(t=>({t})),
 sentences:()=>EN_SENT};

/* ---------- Mandarin: the order of the national first-grade textbook (统编版 一年级上册, 2024 edition: 识字 lessons
   1 to 7 first, then the reading units), Glums 21 Dec: follow each country's official programme. Pictographs come
   first in the textbook too. Steps 4 to 7 gather the picturable first-grade words of the reading units. ---------- */
const ZH_STEPS=[{n:'leçons 1 à 3 : les gens et le corps'},{n:'leçon 4 : la nature'},{n:'leçons 5 et 6 : le temps, les plantes'},
 {n:'leçon 7 : le cartable'},{n:'les saisons : les animaux'},{n:"l'école et la famille"},{n:'animaux et voyages'},{n:'la maison'}];
// '# step' then: characters | pinyin | emoji | a or s (as in English) | look (words with the same look make the traps)
const ZH_WORDS=(()=>{let k=-1;return `# 0
人|rén|🧍|a|person
口|kǒu|👄||box
耳|ěr|👂||box
目|mù|👁️||box
手|shǒu|✋||horn
足|zú|🦶||box
# 1
日|rì|☀️||box
月|yuè|🌙|s|box
山|shān|⛰️|s|tri
川|chuān|🏞️|s|tri
水|shuǐ|💧||water
火|huǒ|🔥||water
田|tián|🌾||box
禾|hé|🌱||tree
# 2
云|yún|☁️|s|tri
雨|yǔ|🌧️||water
风|fēng|🌬️||person
花|huā|🌸||grass
鸟|niǎo|🐦|a|bird
虫|chóng|🐛|a|box
木|mù|🌳|s|tree
林|lín|🌲|s|tree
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
学校|xuéxiào|🏫|s|school
医院|yīyuàn|🏥|s|school
朋友|péngyǒu|🧑‍🤝‍🧑||ma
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
const ZH={code:'zh-CN',steps:ZH_STEPS,words:ZH_WORDS,sp:'',han:1,no:['ordre'],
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
function traps(pk,t,pool,n){const c=pool.filter(x=>x!==t&&x.e!==t.e).map(x=>({x,v:(pk.like?pk.like(t,x):like(t.p,x.p))+Math.random()*1.2})).sort((u,v)=>v.v-u.v);
 return shuffle(c.slice(0,n+2)).slice(0,n).map(o=>o.x)}

// Word pictures drawn in the game's style (art/lw/<code points>.webp, Glums 21 Dec): LW lists the drawn ones, written by
// the image script; an emoji with no drawing shows as itself.
const LW=new Set(["1f344", "1f34a", "1f353", "1f35a", "1f366", "1f3aa", "1f3ca", "1f3d4", "1f400", "1f43a", "1f441", "1f44d", "1f475", "1f577", "1f6b2", "1f6cf", "1f992", "1f999", "1f9c0", "1f9da", "1f9f1", "1f9f5", "2600", "2702", "2744"]),LW_V='1';
const lwKey=e=>[...String(e)].filter(c=>c!=='\ufe0f').map(c=>c.codePointAt(0).toString(16)).join('-');
const pe=e=>LW.has(lwKey(e))?`<img class="lwi" src="art/lw/${lwKey(e)}.webp?v=${LW_V}" alt="" draggable="false">`:e;
// The picture of « A on B »: A small over B; « A under B »: B over A small.
const scene=(top,bot)=>`<span class="lscene"><span class="t">${top}</span><span class="u">${bot}</span></span>`;
const pic=(a,rel,b)=>rel==='on'?scene(`<i class="sm">${pe(a.e)}</i>`,pe(b.e)):scene(pe(b.e),`<i class="sm">${pe(a.e)}</i>`);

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
// Levels of the exercises (4.80, Lecture is a subject): synced with the rest of her progress, devoirs.lect.<lang>.<exercise>.
// The trial kept them on the device (devoirs-local.lect.[<lang>.]<exercise>): copied once, nothing lost.
const lvKey=(pk,id)=>'devoirs.lect.'+pk.code+'.'+id;
const oldKey=(pk,id)=>'devoirs-local.lect.'+(pk===FR?'':pk.code+'.')+id;
let moved=false;
function migrate(){if(moved)return;moved=true;
 for(const pk of Object.values(PACKS))for(const e of EX){const o=store.get(oldKey(pk,e.id),null);if(o!=null&&store.get(lvKey(pk,e.id),null)==null)store.set(lvKey(pk,e.id),+o)}}
const stepFor=(pk,id)=>{migrate();const f=firstStep(pk,id),L=lastOf(pk),v=+store.get(lvKey(pk,id),f);return Math.max(f,Math.min(L,isFinite(v)?Math.floor(v):f))};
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
   qs.push({s:pk.sent(a,rel,b),src:[a.p,rel,b.p],srcs:opts.map(o=>[o[0].p,o[1],o[2].p]),fresh:x.k===k,opts:opts.map(o=>({h:pic(...o),ok:o[0]===a&&o[1]===rel&&o[2]===b}))})}}
 else{const pool=pk.sentences().filter(x=>x.k<=k),fresh=pool.filter(x=>x.k===k);
  for(let j=0;j<N;j++){const t=take(pool,fresh,x=>x.p);if(!t)break;const w=t.w;let o;
   for(let z=0;z<20;z++){o=shuffle(w.map((x,i)=>({x,i})));if(o.some((y,i)=>y.x.t!==w[i].t))break}qs.push({t,w,o})}}
 return qs}

const CSS=`.lword{font-family:var(--display);font-weight:700;font-size:clamp(46px,12vw,84px);text-align:center;margin:6px 0 16px;line-height:1.15}
.lsent{font-family:var(--display);font-weight:600;font-size:clamp(26px,6.4vw,44px);text-align:center;margin:6px auto 16px;line-height:1.35;max-width:900px}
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

// The exercises of one language, in the page every subject has (sleeping monster first, mastered ones below), with a
// chip per language on top (😴 where a monster of that language sleeps).
function menu(){css();migrate();const pk=P(),L=langs(),lang=pk.code;
 exercisePage('lecture',exOf(pk).map(e=>{const f=firstStep(pk,e.id),k=stepFor(pk,e.id);
  return{id:lang+'|'+e.id,icon:e.icon,title:e.title(),j:k-f,n:lastOf(pk)-f+1,m:mastered(pk,e.id)}}),'#lecture/exercice/');
 const v=view();
 if(L.length>1){const d=document.createElement('div');d.className='llangs';
  d.innerHTML=L.map(l=>`<button class="chip" data-lang="${l}" aria-pressed="${l===lang}">${langName(l)}${cdOf('lecture',l)?' 😴':''}</button>`).join('');
  const r=v.querySelector('.exrule');v.insertBefore(d,r?r.nextSibling:v.firstChild)}
 const n=document.createElement('p');n.className='note';
 n.textContent=pk===FR?tt('Les niveaux suivent la progression du guide officiel du CP (Éducation nationale).'):pk===EN?tt('Les niveaux suivent l\'ordre Letters and Sounds de l\'école anglaise.'):tt('Les niveaux commencent par les caractères qui ressemblent à ce qu\'ils dessinent. Le pinyin aide au début, puis le caractère reste seul.');
 v.appendChild(n);
 v.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{P1(b.dataset.lang);sfx('pop');menu()})}

/* One run of questions, for an exercise (10 of one kind) or a Test (4.80: 15 mixing the kinds, against the monster of
   the language, with the arena above; also the placement trial). Each question carries its kind (q.id). */
function play(pk,qs,k,M){css();if(!qs.length){view().innerHTML=`<p class="note">${tt('Pas encore assez de mots pour cet exercice.')}</p>`;return}
 const test=!!M.test,lang=pk.code;if(test&&!M.run&&typeof battleFit==='function')battleFit(qs.length);
 let i=0,ok=0,locked=false,t0=0,ms=0,alive=true;const res=[];
 const R=test&&typeof runOpen==='function'?runOpen(M.run,'lecture',lang,qs.map(q=>q.spec)):null;
 if(R&&M.run){i=M.run.i;ok=M.run.ok;ms=(M.run.secs||0)*1000;[...M.run.res].forEach((c,j)=>res[j]=c==='1')}
 leave=()=>{alive=false;hush()};
 // One sentence shows pinyin on all its words or on none: while one word is new, every word has it (Glums saw a tile without).
 const tk=toks=>{const on=pk.han&&toks.some(t=>t.py&&k-t.k<=1);return t=>pk.tok(on?Object.assign({},t,{k}):t,k)};
 const sent=toks=>toks.map(tk(toks)).join(pk.sp);
 const plainOf=toks=>sayOf(pk,toks);
 const exOfQ=q=>EX.find(e=>e.id===q.id),said=new Set();
 const dots=()=>`<div class="dots">${qs.map((_,j)=>`<span class="dot${j===i?' cur':''}${res[j]===true?' ok':res[j]===false?' no':''}"></span>`).join('')}</div>`;
 const top=q=>`${dots()}<div class="lconsigne"><span>${esc(exOfQ(q).say())}</span><button class="btn" id="lsay" aria-label="${esc(tt('Réécouter la consigne'))}">🔊</button></div>`;
 const draw=()=>{locked=false;const q=qs[i],id=q.id;let h='';
  if(id==='mot-image')h=`<div class="lword">${pk.word(q.t,k)}</div><div class="lpics">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="${j+1}">${pe(o.e)}</button>`).join('')}</div>`;
  else if(id==='image-mot')h=`<div class="lbig" aria-hidden="true">${pe(q.t.e)}</div><div class="lwords">${q.opts.map((o,j)=>`<button class="gc" data-j="${j}"><span>${pk.word(o,k)}</span></button>`).join('')}</div>`;
  else if(id==='phrase-image')h=`<div class="lsent">${sent(q.s)}</div><div class="lpics sc">${q.opts.map((o,j)=>`<button class="lpic" data-j="${j}" aria-label="${j+1}">${o.h}</button>`).join('')}</div>`;
  else h=`<div class="lline" id="lline"></div><div class="lbank">${q.o.map((o,j)=>`<button class="ltile" data-j="${j}">${tk(q.w)(o.x)}</button>`).join('')}</div>
   <div class="row" style="justify-content:center"><button class="btn" id="lundo">↩️ ${tt('Retirer le dernier mot')}</button><button class="btn main big" id="lok" disabled>${tt('Valider ✓')}</button></div>`;
  view().innerHTML=`<div class="${pk.han?'lhan':''}">${top(q)+h}</div><div class="fb" id="fb"></div>`;
  const say=exOfQ(q).say();$('lsay').onclick=()=>sayUI(say);
  // Glums (21 Dec): each instruction is read aloud once per Test or exercise, the first time its kind of question
  // comes; after that only the 🔊 button reads it again
  if(!said.has(id)){said.add(id);setTimeout(()=>{if(alive)sayUI(say)},250)}
  t0=Date.now();
  if(id==='ordre')wireOrder(q);else view().querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>answer(+b.dataset.j,b))};
 function wireOrder(q){const placed=[],line=$('lline');
  const paint=()=>{const v=$('lok');if(v)v.disabled=placed.length<q.o.length;line.innerHTML=placed.map((j,n)=>`<button class="ltile" data-p="${n}">${tk(q.w)(q.o[j].x)}</button>`).join('');
   view().querySelectorAll('.lbank .ltile').forEach(b=>b.classList.toggle('gone',placed.includes(+b.dataset.j)));
   line.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{if(locked)return;placed.splice(+b.dataset.p,1);paint()})};
  view().querySelectorAll('.lbank .ltile').forEach(b=>b.onclick=()=>{if(locked)return;const j=+b.dataset.j;if(placed.includes(j))return;placed.push(j);sfx('pop');paint()});
  // Glums (4.70): she checks herself with « Valider », once every word is placed; nothing is judged before
  $('lok').onclick=()=>{if(locked||placed.length<q.o.length)return;const good=placed.every((j,n)=>q.o[j].x.t===q.w[n].t);line.classList.add(good?'ok':'no');
   answer(good?1:0,null,good,placed.map(j=>pk.plain(q.o[j].x.t)).join(pk.sp))};
  $('lundo').onclick=()=>{if(locked||!placed.length)return;placed.pop();paint()}}
 function answer(j,el,orderOk,orderTxt){if(locked)return;locked=true;const q=qs[i],id=q.id;ms+=Math.min(60000,Date.now()-t0);
  const right=id==='ordre'?!!orderOk:id==='phrase-image'?q.opts[j].ok:q.opts[j]===q.t;res[i]=right;if(right)ok++;beep(right);
  if(id!=='ordre')view().querySelectorAll('[data-j]').forEach(b=>{const n=+b.dataset.j,good=id==='phrase-image'?q.opts[n].ok:q.opts[n]===q.t;
   if(n===j)b.classList.add(right?'ok':'no');if(!right&&good)b.classList.add('ok')});
  const d=view().querySelectorAll('.dot')[i];if(d)d.classList.add(right?'ok':'no');
  // the correction always shows the pinyin (she needs to hear and see the right answer)
  const toks=id==='ordre'?q.w:id==='phrase-image'?q.s:[{t:q.t.w,py:q.t.py,k:k}];
  const fixHTML=toks.map(t=>pk.tok(Object.assign({},t,{k}),k)).join(pk.sp),fixSay=plainOf(toks);
  if(test){if(right)battleHit();else battleMiss(lang+'|'+id);if(R)runTick(R,i+1,ok,res.map(x=>x?'1':'0').join(''),ms/1000)}
  if(!right&&typeof logError==='function'){const you=id==='ordre'?orderTxt:id==='phrase-image'?'':id==='image-mot'?pk.plain(q.opts[j].w):q.opts[j].e;
   logError('lecture',exOfQ(q).title()+(pk!==FR?' · '+pk.code:''),id==='image-mot'?q.t.e:id==='mot-image'?pk.plain(q.t.w):fixSay,you,fixSay,test)}
  if(right){$('fb').innerHTML=`<div class="say ok">${tt('Bravo !')}</div>`;const at=i;
   setTimeout(()=>{if(alive&&i===at){if(test&&typeof battle!=='undefined'&&battle&&battle.dead)finish();else next()}},id==='ordre'?1500:1100);return}
  $('fb').innerHTML=`<div class="corr"><div class="say no">${tt('Pas tout à fait')}</div><div class="lfix ${pk.han?'lhan':''}">${fixHTML}</div></div><button class="btn main big" id="nx">${i===qs.length-1?tt('Fini ★'):tt('Suivant ▶')}</button>`;
  const sayFix=()=>alive?speak(fixSay,pk.code,.8):null;
  if(typeof fixWait==='function')fixWait($('nx'),sayFix);else setTimeout(sayFix,450);$('nx').onclick=next;$('fb').scrollIntoView({block:'nearest',behavior:'smooth'})}
 function next(){if(typeof hush==='function')hush();i++;if(i<qs.length)draw();else finish()}
 function finish(){const n=res.filter(x=>x!=null).length,secs=Math.round(ms/1000);
  if(typeof sessionDone==='function')sessionDone('lecture',test,n,ok,secs,lang);
  if(test)return battleEnd(ok,n,()=>testPage(lang),'#lecture','',lang);
  M.done(ok,n,ms)}
 if(i>=qs.length)return finish();
 draw()}

// An exercise: 10 questions of one kind at her level of that exercise, in the language chosen on the page.
function run(id){const pk=P(),E=exOf(pk).find(e=>e.id===id);if(!E)return menu();
 const k=stepFor(pk,id),L=lastOf(pk);header(E.title(),'#lecture/exercice');
 play(pk,build(pk,id,k).map(q=>Object.assign(q,{id})),k,{done(ok,n,ms){const good=ok/n>=.8,cur=+store.get(lvKey(pk,id),-1);let msg;
  if(good&&k<L){store.set(lvKey(pk,id),k+1);msg=`<p class="lvlmove up">🚀 ${tt('Niveau supérieur ! Prochain exercice : {step}',{step:esc(stepName(pk,k+1))})}</p>`}
  else if(good){if(!(cur>L))store.set(lvKey(pk,id),L+1);msg=`<p class="lvlmove up">🏆 ${tt('Exercice maîtrisé : tu as lu tout ce qui est prévu jusqu\'ici !')}</p>`}
  else msg=`<p class="lvlmove down">${tt('On garde ce niveau ({step}). Encore un essai ?',{step:esc(stepName(pk,k))})}</p>`;
  // one more done for a monster asleep in this language (the exercises of the kinds she missed in the fight)
  const cd=typeof cdAfter==='function'?cdAfter('lecture',pk.code+'|'+id,ok,n):'';
  const avg=Math.round(ms/n/100)/10,log=store.get('devoirs-local.lect.log',[]);log.push({d:new Date().toISOString().slice(0,10),lang:pk.code,id,k,ok,n,s:avg});store.set('devoirs-local.lect.log',log.slice(-60));
  endCard(ok,n,'lecture',id,()=>run(id),'#lecture/exercice',cd+msg+`<p class="note">⏱ ${tt('{s} s en moyenne par question',{s:String(avg).replace('.',',')})}</p>`)}})}

/* ---------- Tests (4.80): the monsters of Lecture, one row per language like the dictation ---------- */
// 15 questions mixing the exercises the language offers at the monster's step (each kind in turn, half on what the
// step brings); past the last step every step is revised. A word, a picture sentence or a sentence to put in order
// comes once only (a Test never repeats a question, Glums): the key is the word, whatever the kind.
const qKeyOf=q=>q.id==='mot-image'||q.id==='image-mot'?'w:'+q.t.p:q.id==='phrase-image'?'p:'+q.src.join('|'):'s:'+q.t.p;
function specOf(q){if(q.id==='phrase-image')return{x:q.id,s:q.src,o:q.srcs};if(q.id==='ordre')return{x:q.id,t:q.t.p,o:q.o.map(y=>y.i)};return{x:q.id,t:q.t.p,o:q.opts.map(o=>o.p)}}
function finishQ(q){q.k=qKeyOf(q);q.type='lect';q.spec=specOf(q);return q}
function makeQ(pk,sp){const W=p=>pk.words.find(x=>x.p===p);
 if(sp.x==='mot-image'||sp.x==='image-mot'){const t=W(sp.t),opts=sp.o.map(W);if(!t||opts.some(o=>!o))return null;return finishQ({id:sp.x,t,opts})}
 if(sp.x==='phrase-image'){const [a,rel,b]=[W(sp.s[0]),sp.s[1],W(sp.s[2])];if(!a||!b)return null;const opts=sp.o.map(([x,r,y])=>[W(x),r,W(y)]);if(opts.some(o=>!o[0]||!o[2]))return null;
  return finishQ({id:sp.x,s:pk.sent(a,rel,b),src:sp.s,srcs:sp.o,opts:opts.map(o=>({h:pic(...o),ok:o[0]===a&&o[1]===rel&&o[2]===b}))})}
 const t=pk.sentences().find(x=>x.p===sp.t);if(!t||sp.o.length!==t.w.length)return null;return finishQ({id:'ordre',t,w:t.w,o:sp.o.map(i=>({x:t.w[i],i}))})}
const N_TEST=15;
function testQs(pk,k,n){const lists=exOf(pk).filter(e=>firstStep(pk,e.id)<=k).map(e=>build(pk,e.id,k).map(q=>finishQ(Object.assign(q,{id:e.id}))));
 const out=[],seen=new Set();for(let r=0;out.length<n&&r<12;r++)lists.forEach(l=>{const q=l[r];if(q&&out.length<n&&!seen.has(q.k)){seen.add(q.k);out.push(q)}});
 return out}
const levels=lang=>PACKS[lang]?PACKS[lang].steps.length:0;
// The Test page of one language: the monster, then the fight (or the one left unfinished, or the sleeping monster)
function testPage(lang){const pk=PACKS[lang];if(!pk)return go('#lecture/test');P1(lang);css();
 header(tt('Lecture : test'),'#lecture/test');const L=level('lecture',lang),last=lastOf(pk),k=Math.min(L,last);
 const start=run=>{const qs=run?runQs(run,sp=>makeQ(pk,sp)):null;if(run&&!qs){runClear('lecture',lang);return testPage(lang)}
  play(pk,qs||testQs(pk,k,N_TEST),k,{test:1,run:qs?run:null})};
 testIntro('lecture',lang,L,()=>start(null),`<p class="heard">${langName(lang)} · ${esc(L>last?tt('révision de tous les sons'):stepName(pk,k))}</p>`,r=>start(r))}
function testList(){const L=langs();if(L.length<2)return testPage(L[0]);header(tt('Lecture : test'),'#lecture');
 view().innerHTML=`<p class="sect">${tt('Choisis ta langue de combat')}</p><div class="list">${L.map(l=>{const n=level('lecture',l);
  return `<button class="item ex fight" data-go="#lecture/test/${l}"><span class="mini">${monsterSVG(n,'lecture',l)}</span><span class="tx"><b>${langName(l)}</b><small>${tt('Niveau {L} : {name}',{L:n,name:esc(monsterName(n,'lecture',l))})}${runGet('lecture',l)?' · ⚔️ '+tt('combat à finir'):cdOf('lecture',l)?' · 😴 '+tt('fait la sieste'):''}</small></span></button>`}).join('')}</div>`;
 view().querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>go(x.dataset.go))}
// The placement trial: one question a probe level, on what that level brings when it can (never « ordre »: too long)
function trialQs(lang,lv){const pk=PACKS[lang],seen=new Set(),qs=[],out=[];
 lv.forEach(L=>{const k=Math.min(L,lastOf(pk)),ids=exOf(pk).filter(e=>firstStep(pk,e.id)<=k&&e.id!=='ordre').map(e=>e.id);
  for(let g=0;g<20&&ids.length;g++){const id=pick(ids),l=build(pk,id,k).map(q=>finishQ(Object.assign(q,{id}))).filter(q=>!seen.has(q.k));
   const q=l.find(x=>x.t?x.t.k===k:x.fresh)||(g>10?l[0]:null);if(!q)continue;seen.add(q.k);qs.push(q);out.push(L);break}});
 return {qs,levels:out}}
function playTrial(lang,qs){const pk=PACKS[lang];P1(lang);play(pk,qs,lastOf(pk),{test:1})}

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
  pk.sentences().forEach(x=>out.push([pk.code,sayOf(pk,x.w)]))}
 return out}
// The names of the 48 monsters of Lecture (world of tales, drawn 2026-12-21), the same in every language.
const MON=['Pagelot','Gribouillon','Marque-Pou','Encrinou','Plumichon','Croque-Page','Bavardou','Syllabulle','Chuchoti','Tourne-Page','Rimailleur','Contapoil',
 'Lunettor','Fabulo','Pantouflard','Ogrelet','Loupiot','Citrouillard','Lanterno','Reine Bavarde','Dragonnet des Contes','Miroiro','Haricouille','Sorcinette',
 'Trollivre',"Pain d'Épicier",'Grenouillot','Chat Bottard','Pantin Menteur','Grand Méchant Lourd','Licornette',"Génie de l'Encrier",'Tapis Volard','Plumassier','Capitaine Chapitre','Géant Grimoire',
 'Fée Rature','Bouquinosaure','Sphinx Devinette','Kraken des Pages','Roi Grimoire','Dame Dictionnaire','Chimère Conteuse','Phénix Plume',"Golem d'Encre",'Hydre Bavarde','Dragon Bibliothécaire','Empereur des Histoires'];
window.LECT={route,sayAll,phraseBank,PACKS,graphemes,frSentences,build,firstStep,langs,levels,trialQs,playTrial,testQs,makeQ,MON,
 lastOf:l=>PACKS[l]?lastOf(PACKS[l]):0,exLabel:(l,id)=>{const e=EX.find(x=>x.id===id);return e?[e.icon,e.title()+(langs().length>1&&LANGS[l]?' '+LANGS[l].flag:'')]:['📖',id]},
 has:(l,id)=>!!PACKS[l]&&exOf(PACKS[l]).some(e=>e.id===id)};
})();
