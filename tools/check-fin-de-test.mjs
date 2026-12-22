// The end of a Test, won and lost (lot of 22/12): « Terminer » must go back to the subject, and after a defeat the
// exercises that wake the monster must open. 4.135.0 lost both: the code was on the end of a « // » comment.
//   node tools/check-fin-de-test.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
p.on('pageerror', e => bad.push('erreur : ' + e.message));
await p.addInitScript(() => {
  if (localStorage.getItem('devoirs-content')) return;
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  set('devoirs-content', { sections: ['maths'], maths: { count: 10, exercises: [{ id: 'formes', type: 'formes', max: 10, title: 'Les formes' }] }, science: { questions: [] }, geo: {} });
  set('devoirs.reset', '2026-12-18-zero'); set('devoirs.lvl.maths', 60); set('devoirs.ftue', { done: '2026-01-01' });
});
const url = pathToFileURL(resolve(root, 'index.html')).href;
for (const win of [true, false]) {
  await p.goto(url + '#maths/test'); await p.reload(); await p.waitForTimeout(600);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); });
  const end = w => p.evaluate(w => { arenaStart('maths', level('maths'), ''); if (w) { battle.hp = 0; battle.dead = true; } else battle.wrong = [exList()[0].type];
    battleEnd(w ? 12 : 3, 15, () => {}, '#maths', ''); return !!document.querySelector('.cdlist [data-go]'); }, w);
  const nap = await end(win), name = win ? 'victoire' : 'défaite';
  if (!win && !nap) bad.push('défaite : aucun exercice proposé pour réveiller le monstre');
  if (nap) { await p.evaluate(() => document.querySelector('.cdlist [data-go]').click()); await p.waitForTimeout(200);
    if (!/^#maths\/exercice\//.test(await p.evaluate(() => location.hash))) bad.push(name + " : l'exercice qui réveille le monstre ne s'ouvre pas");
    await p.evaluate(() => { location.hash = '#maths/test'; }); await p.waitForTimeout(300); await end(win); }
  await p.evaluate(() => { const r = document.getElementById('reveal'); if (r) r.remove(); document.getElementById('done').click(); }); await p.waitForTimeout(200);
  const h = await p.evaluate(() => location.hash); if (h !== '#maths') bad.push(`${name} : « Terminer » ne revient pas à la matière (${h})`);
}
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Fin de Test : « Terminer » et les exercices de la sieste marchent, victoire et défaite.');
