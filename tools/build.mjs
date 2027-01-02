// Fabrique index.html à partir de ses sources dans src/ (backlog TEC-04, Glums, 21 décembre 2026).
//
// Plusieurs fils de travail modifiaient le même gros index.html en même temps, et la 4.67.0 est sortie
// cassée à cause d'un conflit. Les sources sont donc découpées par domaine dans src/ (styles, sons et voix,
// déblocages, combats, maths, géographie, science, Espace parents...). Le gabarit src/index.html contient
// la page, et chaque ligne « @@include <chemin> » y est remplacée par le fichier src/<chemin>, tel quel.
//
// La page publiée reste UN SEUL fichier : l'iPad ne peut jamais mélanger deux versions de morceaux
// (c'est ce qui avait fait disparaître la tuile Lecture en 4.97), et le code s'exécute exactement
// comme avant, dans le même ordre.
//
//   node tools/build.mjs           réécrit index.html, et familles.html (la version d'essai des familles, TEC-54 : la
//                                  version vendue sans compte, ouverte avec un code court, progression sur l'appareil ;
//                                  familles.js, tools/familles.mjs)
//   node tools/build.mjs --check   échoue si index.html ne correspond pas à ses sources (vérification automatique)
//   node tools/build.mjs --vente   version commercialisée (backlog PAR-18) : les lignes « @@include-admin <chemin> »
//                                  sont sautées, la page Admin (et son lien du pied de page) n'existe donc pas.
//                                  Sans --vente, elles sont incluses comme un @@include. La vérification automatique
//                                  compare avec la version de la famille : une version vente publiée ici la fait échouer.
//   node tools/build.mjs --vente --stats https://…   en plus, l'adresse du serveur des statistiques de la bêta (BIZ-05,
//                                  serveur-stats/LISEZMOI.md) : sans elle, et toujours dans la version de la famille,
//                                  l'app n'envoie rien (TRK_URL vide dans src/js/29-stats-beta.js).
//   node tools/build.mjs --vente --comptes https://<projet>.supabase.co --cle <clé publique anon>
//                                  les comptes des familles (BIZ-03, serveur-comptes/LISEZMOI.md) : la version vendue
//                                  n'a pas la synchronisation GitHub ni la clé du dépôt privé ; un parent se connecte avec
//                                  son e-mail (comptes.js) et le contenu vient du serveur. Sans --comptes, l'écran de
//                                  connexion dit que cette version n'est pas reliée à son serveur.
//   --confidentialite https://…     avec --comptes : le lien vers la politique de confidentialité (écran de connexion).
//   --gratuit                       avec --vente : la version gratuite (BIZ-55), les défis du jour puis « À bientôt ».
//   --sortie <fichier>              écrit la page ailleurs qu'index.html (une version vendue ne remplace jamais celle de la
//                                  famille dans ce dépôt, que GitHub Pages publie).
//
// Lignes du gabarit propres à une version : « @@famille <ligne> » n'est gardée que dans la version de la famille,
// « @@vente <ligne> » que dans la version vendue (le reste de la ligne est recopié tel quel). familles.html est une version
// vendue où « @@compte <ligne> » (les comptes Supabase) laisse la place à « @@appareil <ligne> » (le code, sur l'appareil).
//
// On ne modifie jamais index.html à la main : on modifie src/, puis on lance node tools/build.mjs.
// En cas de conflit git sur index.html, on garde n'importe quelle version et on relance la fabrication.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const fail = m => { console.error('build: ' + m); process.exit(1); };
const VENTE = process.argv.includes('--vente');
const STATS = process.argv.includes('--stats') ? process.argv[process.argv.indexOf('--stats') + 1] || '' : '';
if (STATS && (!VENTE || !/^https:\/\/[\w.-]+(\/[\w./-]*)?$/.test(STATS))) fail('--stats attend une adresse https://… et ne va qu\'avec --vente.');
const arg = n => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] || '' : '';
const COMPTES = arg('--comptes'), CLE = arg('--cle'), SORTIE = arg('--sortie'), CONF = arg('--confidentialite');
// http://127.0.0.1:<port> seulement pour les tests (tools/test-comptes.mjs, faux serveur sur la machine)
if (COMPTES && (!VENTE || !/^(https:\/\/[\w.-]+|http:\/\/127\.0\.0\.1:\d+)$/.test(COMPTES))) fail('--comptes attend l\'adresse https://<projet>.supabase.co et ne va qu\'avec --vente.');
if (COMPTES && !/^[\w.-]{20,}$/.test(CLE)) fail('--comptes demande aussi --cle <clé publique anon du projet Supabase>.');
if (CONF && (!COMPTES || !/^https:\/\/[\w.-]+(\/[\w./%#-]*)?$/.test(CONF))) fail('--confidentialite attend l\'adresse https://… de la politique de confidentialité, avec --comptes.');
if (SORTIE && process.argv.includes('--check')) fail('--sortie ne va pas avec --check.');
const GRATUIT = process.argv.includes('--gratuit'); // BIZ-55 : la version gratuite (les défis du jour, puis « À bientôt »)
if (GRATUIT && !VENTE) fail('--gratuit ne va qu\'avec --vente.');

const lines = readFileSync(join(src, 'index.html'), 'utf8').split('\n');
let pieces = 0;
function page(VENTE, APPAREIL) {
const used = new Set();
let out = '';
lines.forEach((line, i) => {
  const nl = i < lines.length - 1 ? '\n' : '';
  const only = /^@@(famille|vente|compte|appareil) (.*)$/.exec(line);
  if (only) { if ({ famille: !VENTE, vente: VENTE, compte: VENTE && !APPAREIL, appareil: APPAREIL }[only[1]]) out += only[2] + nl; return; }
  const m = /^@@include(-admin)? (\S+)$/.exec(line);
  if (!m) { out += line + nl; return; }
  if (m[1] && VENTE) { if (!existsSync(join(src, m[2]))) fail(`src/index.html ligne ${i + 1} : src/${m[2]} n'existe pas.`); used.add(m[2]); return; }
  m[1] = m[2];
  const f = join(src, m[1]);
  if (!existsSync(f)) fail(`src/index.html ligne ${i + 1} : src/${m[1]} n'existe pas.`);
  if (used.has(m[1])) fail(`src/${m[1]} est inclus deux fois.`);
  used.add(m[1]);
  const body = readFileSync(f, 'utf8');
  if (!body.endsWith('\n')) fail(`src/${m[1]} doit finir par un retour à la ligne.`);
  if (/^@@include /m.test(body)) fail(`src/${m[1]} contient un @@include : un seul niveau, dans src/index.html.`);
  out += body.slice(0, -1) + (i < lines.length - 1 ? '\n' : '');
});

if (STATS) {
  if (!out.includes("var TRK_URL='';")) fail("--stats : la ligne « var TRK_URL=''; » est introuvable (src/js/29-stats-beta.js).");
  out = out.replace("var TRK_URL='';", `var TRK_URL=${JSON.stringify(STATS)};`);
}
if (GRATUIT) {
  if (!out.includes('const MM_GRATUIT=false;')) fail('--gratuit : la ligne « const MM_GRATUIT=false; » est introuvable (src/index.html).');
  out = out.replace('const MM_GRATUIT=false;', 'const MM_GRATUIT=true;');
}
if (VENTE && !APPAREIL) {
  const blank = "const MM_COMPTES={url:'',cle:''};";
  if (!out.includes(blank)) fail(`--vente : la ligne « ${blank} » est introuvable (src/index.html).`);
  if (COMPTES) out = out.replace(blank, `const MM_COMPTES={url:${JSON.stringify(COMPTES)},cle:${JSON.stringify(CLE)}${CONF ? ',confidentialite:' + JSON.stringify(CONF) : ''}};`);
}
if (APPAREIL) {
  // l'empreinte du contenu chiffré : l'app sait ainsi, sans rien télécharger, si le sien est à jour (familles.js)
  const f = join(root, 'familles.json'), vide = "const MM_FAMILLES={h:''};";
  if (!out.includes(vide) || !out.includes('href="manifest.webmanifest"')) fail('familles.html : une ligne attendue est introuvable dans src/index.html.');
  const h = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).h : '';
  out = out.replace(vide, `const MM_FAMILLES={h:${JSON.stringify(h)}};`).replace('href="manifest.webmanifest"', 'href="familles.webmanifest"');
}
if (out.split('%%CSP%%').length !== 2) fail('la règle d\'accès « %%CSP%% » est introuvable, ou en double, dans src/index.html.');
out = out.replace('%%CSP%%', regle(VENTE, APPAREIL));
pieces = used.size;
return sansCommentaires(out);
}
// TEC-68 (31/12) : ce que la page a le droit de charger et d'appeler (Content-Security-Policy). Un texte piégé qui passerait
// un jour dans la page ne pourrait ni appeler un autre serveur, ni charger un script d'ailleurs. Chaque version n'appelle que
// ce dont elle a besoin : la famille, GitHub (synchronisation) et le dépôt des bugs (BIZ-61) ; l'essai des familles, le dépôt des bugs (BIZ-60) ; la vente, ses comptes et ses
// statistiques. Un nouveau service = une adresse à ajouter ici (tools/check-acces.mjs).
function regle(VENTE, APPAREIL) {
  const bugs = tag => (new RegExp(`^@@${tag} const MM_BUGS=\\{url:'(https://[\\w.-]+)?[\\w./-]*'\\};$`, 'm').exec(lines.join('\n')) || fail(`src/index.html : la ligne « @@${tag} const MM_BUGS={url:'…'}; » est introuvable ou mal écrite.`))[1];
  const ailleurs = (APPAREIL ? [bugs('appareil')] : VENTE ? [COMPTES, STATS && new URL(STATS).origin] : ['https://api.github.com', bugs('famille')]).filter(Boolean);
  return ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "media-src 'self' data: blob:", "font-src 'self' data:",
    ["connect-src 'self' data: blob:", ...ailleurs].join(' '), "object-src 'none'", "base-uri 'none'", "form-action 'none'"].join('; ');
}
// TEC-67 (31/12, campagne de test du CP, A22) : la page publiée portait 28 lignes de notes internes avec le prénom de
// l'enfant, et 258 Ko de commentaires. Ils restent dans src/ ; la page publiée n'a plus les commentaires qui occupent
// leurs propres lignes (// …, /* … */, <!-- … -->). Un commentaire en fin de ligne de code reste (une adresse « https:// »
// ressemble à un commentaire : on n'y touche pas).
function sansCommentaires(t) {
  const o = []; let fin = '';
  for (const ligne of t.split('\n')) {
    let s = ligne;
    if (fin) { const k = s.indexOf(fin); if (k < 0) continue; s = s.slice(k + fin.length); fin = ''; if (!s.trim()) continue; }
    const tr = s.trimStart(), marge = s.slice(0, s.length - tr.length);
    if (tr.startsWith('//')) continue;
    const bloc = tr.startsWith('/*') ? ['/*', '*/'] : tr.startsWith('<!--') ? ['<!--', '-->'] : null;
    if (bloc) { const k = tr.indexOf(bloc[1], bloc[0].length); if (k < 0) { fin = bloc[1]; continue; } const reste = tr.slice(k + bloc[1].length); if (!reste.trim()) continue; s = marge + reste.trimStart(); }
    o.push(s);
  }
  return o.join('\n');
}

const sorties = [[SORTIE ? resolve(SORTIE) : join(root, 'index.html'), page(VENTE, false)]];
if (!VENTE && !SORTIE) sorties.push([join(root, 'familles.html'), page(true, true)]);
for (const [target, out] of sorties) {
  const nom = SORTIE || (target.endsWith('familles.html') ? 'familles.html' : 'index.html');
  if (process.argv.includes('--check')) {
    const now = existsSync(target) ? readFileSync(target, 'utf8') : '';
    if (now !== out) fail(`${nom} ne correspond pas à src/. On modifie src/, jamais ${nom}, puis on lance « node tools/build.mjs ».`);
    console.log(`${nom} correspond à ses sources (${pieces} fichiers dans src/).`);
  } else {
    writeFileSync(target, out);
    console.log(`${nom} fabriqué à partir de ${pieces} fichiers de src/${VENTE ? ' (version vendue)' : ''}.`);
  }
}
