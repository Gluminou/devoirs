// TEC-34 (Glums 23/12, idée du rapport de ChatGPT) : les cas pièges du CP, ceux qui se vérifient sans enfant.
// 1. Le tirage. Chaque thème de maths ouvert en CP, dans les trois langues, à chaque étape, est tiré 250 fois : l'égalité
//    affichée est juste une fois la réponse posée, le signe est le bon, la réponse est parmi les choix et une seule fois,
//    aucun choix en double, une somme se paie avec le porte-monnaie. Les pièges doivent aussi SORTIR (0 à répondre,
//    91 et 91 à comparer, 89 et 99 puis le suivant, la retenue qui finit par 0…) : une liste les réclame.
// 2. Le jeu. Les mêmes pièges sont posés à l'écran et joués avec les vrais boutons : 0 n'est pas une case vide, ✓ sans
//    rien ne compte pas une erreur, deux fois le même mot dans la phrase s'échange, une pièce se reprend, etc.
//   node tools/check-pieges.mjs        CHROME=<chemin> pour un Chrome déjà installé
// La Lecture, la Géographie et les maths ont leurs questions dans l'app : le contenu privé n'est pas nécessaire.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join, normalize, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = createServer((q, r) => {
  const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/index.html`;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), bad = [];
const PLACES = { continents: ['eu', 'as', 'af', 'am', 'oc', 'an'], oceans: ['pac', 'atl', 'ind'] }; // ce que le CP demande de toucher
let drawn = 0, played = 0;

async function page(ui) {
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, serviceWorkers: 'block' }), p = await ctx.newPage();
  p.on('pageerror', e => bad.push(`${ui} : erreur ${e.message}`));
  await p.addInitScript(([ui, PLACES]) => {
    if (sessionStorage.getItem('chk')) return; sessionStorage.setItem('chk', 1); localStorage.clear();
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('devoirs-content', { sections: ['maths', 'geo', 'lecture'], geo: { levels: Object.entries(PLACES).map(([kind, items]) => ({ kind, items })) }, maths: { count: 10, exercises: [] } });
    set('devoirs.lang', ui); set('devoirs.grade', 'CP'); set('devoirs.reset', '2026-12-18-zero'); set('devoirs.fusion', 1); set('devoirs.ladder', 16); set('devoirs.ftue', { done: '2026-01-01' });
    window.speechSynthesis && (speechSynthesis.speak = () => {}); // la voix d'un navigateur sans écran ne finit jamais
  }, [ui, PLACES]);
  await p.goto(url); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); });
  await p.evaluate(() => { C.maths = { count: 10, exercises: Object.keys(GEN).map(t => ({ id: t, type: t, title: t })) }; });
  return p;
}

// ---------- 1. le tirage ----------
for (const ui of ['fr', 'en', 'zh']) {
  const p = await page(ui);
  const r = await p.evaluate(() => {
    const out = new Map(), hit = {}, top = stopTop('maths'), N = 250; let n = 0;
    const calc = s => { const t = s.replace(/\s/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'); return /^[\d+*/-]+$/.test(t) ? Function(`return ${t}`)() : null; };
    const see = k => { hit[k] = (hit[k] || 0) + 1; };
    for (const t of Object.keys(GEN)) {
      const st = (MSTEPS[t] || []).filter(x => x[0] <= top); if (!st.length) continue;
      st.forEach(([L, m], j) => { for (let z = 0; z < N; z++) {
        const q = make({ t, m, lo: stepFloor(t, j, top), s: Math.floor(Math.random() * 1e9) }); n++;
        const err = x => { const k = `${t}, étape ${j + 1} : ${x}`; if (!out.has(k)) out.set(k, String(q.q || q.say || q.k).slice(0, 80)); }; // un exemple par panne
        const txt = [q.q, q.say, q.l, q.html, q.why, ...(q.calc || [])].join(' ');
        if (/undefined|NaN|\bnull\b|\{\w+\}/.test(txt)) err('texte cassé');
        // CON-171, CON-172 : × et ÷ ne s'apprennent pas au CP ; « 1 heures » ; une assiette n'est pas « chacun »
        if (UIL === 'fr' && t !== 'mult' && /[×÷]/.test(txt)) err('signe × ou ÷ au CP');
        if (UIL === 'fr' && /(?<!\d)1 heures/.test(txt)) err('« 1 heures »');
        if (UIL === 'fr' && /assiettes, chacun/.test(txt)) err('« chacun » pour des assiettes');
        if (q.a === undefined || q.a === null || q.a === '') err('pas de réponse');
        if (q.choices) { const c = q.choices.map(String);
          if (new Set(c.map(x => x.trim().toLowerCase())).size !== c.length) err('deux choix identiques');
          if (c.filter(x => x === String(q.a)).length !== 1) err('la réponse n’est pas une seule fois parmi les choix');
          if (c.length < 2) err('moins de deux choix'); }
        else if (q.cmp) { const [x, y] = q.q.split('?').map(v => parseFloat(v)), // CON-184: « 17 m ? 12 m », same unit on both sides
          ok = x < y ? '<' : x > y ? '>' : '='; if (q.a !== ok) err('mauvais signe'); see('compare ' + ok); }
        else if (q.trace) { const T = q.trace, [a, b, c] = T.trip.map(i => T.pts[i]); if ((b[0] - a[0]) * (c[1] - a[1]) !== (b[1] - a[1]) * (c[0] - a[0])) err('les trois points ne sont pas alignés'); }
        else if (!q.setclock && !q.mystery) { if (!Number.isInteger(+q.a) || +q.a < 0 || String(q.a).length > 5) err('réponse impossible à écrire avec les touches');
          if (q.col && String(q.a).length > 3) err('réponse trop longue pour les colonnes'); }
        if (typeof q.q === 'string' && q.q.split('=').length === 2 && q.q.split('?').length === 2 && !q.choices) {
          const [l, rr] = q.q.replace('?', q.a).split('=').map(calc); if (l !== null && rr !== null && Math.abs(l - rr) > 1e-9) err('égalité fausse avec la réponse'); }
        if (q.money) { const s = new Set([0]); q.money.purse.forEach(v => [...s].forEach(x => s.add(x + v))); if (!s.has(q.money.target)) err('somme impossible à payer'); }
        if (+q.a === 0) see(t + ' 0');
        if (t === 'next' && /9$/.test(q.k)) see('next 9'); if (t === 'next' && +q.k === 99) see('next 99');
        if (t === 'prev' && /0$/.test(q.k)) see('prev 0'); if (t === 'prev' && +q.k === 100) see('prev 100');
        if (t === 'trou' && /^\?/.test(q.k)) see('trou à gauche'); if (t === 'trou' && /\+\?/.test(q.k)) see('trou à droite');
        if (t === 'soustrou') { const [x, y] = q.k.split('-?='); if (x === y) see('soustrou a − ? = a'); if (y === '0') see('soustrou a − ? = 0'); }
        if (t === 'add') { const [x, y] = q.k.split('+').map(Number); if (x % 10 && y % 10 && (x + y) % 10 === 0) see('add retenue ronde'); }
        if (t === 'sub') { const [x, y] = q.k.split('-').map(Number); if (x % 10 < y % 10) see('sub avec échange'); }
        if (t === 'addpose' && q.a % 10 === 0) see('addpose finit par 0');
      } });
    }
    const open = t => (MSTEPS[t] || []).some(x => x[0] <= top);
    const need = { 'compare =': 'compare', 'compare <': 'compare', 'compare >': 'compare', 'next 9': 'next', 'next 99': 'next', 'prev 0': 'prev', 'prev 100': 'prev', 'trou à gauche': 'trou', 'trou à droite': 'trou',
      'soustrou a − ? = a': 'soustrou', 'soustrou a − ? = 0': 'soustrou', 'sub 0': 'sub', 'add retenue ronde': 'add', 'sub avec échange': 'sub', 'addpose finit par 0': 'addpose' };
    for (const k in need) if (open(need[k]) && !hit[k]) out.set(`cas piège jamais proposé : ${k}`, 'maths');
    return { out: [...out].map(([k, v]) => `${k} (${v})`), n };
  });
  drawn += r.n; bad.push(...r.out.map(x => `${ui} : ${x}`));
  if (ui !== 'fr') { await p.context().close(); continue; }

  // ---------- 2. le jeu ----------
  const check = (what, ok) => { played++; if (!ok) bad.push(`joué : ${what}`); };
  const pose = q => p.evaluate(q => { battle = null; runMaths({ id: 'piege', type: q.type, title: 'Piège' }, [q, q], false); }, { l: '', calc: ['', q.a, ''], why: '', k: 'piege', cat: '', ...q });
  const keys = async s => { for (const c of s) await p.click(`.pad [data-k="${c}"]`); };
  const ok = () => p.click('.pad [data-k="ok"]');
  const state = () => p.evaluate(() => document.querySelector('#fb .say.ok') ? 'juste' : (document.getElementById('nx') || document.getElementById('gsgo')) ? 'faux' : 'rien');

  const zero = { type: 'soustrou', q: '7 − ? = 7', a: 0 };
  await pose(zero); await ok(); check('✓ sans rien écrire ne compte pas', await state() === 'rien');
  await keys('0'); await ok(); check('7 − ? = 7 : 0 est une réponse', await state() === 'juste');
  await pose(zero); await keys('7'); await p.click('.pad [data-k="b"]'); await ok(); check('✓ après avoir tout effacé ne compte pas', await state() === 'rien');
  await pose(zero); await keys('7'); await ok(); check('7 − ? = 7 : 7 est faux', await state() === 'faux');
  for (const [x, y, s] of [[91, 91, '='], [85, 91, '<'], [91, 85, '>'], [13, 31, '<'], [30, 3, '>']]) for (const t of ['<', '=', '>']) {
    await pose({ type: 'compare', q: `${x} ? ${y}`, a: s, cmp: 1 }); await p.click(`.cmp [data-c="${t}"]`);
    check(`${x} ${t} ${y} est ${t === s ? 'juste' : 'faux'}`, await state() === (t === s ? 'juste' : 'faux')); }
  for (const [x, y] of [[89, 90], [99, 100]]) { await pose({ type: 'next', q: `${x} → ?`, a: y }); await keys(String(y)); await ok(); check(`après ${x}, ${y}`, await state() === 'juste'); }
  // en colonnes, on écrit les unités d'abord : 22 + 18 = 40 s'écrit 0 puis 4
  const pose40 = await p.evaluate(() => { for (let z = 0; z < 5000; z++) { const q = GEN.addpose(50, 0); if (q.a === 40) return q; } });
  await pose({ type: 'addpose', ...pose40 }); await keys('04'); await ok(); check('colonnes : 40 s’écrit 0 puis 4', await state() === 'juste');
  await pose({ type: 'addpose', ...pose40 }); await keys('4'); await ok(); check('colonnes : 4 seul est faux', await state() === 'faux');
  // la monnaie : toutes les façons de payer se valent, une pièce posée se reprend
  const five = { type: 'monnaie', money: { target: 5, purse: [5, 2, 2, 2, 1, 1, 1, 1] }, a: 5 };
  for (const [how, js] of [['un billet de 5', [0]], ['2 + 2 + 1', [1, 2, 4]], ['2 + 1 + 1 + 1', [3, 5, 6, 7]], ['5 + 2, la pièce de 2 reprise', [0, 1, 1]]]) {
    await pose(five); for (const j of js) await p.click(`.purse [data-j="${j}"]`); await p.click('#mok'); check(`payer 5 avec ${how}`, await state() === 'juste'); }
  // CON-193 : une condition. Le compte juste sans la condition : un rappel d'abord, une erreur ensuite ; puis le porte-monnaie montre la solution
  const few = { type: 'monnaie', money: { target: 28, purse: [20, 10, 10, 5, 2, 1, 1, 1], parts: [20, 5, 2, 1], rule: 'moins' }, a: 28, calc: ['', 28, ' €'] }, one = { type: 'monnaie', money: { target: 11, purse: [10, 5, 2, 2, 2, 1], parts: [5, 2, 2, 2], rule: 'sans1' }, a: 11, calc: ['', 11, ' €'] };
  const pay = async (q, js, twice) => { await pose(q); for (const j of js) await p.click(`.purse [data-j="${j}"]`); await p.click('#mok'); const a = await state(); if (twice) await p.click('#mok'); return a + ' ' + await state(); };
  check('28 € avec 4 pièces et billets', await pay(few, [0, 3, 4, 5]) === 'juste juste'); check('28 € avec 5 pièces et billets : rappel, puis faux', await pay(few, [1, 2, 3, 4, 5], 1) === 'rien faux');
  check('la solution est montrée, pas ce qu’elle avait pris', await p.evaluate(() => [...document.querySelectorAll('.purse .sol')].map(b => b.dataset.j).join() === '0,3,4,5' && !document.querySelector('.purse [aria-pressed="true"]')));
  check('11 € sans pièce de 1 €', await pay(one, [1, 2, 3, 4]) === 'juste juste'); check('11 € avec la pièce de 1 € : rappel, puis faux', await pay(one, [0, 5], 1) === 'rien faux');
  const odd = await p.evaluate(() => { const out = []; window.PAY_RULE = 1; for (const [m, lo] of [[10, 5], [15, 10], [30, 15], [50, 30], [100, 50]]) for (let k = 0; k < 400; k++) { const q = GEN.monnaie(m, lo), y = q.money, sum = y.parts.reduce((a, b) => a + b, 0), left = [...y.purse];
      if (sum !== y.target || y.purse.includes(y.target) || y.parts.some(v => { const i = left.indexOf(v); if (i < 0) return 1; left.splice(i, 1); }) || y.rule === 'sans1' && y.parts.includes(1)) out.push(q.k); } window.PAY_RULE = 0; return out; });
  check(`2 000 sommes payables, jamais avec une seule pièce ou un seul billet ${odd.slice(0, 3)}`, !odd.length);
  await pose(five); await p.click('#mok'); check('payer sans rien poser ne compte pas', await state() === 'rien');

  // Lecture : la phrase à remettre dans l'ordre (deux tuiles pareilles s'échangent), le mot à écrire lettre par lettre
  const same = await p.evaluate(() => { const pk = LECT.PACKS['fr-FR'], key = x => x.t;
    const s = pk.sentences().map(t => ({ t, i: t.w.findIndex((x, n) => t.w.findIndex(y => key(y) === key(x)) < n) })).find(x => x.i > 0); if (!s) return null;
    return { p: s.t.p, w: s.t.w.map(key), i: s.i, j: s.t.w.findIndex(y => key(y) === key(s.t.w[s.i])) }; });
  const lect = (sp, n) => p.evaluate(([sp, n]) => { battle = null; const pk = LECT.PACKS['fr-FR']; LECT.playTrial('fr-FR', Array.from({ length: n }, () => LECT.makeQ(pk, sp))); }, [sp, n]);
  const tile = j => p.click(`.lbank .ltile[data-j="${j}"]`), no2 = t => t.replace(/[.!?]$/, '').split(' ').pop(), line = () => p.evaluate(() => document.querySelector('#lline').className.match(/\b(ok|no)\b/)?.[1] || 'rien');
  if (!same) check('une phrase avec deux fois le même mot existe', false);
  else { const all = same.w.map((_, n) => n), swap = all.map(n => n === same.i ? same.j : n === same.j ? same.i : n);
    await lect({ x: 'ordre', t: same.p, o: all }, 2); for (const j of swap) await tile(j); await p.click('#lok'); check(`« ${same.w.join(' ')} » : les deux tuiles pareilles s’échangent`, await line() === 'ok');
    await lect({ x: 'ordre', t: same.p, o: all }, 2); for (const j of [...all].reverse()) await tile(j); await p.click('#lok'); check(`« ${same.w.join(' ')} » à l’envers est faux`, await line() === 'no'); }
  // CON-179 : une phrase qui a deux ordres justes accepte les deux ; le point ne trahit pas le dernier mot quand il peut bouger
  const deux = await p.evaluate(() => { const out = { bad: [], l: [] }, no = t => t.replace(/[.!?]$/, '');
    for (const code of ['fr-FR', 'en-GB']) { const pk = LECT.PACKS[code]; for (const t of pk.sentences()) for (const y of LECT.ORDER_ALSO[t.p] || []) { const w = t.w.map(x => no(pk.plain(x.t))), libre = w.map((_, n) => n), o = []; let reste = no(y);
      while (reste) { const n = libre.find(n => reste === w[n] || reste.startsWith(w[n] + ' ')); if (n == null) break; o.push(n); libre.splice(libre.indexOf(n), 1); reste = reste.slice(w[n].length + 1); }
      if (reste || libre.length) out.bad.push(y); else out.l.push({ code, p: t.p, y, o, all: w.map((_, n) => n) }); } }
    const vues = new Set(out.l.map(x => x.p)); for (const k in LECT.ORDER_ALSO) if (!vues.has(k)) out.bad.push(k + ' (phrase absente)'); return out; });
  check(`deux ordres justes : mêmes mots des deux côtés ${deux.bad.join(' | ')}`, !deux.bad.length && deux.l.length > 15);
  await p.waitForTimeout(5000); // les parties précédentes finissent leur correction
  for (const x of deux.l) for (const o of [x.o, x.all]) { await p.evaluate(([x]) => { if (typeof leave === 'function') leave(); battle = null; const pk = LECT.PACKS[x.code]; LECT.playTrial(x.code, [0, 1].map(() => LECT.makeQ(pk, { x: 'ordre', t: x.p, o: x.all }))); }, [x]);
    await p.waitForTimeout(60); const mis = await p.evaluate(o => { for (const j of o) document.querySelector(`.lbank .ltile[data-j="${j}"]`)?.click(); return !document.getElementById('lok').disabled; }, o); if (!mis) { check(`« ${x.y} » : tuiles ${o} toutes posées`, false); continue; }
    const bout = await p.evaluate(() => [...document.querySelectorAll('.lbank .ltile')].filter(b => /[.!?]$/.test(b.textContent.trim())).length); await p.evaluate(() => document.getElementById('lok').click());
    check(`« ${o === x.o ? x.y : x.p} » est juste`, await line() === 'ok'); check(`« ${x.y} » : le point est ${bout ? 'sur un mot qui bouge' : 'à sa place'}`, !bout || no2(x.p) === no2(x.y)); }
  // CON-180 : les lettres proposées pour écrire un mot anglais sont anglaises
  const lettres = await p.evaluate(() => { const pk = LECT.PACKS['en-GB'], s = new Set(); let n = 0; for (const t of pk.words.filter(pk.spell)) for (let z = 0; z < 4; z++) { const q = LECT.spellQ(pk, t); n++; q.o.forEach(o => s.add(o.x.t)); if (q.o.length < q.w.length + 1) s.add('aucun piège : ' + t.p); } return [n, [...s].filter(c => !/^[a-z]$/.test(c))]; });
  check(`écrire un mot anglais : lettres anglaises seulement ${lettres[1].join(' ')}`, lettres[0] > 100 && !lettres[1].length);
  const twice = await p.evaluate(() => { const pk = LECT.PACKS['fr-FR'], t = pk.words.find(x => { const l = [...pk.plain(x.w).toLowerCase()]; return pk.spell(x) && new Set(l).size < l.length; }); return t && { p: t.p, l: [...pk.plain(t.w).toLowerCase()] }; });
  if (!twice) check('un mot à écrire avec deux fois la même lettre existe', false);
  else { const l = twice.l, i = l.findIndex((c, n) => l.indexOf(c) < n), j = l.indexOf(l[i]), swap = l.map((_, n) => n === i ? j : n === j ? i : n), sp = { x: 'ecrire', t: twice.p, o: l };
    await lect(sp, 2); for (const n of swap) await tile(n); await p.click('#lok'); check(`« ${l.join('')} » : les deux lettres pareilles s’échangent`, await line() === 'ok');
    // une lettre du milieu reprise puis remise au bout : le mot est faux, et la ligne n'a perdu aucune lettre
    await lect(sp, 2); for (const n of l.keys()) await tile(n); await p.click('#lline [data-p="1"]'); check('une lettre du milieu se reprend', await p.evaluate(() => document.querySelectorAll('#lline .ltile').length) === l.length - 1);
    await tile(1); const now = [l[0], ...l.slice(2), l[1]].join(''); await p.click('#lok'); check(`« ${now} » au lieu de « ${l.join('')} »`, await line() === (now === l.join('') ? 'ok' : 'no')); }

  // Géographie : toucher n'importe quel morceau du continent ou de l'océan suffit (les îles, les deux côtés de la carte)
  // CON-138 : un premier toucher vise seulement, le second au même endroit répond
  // (la carte est touchée par le code : un clic au milieu d'un petit pays en bord d'écran tomberait à côté)
  for (const [kind, ids] of Object.entries(PLACES)) for (const id of ids) {
    const show = () => p.evaluate(([k, id]) => { battle = null; const q = makeGeo({ k, f: 'tap', id, s: 1 }); runChoice({ id: k, title: 'Piège' }, [q, q], false, { cat: 'geo' });
      const a = k === 'oceans' ? 'o' : 'c', L = [...document.querySelectorAll('.map [data-id],.map [data-o]')], own = L.filter(x => x.dataset[a] === q.a), i = x => L.indexOf(x);
      const size = x => { const r = x.getBoundingClientRect(); return r.width * r.height; }, by = f => [...own].sort((x, y) => f(x) - f(y));
      return own.length ? { good: [...new Set([by(size)[0], by(x => x.getBoundingClientRect().left)[0], by(x => -x.getBoundingClientRect().right)[0]].map(i))], wrong: i(L.find(x => x.dataset[a] && x.dataset[a] !== q.a)) } : null; }, [kind, id]);
    // drawn and touched in the same breath: the timer of the answer before must not change the screen in between
    const tap = i => p.evaluate(([k, id, i]) => { battle = null; const q = makeGeo({ k, f: 'tap', id, s: 1 }); runChoice({ id: k, title: 'Piège' }, [q, q], false, { cat: 'geo' }); const L = document.querySelectorAll('.map [data-id],.map [data-o]'); L[i].dispatchEvent(new MouseEvent('click', { bubbles: true })); if (!document.querySelector('.map .aimg path')) return 'lieu visé pas montré'; if (document.querySelector('.dot.ok,.dot.no')) return 'un seul toucher a répondu'; L[i].dispatchEvent(new MouseEvent('click', { bubbles: true })); const d = document.querySelector('.dot'); return d.classList.contains('ok') ? 'juste' : d.classList.contains('no') ? 'faux' : 'rien'; }, [kind, id, i]);
    const m = await show(); if (!m) { check(`${kind}, ${id} : l'endroit est sur la carte`, false); continue; }
    for (const i of m.good) check(`${kind}, ${id} : le plus petit morceau et les deux bords comptent`, await tap(i) === 'juste');
    check(`${kind}, ${id} : à côté est faux`, await tap(m.wrong) === 'faux'); }
  // Les questions dessinées de geoq.js (« Touche le continent des pandas ») : on répond en touchant n'importe quel pays du
  // continent, et c'est le continent entier qui s'entoure. De 4.179 à 4.187, la Chine y était comptée fausse.
  const banque = await p.evaluate(() => { const out = [];
    for (const k of Object.keys(GEOQ)) for (const id of Object.keys(GEOQ[k])) { let q = null; try { q = makeGeo({ k, f: 'q', id, s: 1 }); } catch (e) {} if (!q || !q.map || !q.map.tap) continue;
      const play = f => { battle = null; runChoice({ id: k, title: 'Piège' }, [1, 2].map(() => makeGeo({ k, f: 'q', id, s: 1 })), false, { cat: 'geo' }); const el = f(), hit = () => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        hit(); const vise = document.querySelectorAll('.map .aimg path').length / 2; hit(); const d = document.querySelector('.dot'); return [d.classList.contains('ok') ? 'juste' : d.classList.contains('no') ? 'faux' : 'rien', vise]; };
      const L = () => [...document.querySelectorAll('.map .rg')], own = () => [...document.querySelectorAll('.map ' + q.good)], err = []; play(() => L()[0]); const n = own().length; if (!n) err.push("la réponse n'est pas sur la carte");
      for (const j of new Set([0, n >> 1, n - 1])) { if (!n) break; let nom = ''; const [r, v] = play(() => { const el = own()[j]; nom = el.dataset.id; return el; }); if (r !== 'juste') err.push(`${nom} compté ${r}`); if (v !== n) err.push(`${v} morceau(x) entouré(s) sur ${n}`); }
      const [r] = play(() => L().find(x => !x.matches(q.good))); if (r !== 'faux') err.push(`à côté compté ${r}`);
      out.push([`${k}, ${id} « ${q.say} »`, err]); }
    return out; });
  check(`questions à toucher de geoq.js trouvées (${banque.length})`, banque.length >= 9);
  for (const [nom, err] of banque) check(`${nom} : ${err.join(' ; ')}`, !err.length);
  await p.context().close();
}
await b.close(); srv.close();
if (bad.length) { console.error(`${bad.length} problème(s) :\n` + bad.slice(0, 60).join('\n') + (bad.length > 60 ? `\n… et ${bad.length - 60} autres` : '')); process.exit(1); }
console.log(`Cas pièges du CP : ${drawn} questions de maths tirées dans les trois langues, ${played} pièges joués à l'écran, tous bons.`);
