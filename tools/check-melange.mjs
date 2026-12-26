// JEU-141 (Glums, 26/12, « lisser les questions afin de ne pas avoir ce mur »): what a Test asks. The first six fights: 3
// questions on what the monster brings, none of her old mistakes; then 4 and at most 2 missed before. The rest comes from the
// monsters already beaten. Every subject, every monster of the CP but the first two (too little is known then) and the boss.
//   node tools/check-melange.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), real = resolve(root, '../devoirs-data/content.json'), bad = [];
// without the private content (on GitHub), a small one: 8 questions a level; geography is then left out
const sub = { themes: [{ id: 'a', title: 'Thème', icon: '✏️' }], questions: Array.from({ length: 24 * 8 }, (_, i) => ({ id: 'q' + i, th: 'a', lvl: i % 24, q: 'Question ' + i, ch: [['un', ''], ['deux', ''], ['trois', ''], ['quatre', '']], a: 0, why: '' })) };
const C = existsSync(real) ? JSON.parse(readFileSync(real, 'utf8')) : { sections: ['maths', 'science', 'orthographe', 'lecture'], dictee: { langs: ['fr-FR'] },
  maths: { exercises: ['count', 'next', 'add', 'sub', 'comp', 'double', 'pair', 'suite', 'compare'].map(t => ({ id: t, type: t, title: t })) }, science: sub, orthographe: sub, geo: { levels: [] } };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage(); p.on('pageerror', e => bad.push('erreur ' + e.message));
await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, { 'devoirs-content': C, 'devoirs.reset': '2026-12-18-zero', 'devoirs.fusion': 1, 'devoirs.ladder': 17,
  'devoirs.ftue': { done: '2026-01-01', place: 1 }, 'devoirs.petbonus': { i: 0, g: 0 }, 'devoirs.name': 'Léo', 'devoirs.grade': 'CP', 'devoirs.langs': ['fr-FR'], 'devoirs.orthopen': 1 });
await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(700);
const out = await p.evaluate(withGeo => {
  const bad = [], MISS = [MMISS, GMISS, NMISS, ...Object.values(QCM).map(x => x.miss)];
  for (const [cat, lang] of [['maths'], ['science'], ['orthographe', 'fr-FR'], ['lecture', 'fr-FR'], ...(withGeo ? [['geo']] : [])]) {
    const B = dipRanges(cat, lang).find(r => r[0] === 'CP')[2], pk = LECT.PACKS['fr-FR'];
    for (const tests of [5, 6]) for (let L = 3; L < B; L++) {
      store.set(TKEY, Array.from({ length: tests }, (_, i) => ({ id: 't' + i, a: cat }))); store.set(lvlKey(cat, lang), L); MISS.forEach(k => store.set(k, []));
      const k = cL(cat, L, lang), nw = newLv(cat, L, lang), last = LECT.lastOf(lang || 'fr-FR'), want = tests < 6 ? [3, 0] : [4, 2];
      const make = () => cat === 'maths' ? buildTest(k, L) : cat === 'geo' ? buildGeoTest(k, L) : cat === 'science' ? buildSciTest(k, cat, undefined, TEST_N, L) : cat === 'orthographe' ? buildOrthTest(k, lang, L) : LECT.testQs(pk, Math.min(L, last), TEST_N, false, L > last);
      const isNew = q => {
        if (q.form === 'num') { const s = numStep(k, lang); return s > numStep(Math.min(...nw) - 1, lang) && q.n > nLad(lang)[s - 1][1]; }
        if (cat === 'maths') { const st = MSTEPS[q.type] || [[0, 10]], j = stepAt(q.type, k); return nw.includes(st[j][0]) && q.spec.m === st[j][1] && (!j || q.spec.lo >= st[j - 1][1]); }
        if (cat === 'geo') { const lv = geoLevels(); return nw.some(l => lv[l] && lv[l].kind === q.spec.k && lv[l].items.includes(q.spec.id) && !lv.slice(0, l).some(x => x.kind === q.spec.k && x.items.includes(q.spec.id))); }
        if (cat === 'lecture') return ['mot-image', 'image-mot', 'ecrire', 'ordre'].includes(q.id) && L <= last && q.t.k === L; // the word or the sentence itself
        return nw.includes(((C[cat].questions.find(x => x.id === q.id)) || {}).lvl); };
      const first = make();
      // she missed ten of them, days ago
      if (cat !== 'lecture') { first.slice(0, 10).forEach((q, i) => q.form === 'num' ? missAdd(NMISS, q.missId, q.missItem) : missAdd(cat === 'maths' ? MMISS : cat === 'geo' ? GMISS : QCM[cat].miss, cat === 'maths' ? 'm' + i : q.k, { spec: q.spec })); MISS.forEach(k => store.set(k, store.get(k, []).map(x => ({ ...x, due: '2020-01-01' })))); }
      for (let r = 0; r < 4; r++) { const qs = make(), old = q => q.recycled || (q.form === 'num' && store.get(NMISS, []).some(x => x.id === q.missId)), again = qs.filter(q => q.recycled).length, n = qs.filter(q => !old(q) && isNew(q)).length;
        // geography: a monster can bring fewer places than asked, and the first ones have few to draw from
        const over = cat === 'geo' && L < 5 ? 3 : 0;
        if (qs.length !== TEST_N) bad.push(`${cat} niveau ${L + 1} : ${qs.length} questions`);
        if (n > want[0] + over) bad.push(`${cat} niveau ${L + 1}, combat ${tests + 1} : ${n} questions nouvelles au lieu de ${want[0]}`);
        if (again > want[1]) bad.push(`${cat} niveau ${L + 1}, combat ${tests + 1} : ${again} questions ratées au lieu de ${want[1]} au plus`); }
    }
  }
  return bad;
}, C.geo.levels.length > 0);
bad.push(...out); await b.close();
if (bad.length) { console.error('Mélange des questions :\n  ' + [...new Set(bad)].slice(0, 25).join('\n  ')); process.exit(1); }
console.log('Mélange des questions : 3 nouvelles dans les six premiers combats, puis 4 et 2 ratées au plus, le reste déjà battu.');
