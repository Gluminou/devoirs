// TEC-68 (31/12) : la règle d'accès de la page (Content-Security-Policy, écrite par tools/build.mjs). Sur les trois versions
// (famille, essai des familles, vente) : l'app fait le tour de ses écrans, sons et voix sans que rien soit refusé ; une adresse
// inconnue (appel, image, script) est refusée ; chaque version n'appelle que les services dont elle a besoin.
//   node tools/check-acces.mjs        (CHROME=/usr/bin/google-chrome hors de la CI)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [], dir = mkdtempSync(join(tmpdir(), 'mm-acces-'));
const COMPTES = 'https://essai.supabase.co', STATS = 'https://stats.example';
execFileSync(process.execPath, [join(root, 'tools/build.mjs'), '--vente', '--comptes', COMPTES, '--cle', 'cle-publique-inventee-1234', '--stats', STATS + '/', '--sortie', join(dir, 'vente.html')]);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = p === '/vente.html' ? join(dir, 'vente.html') : resolve(root, '.' + p);
  if (!(f.startsWith(root) || f.startsWith(dir)) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise(k => srv.listen(0, '127.0.0.1', k));
const base = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const Q = n => Array.from({ length: n }, (_, i) => ({ id: 'x' + i, th: 't', lvl: i, q: 'Question ' + i, ch: [['a', ''], ['b', '']], a: 0, why: 'Parce que.' })), sub = { themes: [{ id: 't', title: 'Thème', icon: '🔤' }], questions: Q(34) };
const contenu = JSON.stringify({ maths: { exercises: ['addition', 'count', 'masse'].map(type => ({ type, title: type })) }, science: sub, orthographe: sub, geo: { levels: [] }, flashcards: [], reading: [] });
const ECRANS = ['#', '#perso', '#garderobe', '#familiers', '#themes', '#bestiaire', '#album', '#diplomes', '#minijeux', '#effets', '#maths', '#maths/exercice', '#maths/test', '#science/test', '#orthographe', '#lecture', '#geo', '#defis', '#espace', '#espace/matieres', '#espace/reglages', '#matieres', '#langue', '#sauvegardes', '#enfants', '#voix', '#journal', '#envoyer'];
const BUGS = (/MM_BUGS=\{url:'(https:\/\/[^/']+)/.exec(readFileSync(join(root, 'familles.html'), 'utf8')) || [])[1]; // BIZ-60 : vide tant que le serveur des bugs n'est pas ouvert
const VERSIONS = [['famille', 'index.html', BUGS ? ['https://api.github.com', BUGS] : ['https://api.github.com'], [COMPTES, STATS]], ['essai des familles', 'familles.html', BUGS ? [BUGS] : [], ['https://api.github.com', COMPTES, STATS]], ['vente', 'vente.html', [COMPTES, STATS], BUGS ? ['https://api.github.com', BUGS] : ['https://api.github.com']]];
try {
  await Promise.all(VERSIONS.map(async ([nom, f, oui, non]) => {
    const ctx = await b.newContext({ locale: 'fr-FR', serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await ctx.newPage();
    // rien ne part vraiment : une adresse d'ailleurs reçoit une réponse vide ; ce que la règle refuse n'arrive même pas ici
    const parti = new Set(); await ctx.route(u => u.origin !== new URL(base).origin, r => { parti.add(new URL(r.request().url()).origin); r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{}' }); });
    p.on('pageerror', e => bad.push(`${nom} : erreur JavaScript : ${e.message}`));
    await p.addInitScript(([c, essai]) => { window.__refus = []; document.addEventListener('securitypolicyviolation', e => window.__refus.push(e.effectiveDirective + ' ' + e.blockedURI + ' ' + (e.sourceFile || '').split('/').pop() + ':' + e.lineNumber));
      if (localStorage.getItem('devoirs-content')) return; localStorage.setItem('devoirs-content', c); localStorage.setItem('devoirs.ftue', '{"done":"2026-01-01"}'); if (essai) localStorage.setItem('mm.familles', '{"code":"ABCD2345","h":"x"}'); }, [contenu, f === 'familles.html']);
    await p.goto(base + f); await p.waitForTimeout(900);
    await p.evaluate(() => { document.querySelectorAll('.as-lock,#mmlock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); sessionStorage.setItem('mm.pgate', String(Date.now())); });
    let vus = 0; for (const h of ECRANS) { await p.evaluate(h => { document.querySelectorAll('#reveal,#ftip,#ftue').forEach(x => x.remove()); location.hash = h; }, h); await p.waitForTimeout(110); vus += await p.evaluate(() => document.getElementById('view').childElementCount > 0 ? 1 : 0); }
    if (vus < ECRANS.length - 4) bad.push(`${nom} : ${vus} écrans dessinés sur ${ECRANS.length}, le contrôle ne prouve rien`);
    // les sons, une image et un son fabriqués dans la page (blob:, data:), le dessin du personnage en image
    await p.evaluate(async () => { sfx('pop'); sfxLoad(); await fetch(URL.createObjectURL(new Blob(['x']))).then(r => r.text()); await new Promise(o => { const i = new Image(); i.onload = i.onerror = o; i.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; });
      await new Promise(o => { const a = new Audio(URL.createObjectURL(new Blob(['x'], { type: 'audio/mpeg' }))); a.onerror = o; a.load(); setTimeout(o, 600); }); });
    await p.waitForTimeout(300);
    const refus = await p.evaluate(() => window.__refus.splice(0)); [...new Set(refus)].slice(0, 5).forEach(x => bad.push(`${nom} : l'app se voit refuser : ${x}`));
    const appel = u => p.evaluate(u => fetch(u, { mode: 'cors' }).then(() => true, () => false), u + '/essai');
    for (const u of oui) if (!await appel(u)) bad.push(`${nom} : ${u} est refusé alors que l'app en a besoin`);
    for (const u of [...non, 'https://ailleurs.example']) if (await appel(u)) bad.push(`${nom} : la page peut appeler ${u}`);
    await p.evaluate(() => new Promise(o => { const i = new Image(), s = document.createElement('script'); i.src = 'https://ailleurs.example/i.png?vol=1'; s.src = 'https://ailleurs.example/s.js'; document.head.appendChild(s); setTimeout(o, 500); }));
    if (parti.has('https://ailleurs.example')) bad.push(`${nom} : une image ou un script d'ailleurs est chargé`);
    await ctx.close();
  }));
} finally { await b.close(); srv.close(); rmSync(dir, { recursive: true, force: true }); }
if (bad.length) { console.error('Règle d\'accès :\n- ' + bad.join('\n- ')); process.exit(1); }
console.log(`Règle d'accès : ${ECRANS.length} écrans, sons et images sans refus sur ${VERSIONS.length} versions ; une adresse inconnue est refusée partout.`);
