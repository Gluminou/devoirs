/* ---------- SON-41: the corrections of maths read aloud ---------- */
/* Glums, 1 January (03:07, 03:41 UTC): as in the other subjects, the narrator says the right answer, then a short rule, two
   clips; the detailed sum stays written and is never read. Only after a mistake (and in the example of the guided exercise).
   phrase(language, exercise, q.a): the answer; an answer in pictures is shown in green. RULES: per exercise,
   [pattern looked for in the written reason (q.why), sentence], the first that matches wins, '' = all. Nothing is said by the
   device's voice: only recorded sentences (voxHas), so an answer of the later classes keeps its written correction alone. */
const CORR=(()=>{
const U=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'],D=[,,'vingt','trente','quarante','cinquante','soixante'];
const fr=n=>n<20?U[n]:n<70?D[n/10|0]+(n%10?(n%10===1?' et un':'-'+U[n%10]):''):n<80?(n===71?'soixante et onze':'soixante-'+U[n-60]):n<100?'quatre-vingt'+(n===80?'s':'-'+U[n-80]):n===100?'cent':'';
const E=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],T=[,,'twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const en=n=>n<20?E[n]:n<100?T[n/10|0]+(n%10?'-'+E[n%10]:''):n<1000?E[n/100|0]+' hundred'+(n%100?' and '+en(n%100):''):'';
const OF=[,'premier','deuxième','troisième','quatrième','cinquième','sixième','septième','huitième','neuvième','dixième','onzième','douzième','treizième','quatorzième','quinzième','seizième','dix-septième','dix-huitième','dix-neuvième','vingtième'],OE=[,'first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth','twentieth'];
const BETE={'🦊':['le renard','the fox'],'🐰':['le lapin','the rabbit'],'🐮':['la vache','the cow'],'🐻':['l’ours','the bear'],'🐯':['le tigre','the tiger'],'🐸':['la grenouille','the frog'],'🐥':['le poussin','the chick'],'🐵':['le singe','the monkey'],'🐼':['le panda','the panda'],'🐶':['le chien','the dog'],'🐱':['le chat','the cat'],'🐷':['le cochon','the pig']};
const FRAC={'1/2':'one half','1/4':'one quarter','2/4':'two quarters','3/4':'three quarters','1/3':'one third'},FORME={cercle:'le cercle',rectangle:'le rectangle',triangle:'le triangle','carré':'le carré'},SOL={pyramide:'la pyramide','cône':'le cône',cylindre:'le cylindre',boule:'la boule',cube:'le cube','pavé':'le pavé'};
function phrase(ui,t,a){const F=ui==='fr',N=F?fr:en,S=x=>x?(F?'La bonne réponse est '+x+'.':'The right answer is '+x+'.'):'';a=String(a).replace(/'/g,'’');let m;
 if(t==='compare')return F?'La bonne réponse est : '+{'<':'plus petit','>':'plus grand','=':'égal'}[a]+'.':'The right answer is: '+{'<':'smaller than','>':'bigger than','=':'equal'}[a]+'.';
 if(t==='collection'){const n=[...a.replace(/[\s\uFE0F]/g,'')].length;return S(F?'la boîte de '+fr(n):'the box of '+en(n))}
 if(t==='quadrillage'||t==='motifs'||t==='alignes'||/[·↑↓←→]/.test(a)||(t==='solides'&&/\p{Extended_Pictographic}/u.test(a)))return F?'Regarde la bonne réponse, en vert.':'Look at the right answer, in green.';
 if(t==='horloge'&&/^\d+$/.test(a)||(m=/^(\d+) h$/.exec(a))){const h=+(m?m[1]:a);return F?(h===1?'La bonne réponse est une heure.':'La bonne réponse est '+fr(h)+' heures.'):S(en(h)+' o’clock')}
 if(/^\d+$/.test(a))return S(N(+a));
 if(BETE[a])return S(BETE[a][F?0:1]);
 if((m=/^(\d+)(er|e|st|nd|rd|th)$/.exec(a)))return S(F?'le '+OF[+m[1]]:'the '+OE[+m[1]]);
 if((m=/^([A-E])(\d)$/.exec(a)))return F?'La bonne réponse est la case '+m[1]+' '+fr(+m[2])+'.':'The right answer is square '+m[1]+' '+en(+m[2])+'.';
 if((m=/^entre (\d+) et (\d+)$|^between (\d+) and (\d+)$/.exec(a)))return S(F?`entre ${fr(+m[1])} et ${fr(+m[2])}`:`between ${en(+m[3])} and ${en(+m[4])}`);
 if((m=/^(\d+) (c?m)$/.exec(a)))return S(F?fr(+m[1])+(m[2]==='m'?' mètres':' centimètres'):en(+m[1])+(m[2]==='m'?' metres':' centimetres'));
 if(F){if(FORME[a])return S(FORME[a]);if(SOL[a])return S(SOL[a])}
 else{if(FRAC[a])return S(FRAC[a]);if((m=/^(\d+):(\d\d)$/.exec(a))){const h=+m[1],k=+m[2];return S(k===30?'half past '+en(h):k===15?'quarter past '+en(h):k===45?'quarter to '+en(h%12+1):en(h)+(k<10?' oh '+en(k):' '+en(k)))}
  if((m=/^(\d+) (o’clock.*|minutes|hours)$/.exec(a)))return S(en(+m[1])+' '+m[2]);if(t==='formes'||t==='solides')return S(/^the /.test(a)?a:'the '+a)}
 return S(a.replace(/\b(\d+)\b/g,(_,d)=>d==='1'&&F?'une':N(+d)))}
const FR={
saut:[['','Pour compter de deux en deux, ajoute toujours deux au nombre d’avant.']],
rendu:[['','Pars du prix, et compte jusqu’au billet donné : c’est la monnaie à rendre.']],
formes:[['4 côtés pareils','Le carré a quatre côtés pareils et quatre coins bien droits.'],['3 côtés','Le triangle a trois côtés et trois pointes.'],['Tout rond','Le cercle est tout rond, sans aucun coin.'],['','Le rectangle a quatre coins bien droits, deux grands côtés et deux petits.']],
soustrou:[['','Le nombre caché, c’est ce qu’on a enlevé. Cherche combien il manque entre les deux nombres écrits.']],
droite:[['','Pars du premier nombre, puis recule, un bond à la fois.']],
trou:[['boîte de 10','Regarde la boîte de dix : les cases vides montrent ce qu’il manque.'],['\\+ 0 =','Quand on ajoute zéro, le nombre ne change pas.'],['Il manque','Pour trouver ce qui manque, enlève le petit nombre du grand.'],['donc','Aide-toi des petits nombres que tu connais, puis ajoute les dizaines.'],['','Pars du nombre écrit, et compte les bonds jusqu’au résultat.']],
monnaie:[['Sans pièce','N’utilise pas de pièce de un euro : termine avec des pièces de deux euros.'],['Une seule pièce','Une seule pièce suffit.'],['Un seul billet','Un seul billet suffit.'],['','Prends d’abord le plus gros billet ou la plus grosse pièce qui ne dépasse pas, puis complète.']],
probleme:[['descendent','Des personnes descendent du bus : il y en a moins, donc on enlève.'],['partent','Des oiseaux s’envolent : il y en a moins, donc on enlève.'],['réunit','On met tout le monde ensemble : on ajoute.'],['','Il y en a plus qu’avant : on ajoute.']],
add:[['zéro','Ajouter zéro ne change rien.'],['Passe par 10','Va d’abord jusqu’à dix, puis ajoute le reste.'],['izaines','Ajoute les dizaines ensemble, puis les unités ensemble.'],['','Pars du plus grand nombre, puis avance, un par un.']],
sub:[['Enlever zéro','Enlever zéro ne change rien.'],['izaines','Enlève les dizaines, puis enlève les unités.'],['recule','Pars du plus grand nombre, puis recule, un par un.'],['','Pour vérifier, ajoute ce que tu as enlevé : tu dois retrouver le nombre du début.']],
comp:[['boîte de 10','Compte à partir du nombre écrit, et arrête-toi à dix.'],['En dizaines','Compte les dizaines qui manquent, puis écris un zéro derrière.'],['Compte à partir','Pars du nombre écrit, et compte les bonds jusqu’au résultat.'],['','Va d’abord jusqu’à la dizaine suivante, puis ajoute les dizaines qui manquent.']],
count:[['boîtes? pleines?','Chaque boîte pleine contient dix objets. Compte les boîtes, puis les objets qui restent.'],['','Touche chaque objet une seule fois. Le dernier nombre que tu dis, c’est combien il y en a.']],
compare:[['même nombre','C’est le même nombre des deux côtés : on écrit le signe égal.'],['on regarde les unités','Les dizaines sont pareilles, alors on regarde les unités. La pointe du signe montre le plus petit nombre.'],['d.abord les dizaines','Regarde d’abord les dizaines. La pointe du signe montre toujours le plus petit nombre.'],['','La pointe du signe montre toujours le plus petit nombre.']],
next:[['dizaine suivante','Après neuf unités, on passe à la dizaine suivante.'],['','Le nombre d’après, c’est un de plus.']],
prev:[['dizaine d.avant','Juste avant une dizaine, il y a un nombre qui finit par neuf.'],['','Le nombre d’avant, c’est un de moins.']],
double:[['','Le double, c’est deux fois le même nombre : ajoute le nombre à lui-même.']],
moitie:[['','La moitié, c’est partager en deux parts égales.']],
heure:[['','La petite aiguille montre l’heure. Quand la grande aiguille est tout en haut, c’est l’heure pile.']],
dizaines:[['barres?','Compte d’abord les barres de dix, puis ajoute les petits cubes.'],['','Le chiffre des dizaines s’écrit en premier, puis le chiffre des unités.']],
dizsup:[['Compte à partir','Compte à partir du nombre écrit, et arrête-toi à la dizaine suivante.'],['','Regarde les unités, et cherche combien il manque pour aller à dix.']],
saut10:[['','Quand on ajoute dix, le chiffre des dizaines avance de un. Les unités ne bougent pas.']],
longueur:[['part du 0','Le trait part du zéro : lis le nombre de la règle où il s’arrête.'],['même longueur','Les traits partent du même endroit. Deux traits s’arrêtent au même endroit : ils ont la même longueur.'],['plus court','Les traits partent du même endroit : le plus court s’arrête le premier.'],['','Les traits partent du même endroit : le plus long va le plus loin.']],
masse:[['léger monte','Sur une balance, le côté le plus léger monte.'],['lourd descend','Sur une balance, le côté le plus lourd descend.'],['','Regarde chaque balance : ce qui est plus lourd descend. Range ensuite les objets dans l’ordre demandé.']],
partage:[['assiette','Mets les gâteaux un par un, une assiette après l’autre, jusqu’à ce qu’il n’y en ait plus.'],['','Distribue un par un, chacun son tour, jusqu’à ce qu’il n’y en ait plus.']],
ordinal:[['','Commence à compter au drapeau : le premier est juste à côté.']],
reperage:[['devant la boîte','On voit l’animal en entier : il cache un morceau de la boîte, donc il est devant.'],['derrière la boîte','La boîte cache un morceau de l’animal : il est donc derrière.'],['La gauche','La gauche, c’est le côté de ta main gauche, quand tu regardes l’image.'],['La droite','La droite, c’est le côté de ta main droite, quand tu regardes l’image.'],['flèche','Suis les flèches une par une, et avance d’une case à chaque flèche.'],['colonne|lettre','Descends pour lire la lettre, puis va à gauche pour lire le nombre.'],['','Regarde où est l’animal par rapport à la table.']],
solides:[['ne roulent pas','Les solides qui n’ont que des faces plates ne roulent pas.'],['peuvent rouler','Les solides qui ont une partie arrondie peuvent rouler.'],['6 faces carrées','Le cube a six faces carrées, toutes pareilles.'],['6 faces rect','Le pavé a six faces, comme une boîte à chaussures.'],['boule','La boule est toute ronde : elle roule dans tous les sens.'],['cylindre','Le cylindre a un disque à chaque bout, comme une boîte de conserve.'],['cône','Le cône a un disque en bas et une pointe en haut, comme un chapeau de clown.'],['','La pyramide a des faces en triangle qui se rejoignent en une pointe.']],
paquets:[['','Ajoute le même nombre, autant de fois qu’il y a de paquets.']],
donnees:[['seulement','Compte seulement les dessins demandés.'],['plus grand','Cherche le plus grand nombre du tableau, puis regarde à quoi il correspond.'],['plus petit','Cherche le plus petit nombre du tableau, puis regarde à quoi il correspond.'],['','Trouve la bonne ligne du tableau, puis lis le nombre écrit à côté.']],
probleme2:[['','Il y a deux étapes : fais le premier calcul, puis sers-toi de son résultat pour le deuxième.']],
addpose:[['retient','Commence par les unités. Si tu dépasses neuf, retiens une dizaine et ajoute-la aux dizaines.'],['','Commence par les unités, puis ajoute les dizaines.']],
collection:[['','Compte chaque objet une seule fois. Les paquets de cinq aident à compter plus vite.']],
motifs:[['','Cherche le morceau qui se répète, puis continue-le jusqu’au point d’interrogation.']],
encadrer:[['entre les deux','Le nombre du milieu vient juste après le premier, et juste avant le dernier.'],['après \\d+ et avant','Regarde le chiffre des dizaines : il te dit entre quelles dizaines se trouve le nombre.'],['','Compare d’abord les dizaines, puis les unités, et range du plus petit au plus grand.']],
mental:[['Ajouter 9','Pour ajouter neuf, ajoute dix, puis enlève un.'],['','Seules les dizaines changent. Les unités restent les mêmes.']],
metre:[['petit : on','C’est petit : on mesure en centimètres.'],['100 centim','Dans un mètre, il y a cent centimètres.'],['grand : on','C’est grand : on mesure en mètres.'],['Un mètre','Un mètre, c’est à peu près un grand pas d’adulte.'],['','Un centimètre, c’est tout petit : à peu près la largeur d’un ongle.']],
bourses:[['','Ajoute la valeur des pièces et des billets. Ce n’est pas le nombre de pièces qui compte.']],
horloge:[['Le matin','Le matin, on se lève. À midi, on déjeune. L’après-midi, on goûte. Le soir, on se couche, et la nuit, on dort.'],['','La petite aiguille montre l’heure. Quand la grande aiguille est tout en haut, c’est l’heure pile.']],
quadrillage:[['','Suis les traits un par un, et compte les carreaux : la bonne copie fait exactement le même chemin.']],
alignes:[['','Trois points sont alignés quand une seule droite passe par les trois.']],
mystere:[['','Vérifie chaque indice, l’un après l’autre : un seul nombre va avec tous les indices.']]};
const EN={
saut:[['','To count in twos, always add two to the number before.']],
rendu:[['','Start at the price, and count up to the note you gave: that is your change.']],
formes:[['[Hh]exagon','A hexagon has six sides and six corners.'],['[Pp]entagon','A pentagon has five sides and five corners.'],['[Cc]ircle|round|[Rr]ound','A circle is round, with no corners at all.'],['[Tt]riangle|^3 sides','A triangle has three sides and three corners.'],['rectangle|2 long','A rectangle has four square corners, two long sides and two short sides.'],['square|^4 equal','A square has four equal sides and four square corners.'],['straight sides|others have','Count the straight sides one by one, all around the shape.']],
cents:[['^You gave','To find the change, count on from the price to the amount you gave.'],['Different coins','Different coins can make the same amount. Count the value of the coins, not how many there are.'],['^Start|^One coin','Start with the biggest coin that fits, then add smaller ones.'],['','Count the value of each coin, starting with the biggest.']],
soustrou:[['','The hidden number is what we took away. Find how many are missing between the two numbers.']],
droite:[['','Start at the first number, then count back, one jump at a time.']],
trou:[['box of 10','Look at the box of ten: the empty squares show what is missing.'],['\\+ 0 =','When we add zero, the number stays the same.'],['is missing','To find what is missing, take the small number away from the big one.'],[', so','Use the small numbers you know, then add the tens.'],['','Start at the number you can see, and count the jumps up to the answer.']],
monnaie:[['Without a','Without one pound coins, finish with two pound coins.'],['One coin','One coin is enough.'],['One note','One note is enough.'],['','First take the biggest note or coin that isn’t too much, then add the rest.']],
probleme:[['get off','People get off the bus: there are fewer, so we take away.'],['leave','Birds fly away: there are fewer, so we take away.'],['put the girls|together','We put everyone together: we add.'],['','There are more than before: we add.']],
add:[['zero','Adding zero changes nothing.'],['Go through 10','First go up to ten, then add the rest.'],['tens','Add the tens together, then add the ones together.'],['','Start at the bigger number, then count on, one by one.']],
sub:[['away zero','Taking away zero changes nothing.'],['tens','Take away the tens, then take away the ones.'],['count back','Start at the bigger number, then count back, one by one.'],['','To check, add back what you took away: you should find the first number again.']],
comp:[['box of 10','Start at the number you can see, and count on up to ten.'],['In tens','Count how many tens are missing, then write a zero after it.'],['Count on','Start at the number you can see, and count the jumps up to the answer.'],['','First go up to the next ten, then add the tens that are missing.']],
count:[['full box','Each full box holds ten things. Count the boxes, then the ones left over.'],['','Touch each thing only once. The last number you say is how many there are.']],
compare:[['same number','It is the same number on both sides: we write the equals sign.'],['look at the ones','The tens are the same, so look at the ones. The point of the sign shows the smaller number.'],['the tens','Look at the tens first. The point of the sign always shows the smaller number.'],[' (k?g|c?m|m?l|°|£)','The unit is the same on both sides, so just compare the numbers.'],['','The point of the sign always shows the smaller number.']],
next:[['next ten','After nine ones, we move on to the next ten.'],['','The number after is one more.']],
prev:[['ten before','Just before a ten, there is a number that ends in nine.'],['','The number before is one less.']],
double:[['','Double means two times the same number: add the number to itself.']],
moitie:[['','Half means sharing into two equal parts.']],
heure:[['exactly','The short hand shows the hour. When the long hand is right at the top, it is exactly on the hour.'],['half past','When the long hand is on the six, it is half past. The short hand has just gone past the hour.'],['quarter past','When the long hand is on the three, it is quarter past.'],['quarter to','When the long hand is on the nine, it is quarter to the next hour.'],['','The short hand has gone past the hour. To read the minutes, count in fives around the clock.']],
mult:[['plus another','Use the times table fact just before, then add the number one more time.'],['','Times means adding the same number again and again.']],
dizaines:[['rods?','Count the rods of ten first, then add the small cubes.'],['','We write the tens first, then the ones.']],
dizsup:[['Count on','Start at the number you can see, and count on up to the next ten.'],['','Look at the ones, and find how many more make ten.']],
saut10:[['','When we add ten, the tens digit goes up by one. The ones stay the same.']],
fraction:[['halves|half:|one half\\.','Two equal parts: each part is one half.'],['third','Three equal parts: each part is one third.'],['three quarters|3/4','Four equal parts, and three are coloured: three quarters.'],['','Four equal parts: each part is one quarter.']],
longueur:[['starts at 0','The line starts at zero: read the number on the ruler where it stops.'],['same length','The lines start at the same place. Two lines stop at the same place: they are the same length.'],['shortest','The lines start at the same place: the shortest one stops first.'],['','The lines start at the same place: the longest one goes the furthest.']],
masse:[['lighter side','On scales, the lighter side goes up.'],['','On scales, the heavier side goes down.']],
partage:[['','Hand them out one by one, taking turns, until there are none left.']],
division:[['','Use your times tables: find how many times the small number fits into the big one.']],
ordinal:[['','Start counting at the flag: the first one is right next to it.']],
reperage:[['in front of the box','You can see all of the animal: it hides part of the box, so it is in front.'],['behind the box','The box hides part of the animal: so it is behind.'],['^Left','Left is the side of your left hand, when you look at the picture.'],['^Right','Right is the side of your right hand, when you look at the picture.'],['column','Go down to read the letter, then go left to read the number.'],['quarter|turn','Clockwise goes the same way as the hands of a clock. Anticlockwise goes the other way.'],['arrow','Follow the arrows one by one, and move one square for each arrow.'],['','Look where the animal is: on the table, or under it.']],
solides:[['do not roll','Shapes that only have flat faces do not roll.'],['can roll','Shapes with a curved surface can roll.'],['faces?, .*(vert|edge)','Count the flat faces, then the corners, then the edges.'],['square faces','A cube has six square faces, all the same.'],['rectangle faces','A cuboid has six faces, like a shoebox.'],['sphere|ball','A sphere is perfectly round: it rolls in every direction.'],['cylinder','A cylinder has a circle at each end, like a tin can.'],['cone','A cone has a circle at the bottom and a point at the top, like a party hat.'],['','A pyramid has triangle faces that meet at a point.']],
paquets:[['','Add the same number, once for each group.']],
donnees:[['only','Count only the pictures you are asked for.'],['longest|biggest|tallest','Find the biggest number or the longest row, then see what it is.'],['shortest|smallest','Find the smallest number or the shortest row, then see what it is.'],['−','Find both numbers, then take the small one away from the big one.'],['\\+','Find the numbers, then add them together.'],['','Find the right row, then read the number or count the pictures.']],
probleme2:[['','There are two steps: do the first sum, then use its answer for the second one.']],
collection:[['','Count each thing only once. The groups of five help you count faster.']],
motifs:[['','Find the part that repeats, then carry it on up to the question mark.']],
encadrer:[['between them','The middle number comes just after the first one, and just before the last one.'],['after \\d+ and before','Look at the tens digit: it tells you which tens the number is between.'],['','Compare the tens first, then the ones, and go from smallest to biggest.']],
mental:[['Adding 9','To add nine, add ten, then take away one.'],['tens change','Only the tens change. The ones stay the same.'],['make 10','Look for two numbers that make ten, then add the last one.'],['first two','Add the first two numbers, then add the last one.'],['','Start at the first number, then count back, one by one.']],
metre:[['small: we','It is small: we measure it in centimetres.'],['100 centim','There are one hundred centimetres in one metre.'],['big: we','It is big: we measure it in metres.'],['A metre','A metre is about one big grown-up step.'],['','A centimetre is tiny: about as wide as a fingernail.']],
bourses:[['','Add up what the coins and notes are worth. It is not the number of coins that matters.']],
horloge:[['In the morning','In the morning we get up. At midday we have lunch. In the afternoon we have a snack. In the evening we go to bed, and at night we sleep.'],['','The short hand shows the hour. When the long hand is right at the top, it is exactly on the hour.']],
pair:[['is odd','An odd number always has one left over when you share it in two.'],['','Even numbers end in zero, two, four, six or eight. All the others are odd.']],
lettres:[['','Read the tens first, then the ones.']],
graduations:[['small mark','First find what each small mark is worth, then read where the liquid stops.'],['','Read the big marks first. A small mark halfway is worth half a step.']],
saut35:[['add 3','To count in threes, always add three.'],['','To count in fives, always add five.']],
fracq:[['Take','Share into equal parts first, then take the number of parts you need.'],['','Share into equal parts, then count what is in one part.']],
unites:[['','Small things are measured with small units. Big things are measured with big units.']],
duree:[['shortest to longest','Minutes are shorter than hours, and hours are shorter than days.'],['60 minutes','There are sixty minutes in one hour.'],['7 days','There are seven days in a week.'],['24 hours','One whole day, with the night, lasts twenty-four hours.'],['','Move the short hand on, one hour at a time.']]};
const RULES={fr:FR,en:EN},rule=(ui,t,why)=>{const L=RULES[ui]&&RULES[ui][t],r=L&&L.find(([m])=>!m||new RegExp(m).test(why||''));return r?r[1]:''};
return{phrase,rule,RULES}})();
const corrParts=q=>{const ui=UIL,t=q.type;if(!CORR.RULES[ui]||!t)return[];return[CORR.phrase(ui,t,q.a),CORR.rule(ui,t,q.why)].filter(Boolean)};
// what will be heard for this question, or null: then « Suivant » does not wait
let corrTurn=0;
function corrSay(q){const L=corrParts(q).filter(s=>voxHas(sayable(s),UI_VOICE));if(!L.length)return null;
 return async()=>{const me=++corrTurn,nx=$('nx'),here=()=>me===corrTurn&&!!nx&&nx.isConnected; // she has gone on, or asked to hear it again: the rest is not said
  for(const s of L){if(!here())return;await speak(s,UI_VOICE,.8);if(s!==L[L.length-1])await new Promise(r=>setTimeout(r,250))}}}
// every sentence of the CP, for tools/voix.mjs: each rule, every number up to 100, and the answers the questions can give
function corrAll(){const ui=UIL;if(!CORR.RULES[ui])return[];const S=new Set(Object.values(CORR.RULES[ui]).flat().map(r=>r[1]));
 for(let n=0;n<=100;n++)S.add(CORR.phrase(ui,'count',n));for(let n=1;n<=12;n++)S.add(CORR.phrase(ui,'horloge',n));for(let n=1;n<=20;n++)S.add(CORR.phrase(ui,'ordinal',n+'e'));
 if(ui==='en')for(let n=150;n<=1000;n+=50)S.add(CORR.phrase(ui,'graduations',n));
 for(const t in MSTEPS)for(const [l,m] of MSTEPS[t]){if(l>23||!GEN[t])continue;for(let s=0,calm=0,n=0;calm<400;s++,calm=S.size>n?0:calm+1,n=S.size){const q=make({t,m,s});if(q){const a=CORR.phrase(ui,t,q.a);if(a)S.add(a)}}}
 S.delete('');return[...S]}
