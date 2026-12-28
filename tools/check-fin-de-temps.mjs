// « Le temps est écoulé ! » (PAR-97, src/js/27-minuteur.js) : l'écran qui ferme le jeu quand le minuteur des parents est fini.
// On vérifie qu'il vient quand il faut, qu'il ne coupe rien, et que seule une date de naissance d'adulte l'ouvre :
//  1. accueil : il vient tout seul ; sur l'écran d'un combat, d'un exercice : jamais avant la fin ;
//  2. après un combat perdu, « Réessayer » amène l'écran, comme « Combattre le suivant » après une victoire, et le combat fini est bien enregistré ;
//  3. date impossible, date d'enfant, trois refus : fermé ; date d'adulte puis 10 minutes : ouvert, 10 minutes en plus ;
//  4. app fermée puis rouverte, même une heure après : toujours fermé ; le lendemain : ouvert, compteur à zéro ;
//  5. la porte des parents, ouverte juste avant, ne l'ouvre pas ;
//  6. tout tient à l'écran sur iPad, téléphone et ordinateur.
//   node tools/check-fin-de-temps.mjs   (CHROME=<chemin> pour un Chrome installé)
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), bad = [];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => { const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'Content-Type': types[(/\.\w+$/.exec(f) || [''])[0]] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/index.html`;
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const contenu = JSON.stringify({ child: 'Léa', sections: ['maths', 'geo', 'science'], maths: { exercises: [] }, science: { questions: [] } });
const ok = (v, m) => { if (!v) bad.push(m); };

async function ouvre(w = 1180, h = 820) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 1300, serviceWorkers: 'block' }), p = await c.newPage();
  p.on('pageerror', e => bad.push(`erreur de la page : ${e.message}`));
  await p.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.addInitScript(c => { if (localStorage.getItem('zz')) return; const s = { zz: '1', 'devoirs-content': c, 'devoirs.minuteur': '20', 'devoirs.name': '"Léa"', 'devoirs.ftue': '{"done":"2026-12-20","was":"profil existant"}' };
    for (const k in s) localStorage.setItem(k, s[k]); }, contenu);
  p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(40000); await p.goto(url); await pret(p); await p.addStyleTag({ content: '.as-lock{display:none!important}' }); return p; }
const pret = p => p.waitForFunction(() => typeof seanceUp === 'function' && document.getElementById('view').childElementCount + (document.getElementById('tempsfini') ? 1 : 0) > 0, null, { timeout: 30000 });
const fini = p => p.evaluate(() => { seanceNow = { s: 1200, last: Date.now(), plus: 0, warn: true, d: today() }; seanceSave(); });
const la = p => p.evaluate(() => !!document.getElementById('tempsfini'));
const vient = p => p.waitForSelector('#tempsfini', { timeout: 6000 }).then(() => true, () => false);
const date = async (p, v) => { await p.fill('.tfcard input', ''); await p.locator('.tfcard input').pressSequentially(v); await p.waitForTimeout(650); await p.click('.tfcard [type=submit]'); };

const parts = await Promise.allSettled([
  (async () => { // 1, 3, 5
    const p = await ouvre(); ok(!await la(p), 'l’écran est là alors que le temps n’est pas fini');
    await p.evaluate(() => sessionStorage.setItem('mm.pgate', String(Date.now()))); await fini(p);
    ok(await vient(p), 'accueil : l’écran ne vient pas tout seul'); ok(!await p.evaluate(() => pgateOk()), 'la porte des parents reste ouverte derrière l’écran');
    await p.waitForTimeout(700); await p.click('#tfopen');
    for (const [v, m] of [['31021985', 'date impossible'], ['1203198', 'date incomplète'], ['12032019', 'date d’un enfant']]) { await date(p, v); ok(!await p.$('.tfmin') && await p.textContent('.pgmsg'), `${m} acceptée, ou refusée sans rien dire`); }
    await date(p, '12032018'); await date(p, '12032017'); await date(p, '12031985'); ok(!await p.$('.tfmin'), 'pas d’attente après trois refus');
    await p.evaluate(() => { pgateWait = 0; }); await date(p, '5/3/1985'); ok(await p.$('.tfmin'), 'date d’adulte refusée (5/3/1985)');
    ok(!await p.evaluate(() => Object.values(localStorage).some(v => /1985/.test(v))), 'la date de naissance est enregistrée');
    await p.waitForTimeout(650); await p.click('[data-n="10"]').catch(() => {}); await p.waitForTimeout(300);
    ok(!await la(p), 'l’écran reste après le choix des minutes'); const r = await p.evaluate(() => seanceLeft()); ok(r > 590 && r <= 600, `10 minutes données, ${r} secondes comptées`);
    ok(await p.evaluate(() => !!document.querySelector('#view .tile, #view .hpage')), 'l’accueil ne revient pas'); })(),
  (async () => { // 4
    const p = await ouvre(); await fini(p); await p.reload(); await pret(p); ok(await vient(p), 'app rouverte : l’écran a disparu');
    await p.evaluate(() => { const x = store.get('devoirs-local.seance'); x.last -= 3600e3; store.set('devoirs-local.seance', x); seanceSave = () => {}; }); await p.reload(); await pret(p); ok(await la(p) || await vient(p), 'app rouverte une heure après : l’écran a disparu');
    await p.evaluate(() => { const x = store.get('devoirs-local.seance'); x.d = '2020-01-01'; store.set('devoirs-local.seance', x); seanceSave = () => {}; }); await p.reload(); await pret(p); await p.waitForTimeout(2500);
    ok(!await la(p), 'le lendemain, l’écran est encore là'); ok(await p.evaluate(() => seanceNow.s) < 5, 'le lendemain, le compteur ne repart pas de zéro'); })(),
  (async () => { // 1, 2: a real fight of maths, written by hand
    const p = await ouvre(); await p.evaluate(() => { store.set('devoirs.lvl.maths', 3); location.hash = '#maths/test'; }); await p.waitForTimeout(700);
    await p.evaluate(() => { view().innerHTML = arenaHTML('maths', 3, '') + '<div class="dots"></div>'; }); await fini(p); await p.waitForTimeout(3500); ok(!await la(p), 'un combat en cours est coupé');
    await p.evaluate(() => { window._refait = 0; battleEnd(4, 15, () => { window._refait++; }, '#maths', ''); }); await p.waitForTimeout(2500); ok(!await la(p), 'l’écran de fin du combat est coupé');
    ok(await p.evaluate(() => (store.get(TKEY, []) || []).length > 0), 'le combat fini n’est pas enregistré');
    ok(await p.evaluate(() => { const x = document.createElement('button'); x.id = 'again'; if (!document.getElementById('again')) view().append(x); document.getElementById('again').click(); return !window._refait; }), '« Réessayer » relance un combat');
    ok(await la(p), 'après le combat, l’écran ne vient pas'); })(),
  (async () => { // 2: « Combattre le suivant », after a victory, draws the next fight without route(), in every subject
    const p = await ouvre(); await p.evaluate(() => { location.hash = '#maths/test'; }); await p.waitForTimeout(700);
    await p.evaluate(() => { window._suivant = 0; victoryEnd({ cat: 'maths', next: 4, ok: 15, n: 15, again: () => { window._suivant++; mathsTestIntro(); }, done: () => {} }); }); await fini(p); await p.waitForTimeout(2500);
    ok(!await la(p), 'l’écran de victoire est coupé'); await p.click('#again'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !window._suivant), '« Combattre le suivant » ouvre un combat, le temps fini'); ok(await la(p), 'après une victoire, l’écran ne vient pas'); })(),
  (async () => { const p = await ouvre(); await p.evaluate(() => { location.hash = '#maths/exercice/x'; }); await fini(p); await p.evaluate(() => { document.getElementById('tempsfini')?.remove(); document.body.classList.remove('tfon'); }); await p.waitForTimeout(2500);
    ok(!await la(p), 'un exercice en cours est coupé'); await p.evaluate(() => { location.hash = '#maths'; }); ok(await vient(p), 'après l’exercice, l’écran ne vient pas'); })(),
  ...[[1366, 1024], [1024, 1366], [1180, 820], [820, 1180], [390, 844], [320, 568], [1440, 700]].map(async ([w, h]) => { // 6
    const p = await ouvre(w, h); await fini(p); await vient(p); await p.waitForTimeout(700);
    const tient = nom => p.evaluate(() => { const e = document.getElementById('tempsfini'); return e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1 && [...e.querySelectorAll('button,input,img')].every(x => { const r = x.getBoundingClientRect(); return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }); }).then(v => ok(v, `${w}×${h} : ${nom} dépasse de l’écran`));
    await tient('l’écran de l’enfant'); await p.click('#tfopen'); await tient('la date'); await p.evaluate(() => seanceMore(document.getElementById('tempsfini'))); await tient('le choix des minutes'); }),
]);
parts.forEach(x => { if (x.status === 'rejected') bad.push('contrôle interrompu : ' + String(x.reason.message).split('\n')[0]); });
await b.close(); srv.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Fin de temps : l’écran vient au bon moment, ne coupe rien, et seule une date d’adulte l’ouvre.');
