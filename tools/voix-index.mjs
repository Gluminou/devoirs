// Reconstruit voix/index.json à partir des fichiers voix/<langue>/*.mp3 présents (SON-17). Utile après une fusion :
// deux branches qui ont enregistré des voix se croisent toujours sur ce fichier, jamais sur les enregistrements.
// Rien n'est enregistré ni supprimé ; « id » et « voice » restent ceux du fichier de la branche courante ou de main.
//   node tools/voix-index.mjs [--check]     (--check : échoue si la liste et les fichiers diffèrent, sans rien écrire)
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'voix'), f = join(dir, 'index.json');
const src = readFileSync(f, 'utf8'), DIRS = ['fr', 'en', 'zh', 'yue', 'gfr', 'gen']; // gfr, gen: Gribouille's own voice (SON-22)
// a file left in conflict by git is no longer JSON: the first id and voice found in it are kept (they are the branch's own)
const field = k => (new RegExp(`"${k}":\\s*"([^"]*)"`).exec(src) || [])[1] || '';
const index = { id: field('id'), voice: field('voice') };
for (const d of DIRS) if (existsSync(join(dir, d))) index[d] = readdirSync(join(dir, d)).filter(x => x.endsWith('.mp3')).map(x => x.slice(0, -4)).sort().join(' ');
const out = JSON.stringify(index) + '\n', n = DIRS.map(d => `${d} ${(index[d] || '').split(' ').filter(Boolean).length}`).join(', ');
if (process.argv.includes('--check')) { if (out.trim() !== src.trim()) { console.error('voix/index.json ne correspond pas aux fichiers : lancer node tools/voix-index.mjs'); process.exit(1); } console.log(`voix/index.json correspond aux fichiers (${n}).`); }
else { writeFileSync(f, out); console.log(`voix/index.json écrit (${n}).`); }
