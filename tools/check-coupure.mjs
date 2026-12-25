// Backlog TEC-37 (25 December 2026): the app shut right after a victory, before its present opens, then opened again
// with no network, then two devices that sync. A victory and its present must survive all of it, exactly once: the
// monster stays beaten on both devices, the present opens once (« Touche pour ouvrir ! » comes back if she never
// touched it), and nothing won on the other device meanwhile is lost. The data repo is a fake GitHub, as in
// app-common test/e2e.mjs, and the real sync.js does the rounds.
//   node tools/check-coupure.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join, normalize, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = createServer((q, r) => {
  const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/index.html`;

// the fake data repo: one file, the same answers as GitHub's contents API
const S = JSON.stringify;
const content = { sections: ['maths', 'science'], maths: { count: 10, exercises: [{ id: 'formes', type: 'formes', max: 10, title: 'Les formes' }] },
  science: { themes: [{ id: 'vivant', title: 'Le vivant', icon: 'x' }], questions: [] }, geo: {} };
const start = { 'devoirs-content': S(content), 'devoirs.name': S('Essai'), 'devoirs.avatar': S({ hair: 'queue' }), 'devoirs.tests': '[]',
  'devoirs.ftue': S({ done: '2026-12-20', was: 'profil existant' }), 'devoirs.reset': S('2026-12-18-zero'), 'devoirs.ladder': '16',
  'devoirs.lvl.maths': '5', 'devoirs.seen.maths': '5', 'devoirs.lvl.science': '3', 'devoirs.seen.science': '3' };
let repo;
const offline = new Set();
async function gh(route, dev) {
  if (offline.has(dev)) return route.abort('internetdisconnected');
  const req = route.request(), u = new URL(req.url());
  const json = (status, body, h = {}) => route.fulfill({ status, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-expose-headers': 'ETag', ...h }, body: body == null ? '' : S(body) });
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Authorization, Content-Type, If-None-Match', 'access-control-allow-methods': 'GET, PUT' } });
  if (!/\/contents\/data\.json$/.test(u.pathname)) return json(200, { full_name: 'Gluminou/devoirs-data' });
  if (req.method() === 'GET') {
    const etag = `"${repo.sha}"`;
    if (req.headers()['if-none-match'] === etag) return route.fulfill({ status: 304, headers: { 'access-control-allow-origin': '*', etag } });
    return json(200, { sha: repo.sha, encoding: 'base64', content: Buffer.from(repo.file).toString('base64') }, { etag });
  }
  const b = JSON.parse(req.postData());
  if ((b.sha || null) !== repo.sha) return json(409, { message: 'sha mismatch' });
  repo.n++; repo.sha = 's' + repo.n; repo.file = Buffer.from(b.content, 'base64').toString();
  return json(200, { content: { sha: repo.sha } });
}
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function device(name) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => gh(r, name));
  await ctx.addInitScript(d => {
    if (!localStorage.getItem('gsync.key')) { localStorage.setItem('gsync.key', 'CLE'); localStorage.setItem('gsync.device', d); }
    sessionStorage.setItem('mm.pgate', String(Date.now()));
    window.speechSynthesis && (speechSynthesis.speak = () => {}); // the voice of a headless browser never ends
  }, name);
  return { name, ctx, page: null, off(v) { v ? offline.add(name) : offline.delete(name); } };
}
const wait = (p, ms) => p.waitForTimeout(ms);
async function open(d, hash = '') {
  const p = await d.ctx.newPage(); d.page = p;
  p.on('pageerror', e => bad.push(`${d.name} : ${e.message}`)); p.on('dialog', x => x.dismiss().catch(() => {}));
  await p.goto(url + hash).catch(() => {});
  // the first opening on a device waits for the content, then the page reloads by itself
  for (let i = 0; i < 40 && !(await p.evaluate(() => !!localStorage.getItem('devoirs-content') && typeof battleEnd === 'function' && !document.documentElement.classList.contains('as-locked')).catch(() => false)); i++) await wait(p, 250);
  await wait(p, 600);
  return p;
}
const sync = async d => { await d.page.evaluate(() => window.appSync && window.appSync.sync()).catch(() => {}); await wait(d.page, 300); };
const num = (d, k) => d.page.evaluate(k => +JSON.parse(localStorage.getItem(k) || '0'), k);
// a present waiting on the home screen: opens it like her finger, returns which reward it was
async function presents(d) {
  const p = d.page, got = [];
  await p.evaluate(() => { location.hash = ''; }); await wait(p, 300);
  for (let i = 0; i < 6; i++) {
    const r = await p.waitForSelector('#reveal', { timeout: 2500 }).catch(() => null); if (!r) break;
    got.push(await p.evaluate(() => { const el = document.getElementById('reveal'); el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); return el.className; }));
    await wait(p, 4500);
    await p.evaluate(() => { const b = document.querySelector('#reveal .rbtns button:not(#rtry)') || document.querySelector('#reveal button'); b && b.click(); });
    await wait(p, 900);
  }
  return got.length;
}
// a Test won on the real end-of-fight path (arenaStart + battleEnd, as tools/check-fin-de-test.mjs)
const win = (d, cat) => d.page.evaluate(cat => { location.hash = '#' + cat + '/test'; arenaStart(cat, level(cat), ''); battle.hp = 0; battle.dead = true; battleEnd(12, 15, () => {}, '#' + cat, ''); }, cat);
const expect = (ok, what) => { if (!ok) bad.push(what); };

async function scene(title, other, before) {
  repo = { file: S({ data: start, t: {} }), sha: 's0', n: 0 };
  const A = await device('A'), B = await device('B');
  await open(A); await sync(A); await open(B); await sync(B);
  if (before) await before(A, B);
  // A wins and the app is shut before its present opens, with no network: nothing could reach the repo
  A.off(true); await win(A, 'maths'); await wait(A.page, 60); await A.page.close();
  // meanwhile, on B (online): nothing, or other victories
  if (other) await other(B);
  // A opens again with no network: the monster is beaten and its present opens, once
  await open(A);
  expect(await num(A, 'devoirs.lvl.maths') === 6, `${title} : A rouvert hors ligne, le monstre battu n'y est plus (niveau ${await num(A, 'devoirs.lvl.maths')} au lieu de 6)`);
  const nA = await presents(A);
  expect(nA === 1, `${title} : A rouvert hors ligne, ${nA} cadeau(x) à ouvrir au lieu de 1`);
  // both devices back online
  A.off(false); await sync(A); await sync(B); await sync(A); await sync(B);
  return { A, B, nA };
}

