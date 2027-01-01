// The tutorial fight against Pépin (35-tutoriel.js), found by the full review of 4.159 (26/12): at « 2 + 1 = ? » the keys
// went below the screen on an iPad on its side and on phones, and the green tick she is told to touch could not be seen;
// at the next question « Écouter » covered the end of the instruction. Every size: the tick shows, « Écouter » covers nothing.
//   node tools/check-tutoriel.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const url = pathToFileURL(resolve(root, 'index.html')).href;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const SIZES = [['iPad couché', 1180, 820], ['petit iPad couché', 1024, 768], ['grand iPad couché', 1366, 1024], ['iPad debout', 820, 1180],
  ['petit iPad debout', 768, 1024], ['téléphone', 390, 844], ['petit téléphone', 375, 667], ['petit PC', 1280, 580], ['petit PC agrandi', 1093, 500]];
const PC = n => n.startsWith('petit PC'); // TEC-58: in a low computer window every button and answer shows without scrolling
const over = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
for (const [name, w, h] of SIZES) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => bad.push(`${name} : erreur ${e.message}`));
  await p.addInitScript(() => { if (localStorage.getItem('devoirs-content')) return; const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('devoirs-content', { sections: ['maths'], maths: { count: 10, exercises: [{ id: 'formes', type: 'formes', max: 10, title: 'Les formes' }] }, science: { questions: [] }, geo: {} });
    set('devoirs.reset', '2026-12-18-zero'); set('devoirs.ftue', { done: '2026-01-01' }); set('devoirs.petbonus', 1); set('devoirs.name', 'Léo');
    const st = document.createElement('style'); st.textContent = '#ftip{display:none!important}'; document.addEventListener('DOMContentLoaded', () => document.head.appendChild(st)); });
  await p.goto(url); await p.waitForTimeout(1000);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); tutoRun(); });
  const cache = async (ou, sel) => { if (!PC(name)) return; const d = await p.evaluate(s => { scrollTo(0, 0); const l = [...document.querySelectorAll(s)]; return l.length ? Math.round(Math.max(...l.map(x => x.getBoundingClientRect().bottom)) - innerHeight) : null; }, sel);
    if (d === null) bad.push(`${name} : pas trouvé : ${ou}`); else if (d > 0) bad.push(`${name} : ${d} px sous l'écran : ${ou}`); };
  await p.waitForTimeout(300); await cache('« C’est parti ! »', '#tgo'); await p.evaluate(() => document.getElementById('tgo').click()); await p.waitForTimeout(400); await cache('réponses de la 1re question', '.choices button');
  // PAR-101 (Glums, 1/01/2027): a wrong answer: the right one stays until she touches « Suivant », and the button shows
  await p.evaluate(() => document.querySelector('[data-c="3"]').click()); await p.waitForTimeout(4200);
  const nx = await p.evaluate(() => { const b = document.getElementById('nx'), r = b && b.getBoundingClientRect(); return b ? { off: b.disabled, out: r.bottom > innerHeight || r.top < 0 } : null; });
  if (!nx) bad.push(`${name} : après une erreur, la question suivante arrive toute seule (pas de « Suivant »)`); else { if (nx.off) bad.push(`${name} : « Suivant » reste bloqué après une erreur`); if (nx.out) bad.push(`${name} : « Suivant » est hors de l'écran après une erreur`); await p.evaluate(() => document.getElementById('nx').click()); await p.waitForTimeout(600); }
  const pad = await p.evaluate(() => { const ks = [...document.querySelectorAll('.pad button')], t = ks[ks.length - 1]; if (!t) return null;
    const r = t.getBoundingClientRect(), tip = document.querySelector('.tutip').getBoundingClientRect(); return { b: Math.round(r.bottom), tip: Math.round(tip.top), h: innerHeight }; });
  if (!pad) { bad.push(`${name} : pas de touches à « 2 + 1 = ? »`); await p.close(); continue; }
  if (pad.b > pad.h) bad.push(`${name} : la coche verte est sous l'écran (${pad.b} px sur ${pad.h})`);
  if (pad.tip < 0) bad.push(`${name} : la consigne sort par le haut`);
  await p.evaluate(() => { const ks = [...document.querySelectorAll('.pad button')]; ks.find(x => x.textContent.trim() === '3').click(); ks[ks.length - 1].click(); });
  await p.waitForTimeout(1900);
  const ear = await p.evaluate(() => { const g = r => { const x = r.getBoundingClientRect(); return { left: x.left, top: x.top, right: x.right, bottom: x.bottom }; };
    return { tip: g(document.querySelector('.tutip .gq span')), ear: g(document.getElementById('qsay')), ch: Math.max(...[...document.querySelectorAll('.choices button')].map(x => x.getBoundingClientRect().bottom)), h: innerHeight }; });
  if (over(ear.tip, ear.ear)) bad.push(`${name} : « Écouter » recouvre la consigne`);
  if (ear.ch > ear.h) bad.push(`${name} : les réponses de la 3e question sont sous l'écran`);
  if (PC(name)) {
    await p.evaluate(() => document.querySelector('[data-c="5"]').click()); await p.waitForTimeout(1900);
    await p.evaluate(() => document.querySelector('[data-c="8"]').click()); await p.waitForTimeout(1900); await cache('« Choisir mon œuf »', '#tnext');
    await p.evaluate(() => { eggChoice(() => {}, PET_BONUS.map((x, i) => ({ cat: 'bonus', i, col: x.egg, motif: EGG_MOTIF[i % 3] }))); }); await p.waitForTimeout(500); await cache('les trois œufs', '.eggb');
    await p.evaluate(() => { document.querySelectorAll('.eggpick').forEach(x => x.remove()); trialIntro('maths', ''); }); await p.waitForTimeout(400); await cache('« C’est parti ! » du premier combat', '#tgo'); }
  await p.close();
}
await b.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Tutoriel contre Pépin : la coche verte se voit, « Écouter » ne cache rien et une erreur attend « Suivant », sur ${SIZES.length} écrans.`);
