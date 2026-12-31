// Statistiques de la bêta (backlog BIZ-05) : le serveur serveur-stats/worker.js et l'envoi de l'app (src/js/29-stats-beta.js).
// Sans Cloudflare : le Worker tourne ici avec une fausse base D1 en mémoire, et la page (index.html, Chromium) lui
// envoie son journal par une adresse simulée. Échoue quand
//  - la liste CHAMPS du serveur diffère de TRACK dans l'app (un événement serait jeté, ou un champ de trop gardé),
//  - le serveur garde un événement, un champ ou un texte hors des règles, accepte un lot invalide, répond sans CORS,
//    écoute un site hors de ORIGINE, dépasse ses limites du jour (TEC-68),
//    donne son rapport sans la clé, ou n'efface pas ce qui a plus de 25 mois,
//  - la page envoie quoi que ce soit sans adresse (version de la famille), envoie les événements du profil d'essai,
//    envoie deux fois le même événement, perd des événements après un échec, ou envoie quand l'interrupteur est coupé.
//   node tools/test-serveur-stats.mjs
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import worker, { CHAMPS, LIMITES } from '../serveur-stats/worker.js';

const root = resolve(new URL('..', import.meta.url).pathname);
const bad = [];
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 1. CHAMPS = TRACK
const socle = readFileSync(resolve(root, 'src/js/01-socle.js'), 'utf8');
const lit = socle.slice(socle.indexOf('const TRACK={') + 'const TRACK='.length, socle.indexOf('};', socle.indexOf('const TRACK={')) + 1);
const TRACK = Function('return ' + lit.replace(/\/\/[^\n]*/g, ''))();
if (!eq(Object.keys(TRACK).sort(), Object.keys(CHAMPS).sort())) bad.push('CHAMPS (serveur) et TRACK (app) n\'ont pas les mêmes événements');
for (const e of Object.keys(TRACK)) if (!eq(TRACK[e], CHAMPS[e])) bad.push(`champs de ${e} : app ${JSON.stringify(TRACK[e])}, serveur ${JSON.stringify(CHAMPS[e])}`);

