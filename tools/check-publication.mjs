// Le site publié (TEC-78, Glums, 2 janvier 2027 : aucun moyen de copier le code sans accès). Avec des codes et un contenu
// inventés, fabrique le site (tools/publier.mjs) puis rejoue dans Chromium :
//  A. ce qu'un inconnu peut lire : ni script de l'app, ni source, ni note, ni code ; une famille n'ouvre pas la porte d'une autre ;
//     la marque dit de quelle famille vient une copie ;
//  B. une famille : mauvais code, bon code, réouverture, hors ligne, nouvelle version, réseau coupé pendant une publication,
//     code retiré, « tout effacer » ; une famille entrée avant le chiffrement garde sa progression sans rien taper ;
//  C. l'app de tous les jours : clé demandée, refusée, acceptée ; un appareil déjà relié (l'iPad) n'a rien à faire ; hors ligne ;
//     clé du programme changée ; un navigateur sans DecompressionStream (iPadOS 16.3 et avant).
//   ESBUILD=<dossier avec node_modules/esbuild> CHROME=/usr/bin/google-chrome node tools/check-publication.mjs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdtempSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
const root = resolve(new URL('..', import.meta.url).pathname), bad = [], ok = (v, m) => { if (!v) bad.push(m); };
const PARTIE = process.env.PARTIE, dir = process.env.SITE || mkdtempSync(join(tmpdir(), 'mm-site-')), F = n => join(dir, n), node = (...a) => execFileSync(process.execPath, a, { stdio: ['ignore', 'pipe', 'inherit'] }).toString();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const CODES = [{ n: 1, code: 'ABCD-2345' }, { n: 2, code: 'WXYZ-6789' }];
const CONTENU = { titre: 'un', child: 'x', flashcards: [], reading: [] };
function prive(codes) { mkdirSync(F('prive'), { recursive: true }); writeFileSync(F('prive/familles-codes.json'), JSON.stringify({ cle: Buffer.alloc(32, 7).toString('base64'), codes })); writeFileSync(F('contenu.json'), JSON.stringify(CONTENU)); }
function site(nom) {
  node(join(root, 'tools/familles.mjs'), '--contenu', F('contenu.json'), '--fichier-codes', F('prive/familles-codes.json'), '--sortie', F('familles.json'));
  node(join(root, 'tools/coffre.mjs'), '--prive', F('prive'), '--sortie', F('coffre.json'));
  node(join(root, 'tools/publier.mjs'), F(nom), '--coffre', F('coffre.json'), '--familles', F('familles.json'), '--sans-medias', '--clair', F(nom + '-clair'));
  return { dir: F(nom), coffre: JSON.parse(readFileSync(F('coffre.json'), 'utf8')), cle: readFileSync(F('prive/app-cle.json'), 'utf8'), v: readdirSync(join(F(nom), 'p'))[0].split(/[-.]/)[1] };
}
// Les parties ne se partagent rien (chacune son serveur et son navigateur) : elles tournent ensemble.
if (!PARTIE) {
  prive(CODES); const un = site('un'); writeFileSync(F('coffre-un.json'), readFileSync(F('coffre.json'))); prive(CODES.slice(0, 1)); const deux = site('deux'); writeFileSync(F('sites.json'), JSON.stringify({ un, deux }));
  const codes = await Promise.all(['A', 'B', 'B2', 'C'].map(x => new Promise(k => spawn(process.execPath, [new URL(import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, PARTIE: x, SITE: dir } }).on('close', k))));
  rmSync(dir, { recursive: true, force: true }); if (codes.some(Boolean)) process.exit(1);
  console.log('Site publié : rien de lisible sans accès, familles et app de tous les jours s\'ouvrent, hors ligne et mises à jour comprises.'); process.exit(0);
}
const { un, deux } = JSON.parse(readFileSync(F('sites.json'), 'utf8')); let la = un;

