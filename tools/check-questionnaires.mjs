// Les questionnaires de l'essai des familles (backlog BIZ-59, Glums, 2 janvier 2027) : src/js/68-questionnaires.js.
// Dans familles.html, avec un contenu et un code inventés :
//  A. les quatre moments s'ouvrent quand il faut, un par jour ; une famille qui jouait déjà commence au moment atteint ;
//  B. le parent : pastille, carte, réponses gardées à chaque toucher, texte envoyé complet, rien ne reste à envoyer ensuite ;
//  C. l'enfant : seulement après une victoire de cette ouverture, jamais après une défaite, « Plus tard » une seule fois,
//     et jamais tant qu'une de ses phrases n'a pas sa voix ;
//  D. index.html : rien de tout cela n'apparaît, devoirs.avis n'y est jamais écrit.
//   node tools/check-questionnaires.mjs [--images dossier]        (CHROME=/usr/bin/google-chrome hors de la CI)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [], ok = (v, m) => { if (!v) bad.push(m); };
const IMG = process.argv.includes('--images') ? process.argv[process.argv.indexOf('--images') + 1] : '';
const dir = mkdtempSync(join(tmpdir(), 'mm-avis-')), F = n => join(dir, n);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
writeFileSync(F('contenu.json'), JSON.stringify({ titre: 'un' })); writeFileSync(F('codes.json'), JSON.stringify({ cle: Buffer.alloc(32, 7).toString('base64'), codes: [{ n: 1, code: 'ABCD-2345' }] }));
execFileSync(process.execPath, [join(root, 'tools/familles.mjs'), '--contenu', F('contenu.json'), '--fichier-codes', F('codes.json'), '--sortie', F('familles.json')]);
const coffre = JSON.parse(readFileSync(F('familles.json'), 'utf8'));
const srv = createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p === '/familles.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(readFileSync(join(root, 'familles.html'), 'utf8').replace(/MM_FAMILLES=\{h:"\w*"\}/, `MM_FAMILLES={h:"${coffre.h}"}`)); }
  if (p === '/familles.json') { r.writeHead(200, { 'Content-Type': 'application/json' }); return r.end(JSON.stringify(coffre)); }
  const f = resolve(root, '.' + p);
  if (!f.startsWith(root) || !existsSync(f) || p === '/') { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
});
await new Promise(k => srv.listen(0, '127.0.0.1', k));
const base = `http://127.0.0.1:${srv.address().port}`;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const jour = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
let num = 0; const combat = (win, d = 0) => ({ id: 't' + (++num), d: jour(d), a: 'maths', ok: win ? 12 : 4, n: 15, lvl: 0, win });
const TIPS = ['home:acts', 'home:swipe', 'defis'];
const PROFIL = { 'devoirs.lang': '"fr"', 'devoirs.name': '"Lina"', 'devoirs.ftue': '{"done":"2026-01-01"}', 'devoirs.avatar': '{"genre":"f"}', 'devoirs.lvl.maths': '0', 'devoirs.guide': JSON.stringify(TIPS) };