// 2. the Worker with a fake D1
function fakeDB() {
  const rows = [], log = [], wait = [], compte = new Map();
  const stmt = (sql, a = []) => ({
    sql, a, bind: (...x) => stmt(sql, x),
    first: async () => { if (!/^INSERT INTO compteurs/.test(sql)) throw Error(sql); const k = a[0] + ' ' + a[1]; compte.set(k, (compte.get(k) || 0) + a[2]); return { n: compte.get(k) }; },
    all: async () => ({ results: /FROM attente/.test(sql) ? wait.slice() : [] }),
    run: async () => { log.push([sql, a]);
      if (/INTO attente/.test(sql)) { if (!wait.some(w => w.email === a[0])) wait.push({ email: a[0], enfants: a[1], classe: a[2], langue: a[3], jour: a[4] }); return {}; }
      if (/^DELETE FROM compteurs/.test(sql)) { for (const k of compte.keys()) if (k.slice(0, 10) < a[0]) compte.delete(k); return {}; }
      if (/^DELETE FROM attente/.test(sql)) { const i = wait.findIndex(w => w.email === a[0]); if (i >= 0) wait.splice(i, 1); return {}; }
      if (/^DELETE/.test(sql)) { const before = rows.length; for (let i = rows.length - 1; i >= 0; i--) if (rows[i].recu < a[0]) rows.splice(i, 1); return { meta: { changes: before - rows.length } }; } return {}; },
  });
  return {
    rows, log, wait, compte, prepare: sql => stmt(sql),
    batch: async list => list.map(s => {
      if (/^INSERT OR IGNORE/.test(s.sql)) {
        const [recu, install, version, t, session, e, champs] = s.a;
        if (!rows.some(r => r.install === install && r.session === session && r.t === t && r.e === e && r.champs === champs)) rows.push({ recu, install, version, t, session, e, champs });
        return {};
      }
      return { results: [{ n: 1 }] };
    }),
  };
}
const env = { DB: fakeDB(), ORIGINE: 'https://beta.example', RAPPORT: 'cle-secrete' };
const call = (method, path, body, headers = {}) => worker.fetch(new Request('https://stats.test' + path, { method, body, headers: { ...(method === 'POST' || method === 'OPTIONS' ? { Origin: 'https://beta.example' } : {}), ...headers } }), env);
const now = Math.floor(Date.now() / 1000);
const lot = {
  app: 'devoirs', v: '4.114.0', id: '0123456789abcdef', ev: [
    { t: now, s: 'aabbccdd', e: 'session_debut', v: '4.114.0', app: 'tablette', j: 3 },
    { t: now + 1, s: 'aabbccdd', e: 'reponse', c: 'maths', k: 'add:3+4', r: 1, sec: 4.26, m: 'test', name: 'Chloé' },
    { t: now + 2, s: 'aabbccdd', e: 'pas_un_evenement', c: 'maths' },
    { t: now + 3, s: 'pas-hex', e: 'ecran', p: 'maths' },
    { t: now + 4, s: 'aabbccdd', e: 'ecran', p: 'x'.repeat(200) },
    { t: 99, s: 'aabbccdd', e: 'ecran', p: 'trop vieux' },
  ],
};
let r = await call('POST', '/', JSON.stringify(lot));
if (r.status !== 204) bad.push('lot valide : réponse ' + r.status);
if (r.headers.get('Access-Control-Allow-Origin') !== 'https://beta.example') bad.push('pas d\'en-tête CORS pour l\'origine de la bêta');
const rows = env.DB.rows;
if (rows.length !== 3) bad.push(`lot : ${rows.length} lignes gardées au lieu de 3 (session_debut, reponse, ecran)`);
const rep = rows.find(x => x.e === 'reponse');
if (!rep || rep.champs.includes('Chlo') || !eq(JSON.parse(rep.champs), { c: 'maths', k: 'add:3+4', r: 1, sec: 4.3, m: 'test' })) bad.push('reponse : champs mal nettoyés ' + (rep && rep.champs));
const ecr = rows.find(x => x.e === 'ecran');
if (!ecr || JSON.parse(ecr.champs).p.length !== 80) bad.push('ecran : texte non coupé à 80 caractères');
if (rows.some(x => !/^\d{4}-\d\d-\d\d$/.test(x.recu))) bad.push('recu doit être un jour, pas une heure');
await call('POST', '/', JSON.stringify(lot));
if (rows.length !== 3) bad.push('le même lot reçu deux fois est gardé deux fois');
for (const [why, body] of [['JSON illisible', '{'], ['mauvaise app', JSON.stringify({ ...lot, app: 'autre' })], ['id invalide', JSON.stringify({ ...lot, id: 'Chloé' })]]) {
  r = await call('POST', '/', body); if (r.status !== 400) bad.push(`${why} : réponse ${r.status} au lieu de 400`);
}
r = await call('POST', '/', 'x'.repeat(100_001)); if (r.status !== 413) bad.push('lot trop gros accepté');
r = await call('OPTIONS', '/'); if (r.status !== 204 || !r.headers.get('Access-Control-Allow-Methods')) bad.push('OPTIONS (pré-vérification CORS) refusée');
r = await call('GET', '/rapport'); if (r.status !== 401) bad.push('rapport donné sans clé');
r = await call('GET', '/rapport', null, { Authorization: 'Bearer cle-secrete' }); if (r.status !== 200) bad.push('rapport refusé avec la clé : ' + r.status);
// the beta waiting list (BIZ-07)
const ins = (o, h) => call('POST', '/attente', JSON.stringify(o), h);
r = await ins({ email: ' Parent@Exemple.fr ', enfants: 9, classe: 'CP', langue: 'en', nom: 'Chloé' }, { Origin: 'https://beta.example' });
if (r.status !== 204) bad.push('attente : inscription refusée ' + r.status);
await ins({ email: 'parent@exemple.fr', enfants: 1 });
if (env.DB.wait.length !== 1 || !eq(env.DB.wait[0], { email: 'parent@exemple.fr', enfants: 6, classe: 'CP', langue: 'en', jour: env.DB.wait[0].jour })) bad.push('attente : ligne mal nettoyée ou doublée ' + JSON.stringify(env.DB.wait));
for (const e of ['pas-une-adresse', 'a@b', '<x>@y.fr']) { r = await ins({ email: e }); if (r.status !== 400) bad.push(`attente : adresse « ${e} » acceptée`); }
r = await call('GET', '/attente'); if (r.status !== 401) bad.push('attente : liste donnée sans clé');
r = await call('GET', '/attente', null, { Authorization: 'Bearer cle-secrete' });
if (r.status !== 200 || (await r.json()).length !== 1) bad.push('attente : liste refusée avec la clé');
r = await call('DELETE', '/attente?email=parent@exemple.fr'); if (r.status !== 401 || env.DB.wait.length !== 1) bad.push('attente : retrait sans clé');
await call('DELETE', '/attente?email=PARENT@exemple.fr', null, { Authorization: 'Bearer cle-secrete' });
if (env.DB.wait.length) bad.push('attente : retrait avec la clé sans effet');
const env3 = { ...env, ORIGINE: 'https://beta.example, https://page.example' };
r = await worker.fetch(new Request('https://stats.test/attente', { method: 'OPTIONS', headers: { Origin: 'https://page.example' } }), env3);
if (r.headers.get('Access-Control-Allow-Origin') !== 'https://page.example') bad.push('CORS : la page de présentation (2e origine) refusée');
// TEC-68: only the sites of ORIGINE may send, and never without a limit
const gardes = env.DB.rows.length;
for (const [why, e, h] of [['un autre site', env, { Origin: 'https://ailleurs.example' }], ['sans origine', env, {}], ['origine « null »', env, { Origin: 'null' }],
  ['ORIGINE absente', { ...env, ORIGINE: undefined }, { Origin: 'https://beta.example' }], ['ORIGINE « * »', { ...env, ORIGINE: '*' }, { Origin: 'https://ailleurs.example' }]])
  for (const [method, path, body] of [['POST', '/', JSON.stringify({ ...lot, id: 'ffffffffffffffff' })], ['POST', '/attente', JSON.stringify({ email: 'x@exemple.fr' })], ['OPTIONS', '/']]) {
    r = await worker.fetch(new Request('https://stats.test' + path, { method, body, headers: h }), e);
    if (r.status !== 403 || r.headers.get('Access-Control-Allow-Origin')) bad.push(`${why} : ${method} ${path} répond ${r.status} au lieu de 403`);
  }
