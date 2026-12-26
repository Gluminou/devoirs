// JEU-154 (Glums, 26/12): the last monster of the CP is a grand boss in each subject. It asks nothing new and revises the whole
// year; 12 right answers out of 15 still beat it; its crown flies off half-way and it sways near the end; the fight window keeps
// the same height as against any monster; its shadow waits, crowned, at the end of the monsters.
//   node tools/check-boss.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const url = pathToFileURL(resolve(root, 'index.html')).href;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
// a tiny content: 6 questions a level, on 3 themes; every maths theme; the kinds of geography that need no map
const sub = n => ({ themes: ['a', 'b', 'c'].map(id => ({ id, title: 'Thème ' + id, icon: '✏️' })), questions: Array.from({ length: n * 6 }, (_, i) => ({ id: 'q' + i, th: 'abc'[i % 3], lvl: Math.floor(i / 6), q: 'Question ' + i, ch: [['un', ''], ['deux', ''], ['trois', ''], ['quatre', '']], a: 0, why: '' })) });
const TYPES = ['count', 'next', 'prev', 'add', 'sub', 'compare', 'double', 'moitie', 'trou', 'soustrou', 'saut', 'saut10', 'monnaie', 'droite', 'dizaines', 'comp', 'formes', 'addpose', 'encadrer', 'horloge', 'mental', 'bourses', 'metre', 'quadrillage', 'alignes', 'mystere', 'motifs', 'collection'];
const CONTENT = { sections: ['maths', 'science', 'lecture', 'orthographe'], dictee: { langs: ['fr-FR'] }, maths: { exercises: TYPES.map(t => ({ id: t, type: t, title: 'Thème ' + t })) }, science: sub(34), orthographe: sub(48), geo: { levels: [] } };
const pages = [];
async function child(viewport) {
  const p = await b.newPage({ viewport }); pages.push(p);
  p.on('pageerror', e => bad.push('erreur ' + e.message));
  await p.addInitScript(s => { if (localStorage.getItem('devoirs-content')) return; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); },
    { 'devoirs-content': CONTENT, 'devoirs.reset': '2026-12-18-zero', 'devoirs.fusion': 1, 'devoirs.ladder': 16, 'devoirs.ftue': { done: '2026-01-01' }, 'devoirs.petbonus': 1, 'devoirs.name': 'Léo', 'devoirs.grade': 'CP', 'devoirs.langs': ['fr-FR'], 'devoirs.orthopen': 1 });
  await p.goto(url); await p.waitForTimeout(700);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); });
  return p;
}
let p = await child({ width: 820, height: 1180 });

// the questions: 20 fights of each boss and of the monster just before it
const R = await p.evaluate(() => {
  const out = [];
  for (const [cat, lang] of [['maths'], ['science'], ['orthographe', 'fr-FR'], ['lecture', 'fr-FR']]) {
    const B = dipRanges(cat, lang).find(r => r[0] === 'CP')[2], lvOf = q => cat === 'maths' ? firstLevel(q.type) : cat === 'lecture' ? 0 : ((C[cat].questions.find(x => x.id === q.id) || {}).lvl);
    const fight = L => { store.set(lvlKey(cat, lang), L); const k = cL(cat, L, lang);
      return cat === 'maths' ? buildTest(k, L) : cat === 'science' ? buildSciTest(k, cat, undefined, TEST_N, L) : cat === 'orthographe' ? buildOrthTest(k, lang, L) : LECT.testQs(LECT.PACKS[lang], Math.min(L, LECT.lastOf(lang)), TEST_N, !!bossClass(cat, lang, L)); };
    const o = { cat, B, need: hitsToWin(B), before: hitsToWin(B - 1), n: [], spread: [], late: 0, prev: 0, taught: [].concat(learnedAt(cat, lang, B)).map(x => Array.isArray(x) ? x[1] : x).filter(Boolean).join(", ") };
    for (let i = 0; i < 20; i++) { const qs = fight(B), lv = qs.map(lvOf).filter(x => x != null); o.n.push(qs.length); o.late += lv.filter(l => l === B).length; o.spread.push([0, 1, 2].map(t => lv.filter(l => Math.min(2, Math.floor(l * 3 / (B + 1))) === t).length)); o.prev += fight(B - 1).map(lvOf).filter(l => l === B).length; }
    out.push(o);
  }
  return out;
});
for (const o of R) {
  if (o.n.some(n => n !== 15)) bad.push(`${o.cat} : ${o.n.find(n => n !== 15)} questions contre le boss au lieu de 15`);
  if (o.need !== 12 || o.before !== 12) bad.push(`${o.cat} : ${o.need} bonnes réponses pour battre le boss au lieu de 12`);
  if (o.taught) bad.push(`${o.cat} : le boss apprend encore « ${o.taught} »`);
  if (o.cat === 'lecture') continue; // its last level brings no new sound, the exercises are taken all along the steps
  if (o.spread.some(s => s.some(x => x < 1))) bad.push(`${o.cat} : un tiers de l'année manque dans un combat de boss (${JSON.stringify(o.spread.find(s => s.some(x => x < 1)))})`);
  if (o.late > 20 * 3) bad.push(`${o.cat} : le boss insiste sur son propre niveau (${o.late} questions en 20 combats)`);
  if (!o.prev) bad.push(`${o.cat} : ce qu'apporte le niveau du boss n'est pas vu contre le monstre d'avant`);
}

