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
      const a = [...document.querySelectorAll('#view :is(.pad,.choices,.gchoices)')].filter(e => e.getClientRects().length);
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
await b.close();
if (bad.length) { console.error('Réponses sous le bas de l\'écran :'); bad.forEach(x => console.error('  - ' + x)); process.exit(1); }
console.log(`Petits écrans : les réponses de ${EX.length} exercices de maths tiennent sur 3 formats (ordinateur 1024×640, deux téléphones)${textes ? ', et celles de « Lis un petit texte » en 1024×640' : ''}.`);
