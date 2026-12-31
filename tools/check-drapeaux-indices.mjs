// CON-137 (31/12/2026, atelier 53) : après une question de drapeau, l'app dit ce qui aide à le reconnaître (le losange jaune
// du Brésil, la feuille d'érable du Canada). Ce contrôle vérifie que chaque drapeau du jeu a sa phrase, sans chiffre (la voix
// les lirait en anglais), traduite en anglais et en chinois.
//   node tools/check-drapeaux-indices.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const flags = readdirSync(resolve(root, 'flags')).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4));
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage(); p.on('pageerror', e => bad.push('erreur JavaScript ' + e.message));
await p.addInitScript(() => { localStorage.setItem('devoirs-content', JSON.stringify({ sections: ['geo'] })); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); });
await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
const r = await p.evaluate(() => ({ h: FLAG_HINT, en: (window.I18N || {}).en || {}, zh: (window.I18N || {}).zh || {} }));
await b.close();
const used = ['fr', 'cn', 'us', 'gb', 'jp', 'hk', 'ca', 'br', 'it', 'de', 'in', 'au', 'es', 'kr', 'ch', 'be', 'pt', 'gr', 'se', 'ie', 'nl', 'no', 'vn', 'th', 'sg', 'nz', 'mx', 'ar', 'za', 'eg', 'ma', 'pl', 'at', 'dk', 'fi', 'tr', 'cl', 'co', 'pe', 'ng', 'ke', 'sa', 'ph', 'my'];
for (const id of used) { const t = r.h[id];
  if (!t) { bad.push(`${id} : pas de phrase`); continue; }
  if (!flags.includes(id)) bad.push(`${id} : pas de dessin de drapeau`);
  if (/\d/.test(t)) bad.push(`${id} : chiffre dans « ${t} »`);
  if (!r.en[t]) bad.push(`${id} : pas d'anglais`); if (!r.zh[t]) bad.push(`${id} : pas de chinois`); }
if (bad.length) { console.error(`Indices des drapeaux, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log(`Indices des drapeaux : ${used.length} drapeaux, chacun avec sa phrase en français, anglais et chinois, sans chiffre.`);
