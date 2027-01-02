/* ---------- 5. geography ---------- */
/* Levels come from content.json (geo.levels): each one a kind of question and the places it uses, from the
   biggest and best known to the smaller ones. Every question is spoken, and every answer can be heard
   (🔊), so she does not need to read. The map and flags come from geo.js and flags/ (tools/build-geo.mjs). */
// 4.59 (Glums: « apporte plus de précisions » after a wrong answer): one short fact per place, shown under the right
// answer (💡) and read with it. No digits: the voice reads them in English.
const GFACT={
 af:tt("L'Afrique est au sud de l'Europe, de l'autre côté de la mer Méditerranée."),am:tt("L'Amérique va du nord au sud de la Terre, entre l'océan Atlantique et l'océan Pacifique."),
 an:tt("L'Antarctique est tout en bas de la Terre, autour du pôle Sud. Il est couvert de glace."),as:tt("L'Asie est le plus grand continent. Elle est à l'est de l'Europe."),
 eu:tt("L'Europe est au nord de l'Afrique et à l'ouest de l'Asie. La France est en Europe."),oc:tt("L'Océanie est au milieu de l'océan Pacifique, avec l'Australie et beaucoup d'îles."),
 pac:tt("L'océan Pacifique est le plus grand océan. Il est entre l'Asie et l'Amérique."),atl:tt("L'océan Atlantique est entre l'Europe, l'Afrique et l'Amérique."),
 ind:tt("L'océan Indien est au sud de l'Asie, entre l'Afrique et l'Australie."),
 paris:tt("Paris est la capitale de la France, en Europe."),newyork:tt("New York est une très grande ville des États-Unis, en Amérique, au bord de l'océan Atlantique."),
 tokyo:tt("Tokyo est la capitale du Japon, en Asie. C'est une ville immense."),lecaire:tt("Le Caire est la capitale de l'Égypte, en Afrique, au bord du Nil."),
 saopaulo:tt("São Paulo est la plus grande ville du Brésil, en Amérique du Sud."),sydney:tt("Sydney est une grande ville d'Australie, en Océanie, au bord de l'océan Pacifique."),
 mexico:tt("Mexico est la capitale du Mexique, en Amérique."),hongkong:tt("Hong Kong est une grande ville de Chine, en Asie, au bord de la mer."),
 lagos:tt("Lagos est une très grande ville du Nigeria, en Afrique, au bord de l'océan Atlantique."),
 fparis:tt("Paris est la capitale et la plus grande ville de France. La Seine la traverse."),lyon:tt("Lyon est à l'est de la France, là où le Rhône et la Saône se rejoignent."),
 marseille:tt("Marseille est au sud de la France, au bord de la mer Méditerranée."),lille:tt("Lille est tout au nord de la France, près de la Belgique."),
 toulouse:tt("Toulouse est au sud-ouest de la France. La Garonne la traverse."),
 nil:tt("Le Nil coule en Afrique jusqu'à la mer Méditerranée. C'est l'un des plus longs fleuves du monde."),
 amazone:tt("L'Amazone coule en Amérique du Sud, dans une immense forêt. C'est le fleuve qui a le plus d'eau."),
 mississippi:tt("Le Mississippi coule en Amérique du Nord, aux États-Unis, du nord vers le sud."),yangtse:tt("Le Yangtsé coule en Chine. C'est le plus long fleuve d'Asie."),
 seine:tt("La Seine traverse Paris et se jette dans la Manche, au nord."),loire:tt("La Loire est le plus long fleuve de France. Elle se jette dans l'océan Atlantique."),
 rhone:tt("Le Rhône descend des Alpes, traverse Lyon et se jette dans la mer Méditerranée."),garonne:tt("La Garonne descend des Pyrénées et traverse Toulouse puis Bordeaux."),
 rhin:tt("Le Rhin coule à l'est de la France : il sépare la France et l'Allemagne."),
 himalaya:tt("L'Himalaya est en Asie. Les plus hautes montagnes du monde y sont, comme l'Everest."),alpes:tt("Les Alpes sont en Europe : en France, en Suisse et en Italie."),
 andes:tt("Les Andes sont en Amérique du Sud, tout le long de l'océan Pacifique."),rocheuses:tt("Les Rocheuses sont à l'ouest de l'Amérique du Nord."),
 atlas:tt("L'Atlas est au nord de l'Afrique, au Maroc et en Algérie."),
 falpes:tt("Les Alpes sont à l'est de la France. Le mont Blanc, la plus haute montagne de France, y est."),pyrenees:tt("Les Pyrénées sont au sud de la France : elles séparent la France et l'Espagne."),
 mcentral:tt("Le Massif central est au centre de la France. On y trouve d'anciens volcans."),vosges:tt("Les Vosges sont au nord-est de la France, près de l'Allemagne."),
 jura:tt("Le Jura est à l'est de la France, près de la Suisse."),corse:tt("La Corse est une île de la mer Méditerranée, pleine de montagnes."),
 sahara:tt("Le Sahara est au nord de l'Afrique. C'est le plus grand désert chaud du monde."),arabie:tt("Le désert d'Arabie est en Asie, juste à côté de l'Afrique."),
 gobi:tt("Le désert de Gobi est en Asie, en Chine et en Mongolie. L'hiver, il y fait très froid."),antarc:tt("L'Antarctique est un désert froid : il y tombe très peu de neige, et tout est gelé."),
 chaude:tt("La zone chaude est au milieu de la Terre, autour de l'équateur : il y fait chaud toute l'année."),
 temperee:tt("La zone tempérée est entre la zone chaude et la zone froide : il y a quatre saisons. La France est dedans."),
 froide:tt("Les zones froides sont près des pôles, tout en haut et tout en bas de la Terre."),
 // LOC-07: the United Kingdom (CE2 in English) and China (CE2 in Mandarin)
 eng:tt("L'Angleterre est le plus grand des quatre pays du Royaume-Uni. Sa capitale est Londres."),sct:tt("L'Écosse est au nord de la Grande-Bretagne, avec beaucoup de montagnes. Sa capitale est Édimbourg."),
 wls:tt("Le pays de Galles est à l'ouest de l'Angleterre. Sa capitale est Cardiff."),nir:tt("L'Irlande du Nord est sur l'île d'Irlande, de l'autre côté de la mer d'Irlande. Sa capitale est Belfast."),
 london:tt("Londres est la capitale de l'Angleterre et du Royaume-Uni. La Tamise la traverse."),edinburgh:tt("Édimbourg est la capitale de l'Écosse, avec un grand château sur un rocher."),
 cardiff:tt("Cardiff est la capitale du pays de Galles, au bord de la mer."),belfast:tt("Belfast est la capitale de l'Irlande du Nord, au bord de la mer."),
 manchester:tt("Manchester est une grande ville du nord de l'Angleterre."),birmingham:tt("Birmingham est une très grande ville au milieu de l'Angleterre."),
 glasgow:tt("Glasgow est la plus grande ville d'Écosse."),thames:tt("La Tamise traverse Londres et se jette dans la mer du Nord."),
 severn:tt("La Severn est le plus long fleuve du Royaume-Uni. Elle part des montagnes du pays de Galles."),trent:tt("La Trent coule au milieu de l'Angleterre, vers la mer du Nord."),
 highlands:tt("Les Highlands sont les montagnes de l'Écosse. Le Ben Nevis, le plus haut sommet du Royaume-Uni, y est."),
 pennines:tt("Les Pennines sont des collines et des montagnes du nord de l'Angleterre, du nord au sud comme une colonne vertébrale."),
 galles:tt("Le pays de Galles a beaucoup de montagnes. La plus haute est le Snowdon."),mernord:tt("La mer du Nord est à l'est de la Grande-Bretagne."),
 merirl:tt("La mer d'Irlande est entre la Grande-Bretagne et l'Irlande."),manche:tt("La Manche sépare l'Angleterre et la France. Un tunnel passe dessous."),
 atluk:tt("L'océan Atlantique est à l'ouest du Royaume-Uni. Ses vents apportent beaucoup de pluie."),
 pekin:tt("Pékin est la capitale de la Chine."),shanghai:tt("Shanghai est la plus grande ville de Chine, au bord de la mer, là où arrive le Yangtsé."),
 chongqing:tt("Chongqing est une immense ville au milieu de la Chine, au bord du Yangtsé."),xian:tt("Xi'an est une très ancienne capitale de la Chine. On y a trouvé une armée de soldats en terre cuite."),
 huanghe:tt("Le fleuve Jaune est le deuxième plus long fleuve de Chine. On l'appelle le « fleuve mère » des Chinois."),
 zhujiang:tt("La rivière des Perles coule dans le sud de la Chine et arrive à la mer près de Canton et de Hong Kong."),
 tianshan:tt("Le Tian Shan, les « montagnes célestes », est au nord-ouest de la Chine."),kunlun:tt("Le Kunlun est une longue chaîne de montagnes à l'ouest de la Chine, au bord d'un très haut plateau."),
 qinling:tt("Les monts Qinling séparent le nord et le sud de la Chine : au nord il fait plus froid et plus sec."),
 bohai:tt("La mer de Bohai est une petite mer tout près de Pékin."),merjaune:tt("La mer Jaune est entre la Chine et la Corée. Les fleuves y apportent de la terre jaune."),
 merest:tt("La mer de Chine orientale est à l'est de la Chine, devant Shanghai."),mersud:tt("La mer de Chine méridionale est au sud de la Chine, devant Hong Kong.")};
