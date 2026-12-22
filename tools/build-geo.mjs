// Builds the world map and the flags used by the Géographie section.
//   npm install --no-save world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.2 polygon-clipping@0.15.7 i18n-iso-countries@7.14.0 countries-list@3.4.1 flag-icons@7.9.0
//   node tools/build-geo.mjs
// Writes geo.js (map shapes already projected, French names) and flags/<code>.svg.
// The CI runs it again and fails if the result differs from what is committed.
// Sources: Natural Earth 1:110m countries (public domain) through world-atlas; flags from flag-icons (MIT).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, unlinkSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoNaturalEarth1, geoPath, geoArea } from 'd3-geo';
import pc from 'polygon-clipping';
import iso from 'i18n-iso-countries';
import { countries } from 'countries-list';

const require = createRequire(import.meta.url);
const world = JSON.parse(readFileSync(require.resolve('world-atlas/countries-110m.json'), 'utf8'));
const flagDir = require.resolve('flag-icons/package.json').replace(/package\.json$/, 'flags/4x3/');

// Names as a 6-year-old hears them: with their article, and with "de" (le drapeau de la France, du Brésil...).
const N = (n, a, d) => ({ n, a, d });
const NAMES = {
  af: N('Afrique', "l'Afrique", "de l'Afrique"), am: N('Amérique', "l'Amérique", "de l'Amérique"),
  an: N('Antarctique', "l'Antarctique", "de l'Antarctique"), as: N('Asie', "l'Asie", "de l'Asie"),
  eu: N('Europe', "l'Europe", "de l'Europe"), oc: N('Océanie', "l'Océanie", "de l'Océanie"),
  pac: N('océan Pacifique', "l'océan Pacifique", "de l'océan Pacifique"), atl: N('océan Atlantique', "l'océan Atlantique", "de l'océan Atlantique"),
  ind: N('océan Indien', "l'océan Indien", "de l'océan Indien"),
  // CON-36: the seven continents and the five oceans of the English programme (key stage 1)
  amn: N('Amérique du Nord', "l'Amérique du Nord", "de l'Amérique du Nord"), ams: N('Amérique du Sud', "l'Amérique du Sud", "de l'Amérique du Sud"),
  arc: N('océan Arctique', "l'océan Arctique", "de l'océan Arctique"), aus: N('océan Austral', "l'océan Austral", "de l'océan Austral"),
  fr: N('France', 'la France', 'de la France'), cn: N('Chine', 'la Chine', 'de la Chine'), us: N('États-Unis', 'les États-Unis', 'des États-Unis'),
  gb: N('Royaume-Uni', 'le Royaume-Uni', 'du Royaume-Uni'), jp: N('Japon', 'le Japon', 'du Japon'), hk: N('Hong Kong', 'Hong Kong', 'de Hong Kong'),
  ru: N('Russie', 'la Russie', 'de la Russie'), ca: N('Canada', 'le Canada', 'du Canada'), br: N('Brésil', 'le Brésil', 'du Brésil'),
  au: N('Australie', "l'Australie", "de l'Australie"), in: N('Inde', "l'Inde", "de l'Inde"), it: N('Italie', "l'Italie", "de l'Italie"),
  de: N('Allemagne', "l'Allemagne", "de l'Allemagne"), es: N('Espagne', "l'Espagne", "de l'Espagne"), kr: N('Corée du Sud', 'la Corée du Sud', 'de la Corée du Sud'),
  mx: N('Mexique', 'le Mexique', 'du Mexique'), ar: N('Argentine', "l'Argentine", "de l'Argentine"), eg: N('Égypte', "l'Égypte", "de l'Égypte"),
  za: N('Afrique du Sud', "l'Afrique du Sud", "de l'Afrique du Sud"), id: N('Indonésie', "l'Indonésie", "de l'Indonésie"), pt: N('Portugal', 'le Portugal', 'du Portugal'),
  be: N('Belgique', 'la Belgique', 'de la Belgique'), ch: N('Suisse', 'la Suisse', 'de la Suisse'), gr: N('Grèce', 'la Grèce', 'de la Grèce'),
  se: N('Suède', 'la Suède', 'de la Suède'), th: N('Thaïlande', 'la Thaïlande', 'de la Thaïlande'), vn: N('Vietnam', 'le Vietnam', 'du Vietnam'),
  sg: N('Singapour', 'Singapour', 'de Singapour'), nz: N('Nouvelle-Zélande', 'la Nouvelle-Zélande', 'de la Nouvelle-Zélande'),
  ie: N('Irlande', "l'Irlande", "de l'Irlande"), ma: N('Maroc', 'le Maroc', 'du Maroc'), nl: N('Pays-Bas', 'les Pays-Bas', 'des Pays-Bas'),
  no: N('Norvège', 'la Norvège', 'de la Norvège'), dz: N('Algérie', "l'Algérie", "de l'Algérie"), pe: N('Pérou', 'le Pérou', 'du Pérou'),
  pl: N('Pologne', 'la Pologne', 'de la Pologne'), at: N('Autriche', "l'Autriche", "de l'Autriche"), dk: N('Danemark', 'le Danemark', 'du Danemark'),
  fi: N('Finlande', 'la Finlande', 'de la Finlande'), tr: N('Turquie', 'la Turquie', 'de la Turquie'), cl: N('Chili', 'le Chili', 'du Chili'),
  co: N('Colombie', 'la Colombie', 'de la Colombie'), ng: N('Nigeria', 'le Nigeria', 'du Nigeria'), ke: N('Kenya', 'le Kenya', 'du Kenya'),
  sa: N('Arabie saoudite', "l'Arabie saoudite", "de l'Arabie saoudite"), ph: N('Philippines', 'les Philippines', 'des Philippines'),
  my: N('Malaisie', 'la Malaisie', 'de la Malaisie'), ir: N('Iran', "l'Iran", "de l'Iran"), pk: N('Pakistan', 'le Pakistan', 'du Pakistan'),
  mn: N('Mongolie', 'la Mongolie', 'de la Mongolie'), kz: N('Kazakhstan', 'le Kazakhstan', 'du Kazakhstan'),
};
// Places of the 2026 programme (CE1: the world, CE2: France), drawn on the maps by the app (see FEAT below).
Object.assign(NAMES, {
  paris: N('Paris', 'Paris', 'de Paris'), newyork: N('New York', 'New York', 'de New York'), tokyo: N('Tokyo', 'Tokyo', 'de Tokyo'),
  lecaire: N('Le Caire', 'Le Caire', 'du Caire'), saopaulo: N('São Paulo', 'São Paulo', 'de São Paulo'), sydney: N('Sydney', 'Sydney', 'de Sydney'),
  mexico: N('Mexico', 'Mexico', 'de Mexico'), hongkong: N('Hong Kong', 'Hong Kong', 'de Hong Kong'), lagos: N('Lagos', 'Lagos', 'de Lagos'),
  chaude: N('zone chaude', 'la zone chaude', 'de la zone chaude'), temperee: N('zone tempérée', 'la zone tempérée', 'de la zone tempérée'),
  froide: N('zone froide', 'la zone froide', 'de la zone froide'),
  sahara: N('Sahara', 'le Sahara', 'du Sahara'), arabie: N("désert d'Arabie", "le désert d'Arabie", "du désert d'Arabie"),
  gobi: N('désert de Gobi', 'le désert de Gobi', 'du désert de Gobi'), antarc: N('Antarctique', "l'Antarctique", "de l'Antarctique"),
  nil: N('Nil', 'le Nil', 'du Nil'), amazone: N('Amazone', "l'Amazone", "de l'Amazone"), mississippi: N('Mississippi', 'le Mississippi', 'du Mississippi'),
  yangtse: N('Yangtsé', 'le Yangtsé', 'du Yangtsé'),
  himalaya: N('Himalaya', "l'Himalaya", "de l'Himalaya"), alpes: N('Alpes', 'les Alpes', 'des Alpes'), andes: N('Andes', 'les Andes', 'des Andes'),
  rocheuses: N('Rocheuses', 'les Rocheuses', 'des Rocheuses'), atlas: N('Atlas', "l'Atlas", "de l'Atlas"),
  lyon: N('Lyon', 'Lyon', 'de Lyon'), marseille: N('Marseille', 'Marseille', 'de Marseille'), lille: N('Lille', 'Lille', 'de Lille'),
  toulouse: N('Toulouse', 'Toulouse', 'de Toulouse'), fparis: N('Paris', 'Paris', 'de Paris'),
  seine: N('Seine', 'la Seine', 'de la Seine'), loire: N('Loire', 'la Loire', 'de la Loire'), rhone: N('Rhône', 'le Rhône', 'du Rhône'),
  garonne: N('Garonne', 'la Garonne', 'de la Garonne'), rhin: N('Rhin', 'le Rhin', 'du Rhin'),
  falpes: N('Alpes', 'les Alpes', 'des Alpes'), pyrenees: N('Pyrénées', 'les Pyrénées', 'des Pyrénées'),
  mcentral: N('Massif central', 'le Massif central', 'du Massif central'), vosges: N('Vosges', 'les Vosges', 'des Vosges'),
  jura: N('Jura', 'le Jura', 'du Jura'), corse: N('Corse', 'les montagnes de Corse', 'des montagnes de Corse'),
});
// CE2 in English and in Mandarin (backlog LOC-07): the child's own country instead of France. United Kingdom: the four
// nations, their capitals, the seas around, then big cities, rivers and mountains (England's National Curriculum,
// Year 2 geography). China: cities, rivers, mountains and seas, on a map drawn without borders (Glums' choice, 22/12).
Object.assign(NAMES, {
  eng: N('Angleterre', "l'Angleterre", "de l'Angleterre"), sct: N('Écosse', "l'Écosse", "de l'Écosse"),
  wls: N('pays de Galles', 'le pays de Galles', 'du pays de Galles'), nir: N('Irlande du Nord', "l'Irlande du Nord", "de l'Irlande du Nord"),
  london: N('Londres', 'Londres', 'de Londres'), edinburgh: N('Édimbourg', 'Édimbourg', "d'Édimbourg"), cardiff: N('Cardiff', 'Cardiff', 'de Cardiff'),
  belfast: N('Belfast', 'Belfast', 'de Belfast'), manchester: N('Manchester', 'Manchester', 'de Manchester'),
  birmingham: N('Birmingham', 'Birmingham', 'de Birmingham'), glasgow: N('Glasgow', 'Glasgow', 'de Glasgow'),
  thames: N('Tamise', 'la Tamise', 'de la Tamise'), severn: N('Severn', 'la Severn', 'de la Severn'), trent: N('Trent', 'la Trent', 'de la Trent'),
  highlands: N('Highlands', 'les Highlands', 'des Highlands'), pennines: N('Pennines', 'les Pennines', 'des Pennines'),
  galles: N('montagnes du pays de Galles', 'les montagnes du pays de Galles', 'des montagnes du pays de Galles'),
  mernord: N('mer du Nord', 'la mer du Nord', 'de la mer du Nord'), merirl: N("mer d'Irlande", "la mer d'Irlande", "de la mer d'Irlande"),
  manche: N('Manche', 'la Manche', 'de la Manche'), atluk: N('océan Atlantique', "l'océan Atlantique", "de l'océan Atlantique"),
  pekin: N('Pékin', 'Pékin', 'de Pékin'), shanghai: N('Shanghai', 'Shanghai', 'de Shanghai'), chongqing: N('Chongqing', 'Chongqing', 'de Chongqing'),
  xian: N("Xi'an", "Xi'an", "de Xi'an"), huanghe: N('fleuve Jaune', 'le fleuve Jaune', 'du fleuve Jaune'),
  zhujiang: N('rivière des Perles', 'la rivière des Perles', 'de la rivière des Perles'),
  tianshan: N('Tian Shan', 'le Tian Shan', 'du Tian Shan'), kunlun: N('Kunlun', 'le Kunlun', 'du Kunlun'), qinling: N('Qinling', 'le Qinling', 'du Qinling'),
  bohai: N('mer de Bohai', 'la mer de Bohai', 'de la mer de Bohai'), merjaune: N('mer Jaune', 'la mer Jaune', 'de la mer Jaune'),
  merest: N('mer de Chine orientale', 'la mer de Chine orientale', 'de la mer de Chine orientale'),
  mersud: N('mer de Chine méridionale', 'la mer de Chine méridionale', 'de la mer de Chine méridionale'),
});
// Capitals (CE1-CE2 levels of the geography test).
const CAPITALS = { fr: 'Paris', gb: 'Londres', it: 'Rome', es: 'Madrid', de: 'Berlin', cn: 'Pékin', jp: 'Tokyo', us: 'Washington',
  pt: 'Lisbonne', be: 'Bruxelles', ch: 'Berne', gr: 'Athènes', ru: 'Moscou', ca: 'Ottawa', br: 'Brasilia', au: 'Canberra',
  in: 'New Delhi', eg: 'Le Caire', ma: 'Rabat', kr: 'Séoul', th: 'Bangkok', vn: 'Hanoï', mx: 'Mexico', ar: 'Buenos Aires',
  ie: 'Dublin', nl: 'Amsterdam', se: 'Stockholm', no: 'Oslo', pl: 'Varsovie', at: 'Vienne' };
