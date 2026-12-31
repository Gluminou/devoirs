// TEC-61 (31 décembre 2026) : quand l'appareil refuse une sauvegarde, le parent est prévenu (marque sur « Parents », carte en
// haut de l'Espace parents), l'enfant ne voit aucun message, et ce qui a été refusé est réécrit dès que la place revient.
//
//   node tools/check-sauvegarde-refusee.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const srv = createServer((q, r) => { const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'Content-Type': types[(/\.\w+$/.exec(f) || [''])[0]] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const SEED = {
  'devoirs-content': JSON.stringify({ sections: ['maths', 'geo', 'science'], science: { questions: [] }, geo: {}, maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'Additions' }] } }),
  'devoirs.name': '"Léa"', 'devoirs.avatar': '{"genre":"f","hair":"queue"}', 'devoirs.ftue': JSON.stringify({ done: '2026-12-20', was: 'profil existant' }), 'devoirs.guide': '["mesdefis"]', 'devoirs.essai': '3',
};
// muet = l'appareil prend la valeur sans rien dire puis rend l'ancienne (vu dans Safari) ; sinon il est plein et lève une erreur
const run = async (nom, muet, viewport) => {
  const ctx = await b.newContext({ viewport, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await ctx.newPage(), ok = (c, m) => { if (!c) bad.push(`${nom} : ${m}`); };
  p.on('pageerror', e => ok(false, `erreur JavaScript : ${e.message}`)); p.setDefaultTimeout(8000);
  await p.addInitScript(s => { if (!localStorage.getItem('devoirs.name')) for (const k in s) localStorage.setItem(k, s[k]); sessionStorage.setItem('mm.pgate', String(Date.now()));
    const vrai = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (window.__muet && this === localStorage && String(k).startsWith('devoirs.')) return; return vrai.call(this, k, v); }; }, SEED);
  const url = `http://127.0.0.1:${srv.address().port}/index.html`; let fois = 0;
  const ouvrir = async () => { await p.goto(url + '?' + fois++); await p.evaluate(() => { document.querySelectorAll('.as-lock,#ftue').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); HOMEKEEP = {}; location.hash = ''; route(); }); await p.waitForTimeout(500); };
  const marque = () => p.locator('#parbtn .sfmark').count(), carte = async t => { await p.evaluate(t => go('#espace' + t), t || ''); await p.waitForTimeout(200); return p.locator('#sfcard').count(); };
  const accueil = async () => { await p.evaluate(() => go('#')); await p.waitForTimeout(200); };
  await ouvrir(); await p.evaluate(() => store.set('devoirs.essai', 4)); ok(await marque() === 0 && await carte() === 0, 'prévenu alors que tout est enregistré'); await accueil();
  // l'appareil n'a plus un caractère de libre
  const refuser = () => p.evaluate(muet => { if (muet) { window.__muet = true; return; } let n = 1 << 22, s = localStorage.getItem('plein') || ''; while (n >= 1) { try { localStorage.setItem('plein', s + 'x'.repeat(n)); s += 'x'.repeat(n); } catch (e) { n >>= 1; } } }, muet);
  await refuser(); await p.evaluate(() => { store.set('devoirs.essai', 5); store.set('devoirs.tests', Array.from({ length: 50 }, (_, i) => ({ id: 't' + i }))); });
  ok(await marque() === 1, 'pas de marque sur « Parents » après un refus');
  const vu = await p.evaluate(() => [...document.querySelectorAll('#view,#reveal,#ftip')].map(x => (/.*(enregistre|sauvegarde).*/i.exec(x.innerText) || [''])[0]).join('')); ok(!vu, `l'enfant voit un message sur l'accueil : ${vu}`);
  for (const t of ['', '/matieres', '/reglages']) ok(await carte(t) === 1 && await p.locator('#sfok').count() === 0, `pas de carte dans l'Espace parents (${t || 'semaine'})`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "l'Espace parents déborde en largeur");
  if (process.env.IMAGES) { await carte(); await p.screenshot({ path: `${process.env.IMAGES}/${muet ? 'muet' : 'plein'}-carte.png` }); await accueil(); await p.screenshot({ path: `${process.env.IMAGES}/${muet ? 'muet' : 'plein'}-accueil.png` }); await carte(); }
  // la place revient, le jeu resté ouvert : tout est réécrit, plus rien à dire, même après une autre ouverture
  await p.evaluate(() => { window.__muet = false; localStorage.removeItem('plein'); saveAgain(); }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => localStorage.getItem('devoirs.essai') === '5' && JSON.parse(localStorage.getItem('devoirs.tests')).length === 50), 'ce qui a été refusé n\'est pas réécrit');
  ok(await p.locator('#sfcard').count() === 0, 'la carte reste alors que tout est enregistré'); await accueil(); ok(await marque() === 0, 'la marque reste alors que tout est enregistré');
  // refusé, puis l'app est fermée : le parent l'apprend à la prochaine ouverture, jusqu'à « J'ai compris »
  await refuser(); await p.evaluate(() => store.set('devoirs.tests', Array.from({ length: 90 }, (_, i) => ({ id: 't' + i })))); await p.evaluate(() => localStorage.removeItem('plein')); await ouvrir();
  ok(await marque() === 1 && await carte() === 1 && await p.locator('#sfok').count() === 1, 'app fermée après un refus : le parent n\'est pas prévenu ensuite');
  if (process.env.IMAGES) await p.screenshot({ path: `${process.env.IMAGES}/${muet ? 'muet' : 'plein'}-apres.png` });
  await p.waitForTimeout(700); await p.tap('#sfok'); await p.waitForTimeout(200); ok(await p.locator('#sfcard').count() === 0, '« J\'ai compris » ne ferme pas la carte'); await ouvrir(); ok(await marque() === 0, '« J\'ai compris » : la marque revient');
  // une valeur plus récente (autre appareil) n'est jamais écrasée par une ancienne sauvegarde en attente
  await p.evaluate(() => { localStorage.removeItem('plein'); window.__muet = false; }); if (muet) { await p.evaluate(() => { window.__muet = true; store.set('devoirs.essai', 6); window.__muet = false; localStorage.setItem('devoirs.essai', '9'); saveAgain(); });
    ok(await p.evaluate(() => localStorage.getItem('devoirs.essai')) === '9' && await marque() === 0, 'une sauvegarde en attente écrase une valeur plus récente'); }
  await ctx.close();
};
await Promise.all([run('appareil plein, iPad', false, { width: 1180, height: 820 }), run('refus muet, téléphone', true, { width: 390, height: 844 })]).catch(e => bad.push(e.message.split('\n').slice(0, 3).join(' ')));
await b.close(); srv.close();
if (bad.length) { console.error(`Sauvegarde refusée, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log('Sauvegarde refusée : le parent est prévenu, l\'enfant ne voit rien, et tout est réécrit quand la place revient.');
