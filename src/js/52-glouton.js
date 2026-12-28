/* ---------- JEU-161: « Le Glouton », the mini-game of the Science ---------- */
/* Glums (28/12/2026) replaced « Vivant ou pas ? », « absolument pas amusant », by this one after playing a trial page. */
/* A round monster swallows everything, except what is alive. An object: crunch, he grows. A living thing: yuck, he spits
   it back, unharmed, with its beating heart. Belly full: ten seconds
   of feast, played like the level itself (Glums, 28/12), where everything may be eaten.
   Six objects in a row without a mistake: TURBO, for four seconds he sucks in every object by himself. Every living thing
   swallowed costs a heart (GLOU_LIVES), a Turbo gives one back. It gets harder from level to level (more to eat, faster,
   more living things) and, inside a level, a little faster every 8 objects.
   Every level is another place with its own surprise (Glums, 28/12: levels 0 to 5 were too much alike). Four ways to
   play (k): 'rain' he follows the finger under what falls, 'swim' he goes everywhere, 'run' a tap makes him jump,
   'tongue' a tap on a thing shoots his tongue at it. Options: flip = head down, things rise; dark = night, only his lamp;
   volc = the volcano throws them; wrap = gifts that open half way down.
   The last three levels have their own way to play too (Glums, 28/12: no way to play twice from level 8): 'fly' a finger
   held down makes him rise, 'bounce' he is thrown like a ball and rolls from wall to wall, 'snake' he walks by himself and
   gets longer at every object. A lost game has its own scene (dark, dizzy, no burp): the burp is only for the winners.
   One power only (Glums, 28/12: « d'un point de vue game design le burp est difficile à comprendre »): the burp that came by
   itself every 8 objects is gone, it is now just the end of the feast; the Turbo she sees coming took over what it did. */
const GLOU_PL=['1f333','1f337','1f335','1f344','1f332','1f339'],GLOU_FAUX=['1f9f8','1f916','2600','2601','1f525','1f680','1fa86','2b50','1f319'],
 GLOU_FLY=['1f426','1f41d','1f98b','1f989','1f987'],GLOU_BIG=['1f3e0','1f69c','1f6c1','1f697','1f6a2','1f68c','1f6cf'],
 GLOU_OBJ=['1f697','26bd','23f0','1f4a1','1f9e6','1f45f','1f3b8','1f6b2','1f514','1f4e6','1fa91','1f3b2','1f388','1f9f1','1f5d1','1f941','1f452','1f528'],
 GLOU_PETS=['1f436','1f431','1f42d','1f430','1f438','1f422','1f414','1f981','1f418','1f43c','1f42f'];
const GLOU_LV=[
 {n:/*i18n*/'La forêt',d:'maths-1',k:'rain',a:['1f430','1f43b','1f98a','1f438','1f40c','1f98b','1f41d','1f426','1f43f']},
 {n:/*i18n*/'Dans la neige',d:'geo-2',k:'run',a:['1f427','1f43b','1f98a','1f430','1f436','1f43a'],o:['1f9e3','1f9e2','1f9e6','1f9e5','1f45f','1f6f7','1f4e6','1f514','26bd'],g:['#F4FAFF','#C9DFF2']},
 {n:/*i18n*/'Sous la mer',d:'geo-1',k:'swim',a:['1f41f','1f422','1f980','1f42c','1f433','1f990','1f988'],o:['1f45f','26bd','1f6b2','1f514','1f4e6','1f452','1f9e6','23f0','1f4a1','1fa91','1f451','1fa99']},
 {n:/*i18n*/'Le jardin',d:'lecture-2',k:'tongue',a:[...GLOU_PL,...GLOU_PL,'1f40c','1f41d','1f98b','1f438','1f42d'],o:['1f528','1f452','1f6b2','26bd','1f9f9','1f45f','1f514','1f4d6','23f0','1f4e6','1fa91']},
 {n:/*i18n*/'La tête en bas',d:'science-1',k:'rain',flip:1,a:GLOU_PETS,o:['1f9f8','1f916','1f680','2b50','1f319','1f697','1f3b8','1f388','1f6cf','23f0','1f4a1','1f50b']},
 {n:/*i18n*/'La nuit',d:'maths-0',k:'rain',dark:1,a:['1f989','1f987','1f577','1f438','1f98e','1f431','1f42d','1f43a'],o:[...GLOU_OBJ,'1f9f8','1f916']},
 {n:/*i18n*/'Le volcan',d:'science-2',k:'rain',volc:1,a:['1f98e','1f422','1f418','1f981','1f40c','1f98b',...GLOU_PL],o:['1faa8','1faa8','1f525','1f525','2601','2600','1f4a1','1f528','1f697','1f6b2','1f9f8','1f941']},
 {n:/*i18n*/'Les cadeaux',d:'dictee-2',k:'rain',wrap:1,a:[...GLOU_PETS,'1f337','1f335','1f339'],o:[...GLOU_FAUX.slice(0,2),'1fa86','1f388','1f3b2','1f9f1','26bd','1f3b8','1f941','1f451','1f457','1f9e2']},
 {n:/*i18n*/'Dans les nuages',d:'lecture-3',k:'fly',a:['1f426','1f41d','1f98b','1f989','1f987','1f431','1f430'],o:['1f388','1f680','2b50','1f319','2601','2600','1f9e2','1f4e6','1f45f','26bd','1f452','1f9f8']},
 {n:/*i18n*/'Dans la chambre',d:'lecture-1',k:'bounce',a:[...GLOU_PETS,'1f335','1f337'],o:['1f9f8','1f916','1fa86','1f9f1','1f3b2','26bd','1f3b8','1f941','23f0','1f4d6','1f9e6','1f680']},
 {n:/*i18n*/'La chenille',d:'lecture-0',k:'snake',a:['1f41d','1f98b','1f40c','1f438','1f42d','1f430','1f344','1f337','1f339'],o:['1f4e6','1f45f','1f3b8','1f6b2','1f514','1f528','1f697','1f9f8','1f916','2b50','1f4a1','1fa91']}];
const GLOU_RULE={rain:/*i18n*/'Il avale tout, sauf ce qui est vivant ! Glisse ton doigt pour l’aider.',swim:/*i18n*/'Il nage et il avale tout, sauf ce qui est vivant ! Promène-le avec ton doigt.',
 run:/*i18n*/'Il court et il avale tout, sauf ce qui est vivant ! Touche l’écran pour le faire sauter.',tongue:/*i18n*/'Il avale tout, sauf ce qui est vivant ! Touche les objets : sa langue les attrape.',
 fly:/*i18n*/'Il vole et il avale tout, sauf ce qui est vivant ! Garde le doigt posé pour monter.',bounce:/*i18n*/'Lance-le comme une balle ! Il avale tout, sauf ce qui est vivant.',
 snake:/*i18n*/'Il marche tout seul et il s’allonge ! Guide-le loin des êtres vivants et de sa queue.'};
const GLOU_LIVES=[5,5,5,5,4,4,3,4,3,4,4],GLOU_GOAL=[15,17,18,19,22,22,25,28,34,40,32],GLOU_COMBO=6;
// GLOU-ART: the monsters to choose from (Glums, 28/12: his daughter picks). Hands, feet, horns and fur are traced from the app's own monsters (art direction: plum outline, flat fill, one darker shade
// bottom right, one light edge top left, white border). Everything is in units of R, his half width.
const GLOU_SKIN={base:['#8B5CF6','#6D3FDB','#B9A0FB'],pale:['#B9A0FB','#9676EE','#DCCFFE'],sick:['#7BCB5A','#57A53B','#B0E39A'],pink:['#F472B6','#D4508F','#FBB3D8'],orange:['#FB923C','#DB6A14','#FDC596'],green:['#34C46E','#1C9A50','#8FE3B1'],blue:['#38BDF8','#178FCB','#9BE0FD']};
const GLOU_LW=.042,GLOU_EDGE=.125;let glouPaths=null;
function glouP(){if(glouPaths)return glouPaths;const z=(d,ox,oy,k=490)=>{let i=0;return new Path2D(d.replace(/-?[\d.]+/g,n=>((+n-(i++%2?oy:ox))/k).toFixed(4)))},
  side=m=>{const q=[[-.5,-.9,-.84,-.64,-.88,-.2],[-.9,-.1,-1.01,-.03,-1.01,.03],[-1.01,.06,-.96,.06,-.93,.045],[-.94,.1,-1.01,.14,-.995,.19],[-.98,.22,-.95,.21,-.93,.2],[-1.02,.58,-.7,.85,0,.85]];return m?q:q};
  const q=side(),fwd=q.map(p=>'C'+p.join(' ')).join(''),pts=[[0,-.9],...q.map(p=>[p[4],p[5]])],back=q.map((p,i)=>'C'+[-p[2],p[3],-p[0],p[1],-pts[i][0],pts[i][1]].join(' ')).reverse().join('');
  return glouPaths={body:new Path2D('M0 -.9'+fwd+back+'Z'),
   horn:z('M520 345C495 250 510 125 580 68C592 58 606 66 606 82C600 160 612 230 690 290L690 380Z',600,330),
   hornIn:z('M505 340C500 260 520 150 580 72C545 170 540 260 575 345Z',600,330),
   arm:z('M400 772C330 752 292 730 284 700C280 680 287 655 284 635C282 606 250 604 238 632C234 642 230 650 222 657C210 625 190 584 168 584C145 584 142 605 150 622C135 610 108 612 97 630C90 645 100 665 108 680C90 670 72 685 74 700C78 725 98 735 115 747C130 770 150 785 167 797C200 870 290 955 400 975Z',385,872,560),
   armIn:z('M130 760C180 800 200 790 205 800C250 870 340 905 365 850L410 850L410 990L150 990Z',385,872,560),
   fingers:z('M184 650C165 655 140 670 130 705M232 660C212 668 203 690 205 722',385,872,560),
   leg:z('M522 1330L540 1448C500 1462 482 1505 502 1552C530 1590 700 1584 742 1562C776 1546 764 1500 772 1330Z',640,1330),
   legIn:z('M690 1330C705 1400 700 1400 706 1450C715 1500 700 1560 690 1600L800 1600L800 1330Z',640,1330),
   toes:z('M553 1564C551 1540 554 1520 566 1504M607 1570C604 1545 610 1524 626 1511',640,1330),
   tuft:z('M795 293C765 268 738 242 743 231C752 217 785 222 806 229C799 203 794 180 810 172C835 164 880 190 903 230C900 205 914 199 928 211C945 230 951 255 956 282L930 330L820 330Z',862,265),
   tuftLine:z('M795 293C765 268 738 242 743 231C752 217 785 222 806 229C799 203 794 180 810 172C835 164 880 190 903 230C900 205 914 199 928 211C945 230 951 255 956 282M903 230L905 256M806 229C812 236 820 242 830 248',862,265)}}
