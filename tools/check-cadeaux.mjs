// JEU-148, JEU-139 (Glums, 26/12): the monster n° N gives the row N of « Déblocages niveau par niveau », wherever the child
// started. JEU-206 (1/01/2027): a first fight is against its own monster: it only places her, with no row and nobody beaten. A
// present that needs another one gives that one first. A monster beaten again gives nothing. No early mini-game. Migration 17
// takes nothing back and changes nothing for a child without a first fight. Only the monsters really beaten are counted.
//   node tools/check-cadeaux.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const url = pathToFileURL(resolve(root, 'index.html')).href;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const Q = Array.from({ length: 24 * 8 }, (_, i) => ({ id: 'q' + i, th: 'a', lvl: i % 24, q: 'Question ' + i, ch: [['un', ''], ['deux', ''], ['trois', ''], ['quatre', '']], a: 0, why: '' }));
const sub = { themes: [{ id: 'a', title: 'Thème', icon: '✏️' }], questions: Q };
const CONTENT = { sections: ['maths', 'science', 'orthographe', 'lecture'], dictee: { langs: ['fr-FR'] }, maths: { exercises: [{ id: 'addition', type: 'addition', title: 'Additions' }] }, science: sub, orthographe: sub, geo: { levels: [] } };
async function child(extra) { // a CP child of the first launch, French only
  const p = await b.newPage({ viewport: { width: 820, height: 1180 } });
  p.on('pageerror', e => bad.push('erreur ' + e.message));
  await p.addInitScript(s => { if (localStorage.getItem('devoirs-content')) return; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); },
    { 'devoirs-content': CONTENT, 'devoirs.reset': '2026-12-18-zero', 'devoirs.fusion': 1, 'devoirs.ladder': 17, 'devoirs.ftue': { done: '2026-01-01', place: 1 }, 'devoirs.petbonus': { i: 0, g: 0 }, 'devoirs.name': 'Léo', 'devoirs.grade': 'CP', 'devoirs.langs': ['fr-FR'], 'devoirs.orthopen': 1, ...extra });
  await p.goto(url); await p.waitForTimeout(600);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked');
    window.shown = []; const g = gearReveal; window.gearReveal = gearReveal = (c, v, R0) => { if (!R0) { const L = rowLadder(c, v); window.shown.push(c + ' ' + v + ' ' + L[v - 1]); seenOpened(c, v); } }; }).catch(e => bad.push(e.message));
  return p;
}
const is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${what} : ${JSON.stringify(got)} au lieu de ${JSON.stringify(want)}`); };
const table = (p, c) => p.evaluate(c => ladderBase(c), c);
// what a subject has given, in the order of the ladder's names; what has just been shown
const have = (p, c) => p.evaluate(c => { const g = gearState(c); return [...g.acc.map(i => 'A' + i), ...g.shoes.map(i => 'C' + i), ...g.robes.map(i => 'R' + i), ...g.pets.map(i => 'F' + i), ...g.grown.map(i => 'G' + i), ...g.themes.map(i => 'T' + i), ...g.stickers.map(i => 'S' + i), ...g.decors.map(i => 'D' + i), ...g.minis.map(i => 'M' + i), ...g.fx.map(i => 'E' + i)].sort(); }, c);
const said = p => p.evaluate(async () => { await new Promise(r => setTimeout(r, 350)); const s = window.shown; window.shown = []; return s; });
const win = (p, c, l) => p.evaluate(([c, l]) => { const L = level(c, l); battle = { cat: c, lang: l, L, dead: true, hits: [], run: { p: 0 } }; battleEnd(13, 15, () => {}, '#' + c, '', l); }, [c, l]).then(() => said(p));
// a first fight that places her at level L (the monster n° L + 1 is next), against the monster n° M + 1 (the one before, if not said)
const place = (p, c, L, redo, l, M = Math.max(0, L - 1)) => p.evaluate(([c, L, redo, l, M]) => { const was = trialPlace; trialPlace = () => L; const top = placeTop; placeTop = () => 99; battle = { cat: c, lang: l, L: M, trial: { cat: c, lang: l, redo, levels: [M], log: [1], qs: [] } }; battleEnd(8, 10, () => {}, '#' + c, '', l); trialPlace = was; placeTop = top; }, [c, L, !!redo, l, M]).then(() => said(p));
const home = p => p.evaluate(() => { document.querySelectorAll('.reveal').forEach(x => x.remove()); battle = null; for (let i = 0; i < 9; i++) pendingReveals(); }).then(() => said(p));

// a beginner: nothing for the first fight, then row after row
let p = await child(), T = await table(p, 'science');
is('débutant, combat de départ', await place(p, 'science', 0), []); is('débutant, pas encore de cadeau', await have(p, 'science'), []);
for (let r = 1; r <= 7; r++) is(`débutant, monstre ${r}`, await win(p, 'science'), [`science ${r} ${T[r - 1]}`]);
is('débutant, sept cadeaux', await have(p, 'science'), T.slice(0, 7).sort()); is('rien de plus sur l\'accueil', await home(p), []);
is('un seul mini-jeu, à la ligne 6', T.indexOf('M0'), 5); await p.close();

// placed at the 7th monster: nothing at once, then the row 7; the skipped rows are not hers
p = await child(); T = await table(p, 'maths');
is('placé au 7e, combat de départ', await place(p, 'maths', 6), []); is('placé au 7e, premier combat', await win(p, 'maths'), ['maths 7 ' + T[6]]);
is('placé au 7e, un cadeau', await have(p, 'maths'), [T[6]]);
// JEU-139: the album, the bestiary and the end of the class count the monster beaten, not the skipped ones
is('monstres battus selon l\'écran', await p.evaluate(() => { bestiaryScreen('maths'); const n = document.querySelectorAll('.ms.got').length; classEnd('maths'); return [myStickers().filter(k => /^m:maths/.test(k)).length, n, beaten('maths'), +(/\d+/.exec(document.querySelector('.classend h2').textContent) || [1])[0]]; }), [1, 1, 1, 1]);
is('numéro du prochain combat', await p.evaluate(() => { testIntro('maths', '', level('maths'), () => {}, '', () => {}); return /\d+/.exec(document.querySelector('#view h2').textContent)[0]; }), '8');
// her first fight done again, lower: nothing taken back, nothing given
const before = await have(p, 'maths'); await place(p, 'maths', 3, true); is('refait plus bas, sur l\'accueil', await home(p), []);
is('refait plus bas, rien de repris', await have(p, 'maths'), before); is('refait plus bas, monstre 4', [...await win(p, 'maths'), ...await home(p)], ['maths 4 ' + T[3]]);
await win(p, 'maths'); await win(p, 'maths'); is('monstre 7 déjà battu, rien d\'annoncé', await p.evaluate(() => nextGift('maths')), ''); is('monstre 7 déjà battu : rien', [...await win(p, 'maths'), ...await home(p)], []); await p.close();

// JEU-206 (Glums, 1/01/2027): placed at the 15th monster by a fight that began at the level of the 8th: neither the 8th nor the
// 14th is beaten, and the monster of that fight is never in the bestiary. A profile placed before keeps what it had.
p = await child(); T = await table(p, 'maths'); is('placé au 15e par un combat parti du 8e', await place(p, 'maths', 14, false, undefined, 7), []);
is('aucun monstre battu par le combat de départ', await p.evaluate(() => { bestiaryScreen('maths'); return [document.querySelectorAll('.ms.got').length, gotLevels('maths'), level('maths'), store.get('devoirs.place.maths').m]; }), [0, [], 14, -1]);
is('puis le 15e', await win(p, 'maths'), ['maths 15 ' + T[14]]); is('un monstre battu', await p.evaluate(() => gotLevels('maths')), [14]);
await place(p, 'maths', 9, true, undefined, 6); is('refait : rien de plus', await home(p), []); is('refait : rien de repris', await p.evaluate(() => [gotLevels('maths'), level('maths')]), [[14], 9]); await p.close();
p = await child({ 'devoirs.lvl.maths': 6, 'devoirs.place.maths': { L: 5, d: '2026-12-30' } }); is('placé avant le 1er janvier : rien de repris', await p.evaluate(() => gotLevels('maths')), [4, 5]); await p.close();
// two languages of Orthographe: a start near the end of the class opens the bonus of both, no present then: it comes with the next victory
p = await child({ 'devoirs.langs': ['fr-FR', 'en-GB'], 'devoirs.lvl.orthographe.fr-FR': 12, 'devoirs.place.orthographe.fr-FR': { L: 0, d: '2026-12-30' } });
is('bonus des langues : pas au combat de départ', await p.evaluate(() => { lgCap = (c, l) => c === 'orthographe' && l === 'en-GB' ? (level(c, l) ? 3 : 24) : 99; return lgBonusLevel(); }), 0);
is('bonus des langues : aucun cadeau au combat de départ', [await place(p, 'orthographe', 20, false, 'en-GB'), await p.evaluate(() => [lgBonusN(), lgBonusLevel() > 0])], [[], [0, true]]);
await win(p, 'orthographe', 'fr-FR'); is('bonus des langues : à la victoire suivante', await p.evaluate(() => [lgBonusN(), store.get('devoirs.bonuswas', null)]), [1, null]); await p.close();
p = await child(); is('le monstre du combat de départ', await p.evaluate(async () => { const wait = t => new Promise(r => setTimeout(r, t)); location.hash = '#science'; await wait(300); document.getElementById('tgo').click(); await wait(300); return [document.querySelector('.arena .fname').textContent, /essai\.webp/.test(document.querySelector('#mon image').getAttribute('href')), SUBJECTS.some(c => Array.from({ length: 60 }, (_, L) => monsterName(L, c)).includes(tt('Paillou')))]; }), ['Paillou', true, false]); await p.close();
// JEU-217 (Glums, 2/01/2027): a starting fight has a bar of questions, no heart: it moves on at every answer, right or wrong, and its
// monster falls only once it is full: on the last answer if it is right, else on one last blow; also when the fight stops early
const barre = (last, upTo) => p.evaluate(async ([last, upTo]) => { const wait = t => new Promise(r => setTimeout(r, t)), w = () => { const e = document.querySelector('.arena .tqb'); return e ? [e.textContent, parseFloat(e.firstChild.style.width), document.getElementById('mon').classList.contains('ko')] : null; };
  location.hash = '#science'; await wait(300); document.getElementById('tgo').click(); await wait(300); const n = battle.trial.qs.length, out = [document.querySelectorAll('.hpbx').length, document.querySelector('.tqb').getBoundingClientRect().height > 15, getComputedStyle(document.querySelector('#view .dots')).display, w()[0] === `Question 1 sur ${n}`, w()[1]];
  battleHit(); await wait(1100); out.push(Math.round(w()[1] * n / 100)); battleMiss(); out.push(Math.round(w()[1] * n / 100)); trialAt(2); out.push(w()[0] === `Question 3 sur ${n}`);
  for (let k = 2; k < (upTo || n) - 1; k++) battleMiss(); out.push(w()[1] < 100); last ? battleHit() : battleMiss(); await wait(1500); out.push(w()[1] === 100, w()[2]);
  if (!w()[2]) { battleEnd(1, n, () => {}, '#science', ''); await wait(1300); out.push(w()[1], w()[2]); } else battleEnd(2, n, () => {}, '#science', ''); await wait(1900); return [...out, !document.getElementById('arena')]; }, [last, upTo]);
for (const [nom, last, upTo, fin] of [['dernière réponse juste', true, 0, [true, true, true]], ['dernière réponse fausse', false, 0, [true, false, 100, true, true]], ['combat arrêté avant la fin', false, 6, [false, false, 100, true, true]]]) {
  p = await child(); is('barre du combat de départ, ' + nom, await barre(last, upTo), [0, true, 'none', true, 0, 1, 2, true, true, ...fin]); await p.close(); }

// JEU-86: the skipped monsters can be fought from the bestiary, each one gives its own row, once; her level does not move
const back = (p, h) => p.evaluate(async h => { battle = null; location.hash = '#'; await new Promise(r => setTimeout(r, 60)); location.hash = h; await new Promise(r => setTimeout(r, 120)); return { h: location.hash, t: +(/\d+/.exec((document.querySelector('#view .intro h2') || {}).textContent) || [0])[0], b: !!document.getElementById('fight'), g: !!document.querySelector('.nextgift') }; }, h);
const end = (p, c, won, l) => p.evaluate(([c, won, l]) => { battle = { cat: c, lang: l, L: fightAt(c, l), dead: won, wrong: ['addition'], hits: [], run: { p: 0 } }; battleEnd(won ? 13 : 3, 15, () => {}, '#' + c, '', l); }, [c, won, l]).then(() => said(p));
p = await child(); T = await table(p, 'maths'); await place(p, 'maths', 4);
is('sautés : quatre ombres à toucher', await p.evaluate(() => { bestiaryScreen('maths'); return [...document.querySelectorAll('button.ms.skip')].map(x => x.dataset.go); }), ['#saute/maths/0', '#saute/maths/1', '#saute/maths/2', '#saute/maths/3']);
is('sauté n° 2 : la page du combat', await back(p, '#saute/maths/1'), { h: '#saute/maths/1', t: 2, b: true, g: true });
is('sauté perdu : ni sieste, ni départ plus bas', [await end(p, 'maths', false), await p.evaluate(() => [level('maths'), cdOf('maths'), store.get('devoirs.place.maths').L, !!document.getElementById('again')])], [[], [4, null, 4, true]]);
await back(p, '#saute/maths/1'); is('sauté n° 2 : le cadeau de sa ligne', await end(p, 'maths', true), ['maths 2 ' + T[1]]);
is('sauté battu : son niveau ne bouge pas', await p.evaluate(() => [level('maths'), rowsWon('maths')]), [4, [2]]);
is('sauté battu : plus de combat', (await back(p, '#saute/maths/1')).h, '#bestiaire/maths'); is('monstre jamais sauté : pas de combat', (await back(p, '#saute/maths/9')).h, '#bestiaire/maths');
is('les suivants proposés', await p.evaluate(() => [backThen('maths', undefined, 1), backThen('maths', undefined, 2)].map(x => x.go)), ['#saute/maths/2', '#saute/maths/3']);
for (const [L, r] of [[2, 3], [0, 1], [3, 4]]) { await back(p, '#saute/maths/' + L); is('sauté n° ' + r, await end(p, 'maths', true), [`maths ${r} ${T[r - 1]}`]); }
is('tous repris : les quatre lignes', [await have(p, 'maths'), await home(p), await p.evaluate(() => backThen('maths', undefined, 0))], [T.slice(0, 4).sort(), [], { L: 4, go: '#maths/test' }]);
is('puis son monstre', [await back(p, '#maths/test'), await win(p, 'maths')], [{ h: '#maths/test', t: 5, b: true, g: true }, ['maths 5 ' + T[4]]]);
// its unfinished fight is kept apart from the one of her level, and a nap of her monster does not close it
await place(p, 'maths', 8, true); is('deux combats en cours, chacun le sien', await p.evaluate(async () => { const run = L => ({ v: 1, cat: 'maths', lang: '', L, t: Date.now(), qs: [{}], i: 0, res: '' }); runSave(run(8)); store.set(cdKey('maths'), null);
  backFight = { cat: 'maths', lang: '', L: 5 }; const none = runGet('maths'); runSave(run(5)); const five = runGet('maths').L; store.set(cdKey('maths'), { L: 8, ex: [{ id: 'addition', ok: false }] }); const still = !!runGet('maths'); backFight = null; store.set(cdKey('maths'), null); return [none, five, still, runGet('maths').L]; }), [null, 5, true, 8]);
await p.close();
p = await child(); await place(p, 'orthographe', 3, false, 'fr-FR'); T = await table(p, 'orthographe'); is('orthographe : page du combat sauté', (await back(p, '#saute/orthographe/0/fr-FR')).t, 1); is('orthographe : ligne 1', await end(p, 'orthographe', true, 'fr-FR'), ['orthographe 1 ' + T[0]]); await p.close();

// JEU-162: a monster already beaten, fought again from the bestiary or from the row of its subject: nothing given, nothing lost
p = await child({ 'devoirs.lvl.maths': 24, 'devoirs.seen.maths': 24, 'devoirs.lvl.lecture.fr-FR': 9, 'devoirs.seen.lecture': 9, 'devoirs.diplomas': { 'maths||CP': '2026-12-20' } });
const all = () => p.evaluate(() => JSON.stringify([rowsWon('maths'), rowsWon('lecture'), level('maths'), level('lecture', 'fr-FR'), cdOf('maths'), store.get('devoirs.tests', []).length, dipDue(), store.get('devoirs.diplomas'), ladderOf('maths').length, store.get('devoirs.place.maths', null)]));
const still = await all();
for (const [from, row] of [['#bestiaire/maths', '.mgrid'], ['#maths', '.mstrip']]) {
  is('rejoué depuis ' + from, await p.evaluate(async ([from, row]) => { const wait = t => new Promise(r => setTimeout(r, t)); document.querySelectorAll('.reveal,#ftip').forEach(x => x.remove()); location.hash = '#'; await wait(80); location.hash = from; await wait(200);
    document.querySelector(row + ' .ms.got[data-l="4"]').click(); await wait(60); document.querySelector('.lnfight').click(); await wait(150); return [location.hash, !!document.getElementById('fight'), !!document.querySelector('.nextgift')]; }, [from, row]), ['#revanche/maths/4', true, false]);
  is('rejoué, gagné : aucun cadeau', await end(p, 'maths', true), []); await p.evaluate(() => document.getElementById('done').click()); await p.waitForTimeout(150); is('rejoué : retour', await p.evaluate(() => location.hash), from);
}
await back(p, '#revanche/maths/4'); is('rejoué, perdu', [await end(p, 'maths', false), await p.evaluate(() => !!document.getElementById('again'))], [[], true]);
await back(p, '#revanche/maths/23'); is('boss rejoué : pas de diplôme promis', await p.evaluate(() => [!!document.querySelector('.intro.bossin'), /diplôme/.test(document.getElementById('view').textContent)]), [true, false]); is('boss rejoué', await end(p, 'maths', true), []);
is('lecture rejouée : pas de cadeau annoncé', await p.evaluate(() => { backFight = { cat: 'lecture', lang: 'fr-FR', L: 2, re: 1 }; return [rowNext('lecture', 'fr-FR'), nextGift('lecture', 'fr-FR')]; }), [0, '']); is('lecture rejouée', await end(p, 'lecture', true, 'fr-FR'), []);
is('rejoué : le défi du jour ne se coche pas', await p.evaluate(() => { let n = 0; const m = missionMark; missionMark = () => { n++; }; backFight = { cat: 'maths', lang: undefined, L: 4, re: 1 }; sessionDone('maths', true, 15, 13, 60); const a = n; backFight = null; sessionDone('maths', true, 15, 13, 60); missionMark = m; return [a, n]; }), [0, 1]);
is('rejoué : rien ne change', [await all(), await home(p)], [still, []]); is('monstre pas encore battu : pas de combat', (await back(p, '#revanche/science/3')).h, '#bestiaire/science'); await p.close();

// placed further: the game before its next levels, the familiar before it grows
p = await child(); T = await table(p, 'science');
is('ligne 13 sans le mini-jeu', [T[12], await place(p, 'science', 12), await win(p, 'science')], ['M1', [], ['science 13 M0']]); is('la suite passe à la ligne 6', await p.evaluate(() => rewardOf('science', 6).k + rewardOf('science', 6).j), 'M1');
is('ligne 14', await win(p, 'science'), ['science 14 F0']); await p.close();
p = await child(); is('ligne 21 sans le familier', [T[20], await place(p, 'science', 20), await win(p, 'science')], ['G0', [], ['science 21 F0']]); is('il grandit à la ligne 14', await p.evaluate(() => ladderOf('science')[13]), 'G0'); await p.close();

// migration 17. Without a first fight (Chloé): nothing moves
const was = (c, n) => p.evaluate(([c, n]) => ladderBase(c).slice(0, n).sort(), [c, n]);
p = await child({ 'devoirs.ladder': 16, 'devoirs.lvl.maths': 9, 'devoirs.seen.maths': 9, 'devoirs.lvl.orthographe.fr-FR': 4, 'devoirs.seen.orthographe': 4 }); T = await table(p, 'maths');
is('migration, sans combat de départ', [await have(p, 'maths'), await p.evaluate(() => [store.get('devoirs.got.maths', null), store.get('devoirs.plus.maths', null), store.get('devoirs.ladder')])], [T.slice(0, 9).sort(), [null, null, 19]]); is('et rien à revoir', await home(p), []); await p.close();
// a beginner was one row ahead: he keeps it, every victory still brings something
p = await child({ 'devoirs.ladder': 16, 'devoirs.place.science': { L: 0, d: '2026-12-20' }, 'devoirs.lvl.science': 3, 'devoirs.seen.science': 4 }); T = await table(p, 'science');
is('migration, débutant', await have(p, 'science'), await was('science', 4)); is('rien de nouveau à ouvrir', await home(p), []); is('puis le cadeau suivant', await win(p, 'science'), ['science 4 ' + T[4]]); await p.close();
// placed at the 7th, 2 victories since: his three presents stay, the next monster gives its own row, the skipped ones the rest
p = await child({ 'devoirs.ladder': 16, 'devoirs.place.maths': { L: 6, d: '2026-12-20' }, 'devoirs.lvl.maths': 8, 'devoirs.seen.maths': 3 }); T = await table(p, 'maths');
is('migration, placé plus loin', await have(p, 'maths'), await was('maths', 3)); is('rien de nouveau à ouvrir', await home(p), []); is('monstre 9', await win(p, 'maths'), ['maths 9 ' + T[8]]);
is('chaque cadeau une seule fois', await p.evaluate(() => { const L = ladderOf('maths'); return [L.length, new Set(L).size]; }), [T.length + 4, T.length + 4]);
is('les lignes sautées', await p.evaluate(() => ladderOf('maths').slice(0, 5)), [T[5], T[6], T[7], T[3], T[4]]); await p.close();
// JEU-140: the presents of the next class stay in sight, « Niveau CE1 » on their padlock; the totals count the CP only
p = await child({ 'devoirs.lvl.science': 14, 'devoirs.seen.science': 14, 'devoirs.diplomas': { 'science||CP': '2026-12-20' } });
is('cadenas des classes suivantes', await p.evaluate(() => [gearWhen('science', 14), gearWhen('science', 15), gearWhen('science', 32), gearWhen('maths', 24), gearWhen('maths', 25)]), ['monstre 14', 'Niveau CE1', 'Niveau CE2', 'monstre 24', 'Niveau CE1']);
is('familiers comptés, familiers montrés', await p.evaluate(() => { petsScreen(); return [+/sur (\d+)/.exec(document.querySelector('.pageline').textContent)[1], document.querySelectorAll('.picks .pick').length - 1, [...document.querySelectorAll('.pick small')].filter(x => /Niveau CE/.test(x.textContent)).length]; }), [6, 6, 0]); // JEU-180: CE1 closed, its familiars are not shown (JEU-140: 13 shown, 7 « Niveau CE »)
is('JEU-180 : thèmes, garde-robe et bestiaire sans la classe fermée', await p.evaluate(async () => { const ce = () => [...document.querySelectorAll('.pick small')].filter(x => /Niveau CE/.test(x.textContent)).length;
  themesScreen(); const t = ce(); location.hash = '#garderobe'; await new Promise(r => setTimeout(r, 300)); const w = ce(); bestiaryScreen('science'); const m = document.querySelectorAll('.mgrid > *').length;
  return [t, w, m === stopTop('science') + 1]; }), [0, 0, true]);
is('plus de combat ouvert après le CP', await p.evaluate(() => rowsNext('science')), []); is('diplôme du CE1 sous cadenas', await p.evaluate(() => { diplomasScreen(); const d = [...document.querySelectorAll('.dipn')].pop(); return [d.className, d.querySelector('small').textContent, !!d.dataset.go]; }), ['dipn soon', 'Niveau CE1', false]); await p.close();
// JEU-147: the tip of the home page hides no subject
for (const [w, h] of [[820, 1180], [1180, 820], [390, 844]]) { p = await child({ 'devoirs.lvl.maths': 1, 'devoirs.seen.maths': 1 }); await p.setViewportSize({ width: w, height: h });
  is(`bulle de l'accueil en ${w} × ${h}`, await p.evaluate(async () => { document.querySelectorAll('.reveal,#ftip').forEach(x => x.remove()); guideTip(tipSay('acts'), '.hpage .tiles.acts', 'cheer'); await new Promise(r => setTimeout(r, 700)); const a = document.getElementById('ftip').getBoundingClientRect();
    return [...document.querySelectorAll('.hpage .tiles.acts .tile')].filter(t => { const r = t.getBoundingClientRect(); return r.width && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top; }).length; }), 0); await p.close(); }