{ // the scene of the card: B does nothing meanwhile
  const { A, B } = await scene('Seul');
  for (const d of [A, B]) {
    expect(await num(d, 'devoirs.lvl.maths') === 6, `Seul : ${d.name} a le niveau ${await num(d, 'devoirs.lvl.maths')} en maths au lieu de 6 après la synchro`);
    const n = await presents(d); expect(n === 0, `Seul : ${d.name} propose encore ${n} cadeau(x) déjà ouvert(s)`);
  }
  await A.ctx.close(); await B.ctx.close();
}
{ // B wins in another subject meanwhile: both victories stay
  const { A, B } = await scene('Autre matière', async B => { await win(B, 'science'); await wait(B.page, 400); await presents(B); await sync(B); });
  for (const d of [A, B]) {
    expect(await num(d, 'devoirs.lvl.maths') === 6, `Autre matière : ${d.name} a le niveau ${await num(d, 'devoirs.lvl.maths')} en maths au lieu de 6`);
    expect(await num(d, 'devoirs.lvl.science') === 4, `Autre matière : ${d.name} a le niveau ${await num(d, 'devoirs.lvl.science')} en science au lieu de 4`);
    const n = await presents(d); expect(n === 0, `Autre matière : ${d.name} propose encore ${n} cadeau(x)`);
  }
  await A.ctx.close(); await B.ctx.close();
}
{ // B, online, beats the same monster and the next one, BEFORE A comes back: A's older change must not win
  const { A, B } = await scene('Même matière', async B => { for (let i = 0; i < 2; i++) { await win(B, 'maths'); await wait(B.page, 400); await presents(B); } await sync(B); });
  for (const d of [A, B]) {
    const L = await num(d, 'devoirs.lvl.maths'), s = await num(d, 'devoirs.seen.maths');
    expect(L === 7, `Même matière : ${d.name} a le niveau ${L} en maths au lieu de 7 (une victoire de B perdue)`);
    expect(s === L, `Même matière : ${d.name} a vu ${s} cadeaux de maths pour ${L} victoires`);
  }
  const tests = JSON.parse(JSON.parse(repo.file).data['devoirs.tests'] || '[]').filter(t => t.win);
  expect(tests.length === 3, `Même matière : ${tests.length} Tests gagnés dans le dépôt au lieu de 3`);
  await A.ctx.close(); await B.ctx.close();
}
{ // the other way round: B beats the same monster and the next one first, A (offline, a fight behind) wins later
  const two = async B => { for (let i = 0; i < 2; i++) { await win(B, 'maths'); await wait(B.page, 400); await presents(B); } await sync(B); };
  const { A, B } = await scene('Même matière, A après', null, async (A, B) => { A.off(true); await two(B); });
  for (const d of [A, B]) {
    const L = await num(d, 'devoirs.lvl.maths'), s = await num(d, 'devoirs.seen.maths');
    expect(L === 7, `Même matière, A après : ${d.name} a le niveau ${L} en maths au lieu de 7 (une victoire perdue)`);
    expect(s === L, `Même matière, A après : ${d.name} a vu ${s} cadeaux de maths pour ${L} victoires`);
  }
  await A.ctx.close(); await B.ctx.close();
}

await browser.close(); srv.close();
if (bad.length) { console.error('check-coupure :\n- ' + [...new Set(bad)].join('\n- ')); process.exit(1); }
console.log('check-coupure : une victoire coupée avant son cadeau, rouverte hors ligne puis synchronisée sur deux appareils : rien de perdu, cadeau ouvert une fois.');
