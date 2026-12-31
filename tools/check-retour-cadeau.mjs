// JEU-179 (31/12, campagne de test du CP, A02) : un retour en arrière pendant le cadeau du dernier défi du jour ramenait à
// l'accueil, la page de victoire se dessinait ensuite par-dessus, et « Terminer » (qui va à « # ») ne faisait plus rien.
// Ici : la victoire est dessinée sur l'accueil sans adresse, comme après ce retour ; « Terminer » doit ramener l'accueil.
//   node tools/check-retour-cadeau.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), S = JSON.stringify, bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const SEED = {
  'devoirs-content': S({ sections: ['maths', 'geo'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'Additions' }] }, geo: {} }),
  'devoirs.name': '"Léa"', 'devoirs.tests': S([{ a: 'maths', win: true, lvl: 0, ok: 10, n: 10, d: '2026-12-20' }]), 'devoirs.ftue': S({ done: '2026-12-20', was: 'profil existant' }),
};
for (const [name, start] of [['accueil sans adresse', ''], ['accueil avec « # »', '#']]) {
  const p = await b.newPage();
  p.on('pageerror', e => bad.push(`${name} : erreur JavaScript ${e.message}`));
  await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, SEED);
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href + start); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const wait = ms => new Promise(f => setTimeout(f, ms));
    document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked');
    victoryStart({ ok: 8, n: 10, cat: 'maths', lang: undefined, next: 2, again: () => go('#maths/test'), done: () => go('#') });
    await wait(400); const drawn = !!document.getElementById('done');
    document.getElementById('done').click(); await wait(500);
    return { drawn, home: !!document.querySelector('.tiles') && !document.getElementById('done'), vic: document.body.classList.contains('vicpage') };
  });
  if (!r.drawn) bad.push(`${name} : la victoire ne s'est pas dessinée, le contrôle ne voit rien`);
  else if (!r.home || r.vic) bad.push(`${name} : « Terminer » ne ramène pas l'accueil`);
  await p.close();
}
await b.close();
if (bad.length) { console.error('Retour pendant le cadeau :'); bad.forEach(x => console.error('  - ' + x)); process.exit(1); }
console.log('Retour pendant le cadeau : « Terminer » ramène l\'accueil, avec ou sans « # » dans l\'adresse.');
