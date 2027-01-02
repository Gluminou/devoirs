// JEU-213 (Glums, 2/1/2027) : la Lecture a son combat de placement, comme les autres matières. Joué au clic, du premier écran à
// « On commence ici ! » : tout juste, tout faux (arrêt après quatre erreurs de suite), coupé puis repris. Aucun cadeau, aucun
// monstre compté comme battu. Un enfant qui a déjà commencé la Lecture garde son niveau et n'en voit jamais.
//   node tools/check-placement-lecture.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
// served, not opened as a file: Chrome can lose the saved fight of a file:// page at a reload when several are open
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = createServer((q, r) => { const f = resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); (f.startsWith(root) ? readFile(f) : Promise.reject()).then(d => r.writeHead(200, { 'Content-Type': TYPE[extname(f)] || 'application/octet-stream' }).end(d), () => r.writeHead(404).end()); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${what} : ${JSON.stringify(got)} au lieu de ${JSON.stringify(want)}`); };
const ready = async p => { await p.waitForTimeout(500); await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); speak = () => Promise.resolve(true); gribSpeak = () => Promise.resolve(true); }); };
async function child(extra) {
  const p = await b.newPage({ viewport: { width: 820, height: 1180 } });
  p.on('pageerror', e => bad.push('erreur ' + e.message));
  await p.addInitScript(s => { if (localStorage.getItem('devoirs-content')) return; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); },
    { 'devoirs-content': {}, 'devoirs.reset': '2026-12-18-zero', 'devoirs.fusion': 1, 'devoirs.ladder': 18, 'devoirs.ftue': { done: '2026-01-01', place: 1 }, 'devoirs.petbonus': { i: 0, g: 0 }, 'devoirs.name': 'Léo', 'devoirs.grade': 'CP', 'devoirs.langs': ['fr-FR'], ...extra });
  await p.goto(url); await ready(p); return p;
}
const open = async (p, h = '#lecture') => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(400); };
// answers by a real click, right or wrong, until the fight ends or n answers are given; returns what was asked
async function play(p, right, n = 99) {
  const seen = [];
  for (let i = 0; i < n; i++) {
    const at = await p.waitForFunction(() => battle && battle.trial && battle.trial.log.length < battle.trial.qs.length && document.querySelector('#view [data-j]') && !document.querySelector('#fb .say,#nx') || document.querySelector('.vicend'), null, { timeout: 15000 }).then(() => p.evaluate(() => document.querySelector('.vicend') ? null : battle.trial.log.length));
    if (at == null) break;
    const j = await p.evaluate(ok => { const q = battle.trial.qs[battle.trial.log.length], r = q.opts.findIndex(o => q.id === 'phrase-image' ? o.ok : o === q.t); return ok ? r : (r + 1) % q.opts.length; }, right);
    seen.push(await p.evaluate(() => battle.trial.qs[battle.trial.log.length].id));
    await p.click(`#view [data-j="${j}"]`);
    if (!right) { await p.waitForSelector('#nx:not([disabled])'); await p.click('#nx'); }
    await p.waitForTimeout(150);
  }
  return seen;
}
const state = p => p.evaluate(() => [level('lecture', 'fr-FR'), store.get('devoirs.place.lecture.fr-FR', {}).m, gotLevels('lecture', 'fr-FR').length, rowsWon('lecture').length, store.get('devoirs.orthopen', null), document.querySelector('.ribbon span')?.textContent]);