// une famille : son code tapé, puis ce que l'enfant a déjà joué
async function famille(nom, plus = {}, { muet = true, vue = { width: 820, height: 1180 }, page = 'familles.html', tactile = true } = {}) {
  const ctx = await b.newContext({ serviceWorkers: 'block', locale: 'fr-FR', viewport: vue, hasTouch: tactile, isMobile: tactile });
  const p = await ctx.newPage(); p.on('pageerror', e => bad.push(`${nom}: erreur JavaScript : ${e}`));
  await p.addInitScript(m => { window.AVIS_MUET = m; window.__envois = []; navigator.share = o => { window.__envois.push(o.text); return window.__refus ? Promise.reject(Object.assign(new Error(), { name: 'AbortError' })) : Promise.resolve(); }; }, muet);
  await p.goto(`${base}/${page}`);
  if (page === 'familles.html') { await p.waitForSelector('#mmcode'); await p.fill('#mmcode', 'ABCD-2345'); await p.click('#mmfam button'); await p.waitForSelector('#mmfam', { state: 'detached', timeout: 15000 }); await p.waitForTimeout(300); }
  await p.evaluate(g => Object.entries(g).forEach(([k, v]) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))), { ...PROFIL, ...plus });
  await p.reload(); await p.waitForTimeout(1100);
  return { ctx, p };
}
const avis = p => p.evaluate(() => JSON.parse(localStorage.getItem('devoirs.avis')));
const etapes = async p => Object.keys(((await avis(p)) || { e: {} }).e).join();
// un combat fini pendant cette ouverture, puis le retour à l'accueil
const joue = async (p, t, ms = 2600) => { await p.evaluate(t => { const l = JSON.parse(localStorage.getItem('devoirs.tests') || '[]'); store.set('devoirs.tests', [...l, t]); location.hash = '#perso'; }, t); await p.waitForTimeout(250); await p.evaluate(() => { location.hash = '#'; }); await p.waitForTimeout(ms); };
const enfant = p => p.evaluate(() => !!document.getElementById('avisenf'));
const vient = p => p.waitForSelector('#avisenf', { timeout: 6000 }).then(() => true, () => false); // une question attendue
const pastille = p => p.evaluate(() => (document.querySelector('#parbtn .avn') || {}).textContent || '');
const photo = async (p, n) => { if (IMG) { await p.waitForTimeout(600); await p.screenshot({ path: join(IMG, n + '.png') }); } };
const parents = async p => { await p.evaluate(() => { sessionStorage.setItem('mm.pgate', String(Date.now())); location.hash = '#espace'; }); await p.waitForTimeout(400); };
const deborde = p => p.evaluate(() => { const e = document.getElementById('avisenf'); return e ? e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 : document.documentElement.scrollWidth > innerWidth + 1; });

