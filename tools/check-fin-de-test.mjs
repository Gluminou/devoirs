// The end of a Test, won and lost (lot of 22/12): « Terminer » must go back to the subject, and after a defeat the
// exercises that wake the monster must open. 4.135.0 lost both: the code was on the end of a « // » comment.
//   node tools/check-fin-de-test.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage({ viewport: { width: 1180, height: 820 } });
p.on('pageerror', e => bad.push('erreur : ' + e.message));
await p.addInitScript(() => {
  if (localStorage.getItem('devoirs-content')) return;
  const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  set('devoirs-content', { sections: ['maths'], maths: { count: 10, exercises: [{ id: 'formes', type: 'formes', max: 10, title: 'Les formes' }] }, science: { questions: [] }, geo: {} });
  set('devoirs.reset', '2026-12-18-zero'); set('devoirs.lvl.maths', 60); set('devoirs.ftue', { done: '2026-01-01' });
});
const url = pathToFileURL(resolve(root, 'index.html')).href;
for (const win of [true, false]) {
  await p.goto(url + '#maths/test'); await p.reload(); await p.waitForTimeout(600);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); });
  const end = w => p.evaluate(w => { arenaStart('maths', level('maths'), ''); if (w) { battle.hp = 0; battle.dead = true; } else battle.wrong = [exList()[0].type];
    battleEnd(w ? 12 : 3, 15, () => {}, '#maths', ''); return !!document.querySelector('.cdlist [data-go]'); }, w);
  const nap = await end(win), name = win ? 'victoire' : 'défaite';
  if (!win && !nap) bad.push('défaite : aucun exercice proposé pour réveiller le monstre');
  if (nap) { await p.evaluate(() => document.querySelector('.cdlist [data-go]').click()); await p.waitForTimeout(200);
    if (!/^#maths\/exercice\//.test(await p.evaluate(() => location.hash))) bad.push(name + " : l'exercice qui réveille le monstre ne s'ouvre pas");
    await p.evaluate(() => { location.hash = '#maths/test'; }); await p.waitForTimeout(300); await end(win); }
  // PAR-82: a victory is a present to open, then « Je le mets ! » for something to wear, then the last page
  if (win) for (let i = 0; i < 60 && !await p.$('#done'); i++) { await p.evaluate(() => { const r = document.getElementById('reveal');
    if (r) { r.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); r.querySelector('#rok')?.click(); } else document.getElementById('twear')?.click(); }); await p.waitForTimeout(200); }
  await p.evaluate(() => { document.getElementById('done').click(); }); await p.waitForTimeout(200);
  const h = await p.evaluate(() => location.hash); if (h !== '#maths') bad.push(`${name} : « Terminer » ne revient pas à la matière (${h})`);
}
// SON-21: the end of an exercise never plays the wrong-answer sound; from 70 % on an exercise that wakes the monster, and
// from 80 % elsewhere, the full success sound, else the same one, softer. The message gives one goal, never two.
const ends = await p.evaluate(() => {
  const log = [], out = []; window.sfxFile = (n, v) => { log.push(n + (v ? ' doux' : '')); return true; };
  const run = (cat, id, ok, n, o = {}) => {
    if (o.nap) store.set(cdKey(cat, cdSub(cat, id)), { L: level(cat, cdSub(cat, id) || undefined), d: today(), ex: [{ id, ok: false }, { id: 'autre', ok: false }] });
    store.set(exKey(cat, id), o.cur ?? -1); const m = exResult(cat, id, ok, n, o.step || 0, 5, j => 'niveau ' + (j + 1)); log.length = 0; endCard(ok, n, cat, id, () => {}, '#', m);
    out.push({ who: `${cat} ${ok} sur ${n}${o.nap ? ', monstre endormi' : ''}${o.step ? ', dernier niveau' : ''}${o.cur > 5 ? ', maîtrisé' : ''}`, son: log.join('+'), msg: [...view().querySelectorAll('.lvlmove')].map(x => x.textContent.trim()).join(' / ') });
  };
  for (const c of ['maths', 'geo', 'science', 'histoire', 'orthographe', 'lecture']) for (const k of [0, 5, 7, 8, 10]) run(c, 'x', k, 10);
  run('maths', 'x', 5, 7); run('maths', 'x', 5, 10, { step: 5 }); run('maths', 'x', 5, 10, { step: 5, cur: 6 });
  run('maths', 'formes', 5, 7, { nap: true }); run('maths', 'formes', 7, 10, { nap: true }); run('maths', 'formes', 5, 10, { nap: true }); run('maths', 'x', 5, 10);
  return out;
});
const soft = /^maths 5 sur 7$| [057] sur 10(, dernier niveau)?(, maîtrisé)?$|5 sur 10, monstre/;
for (const e of ends) {
  if (process.argv.includes('--voir')) console.log(`${e.who} : ${e.son} | ${e.msg}`);
  const want = soft.test(e.who) ? 'ok doux' : 'ok'; if (e.son !== want) bad.push(`exercice ${e.who} : son « ${e.son} » au lieu de « ${want} »`);
}
const msg = w => (ends.find(e => e.who === w) || {}).msg || '';
for (const [w, re] of [['maths 5 sur 7', /niveau suivant, vise 6 bonnes réponses sur 7/], ['maths 5 sur 10, dernier niveau', /maîtriser cet exercice, vise 8 bonnes réponses sur 10/], ['maths 5 sur 10, dernier niveau, maîtrisé', /déjà maîtrisé/],
  ['maths 5 sur 7, monstre endormi', /Bravo.*vise 6 bonnes réponses sur 7/], ['maths 5 sur 10, monstre endormi', /^😴[^/]*$/]]) if (!re.test(msg(w))) bad.push(`exercice ${w} : message « ${msg(w)} »`);
