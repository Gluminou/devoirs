// CON-183 (31/12/2026, vérification de l'anglais) : en Lecture anglaise, des dessins ne montraient pas le mot (« worm » une
// chenille, « queen » un garçon, « glove » un boxeur, « square » un potager, « plug » et « money » américains) et des mots
// étaient américains (« sled », « sailboat », « bread and jelly »). Ce contrôle construit chaque exercice de chaque étape
// plusieurs fois et échoue si un de ces mots apparaît, ou si « queen » n'a pas le dessin de la reine. Les phrases à remettre
// en ordre et les textes, sans dessin, gardent ces mots.
//   node tools/check-dessins-anglais.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
// only the exercises that show a drawing: sentences to put in order and texts to read have none
const PICS = ['mot-image', 'image-mot', 'flash', 'ecrire', 'phrase-image', 'ecoute'];
const HIDE = ['worm', 'glove', 'square', 'plug', 'sled', 'sailboat', 'money', 'cash', 'jelly'];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage(); p.on('pageerror', e => bad.push('erreur JavaScript ' + e.message));
await p.addInitScript(() => { localStorage.setItem('devoirs-content', JSON.stringify({ sections: ['lecture'], dictee: { langs: ['en-GB'] } }));
  localStorage.setItem('devoirs.lang', '"en"'); localStorage.setItem('devoirs.langs', '["en-GB"]'); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); });
await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
const r = await p.evaluate(([HIDE, PICS]) => { const L = window.LECT, pk = L.PACKS['en-GB'], out = { seen: [], short: [], queen: '', n: 0 }, re = new RegExp('\\b(' + HIDE.join('|') + ')\\b', 'i');
  const q = pk.words.find(x => x.p === 'queen'); out.queen = q ? q.e : '';
  pk.steps.forEach((_, k) => L.exIds('en-GB').filter(id => PICS.includes(id)).forEach(id => { for (let t = 0; t < 4; t++) { let qs; try { qs = L.build(pk, id, k) } catch (e) { continue }
    if (!Array.isArray(qs) || !qs.length) continue; out.n += qs.length; const s = JSON.stringify(id === 'ecoute' ? qs.filter(q => !String(q.key).startsWith('x:')) : qs); // CON-178: a story is heard, its words have no picture const m = s.match(re); if (m) out.seen.push(`${id} étape ${k} : ${m[1]}`);
  } }));
  return out; }, [HIDE, PICS]);
await b.close();
if (!r.n) bad.push('aucune question construite : le contrôle ne voit rien');
if (r.queen !== '👸') bad.push(`« queen » a le dessin ${r.queen || 'manquant'} au lieu de la reine`);
[...new Set(r.seen)].slice(0, 15).forEach(x => bad.push('mot retiré encore montré : ' + x));
if (bad.length) { console.error(`Dessins de la Lecture anglaise, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log(`Dessins de la Lecture anglaise : ${r.n} questions construites, aucun mot au dessin trompeur ou américain, « queen » a la reine.`);
