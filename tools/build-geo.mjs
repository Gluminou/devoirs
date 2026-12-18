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
};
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

// Ocean zones for taps, drawn under the land: boxes in longitude and latitude, curved by the projection.
const box = (lo1, lo2, la1, la2) => { const pts = [], s = 12;
  for (let k = 0; k <= s; k++) pts.push([lo1 + (lo2 - lo1) * k / s, la1]);
  for (let k = 0; k <= s; k++) pts.push([lo2, la1 + (la2 - la1) * k / s]);
  for (let k = 0; k <= s; k++) pts.push([lo2 - (lo2 - lo1) * k / s, la2]);
  for (let k = 0; k <= s; k++) pts.push([lo1, la2 - (la2 - la1) * k / s]);
  return 'M' + pts.map(p => proj(p).map(v => v.toFixed(1)).join(',')).join('L') + 'Z'; };
const oceans = [
  { id: 'pac', d: box(-179.9, -78, -60, 58) + box(145, 179.9, -60, 58) + box(118, 145, 0, 45) },
  { id: 'atl', d: box(-80, -8, 5, 65) + box(-55, 14, -60, 5) },
  { id: 'ind', d: box(40, 118, -60, 22) },
];
// Zoomed views: a box in longitude and latitude, as an SVG viewBox.
const view = (lo1, lo2, la1, la2) => { const p = [[lo1, la1], [lo2, la1], [lo1, la2], [lo2, la2], [(lo1 + lo2) / 2, la1], [(lo1 + lo2) / 2, la2]].map(x => proj(x));
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys);
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y].map(v => +v.toFixed(1)); };
const views = { world: [0, 0, W, H], europe: view(-12, 32, 35, 63), asie: view(88, 150, -10, 48) };

// Flags: the countries named above (and Hong Kong), copied from flag-icons.
const FLAGS = Object.keys(NAMES).filter(k => k.length === 2 && !['af', 'am', 'an', 'as', 'eu', 'oc'].includes(k));
mkdirSync('flags', { recursive: true });
for (const f of readdirSync('flags')) if (!FLAGS.includes(f.replace(/\.svg$/, ''))) unlinkSync('flags/' + f);
for (const k of FLAGS) copyFileSync(flagDir + k + '.svg', `flags/${k}.svg`);

const out = { w: W, h: H, views, names: NAMES, flags: FLAGS, oceans, regions: regions.map(({ id, c, d }) => ({ id, c, d })) };
writeFileSync('geo.js', '// Generated by tools/build-geo.mjs from Natural Earth (public domain). Do not edit by hand.\nwindow.GEO=' + JSON.stringify(out) + ';\n');
console.log(`geo.js: ${regions.length} shapes, ${Math.round(readFileSync('geo.js').length / 1024)} KB; ${FLAGS.length} flags`);
