// Les clés du programme chiffré (TEC-78, Glums, 2 janvier 2027 ; src/coque.js, tools/publier.mjs).
//
// Chaque famille, et l'app de tous les jours, a sa paire de clés ECDH P-256. La clé publique sert à chiffrer, sur GitHub,
// sans aucun secret ; la clé privée, seule, ouvre. Elles sont dans le dépôt privé devoirs-data :
//   coffre-cles.json     toutes les paires ;
//   app-cle.json         la clé privée de l'app de tous les jours, que l'iPad va chercher avec sa clé GitHub
//                        (la même dans devoirs-essai, pour l'espace de test).
// Ici, coffre.json n'a que les clés publiques et, pour chaque famille, sa clé privée chiffrée par son code (comme familles.json).
//
//   node tools/coffre.mjs            crée les paires manquantes et réécrit coffre.json si les codes ont changé (avant chaque
//                                    version : tools/release.json). Sans ../devoirs-data à côté, ne fait rien.
//   --prive D --sortie F             autres chemins (tests)
// Retirer une famille : enlever son code de familles-codes.json, relancer, publier. Son app ne reçoit plus les nouvelles versions.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createCipheriv, pbkdf2Sync, randomBytes, createHash, webcrypto } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), arg = (n, d) => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d;
const prive = arg('--prive', join(root, '..', 'devoirs-data')), sortie = arg('--sortie', join(root, 'coffre.json')), TOURS = 1500000;
const fCodes = join(prive, 'familles-codes.json'), fCles = join(prive, 'coffre-cles.json'), fApp = join(prive, 'app-cle.json');
if (!existsSync(fCodes)) { console.log('coffre.json : pas de devoirs-data à côté de ce dépôt, rien à faire.'); process.exit(0); }
const codes = JSON.parse(readFileSync(fCodes, 'utf8')).codes, cles = existsSync(fCles) ? JSON.parse(readFileSync(fCles, 'utf8')) : { familles: {} };
const b64 = b => Buffer.from(b).toString('base64'), propre = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '');
let neuf = 0;
const paire = async () => { neuf++; const p = await webcrypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), pub = await webcrypto.subtle.exportKey('raw', p.publicKey);
  return { id: createHash('sha256').update(Buffer.from(pub)).digest('hex').slice(0, 12), pub: b64(pub), k: b64(await webcrypto.subtle.exportKey('pkcs8', p.privateKey)) }; };
if (!cles.app) cles.app = await paire();
for (const { n } of codes) if (!cles.familles[n]) cles.familles[n] = await paire();
if (neuf) writeFileSync(fCles, JSON.stringify(cles, null, 1) + '\n');
const app = JSON.stringify({ id: cles.app.id, k: cles.app.k }) + '\n';
if (!existsSync(fApp) || readFileSync(fApp, 'utf8') !== app) { writeFileSync(fApp, app); console.log('app-cle.json écrit : à pousser dans devoirs-data ET devoirs-essai avant de publier.'); }
// l'empreinte dit si quelque chose a changé, sans rien dire des codes (elle dépend des clés privées)
const h = createHash('sha256').update(JSON.stringify([TOURS, cles.app, codes.map(c => [c.n, propre(c.code), cles.familles[c.n]])])).digest('hex').slice(0, 16);
if (existsSync(sortie) && JSON.parse(readFileSync(sortie, 'utf8')).h === h) { console.log(`coffre.json est à jour (${codes.length} codes).`); process.exit(0); }
const sel = randomBytes(16);
const familles = codes.map(({ n, code }) => { const f = cles.familles[n], i = randomBytes(12), a = createCipheriv('aes-256-gcm', pbkdf2Sync(propre(code), sel, TOURS, 32, 'sha256'), i);
  return { n, id: f.id, pub: f.pub, i: b64(i), k: b64(Buffer.concat([a.update(JSON.stringify({ id: f.id, k: f.k })), a.final(), a.getAuthTag()])) }; });
writeFileSync(sortie, JSON.stringify({ v: 1, h, n: TOURS, s: b64(sel), app: { id: cles.app.id, pub: cles.app.pub }, familles }, null, 1) + '\n');
console.log(`coffre.json écrit : ${familles.length} familles et l'app de tous les jours.`);
