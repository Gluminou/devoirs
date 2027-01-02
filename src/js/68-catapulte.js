/* ---------- JEU-211: « La Catapulte », the mini-game of History ---------- */
/* Glums (2/1/2027) chose it after playing trial pages (the picture to put in order, « Frise express », was too close to a lesson): « J'aime bien l'idée ». Pull back, let go: a monster flies and the
   castle falls down. One gesture, one goal: make everything fall. No letter, no enemy to hit, no order.
   Eleven levels, eleven places, one surprise each: gifts that go off, a giant, three at once, ice, a raft, the dark, a wall,
   the Moon, a guard that goes up and down; the last one goes through four of them.
   castles: a block = [middle x, height of its foot, width, height, kind]; p stone, b beam, t roof, g gift.
   as = the blocks of another place. balls = monsters to throw for each castle: n one, G a giant, T three small ones. dots = how far the path is shown. */
const CAT_P=[
 {n0:'Le château fort',bg:'art/decor/histoire-2.webp',dy:.6,say:'Tire, puis lâche !',col:['#C9C3D6','#A69EBB'],castles:[
  {balls:'nnnnn',b:[[-1,0,.55,1.5,'p'],[1,0,.55,1.5,'p'],[0,1.5,3,.35,'b'],[-.75,1.85,.8,.8,'p'],[.75,1.85,.8,.8,'p'],[0,2.65,2.5,.35,'b'],[0,3,1.5,1,'t']]},
  {balls:'nnnnn',as:[5,0]},
  {balls:'nnnnnnn',b:[[-1.35,0,.6,1.3,'p'],[-1.35,1.3,.6,1.3,'p'],[1.35,0,.6,1.3,'p'],[1.35,1.3,.6,1.3,'p'],[0,2.6,3.6,.35,'b'],[-1.25,2.95,1.1,.9,'t'],[1.25,2.95,1.1,.9,'t'],[0,2.95,.8,.8,'p']]},
  {balls:'nnnnnn',b:[[-1.6,0,.55,1.6,'p'],[0,0,.55,1.6,'p'],[1.6,0,.55,1.6,'p'],[-.8,1.6,1.9,.35,'b'],[1.1,1.6,1.9,.35,'b'],[-1.4,1.95,.8,.8,'p'],[1.4,1.95,.8,.8,'p'],[-1.4,2.75,.8,.8,'p'],[1.4,2.75,.8,.8,'p'],[0,3.55,3.8,.35,'b'],[-1.2,3.9,1.1,.9,'t'],[1.2,3.9,1.1,.9,'t'],[0,3.9,1,1,'p'],[0,4.9,1,.8,'t']]}]},
 {n0:'Le temple romain',bg:'art/decor/histoire-1.webp',dy:.6,say:'Les cadeaux explosent !',col:['#F0E4CF','#D3BF9F'],soil:['#E3CDA6','#CDB187'],castles:[
  {balls:'nnnn',b:[[-1.5,0,.4,2,'p'],[-.5,0,.4,2,'p'],[.5,0,.4,2,'p'],[1.5,0,.4,2,'p'],[0,2,3.8,.4,'b'],[0,2.4,3.6,1.1,'t']]},
  {balls:'nnnn',b:[[-1.5,0,.4,1.6,'p'],[-.3,0,.4,1.6,'p'],[1.5,0,.4,1.6,'p'],[.6,0,.9,.9,'g'],[0,1.6,3.8,.35,'b'],[-1.2,1.95,.4,1.5,'p'],[0,1.95,.9,.9,'g'],[1.2,1.95,.4,1.5,'p'],[0,3.45,3,.35,'b'],[0,3.8,2.8,1,'t']]},
  {balls:'nnnn',as:[7,0]},
  {balls:'nnnnn',b:[[-1.7,0,.4,2,'p'],[-.6,0,.4,2,'p'],[.6,0,.4,2,'p'],[1.7,0,.4,2,'p'],[-1.15,2,1.7,.35,'b'],[1.15,2,1.7,.35,'b'],[-1.15,2.35,.9,.9,'g'],[1.15,2.35,.9,.9,'g'],[0,0,.7,.7,'p'],[-1.15,3.25,.9,.9,'p'],[1.15,3.25,.9,.9,'p'],[0,4.15,3.4,.35,'b'],[0,4.5,3.2,1.1,'t']]}]},
 {n0:'Les pyramides',bg:'art/decor/geo-3.webp',dy:.8,say:'Lance le géant !',col:['#F2D08A','#D6A956'],soil:['#EBC37A','#D1A357'],dots:17,castles:[
  {balls:'GnGnG',b:[[-1.35,0,.9,.9,'p'],[-.45,0,.9,.9,'p'],[.45,0,.9,.9,'p'],[1.35,0,.9,.9,'p'],[-.9,.9,.9,.9,'p'],[0,.9,.9,.9,'p'],[.9,.9,.9,.9,'p'],[-.45,1.8,.9,.9,'p'],[.45,1.8,.9,.9,'p'],[0,2.7,.9,.8,'t']]},
  {balls:'nGnG',as:[9,0]},
  {balls:'nGnGn',b:[[-1.5,0,.9,1.3,'p'],[1.5,0,.9,1.3,'p'],[0,0,.9,.9,'p'],[0,1.3,4,.35,'b'],[-1,1.65,.8,1,'p'],[1,1.65,.8,1,'p'],[0,2.65,3,.35,'b'],[0,3,.8,.8,'p'],[0,3.8,1.6,1,'t']]},
  {balls:'nGnGnG',b:[[-1.6,0,.8,.8,'p'],[-.8,0,.8,.8,'p'],[0,0,.8,.8,'g'],[.8,0,.8,.8,'p'],[1.6,0,.8,.8,'p'],[-1.2,.8,.8,.8,'p'],[-.4,.8,.8,.8,'p'],[.4,.8,.8,.8,'p'],[1.2,.8,.8,.8,'p'],[-.8,1.6,.8,.8,'p'],[0,1.6,.8,.8,'p'],[.8,1.6,.8,.8,'p'],[-.4,2.4,.8,.8,'p'],[.4,2.4,.8,.8,'p'],[0,3.2,1,.9,'t']]}]},
 {n0:'Le village',bg:'art/decor/lecture-2.webp',dy:.9,say:'Trois d’un coup !',col:['#F5DEB6','#DDB77E'],roof:['#E58A3C','#C26A25'],soil:['#9CCB62','#78AB45'],dots:16,castles:[
  {balls:'nTnTn',b:[[-1.5,0,.9,1.1,'p'],[0,0,.9,1.1,'p'],[1.5,0,.9,1.1,'p'],[-1.5,1.1,1.25,.9,'t'],[0,1.1,1.25,.9,'t'],[1.5,1.1,1.25,.9,'t']]},
  {balls:'TnTn',b:[[-1.6,0,.5,1.5,'p'],[-.5,0,.5,1.5,'p'],[-1.05,1.5,1.8,.35,'b'],[-1.05,1.85,1.7,1,'t'],[.9,0,.5,1.5,'p'],[1.8,0,.5,1.5,'p'],[1.35,1.5,1.6,.35,'b'],[1.35,1.85,.8,.8,'p'],[1.35,2.65,.8,.8,'p'],[1.35,3.45,1.3,.9,'t']]},
  {balls:'nTnTn',as:[7,0]},
  {balls:'TnTnT',b:[[-1.7,0,.7,.7,'p'],[-1.7,.7,.7,.7,'p'],[-1.7,1.4,1,.9,'t'],[-.55,0,.7,.9,'p'],[-.55,.9,.7,.9,'p'],[-.55,1.8,.7,.9,'p'],[-.55,2.7,1,.9,'t'],[.6,0,.7,.9,'p'],[.6,.9,.7,.9,'p'],[.6,1.8,.7,.9,'p'],[.6,2.7,1,.9,'t'],[1.7,0,.7,.7,'p'],[1.7,.7,.7,.7,'p'],[1.7,1.4,1,.9,'t']]}]},
 {n0:'Le château de glace',bg:'art/decor/geo-2.webp',dy:.9,ice:1,say:'Ça glisse !',col:['#CDEFFC','#93CFEA'],roof:['#7FA8F0','#5A80CF'],soil:['#EAF6FD','#BFDFF0'],dots:15,castles:[
  {balls:'nn',b:[[-1.2,0,1,.9,'p'],[0,0,1,.9,'p'],[1.2,0,1,.9,'p'],[-.6,.9,1,.9,'p'],[.6,.9,1,.9,'p'],[0,1.8,1,.9,'p'],[0,2.7,1.2,.9,'t']]},
  {balls:'nnn',b:[[-1.4,0,.8,1.5,'p'],[1.4,0,.8,1.5,'p'],[0,0,.9,.9,'p'],[0,1.5,3.8,.35,'p'],[-1.3,1.85,.8,.9,'p'],[0,1.85,.8,.9,'p'],[1.3,1.85,.8,.9,'p'],[0,2.75,3.6,.35,'p'],[0,3.1,2,1.1,'t']]},
  {balls:'nnn',as:[5,1]},
  {balls:'nGn',b:[[-1.7,0,.7,1.8,'p'],[-.6,0,.7,1.8,'p'],[.6,0,.7,1.8,'p'],[1.7,0,.7,1.8,'p'],[-1.15,1.8,1.9,.35,'p'],[1.15,1.8,1.9,.35,'p'],[-1.15,2.15,.9,.9,'p'],[0,2.15,.9,.9,'g'],[1.15,2.15,.9,.9,'p'],[0,3.05,3.6,.35,'p'],[-1.1,3.4,1.1,.9,'t'],[1.1,3.4,1.1,.9,'t'],[0,3.4,.9,1.2,'p'],[0,4.6,1.1,.8,'t']]}]},
 {n0:'Le bateau',bg:'art/decor/geo-0.webp',dy:.5,raft:1,say:'Il bouge !',col:['#D9A566','#B57F42'],roof:['#E5605E','#BF4349'],soil:['#F2D695','#D9B56A'],dots:15,castles:[
  {balls:'nnnnn',b:[[-1.2,0,.9,.9,'p'],[1.2,0,.9,.9,'p'],[0,0,.9,.9,'p'],[0,.9,3.4,.35,'b'],[-.6,1.25,.8,.8,'p'],[.6,1.25,.8,.8,'p'],[0,2.05,1.9,1.1,'t']]},
  {balls:'nnnn',b:[[-1.4,0,.5,1.5,'p'],[0,0,.5,1.5,'p'],[1.4,0,.5,1.5,'p'],[0,1.5,3.6,.35,'b'],[-1,1.85,.9,.9,'p'],[0,1.85,.9,.9,'g'],[1,1.85,.9,.9,'p'],[0,2.75,3,.35,'b'],[0,3.1,2.4,1.1,'t']]},
  {balls:'nnnn',as:[1,1]},
  {balls:'nnTn',b:[[-1.5,0,.8,.8,'p'],[1.5,0,.8,.8,'p'],[0,0,.8,.8,'g'],[0,.8,3.9,.35,'b'],[-1.3,1.15,.5,1.4,'p'],[0,1.15,.5,1.4,'p'],[1.3,1.15,.5,1.4,'p'],[0,2.55,3.4,.35,'b'],[-.8,2.9,.8,.8,'p'],[.8,2.9,.8,.8,'p'],[0,3.7,2.5,.35,'b'],[0,4.05,1.6,1,'t']]}]},
 {n0:'La grotte',bg:'art/decor/histoire-0.webp',dy:.9,dark:1,say:'Il fait noir !',col:['#B9AFA3','#8D8377'],roof:['#E39A4B','#BD7530'],soil:['#8A6B52','#6C503B'],dots:15,castles:[
  {balls:'nnnn',b:[[-1.2,0,.8,1.7,'p'],[1.2,0,.8,1.7,'p'],[0,1.7,3.5,.6,'p'],[0,2.3,.9,.9,'p'],[0,3.2,1.3,.9,'t']]},
  {balls:'nnnn',as:[1,1]},
  {balls:'nnnn',b:[[-1.5,0,.7,1.6,'p'],[0,0,.7,1.6,'p'],[1.5,0,.7,1.6,'p'],[0,1.6,4,.5,'p'],[-1,2.1,.7,1.2,'p'],[1,2.1,.7,1.2,'p'],[0,2.1,.9,.9,'g'],[0,3.3,2.9,.5,'p'],[0,3.8,1.4,1,'t']]},
  {balls:'nnGn',b:[[-1.6,0,.7,1.5,'p'],[-.5,0,.7,1.5,'p'],[.6,0,.9,.9,'g'],[1.6,0,.7,1.5,'p'],[0,1.5,4,.45,'p'],[-1.5,1.95,.8,.8,'p'],[0,1.95,.8,.8,'p'],[1.5,1.95,.8,.8,'p'],[0,2.75,3.9,.45,'p'],[-1.1,3.2,1,1,'p'],[1.1,3.2,1,1,'p'],[-1.1,4.2,1.2,.9,'t'],[1.1,4.2,1.2,.9,'t']]}]},
 {n0:'Le temps des dinosaures',bg:'art/decor/science-2.webp',dy:.9,wall:2.5,say:'Par-dessus !',col:['#C4B59C','#9C8C72'],roof:['#7DBB57','#5A9539'],soil:['#8DBB5A','#6C9A3F'],dots:16,castles:[
  {balls:'nnnn',b:[[-1.2,0,.45,1.5,'p'],[0,0,.45,1.5,'p'],[1.2,0,.45,1.5,'p'],[0,1.5,3.2,.35,'b'],[0,1.85,.9,.9,'g'],[-1.1,1.85,1,.9,'t'],[1.1,1.85,1,.9,'t']]},
  {balls:'nGnn',b:[[-1.4,0,.45,1.6,'p'],[0,0,.45,1.6,'p'],[1.4,0,.45,1.6,'p'],[0,1.6,3.6,.35,'b'],[-1.1,1.95,.45,1.3,'p'],[0,1.95,.9,.9,'g'],[1.1,1.95,.45,1.3,'p'],[0,3.25,3,.35,'b'],[0,3.6,1.8,1,'t']]},
  {balls:'nnGn',as:[5,2]},
  {balls:'nGnG',b:[[-1.6,0,.45,1.5,'p'],[-.5,0,.45,1.5,'p'],[.5,0,.45,1.5,'p'],[1.6,0,.45,1.5,'p'],[-1.05,1.5,1.9,.35,'b'],[1.05,1.5,1.9,.35,'b'],[-1.1,1.85,.45,1.3,'p'],[0,1.85,.9,.9,'g'],[1.1,1.85,.45,1.3,'p'],[0,3.15,3.4,.35,'b'],[-1.2,3.5,.9,.9,'g'],[0,3.5,1.1,.9,'t'],[1.2,3.5,.9,.9,'p']]}]},
 {n0:'La Lune',bg:'art/decor/science-1.webp',dy:.5,g:3.4,far:1.35,say:'Tout est léger !',col:['#DAD7E6','#ACA7C4'],roof:['#F08A5D','#CC6537'],soil:['#C9C6D8','#A29EB8'],dots:13,castles:[
  {balls:'nnn',b:[[-1.1,0,.6,1.6,'p'],[1.1,0,.6,1.6,'p'],[0,1.6,3.2,.4,'p'],[0,2,.9,.9,'g'],[-1,2,.7,1,'p'],[1,2,.7,1,'p'],[0,3,2.9,.4,'p'],[0,3.4,1.2,1.4,'t']]},
  {balls:'nnnn',b:[[-1.5,0,.9,.9,'p'],[-1.5,.9,.9,.9,'p'],[-1.5,1.8,.9,.9,'p'],[-1.5,2.7,1.1,1.3,'t'],[0,0,.9,.9,'g'],[0,.9,.9,.9,'p'],[0,1.8,1.1,1.3,'t'],[1.5,0,.9,.9,'p'],[1.5,.9,.9,.9,'p'],[1.5,1.8,.9,.9,'p'],[1.5,2.7,1.1,1.3,'t']]},
  {balls:'nnn',as:[7,1]},
  {balls:'nTnn',b:[[-1.6,0,.6,1.5,'p'],[0,0,.6,1.5,'p'],[1.6,0,.6,1.5,'p'],[0,1.5,4,.4,'p'],[-1.2,1.9,.9,.9,'g'],[0,1.9,.9,.9,'p'],[1.2,1.9,.9,.9,'g'],[0,2.8,3.6,.4,'p'],[-.9,3.2,.8,.9,'p'],[.9,3.2,.8,.9,'p'],[0,4.1,2.8,.4,'p'],[0,4.5,1.3,1.5,'t']]}]},
 {n0:'Le château du roi',bg:'art/decor/maths-3.webp',dy:.9,guard:1,say:'Évite le gardien !',col:['#F4EBDD','#D4C4AC'],roof:['#6C7FE8','#4A5BC0'],soil:['#8CCB6B','#69A84B'],dots:14,castles:[
  {balls:'nnnnnn',b:[[-1.3,0,.8,.9,'p'],[-1.3,.9,.8,.9,'p'],[1.3,0,.8,.9,'p'],[1.3,.9,.8,.9,'p'],[0,0,.9,1.2,'p'],[0,1.8,3.5,.35,'b'],[-1.1,2.15,1.1,1,'t'],[1.1,2.15,1.1,1,'t'],[0,2.15,.8,.9,'p']]},
  {balls:'nnTnn',b:[[-1.5,0,.5,1.6,'p'],[-.4,0,.5,1.6,'p'],[1.5,0,.5,1.6,'p'],[.6,0,.9,.9,'g'],[0,1.6,3.8,.35,'b'],[-1.3,1.95,.9,.9,'p'],[0,1.95,.9,.9,'p'],[1.3,1.95,.9,.9,'p'],[0,2.85,3.6,.35,'b'],[-1.2,3.2,1.1,1,'t'],[0,3.2,1,1.2,'p'],[1.2,3.2,1.1,1,'t'],[0,4.4,1.2,.9,'t']]},
  {balls:'nnTnn',as:[7,1]},
  {balls:'nGnnG',b:[[-1.7,0,.7,1.1,'p'],[-1.7,1.1,.7,1.1,'p'],[-1.7,2.2,.7,1.1,'p'],[-1.7,3.3,1,1,'t'],[1.7,0,.7,1.1,'p'],[1.7,1.1,.7,1.1,'p'],[1.7,2.2,.7,1.1,'p'],[1.7,3.3,1,1,'t'],[-.6,0,.5,1.7,'p'],[.6,0,.5,1.7,'p'],[0,1.7,2,.35,'b'],[0,2.05,.9,.9,'g'],[0,2.95,1.6,.35,'b'],[0,3.3,1.3,1.1,'t']]}]},
 {n0:'Le voyage dans le temps',trip:[4,7,5,8,9],say:'Le grand voyage !',castles:[
  {balls:'nGn',as:[4,3]},
  {balls:'nGnnn',b:[[-1.5,0,.45,1.6,'p'],[-.2,0,.45,1.6,'p'],[1.5,0,.45,1.6,'p'],[.7,0,.9,.9,'g'],[0,1.6,3.9,.35,'b'],[-1.1,1.95,.45,1.3,'p'],[0,1.95,.9,.9,'g'],[1.1,1.95,.45,1.3,'p'],[0,3.25,3,.35,'b'],[0,3.6,2.4,1.1,'t']]},
  {balls:'nnTn',b:[[-1.5,0,.5,1.4,'p'],[0,0,.5,1.4,'p'],[1.5,0,.5,1.4,'p'],[0,1.4,3.8,.35,'b'],[-1.2,1.75,.8,.8,'p'],[0,1.75,.8,.8,'p'],[1.2,1.75,.8,.8,'p'],[0,2.55,3.2,.35,'b'],[-.8,2.9,1.1,.9,'t'],[.8,2.9,1.1,.9,'t']]},
  {balls:'nnTn',b:[[-1.5,0,.8,.8,'p'],[-1.5,.8,.8,.8,'p'],[1.5,0,.8,.8,'p'],[1.5,.8,.8,.8,'p'],[0,0,.9,.9,'g'],[0,1.6,3.8,.4,'p'],[-1,2,.6,1.3,'p'],[1,2,.6,1.3,'p'],[0,3.3,2.8,.4,'p'],[0,3.7,1.3,1.4,'t']]},
  {balls:'nGnTn',b:[[-1.6,0,.6,1.7,'p'],[-.55,0,.6,1.7,'p'],[.55,0,.6,1.7,'p'],[1.6,0,.6,1.7,'p'],[-1.05,1.7,1.9,.35,'b'],[1.05,1.7,1.9,.35,'b'],[-1.1,2.05,.9,.9,'p'],[0,2.05,.9,.9,'g'],[1.1,2.05,.9,.9,'p'],[0,2.95,3.8,.35,'b'],[-1.4,3.3,1,1,'t'],[1.4,3.3,1,1,'t'],[0,3.3,.9,.9,'p'],[0,4.2,.9,.9,'p'],[0,5.1,1.3,1.1,'t']]}]}];
