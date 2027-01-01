// ART-44 (31/12, campagne de test du CP, A15) : dans une petite fenêtre d'ordinateur (1024×640) ou sur un petit téléphone,
// les touches ou les réponses de 21 exercices étaient sous le bas de l'écran. Joue l'ouverture de ces exercices de maths
// (le contenu inventé suffit : les questions sont fabriquées par l'app), plusieurs fois chacun, et échoue quand les
// réponses dépassent le bas de l'écran de plus de 60 px (une table de mots ne descend pas sous 80 % : elle peut défiler un peu).
//   node tools/check-tient.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';

const root = resolve(new URL('..', import.meta.url).pathname), S = JSON.stringify, bad = [];
const EX = [['count20', 'count', 'Compter les objets', 50], ['longueur', 'longueur', 'Les longueurs', 1], ['reperage', 'reperage', 'Se repérer', 1], ['donnees', 'donnees', 'Lire un tableau', 1],
  ['collection', 'collection', 'Faire une collection', 1], ['bourses', 'bourses', 'Comparer deux porte-monnaie', 1], ['quadrillage', 'quadrillage', 'Reproduire sur quadrillage', 1], ['alignes', 'alignes', 'Points alignés', 1]];
const SEED = {
  'devoirs-content': S({ sections: ['maths'], maths: { count: 10, exercises: EX.map(([id, type, title, max]) => ({ id, type, title, max })) } }),
  'devoirs.name': '"Léa"', 'devoirs.lvl.maths': '45', 'devoirs.grade': '"CP"', 'devoirs.ftue': S({ done: '2026-12-20', was: 'profil existant' }),
};
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const [W, H] of [[1024, 640], [360, 740], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: W, height: H }, reducedMotion: 'reduce' });
  p.on('pageerror', e => bad.push(`${W}×${H} : erreur JavaScript ${e.message}`));
  await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, SEED);
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
  const r = await p.evaluate(async EX => {
    const wait = ms => new Promise(f => setTimeout(f, ms)), out = [];
    document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); window.pendingReveals = () => {};
    for (const [id, , title] of EX) for (let k = 0; k < 3; k++) {
      location.hash = '#x'; await wait(30); location.hash = '#maths/exercice/' + id; await wait(700); document.querySelectorAll('#ftip,.gtip').forEach(x => x.remove()); scrollTo(0, 0); await wait(100);
      const a = [...document.querySelectorAll('#view :is(.pad,.choices,.gchoices,.trace)')].filter(e => e.getClientRects().length);
      if (!a.length) { out.push(`${title} : aucune réponse à l'écran, le contrôle ne voit rien`); break; }
      const over = Math.round(Math.max(...a.map(e => e.getBoundingClientRect().bottom)) - innerHeight); if (over > 60) out.push(`${title} : réponses ${over} px sous le bas de l'écran`);
    }
    return out;
  }, EX);
  bad.push(...[...new Set(r)].map(x => `${W}×${H} : ${x}`)); await p.close();
}
// « Lis un petit texte » avec les vrais textes (absents sur GitHub : partie sautée), dans une petite fenêtre d'ordinateur,
// au dernier niveau, où les textes sont les plus longs : les quatre réponses restent à l'écran (ART-44, suite)
const vrai = resolve(root, '../devoirs-data/content.json');
let textes = 0;
if (existsSync(vrai)) {
  const C = readFileSync(vrai, 'utf8'), p = await b.newPage({ viewport: { width: 1024, height: 640 }, reducedMotion: 'reduce' });
  p.on('pageerror', e => bad.push(`1024×640 : erreur JavaScript ${e.message}`));
  await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, { 'devoirs-content': C, 'devoirs.reset': S(JSON.parse(C).reset), 'devoirs.name': '"Léa"', 'devoirs.grade': '"CP"', 'devoirs.lect.fr-FR.texte': '40', 'devoirs.ftue': S({ done: '2026-12-20', was: 'profil existant' }) });
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => { const wait = ms => new Promise(f => setTimeout(f, ms)), out = [];
    document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); window.pendingReveals = () => {};
    for (let k = 0; k < 8; k++) { location.hash = '#x'; await wait(30); location.hash = '#lecture/exercice/fr|texte'; await wait(800); document.querySelectorAll('#ftip,.gtip').forEach(x => x.remove()); scrollTo(0, 0); await wait(60);
      const a = document.querySelector('#view :is(.lpics.tx,.lwords.tx)'); if (!a) continue; const over = Math.round(a.getBoundingClientRect().bottom - innerHeight);
      if (over > 0) out.push(`Lis un petit texte : réponses ${over} px sous le bas de l'écran`); }
    return out; });
  textes = 1; bad.push(...[...new Set(r)].map(x => `1024×640 : ${x}`)); await p.close();
}
// JEU-188 : en combat, les cartes hautes (Royaume-Uni, France) laissent les réponses à l'écran, sans devenir minuscules
const CARTES = { en: [['nations', 'which', 'eng'], ['fleuvesuk', 'which', 'thames'], ['villesuk', 'which', 'london'], ['uk', 'q', 'uk-pluie']], fr: [['massifs', 'which', 'falpes'], ['agglos', 'which', 'fparis'], ['monde', 'q', 'france-oc'], ['france', 'q', 'peu-hab']] };
const niv = o => Object.entries(o).map(([kind, items]) => ({ kind, items })), NIVEAUX = { levels: niv({ massifs: ['falpes', 'pyrenees', 'mcentral', 'jura'], agglos: ['fparis', 'lyon', 'marseille', 'lille'], monde: ['globe', 'planis', 'france-oc'], france: ['peu-hab', 'reunion'] }),
  debut: { en: niv({ nations: ['eng', 'sct', 'wls', 'nir'], fleuvesuk: ['thames', 'severn', 'trent'], villesuk: ['london', 'edinburgh', 'cardiff', 'belfast'], uk: ['uk-pluie', 'uk-froid'] }) } };