/* ---------- A ---------- */
const lisible = []; (function voir(d, r) { for (const e of readdirSync(d, { withFileTypes: true })) e.isDirectory() ? voir(join(d, e.name), r + e.name + '/') : lisible.push(r + e.name); })(un.dir, '');
const ATTENDU = /^(index\.html|familles\.html|familles\.json|version\.json|sw\.js|robots\.txt|(familles|manifest)\.webmanifest|icon-[\w-]+\.png|fonts\/[\w-]+\.woff2|flags\/[\w-]+\.svg|p\/[0-9a-f]{12}-[0-9a-f]{12}\.mm)$/;
ok(!lisible.some(f => !ATTENDU.test(f)), 'A: fichiers inattendus : ' + lisible.filter(f => !ATTENDU.test(f)).slice(0, 5));
{
  const clair = lisible.filter(f => /\.(html|js|json|webmanifest)$/.test(f) && f !== 'familles.json').map(f => readFileSync(join(un.dir, f), 'utf8')).join('\n');
  const mots = [...readFileSync(join(root, 'src/js/10-combats.js'), 'utf8').matchAll(/^function (\w{6,})/gm)].map(m => m[1]); ok(mots.length > 10, 'A: contrôle à revoir');
  ok(!mots.some(m => clair.includes(m)) && !/Glums|Chlo[eé]|ABCD|WXYZ|@coque|TEC-\d/.test(clair), 'A: une page publique montre du programme, une note ou un code');
  ok(readFileSync(join(un.dir + '-clair', 'index.html'), 'utf8').includes(mots[0]), 'A: le programme n\'est pas dans la page à chiffrer');
  for (const f of lisible.filter(f => f.endsWith('.mm'))) { const b = readFileSync(join(un.dir, f)), n = new Set(b.subarray(0, 4096)).size; ok(n === 256 && !b.includes('function') && !b.includes('<script'), `A: ${f} n'est pas chiffré`); }
}

const MIME = f => TYPES[extname(f)] || 'application/octet-stream';
let coupe = false, sansMM = false;
const srv = createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/devoirs/, '') || '/';
  if (coupe || (sansMM && p.endsWith('.mm'))) { q.socket.destroy(); return; }
  const n = p === '/' ? '/index.html' : p, f = [join(la.dir, n), /^\/(art|voix)\/.*\.(webp|mp3|svg|png)$/.test(n) && join(root, n)].find(f => f && existsSync(f));
  if (!f) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': MIME(f) }); r.end(readFileSync(f));
});
await new Promise(k => srv.listen(0, '127.0.0.1', k));
const base = `http://127.0.0.1:${srv.address().port}/devoirs/`, url = base + 'familles.html';
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function appareil(nom, { graine, sw = 'block', jetons = {}, vieux } = {}) {
  const ctx = await b.newContext({ serviceWorkers: sw, locale: 'fr-FR', viewport: { width: 820, height: 1180 } }), p = await ctx.newPage();
  p.on('pageerror', e => bad.push(`${nom}: erreur JavaScript : ${e}`));
  const D = { ctx, p, api: 0, jetons, cle: () => la.cle };
  await ctx.route(/api\.github\.com/, r => { const j = (r.request().headers().authorization || '').replace(/^(Bearer|token) /i, ''); if (!/app-cle\.json/.test(r.request().url())) return r.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
    D.api++; const s = D.jetons[j] || 401; r.fulfill({ status: s, contentType: 'application/json', body: s === 200 ? D.cle() : '{}' }); });
  if (vieux) await p.addInitScript(() => { delete window.DecompressionStream; });
  if (graine) { await p.goto(base + 'icon-192.png'); await p.evaluate(g => Object.entries(g).forEach(([k, v]) => localStorage.setItem(k, v)), graine); }
  return D;
}
const LT = () => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])), tout = p => p.evaluate(LT).catch(() => joue(p).then(() => p.evaluate(LT))); // l'app peut se recharger une fois, quand son contenu arrive
const joue = (p, ms = 15000) => p.waitForFunction(() => window.MM_BOOTED === true && !document.getElementById('mmfam') && !!document.getElementById('view'), null, { timeout: ms }).then(() => p.waitForTimeout(400)).then(() => true, () => false);
const ecranCode = (p, ms = 15000) => p.waitForSelector('#mmcode', { timeout: ms }).then(() => true, () => false);
const version = p => p.evaluate(async () => (await (await caches.open('mmprog')).keys()).map(q => q.url.split('-').pop().split('.')[0]).join());
const PROGRES = { 'devoirs.name': '"Lina"', 'devoirs.lvl.maths': '7', 'devoirs.ftue': '{"v":1}' };
const garde = k => k['devoirs.name'] === '"Lina"' && k['devoirs.lvl.maths'] === '7';

