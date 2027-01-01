// Backlog TEC-15 (22 December 2026): the 4.121 shipped five Lecture exercises that froze on the first answer, and no
// check saw it, because none of them ever answered a question. This one plays the app like a child: every Lecture
// exercise in each language, every maths theme, then one Test in each subject, each played to its end card. Answers are
// right and wrong in turn (the right one when the page tells it, else another choice each time). It fails on a script
// error, on a screen where nothing moves any more (answered but no way on, or nothing to touch), and on a screen that
// shows « undefined », « NaN » or « [object » (CON-152, 26 December 2026: four « undefined » in place of the drawings).
//   node tools/check-reponses.mjs                       made-up content (the real one is private), as in the CI
//   node tools/check-reponses.mjs ../devoirs-data/content.json      the real content, before a version
//   --langue=en|zh       the app in that language (its own maths themes, e.g. the English Year 2 of CON-30 and CON-31)
//   --aide               the exercises only, each one as the third try of a nap (JEU-89): it must open on a solved example,
//                        explain each mistake then ask the question again, and wake the monster whatever the score
//   --only=lecture|maths|tests        CHROME=<path> to use an installed Chrome
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join, normalize, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const args = process.argv.slice(2), only = (args.find(a => a.startsWith('--only=')) || '').slice(7);
const part = ((args.find(a => a.startsWith('--part=')) || '').slice(7) || '1/1').split('/').map(Number); // --part=2/4: the second quarter of the maths themes, or of the Lecture exercises (all languages together)
const aide = args.includes('--aide'); let sawDemo = 0, sawRedo = 0, erred = 0;
const exo = (args.find(a => a.startsWith('--exo=')) || '').slice(6); // --exo=ordre,flash: only these Lecture or maths exercises
const langue = (args.find(a => a.startsWith('--langue=')) || '').slice(9);
const file = args.find(a => !a.startsWith('--'));
const REAL = file ? JSON.parse(readFileSync(file, 'utf8')) : null;
const SQ = (sub, th) => Array.from({ length: 48 }, (_, i) => ({ id: `${sub}-${i}`, th: th[i % th.length], lvl: i % 12, q: `Question ${i} ?`, pic: '🐄',
  ch: [['réponse un', ''], ['réponse deux', ''], ['réponse trois', ''], ['réponse quatre', '']], a: i % 4, why: 'Parce que.' }));
const fake = types => ({
  sections: ['orthographe', 'lecture', 'maths', 'science', 'histoire'], dictee: { langs: ['fr-FR', 'en-GB', 'zh-CN'], start: [0, 14], count: 15 },
  maths: { count: 10, exercises: types.map(t => ({ id: t, type: t, max: 20, title: t })) },
  science: { themes: [{ id: 'vivant', title: 'Le vivant', icon: '🐛' }, { id: 'corps', title: 'Le corps', icon: '🫀' }], questions: SQ('sci', ['vivant', 'corps']) },
  // CON-73: Orthographe, questions in French and in English, and numbers to write in every language
  orthographe: { themes: [{ id: 'lettres', title: 'Les lettres', icon: '✏️' }, { id: 'tricky', title: 'Tricky words', icon: '✏️' }],
    questions: [...SQ('ortf', ['lettres']), ...SQ('orte', ['tricky']).map(q => ({ ...q, pays: ['en'] }))] },
  histoire: { themes: [{ id: 'calendrier', title: 'Le temps', icon: '📅' }], questions: SQ('hist', ['calendrier']) },
});
const BASE = { 'devoirs.orthopen': '1', /* CON-157: this child has opened Orthographe */ 'devoirs.name': '"Essai"', 'devoirs.avatar': '{"hair":"queue"}', 'devoirs.tests': '[]',
  'devoirs.ftue': JSON.stringify({ done: '2026-12-20', was: 'profil existant' }), ...(langue ? { 'devoirs.lang': JSON.stringify(langue) } : {}) };