// « as »: the same building, from another place
CAT_P.forEach(P=>P.castles.forEach(c=>{if(c.as)c.b=CAT_P[c.as[0]].castles[c.as[1]].b}));
// its rule, said whole by Gribouille: the gesture, then the surprise of the level
const CAT_RULE=['Tire en arrière, puis lâche ! Fais tomber tout le château !','Tire en arrière, puis lâche ! Attention, les cadeaux explosent !','Tire en arrière, puis lâche ! Le géant casse tout !','Tire en arrière, puis lâche ! Parfois, trois monstres partent ensemble !','Tire en arrière, puis lâche ! Sur la glace, tout glisse !','Tire en arrière, puis lâche ! Vise bien, le bateau bouge !','Tire en arrière, puis lâche ! Il fait noir, regarde bien où est le château !','Tire en arrière, puis lâche ! Passe par-dessus le mur !','Tire en arrière, puis lâche ! Sur la Lune, tout est léger !','Tire en arrière, puis lâche ! Évite le gardien qui monte et qui descend !','Tire en arrière, puis lâche ! C’est le grand voyage dans le temps !'];
function catRules(){return CAT_RULE.map(tc)}
const CAT_SONS='fx/popper fx/woosh fx/xylo fx2/bloup fx2/bois-choc fx2/bois-chute fx2/bois-tic fx2/bois-toc fx2/gros-pop fx2/pouic fx2/ressort fx2/siffle-bas fx2/tintement fx2/tourbillon neuf/rugit neuf/youpi'.split(' ');
// its picture: the catapult monster of the bestiary
function catArt(){return '<img src="art/mon/histoire-22.webp" alt="" draggable="false">'}
// the page of the game: its poster, where the game plays by itself
function miniCatapulte(cat){const l=miniLv('chateaux'),P=CAT_P[l];
 miniAffiche('chateaux',{say:tc(CAT_RULE[l]),decor:(P.bg||CAT_P[P.trip[0]].bg).slice(4,-5),hero:'',but:tt('tout par terre'),pic:afPic('1f9f1'),start:()=>{msSounds(CAT_SONS);catPlay(cat)},live:()=>catPlay(cat,view().querySelector('.afhero'))})}
