// La page telle qu'elle sort de src/, AVEC ses commentaires (TEC-67 : index.html publié n'en a plus). Pour les contrôles
// qui repèrent un bloc de code par un commentaire (check-track, test-unique). Version familiale, comme index.html.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
export function pageBrute() {
  const src = resolve(new URL('../src', import.meta.url).pathname);
  return readFileSync(resolve(src, 'index.html'), 'utf8').split('\n').map(l => {
    const o = /^@@(famille|vente|compte|appareil) (.*)$/.exec(l); if (o) return o[1] === 'famille' ? o[2] : null;
    const m = /^@@include(-admin)? (\S+)$/.exec(l); return m ? readFileSync(resolve(src, m[2]), 'utf8').slice(0, -1) : l;
  }).filter(l => l !== null).join('\n');
}
