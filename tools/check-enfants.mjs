// Several children in one family (backlog PAR-02, 21 December 2026): another child must never touch Chloé's progression.
// Chloé keeps her keys as they always were (devoirs.*); every other child has the same keys under devoirs.@<id>.
// (see PLS in src/js/01-socle.js). Loads index.html in Chromium with a real profile in localStorage and checks:
//  1. without another child, the page's storage is localStorage itself (nothing changes for a family of one);
//  2. playing as another child: an empty profile (first launch), its writes go under devoirs.@<id>., it never sees
//     her keys, and her keys stay byte for byte as they were;
//  3. playing as her in a family of two: her victories as before, the other child's keys hidden, nothing of hers moves;
//  4. « Qui joue ? » only when there is another child and nobody was chosen since the app opened;
//  5. the test profile (« Rejouer le premier lancement ») on top of another child writes neither child's keys.
// Fails on any difference, or on a JavaScript error.
//   node tools/check-enfants.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const url = pathToFileURL(resolve(root, 'index.html')).href;
const KID = 'abcd12';
const REAL = {
  'devoirs.name': JSON.stringify('Chloé'),
  'devoirs.lvl.maths': '7',
  'devoirs.lvl.dictee.fr-FR': '5',
  'devoirs.tests': JSON.stringify([{ a: 'maths', d: '2026-12-19', ok: 12, n: 15 }]),
  'devoirs.avatar': JSON.stringify({ hair: 'queue' }),
  'devoirs.ftue': JSON.stringify({ done: '2026-12-20', was: 'profil existant' }),
};
const FAMILY = { 'devoirs.famille': JSON.stringify([{ id: KID, at: '2026-12-21' }]), [`devoirs.@${KID}.child`]: JSON.stringify('Léo') };
const bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});

async function open(seed, who, sandbox) {
  const ctx = await b.newContext();
  await ctx.addInitScript(([seed, who, sandbox]) => {
    if (sessionStorage.getItem('test.seeded')) return;
    sessionStorage.setItem('test.seeded', '1');
    for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, v);
    if (who != null) sessionStorage.setItem('mm.profil', who);
    if (sandbox) sessionStorage.setItem('mm.sandbox', JSON.stringify({ at: Date.now(), d: {} }));
  }, [seed, who, sandbox]);
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url);
  await p.waitForTimeout(300);
  return { ctx, p, errs };
}
const raw = p => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^devoirs(-local)?\./.test(k)) o[k] = localStorage.getItem(k); } return o; });
const hers = o => Object.fromEntries(Object.entries(o).filter(([k]) => !/^devoirs(-local)?\.@/.test(k) && k !== 'devoirs.famille' && k.indexOf('devoirs-local.') !== 0));
const diff = (what, a, c) => { for (const k of new Set([...Object.keys(a), ...Object.keys(c)])) if (a[k] !== c[k]) bad.push(`${what}: ${k} changed (${a[k]} -> ${c[k]})`); };
const seen = p => p.evaluate(() => Array.from({ length: LS.length }, (_, i) => LS.key(i)));

{ // 1. a family of one
  const { ctx, p, errs } = await open(REAL, null, false);
  if (!(await p.evaluate(() => PLS === localStorage && PID === ''))) bad.push('family of one: the storage is not localStorage itself');
  if (await p.evaluate(() => famPickNeeded())) bad.push('family of one: « Qui joue ? » would show');
  errs.forEach(e => bad.push('family of one: ' + e));
  await ctx.close();
}
{ // 2. playing as the other child
  const { ctx, p, errs } = await open({ ...REAL, ...FAMILY }, KID, false);
  const before = hers(await raw(p));
  const r = await p.evaluate(() => {
    const out = { pid: PID, needed: ftueNeeded(), name0: store.get('devoirs.name', null), child: childName() };
    store.set('devoirs.name', 'Léo'); store.set('devoirs.lvl.maths', 2); LS.removeItem('devoirs.tests'); store.set('devoirs-local.best', 'maths'); ftueDone();
    return out;
  });
  if (r.pid !== KID) bad.push('other child: not chosen from mm.profil');
  if (!r.needed) bad.push('other child: it does not start as a new profile (ftueNeeded() false)');
  if (r.name0 !== null) bad.push("other child: it reads Chloé's keys");
  if (r.child !== 'Léo') bad.push('other child: childName() is not its own first name');
  const after = await raw(p);
  if (after[`devoirs.@${KID}.name`] !== JSON.stringify('Léo') || after[`devoirs.@${KID}.lvl.maths`] !== '2' || after[`devoirs-local.@${KID}.best`] !== JSON.stringify('maths')) bad.push('other child: its writes are not under devoirs.@<id>.');
  diff('other child, Chloé\'s key', before, hers(after));
  if ((await seen(p)).some(k => k in REAL && k !== 'devoirs.name' && k !== 'devoirs.lvl.maths' && k !== 'devoirs.ftue')) bad.push("other child: Chloé's keys are visible");
  errs.forEach(e => bad.push('other child: ' + e));
  await ctx.close();
}
{ // 3. playing as her, in a family of two
  const { ctx, p, errs } = await open({ ...REAL, ...FAMILY }, '-', false);
  const before = hers(await raw(p));
  if (await p.evaluate(() => wins('maths')) !== 7) bad.push('Chloé in a family: her victories changed (wins)');
  if ((await seen(p)).some(k => k.includes('@'))) bad.push("Chloé in a family: the other child's keys are visible");
  if (await p.evaluate(() => famPickNeeded())) bad.push('Chloé in a family: « Qui joue ? » shows again after the choice');
  await p.evaluate(() => route());
  diff('Chloé in a family', REAL, Object.fromEntries(Object.keys(REAL).map(k => [k, before[k]])));
  diff('Chloé in a family, after a screen', before, hers(await raw(p)));
  errs.forEach(e => bad.push('Chloé in a family: ' + e));
  await ctx.close();
}
{ // 4. a family of two, app just opened
  const { ctx, p, errs } = await open({ ...REAL, ...FAMILY }, null, false);
  if (!(await p.evaluate(() => famPickNeeded()))) bad.push('family of two: « Qui joue ? » does not show when the app opens');
  errs.forEach(e => bad.push('family of two: ' + e));
  await ctx.close();
}
{ // 5. the test profile on top of the other child
  const { ctx, p, errs } = await open({ ...REAL, ...FAMILY }, KID, true);
  const before = await raw(p);
  await p.evaluate(() => { store.set('devoirs.name', 'Essai'); store.set('devoirs.lvl.maths', 1); ftueDone(); });
  diff('test profile over another child', before, await raw(p));
  if (await p.evaluate(() => famPickNeeded())) bad.push('test profile: « Qui joue ? » would show');
  errs.forEach(e => bad.push('test profile over another child: ' + e));
  await ctx.close();
}
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log("Several children: each one has their own keys, Chloé's progression is untouched, « Qui joue ? » only for a family.");
