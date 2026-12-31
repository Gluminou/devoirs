// BIZ-17 : la version gratuite (10 monstres, puis les défis du jour) reste ÉTEINTE dans toutes les versions publiées, et,
// allumée (build --vente --gratuit) : au 10e monstre, plus aucun nouveau monstre, mais les défis du jour (révision de ce que
// l'enfant a vu) et les monstres déjà battus restent ouverts ; le combat de départ ne compte pas ; jamais rien pour une
// famille qui a acheté la classe ; aucun prix hors de l'Espace parents.
//   CHROME=/usr/bin/google-chrome node tools/check-gratuit.mjs
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = m => { console.error('check-gratuit : ' + m); process.exit(1); };
for (const f of ['index.html', 'familles.html']) {
  const s = readFileSync(join(root, f), 'utf8');
  if (!s.includes('const MM_GRATUIT=false;')) fail(`${f} doit garder « const MM_GRATUIT=false; » (aucun achat n'existe encore).`);
  if (s.includes('const MM_GRATUIT=true;')) fail(`${f} a la version gratuite allumée.`);
}
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.log('check-gratuit : fichiers vérifiés (playwright absent, écran non joué).'); process.exit(0); }
const http = await import('node:http');
const page0 = readFileSync(join(root, 'index.html'), 'utf8');
// the real content is private (devoirs-data, absent on GitHub): one maths exercise is enough for the day's challenges
const CP = join(root, '..', 'devoirs-data', 'content.json'), NOCP = process.env.SANS_CONTENU === '1' || !existsSync(CP);
const C = NOCP ? { reset: '2026-12-18-zero', sections: ['maths'], maths: { count: 10, exercises: [{ id: 'formes', type: 'formes', max: 10, title: 'Les formes' }] }, science: { questions: [] }, geo: {} }
  : JSON.parse(readFileSync(CP, 'utf8'));
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); const f = join(root, u === '/' ? 'index.html' : u);
  if (u === '/' || u === '/index.html') { r.setHeader('content-type', 'text/html'); return r.end(page0.replace('const MM_GRATUIT=false;', 'const MM_GRATUIT=true;')); }
  try { r.end(readFileSync(f)); } catch (e) { r.statusCode = 404; r.end(); }
});
await new Promise(f => srv.listen(0, '127.0.0.1', f));
const port = srv.address().port;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const LV9 = { maths: 4, 'lecture.fr-FR': 4, science: 1 }, LV10 = { maths: 4, 'lecture.fr-FR': 4, science: 2 };
// lv : les niveaux ; o.place : le combat de départ ; o.achat : la classe achetée ; o.defis : les défis du jour déjà tirés
async function essai(lv, o, f) {
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(([c, lv, o]) => {
    if (o.achat) window.mmCompte = { local: true, connecte: () => true, classes: () => ['CP'], achats: () => Promise.resolve(['CP']), status: () => ({}) };
    if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear();
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)), C = JSON.parse(c), n = new Date(), d = [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(x => String(x).padStart(2, '0')).join('-');
    localStorage.setItem('devoirs-content', c); set('devoirs.reset', C.reset); localStorage.setItem('gsync.key', 'x');
    set('devoirs.petbonus', 1); set('devoirs.name', 'Léo'); set('devoirs.child', 'Lou'); set('devoirs.guide', ['mesdefis', 'defis', 'rangees']);
    for (const k in lv) set('devoirs.lvl.' + k, lv[k]);
    if (o.place) for (const k in o.place) set('devoirs.place.' + k, { L: o.place[k], d });
    if (o.defis) set('devoirs.mission', { d, list: o.defis.map(c => ({ c })), done: [], v: 2 });
  }, [JSON.stringify(C), lv, o]);
  const p = await ctx.newPage(), err = []; p.setDefaultTimeout(8000); p.setDefaultNavigationTimeout(45000); p.on('pageerror', e => err.push(e.message)); await p.route(/github|api\./, r => r.abort());
  await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForFunction(() => typeof freeOver === 'function' && !!C);
  const va = async (h, ms = 350) => { await p.evaluate(h => { document.querySelectorAll('.reveal,#reveal').forEach(e => e.remove()); location.hash = h; }, h); await p.waitForTimeout(ms); };
  const r = await f(p, va); await ctx.close(); if (err.length) fail('erreur JavaScript : ' + err.join(' | ')); return r;
}
// l'écran de la clé (clé inventée) recouvre la page : on touche le bouton lui-même
const tape = (p, s) => p.evaluate(s => document.querySelector(s).click(), s);
const vu = (p, s) => p.evaluate(s => !!document.querySelector(s), s), dit = (c, m) => { if (!c) fail(m); };
await Promise.all([
  // 9 monstres : rien n'est fermé ; le 10e, gagné pour de vrai, mène à la page des dix monstres
  essai(LV9, {}, async (p, va) => {
    dit(await p.evaluate(() => freeWon().length === 9 && !freeOver()), 'neuf monstres ne sont pas comptés neuf.');
    await va('#maths'); dit(!await vu(p, '.vgfin'), 'Maths se ferme avant le 10e monstre.');
    await p.evaluate(() => { battle = { cat: 'maths', L: 4, dead: true, hp: 0, max: 5, hits: 5 }; battleEnd(9, 10, () => {}, '#maths', '', ''); });
    await p.waitForTimeout(600); await p.evaluate(() => { document.querySelectorAll('.reveal,#reveal').forEach(e => e.remove()); const f = window._afterReveal; window._afterReveal = null; if (f) f(); });
    if (await vu(p, '#tlater')) await tape(p, '#tlater');
    await p.waitForSelector('.vicend'); dit(!await vu(p, '#again'), 'le 10e monstre battu, le suivant est encore proposé.');
    await tape(p, '#done'); await p.waitForSelector('.vgfin'); dit(await p.evaluate(() => document.querySelectorAll('.vggrid>span').length === 10), 'la page de fin ne montre pas dix monstres.');
  }),
  // 10 monstres : combats fermés, défis et monstres battus ouverts, aucun prix pour l'enfant
  essai(LV10, { defis: ['maths', 'geo', 'science'] }, async (p, va) => {
    for (const h of NOCP ? ['#maths', '#maths/test', '#gratuit'] : ['#maths', '#maths/test', '#geo', '#geo/test', '#science/test', '#lecture/test/fr-FR', '#gratuit']) { await va(h); dit(await vu(p, '.vgfin'), `au 10e monstre, ${h} reste ouvert.`);
      dit(!/€|achet|parent/i.test(await p.evaluate(() => document.getElementById('view').textContent)), `${h} parle d'achat ou des parents à l'enfant.`); }
    const L = await p.evaluate(() => missionToday().list.map(x => x.c)); dit(!L.includes('geo') && L.includes('maths'), 'un défi porte sur une matière jamais jouée : ' + L);
    dit(await p.evaluate(() => mStep('formes') >= 0 && seenLevel('maths') === 3), 'les défis dépassent le dernier monstre battu.');
    await va('#maths/exercice'); dit(await p.evaluate(() => location.hash === '#defis'), 'la liste des exercices reste ouverte.');
    await p.evaluate(() => defiOpen(missionToday().list.findIndex(x => x.c === 'maths'))); await p.waitForTimeout(500);
    dit(await p.evaluate(() => /^#maths\/exercice\/./.test(location.hash)) && !await vu(p, '.vgfin'), 'un défi du jour ne s\'ouvre pas.');
    await va('#revanche/maths/1'); dit(await vu(p, '#fight'), 'un monstre déjà battu ne se rejoue plus.');
    await p.evaluate(() => { const m = missionToday(); m.list.forEach((x, i) => { if (!m.done.includes(i)) m.done.push(i); }); m.st = 1; store.set('devoirs.mission', m); });
    await va('#gratuit'); dit(await vu(p, '#vgdone') && !await vu(p, '#vgdefis'), 'défis finis, la page de fin les propose encore.');
  }),
  // un enfant placé plus haut : le combat de départ ne compte pas
  essai({ maths: 9, science: 6 }, { place: { maths: 5, science: 1 } }, async p => { const n = await p.evaluate(() => freeWon().length); dit(n === 9, 'le combat de départ est compté : ' + n + ' au lieu de 9.'); }),
  // la famille a acheté le CP
  essai(LV10, { achat: 1 }, async (p, va) => { dit(await p.evaluate(() => !freeOn() && seenLevel('maths') === 4), 'une famille qui a acheté est limitée.'); await va('#maths'); dit(!await vu(p, '.vgfin'), 'une famille qui a acheté trouve Maths fermé.'); }),
  // l'Espace parents : la ligne, puis la page d'achat, derrière la porte
  essai(LV10, {}, async (p, va) => {
    await va('#offre'); dit(!await vu(p, '.vgoffre'), 'la page d\'achat s\'ouvre sans la porte des parents.');
    await p.evaluate(() => { pgateOk = () => true; }); await va('#espace'); dit(await vu(p, '.vgbuy'), 'pas de ligne « Version gratuite » dans l\'Espace parents.');
    await tape(p, '.vgbuy .btn'); await p.waitForSelector('.vgoffre');
    const t = await p.evaluate(() => [document.querySelector('.vgprix .p').textContent, document.querySelector('.vgl').textContent]);
    dit(/19,99/.test(t[0]), 'prix affiché : ' + t[0]); if (!NOCP) dit(/107 monstres/.test(t[1]), 'nombre de monstres : ' + t[1]);
    await tape(p, '#ofbuy'); dit(await p.evaluate(() => document.getElementById('ofmsg').textContent !== ''), 'le bouton Acheter ne répond rien.');
  }),
]).catch(e => fail(e.message));
await b.close(); srv.close();
console.log('Version gratuite (BIZ-17) : éteinte dans index.html et familles.html ; allumée, 10 monstres puis les défis du jour en révision, rien après un achat, le prix pour les parents seulement.');