const CONT = { AF: 'af', NA: 'am', SA: 'am', AN: 'an', AS: 'as', EU: 'eu', OC: 'oc' };
const BYNAME = { 'N. Cyprus': ['cy', 'as'], Somaliland: ['so', 'af'], Kosovo: ['xk', 'eu'] };

const W = 960;
const sphere = { type: 'Sphere' };
const proj = geoNaturalEarth1().fitWidth(W, sphere);
const path = geoPath(proj).digits(1);
const H = Math.ceil(path.bounds(sphere)[1][1]);

// Russia spans two continents: it is cut along the Urals (60° E) on the flat map, after projection
// (cutting on the sphere leaves strips along the edges). France keeps French Guiana apart, in America.
const multi = g => g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
// Rings on the flat map, as d3 draws them (already cut where Russia crosses the 180th meridian).
function flatRings(g) { const rings = []; let cur;
  geoPath(proj, { moveTo(x, y) { cur = [[x, y]]; rings.push(cur); }, lineTo(x, y) { cur.push([x, y]); }, closePath() { cur.push(cur[0]); }, arc() {} })(g);
  return rings.filter(r => r.length > 3); }
const pathOf = polys => polys.map(poly => poly.map(ring => 'M' + ring.map(p => p.map(v => v.toFixed(1)).join(',')).join('L') + 'Z').join('')).join('');
const meridian = (lon, la1, la2) => Array.from({ length: 31 }, (_, k) => proj([lon, la1 + (la2 - la1) * k / 30]));
const westOfUrals = [meridian(15, 35, 85).concat(meridian(60, 85, 35))];
const regions = [];
for (const f of feature(world, world.objects.countries).features) {
  let id, c;
  if (BYNAME[f.properties.name]) [id, c] = BYNAME[f.properties.name];
  else { const a2 = iso.numericToAlpha2(f.id); id = a2.toLowerCase(); c = CONT[(countries[a2] || {}).continent] || 'as'; }
  const area = geoArea(f);
  if (id === 'ru') {
    const xy = pc.union(...flatRings(f.geometry).map(r => [r]));
    const box = [westOfUrals[0].concat([westOfUrals[0][0]])];
    regions.push({ id, c: 'eu', d: pathOf(pc.intersection(xy, box)), area });
    regions.push({ id, c: 'as', d: pathOf(pc.difference(xy, box)), area });
    continue;
  }
  if (id === 'fr') {
    const polys = multi(f.geometry), am = polys.filter(p => p[0][0][0] < -20), eu = polys.filter(p => p[0][0][0] >= -20);
    regions.push({ id: 'fr', c: 'eu', d: path({ type: 'MultiPolygon', coordinates: eu }), area });
    regions.push({ id: 'gf', c: 'am', d: path({ type: 'MultiPolygon', coordinates: am }), area: 0 });
    continue;
  }
  const d = path(f.geometry); if (d) regions.push({ id, c, d, area });
}
// Big countries first, so small ones are drawn on top and stay easy to tap.
regions.sort((a, b) => b.area - a.area || a.id.localeCompare(b.id));