// more shapes: bodies (all the same size: the game is the same with everyone), ears, wings, leaves
const GLOU_SHAPE={};function glouS(k){if(GLOU_SHAPE[k])return GLOU_SHAPE[k];const half=q=>{const P=q.match(/-?[\d.]+/g).map(Number),p=[];for(let i=0;i<P.length;i+=2)p.push([P[i],P[i+1]]);let d=`M${p[0]}`;for(let i=1;i<p.length;i+=3)d+=`C${p[i]} ${p[i+1]} ${p[i+2]}`;const m=p.map(([x,y])=>[-x,y]).reverse();for(let i=1;i<m.length;i+=3)d+=`C${m[i]} ${m[i+1]} ${m[i+2]}`;return d+'Z'},
  cloud=(n,rx,ry,cy,b)=>{const at=(a,k)=>[(Math.sin(a)*rx*k).toFixed(3),(cy-Math.cos(a)*ry*k).toFixed(3)];let d='M'+at(-Math.PI/n,1);for(let i=0;i<n;i++){const a=i*2*Math.PI/n,h=Math.PI/n;d+=`C${at(a-h*.8,b)} ${at(a+h*.8,b)} ${at(a+h,1)}`}return d+'Z'},
  D={cloud:()=>cloud(13,.93,.82,-.02,1.24),puff:()=>cloud(7,.2,.2,0,1.5),egg:()=>half('0 -.95 .52 -.95 .84 -.5 .93 .08 1.02 .58 .72 .85 0 .85'),berry:()=>half('0 -.8 .22 -.94 1.02 -.92 1.03 -.28 1.04 .34 .5 .87 0 .87'),round:()=>half('0 -.88 .66 -.9 .99 -.45 1 .05 1.02 .6 .7 .85 0 .85'),
   cat:()=>'M-.3 .2C-.34 -.08 -.32 -.4 -.22 -.47C-.14 -.52 .16 -.26 .28 .04L.2 .3Z',catIn:()=>'M-.19 .1C-.22 -.08 -.21 -.24 -.17 -.29C-.08 -.27 .06 -.12 .13 .04Z',bear:()=>'M-.27 0A.27 .27 0 1 1 .27 0A.27 .27 0 1 1 -.27 0Z',bearIn:()=>'M-.15 .01A.15 .15 0 1 1 .15 .01A.15 .15 0 1 1 -.15 .01Z',
   spike:()=>'M-.16 .16C-.12 -.08 -.06 -.24 0 -.27C.06 -.24 .12 -.08 .16 .16Z',wing:()=>'M.1 .16C-.06 -.3 -.34 -.52 -.68 -.5C-.6 -.34 -.62 -.2 -.72 -.04C-.56 -.1 -.46 -.04 -.42 .12C-.3 .03 -.16 .08 -.08 .24L.1 .3Z',wingIn:()=>'M-.62 -.46C-.4 -.36 -.2 -.14 -.06 .14M-.38 -.29C-.42 -.16 -.43 -.04 -.42 .08',
   horn1:()=>'M-.15 .1L-.02 -.5C-.01 -.53 .02 -.53 .03 -.5L.15 .1Z',lock:()=>'M0 0C.24 .02 .27 .34 .06 .58C.02 .62 -.05 .6 -.04 .54C-.02 .4 -.2 .34 -.2 .16C-.2 .05 -.1 -.01 0 0Z',
   leaf:()=>'M0 .06C-.16 -.02 -.2 -.3 0 -.52C.2 -.3 .16 -.02 0 .06Z',leafLine:()=>'M0 -.02L0 -.34',seed:()=>'M0 -.06C.05 0 .045 .05 0 .05C-.045 .05 -.05 0 0 -.06Z',bow:()=>'M0 0C-.1 -.16 -.3 -.2 -.32 -.1C-.34 .02 -.34 .12 -.28 .16C-.2 .18 -.08 .1 0 0C.08 .1 .2 .18 .28 .16C.34 .12 .34 .02 .32 -.1C.3 -.2 .1 -.16 0 0Z',
   paw:()=>'M.1 -.2C-.1 -.2 -.24 -.3 -.34 -.42C-.46 -.56 -.7 -.42 -.62 -.24C-.52 0 -.2 .2 .1 .2Z',pawIn:()=>'M-.66 -.2C-.4 -.1 -.2 .1 .1 .06L.1 .3L-.7 .3Z',pawLines:()=>'M-.5 -.44C-.46 -.4 -.44 -.36 -.44 -.32M-.6 -.33C-.55 -.31 -.52 -.28 -.51 -.24',spade:()=>'M0 .12C-.06 .1 -.2 .1 -.22 .04C-.16 -.02 -.06 -.18 0 -.28C.06 -.18 .16 -.02 .22 .04C.2 .1 .06 .1 0 .12Z',
   stripe:()=>'M-.05 -.02C-.05 .1 -.02 .2 0 .24C.02 .2 .05 .1 .05 -.02Z'};return GLOU_SHAPE[k]=new Path2D(D[k]())}
const GLOU_CORAL=['#FB7F72','#DE574C','#FFB4A8'],GLOU_GOLD=['#FFD54A','#E9AC1E','#FFEDA6'],GLOU_LEAF=['#5CBF62','#3E9A4A','#A5E0A2'],GLOU_BOW=['#FFD54A','#E9AC1E','#FFEDA6'];
// one monster = its colours, its body and the pieces it wears; b(G) is behind the body, m(G) on its skin, f(G) on its head
const GLOU_MON={
 fourrure:{n:'Grognon',skin:GLOU_SKIN.base,pale:GLOU_SKIN.pale,body:()=>glouP().body,arm:'hand',tail:'ball',b:G=>G.two(.52,-.66,.13,()=>G.pc(glouP().horn,['#FFF1CC','#EBCFA0'],glouP().hornIn)),f:G=>G.at(0,-.9,0,1,()=>G.tuft(glouP().tuft,glouP().tuftLine))},
 guimauve:{n:'Guimauve',skin:['#FFA9CF','#EE7FB2','#FFD6E8'],pale:['#FFD0E4','#F2A3C8','#FFEAF3'],body:()=>glouS('cloud'),arm:'paw',tail:'puff',iris:'#3FA9E0',lash:1,nose:'#E8558F',teeth:'cat',
  b:G=>G.two(.55,-.66,.12,()=>{G.pc(glouS('cat'),G.skin);G.fl(glouS('catIn'),'#FF7FB0')}),f:G=>G.at(.5,-.8,.35,1,()=>{G.pc(glouS('bow'),GLOU_BOW,null,.05,.03);const o=new Path2D();o.arc(0,0,.075,0,Math.PI*2);G.pc(o,GLOU_BOW,null,.03,.02)})},
 licorne:{n:'Paillette',skin:['#FBF7FF','#D9CDF2','#FFFFFF'],pale:['#E9DDFB','#C9B6EE','#FAF5FF'],body:()=>glouS('round'),arm:'paw',tail:'mane',iris:'#8B5CF6',lash:1,teeth:'lapin',top:.16,cheek:'#FF9CC4',
  b:G=>{G.two(.62,-.62,.3,()=>{G.at(0,0,0,.72,()=>{G.pc(glouS('cat'),G.skin);G.fl(glouS('catIn'),'#FFC1DA')})});[[-.62,-.74,1.0,'#5CC8E8'],[-.86,-.46,.75,'#9B7BF0'],[-.98,-.12,.5,'#FF8FC0']].forEach(([x,y,a,f],i)=>G.at(x,y,a+Math.sin(G.T*2.4+i)*.07,1,()=>G.pc(glouS('lock'),[f,G.dark(f),G.light(f)],null,.05,.035)))},
  f:G=>{G.at(0,-.84,0,1,()=>{G.pc(glouS('horn1'),GLOU_GOLD,null,.05,.03);G.ln('M-.12 -.02L.09 -.13M-.09 -.17L.065 -.27M-.055 -.31L.045 -.38',.026)});[[.1,-.86,1.05,'#5CC8E8',.8],[-.06,-.94,.95,'#FFD54A',.74],[-.12,-.88,1.5,'#FF8FC0',1]].forEach(([x,y,a,f,k],i)=>G.at(x,y,(i?1:-1)*a+Math.sin(G.T*2.2+i)*.05,1,()=>G.at(0,0,0,k,()=>G.pc(glouS('lock'),[f,G.dark(f),G.light(f)],null,.05,.035),k)))}},
 dragon:{n:'Flammèche',skin:['#35C9B4','#1E9E93','#8DE6D8'],pale:['#8DE6D8','#4FBFB0','#C8F5EC'],body:()=>glouS('egg'),arm:'hand',tail:'spade',patch:['#FFF0C2','#F2D48F'],nostril:1,
  b:G=>{G.two(.8,.02,Math.sin(G.T*(G.mo>.4?13:4))*.14,()=>{G.pc(glouS('wing'),GLOU_CORAL,null,.06,.035);G.ln(glouS('wingIn'),.03)});G.two(.5,-.72,.1,()=>G.at(0,0,0,.66,()=>G.pc(glouP().horn,['#FFF1CC','#EBCFA0'],glouP().hornIn),.66));[[-.25,-.84,-.3,.85],[.25,-.84,.3,.85],[0,-.92,0,1.15]].forEach(([x,y,a,k])=>G.at(x,y,a,k,()=>G.pc(glouS('spike'),GLOU_CORAL,null,.05,.03),k))}},
 cyclope:{n:'Zieuton',skin:['#FFD23F','#EDA91C','#FFEB9C'],pale:['#FFE68A','#F2C048','#FFF6CF'],body:()=>glouP().body,arm:'hand',tail:'ball',ballSkin:['#FF7FB0','#DE5790','#FFC1DA'],eye1:1,iris:'#35B77B',teeth:'une',
  b:G=>G.two(.36,-.8,.16+Math.sin(G.T*3)*.06,()=>{const s=new Path2D('M0 .2C-.02 0 -.06 -.18 -.16 -.3'),o=new Path2D();o.arc(-.18,-.36,.13,0,Math.PI*2);G.rope(s,.075,G.skin[0]);G.pc(o,['#FF7FB0','#DE5790','#FFC1DA'],null,.05,.03)}),m:G=>[[-.72,.42,.07],[-.58,.6,.05],[.7,.5,.06],[-.66,-.52,.05],[.62,-.6,.07],[.76,-.38,.045]].forEach(([x,y,r])=>G.dot(x,y,r,G.skin[1]))},
 fraise:{n:'Fraisette',skin:['#FF5D6C','#D93A4E','#FFA3A8'],pale:['#FF9AA0','#E8707C','#FFD0D2'],limb:GLOU_LEAF,body:()=>glouS('berry'),arm:'paw',tail:'',lash:1,teeth:'lapin',cheek:'#FFB0B8',
  m:G=>[[-.84,-.36],[-.62,-.62],[.62,-.62],[.84,-.36],[-.88,.16],[.88,.16],[-.72,.44],[.72,.44],[-.42,.68],[.42,.68],[0,.79]].forEach(([x,y],i)=>G.at(x,y,x*-.35,1,()=>G.fl(glouS('seed'),'#FFE9A3'))),
  f:G=>{const w=Math.sin(G.T*2.6)*.05;[[-1.9,.86],[1.9,.86],[-1.2,1],[1.2,1],[-.5,.8],[.5,.8]].forEach(([a,k])=>G.at(0,-.84,a+w*a,k,()=>{G.pc(glouS('leaf'),GLOU_LEAF,null,.05,.03);G.ln(glouS('leafLine'),.024)},k));G.rope(new Path2D('M0 -.88C0 -1.02 .05 -1.12 .14 -1.18'),.09,GLOU_LEAF[0])}},
 caramel:{n:'Caramel',skin:['#FF9F45','#E0761F','#FFCD94'],pale:['#FFC78A','#EE9A4A','#FFE6C7'],body:()=>glouS('round'),arm:'paw',tail:'puff',patch:['#FFEFD6','#F5D3A6'],nose:MS_INK,teeth:'lapin',
  b:G=>G.two(.62,-.76,0,()=>{G.pc(glouS('bear'),G.skin);G.fl(glouS('bearIn'),'#FF9DA9')}),m:G=>{const s=G.dark(G.skin[1]);[[0,-.9,0,1.35],[-.2,-.89,-.1,1],[.2,-.89,.1,1],[-1.02,.0,-1.5,1.1],[-1.02,.24,-1.6,.9],[1.02,.0,1.5,1.1],[1.02,.24,1.6,.9]].forEach(([x,y,a,k])=>G.at(x,y,a,k*1.15,()=>G.fl(glouS('stripe'),s),k*1.15))}}};