try {
  /* ---------- A et C : une famille neuve, jour après jour ---------- */
  const N = await famille('neuve'), p = N.p;
  ok(await etapes(p) === '' && await pastille(p) === '', 'A: un questionnaire avant le premier monstre battu');
  await joue(p, combat(false)); ok(!(await enfant(p)) && await etapes(p) === '', 'C: une question après une défaite');
  await joue(p, combat(true)); ok(await etapes(p) === '1' && await pastille(p) === '1', 'A: le premier monstre battu n\'ouvre pas l\'étape 1 : ' + await etapes(p));
  ok(await vient(p), 'C: l\'enfant n\'est pas interrogé après sa victoire'); await photo(p, 'enfant-1');
  await p.click('#avkno'); await p.waitForTimeout(500); ok(!(await enfant(p)), 'C: « Plus tard » ne ferme pas');
  for (let i = 0; i < 5; i++) await joue(p, combat(true), 300); await p.waitForTimeout(2400);
  ok(!(await enfant(p)), 'C: la question revient le même jour'); ok(await etapes(p) === '1', 'A: deux étapes le même jour');
  // le lendemain : cinq monstres battus, l'étape 2
  const recule = n => p.evaluate(({ n }) => { const f = s => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); }, A = JSON.parse(localStorage.getItem('devoirs.avis')); A.d0 = f(A.d0); Object.values(A.e).forEach(x => { x.d = f(x.d); if (x.late) x.late = f(x.late); }); localStorage.setItem('devoirs.avis', JSON.stringify(A)); }, { n });
  await recule(1); await p.reload(); await p.waitForTimeout(3200);
  ok(await etapes(p) === '1,2' && await pastille(p) === '2', 'A: l\'étape 2 ne s\'ouvre pas le lendemain : ' + await etapes(p) + ' / ' + await pastille(p));
  ok(!(await enfant(p)), 'C: une question dès l\'ouverture de l\'app');
  await joue(p, combat(true)); ok(await vient(p), 'C: pas de question à l\'étape 2');
  await p.click('#avkok'); await p.waitForTimeout(500); ok(await p.isDisabled('#avks'), 'C: on passe sans répondre'); await p.click('.avkg button:nth-child(3)'); await photo(p, 'enfant-2'); ok(!(await deborde(p)), 'C: l\'écran de l\'enfant déborde (4 images)');
  await p.click('#avks'); await p.waitForTimeout(400); await p.click('.avkg button:nth-child(2)'); await photo(p, 'enfant-3'); ok(!(await deborde(p)), 'C: l\'écran de l\'enfant déborde (6 images)');
  await p.click('#avks'); await p.waitForTimeout(400); await p.click('.avkg button:nth-child(1)'); await photo(p, 'enfant-4'); await p.click('#avks'); await p.waitForTimeout(3400);
  ok(!(await enfant(p)) && JSON.stringify((await avis(p)).e[2].c.a) === '[[2],[1],[0]]', 'C: les réponses de l\'enfant ne sont pas gardées');

  /* ---------- B : le parent ---------- */
  await parents(p); await photo(p, 'parent-1'); ok(/premiers pas/.test(await p.innerText('.avc')), 'B: la carte ne commence pas par la première étape');
  await p.click('.avc .btn'); await p.waitForTimeout(400);
  await p.click('#avgo'); ok(/au moins une/.test(await p.innerText('#avko')) && !(await avis(p)).e[1].p, 'B: un questionnaire vide part');
  await p.click('[data-q="0"][data-j="1"]'); await p.click('[data-q="0"][data-j="0"]'); await p.click('[data-q="2"][data-j="1"]'); await p.click('[data-q="2"][data-j="3"]');
  await p.reload(); await p.waitForTimeout(900); ok(await p.$eval('[data-q="0"][data-j="0"]', x => x.getAttribute('aria-pressed')) === 'true', 'B: une réponse touchée est perdue en quittant la page');
  await p.fill('#avmot', 'Très bien <b>'); ok(!(await deborde(p)), 'B: la page du parent déborde');
  await p.evaluate(() => { window.__refus = true; }); await p.click('#avgo'); await p.waitForTimeout(400);
  ok(/gardées/.test(await p.innerText('.avfin')) && !(await avis(p)).sent, 'B: un partage annulé compte comme envoyé');
  await p.evaluate(() => { window.__refus = false; }); await p.click('#avgo'); await p.waitForTimeout(400);
  const t = await p.evaluate(() => window.__envois.at(-1)); if (IMG) writeFileSync(join(IMG, 'envoi.txt'), t);
  ok(/facile \? Oui\n/.test(t) && /bloquée \? Comprendre la consigne, Toucher au bon endroit/.test(t) && /Très bien <b>/.test(t) && /préfères \? Les mini-jeux/.test(t), 'B: le texte envoyé n\'est pas complet :\n' + t);
  ok(!/Lina/.test(t), 'B: le surnom est dans le texte envoyé'); ok(/Merci/.test(await p.innerText('.avfin')) && (await avis(p)).sent, 'B: pas de merci après l\'envoi'); await photo(p, 'parent-3');
  await p.click('#avnext'); await p.waitForTimeout(400); await p.click('[data-q="0"][data-j="0"]'); await photo(p, 'parent-2'); await p.click('#avnon'); await p.waitForTimeout(400);
  ok(!(await p.$('.avc')), 'B: la carte reste après « Je ne souhaite pas répondre »');
  // une semaine, puis quatre : les étapes 3 et 4
  await recule(7); await p.evaluate(() => { location.hash = '#'; }); await p.waitForTimeout(600); ok(await etapes(p) === '1,2,3', 'A: pas d\'étape 3 après une semaine');
  await parents(p); await p.evaluate(() => { location.hash = '#espace/avis'; }); await p.waitForTimeout(500); await photo(p, 'parent-4');
  await recule(21); await p.evaluate(() => { location.hash = '#'; }); await p.waitForTimeout(600); ok(await etapes(p) === '1,2,3,4', 'A: pas d\'étape 4 après un mois');
  await N.ctx.close();

  await Promise.all([
    // une famille qui jouait déjà depuis dix jours commence à l'étape 3, et un téléphone affiche tout
    (async () => { const V = await famille('ancienne', { 'devoirs.tests': [combat(true, 10), combat(true, 9)] }, { vue: { width: 375, height: 667 } });
      ok(await etapes(V.p) === '3', 'A: une famille qui jouait déjà reçoit : ' + await etapes(V.p)); await joue(V.p, combat(true)); ok(await vient(V.p), 'C: pas de question sur téléphone'); await V.p.click('#avkok').catch(() => {}); await V.p.waitForTimeout(500); await photo(V.p, 'tel-1'); ok(!(await deborde(V.p)), 'C: l\'écran de l\'enfant déborde sur téléphone');
      await parents(V.p); ok(!(await enfant(V.p)), 'C: la question reste par-dessus une autre page'); await photo(V.p, 'tel-2'); await V.p.evaluate(() => { location.hash = '#espace/avis'; }); await V.p.waitForTimeout(400); ok(!(await deborde(V.p)), 'B: la page du parent déborde sur téléphone'); await V.ctx.close(); })(),
    // l'iPad couché : tout tient
    (async () => { const V = await famille('couché', { 'devoirs.tests': Array.from({ length: 5 }, () => combat(true, 1)) }, { vue: { width: 1180, height: 820 } }); await joue(V.p, combat(true)); await vient(V.p); await V.p.click('#avkok'); await V.p.waitForTimeout(400); await V.p.click('.avkg button'); await V.p.click('#avks'); await V.p.waitForTimeout(500); await photo(V.p, 'couche'); ok(!(await deborde(V.p)), 'C: l\'écran de l\'enfant déborde sur un iPad couché'); await V.ctx.close(); })(),
    // sans les voix, l'enfant n'est pas interrogé (sauf si elles sont toutes enregistrées), le parent oui
    (async () => { const V = await famille('sans voix', {}, { muet: false }); await joue(V.p, combat(true)); const voix = await V.p.evaluate(() => avisVoix()); ok(await enfant(V.p) === voix, 'C: une question sans sa voix'); ok(await pastille(V.p) === '1', 'B: pas de pastille sans les voix'); console.log(voix ? 'Les phrases de l\'enfant ont toutes leur voix.' : '⚠️ Les phrases de l\'enfant n\'ont pas encore leur voix : son questionnaire reste caché.'); await V.ctx.close(); })(),
    // un ordinateur copie le texte
    (async () => { const V = await famille('ordinateur', { 'devoirs.tests': [combat(true)] }, { tactile: false, vue: { width: 1280, height: 800 } }); await V.ctx.grantPermissions(['clipboard-read', 'clipboard-write']); await parents(V.p); await V.p.click('.avc .btn'); await V.p.waitForTimeout(300); await V.p.click('[data-q="0"][data-j="0"]'); await V.p.click('#avgo'); await V.p.waitForTimeout(500);
      ok(/copiées/.test(await V.p.innerText('.avfin')) && /Étape 1/.test(await V.p.evaluate(() => navigator.clipboard.readText())), 'B: sur un ordinateur, le texte n\'est pas copié'); await V.ctx.close(); })(),
    /* ---------- D ---------- */
    (async () => { const V = await famille('index', { 'gsync.key': 'cle-inventee', 'devoirs.tests': [combat(true, 30)] }, { page: 'index.html' }); await V.p.route('https://**', r => r.abort()); await joue(V.p, combat(true)); ok(!(await enfant(V.p)) && await pastille(V.p) === '' && (await avis(V.p)) === null, 'D: un questionnaire apparaît dans index.html'); await parents(V.p); ok(!(await V.p.$('.avc')), 'D: la carte apparaît dans index.html'); await V.ctx.close(); })()]);
} catch (e) { bad.push('arrêt : ' + e.stack.split('\n').slice(0, 4).join('\n')); }
await b.close(); srv.close(); rmSync(dir, { recursive: true, force: true });
if (bad.length) { console.error(`${bad.length} problème(s) :\n` + bad.join('\n')); process.exit(1); }
console.log('Questionnaires des familles : quatre moments, parents et enfant, rien dans index.html.');
