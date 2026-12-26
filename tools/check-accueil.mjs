// Backlog JEU-26 (Glums, 22 December 2026): on the home page her character's size is LOCKED per format, after it went
// from too small to much too big in two versions. This table is what Glums chose; the CSS (--perso, src/styles.css)
// must give exactly these sizes, whatever the theme, the page (activities or treasures) and the number of subjects.
//   perso: height of her frame, share of the screen's height, with a least and a most in px.
// Also fails when she touches the tiles or leaves the screen, when the page is wider than the screen, or when an iPad
// or a computer has to scroll to see the whole home, or (JEU-64) when the timer and the « Parents » button of the title's
// line are not twins: same height, same line, same writing, side by side, touching neither each other nor the texts. To change a size on purpose: ask Glums, then change both.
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
    }
    // JEU-126 (Glums, 26/12): the monster to wake, or the fight to finish, on the left of her character: inside the
    // screen, above the tabs, off her face and her familiar, and it never changes her size
    const g0 = runGet, T = (l, k) => l === 'fr' ? k : I18N[l][k]; // UIL is fixed at opening: only the words change here
    store.set('devoirs.petbonus', { i: 0, g: 0 }); store.set('devoirs.pet', { cat: 'bonus', i: 0 });
    store.set('devoirs.cd.geo', { L: level('geo'), d: today(), ex: [{ id: Object.keys(GKIND)[0], ok: false }] });
    for (const lang of ['fr', 'en', 'zh']) for (const run of [false, true]) {
      runGet = run ? c => c === 'geo' : g0; home();
      const bad = [], m = document.querySelector('.hmon'), her = R('.moihero .mhav svg');
      if (!m) bad.push('no monster on home');
      else {
        m.querySelector('.hmtx').textContent = T(lang, run ? 'On reprend ?' : 'Réveille-moi !');
        const a = m.querySelector('.hmtx').getBoundingClientRect(), b = m.querySelector('.monster').getBoundingClientRect(), t = R('.htabs'), h = R('.hello');
        const side = getComputedStyle(document.querySelector('.hwrap')).display === 'grid';
        const pet = document.querySelector('.moihero g.pet'), q = pet && pet.getBoundingClientRect();
        if (Math.min(a.left, b.left) < 0) bad.push('it leaves the screen on the left');
        if (Math.min(a.width, a.height) < 20) bad.push('its words are too small');
        if (a.bottom > (side ? R('.hpanel').bottom + 1 : t.top)) bad.push(`its words go ${Math.round(a.bottom - t.top)} px over the tabs`);
        if (side && a.right > t.left) bad.push('its words touch the tiles');
        if (!side && b.top < h.bottom) bad.push('it touches the greeting');
        if (b.right > her.left + her.width / 2 && b.top < her.top + her.height * .7) bad.push('it covers her');
        if (q && q.width && Math.max(a.right, b.right) > q.left) bad.push('it touches her familiar');
        const x = Math.max(a.left, 0) + a.width / 2, hit = document.elementFromPoint(x, b.top + b.height / 2);
        if (!hit || !m.contains(hit)) bad.push('it cannot be touched');
      }
      if (bad.length) out.push({ nap: `${lang}, ${run ? 'fight to finish' : 'asleep'}: ${bad.join(', ')}` });
    }
    runGet = g0; store.set('devoirs.cd.geo', null); store.set('devoirs.pet', false);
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
    if (ch.parentNode !== document.body || getComputedStyle(ch).position !== 'fixed') out.push({ chrono: 'the timer does not go back to its corner on the other screens' });
    return out;
  });
  const want = Math.min(F.max, Math.max(F.min, F.perso * h));
  for (const s of seen) {
    if (s.nap) { bad.push(`${name} ${w}x${h} (${format}), monster to wake: ${s.nap}`); continue; }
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
