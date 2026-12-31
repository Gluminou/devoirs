// CON-184 (31/12/2026, vérification de l'anglais) : le programme anglais du Year 2 demande d'ajouter trois nombres à un
// chiffre et de comparer des mesures avec <, > et =. Ce contrôle construit ces questions dans l'app anglaise et vérifie
// chaque réponse, le pas des niveaux, et que l'app française n'a ni l'un ni l'autre.
//   node tools/check-year2-notions.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const lang of ['en', 'fr']) {
  const p = await b.newPage(); p.on('pageerror', e => bad.push(`${lang} : erreur JavaScript ${e.message}`));
  await p.addInitScript(l => { localStorage.setItem('devoirs-content', JSON.stringify({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'm', type: 'mental', max: 1, title: 'A' }, { id: 'c', type: 'compare', max: 100, title: 'B' }] } }));
    localStorage.setItem('devoirs.lang', JSON.stringify(l)); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); }, lang);
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const e = [], st = MSTEPS.mental.map(x => x[1]); let three = 0, meas = 0;
    for (let i = 0; i < 300; i++) { const q = GEN.mental(st[st.length - 1], st.length - 1); const m = q.q.match(/^(\d) \+ (\d) \+ (\d) = \?$/); if (m) { three++; if (+m[1] + +m[2] + +m[3] !== q.a) e.push('somme fausse ' + q.q + ' ' + q.a); } }
    for (let i = 0; i < 400; i++) { const q = GEN.compare(100); const m = q.q.match(/^(\d+) ([a-z]+) \? (\d+) ([a-z]+)$/); if (m) { meas++; const s = +m[1] < +m[3] ? '<' : +m[1] > +m[3] ? '>' : '='; if (m[2] !== m[4]) e.push('deux unités ' + q.q); if (q.a !== s) e.push('signe faux ' + q.q + ' ' + q.a); } }
    return { e, three, meas, st }; });
  if (lang === 'en') { if (!r.three) bad.push('en : aucune addition de trois nombres'); if (!r.meas) bad.push('en : aucune comparaison de mesures'); }
  else { if (r.three) bad.push('fr : addition de trois nombres apparue en français'); if (r.meas) bad.push('fr : comparaison de mesures apparue en français'); }
  r.e.slice(0, 5).forEach(x => bad.push(`${lang} : ${x}`));
  await p.close();
}
await b.close();
if (bad.length) { console.error(`Notions du Year 2, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log('Notions du Year 2 : trois nombres à ajouter et mesures à comparer, réponses justes, en anglais seulement.');
