// PAR-95, PAR-96 (Glums 28/12) : l'onglet « À propos » de l'Espace parents, en français : le mot des fondateurs en haut,
// signé sans prénom, puis la FAQ en trois groupes, chaque réponse pliée et qui s'ouvre au toucher. Pas de « À qui écrire ? »
// tant qu'il n'y a pas d'adresse. En anglais, pas d'onglet (les textes parlent du CP français).
//   node tools/check-apropos.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), S = JSON.stringify, bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const [W, H] of [[390, 844], [1180, 820]]) {
  const p = await b.newPage({ viewport: { width: W, height: H }, reducedMotion: 'reduce' });
  p.on('pageerror', e => bad.push(`${W}×${H} : erreur JavaScript ${e.message}`));
  await p.addInitScript(() => sessionStorage.setItem('mm.pgate', String(Date.now()))); await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, { 'devoirs-content': S({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'Additions' }] } }), 'devoirs.name': '"Mia"', 'devoirs.ftue': S({ done: '2026-12-20' }) });
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(700);
  const r = await p.evaluate(async () => { const w = ms => new Promise(f => setTimeout(f, ms)); document.querySelectorAll('.as-lock,#ftue,#reveal,#pgate').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked');
    window.pgateOk && pgateOk(); location.hash = '#espace/apropos'; await w(700);
    const tabs = [...document.querySelectorAll('.ept [data-tab]')].map(x => x.textContent.trim()), q = [...document.querySelectorAll('.epq')];
    const d = q[4]; if (d) d.querySelector('summary').click(); await w(200);
    return { tabs, cur: document.querySelector('.ept [aria-current=page]')?.dataset.tab, mot: document.querySelector('.epmot')?.textContent || '', n: q.length, open: q.filter(x => x.open).length, texte: document.getElementById('view').textContent, wide: document.documentElement.scrollWidth - innerWidth }; });
  const t = `${W}×${H}`;
  if (r.tabs.length !== 4 || r.cur !== 'apropos') bad.push(`${t} : onglets ${JSON.stringify(r.tabs)}, ouvert « ${r.cur} »`);
  if (!/Les fondateurs de Monstres Malins/.test(r.mot)) bad.push(`${t} : le mot des fondateurs n'est pas signé`);
  if (r.n !== 10) bad.push(`${t} : ${r.n} questions au lieu de 10`);
  if (r.open !== 1) bad.push(`${t} : une question touchée ne s'ouvre pas (${r.open} ouvertes)`);
  if (/À qui écrire|\[|adresse de contact/.test(r.texte)) bad.push(`${t} : un texte à compléter reste à l'écran`);
  if (r.wide > 0) bad.push(`${t} : la page déborde de ${r.wide} px`);
  await p.close();
}
// en anglais : pas d'onglet À propos
{ const p = await b.newPage(); await p.addInitScript(() => sessionStorage.setItem('mm.pgate', String(Date.now()))); await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, { 'devoirs-content': S({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'Additions' }] } }), 'devoirs.name': '"Mia"', 'devoirs.ftue': S({ done: '2026-12-20' }), 'devoirs.lang': '"en"' });
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(700);
  const n = await p.evaluate(async () => { if (typeof UIL !== 'undefined' && UIL === 'fr') return -1; location.hash = '#espace'; await new Promise(f => setTimeout(f, 600)); return document.querySelectorAll('.ept [data-tab]').length; });
  if (n > 3) bad.push(`en anglais : ${n} onglets, l'onglet À propos est là`); await p.close(); }
await b.close();
if (bad.length) { console.error(`À propos, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log('À propos : le mot des fondateurs puis 10 questions qui s\'ouvrent au toucher, sur téléphone et iPad ; rien à compléter à l\'écran.');
