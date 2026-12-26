// « Mes défis » se joue d'un bout à l'autre (JEU-128 à 131, retour de Glums du 26/12/2026) : le bouton de l'accueil ouvre
// la page, chaque défi fini mène au suivant, le dernier au tampon ; l'enfant tamponne lui-même, un tampon pas encore posé
// revient à l'ouverture suivante, et les cadeaux arrivent au 5e (tenue de fête) et au 10e tampon (médaille), une fois.
//
//   node tools/check-mes-defis.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
// servie par http : ouverte en fichier, la page perd parfois ses données d'une ouverture à l'autre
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
};
const run = async (nom, viewport) => {
  const ctx = await b.newContext({ viewport, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await ctx.newPage(), ok = (c, m) => { if (!c) bad.push(`${nom} : ${m}`); };
  p.on('pageerror', e => bad.push(`${nom} : erreur JavaScript : ${e.message}`)); p.setDefaultTimeout(8000);
  await p.addInitScript(s => { if (!localStorage.getItem('devoirs.name')) for (const k in s) localStorage.setItem(k, s[k]); }, SEED);
  const url = `http://127.0.0.1:${srv.address().port}/index.html`, wait = ms => p.waitForTimeout(ms);
  let fois = 0; const ouvrir = async () => { await p.goto(url + '?' + fois++); await p.evaluate(() => { document.querySelectorAll('.as-lock,#ftue').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); document.body.classList.remove('in-ftue');
    window.placeNeeded = () => false; window.ftuePicking = () => false; HOMEKEEP = {}; location.hash = ''; route(); }); await wait(1500); };
  // la fin d'un exercice de la prochaine matière à faire, même tout faux : un défi compte quel que soit le score
  const finir = () => p.evaluate(() => { const m = missionToday(), x = m.list.find((_, i) => !m.done.includes(i)); sessionDone(x.c, false, 8, 0, 60, x.l || undefined); endCard(0, 8, x.c, 'x', () => {}, '#' + x.c + '/exercice', ''); });
  const lire = k => p.evaluate(k => store.get('devoirs.' + k, null), k);
  await ouvrir();
  ok(await p.locator('#ftip').count() === 1 && (await lire('guide') || []).includes('mesdefis'), "Gribouille n'explique pas les défis à la première visite");
  await p.evaluate(() => { const t = document.getElementById('ftip'); if (t) t.remove(); });
  await p.tap('#mchip'); await wait(700);
  ok(await p.locator('.dt').count() === 3, 'la page « Mes défis du jour » ne montre pas trois défis');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'la page « Mes défis du jour » déborde en largeur');
  for (let i = 0; i < 2; i++) { await finir(); await wait(700); ok(await p.locator('.dtrio .on').count() === i + 1, `défi ${i + 1} fini : pas la bonne étoile`); await p.tap('#mnext'); await wait(700);
    ok(/^#\w+\/exercice/.test(await p.evaluate(() => location.hash)), '« Défi suivant » n\'ouvre pas un exercice'); }
  await finir(); await wait(700); ok(await p.locator('#done,#again').count() === 0, 'tous les défis finis : il reste un autre bouton que le tampon');
  await p.tap('#mstamp'); await wait(700); ok(await lire('missionshow') === 0, 'le tampon est compté comme posé avant le geste de l\'enfant');
  await ouvrir(); ok(await p.locator('.k-mission.mwait').count() === 1, 'app fermée avant de tamponner : le tampon ne revient pas sur l\'accueil');
  await p.tap('.mstage'); await wait(900); ok(await p.locator('.k-mission.mdone .mink').count() === 1 && await lire('missionshow') === -1, 'le geste ne tamponne pas');
  await p.tap('#rok'); await wait(700); ok(await p.locator('#reveal').count() === 0, 'la scène du tampon ne se ferme pas');
  // la fin de chaque rangée : les tampons 4, 5, 9 et 10 (page rouverte à chaque rangée : sans clé, l'écran de la clé se
  // redessine toutes les 30 s et ferait ignorer un toucher, voir 44-doubles-touchers.js)
  for (const n of [3, 4, 8, 9]) {
    if (n === 3 || n === 8) { await p.evaluate(n => store.set('devoirs.missionstk', n), n); await ouvrir(); }
    await p.evaluate(() => { const m = missionToday(); m.done = [0, 1]; store.set('devoirs.mission', m); go('#defis'); }); await wait(600); await finir(); await wait(600); await p.tap('#mstamp'); await wait(600); await p.tap('.mstage'); await wait(800); await p.tap('#rok'); await wait(600);
    const cadeau = await p.locator('.k-mission.mpres').count(); ok(cadeau === (n === 4 || n === 9 ? 1 : 0), `tampon ${n + 1} : ${cadeau ? 'un cadeau en trop' : 'pas de cadeau'}`); if (cadeau) { await p.tap('#rok'); await wait(600); } }
  const fete = await lire('petfete'); ok(await lire('missionstk') === 10 && Array.isArray(fete) && fete.length === 1, `dix tampons : ${JSON.stringify(fete)} tenues au lieu d'une`);
  await ouvrir(); ok(await p.locator('#reveal').count() === 0, 'un tampon déjà posé revient');
  await ctx.close();
};
await Promise.all([run('iPad', { width: 1180, height: 820 }), run('téléphone', { width: 390, height: 844 })]).catch(e => bad.push(e.message.split('\n').slice(0, 3).join(' ')));
await b.close(); srv.close();
if (bad.length) { console.error(`Mes défis, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log('Mes défis : du bouton de l\'accueil au dixième tampon, chaque étape mène à la suivante et chaque cadeau arrive une fois.');