// Ocean zones: together they cover the whole sea between 60° S and 66° N, so a tap anywhere in it lands in an
// ocean, and their edges draw the borders between oceans. Their sides run through land wherever they can
// (the land is drawn on top), and cross the sea only where the oceans really meet: south of Africa (20° E),
// south of Tasmania (147° E), the Drake Passage (68° W), the Indonesian islands and the Bering Strait.
// Corners in longitude and latitude; each side is cut into short steps so it curves with the projection.
const zone = pts => { const out = [];
  for (let k = 0; k < pts.length; k++) { const [a, b] = [pts[k], pts[(k + 1) % pts.length]];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 2));
    for (let j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); }
  return 'M' + out.map(p => proj(p).map(v => v.toFixed(1)).join(',')).join('L') + 'Z'; };
const AMERICAS = [[-68, -60], [-68, -55], [-70, -50], [-70, -40], [-70, -20], [-75, -10], [-78, 0], [-77, 8], [-84, 10.5], [-86, 13], [-89, 15],
  [-92, 17], [-95, 17.5], [-100, 22], [-108, 32], [-118, 45], [-125, 55], [-140, 62], [-155, 66]];
const INDONESIA = [[147, -60], [147, -40], [130, -12], [125, -9], [115, -9], [105, -6], [100, 2], [100, 15], [100, 31]];
const AFRICA = [[20, -60], [20, -35], [25, -25], [30, 0], [32, 20], [32.5, 30]];
const oceans = [
  { id: 'pac', d: zone([[-180, -60], ...AMERICAS, [-168, 66], [-179.9, 66]]) + zone([...INDONESIA, [100, 66], [179.9, 66], [179.9, -60]]) },
  { id: 'atl', d: zone([...AFRICA, [36.5, 34], [40, 40], [45, 60], [60, 66], [-155, 66], ...AMERICAS.slice(0, -1).reverse()]) },
  { id: 'ind', d: zone([...AFRICA, [35, 31], [48, 31], ...INDONESIA.slice().reverse()]) },
];
// CON-36: the two polar oceans, on the English map only (five oceans there): north of 66° N and south of 60° S
const oceans5 = [
  { id: 'arc', d: zone([[-179.9, 66], [179.9, 66], [179.9, 89.9], [-179.9, 89.9]]) },
  { id: 'aus', d: zone([[-179.9, -60], [179.9, -60], [179.9, -89.9], [-179.9, -89.9]]) },
];
// Zoomed views: a box in longitude and latitude, as an SVG viewBox.
const view = (lo1, lo2, la1, la2) => { const p = [[lo1, la1], [lo2, la1], [lo1, la2], [lo2, la2], [(lo1 + lo2) / 2, la1], [(lo1 + lo2) / 2, la2]].map(x => proj(x));
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y].map(v => +v.toFixed(1)); };
const views = { world: [0, 0, W, H], europe: view(-12, 32, 35, 63), asie: view(88, 150, -10, 48), france: view(-5.8, 10.4, 40.9, 51.5),
  uk: view(-10.8, 4.2, 49.7, 60.9), chine: view(72, 136, 16.5, 54) };