// une famille n'ouvre pas la porte d'une autre, et la marque désigne la bonne
async function A() {
  const D = await appareil('A'); await D.p.goto(url); await ecranCode(D.p); await D.p.fill('#mmcode', 'WXYZ-6789'); await D.p.click('#mmfam button'); ok(await joue(D.p), 'A: le code 2 n\'ouvre pas');
  const page = await D.p.evaluate(() => '<style>' + [...document.querySelectorAll('style')].map(s => s.textContent).sort((a, b) => b.length - a.length)[0] + '</style>'); writeFileSync(F('copie.html'), page);
  const dit = node(join(root, 'tools/marque.mjs'), F('copie.html'), '--coffre', F('coffre-un.json')); ok(/^famille 2 : (9\d|100) %/.test(dit) && !/\n.*: [89]\d %/.test(dit.split('\n').slice(1).join('\n')), 'A: la marque ne désigne pas la famille 2 : ' + dit);
  const k = JSON.parse((await tout(D.p))['mm.familles.cle']), autre = un.coffre.familles[0].id;
  await D.p.evaluate(([i, k]) => { localStorage.setItem('mm.familles.cle', JSON.stringify({ id: i, k })); return caches.delete('mmprog'); }, [autre, k.k]); await D.p.goto(url);
  ok(!(await joue(D.p, 3000)) || JSON.parse((await tout(D.p))['mm.familles.cle']).id !== autre, 'A: la clé d\'une famille ouvre la porte d\'une autre'); await D.ctx.close();
}
const taches = [];
/* ---------- B ---------- */
async function B() {
  const A = await appareil('B', { sw: 'allow' }), p = A.p;
  await p.goto(url); ok(await ecranCode(p), 'B: pas d\'écran du code');
  await p.fill('#mmcode', 'ABCD-2346'); await p.click('#mmfam button'); await p.waitForFunction(() => document.querySelector('#mmfam .m').textContent, null, { timeout: 9000 }).catch(() => {});
  ok(/pas le bon/.test(await p.innerText('#mmfam .m')) && !Object.keys(await tout(p)).some(x => /^mm|content/.test(x)), 'B: un mauvais code n\'est pas refusé net');
  await p.fill('#mmcode', ' abcd2345 '); await p.click('#mmfam button');
  await p.waitForFunction(() => localStorage.getItem('devoirs-content'), null, { timeout: 15000 }).catch(() => {}); ok(await joue(p), 'B: le bon code n\'ouvre pas l\'app');
  let k = await tout(p); ok(JSON.parse(k['devoirs-content'] || '{}').titre === 'un' && JSON.parse(k['mm.familles']).code === 'ABCD2345', 'B: le contenu n\'est pas arrivé');
  await p.evaluate(g => Object.entries(g).forEach(([k, v]) => localStorage.setItem(k, v)), PROGRES); await p.reload(); ok(await joue(p) && garde(await tout(p)), 'B: réouverture');
  ok(await p.evaluate(async () => (await fetch('changelog.json?v=1')).ok && Array.isArray(await (await fetch('changelog.json')).json()) && (await fetch('voix/index.json?t=1')).ok && !!(await (await fetch('hors-ligne.json')).json()).voix), 'B: une liste rangée dans le programme ne répond pas');
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(1200); await p.reload(); await joue(p); await p.waitForTimeout(800);
  coupe = true; await p.reload({ timeout: 10000 }).catch(() => {}); ok(await joue(p) && garde(await tout(p)), 'B: hors ligne, l\'app ne s\'ouvre pas'); coupe = false;
  la = deux; sansMM = true; await p.reload(); ok(await joue(p) && (await version(p)) === un.v, 'B: réseau coupé pendant une publication, la version d\'avant ne s\'ouvre pas');
  sansMM = false; await p.reload(); ok(await joue(p) && (await version(p)) === deux.v && garde(await tout(p)), 'B: la nouvelle version n\'arrive pas, ou l\'ancienne reste');
  ok(await p.evaluate(async () => { for (const n of await caches.keys()) for (const q of await (await caches.open(n)).keys()) if (/(?<!\/sw)\.js$/.test(new URL(q.url).pathname)) return false; return true; }), 'B: un script en clair reste dans la réserve');
  await p.evaluate(() => { const f = document.getElementById('ftue'); if (f) f.remove(); sessionStorage.setItem('mm.pgate', String(Date.now())); location.hash = '#compte'; }); await p.waitForSelector('#fmdel', { state: 'attached', timeout: 5000 });
  await p.$eval('#fmdel', x => x.click()); await p.$eval('#fmdel', x => x.click()); ok(await ecranCode(p) && !Object.keys(await tout(p)).some(x => /^(devoirs[.-](?!local\.track)|mm\.familles)/.test(x)), 'B: « tout effacer » laisse quelque chose'); await A.ctx.close();
}
async function B2() {
  // code retiré (famille 2, absente du deuxième site) : la dernière version reçue se joue encore
  la = un; const R = await appareil('B3'); await R.p.goto(url); await ecranCode(R.p); await R.p.fill('#mmcode', 'WXYZ6789'); await R.p.click('#mmfam button'); await R.p.waitForFunction(() => localStorage.getItem('devoirs-content'), null, { timeout: 15000 }).catch(() => {}); ok(await joue(R.p), 'B: code 2');
  la = deux; await R.p.reload(); ok(await joue(R.p), 'B: un code retiré ferme le jeu d\'une famille déjà entrée');
  const N = await appareil('B4'); await N.p.goto(url); await ecranCode(N.p); await N.p.fill('#mmcode', 'WXYZ6789'); await N.p.click('#mmfam button'); await N.p.waitForFunction(() => document.querySelector('#mmfam .m').textContent, null, { timeout: 9000 }).catch(() => {}); ok(/pas le bon/.test(await N.p.innerText('#mmfam .m')), 'B: un code retiré ouvre encore un nouvel appareil');
  await R.ctx.close(); await N.ctx.close(); la = un;
  // entrée avant le chiffrement : son code est là, sa progression aussi
  const V = await appareil('B2', { graine: { ...PROGRES, 'devoirs-content': JSON.stringify(CONTENU), 'mm.familles': JSON.stringify({ code: 'ABCD2345', h: un.coffre.h }) } }); await V.p.goto(url);
  ok(await joue(V.p) && garde(await tout(V.p)) && (await tout(V.p))['mm.familles.cle'], 'B: une famille déjà entrée doit retaper son code, ou perd sa progression'); await V.ctx.close();
  const X = await appareil('B5', { graine: { ...PROGRES, 'devoirs-content': '{}', 'mm.familles': '{"code":"VIEUXCODE","h":"x"}' } }); await X.p.goto(url); ok(await ecranCode(X.p), 'B: code renouvelé : pas d\'écran du code');
  await X.p.waitForFunction(() => document.querySelector('#mmfam .m').textContent, null, { timeout: 9000 }).catch(() => {}); await X.p.fill('#mmcode', 'ABCD-2345'); await X.p.click('#mmfam button'); ok(await joue(X.p) && garde(await tout(X.p)) && JSON.parse((await tout(X.p))['mm.familles']).code === 'ABCD2345', 'B: un code renouvelé fait perdre la progression'); await X.ctx.close();
}
/* ---------- C ---------- */
async function C() {
  const pas = p => p.waitForSelector('.as-lock input[name=k]', { timeout: 15000 }).then(() => true, () => false);
  const N = await appareil('C', { jetons: { bonne: 200, autre: 404 } }), p = N.p; await p.goto(base); ok(await pas(p), 'C: un appareil neuf ne demande pas de clé'); ok(!N.api, 'C: GitHub appelé sans clé');
  for (const [j, mot] of [['fausse', /refusée/], ['autre', /pas accès/]]) { await p.fill('input[name=k]', j); await p.click('.as-lock button'); await p.waitForFunction(m => new RegExp(m).test((document.querySelector('.as-lock .e') || {}).textContent), mot.source, { timeout: 8000 }).catch(() => {}); ok(mot.test(await p.innerText('.as-lock')) && !(await tout(p))['gsync.key'], `C: clé « ${j} » mal refusée`); }
  await p.fill('input[name=k]', 'bonne'); await p.click('.as-lock button'); ok(await joue(p), 'C: la bonne clé n\'ouvre pas'); const k = await tout(p); ok(k['gsync.key.devoirs'] === 'bonne' && k['mm.cle'], 'C: les clés ne sont pas gardées'); await N.ctx.close();
  // l'iPad : déjà relié
  const graine = { ...PROGRES, 'devoirs-content': JSON.stringify(CONTENU), 'gsync.key': 'bonne' }, I = await appareil('C2', { graine, sw: 'allow', jetons: { bonne: 200 } }); await I.p.goto(base); ok(await joue(I.p) && garde(await tout(I.p)) && I.api === 1, 'C: un appareil déjà relié ne s\'ouvre pas tout seul');
  await I.p.reload(); ok(await joue(I.p) && I.api === 1, 'C: la clé du programme est redemandée à chaque ouverture');
  await I.p.evaluate(() => navigator.serviceWorker.ready); await I.p.waitForTimeout(1200); await I.p.reload(); await joue(I.p); await I.p.waitForTimeout(800); I.cle = () => '{}';
    coupe = true; await I.p.reload({ timeout: 10000 }).catch(() => {}); ok(await joue(I.p) && garde(await tout(I.p)), 'C: hors ligne, l\'app ne s\'ouvre pas'); coupe = false;
    I.cle = () => la.cle; await I.p.evaluate(() => { const c = JSON.parse(localStorage.getItem('mm.cle')); localStorage.setItem('mm.cle', JSON.stringify({ id: 'aaaaaaaaaaaa', k: c.k })); return caches.delete('mmprog'); }); await I.p.reload(); ok(await joue(I.p) && I.api === 2, 'C: clé du programme changée : l\'appareil ne la reprend pas'); await I.ctx.close();
    const H = await appareil('C3', { graine, jetons: { bonne: 200 }, vieux: true }); await H.p.goto(base); ok(await joue(H.p, 30000), 'C: sans DecompressionStream, l\'app ne s\'ouvre pas'); await H.ctx.close();
    const E = await appareil('C4', { graine: { ...PROGRES, 'devoirs-content': JSON.stringify(CONTENU), 'mm.familles': JSON.stringify({ code: 'ABCD2345', h: '' }) } }); await E.p.goto(base); ok(await joue(E.p) && E.p.url().startsWith(url), 'C: un appareil d\'essai ne retourne pas à familles.html'); await E.ctx.close();
    const G = await appareil('C5', { graine: { 'gsync.key': 'x' } }); await G.p.goto(url); ok(await G.p.waitForSelector('#mmnon', { timeout: 8000 }).then(() => true, () => false) && !(await G.p.$('#mmcode')), 'C: familles.html s\'ouvre sur un appareil qui a la clé'); await G.ctx.close();
}
try { await ({ A, B, B2, C })[PARTIE](); } finally { await b.close(); srv.close(); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
