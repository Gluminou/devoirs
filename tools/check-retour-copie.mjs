// TEC-71 (31/12/2026, lot 3 de ChatGPT) : une copie de sauvegarde reprise qui empêche l'app de s'ouvrir (page blanche à chaque
// ouverture, « Sauvegardes » comprise) ne doit plus enfermer le parent. Joue deux ouvertures juste après une reprise :
//  - l'app ne dessine pas sa page : 8 s plus tard la progression d'avant revient seule, et le parent le lit une fois ;
//  - l'app s'ouvre bien : la copie reprise reste, et le chemin du retour est effacé.
// Sur une machine chargée, un navigateur neuf perd parfois tout ce que la première page a écrit : la copie abîmée serait alors posée une
// seconde fois. Ce n'est pas l'app (31/12 : 10 retours réussis sur 10 dans son journal) : on recommence avec un navigateur neuf.
//   node tools/check-retour-copie.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), S = JSON.stringify, bad = [];
const avant = { 'devoirs.name': '"Zoé"', 'devoirs.lvl.maths': '7', 'devoirs.ftue': S({ done: '2026-12-20', was: 'profil existant' }) };
const content = S({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'add', type: 'add', max: 20, title: 'Additions' }] } });
async function joue(nom, blanche) {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage(); let poses = 0; await p.exposeFunction('pose', () => { poses++; }); p.on('pageerror', e => { if (!/blanche pour le contrôle/.test(e.message)) bad.push(`${nom} : erreur JavaScript ${e.message}`); });
  // la copie reprise : niveau 3 et un autre prénom ; le chemin du retour garde la progression d'avant
  await p.addInitScript(([c, avant, blanche]) => { if (localStorage.getItem('controle.pose')) return; localStorage.setItem('controle.pose', '1'); pose();
    localStorage.setItem('devoirs-content', c); localStorage.setItem('devoirs.name', '"Copie"'); localStorage.setItem('devoirs.lvl.maths', '3'); localStorage.setItem('devoirs.ftue', avant['devoirs.ftue']);
    localStorage.setItem('devoirs-local.retour', JSON.stringify({ at: Date.now(), data: avant }));
    // une page qui ne se dessine pas, comme avec une liste de cadeaux abîmée avant la 4.176
    if (blanche) document.addEventListener('DOMContentLoaded', () => { const v = document.getElementById('view'); if (v) v.replaceChildren(); if (v) new MutationObserver(() => { if (v.children.length) v.replaceChildren(); }).observe(v, { childList: true }); });
  }, [content, avant, blanche]);
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
  // le message au parent ne reste que 12 s : on le guette au lieu d'attendre une durée fixe
  await p.waitForFunction(b => b ? document.querySelector('.bkretour') && document.getElementById('view')?.children.length : performance.now() > 8000 && !localStorage.getItem('devoirs-local.retour'), blanche, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(800); await p.waitForLoadState('load');
  const r = await p.evaluate(() => ({ lvl: localStorage.getItem('devoirs.lvl.maths'), name: localStorage.getItem('devoirs.name'), retour: localStorage.getItem('devoirs-local.retour'), dit: !!document.querySelector('.bkretour'), view: document.getElementById('view')?.children.length || 0 }));
  if (poses > 1) { await b.close(); return false; }
  if (blanche) {
    if (r.lvl !== '7' || r.name !== '"Zoé"') bad.push(`${nom} : la progression d'avant ne revient pas (niveau ${r.lvl}, prénom ${r.name})`);
    if (r.retour) bad.push(`${nom} : le chemin du retour reste après usage`);
    if (!r.dit) bad.push(`${nom} : le parent n'est pas prévenu`);
    if (!r.view) bad.push(`${nom} : la page reste blanche après le retour`);
  } else {
    if (r.lvl !== '3' || r.name !== '"Copie"') bad.push(`${nom} : la copie reprise a été défaite (niveau ${r.lvl})`);
    if (r.retour) bad.push(`${nom} : le chemin du retour n'est pas effacé après une bonne ouverture`);
    if (r.dit) bad.push(`${nom} : message de retour sans raison`);
  }
  await b.close(); return true;
}
await Promise.all([['copie qui bloque', true], ['bonne copie', false]].map(async ([nom, blanche]) => {
  for (let k = 0; k < 5; k++) if (await joue(nom, blanche)) return;
  bad.push(`${nom} : le navigateur ne garde rien d'une page à l'autre, le contrôle ne prouve rien`);
}));
if (bad.length) { console.error(`Retour après une copie qui bloque, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log("Retour après une copie qui bloque : la progression d'avant revient seule et le parent le lit ; une bonne copie reste.");