// France and its neighbours at 1:50m for the France map (CE2): the 1:110m shapes are too rough at that zoom.
const world50 = JSON.parse(readFileSync(require.resolve('world-atlas/countries-50m.json'), 'utf8'));
const path2 = geoPath(proj).digits(2), FBOX = [[-12, 38], [16, 55]];
const fr50 = [];
for (const f of feature(world50, world50.objects.countries).features) {
  const a2 = iso.numericToAlpha2(f.id); if (!a2) continue; const id = a2.toLowerCase();
  // keep only the parts of each country inside the box (no overseas territories, no Siberia)
  const polys = multi(f.geometry).filter(p => p[0].some(([x, y]) => x > FBOX[0][0] && x < FBOX[1][0] && y > FBOX[0][1] && y < FBOX[1][1]));
  if (!polys.length) continue;
  fr50.push({ id, c: 'eu', d: path2({ type: 'MultiPolygon', coordinates: polys }) });
}
fr50.sort((a, b) => (a.id === 'fr') - (b.id === 'fr') || a.id.localeCompare(b.id));

// The United Kingdom map (CE2 in English): its four nations, Ireland and the Isle of Man from Natural Earth 1:50m map
// units (tools/geo-src/royaume-uni-50m.json, the 1:50m countries have the UK in one piece), the neighbours from the
// 1:50m countries.
const UKSRC = JSON.parse(readFileSync(new URL('geo-src/royaume-uni-50m.json', import.meta.url), 'utf8'));
const UBOX = [[-14, 47.5], [8, 63]], inBox = (B, poly) => poly[0].some(([x, y]) => x > B[0][0] && x < B[1][0] && y > B[0][1] && y < B[1][1]);
// On a zoomed map, points closer than a tap can tell apart are left out (tol, in map units), and so are islands smaller than that.
const thin = (polys, tol) => polys.map(poly => poly.map(ring => { const out = [];
  for (const q of ring) { const [x, y] = proj(q); const l = out[out.length - 1]; if (!l || Math.hypot(x - l[0], y - l[1]) >= tol) out.push([x, y]); }
  return out; }).filter(r => r.length > 3)).filter(p => p.length && Math.abs(p[0].reduce((a, q, j) => a + q[0] * p[0][(j + 1) % p[0].length][1] - p[0][(j + 1) % p[0].length][0] * q[1], 0)) > tol * tol * 8);
