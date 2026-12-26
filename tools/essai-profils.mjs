// Espace de test (backlog TEC-30) : ajoute au data.json de Gluminou/devoirs-essai trois enfants fictifs déjà avancés,
// pour qu'un testeur (ChatGPT) voie sans des heures de jeu ce qu'un enfant ne voit qu'après plusieurs séances :
//   Lou  : deux monstres endormis (maths, géographie) à réveiller par l'exercice de la sieste ;
//   Sam  : au pied du boss de fin de CP en maths et en sciences (le gagner donne le diplôme) ;
//   Inès : sept victoires dans cinq matières, donc cinq mini-jeux ouverts ;
// et, avec l'enfant du testeur, une famille de quatre : « Qui joue ? » à l'ouverture et « Changer de joueur ».
// Chaque profil est fabriqué par l'app elle-même (index.html dans Chromium, avec le contenu du data.json) : premier
// lancement marqué fait, migrations passées sur un profil vide, puis les victoires et la sieste posées par les
// fonctions de l'app. Ses clés vont sous devoirs.@<id>. (voir PLS dans src/js/01-socle.js). Rien de Chloé.
// Ne touche ni la progression du testeur (clés devoirs.* sans @) ni les autres enfants : un profil déjà présent est
// remplacé, les autres clés restent. À lancer quand aucun test n'est en cours (l'écran « Qui joue ? » apparaîtrait
// au milieu du test), d'habitude juste après tools/essai.mjs :
//   node tools/essai-profils.mjs <devoirs-essai/data.json> [data.json à écrire, par défaut le même]
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const [src, out0] = process.argv.slice(2);
if (!src) { console.error('node tools/essai-profils.mjs <data.json> [data.json à écrire]'); process.exit(1); }
const out = out0 || src;
const root = resolve(new URL('..', import.meta.url).pathname);
const url = pathToFileURL(resolve(root, 'index.html')).href;
const file = JSON.parse(readFileSync(src, 'utf8'));
const content = file.data && file.data['devoirs-content'];
if (!content) { console.error(src + " : pas de contenu (devoirs-content), lance d'abord tools/essai.mjs"); process.exit(1); }

// petbonus: the egg of the first launch already chosen (PAR-27), or the app opens on the three eggs
const BASE = (child, avatar, egg) => ({
  'devoirs.child': child, 'devoirs.name': child, 'devoirs.avatar': avatar, 'devoirs.grade': 'CP', 'devoirs.period': 'fin',
  'devoirs.lang': 'fr-FR', 'devoirs.langs': ['fr-FR'], 'devoirs.tuto': 2, 'devoirs.petbonus': { i: egg, g: 0 },
});
// lvl : victoires par matière (clé de lvlKey) ; nap : matières dont le dernier monstre s'est endormi (cdStart)
const PROFILS = [
  { id: 'reveil', what: 'deux monstres endormis', seed: BASE('Lou', { genre: 'f', hair: 'court', hairColor: '#C1592B', skin: '#FCE0C9', outfit: '#3D8BF2' }, 0),
    lvl: { maths: 3, geo: 2, science: 2 }, nap: ['maths', 'geo'] },
  { id: 'bosscp', what: 'boss de fin de CP en maths et en sciences', seed: BASE('Sam', { genre: 'm', hair: 'brosse', hairColor: '#2B2420', skin: '#6E4630', outfit: '#3CB97A' }, 2),
    lvl: { maths: 23, science: 13, geo: 4 } },
  { id: 'minis', what: 'cinq mini-jeux ouverts', seed: BASE('Inès', { genre: 'f', hair: 'couettes', hairColor: '#4A3020', skin: '#D9A27A', outfit: '#8E6BE8' }, 1),
    lvl: { maths: 7, science: 7, geo: 7, 'lecture.fr-FR': 7, 'orthographe.fr-FR': 7 } },
];

const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const made = {}, bad = [];
for (const P of PROFILS) {
  const ctx = await b.newContext(), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await ctx.addInitScript(([content, seed]) => {
    if (sessionStorage.getItem('essai.seeded')) return;
    sessionStorage.setItem('essai.seeded', '1');
    localStorage.setItem('devoirs-content', content);
    // same reset mark as the content, or the app wipes the profile when it opens (src/index.html, C.reset)
    const r = JSON.parse(content).reset; if (r) localStorage.setItem('devoirs.reset', JSON.stringify(r));
    for (const [k, v] of Object.entries(seed)) localStorage.setItem(k, JSON.stringify(v));
  }, [content, P.seed]);
  await p.goto(url); await p.waitForTimeout(600);
  await p.evaluate(() => ftueDone());
  await p.reload(); await p.waitForTimeout(600); // the migrations of apres-sync.js run on the empty profile
  const r = await p.evaluate(P => {
    for (const [k, v] of Object.entries(P.lvl)) { const [cat, lang] = k.split('.'); store.set(lvlKey(cat, lang), v); }
    const naps = (P.nap || []).map(cat => {
      // the notions shown on the subject page at this level (the first ones a child meets), so that the nap opens
      const L = level(cat), ids = cat === 'maths' ? exList().map(e => e.type) : cat === 'geo' ? Object.keys(GKIND) : sThemes(cat).map(t => t.id);
      const wrong = ids.filter(id => cdRoute(cat, id)).slice(0, 2);
      return cdStart({ cat, lang: '', L, wrong }) ? cat : null;
    });
    return { naps, ladder: store.get('devoirs.ladder', 0) };
  }, P);
  if ((P.nap || []).some((c, i) => r.naps[i] !== c)) bad.push(`${P.id} : sieste non posée (${r.naps})`);
  await p.reload(); await p.waitForTimeout(800);
  const keys = await p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('devoirs.') && !k.startsWith('devoirs.@') && k !== 'devoirs.famille' && k !== 'devoirs.reset') o[k] = localStorage.getItem(k); } return o; });
  errs.forEach(e => bad.push(`${P.id} : ${e}`));
  made[P.id] = keys;
  await ctx.close();
}
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }

const now = Date.now(), data = file.data, t = file.t || (file.t = {});
for (const k of Object.keys(data)) if (PROFILS.some(P => k.startsWith(`devoirs.@${P.id}.`))) { delete data[k]; delete t[k]; }
for (const P of PROFILS) for (const [k, v] of Object.entries(made[P.id])) { const kk = `devoirs.@${P.id}.` + k.slice(8); data[kk] = v; t[kk] = now; }
let fam = []; try { fam = JSON.parse(data['devoirs.famille'] || '[]'); } catch (e) {}
const day = new Date().toISOString().slice(0, 10);
fam = [...fam.filter(x => !PROFILS.some(P => P.id === x.id)), ...PROFILS.map(P => ({ id: P.id, at: day }))];
data['devoirs.famille'] = JSON.stringify(fam); t['devoirs.famille'] = now;
file.updated = new Date(now).toISOString(); file.by = 'essai-profils';
writeFileSync(out, JSON.stringify(file));
for (const P of PROFILS) console.log(`${P.seed['devoirs.child']} (${P.id}) : ${P.what}, ${Object.keys(made[P.id]).length} clés`);
console.log(`${out} écrit : famille de ${fam.length + 1} enfants (le testeur et ${fam.length} fictifs).`);
