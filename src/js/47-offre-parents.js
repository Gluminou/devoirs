/* ---------- BIZ-17: the free version, on the parents' side ---------- */
/* Behind the parental gate only (PARENT_PAGES): a line on top of « Semaine » and the page « Tout le CP ». Mock-up and price
   validated by Glums on 27/12. The page says what is bought, for whom, what is not, and the total price. No store is
   connected yet: the purchase will plug into window.mmAchat.acheter(classe) (a promise), then mmCompte.achats() reads the
   classes bought again. Function declarations only. */
// one payment per class, in euros; a class without a price is not for sale
function offrePrix(){return {CP:19.99}[gradeNow()]||0}
function offreCard(){if(!freeOn()||!offrePrix())return '';const n=Math.min(freeMax(),freeWon().length);
 return `<section class="epc vgbuy"><span class="lk">${lockSVG(false)}</span><span><b>${tt('Version gratuite')}</b><small>${tt('{n} monstres battus sur {all}',{n,all:freeMax()})}</small></span><button class="btn main" data-go="#offre">${tt('Voir tout le {classe}',{classe:CLASS_NAME(gradeNow())})}</button></section>`}
// what the class holds, whatever subjects the parents have unticked: its monsters in the app's language
function offreHolds(){const l=subjectsAvail().filter(c=>!catSoon(c)&&CATS[c]).map(c=>({c,n:classSize(c,langCat(c)?UI_VOICE:'')})).filter(x=>x.n>0);
 return {m:l.length,n:l.reduce((a,x)=>a+x.n,0),cats:l.map(x=>x.c)}}
function offreNext(){return {CP:'CE1',CE1:'CE2',CE2:'CM1',CM1:'CM2'}[gradeNow()]}
function offreScreen(){if(!freeOn()||!offrePrix()){location.replace('#espace');return}
 const cl=CLASS_NAME(gradeNow()),H=offreHolds(),nm=childName(),lang=c=>langCat(c)?UI_VOICE:undefined,row=(i,t)=>`<div><span class="ic">${plainIc(i)}</span><span>${t}</span></div>`,
  prix=new Intl.NumberFormat(UI_LOC,{style:'currency',currency:'EUR'}).format(offrePrix());
 header(tt('Tout le {classe}',{classe:cl}),'#espace');track('offre_vue',{});
 view().innerHTML=`<div class="ep adult vgoffre"><section class="epc"><div class="vgtop">${H.cats.slice(0,5).map((c,i)=>`<span>${monsterSVG(2+i,c,lang(c))}</span>`).join('')}</div></section>
  <section class="epc"><div class="epl vgl">
   ${row('🗡️',H.m===5?tt('<b>Les {n} monstres du {classe}</b>, dans cinq matières',{n:H.n,classe:cl}):tt('<b>Les {n} monstres du {classe}</b>, dans {m} matières',{n:H.n,classe:cl,m:H.m}))}
   ${row('📖',tt("La Lecture et l'Orthographe <b>en anglais et en chinois</b> sont comprises"))}
   ${row('👨‍👩‍👧',tt("<b>Pour toute la famille</b>, jusqu'à quatre enfants"))}
   ${row('🏅',nm?tt('<b>{name} garde</b> tous ses cadeaux',{name:esc(nm)}):tt("<b>L'enfant garde</b> tous ses cadeaux"))}
   ${row('📚',tt('Le {classe} et les classes suivantes ne sont pas compris',{classe:CLASS_NAME(offreNext())}))}</div></section>
  <section class="epc vgprix"><span><span class="p">${prix}</span><small>${tt('Un seul paiement, sans abonnement')}</small></span><button class="btn main big" id="ofbuy">${tt('Acheter le {classe}',{classe:cl})}</button></section>
  <p class="vgmsg" id="ofmsg" role="status"></p>
  <div class="vgliens"><button class="eplink" id="offree">${tt('Continuer gratuitement')}</button>${window.mmCompte&&mmCompte.achats?`<button class="eplink" id="ofget">${tt('Retrouver mes achats')}</button>`:''}</div></div>`;
 icoify(view());const say=t=>{const e=$('ofmsg');if(e)e.textContent=t},get=()=>mmCompte.achats().then(()=>{if(freeBought())go('#espace');else say(tt('Aucun achat pour l’instant.'))}),
  wait=(b,f)=>{b.disabled=true;say('');return Promise.resolve().then(f).catch(()=>say(tt('Pas de réseau. Vérifiez la connexion.'))).then(()=>{b.disabled=false})};
 $('offree').onclick=()=>go('#espace');if($('ofget'))$('ofget').onclick=e=>wait(e.currentTarget,get);
 $('ofbuy').onclick=e=>{track('offre_achat',{});if(!window.mmAchat)return say(tt("L'achat n'est pas encore ouvert."));wait(e.currentTarget,()=>mmAchat.acheter(gradeNow()).then(get))}}
