// LOC-18 (31/12/2026, vérification de l'anglais) : un combat commencé dans l'app française reprenait dans l'app anglaise
// avec les questions du programme français (l'océan qui touche la France). Ce contrôle garde un combat de maths et un
// premier combat de géographie commencés en français, passe l'app en anglais, et vérifie qu'ils sont oubliés sans
// toucher aux niveaux, qu'un combat commencé en anglais reprend, et qu'un combat de Lecture en français reste.
// Sur une machine chargée, Chrome perd parfois ce que la page a gardé avant un rechargement : le profil de départ
// s'écrivait une 2e fois et annulait le changement de langue, sans défaut de l'app (GitHub, 31/12/2026). Le profil n'est
// donc posé qu'une fois (marque dans localStorage) ; s'il l'est deux fois, tout est rejoué dans un navigateur neuf.
//   node tools/check-combat-langue.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), url = pathToFileURL(resolve(root, 'index.html')).href, bad = [];
const joue = async bad => { let poses = 0;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage(); p.on('pageerror', e => bad.push('erreur JavaScript ' + e.message));
await p.exposeFunction('pose', () => { poses++; });
try {
await p.addInitScript(() => { if (localStorage.getItem('controle.pose')) return; localStorage.setItem('controle.pose', '1'); pose();
  localStorage.setItem('devoirs-content', JSON.stringify({ sections: ['maths', 'geo', 'lecture'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'A' }] }, dictee: { langs: ['fr-FR', 'en-GB'] } }));
  localStorage.setItem('devoirs.name', '"Mia"'); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); localStorage.setItem('devoirs.langs', '["fr-FR","en-GB"]');
  localStorage.setItem('devoirs.lvl.maths', '3'); });
const seed = (ui) => p.evaluate(ui => { const mk = (cat, lang, extra) => JSON.stringify({ v: 1, cat, lang, ui, L: fightAt(cat, lang || undefined), d: today(), t: Date.now(), qs: [{ k: 'x' }, { k: 'y' }], i: 1, res: '1', ok: 1, secs: 3, p: 0, hp: 4, hits: 1, max: 5, wrong: [], ...extra });
  store.set(runKey('maths', ''), mk('maths', '')); store.set(runKey('lecture', 'fr-FR'), mk('lecture', 'fr-FR'));
  store.set(trunKey('geo', ''), JSON.stringify({ v: 1, trial: 1, cat: 'geo', lang: '', ui, levels: [1, 2], d: today(), t: Date.now(), qs: [{ k: 'a' }, { k: 'b' }, { k: 'c' }], i: 1, log: [1], res: '1', ok: 1, secs: 2 })); }, ui);
const look = () => p.evaluate(() => ({ maths: !!runGet('maths', ''), lect: !!runGet('lecture', 'fr-FR'), geo: !!trunGet('geo', ''), lvl: level('maths'), left: [runKey('maths', ''), trunKey('geo', '')].filter(k => store.get(k, null) != null).length }));
await p.goto(url); await p.waitForTimeout(700);
await seed('fr'); let r = await look();
if (!(r.maths && r.lect && r.geo)) bad.push('en français, les combats gardés ne reprennent pas : ' + JSON.stringify(r));
const lv = r.lvl;
await p.evaluate(() => localStorage.setItem('devoirs.lang', '"en"')); await p.goto(url); await p.waitForTimeout(700);
r = await look();
if (r.maths) bad.push('en anglais, le combat de maths commencé en français reprend encore');
if (r.geo) bad.push('en anglais, le premier combat de géographie commencé en français reprend encore');
if (r.left) bad.push('les combats oubliés restent gardés (' + r.left + ')');
if (!r.lect) bad.push('le combat de Lecture en français a été oublié, alors que la Lecture garde sa langue');
if (r.lvl !== lv) bad.push(`le niveau de maths a changé : ${lv} -> ${r.lvl}`);
await seed('en'); r = await look();
if (!(r.maths && r.geo)) bad.push('en anglais, un combat commencé en anglais ne reprend pas : ' + JSON.stringify(r));
} catch (e) { if (e.name !== 'TimeoutError' && poses < 2) bad.push(e.message.split('\n')[0]); else poses = 2; }
await b.close(); return poses < 2; };
let lu = false; for (let k = 0; k < 5 && !lu; k++) { const vus = []; lu = await joue(vus); if (lu) bad.push(...vus); }
if (!lu) bad.push('le navigateur ne garde rien d\'une page à l\'autre, ou la langue ne change jamais : le contrôle ne prouve rien');
if (bad.length) { console.error(`Combat commencé dans l'autre langue, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log("Combat commencé dans l'autre langue : oublié au changement de langue, niveaux intacts, Lecture et combats de la langue actuelle repris.");
