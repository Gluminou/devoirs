// LOC-17 (31/12/2026, règle des langues de Glums) : changer la langue de l'app après le premier lancement laissait la
// Lecture et l'Orthographe dans l'ancienne langue, et un parent pouvait décocher la langue de l'app. Ce contrôle passe une
// app française en anglais puis en chinois, et vérifie que les langues de ces deux matières suivent, que la langue de l'app
// reste cochée, et qu'une langue cochée en plus par le parent reste là.
// Sur une machine chargée, Chrome perd parfois ce que la page a gardé avant un rechargement : le profil de départ
// s'écrivait une 2e fois et annulait le changement de langue, sans défaut de l'app (GitHub, 31/12/2026). Le profil n'est
// donc posé qu'une fois (marque dans localStorage) ; s'il l'est deux fois, tout est rejoué dans un navigateur neuf.
//   node tools/check-langue-suit.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), url = pathToFileURL(resolve(root, 'index.html')).href, bad = [];
const joue = async bad => { let poses = 0;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ctx = await b.newContext({ viewport: { width: 900, height: 900 } }), p = await ctx.newPage();
p.on('pageerror', e => bad.push('erreur JavaScript ' + e.message));
await p.exposeFunction('pose', () => { poses++; });
try {
await p.addInitScript(() => { sessionStorage.setItem('mm.pgate', String(Date.now())); if (localStorage.getItem('controle.pose')) return; localStorage.setItem('controle.pose', '1'); pose();
  localStorage.setItem('devoirs-content', JSON.stringify({ sections: ['maths', 'orthographe', 'lecture'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'A' }] }, dictee: { langs: ['fr-FR', 'en-GB', 'zh-CN'] } }));
  localStorage.setItem('devoirs.name', '"Mia"'); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); localStorage.setItem('devoirs.langs', '["fr-FR"]'); });
const langs = () => p.evaluate(() => JSON.parse(localStorage.getItem('devoirs.langs')));
const chips = () => p.evaluate(() => [...document.querySelectorAll('[data-l]')].map(x => x.dataset.l + (x.getAttribute('aria-pressed') === 'true' ? '+' : '-')).join(' '));
const go = async h => { await p.goto(url + '#' + h); await p.waitForTimeout(700); };
const pick = async ui => { await go('langue'); await p.evaluate(u => u === 'zh' ? cursusTo(u) : document.querySelector(`[data-ui="${u}"]`).click(), ui); // LOC-13 : le cursus chinois est grisé
 
  // la page se recharge 150 ms après le choix : sur un ordinateur lent, une attente fixe lisait encore l'ancienne page
  await p.waitForFunction(u => document.readyState === 'complete' && typeof UIL !== 'undefined' && UIL === u, ui, { timeout: 20000 }); await p.waitForTimeout(500); };

// 1. A French app, Lecture/Orthographe in French only. The French chip cannot be unticked.
await go('matieres');
let c = await chips(); if (!c.includes('fr-FR+')) bad.push('français : la langue de l\'app n\'est pas cochée (' + c + ')');
await p.evaluate(() => document.querySelector('[data-l="fr-FR"]').click()); await p.waitForTimeout(200);
if (JSON.stringify(await langs()) !== '["fr-FR"]') bad.push('français : la langue de l\'app a pu être décochée ' + JSON.stringify(await langs()));
// 2. The app goes to English: Lecture/Orthographe follow.
await pick('en'); let l = await langs();
if (JSON.stringify(l) !== '["en-GB"]') bad.push('passage à l\'anglais : langues ' + JSON.stringify(l) + ' au lieu de ["en-GB"]');
// 3. The parent adds French as a second language, then the app goes to Chinese: French stays, English leaves, Chinese comes.
await go('matieres'); await p.evaluate(() => document.querySelector('[data-l="fr-FR"]').click()); await p.waitForTimeout(200);
await pick('zh'); l = await langs();
if (!(l.includes('zh-CN') && l.includes('fr-FR') && !l.includes('en-GB'))) bad.push('passage au chinois : langues ' + JSON.stringify(l) + ', attendu chinois + français ajouté par le parent');
// 4. An old profile saved without the app's language (as before LOC-17) gets it back on screen.
await p.evaluate(() => localStorage.setItem('devoirs.langs', '["fr-FR"]')); await go('matieres');
c = await chips(); if (!c.includes('zh-CN+')) bad.push('ancien profil : la langue de l\'app n\'apparaît pas cochée (' + c + ')');
} catch (e) { if (e.name !== 'TimeoutError' && poses < 2) bad.push(e.message.split('\n')[0]); else poses = 2; }
await b.close(); return poses < 2; };
let lu = false; for (let k = 0; k < 5 && !lu; k++) { const vus = []; lu = await joue(vus); if (lu) bad.push(...vus); }
if (!lu) bad.push('le navigateur ne garde rien d\'une page à l\'autre, ou la langue ne change jamais : le contrôle ne prouve rien');
if (bad.length) { console.error(`Langue de l'app et langues de la Lecture et de l'Orthographe, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log("Langue de l'app : la Lecture et l'Orthographe suivent le changement de langue, la langue de l'app reste cochée, une langue ajoutée par le parent reste.");
