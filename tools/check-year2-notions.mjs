// CON-184 (31/12/2026, vérification de l'anglais) : le programme anglais du Year 2 demande d'ajouter trois nombres à un
// chiffre et de comparer des mesures avec <, > et =. Ce contrôle construit ces questions dans l'app anglaise et vérifie
// chaque réponse, le pas des niveaux, et que l'app française n'a ni l'un ni l'autre.
// CON-177 : les pence (faire une somme, compter, même somme avec d'autres pièces, rendre la monnaie).
//   node tools/check-year2-notions.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const lang of ['en', 'fr']) {
  const p = await b.newPage(); p.on('pageerror', e => bad.push(`${lang} : erreur JavaScript ${e.message}`));
  await p.addInitScript(l => { localStorage.setItem('devoirs-content', JSON.stringify({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'm', type: 'mental', max: 1, title: 'A' }, { id: 'c', type: 'compare', max: 100, title: 'B' }, { id: 'p', type: 'cents', max: 1, title: 'C' }] } }));
    localStorage.setItem('devoirs.lang', JSON.stringify(l)); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); }, lang);
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const e = [], st = MSTEPS.mental.map(x => x[1]); let three = 0, meas = 0;
    for (let i = 0; i < 300; i++) { const q = GEN.mental(st[st.length - 1], st.length - 1); const m = q.q.match(/^(\d) \+ (\d) \+ (\d) = \?$/); if (m) { three++; if (+m[1] + +m[2] + +m[3] !== q.a) e.push('somme fausse ' + q.q + ' ' + q.a); } }
    for (let i = 0; i < 400; i++) { const q = GEN.compare(100); const m = q.q.match(/^(\d+) ([a-z]+) \? (\d+) ([a-z]+)$/); if (m) { meas++; const s = +m[1] < +m[3] ? '<' : +m[1] > +m[3] ? '>' : '='; if (m[2] !== m[4]) e.push('deux unités ' + q.q); if (q.a !== s) e.push('signe faux ' + q.q + ' ' + q.a); } }
    // CON-177: pence. Every amount is recomputed from the coins drawn; the purse can pay it; one purse only is right.
    const coins = h => [...h.matchAll(/aria-label="(\d+)p"/g)].map(x => +x[1]), sum = a => a.reduce((x, y) => x + y, 0), kinds = {}, keys = {};
    let steps = MSTEPS.cents.filter(x => x[1] <= 100);
    for (const [, m] of steps) for (let i = 0; i < 1500; i++) { const q = GEN.cents(m, i % 2 ? 10 : 0), c = q.k[0], id = m + c; kinds[id] = (kinds[id] || 0) + 1; (keys[id] = keys[id] || new Set()).add(q.k);
      if (/undefined|NaN|€/.test(JSON.stringify(q))) e.push('texte abîmé ' + q.k);
      if (q.money) { const s = new Set([0]); q.money.purse.forEach(v => [...s].forEach(x => s.add(x + v))); if (!s.has(q.a) || q.a > m) e.push('somme impossible ' + q.k); }
      else if (c === 'h') { if (sum(coins(q.html)) !== q.a || q.a > m) e.push('total faux ' + q.k); }
      else if (c === 'c') { const p = +q.html.match(/tag">(\d+)p/)[1]; if (sum(coins(q.html)) - p !== q.a || q.a < 1) e.push('monnaie fausse ' + q.k); }
      else { const [ref, ...P] = q.html.split('class="pm '), t = sum(coins(ref)), ok = P.map((x, j) => sum(coins(x)) === t ? j : -1).filter(j => j >= 0);
        if (P.length !== 4 || ok.length !== 1 || q.choices[ok[0]] !== q.a) e.push('porte-monnaie faux ' + q.k); } }
    return { e, three, meas, st, steps: steps.length, kinds: Object.keys(kinds).length, few: Object.keys(keys).filter(k => keys[k].size < 8) }; });
  if (lang === 'en') { if (!r.three) bad.push('en : aucune addition de trois nombres'); if (!r.meas) bad.push('en : aucune comparaison de mesures');
    if (r.steps !== 2 || r.kinds !== 8) bad.push(`en : pence, ${r.steps} pas et ${r.kinds} sortes de questions au lieu de 2 et 8`); if (r.few.length) bad.push('en : pence, moins de 8 questions : ' + r.few); }
  else { if (r.three) bad.push('fr : addition de trois nombres apparue en français'); if (r.meas) bad.push('fr : comparaison de mesures apparue en français'); if (r.steps) bad.push('fr : pence apparus en français'); }
  r.e.slice(0, 5).forEach(x => bad.push(`${lang} : ${x}`));
  await p.close();
}
await b.close();
if (bad.length) { console.error(`Notions du Year 2, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log('Notions du Year 2 : trois nombres à ajouter, mesures à comparer et pence, réponses justes, en anglais seulement.');
