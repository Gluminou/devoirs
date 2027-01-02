// La version d'essai des familles (backlog TEC-54, Glums, 26 décembre 2026) : familles.html, familles.js, tools/familles.mjs.
// Avec un contenu et des codes inventés, rejoue dans Chromium ce que vit une famille, puis ce qui ne doit jamais arriver :
//  A. familles.json : ni le prénom, ni les listes de la classe, ni le manuel, ni un code n'y sont ; la page est bien la bonne ;
//  B. un mauvais code n'ouvre rien ; le bon ouvre, tapé en minuscules et sans tiret ; la progression reste après une
//     réouverture ; aucune adresse extérieure n'est appelée ; hors ligne, l'app s'ouvre encore ;
//  C. la copie de la progression : enregistrée, reprise après un effacement complet ; un autre fichier est refusé ;
//  D. un nouveau contenu arrive à la famille déjà entrée, sans toucher à sa progression, même si son code a été retiré ;
//  E. sur un appareil qui a la clé de l'app, ou la progression d'une autre version, familles.html ne lit et n'écrit rien ;
//  F. index.html : un appareil normal n'est pas touché ; un appareil d'essai retourne à familles.html ; avec une clé, la
//     progression d'essai est effacée avant toute synchronisation, le reste (la clé) demeure.
//   node tools/check-familles.mjs        (CHROME=/usr/bin/google-chrome hors de la CI)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [], ok = (v, m) => { if (!v) bad.push(m); };
const dir = mkdtempSync(join(tmpdir(), 'mm-familles-')), F = n => join(dir, n);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

/* ---------- A. le contenu chiffré ---------- */
const CODES = [{ n: 1, code: 'ABCD-2345' }, { n: 2, code: 'WXYZ-6789' }];
const contenu = titre => ({ reset: 'remise-' + titre, titre, child: 'Prénomsecret', flashcards: [{ t: 'Listesecrète' }], reading: [{ t: 'Manuelsecret' }] });
function chiffrer(titre, codes) {
  writeFileSync(F('contenu.json'), JSON.stringify(contenu(titre))); writeFileSync(F('codes.json'), JSON.stringify({ cle: Buffer.alloc(32, 7).toString('base64'), codes }));
  execFileSync(process.execPath, [join(root, 'tools/familles.mjs'), '--contenu', F('contenu.json'), '--fichier-codes', F('codes.json'), '--sortie', F('familles.json')]);
  return JSON.parse(readFileSync(F('familles.json'), 'utf8'));
}
let coffre = chiffrer('un', CODES);
{
  const brut = readFileSync(F('familles.json'), 'utf8'), vrai = readFileSync(join(root, 'familles.json'), 'utf8');
  ok(!/secr|ABCD|WXYZ|"cle"/.test(brut), 'A: familles.json montre le contenu, un code ou la clé');
  ok(Object.keys(JSON.parse(vrai)).join() === 'v,h,n,s,c,d' && JSON.parse(vrai).n >= 1500000, 'A: le familles.json du dépôt a une forme inattendue');
  const page = readFileSync(join(root, 'familles.html'), 'utf8');
  ok(page.includes('src="familles.js"') && page.includes('href="familles.webmanifest"') && !page.includes('src="comptes.js"') && !page.includes('MM_COMPTES='), 'A: familles.html n\'est pas la version des familles');
  ok(page.includes(`MM_FAMILLES={h:"${JSON.parse(vrai).h}"}`), 'A: familles.html ne connaît pas l\'empreinte de familles.json (node tools/build.mjs)');
  ok(!readFileSync(join(root, 'index.html'), 'utf8').includes('src="familles.js"'), 'A: index.html charge familles.js');
  const m = JSON.parse(readFileSync(join(root, 'familles.webmanifest'), 'utf8'));
  ok(m.start_url === './familles.html' && m.id !== './', 'A: l\'app installée ne s\'ouvrirait pas sur familles.html');
}

/* ---------- le site, avec ce contenu ---------- */
let coupe = false;
const srv = createServer((q, r) => {
  if (coupe) { q.socket.destroy(); return; }
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p === '/familles.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(readFileSync(join(root, 'familles.html'), 'utf8').replace(/MM_FAMILLES=\{h:"\w*"\}/, `MM_FAMILLES={h:"${coffre.h}"}`)); }
  if (p === '/familles.json') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify(coffre)); }
  const f = resolve(root, '.' + (p === '/' ? '/index.html' : p));
  if (!f.startsWith(root) || !existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
});
await new Promise(k => srv.listen(0, '127.0.0.1', k));
const base = `http://127.0.0.1:${srv.address().port}`, url = base + '/familles.html';
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});

