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
const places = {}; // JEU-185: the window and « Jouer ! » at the same place in every game
const { ctx, p, err } = await open('#minijeux'), ids = await p.evaluate(() => Object.values(MINI).map(m => m.id));
if (err.length) bad.push('#minijeux : ' + err.join(' ; ')); await ctx.close();
await Promise.all(ids.map(async id => { const { ctx, p, err } = await open('#minijeux/' + id);
  if (id === 'chateaux') await p.evaluate(() => miniCatapulte('histoire')); // the French CP does not show History
  // JEU-168, JEU-185: every game opens on the same screen, a window and a card, whole on every screen (nothing to scroll, no part over another, levels wide
  // enough for a finger), with a theme too; a closed level says why; « Jouer ! » starts the game
  if (!await p.$('.affiche')) bad.push(id + " : l'affiche ne s'ouvre pas");
  for (const [w, h] of [[1180, 820], [820, 1180], [1024, 768], [1080, 810], [1440, 900], [390, 844], [375, 667], [360, 740]]) for (const th of [null, { cat: 'science', i: 1 }]) { await p.setViewportSize({ width: w, height: h });
    const r = await p.evaluate(async th => { window.themePreview = th; themeOn = '?'; applyTheme(); await new Promise(f => setTimeout(f, 60)); const R = e => e.getBoundingClientRect(), a = document.querySelector('.affiche'), out = [], A = R(a), hit = (x, y) => x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1;
      if (innerHeight > 700 && document.documentElement.scrollHeight > innerHeight + 1) out.push('il faut défiler'); if (document.documentElement.scrollWidth > innerWidth) out.push('déborde en largeur');
      const P = [...a.querySelectorAll('.mguide,.minirule,.afear,.affact,.mlvb,.afplay')]; P.forEach((e, i) => { const q = R(e); if (q.left < A.left || q.right > A.right || q.top < A.top || q.bottom > A.bottom) out.push(e.className + ' sort du cadre'); P.slice(i + 1).forEach(f => { if (hit(q, R(f))) out.push(e.className + ' sur ' + f.className); }); });
      if (R(a.querySelector('.afhero')).height < 90) out.push('plus de place pour le jeu');
      for (const e of a.querySelectorAll('.afmots>*,.aftutti,.memc')) if (R(e).width < 30) out.push('dessin trop petit');
      a.querySelector('.afplay').style.animation = 'none';
      const F = R(a.querySelector('.afwin')), C = R(a.querySelector('.afside')); if (hit(F, C)) out.push('la fenêtre et la fiche se couvrent');
      const px = (n, x) => n + ' ' + ['left', 'top', 'width', 'height'].map(k => Math.round(x[k])).join(','); const at = px('fenêtre', F) + ', ' + px('Jouer', R(a.querySelector('.afplay')));
      // the longest reason of a closed level takes the place of the rule without moving « Jouer ! »
      const y = R(a.querySelector('.afplay')).top, m = a.querySelector('.minirule'), t = m.textContent; miniSayWhy(tt('Ce niveau s’ouvre quand tu auras gagné encore {n} combats en {m}.', { n: 12, m: 'Orthographe' }));
      if (R(m).top < C.top || Math.abs(R(a.querySelector('.afplay')).top - y) > 26 || R(a.querySelector('.afplay')).bottom > A.bottom) out.push('la raison d’un niveau fermé pousse la fiche'); m.textContent = t; m.classList.remove('mwhy'); clearTimeout(miniWhyT);
      return { out: [...new Set(out)], at }; }, th);
    const name = `${w} x ${h}${th ? ' avec un thème' : ''}`; if (r.out.length) bad.push(`${id} : affiche ${name}, ${r.out.join(' ; ')}`);
    (places[name] ||= {})[id] = r.at; }
  await p.setViewportSize({ width: 1180, height: 820 });
  if (await p.$('.mlvb[data-shut]')) { const t = await p.evaluate(() => { const r = document.querySelector('.minirule'), a = r.textContent; document.querySelector('.mlvb[data-shut]').click(); return r.textContent !== a; }); if (!t) bad.push(id + " : un niveau fermé ne dit pas pourquoi"); }
  if (id === 'motsmeles') { await p.click('#cgo'); await p.waitForTimeout(300); if (await p.$('.affiche') || !await p.$('.minigame #mclock')) bad.push(id + ' : « Jouer ! » ne lance pas la partie'); }
  // JEU-160: a game starts on « Jouer ! »; at every level the numbers differ from one turn to the next, the first drop finds
  // its friend, the number changes in time, and the cross leaves nothing behind
  if (id === 'bouboules') { const d = await p.evaluate(() => { const D = window._miniDemo; if (!D || !D.S.live) return 'ne joue pas'; for (let i = 0; i < 2400 && D.S.live; i++) D.S.tick(1 / 60); return D.S.live && !D.state().pairs ? 'ne trouve aucune paire' : ''; }); if (d) bad.push('bouboules : la partie de l’affiche ' + d);
    const n = await p.evaluate(() => Array.from({ length: 11 }, (_, l) => l).filter(l => { const s = boubSuite(l); return s.length < 2 || s.some((x, i) => i && x === s[i - 1]); }));
    if (n.length) bad.push('bouboules : le nombre ne change pas aux niveaux ' + n);
    await p.click('#cgo'); await p.waitForTimeout(300); if (!await p.$('#mstage')) bad.push('bouboules : « Jouer ! » ne lance pas la partie');
    await p.evaluate(() => { miniPick.bouboules = 5; boubPlay('maths'); }); await p.waitForTimeout(300); // the jar alone, without the extras of its levels
    const r = await p.evaluate(() => { const M = _mini, s = M.state(), f = s.balls.filter(b => b.n + s.hand.n === s.TG).sort((a, b) => a.y - b.y)[0]; if (!f) return 'la première Bouboule n’a pas de copine';
      let t = 0; for (let i = 0; i < 9000 && M.S.live; i++) { const s = M.state(); if (s.turn) return s.TG === s.SUITE[1] && s.pairs >= 4 ? '' : 'mauvais changement de nombre'; if (s.hand && ++t % 60 === 0) { const f = s.balls.filter(b => s.hand.joker || b.n + s.hand.n === s.TG).sort((a, b) => a.y - b.y)[0]; M.tap(f ? f.x : s.J.x + Math.random() * s.J.w); } M.S.tick(1 / 60); } return 'le nombre ne change jamais'; });
    if (r) bad.push('bouboules : ' + r);
    await p.click('.msquit'); await p.waitForTimeout(200); if (await p.$('#mstage')) bad.push('bouboules : la croix ne ferme pas le jeu');
    // JEU-221: every level has its place and its rule; the link, train and bubble ones are won without a mistake and lost by one
    // who only makes mistakes; a jar where they are dropped anywhere always ends (it overflowed without ever sneezing)
    for (const f of await p.evaluate(() => [...new Set(BOUB_P.flatMap(P => P.trip || [P]).map(P => `art/${P.bg}.webp`))])) if (!existsSync(join(root, f))) bad.push('bouboules : fichier absent, ' + f);
    await p.evaluate(() => store.set('devoirs.mini.bouboules.open', 10));
    for (const x of await p.evaluate(() => { const raf = window.requestAnimationFrame, st = window.setTimeout, me = window.miniEnd, out = []; window.requestAnimationFrame = () => 0; window._miniTry = 1;
      const run = (l, win) => { miniPick.bouboules = l; boubEase[l] = 0; let Q = [], now = 0, res = '', cd = 1; window.setTimeout = (f, ms) => { Q.push([now + (ms || 0) / 1000, f]); return 0; }; window.miniEnd = (a, b, c, d, won) => { res = won ? 'gagné' : 'perdu'; };
        boubStart('maths'); if (!_mini.S.q('.bblives img:nth-child(3)')) out.push('bouboules : pas trois cœurs au niveau ' + l);
        while (!res && now < 420) { now += 1 / 30; if (_mini.S.live) _mini.S.tick(1 / 30); const D = Q.filter(x => x[0] <= now); Q = Q.filter(x => x[0] > now); D.forEach(x => x[1]()); cd -= 1 / 30; const s = _mini.state(); if (cd > 0 || s.mode !== 'play') continue;
          if (_mini.M) { const a = _mini.M().ai(); if (a) { cd = win ? 1.4 : .9; win ? a.good() : a.bad(); } } else if (s.hand) { cd = win ? 1.6 : 1; const f = s.balls.filter(b => s.hand.joker || b.joker || b.n + s.hand.n === s.TG).sort((a, b) => a.y - b.y)[0]; _mini.tap(win && f ? f.x : s.J.x + s.J.w * ((now * 7.3) % 1)); } }
        if (_mini.S.live) _mini.S.stop(); return res; };
      BOUB_P.forEach((P, l) => { const jar = P.k === 'jar' || P.trip, w = run(l, true), b = run(l, false); if (!w || !b || !jar && w !== 'gagné' || b !== 'perdu' && P.k !== 'jar') out.push(`bouboules : niveau ${l} (${P.n0}), sans faute « ${w} », que des fautes « ${b} »`); });
      window.requestAnimationFrame = raf; window.setTimeout = st; window.miniEnd = me; return out; })) bad.push(x); }
  // JEU-161: every picture of its table exists; every level opens on its own place, swallows something, gets to the feast
  // and lets her go on; a living thing costs a heart
  if (id === 'glouton') { for (const k of await p.evaluate(() => [...new Set([...GLOU_LV.flatMap(P => [...P.a, ...P.o, ...P.b])])])) if (!existsSync(join(root, 'art/bord/lw', k + '.webp'))) bad.push('glouton : dessin absent, ' + k);
    for (const l of await p.evaluate(() => GLOU_LV.map(P => P.d))) if (!existsSync(join(root, 'art/decor', l + '.webp'))) bad.push('glouton : décor absent, ' + l);
    const deux = await p.evaluate(() => GLOU_LV.flatMap((P, l) => P.a.filter(k => P.o.includes(k)).map(k => l + ' ' + k))); if (deux.length) bad.push('glouton : vivant et objet à la fois, ' + deux);
    await p.evaluate(() => store.set('devoirs.mini.glouton.open', 10)); // the closed levels too
    for (let l = 0; l <= 10; l++) { const r = await p.evaluate(l => { miniPick.glouton = l; glouPlay('science'); const M = _mini, s = M.state(), h = s.lives; for (let i = 0; i < 100; i++) M.S.tick(1 / 60); M.eat(true); const v = M.state().lives; for (let i = 0; i < 90; i++) M.S.tick(1 / 60); for (let i = 0; i < 120 && M.state().mode === 'play'; i++) M.eat(false); return { p: s.place, v: h - v, m: M.state().mode }; }, l);
      if (r.v !== 1 || r.m !== 'wait') bad.push(`glouton : niveau ${l} (${r.p}), cœurs perdus ${r.v}, puis ${r.m}`); await p.click('.msquit'); await p.waitForTimeout(80); if (await p.$('#mstage')) { bad.push('glouton : la croix ne ferme pas le jeu'); break; } }
    // JEU-222: the levels of 71-glouton-jeux.js are won by a careful player (three tries) and lost by one who touches nothing or holds on without looking
    bad.push(...await p.evaluate(() => { const out = [], raf = window.requestAnimationFrame, st = window.setTimeout, me = window.miniEnd; window.requestAnimationFrame = () => 0;
      const run = (l, play) => { miniPick.glouton = l; let Q = [], now = 0, res = '', n = 0; window.setTimeout = (f, ms) => { Q.push([now + (ms || 0) / 1000, f]); return 0; }; window.miniEnd = (a, b, c, d, won) => { res = won ? 'gagné' : 'perdu'; }; glouPlay('science'); const M = _mini;
        while (!res && now < 200) { now += 1 / 30; if (M.S.live) M.S.tick(1 / 30); const D = Q.filter(x => x[0] <= now); Q = Q.filter(x => x[0] > now); D.forEach(x => x[1]()); if (!M.S.live || n++ % 3) continue; const c = play === 'bien' ? M.J().bot(false) : play === 'appuie' ? { press: true, x: M.S.W * .8, y: M.S.H * .3 } : {}; if (c.x !== undefined) M.go(c.x, c.y); if (c.press !== undefined) M.press(c.press); if (c.tap) M.J().tap(c.tap); }
        if (M.S.live) M.S.stop(); return res || 'sans fin'; };
      GLOU_LV.forEach((P, l) => { if (!GLOU_JEUX[P.k]) return; if (![0, 1, 2].some(() => run(l, 'bien') === 'gagné')) out.push(`glouton : niveau ${l} (${P.n}), jamais gagné en trois essais soigneux`); ['rien', 'appuie'].forEach(h => { const r = run(l, h); if (r !== 'perdu') out.push(`glouton : niveau ${l} (${P.n}), « ${h} » donne « ${r} »`); }); });
      window.requestAnimationFrame = raf; window.setTimeout = st; window.miniEnd = me; return out; })); }
  // JEU-218: the poster plays by itself; every level opens in its own place, has its rule, its sounds and three hearts, can be won (with no wrong answer) and
  // is lost after three; the way to play is the one of its table; the cross leaves nothing behind
  if (id === 'memory') {
    for (const f of await p.evaluate(() => [...new Set(MEM_P.flatMap(P => P.trip || [P]).map(P => `art/${P.bg}.webp`)), ...MEM_SONS.map(n => `art/sfx/${n}.mp3`), ...miniWords(26).map(x => (miniLw(x.e).match(/lw\/([^.]+)/) || [])[1]).map(k => `art/bord/lw/${k}.webp`)])) if (!existsSync(join(root, f))) bad.push('memory : fichier absent, ' + f);
// its cards turn with real timers: watched as it plays, not stepped
    await p.waitForFunction(() => window._miniDemo && _miniDemo.state().done > 0, null, { timeout: 25000 }).catch(() => bad.push('memory : la partie de l’affiche ne trouve rien'));
    await p.evaluate(() => store.set('devoirs.mini.memory.open', 10));
    const res = await p.evaluate(() => { const out = [], wait = window.setTimeout, end = window.miniEnd, raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0;
      const run = (l, win) => { miniPick.memory = l; memEase[l] = 0; let Q = [], now = 0, res = '', cd = 0, kinds = new Set(); window.setTimeout = (f, ms) => { Q.push([now + (ms || 0) / 1000, f]); return 0; }; window.miniEnd = (a, b, c, d, won) => { res = won ? 'gagné' : 'perdu'; };
        memPlay('lecture'); if (_mem.state().lives !== 3) return 'pas trois cœurs';
        while (!res && now < 400) { now += 1 / 30; if (_mem.S.live) _mem.S.tick(1 / 30); const D = Q.filter(x => x[0] <= now); Q = Q.filter(x => x[0] > now); D.forEach(x => x[1]()); cd -= 1 / 30; if (!_mem.S.live || cd > 0 || _mem.state().mode !== 'play') continue;
          const M = _mem.M(), s = M.ai && M.ai(), k = _mem.state().k; if (!s) continue; kinds.add(k); cd = .5;
          // a wrong pair costs a heart only when the twin has been seen: the loser turns the same two cards again and again
          if (k === 'pair') { const c = win ? (s.open ? s.twin(s.open) : s.L[0]) : s.open ? s.L.find(x => x.i !== s.open.i && x.seen < 1) || s.L.find(x => x.i !== s.open.i) : s.L.find(x => x.seen && s.twin(x).seen) || s.L[0]; M.tap({ x: c.cx, y: c.cy }); }
          if (k === 'hat') s.pick(win ? s.g : s.H.find(h => h !== s.g && !h.got)); if (k === 'gone') { const i = s.A.findIndex(a => win ? a.x === s.miss : a.x !== s.miss && !a.no && !a.win); s.pick(i >= 0 ? i : s.A.findIndex(a => a.x === s.miss)); }
          if (k === 'list') { const f = s.F.find(f => win ? f.w === s.due : f.w !== s.due && !f.no); if (f) s.hit(f); } }
        _mem.S.stop(); const P = MEM_P[l], K = P.trip ? P.trip.map(x => x.k) : [P.k]; return (res || 'sans fin') + (win && K.some(k => !kinds.has(k)) ? ', façon de jouer absente' : ''); };
      for (let l = 0; l <= 10; l++) { const w = run(l, true), p = run(l, false); if (w !== 'gagné' || p !== 'perdu') out.push(`memory : niveau ${l} (${MEM_P[l].n0}), sans faute « ${w} », que des fautes « ${p} »`); }
      window.setTimeout = wait; window.miniEnd = end; window.requestAnimationFrame = raf; return out; }); bad.push(...res);
    await p.evaluate(() => { miniPick.memory = 1; miniMemory('lecture'); }); await p.click('#cgo'); await p.waitForTimeout(300); if (!await p.$('#mstage')) bad.push('memory : « Jouer ! » ne lance pas la partie');
    await p.click('.msquit'); await p.waitForTimeout(200); if (await p.$('#mstage')) bad.push('memory : la croix ne ferme pas le jeu'); }
  // JEU-166, JEU-167: the poster plays by itself and wins; every picture of the tables exists; every level opens on its own
  // place, can be won and can be lost, and the cross leaves nothing behind
  if (id === 'tchac' || id === 'tour') { const T = id === 'tour';
    const demo = await p.evaluate(T => { const D = window._miniDemo; if (!D || !D.S.live) return 'ne joue pas'; for (let i = 0; i < 4800 && D.S.live && D.state().mode !== 'party'; i++) D.S.tick(1 / 60); return D.state().mode === 'party' ? '' : 'ne gagne jamais'; }, T); if (demo) bad.push(`${id} : la partie de l'affiche ${demo}`);
    for (const f of await p.evaluate(T => (T ? [...TOU_P.flatMap(P => [P.bg, ...(P.base ? [`art/${P.base}.webp`] : []), ...(P.carry ? [`art/bord/lw/${P.carry}.webp`] : [])]), ...Object.keys(TOU_F).map(k => `art/${k}.webp`)] : TCH_P.flatMap(P => P.trip ? [] : [P.bg, ...P.f.map(k => `art/bord/lw/${k}.webp`)])), T)) if (!existsSync(join(root, f))) bad.push(`${id} : dessin absent, ${f}`);
    if (!T) { const c = await p.evaluate(() => TCH_P.flatMap(P => P.f || []).filter(k => !TCH_C[k])); if (c.length) bad.push('tchac : couleur absente, ' + c); }
    await p.evaluate(id => store.set('devoirs.mini.' + id + '.open', 10), id);
    for (let l = 0; l <= 10; l++) { const r = await p.evaluate(({ l, T }) => { miniPick[T ? 'tour' : 'tchac'] = l; const run = win => { const wait = window.setTimeout; window.setTimeout = f => { f(); return 0; }; if (T) touPlay('orthographe'); else tchPlay('geo'); window.setTimeout = wait; const M = T ? _tou : _tch, S = M.S; if (M.P && (T ? TOU_P[l].n0 !== M.P.n0 : (TCH_P[l].n0 !== M.L.n0))) return 'mauvais niveau';
          // JEU-224: rope, line, half and vine are won by the perfect player (aim) and lost by doing nothing
          // won: everything is cut, never a stone / monsters land on the pile; lost: only stones / monsters beside the ground
          M.S.later = () => {}; for (let i = 0; i < 60 * 240 && M.state().mode === 'play'; i++) { S.tick(1 / 60);
            if (T && M.J) { if (win) M.J().bot(0); else M.J().flop(); } else if (T) { if (M.state().ready) { M.put(0); if (!win) { const b = M.W0.B[M.W0.B.length - 1]; b.x = 50; M.W0.place(b); } } } else if (M.J()) { const J = M.J(), q = win && i % 6 === 0 && J.aim(); if (q) { M.down(); if (J.down) J.down(q[0]); for (let n = 1; n < q.length; n++) M.slash(q[n - 1], q[n]); if (J.up) J.up(q[q.length - 1]); } } else if (i % 6 === 0) M.F().filter(o => o.wait <= 0 && o.x > -900 && !o.hit && !!o.bad !== win).slice(0, 1).forEach(o => { M.down(); const A = o.cutA ?? 0, c = Math.cos(A) * o.r, s = Math.sin(A) * o.r; const keep = M.F().filter(q => q !== o); keep.forEach(q => { q.was = q.wait; q.wait = 9; }); M.slash({ x: o.x - c, y: o.y - s }, { x: o.x + c, y: o.y + s }); keep.forEach(q => { q.wait = q.was; }); }); }
          const m = M.state().mode; S.stop(); return m; };
        // the tower is won on real shapes, with some luck: its poster proves that it can be, each level that it can be lost
        if (!T) return run(true) + ' ' + run(false); if (TOU_P[l].way === 'slice' && run(true) !== 'party') return 'ne se gagne pas'; return run(false); }, { l, T });
      if (r !== (T ? 'end' : 'party end')) bad.push(`${id} : niveau ${l}, ${r}`); }
    await p.evaluate(T => { miniPick = {}; T ? miniTour('orthographe') : miniTchac('geo'); }, T); await p.click('#cgo'); await p.waitForTimeout(300); if (!await p.$('#mstage')) bad.push(id + ' : « Jouer ! » ne lance pas la partie');
    await p.click('.msquit'); await p.waitForTimeout(200); if (await p.$('#mstage')) bad.push(id + ' : la croix ne ferme pas le jeu'); }
  // JEU-211: the poster wins by itself; every level can be won by who aims (kAuto, the finger of the poster) and is lost by who does nothing
  // useful; the cross leaves nothing behind
  if (id === 'chateaux') {
    for (const f of await p.evaluate(() => [...CAT_M.flatMap(L => L.parts || [L]).map(L => `art/decor/${L.bg}.webp`), ...Array.from({ length: 10 }, (_, i) => [`art/cata/cata-${i}.webp`, `art/cata/cata-${i}-bras.webp`]).flat(), 'art/mon/histoire-22.webp', 'art/item/histoire-e8.webp'])) if (!existsSync(join(root, f))) bad.push(`${id} : dessin absent, ${f}`);
    await p.evaluate(id => store.set('devoirs.mini.' + id + '.open', 10), id);
    const r = await p.evaluate(() => { const out = [], wait = window.setTimeout, anim = Element.prototype.animate, end = window.miniEnd; Element.prototype.animate = () => ({});
      const run = (l, how) => { miniPick.chateaux = l; let Q = [], now = 0, res = '', box = null; window.setTimeout = (f, ms) => { Q.push([now + (ms || 0), f]); return 0; }; window.miniEnd = (a, b, c, d, won) => { res = won ? 'gagné' : 'perdu'; };
        if (how === 'affiche') { box = document.createElement('div'); box.style.cssText = 'position:fixed;inset:0;width:420px;height:420px'; document.body.append(box); } catPlay('histoire', box); const at = () => box ? _miniDemo : _cat;
        for (let t = 0, w = 1; t < 300 && !res; t += 1 / 30) { now += 1000 / 30; for (const q of Q.filter(q => q[0] <= now)) { Q.splice(Q.indexOf(q), 1); q[1](); } if (res) break; const S = at(), D = S.dev; if (how === 'vise' && !S.auto) kAuto(S);
          // who throws at the ground, or leaps when it is wrong
          if (how === 'perd' && D.mode === 'play' && (w -= 1 / 30) < 0) { w = 1.2; if (D.k === 'leap') { const n = D.N[D.at], m = D.N[D.at + 1], g = D.ang(n), o = D.spot(n); let x = o.x, y = o.y, vy = -Math.sin(g) * D.V0, d = 9; for (let q = 0; q < 2.6; q += .02) { vy += D.GR * .02; x += Math.cos(g) * D.V0 * .02; y += vy * .02; const z = D.spot(m, q); d = Math.min(d, Math.hypot(z.x - x, z.y - y)); } w = .1; if (!D.fly && d > D.r + .2) D.leap(); } else if (D.k !== 'guard' && !D.b && !D.cool) D.shoot({ x: -.3, y: -.15 }); }
          S.tick(1 / 30); if (box && ['party', 'end'].includes(at().dev.mode)) res = at().dev.mode === 'party' ? 'gagné' : 'perdu'; }
        at().stop(); if (box) box.remove(); window.setTimeout = wait; return res; };
      for (let l = 0; l <= 10; l++) for (const [how, want] of [['affiche', 'gagné'], ['vise', 'gagné'], ['perd', 'perdu']]) { let w = ''; for (let i = 0; i < 4 && w !== want; i++) w = run(l, how); if (w !== want) out.push(`niveau ${l}, ${how} : ${w || 'ne finit pas'}`); }
      Element.prototype.animate = anim; window.miniEnd = end; return out; });
    bad.push(...r.map(x => `${id} : ${x}`));
    await p.evaluate(() => { miniPick = {}; miniCatapulte('histoire'); }); await p.click('#cgo'); await p.waitForTimeout(300); if (!await p.$('#mstage')) bad.push(id + ' : « Jouer ! » ne lance pas la partie');
    await p.click('.msquit'); await p.waitForTimeout(200); if (await p.$('#mstage')) bad.push(id + ' : la croix ne ferme pas le jeu'); }
  if (err.length) bad.push(id + ' : ' + err.join(' ; ')); await ctx.close(); }));
