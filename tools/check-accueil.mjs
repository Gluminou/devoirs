// Backlog JEU-26 (Glums, 22 December 2026): on the home page her character's size is LOCKED per format, after it went
// from too small to much too big in two versions. This table is what Glums chose; the CSS (--perso, src/styles.css)
// must give exactly these sizes, whatever the theme, the page (activities or treasures) and the number of subjects.
//   perso: height of her frame, share of the screen's height, with a least and a most in px.
// Also fails when she touches the tiles or leaves the screen, when the page is wider than the screen, or when an iPad
// or a computer has to scroll to see the whole home, or (JEU-64) when the timer and the « Parents » button of the title's
// line are not twins: same height, same line, same writing, side by side, touching neither each other nor the texts. To change a size on purpose: ask Glums, then change both.
// Also fails when, on a computer, the drawings are small in their tiles (JEU-136) or a treasure tile is an empty box (JEU-137).
//   node tools/check-accueil.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const url = pathToFileURL(resolve(root, 'index.html')).href;
const FORMATS = {
  paysage: { perso: 0.50, min: 300, max: 560, fits: true },
  portrait: { perso: 0.41, min: 380, max: 560, fits: true },
  'téléphone': { perso: 0.26, min: 180, max: 240 },
};
const SCREENS = [
  ['iPad mini', 1133, 744, 'paysage'], ['iPad 9,7 pouces', 1024, 768, 'paysage'], ['iPad 11 pouces', 1180, 820, 'paysage'],
  ['iPad 13 pouces', 1366, 1024, 'paysage'], ['ordinateur portable', 1440, 780, 'paysage'], ['ordinateur', 1920, 1080, 'paysage'],
  ['iPad mini', 744, 1133, 'portrait'], ['iPad 9,7 pouces', 768, 1024, 'portrait'], ['iPad 11 pouces', 820, 1180, 'portrait'],
  ['iPad 13 pouces', 1024, 1366, 'portrait'],
  ['petit téléphone', 375, 667, 'téléphone'], ['téléphone', 390, 844, 'téléphone'], ['grand téléphone', 430, 932, 'téléphone'],
];
// the real content is private (devoirs-data): the names of the subjects are enough to draw the home page
const SEED = {
  'devoirs-content': JSON.stringify({ sections: ['dictee', 'lecture', 'maths', 'geo', 'science'], dictee: { langs: ['fr-FR'] }, science: { questions: [] }, geo: {} }),
  'devoirs.name': '"Chloé"', 'devoirs.avatar': '{"hair":"queue"}', 'devoirs.tests': '[]',
  'devoirs.ftue': JSON.stringify({ done: '2026-12-20', was: 'profil existant' }),
};
const bad = [], b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});

