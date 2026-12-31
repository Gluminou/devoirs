// TEC-67 (31/12, campagne de test du CP, A22) : la page publiée portait des notes internes avec le prénom de l'enfant. Les
// fichiers servis aux visiteurs (pages, scripts à la racine, notes de version) n'ont ni ce prénom ni de ligne de
// commentaire dans les deux pages fabriquées.
//   node tools/check-page-publique.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [], prenom = String.fromCodePoint(67, 104, 108, 111, 233);
const servis = ['index.html', 'familles.html', 'changelog.json', ...readdirSync(root).filter(f => f.endsWith('.js'))];
for (const f of servis) { const t = readFileSync(resolve(root, f), 'utf8'); const n = t.split(prenom).length - 1; if (n) bad.push(`${f} : le prénom ${n} fois`); }
for (const f of ['index.html', 'familles.html']) {
  const L = readFileSync(resolve(root, f), 'utf8').split('\n').filter(l => /^\s*(\/\/|\/\*|<!--)/.test(l));
  if (L.length) bad.push(`${f} : ${L.length} ligne(s) de commentaire, dont « ${L[0].trim().slice(0, 60)} »`);
}
if (bad.length) { console.error('Page publique :'); bad.forEach(x => console.error('  - ' + x)); process.exit(1); }
console.log(`Page publique : ${servis.length} fichiers servis sans le prénom, pages fabriquées sans commentaires.`);
