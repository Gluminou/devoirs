// LOC-22 (31/12/2026) : après un passage du français à l'anglais, la page Reading disait « Well done! You have beaten
// 9 monsters » alors que la ligne juste en dessous affichait « English · 0 beaten ». Le bravo de Lecture et d'Orthographe
// ne compte plus que les langues montrées sur la page. Ce contrôle pose 9 monstres de Lecture en français, garde
// seulement l'anglais, et lit la phrase du haut de la page.
//   node tools/check-bravo-langue.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
// served over http: on file://, Chrome sometimes loses localStorage at the reload, and the page came back in French (seen on GitHub, 01/01/2027)
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', json: 'application/json', svg: 'image/svg+xml' };
const srv = createServer(async (q, r) => { const f = resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); try { if (!f.startsWith(root)) throw 0; const d = await readFile(f); r.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ctx = await b.newContext({ viewport: { width: 900, height: 900 } }), p = await ctx.newPage();
p.on('pageerror', e => bad.push('erreur JavaScript ' + e.message));
await p.addInitScript(() => { if (localStorage.getItem('devoirs.name')) return;
  localStorage.setItem('devoirs-content', JSON.stringify({ sections: ['maths', 'orthographe', 'lecture'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'A' }] }, dictee: { langs: ['fr-FR', 'en-GB', 'zh-CN'] } }));
  localStorage.setItem('devoirs.name', '"Mia"'); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); localStorage.setItem('devoirs.langs', '["fr-FR"]'); });
await p.goto(url + '#'); await p.waitForFunction(() => typeof beaten === 'function' && typeof catLangs === 'function', null, { timeout: 60000 });
const before = await p.evaluate(() => { store.set(lvlKey('lecture', 'fr-FR'), 9); return { fr: gotN('lecture', 'fr-FR'), both: beaten('lecture') }; });
// l'app passe en anglais, comme après le choix de la langue (langFollow) : la Lecture ne garde que l'anglais
await p.evaluate(() => { store.set('devoirs.langs', ['en-GB']); store.set('devoirs.lang', 'en'); });
await p.reload(); await p.waitForFunction(() => typeof beaten === 'function' && UIL === 'en', null, { timeout: 60000 });
const after = await p.evaluate(() => ({ shown: catLangs('lecture'), en: beaten('lecture'), enRow: gotN('lecture', 'en-GB'), fr: gotN('lecture', 'fr-FR') }));
const r = { fr: before.fr, both: before.both, shown: after.shown, en: after.en, enRow: after.enRow, frKept: after.fr };
if (r.fr < 1) bad.push('le profil de départ ne compte aucun monstre de Lecture en français (' + JSON.stringify(r) + ')');
if (r.both !== r.fr) bad.push('français seul : le bravo compte ' + r.both + ' au lieu de ' + r.fr);
if (r.frKept !== r.fr) bad.push('les monstres battus en français ne sont plus comptés dans leur langue (' + JSON.stringify(r) + ')');
if (r.en !== r.enRow) bad.push('anglais seul : le bravo compte ' + r.en + ' monstres, la ligne de l\'anglais ' + r.enRow + ' (' + JSON.stringify(r.shown) + ')');
await b.close(); srv.close();
if (bad.length) { console.error('Bravo de Lecture et d\'Orthographe, ' + bad.length + ' problème(s) :\n  - ' + bad.join('\n  - ')); process.exit(1); }
console.log('Bravo de Lecture et d\'Orthographe : il ne compte que les langues montrées sur la page (' + r.fr + ' monstres en français, ' + r.en + ' en anglais seul).');
