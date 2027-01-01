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
// JEU-173, JEU-174 (28/12, on Chloe's iPad): after « Combattre le suivant » the next Test page had no top bar, so no way out; and a level that
// goes back to its value of before right after the victory (a save the device refuses) is written again, once she goes on too.
// A value that comes from elsewhere is left alone.
for (const undo of ['', 'avant', 'ailleurs']) {
  await p.evaluate(() => { location.hash = '#maths'; }); await p.waitForTimeout(200);
  await p.evaluate(() => { store.set(lvlKey('maths', ''), 13); store.set(cdKey('maths', ''), null); location.hash = '#maths/test'; }); await p.waitForTimeout(300);
  await p.evaluate(undo => { const k = lvlKey('maths', ''), t = localStorage.getItem(TKEY); arenaStart('maths', 13, ''); battle.hp = 0; battle.dead = true; battleEnd(12, 13, () => mathsTestIntro(), '#maths', '');
    window._testsApres = localStorage.getItem(TKEY); if (undo === 'avant') { localStorage.setItem(k, '13'); if (t != null) localStorage.setItem(TKEY, t); } if (undo === 'ailleurs') localStorage.setItem(k, '20'); }, undo);
  for (let i = 0; i < 60 && !await p.$('#again'); i++) { await p.evaluate(() => { const r = document.getElementById('reveal');
    if (r) { r.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); r.querySelector('#rok')?.click(); } else document.getElementById('twear')?.click(); }); await p.waitForTimeout(200); }
  if (undo === 'avant') await p.evaluate(() => localStorage.setItem(lvlKey('maths', ''), '13')); // undone once more, just before she goes on
  const s = await p.evaluate(() => { document.getElementById('again').click(); return { lvl: level('maths'), tests: localStorage.getItem(TKEY) === window._testsApres, bar: document.querySelector('header').offsetHeight > 0 && !document.getElementById('back').hidden, h2: view().querySelector('h2').textContent }; });
  const want = undo === 'ailleurs' ? 20 : 14, who = `victoire${undo ? ', niveau changé après coup (' + undo + ')' : ''}`;
  if (s.lvl !== want || !s.h2.includes(String(want + 1))) bad.push(`${who} : niveau ${s.lvl} au lieu de ${want}, page « ${s.h2} »`);
  if (undo !== 'ailleurs' && !s.tests) bad.push(`${who} : le combat gagné n'est plus dans le suivi`);
  if (!s.bar) bad.push(`${who} : pas de flèche de retour sur la page du monstre suivant`);
  await p.evaluate(() => document.getElementById('back').click()); await p.waitForTimeout(200);
  if (await p.evaluate(() => location.hash) !== '#maths') bad.push(`${who} : la flèche ne revient pas à la matière`);
}
// JEU-157, JEU-189: the hearts (boxes until 4.177) of a lost fight keep their size from the first frame to the last (from 4.145 to 4.168 the old life bar's
// rules stretched them into a tall yellow column for a second, then crushed them), on one row, with and without motion.
for (const [w, h] of [[820, 1180], [1180, 820], [390, 844]]) for (const reducedMotion of ['no-preference', 'reduce']) {
  await p.setViewportSize({ width: w, height: h }); await p.emulateMedia({ reducedMotion });
  await p.evaluate(() => { location.hash = '#maths'; }); await p.waitForTimeout(300);
  const seen = await p.evaluate(() => { store.set(cdKey('maths', ''), null); arenaStart('maths', level('maths'), ''); battle.hp = battle.max - 8 * battle.dmg; battle.wrong = [exList()[0].type];
    battleEnd(8, 15, () => {}, '#maths', ''); const an = document.getAnimations(), out = []; an.forEach(a => a.pause());
    for (const t of [0, 400, 900, 1400, 1900, 3000]) { an.forEach(a => { a.currentTime = t; });
      const r = [...document.querySelectorAll('.lohp .hpbx i')].map(x => [x.offsetWidth, x.offsetHeight, x.offsetTop]);
      out.push({ t, n: r.length, on: document.querySelectorAll('.lohp .hpbx i.on').length, min: Math.min(...r.flatMap(x => x.slice(0, 2))), max: Math.max(...r.flatMap(x => x.slice(0, 2))), rows: new Set(r.map(x => x[2])).size }); }
    return out; });
  for (const s of seen) if (s.n !== 12 || s.on !== 4 || s.min < 12 || s.max > 24 || s.rows !== 1) bad.push(`défaite en ${w} x ${h} (${reducedMotion}) à ${s.t} ms : les cœurs du monstre sont déformés, ou il n'en reste pas 4 (${JSON.stringify(s)})`);
}
await p.emulateMedia({ reducedMotion: null }); await p.setViewportSize({ width: 1180, height: 820 });
// SON-21: the end of an exercise never plays the wrong-answer sound; from 70 % on an exercise that wakes the monster, and
// from 80 % elsewhere, the full success sound, else the same one, softer. The message gives one goal, never two.
const ends = await p.evaluate(() => {
  const log = [], out = []; window.sfxFile = (n, v) => { log.push(n + (v ? ' doux' : '')); return true; };
  const run = (cat, id, ok, n, o = {}) => {
    if (o.nap) store.set(cdKey(cat, cdSub(cat, id)), { L: level(cat, cdSub(cat, id) || undefined), d: today(), ex: [{ id, ok: false }, { id: 'autre', ok: false }] });
    store.set(exKey(cat, id), o.cur ?? -1); const m = exResult(cat, id, ok, n, o.step || 0, 5); log.length = 0; endCard(ok, n, cat, id, () => {}, '#', m);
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
// JEU-200 (Glums 01/01): the card of the exercise says its level: one more (gold), mastered, or the score when it stays.
const niv = await p.evaluate(() => [[9, 1, -1], [5, 1, -1], [10, 5, -1], [10, 5, 6]].map(([ok, step, cur]) => { store.set(exKey('maths', 'x'), cur); header('x', '#'); endCard(ok, 10, 'maths', 'x', () => {}, '#', exResult('maths', 'x', ok, 10, step, 5));
  const e = view().querySelector('.exend'); return [e.querySelector('.excard em').textContent, e.querySelectorAll('.exlv i.on').length, e.querySelectorAll('.exlv i.nw').length, !!view().querySelector('.starrow'), e.scrollWidth - e.clientWidth].join('|'); }));
const veut = ['Niveau 3 !|2|1|false|0', '5 sur 10|1|0|false|0', 'Maîtrisé !|5|1|false|0', '10 sur 10|6|0|false|0'];
if (niv.join() !== veut.join()) bad.push(`fin d'exercice : niveau affiché ${JSON.stringify(niv)} au lieu de ${JSON.stringify(veut)}`);
// JEU-206: a starting fight only places the child: no « Victoire ! », no present, nobody beaten, the first real monster waits;
// a small party all the same with one right answer
for (const juste of [0, 1]) {
  const r = await p.evaluate(juste => { const d = today(); localStorage.removeItem('devoirs.place.maths'); store.set(lvlKey('maths', ''), 0); store.set(placeKey('maths', ''), null); header('Maths', '#'); const had = rowsWon('maths').length;
    arenaStart('maths', 0, ''); const levels = [0, 2, 4, 6, 8, 10, 12, 14]; trialLife({ cat: 'maths', lang: '', redo: false, levels, qs: levels.map(() => ({})), log: levels.map((_, i) => i < juste ? 1 : 0) }); trialEnd(juste, 8); return { had }; }, juste);
  await p.waitForTimeout(juste ? 2600 : 400);
  const e = await p.evaluate(() => { const v = view().querySelector('.vicend'); return { debut: !!v && v.classList.contains('start'), titre: v ? v.querySelector('.ribbon').textContent.trim() : '', gagne: rowsWon('maths').length, niveau: level('maths'), cadeau: !!document.getElementById('reveal'), fete: !!(v && v.querySelector('.vconf')) }; });
  if (!e.debut || e.titre !== 'On commence ici !' || e.gagne !== r.had || e.niveau !== 0 || e.cadeau || e.fete !== !!juste) bad.push(`combat de départ avec ${juste} bonne réponse : ${JSON.stringify(e)}`);
  await p.evaluate(() => { const x = document.getElementById('reveal'); if (x) x.remove(); window._afterReveal = null; document.documentElement.classList.remove('rvlive'); });
}
// JEU-206: the longest names (« Dragonnet des Contes t'attend ! ») stay inside an upright screen
for (const [w, h] of [[820, 1180], [390, 844]]) { await p.setViewportSize({ width: w, height: h });
  const out = await p.evaluate(() => { const o = []; for (const start of [true, false]) for (const c of ['maths', 'lecture', 'science', 'geo']) for (let L = 0; L < 35; L++) { victoryEnd({ ok: 0, n: 8, cat: c, lang: c === 'lecture' ? 'fr-FR' : '', start, next: L, beat: L, rw: null, again() {}, done() {} });
    const r = view().querySelector('.vfoe .vlab').getBoundingClientRect(); if (r.left < 4 || r.right > innerWidth - 4) o.push(monsterName(L, c, 'fr-FR')); } return [...new Set(o)]; });
  if (out.length) bad.push(`fin de combat en ${w} x ${h} : nom du monstre coupé au bord (${out.slice(0, 3).join(', ')})`); }
await p.setViewportSize({ width: 1180, height: 820 });
const msg = w => (ends.find(e => e.who === w) || {}).msg || '';
for (const [w, re] of [['maths 5 sur 7', /niveau suivant, vise 6 bonnes réponses sur 7/], ['maths 5 sur 10, dernier niveau', /maîtriser cet exercice, vise 8 bonnes réponses sur 10/], ['maths 5 sur 10, dernier niveau, maîtrisé', /déjà maîtrisé/],
  ['maths 5 sur 7, monstre endormi', /Bravo.*vise 6 bonnes réponses sur 7/], ['maths 5 sur 10, monstre endormi', /^😴[^/]*$/]]) if (!re.test(msg(w))) bad.push(`exercice ${w} : message « ${msg(w)} »`);
// JEU-133: the exercise that wakes the monster leaves the end page in place; its big button opens the waking scene (never
// by itself), then opens the fight. « Le combattre » in the scene never shows the end page again on its way.
await p.setViewportSize({ width: 1180, height: 820 });
for (const later of [true, false]) {
  await p.evaluate(() => { location.hash = '#maths/exercice'; }); await p.waitForTimeout(300);
  await p.evaluate(() => { store.set(cdKey('maths', ''), { L: level('maths'), d: today(), ex: [{ id: 'formes', ok: false }] }); store.set(exKey('maths', 'formes'), 0);
    endCard(10, 10, 'maths', 'formes', () => {}, '#maths/exercice', exResult('maths', 'formes', 10, 10, 0, 5)); });
  await p.waitForTimeout(1500);
  const page = await p.evaluate(() => ({ alone: !!document.querySelector('.wakervl'), btn: !!document.getElementById('wakego'), main: view().querySelectorAll('.btn.main').length }));
  if (page.alone) bad.push('réveil du monstre : la scène s\'ouvre toute seule');
  if (!page.btn || page.main !== 1) { bad.push(`réveil du monstre : pas un seul grand bouton « Réveiller le monstre » (${page.main})`); continue; }
  await p.click('#wakego'); await p.waitForTimeout(3300);
  if (!await p.$('#wakervl')) { bad.push('réveil du monstre : le bouton n\'ouvre pas la scène'); continue; }
  await p.evaluate(() => { window._seen = 0; (function f() { const w = document.querySelector('.wakervl'); if (view().querySelector('.exend') && (!w || w.classList.contains('out'))) window._seen++; requestAnimationFrame(f); })(); });
  await p.click(later ? '#wkno' : '#wkgo'); await p.waitForTimeout(700);
  if (await p.$('.wakervl')) bad.push('réveil du monstre : la scène reste à l\'écran');
  if (!later && await p.evaluate(() => window._seen)) bad.push('réveil du monstre : la page de fin repasse avant le combat');
  if (later) { if (!await p.$('#wakego.on')) { bad.push('réveil du monstre : « Plus tard » ne laisse pas « Le combattre » sur la page de fin'); continue; } await p.click('#wakego'); await p.waitForTimeout(400); }
  const h = await p.evaluate(() => location.hash); if (h !== '#maths/test') bad.push(`réveil du monstre : « Le combattre » n'ouvre pas le combat (${h})`);
}
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Fin de Test : « Terminer » et les exercices de la sieste marchent, victoire et défaite. Fin d\'exercice : le bon son et un seul but, et un bouton réveille le monstre.');
