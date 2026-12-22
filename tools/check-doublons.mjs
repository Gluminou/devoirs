// Contrôle (backlog TEC-25, 4.132.1) : les fichiers de src/js forment une seule page, donc deux fonctions du même nom
// ne font pas d'erreur : la dernière remplace la première sans bruit (fxOf des effets de combat avait remplacé celle
// des thèmes, et une bonne réponse figeait l'exercice). On relève chaque « function nom( » de premier niveau.
//   node tools/check-doublons.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'js'), seen = new Map(), bad = [];
for (const f of readdirSync(dir).filter(f => f.endsWith('.js')).sort())
  readFileSync(join(dir, f), 'utf8').split('\n').forEach((l, i) => {
    const m = /^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/.exec(l); if (!m) return;
    const at = `${f}:${i + 1}`; if (seen.has(m[1])) bad.push(`${m[1]} : ${seen.get(m[1])} et ${at}`); else seen.set(m[1], at); });
if (bad.length) { console.error(`${bad.length} fonction(s) déclarée(s) deux fois (la dernière remplace l'autre) :\n` + bad.map(x => '  - ' + x).join('\n')); process.exit(1); }
console.log(`Doublons : ${seen.size} fonctions de premier niveau dans src/js, aucune déclarée deux fois.`);
