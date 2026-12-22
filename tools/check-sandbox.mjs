// « Rejouer le premier lancement » (Glums, 20 December 2026): the test profile must never touch Chloé's progression.
// Loads index.html in Chromium twice with a real profile in localStorage:
//  1. normally: the profile, which has progress, is marked as having done the first launch (devoirs.ftue),
//     so the FTUE never plays for her;
//  2. in the test profile (sessionStorage mm.sandbox): the page starts empty (ftueNeeded()), every write or removal
//     goes to the test profile, and the real localStorage keys stay byte for byte as they were.
//  3. the trial fight (placement) never starts for her, and her victories stay her levels.
// Fails on any difference, or on a JavaScript error.
//   node tools/check-sandbox.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const url = pathToFileURL(resolve(root, 'index.html')).href;
const REAL = {
  'devoirs.name': JSON.stringify('Chloé'),
  'devoirs.lvl.maths': '7',
  'devoirs.lvl.orthographe.fr-FR': '5',
  'devoirs.tests': JSON.stringify([{ a: 'maths', d: '2026-12-19', ok: 12, n: 15 }]),
  'devoirs.avatar': JSON.stringify({ hair: 'queue' }),
};
const bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});

async function open(sandbox) {
  const ctx = await b.newContext();
  await ctx.addInitScript(([real, sandbox]) => {
    if (!sessionStorage.getItem('test.seeded')) {
      sessionStorage.setItem('test.seeded', '1');
      for (const [k, v] of Object.entries(real)) localStorage.setItem(k, v);
      // a device that has synced once has the content; without it the migrations wait (src/index.html, 22/12)
      localStorage.setItem('devoirs-content', '{}');
      if (sandbox) sessionStorage.setItem('mm.sandbox', JSON.stringify({ at: Date.now(), d: {} }));
    }
  }, [REAL, sandbox]);
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url);
  await p.waitForTimeout(300);
  return { ctx, p, errs };
}
const realKeys = p => p.evaluate(() => {
  const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf('devoirs.') === 0) o[k] = localStorage.getItem(k); } return o;
});

{ // 1. her real profile
  const { ctx, p, errs } = await open(false);
  const r = await realKeys(p);
  if (!r['devoirs.ftue']) bad.push('real profile with progress: devoirs.ftue was not set, the first launch could play for her');
  if (await p.evaluate(() => ftueNeeded())) bad.push('real profile with progress: ftueNeeded() is true');
  if (await p.evaluate(() => ['maths', 'geo', 'science'].some(c => placeNeeded(c, '')) || placeNeeded('orthographe', 'fr-FR'))) bad.push('real profile: a trial fight (placement) could start for her');
  if (await p.evaluate(() => wins('maths')) !== 7) bad.push('real profile: her victories changed (wins)');
  for (const [k, v] of Object.entries(REAL)) if (r[k] !== v) bad.push(`real profile: ${k} changed on load`);
  if (await p.evaluate(() => !!document.getElementById('sbxbar'))) bad.push('real profile: the test-profile band is showing');
  errs.forEach(e => bad.push('real profile: ' + e));
  await ctx.close();
}
{ // 2. the test profile
  const { ctx, p, errs } = await open(true);
  const before = REAL;
  const r = await p.evaluate(() => {
    const out = { needed: ftueNeeded(), empty: !hasProgress(), bar: !!document.getElementById('sbxbar'), name0: store.get('devoirs.name', null) };
    store.set('devoirs.name', 'Essai'); store.set('devoirs.lvl.maths', 0); LS.removeItem('devoirs.tests'); LS.setItem('devoirs.album', '{}');
    ftueDone();
    out.name1 = store.get('devoirs.name', null); out.sbx = JSON.parse(sessionStorage.getItem('mm.sandbox')).d;
    return out;
  });
  if (!r.needed || !r.empty) bad.push('test profile: it does not start as a brand-new profile (ftueNeeded() false)');
  if (r.name0 !== null) bad.push("test profile: it reads the real profile's name");
  if (!r.bar) bad.push('test profile: the band with « Quitter » is missing');
  if (r.name1 !== 'Essai' || !r.sbx['devoirs.name'] || !r.sbx['devoirs.ftue']) bad.push('test profile: its own writes are not kept in sessionStorage');
  const after = await realKeys(p);
  for (const k of new Set([...Object.keys(before), ...Object.keys(after)]))
    if (before[k] !== after[k]) bad.push(`test profile: the real key ${k} changed (${before[k]} -> ${after[k]})`);
  errs.forEach(e => bad.push('test profile: ' + e));
  await ctx.close();
}
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log("Test profile isolated: Chloé's progression is untouched, the first launch is for new profiles only.");
