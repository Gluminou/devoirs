// JEU-97 (Glums, 25 décembre 2026) : un téléphone couché affiche « Tourne ton téléphone ! », et lui seul.
// Vérifie quels écrans le montrent, qu'il tient dans l'écran dans les 3 langues, qu'on retrouve la même page en
// redressant le téléphone, et que le chronomètre des mini-jeux attend pendant ce temps.
//   node tools/check-telephone.mjs      (CHROME=<chemin> pour un Chrome installé)
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const url = pathToFileURL(resolve(new URL('..', import.meta.url).pathname, 'index.html')).href;
// name, width, height, touch screen, message expected
const ECRANS = [
  ['iPhone SE couché', 667, 375, true, true], ['petit iPhone couché', 568, 320, true, true], ['iPhone couché', 852, 393, true, true],
  ['grand iPhone couché', 956, 440, true, true], ['Android couché', 915, 412, true, true],
  ['iPhone debout', 393, 852, true, false], ['Android debout, clavier ouvert', 412, 380, true, false],
  ['iPad debout', 820, 1180, true, false], ['iPad couché', 1180, 820, true, false], ['iPad mini couché', 1133, 744, true, false],
  ['iPad, demi-écran', 590, 820, true, false], ['ordinateur, fenêtre basse', 1000, 450, false, false],
];
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), bad = [];
const open = async (w, h, touch, lang) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
  if (lang) await c.addInitScript(l => localStorage.setItem('devoirs.lang', JSON.stringify(l)), lang);
  const p = await c.newPage(); p.on('pageerror', e => bad.push(`erreur JavaScript : ${e.message}`)); await p.goto(url); return p;
};
const shown = p => p.evaluate(() => { const e = document.getElementById('turnme'); return !!e && e.getClientRects().length > 0; });
await Promise.all([
  (async () => { for (const [n, w, h, touch, want] of ECRANS) { const p = await open(w, h, touch);
    if (await shown(p) !== want) bad.push(`${n} (${w}x${h}) : le message ${want ? 'devrait' : 'ne devrait pas'} s'afficher`); await p.context().close(); } })(),
  (async () => { for (const lang of ['fr', 'en', 'zh']) { const p = await open(568, 320, true, lang);
    const out = await p.evaluate(() => [...document.querySelectorAll('#turnme .gimg,#turnme .tphone,#turnme .gbub')].some(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }));
    if (out) bad.push(`${lang} : le message dépasse d'un petit téléphone`); await p.context().close(); } })(),
  (async () => { const p = await open(393, 852, true);
    await p.evaluate(() => { const v = document.getElementById('view'); v.innerHTML = '<div id="mclock"></div><input id="garde">'; document.getElementById('garde').value = '12'; window.fini = false; miniClock(2, () => { window.fini = true; }); });
    await p.setViewportSize({ width: 852, height: 393 });
    if (!await shown(p)) bad.push('le message ne vient pas quand on tourne le téléphone');
    await p.waitForTimeout(2600);
    if (await p.evaluate(() => window.fini)) bad.push('le chronomètre du mini-jeu continue pendant que le téléphone est couché');
    await p.setViewportSize({ width: 393, height: 852 });
    if (await shown(p)) bad.push('le message reste quand on redresse le téléphone');
    if (await p.evaluate(() => (document.getElementById('garde') || {}).value) !== '12') bad.push('la page a changé pendant que le téléphone était couché');
    await p.waitForTimeout(2400);
    if (!await p.evaluate(() => window.fini)) bad.push('le chronomètre du mini-jeu ne repart pas');
    await p.context().close(); })(),
]);
await b.close();
if (bad.length) { console.error('Téléphone couché (JEU-97) :\n  - ' + bad.join('\n  - ')); process.exit(1); }
console.log(`Téléphone couché : ${ECRANS.length} écrans vérifiés, le message ne vient que sur un téléphone couché, et la partie attend.`);