// un appareil neuf ; graine = ce que son navigateur contient déjà
async function appareil(nom, { graine, sw = 'block' } = {}) {
  const ctx = await b.newContext({ serviceWorkers: sw, locale: 'fr-FR', viewport: { width: 820, height: 1180 }, acceptDownloads: true });
  const p = await ctx.newPage(), dehors = new Set();
  p.on('pageerror', e => bad.push(`${nom}: erreur JavaScript : ${e}`));
  ctx.on('request', q => { if (/^https?:/.test(q.url()) && !q.url().startsWith(base)) dehors.add(new URL(q.url()).host); });
  if (graine) { await p.goto(base + '/icon-192.png'); await p.evaluate(g => Object.entries(g).forEach(([k, v]) => localStorage.setItem(k, v)), graine); }
  return { ctx, p, dehors };
}
const tout = p => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
const verrou = p => p.evaluate(() => !!document.getElementById('mmfam'));
async function entrer(p, code) {
  await p.fill('#mmcode', code); await p.click('#mmfam button');
  await p.waitForFunction(() => !document.getElementById('mmfam') || document.querySelector('#mmfam .m').textContent, null, { timeout: 15000 });
  await p.waitForTimeout(500);
}
// la page est ouverte directement : la question pour adultes de l'Espace parents a ses propres vérifications
const ouvrirCopie = async p => {
  await p.evaluate(() => { const f = document.getElementById('ftue'); if (f) f.remove(); sessionStorage.setItem('mm.pgate', String(Date.now())); location.hash = '#compte'; });
  await p.waitForSelector('#fmsave', { state: 'attached', timeout: 5000 }).catch(() => bad.push('C: pas de page « Copie de la progression »'));
};
const touche = (p, s) => p.$eval(s, x => x.click());
const PROGRES = { 'devoirs.name': '"Lina"', 'devoirs.lvl.maths': '7', 'devoirs.ftue': '{"v":1}' };