let glouWho='guimauve';const glouMon=()=>GLOU_MON[glouWho];
// a darker and a lighter shade of a colour
const glouMix=(f,t,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(f.substr(i,2),16)*(1-k)+t*k).toString(16).padStart(2,'0')).join('');
function glouInk(c,p,lw=GLOU_LW){c.lineWidth=lw;c.strokeStyle=MS_INK;c.lineJoin=c.lineCap='round';c.stroke(p)}
function glouOut(c,p,dx,dy){c.save();c.translate(dx,dy);const o=new Path2D();o.rect(-3,-3,6,6);o.addPath(p);c.fill(o,'evenodd');c.restore()}
// one piece: its fill, its shade and its light edge, then the outline
function glouPiece(c,p,[f,s,l],inn,sh=.09,li=.045){c.fillStyle=f;c.fill(p);c.save();c.clip(p);if(inn){c.fillStyle=s;c.fill(inn)}else{if(l){c.fillStyle=l;glouOut(c,p,li,li*1.1)}c.fillStyle=s;glouOut(c,p,-sh,-sh)}c.restore();glouInk(c,p)}
function glouSegment(c,skin,b,limb=skin){const P=glouP(),o=new Path2D();o.arc(0,0,1,0,Math.PI*2);const legs=f=>[-1,1].forEach(k=>{c.save();c.translate(k*.42,.8+k*b);c.scale(k*.85,.85);f();c.restore()});
 c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=GLOU_EDGE*1.2;legs(()=>c.stroke(P.leg));c.stroke(o);legs(()=>{glouPiece(c,P.leg,limb,P.legIn);glouInk(c,P.toes)});glouPiece(c,o,skin,null,.13,.07);c.fillStyle=skin[2];c.beginPath();c.ellipse(-.48,-.52,.15,.09,-.7,0,7);c.fill()}