// JEU-133: the exercise that wakes the monster opens the waking scene at once, opaque, over the end page: « Plus tard »
// shows that page (stars, « Le combattre »), « Le combattre » opens the fight without showing it.
await p.setViewportSize({ width: 1180, height: 820 });
for (const later of [true, false]) {
  await p.evaluate(() => { location.hash = '#maths/exercice'; }); await p.waitForTimeout(300);
  const first = await p.evaluate(() => { store.set(cdKey('maths', ''), { L: level('maths'), d: today(), ex: [{ id: 'formes', ok: false }] }); store.set(exKey('maths', 'formes'), 0);
    endCard(10, 10, 'maths', 'formes', () => {}, '#maths/exercice', exResult('maths', 'formes', 10, 10, 0, 5, j => 'niveau ' + (j + 1)));
    const w = document.getElementById('wakervl'), at = (x, y) => !!document.elementFromPoint(x, y)?.closest('#wakervl');
    return { on: !!w && at(590, 200) && at(590, 700), seen: w && getComputedStyle(w).opacity === '1' && w.getAnimations().length === 0 }; });
  if (!first.on || !first.seen) bad.push("réveil du monstre : la page de fin d'exercice se voit avant la scène");
  await p.evaluate(() => { window._seen = 0; (function f() { const w = document.querySelector('.wakervl'); if (view().querySelector('.party') && (!w || w.classList.contains('out'))) window._seen++; requestAnimationFrame(f); })(); });
  await p.waitForTimeout(3200); await p.evaluate(l => document.getElementById(l ? 'wkno' : 'wkgo').click(), later); await p.waitForTimeout(700);
  const end = await p.evaluate(() => ({ h: location.hash, left: !!document.querySelector('.wakervl'), fight: !!view().querySelector('.party') && !!view().querySelector('[data-go="#maths/test"]'), seen: window._seen }));
  if (end.left) bad.push('réveil du monstre : la scène reste à l\'écran');
  if (later && !end.fight) bad.push("réveil du monstre : « Plus tard » ne montre pas la page de fin avec « Le combattre »");
  if (!later && end.h !== '#maths/test') bad.push(`réveil du monstre : « Le combattre » n'ouvre pas le combat (${end.h})`);
  if (!later && end.seen) bad.push("réveil du monstre : la page de fin repasse avant le combat");
}
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Fin de Test : « Terminer » et les exercices de la sieste marchent, victoire et défaite. Fin d\'exercice : le bon son et un seul but, et le monstre réveillé vient en premier.');
