// ART-45 (31/12/2026, campagne de test du CP) : sur téléphone, les cases du « nombre mystère » faisaient 24 à 31 px de large
// (un doigt barrait la voisine) et la bulle de Gribouille cachait la moitié des matières de l'accueil. Échoue quand une case
// fait moins de 44 px de large, quand « Valider » sort de l'écran, ou quand la bulle dépasse 140 px de haut.
//   node tools/check-cases-telephone.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), S = JSON.stringify, bad = [];
const page = pathToFileURL(resolve(root, 'index.html')).href;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ouvrir = async (W, H, seed) => { const p = await b.newPage({ viewport: { width: W, height: H }, reducedMotion: 'reduce' });
  p.on('pageerror', e => bad.push(`${W}×${H} : erreur JavaScript ${e.message}`));
  await p.addInitScript(s => { if (!localStorage.getItem('devoirs.name')) for (const k in s) localStorage.setItem(k, s[k]); }, seed);
  await p.goto(page); await p.waitForTimeout(700);
  await p.evaluate(() => { document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); document.body.classList.remove('in-ftue'); window.pendingReveals = () => {}; });
  return p; };
const base = { 'devoirs.name': '"Mia"', 'devoirs.avatar': '{"genre":"f","hair":"queue"}', 'devoirs.petbonus': '{"i":0,"g":0}', 'devoirs.grade': '"CP"', 'devoirs.ftue': S({ done: '2026-12-20', was: 'profil existant' }) };
for (const [W, H] of [[360, 740], [390, 844]]) {
  // le nombre mystère jusqu'à 100 : quatre dizaines à l'écran
  let p = await ouvrir(W, H, { ...base, 'devoirs.lvl.maths': '45', 'devoirs-content': S({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'mystere', type: 'mystere', title: 'Le nombre mystère', max: 100 }] } }) });
  for (let k = 0; k < 3; k++) {
    const r = await p.evaluate(async () => { const wait = ms => new Promise(f => setTimeout(f, ms));
      location.hash = '#x'; await wait(30); location.hash = '#maths/exercice/mystere'; await wait(700); document.querySelectorAll('#ftip,.gtip').forEach(x => x.remove()); scrollTo(0, 0);
      const c = [...document.querySelectorAll('.mysgrid .mc')].map(e => e.getBoundingClientRect()), ok = document.getElementById('mok')?.getBoundingClientRect();
      return { n: c.length, w: Math.min(...c.map(x => x.width)), h: Math.min(...c.map(x => x.height)), ok: ok ? ok.bottom : 1e9, H: innerHeight }; });
    if (!r.n) { bad.push(`${W}×${H} : pas de grille du nombre mystère`); break; }
    if (r.w < 44 || r.h < 34) bad.push(`${W}×${H} : cases du nombre mystère de ${Math.round(r.w)} × ${Math.round(r.h)} px`);
    if (r.ok > r.H) bad.push(`${W}×${H} : « Valider » ${Math.round(r.ok - r.H)} px sous le bas de l'écran`);
  }
  await p.close();
  // JEU-215 : en combat aussi, tous les indices ouverts, le bouton vert reste à l'écran (il était 200 px plus bas)
  p = await ouvrir(W, H, { ...base, 'devoirs.lvl.maths': '22', 'devoirs.place.maths': S({ L: 0, d: '2026-12-20' }), 'devoirs-content': S({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'mystere', type: 'mystere', title: 'Le nombre mystère', max: 100 }] } }) });
  const f = await p.evaluate(async () => { const wait = ms => new Promise(f => setTimeout(f, ms)); window.placeNeeded = () => false; window.speak = () => Promise.resolve();
    const long = []; for (let s = 1; s < 4000 && long.length < 15; s++) { const q = make({ t: 'mystere', m: 100, s }); if (q.mystery.clues.length === 4 && q.mystery.raw.some(c => /^dg|^dl/.test(c[0]))) long.push(q); }
    window.buildTest = () => long; location.hash = '#x'; await wait(30); location.hash = '#maths/test'; await wait(500); document.getElementById('fight')?.click(); await wait(1500); document.querySelectorAll('#ftip,.gtip').forEach(x => x.remove());
    let max = 0; for (let k = 0; k < 4; k++) { max = Math.max(max, document.getElementById('mok')?.getBoundingClientRect().bottom ?? 1e9); document.getElementById('mnext')?.click(); await wait(60); } return { n: long.length, max, H: innerHeight }; });
  if (!f.n || f.max > f.H) bad.push(`${W}×${H}, combat : le bouton vert du nombre mystère ${f.n ? Math.round(f.max - f.H) + ' px sous le bas de l\'écran' : 'introuvable'}`);
  await p.close();
  // l'accueil, à la première visite : Gribouille explique les défis du jour
  p = await ouvrir(W, H, { ...base, 'devoirs-content': S({ sections: ['orthographe', 'lecture', 'maths', 'geo', 'science'], science: { questions: [] }, geo: {}, maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'Additions' }] } }) });
  await p.evaluate(() => { window.placeNeeded = () => false; window.ftuePicking = () => false; HOMEKEEP = {}; location.hash = ''; route(); }); await p.waitForTimeout(1500);
  const t = await p.evaluate(() => { const e = document.getElementById('ftip'); return e ? e.getBoundingClientRect().height : 0; });
  if (!t) bad.push(`${W}×${H} : pas de bulle de Gribouille sur l'accueil, le contrôle ne voit rien`); else if (t > 140) bad.push(`${W}×${H} : la bulle de Gribouille fait ${Math.round(t)} px de haut`);
  await p.close();
}
await b.close();
if (bad.length) { console.error(`Cases et bulle sur téléphone, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log('Cases et bulle sur téléphone : cases du nombre mystère de 44 px et plus, « Valider » à l\'écran, bulle de Gribouille basse.');