// the page from a small local server (the service worker, fetch() and the clips need http)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = createServer((q, r) => {
  const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/index.html`;

const bad = [], b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ctx = await b.newContext({ viewport: { width: 1024, height: 768 }, serviceWorkers: 'block' });
await ctx.addInitScript(s => {
  if (sessionStorage.getItem('chk')) return; sessionStorage.setItem('chk', 1); sessionStorage.setItem('mm.pgate', String(Date.now()));
  localStorage.clear(); for (const k in s) localStorage.setItem(k, s[k]);
  // no sound in this check: the device voice of a headless browser never ends
  window.speechSynthesis && (speechSynthesis.speak = () => {});
}, BASE);
const p = await ctx.newPage();
let where = 'ouverture';
p.on('pageerror', e => bad.push(`${where} : ${e.message}`));
p.on('dialog', d => d.dismiss().catch(() => {}));
await p.goto(url);
await p.waitForTimeout(800);
const types = await p.evaluate(() => Object.keys(GEN));
await p.evaluate(c => localStorage.setItem('devoirs-content', JSON.stringify(c)), REAL || fake(types));
await p.reload();
await p.waitForTimeout(1000);
const unlock = () => p.evaluate(quiet => {
  if (quiet) window.speak = () => new Promise(r => setTimeout(r, 40)); // --aide: every mistake is corrected twice, no time to hear it all
  document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked');
  const f = document.getElementById('ftue'); if (f) f.remove(); document.body.classList.remove('in-ftue');
  // a reveal left open by the end of the previous Test
  document.querySelectorAll('#reveal').forEach(x => { const bt = [...x.querySelectorAll('button')]; if (bt.length) bt[bt.length - 1].click(); else x.remove(); });
}, aide || only === 'maths'); // SON-41: 88 maths exercises with two clips after every mistake; the listening itself is checked by check-corrections-lues
await unlock();
// PAR-79: CE1 and CE2 are closed in the app until v1.0; their questions stay checked here
const set = kv => p.evaluate(kv => { ['CE1', 'CE2'].forEach(g => CLASSES.includes(g) || CLASSES.push(g)); for (const [k, v] of Object.entries(kv)) store.set(k, v); }, kv);

// one gesture of a child: go on when there is a button for it, else answer (right on even turns when the page knows it)
const STEP = n => p.evaluate(n => {
  const v = view(), vis = e => !!e && e.offsetParent !== null && !e.disabled, all = s => [...v.querySelectorAll(s)].filter(vis);
  // the last button of a reveal is « later » when there are two (a won mini-game: « Play! » would leave the Test)
  for (const o of document.querySelectorAll('.reveal, #reveal, .ovl, .modal')) { const bt = [...o.querySelectorAll('button')].filter(vis); if (bt.length) { bt[bt.length - 1].click(); return 'overlay'; } }
  // CON-105: touch what changed before the choices appear (three touches beside show it)
  const chg = v.querySelector('.chg:not(.found) .chgp'); if (chg && vis(chg)) { const p = v.querySelector('.chg .chgp[data-c="0"]') || chg; for (let k = 0; k < 3; k++) p.click(); if (!v.querySelector('.chg.found')) throw new Error('CON-105: the choices never appeared'); return 'change'; }
  const nx = ['nx', 'next', 'rok', 'gsgo'].map(x => document.getElementById(x)).find(vis); if (nx) { nx.click(); return 'next'; }
  // CON-83: on some questions she opens the mat and fills the box of ten before she answers
  const ob = document.getElementById('obgo');
  if (vis(ob) && ob.getAttribute('aria-expanded') === 'false' && n % 3 === 0) { ob.click(); const loose = v.querySelectorAll('.omat .ojs .jet:not(.oit .jet)').length; for (let i = 0; i < 10; i++) { const t = v.querySelector('.ojs .jet'); if (t) for (const e of ['pointerdown', 'pointerup']) t.dispatchEvent(new PointerEvent(e, { bubbles: true, pointerId: 1, clientX: 5, clientY: 5 })); }
    // CON-92 … CON-121: the other mats move things with a touch; each one must answer a touch and say something
    if (!v.querySelector('.omat .ojs .jet:not(.oit .jet)') && v.querySelector('.omat')) { const m = v.querySelector('.omat'), t = m.querySelector('.ojs .oit') || m.querySelector('.oshade, #ogo, button.opack'); // a closed packet only opens once no loose counter is left: querySelector picks the first in the page, the packets come first
      const before = m.parentNode.innerHTML; if (t) t.click(); if (!v.querySelector('.omat .omsg') || (t && t.id !== 'ogo' && v.querySelector('#obmat').innerHTML === before)) throw new Error('CON-92: a touch on the mat changed nothing ' + (t ? t.className + '#' + t.id : 'no target') + ' ' + m.className); return 'objects'; }
    if (loose >= 10 && !v.querySelector('.obox.full')) throw new Error('CON-83: ten counters did not close the box'); return 'objects'; }
  const lok = document.getElementById('lok');
  if (lok) { const t = all('.lbank .ltile:not(.gone)'); if (t.length) { t[0].click(); return 'tile'; } if (vis(lok)) { lok.click(); return 'check'; } }
  const good = window.__mathAnswer != null ? String(window.__mathAnswer) : null, right = n % 2 === 0;
  const mok = document.getElementById('mok');
  // the mystery number (CON-70): cross out every number but one (the right one on even turns), then ✓
  const mc = all('.mysgrid .mc');
  if (mok && mc.length) { const keep = right && good != null ? good : (mc.find(x => x.dataset.n !== good) || mc[0]).dataset.n;
    for (const b of mc) { const want = b.dataset.n !== keep; if ((b.getAttribute('aria-pressed') === 'true') !== want) b.click(); } mok.click(); return 'mystery'; }
  if (mok) { const coins = all('.purse button'); if (coins[0] && coins[0].getAttribute('aria-pressed') !== 'true') coins[0].click(); mok.click(); return 'money'; }
  // CON-195: two points to join, two of the three on even turns
  const pt = all('.trace:not(.done) [data-pt]');
  if (pt.length) { const T = window.__mathQ.trace.trip, o = [0, 1, 2, 3, 4].find(i => !T.includes(i)); for (const i of right ? T.slice(0, 2) : [T[0], o]) view().querySelector(`.trace [data-pt="${i}"]`).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return 'choice'; }
  const ch = all('.choices [data-c]');
  if (ch.length) { const c = (good != null && (right ? ch.find(x => x.dataset.c === good) : ch.find(x => x.dataset.c !== good))) || ch[n % ch.length]; c.click(); return 'choice'; }
  const gc = all('[data-ch]');
  if (gc.length) { const c = (good != null && (right ? gc.find(x => x.dataset.ch === good) : gc.find(x => x.dataset.ch !== good))) || gc[n % gc.length]; c.click(); return 'choice'; }
  const js = all('[data-j]:not(.ltile)');
  if (js.length) { js[n % js.length].click(); return 'choice'; }
  const pad = all('.pad [data-k]');
  if (pad.length) {
    const want = good != null && right ? good : String(1 + n % 9);
    // a sum set out in columns is typed from the units (CON-79)
    for (const d of v.querySelector('.posr') ? [...want].reverse() : want) { const k = pad.find(x => x.dataset.k === d); if (k) k.click(); }
    const ok = pad.find(x => x.dataset.k === 'ok' || x.classList.contains('ok')); if (ok) ok.click(); return 'pad';
  }
  // a place to tap on a map (geography): the right one on even turns
  const aim = document.getElementById('maimok'); if (vis(aim)) { aim.click(); return 'map'; } // CON-138: aimed, then « C'est ici ! »
  const map = all('.map.tap [data-f], .map.tap [data-o], .map.tap [data-id]');
  if (map.length) { const is = x => [x.dataset.f, x.dataset.o, x.dataset.c, x.dataset.id].includes(good);
    const c = (right ? map.find(is) : map.find(x => !is(x))) || map[n % map.length]; c.dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'map'; }
  const kb = all('[data-c]').filter(x => !x.closest('svg'));
  if (kb.length) { const c = kb.find(x => x.dataset.c.length === 1 && x.dataset.c.trim()); if (c) c.click(); const ok = kb.find(x => x.dataset.c === 'ok') || document.querySelector('.kbd [data-act="ok"]'); if (ok) ok.click(); return 'keys'; } // TEC-28: Valider is data-act
  return '';
}, n);
const finished = () => p.evaluate(() => !!document.getElementById('again') || !!document.getElementById('done') || (!view().querySelector('.dots') && !document.getElementById('fight')));
const shot = () => p.evaluate(() => view().innerText.replace(/\s+/g, ' ').slice(0, 140));
const sig = () => p.evaluate(() => [...view().querySelectorAll('.dot')].map(d => d.className).join() + '|' + (document.getElementById('fb') || {}).innerHTML + '|' + view().innerHTML.length);

// plays to the end card; a screen that stays the same for ~8 s while the child taps is a frozen screen
async function play(name, max = aide ? 420 : 160) {
  where = name; let last = '', still = 0, answered = 0;
  for (let n = 0; n < max; n++) {
    if (await finished()) { if (!answered) bad.push(`${name} : aucune question (${await shot()})`); return; }
    const junk = await p.evaluate(() => (view().innerHTML.match(/.{0,60}(?:\bundefined\b|\bNaN\b|\[object ).{0,30}/) || [''])[0]);
    if (junk) { bad.push(`${name} : l'écran affiche « ${junk} »`); return; }
    if (aide) {
      const g = await p.evaluate(() => ({ demo: (view().querySelector('.again') || {}).textContent === tt('Regarde et écoute.'), nx: (document.getElementById('nx') || {}).textContent || '', dis: (document.getElementById('nx') || {}).disabled, wrong: view().querySelectorAll('.dot.no').length, yours: tt('À toi !'), go: !!document.getElementById('gsgo') }));
      if (g.demo) { sawDemo = 1; if (answered) { bad.push(`${name} : l'exemple revient après une réponse`); return; } if (!g.nx || g.dis) { if (++still > 400) { bad.push(`${name} : l'exemple ne finit pas (${await shot()})`); return; } n--; await p.waitForTimeout(150); continue; } still = 0; }
      else { if (g.nx === g.yours || g.go) sawRedo++; // « gsgo »: the drawn help of CON-91 asks the question again with its own button
        erred = Math.max(erred, g.wrong); }
    }
    const what = await STEP(n);
    if (what === 'choice' || what === 'pad' || what === 'keys' || what === 'money' || what === 'check' || what === 'map' || what === 'mystery') answered++;
    await p.waitForTimeout(what === 'tile' ? 80 : aide ? 220 : 500);
    const s = await sig();
    // « 🔊 Écoute bien… »: the button of a correction wakes up once the voice has read it all, a whole story sometimes (30 s at most, fixWait)
    const wait = await p.evaluate(() => typeof fixWaiting === 'function' && fixWaiting()) ? 66 : 16;
    if (s === last && what !== 'tile') { if (++still >= wait) { bad.push(`${name} : plus rien ne bouge après « ${what || 'rien à toucher'} » (${await shot()})`); return; } }
    else still = 0;
    if (wait > 16 && !what) n--; // listening is not a gesture: a long voice no longer eats the 160 gestures of a series
    last = s;
  }
  bad.push(`${name} : pas fini après ${max} gestes (${await shot()})`);
}
// through the home first: the same address twice in a row would not open the page again
const open = async (hash, name) => { where = name; await p.evaluate(() => { location.hash = '#'; }); await p.waitForTimeout(300); await p.evaluate(() => { window._afterReveal = null; }); /* else the present of the Test before comes back over this page */ await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(700); await unlock(); };
const fight = async (hash, name) => {
  await open(hash, name);
  if (!(await p.evaluate(() => { const f = document.getElementById('fight'); if (f) f.click(); return !!f; }))) { bad.push(`${name} : pas de bouton « Combattre » (${await shot()})`); return; }
  await p.waitForTimeout(900); await play(name, 240);
};
const played = [];
// one exercise, played as such or (--aide) as the third try after two failed ones: the monster must be awake at the end
const exercise = async (cat, id, name, route = id) => {
  sawDemo = sawRedo = erred = 0;
  if (aide) await p.evaluate(([cat, id]) => { const sub = cdSub(cat, id); store.set(cdKey(cat, sub), { L: level(cat, sub || undefined), d: today(), ex: [{ id, ok: false, n: 2 }] }); }, [cat, id]);
  await open(cat === 'lecture' ? '#lecture/exercice/' + encodeURIComponent(id) : `#${cat}/exercice/${route}`, name); const before = bad.length; await play(name);
  if (!aide || bad.length > before) return;
  if (!sawDemo) bad.push(`${name} : pas d'exemple résolu au 3e essai`);
  if (erred && !sawRedo) bad.push(`${name} : une erreur n'a pas été redemandée`);
  if (await p.evaluate(([cat, id]) => cdPending(cat, id), [cat, id])) bad.push(`${name} : le monstre dort encore après le 3e essai (${await shot()})`);
};

