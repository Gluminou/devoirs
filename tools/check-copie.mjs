// TEC-66 (31/12, campagne de test du CP, A04 et A05) : une copie de sauvegarde vide était acceptée et effaçait la
// progression après confirmation ; une copie aux valeurs impossibles était acceptée et le jeu tombait en erreur.
// Reprend six copies (vide, sans données, abîmées, d'un autre enfant de la famille, bonne) par le même chemin que
// « Reprendre une copie » et vérifie que seule la bonne remplace la progression.
//   node tools/check-copie.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), errs = [];
const S = JSON.stringify, SEED = {
  'devoirs-content': S({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'Additions' }] } }),
  'devoirs.name': '"Léa"', 'devoirs.tests': S([{ a: 'maths', win: true, lvl: 0, ok: 10, n: 10, d: '2026-12-20' }]), 'devoirs.lvl.maths': '4',
  'devoirs.ftue': S({ done: '2026-12-20', was: 'profil existant' }),
};
const good = { ...SEED, 'devoirs.lvl.maths': '7', 'devoirs.name': '"Zoé"' }; delete good['devoirs-content'];
const CASES = [
  ['sans données', {}, false],
  ['seulement la remise à zéro', { 'devoirs.reset': '"2026-12-18-zero"' }, false],
  ['niveau qui n\'est pas un nombre', { ...good, 'devoirs.lvl.maths': '"abc"' }, false],
  ['niveau hors limites', { ...good, 'devoirs.lvl.maths': '100000' }, false],
  ['combats qui ne sont pas une liste', { ...good, 'devoirs.tests': '{"x":1}' }, false],
  ['valeur qui n\'est pas du texte', { ...good, 'devoirs.lvl.maths': 7 }, false],
  ['niveau abîmé d\'un autre enfant', { ...good, 'devoirs.@abcd.lvl.maths': 'null' }, false],
  ['bonne copie', good, true],
];
const p = await b.newPage();
p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(s => { if (!sessionStorage.__s) { for (const k in s) localStorage.setItem(k, s[k]); sessionStorage.__s = 1; } }, SEED);
await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
const bad = [];
for (const [name, data, take] of CASES) {
  await p.waitForTimeout(300); await p.waitForLoadState('load'); await p.waitForTimeout(300);
  const before = await p.evaluate(() => localStorage.getItem('devoirs.lvl.maths'));
  const r = await p.evaluate(async data => {
    const before = localStorage.getItem('devoirs.lvl.maths'), saved = [];
    // the families page path: mmCompte reads the file, the app checks it and restores it
    window.mmCompte = { local: true, connecte: () => true, ecran: () => {}, bkRead: () => Promise.resolve({ v: 1, app: 'devoirs', data }), bkSave: n => { saved.push(n); return Promise.resolve(n); }, bkList: () => Promise.resolve([]) };
    let shown = '', restored = '';
    try { await bkRead('fichier'); } catch (e) { shown = e.message; }
    try { await bkRestore('fichier'); restored = 'ok'; } catch (e) { restored = e.message; }
    const after = localStorage.getItem('devoirs.lvl.maths');
    return { before, after, shown, restored };
  }, data).catch(async () => { await p.waitForLoadState('load'); await p.waitForTimeout(500); return { before, after: await p.evaluate(() => localStorage.getItem('devoirs.lvl.maths')), shown: '', restored: 'rechargée' }; });
  const took = r.after !== r.before;
  if (take ? (r.shown || !took) : (!r.shown || took)) bad.push(`${name} : ${take ? 'refusée' : 'acceptée'} (message « ${r.shown} » « ${r.restored} », niveau ${r.before} -> ${r.after})`);
  if (!take && !/vide|abîmée|pas une copie/.test(r.shown)) bad.push(`${name} : message peu clair « ${r.shown} »`);
  // the good copy is the last one: the page reloads after it
}
await b.close();
if (errs.length) bad.push(...errs.map(e => 'erreur JavaScript : ' + e));
if (bad.length) { console.error('Copies de sauvegarde :'); bad.forEach(x => console.error('  - ' + x)); process.exit(1); }
console.log(`Copies de sauvegarde : ${CASES.length - 1} copies vides ou abîmées refusées sans toucher la progression, la bonne reprise.`);