// the scene, for each boss already drawn, on four screens
const drawn = await p.evaluate(() => ['maths', 'geo', 'science', 'lecture', 'orthographe'].map(cat => [cat, dipRanges(cat, langCat(cat) ? 'fr-FR' : undefined).find(r => r[0] === 'CP')[2]]).filter(([cat, L]) => bossRoom(cat, L)));
if (!drawn.length) bad.push('aucun boss dessiné');
for (const [width, height] of [[820, 1180], [1180, 820], [390, 844], [375, 667]]) {
  p = await child({ width, height });
  for (const [cat, L] of drawn) {
    const r = await p.evaluate(async ([cat, L]) => {
      const lang = langCat(cat) ? 'fr-FR' : '', wait = ms => new Promise(f => setTimeout(f, ms)), H = () => Math.round(document.getElementById('arena').getBoundingClientRect().height), cls = () => ['bare', 'fly', 'dizzy'].filter(c => document.getElementById('mon').classList.contains(c)).join(' ');
      const set = L => { arenaStart(cat, L, lang); battle = { cat, lang, L, hits: 12, dmg: 5, max: 60, hp: 60, run: { p: 0 } }; hpPaint(); };
      set(L - 1); await wait(60); const before = H(); set(L); await wait(60);
      const o = { h: [before, H()], crown: !!document.querySelector('#mon .bcrown'), start: cls() };
      for (const i of document.querySelectorAll('#mon image')) { const im = new Image(); im.src = i.getAttribute('href'); await im.decode().catch(() => { o.img = i.getAttribute('href'); }); }
      const hit = n => { battle.hp = 60 - 5 * n; document.getElementById('mon').classList.add('hit'); hpPaint(); };
      hit(5); o.five = cls(); hit(6); o.half = cls(); hit(9); o.nine = cls(); hit(10); o.end = cls();
      const a = document.querySelector('.atop').getBoundingClientRect(), box = document.getElementById('arena').getBoundingClientRect(); o.in = a.left >= box.left - 1 && a.right <= box.right + 1;
      arenaStop(); battle = null; const d = document.createElement('div'); store.set(lvlKey(cat, lang || undefined), 1); d.innerHTML = monstersStrip(cat, { go: 1 }); const last = [...d.querySelectorAll('.ms')].pop(); o.last = !!last && last.classList.contains('bossbox'); return o;
    }, [cat, L]);
    const w = `${cat}, ${width}×${height} : `;
    if (r.img) bad.push(w + 'image absente ' + r.img);
    if (r.h[1] - r.h[0] > 1 || r.h[1] < r.h[0] - 1) bad.push(w + `la fenêtre de combat change de hauteur (${r.h.join(' puis ')})`);
    if (!r.crown || r.start) bad.push(w + 'le boss n\'arrive pas avec sa couronne');
    if (r.five || !/bare/.test(r.half) || /dizzy/.test(r.nine) || !/dizzy/.test(r.end)) bad.push(w + `réactions : ${JSON.stringify([r.five, r.half, r.nine, r.end])}`);
    if (!r.in) bad.push(w + 'le nom ou les cases sortent de la scène');
    if (!r.last) bad.push(w + 'pas d\'ombre couronnée au bout de la liste des monstres');
  }
}
await b.close();
if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); }
console.log(`Gros boss : toute l'année revue, rien de nouveau, 12 sur 15 ; ${drawn.length} dessiné(s), couronne perdue à la moitié, même hauteur de combat.`);