const flatPath = (polys, dg) => polys.map(poly => poly.map(ring => 'M' + ring.map(p => p.map(v => +v.toFixed(dg)).join(',')).join('L') + 'Z').join('')).join('');
const uk50 = UKSRC.features.map(f => ({ id: f.properties.id, c: 'eu', d: flatPath(thin(multi(f.geometry), .03), 2) }));
const ubox = [[[UBOX[0][0], UBOX[0][1]], [UBOX[1][0], UBOX[0][1]], [UBOX[1][0], UBOX[1][1]], [UBOX[0][0], UBOX[1][1]], [UBOX[0][0], UBOX[0][1]]]];
for (const f of feature(world50, world50.objects.countries).features) {
  const a2 = iso.numericToAlpha2(f.id); if (!a2) continue; const id = a2.toLowerCase(); if (['gb', 'ie', 'im'].includes(id)) continue;
  const polys = multi(f.geometry).filter(p => inBox(UBOX, p)); if (!polys.length) continue;
  const d = flatPath(thin(pc.intersection(polys, ubox), .03), 2); if (d) uk50.push({ id, c: 'eu', d });
}
uk50.sort((a, b) => a.id.localeCompare(b.id));
// The China map (CE2 in Mandarin): all the land of the box in one shape, so no border is drawn anywhere.
const CBOX = [[66, 12], [142, 58]];
const cland = [];
for (const f of feature(world50, world50.objects.countries).features) for (const p of multi(f.geometry)) if (inBox(CBOX, p)) cland.push(p);
const cbox = [[[CBOX[0][0], CBOX[0][1]], [CBOX[1][0], CBOX[0][1]], [CBOX[1][0], CBOX[1][1]], [CBOX[0][0], CBOX[1][1]], [CBOX[0][0], CBOX[0][1]]]];
const cn50 = [{ id: 'terre', c: 'as', d: flatPath(thin(pc.intersection(pc.union(...cland), cbox), .3), 1) }];

