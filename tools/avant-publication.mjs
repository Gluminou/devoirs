// TEC-65 (Glums, 31/12 : « Nous ne sommes pas encore commercialisés… », les publications étaient trop longues) : les
// contrôles À FAIRE AVANT de publier une version pour la famille et les proches, trois à la fois, environ deux minutes.
// Le reste (jouer, sieste, les autres contrôles de la CI) tourne après la publication ; s'il échoue, correctif rapide.
// Avant la vente, tout redevient obligatoire avant de publier (mémoire duree-publication.md).
// Avant : npm install --no-save esbuild@0.28.2 (check-publication, TEC-78).
//   CHROME=<chemin de Chrome> node tools/avant-publication.mjs [--avec=tools/check-x.mjs,...]
// --avec : les contrôles de ce que la version change, en plus. Un rejeu de migration sur les vraies données, s'il y en a
// une, reste à faire à la main (mémoire sortie-et-contenu.md).
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), data = resolve(root, '../devoirs-data/content.json');
const avec = ((process.argv.find(a => a.startsWith('--avec=')) || '').slice(7)).split(',').filter(Boolean);
// .github/verify.mjs vient d'app-common et lance le Chromium de Playwright : une copie qui prend CHROME
const verif = resolve(root, '.github/verify-avant.mjs');
writeFileSync(verif, readFileSync(resolve(root, '.github/verify.mjs'), 'utf8').replace('chromium.launch()', 'chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})'));
const L = [ // le plus long d'abord
  'node tools/check-coupure.mjs', 'node tools/build.mjs --check', 'node tools/check-page-publique.mjs', 'node .github/verify-avant.mjs .', 'node tools/voix-index.mjs --check', 'node tools/check-sans-voix.mjs',
  'node tools/check-doublons.mjs', 'node tools/check-contenu-synchro.mjs', `node tools/check-ladder.mjs${existsSync(data) ? ' ' + data : ''}`,
  'node tools/check-sandbox.mjs', 'node tools/check-enfants.mjs', 'node tools/check-fin-de-test.mjs',
  'node tools/check-cadeaux.mjs', 'node tools/check-diplome.mjs', 'node tools/check-familles.mjs', 'node tools/check-publication.mjs', 'node tools/check-accueil.mjs',
  'node tools/check-pieges.mjs', 'node tools/check-chiffres.mjs', 'node .github/check-common.mjs .', ...avec.map(x => 'node ' + x),
];
const t0 = Date.now(), res = [];
const run = c => new Promise(ok => { const t = Date.now(), p = spawn(c, { cwd: root, shell: true, env: process.env }); let out = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  const k = setTimeout(() => { out += '\n(arrêté après 8 minutes)'; p.kill('SIGKILL'); }, 8 * 60e3);
  p.on('close', code => { clearTimeout(k); res.push({ c, code, s: Math.round((Date.now() - t) / 1000), out: out.trim() }); console.log(`${code === 0 ? 'OK    ' : 'ÉCHEC '}${String(Math.round((Date.now() - t) / 1000)).padStart(4)} s  ${c}`); ok(); }); });
const queue = [...L]; await Promise.all([1, 2, 3].map(async () => { while (queue.length) await run(queue.shift()); }));
rmSync(verif, { force: true });
const ko = res.filter(r => r.code !== 0);
for (const r of ko) console.error(`\n--- ${r.c}\n${r.out.split('\n').slice(-12).join('\n')}`);
console.log(`\n${L.length - ko.length} contrôles sur ${L.length} réussis en ${Math.round((Date.now() - t0) / 1000)} s.${ko.length ? '' : ' La version peut être publiée ; le reste de la CI tourne après.'}`);
process.exit(ko.length ? 1 : 0);
