// LOC-19 (31/12/2026) : une progression par programme. Un enfant joue en français, passe à l'anglais, y gagne des combats, puis
// revient au français. On vérifie que rien n'est déplacé ni perdu : les clés du premier programme restent identiques, l'anglais
// commence à zéro, les cadeaux, l'album et les diplômes restent, un monstre ne donne son cadeau qu'une fois, et un profil qui ne
// change jamais de langue n'a aucune clé nouvelle. Refait pour un deuxième enfant de la famille.
// Sur une machine chargée, un navigateur neuf perd parfois ce que la page a écrit juste avant de se recharger : la progression de départ
// serait alors posée une seconde fois. Ce n'est pas l'app : chaque scénario recommence alors dans un navigateur neuf (cinq essais).
//   node tools/check-programmes.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const PERDU = new Error('le navigateur ne garde rien');
const root = resolve(new URL('..', import.meta.url).pathname), url = pathToFileURL(resolve(root, 'index.html')).href, tout = [];
// la page se recharge 150 ms après le choix d'une langue
const ready = (p, ui) => p.waitForFunction(u => document.readyState === 'complete' && typeof UIL !== 'undefined' && UIL === u, ui, { timeout: 15000 })
  .catch(async e => { throw await p.evaluate(() => { try { return store.get('devoirs.lang', 'fr'); } catch (x) { return ''; } }).catch(() => ui) === ui ? e : PERDU; });
// un scénario, dans son navigateur ; pose() compte les progressions de départ : une seule, sinon le navigateur a tout perdu
async function joue(nom, scene) {
  for (let k = 0; k < 5; k++) { const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), bad = []; let poses = 0, perdu = false;
    try { const p = await (await b.newContext({ viewport: { width: 820, height: 1180 } })).newPage(); await p.exposeFunction('pose', () => { poses++; }); await scene(p, bad); }
    catch (e) { if (e === PERDU || poses > 1) perdu = true; else bad.push(`${nom} : ${e.message.split('\n')[0]}`); }
    await b.close(); if (!perdu && poses < 2) { tout.push(...bad); return; } }
  tout.push(`${nom} : le navigateur ne garde rien d'une page à l'autre, le contrôle ne prouve rien`);
}
const CONTENT = { sections: ['maths', 'geo', 'science', 'orthographe', 'lecture'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'A' }, { id: 'formes', type: 'formes', max: 10, title: 'F' }] },
  science: { themes: [{ id: 'corps', title: 'Corps', icon: '🫀' }], questions: Array.from({ length: 12 }, (_, i) => ({ id: 'q' + i, th: 'corps', lvl: i % 4, q: 'Question ' + i + ' ?', a: 'oui', w: ['non', 'peut-être', 'jamais'] })) }, geo: {}, dictee: { langs: ['fr-FR', 'en-GB'] } };
const SEED = { 'devoirs.name': 'Mia', 'devoirs.ftue': { done: '2026-12-20', place: 1 }, 'devoirs.langs': ['fr-FR'], 'devoirs.ladder': 17, 'devoirs.fusion': 1, 'devoirs.lvl.maths': 24, 'devoirs.seen.maths': 24, 'devoirs.place.maths': { L: 0, d: '2026-12-01' },
  'devoirs.ex.maths.add': 2, 'devoirs.m.add': { ok: 9, n: 10 }, 'devoirs.mmiss': [], 'devoirs.lvl.geo': 3, 'devoirs.seen.geo': 3, 'devoirs.place.geo': { L: 0, d: '2026-12-01' }, 'devoirs.lvl.science': 2, 'devoirs.seen.science': 2,
  'devoirs.place.science': { L: 0, d: '2026-12-01' }, 'devoirs.lvl.lecture.fr-FR': 4, 'devoirs.seen.lecture': 4, 'devoirs.diplomas': { 'maths||CP': '2026-12-20' } };
const MINE = /^devoirs\.(?:@[^.]+\.)?(?:(?:lvl|ex|place|cd)\.(?:maths|geo|science)|[mgs]\.|[mgs]miss$)/;