// FEAT: cities (t 'city': x, y), rivers and mountain chains (t 'river' / 'mount': a line), climate zones and deserts
// (t 'zone' / 'desert': a shape). Drawn from rounded longitudes and latitudes, as a school map would.
const line = pts => 'M' + pts.map(p => proj(p).map(v => v.toFixed(2)).join(',')).join('L');
const zoneLL = pts => zone(pts);
const band = (la1, la2) => zone([[-180, la1], [180, la1], [180, la2], [-180, la2]]);
const CITY = { paris: [2.35, 48.86], newyork: [-74.0, 40.7], tokyo: [139.7, 35.7], lecaire: [31.24, 30.04], saopaulo: [-46.63, -23.55],
  sydney: [151.2, -33.87], mexico: [-99.13, 19.43], hongkong: [114.17, 22.32], lagos: [3.38, 6.52],
  fparis: [2.35, 48.86], lyon: [4.84, 45.76], marseille: [5.37, 43.3], lille: [3.06, 50.63], toulouse: [1.44, 43.6],
  london: [-0.13, 51.51], edinburgh: [-3.19, 55.95], cardiff: [-3.18, 51.48], belfast: [-5.93, 54.6], manchester: [-2.24, 53.48],
  birmingham: [-1.9, 52.49], glasgow: [-4.25, 55.86], pekin: [116.4, 39.9], shanghai: [121.47, 31.23], chongqing: [106.55, 29.56], xian: [108.94, 34.34] };
const RIVER = {
  nil: [[33.2, 0.4], [31.5, 2.3], [31.6, 4.85], [31.65, 9.5], [32.5, 15.6], [33.97, 17.7], [33.3, 19.5], [30.47, 19.17], [31.35, 21.8], [32.9, 24.1], [32.65, 25.7], [31.2, 27.2], [31.24, 30.05], [31.0, 31.5]],
  amazone: [[-77.5, -9.5], [-75.5, -6], [-73.25, -3.75], [-70, -4.2], [-65, -3.5], [-60.0, -3.1], [-54.7, -2.4], [-51.5, -1.5], [-50.0, -0.2]],
  mississippi: [[-95.2, 47.2], [-93.3, 45.0], [-91.2, 43], [-90.2, 38.6], [-89.2, 36.5], [-90.05, 35.1], [-91.1, 32.3], [-91.2, 30.45], [-90.1, 29.95], [-89.3, 29.1]],
  yangtse: [[91.0, 33.5], [97.5, 33], [99.3, 28.5], [100.2, 26.9], [103.0, 26.3], [104.6, 28.8], [106.5, 29.56], [111.3, 30.7], [114.3, 30.6], [118.8, 32.05], [121.8, 31.4]],
  seine: [[4.72, 47.48], [4.07, 48.3], [3.0, 48.4], [2.35, 48.86], [1.6, 49.1], [1.09, 49.44], [0.1, 49.45]],
  loire: [[4.22, 44.84], [4.07, 46.04], [3.16, 46.99], [2.4, 47.6], [1.9, 47.9], [0.69, 47.39], [-0.55, 47.35], [-1.55, 47.21], [-2.2, 47.27]],
  rhone: [[8.4, 46.6], [7.3, 46.2], [6.8, 46.4], [6.15, 46.2], [5.8, 45.95], [5.4, 45.8], [4.84, 45.76], [4.89, 44.93], [4.8, 43.95], [4.63, 43.68], [4.75, 43.35]],
  garonne: [[0.7, 42.8], [0.85, 43.1], [1.44, 43.6], [0.62, 44.2], [-0.57, 44.84], [-0.75, 45.2], [-1.1, 45.6]],
  rhin: [[8.7, 46.6], [9.4, 47.6], [7.59, 47.56], [7.75, 48.58], [8.27, 50.0], [7.6, 50.36], [6.96, 50.94], [6.0, 51.85], [4.1, 51.95]],
  thames: [[-2.03, 51.69], [-1.75, 51.68], [-1.25, 51.75], [-1.13, 51.6], [-0.97, 51.46], [-0.6, 51.49], [-0.3, 51.42], [-0.13, 51.5], [0.25, 51.47], [0.55, 51.5], [0.85, 51.5]],
  severn: [[-3.73, 52.49], [-3.32, 52.51], [-3.05, 52.68], [-2.75, 52.71], [-2.45, 52.62], [-2.38, 52.38], [-2.22, 52.19], [-2.25, 51.86], [-2.5, 51.7], [-2.75, 51.55], [-3.1, 51.4]],
  trent: [[-2.13, 53.1], [-1.95, 52.8], [-1.6, 52.8], [-1.15, 52.93], [-0.8, 53.1], [-0.77, 53.4], [-0.7, 53.7]],
  huanghe: [[96.0, 34.9], [98.5, 34.8], [100.5, 35.6], [101.7, 36.0], [103.8, 36.06], [105.2, 37.5], [106.3, 38.5], [107.0, 40.2], [109.8, 40.6], [111.2, 40.3],
    [110.6, 38.0], [110.4, 35.5], [110.3, 34.6], [113.6, 34.9], [115.4, 35.7], [117.0, 36.7], [119.0, 37.7]],
  zhujiang: [[103.8, 25.5], [105.5, 25.0], [107.2, 24.9], [108.6, 23.7], [109.5, 23.4], [111.3, 23.5], [112.5, 23.1], [113.3, 22.9], [113.6, 22.4]] };
