// CON-157 (Glums, 26/12): in CP, Orthographe opens with the 7th monster of Lecture, after its present. Until then: a padlock
// on its tile, its page and its addresses show the monsters to beat, no challenge and no advice sends there. Never closed for
// a child who has already played it, without Lecture, or when a parent opened it. Shut before the scene, it comes back on home.
//   node tools/check-orthographe.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const url = pathToFileURL(resolve(root, 'index.html')).href;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const Q = Array.from({ length: 12 }, (_, i) => ({ id: 'q' + i, th: 'a', lvl: 0, q: 'Question ' + i, ch: [['un', ''], ['deux', ''], ['trois', ''], ['quatre', '']], a: 0, why: '' }));
const sub = { themes: [{ id: 'a', title: 'Thème', icon: '✏️' }], questions: Q };
const CONTENT = { sections: ['orthographe', 'lecture', 'maths', 'science'], dictee: { langs: ['fr-FR'] }, maths: { exercises: [{ id: 'addition', type: 'addition', title: 'Additions' }] }, science: sub, orthographe: sub, geo: { levels: [] } };
async function child(extra) { // a CP child, French only
  const p = await b.newPage({ viewport: { width: 820, height: 1180 } });
  p.on('pageerror', e => bad.push('erreur ' + e.message));
  await p.addInitScript(s => { if (localStorage.getItem('devoirs-content')) return; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); },
    { 'devoirs-content': CONTENT, 'devoirs.reset': '2026-12-18-zero', 'devoirs.fusion': 1, 'devoirs.ladder': 16, 'devoirs.ftue': { done: '2026-01-01' }, 'devoirs.petbonus': 1, 'devoirs.name': 'Léo', 'devoirs.grade': 'CP', 'devoirs.langs': ['fr-FR'], ...extra });
  await p.goto(url); await p.waitForTimeout(700);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); });
  return p;
}
const is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${what} : ${JSON.stringify(got)} au lieu de ${JSON.stringify(want)}`); };
const locked = p => p.evaluate(() => orthLocked());
const LV = 'devoirs.lvl.lecture.fr-FR';

// a beginner: closed everywhere
let p = await child({ [LV]: 3 });
is('débutant, fermée', await locked(p), true);
is('cadenas sur sa tuile', await p.evaluate(() => { const t = document.querySelector('.tiles.acts [data-go="#orthographe"]'); return !!t && t.classList.contains('shut') && !!t.querySelector('.lk'); }), true);
is('défi ou conseil vers une matière fermée', await p.evaluate(() => [...misCands().map(x => x.c), ...pickAdvised()].includes('orthographe')), false);
for (const h of ['#orthographe', '#orthographe/test/fr-FR', '#orthographe/exercice', '#dictee']) {
  await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(350);
  is(`${h}, monstres battus et à battre`, await p.evaluate(() => [document.querySelectorAll('.olrow .won').length, document.querySelectorAll('.olrow>span').length]), [3, 7]);
}
// a parent opens it, then leaves it to Lecture again
await p.evaluate(() => subjectsScreen()); await p.click('#orthnow'); is('ouverte par un parent', await locked(p), false);
await p.click('#orthnow'); is('rendue à la Lecture', await locked(p), true); await p.close();

// the 6th monster opens nothing; the 7th gives its present, then the subject
const win = (p, L) => p.evaluate(L => { store.set('devoirs.lvl.lecture.fr-FR', L); store.set('devoirs.seen.lecture', L); location.hash = '#lecture/test'; battle = { cat: 'lecture', lang: 'fr-FR', L, dead: true, hits: [], run: { p: 0 } }; battleEnd(13, 15, () => {}, '#lecture', '', 'fr-FR'); }, L);
p = await child({ [LV]: 5 }); await win(p, 5); is('après le 6e monstre', await locked(p), true); await p.close();
p = await child({ [LV]: 6 }); await win(p, 6); await p.waitForTimeout(600);
is('le cadeau du monstre vient avant', await p.evaluate(() => [!!document.getElementById('reveal'), !!document.getElementById('orthshow')]), [true, false]);
await p.evaluate(() => { document.getElementById('reveal').remove(); const f = window._afterReveal; window._afterReveal = null; f(); const t = document.getElementById('tlater'); if (t) t.click(); });
await p.waitForSelector('#orthshow', { timeout: 5000 }).catch(() => bad.push('la scène « Nouvelle matière ! » ne vient pas après le cadeau'));
await p.evaluate(() => { const x = document.getElementById('osgo'); if (x) x.click(); }); await p.waitForTimeout(500);
is('« Jouer ! » mène à l\'orthographe ouverte', await p.evaluate(() => [location.hash, orthLocked(), !!document.querySelector('.orthlock')]), ['#orthographe', false, false]);
// an easier level given back later does not close it
await p.evaluate(() => store.set('devoirs.lvl.lecture.fr-FR', 6)); is('niveau redescendu', await locked(p), false); await p.close();

// the app shut before the scene: home shows it once
p = await child({ [LV]: 7, 'devoirs.seen.lecture': 7, 'devoirs.orthopen': 'new' });
await p.waitForSelector('#orthshow', { timeout: 4000 }).catch(() => bad.push('app fermée avant la scène : elle ne revient pas sur l\'accueil'));
await p.evaluate(() => { const x = document.getElementById('oslater'); if (x) x.click(); }); is('vue une seule fois', await p.evaluate(() => orthDue()), false); await p.close();

// never closed for them
for (const [who, extra] of [['a déjà combattu', { 'devoirs.place.orthographe.fr-FR': { L: 0, d: '2026-12-01' } }], ['a déjà un niveau', { 'devoirs.lvl.orthographe.fr-FR': 2 }],
  ['a déjà fait un exercice', { 'devoirs.sessions': [{ d: '2026-12-01', a: 'orthographe', id: 'a', lang: 'fr-FR' }] }], ['Lecture au-delà du 7e', { [LV]: 12 }], ['sans Lecture', { 'devoirs.subjects': ['orthographe', 'maths'] }]]) {
  p = await child(extra); is(who, await locked(p), false); await p.close();
}
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Orthographe : fermée au débutant, ouverte par le 7e monstre de Lecture après son cadeau, ou par un parent ; jamais refermée.');