async function check([name, w, h, format]) {
  const F = FORMATS[format], ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, SEED);
  const p = await ctx.newPage();
  p.on('pageerror', e => bad.push(`${name}: ${e}`));
  await p.goto(url);
  await p.waitForTimeout(300);
  const seen = await p.evaluate(async () => {
    const out = [], R = s => document.querySelector(s).getBoundingClientRect();
    document.querySelectorAll('.as-lock').forEach(e => e.remove());
    for (const theme of [false, { cat: 'maths', i: 0 }]) for (const subjects of [5, 8]) for (const page of [0, 1]) {
      store.set('devoirs.theme', theme); applyTheme(); homePg = page; home();
      const g = document.querySelector('.tiles.acts');
      while (g.querySelectorAll('.tile').length > subjects) g.querySelector('.tile:last-child').remove();
      while (g.querySelectorAll('.tile').length < subjects) g.appendChild(g.querySelector('.tile').cloneNode(true));
      fitHome();
      const c = R('.moihero .mhav svg'), t = R('.htabs'), n = R('.hnav'), ground = document.querySelector('#tframe .ground');
      out.push({ what: `${theme ? 'theme' : 'no theme'}, ${subjects} subjects, page ${page + 1}`, height: c.height,
        over: Math.min(c.bottom - t.top, c.right - t.left), out: c.left < -1 || c.top < 0,
        wide: document.documentElement.scrollWidth - innerWidth,
        low: n.bottom - innerHeight + (ground ? ground.getBoundingClientRect().height : 0) });
      // JEU-136: on a computer the drawings fill their wide, low tiles; JEU-137: no empty dashed box among the treasures
      const small = [...document.querySelectorAll('.hpage')[page].querySelectorAll('.tile')].filter(x => { const d = x.querySelector('.ic>*,.stk:not(.tw)'); return d && d.getBoundingClientRect().height < Math.min(100, x.offsetHeight * (page ? .55 : .62)); });
      if (small.length) out.push({ tiny: `page ${page + 1}, ${subjects} subjects: ${small.map(x => x.textContent.trim()).join(', ')}` });
      // JEU-164: computer and tablet, the name beside the drawing touches neither the drawing, nor the badge, nor the padlock
      if (!page && innerWidth > 600) {
        // JEU-169: Safari gives a size container no width from its height: its box must state its own (this check runs in Chrome)
        if ([...g.querySelectorAll('.tile .ic')].some(x => getComputedStyle(x).flexBasis === 'auto')) out.push({ name: `${subjects} subjects: the drawing's box has no width of its own, Safari would shrink it to nothing` });
        const m = g.querySelector('[data-go="#maths"]'), d = m && m.querySelector('.defi');
        for (const shut of [false, true]) {
          if (shut && m) { if (d) d.remove(); m.classList.add('shut'); m.insertAdjacentHTML('beforeend', lockBadge(0)); }
          for (const x of g.querySelectorAll('.tile')) {
            const r = document.createRange(); r.selectNodeContents(x.querySelector('b')); const b = r.getBoundingClientRect();
            const hit = [...x.querySelectorAll('.ic>*,.defi,.lk')].some(e => { const q = e.getBoundingClientRect(); return Math.min(b.right, q.right) - Math.max(b.left, q.left) > 1 && Math.min(b.bottom, q.bottom) - Math.max(b.top, q.top) > 1; });
            if (hit || b.right > x.getBoundingClientRect().right - 6) out.push({ name: `${subjects} subjects, ${x.textContent.trim()}${x.matches('.shut') ? ' (closed)' : ''}` });
          }
        }
      }
      if (document.querySelector('.tiles.coll .stk.empty')) out.push({ nap: 'an empty dashed box among the treasures' });
    }
    // JEU-132 (Glums, 26/12): no monster on home, asleep or with a fight to finish; the subject's page tells it
    const g0 = runGet;
    store.set('devoirs.cd.geo', { L: level('geo'), d: today(), ex: [{ id: Object.keys(GKIND)[0], ok: false }] });
    for (const run of [false, true]) {
      runGet = run ? c => c === 'geo' : g0; home();
      const what = run ? 'fight to finish' : 'asleep';
      if (document.querySelector('.hwrap .monster')) out.push({ nap: `${what}: a monster shows on the home page` });
      catHome('geo');
      if (!document.querySelector(run ? '.sub.test small' : '.sub.ex.wake')) out.push({ nap: `${what}: the subject's page does not tell it` });
    }
    runGet = g0; store.set('devoirs.cd.geo', null);
    // JEU-64: with the timer on, short and long times
    store.set('devoirs.chrono', true);
    for (const theme of [false, { cat: 'maths', i: 0 }]) for (const sec of [125, 37500]) {
      store.set('devoirs.theme', theme); applyTheme(); home(); chronoSec = sec; chronoDraw();
      const pb = document.getElementById('parbtn'), ch = document.getElementById('chrono'), a = pb.getBoundingClientRect(), c = ch.getBoundingClientRect(), bad = [];
      const text = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
      if (Math.abs(a.top - c.top) > 1 || Math.abs(a.height - c.height) > 1) bad.push(`Parents ${Math.round(a.top)}+${Math.round(a.height)}, timer ${Math.round(c.top)}+${Math.round(c.height)}`);
      for (const k of ['fontSize', 'fontFamily', 'fontWeight']) if (getComputedStyle(pb)[k] !== getComputedStyle(ch)[k]) bad.push('not the same ' + k);
      if (c.left - a.right < 4) bad.push('the timer touches « Parents »');
      if (c.right > innerWidth - 4) bad.push('the timer leaves the screen');
      for (const e of [document.getElementById('title'), ...document.querySelectorAll('.hgreet .hello')]) { const t = text(e);
        if (t.right > a.left - 2 && t.bottom > a.top && t.top < a.bottom) bad.push(`« Parents » touches the text « ${e.textContent.trim()} »`); }
      if (document.getElementById('title').scrollWidth > document.getElementById('title').clientWidth + 1) bad.push('the title is cut');
      if (document.documentElement.scrollWidth > innerWidth) bad.push('the page is wider than the screen');
      if (bad.length) out.push({ chrono: `${theme ? 'theme' : 'no theme'}, ${ch.textContent.trim()}: ${bad.join(', ')}` });
    }
    location.hash = '#maths'; await new Promise(r => setTimeout(r, 200));
    const ch = document.getElementById('chrono');
    // a phone keeps it in the title's line (ART-41): the iPhone blurs the corner, just under its status bar
    if (innerWidth <= 600) { const c = ch.getBoundingClientRect(), t = document.getElementById('title'), g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect();
      if (!ch.closest('.top')) out.push({ chrono: "on a phone, the timer is not in the title's line" });
      else if (r.right > c.left && r.bottom > c.top && r.top < c.bottom) out.push({ chrono: 'on a phone, the timer covers the title' });
    } else if (ch.parentNode !== document.body || getComputedStyle(ch).position !== 'fixed') out.push({ chrono: 'the timer does not go back to its corner on the other screens' });
    return out;
  });
  const want = Math.min(F.max, Math.max(F.min, F.perso * h));
  for (const s of seen) {
    if (s.tiny) { if (/^ordinateur/.test(name)) bad.push(`${name} ${w}x${h}, drawings too small in their tiles (JEU-136): ${s.tiny}`); continue; }
    if (s.name) { bad.push(`${name} ${w}x${h}, a subject's name touches its drawing, badge or padlock (JEU-164): ${s.name}`); continue; }
    if (s.nap) { bad.push(`${name} ${w}x${h} (${format}), monster: ${s.nap}`); continue; }
    if (s.chrono) { bad.push(`${name} ${w}x${h} (${format}), timer: ${s.chrono}`); continue; }
    const at = `${name} ${w}x${h} (${format}), ${s.what}`;
    if (Math.abs(s.height - want) > 3) bad.push(`${at}: her frame is ${Math.round(s.height)} px high, the locked size is ${Math.round(want)} px`);
    if (s.over > 2) bad.push(`${at}: she covers the tiles by ${Math.round(s.over)} px`);
    if (s.out) bad.push(`${at}: she leaves the screen`);
    if (s.wide > 0) bad.push(`${at}: the page is ${s.wide} px wider than the screen`);
    if (F.fits && s.low > 0) bad.push(`${at}: the arrow and the dots are ${Math.round(s.low)} px below the screen`);
  }
  await ctx.close();
  return seen.length;
}
const n = (await Promise.all(SCREENS.map(check))).reduce((a, x) => a + x, 0);
await b.close();
if (bad.length) { console.error('Home page, her locked size and the title line (Glums):\n  - ' + bad.join('\n  - ')); process.exit(1); }
console.log(`Home page: her character keeps her locked size on ${SCREENS.length} screens (${n} cases: themes, pages, 5 and 8 subjects).`);
