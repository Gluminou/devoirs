// JEU-158 (Glums, 27/12): the ceremony of a diploma is never skipped. « Jouer ! » under a mini-game left the victory for
// good: the diploma was won but its screen never came. Now it comes before the game opens, or on home if the app was shut,
// once only; « Voir mes diplômes » on the first one does not lose the grand one that follows.
//   node tools/check-diplome.mjs [index.html]        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join, normalize, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
// served, never read from file://: there Chrome may lose the last writes of localStorage when the page opens again (measured
// on 28 December 2026: about half of the runs under load, none of 16 once served), and the check failed for nothing
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = createServer((q, r) => {
  const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/${process.argv[2] || 'index.html'}`;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const CONTENT = { sections: ['maths'], maths: { exercises: [{ id: 'addition', type: 'addition', title: 'Additions' }] }, science: { questions: [] }, geo: { levels: [] } };
const is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${what} : ${JSON.stringify(got)} au lieu de ${JSON.stringify(want)}`); };
// a CP child in front of the class boss of maths (monster 24, whose present is the next levels of the game)
async function child() {
  const p = await (await b.newContext({ viewport: { width: 820, height: 1180 }, reducedMotion: 'reduce' })).newPage();
  p.on('pageerror', e => bad.push('erreur ' + e.message));
  await p.addInitScript(s => { if (localStorage.getItem('devoirs-content')) return; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); },
    { 'devoirs-content': CONTENT, 'devoirs.reset': '2026-12-18-zero', 'devoirs.fusion': 1, 'devoirs.ladder': 17, 'devoirs.ftue': { done: '2026-01-01' }, 'devoirs.name': 'Léo', 'devoirs.grade': 'CP', 'devoirs.langs': ['fr-FR'], 'devoirs.lvl.maths': 23, 'devoirs.seen.maths': 23 });
  await load(p); return p;
}
const load = async p => { await p.goto(url); await p.reload(); await p.waitForTimeout(500); await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); }); };
const wait = (p, sel, ms = 4000) => p.waitForSelector(sel, { state: 'attached', timeout: ms }).then(() => true, () => false);
const tap = (p, id) => p.evaluate(id => document.getElementById(id).click(), id);
const boss = async p => { await p.evaluate(() => { location.hash = '#maths/test'; }); await p.waitForTimeout(200);
  await p.evaluate(() => { battle = { cat: 'maths', L: level('maths'), dead: true, hits: [], run: { p: 0 } }; battleEnd(12, 15, () => {}, '#maths', ''); });
  await wait(p, '#reveal'); await p.evaluate(() => document.getElementById('reveal').dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))); };
const shown = p => p.evaluate(() => document.querySelectorAll('#dipshow').length), title = p => p.evaluate(() => (document.querySelector('#dipshow .diptitle') || {}).textContent || '');
const hash = p => p.evaluate(() => location.hash), due = p => p.evaluate(() => store.get('devoirs.dipdue', null));

await Promise.all([
  (async () => { // « Jouer ! »: the diploma, then the game, then nothing more on home
    const p = await child(); await boss(p); is('cadeau du boss', await p.evaluate(() => document.getElementById('reveal').className.includes('k-mini')), true);
    await tap(p, 'rtry'); is('« Jouer ! » : le diplôme', await wait(p, '#dipshow'), true); if (!await shown(p)) return;
    await tap(p, 'dipok'); await p.waitForTimeout(700); is('puis le jeu', await hash(p), '#minijeux/bouboules');
    await p.evaluate(() => { location.hash = '#'; }); await p.waitForTimeout(1500); is("une seule fois, rien sur l'accueil", await shown(p), 0); })(),
  (async () => { // the usual way: the last page of the victory, the diploma, once
    const p = await child(); await boss(p); await tap(p, 'rok'); is('« Plus tard » : le diplôme', await wait(p, '#dipshow'), true); if (!await shown(p)) return;
    await tap(p, 'dipok'); await p.waitForTimeout(500); is('la page de victoire reste', await p.evaluate(() => !!document.querySelector('.vicend')), true); await tap(p, 'done');
    await p.evaluate(() => { location.hash = '#'; }); await p.waitForTimeout(1500); is('« Plus tard » : une seule fois', await shown(p), 0); })(),
  (async () => { // the app shut before the ceremony: it comes on home, once
    const p = await child(); await boss(p); await load(p);
    // JEU-181: the scene of the present was cut: it comes back first, then the diploma
    is('app fermée : la scène du cadeau revient', await wait(p, '#reveal'), true); await p.evaluate(() => document.getElementById('reveal').dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))); await p.waitForTimeout(3500); await tap(p, 'rok').catch(() => {});
    is("app fermée : le diplôme sur l'accueil", await wait(p, '#dipshow'), true); if (!await shown(p)) return;
    await tap(p, 'dipok'); await p.waitForTimeout(400); await load(p); await p.waitForTimeout(1500); is('app fermée : une seule fois', [await shown(p), await due(p)], [0, []]); })(),
  (async () => { // the grand diploma follows even when she goes to see the first one
    const p = await child(); await p.evaluate(() => { dipList().filter(x => !x.grand && x.k === 'CP' && x.cat !== 'maths').forEach(x => store.set('devoirs.diplomas', { ...dipAll(), [x.id]: today() })); });
    await boss(p); await tap(p, 'rtry'); if (!await wait(p, '#dipshow')) { bad.push('grand diplôme : pas de cérémonie'); return; }
    is('le diplôme de la matière', await title(p), 'Diplôme'); await tap(p, 'dipsee'); await p.waitForTimeout(500); is('sa page', await hash(p), '#diplomes');
    await p.evaluate(() => { location.hash = '#'; }); await wait(p, '#dipshow'); is("le grand, de retour sur l'accueil", await title(p), 'Grand diplôme'); })(),
]);
await b.close(); srv.close();
if (bad.length) { console.error('check-diplome :\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('check-diplome : la cérémonie du diplôme vient toujours, une seule fois.');
