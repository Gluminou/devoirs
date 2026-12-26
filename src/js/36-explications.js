/* ---------- PAR-33: explanations at the right moment, no guided visit ---------- */
/* Glums (backlog PAR-33, FTUE redesign of 22/12, for new customers; replaces the visit of home of PAR-11): Gribouille
   says one sentence the first time each thing is used, instead of showing everything at once after the first fight.
   - home, after the first adventure (PAR-35): how the activities work, lighting them; on a later visit, once she has a
     treasure, the yellow arrow to her treasures;
   - the first visit of each collection (her character, wardrobe, familiars, bestiary, themes, album, diplomas,
     mini-games): the sentence of that place, the same as in the old visit (already recorded);
   - the first time a monster of hers is asleep, on its subject's page: how to wake it.
   Once each (devoirs.guide, with the novelties of guideNovelty), only on a profile made by the first launch.
   Function declarations only: the home page draws before this file runs. */
function tipOn(){const f=store.get(FTUE_KEY,null);return !!(f&&f.place)}
function tipShow(k,text,target,pose){if(!tipOn()||battle||$('ftip')||document.querySelector('.reveal,#fsend,#eggpick'))return false;
 const seen=store.get('devoirs.guide',null)||[];if(seen.includes(k))return false;store.set('devoirs.guide',[...seen,k]);guideTip(text,target,pose||'point');return true}
function tipSay(k){const t=G_TOUR.find(x=>x[0]===k);return t?t[1]:''}
function tipSleep(){return tt("Ce monstre s'est endormi ! Fais les exercices de la liste pour le réveiller, puis combats-le encore.")}
// home: called by homeTourMaybe once nothing else is on screen
function homeTips(){if(!tipOn())return;store.set('devoirs.ftuehome',null);
 if(tipShow('home:acts',tipSay('acts'),'.hpage .tiles.acts','cheer'))return;
 // JEU-103: the challenges arrive on the return to home after that, and Gribouille says what they are
 const df=document.querySelector('.hpage .defi');if(df&&df.offsetParent&&tipShow('defis',misSay(),'.hpage .defi','point'))return;
 const has=(typeof myPets==='function'&&myPets().length)||Object.keys(CATS).some(c=>wins(c)>0);
 if(has&&document.querySelector('.hgo.r')&&document.querySelector('.hgo.r').offsetParent)tipShow('home:swipe',tipSay('swipe'),'.hgo.r','point')}
// the other screens: their first visit
function tipsRoute(){if(!tipOn())return;const h=location.hash.split('/')[0],k=h==='#perso'||h==='#garderobe'||h==='#familiers'||h==='#bestiaire'||h==='#themes'||h==='#album'||h==='#diplomes'||h==='#minijeux'||h==='#effets'?h:'';
 if(k&&location.hash===k){setTimeout(()=>{if(location.hash===k)tipShow('v:'+k,tipSay(k))},700);return}
 const c=h.slice(1);if(c&&CATS[c]&&location.hash===h)setTimeout(()=>{if(location.hash!==h)return;let z=false;try{z=catLangs(c).some(l=>!!cdOf(c,l))}catch(e){}if(z)tipShow('sieste',tipSleep(),'.cdlist','think')},700)}
window.addEventListener('hashchange',tipsRoute);
window.addEventListener('hashchange',misGateLeft);
