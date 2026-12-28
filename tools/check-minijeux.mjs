// Every mini-game opens and starts, also when the app is opened directly on its page (22/12/2026: a reload on « Mes
// mini-jeux » stopped the whole script). A made-up content is enough: no private data.
//   node tools/check-minijeux.mjs            CHROME=<path> to use an installed Chrome
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => { const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'Content-Type': types[(/\.\w+$/.exec(f) || [''])[0]] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const Q = n => Array.from({ length: n }, (_, i) => ({ id: 'x' + i, th: 't', lvl: i, q: 'Question ' + i, ch: [['a', ''], ['b', '']], a: 0, why: 'Parce que.' }));
const sub = { themes: [{ id: 't', title: 'Thème', icon: '🔤' }], questions: Q(34) };
const content = JSON.stringify({ maths: { exercises: [{ type: 'addition', title: 'Additions' }] }, science: sub, orthographe: sub, geo: { levels: [] }, flashcards: [], reading: [] });
const open = async hash => { const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 1180, height: 820 } }), p = await ctx.newPage(), err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('response', r => { if (r.status() > 399 && /art\/(lw|mon|decor)/.test(r.url())) err.push('introuvable : ' + r.url().replace(/^.*?\d\//, '')); });
  await p.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.addInitScript(c => { window._miniTry = 1; localStorage.setItem('devoirs-content', c); localStorage.setItem('devoirs.ftue', '{"done":"2026-01-01"}'); }, content);
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html${hash}`); await p.waitForTimeout(900);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); }); return { ctx, p, err }; };
const { ctx, p, err } = await open('#minijeux'), ids = await p.evaluate(() => Object.values(MINI).map(m => m.id));
if (err.length) bad.push('#minijeux : ' + err.join(' ; ')); await ctx.close();
await Promise.all(ids.map(async id => { const { ctx, p, err } = await open('#minijeux/' + id);
  if (!await p.$('.minigame')) bad.push(id + " : le jeu ne s'ouvre pas");
  // the catapult: a game starts on « Jouer ! », fills the screen, and leaves nothing behind
  if (id === 'catapulte') { const n = await p.evaluate(() => { const l = []; for (let v = 0; v <= 10; v++) { const w = cataPick(v); if (w.length !== 8 || new Set(w.map(x => x.say)).size !== 8) l.push(v); } return l; });
    if (n.length) bad.push('catapulte : moins de 8 mots différents aux niveaux ' + n);
    for (const x of await p.evaluate(() => Object.values(cataWords()).flat().join(' ').split(' '))) { const [, g, , im, w] = x.split('|'); if (!existsSync(join(root, 'art/lw', im + '.webp'))) bad.push('catapulte : dessin absent, ' + x); if (new Set([g, ...w.split(',')]).size !== 4) bad.push('catapulte : quatre écritures différentes attendues, ' + x); }
    await p.click('#cgo'); await p.waitForTimeout(700); if ((await p.evaluate(() => _cata.state().swings.length)) !== 4) bad.push('catapulte : la partie ne commence pas');
    await p.click('.cataq'); await p.waitForTimeout(200); if (await p.$('#cata')) bad.push('catapulte : la croix ne ferme pas le jeu'); }
  // JEU-160: a game starts on « Jouer ! »; at every level the numbers differ from one turn to the next, the first drop finds
  // its friend, the number changes in time, and the cross leaves nothing behind
  if (id === 'bouboules') { const n = await p.evaluate(() => Array.from({ length: 11 }, (_, l) => l).filter(l => { const s = boubSuite(l); return s.length < 2 || s.some((x, i) => i && x === s[i - 1]); }));
    if (n.length) bad.push('bouboules : le nombre ne change pas aux niveaux ' + n);
    await p.evaluate(() => { miniPick.bouboules = 5; }); await p.click('#cgo'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const M = _mini, s = M.state(), f = s.balls.filter(b => b.n + s.hand.n === s.TG).sort((a, b) => a.y - b.y)[0]; if (!f) return 'la première Bouboule n’a pas de copine';
      let t = 0; for (let i = 0; i < 9000 && M.S.live; i++) { const s = M.state(); if (s.turn) return s.TG === s.SUITE[1] && s.pairs >= 4 ? '' : 'mauvais changement de nombre'; if (s.hand && ++t % 60 === 0) { const f = s.balls.filter(b => s.hand.joker || b.n + s.hand.n === s.TG).sort((a, b) => a.y - b.y)[0]; M.tap(f ? f.x : s.J.x + Math.random() * s.J.w); } M.S.tick(1 / 60); } return 'le nombre ne change jamais'; });
    if (r) bad.push('bouboules : ' + r);
    await p.click('.msquit'); await p.waitForTimeout(200); if (await p.$('#mstage')) bad.push('bouboules : la croix ne ferme pas le jeu'); }
  // JEU-161: every picture of its table exists; every level opens on its own place, swallows something, gets to the feast
  // and lets her go on; a living thing costs a heart
  if (id === 'glouton') { for (const k of await p.evaluate(() => [...new Set([...GLOU_LV.flatMap(P => [...P.a, ...(P.o || [])]), ...GLOU_OBJ, ...GLOU_BIG])])) if (!existsSync(join(root, 'art/bord/lw', k + '.webp'))) bad.push('glouton : dessin absent, ' + k);
    for (const l of await p.evaluate(() => GLOU_LV.map(P => P.d))) if (!existsSync(join(root, 'art/decor', l + '.webp'))) bad.push('glouton : décor absent, ' + l);
    const deux = await p.evaluate(() => GLOU_LV.flatMap((P, l) => P.a.filter(k => (P.o || GLOU_OBJ).includes(k)).map(k => l + ' ' + k))); if (deux.length) bad.push('glouton : vivant et objet à la fois, ' + deux);
    for (let l = 0; l <= 10; l++) { const r = await p.evaluate(l => { miniPick.glouton = l; glouPlay('science'); const M = _mini, s = M.state(), h = s.lives; for (let i = 0; i < 100; i++) M.S.tick(1 / 60); M.eat(true); const v = M.state().lives; for (let i = 0; i < 90; i++) M.S.tick(1 / 60); for (let i = 0; i < 60 && M.state().mode === 'play'; i++) M.eat(false); return { p: s.place, v: h - v, m: M.state().mode }; }, l);
      if (r.v !== 1 || r.m !== 'wait') bad.push(`glouton : niveau ${l} (${r.p}), cœurs perdus ${r.v}, puis ${r.m}`); await p.click('.msquit'); await p.waitForTimeout(80); if (await p.$('#mstage')) { bad.push('glouton : la croix ne ferme pas le jeu'); break; } } }
  if (err.length) bad.push(id + ' : ' + err.join(' ; ')); await ctx.close(); }));
await b.close(); srv.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Mini-jeux : ${ids.join(', ')} s'ouvrent sans erreur.`);
