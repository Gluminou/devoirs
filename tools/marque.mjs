// La marque de chaque famille dans le programme (TEC-78) : les couleurs du style (#aBc…) s'écrivent en majuscules ou en
// minuscules sans rien changer à l'écran ; la suite de ces choix vient de la clé publique de la famille. Une copie, même
// partielle, du style dit donc de quelle porte elle sort.
//   node tools/marque.mjs <page ou style copié> [--coffre F]     classe les familles de coffre.json de la plus à la moins probable
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
const COUL = /#(?=[0-9a-f]*[a-f])(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
// le choix dépend de la couleur et de ce qui la précède, pas de sa place : couper ou déplacer un morceau ne l'efface pas
const bit = (pub, avant, c) => createHash('sha256').update(`${pub}|${avant.toLowerCase()}|${c.toLowerCase()}`).digest()[0] & 1;
const voisin = (t, i) => t.slice(Math.max(0, i - 24), i);
// seulement dans <style> : dans le code, une couleur peut être comparée lettre à lettre
export const marquer = (page, pub) => page.replace(/<style>[\s\S]*?<\/style>/g, s => s.replace(COUL, (c, i) => bit(pub, voisin(s, i), c) ? c.toUpperCase() : c.toLowerCase()));
export const lireMarque = (t, pubs) => { const l = [...t.matchAll(COUL)]; return pubs.map(p => ({ ...p, n: l.length, part: l.length ? l.filter(m => (m[0] === m[0].toUpperCase()) === !!bit(p.pub, voisin(t, m.index), m[0])).length / l.length : 0 })).sort((a, b) => b.part - a.part); };
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf('--coffre'), c = JSON.parse(readFileSync(i > 0 ? process.argv[i + 1] : join(dirname(process.argv[1]), '..', 'coffre.json'), 'utf8')), t = readFileSync(process.argv[2], 'utf8');
  const styles = (t.match(/<style>[\s\S]*?<\/style>/g) || [t]).join('\n');
  for (const r of lireMarque(styles, [{ n: 'app de tous les jours', ...c.app }, ...c.familles.map(f => ({ ...f, n: 'famille ' + f.n }))].map(({ n: nom, pub }) => ({ nom, pub }))).slice(0, 4)) console.log(`${r.nom} : ${Math.round(r.part * 100)} % de ${r.n} couleurs`);
  console.log('100 % ou presque = sa copie ; autour de 50 % = sans rapport.');
}