const MOUNT = {
  himalaya: [[73, 35.5], [77, 33], [80, 30.5], [84, 28.5], [88, 27.8], [92, 27.8], [95, 28.5]],
  alpes: [[7.3, 44.1], [6.9, 45.0], [6.9, 45.9], [8, 46.4], [9.8, 46.5], [11.5, 47.0], [13.5, 47.2], [15.5, 47.5]],
  andes: [[-73.5, 9], [-76.5, 3], [-78.5, -2], [-77, -9], [-73, -14], [-69, -18], [-68.5, -25], [-70, -33], [-71.5, -40], [-72.8, -47], [-73.5, -52]],
  rocheuses: [[-128, 60], [-122, 54], [-116, 50], [-112, 46], [-110, 43], [-106.5, 39.5], [-106, 35.5]],
  atlas: [[-9.5, 30.5], [-7, 31.3], [-4.5, 32.8], [-1, 33.8], [2, 35.3], [5, 35.5], [9, 35.8]],
  falpes: [[7.5, 43.9], [6.8, 44.4], [6.6, 45.0], [6.9, 45.8], [6.8, 46.3]],
  pyrenees: [[-1.7, 43.2], [-0.6, 42.85], [0.7, 42.7], [1.7, 42.5], [2.9, 42.45]],
  mcentral: [[2.3, 44.6], [2.8, 45.5], [3.6, 45.3], [3.4, 44.6], [4.2, 45.0]],
  vosges: [[6.9, 47.7], [7.1, 48.1], [7.2, 48.5], [7.3, 48.9]],
  jura: [[5.6, 46.2], [6.1, 46.6], [6.6, 47.0], [7.1, 47.3]],
  corse: [[8.9, 41.75], [9.05, 42.1], [9.15, 42.4], [9.25, 42.7]],
  highlands: [[-5.7, 56.5], [-5.0, 56.8], [-4.3, 56.9], [-3.6, 57.0], [-3.0, 57.05], [-4.6, 57.6], [-5.0, 58.2]],
  pennines: [[-2.0, 53.0], [-1.95, 53.4], [-2.1, 53.8], [-2.25, 54.25], [-2.4, 54.7], [-2.45, 55.0]],
  galles: [[-4.08, 53.07], [-3.85, 52.75], [-3.75, 52.4], [-3.6, 52.1], [-3.45, 51.88]],
  tianshan: [[75, 40.5], [78, 41.5], [81, 42.3], [84, 43.2], [87, 43.4], [90, 43.3], [93, 43.1]],
  kunlun: [[76, 36.5], [79, 36], [82, 36], [86, 36], [90, 36], [94, 35.8], [98, 35.2]],
  qinling: [[104.5, 34.0], [106, 33.8], [107.5, 33.9], [109, 33.9], [110.5, 34.1]] };