await Promise.all(Object.entries(CARTES).flatMap(([lang, qs]) => [[820, 1180], [390, 844]].map(async ([W, H]) => {
  const p = await b.newPage({ viewport: { width: W, height: H }, reducedMotion: 'reduce' }), ou = `${W}×${H}, combat de géographie (${lang})`;
  p.on('pageerror', e => bad.push(`${ou} : erreur JavaScript ${e.message}`));
  await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, { ...SEED, 'devoirs-content': S({ maths: { exercises: [] }, geo: NIVEAUX }), 'devoirs.lang': S(lang), 'devoirs.langs': lang === 'en' ? '["en-GB"]' : '["fr-FR"]', 'devoirs.lvl.geo': '2', 'devoirs.seen.geo': '99' });
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
  const r = await p.evaluate(async qs => { const wait = ms => new Promise(f => setTimeout(f, ms)), out = [], ote = () => document.querySelectorAll('.as-lock,#ftue,#reveal,#ftip,.gtip').forEach(x => x.remove());
    ote(); document.documentElement.classList.remove('as-locked'); window.pendingReveals = () => {}; location.hash = '#geo/test'; await wait(500); ote(); document.getElementById('fight')?.click(); await wait(700);
    for (const [k, f, id] of qs) { const q = makeGeo({ k, f, id, s: 7, upTo: 30 }); if (!q) { out.push(`${k} ${id} : question introuvable`); continue; } runChoice({ id: 'test', title: 'Test' }, [q, q], true, { cat: 'geo' }); await wait(500); ote(); scrollTo(0, 0);
      const a = [...document.querySelectorAll('#view .gc')], m = document.querySelector('#view .map'); if (!document.body.classList.contains('battle') || a.length < 2 || !m) { out.push(`${k} ${id} : pas de combat avec une carte et ses réponses`); continue; }
      const over = Math.round(Math.max(...a.map(e => e.getBoundingClientRect().bottom)) - innerHeight), h = Math.round(m.getBoundingClientRect().height); if (over > 0) out.push(`${k} ${id} : réponses ${over} px sous le bas de l'écran`); if (h < 150) out.push(`${k} ${id} : carte de ${h} px de haut, trop petite`); }
    return out; }, qs);
  bad.push(...r.map(x => `${ou} : ${x}`)); await p.close();
})));
// ART-58 : sur un iPad debout, le personnage du coin s'efface dès que ses cheveux toucheraient la grande réponse verte
// d'une correction sur deux lignes (le plan de la classe, en français et en anglais), et reste là sinon.
await Promise.all(['fr', 'en'].map(async lang => {
  const p = await b.newPage({ viewport: { width: 820, height: 1180 }, reducedMotion: 'reduce' }), ou = `820×1180, correction de géographie (${lang})`;
  p.on('pageerror', e => bad.push(`${ou} : erreur JavaScript ${e.message}`));
  await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, { ...SEED, 'devoirs-content': S({ maths: { exercises: [] }, geo: { levels: [{ kind: 'ecole', items: ['dessus'] }] } }), 'devoirs.lang': S(lang), 'devoirs.lvl.geo': '2' });
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => { const wait = ms => new Promise(f => setTimeout(f, ms)), ote = () => document.querySelectorAll('.as-lock,#ftue,#reveal,#ftip,.gtip').forEach(x => x.remove());
    ote(); document.documentElement.classList.remove('as-locked'); window.pendingReveals = () => {}; location.hash = '#geo/exercice'; await wait(500); ote();
    const q = makeGeo({ k: 'ecole', f: 'q', id: 'dessus', s: 7, upTo: 30 }); if (!q) return ['question introuvable'];
    runChoice({ id: 'x', title: 'X' }, [q, q], false, { cat: 'geo', mode: 'exercice' }); await wait(500); ote();
    const m = document.getElementById('mascot'), cur = [...document.querySelectorAll('#view .gc')]; if (!m.offsetWidth || cur.length < 2) return ['personnage ou réponses absents, le contrôle ne voit rien'];
    cur.find(x => !/haut|above/i.test(x.textContent)).click(); await wait(1000);
    const bg = document.querySelector('.fixc .bg'); if (!bg) return ['pas de correction affichée'];
    // le vrai texte, là où l'app le pose : il passe sous elle, elle s'efface ; plus haut, elle revient
    const touche = () => { const g = document.createRange(); g.selectNodeContents(bg); return [...g.getClientRects()].some(r => r.left < m.offsetLeft + m.offsetWidth * .88 && r.bottom > m.offsetTop + m.offsetHeight * .1 && r.top < m.offsetTop + m.offsetHeight); }, out = [];
    const c = bg.closest('.fixc');
    if (!touche()) out.push('texte pas sous le personnage, le contrôle ne voit rien'); else if (!m.classList.contains('peek')) out.push('le personnage cache la réponse verte');
    c.style.cssText = 'position:fixed;left:90px;right:90px;bottom:520px'; dispatchEvent(new Event('resize')); await wait(200); if (m.classList.contains('peek')) out.push('le personnage ne revient pas quand rien n’est sous lui');
    return out; });
  bad.push(...r.map(x => `${ou} : ${x}`)); await p.close();
}));
await b.close();
if (bad.length) { console.error('Réponses sous le bas de l\'écran :'); bad.forEach(x => console.error('  - ' + x)); process.exit(1); }
console.log(`Petits écrans : les réponses de ${EX.length} exercices de maths tiennent sur 3 formats (ordinateur 1024×640, deux téléphones)${textes ? ', et celles de « Lis un petit texte » en 1024×640' : ''} ; en combat, les cartes du Royaume-Uni et de la France laissent voir leurs réponses ; sur iPad debout, le personnage s'efface devant une longue correction.`);