for (const [name, at] of Object.entries(places)) if (new Set(Object.values(at)).size > 1) bad.push(`affiche ${name} : la structure change d'un jeu à l'autre, ${JSON.stringify(at)}`);
// JEU-170 (Glums 28/12): a present may allow several levels, only a round won opens the next one, in every game; the scene
// of the present lights up no level that is still closed
{ const { ctx, p } = await open('');
  bad.push(...await p.evaluate(() => { const out = [], was = miniCap; for (const cat of Object.keys(MINI)) { const id = MINI[cat].id, key = 'devoirs.mini.' + id + '.open'; store.set(key, 0); miniPick = {}; let open = 0;
    MINI_CAPS.forEach((cap, j) => { miniCap = () => cap; const say = t => out.push(`${id} : cadeau ${j + 1}, ${t}`);
      if (miniTop(id) !== open) say(`niveau ${miniTop(id)} ouvert au lieu de ${open}`);
      const d = document.createElement('div'); d.innerHTML = miniRevealLevels(cat, j); const lit = d.querySelectorAll('.mrh,.mrn').length, gold = d.querySelectorAll('.mrw').length; if (lit !== open + 1 || gold !== cap - open) say(`la scène allume ${lit} niveaux et en promet ${gold}`);
      while (open < cap) { miniPick = {}; miniEnd(id, 1, () => {}, '', false); if (miniTop(id) !== open) say(`une partie perdue ouvre le niveau ${miniTop(id)}`); miniEnd(id, 1, () => {}, '', true); if (miniTop(id) !== ++open) { say(`une partie gagnée au niveau ${open - 1} ouvre le niveau ${miniTop(id)}`); break; } }
      miniPick = {}; miniEnd(id, 1, () => {}, '', true); if (open < 10) { if (miniTop(id) !== open) say('un niveau au-dessus du cadeau est ouvert'); open++; } }); }
    miniCap = was; return out; })); await ctx.close(); }
await b.close(); srv.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Mini-jeux : ${ids.join(', ')} s'ouvrent sans erreur.`);
