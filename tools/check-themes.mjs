// Glums' rule (19 December 2026), for every theme, now and future: a theme plays on the BACKGROUND.
// On a phone and on an iPad, for each of the THEMES, fails when the band at the top or the ground at the bottom
// takes more than its share of the screen, comes in front of the page, or is drawn blown up with the screen's
// width (a drawing must keep the same proportions everywhere: "slice" or "none" is refused once laid out).
//   node tools/check-themes.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const SCREENS = { 'téléphone': [390, 844], 'iPad': [1180, 820], 'iPad portrait': [820, 1180], 'ordinateur': [1600, 900] };
const MAX = { band: 0.11, ground: 0.10 };
const b = await chromium.launch(), bad = [];
for (const [name, [w, h]] of Object.entries(SCREENS)) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
  const r = await p.evaluate(MAX => {
    const out = [];
    for (const cat of Object.keys(THEMES)) THEMES[cat].forEach((T, i) => {
      window.themePreview = { cat, i }; themeOn = ''; applyTheme();
      const dec = document.getElementById('decor'), wrap = document.querySelector('.wrap');
      const z = e => parseInt(getComputedStyle(e).zIndex) || 0;
      if (z(dec) >= z(wrap)) out.push(`${T.name}: the decor is not behind the page`);
      for (const k of ['band', 'ground']) {
        const el = dec.querySelector('.' + k); if (!el) continue;
        const bh = el.getBoundingClientRect().height;
        if (bh > innerHeight * MAX[k] + 1) out.push(`${T.name}: ${k} ${Math.round(bh)}px high, more than ${MAX[k] * 100} % of the screen`);
        el.querySelectorAll(':scope > svg').forEach(s => {
          const par = s.getAttribute('preserveAspectRatio') || '';
          if (/slice|none/.test(par)) out.push(`${T.name}: ${k} drawn with preserveAspectRatio="${par}" (stretches with the screen)`);
          const vb = s.viewBox.baseVal, sr = s.getBoundingClientRect();
          if (vb && vb.height && sr.height > bh + 1) out.push(`${T.name}: ${k} drawing taller than its strip`);
        });
      }
    });
    window.themePreview = null; themeOn = ''; applyTheme();
    return out;
  }, MAX);
  r.forEach(x => bad.push(`${name} (${w}x${h}): ${x}`));
  await p.close();
}
await b.close();
if (bad.length) { console.error('Themes must stay in the background (Glums):\n  - ' + bad.join('\n  - ')); process.exit(1); }
console.log(`Themes: ${Object.keys(SCREENS).length} screens checked, every band and ground stays small, behind the page, unstretched.`);