// Seas around the United Kingdom and China: drawn under the land, so their edges can cross it; the open sea first,
// smaller seas on top of it.
const SEA = {
  atluk: [[-13, 47], [-13, 63], [2, 63], [-3, 58.7], [-6.2, 55.3], [-4.5, 52], [-5.7, 50.1], [-6.5, 47]],
  mernord: [[-3.2, 58.7], [-1, 61.5], [7, 61.5], [7, 52.5], [2.5, 51.05], [1.4, 51.15], [0.5, 52], [-1, 54], [-2.5, 56.5]],
  manche: [[-5.7, 50.1], [-4.5, 50.5], [-3, 50.75], [-1, 50.85], [0.5, 50.9], [1.5, 51.15], [2.5, 51.05], [1.4, 50.1], [-1.2, 49.1], [-2, 48.4], [-5.7, 48.4]],
  merirl: [[-6.2, 55.3], [-4.4, 55.3], [-2.7, 54.4], [-2.9, 53.3], [-4.2, 52.3], [-4.6, 52.0], [-6.4, 52.15], [-6.0, 53.5]],
  mersud: [[108, 22.5], [110.5, 21], [113.5, 22.2], [117, 23.4], [119.8, 25], [121.8, 25.3], [122.5, 22], [121.5, 17], [119, 12], [109, 10], [105.5, 14], [106.5, 19.5]],
  merest: [[121.9, 31.7], [124, 33.0], [126.4, 34.3], [129.6, 33.5], [131.5, 31], [129, 28], [125, 25.5], [121.8, 25.3], [120.6, 26.8], [121.6, 29.6]],
  merjaune: [[119.2, 34.6], [120.7, 36.3], [121.3, 37.8], [121.1, 38.9], [122.4, 40.4], [124.5, 40.0], [126.5, 37.2], [126.4, 34.3], [124, 33.0], [121.9, 31.7], [120.6, 32.6]],
  bohai: [[117.4, 38.0], [117.6, 39.3], [119.4, 40.3], [121.4, 41.0], [122.4, 40.4], [121.1, 38.9], [121.3, 37.8], [119.2, 37.0]] };
const DESERT = {
  sahara: [[-16, 21], [-13, 27], [-8, 30], [-2, 31], [5, 32], [10, 32.5], [15, 31], [20, 30.5], [25, 30.5], [30, 29], [33, 23], [35, 19], [33, 16], [25, 15.5], [15, 15], [5, 15.5], [-5, 16], [-16, 17]],
  arabie: [[36, 28], [39, 31], [45, 30], [48, 28], [51, 24], [56, 21], [55, 17], [48, 16], [43, 17], [40, 21]],
  gobi: [[95, 42], [100, 44.5], [105, 45], [111, 44.5], [114, 42.5], [110, 40.5], [104, 40.5], [98, 40]] };
const FEAT = {};
for (const [id, p] of Object.entries(CITY)) { const [x, y] = proj(p); FEAT[id] = { t: 'city', x: +x.toFixed(2), y: +y.toFixed(2) }; }
for (const [id, p] of Object.entries(RIVER)) FEAT[id] = { t: 'river', d: line(p) };
for (const [id, p] of Object.entries(MOUNT)) FEAT[id] = { t: 'mount', d: line(p) };
for (const [id, p] of Object.entries(DESERT)) FEAT[id] = { t: 'desert', d: zoneLL(p) };
for (const [id, p] of Object.entries(SEA)) FEAT[id] = { t: 'sea', d: zoneLL(p) };
FEAT.antarc = { t: 'desert', d: regions.find(r => r.id === 'aq').d };
FEAT.chaude = { t: 'zone', d: band(-23.4, 23.4) };
FEAT.temperee = { t: 'zone', d: band(23.4, 66.5) + band(-66.5, -23.4) };
FEAT.froide = { t: 'zone', d: band(66.5, 90) + band(-90, -66.5) };

// Flags: the countries named above (and Hong Kong), copied from flag-icons.
const FLAGS = Object.keys(NAMES).filter(k => k.length === 2 && !['af', 'am', 'an', 'as', 'eu', 'oc'].includes(k));
mkdirSync('flags', { recursive: true });
for (const f of readdirSync('flags')) if (!FLAGS.includes(f.replace(/\.svg$/, ''))) unlinkSync('flags/' + f);
for (const k of FLAGS) copyFileSync(flagDir + k + '.svg', `flags/${k}.svg`);

const out = { w: W, h: H, views, names: NAMES, capitals: CAPITALS, flags: FLAGS, oceans, oceans5, regions: regions.map(({ id, c, d }) => ({ id, c, d })), fr50, uk50, cn50, feat: FEAT };
writeFileSync('geo.js', '// Generated by tools/build-geo.mjs from Natural Earth (public domain). Do not edit by hand.\nwindow.GEO=' + JSON.stringify(out) + ';\n');
console.log(`geo.js: ${regions.length} shapes, ${Math.round(readFileSync('geo.js').length / 1024)} KB; ${FLAGS.length} flags`);
