// Envoie le contenu des matières (content.json du dépôt privé devoirs-data) dans la table « contenu » du serveur des
// comptes (BIZ-03, serveur-comptes/LISEZMOI.md). Les familles connectées le reçoivent à leur prochaine ouverture.
// La clé secrète (service_role ou sb_secret_…) reste sur l'ordinateur : jamais dans l'app, jamais dans un dépôt.
//   SUPABASE_URL=https://<projet>.supabase.co SUPABASE_SECRET=<clé secrète> node tools/envoyer-contenu.mjs ../devoirs-data/content.json
import { readFileSync } from 'node:fs';

const [file] = process.argv.slice(2), url = (process.env.SUPABASE_URL || '').replace(/\/+$/, ''), key = process.env.SUPABASE_SECRET || '';
if (!file || !/^https:\/\/[\w.-]+$/.test(url) || !key) { console.error('Usage : SUPABASE_URL=https://… SUPABASE_SECRET=… node tools/envoyer-contenu.mjs <content.json>'); process.exit(1); }
const o = JSON.parse(readFileSync(file, 'utf8')); // un fichier cassé ne part pas
delete o.bugs; // BIZ-61 : le code de dépôt de l'app de tous les jours reste chez Glums
const v = JSON.stringify(o);
const h = { apikey: key, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' };
if (/^eyJ/.test(key)) h.Authorization = 'Bearer ' + key; // ancienne clé service_role (JWT) ; une clé sb_secret_… passe seule
const r = await fetch(url + '/rest/v1/contenu?on_conflict=id', { method: 'POST', headers: h, body: JSON.stringify({ id: 'devoirs-content', v }) });
if (!r.ok) { console.error(`Refusé (${r.status}) : ${await r.text()}`); process.exit(1); }
console.log(`Contenu envoyé (${Math.round(v.length / 1024)} Ko). Les appareils le prennent à leur prochaine ouverture.`);