if (env.DB.rows.length !== gardes || env.DB.wait.length) bad.push('un envoi refusé a quand même été gardé');
{ // two requests at once: each answer carries its own site
  const deux = await Promise.all(['https://beta.example', 'https://page.example'].map(o => worker.fetch(new Request('https://stats.test/', { method: 'POST', body: JSON.stringify(lot), headers: { Origin: o } }), env3).then(x => x.headers.get('Access-Control-Allow-Origin') === o)));
  if (deux.includes(false)) bad.push('CORS : deux envois en même temps mélangent leurs sites'); }
{ const e = { ...env, DB: fakeDB() }, envoi = (id, n, d) => worker.fetch(new Request('https://stats.test/', { method: 'POST', headers: { Origin: 'https://beta.example' }, body: JSON.stringify({ ...lot, id, ev: Array.from({ length: n }, (_, i) => ({ t: now - d * 1000 - i, s: 'aabbccdd', e: 'ecran', p: 'maths' })) }) }), e).then(x => x.status);
  const s = []; for (let i = 0; i <= LIMITES.installation / 500; i++) s.push(await envoi('aaaaaaaaaaaaaaaa', 500, i));
  if (s.slice(0, -1).some(x => x !== 204) || s.at(-1) !== 429) bad.push('limite par installation : réponses ' + s.join(' '));
  if (e.DB.rows.length !== LIMITES.installation) bad.push(`limite par installation : ${e.DB.rows.length} lignes gardées`);
  if (await envoi('bbbbbbbbbbbbbbbb', 10, 0) !== 204) bad.push('la limite d\'une installation en bloque une autre');
  const jour = new Date().toISOString().slice(0, 10); e.DB.compte.set(jour + ' total', LIMITES.total);
  if (await envoi('cccccccccccccccc', 1, 0) !== 429) bad.push('limite totale du jour non appliquée');
  e.DB.compte.set(jour + ' attente', LIMITES.attente);
  r = await worker.fetch(new Request('https://stats.test/attente', { method: 'POST', headers: { Origin: 'https://beta.example' }, body: JSON.stringify({ email: 'a@exemple.fr' }) }), e);
  if (r.status !== 429 || e.DB.wait.length) bad.push('limite de la liste d\'attente non appliquée');
  e.DB.compte.set('2020-01-01 total', 5); await worker.scheduled({}, e);
  if ([...e.DB.compte.keys()].some(k => k < jour)) bad.push('la tâche de nuit n\'efface pas les compteurs'); }