const enfant = kid => async (p, bad) => {
  const who = kid ? 'deuxième enfant : ' : '', pre = kid ? 'devoirs.@' + kid + '.' : 'devoirs.';
  p.on('pageerror', e => bad.push(who + 'erreur JavaScript ' + e.message));
  await p.addInitScript(([seed, content, kid, pre]) => { sessionStorage.setItem('mm.pgate', String(Date.now())); if (kid) sessionStorage.setItem('mm.profil', kid);
    if (localStorage.getItem('controle.pose')) return; localStorage.setItem('controle.pose', '1'); pose();
    localStorage.setItem('devoirs-content', JSON.stringify(content)); if (kid) localStorage.setItem('devoirs.famille', JSON.stringify([{ id: kid, at: '2026-12-01' }]));
    for (const k in seed) localStorage.setItem(pre + k.slice(8), JSON.stringify(seed[k])); }, [SEED, CONTENT, kid, pre]);
  const go = async h => { await p.goto(url + '#' + h); await p.waitForTimeout(500); };
  const keys = () => p.evaluate(() => Object.fromEntries(Object.entries({ ...localStorage })));
  const base = async () => Object.fromEntries(Object.entries(await keys()).filter(([k]) => MINE.test(k) && !/\.@(fr|en|zh)$/.test(k)));
  const look = () => p.evaluate(() => ({ ui: UIL, lvl: ['maths', 'geo', 'science'].map(c => level(c)).join(), rows: ['maths', 'geo', 'science'].map(c => rowsWon(c).length).join(), next: rowNext('maths'), ex: store.get(exKey('maths', 'add'), null),
    gear: JSON.stringify(['maths', 'geo', 'science'].map(c => gearState(c))), mons: myStickers().filter(k => /^m:(maths|geo|science)/.test(k)).join() }));
  const pick = async ui => { await go('langue'); await p.evaluate(u => u === 'zh' ? cursusTo(u) : document.querySelector(`[data-ui="${u}"]`).click(), ui); // LOC-13 : le cursus chinois est grisé
  await ready(p, ui); };
  const win = () => p.evaluate(() => { const had = rowsWon('maths').length; arenaStart('maths', level('maths'), ''); battle.hp = 0; battle.dead = true; battleEnd(12, 15, () => {}, '#maths', ''); hush();
    document.querySelectorAll('.reveal').forEach(x => x.remove()); return rowsWon('maths').length - had; });
  const same = (a, z, what) => { for (const k of new Set([...Object.keys(a), ...Object.keys(z)])) if (a[k] !== z[k]) bad.push(`${who}${what} : ${k} valait ${a[k]}, vaut ${z[k]}`); };
  const eq = (got, want, what) => { if (got !== want) bad.push(`${who}${what} : ${got} au lieu de ${want}`); };

  // 1. Un seul programme : aucune clé nouvelle
  await go(''); const fr0 = await look(), k0 = await base(); eq(fr0.lvl, '24,3,2', 'français, niveaux');
  if (Object.keys(await keys()).some(k => /\.@(fr|en|zh)$|prog0/.test(k))) bad.push(who + 'une clé de programme apparaît sans changement de langue');
  // 2. L'anglais : à zéro, mais tout ce qui est gagné reste
  await pick('en'); await go(''); const en0 = await look(); eq(en0.ui, 'en', 'langue'); eq(en0.lvl, '0,0,0', 'anglais, niveaux'); eq(en0.ex, null, 'anglais, exercice');
  eq(en0.rows, fr0.rows, 'anglais, cadeaux'); eq(en0.gear, fr0.gear, 'anglais, objets gagnés'); eq(en0.mons, fr0.mons, 'anglais, monstres de l\'album'); eq(en0.next, 0, 'anglais, cadeau du premier monstre déjà donné');
  same(k0, await base(), 'passage à l\'anglais');
  for (const h of ['maths', 'geo', 'science', 'maths/exercice', 'maths/test', 'bestiaire/maths', 'diplomes', 'album', 'espace', 'suivi', 'perso']) await go(h);
  await go('bestiaire/maths'); const best = await p.evaluate(() => ({ n: document.querySelectorAll('.mgrid').length, got: document.querySelectorAll('.ms.got').length, t: view().textContent }));
  if (best.got !== 24 || !best.t.includes('Français')) bad.push(`${who}bestiaire anglais : ${best.got} monstres battus en français au lieu de 24`);
  await go('diplomes'); const dip = await p.evaluate(() => ({ n: document.querySelectorAll('.dipmini').length, t: (document.querySelector('.dipmini') || {}).textContent || '', next: [...document.querySelectorAll('.dipn b')].map(x => x.textContent).join() }));
  if (dip.next.includes('Français') || !dip.t.includes('CP')) bad.push(`${who}diplômes en anglais : programme ou classe mal nommés (${dip.t} / ${dip.next})`);
  if (dip.n !== 1 || !dip.t.includes('Français')) bad.push(`${who}diplômes en anglais : le diplôme gagné en français n'est pas montré avec son programme (${dip.n})`);
  // 3. Gagner en anglais : le niveau anglais monte, le français ne bouge pas, pas de deuxième cadeau pour le même monstre
  await go('maths'); eq(await win(), 0, 'anglais, monstre déjà battu en français, nombre de cadeaux'); eq((await look()).lvl, '1,0,0', 'anglais après une victoire');
  await p.evaluate(() => { store.set(lvlKey('maths'), 24); }); eq(await win(), 1, 'anglais, monstre jamais battu, nombre de cadeaux'); await go(''); const en1 = await look(); eq(en1.lvl, '25,0,0', 'anglais après un rechargement');
  same(k0, await base(), 'victoires en anglais');
  await p.evaluate(() => { diplomaWin('maths', '', 23); }); const D = await p.evaluate(() => Object.keys(dipAll()).join()); eq(D, 'maths||CP,maths|@en|CP', 'diplôme anglais à part');
  // 4. Retour au français : tout comme avant, avec le cadeau gagné en plus
  await pick('fr'); await go(''); const fr1 = await look(); eq(fr1.lvl, fr0.lvl, 'retour au français, niveaux'); eq(fr1.ex, 2, 'retour au français, exercice'); same(k0, await base(), 'retour au français');
  eq(fr1.rows, en1.rows, 'retour au français, cadeaux'); eq(fr1.next, 0, 'retour au français, cadeau du monstre 25 déjà donné'); await go('diplomes'); await p.waitForFunction(() => document.querySelectorAll('.dipmini').length > 1, null, { timeout: 8000 }).catch(() => {}); eq(await p.evaluate(() => document.querySelectorAll('.dipmini').length + ' ' + Object.keys(dipAll()).join()), '2 maths||CP,maths|@en|CP', 'diplômes en français');
  await pick('en'); await go(''); eq((await look()).lvl, '25,0,0', 'nouveau passage à l\'anglais');
};
// 5. Un profil déjà passé à l'anglais avant la 4.177 (Lecture restée en français) : en revenant au français, il garde ses niveaux
const ancien = async (p, bad) => { await p.addInitScript(([seed, content]) => { sessionStorage.setItem('mm.pgate', String(Date.now())); if (localStorage.getItem('controle.pose')) return; localStorage.setItem('controle.pose', '1'); pose();
    localStorage.setItem('devoirs-content', JSON.stringify(content)); for (const k in seed) localStorage.setItem(k, JSON.stringify(seed[k])); localStorage.setItem('devoirs.lang', '"en"'); }, [SEED, CONTENT]);
  await p.goto(url + '#langue'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('[data-ui="fr"]').click()); await ready(p, 'fr');
  const r = await p.evaluate(() => [UIL, PROG0, level('maths')].join()); if (r !== 'fr,fr,24') bad.push('ancien profil passé à l\'anglais, retour au français : ' + r); };
await Promise.all([joue('premier enfant', enfant('')), joue('deuxième enfant', enfant('abcd12')), joue('ancien profil', ancien)]);
if (tout.length) { console.error(`Une progression par programme, ${tout.length} problème(s) :\n  - ` + [...new Set(tout)].join('\n  - ')); process.exit(1); }
console.log('Une progression par programme : rien de déplacé, l\'anglais commence à zéro, cadeaux, album et diplômes gardés, un seul cadeau par monstre, deux enfants et un ancien profil essayés.');
