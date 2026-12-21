// Glums' rules (19 December 2026), for every theme, now and future: a theme stays discreet, and it is a FRAME in
// front of the page (14:47): the band at the top and the ground at the bottom are drawn over the page, but the page
// keeps their height free and its sticky panels stick under the band, so at rest nothing is hidden.
// On a phone, an iPad (both ways) and a computer, for each of the THEMES, fails when the band or the ground takes
// more than its share of the screen, is not in front of the page, overlaps the page's reserved margins or its
// sticky panels, or is drawn blown up with the screen's width ("slice" or "none" is refused once laid out).
//   node tools/check-themes.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const SCREENS = { 'téléphone': [390, 844], 'iPad': [1180, 820], 'iPad portrait': [820, 1180], 'ordinateur': [1600, 900] };
const MAX = { band: 0.11, ground: 0.10 };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), bad = [];
for (const [name, [w, h]] of Object.entries(SCREENS)) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
  const r = await p.evaluate(MAX => {
    const out = [];
    for (const cat of Object.keys(THEMES)) THEMES[cat].forEach((T, i) => {
      window.themePreview = { cat, i }; themeOn = ''; applyTheme();
      const fr = document.getElementById('tframe'), wrap = document.querySelector('.wrap'), ws = getComputedStyle(wrap);
      const z = e => parseInt(getComputedStyle(e).zIndex) || 0;
      if (!fr || z(fr) <= z(wrap)) out.push(`${T.name}: the band and the ground are not in front of the page`);
      const bandH = fr.querySelector('.band') ? fr.querySelector('.band').getBoundingClientRect().height : 0;
      const groundH = fr.querySelector('.ground') ? fr.querySelector('.ground').getBoundingClientRect().height : 0;
      if (parseFloat(ws.paddingTop) < bandH) out.push(`${T.name}: the page starts under the band (${ws.paddingTop} < ${Math.round(bandH)}px)`);
      // where the sync and version line shows (the home page), it comes last and keeps the room above the ground
      const foot = document.getElementById('app-updates'), last = foot && foot.getClientRects().length ? foot : wrap;
      const room = parseFloat(getComputedStyle(last).paddingBottom);
      if (room < groundH) out.push(`${T.name}: the page ends under the ground (${room}px < ${Math.round(groundH)}px)`);
      for (const c of ['arena', 'albtop', 'wrdme']) { const e = document.createElement('div'); e.className = c; wrap.appendChild(e);
        if (parseFloat(getComputedStyle(e).top) < bandH - 0.5) out.push(`${T.name}: the sticky .${c} sticks under the band`); e.remove(); }
      for (const k of ['band', 'ground']) {
        const el = fr.querySelector('.' + k); if (!el) continue;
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
console.log(`Themes: ${Object.keys(SCREENS).length} screens checked, every band and ground stays small, in front of the page with its room kept free, unstretched.`);
