// JEU-171, JEU-172, SON-37 (28 December 2026, Chloé on an iPad): the finger and the mini-games. Real touches on the real app:
// the ball stays under the finger, also after a turn (iOS tells the new size of the window late), no touch is lost between
// two balls, a palm takes nothing, a slow device keeps the speed of the game, a finger on the poster starts the game, the
// levels are there at the end, and Gribouille without his clip stays silent (never the device's voice).
//   node tools/check-doigt.mjs        (CHROME=/path/to/chrome if needed)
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
const Q = n => Array.from({ length: n }, (_, i) => ({ id: 'x' + i, th: 't', lvl: i, q: 'Question ' + i, ch: [['a', ''], ['b', '']], a: 0, why: 'x.' }));
const sub = { themes: [{ id: 't', title: 'Thème', icon: 'x' }], questions: Q(34) };
const content = JSON.stringify({ maths: { exercises: [{ type: 'addition', title: 'Additions' }] }, science: sub, orthographe: sub, geo: { levels: [] }, flashcards: [], reading: [] });
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const expect = (ok, t) => { if (!ok) bad.push(t); };
async function open(w = 820, h = 1180) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); p.setDefaultTimeout(8000); p.on('pageerror', e => bad.push('erreur : ' + e.message));
  await p.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.addInitScript(c => { window._miniTry = 1; localStorage.setItem('devoirs-content', c); localStorage.setItem('devoirs.ftue', '{"done":"2026-01-01"}'); localStorage.setItem('devoirs.mini.bouboules.open', '4'); }, content);
  await p.goto(url + '#minijeux'); await p.waitForFunction(() => typeof boubPlay === 'function' && document.querySelector('.minilist')); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); }); // the key screen
  const c = await p.context().newCDPSession(p);
  return { p, touch: (type, ...pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) }) };
}
const start = p => p.evaluate(() => { miniPick.bouboules = 0; boubPlay('maths'); }).then(() => p.waitForTimeout(500));
const ball = p => p.evaluate(() => { const S = _mini.S; return _mini.hx() * S.cv.getBoundingClientRect().width / S.W; });