// CON-36 (England, key stage 1): seven continents, North and South America apart, and five oceans with the two polar ones.
// French and Mandarin keep the six continents and the three oceans of their own programme.
Object.assign(GFACT,{amn:tt("L'Amérique du Nord va du Canada, tout au nord, jusqu'à l'Amérique centrale."),ams:tt("L'Amérique du Sud est au sud. L'Amazone y coule dans une immense forêt."),
 arc:tt("L'océan Arctique est tout en haut de la Terre, autour du pôle Nord. Il est souvent couvert de glace."),aus:tt("L'océan Austral est tout en bas de la Terre, autour de l'Antarctique.")});
const GEO7=UIL==='en',AM_SUD=['ar','bo','br','cl','co','ec','fk','gf','gy','pe','py','sr','uy','ve'],contReg=r=>GEO7&&r.c==='am'?AM_SUD.includes(r.id)?'ams':'amn':r.c;
const oceansOf=()=>[...((window.GEO||{}).oceans||[]),...(GEO7&&GEO.oceans5||[])];
const GKIND={year2:[tt('Paysages, climat et lieux'),'🏞️'],ecole:[tt('Autour de l\'école'),'🏫'],monde:[tt('La Terre'),'🌍'],villes:[tt('Les grandes villes du monde'),'🏙️'],climats:[tt('Les zones de climat'),'🌡️'],deserts:[tt('Les déserts'),'🏜️'],fleuves:[tt('Les grands fleuves'),'🏞️'],montagnes:[tt('Les grandes montagnes'),'🏔️'],agglos:[tt('Les grandes villes de France'),'🏙️'],fleuvesfr:[tt('Les fleuves de France'),'🌊'],massifs:[tt('Les montagnes de France'),'⛰️'],paysages:[tt('Les paysages'),'🖼️'],france:[tt('La France'),'🇫🇷'],
 nations:[tt('Les pays du Royaume-Uni'),'🇬🇧'],villesuk:[tt('Les villes du Royaume-Uni'),'🏙️'],mersuk:[tt('Les mers autour du Royaume-Uni'),'🌊'],fleuvesuk:[tt('Les fleuves du Royaume-Uni'),'🏞️'],
 montsuk:[tt('Les montagnes du Royaume-Uni'),'⛰️'],uk:[tt('Le Royaume-Uni'),'🇬🇧'],villescn:[tt('Les villes de Chine'),'🏙️'],fleuvescn:[tt('Les fleuves de Chine'),'🏞️'],
 montscn:[tt('Les montagnes de Chine'),'⛰️'],merscn:[tt('Les mers de Chine'),'🌊'],chine:[tt('La Chine'),'🇨🇳'],continents:[tt('Les continents'),'🗺️'],oceans:[tt('Les océans'),'🌊'],flags:[tt('Les drapeaux'),'🚩'],countries:[tt('Les pays sur la carte'),'📍'],capitals:[tt('Les capitales'),'🏛️'],continent:[tt('Sur quel continent ?'),'🧭']};
const CONT_COL={af:'#F0A43A',am:'#E8665A',amn:'#E8665A',ams:'#A06CD5',an:'#E6EAEF',as:'#E2C34A',eu:'#5B8DEF',oc:'#4CB87A'};
const EUROPE_V=['fr','gb','es','it','de','pt','be','ch','gr','se','ie','nl','no'],ASIA_V=['jp','kr','th','vn'];
// 4.82 (languages): place names come from geo.js in French; I18N.geo.<lang>[id] = [name, with its article, « of » form,
// plural (1), capital] replaces them in another language. p: the name takes a plural verb (« les Alpes sont »).
const geoLoc=id=>{const L=UIL!=='fr'&&((window.I18N||{}).geo||{})[UIL];return L&&L[id]};
const gname=id=>{const x=geoLoc(id);if(x)return{n:x[0],a:x[1],d:x[2],p:!!x[3]};const g=(window.GEO&&GEO.names[id])||{n:id,a:id,d:'de '+id};return Object.assign({p:/^les /.test(g.a)},g)};
const geoCaps=()=>{const C=Object.assign({},(window.GEO&&GEO.capitals)||{});for(const k in C){const x=geoLoc(k);if(x&&x[4])C[k]=x[4]}return C};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const gKey=k=>'devoirs.g.'+k, GMISS='devoirs.gmiss';
/* LOC-07: in English and in Mandarin, the CE2 levels on France become the child's own country (content.json geo.pays.<lang>:
   the United Kingdom, China), one for one in order, so the levels keep their number and their place in the ladder. */
// CON-36, LOC-09 (Glums 22/12: each language follows its own country's programme): geo.debut.<lang> replaces the first
// levels, those of the CP. England: ten levels of key stage 1. China has no geography at that age: an empty list, and the
// subject says that its content is not available yet (geoSoon) until a parent opens a higher class.
const geoDebut=()=>UIL==='fr'?null:((C.geo||{}).debut||{})[UIL]||null;
const geoSoon=()=>{const d=geoDebut();return !!d&&!d.length&&gradeNow()==='CP'};
// LOC-09 (Glums: « indique simplement contenu non encore disponible »): the page of a subject with nothing to play yet in
// this language and this class; what she has won in it stays (monsters, rewards).
function catSoon(cat){return cat==='geo'&&geoSoon()}
function soonPage(cat){header(CATS[cat].name,'#');view().innerHTML=`<div class="cathero"><div class="mascot m-wave">${avatarSVG('')}</div>
  <p class="catline">${tt("Ce contenu n'est pas encore disponible dans cette langue.")}</p></div>
  <div class="row"><button class="btn big" id="soonback">${tt('Choisir une autre matière')}</button></div>`;$('soonback').onclick=()=>go('#')}
const GEO_FR=['agglos','fleuvesfr','massifs','france'];
const geoLevels=()=>{const P=((C.geo||{}).pays||{})[UIL];let n=0;
 const D=geoDebut()||[];return ((C.geo||{}).levels||[]).map((l,i)=>D[i]||l).map(l=>Array.isArray(P)&&GEO_FR.includes(l.kind)&&P[n]?P[n++]:l).filter(l=>GKIND[l.kind]&&Array.isArray(l.items)&&l.items.length)};
