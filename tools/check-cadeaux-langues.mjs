// LOC-16 (31/12/2026, vérification de l'anglais) : à chaque cadeau gagné, les boutons restaient en français dans l'app
// anglaise ou chinoise (« Voir mon album », « Super ! », « Je le garde ! », « Il me suit ! », « Plus tard »). Ouvre la
// scène de chaque sorte de cadeau en anglais et en chinois, et échoue si un titre ou un bouton reste en français.
//   node tools/check-cadeaux-langues.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const FR = /Voir mon album|Super !|Je le garde|Il me suit|Plus tard|Nouve|Jouer !|Je le choisis/;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let vus = 0;
for (const lang of ['en', 'zh']) {
  const p = await b.newPage(); p.on('pageerror', e => bad.push(`${lang} : erreur JavaScript ${e.message}`));
  await p.addInitScript(l => { localStorage.setItem('devoirs-content', JSON.stringify({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'A' }] } }));
    localStorage.setItem('devoirs.name', '"Mia"'); localStorage.setItem('devoirs.lang', JSON.stringify(l)); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); }, lang);
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => { const w = ms => new Promise(f => setTimeout(f, ms)), seen = {}, out = []; document.querySelectorAll('.as-lock,#ftue').forEach(x => x.remove());
    for (let v = 1; v < 60; v++) { const R = rewardOf('maths', v); if (!R || seen[R.kind]) continue; seen[R.kind] = 1; document.querySelectorAll('#reveal').forEach(x => x.remove());
      gearReveal('maths', v); await w(250); const el = document.querySelector('#reveal'); if (el) out.push([R.kind, [...el.querySelectorAll('.rtitle,.rbtns button')].map(x => x.textContent.trim())]); }
    return out; });
  for (const [k, t] of r) { vus++; const f = t.filter(x => FR.test(x)); if (f.length) bad.push(`${lang}, ${k} : ${f.join(', ')}`); }
  await p.close();
}
await b.close();
if (!vus) bad.push('aucune scène de cadeau ouverte : le contrôle ne voit rien');
if (bad.length) { console.error(`Cadeaux dans les autres langues, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log(`Cadeaux dans les autres langues : ${vus} scènes en anglais et en chinois, aucun titre ni bouton en français.`);