env.DB.rows.push({ recu: '2020-01-01', install: 'x', version: '', t: 1, session: 'x', e: 'ecran', champs: '{}' });
await worker.scheduled({}, env);
if (env.DB.rows.some(x => x.recu === '2020-01-01')) bad.push('la tâche de nuit n\'efface pas les lignes de plus de 25 mois');
if (env.DB.rows.length !== 3) bad.push('la tâche de nuit a effacé des lignes récentes');

// 3. the page, sending to the Worker through a simulated address
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const env2 = { DB: fakeDB(), ORIGINE: 'https://beta.example' };
let posts = 0, fail = false;
// the family page may only call GitHub (tools/check-acces.mjs); here it plays the beta
const ctx = await b.newContext({ bypassCSP: true });
await ctx.route('https://stats.test/**', async rt => {
  posts++;
  if (fail) return rt.abort();
  // the page is a file (its origin is « null »): it speaks as the beta's site, and the answer is given back to it
  const q = rt.request(), res = await worker.fetch(new Request(q.url(), { method: q.method(), body: q.postData(), headers: { Origin: 'https://beta.example' } }), env2);
  return rt.fulfill({ status: res.status, headers: { ...Object.fromEntries(res.headers), 'access-control-allow-origin': res.headers.get('access-control-allow-origin') === 'https://beta.example' ? 'null' : '' }, body: res.status === 204 ? '' : await res.text() });
});
const net = [];
const p = await ctx.newPage(), errs = [];
p.on('pageerror', e => errs.push(String(e)));
p.on('request', q => { const u = q.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !/^https:\/\/fonts\./.test(u)) net.push(u); });
await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
await p.waitForTimeout(300);
const wait = () => p.waitForTimeout(400);
const step = async (what, fn) => { await p.evaluate(fn); await wait(); };
await step('famille', () => { track('ecran', { p: 'maths' }); trkSend(); });
if (net.length || posts) bad.push('version de la famille (TRK_URL vide) : la page a envoyé ' + (net[0] || posts));
await step('bêta', () => { TRK_URL = 'https://stats.test/'; trkSend(); });
const n1 = env2.DB.rows.length;
if (posts !== 1 || n1 < 2) bad.push(`bêta : ${posts} envoi(s), ${n1} lignes reçues`);
await step('rien de neuf', () => trkSend());
if (posts !== 1) bad.push('bêta : un envoi sans événement nouveau');
await step('nouveaux', () => { track('ecran', { p: 'album' }); track('ecran', { p: 'garderobe' }); trkSend(); });
if (env2.DB.rows.length !== n1 + 2) bad.push(`bêta : ${env2.DB.rows.length - n1} lignes nouvelles au lieu de 2`);
fail = true;
await step('coupure', () => { track('ecran', { p: 'perdu?' }); trkSend(); });
fail = false;
await step('reprise', () => trkSend());
if (!env2.DB.rows.some(x => x.champs.includes('perdu?'))) bad.push('bêta : un événement perdu après un échec d\'envoi');
const before = posts;
await step('interrupteur', () => { localStorage.setItem('devoirs-local.track.off', '1'); trkSend(); localStorage.removeItem('devoirs-local.track.off'); });
if (posts !== before) bad.push('bêta : envoi alors que l\'interrupteur des parents est coupé');
await step('essai', () => { const l = JSON.parse(localStorage.getItem('devoirs-local.track')); l.push({ t: Math.floor(Date.now() / 1000) + 5, s: 'deadbeef', e: 'ecran', p: 'essai', x: 1 }); localStorage.setItem('devoirs-local.track', JSON.stringify(l)); trkSend(); });
if (env2.DB.rows.some(x => x.champs.includes('essai'))) bad.push('bêta : un événement du profil d\'essai (x:1) envoyé');
const dup = new Set(env2.DB.rows.map(x => JSON.stringify(x))).size !== env2.DB.rows.length;
if (dup) bad.push('bêta : un événement reçu deux fois');
errs.forEach(e => bad.push('erreur de la page : ' + e));
await b.close();
if (bad.length) { console.error('test-serveur-stats : ' + bad.length + ' problème(s)\n - ' + bad.join('\n - ')); process.exit(1); }
console.log(`test-serveur-stats : OK (serveur aligné sur TRACK, ${Object.keys(TRACK).length} événements ; la page n'envoie rien sans adresse, ${env2.DB.rows.length} lignes reçues en bêta, sans doublon)`);