try {
  /* ---------- B ---------- */
  const A = await appareil('B', { sw: 'allow' });
  await A.p.goto(url); await A.p.waitForSelector('#mmcode');
  // TEC-59 : un ordinateur montre le code seul ; un téléphone Android et un iPad expliquent d'abord l'installation, chacun la sienne
  ok(!/install|écran d'accueil|Chrome/i.test(await A.p.innerText('#mmfam')), 'B: sur un ordinateur, la page du code parle encore d\'installer l\'app');
  for (const [nom, userAgent, mot] of [['Android', 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36', /Dans Chrome/], ['iPad', 'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', /Dans Safari/]]) {
    const c = await b.newContext({ userAgent, locale: 'fr-FR', serviceWorkers: 'block' }), q = await c.newPage(); await q.goto(url); await q.waitForSelector('#mmcode');
    const t = await q.innerText('#mmfam'); ok(mot.test(t) && /écran d'accueil/.test(t), `B: ${nom} : l'installation n'est pas expliquée avant le code`); await c.close(); }
  await entrer(A.p, 'ABCD-2346');
  ok(await verrou(A.p) && /pas le bon/.test(await A.p.innerText('#mmfam .m')), 'B: un mauvais code ne dit pas qu\'il est refusé');
  ok(!(await tout(A.p))['devoirs-content'] && !(await tout(A.p))['mm.familles'], 'B: un mauvais code laisse quelque chose');
  await entrer(A.p, ' abcd2345 ');
  ok(!(await verrou(A.p)), 'B: le bon code n\'ouvre pas l\'app');
  let k = await tout(A.p);
  ok(JSON.parse(k['devoirs-content'] || '{}').titre === 'un', 'B: le contenu n\'est pas arrivé');
  ok(!/secr/.test(JSON.stringify(k)), 'B: le prénom, les listes ou le manuel sont arrivés');
  ok(await A.p.evaluate(() => !!document.getElementById('ftue')), 'B: le premier lancement ne s\'ouvre pas pour un nouvel enfant');
  await A.p.evaluate(g => Object.entries(g).forEach(([k, v]) => localStorage.setItem(k, v)), PROGRES);
  await A.p.reload(); await A.p.waitForTimeout(800); k = await tout(A.p);
  ok(!(await verrou(A.p)) && k['devoirs.name'] === '"Lina"' && k['devoirs.lvl.maths'] === '7', 'B: la progression ou l\'ouverture ne tient pas après une réouverture');
  // hors ligne : le service worker a gardé familles.html sous son propre nom
  await A.p.evaluate(() => navigator.serviceWorker.ready); await A.p.waitForTimeout(1500); await A.p.reload(); await A.p.waitForTimeout(1200);
  coupe = true; await A.p.reload({ timeout: 10000 }).catch(() => bad.push('B: hors ligne, familles.html ne s\'ouvre pas')); await A.p.waitForTimeout(800);
  ok(await A.p.evaluate(() => typeof MM_FAMILLES !== 'undefined' && !document.getElementById('mmfam') && !!document.querySelector('.mascot, #view > *')).catch(() => false), 'B: hors ligne, ce n\'est pas l\'app des familles qui s\'ouvre');
  coupe = false; await A.p.reload(); await A.p.waitForTimeout(500);
  ok(!A.dehors.size, 'B: une adresse extérieure est appelée : ' + [...A.dehors].join(', '));

  /* ---------- C ---------- */
  await ouvrirCopie(A.p);
  await A.p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true }); navigator.share = () => Promise.reject(new Error('panneau de partage')); }); // TEC-59 : un ordinateur range un fichier, même s'il sait partager
  const [dl] = await Promise.all([A.p.waitForEvent('download', { timeout: 5000 }), touche(A.p, '#fmsave')]); await dl.saveAs(F('copie.txt')); ok(/Téléchargements/.test(await A.p.innerText('#fmfb').catch(() => '') || await A.p.evaluate(() => document.getElementById('fmfb').textContent)), 'C: la page ne dit pas où la copie est rangée');
  const cp = JSON.parse(readFileSync(F('copie.txt'), 'utf8'));
  ok(cp.app === 'devoirs' && cp.data['devoirs.lvl.maths'] === '7' && !Object.keys(cp.data).some(x => !x.startsWith('devoirs.')), 'C: la copie n\'a pas la progression, ou a autre chose (code, contenu)');
  ok(Array.isArray(cp.journal) && cp.journal.some(x => x.e === 'session_debut') && !/Lina/.test(JSON.stringify(cp.journal)), 'C: la copie n\'a pas le journal d\'usage (TEC-55), ou il contient le surnom');
  await touche(A.p, '#fmdel'); ok((await tout(A.p))['devoirs.name'], 'C: « tout effacer » efface au premier toucher');
  await Promise.all([A.p.waitForNavigation({ timeout: 8000 }).catch(() => {}), touche(A.p, '#fmdel')]); await A.p.waitForTimeout(600);
  // (l'écran du code recommence un journal d'usage vide : devoirs-local.track)
  k = await tout(A.p); ok(await verrou(A.p) && !Object.keys(k).some(x => /^(devoirs[.-]|mm\.familles)/.test(x) && !/^devoirs-local\.track/.test(x)), 'C: « tout effacer » laisse : ' + Object.keys(k).join(', '));
  await entrer(A.p, 'WXYZ-6789'); await ouvrirCopie(A.p);
  await A.p.setInputFiles('#fmfile', { name: 'autre.txt', mimeType: 'text/plain', buffer: Buffer.from('bonjour') });
  await A.p.waitForFunction(() => /n'est pas une copie/.test(document.getElementById('fmfb').textContent), null, { timeout: 4000 }).catch(() => bad.push('C: un fichier quelconque n\'est pas refusé'));
  await A.p.setInputFiles('#fmfile', F('copie.txt')); await A.p.waitForSelector('#fmok', { state: 'attached', timeout: 4000 }).catch(() => bad.push('C: la copie n\'est pas proposée'));
  ok(!(await tout(A.p))['devoirs.name'], 'C: la copie remplace la progression avant la confirmation');
  await Promise.all([A.p.waitForNavigation({ timeout: 8000 }).catch(() => {}), touche(A.p, '#fmok')]); await A.p.waitForTimeout(800);
  k = await tout(A.p);
  ok(k['devoirs.name'] === '"Lina"' && k['devoirs.lvl.maths'] === '7' && !(await verrou(A.p)), 'C: la copie n\'est pas revenue');
  ok(!(k['devoirs-local.track'] || '').includes(cp.journal[0].s), 'C: reprendre une copie ramène son journal d\'usage');
  ok(/avant-restauration/.test(k['mm.familles.bk'] || ''), 'C: ce qui était là avant la copie n\'est pas gardé');

  /* ---------- D ---------- */
  coffre = chiffrer('deux', CODES);
  await A.p.goto(url); await A.p.waitForFunction(() => /"deux"/.test(localStorage.getItem('devoirs-content')), null, { timeout: 15000 }).catch(() => bad.push('D: le nouveau contenu n\'arrive pas'));
  await A.p.waitForTimeout(1000); k = await tout(A.p);
  ok(k['devoirs.name'] === '"Lina"' && k['devoirs.lvl.maths'] === '7' && JSON.parse(k['mm.familles']).h === coffre.h, 'D: le nouveau contenu touche à la progression');
  coffre = chiffrer('trois', CODES.slice(0, 1)); await A.p.goto('about:blank'); await A.p.goto(url); await A.p.waitForTimeout(3000); k = await tout(A.p);
  ok(!(await verrou(A.p)) && k['devoirs.lvl.maths'] === '7' && /"deux"/.test(k['devoirs-content']), 'D: un code retiré ferme le jeu d\'une famille déjà entrée');
  await A.ctx.close();

  /* ---------- E ---------- */
  const taches = [['clé', { 'gsync.key': 'cle-inventee', 'devoirs.lvl.maths': '9' }], ['clé propre à l\'app', { 'gsync.key.devoirs': 'cle-inventee' }], ['autre progression', { 'devoirs.lvl.maths': '9', 'devoirs.name': '"Autre"' }], ['autre enfant', { 'devoirs.@abcd.name': '"Autre"' }]].map(async ([nom, graine]) => {
    const D = await appareil('E', { graine }); await D.p.goto(url); await D.p.waitForTimeout(1000);
    ok(await D.p.evaluate(() => !!document.getElementById('mmnon') && !document.getElementById('mmfam')), `E: ${nom} : la page ne refuse pas de s'ouvrir`);
    ok(JSON.stringify(await tout(D.p)) === JSON.stringify(Object.fromEntries(Object.entries(graine).sort(([a], [c]) => a < c ? -1 : 1))), `E: ${nom} : la page a écrit sur cet appareil`);
    ok(!D.dehors.size, `E: ${nom} : une adresse extérieure est appelée`); await D.ctx.close();
  });

  /* ---------- F ---------- */
  const essai = { ...PROGRES, 'devoirs-content': '{}', 'mm.familles': '{"code":"ABCD2345","h":"x"}', 'mm.familles.bk': '[]', 'devoirs.@abcd.lvl.maths': '3' };
  taches.push((async () => { const D = await appareil('F1', { graine: essai }); await D.p.goto(base + '/'); await D.p.waitForTimeout(1500);
    ok(D.p.url().startsWith(url) && (await tout(D.p))['devoirs.lvl.maths'] === '7', 'F: un appareil d\'essai ne retourne pas à familles.html, ou y perd sa progression'); await D.ctx.close(); })());
  taches.push((async () => { // GitHub est remplacé par un serveur muet : rien ne part vraiment, et on lit ce qui serait parti
    const D = await appareil('F2', { graine: { ...essai, 'gsync.key': 'cle-inventee' } }), corps = [];
    await D.ctx.route(/api\.github\.com/, r => { corps.push(r.request().postData() || ''); r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }); });
    await D.p.goto(base + '/'); await D.p.waitForTimeout(2500); const k = await tout(D.p);
    ok(k['gsync.key'] === 'cle-inventee' && !k['mm.familles'] && !k['mm.familles.bk'] && k['devoirs.lvl.maths'] === undefined && k['devoirs.name'] === undefined && !k['devoirs.@abcd.lvl.maths'], 'F: avec une clé, la progression d\'essai reste sur l\'appareil');
    ok(!corps.some(x => /Lina/.test(x) || /Lina/.test(Buffer.from((JSON.parse(x || '{}').content || ''), 'base64').toString())), 'F: la progression d\'essai est partie dans la synchronisation'); await D.ctx.close(); })());
  taches.push((async () => { const graine = { 'devoirs.name': '"Vraie"', 'devoirs.lvl.maths': '9', 'devoirs-content': '{}', 'gsync.key': 'cle-inventee' }, D = await appareil('F3', { graine });
    await D.ctx.route(/api\.github\.com/, r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
    await D.p.goto(base + '/'); await D.p.waitForTimeout(1200); const k = await tout(D.p);
    ok(new URL(D.p.url()).pathname === '/' && Object.keys(graine).every(x => k[x] === graine[x]), 'F: un appareil normal est touché'); await D.ctx.close(); })());
  await Promise.all(taches);
} finally { await b.close(); srv.close(); rmSync(dir, { recursive: true, force: true }); }

if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Version d\'essai des familles : code, hors ligne, copie, nouveau contenu et barrières avec l\'app de tous les jours vérifiés.');
