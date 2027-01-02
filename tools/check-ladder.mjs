// Every victory must unlock something (Glums, 2026-12-19). Fails when a category can have more victories than the
// unlock ladder, or more levels than there are monsters, or when the ladder names a reward that is not drawn.
//   node tools/check-ladder.mjs [content.json]
// Without content.json (it lives in the private repo Gluminou/devoirs-data) geography and science are not checked;
// tools/check-content.mjs checks them before the content goes there.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage();
await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
const G = await p.evaluate(() => ({
  ladder: LADDER, mathsLevels: 1 + Math.max(...Object.values(MSTEPS).flat().map(s => s[0])),
  // CON-73: Orthographe has its levels per language and one present per level (the highest); the presents of the old
  // dictation are the bonus of the languages, one per level beaten in all of them, without a mini-game (LADDER_BON)
  orth: Math.max(...Object.keys(LANGS).map(l => orthLevels(l))), bonus: LADDER_BON,
  classes: Object.fromEntries(Object.entries(CLASS_RANGES.orthographe).map(([l, R]) => [l, [orthLevels(l), R]])),
  monsters: MON_HAND.length + (window.MON2 ? window.MON2.count : 0),
  // Lecture (4.80): one row of monsters per language like the dictation, its own 48 names, 5 stickers more after the 48
  lecture: { all: LECT.langs ? Object.keys(LECT.PACKS).reduce((n, l) => n + LECT.levels(l), 0) : 0,
    most: Math.max(...Object.keys(LECT.PACKS).map(l => LECT.levels(l))), monsters: LECT.MON.length,
    ladder: ladderOf('lecture').length, tail: LECT_TAIL },
  have: Object.fromEntries(['maths', 'dictee', 'geo', 'science', 'lecture', 'histoire', 'orthographe', 'grammaire'].map(c => [c, {
    A: EQUIP[c].length, O: EQUIP[c].length, E: (FX[c] || []).length, C: (SHOES[c] || []).length, R: (ROBES[c] || []).length,
    F: (PETS[c] || []).length, G: (PETS[c] || []).length, T: (THEMES[c] || []).length,
    S: ((window.STK || {})[c] || []).length, D: ((window.DECOR || {})[c] || []).length, M: MINI[c] ? (typeof MINI_CAPS !== 'undefined' ? MINI_CAPS.length : 1) : 0 }])),
  // JEU-63: every subject follows the same order of kinds (TYPES63); the place of each accessory on the body (EQUIP)
  types: TYPES63.join(' '), games: MINI_CATS, places: Object.fromEntries(Object.keys(EQUIP).map(c => [c, EQUIP[c].map(e => e[1])])),
  // 4.111 (CON-18): the maths have 4 levels more than the ladder: 4 stickers after the 48 (MATHS_TAIL) and 4 monsters more
  tails: TAILS, monx: MON_EXTRA, mathsAll: ladderOf('maths').length,
  ladders: Object.fromEntries(['maths', 'dictee', 'geo', 'science', 'lecture', 'histoire', 'orthographe', 'grammaire'].map(c => [c, c === 'dictee' ? LADDER_BON : ladderBase(c)]))
}));
await b.close();

const N = G.ladder.length, bad = [];
const most = { maths: G.mathsLevels, orthographe: G.orth };
const file = process.argv[2];
if (file) {
  const C = JSON.parse(readFileSync(file, 'utf8'));
  most.geo = ((C.geo || {}).levels || []).length;
  most.science = new Set(((C.science || {}).questions || []).map(q => q.lvl)).size;
  most.histoire = new Set(((C.histoire || {}).questions || []).map(q => q.lvl)).size;
  const last = Math.max(-1, ...((C.orthographe || {}).questions || []).map(q => q.lvl));
  if (last >= G.orth) bad.push(`orthographe: a question at level ${last}, the subject has ${G.orth} levels`);
  most.grammaire = new Set(((C.grammaire || {}).questions || []).map(q => q.lvl)).size;
}
for (const [c, n] of Object.entries(most)) {
  const cap = N + (c === 'lecture' ? 0 : (G.tails[c] || []).length), mons = G.monsters + (G.monx[c] || 0);
  if (n > cap) bad.push(`${c}: ${n} victories possible, the ladder has ${cap} unlocks`);
  if (n > mons) bad.push(`${c}: ${n} levels, only ${mons} monsters`);
}
if (G.monsters < N) bad.push(`${G.monsters} monsters for a ladder of ${N}`);
{ const L = G.lecture;
  if (L.most > L.ladder) bad.push(`lecture: ${L.most} victories possible in one language, its ladder has ${L.ladder} unlocks`); // JEU-209: a level gives its row once, whatever the language
  if (L.most > L.monsters) bad.push(`lecture: ${L.most} levels in one language, only ${L.monsters} monsters`);
  L.tail.forEach((e, i) => { if (+e.slice(1) >= G.have.lecture[e[0]]) bad.push(`lecture, victory ${N + i + 1}: ${e} is not drawn`); }); }
(G.tails.maths || []).forEach((e, i) => { if (+e.slice(1) >= G.have.maths[e[0]]) bad.push(`maths, victory ${N + i + 1}: ${e} is not drawn`); });
if (G.mathsAll !== N + G.tails.maths.length) bad.push(`maths: its ladder has ${G.mathsAll} unlocks, not ${N + G.tails.maths.length}`);
for (const [c, h] of Object.entries(G.have)) G.ladders[c].forEach((e, i) => {
  const k = e[0], j = +e.slice(1);
  if (!(k in h)) bad.push(`ladder ${i + 1}: unknown kind ${e}`);
  else if (j >= h[k]) bad.push(`${c}, victory ${i + 1}: ${e} is not drawn (${h[k]} of kind ${k})`);
});
for (const [l, [n, R]] of Object.entries(G.classes)) { // the classes follow one another and cover every level
  let at = 0; for (const [k, a, z] of R) { if (a !== at || z < a) bad.push(`orthographe ${l}: ${k} goes from ${a} to ${z}, ${at} expected`); at = z + 1; }
  if (at !== n) bad.push(`orthographe ${l}: its classes stop at ${at}, it has ${n} levels`); }
for (const [c, L] of Object.entries(G.ladders)) {
  if (c !== 'dictee' && L.length !== N) bad.push(`${c}: its ladder has ${L.length} unlocks, not ${N}`);
  if (L.some(e => e[0] === 'O')) bad.push(`${c} ladder: a gold object (JEU-66: none any more)`);
  if (c !== 'dictee') { // the bonus of the languages keeps the order of the old dictation
    if (G.games.includes(c) && L.map(e => e[0]).join(' ') !== G.types) bad.push(`${c} ladder: not the common order of kinds`);
    const acc = L.filter(e => e[0] === 'A').map(e => G.places[c][+e.slice(1)]);
    acc.forEach((s, i) => { if (i && s === acc[i - 1]) bad.push(`${c}: accessories ${i} and ${i + 1} both go on the same place (${s})`); }); }
  const dup = L.filter((e, i) => L.indexOf(e) !== i);
  if (dup.length) bad.push(`${c} ladder: twice ` + dup.join(', '));
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Ladder: ${N} unlocks, ${G.monsters} monsters; most victories: ${Object.entries(most).map(([c, n]) => c + ' ' + n).join(', ')}, lecture ${G.lecture.most} (ladder ${G.lecture.ladder}), bonus of the languages ${G.bonus.length}.`);