/* 4.53 (Glums, programme of 2026): geo.levels is the programme (CP 0-9, then CE1 10-19, CE2 20-29); flags, countries
   and capitals are not in it, Glums kept them as a bonus (geo.bonus): about 1 question in 5 in a Test (from the CE1 levels, CON-86), not counted in
   her class level. Bonus level b opens at geography level bonusAt(b), spread over the 30 levels of the 3 classes. */
const GEO_PLAN=30, GBANK=k=>k==='ecole'||k==='monde'||k==='paysages'||k==='france'||k==='uk'||k==='chine'||k==='year2';
// 4.57: places drawn on top of the map (geo.js GEO.feat): cities, rivers, mountains, deserts, climate zones; the France ones on the France map
const FKIND={villes:'world',climats:'world',deserts:'world',fleuves:'world',montagnes:'world',agglos:'france',fleuvesfr:'france',massifs:'france',
 villesuk:'uk',fleuvesuk:'uk',montsuk:'uk',mersuk:'uk',villescn:'chine',fleuvescn:'chine',montscn:'chine',merscn:'chine'};
// zoomed maps drawn from their own, finer shapes (geo.js): France, the United Kingdom with its four nations, China without borders
const LANDS={france:'fr50',uk:'uk50',chine:'cn50'},UK_NAT=['eng','sct','wls','nir'];
const landsOf=view=>(window.GEO&&GEO[LANDS[view]])||GEO.regions;
// flags, countries and capitals of the world are not in the English or Chinese programme (LOC-09): French app only
const geoBonus=()=>geoDebut()?[]:((C.geo||{}).bonus||[]).filter(l=>GKIND[l.kind]&&Array.isArray(l.items)&&l.items.length);
const bonusAt=b=>Math.round(b*GEO_PLAN/Math.max(1,geoBonus().length));
// every level, programme and bonus, with the geography level where it opens
const geoAll=()=>[...geoLevels().map((l,i)=>Object.assign({at:i},l)),...geoBonus().map((l,b)=>Object.assign({at:bonusAt(b),bonus:true},l))];
const isBonusKind=k=>!geoLevels().some(l=>l.kind===k)&&geoBonus().some(l=>l.kind===k);
const contOf=id=>{const r=window.GEO&&GEO.regions.find(x=>x.id===id);return r?contReg(r):null};
const contIn=c=>({af:tt('en Afrique'),am:tt('en Amérique'),amn:tt('en Amérique du Nord'),ams:tt('en Amérique du Sud'),an:tt('en Antarctique'),as:tt('en Asie'),eu:tt('en Europe'),oc:tt('en Océanie')})[c]||'';
const isAre=(N,one,many)=>N.p?many:one;
/* The map is an explorer's treasure map (4.7, Glums' choice): a parchment frame, drawn waves on the sea, a compass
   rose, boats and a whale at sea (never on land, so they neither hide a place nor give an answer away), land with a
   little relief. The decoration moves slowly and never catches a tap. The place she touches lifts under her finger;
   after a right answer a pin with her character's head drops on it, and the animal or monument of the place pops up
   (only after the answer: before, it would give the answer away). */