// Lecture: every exercise in each language, at a level where they are all open, then a Test
let job = 0; const mine = () => job++ % part[1] === part[0] - 1;
if (!only || only === 'lecture') for (const lang of ['fr-FR', 'en-GB', 'zh-CN']) {
  const ids = await p.evaluate(lang => LECT.exIds(lang), lang);
  if (!ids.length) bad.push(`Lecture ${lang} : la liste des exercices est vide`);
  // JEU-60: the questions stop at the end of the child's class; a CE2 child plays these levels
  await set({ ['devoirs.lvl.lecture.' + lang]: 20, 'devoirs.grade': 'CE2' });
  for (const id of ids) {
    if (!mine() || (exo && !exo.split(',').includes(id))) continue;
    await set({ [`devoirs.lect.${lang}.${id}`]: 12 });
    await exercise('lecture', lang + '|' + id, `Lecture ${lang} « ${id} »`); played.push(`lecture ${lang} ${id}`);
    // PAR-98: what she just read counts in the parents' summary (words, sentences, story heard, text)
    const m = { 'mot-image': 'mo', 'image-mot': 'mo', flash: 'mo', 'phrase-image': 'ph', ordre: 'ph', ecoute: 'ec', texte: 'lu' }[id];
    if (m && !aide) { const r = await p.evaluate(([lang, id, m]) => { const x = store.get(SLOG, []).pop() || {}, row = LECT_MODES.find(y => y[0] === m); return [x.lang === lang && !!x.k && !!x.k[m] && x.k[m][0] > 0, skills('lecture', lang).some(y => y[0] === row[1]() && y[1].t > 0)]; }, [lang, id, m]);
      if (!r[0] || !r[1]) bad.push(`Lecture ${lang} « ${id} » : la partie n'est pas comptée dans le bilan des parents`); }
  }
  // the English and Chinese Lecture end before level 20 (JEU-60: no Test past the end of the last class)
  if (lang !== 'fr-FR') await set({ ['devoirs.lvl.lecture.' + lang]: 3, 'devoirs.grade': 'CE2' });
  if (!aide && !exo && mine()) { await fight('#lecture/test/' + lang, `Test de Lecture ${lang}`); played.push(`test lecture ${lang}`); }
}
// Maths: every theme the page knows, then Tests at a few levels
if (!only || only === 'maths') {
  const ex = (await p.evaluate(() => exList().map(e => ({ id: e.id, type: e.type })))).filter((e, i) => exo ? exo.split(',').includes(e.id) : i % part[1] === part[0] - 1);
  await set({ 'devoirs.lvl.maths': 30, 'devoirs.grade': 'CE2' });
  for (const id of ex) { await exercise('maths', id.type, `Maths « ${id.id} »`, id.id); played.push('maths ' + id.id); }
  if (!aide && !exo && part[0] === 1) for (const L of [0, 11, 23, 40]) { await set({ 'devoirs.lvl.maths': L, 'devoirs.grade': 'CE2' }); await fight('#maths/test', `Test de maths niveau ${L}`); played.push('test maths ' + L); }
}
// a Test in each other subject of the content
if (!only || only === 'tests') {
  const seul = (args.find(a => a.startsWith('--matiere=')) || '').slice(10); // --matiere=geo: only that subject's Test
  const cats = (await p.evaluate(() => [...new Set([...(C.sections || []), ...(sQs('histoire').length ? ['histoire'] : [])].map(c => c === 'dictee' ? 'orthographe' : c))].filter(c => c !== 'maths' && c !== 'lecture'))).filter(c => !seul || c === seul);
  for (const c of cats) {
    // LOC-09: a subject with nothing to play yet in this language says so
    if (await p.evaluate(c => typeof catSoon === 'function' && catSoon(c), c)) { played.push(c + ' (pas encore disponible)'); continue; }
    if (c === 'orthographe') { await set({ 'devoirs.orthopen': 1 }); if (!aide) for (const l of await p.evaluate(() => catLangs('orthographe'))) { await fight('#orthographe/test/' + l, `Test d'orthographe ${l}`); played.push('test orthographe ' + l); }
      for (const id of await p.evaluate(() => sThemes('orthographe').map(t => t.id))) if (mine()) { await exercise('orthographe', id, `Orthographe « ${id} »`); played.push('orthographe ' + id); }
      continue; }
    if (aide) { await set({ ['devoirs.lvl.' + c]: 13, 'devoirs.grade': c === 'histoire' ? 'CE1' : 'CP' }); for (const id of await p.evaluate(c => c === 'geo' ? [...new Set(geoAll().map(l => l.kind))].filter(k => kindLevels(k)[0] <= level('geo')) : sThemes(c).map(t => t.id), c)) if (mine()) { await exercise(c, id, `${c} « ${id} »`); played.push(c + ' ' + id); } continue; }
    // CON-71: Histoire starts in CE1 (hidden for a CP profile), so its Test is played by a CE1 child
    await set({ ['devoirs.lvl.' + c]: 3, ...(c === 'histoire' && langue !== 'en' ? { 'devoirs.grade': 'CE1' } : {}) }); await fight(`#${c}/test`, `Test de ${c}`); played.push('test ' + c);
  }
}

await b.close(); srv.close();
if (bad.length) { console.error(`${bad.length} problème(s) en jouant :\n` + [...new Set(bad)].slice(0, 40).map(x => '  - ' + x).join('\n')); process.exit(1); }
console.log(`Answers: ${played.length} exercises and Tests played to the end (${REAL ? 'real' : 'made-up'} content), every answer goes on, no script error.`);
