// Le contenu des matières pour la version d'essai des familles (backlog TEC-54, familles.html et familles.js).
//
// familles.html est publique, comme tout ce dépôt : le contenu y est donc chiffré, et chaque famille l'ouvre avec son code.
// Les codes et la clé restent dans le dépôt privé devoirs-data (familles-codes.json : {cle, codes:[{n, code}]}).
// Mêmes retraits que tools/essai.mjs : ni prénom, ni listes de la classe, ni pages du manuel.
//
//   node tools/familles.mjs                 réécrit familles.json si le contenu ou les codes ont changé (avant chaque version :
//                                           tools/release.json). Sans ../devoirs-data à côté, ne fait rien.
//   node tools/familles.mjs --codes 8       ajoute des codes jusqu'à en avoir 8, puis réécrit familles.json
//   node tools/familles.mjs --empreintes    donne le SQL qui fait connaître les familles au serveur des bugs (BIZ-60) : leur
//                                           numéro et l'empreinte du code, jamais le code. À rejouer après de nouveaux codes.
//   --contenu F --fichier-codes F --sortie F   autres chemins (tests)
//
// Retirer un code : l'enlever de familles-codes.json et relancer. La famille déjà entrée garde son jeu.
// Après un changement : node tools/build.mjs (l'empreinte du contenu est écrite dans familles.html).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomInt, createHash, pbkdf2Sync, createCipheriv } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), prive = join(root, '..', 'devoirs-data');
const arg = (n, d) => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d;
const fContenu = arg('--contenu', join(prive, 'content.json')), fCodes = arg('--fichier-codes', join(prive, 'familles-codes.json')), fSortie = arg('--sortie', join(root, 'familles.json'));
const TOURS = 1500000, LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans 0 O 1 I L : un parent les confond
if (!existsSync(fContenu)) { console.log('familles.json : pas de devoirs-data à côté de ce dépôt, rien à faire.'); process.exit(0); }

const voulus = +arg('--codes', 0);
let secret = existsSync(fCodes) ? JSON.parse(readFileSync(fCodes, 'utf8')) : null;
if (voulus) {
  secret = secret || { cle: randomBytes(32).toString('base64'), codes: [] };
  const tire = k => Array.from({ length: k }, () => LETTRES[randomInt(LETTRES.length)]).join('');
  while (secret.codes.length < voulus) secret.codes.push({ n: Math.max(0, ...secret.codes.map(c => c.n)) + 1, code: `${tire(4)}-${tire(4)}` });
  writeFileSync(fCodes, JSON.stringify(secret, null, 1) + '\n');
}
if (!secret || !secret.codes.length) { console.error(`familles.json : ${fCodes} introuvable ou vide (node tools/familles.mjs --codes 8, ou mettre devoirs-data à jour).`); process.exit(1); }

if (process.argv.includes('--empreintes')) {
  const l = secret.codes.map(x => `(${+x.n}, '${createHash('sha256').update('mm-bug|' + x.code.toUpperCase().replace(/[^A-Z0-9]/g, '')).digest('hex')}')`);
  // la famille 0 : l'app de tous les jours (BIZ-61), son code est dans le contenu privé (« bugs »)
  const zero = JSON.parse(readFileSync(fContenu, 'utf8')).bugs; if (zero) l.unshift(`(0, '${createHash('sha256').update('mm-bug|' + zero).digest('hex')}')`);
  console.log(`insert into public.familles (n, h) values\n  ${l.join(',\n  ')}\non conflict (n) do update set h = excluded.h;`); process.exit(0);
}

const c = JSON.parse(readFileSync(fContenu, 'utf8'));
c.child = ''; c.flashcards = []; c.reading = [];
delete c.bugs; // BIZ-61 : le code de dépôt de l'app de tous les jours
delete c.reset; // « repartir de zéro » concerne la progression de Chloé : jamais celle d'une famille
const texte = JSON.stringify(c);
// l'empreinte dit si le contenu ou les codes ont changé, sans rien en dire (elle dépend de la clé, secrète)
const h = createHash('sha256').update(TOURS + secret.cle).update(texte).update(secret.codes.map(x => x.code).join()).digest('hex').slice(0, 16);
if (existsSync(fSortie) && JSON.parse(readFileSync(fSortie, 'utf8')).h === h) { console.log(`familles.json est à jour (${secret.codes.length} codes).`); process.exit(0); }

const chiffre = (cle, clair) => { const i = randomBytes(12), a = createCipheriv('aes-256-gcm', cle, i), x = Buffer.concat([a.update(clair), a.final(), a.getAuthTag()]); return [i.toString('base64'), x.toString('base64')]; };
const cle = Buffer.from(secret.cle, 'base64'), sel = randomBytes(16);
const codes = secret.codes.map(({ code }) => { const [i, k] = chiffre(pbkdf2Sync(code.toUpperCase().replace(/[^A-Z0-9]/g, ''), sel, TOURS, 32, 'sha256'), cle); return { i, k }; });
const [i, x] = chiffre(cle, Buffer.from(texte, 'utf8'));
writeFileSync(fSortie, JSON.stringify({ v: 1, h, n: TOURS, s: sel.toString('base64'), c: codes, d: { i, x } }) + '\n');
console.log(`familles.json écrit : ${codes.length} codes, ${Math.round(x.length / 1024)} Ko. Puis node tools/build.mjs.`);