// CON-145: a continent and a country can have the same code (af: Afrique, Afghanistan; am: Amérique, Arménie), so a
// continent (hiCont) lights up by its countries only, a country by its own code only
function mapSVG(o){const v=GEO.views[o.view||'world'],hi=o.hi,k=v[2]/960;
 const fill=r=>o.mode==='cont'?CONT_COL[contReg(r)]:(hi&&(o.hiCont?contReg(r)===hi:r.id===hi)?'#F07A2B':o.view==='france'&&r.id!=='fr'||o.view==='uk'&&!UK_NAT.includes(r.id)?'#D9D2C2':'#EEDDB4');
 // Antarctica gets a grey outline so it stands out from the light blue sea
 const stroke=r=>r.c==='an'?'#9AA6B2':o.mode==='cont'?CONT_COL[contReg(r)]:'#FFF8E6';
 return `<svg class="map${o.tap?' tap':''}${o.oceans?' oceans':''}" data-mode="${o.mode||''}" viewBox="${v.join(' ')}" role="img" aria-label="${tt('carte')}">
  <defs><pattern id="mwav" width="${36*k}" height="${18*k}" patternUnits="userSpaceOnUse"><path d="M${4*k} ${7*k} q${3*k} ${-3*k} ${6*k} 0 t${6*k} 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${1.1*k}" stroke-linecap="round"/><path d="M${22*k} ${15*k} q${3*k} ${-3*k} ${6*k} 0" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="${1*k}" stroke-linecap="round"/></pattern>
   <filter id="mrel" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="${.8*k}" dy="${1.4*k}" stdDeviation="${.6*k}" flood-color="#6B4A1E" flood-opacity=".45"/></filter></defs>
  <rect x="${v[0]-50}" y="${v[1]-50}" width="${v[2]+100}" height="${v[3]+100}" fill="#A9DAF3"/><rect x="${v[0]-50}" y="${v[1]-50}" width="${v[2]+100}" height="${v[3]+100}" fill="url(#mwav)"/>
  ${oceansOf().map(x=>`<path class="oc${hi===x.id?' hi':''}" data-o="${x.id}" d="${x.d}"/>`).join('')}
  ${o.feats?featSVG(o,k,true):''}<g class="lands" filter="url(#mrel)">${landsOf(o.view).map(r=>`<path class="rg" data-id="${r.id}" data-c="${contReg(r)}" d="${r.d}" fill="${fill(r)}" style="--f:${fill(r)}" stroke="${stroke(r)}"/>`).join('')}</g>
  ${o.feats?featSVG(o,k):''}${o.dots?`<g class="mdots" aria-hidden="true">${o.dots.map(([x,y])=>`<circle class="h" cx="${x}" cy="${y}" r="7"/>`).join('')}${o.dots.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.5"/>`).join('')}</g>`:''}<g class="mdeco" aria-hidden="true">${mapDeco(o.view||'world',v,o.rose)}</g><g class="mfx"></g></svg>`}
// The places of GEO.feat on a map: o.feats = the ones to draw, o.fhi = the one asked about (the others are left out then).
// A line (river, mountains) gets a wide invisible copy so a finger finds it; mountains get little peaks along the line.
// seas (t 'sea', the United Kingdom and China) are drawn under the land: featSVG(o,k,true) draws them, featSVG(o,k) the rest
const SEA_COL=['#8EC5EE','#B3DAF5','#A2CFF1'];
function featSVG(o,k,seas){const F=GEO.feat||{},ids=(o.fhi?[o.fhi]:o.feats).filter(id=>F[id]&&(F[id].t==='sea')===!!seas),ord=Object.keys(F),pts=d=>(d.match(/-?\d+(\.\d+)?/g)||[]).map(Number).reduce((a,n,j)=>(j%2?a[a.length-1].push(n):a.push([n]),a),[]);
 const peaks=d=>{const p=pts(d),st=14*k;let out='',carry=0;for(let j=1;j<p.length;j++){const [x0,y0]=p[j-1],[x1,y1]=p[j],L=Math.hypot(x1-x0,y1-y0);let t=carry;
   while(t<L){const x=x0+(x1-x0)*t/L,y=y0+(y1-y0)*t/L;out+=`M${(x-6*k).toFixed(2)} ${(y+3.5*k).toFixed(2)}L${x.toFixed(2)} ${(y-7*k).toFixed(2)}L${(x+6*k).toFixed(2)} ${(y+3.5*k).toFixed(2)}Z`;t+=st}carry=t-L}return out};
 const one=id=>{const f=F[id],hi=o.fhi===id?' fhi':'';
  if(f.t==='city')return `<g class="ft city${hi}" data-f="${id}"><circle cx="${f.x}" cy="${f.y}" r="${(18*k).toFixed(2)}" fill="transparent"/><circle class="dot" cx="${f.x}" cy="${f.y}" r="${(7*k).toFixed(2)}" stroke-width="${(2.5*k).toFixed(2)}"/></g>`;
  if(f.t==='river')return `<g class="ft river${hi}" data-f="${id}"><path d="${f.d}" fill="none" stroke="transparent" stroke-width="${(14*k).toFixed(2)}" stroke-linecap="round"/><path class="ln" d="${f.d}" fill="none" stroke-width="${(3.4*k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  if(f.t==='mount')return `<g class="ft mount${hi}" data-f="${id}"><path d="${f.d}" fill="none" stroke="transparent" stroke-width="${(16*k).toFixed(2)}" stroke-linecap="round"/><path class="ln" d="${f.d}" fill="none" stroke-width="${(6*k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/><path class="pk" d="${peaks(f.d)}" stroke-width="${(.8*k).toFixed(2)}"/></g>`;
  if(f.t==='sea')return `<path class="ft sea${hi}" data-f="${id}" d="${f.d}" fill="${SEA_COL[ord.indexOf(id)%3]}"/>`;
  return `<path class="ft ${f.t}${hi} z-${id}" data-f="${id}" d="${f.d}" stroke-width="${(1*k).toFixed(2)}"/>`};
 if(seas)ids.sort((a,b)=>ord.indexOf(a)-ord.indexOf(b));
 return `<g class="feats${seas?' seas':''}">${ids.map(one).join('')}</g>`}
const MS='stroke="#2A2340" stroke-linejoin="round" stroke-linecap="round"';
// the compass rose, in a corner of every map; boats, a whale and waves at sea on the world map
function mapDeco(view,v,big){const k=v[2]/960,at=(x,y,z,c,body)=>`<g transform="translate(${x} ${y}) scale(${z})"><g class="${c}">${body}</g></g>`;
 const rose=`<circle r="26" fill="#FFF8E6" fill-opacity=".85" ${MS} stroke-width="1.6"/><circle r="20" fill="none" stroke="#B7894A" stroke-width="1" stroke-dasharray="2 2"/>
  <path d="M0 -24 L5 -5 L0 0 Z" fill="#D6455D" ${MS} stroke-width="1"/><path d="M0 -24 L-5 -5 L0 0 Z" fill="#F07A7F" ${MS} stroke-width="1"/>
  <path d="M0 24 L5 5 L0 0 Z M24 0 L5 5 L0 0 Z M-24 0 L-5 -5 L0 0 Z" fill="#8B5A2B" ${MS} stroke-width="1"/><path d="M0 24 L-5 5 L0 0 Z M24 0 L5 -5 L0 0 Z M-24 0 L-5 5 L0 0 Z" fill="#C79A5B" ${MS} stroke-width="1"/>
  <text y="-28" text-anchor="middle" font-size="11" font-weight="800" fill="#2A2340" font-family="system-ui,sans-serif">N</text>`;
 // a question about the cardinal points (CON-26) asks for a bigger rose: map.rose
 let d=at(v[0]+v[2]*(big?.1:.075),v[1]+v[3]-v[2]*(big?.1:.075),.9*k*(view==='world'?1:1.6)*(big?2.2:1),'rose',rose);
 if(view!=='world')return d;
 const boat=c=>`<path d="M-16 0 L16 0 L11 8 L-11 8 Z" fill="#A0522D" ${MS} stroke-width="1.4"/><path d="M0 0 V-26" ${MS} stroke-width="1.6"/><path d="M1 -25 L15 -4 L1 -4 Z" fill="#FFF8E6" ${MS} stroke-width="1.2"/><path d="M-1 -22 L-12 -4 L-1 -4 Z" fill="${c}" ${MS} stroke-width="1.2"/><path d="M0 -26 L7 -29 L0 -31" fill="#D6455D" ${MS} stroke-width="1"/>`;
 const whale=`<g class="spout"><path d="M-6 -16 Q-8 -24 -12 -26 M-6 -16 Q-5 -25 -2 -28 M-6 -16 Q-3 -22 2 -23" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>
  <path d="M-18 0 Q-20 -16 -4 -16 Q14 -16 18 -4 L26 -10 L24 0 L28 6 L18 2 Q10 6 -6 6 Q-16 6 -18 0 Z" fill="#4F7CC4" ${MS} stroke-width="1.4"/><path d="M-16 1 Q0 6 16 1" fill="none" stroke="#D7E6FA" stroke-width="2"/><circle cx="-10" cy="-7" r="1.6" fill="#2A2340"/>`;
 const wave=`<path d="M-9 0 q4.5 -5 9 0 t9 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
 d+=at(330,178,1,'boat',boat('#F5C542'))+at(128,318,.85,'boat b2',boat('#60A5FA'))+at(655,372,1,'whale',whale);
 [[62,236],[420,305],[862,345],[560,428],[252,410],[470,110],[205,250],[760,430]].forEach(([x,y],j)=>d+=at(x,y,1,'wave w'+(j%3),wave));
 return d}
// Where to put the pin: the middle of the biggest piece of a place (so Alaska or an island does not pull it away).
const CONT_PIN={eu:'de',af:'cf',as:'cn',am:'us',amn:'us',ams:'br',oc:'au',an:'aq'};
// the oceans wrap around the map, so their pin has a fixed place in open sea (world map)
const OCEAN_PIN={pac:[118,250],atl:[395,300],ind:[668,300],arc:[480,30],aus:[250,440]};
function pieceMiddle(d){let best=null;d.split('M').filter(Boolean).forEach(part=>{const n=part.match(/-?\d+(\.\d+)?/g)||[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(let j=0;j+1<n.length;j+=2){const x=+n[j],y=+n[j+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 const a=(x1-x0)*(y1-y0);if(isFinite(a)&&(!best||a>best.a))best={a,x:(x0+x1)/2,y:(y0+y1)/2}});return best}
// the animal or monument of each continent and ocean, drawn standing on (0,0), about 50 high
const PLACE_ART={
 eu:`<path d="M-14 0 L-4 -34 L-2 -50 L0 -56 L2 -50 L4 -34 L14 0 L8 0 Q0 -14 -8 0 Z" fill="#8D7B68" ${MS} stroke-width="1.6"/><path d="M-9 -18 H9 M-6 -34 H6" ${MS} stroke-width="2"/><path d="M-3 -40 L3 -46 M3 -40 L-3 -46 M-6 -24 L6 -30 M6 -24 L-6 -30" stroke="#5D4E3F" stroke-width="1"/><path d="M0 -56 L7 -59 L0 -62" fill="#D6455D" ${MS} stroke-width="1"/>`,
 af:`<path d="M-12 -2 V-18 M-4 -2 V-18 M6 -2 V-18 M13 -2 V-18" ${MS} stroke-width="3"/><ellipse cx="0" cy="-22" rx="16" ry="8" fill="#F5C542" ${MS} stroke-width="1.6"/><path d="M8 -26 L16 -50 L22 -48 L14 -22 Z" fill="#F5C542" ${MS} stroke-width="1.6"/><ellipse cx="21" cy="-52" rx="7" ry="4.5" fill="#F5C542" ${MS} stroke-width="1.6"/><path d="M18 -56 V-61 M22 -56 V-61" ${MS} stroke-width="1.6"/><circle cx="21" cy="-53" r="1.2" fill="#2A2340"/><circle cx="-6" cy="-23" r="2.6" fill="#B7791F"/><circle cx="4" cy="-20" r="2.2" fill="#B7791F"/><circle cx="14" cy="-36" r="1.8" fill="#B7791F"/><path d="M-16 -22 L-21 -14" ${MS} stroke-width="1.6"/>`,
 as:`<ellipse cx="0" cy="-14" rx="16" ry="14" fill="#fff" ${MS} stroke-width="1.6"/><ellipse cx="-12" cy="-6" rx="5" ry="6" fill="#2A2340"/><ellipse cx="12" cy="-6" rx="5" ry="6" fill="#2A2340"/><circle cx="0" cy="-34" r="12" fill="#fff" ${MS} stroke-width="1.6"/><circle cx="-10" cy="-44" r="4.5" fill="#2A2340"/><circle cx="10" cy="-44" r="4.5" fill="#2A2340"/><ellipse cx="-5" cy="-35" rx="3.2" ry="4" fill="#2A2340"/><ellipse cx="5" cy="-35" rx="3.2" ry="4" fill="#2A2340"/><circle cx="-4.6" cy="-35.5" r="1" fill="#fff"/><circle cx="5.4" cy="-35.5" r="1" fill="#fff"/><ellipse cx="0" cy="-29" rx="2" ry="1.4" fill="#2A2340"/><path d="M8 -14 L18 -24" stroke="#4CB87A" stroke-width="2.4" stroke-linecap="round"/><path d="M18 -24 l3 -4 M15 -21 l5 -1" stroke="#4CB87A" stroke-width="1.6" stroke-linecap="round"/>`,
 am:`<path d="M-12 -2 V-16 M-5 -2 V-16 M6 -2 V-16 M12 -2 V-16" ${MS} stroke-width="3"/><path d="M-17 -18 Q-17 -28 -2 -28 Q12 -28 14 -24 L14 -46 Q14 -52 20 -52 Q24 -52 24 -48 L22 -18 Q14 -12 0 -12 Q-17 -12 -17 -18 Z" fill="#F3E7D3" ${MS} stroke-width="1.6"/><path d="M15 -51 L14 -58 L18 -53 M21 -52 L22 -59 L24 -52" fill="#F3E7D3" ${MS} stroke-width="1.4"/><circle cx="20" cy="-47" r="1.3" fill="#2A2340"/><path d="M-9 -27 H5 V-17 H-9 Z" fill="#D6455D" ${MS} stroke-width="1.2"/><path d="M-9 -22 H5" stroke="#F5C542" stroke-width="1.6"/><path d="M14 -38 H23" stroke="#60A5FA" stroke-width="2.4"/>`,
 oc:`<path d="M-20 -2 Q-26 -10 -14 -14" fill="none" ${MS} stroke-width="4"/><path d="M-12 -2 Q-20 -24 -4 -34 Q6 -40 8 -30 Q12 -14 4 -4 Z" fill="#C97B3C" ${MS} stroke-width="1.6"/><ellipse cx="-2" cy="-14" rx="5" ry="6" fill="#E8B07A" ${MS} stroke-width="1.2"/><circle cx="-2" cy="-17" r="3" fill="#C97B3C" ${MS} stroke-width="1"/><path d="M2 -36 Q6 -48 16 -44 Q20 -40 12 -34 Z" fill="#C97B3C" ${MS} stroke-width="1.6"/><path d="M4 -42 L1 -54 L7 -45 M8 -44 L8 -56 L11 -45" fill="#C97B3C" ${MS} stroke-width="1.4"/><circle cx="11" cy="-41" r="1.3" fill="#2A2340"/><path d="M6 -2 H18 M-10 -2 H2" ${MS} stroke-width="3"/><path d="M6 -26 L12 -20" ${MS} stroke-width="2"/>`,
 an:`<ellipse cx="0" cy="-20" rx="13" ry="20" fill="#2A2340"/><ellipse cx="0" cy="-16" rx="8" ry="14" fill="#fff"/><circle cx="-4" cy="-32" r="2" fill="#fff"/><circle cx="4" cy="-32" r="2" fill="#fff"/><circle cx="-4" cy="-32" r="1" fill="#2A2340"/><circle cx="4" cy="-32" r="1" fill="#2A2340"/><path d="M-3 -28 L3 -28 L0 -24 Z" fill="#F59E0B"/><path d="M-13 -22 L-18 -10 M13 -22 L18 -10" stroke="#2A2340" stroke-width="4" stroke-linecap="round"/><path d="M-8 0 L-2 0 M2 0 L8 0" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>`,
 pac:`<path d="M-20 -6 Q-16 -2 -12 -4 M12 -4 Q16 -2 20 -6 M-12 -14 L-18 -18 M12 -14 L18 -18" ${MS} stroke-width="3"/><ellipse cx="24" cy="-12" rx="6" ry="4.5" fill="#7BC67B" ${MS} stroke-width="1.4"/><circle cx="26" cy="-13" r="1" fill="#2A2340"/><path d="M-16 -6 Q-16 -26 0 -26 Q16 -26 16 -6 Z" fill="#3F8F4A" ${MS} stroke-width="1.6"/><path d="M-8 -6 L-4 -18 L4 -18 L8 -6 M-4 -18 L0 -26 M4 -18 L0 -26" fill="none" stroke="#2A5A30" stroke-width="1.2"/>`,
 atl:`<path d="M-22 -4 Q-10 -36 18 -30 L24 -36 L24 -26 Q26 -22 20 -22 Q2 -26 -12 0 Z" fill="#8FA8C8" ${MS} stroke-width="1.6"/><path d="M-22 -4 L-28 -2 L-24 4 Z" fill="#8FA8C8" ${MS} stroke-width="1.4"/><path d="M0 -26 L4 -36 L8 -28" fill="#8FA8C8" ${MS} stroke-width="1.4"/><circle cx="16" cy="-27" r="1.3" fill="#2A2340"/><path d="M-10 -10 Q4 -24 18 -24" fill="none" stroke="#DCE7F5" stroke-width="2"/>`,
 ind:`<path d="M-18 -16 Q-4 -30 12 -18 Q18 -16 22 -12 Q18 -8 12 -6 Q-4 6 -18 -8 L-26 -2 L-24 -12 L-26 -22 Z" fill="#F97316" ${MS} stroke-width="1.6"/><path d="M-10 -25 Q-6 -16 -10 -5 M2 -25 Q6 -16 2 -6" fill="none" stroke="#fff" stroke-width="4"/><path d="M-10 -25 Q-6 -16 -10 -5 M2 -25 Q6 -16 2 -6" fill="none" stroke="#2A2340" stroke-width=".8"/><circle cx="13" cy="-15" r="2" fill="#fff" ${MS} stroke-width=".8"/><circle cx="13.5" cy="-15" r="1" fill="#2A2340"/>`};
PLACE_ART.ams=PLACE_ART.am;PLACE_ART.aus=PLACE_ART.an;
// After a right answer on a map: the pin with her head drops on the place, sparkles, then the place's animal pops up.
function mapReward(svg,q){const fx=svg.querySelector('.mfx');if(!fx||!window.GEO)return;const vb=svg.viewBox.baseVal,v=[vb.x,vb.y,vb.width,vb.height];
 let d=null,art=null;const oc=q.kind==='oceans'?q.a:q.pinO,ff=q.pinF&&GEO.feat&&GEO.feat[q.pinF];
 if(ff){if(ff.t==='city')d=`M${ff.x} ${ff.y}`;else if(ff.t==='zone'||ff.t==='desert')d=ff.d;else{const p=(ff.d.match(/-?\d+(\.\d+)?/g)||[]).map(Number),j=2*Math.floor(p.length/4);d=`M${p[j]} ${p[j+1]}`}}
 else if(oc){art=oc}
 else{const id=q.pin||(q.kind==='continents'?CONT_PIN[q.a]:q.id),r=landsOf(q.map&&q.map.view).find(x=>x.id===id)||GEO.regions.find(x=>x.id===id);d=r&&r.d;art=q.art||(q.kind==='continents'?q.a:contOf(q.id))}
 const m=oc&&!ff?(OCEAN_PIN[oc]&&{x:OCEAN_PIN[oc][0],y:OCEAN_PIN[oc][1]}):d&&pieceMiddle(d);if(!m)return;
 const R=v[2]*(v[2]<300?.04:.024);
 const x=Math.min(v[0]+v[2]-R*2,Math.max(v[0]+R*2,m.x)),y=Math.min(v[1]+v[3],Math.max(v[1]+R*3.4,m.y));
 const head=headSVG().replace('<svg ',`<svg x="${-R*.92}" y="${-R*3.32}" width="${R*1.84}" height="${R*1.84}" `);
 const stars=Array.from({length:6},(_,j)=>{const a=j*Math.PI/3,px=Math.cos(a)*R*2.2,py=-R*2.4+Math.sin(a)*R*2.2;return `<path class="spk" style="--j:${j}" transform="translate(${px.toFixed(2)} ${py.toFixed(2)}) scale(${(R/10).toFixed(3)})" d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4 Z" fill="#F5C542"/>`}).join('');
 const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('transform',`translate(${x} ${y})`);
 const side=x>v[0]+v[2]*.75?-1:1,aZ=R/14;
 g.innerHTML=`<ellipse rx="${R*.5}" ry="${R*.18}" fill="#000" opacity=".25"/><g class="pindrop" style="--dy:${(R*5).toFixed(1)}px"><path d="M0 0 L0 ${-R*1.6}" stroke="#2A2340" stroke-width="${R*.22}" stroke-linecap="round"/>
  <circle cy="${-R*2.4}" r="${R*1.05}" fill="#fff" stroke="#D6455D" stroke-width="${R*.22}"/>${head}</g>${stars}
  ${art&&PLACE_ART[art]?`<g transform="translate(${side*R*3.2} ${R*.4}) scale(${aZ.toFixed(3)})"><g class="pani">${PLACE_ART[art]}</g></g>`:''}`;
 fx.appendChild(g)}
// The place she touches lifts a little under her finger (a copy drawn on top; the tap still goes to the place).
function mapLift(svg){const fx=svg.querySelector('.mfx');let cur=null;const drop=()=>{if(cur){const c=cur;cur=null;c.classList.add('down');setTimeout(()=>c.remove(),160)}};
 svg.addEventListener('pointerdown',e=>{drop();if(svg.classList.contains('solved'))return;const t=e.target.closest('[data-id],[data-o]');if(!t||!fx)return;
  const cont=svg.closest('.mapbox')&&svg.dataset.mode==='cont'&&t.dataset.c;
  const parts=t.dataset.o?[t]:cont?[...svg.querySelectorAll(`.rg[data-c="${t.dataset.c}"]`)]:[t];
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','lift'+(t.dataset.o?' sea':''));
  parts.forEach(p=>{const c=p.cloneNode(false);c.removeAttribute('data-id');c.removeAttribute('data-o');c.removeAttribute('data-c');c.removeAttribute('class');g.appendChild(c)});
  fx.appendChild(g);cur=g});
 ['pointerup','pointercancel','pointerleave'].forEach(ev=>svg.addEventListener(ev,drop))}
// The place she aims at, before she confirms (CON-138, CON-151: Glums found the white place with black borders strange).
// It keeps the colour of its continent, or turns golden on a map of one colour, inside ONE thick plum outline: a copy
// drawn over its neighbours, so the borders between its own countries stay thin. The copy never catches a tap.
function mapAimOff(svg){svg.querySelectorAll('.aimg').forEach(x=>x.remove())}
function mapAim(svg,parts){mapAimOff(svg);const cont=svg.dataset.mode==='cont',GOLD='#FFD23F',INK='#2B1E3F',g=document.createElementNS('http://www.w3.org/2000/svg','g');
 g.setAttribute('class','aimg');
 const shapes=parts.flatMap(p=>p.tagName==='g'?[...p.querySelectorAll('.ln,.pk,.dot')]:[p]),line=p=>p.classList.contains('ln');
 const copy=(p,st)=>{const c=p.cloneNode(false);['data-id','data-o','data-c','data-f','class','style'].forEach(a=>c.removeAttribute(a));Object.assign(c.style,st);g.appendChild(c)};
 shapes.forEach(p=>copy(p,line(p)?{stroke:INK,strokeWidth:2*(+p.getAttribute('stroke-width'))+'px'}:{fill:INK,stroke:INK,strokeWidth:'6px',strokeLinejoin:'round',vectorEffect:'non-scaling-stroke'}));
 shapes.forEach(p=>copy(p,line(p)?{stroke:GOLD}:{fill:cont?p.getAttribute('fill'):GOLD,stroke:cont?'#fff':'none',strokeWidth:'.6px',vectorEffect:'non-scaling-stroke'}));
 // an ocean or a sea goes under the lands: its shape runs below the coasts
 svg.insertBefore(g,parts[0].matches('.oc,.sea')?svg.querySelector('.lands'):svg.querySelector('.mdeco'))}
// A question is kept as a small recipe {k: kind, f: form, id, s: seed} and rebuilt the same way.
function makeGeo(sp){if(!window.GEO||!GKIND[sp.k])return null;const real=Math.random;Math.random=seeded('g'+sp.s);
 try{const {k,f,id}=sp,N=gname(id),lv=geoAll(),mine=lv.find(l=>l.kind===k&&l.items.includes(id)),upTo=Math.max(cL('geo',level('geo')),mine?mine.at:-1,sp.upTo||0);
  if(GBANK(k))return bankGeo(sp);
  // wrong answers come from places she has already met (same kind, levels up to hers)
  const same=[...new Set(lv.filter(l=>l.at<=upTo&&l.kind===k).flatMap(l=>l.items))].filter(x=>x!==id);
  const others=n=>shuffle(k==='oceans'&&!same.includes('arc')&&id!=='arc'?[...same,'arc']:same.slice()).slice(0,n); // four answers: the fourth ocean is only a name here
  const q={type:k,kind:k,form:f,id,spec:{k,f,id,s:sp.s},cat:GKIND[k][0],icon:GKIND[k][1],k:k+':'+f+':'+id,statKey:gKey(k),missKey:GMISS,catId:'geo'};
  const view=FKIND[k]||(k==='nations'?'uk':k==='countries'?(EUROPE_V.includes(id)?'europe':ASIA_V.includes(id)?'asie':'world'):'world');
  if(FKIND[k]){const all=[id,...same];
   if(f==='tap'){q.say=tt('Touche {a}.',{a:N.a});q.map={view,mode:'plain',tap:true,feats:all};q.a=id;q.show=cap(N.n);q.fix=tt("C'est ici : {a}.",{a:N.a})}
   else{q.say=k==='climats'?tt("Comment s'appelle cette zone de climat ?"):/^(villes|agglos)/.test(k)?tt("Comment s'appelle cette grande ville ?"):k==='deserts'?tt("Comment s'appelle ce désert ?"):/^(montagnes|massifs|monts)/.test(k)?tt("Comment s'appellent ces montagnes ?"):k==='mersuk'?tt("Comment s'appelle cette mer, ou cet océan ?"):k==='merscn'?tt("Comment s'appelle cette mer ?"):tt("Comment s'appelle ce fleuve ?");
    q.map={view,mode:'plain',feats:all,fhi:id};q.choices=shuffle([id,...others(3)]);q.a=id;q.fix=isAre(N,tt("C'est {a}.",{a:N.a}),tt("Ce sont {a}.",{a:N.a}))}
   q.good=`[data-f="${id}"]`;q.pinF=id;return geoWhy(q,GFACT[id])}
  if(f==='tap'){q.say=tt('Touche {a}.',{a:N.a});q.map={view,mode:k==='continents'?'cont':'plain',tap:true,oceans:k==='oceans'};q.a=id;q.show=cap(N.n);
   q.fix=tt("C'est ici : {a}.",{a:N.a})}
  else if(f==='which'){q.say=k==='continents'?tt("Comment s'appelle ce continent ?"):k==='nations'?tt("Comment s'appelle ce pays du Royaume-Uni ?"):k==='oceans'?tt("Comment s'appelle cet océan ?"):tt("Comment s'appelle ce pays ?");
   q.map={view,mode:'plain',hi:id,hiCont:k==='continents',oceans:k==='oceans'};q.choices=shuffle([id,...others(3)]);q.a=id;q.fix=isAre(N,tt("C'est {a}.",{a:N.a}),tt("Ce sont {a}.",{a:N.a}))}
  else if(f==='flag'){q.say=tt('Quel est le drapeau {d} ?',{d:N.d});q.flags=shuffle([id,...others(3)]);q.a=id;q.fix=tt('Voici le drapeau {d}.',{d:N.d});return geoWhy(q,FLAG_HINT[id])}
  else if(f==='flagname'){q.say=tt("C'est quel drapeau ?");q.flag=id;q.choices=shuffle([id,...others(3)]);q.a=id;q.fix=tt("C'est le drapeau {d}.",{d:N.d});return geoWhy(q,FLAG_HINT[id])}
  else if(f==='cap'){const C2=geoCaps();q.say=tt('Quelle est la capitale {d} ?',{d:N.d});q.choices=shuffle([id,...others(3)]);q.labels={};q.choices.forEach(x=>q.labels[x]=C2[x]||x);q.a=id;q.fix=tt('La capitale {d} est {c}.',{d:N.d,c:C2[id]})}
  else if(f==='capof'){const C2=geoCaps();q.say=tt('{c} est la capitale de quel pays ?',{c:C2[id]});q.choices=shuffle([id,...others(3)]);q.a=id;q.fix=tt('{c} est la capitale {d}.',{c:C2[id],d:N.d})}
  else{const c=contOf(id),A=cap(N.a);q.say=isAre(N,tt('{A} est sur quel continent ?',{A}),tt('{A} sont sur quel continent ?',{A}));q.map={view:'world',mode:'plain',hi:id};
   q.choices=shuffle([c,...shuffle((GEO7?['eu','as','af','amn','ams','oc']:['eu','as','af','am','oc']).filter(x=>x!==c&&!(x==='eu'&&/^(tr|kz)$/.test(id))&&!(x==='as'&&id==='eg'))).slice(0,3)]);q.a=c;q.fix=isAre(N,tt('{A} est {c}.',{A,c:contIn(c)}),tt('{A} sont {c}.',{A,c:contIn(c)}))}
  if(f==='tap'||f==='which'){const A=cap(N.a),c=contIn(contOf(id));return geoWhy(q,GFACT[id]||(k==='countries'&&c?isAre(N,tt('{A} est {c}.',{A,c}),tt('{A} sont {c}.',{A,c})):''))}
  return q}finally{Math.random=real}}
// the fact goes under the right answer, and the voice reads both (q.fix); q.fixShow is the right answer alone
// CON-137 (31/12/2026, atelier 53): after a flag question, what helps to recognise it, said with the right answer. No digits.
const FLAG_HINT={
 fr:tt("Trois bandes verticales : bleu, blanc et rouge."),
 cn:tt("Il est rouge, avec cinq étoiles jaunes dans le coin."),
 us:tt("Des bandes rouges et blanches, et des étoiles blanches sur un rectangle bleu."),
 gb:tt("Des croix rouges et blanches sur un fond bleu."),
 jp:tt("Il est blanc, avec un rond rouge au milieu."),
 hk:tt("Il est rouge, avec une fleur blanche au milieu."),
 ca:tt("Une feuille d'érable rouge, entre deux bandes rouges."),
 br:tt("Un losange jaune sur un fond vert, avec un rond bleu au milieu."),
 it:tt("Trois bandes verticales : vert, blanc et rouge."),
 de:tt("Trois bandes horizontales : noir, rouge et jaune."),
 in:tt("Trois bandes : orange, blanc et vert, avec une roue bleue au milieu."),
 au:tt("Il est bleu, avec le drapeau du Royaume-Uni dans le coin et des étoiles blanches."),
 es:tt("Rouge, jaune et rouge, avec un blason sur la bande jaune."),
 kr:tt("Il est blanc, avec un rond rouge et bleu au milieu et des traits noirs dans les coins."),
 ch:tt("Un carré rouge avec une croix blanche."),
 be:tt("Trois bandes verticales : noir, jaune et rouge."),
 pt:tt("Vert et rouge, avec un blason au milieu."),
 gr:tt("Des bandes bleues et blanches, avec une croix blanche dans le coin."),
 se:tt("Il est bleu, avec une croix jaune."),
 ie:tt("Trois bandes verticales : vert, blanc et orange."),
 nl:tt("Trois bandes horizontales : rouge, blanc et bleu."),
 no:tt("Il est rouge, avec une croix bleue bordée de blanc."),
 vn:tt("Il est rouge, avec une grande étoile jaune au milieu."),
 th:tt("Des bandes rouges et blanches, et une large bande bleue au milieu."),
 sg:tt("Rouge en haut, blanc en bas, avec une lune et cinq étoiles blanches."),
 nz:tt("Il est bleu, avec le drapeau du Royaume-Uni dans le coin et quatre étoiles rouges."),
 mx:tt("Trois bandes verticales : vert, blanc et rouge, avec un aigle au milieu."),
 ar:tt("Bleu clair, blanc et bleu clair, avec un soleil jaune au milieu."),
 za:tt("Une forme de Y couché en vert, avec du rouge, du bleu, du noir et du jaune."),
 eg:tt("Trois bandes : rouge, blanc et noir, avec un aigle doré au milieu."),
 ma:tt("Il est rouge, avec une étoile verte au milieu."),
 pl:tt("Blanc en haut, rouge en bas."),
 at:tt("Trois bandes horizontales : rouge, blanc et rouge."),
 dk:tt("Il est rouge, avec une croix blanche."),
 fi:tt("Il est blanc, avec une croix bleue."),
 tr:tt("Il est rouge, avec une lune et une étoile blanches."),
 cl:tt("Blanc et rouge, avec un carré bleu et une étoile blanche dans le coin."),
 co:tt("Une grande bande jaune en haut, puis du bleu et du rouge."),
 pe:tt("Trois bandes verticales : rouge, blanc et rouge."),
 ng:tt("Trois bandes verticales : vert, blanc et vert."),
 ke:tt("Noir, rouge et vert, avec des traits blancs et un bouclier au milieu."),
 sa:tt("Il est vert, avec une écriture et une épée blanches."),
 ph:tt("Bleu et rouge, avec un triangle blanc et un soleil jaune."),
 my:tt("Des bandes rouges et blanches, avec une lune et une étoile jaunes sur un carré bleu.")};
function geoWhy(q,why){if(why){q.why=why;q.fixShow=q.fix;q.fix=q.fix+' '+why}return q}
// The questions of geoq.js (monde: the Earth, ecole: around school): the drawing and the choices come from there.
function bankGeo(sp){const {k,id}=sp,B=window.GEOQ&&GEOQ[k]&&GEOQ[k][id];if(!B)return null;const r=B();
 const q=Object.assign({type:k,kind:k,form:'q',id,spec:{k,f:'q',id,s:sp.s},cat:GKIND[k][0],icon:GKIND[k][1],k:k+':q:'+id+(r.v?':'+r.v:''),statKey:gKey(k),missKey:GMISS,catId:'geo'},r);
 if(q.choices){q.labels=Object.assign({},q.labels);q.choices.forEach(c=>{if(q.labels[c]==null)q.labels[c]=cap(gname(c).n)})}
 // where the pin with her head drops after a right answer; q.cont: the answer is a continent, any of its countries counts
 const a=q.a;if(q.map&&GEO.feat&&GEO.feat[a]){q.pinF=a;q.good=`[data-f="${a}"]`;return q}
 if(q.map){if(OCEAN_PIN[a])q.pinO=a;else if(CONT_PIN[a]){q.pin=CONT_PIN[a];q.art=a;q.cont=true}else if(window.GEO.regions.some(x=>x.id===a)){q.pin=a;q.art=contOf(a)}}
 q.good=OCEAN_PIN[a]?`[data-o="${a}"]`:CONT_PIN[a]?`[data-c="${a}"]`:`[data-id="${a}"]`;
 if(!q.labels)q.show=cap(gname(a).n);return q}
const formsOf=k=>GBANK(k)?['q']:k==='flags'?['flag','flagname']:k==='continent'?['cont']:k==='capitals'?['cap','capof']:['tap','which'];
const gspec=(k,id,upTo)=>({k,f:pick(formsOf(k)),id,s:Math.floor(Math.random()*1e9),upTo});
// CON-86 (Glums 23/12): flags, countries and capitals are not in the CP programme: no longer asked in the fights of the CP
// levels, not even to revise a mistake; they stay in the exercises and the mini-game, and come back in the fights from the CE1.
const bonusInTest=L=>L>CLASS_RANGES.geo[0][2];
// The geography Test at level L mixes every theme opened so far (CON-156: the school and its neighbourhood first, then the world):
// about a third of the questions on what the current level brings, the rest shared out evenly between the themes.
function buildGeoTest(L,mon=L){const lv=geoLevels();if(!lv.length)return[];const cur=Math.min(L,lv.length-1),mix=testMix(),open=lv.slice(0,cur+1),bon=bonusInTest(L)?geoAll().filter(l=>l.bonus&&l.at<=L):[];
 const kinds=[...new Set(open.map(l=>l.kind))],bkinds=[...new Set(bon.map(l=>l.kind))],pool=k=>[...new Set(open.concat(bon).filter(l=>l.kind===k).flatMap(l=>l.items))];
 // the places a level really brings: six continents after four = two new ones
 const newOf=i=>{const l=lv[i],b=lv.slice(0,i).filter(x=>x.kind===l.kind).flatMap(x=>x.items),n=l.items.filter(x=>!b.includes(x));return n.length?Object.assign({},l,{items:n}):l};
 const known=new Set(open.concat(bon).flatMap(l=>l.items.map(i=>l.kind+':'+i)));
 const sp=missDue(GMISS,x=>known.has(x.spec.k+':'+x.spec.id),mix.miss).map(x=>Object.assign({},x.spec,{r:x.id}));
 const nw=newLv('geo',mon).filter(l=>l>0&&l<lv.length&&l<=cur).map(newOf),nFresh=nw.length?mix.fresh:0,first=newLv('geo',mon).find(l=>l>0&&l<lv.length&&l<=cur);let last='';
 // the others come from what she has beaten: the places of the monsters before this one (JEU-141)
 const old=nw.length?lv.slice(0,first):open,okinds=[...new Set(old.map(l=>l.kind))],opool=k=>[...new Set(old.filter(l=>l.kind===k).flatMap(l=>l.items))];
 const one=(k,items)=>{let id,g=0;do{id=pick(items)}while(id===last&&items.length>1&&g++<10);last=id;return gspec(k,id,cur)};
 for(let j=0;j<nFresh;j++){const f=nw[j%nw.length];sp.push(one(f.kind,f.items))}
 if(bossClass('geo',undefined,mon)){const all=[];open.forEach((l,at)=>l.items.forEach(id=>{if(!all.some(x=>x.k===l.kind&&x.id===id))all.push({k:l.kind,id,at})}));
  yearPicks(all,TEST_N-sp.length-(bkinds.length?Math.round(TEST_N/5):0),x=>x.at).forEach(x=>sp.push(gspec(x.k,x.id,cur)))}
 // the bonus (flags, countries, capitals; from the CE1): 1 question in 5, shared out between its themes
 let bs=shuffle(bkinds.slice());for(let j=0;bs.length&&j<Math.round(TEST_N/5);j++){const k=bs[j%bs.length];sp.push(one(k,pool(k)))}
 let ks=shuffle(okinds.slice()),i=0;while(sp.length<TEST_N){if(i>=ks.length){ks=shuffle(okinds.slice());i=0}const k=ks[i++];sp.push(one(k,opool(k)))}
 let tries=0;const mk=x=>{const q=makeGeo(x);if(q&&x.r)q.recycled=x.r;return q},more=()=>{const o=tries++<200,k=pick(o?okinds:kinds);return mk(gspec(k,pick(o?opool(k):pool(k)),cur))};
 return shuffle(uniqFill(shuffle(sp).map(mk),TEST_N,more))}
// Geography exercise level of a kind: how many of that kind's levels it uses (at least those the Tests have reached).
const kindLevels=k=>geoAll().filter(l=>l.kind===k).map(l=>l.at);
function gStep(k){const kl=kindLevels(k),L=cL('geo',level('geo'));return exStep('geo',k,Math.max(0,kl.filter(i=>i<=L).length-1),exLast('geo',k))}
const gStepPool=(k,j)=>[...new Set(geoAll().filter(l=>l.kind===k).slice(0,j+1).flatMap(l=>l.items))];
// Places of one kind she can practise: the levels already reached, or at least the first level of that kind.
function geoPool(k,L){const lv=geoAll().filter(l=>l.kind===k);if(!lv.length)return[];return [...new Set(lv.filter(l=>l.at<=Math.max(L,lv[0].at)).flatMap(l=>l.items))]}
// CON-197: the questions of another theme that are about this one
const GEO_NEAR={oceans:['monde:eau','monde:grand','monde:entre-atl','monde:entre-pac','monde:entre-ind','monde:france-oc','monde:mot-ocean','monde:oceans-ouverts','monde:af-o-atl','monde:af-e-ind','monde:am-e-atl','monde:am-o-pac','monde:as-e-pac','monde:as-s-ind']};
function geo(b,c){if(catSoon('geo'))return soonPage('geo');if(!window.GEO){header(tt('Géographie'),'#');return view().innerHTML=`<p class="note">${tt("La carte n'est pas encore chargée. Recharge la page.")}</p>`}
 if(b==='test'){const L=fightAt('geo');header(tt('Géographie : combat'),'#geo');return testIntro('geo','',L,()=>runChoice({id:'test',title:'Test'},buildGeoTest(cL('geo',L),L),true,{cat:'geo'}),'',
  r=>{const qs=runQs(r,makeGeo);if(!qs){runClear('geo');return geo('test')}runChoice({id:'test',title:'Test'},qs,true,{cat:'geo'},r)})}
 if(b!=='exercice')return catHome('geo');if(c==='voyage')return voyage(); // CON-99
 if(!c||!GKIND[c])return geoThemes();
 header(GKIND[c][0],'#geo/exercice');const step=gStep(c),pool=gStepPool(c,step);const qs=pool.length?uniqFill([],10,()=>makeGeo(gspec(c,pick(pool),kindLevels(c)[step]))):[];
 // CON-197: few places at the start (the oceans): completed with the next levels of the same theme, then with the questions of
 // « La Terre » that speak of it (GEO_NEAR), shown under the title of this exercise
 const end=exLast('geo',c),seen=new Set(pool),far=[];for(let j=step+1;j<=end;j++)for(const id of gStepPool(c,j))if(!seen.has(id)){seen.add(id);far.push([c,id,kindLevels(c)[j]])}
 const near=geoAll().filter(l=>!l.bonus&&l.at<=classTop('geo')).flatMap(l=>l.items.filter(id=>(GEO_NEAR[c]||[]).includes(l.kind+':'+id)).map(id=>[l.kind,id,l.at]));
 let n=0;const more=()=>{const l=far.concat(near);if(!l.length)return null;const [k,id,at]=l[n++%l.length],q=makeGeo(gspec(k,id,at));if(q&&k!==c){q.cat=GKIND[c][0];q.icon=GKIND[c][1];q.near=c}return q};
 whyCard('geo',c,GKIND[c][0],()=>runChoice({id:c,title:GKIND[c][0],step},exFill(qs,more,()=>makeGeo(gspec(c,pick(pool),kindLevels(c)[step]))),false,{cat:'geo'}))}
