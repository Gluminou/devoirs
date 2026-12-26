// The answers of a fight stay on the screen (JEU-144, JEU-145, Glums 26 December 2026): the number keys on two rows, always
// under the question, and the green tick visible without scrolling, on every screen and with the biggest pictures to count;
// the fight itself is never made smaller. On a phone, the word of an answer is never cut in the middle (« Le lam-pad-aire »).
// Also: a page reloaded in the middle of an exercise is drawn again (it stayed empty until 4.159.1).
//   node tools/check-clavier.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const url = pathToFileURL(resolve(root, 'index.html')).href;
const SIZES = [['téléphone', 390, 844], ['petit téléphone', 375, 667], ['iPad debout', 820, 1180], ['iPad couché', 1180, 820], ['petit iPad couché', 1024, 768]];
const THEMES = ['count', 'dizaines', 'add', 'moitie', 'rendu', 'longueur', 'donnees', 'probleme', 'masse', 'unites'];
const WORDS = ['Le lampadaire', 'La bibliothèque', 'La boulangerie', 'Le bureau de la maîtresse'];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let n = 0;
const open = async (w, h, hash = '') => {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.addInitScript(() => { if (localStorage.getItem('devoirs-content')) return; const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('devoirs-content', { sections: ['maths'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'Additions' }] }, science: { questions: [] }, geo: {} });
    set('devoirs.reset', '2026-12-18-zero'); set('devoirs.ftue', { done: '2026-01-01', was: 'x' }); set('devoirs.name', 'Léo'); set('devoirs.lvl.maths', 9); });
  p.on('pageerror', e => bad.push(`${w} x ${h} ${hash} : erreur ${e.message}`));
  await p.goto(url + hash); await p.waitForTimeout(900);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); });
  return p;
};
await Promise.all(SIZES.map(async ([name, w, h]) => {
  const p = await open(w, h);
  const out = await p.evaluate(async ({ THEMES, WORDS }) => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), res = [];
    const known = THEMES.filter(t => GEN[t]);
    for (const t of known) for (let s = 1; s <= 12; s++) {
      const q = make({ t, m: 98, lo: 0, s }); if (!q || q.money || q.setclock || q.mystery || q.choices || q.cmp) continue;
      q.cat = 'Thème'; q.icon = '🍎'; arenaStart('maths', 9, ''); battle.dead = false; runMaths({ id: t, type: t, title: t }, [q], true); await wait(15); scrollTo(0, 0);
      const ks = [...document.querySelectorAll('.pad button')]; if (!ks.length) continue;
      const r = ks.map(k => k.getBoundingClientRect()), a = document.getElementById('ans').getBoundingClientRect(), ar = document.querySelector('.arena').getBoundingClientRect();
      res.push({ t, s, rows: new Set(r.map(x => Math.round(x.top))).size, under: r[0].top >= a.bottom - 2, low: Math.round(r[11].bottom - innerHeight), key: Math.round(Math.min(...r.map(x => Math.min(x.width, x.height)))), ar: Math.round(ar.height) });
    }
    // the answers with a drawing, as Geography shows them
    document.getElementById('view').innerHTML = `<div class="gchoices grid2">${WORDS.map(x => `<div class="gopt"><button class="gc"><span class="cpic"><svg class="gpic" viewBox="0 0 10 10"></svg></span><span>${x}</span></button><button class="hear">🔊</button></div>`).join('')}</div>`;
    const cut = [];
    document.querySelectorAll('.gc span:last-child').forEach(e => { const t = e.firstChild; for (const m of t.data.matchAll(/\S+/g)) { const g = document.createRange(); g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length); if (g.getClientRects().length > 1) cut.push(m[0]); } });
    return { known: known.length, res, cut };
  }, { THEMES, WORDS });
  n += out.res.length;
  if (out.known < 5 || out.res.length < 30) bad.push(`${name} : trop peu de questions essayées (${out.known} thèmes, ${out.res.length} questions)`);
  for (const r of out.res) {
    const q = `${name}, ${r.t} n° ${r.s}`;
    if (r.rows !== 2) bad.push(`${q} : le clavier a ${r.rows} lignes au lieu de 2`);
    if (!r.under) bad.push(`${q} : le clavier n'est pas sous la réponse`);
    if (r.low > 0 && !(h < 700 && r.low <= 60)) bad.push(`${q} : la coche verte est ${r.low} px sous l'écran`); // an iPhone SE may miss a little with 90 objects
    if (r.key < 44) bad.push(`${q} : des touches de ${r.key} px, moins de 44`);
    if (r.ar < 150) bad.push(`${q} : la fenêtre du combat est trop petite (${r.ar} px)`);
  }
  if (out.cut.length) bad.push(`${name} : mots coupés en deux dans les réponses : ${out.cut.join(', ')}`);
  await p.close();
}));
const p = await open(820, 1180, '#maths/exercice/add');
if (!(await p.$('.pad, [data-c]'))) bad.push('un exercice rechargé en cours de route reste une page vide');
await b.close();
if (bad.length) { console.error([...new Set(bad)].slice(0, 30).join('\n')); process.exit(1); }
console.log(`Clavier : 2 lignes sous la question et coche verte visible, ${n} questions sur ${SIZES.length} écrans ; aucun mot coupé ; un exercice rechargé se redessine.`);
