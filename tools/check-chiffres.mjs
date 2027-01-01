// Backlog TEC-33 (Glums, 23 December 2026): the same child gave 1 test on one screen, 5 on another and 0 on a third, and
// the bestiary showed monsters never met. This check replays the first days of a new child (first fights, a defeat, a
// victory, a fight opened without an answer, a fight left on the way, a first fight done again) with the app's own
// functions, then reads every screen that shows a number and compares it with what really happened.
//   node tools/check-chiffres.mjs        CHROME=<path> to use an installed Chrome; --voir prints what each screen says
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), url = pathToFileURL(resolve(root, 'index.html')).href, bad = [];
const see = process.argv.includes('--voir');
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
p.on('pageerror', e => bad.push('erreur : ' + e.message));
// made-up content (the real one is private): enough levels for a first fight in each subject
const SQ = (sub, th) => Array.from({ length: 96 }, (_, i) => ({ id: `${sub}-${i}`, th, lvl: i % 24, q: `Question ${i} ?`, pic: '🐄', ch: [['un', ''], ['deux', ''], ['trois', ''], ['quatre', '']], a: i % 4, why: 'Parce que.' }));
const TYPES = ['count', 'next', 'compare', 'add', 'sub', 'double', 'formes', 'monnaie'];
const CONTENT = { sections: ['orthographe', 'lecture', 'maths', 'geo', 'science'], dictee: { langs: ['fr-FR'] }, 
  geo: { levels: Array.from({ length: 10 }, (_, i) => i % 2 ? { kind: 'ecole', items: ['droite', 'gauche', 'lieu-ecole', 'role-ecole'] } : { kind: 'continents', items: ['eu', 'as', 'af', 'am', 'oc', 'an'] }), bonus: [] },
  maths: { count: 10, exercises: TYPES.map(t => ({ id: t, type: t, max: 20, title: t })) },
  science: { themes: [{ id: 'vivant', title: 'Le vivant', icon: '🐛' }], questions: SQ('sci', 'vivant') },
  orthographe: { themes: [{ id: 'lettres', title: 'Les lettres', icon: '✏️' }], questions: SQ('ort', 'lettres') } };
await p.addInitScript(c => {
  try { sessionStorage.setItem('mm.pgate', String(Date.now())); } catch (e) {}
  if (localStorage.getItem('devoirs-content')) return;
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), day = new Date().toLocaleDateString('sv');
  localStorage.setItem('devoirs-content', JSON.stringify(c));
  for (const [k, v] of Object.entries({ reset: '2026-12-18-zero', ladder: 16, ftue: { done: day, place: 1 }, ftueend: 1, grade: 'CP', period: 'debut', name: 'Milo', langs: ['fr-FR'], lang: 'fr', guide: ['home:acts', 'home:swipe'] })) set('devoirs.' + k, v);
}, CONTENT);
await p.goto(url); await p.waitForTimeout(700);
const txt = v => JSON.stringify(v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v); // the order of the subjects does not matter
const same = (what, got, want) => { if (txt(got) !== txt(want)) bad.push(`${what} : ${JSON.stringify(got)} au lieu de ${JSON.stringify(want)}`); };

// ---- what happens to the child ----
// a first fight with these answers (1 right, 0 wrong), then the end screen the app really shows
const first = (cat, lang, log, redo) => p.evaluate(async ([cat, lang, log, redo]) => {
  trialIntro(cat, lang, redo); document.getElementById('tgo').click(); const T = battle.trial; T.log = T.levels.map((_, i) => +(log[i] ?? 0)); const n = T.levels.length, ok = T.log.filter(Boolean).length;
  sessionDone(cat, true, n, ok, 90, lang || undefined); battleEnd(ok, n, () => {}, '#' + cat, '', lang || undefined);
}, [cat, lang, log, redo]);
const fight = (cat, lang, win) => p.evaluate(([cat, lang, win]) => {
  const L = level(cat, lang); arenaStart(cat, L, lang); if (win) { battle.hp = 0; battle.dead = true; } else battle.wrong = [];
  for (let i = 0; i < (win ? 2 : 5); i++) logError(cat, 'x', 'q' + i, 'a', 'b', true, lang || undefined);
  sessionDone(cat, true, 8, win ? 6 : 3, 100, lang || undefined); battleEnd(win ? 6 : 3, 8, () => {}, '#' + cat, '', lang || undefined);
}, [cat, lang, win]);
const leave = (cat, lang, i) => p.evaluate(([cat, lang, i]) => runSave({ v: 1, cat, lang, L: level(cat, lang), d: today(), t: Date.now(), qs: Array(8).fill({}), i, res: '1'.repeat(i), ok: i, secs: 9, p: i ? 0 : 2, hp: 5, max: 25, hits: 5 }), [cat, lang, i]);
await first('maths', '', '1111000000'); await first('geo', '', '1111111111'); await first('science', '', '0000000000'); await first('orthographe', 'fr-FR', '1101000000');
await fight('maths', '', false); await fight('geo', '', true); await fight('geo', '', true);
await leave('science', '', 0); // opened, no answer: not a fight left
await leave('orthographe', 'fr-FR', 3); // left on the way
const FACTS = { first: 4, tests: 3, won: 2, left: 1 }, PER = { maths: 1, geo: 2, science: 0, 'orthographe:fr-FR': 0, 'lecture:fr-FR': 0 }, ERR = { maths: 5, geo: 4, science: 0, 'orthographe:fr-FR': 0, 'lecture:fr-FR': 0 };