// the whole monster in units of R, its middle at 0,0. p: T time, mo mouth 0..1, run 0..1, up arms 0..1, hue a skin that
// replaces its own (Turbo, sick), sick, ko, joy, blink, lx/ly look, sx/sy squash
function glouDraw(c,D,p){const P=glouP(),LW=GLOU_LW,{T,mo,run,up,sick,ko,joy,blink,lx,ly,sx,sy}=p,skin=p.hue||D.skin,limb=p.hue||D.limb||D.skin;c.save();c.translate(0,-.16);c.lineJoin=c.lineCap='round';
 const G={T,mo,skin,pass:0,dark:f=>glouMix(f,30,.24),light:f=>glouMix(f,255,.5),
  at(X,Y,a,k,f,ky=1){c.save();c.translate(X,Y);c.rotate(a);c.scale(k,ky);f();c.restore()},two(X,Y,a,f){[1,-1].forEach(k=>G.at(-k*X*sx,Y*sy,-k*a,k,f))},
  pc(q,s,inn,sh,li){if(G.pass)glouPiece(c,q,s,inn,sh,li);else{c.strokeStyle='#fff';c.lineWidth=GLOU_EDGE;c.stroke(q)}},fl(q,f){if(G.pass){c.fillStyle=f;c.fill(q)}},ln(q,w){if(G.pass)glouInk(c,typeof q==='string'?new Path2D(q):q,w)},
  dot(x,y,r,f){if(!G.pass)return;c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()},rope(q,w,f){(G.pass?[[MS_INK,w+LW],[f,w-LW]]:[['#fff',w+LW+GLOU_EDGE]]).forEach(([s,l])=>{c.strokeStyle=s;c.lineWidth=l;c.stroke(q)})},
  tuft(q,l){if(G.pass){c.fillStyle=skin[0];c.fill(q);glouInk(c,l)}else{c.strokeStyle='#fff';c.lineWidth=GLOU_EDGE;c.stroke(l)}}};
 const wag=Math.sin(T*(mo>.4?9:4))*.1,X1=1.2+wag*.4,Y1=.5+wag,hand=D.arm==='hand',
  tail=()=>{const t=D.tail;if(!t)return;if(t==='mane'){[['#9B7BF0',1.05],['#5CC8E8',.65],['#FF8FC0',.25]].forEach(([f,a],i)=>G.at(.82,.42,-a-1.2+wag*(1+i*.4),1.1,()=>G.pc(glouS('lock'),[f,G.dark(f),G.light(f)],null,.05,.035),1.1));return}
   if(t==='puff'){G.at(1.04,.42+wag*.5,wag*2,1,()=>G.pc(glouS('puff'),skin,null,.07,.04));return}G.rope(new Path2D(`M.7 .5C.95 .78 1.12 .72 ${X1} ${Y1}`),.13,skin[1]);
   if(t==='spade')G.at(X1,Y1-.02,.25+wag,1,()=>G.pc(glouS('spade'),GLOU_CORAL,null,.05,.03));else{const o=new Path2D();o.arc(X1+.01,Y1-.06,.115,0,Math.PI*2);G.pc(o,D.ballSkin||skin,null,.05,.03)}},
  legs=()=>[1,-1].forEach(k=>G.at(k*-.4,.62-Math.max(0,Math.sin(T*18+k))*run*.14,0,k,()=>{G.pc(P.leg,limb,P.legIn);G.ln(P.toes)})),
  arms=()=>[1,-1].forEach(k=>G.at(k*-.84*sx,.16,k*((hand?-1.5:-1.25)+up*(hand?1.65:1.5)+Math.sin(T*6+k)*.07-(run>.5?Math.sin(T*18)*k*.18:0)),k,()=>{G.pc(hand?P.arm:glouS('paw'),limb,hand?P.armIn:glouS('pawIn'));G.ln(hand?P.fingers:glouS('pawLines'),LW*.8)}));
 for(G.pass=0;G.pass<2;G.pass++){tail();legs();D.b&&D.b(G);arms();c.save();c.scale(sx,sy);const B=D.body();G.pc(B,skin);
  if(G.pass){c.save();c.clip(B);if(D.patch&&!p.hue){const[a,b]=D.patch,o=new Path2D();o.ellipse(0,.5,.6,.5,0,0,Math.PI*2);c.fillStyle=a;c.fill(o);c.save();c.clip(o);c.fillStyle=b;glouOut(c,o,-.06,-.07);c.restore()}D.m&&D.m(G);c.restore();if(D.patch)glouInk(c,B);
   c.fillStyle=skin[2];c.beginPath();c.ellipse(-.6,-.5,.1,.055,-.8,0,7);c.fill();c.beginPath();c.arc(-.71,-.34,.035,0,7);c.fill()}
  D.f&&D.f(G);c.restore()}
 c.scale(sx,sy);const one=D.eye1;
 c.fillStyle=sick?'#F9A8B8':D.cheek||'#FF6FA5';[-1,1].forEach(k=>{c.beginPath();c.ellipse(k*(.66+.05*mo),-.02-.07*mo,.12,.08,0,0,7);c.fill()});
 if(D.nose){c.fillStyle=D.nose;const o=new Path2D('M-.075 -.13C-.03 -.155 .03 -.155 .075 -.13C.085 -.1 .03 -.045 0 -.045C-.03 -.045 -.085 -.1 -.075 -.13Z');c.fill(o);if(D.nose!==MS_INK)glouInk(c,o,LW*.6)}
 if(D.nostril){c.fillStyle=skin[1];[-1,1].forEach(k=>{c.beginPath();c.ellipse(k*.07,-.09,.022,.03,k*.3,0,7);c.fill()})}
 // the huge mouth
 if(sick||ko){const m=new Path2D('M-.36 .24C-.27 .13 -.2 .13 -.12 .22C-.04 .31 .04 .31 .12 .22C.2 .13 .27 .13 .36 .24');if(sick){const l=new Path2D('M-.02 .27C-.03 .5 .02 .56 .1 .56C.18 .56 .22 .5 .2 .2C.12 .2 .06 .29 -.02 .27Z');c.fillStyle='#FB7185';c.fill(l);glouInk(c,l,LW*.8);glouInk(c,new Path2D('M.095 .34L.1 .44'),LW*.6)}glouInk(c,m,LW*1.15)}
 else{const w=.33+.3*mo,t=.12-.09*mo,h=.2+.47*mo,b=t+h,m=new Path2D(`M${-w} ${t+.01}C${-w*.5} ${t+.05-.09*mo} ${w*.5} ${t+.05-.09*mo} ${w} ${t+.01}C${w+.07} ${t} ${w+.07} ${t+.06} ${w+.04} ${t+h*.3}C${w*.92} ${b-h*.08} ${w*.5} ${b} 0 ${b}C${-w*.5} ${b} ${-w*.92} ${b-h*.08} ${-w-.04} ${t+h*.3}C${-w-.07} ${t+.06} ${-w-.07} ${t} ${-w} ${t+.01}Z`);c.fillStyle=MS_INK;c.fill(m);c.save();c.clip(m);
  c.fillStyle='#FB7185';c.beginPath();c.ellipse(0,b+.02,w*.68,h*.45,0,0,7);c.fill();if(mo>.35){c.strokeStyle='#E0526B';c.lineWidth=.022;c.beginPath();c.moveTo(0,b-h*.3);c.lineTo(0,b);c.stroke()}
  c.fillStyle='#fff';const z=.085+.045*mo,kind=D.teeth||'crocs',tooth=(X,Yt,q,d)=>{c.beginPath();c.moveTo(X-q*.62,Yt);c.quadraticCurveTo(X-q*.3,Yt+d*q*.9,X,Yt+d*q*1.45);c.quadraticCurveTo(X+q*.42,Yt+d*q*.8,X+q*.62,Yt);c.closePath();c.fill()},flat=(X,q)=>{msBox(c,X-q*.5,t-.1,q,.1+q*1.05+.03*mo,q*.28);c.fill()};
  if(kind==='lapin'){flat(-z*.62,z*1.15);flat(z*.62,z*1.15)}else if(kind==='une')flat(w*.42,z*1.5);else if(kind==='cat')[-1,1].forEach(k=>tooth(k*w*.6,t-.01-.02*mo,z*.95,1));
  else[-1,1].forEach(k=>{tooth(k*w*.68,t-.01-.02*mo,z*1.15,1);if(mo>.3){tooth(k*w*.27,t-.03*mo,z*.72,1);tooth(k*w*.62,b-h*.13,z*.62,-1)}});c.restore();glouInk(c,m,LW*1.1);if(mo<.25)glouInk(c,new Path2D(`M-.1 ${b+.085}Q0 ${b+.11} .1 ${b+.085}`),LW*.6)}
 // eyes
 (one?[0]:[-1,1]).forEach(k=>{const X=k*.31,Y0=one?-.33:-.34,z=one?1.55:1,s=k||1;
  if(joy||blink)glouInk(c,new Path2D(joy?`M${X-.15*z} ${Y0+.07}Q${X} ${Y0-.17*z} ${X+.15*z} ${Y0+.07}`:`M${X-.15*z} ${Y0+.03}Q${X} ${Y0+.12*z} ${X+.15*z} ${Y0+.03}`),LW*1.2);
  else{const e=new Path2D();e.ellipse(X,Y0,.185*z,.21*z,0,0,Math.PI*2);c.fillStyle='#fff';c.fill(e);c.save();c.clip(e);const q=(sick?.55:1)*z,px=X+lx*.06*z-(p.see?0:k*.02),py=Y0+ly*.065*z+.01;if(D.iris){c.fillStyle=D.iris;c.beginPath();c.ellipse(px,py,.132*q,.155*q,0,0,7);c.fill();c.strokeStyle=MS_INK;c.lineWidth=.022;c.stroke()}c.fillStyle=MS_INK;c.beginPath();c.ellipse(px,py,(D.iris?.08:.115)*q,(D.iris?.1:.137)*q,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(px+.04*q,py-.06*q,(D.iris?.042:.036)*q,0,7);c.fill();if(D.iris){c.beginPath();c.arc(px-.045*q,py+.06*q,.02*q,0,7);c.fill()}
   if(ko){c.fillStyle=skin[1];c.beginPath();c.moveTo(X-.4,Y0-.4);c.lineTo(X+.4,Y0-.4);c.lineTo(X+.4,Y0-.04+k*.05);c.lineTo(X-.4,Y0-.04-k*.05);c.fill();c.strokeStyle=MS_INK;c.lineWidth=LW;c.beginPath();c.moveTo(X-.4,Y0-.04-k*.06);c.lineTo(X+.4,Y0-.04+k*.06);c.stroke()}c.restore();glouInk(c,e)}
  if(D.lash)glouInk(c,new Path2D(joy||blink?`M${X+s*.15} ${Y0+.06}L${X+s*.23} ${Y0+.02}`:`M${X+s*.15} ${Y0-.13}L${X+s*.235} ${Y0-.2}M${X+s*.178} ${Y0-.06}L${X+s*.265} ${Y0-.09}`),LW);
  const r=(joy||mo>.5?-.05:0)-(one?.09:0),sad=sick||ko;glouInk(c,new Path2D(one?`M-.13 ${Y0-.27+r}Q0 ${Y0-(sad?.25:.36)+r} .13 ${Y0-.27+r}`:sad?`M${X-k*.1} ${Y0-.33}Q${X} ${Y0-.31} ${X+k*.11} ${Y0-.24}`:`M${X-k*.09} ${Y0-.29+r}Q${X+k*.02} ${Y0-.35+r} ${X+k*.1} ${Y0-.26+r}`),LW*1.15)});c.restore()}
// /GLOU-ART
function glouGoal(l){return GLOU_GOAL[l]}
function glouRule(l){return tc(GLOU_RULE[GLOU_LV[l].k])}
function glouRules(){return Object.values(GLOU_RULE).map(tc)}
const GLOU_SONS='fx/boink fx/xylo fx2/bois-choc fx2/bois-toc fx2/bonk fx2/couic fx2/gloup fx2/gros-pop fx2/plop3 fx2/pouic fx2/ressort fx2/siffle-bas fx2/souffle neuf/gonfle neuf/rugit neuf/youpi'.split(' ');
// the page of the game: the rule of the level (each has its own way to play), the levels, « Jouer ! »
function miniGlouton(cat){const l=miniLv('glouton'),say=glouRule(l);
 view().innerHTML=`<div class="minigame catap">${miniGuide(say)}${miniLevels('glouton')}<div class="boubpic"><img class="gluimg" src="art/bord/lw/glouton.webp" alt="" draggable="false"></div>
  <button class="btn main big" id="cgo">${tt('Jouer !')}</button></div>`;
 gSpeak(say);miniLevelsWire('glouton',()=>miniGlouton(cat));$('cgo').onclick=()=>{hush();msSounds(GLOU_SONS);glouPlay(cat)}}
function glouPlay(cat){
 const lv=miniLv('glouton'),GOAL=glouGoal(lv),TIME=60,LIVES=GLOU_LIVES[lv],PACE=()=>(1+lv*.045)*(1+Math.min(4,Math.floor(eaten/8))*.06),FEAST=10,HEART=msImg('art/bord/lw/2764.webp'),pics={},rooms={};
 const pic=k=>pics[k]||(pics[k]=msImg(`art/bord/lw/${k}.webp`)),room=d=>rooms[d]||(rooms[d]=msImg(`art/decor/${d}.webp`));
 const P=GLOU_LV[lv];room(P.d);[...P.a,...(P.o||GLOU_OBJ)].forEach(pic);[...GLOU_BIG,...GLOU_OBJ,'1f381','2b50'].forEach(pic);
 let lives=LIVES,combo=0,turbo=0,suckT=0,K=P.k,U=0,gy=0,by=0,x=0,tx=0,ty=0,sc=1,items=[],eaten=0,total=0,mode='ready',left=TIME,feast=0,spawnT=.3,lastX=0,lastK='',run=0,n=0,open=0,chew=0,yuck=0,burp=0,burpDone=false,lean=0,spits=0,moved=false,vx=0,jump=0,vj=0,road=0,lick=null,holes=[],bub=[],since=0,down=false,vy=0,pull=null,bx=0,bv=0,dir=0,path=[],segs=0,safe=0,lost=0,rolling=false;
 // the feast is played like the level: same moves, no trap, giant things
 const act=()=>mode==='play'||mode==='feast',moving=()=>act()||mode==='wait',BIGGER={run:1.5,fly:1.5,swim:1.7,tongue:1.35,bounce:1.55,snake:1.4};
 const S=miniStage({cls:'gl',onQuit:()=>{hush();miniGlouton(cat)},size,step,draw,down:p=>{down=true;tx=p.x;ty=p.y;if(!act())return;if(K==='run')hop();else if(K==='tongue')shoot(p);else if(K==='bounce'){if(!rolling||mode==='feast')pull={x:p.x,y:p.y}}else{if(K==='fly')sfxAt('fx2/souffle',.3,0,1.3);moved=true}},up:(p,no)=>{down=false;if(pull&&!no&&act())throwIt();pull=null},move:p=>{if(K==='run'||K==='tongue'&&act())return;tx=p.x;ty=p.y;if(act()&&K!=='bounce')moved=true},
  hud:`<button class="msquit" type="button" aria-label="${esc(tt('Quitter le jeu'))}">✕</button><div class="glbar"><i></i><b></b></div><div class="bblives">${`<img src="art/bord/lw/2764.webp" alt="">`.repeat(LIVES)}</div><div class="glclock"><i></i></div>`});
 const flip=()=>!!P.flip,Y=y=>flip()?S.H-y:y,free=()=>K==='bounce'||K==='snake',grow=()=>({rain:.75,bounce:.2,snake:.08}[K]||.3),small=()=>({run:.74,swim:.82,fly:.74,bounce:.72,snake:.62}[K]||1),home=()=>K==='run'||K==='fly'?S.W*.26:S.W/2;
 const Rm=()=>U*.62*sc,cyOf=()=>by-Rm()*.86;
 function size(){const {W,H}=S,k=W?x/(S._w||W):.5;U=Math.min(W*.25,H*.19,170)*small();gy=flip()?H-Math.max(96,H*.1):P.k==='run'?H*.84:H-Math.max(26,H*.045);x=S._w?k*W:W/2;tx=x;ty=H*.6;by=K==='swim'||K==='fly'||free()?H*.62:gy;S._w=W;
  const C=W>H?4:3,L=W>H?[.36,.6]:[.27,.44,.61];holes=P.k==='tongue'?L.flatMap((h,r)=>Array.from({length:C},(_,c)=>({x:W*((c+.5)/C+(r%2?.03:-.03)),y:H*h+U*.35,o:null}))):[]}
 const count=()=>{S.q('.glbar i').style.width=Math.min(100,eaten/GOAL*100)+'%'};
 function choose(fe){const live=!fe&&(run>=(lv<4?2:3)?false:run<=-4?true:Math.random()<.27+lv*.02);run=live?Math.max(1,run+1):Math.min(-1,run-1);n++;let k;do{k=pick(live?P.a:P.o||GLOU_OBJ)}while(k===lastK);lastK=k;return {k,live}}
 function add(o){const it={id:n*10+items.length,vx:0,vy:0,a:(Math.random()-.5)*.5,va:(Math.random()-.5)*(o.live?.6:2.2),sw:0,ph:Math.random()*6,st:'fall',t:0,...o};it.x0=it.x;items.push(it);return it}
 function spawn(){const fe=mode==='feast',{W,H}=S,{k,live}=choose(fe);
  if(K==='tongue'){const free=holes.filter(h=>!h.o);if(!free.length)return;const h=pick(free),big=fe&&Math.random()<.3;h.o=add({k:big?pick(GLOU_BIG):k,live,giant:big,z:U*(big?1.3:.86),x:h.x,y:h.y,h,st:'pop',a:0,va:0,life:fe?2.2:2.5/PACE()});sfxAt('fx2/plop3',.16,0,1.2);return}
  // the feast of the runner and of the flyer: long rows, arches and waves, and now and then a giant thing
  if(fe&&(K==='run'||K==='fly')){const v=-RUN()*1.2,X=W+U,q=Math.random(),fly=K==='fly',top=TOP()+U,mid=top+U+Math.random()*Math.max(1,gy-top-U*2.6);if(q<.24)add({k:pick(GLOU_BIG),giant:true,z:U*1.6,x:X,y:fly?mid:gy-U*.7,vx:v,st:'roll',a:0,va:0});
   else for(let i=0;i<5;i++)add({k,z:U*.8,x:X+i*U*.9,y:fly?Math.max(top,Math.min(gy-U*.5,mid+Math.sin(i*1.25+q*9)*U*1.1)):gy-U*(q<.55?.4:.7+2.3*Math.sin((i+.5)/5*Math.PI)),vx:v,st:'roll',a:0,va:0});return}
  if(!fe&&K==='run'){const v=-RUN(),X=W+U,fly=GLOU_FLY.includes(k);if(!live&&Math.random()<.34){[1.25,2,1.25].forEach((h,i)=>add({k,z:U*.74,x:X+i*U*.95,y:gy-U*h,vx:v,st:'roll',va:0,a:0}));spawnT+=.35}else add({k,live,z:U*.9,x:X,y:gy-(fly?U*2.5:U*.36),vx:v,st:'roll',a:0,va:0,hop:live&&!fly&&!GLOU_PL.includes(k)});return}
  if(!fe&&K==='fly'){const v=-RUN()*.95,X=W+U,top=TOP()+U,yy=top+Math.random()*(gy-U-top);if(!live&&Math.random()<.45){const d=(Math.random()-.5)*U*1.6;for(let i=0;i<3;i++)add({k,z:U*.76,x:X+i*U*.95,y:Math.max(top,Math.min(gy-U*.5,yy+d*i)),vx:v,st:'roll',va:0,a:0});spawnT+=.3}else add({k,live,z:U*.95,x:X,y:yy,vx:v,st:'roll',a:0,va:0,wave:live?U*.5:0});return}
  if(free()){const A=items.filter(o=>o.st==='float'),nl=A.filter(o=>o.live).length,no=A.length-nl,L=!fe&&!(no<3||nl>=(K==='bounce'?Math.min(4,2+Math.floor(eaten/14)):Math.min(7,4+Math.floor(eaten/8)))),big=fe&&Math.random()<.2;if(!L&&no>=(fe?12:K==='bounce'?7:5))return;let kk;do{kk=pick(L?P.a:P.o)}while(kk===lastK);lastK=kk;if(big)kk=pick(GLOU_BIG);
   for(let t=0;t<40;t++){const X=U+Math.random()*(W-2*U),Q=TOP()+U*.6+Math.random()*(gy-TOP()-U*1.3);if(Math.hypot(X-x,Q-cyOf())<U*(fe?1.9:2.3)||A.some(o=>Math.hypot(o.x-X,o.y-Q)<U*1.15))continue;const a=Math.random()*7,v=L&&!GLOU_PL.includes(kk)?U*(K==='snake'?.55:.3)*PACE():0;add({k:kk,live:L,giant:big,z:U*(big?1.6:K==='snake'?1.05:.9),x:X,y:Q,vx:Math.cos(a)*v,vy:Math.sin(a)*v,st:'float',a:0,va:0});sfxAt('fx2/plop3',.1,0,1.3);break}return}
  if(K==='swim'){const big=fe&&Math.random()<.18;if(live)add({k,live,z:U*(k==='1f433'?1.35:.95),x:W+U,y:H*(.2+Math.random()*.62),vx:-W/4.6*PACE()*(.8+Math.random()*.5),st:'swim',va:0,a:0});else add({k:big?pick(GLOU_BIG):k,giant:big,z:U*(big?1.6:.86),x:W*(.1+.8*Math.random()),y:-U*.8,vy:H/(fe?3:5.2)*PACE()*(.85+Math.random()*.4),sw:U*.3,va:.5*(Math.random()-.5),st:'sink'});return}
  const giant=!live&&(fe?Math.random()<.16:!P.wrap&&n>5&&n%12===0),z=U*(giant?1.55:fe?.72:.86);let px;do{px=z*.55+Math.random()*(W-z*1.1)}while(Math.abs(px-lastX)<W*.16);lastX=px;const kk=giant?pick(GLOU_BIG):k,fall=(fe?1.5:(P.dark?3.7:P.flip?3.2:3)/PACE())*(giant?1.15:1);
  if(P.volc){const c=crater(),g=H*.8*PACE(),up=Math.sqrt(2*g*Math.max(40,c.y-H*(.1+Math.random()*.06))),T=(up+Math.sqrt(up*up+2*g*(gy-c.y)))/g;add({k:kk,live,giant,z,x:c.x,y:c.y,vx:(px-c.x)/T,vy:-up,g,st:'arc'});S.burst(c.x,c.y,8,['#F97316','#FDE047','#E5484D'],.35);sfxAt('fx2/gros-pop',.22,0,.7);return}
  add({k:kk,live,giant,z,x:px,y:-z*.6,vy:(gy+z)/fall*(.9+Math.random()*.2),wrap:!!P.wrap&&!giant,sw:GLOU_FLY.includes(k)?U*.9:lv>=2&&Math.random()<.4?U*.35:0})}
 const TOP=()=>Math.max(84,S.H*.09); // under the bars
 // the throw: the further she pulls, the faster he goes, the other way
 function aimed(){const dx=pull.x-tx,dy=pull.y-ty,d=Math.hypot(dx,dy),k=Math.min(1,d/(Math.min(S.W,S.H)*.28)),V=Math.max(S.W,S.H)*1.7*k;return d<14?null:{vx:dx/d*V,vy:dy/d*V,k}}
 function throwIt(){const a=aimed();if(!a)return;bx=a.vx;bv=a.vy;rolling=true;moved=true;sfxAt('fx2/ressort',.45,0,.9);S.burst(x,cyOf(),10,['#fff','#C4B5FD'],.4)}
 // one step of a ball between the walls; true when it hits one
 function roll(b,dt,R){b.x+=b.vx*dt;b.y+=b.vy*dt;const f=Math.exp((mode==='feast'?-.6:-1.25)*dt);b.vx*=f;b.vy*=f;let h=false;if(b.x<R||b.x>S.W-R){b.x=Math.max(R,Math.min(S.W-R,b.x));b.vx*=-.9;h=true}if(b.y<TOP()+R||b.y>gy-R*.86){b.y=Math.max(TOP()+R,Math.min(gy-R*.86,b.y));b.vy*=-.9;h=true}return h}
 // where the crater of the volcano is on this screen (the picture is cropped by msCover)
 function crater(){const {W,H}=S,k=Math.max((W+30)/1200,(H+30)/900);return {x:(W-1200*k)*DX()+1200*k*.742,y:(H-900*k)*1+900*k*.2}}
 const DX=()=>P.volc?Math.max(0,Math.min(1,(S.W*.5-Math.max((S.W+30)/1200,(S.H+30)/900)*890)/((S.W-1200*Math.max((S.W+30)/1200,(S.H+30)/900))||1))):.5;
 function hop(){moved=true;if(jump>U*.25||yuck>.6)return;vj=Math.sqrt(2*G()*U*2.35);sfxAt('fx2/ressort',.3,0,1.25);S.burst(x,gy,6,P.g||['#fff'],.25)}
 const RUN=()=>Math.max(S.W/2.5,U*2.9)*(1+(PACE()-1)*.6),G=()=>U*2.35*8/1.04;
 function shoot(p){if(lick&&mode==='feast'){const o=lick.o;lick=null;if(o&&!o.dead){if(o.h)o.h.o=null;o.st='in';gulp(o)}}if(lick||yuck>.5)return;const o=items.filter(o=>o.st==='pop').map(o=>({o,d:Math.hypot(o.x-p.x,o.y-p.y)})).sort((a,b)=>a.d-b.d)[0],hit=o&&o.d<U*.75?o.o:null;moved=moved||!!hit;lick={x:hit?hit.x:p.x,y:hit?hit.y:p.y,o:hit,t:0};sfxAt('fx2/pouic',.35,0,1.3)}
 function swallow(o){o.st='in';o.t=0;o.fx=o.x;o.fy=o.y;chew=0}
 function gulp(o){const y=cyOf()+Rm()*.15;o.dead=true;if(o.live){yuck=1;spits++;combo=0;turbo=0;if(mode==='play')hurt();items.push({...o,hop:0,g:0,dead:false,st:'spit',t:0,x,y:cyOf()-Rm()*.3,vy:-S.H*1.25,vx:(x<S.W/2?1:-1)*S.W*.12,va:9});S.burst(x,Y(y-Rm()*.5),16,['#86EFAC','#22C55E','#fff'],.6);S.pill(tt('Beurk ! C’est vivant !'),x,Y(cyOf()-Rm()*1.5),'#D6455D');sfxAt('fx2/couic',.55,0,.8);sfxAt('fx2/ressort',.35,120,1.2);return}
  if(mode==='play'&&!turbo){combo++;sfxAt('fx/xylo',.22,60,1+combo*.12);if(combo>=GLOU_COMBO){combo=0;turbo=4;suckT=.5;if(segs){tailAt().forEach(p=>S.burst(p.x,p.y,8,['#A78BFA','#FDE047','#fff'],.5));segs=0}if(lives<LIVES){lives++;hearts();S.pill(tt('+1 cœur'),x,Y(y-Rm()*1.9),'#D6455D',1.2)}S.shout(tt('TURBO !'),1100);sfxAt('neuf/youpi',.6);S.ring(x,Y(y),U*2,'#FDE047');S.burst(x,Y(y),30,MS_PARTY,.8)}}
  if(K==='snake'&&act()&&segs<44)segs++;
  const w=o.giant?3:1;total+=w;chew=1;S.burst(x,Y(y),mode==='feast'?5:o.giant?34:14,['#FDE047','#F97316','#fff','#C4B5FD'],o.giant?.8:.5);sfxAt(o.giant?'fx2/gloup':'fx2/bois-choc',o.giant?.9:.35,0,o.giant?.75:1.3+Math.random()*.4)||sfx('pop');if(!o.giant)sfxAt('fx2/gloup',.4,90,1.1+Math.random()*.3);if(o.giant){S.pill('+3',x,Y(cyOf()-Rm()*1.4),'#1E7D43',1.3);S.jolt(.6)}
  if(mode==='play'){eaten+=w;count();if(eaten>=GOAL)feastOn()}}
 // where the pieces of his tail are: every one a step further on the way he came
 function tailAt(){const out=[],R=Rm(),g=R*1.2;let d=0,want=R*.55+g*.75;for(let i=1;i<path.length&&out.length<segs;i++){d+=Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y);if(d>=want){out.push(path[i]);want+=g}}return out}
 const hearts=()=>[...S.q('.bblives').children].forEach((h,i)=>h.classList.toggle('off',i>=lives));
 function hurt(){lives--;hearts();S.jolt(.7);bx*=.3;bv*=.3;if(lives<=0)lose(tt('Plus de cœurs !'))}
 // lost: the place goes dark, he sits down, dizzy; no feast and no burp, they belong to the winners
 function lose(why){if(mode!=='play')return;mode='lost';S.full=false;lick=null;pull=null;turbo=0;combo=0;burp=0;S.q('.glclock').hidden=true;S.shout(why,2500);sfxAt('fx2/siffle-bas',.6,150);S.later(end,2700)}
 function end(){S.stop();miniEnd('glouton',total,()=>glouPlay(cat),pl(total,tt('{n} objet avalé',{n:total}),tt('{n} objets avalés',{n:total}))+(spits?'':' · '+tt('aucun être vivant croqué !')),S.full)}
 const AIR=['fall','roll','swim','sink','arc','pop','float'];
 // the last joke, after the feast
 function belch(){burp=.0001;burpDone=false;sfxAt('neuf/gonfle',.6,0,.8)}
 function blow(){burpDone=true;S.shout(tt('BEUUUUUURP !'),1900);sfxAt('neuf/rugit',.95,0,.5);S.jolt(1.6);const y=cyOf();[1,1.8,2.6].forEach((k,i)=>S.later(()=>S.ring(x,Y(y-Rm()*.2),U*k*2,['#fff','#86EFAC','#FDE047'][i]),i*90));S.burst(x,Y(y-Rm()*.2),90,MS_PARTY,1.4);
  items.forEach(o=>{if(AIR.includes(o.st)){o.st='blown';o.g=0;o.vy=-S.H*(1+Math.random()*.6);o.vx=(o.x-x)*2.2;o.va=(Math.random()-.5)*20}})}
 function feastOn(){mode='wait';S.q('.glclock').hidden=true;lick=null;pull=null;holes.forEach(h=>{h.o=null});items.forEach(o=>{if(AIR.includes(o.st)){o.st='blown';o.vy=-S.H*.9;o.vx=(o.x-x)}});sfx('open');S.shout(tt('FESTIN !'),1500);S.full=true;S.later(()=>{mode='feast';feast=FEAST;spawnT=0},1000)}
 function finish(){mode='over';S.later(()=>belch(),500);S.later(end,3300)}

 function step(dt){const px=x,W=S.W,H=S.H;since+=dt;if(K==='run'||K==='fly')tx=W*.26;if(K==='tongue')tx=W/2;
  const out=mode==='lost';safe=Math.max(0,safe-dt);if(out){lost+=dt;tx=x;yuck=1;if(jump>0){vj-=G()*dt;jump=Math.max(0,jump+vj*dt)}}
  if(free()&&!out){const R=Rm();if(moving()&&K==='bounce'){if(rolling){const b={x,y:cyOf(),vx:bx,vy:bv};if(roll(b,dt,R)&&Math.hypot(bx,bv)>W*.3){sfxAt('fx2/bois-toc',.35,0,.8);S.burst(b.x,b.y,5,['#fff'],.3)}x=b.x;by=b.y+R*.86;bx=b.vx;bv=b.vy;if(Math.hypot(bx,bv)<U*.9)rolling=false}}
   else if(moving()){const dx=tx-x,dy=ty-cyOf();if(moved&&Math.hypot(dx,dy)>R*.7){let d=Math.atan2(dy,dx)-dir;d=Math.atan2(Math.sin(d),Math.cos(d));dir+=Math.max(-5*dt,Math.min(5*dt,d))}
    const v=U*2.5*PACE();let c=Math.cos(dir),q=Math.sin(dir),nx=x+c*v*dt,ny=cyOf()+q*v*dt;if(nx<R||nx>W-R){c=-c;dir=Math.atan2(q,c);nx=Math.max(R,Math.min(W-R,nx))}if(ny<TOP()+R||ny>gy-R*.86){dir=Math.atan2(-q,c);ny=Math.max(TOP()+R,Math.min(gy-R*.86,ny))}
    x=nx;by=ny+R*.86;path.unshift({x,y:ny});if(path.length>900)path.length=900;
    if(!safe&&!yuck&&mode==='play'){const T=tailAt(),i=T.findIndex((p,i)=>i>=3&&Math.hypot(p.x-x,p.y-ny)<R*1.05);if(i>=0){T.slice(i).forEach(p=>S.burst(p.x,p.y,6,['#A78BFA','#fff'],.4));segs=i;safe=2;combo=0;S.pill(tt('Aïe, ma queue !'),x,ny-R*1.6,'#D6455D');sfxAt('fx2/couic',.55,0,.8);hurt()}}}}
  else x+=(tx-x)*Math.min(1,dt*(K==='swim'?9:13));x=Math.max(Rm()*.75,Math.min(W-Rm()*.75,x));vx=(x-px)/dt||0;lean+=(Math.max(-.22,Math.min(.22,vx/W*.13))-lean)*Math.min(1,dt*10);
  if(out){if(!free())by+=(gy-jump-by)*Math.min(1,dt*3)}else if(free());else if(K==='fly'){if(!act()){vy*=1-Math.min(1,dt*5);by+=(H*.6-by)*Math.min(1,dt*2.5)}else{vy+=(down?-1.9:1.35)*H*dt;vy=Math.max(-H*.6,Math.min(H*.6,vy));by+=vy*dt;const t=TOP()+Rm()*1.86;if(by<t){by=t;vy=Math.max(0,vy)}if(by>gy){by=gy;vy=Math.min(0,vy)}road+=dt*RUN();if(down&&Math.random()<dt*22)S.bits.push({x:x-Rm()*.5,y:by,vx:-W*.3,vy:H*.12,r:4+Math.random()*7,a:0,va:0,sq:false,col:pick(['#BBF7D0','#86EFAC','#fff']),t:1.4})}}else if(K==='swim')by+=(Math.max(Math.min(H*.1,90)+Rm()*2.1,Math.min(gy,ty+Rm()*.5))-by)*Math.min(1,dt*9);else if(K==='run'){if(vj||jump>0){vj-=G()*dt;jump+=vj*dt;if(jump<=0){jump=vj=0;S.burst(x,gy,5,P.g||['#fff'],.2)}}by=gy-jump;if(moving())road+=dt*RUN()}else by+=(gy-by)*1;
  sc+=((out?.95:mode==='feast'||mode==='over'?BIGGER[K]||1.95:1+grow()*Math.min(1,eaten/GOAL))-sc)*Math.min(1,dt*3);chew=Math.max(0,chew-dt*2.6);yuck=Math.max(0,yuck-dt*1.25);
  if(burp){burp+=dt;if(burp>.95&&!burpDone)blow();if(burp>2.1)burp=0}
  if(mode==='ready'&&since>1.1){mode='play';spawnT=0}if(mode==='play'){left-=dt;S.q('.glclock i').style.width=Math.max(0,left/TIME*100)+'%';if(left<=0)lose(tt('Temps écoulé !'))}
  if(mode==='feast'){feast-=dt;if(feast<=0)finish()}
  if(mode==='play'||mode==='feast'&&feast>.7){spawnT-=dt;if(spawnT<=0){spawnT=mode==='feast'?{run:.55,fly:.5,swim:.17,tongue:.14,bounce:.08,snake:.1}[K]||.15:({swim:.66,run:1,tongue:.66,fly:.85,bounce:.3,snake:.35}[K]||.7)/PACE()*(.8+Math.random()*.4);spawn()}}
  if(turbo){turbo=Math.max(0,turbo-dt);suckT-=dt;if(suckT<=0&&mode==='play'){const o=items.filter(o=>AIR.includes(o.st)&&!o.live&&!o.wrap&&o.x>0&&o.x<W&&o.y>0).sort((a,b)=>Math.hypot(a.x-x,a.y-cyOf())-Math.hypot(b.x-x,b.y-cyOf()))[0];if(o){suckT=.24;if(o.h)o.h.o=null;o.st='suck';o.t=0;o.fx=o.x;o.fy=o.y;sfxAt('fx2/pouic',.2,0,1.5)}}}
  if(P.k==='swim'&&Math.random()<dt*3)bub.push({x:Math.random()*W,y:H+20,r:5+Math.random()*14,v:H*(.12+Math.random()*.14)});bub.forEach(b=>{b.y-=b.v*dt});bub=bub.filter(b=>b.y>-30);
  if(lick){lick.t+=dt;const o=lick.o,k=lick.t<.11?0:Math.min(1,(lick.t-.11)/.17);if(o&&!lick.got&&lick.t>=.11){lick.got=1;if(o.dead||o.st!=='pop')lick.o=null;else{o.st='caught';if(o.h)o.h.o=null}}if(lick.o&&lick.got){o.x=lick.x+(x-lick.x)*k;o.y=lick.y+(cyOf()+Rm()*.2-lick.y)*k}if(k>=1){if(lick.o){o.st='in';gulp(o)}lick=null}}
  const cy=cyOf(),R=Rm();let near=0;items.forEach(o=>{o.t+=dt;o.a+=o.va*dt;const eat=()=>mode!=='lost'&&!yuck&&!(turbo&&o.live)&&mode!=='wait'&&mode!=='over',hug=()=>Math.hypot(o.x-x,o.y-cy)<(o.live?R*.52+o.z*.16:R*.82+o.z*.3),see=()=>{const d=Math.hypot(o.x-x,o.y-cy);near=Math.max(near,1-Math.max(0,d-R)/(R*2.4))};
   if(o.st==='suck'){const k=Math.min(1,o.t/.3);o.a+=dt*14;o.x=o.fx+(x-o.fx)*k*k;o.y=o.fy+(cy+R*.2-o.fy)*k*k;near=1;if(k>=1)gulp(o)}
   else if(o.st==='roll'){o.x+=o.vx*dt;if(o.wave)o.y+=Math.cos(o.t*2.6+o.ph)*o.wave*2*dt;see();if(eat()&&hug())swallow(o);else if(o.x<-o.z)o.dead=true}
   else if(o.st==='float'){o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<o.z*.5&&o.vx<0||o.x>S.W-o.z*.5&&o.vx>0)o.vx*=-1;if(o.y<TOP()+o.z*.5&&o.vy<0||o.y>gy-o.z*.4&&o.vy>0)o.vy*=-1;see();if(o.t>.35&&eat()&&hug())swallow(o)}
   else if(o.st==='swim'){o.x+=o.vx*dt;o.y+=Math.sin(o.t*2+o.ph)*U*.3*dt;see();if(eat()&&hug())swallow(o);else if(o.x<-o.z)o.dead=true}
   else if(o.st==='sink'){if(o.y<gy-o.z*.3){o.y+=o.vy*dt;o.x=o.x0+Math.sin(o.t*1.8+o.ph)*o.sw}else{o.va=0;o.end=(o.end||0)+dt;if(o.end>3.5)o.dead=true}see();if(eat()&&hug())swallow(o)}
   else if(o.st==='pop'){if(o.t>o.life){o.dead=true;o.h.o=null}o.y=o.h.y-o.z*.36}
   else if(o.st==='arc'&&(o.vy+=o.g*dt,o.x+=o.vx*dt,o.y+=o.vy*dt,o.vy<0));
   else if(o.st==='fall'||o.st==='arc'){if(o.st==='fall')o.y+=o.vy*dt;if(o.wrap&&o.y>S.H*(mode==='feast'?.2:.36)){o.wrap=false;S.burst(o.x,o.y,12,MS_PARTY,.4);sfxAt('fx2/gros-pop',.25,0,1.2)}if(o.st==='fall')o.x=Math.max(o.z*.4,Math.min(S.W-o.z*.4,o.x0+Math.sin(o.t*2.4+o.ph)*o.sw));if(o.live)o.a=Math.sin(o.t*4+o.ph)*.25;const dx=Math.abs(o.x-x),d=cy-o.y;if(dx<R*1.7&&d>-R*.4)near=Math.max(near,1-Math.max(0,d-R)/(S.H*.32));
    if(dx<R*(o.live?.62:.95)+(o.giant?U*.2:0)&&o.y>cy-R*.62&&o.y<cy+R*.5&&eat())swallow(o);
    else if(o.y>gy-o.z*.36){o.y=gy-o.z*.36;o.a=0;o.t=0;if(o.live){o.st=GLOU_PL.includes(o.k)?'plant':'home';o.dir=o.x<x?-1:1;sfxAt('fx/boink',.16,0,1.3)}else{o.st='bonk';S.burst(o.x,Y(gy-10),5,['#fff','#E7D3B1'],.3);sfxAt('fx2/bonk',.14,0,1.3)}}}
   else if(o.st==='in'){const k=Math.min(1,o.t/.14);o.x=o.fx+(x-o.fx)*k;o.y=o.fy+(cy+R*.2-o.fy)*k;if(k>=1)gulp(o)}
   else if(o.st==='spit'||o.st==='blown'){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=S.H*.5*dt;if(o.y<-o.z*2||o.y>S.H+o.z)o.dead=true}
   else if(o.st==='home'){o.x+=o.dir*U*1.7*dt;if(o.x<-o.z||o.x>S.W+o.z)o.dead=true}
   else if(o.st==='plant'){if(o.t>2)o.dead=true}else if(o.st==='bonk'&&o.t>.5)o.dead=true});items=items.filter(o=>!o.dead);
  const want=yuck?0:lick?1:chew>.55?.1:near;open+=(want-open)*Math.min(1,dt*(want>open?14:20))}

 function pict(c,o){const im=pic(o.wrap?'1f381':o.k);if(!im.naturalWidth)return;let z=o.z,sx=1,sy=1,y=o.y,a=o.a,up=1;if(o.st==='in'){z*=1-.65*Math.min(1,o.t/.14)}
  if(o.st==='home'){const h=Math.abs(Math.sin(o.t*8));y-=h*U*.3;a=Math.sin(o.t*8)*.16;sy=.92+h*.12;sx=1.06-h*.08}else if(o.st==='plant'){const k=Math.min(1,o.t*3);sy=.6+.4*k+.2*Math.sin(k*3.1);a=Math.sin(o.t*5)*.05;c.globalAlpha=o.t>1.6?Math.max(0,(2-o.t)/.4):1}else if(o.st==='bonk'){y-=Math.sin(Math.min(1,o.t*2.6)*3.1)*U*.16;c.globalAlpha=1-Math.max(0,o.t-.2)/.3}
  if(o.hop&&o.st==='roll'){const h=Math.abs(Math.sin(o.t*6));y-=h*U*.12;sy=.95+h*.08}if(o.st==='swim')a=Math.sin(o.t*5+o.ph)*.09;if(o.st==='float'){const k=Math.min(1,o.t*4);z*=k*(1+.25*Math.sin(k*3.1));if(o.live)a=Math.sin(o.t*5+o.ph)*.1;else y+=Math.sin(o.t*2.2+o.ph)*U*.04}if(o.st==='pop'){up=Math.min(1,o.t*5,(o.life-o.t)*5);a=o.live?Math.sin(o.t*6)*.08:0}
  y=Y(y);if(flip()&&['home','plant'].includes(o.st))a+=Math.PI;c.save();if(o.st==='pop'){c.beginPath();c.rect(o.x-z,o.h.y-z*1.6,z*2,z*1.6);c.clip();y+=(1-up)*z*1.05}c.translate(o.x,y);c.rotate(a);c.scale(sx,sy);c.drawImage(im,-z/2,-z/2,z,z);c.restore();c.globalAlpha=1;
  if((o.st==='spit'||o.st==='home'&&o.t<1||o.st==='plant')&&HEART.naturalWidth){const h=U*.34*(1+.22*Math.sin(o.t*13));c.drawImage(HEART,o.x+z*.3-h/2,y-z*.42-h/2,h,h)}}
 function monster(c){const R=Rm(),D=glouMon(),sw=burp&&!burpDone?1+.24*Math.min(1,burp/.95):burpDone&&burp?1-.1*Math.sin(Math.min(1,(burp-.95)*3)*3.1):1,ch=chew?Math.sin(chew*16)*chew*.09:0,cy=cyOf(),T=S.T,ko=mode==='lost',run=ko?0:K==='snake'||K==='bounce'&&rolling?1:K==='fly'?.4:K==='run'&&mode!=='over'?(jump?.3:1):K==='swim'?.5:Math.min(1,Math.abs(vx)/S.W*1.2),sick=yuck>.15;
  const hue=sick?GLOU_SKIN.sick:turbo?GLOU_SKIN[['pink','orange','green','blue'][Math.floor(T*9)%4]]:null,mo=burpDone&&burp?1:open;c.save();c.translate(x,Y(by));if(flip())c.rotate(Math.PI);c.scale(sw,sw);c.translate(0,cy-by);c.rotate(ko?lean+Math.sin(T*2.2)*.07:K==='fly'?Math.max(-.3,Math.min(.3,vy/S.H*.6)):lean);if(ko){const k=Math.min(1,lost*2.5);c.translate(0,R*.1*k);c.scale(1+.08*k,1-.13*k)}
  // the combo: six beads over his head, one lights up at every object
  if(mode==='play'){for(let i=0;i<GLOU_COMBO;i++){const a=-Math.PI/2+(i-(GLOU_COMBO-1)/2)*.27,on=turbo?turbo/4*GLOU_COMBO>i:i<combo,q=R*(1.72+(D.top||0));c.beginPath();c.arc(Math.cos(a)*q,Math.sin(a)*q,Math.max(6,U*.075)*(on?1.15:.85),0,7);c.fillStyle=on?'#FDE047':'rgba(255,255,255,.75)';c.fill();c.lineWidth=3;c.strokeStyle=MS_INK;c.stroke()}}
  // his eyes follow what falls
  const o=K==='rain'?items.filter(i=>i.st==='fall'||i.st==='arc').sort((a,b)=>b.y-a.y)[0]:items.filter(i=>AIR.includes(i.st)&&(K!=='run'&&K!=='fly'||i.x>x)).sort((a,b)=>Math.hypot(a.x-x,a.y-cy)-Math.hypot(b.x-x,b.y-cy))[0],lx=o?Math.max(-1,Math.min(1,(o.x-x)/R/2))*(flip()?-1:1):0,ly=o?K==='rain'||K==='tongue'?-.75:Math.max(-.75,Math.min(.6,(o.y-cy)/R/2)):.1,joy=!ko&&(chew>.3||burpDone&&burp),blink=!joy&&T%3.7<.12;
  c.save();c.scale(R,R);glouDraw(c,D,{T,mo,run,hue,sick,ko,joy,blink,lx,ly,see:!!o,up:ko?0:Math.max(mo,burp?.9:0,jump||K==='swim'||K==='fly'?.55:0),sx:1+ch+.03*Math.sin(T*3),sy:1-ch-.025*Math.sin(T*3)});c.restore();
  if(ko){const im=pic('2b50');for(let i=0;i<4;i++){const a=T*3+i*Math.PI/2,z=R*(.34+.1*Math.sin(a));if(im.naturalWidth)c.drawImage(im,Math.cos(a)*R*.95-z/2,-R*1.25+Math.sin(a)*R*.22-z/2,z,z)}}c.restore()}
 // the ground he runs on: it slides, with its tufts of snow
 function ground(c){const {W,H}=S,[f,s]=P.g,y=gy-U*.05,st=U*1.5;c.fillStyle=f;c.fillRect(-20,y,W+40,H-y+20);c.fillStyle=s;for(let i=-1;i<W/st+2;i++){const X=i*st-road%st;{c.beginPath();c.ellipse(X+st*.3,y+(H-y)*.32,st*.2,U*.07,0,0,7);c.fill();c.beginPath();c.ellipse(X+st*.85,y+(H-y)*.7,st*.13,U*.05,0,0,7);c.fill()}}
  c.strokeStyle=MS_INK;c.lineWidth=4;c.beginPath();c.moveTo(-20,y);c.lineTo(W+20,y);c.stroke()}
 // the ceiling he walks on, head down: a piece of the Moon
 function moon(c){const {W,H}=S,y=H-gy;c.fillStyle='#D9D6E8';c.fillRect(-20,-20,W+40,y+20);c.fillStyle='#B9B4D1';for(let i=0;i<9;i++){c.beginPath();c.ellipse(W*(i+.5)/9,y*(i%2?.3:.72),U*(i%3?.16:.24),U*.08,0,0,7);c.fill()}c.strokeStyle=MS_INK;c.lineWidth=4;c.beginPath();c.moveTo(-20,y);c.lineTo(W+20,y);c.stroke()}
 // the field full of holes
 function field(c){const {W,H}=S,y=H*.24,f='#A9DB8C',s='#8CC76E';c.fillStyle=f;c.strokeStyle=MS_INK;c.lineWidth=4;c.beginPath();c.moveTo(-20,H+20);c.lineTo(-20,y);c.quadraticCurveTo(W/2,y-H*.05,W+20,y);c.lineTo(W+20,H+20);c.closePath();c.fill();c.stroke();
  c.strokeStyle=s;c.lineCap='round';c.lineWidth=5;for(let i=0;i<26;i++){const X=(i*.381966%1)*W,yy=y+H*.05+(i/26)*(H-y);[-1,0,1].forEach(k=>{c.beginPath();c.moveTo(X+k*6,yy);c.lineTo(X+k*11,yy-12+Math.abs(k)*3);c.stroke()})}}
 function hole(c,h){const w=U*.56,b=U*.17;c.lineWidth=4;c.strokeStyle=MS_INK;c.fillStyle='#8A5A33';c.beginPath();c.ellipse(h.x,h.y,w,b,0,0,7);c.fill();c.stroke();c.fillStyle='#3A2216';c.beginPath();c.ellipse(h.x,h.y+b*.1,w*.8,b*.62,0,0,7);c.fill()}
 // the night: only his lamp lights the place, in three flat steps; out of its light, a thing is only a shadow to guess
 const shades={};function shade(k){const im=pic(k);if(shades[k]||!im.naturalWidth)return shades[k];const e=shades[k]=document.createElement('canvas'),n=e.width=e.height=160,q=e.getContext('2d');q.drawImage(im,0,0,n,n);q.globalCompositeOperation='source-in';q.fillStyle='#57478F';q.fillRect(0,0,n,n);return e}
 function night(c){const {W,H}=S,X=x,yy=cyOf()-Rm()*.6,r=Math.max(U*2.8,Rm()*2.4),ring=k=>{c.beginPath();c.rect(-20,-20,W+40,H+40);c.moveTo(X+r*k,yy);c.arc(X,yy,r*k,0,Math.PI*2);c.closePath()};[[1.24,.4],[1.1,.45],[1,.62]].forEach(([k,a])=>{c.fillStyle=`rgba(14,8,40,${a})`;ring(k);c.fill('evenodd')});
  c.save();ring(1);c.clip('evenodd');items.forEach(o=>{const e=o.st==='fall'&&shade(o.k);if(!e)return;c.save();c.translate(o.x,o.y);c.rotate(o.a);c.drawImage(e,-o.z/2,-o.z/2,o.z,o.z);c.restore()});c.restore()}
 function tongue(c){if(!lick)return;const k=lick.t<.11?lick.t/.11:1-Math.min(1,(lick.t-.11)/.17),X=x,y=cyOf()+Rm()*.35,ex=X+(lick.x-X)*k,ey=y+(lick.y-y)*k,w=U*.2;c.lineCap='round';[[MS_INK,w+8],['#F472B6',w]].forEach(([f,l])=>{c.strokeStyle=f;c.lineWidth=l;c.beginPath();c.moveTo(X,y);c.lineTo(ex,ey);c.stroke()});c.fillStyle='#F472B6';c.strokeStyle=MS_INK;c.lineWidth=4;c.beginPath();c.arc(ex,ey,w*.85,0,7);c.fill();c.stroke()}
 // the clouds that slide behind him: he flies
 function clouds(c){const {W,H}=S;c.fillStyle='#fff';[[.1,.22,1],[.55,.42,.7],[.9,.66,1.15],[.35,.8,.85]].forEach(([a,b,k])=>{const w=U*k,X=(((a*W*1.4-road*.45*k)%(W+w*4))+W+w*4)%(W+w*4)-w*2,Y=b*H;c.globalAlpha=.75;c.beginPath();c.ellipse(X,Y,w*.95,w*.3,0,0,7);c.ellipse(X-w*.3,Y-w*.2,w*.4,w*.33,0,0,7);c.ellipse(X+w*.25,Y-w*.26,w*.48,w*.4,0,0,7);c.fill()});c.globalAlpha=1}
 // his tail: round pieces with little feet, two colours in turn
 function tail(c){const T=tailAt(),R=Rm()*.7,D=glouMon();for(let i=T.length-1;i>=0;i--){const p=T[i],b=Math.sin(S.T*14+i*1.3)*.1;c.save();c.translate(p.x,p.y);c.scale(R,R);glouSegment(c,i%2?D.skin:D.pale,b,D.limb);c.restore()}}
 // where the throw goes, first walls included
 function aimDots(c){const a=aimed();if(!a)return;const R=Rm(),b={x,y:cyOf(),vx:a.vx,vy:a.vy};c.fillStyle='#F472B6';c.strokeStyle=MS_INK;c.lineWidth=2.5;for(let i=1;i<=66;i++){roll(b,1/60,R);if(i%5===0){c.beginPath();c.arc(b.x,b.y,Math.max(4,10-i*.09),0,7);c.fill();c.stroke()}}}
 function hand(c,X,y,press){const h=U*.55*(press?.88:1);c.save();c.translate(X,y);c.rotate(-.2);c.lineWidth=5;c.strokeStyle=MS_INK;c.fillStyle='#ffe0c2';const A=[[-h*.12,0,h*.24,h*.6,h*.12],[-h*.3,h*.42,h*.68,h*.5,h*.2]];A.forEach(a=>{msBox(c,...a);c.stroke()});A.forEach(a=>{msBox(c,...a);c.fill()});c.restore()}
 // the scenery follows the level (P.k), not the way to play of the moment (K): it stays the same during the feast
 function draw(c){const {W,H}=S,of=(...l)=>items.filter(o=>l.includes(o.st)).forEach(o=>pict(c,o));c.fillStyle='#F9B483';c.fillRect(-20,-20,W+40,H+40);if(P.k==='tongue'){const im=room(P.d),h=Math.max(W*.75,H*.3);if(im.naturalWidth)c.drawImage(im,(W-h/.75)/2,0,h/.75,h)}else msCover(c,room(P.d),W,H,P.volc?1:.8,DX());c.fillStyle=P.dark||P.flip?'rgba(43,30,63,.22)':P.k==='bounce'?'rgba(255,250,240,.64)':'rgba(255,250,240,.42)';c.fillRect(-20,-20,W+40,H+40);
  if(flip())moon(c);if(P.g)ground(c);if(P.k==='tongue')field(c),holes.forEach(h=>hole(c,h));if(P.k==='swim'){c.lineWidth=3;bub.forEach(b=>{c.strokeStyle='#fff';c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();c.stroke()})}
  of('home','plant','bonk');if(P.k==='fly')clouds(c);of('fall','arc','roll','swim','sink','pop','float');if(P.dark&&mode!=='over'&&mode!=='lost')night(c);if(segs)tail(c);if(pull)aimDots(c);if(mode==='lost'){c.fillStyle=`rgba(20,10,45,${.62*Math.min(1,lost*2)})`;c.fillRect(-20,-20,W+40,H+40)}monster(c);tongue(c);of('in','caught','suck','spit','blown');
  if(!moved&&mode==='play'&&since<8){const t=since;if(K==='rain')hand(c,x+Math.sin(t*2.4)*U*1.1,Y(gy-(flip()?U*1.7:U*.55)));else if(K==='swim')hand(c,x+Math.cos(t*2.2)*U*1.3,by-Rm()+Math.sin(t*2.2)*U*1.1);else if(K==='fly'){const q=t%2<1.1;hand(c,W*.6,H*.6,q)}else if(K==='bounce'){const k=Math.min(1,(t%2)/1.2);hand(c,x-U*1.5*k,cyOf()+U*1.6*k,true)}else if(K==='snake')hand(c,x+Math.cos(t*2)*U*2.4,cyOf()+Math.sin(t*2)*U*2.2);else if(K==='run')hand(c,W*.6,gy-U*.9,t%1<.3);else{const o=items.find(o=>o.st==='pop'&&!o.live);if(o)hand(c,o.x+U*.1,o.y+U*.05,t%.8<.25)}}
  if(mode==='feast'){const e=S.q('.glbar b');e.textContent=total}}
 S.start();count();x=tx=home();S.shout(tc(P.n),1500);
 window._mini={S,eat:live=>gulp({live,k:'1f697',z:U,x,y:0,a:0,t:0}),go:(v,w)=>{tx=v;if(w!==undefined)ty=w;moved=true},hop,shoot,press:v=>{down=v;moved=true},throwAt:(dx,dy)=>{pull={x:dx,y:dy};tx=ty=0;throwIt();pull=null},state:()=>({rolling,segs,dir,vyy:vy,tail:tailAt(),mode,lives,combo,turbo,K,by,jump,place:P.n,eaten,total,GOAL,left,feast,x,sc,U,gy,R:Rm(),busy:!!lick,spits,items:items.map(o=>({id:o.id,k:o.k,wrap:!!o.wrap,live:o.live,st:o.st,vx:o.vx,vy:o.vy,x:o.x,y:o.y,z:o.z,giant:o.giant}))})}}
