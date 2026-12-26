// BIZ-55 : la version gratuite (les défis du jour, puis « À bientôt ») reste ÉTEINTE dans toutes les versions publiées,
// et, allumée (build --vente --gratuit), elle ferme les matières une fois les défis du jour finis, jamais avant, jamais
// pour une famille qui a acheté.
//   CHROME=/usr/bin/google-chrome node tools/check-gratuit.mjs
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = m => { console.error('check-gratuit : ' + m); process.exit(1); };
for (const f of ['index.html', 'familles.html']) {
  const s = readFileSync(join(root, f), 'utf8');
  if (!s.includes('const MM_GRATUIT=false;')) fail(`${f} doit garder « const MM_GRATUIT=false; » (aucun achat n'existe encore).`);
  if (s.includes('const MM_GRATUIT=true;')) fail(`${f} a la version gratuite allumée.`);
}
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.log('check-gratuit : fichiers vérifiés (playwright absent, écran non joué).'); process.exit(0); }
const http = await import('node:http');
const page0 = readFileSync(join(root, 'index.html'), 'utf8');
// the real content is private (devoirs-data, absent on GitHub): one maths exercise is enough for the day's challenges
const CP = join(root, '..', 'devoirs-data', 'content.json'), NOCP = process.env.SANS_CONTENU === '1' || !existsSync(CP);
const C = NOCP ? { reset: '2026-12-18-zero', sections: ['maths'], maths: { count: 10, exercises: [{ id: 'formes', type: 'formes', max: 10, title: 'Les formes' }] }, science: { questions: [] }, geo: {} }
  : JSON.parse(readFileSync(CP, 'utf8'));
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); const f = join(root, u === '/' ? 'index.html' : u);
  if (u === '/' || u === '/index.html') { r.setHeader('content-type', 'text/html'); return r.end(page0.replace('const MM_GRATUIT=false;', 'const MM_GRATUIT=true;')); }
  try { r.end(readFileSync(f)); } catch (e) { r.statusCode = 404; r.end(); }
});
await new Promise(f => srv.listen(0, '127.0.0.1', f));
const port = srv.address().port;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function essai(done, achat) {
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 } });
  await ctx.addInitScript(([c, d, a]) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear();
    localStorage.setItem('devoirs-content', c); const C = JSON.parse(c); localStorage.setItem('devoirs.reset', JSON.stringify(C.reset)); localStorage.setItem('gsync.key', 'x');
    localStorage.setItem('devoirs.petbonus', '1'); localStorage.setItem('devoirs.name', JSON.stringify('Léo'));
    window.__d = d; if (a) localStorage.setItem('devoirs.achat', 'true'); }, [JSON.stringify(C), done, achat]);
  const p = await ctx.newPage(); await p.route(/github|api\./, r => r.abort());
  await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForTimeout(1500);
  const r = await p.evaluate(d => { const m = missionToday(); if (!m) return { m: false };
    if (d) { m.done = m.list.map((_, i) => i); store.set('devoirs.mission', m); }
    location.hash = '#maths'; return { m: true, on: freeOn(), over: freeDayOver() }; }, done);
  await p.waitForTimeout(800); r.bye = await p.$('.freebye') !== null; if (r.bye && process.env.SHOT) { await p.evaluate(() => document.querySelectorAll('body > *').forEach(e => { if (/Connectez-vous/.test(e.textContent) && !e.querySelector('#view')) e.remove(); })); await p.waitForTimeout(400); } if (r.bye && process.env.SHOT) await p.screenshot({ path: process.env.SHOT }); await ctx.close(); return r;
}
const a = await essai(false, false), z = await essai(true, false), y = await essai(true, true);
await b.close(); srv.close();
if (!a.m || !z.m) fail('pas de défis du jour sur le profil d\'essai : ' + JSON.stringify({ a, z }));
if (a.bye) fail('allumée, la page « À bientôt » vient avant la fin des défis.');
if (!z.bye) fail('allumée, les défis finis, Maths reste ouvert : ' + JSON.stringify(z));
if (y.bye) fail('une famille qui a acheté est limitée.');
console.log('Version gratuite (BIZ-55) : éteinte dans index.html et familles.html ; allumée, Maths se ferme après les défis du jour seulement, jamais après un achat.');
