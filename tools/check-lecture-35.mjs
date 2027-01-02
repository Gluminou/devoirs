// CON-204 (Glums, 2/1/2027) : la Lecture anglaise passe de 20 à 35 niveaux, tous en Year 2. Rien de gagné n'est repris, quel que
// soit le nombre d'anciens monstres battus ; une ancienne version restée sur un autre appareil ne fait pas reculer l'enfant ;
// un enfant qui commence sur les 35 n'est jamais déplacé. Puis chaque exercice de chaque niveau est construit.
//   node tools/check-lecture-35.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
// served, not opened as a file: Chrome can lose what a file:// page has kept when several are open
const root = resolve(new URL('..', import.meta.url).pathname), bad = [], TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp' };
const srv = createServer((q, r) => { const f = resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); (f.startsWith(root) ? readFile(f) : Promise.reject()).then(d => r.writeHead(200, { 'Content-Type': TYPE[extname(f)] || 'application/octet-stream' }).end(d), () => r.writeHead(404).end()); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${what} : ${JSON.stringify(got)} au lieu de ${JSON.stringify(want)}`); };
const BASE = { 'devoirs-content': { sections: ['lecture'], reset: '2020-01-01' }, 'devoirs.reset': '2020-01-01', 'devoirs.fusion': 1, 'devoirs.ladder': 18, 'devoirs.lang': 'en', 'devoirs.langs': ['en-GB'], 'devoirs.grade': 'CP', 'devoirs.name': 'Lina', 'devoirs.ftue': { done: '2026-12-20' } };
const ctx = await b.newContext({ serviceWorkers: 'block' }), p = await ctx.newPage(); p.on('pageerror', e => bad.push('erreur ' + e.message));
const open = async S => { if (!p.url().startsWith('http')) await p.goto(url); await p.evaluate(S => { localStorage.clear(); for (const k in S) localStorage.setItem(k, JSON.stringify(S[k])); }, { ...BASE, ...S }); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.LECT && typeof gotLevels === 'function' && typeof lectEn35 === 'function'); };
const set = S => p.evaluate(S => { for (const k in S) localStorage.setItem(k, JSON.stringify(S[k])); }, S);
const at = () => p.evaluate(() => [level('lecture', 'en-GB'), gotLevels('lecture', 'en-GB'), rowsWon('lecture')]);
const seq = n => [...Array(n)].map((_, i) => i), row = n => seq(n).map(i => i + 1), K = 'devoirs.lvl.lecture.en-GB', P = 'devoirs.place.lecture.en-GB';
const TO = [0, 1, 2, 3, 4, 6, 7, 9, 10, 12, 16, 17, 19, 23, 25, 26, 28, 30, 31, 33, 34];
for (let n = 0; n <= 20; n++) {
  await open({ [K]: n, 'devoirs.seen.lecture': n, 'devoirs.cd.lecture.en-GB': { L: n, t: 1, s: [] }, 'devoirs.lect.en-GB.mot-image': n });
  is(`${n} monstres battus avant`, await at(), [TO[n], seq(n), row(n)]);
  if (n) is(`${n} : sieste et exercices`, await p.evaluate(() => [cdOf('lecture', 'en-GB') || null, store.get('devoirs.lect.en-GB.mot-image', null)]), [null, n > 19 ? 35 : TO[n]]);
}
// the next monster is the one of her new level, the ones in between can be fought with their own present, a lost Test moves nothing
await open({ [K]: 5, 'devoirs.seen.lecture': 5 }); await p.reload(); await p.waitForTimeout(300); is('rouverte : rien de plus', await at(), [6, seq(5), row(5)]);
is('un Test perdu ne baisse pas le départ', await p.evaluate(() => [stepDown('lecture', 'en-GB'), level('lecture', 'en-GB')]), [false, 6]);
await p.evaluate(() => { battle = { cat: 'lecture', lang: 'en-GB', L: 6, dead: true, hits: [], run: { p: 0 } }; battleEnd(13, 15, () => {}, '#lecture', '', 'en-GB'); });
is('le monstre suivant donne sa ligne', await at(), [7, [0, 1, 2, 3, 4, 6], [1, 2, 3, 4, 5, 7]]);
// another device still on the 20 levels: she beat two more there, its level 7 arrives; nothing lost, then nothing moves again
await open({ [K]: 5 }); await set({ [K]: 5 }); await p.reload(); await p.waitForTimeout(300); is('ancien appareil, même niveau', await at(), [6, seq(5), row(5)]);
await open({ [K]: 9 }); await set({ [K]: 11 }); await p.reload(); await p.waitForTimeout(300); is('ancien appareil, deux de plus', await at(), [17, seq(11), row(11)]);
// begun on the 35 levels: never moved, with a starting fight or not
await open({}); await p.evaluate(() => { battle = { cat: 'lecture', lang: 'en-GB', L: 0, dead: true, hits: [], run: { p: 0 } }; battleEnd(13, 15, () => {}, '#lecture', '', 'en-GB'); });
await set({ [K]: 8 }); await p.reload(); await p.waitForTimeout(300); is('commencée sur les 35', await at(), [8, seq(8), row(8)]);
await open({}); await p.evaluate(() => { const T = { cat: 'lecture', lang: 'en-GB', levels: [5], log: [1] }, was = trialPlace; trialPlace = () => 12; trialWin(T, 30); trialPlace = was; });
await p.reload(); await p.waitForTimeout(300); is('placée sur les 35', await at(), [12, [], []]);
// the certificates of the two years that have gone stay on her page
await open({ [K]: 15, 'devoirs.diplomas': { 'lecture|en-GB|Reception': '2026-12-20', 'lecture|en-GB|Year 1': '2026-12-28' } });
is('diplômes gardés', await p.evaluate(() => { location.hash = '#diplomes'; route(); return ['Reception', 'Year 1'].map(x => document.querySelector('#view').textContent.includes(x)); }), [true, true]);
is('une seule classe', await p.evaluate(() => [CLASS_RANGES.lecture['en-GB'].map(r => r.slice(0, 3)), LECT.levels('en-GB')]), [[['CP', 0, 34]], 35]);
// every exercise and every Test of the 35 levels
const r = await p.evaluate(() => { const out = [], pk = LECT.PACKS['en-GB'], by = []; let n = 0; const txt = x => JSON.stringify(x) || '';
  pk.steps.forEach((_, k) => { const ids = []; LECT.exIds('en-GB').forEach(id => { let q; try { q = LECT.series('en-GB', id, k); } catch (e) { out.push(`${id} niveau ${k + 1} : ${e.message}`); return; } if (!q || !q.length) return; ids.push(id); n += q.length;
      if (q.length < 8) out.push(`${id} niveau ${k + 1} : ${q.length} questions`); if (q.some(x => (x.opts || []).some(o => o == null) || /undefined|NaN/.test(txt(x)))) out.push(`${id} niveau ${k + 1} : undefined`); });
    by.push(ids.length); const s = LECT.stepName('en-GB', k); if (!s || /undefined|=>/.test(s)) out.push(`niveau ${k + 1} : nom « ${s} »`); });
  return { out, n, by, names: pk.steps.map((_, k) => LECT.stepName('en-GB', k)) }; });
bad.push(...r.out); if (process.env.VOIR) console.log(r.by.join(' '), '\n' + r.names.map((x, i) => `${i + 1} ${x}`).join('\n'));
await b.close(); srv.close();
if (bad.length) { console.error(bad.map(x => '  - ' + x).join('\n')); process.exit(1); }
console.log(`Lecture anglaise en 35 niveaux : 21 progressions converties sans rien reprendre, ${r.n} questions construites, au moins 8 par exercice.`);
