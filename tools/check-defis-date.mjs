// Les défis du jour quand la date de l'appareil change (JEU-183 et JEU-184, campagne de test du CP, 31/12/2026) :
//  - l'app restée ouverte la nuit montre les défis du nouveau jour sur l'accueil, « Mes défis » et la page d'une matière,
//    mais ne redessine jamais un exercice en cours ;
//  - quand la date recule (horloge reculée, voyage), les défis du jour plus tardif restent ceux du jour : rien à refaire,
//    pas de tampon en plus, et ce qui est fait n'est pas effacé.
//
//   node tools/check-defis-date.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const srv = createServer((q, r) => { const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'Content-Type': types[(/\.\w+$/.exec(f) || [''])[0]] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
// le vrai contenu est privé : les noms des matières et quelques exercices suffisent
const SEED = {
  'devoirs-content': JSON.stringify({ sections: ['maths', 'geo', 'science'], science: { questions: [] }, geo: {},
    maths: { count: 10, exercises: [['add', 'Additions'], ['sub', 'Soustractions']].map(([type, title]) => ({ id: type, type, max: 20, title })) } }),
  'devoirs.name': '"Léa"', 'devoirs.avatar': '{"genre":"f","hair":"queue"}', 'devoirs.petbonus': '{"i":0,"g":0}', 'devoirs.ftue': JSON.stringify({ done: '2026-12-20', was: 'profil existant' }),
  'devoirs.guide': '["mesdefis","defis"]',
};
const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block', timezoneId: 'UTC' });
const p = await ctx.newPage(), ok = (c, m) => { if (!c) bad.push(m); };
p.on('pageerror', e => bad.push(`erreur JavaScript : ${e.message}`)); p.setDefaultTimeout(8000);
await p.clock.install({ time: new Date('2027-01-05T19:00:00Z') });
await p.addInitScript(s => { if (!localStorage.getItem('devoirs.name')) for (const k in s) localStorage.setItem(k, s[k]); }, SEED);
const wait = ms => p.waitForTimeout(ms), lire = k => p.evaluate(k => store.get('devoirs.' + k, null), k);
const jour = async t => { await p.clock.setSystemTime(new Date(t)); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await wait(500); };
// un repère dans la page : il disparaît quand la page est redessinée
const marque = () => p.evaluate(() => { const x = document.createElement('i'); x.id = 'repere'; document.getElementById('view').appendChild(x); });
const marquee = async () => await p.locator('#repere').count() === 1;
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
await p.evaluate(() => { document.querySelectorAll('.as-lock,#ftue').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); document.body.classList.remove('in-ftue');
  window.placeNeeded = () => false; window.ftuePicking = () => false; HOMEKEEP = {}; location.hash = ''; route(); });
await wait(1200);
const m5 = await p.evaluate(() => { const m = missionToday(); m.done = m.list.map((_, i) => i); store.set('devoirs.mission', m); route(); return m; });
await wait(600);
ok(m5 && m5.d === '2027-01-05', `pas de défis le 5 : ${JSON.stringify(m5)}`);
ok(await p.locator('.defi.ok').count() >= 1, 'accueil du 5 : les défis finis ne sont pas cochés');

// JEU-184 : la nuit passe, l'app reste ouverte sur l'accueil
await marque(); await jour('2027-01-06T07:00:00Z');
ok(!(await marquee()), "le matin, l'accueil n'est pas redessiné");
ok((await lire('mission'))?.d === '2027-01-06', 'le matin, les défis de la veille restent');
ok(await p.locator('.defi.ok').count() === 0, 'le matin, « Terminé » de la veille reste affiché');
// sur « Mes défis », puis sur la page d'une matière (le tampon du 5, posé ; une scène ouverte n'est jamais redessinée)
ok(await p.locator('#reveal').count() === 1, 'le tampon du 5 ne vient pas');
await p.evaluate(() => { store.set('devoirs.missionshow', -1); document.getElementById('reveal')?.remove(); });
for (const [h, t] of [['#defis', '2027-01-07T07:00:00Z'], ['#maths', '2027-01-08T07:00:00Z']]) {
  await p.evaluate(h => { location.hash = h; }, h); await wait(700); await marque(); await jour(t);
  ok(!(await marquee()), `${h} n'est pas redessinée quand le jour change`);
  ok((await lire('mission'))?.d === t.slice(0, 10), `${h} : les défis du jour d'avant restent`);
}
// dans un exercice : rien ne bouge
await p.evaluate(() => { location.hash = '#maths/exercice'; }); await wait(900); await marque(); await jour('2027-01-09T07:00:00Z');
ok(await marquee(), 'un exercice en cours est redessiné quand le jour change');

// JEU-183 : la date recule d'un jour, les défis du 9 restent ceux du jour
await p.evaluate(() => { location.hash = ''; }); await wait(800);
const avant = await p.evaluate(() => { const m = missionToday(); m.done = [0]; store.set('devoirs.mission', m); return { m, stk: store.get('devoirs.missionstk', 0) }; });
await jour('2027-01-08T12:00:00Z');
let m = await p.evaluate(() => missionToday());
ok(m && m.d === '2027-01-09' && JSON.stringify(m.list) === JSON.stringify(avant.m.list) && JSON.stringify(m.done) === '[0]', `date reculée : les défis changent ou s'effacent (${JSON.stringify(m)})`);
// elle les finit à la date reculée : un tampon, un seul, même si la date recule encore
await p.evaluate(() => { const m = missionToday(); m.done = []; store.set('devoirs.mission', m); m.list.forEach(x => missionMark(x.c, x.l)); });
const stk1 = await lire('missionstk');
ok(stk1 === avant.stk + 1, `date reculée, défis finis : ${stk1 - avant.stk} tampon(s) au lieu d'un`);
await jour('2027-01-07T12:00:00Z'); await p.evaluate(() => missionToday());
await jour('2027-01-09T12:00:00Z'); await p.evaluate(() => missionToday());
ok(await lire('missionstk') === stk1 && (await lire('mission'))?.d === '2027-01-09', 'la date qui recule puis revient redonne des défis ou un tampon');
// le lendemain vrai : de nouveaux défis
await jour('2027-01-10T12:00:00Z');
ok((await p.evaluate(() => missionToday()))?.d === '2027-01-10', 'le lendemain, pas de nouveaux défis');

await b.close(); srv.close();
if (bad.length) { console.error(`Défis et date, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log("Défis et date : le jour qui change redessine l'accueil, « Mes défis » et la matière, jamais un exercice ; la date qui recule ne redonne rien et n'efface rien.");