// ---- what each screen says ----
const read = () => p.evaluate(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), num = s => +(/\d+/.exec(s || '') || [NaN])[0], out = {};
  // since PAR-73 a count is an icon, its number and its word
  const said = el => Object.fromEntries([...el.querySelectorAll('.epi')].map(s => { const t = s.textContent.replace(/[^\p{L}\d ]/gu, ''); return [t.replace(/\d+/, '').trim().replace(/s\b/g, ''), num(t)]; }));
  const V = document.getElementById('view'), open = async h => { sessionStorage.setItem('mm.pgate', String(Date.now())); // playing closed the parents' gate
    location.hash = h; await wait(60); route(); document.querySelectorAll('.reveal').forEach(x => x.remove()); };
  await open('#espace'); out.semaine = said(V.querySelector('.epw')); out.quittes = V.querySelectorAll('[data-run]').length;
  // the first adventure shows once the child has played another day: tomorrow, for the time of this look
  const S0 = store.get(SLOG, []), d2 = new Date(); d2.setDate(d2.getDate() + 1); store.set(SLOG, S0.concat({ id: 'x', a: 'maths', d: dstr(d2), sec: 60 })); const box = document.createElement('div'); box.innerHTML = firstRecap(); store.set(SLOG, S0); out.aventure = box.querySelector('.epfirst') ? said(box) : null;
  await open('#espace/matieres'); const subjects = [...V.querySelectorAll('.eps')].map(r => [r.dataset.go, r.classList.contains('epoff') ? null : num(r.querySelector('.epb').getAttribute('aria-label')), num(r.querySelector('.epn').textContent)]);
  out.niveaux = {}; out.niveauxSuivi = {}; out.tests = {}; out.erreurs = {}; out.app = {}; out.parts = {}; out.partsJeu = {};
  for (const [h, n, part] of subjects) { const [c, l] = h.replace('#suivi/', '').split('/'), k = c + (l ? ':' + l : ''); out.niveaux[k] = n; await open(h);
    const b = V.querySelector('.eph .epb b'); out.niveauxSuivi[k] = b ? num(b.textContent) : null; out.app[k] = n == null ? null : level(c, l || undefined) + 1; // JEU-148: said from 1
    out.parts[k] = part; out.partsJeu[k] = n == null ? 0 : Math.round(level(c, l || undefined) / classSize(c, l) * 100); // PAR-86
    out.tests[k] = (V.querySelector('.epw') ? said(V.querySelector('.epw')).combat : 0) || 0; out.erreurs[k] = V.querySelectorAll('.epe').length; }
  out.oublies = Object.keys(MSTEPS).filter(t => !MCOMP.some(k => k.types.includes(t)));
  out.betes = {};
  for (const c of ['maths', 'geo', 'science', 'orthographe']) { bestiaryScreen(c); const got = V.querySelectorAll('.ms.got').length, said = num(V.querySelector('.pageline').textContent);
    catHome(c); out.betes[c] = { bestiaire: got, titre: said, bande: V.querySelectorAll('.mstrip .ms.got').length, calcul: beaten(c), album: myStickers().filter(k => k.startsWith('m:' + c + ':')).length }; }
  out.cadeaux = Object.fromEntries(['maths', 'geo', 'science', 'orthographe'].map(c => [c, wins(c)])); return out;
});
const check = (when, S, F, PER) => {
  if (see) console.log(when, JSON.stringify(S, null, 1));
  if (S.aventure) { same(`${when}, première aventure, premiers combats`, S.aventure['premier combat'], F.first); same(`${when}, première aventure, tests`, S.aventure.combat, F.tests); same(`${when}, première aventure, victoires`, S.aventure['monstre battu'], F.won); }
  else bad.push(`${when} : le bilan de la première aventure ne s'affiche pas`);
  same(`${when}, 7 derniers jours, premiers combats`, S.semaine['premier combat'], F.first); same(`${when}, 7 derniers jours, tests`, S.semaine.combat, F.tests); same(`${when}, 7 derniers jours, victoires`, S.semaine['monstre battu'], F.won);
  same(`${when}, tests par matière`, S.tests, PER); same(`${when}, combats quittés`, S.quittes, F.left);
  same(`${when}, niveaux de l'onglet Matières et du détail`, S.niveaux, S.niveauxSuivi); same(`${when}, niveaux de l'Espace parents et du jeu`, S.niveaux, S.app); same(`${when}, pourcentages de l'onglet Matières`, S.parts, S.partsJeu);
  same(`${when}, erreurs par matière`, S.erreurs, ERR); same(`${when}, exercices de maths absents des compétences`, S.oublies, []);
  for (const [c, x] of Object.entries(S.betes)) if (new Set(Object.values(x)).size > 1) bad.push(`${when}, ${c} : ${JSON.stringify(x)} monstres battus selon l'écran`);
};
const A = await read(); check('premiers jours', A, FACTS, PER);
// JEU-148: one present per monster really beaten, the one of her first fight included, even for a start at the very beginning (JEU-203); a first fight without one right answer (science here) beats nobody and gives nothing (JEU-200)
same('cadeaux', A.cadeaux, Object.fromEntries(Object.entries(A.betes).map(([c, x]) => [c, x.calcul])));
same('cadeaux selon le départ', [A.cadeaux.geo, A.cadeaux.science], [3, 0]);
// a first fight done again (PAR-40): the level falls, no present and no monster is taken back, nothing counts twice
await first('geo', '', '1000000000', true);
const B = await read(); check('premier combat refait', B, FACTS, PER);
same('cadeaux après un premier combat refait', B.cadeaux, Object.fromEntries(Object.entries(B.betes).map(([c, x]) => [c, x.calcul])));
for (const c in A.cadeaux) if (B.cadeaux[c] < A.cadeaux[c]) bad.push(`premier combat refait : un cadeau repris en ${c}`);
if (B.betes.geo.bestiaire < A.betes.geo.bestiaire) bad.push(`premier combat refait : ${B.betes.geo.bestiaire} monstres battus au lieu de ${A.betes.geo.bestiaire} au moins`);
if (!(B.niveaux.geo < A.niveaux.geo)) bad.push('premier combat refait : le niveau n\'a pas changé');
// PAR-92: the share of a skill counts the monsters beaten, as the bar of its subject: 100 % everywhere once the class is
// done, not before. PAR-93: a priority is a theme with few right answers, never one hardly met; too few answers: none.
const C = await p.evaluate(() => { const out = {}, parts = (c, l) => skills(c, l).map(r => r[4] / r[5]);
  for (const [c, l] of [['maths', ''], ['geo', ''], ['science', ''], ['orthographe', 'fr-FR'], ['orthographe', 'en-GB'], ['orthographe', 'zh-CN']]) {
    const k = 'devoirs.lvl.' + c + (l ? '.' + l : ''), was = store.get(k, null), n = classSize(c, l), set = L => { store.set(k, L); return level(c, l || undefined) === L; };
    const ok1 = set(n), full = parts(c, l), ok2 = set(n - 1), before = parts(c, l); store.set(k, was);
    out[c + l] = !ok1 || !ok2 ? 'niveau non posé' : !full.length || full.some(x => x !== 1) ? 'pas 100 % à la fin de la classe' : before.every(x => x === 1) ? '100 % avant la fin de la classe' : ''; }
  const K = mKey('add'), was = store.get(K, null), low = last => { store.set(K, { t: last.length, ok: 0, last, hist: [] }); return priorities('maths', '').low.length; };
  out.priorites = [low('001'), low('0011'), low('00000000001111111111')]; store.set(K, was); return out; });
same('priorités (trop peu de réponses, réponses faibles, progrès récents)', C.priorites, [0, 1, 0]); delete C.priorites;
for (const [k, x] of Object.entries(C)) if (x) bad.push(`compétences, ${k} : ${x}`);
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Chiffres : bestiaire, matières et Espace parents disent tous la même chose, premiers combats, défaite, combat quitté et premier combat refait compris.');