await Promise.all([
  (async () => { // under the finger, before and after a turn, and a palm
    const { p, touch } = await open(1180, 820); await start(p);
    await p.evaluate(() => { const g = k => Object.getOwnPropertyDescriptor(window, k).get, w = g('innerWidth'), h = g('innerHeight'), W = innerWidth, H = innerHeight; let late = true;
      Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => late ? W : w.call(window) }); Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => late ? H : h.call(window) });
      addEventListener('resize', () => setTimeout(() => { late = false; }, 200)); });
    await touch('touchStart', [500, 500]); await touch('touchMove', [560, 510]); await p.waitForTimeout(60); let x = await ball(p); expect(Math.abs(x - 560) < 3, `le doigt est à 560, la boule à ${Math.round(x)}`);
    await p.waitForTimeout(500); await touch('touchStart', [560, 510, 0], [680, 780, 1]); await p.waitForTimeout(40); x = await ball(p); expect(Math.abs(x - 560) < 3, `une paume posée emporte la boule (${Math.round(x)})`);
    await touch('touchCancel'); await touch('touchStart', [700, 780, 2]); await p.waitForTimeout(500); // a palm first, then the finger that slides
    await touch('touchStart', [700, 780, 2], [480, 500, 3]); for (const q of [500, 530, 560]) { await touch('touchMove', [700, 780, 2], [q, 500, 3]); await p.waitForTimeout(40); } x = await ball(p); expect(Math.abs(x - 560) < 3, `la main posée avant le doigt garde la boule (${Math.round(x)})`);
    await touch('touchCancel'); await p.setViewportSize({ width: 820, height: 1180 }); await p.waitForTimeout(500);
    await touch('touchStart', [300, 700]); await p.waitForTimeout(60); x = await ball(p); expect(Math.abs(x - 300) < 3, `l'écran tourné, le doigt est à 300, la boule à ${Math.round(x)}`);
    await p.close(); })(),
  (async () => { // quick touches: one ball each
    const { p, touch } = await open(); await start(p); const n = 8;
    await p.evaluate(() => { let had = null; window._falls = 0; const q = () => { const s = _mini.state(); if (had && !s.hand) _falls++; had = s.hand; if (_mini.S.live) requestAnimationFrame(q); }; q(); });
    for (let i = 0; i < n; i++) { await touch('touchStart', [250 + i * 40, 600]); await p.waitForTimeout(80); await touch('touchEnd'); await p.waitForTimeout(320); }
    await p.waitForTimeout(600); const f = await p.evaluate(() => _falls); expect(f >= n - 1, `${n} touches rapides, ${f} boules lâchées`); await p.close(); })(),
  (async () => { // 8 pictures a second: the game keeps its speed
    const { p } = await open(); const k = await p.evaluate(() => new Promise(ok => { const raf = window.requestAnimationFrame; window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 110); miniPick.bouboules = 0; boubPlay('maths');
      setTimeout(() => { const a = _mini.S.T, t = performance.now(); setTimeout(() => { const r = (_mini.S.T - a) / (performance.now() - t) * 1000; _mini.S.stop(); window.requestAnimationFrame = raf; ok(r); }, 2000); }, 400); }));
    expect(k > .85, `sur un appareil lent, le jeu tourne à ${Math.round(k * 100)} % de sa vitesse`); await p.close(); })(),
  (async () => { // the poster of each game, touched on its drawing; the levels at the end
    const { p } = await open();
    const seen = () => p.waitForTimeout(900); // Chrome turns no touch into a click on a page drawn less than half a second ago
    for (const id of ['bouboules', 'memory', 'motsmeles', 'glouton', 'tchac', 'tour', 'chateaux']) {
      await p.evaluate(id => { const c = miniCat(id); header(MINI[c].name(), '#minijeux'); MINI[c].play(c); }, id); await seen(); await p.tap('.afhero'); await p.waitForFunction(() => !document.querySelector('.affiche:not(.afoff)'), null, { timeout: 2000 }).catch(() => {});
      expect(!await p.$('.affiche:not(.afoff)'), `${id} : toucher le dessin de l'affiche ne lance pas la partie`); await p.evaluate(() => { const q = [...document.querySelectorAll('.msquit')].filter(x => !x.closest('.affiche')).pop(); if (q) q.click(); }); }
    await p.evaluate(() => { miniPick = {}; miniEnd('bouboules', 20, () => {}, 'x', true); }); await seen();
    const r = await p.evaluate(() => ({ open: document.querySelectorAll('.party .mlvb:not([data-shut])').length, over: document.documentElement.scrollWidth - innerWidth })); expect(r.open === 6 && r.over <= 0, `fin de partie : ${r.open} niveaux ouverts affichés au lieu de 6 (débordement ${r.over})`);
    await p.tap('.party .mlvb[data-lv="2"]'); await p.waitForTimeout(500); expect(await p.evaluate(() => !!document.querySelector('.affiche') && miniLv('bouboules') === 2), 'fin de partie : toucher un niveau ne mène pas à ce niveau'); await p.close(); })(),
  (async () => { // Gribouille without network: silent, never the device's voice
    const { p } = await open(); await p.waitForFunction(() => VOX, null, { timeout: 8000 }).catch(() => {});
    const r = await p.evaluate(async () => { let dev = 0; const q = window.track; if (window.speechSynthesis) speechSynthesis.speak = u => { if (u.text.trim()) dev++; }; Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false }); VA.play = () => Promise.reject(new Error('x'));
      for (const t of miniSayAll()) await gribSpeak(t); await gribSpeak('Une phrase jamais enregistrée.'); await new Promise(r => setTimeout(r, 150)); return dev; }); expect(r === 0, `sans réseau, ${r} phrases de Gribouille dites par la voix de l'appareil`); await p.close(); })(),
]);
await b.close(); srv.close();
if (bad.length) { console.error('check-doigt :\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('check-doigt : la boule suit le doigt, aucune touche perdue, vitesse gardée, niveaux affichés à la fin, Gribouille jamais remplacé par la voix de l\'appareil.');
