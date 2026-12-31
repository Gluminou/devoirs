// TEC-66 (31/12, campagne de test du CP, A04 et A05) : une copie de sauvegarde vide était acceptée et effaçait la
// progression après confirmation ; une copie aux valeurs impossibles était acceptée et le jeu tombait en erreur.
// Reprend six copies (vide, sans données, abîmées, d'un autre enfant de la famille, bonne) par le même chemin que
// « Reprendre une copie » et vérifie que seule la bonne remplace la progression.
//   node tools/check-copie.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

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
  // TEC-66 rouverte par le lot 3 de ChatGPT (31/12) : ces trois copies étaient encore proposées
  ['niveau décimal', { ...good, 'devoirs.lvl.maths': '2.5' }, false],
  ['niveau négatif', { ...good, 'devoirs.lvl.maths': '-1' }, false],
  ['combat vide', { ...good, 'devoirs.tests': '[{}]' }, false],
  ['niveau trop haut', { ...good, 'devoirs.lvl.maths': '900' }, false],
  ['cadeaux qui ne sont pas une liste', { ...good, 'devoirs.got.maths': '{}' }, false],
  ['bonus qui ne sont pas une liste', { ...good, 'devoirs.plus.geo': '"x"' }, false],
  ['conseils vus qui ne sont pas une liste', { ...good, 'devoirs.guide': '{}' }, false],
  ['combat sans score', { ...good, 'devoirs.tests': '[{"a":"maths","d":"2026-12-30"}]' }, false],
  ['bonne copie avec un combat', { ...good, 'devoirs.lvl.maths': '5', 'devoirs.tests': '[{"id":"x","d":"2026-12-30","a":"maths","ok":12,"n":15,"lvl":3,"win":true}]', 'devoirs.ex.maths.add': '-1' }, true],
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
// TEC-69 (ChatGPT MM1-02) : dans la version familles, deux sauvegardes de la même seconde avaient le même nom, et trois
// pressions sur « Sauvegarder maintenant » effaçaient toutes les autres, celle de secours comprise.
{
  const src = readFileSync(resolve(root, 'familles.js'), 'utf8'), from = src.indexOf('  function bkSorte'), to = src.indexOf('  function bkRead');
  if (from < 0 || to < 0) bad.push('familles.js : bkSorte ou bkSave introuvable');
  else {
    const store = new Map(), L = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) }, parse = (t, d) => { try { return JSON.parse(t) ?? d; } catch (e) { return d; } };
    const { bkSave } = new Function('L', 'parse', 'tt', 'K_BK', 'GARDEES', src.slice(from, to) + '; return { bkSave };')(L, parse, x => x, 'bk', 3);
    await bkSave('2026-12-31-070000-auto.json', 'A'); await bkSave('2026-12-31-070100-avant-restauration.json', 'R');
    for (let i = 0; i < 4; i++) await bkSave('2026-12-31-070200-manuel.json', 'M' + i);
    const l = JSON.parse(store.get('bk')), names = l.map(x => x.name);
    if (new Set(names).size !== names.length) bad.push('sauvegardes de l\'appareil : deux du même nom ' + names.join(', '));
    if (!l.some(x => x.body === 'A') || !l.some(x => x.body === 'R')) bad.push('sauvegardes de l\'appareil : la sauvegarde automatique ou celle d\'avant restauration a été effacée par des sauvegardes à la main (' + names.join(', ') + ')');
    if (!['M3', 'M2', 'M1'].every((m, j) => l[j] && l[j].body === m)) bad.push('sauvegardes de l\'appareil : les trois dernières ne sont pas gardées en tête');
  }
}
if (errs.length) bad.push(...errs.map(e => 'erreur JavaScript : ' + e));
if (bad.length) { console.error('Copies de sauvegarde :'); bad.forEach(x => console.error('  - ' + x)); process.exit(1); }
console.log(`Copies de sauvegarde : ${CASES.length - 1} copies vides ou abîmées refusées sans toucher la progression, la bonne reprise ; sur l'appareil, chaque sauvegarde a son nom et celle de secours reste.`);
