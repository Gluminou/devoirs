// Espace de test (backlog TEC-24) : fabrique le data.json du dépôt privé Gluminou/devoirs-essai, que l'app ouvre avec
// ?essai dans l'adresse (voir src/index.html). On y met les exercices de devoirs-data/content.json et rien de Chloé :
// prénom retiré (le testeur le donne au premier lancement), listes de la classe (flashcards) et pages du manuel de la classe (reading) retirées,
// aucune progression : le testeur commence par le premier lancement, comme une nouvelle famille.
//   node tools/essai.mjs ../devoirs-data/content.json /mnt/project-files/essai/data.json
// Then, for a tester who must also see a sleeping monster, the end-of-CP boss and the mini-games without hours of
// play: node tools/essai-profils.mjs <that data.json> (three fictional children, backlog TEC-30).
// Once a tester has played, the repo's data.json holds their progress: then write only the content into it (same
// stripping, then node tools/content.mjs put <stripped content.json> <devoirs-essai/data.json> devoirs-content).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('node tools/essai.mjs <content.json> <data.json à écrire>'); process.exit(1); }
const c = JSON.parse(readFileSync(src, 'utf8'));
c.child = ''; c.flashcards = []; c.reading = []; delete c.bugs; // BIZ-61 : pas de bouton « Un bug ? » dans l'espace de test
const txt = JSON.stringify(c);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ v: 1, app: 'devoirs', updated: new Date().toISOString(), by: 'essai', data: { 'devoirs-content': txt }, t: {} }));
console.log(`${out} écrit : contenu sans données de Chloé (${Math.round(txt.length / 1024)} Ko), aucune progression.`);