// on the poster: one castle of the level, and as many monsters as it takes
const catDemo=l=>{const P=CAT_P[l],Q=P.trip?CAT_P[P.trip[0]]:P;return{...Q,castles:[{...P.castles[0],balls:'nnnnn'}]}};
// host: the game plays by itself on the poster, without a sound, and starts again
function catPlay(cat,host){const demo=!!host,sfxAt=demo?()=>true:window.sfxAt,sfx=demo?()=>{}:window.sfx,note=demo?()=>{}:msNote,l=miniLv('chateaux'),TOP=demo?catDemo(l):CAT_P[l],INK=MS_INK,CATA=msPic('art/mon/histoire-22.webp'),GIFT=msLw('1f381'),GUARD=msPic('art/mon/histoire-29.webp'),WHO=[0,2,3,11,15,12].map(i=>msPic(`art/mon/histoire-${i}.webp`));let L=TOP.trip?CAT_P[TOP.trip[0]]:TOP,G=12;(TOP.trip||[l]).forEach(i=>CAT_P[i].bg&&msPic(CAT_P[i].bg));
 let mode='ready',W0=null,u=60,Ww=12,ox=0,pu=60,kv=6,gy=0,cx=0,k=0,bl=[],ball=[],ammo=[],pull=null,from=null,lean=0,whip=0,cool=0,quiet=0,total=0,score=0,thrown=0,puffs=[],slow=0,awake=0,seat={x:1,y:-2},intro=0,raft=null,guard=null,wall=null,lit=0,tried=0,age=0;const DK=document.createElement('canvas');const sum=TOP.castles.reduce((a,c)=>a+c.b.length,0);let before=0;
 const S=miniStage({cls:'cta',host,onQuit:()=>{hush();miniCatapulte(cat)},size:()=>fitIn(),step,draw,hud:msHud(0),
  down(p){if(mode!=='play'||!ammo.length||cool>0)return;from=p;pull={x:0,y:0}},move(p){if(!from)return;const x=(p.x-from.x)/pu,y=(p.y-from.y)/pu,d=Math.hypot(x,y),m=Math.min(d,2.1)/(d||1);const n={x:x*m,y:y*m};if(Math.floor(Math.hypot(n.x,n.y)*4)!==Math.floor(Math.hypot(pull.x,pull.y)*4))sfxAt('fx2/bois-tic',.15,0,.8+d*.2);pull=n},
  up(p,no){if(!from)return;const q=pull;from=pull=null;if(no||Math.hypot(q.x,q.y)<.35)return;shoot(q)}});
 function fitIn(){const{W,H}=S,c0=cx;Ww=W>H*1.15?17:W>H*.6?13.5:10.6;u=Math.min(W/Ww,H/11);ox=(W/u-Ww)/2;pu=demo?u:Math.max(u,64);kv=(5+Ww*.145)*Math.sqrt(G/12)*(L.far||1);gy=H-Math.max(H*.1,u*.95);cx=Ww-2.75;if(W0&&c0&&c0!==cx){W0.B.forEach(b=>{if(!b.floor){b.x+=cx-c0;if(b.sx!=null)b.sx+=cx-c0;W0.place(b)}})}hud()}
 const hud=()=>{S.q('.glbar i').style.width=Math.min(1,total/sum)*100+'%'};
 const X=x=>(x+ox)*u,Y=y=>gy+y*u,V=q=>({x:-q.x*kv,y:-q.y*kv});
 const box=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],tri=(w,h)=>[[-w/2,h/2],[0,-h/2],[w/2,h/2]];
 function build(){const C=TOP.castles[k];if(TOP.trip){L=CAT_P[TOP.trip[k]]}G=L.g||12;fitIn();W0=phWorld({legs:0,hold:0,fric:L.ice?.07:.75,g:G});raft=guard=wall=null;age=0;lit=2.6;awake=0;intro=1;
  W0.add({polys:[L.raft?box(7,4):box(60,4)],x:L.raft?-.2:0,y:2,fixed:1}).floor=1;
  if(L.raft){raft=W0.add({polys:[box(4.7,.5)],x:cx-.35,y:.02,fixed:1});Object.assign(raft,{kd:'b',w0:4.7,h0:.5,c:0})}
  if(L.wall){wall=W0.add({polys:[box(.9,L.wall)],x:cx-3.4,y:-L.wall/2,fixed:1});Object.assign(wall,{kd:'p',w0:.9,h0:L.wall,c:0})}
  if(L.guard){guard=W0.add({polys:[box(1.35,2)],x:cx-3.05,y:-1.1,fixed:1})}
  bl=C.b.map(([x,f,w,h,t])=>{const b=W0.add({polys:[t==='t'?tri(w,h):box(w,h)],x:cx+x+(raft?-.35:0),y:0,dens:t==='b'?.55:t==='g'?.5:.8});b.y=-f-h/2-b.oy-(raft?.23:0);W0.place(b);Object.assign(b,{kd:t,w0:w,h0:h,im0:b.im,ii0:b.ii,sx:b.x,sy:b.y,down:0,c:0});b.im=b.ii=0;return b});
  ball=[];ammo=[...C.balls].map(g=>({g:g==='G'?1:0,tr:g==='T'?1:0,im:WHO[(thrown+++k)%WHO.length]}));if(Ww<11)ammo.push({g:0,im:WHO[(thrown+++k)%WHO.length]});quiet=0;cool=.5}
 // the castle stands still until something touches it
 function wakeUp(){if(awake)return;awake=1;bl.forEach(b=>{b.im=b.im0;b.ii=b.ii0})}
 const gAt=t=>-2.6+Math.cos((age+t)*.95)*1.55;
 function shoot(q){const a=ammo.shift(),r=a.g?.62:a.tr?.3:.4,v=V(q);tried=1;(a.tr?[-.13,0,.13]:[0]).forEach((e,i)=>{const c=Math.cos(e),s=Math.sin(e),b=W0.add({polys:[[...Array(10)].map((_,i)=>[Math.cos(i*.6283)*r,Math.sin(i*.6283)*r])],x:seat.x+(a.tr?(i-1)*.2:0),y:seat.y-(a.tr?i*.62-.6:0),dens:a.g?4:a.tr?6:5.5});Object.assign(b,{vx:v.x*c-v.y*s,vy:v.x*s+v.y*c,w:3,r,pic:a.tr?WHO[(WHO.indexOf(a.im)+i)%WHO.length]:a.im,age:0,big:a.g});ball.push(b)});whip=1;cool=.9;quiet=0;sfxAt('fx/woosh',.5);sfxAt('fx2/ressort',.35);sfxAt(a.g?'neuf/rugit':'neuf/youpi',.35,0,a.g?1:a.tr?1.45:1.2);if(a.g||a.tr)S.pill(a.g?tt('Géant !'):tt('Trois d’un coup !'),X(seat.x)+(a.tr?u:0),Y(seat.y)-u,'#7C3AED',1)}
 const puff=(x,y,n,r)=>{for(let i=0;i<n;i++)puffs.push({x,y,vx:(Math.random()-.5)*u*3,vy:-Math.random()*u*2.4,r:r*(.5+Math.random()*.7),t:0})};
 // a gift goes off: everything near is thrown away
 function boom(b){if(b.gone)return;b.gone=1;fell(b);W0.del(b);bl.splice(bl.indexOf(b),1);S.ring(X(b.x),Y(b.y),u*1.8,'#FDE047');S.burst(X(b.x),Y(b.y),34,MS_PARTY,.8);puff(X(b.x),Y(b.y),8,u*.4);sfxAt('fx/popper',.6);sfxAt('fx2/gros-pop',.5);S.jolt(1);slow=.25;lit=Math.max(lit,1);S.pill(tt('BOUM !'),X(b.x),Y(b.y)-u*.6,'#C2410C',1.3);
  W0.B.slice().forEach(o=>{if(!o.im)return;const dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy);if(d>2.6||!d)return;const f=(1-d/2.6)*9;o.vx+=dx/d*f;o.vy+=dy/d*f-2.5;o.w+=(Math.random()-.5)*6;if(o.kd==='g'&&o!==b)S.later(()=>boom(o),160)})}
 function fell(b){if(b.down)return;b.down=1;total++;score+=10;note(Math.min(9,total-before-1),.45);hud()}
 function step(dt){const T=S.T;slow=Math.max(0,slow-dt);intro=Math.max(0,intro-dt*2);cool=Math.max(0,cool-dt);whip=Math.max(0,whip-dt*2.6);lean+=((pull?Math.hypot(pull.x,pull.y)/2.1:0)-lean)*Math.min(1,dt*14);puffs.forEach(p=>{p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt});puffs=puffs.filter(p=>p.t<.8);if(!W0)return;
  age+=dt;lit=demo?9:Math.max(0,lit-dt);if(demo)finger(dt);
  if(raft){const o=-.35+Math.sin(age*.9)*.55;raft.vx=(cx+o-raft.x)/Math.max(dt,.008);if(!awake)bl.forEach(b=>{b.x=b.sx+raft.x-cx+.35+raft.vx*dt;W0.place(b)})}
  if(guard){const o=gAt(0);guard.vy=(o-guard.y)/Math.max(dt,.008)}
  seat={x:1.5-.62-lean*.16,y:-2.02+lean*.3};
  if(!awake)ball.forEach(b=>{if(b.x+b.r>cx-2.6&&bl.some(o=>b.x1+.15>o.x0&&b.x0<o.x1&&b.y1+.15>o.y0&&b.y0<o.y1))wakeUp()});
  const ds=slow?.35:1;if(raft)raft.vx/=ds;if(guard)guard.vy/=ds;W0.step(dt*ds);
  if(raft)W0.B.slice().forEach(b=>{if(b.im&&b.y>1.1){if(!b.wet){b.wet=1;puff(X(b.x),gy+u*.3,6,u*.28);sfxAt('fx2/bloup',.35)}b.vx*=.9;b.vy=Math.min(b.vy,1.5)}});
  ball.slice().forEach(b=>{b.age+=dt;if(b.hit>1.5){if(!b.met){b.met=1;lit=Math.max(lit,.5);S.ring(X(b.x),Y(b.y),u*b.r*1.6);S.jolt(b.big?.9:.45);puff(X(b.x),Y(b.y),5,u*.25)}sfxAt('fx2/pouic',Math.min(.4,b.hit*.06),0,b.big?.7:1.1)}b.hit=0;if(b.age>(G<12?8:4.5)||b.y>2.2||b.x<-2||b.x>Ww+ox+1||b.age>1.5&&Math.hypot(b.vx,b.vy)<.4){W0.del(b);ball.splice(ball.indexOf(b),1);if(b.x>0&&b.x<Ww+ox)puff(X(b.x),Y(b.y),6,u*.3)}});
  bl.slice().forEach(b=>{if(b.hit){const q=b.hit;b.hit=0;if(q>1.6){sfxAt(q>4?'fx2/bois-choc':'fx2/bois-toc',Math.min(.4,q*.06),0,(b.kd==='b'?1.2:.85)+Math.random()*.3);if(q>3)puff(X(b.x),Y(b.y1),2,u*.16)}if(b.kd==='g'&&q>2.2)return boom(b)}
   if(!b.down&&awake&&(Math.abs(b.x-b.sx-(raft?raft.x-cx+.35:0))>.6||b.y-b.sy>.4||Math.abs(b.a)>.7||b.x0>Ww+ox))fell(b);if(b.down){b.c+=dt;if(b.c>1.5){W0.del(b);bl.splice(bl.indexOf(b),1);puff(X(b.x),Y(b.y),4,u*.25)}}});
  if(mode!=='play')return;const C=TOP.castles[k],d=total-before;if(d/C.b.length>=.75)return cleared();
  const calm=!ball.length&&bl.every(b=>!b.down&&Math.hypot(b.vx,b.vy)<.3);quiet=calm?quiet+dt:0;if(!ammo.length&&quiet>1)fail()}
 function cleared(){if(demo)return win();mode='next';wakeUp();S.shout(k<TOP.castles.length-1?pick([tt('Tout est tombé !'),tt('Quelle chute !'),tt('Patatras !')]):tt('Patatras !'),1300);sfxAt('fx2/bois-chute',.6);bl.slice().forEach((b,i)=>S.later(()=>{if(!bl.includes(b))return;fell(b);S.burst(X(b.x),Y(b.y),8,MS_PARTY,.35);W0.del(b);bl.splice(bl.indexOf(b),1)},250+i*130));score+=ammo.length*30;
  S.later(()=>{before+=TOP.castles[k].b.length;total=before;hud();k++;if(k>=TOP.castles.length)win();else{build();sfxAt('fx2/tourbillon',.35);mode='play'}},1700)}
 // the finger of the poster: finds a way to a block that still stands, over or under what is in front, pulls and lets go
 let auto=0,plan=null;function finger(dt){if(mode!=='play')return;if(!ammo.length){ammo.push({g:0,im:pick(WHO)})}if(cool>0||ball.length>1)return;if(!plan){const Q=bl.filter(b=>!b.down);if(!Q.length)return;
   for(let z=0;z<40&&!plan;z++){const b=pick(Q),t=(.7+Math.random()*(z<12?.3:1.2))*Math.sqrt(12/G),dx=b.x-seat.x,dy=b.y-seat.y,v={x:dx/t,y:(dy-G/2*t*t)/t};if(Math.hypot(v.x,v.y)>2.1*kv)continue;if([wall,guard].some(o=>{if(!o)return;for(let x=o.x0-.4;x<o.x1+.4;x+=.2){const s=(x-seat.x)/v.x,y=seat.y+v.y*s+G/2*s*s,m=o===guard?gAt(s+1.3)-(o.y0+o.y1)/2:0;if(y>o.y0+m-.5&&y<o.y1+m+.5)return 1}}))continue;plan={x:-v.x/kv,y:-v.y/kv}}auto=0;if(!plan)return}
  auto+=dt;const k=Math.min(1,Math.max(0,auto-.35)/.9),e=k*k*(3-2*k);pull={x:plan.x*e,y:plan.y*e};if(auto>1.5){const q=plan;plan=pull=null;shoot(q)}}
 const line=()=>pl(total,tt('{n} bloc tombé',{n:total}),tt('{n} blocs tombés',{n:total})),again=()=>{S.stop();if(host.isConnected)catPlay(cat,host)};
 function fail(){if(demo)return again();mode='end';S.shout(tt('Il tient encore debout !'),1900);sfxAt('fx2/siffle-bas',.6);S.later(()=>{S.stop();miniEnd('chateaux',score,()=>catPlay(cat),line(),false)},2100)}
 function win(){mode='party';if(demo){S.burst(S.W*.6,S.H*.4,40,MS_PARTY,.6);S.later(again,2200);return}S.shout(tt('Gagné !'),2200);sfx('open');for(let i=0;i<9;i++)S.later(()=>{S.burst(S.W*Math.random(),S.H*(.1+.5*Math.random()),26,MS_PARTY,.9);sfxAt('fx/popper',.3,0,.8+Math.random()*.5)},i*250);S.later(()=>{S.stop();miniEnd('chateaux',score,()=>catPlay(cat),line(),true)},3000)}
 // a block: outline, flat fill, darker side, light corner; its joints or its grain
 function block(c,b){const w=b.w0*u,h=b.h0*u,lw=Math.max(2.5,u*.055);c.save();c.translate(X(b.x),Y(b.y)-intro*intro*u*3);c.rotate(b.a);c.translate(b.ox*u,b.oy*u);if(b.c>1.1)c.globalAlpha=Math.max(0,1-(b.c-1.1)/.4);
  if(b.kd==='g'){msPut(c,GIFT,0,0,h*1.16,0,Math.sin(S.T*6+b.sx)*.025,0);c.restore();return}
  const P=()=>{c.beginPath();if(b.kd==='t'){c.moveTo(-w/2,h/2);c.lineTo(0,-h/2);c.lineTo(w/2,h/2);c.closePath()}else msBox(c,-w/2,-h/2,w,h,Math.min(w,h)*.14)},[f,d]=b.kd==='b'?['#C98A4B','#A56B35']:b===wall?['#8D7F8F','#6E6173']:b.kd==='t'?L.roof||['#E5605E','#BF4349']:L.col;c.lineJoin='round';P();c.fillStyle=f;c.fill();c.save();P();c.clip();c.fillStyle=d;if(b.kd==='t'){c.beginPath();c.moveTo(0,-h/2);c.lineTo(w/2,h/2);c.lineTo(w*.12,h/2);c.closePath();c.fill()}else{c.fillRect(w/2-Math.min(w,h)*.18,-h/2,w,h);c.fillRect(-w/2,h/2-Math.min(w,h)*.18,w,h)}
  c.fillStyle='rgba(255,255,255,.55)';if(b.kd!=='t'){msBox(c,-w/2+u*.1,-h/2+u*.1,Math.min(w*.4,u*.34),u*.07,u*.03);c.fill()}
  c.strokeStyle=d;c.lineWidth=lw*.7;c.lineCap='round';c.beginPath();if(b.kd==='b'){c.moveTo(-w*.3,0);c.lineTo(w*.05,0);c.moveTo(w*.16,h*.1);c.lineTo(w*.34,h*.1)}else if(b.kd==='p'&&h>w*1.6){[-.14,.06].forEach(q=>{c.moveTo(w*q,-h*.38);c.lineTo(w*q,h*.38)})}else if(b.kd==='p'){c.moveTo(-w*.28,h*.06);c.lineTo(-w*.05,h*.06);c.lineTo(-w*.05,h*.24)}c.stroke();c.restore();P();c.strokeStyle=INK;c.lineWidth=lw;c.stroke();c.restore()}
 function draw(c){const{W,H,T}=S;if(demo)c.clearRect(-20,-20,W+40,H+40);else{msCover(c,msPic(L.bg),W,H,L.dy);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-20,-20,W+40,H+40)}if(!W0)return;
  // the ground, or the shore of the sea
  const F=L.soil||['#D9B77C','#BF9A5E'],gx=raft?X(3.3)+20:W+40;c.fillStyle=F[0];c.fillRect(-20,gy,gx,H-gy+20);c.fillStyle=F[1];c.fillRect(-20,gy+u*.28,gx,H);c.strokeStyle=INK;c.lineWidth=Math.max(3,u*.05);c.beginPath();c.moveTo(-20,gy);c.lineTo(gx-20,gy);if(raft)c.lineTo(gx-20,H+20);c.stroke();
  if(wall)block(c,wall);
  if(raft)block(c,raft);
  bl.forEach(b=>block(c,b));
  if(guard){msPut(c,GUARD,X(guard.x),Y(guard.y),u*2.5,0,0,0)}
  // the sea passes in front of what sinks
  if(raft){const y=gy+u*.3,x0=X(3.3);c.beginPath();c.moveTo(x0,H+20);for(let x=x0;x<=W+30;x+=12)c.lineTo(x,y+Math.sin(x/u*2.2+T*2)*u*.07);c.lineTo(W+30,H+20);c.closePath();c.fillStyle='rgba(56,178,214,.86)';c.fill();c.strokeStyle='#fff';c.lineWidth=Math.max(3,u*.06);c.beginPath();for(let x=x0+6;x<=W+30;x+=12){const q=y+Math.sin(x/u*2.2+T*2)*u*.07;x===x0+6?c.moveTo(x,q):c.lineTo(x,q)}c.stroke()}
  // the next ones wait in line behind, on the ground
  ammo.slice(1).forEach((a,i)=>msPut(c,a.im,X(.5+i*.72),H-u*.06,u*(a.g?.95:.68),0,Math.sin(T*6+i)*.03));
  // the catapult leans back, then whips
  const rot=-lean*.22+Math.sin(whip*3.14)*.3*whip;c.save();c.translate(X(1.5),gy+u*.08);c.rotate(rot);msPut(c,CATA,0,0,u*2.3);c.restore();
  if(pull&&ammo.length){const v=V(pull),p=Math.hypot(pull.x,pull.y)/2.1;if(p>.15)for(let i=1;i<(L.dots||20);i++){const t=i*.07*Math.sqrt(12/G),x=seat.x+v.x*t,y=seat.y+v.y*t+G/2*t*t;if(y>-.1||x>cx-1)break;c.globalAlpha=1-i/(L.dots||20)*.8;c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.arc(X(x),Y(y),u*(.13-i*.004),0,7);c.fill();c.stroke()}c.globalAlpha=1}
  if(ammo.length&&cool<.5&&mode!=='party'){const a=ammo[0],z=1-cool*1.2,s=pull?Math.hypot(pull.x,pull.y)*.06:0;msPut(c,a.im,X(seat.x),Y(seat.y)+(pull?Math.sin(T*40)*s*u*.2:Math.sin(T*4)*u*.03),u*(a.g?1.5:.98)*z,rot,s,0)}
  ball.forEach(b=>{if(!b.met)for(let i=1;i<5;i++){c.globalAlpha=.35-i*.07;c.fillStyle='#fff';c.beginPath();c.arc(X(b.x-b.vx*i*.022),Y(b.y-b.vy*i*.022),u*b.r*(1-i*.13),0,7);c.fill()}c.globalAlpha=1;msPut(c,b.pic,X(b.x),Y(b.y),u*b.r*2.5,b.a,0,0)});
  puffs.forEach(p=>{const q=p.t/.8;c.globalAlpha=(1-q)*.8;c.fillStyle='#fff';c.beginPath();c.arc(p.x,p.y,p.r*(.6+q),0,7);c.fill()});c.globalAlpha=1;
  if(demo&&mode==='play'&&plan)msHand(c,X(seat.x+1.5)+pu*.3+pull.x*pu,Y(seat.y+.3)+pull.y*pu,Math.max(44,u*.9),auto>.3);
  // in the cave, only what burns or flies gives light
  if(L.dark){const q=Math.min(1,lit/.6),a=.86*(1-q*.94);if(a>.02){const z=.5,w=DK.width=Math.ceil(W*z),h=DK.height=Math.ceil(H*z),d=DK.getContext('2d');d.fillStyle='#120B2E';d.fillRect(0,0,w,h);d.globalCompositeOperation='destination-out';const hole=(x,y,R)=>{const g=d.createRadialGradient(x*z,y*z,0,x*z,y*z,R*z);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.55,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=g;d.fillRect(0,0,w,h)};hole(X(1.5),Y(-1),u*(3+Math.sin(T*7)*.08));ball.forEach(b=>hole(X(b.x),Y(b.y),u*2.1));c.globalAlpha=a;c.drawImage(DK,0,0,W,H);c.globalAlpha=1}}
  if(!demo&&mode==='play'&&!from&&!ball.length&&k===0&&!tried&&!l){const q=(T%2)/2,z=Math.min(1,q*1.6),e=z*z*(3-2*z),hx=X(seat.x+1.5)+pu*.3,hy=Y(seat.y+.3);c.strokeStyle='#fff';c.lineWidth=7;c.lineCap='round';c.setLineDash([3,14]);c.beginPath();c.moveTo(hx,hy);c.lineTo(hx-pu*1.15*e,hy+pu*.75*e);c.stroke();c.setLineDash([]);msHand(c,hx-pu*1.15*e,hy+pu*.75*e,Math.max(44,u*.8),q<.7)}}
 S.start();build();S.shout(tc(TOP.say),1700);sfxAt('fx2/tintement',.4);S.later(()=>{mode='play'},400);window[demo?'_miniDemo':'_cat']={S,state:()=>({mode,k,total,ammo:ammo.length}),get mode(){return mode},get ammo(){return ammo.length},get cool(){return cool},get k(){return k},get total(){return total},get bl(){return bl},get seat(){return seat},cx:()=>cx,walls:()=>[wall,guard].filter(Boolean),gAt:t=>guard?gAt(t):null,dark:()=>L.dark,G:()=>G,ox:()=>ox,kv:()=>kv,pu:()=>pu,u:()=>u,shoot,g:12}}