// the five stories are played side by side
await Promise.all([
// a beginner who reads everything: straight from the tile, ten questions, two thirds of the CP, Orthographe opens
async () => { let p, q;
p = await child(); await open(p); is('ouvert dès la tuile', await p.evaluate(() => [placeNeeded('lecture', 'fr-FR'), !!document.getElementById('tgo')]), [true, true]);
await p.click('#tgo'); await p.waitForTimeout(300);
is('Paillou et sa barre de questions', await p.evaluate(() => [document.querySelector('.arena .fname').textContent, document.querySelector('.tqb').textContent, document.querySelectorAll('.hpbx').length]), ['Paillou', 'Question 1 sur 10', 0]);
q = await play(p, true); is('dix questions', q.length, 10); if (q.some(x => !['mot-image', 'image-mot', 'phrase-image'].includes(x))) bad.push('question à écouter ou trop longue : ' + q);
await p.waitForSelector('.vicend'); is('tout juste', await state(p), [22, -1, 0, 0, 'new', 'On commence ici !']);
await p.click('#again'); await p.waitForTimeout(400); is('puis le premier vrai monstre', await p.evaluate(() => [/\d+/.exec(document.querySelector('#view h2')?.textContent || '')?.[0], !!document.getElementById('fight')]), ['23', true]); await p.close();
},
// a child who cannot read yet: four misses and it stops, the first monster waits
async () => { let p, q;
p = await child(); await open(p); await p.click('#tgo'); q = await play(p, false); is('quatre erreurs de suite', q.length, 4); await p.waitForSelector('.vicend');
is('tout faux', await state(p), [0, -1, 0, 0, null, 'On commence ici !']);
await p.click('#again'); await p.waitForTimeout(400); is('le combat de départ n\'est pas annoncé deux fois', await p.evaluate(() => [!!document.getElementById('tgo'), !!document.getElementById('fight')]), [false, true]); await p.close();
},
// left after three answers, opened again: the same questions, from the fourth
async () => { let p, q;
p = await child(); await open(p); await p.click('#tgo'); await play(p, true, 3); const was = await p.evaluate(() => battle.trial.qs.map(q => q.k)); await p.reload(); await ready(p); await open(p); await p.click('#tgo'); await p.waitForTimeout(400);
is('repris à la quatrième question', await p.evaluate(() => [battle.trial.log, battle.trial.qs.map(q => q.k), document.querySelector('.tqb').textContent, document.querySelector('.tqb').getAttribute('aria-valuenow')]), [[1, 1, 1], was, 'Question 4 sur 10', '3']);
q = await play(p, true); await p.waitForSelector('.vicend'); is('repris puis fini', [q.length, (await state(p))[0]], [7, 22]); await p.close();
},
// English (after CON-204): a Year 2 child, from the first letters to two thirds of Year 2; whatever the number of levels
async () => { const p = await child({ 'devoirs.lang': 'en', 'devoirs.langs': ['en-GB'] }); await open(p); await p.click('#tgo'); await play(p, true); await p.waitForSelector('.vicend');
is('anglais, tout juste', await p.evaluate(() => { const r = CLASS_RANGES.lecture['en-GB'].find(x => x[0] === 'CP'), L = level('lecture', 'en-GB'); return [L === r[1] + Math.floor((r[2] - r[1]) * 2 / 3), gotLevels('lecture', 'en-GB').length, rowsWon('lecture').length]; }), [true, 0, 0]); await p.close();
},
// never for a child who has begun Lecture, nor outside the first launch, nor in a language without a starting fight
async () => {
const need = async (extra, l = 'fr-FR') => { const p = await child(extra), r = await p.evaluate(l => placeNeeded('lecture', l), l); await p.close(); return r; };
is('déjà un niveau', await need({ 'devoirs.lvl.lecture.fr-FR': 3 }), false); is('déjà un combat perdu', await need({ 'devoirs.tests': [{ a: 'lecture', lang: 'fr-FR', d: '2026-12-30', ok: 3, n: 8, lvl: 0 }] }), false);
is('profil existant', await need({ 'devoirs.ftue': { done: '2026-12-21', was: 'profil existant' } }), false); is('mandarin', await need({ 'devoirs.langs': ['zh-CN'] }, 'zh-CN'), false);
},
// the parents can place again a child who began at the first monster: nothing won is taken back
async () => { let p, q;
p = await child({ 'devoirs.lvl.lecture.fr-FR': 5, 'devoirs.seen.lecture': 5 }); await p.evaluate(() => { if (typeof pgateOpen === 'function') pgateOpen(); progress('lecture', 'fr-FR'); });
is('refaire, chez les parents', await p.evaluate(() => !!document.getElementById('redo')), true); const won = await p.evaluate(() => rowsWon('lecture'));
await p.evaluate(() => document.getElementById('redo').click()); await p.click('#tgo'); await play(p, false).catch(() => {}); await p.waitForSelector('#tfight');
is('refait : rien de repris', await p.evaluate(() => [level('lecture', 'fr-FR'), rowsWon('lecture')]), [0, won]); await p.close();
},
].map(f => f().catch(e => bad.push(String(e.message).split('\n')[0]))));

await b.close(); srv.close();
if (bad.length) { console.error('check-placement-lecture :\n' + bad.join('\n')); process.exit(1); }
console.log('check-placement-lecture : combat de placement de Lecture joué tout juste, tout faux et repris ; rien de repris à personne.');