// JEU-208: a bonus under a padlock says the monsters to beat in each language, and that many bring it (here 2 bonuses of the old dictation first)
p = await child({ 'devoirs.langs': ['fr-FR', 'en-GB'], 'devoirs.bonus': 2 });
const says = () => p.evaluate(async () => { location.hash = '#'; await new Promise(r => setTimeout(r, 60)); location.hash = '#garderobe'; await new Promise(r => setTimeout(r, 300)); document.querySelectorAll('.reveal').forEach(x => x.remove());
  return [/bonus \d/.test(document.querySelector('.wrdlist').textContent), document.querySelectorAll('.wrdlist .bhow').length > 4, pl(lgBonusNeed(4), '', lgBonusNeed(4) + ' monstres')]; });
is('bonus : la condition est écrite, 2 monstres par langue pour le 4e', await says(), [false, true, '2 monstres']);
for (const n of [1, 2]) { await win(p, 'orthographe', 'fr-FR'); is(`bonus : ${n} en français ne suffit pas`, await p.evaluate(() => lgBonusN()), n + 1); await win(p, 'orthographe', 'en-GB'); is(`bonus : ${n} dans les deux langues`, await p.evaluate(() => lgBonusN()), n + 2); }
await p.close();
// JEU-209 (Glums, 2/01/2027): Lecture too gives the row N once, whatever the language; the level beaten in every language is a bonus
p = await child({ 'devoirs.langs': ['fr-FR', 'en-GB'] }); T = await table(p, 'lecture');
is('lecture : deux monstres en français', [...await win(p, 'lecture', 'fr-FR'), ...await win(p, 'lecture', 'fr-FR')], ['lecture 1 ' + T[0], 'lecture 2 ' + T[1]]);
is('lecture : le monstre 1 en anglais, un bonus et rien d\'autre', [await win(p, 'lecture', 'en-GB'), await p.evaluate(() => [rowsWon('lecture'), lgBonusN()])], [[await p.evaluate(() => 'dictee 1 ' + ladderOf('dictee')[0])], [[1, 2], 1]]);
is('lecture : rien d\'annoncé pour une ligne déjà gagnée', await p.evaluate(() => nextGift('lecture', 'en-GB')), '');
// JEU-220: that fight says, before and after, where its present was won; a fight that gives a present, or the only language, never does
is('lecture : le combat sans cadeau dit où il a été gagné', await p.evaluate(() => { const t = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); }; return [t(giftHad('lecture', 'en-GB', 1)), giftHad('lecture', 'en-GB', 2), giftHad('maths', '', 0)]; }), ['Cadeau de ce monstre : déjà gagné 🇫🇷 ✓', '', '']);
await win(p, 'lecture', 'en-GB'); is('lecture : un monstre de plus en anglais seulement', [await win(p, 'lecture', 'en-GB'), await p.evaluate(() => lgBonusN())], [['lecture 3 ' + T[2]], 2]); await p.close();
p = await child({ 'devoirs.langs': ['fr-FR', 'en-GB'], 'devoirs.lvl.lecture.fr-FR': 20, 'devoirs.lvl.lecture.en-GB': 20, 'devoirs.seen.lecture': 20 });
is('lecture : la fin du programme français seule n\'est pas un bonus', [await win(p, 'lecture', 'fr-FR').then(x => x.length), await p.evaluate(() => lgBonusN())], [1, 0]); await p.close();
// its migration: 10 + 4 monsters had given 14 presents, all kept; the next monster gives the 15th
p = await child({ 'devoirs.ladder': 17, 'devoirs.langs': ['fr-FR', 'en-GB'], 'devoirs.lvl.lecture.fr-FR': 10, 'devoirs.lvl.lecture.en-GB': 4, 'devoirs.seen.lecture': 14 }); T = await table(p, 'lecture');
is('lecture, migration : rien de repris, rien de plus', [await have(p, 'lecture'), await home(p), await p.evaluate(() => [rowsWon('lecture').length, lgBonusN(), store.get('devoirs.ladder')])], [T.slice(0, 14).sort(), [], [10, 0, 19]]);
is('lecture, migration : le monstre suivant donne un nouveau cadeau', await win(p, 'lecture', 'fr-FR'), ['lecture 11 ' + T[14]]); await p.close();
p = await child({ 'devoirs.ladder': 17, 'devoirs.lvl.lecture.fr-FR': 12, 'devoirs.seen.lecture': 12 }); is('lecture, migration : une seule langue, rien ne change', await p.evaluate(() => [store.get('devoirs.got.lecture', null), rowsWon('lecture').length]), [null, 12]); await p.close();
// JEU-211: Histoire gets its mini-game on the row 6, where a sticker stood in for it. The sticker already won stays, the game comes on top
p = await child({ 'devoirs.ladder': 18, 'devoirs.lvl.histoire': 7, 'devoirs.seen.histoire': 7 }); T = await table(p, 'histoire');
is('histoire, migration : la ligne 6 donne le jeu', [T[5], T.includes('S2')], ['M0', false]);
is('histoire, migration : le sticker reste, le jeu s\'ajoute', [await have(p, 'histoire'), await home(p), await p.evaluate(() => store.get('devoirs.ladder'))], [[...T.slice(0, 7), 'S2'].sort(), ['histoire 6 M0'], 19]); await p.close();
p = await child({ 'devoirs.ladder': 18, 'devoirs.lvl.histoire': 4, 'devoirs.seen.histoire': 4 }); is('histoire, migration : avant la ligne 6, rien ne change', [await have(p, 'histoire'), await home(p), await p.evaluate(() => store.get('devoirs.plus.histoire', null))], [T.slice(0, 4).sort(), [], null]); await p.close();
p = await child({ 'devoirs.ladder': 18, 'devoirs.got.histoire': ['A3', 'S0', 'S2'], 'devoirs.lvl.histoire': 7, 'devoirs.seen.histoire': 7 });
is('histoire, migration : ligne déjà changée', await p.evaluate(() => { const g = gearState('histoire'); return [g.stickers.includes(2), g.minis]; }), [true, [0]]); await p.close();
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Cadeaux : le monstre n° N donne la ligne N ; combat de départ, cadeau qui en demande un autre, monstre rejoué, monstre sauté repris (JEU-86), monstre rejoué pour le plaisir (JEU-162), combat refait et migration compris.');
