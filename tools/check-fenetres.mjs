// Lot 5 de ChatGPT (01/01/2027) :
//   MM5-02  au clavier, Tab reste dans la fenêtre ouverte (premier lancement, porte des parents) et revient ensuite au bouton d'où l'on venait ;
//   MM5-03  les noms des tuiles de l'accueil et les boutons rouges se lisent (4,5 pour 1), en clair ;
//   MM5-05  le compteur de cœurs dit « 1 bonne réponse », puis « 2 bonnes réponses » ;
//   MM5-06  une page des parents laissée ouverte se cache à la fin des 15 minutes, et revient telle quelle après la porte.
//   ART-51  après une erreur, le drapeau demandé se voit dans « La bonne réponse ».
//   node tools/check-fenetres.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';

const root = resolve(new URL('..', import.meta.url).pathname), S = JSON.stringify, bad = [];
const SEED = { 'devoirs-content': S({ sections: ['maths'], maths: { exercises: [{ id: 'count', type: 'count', title: 'Compter' }] }, reset: '2020-01-01' }), 'devoirs.reset': '"2020-01-01"', 'devoirs.name': '"Léa"', 'devoirs.grade': '"CP"', 'devoirs.lang': '"fr"', 'devoirs.langs': '["fr-FR"]', 'devoirs.ftue': '{"done":"2026-12-20"}', 'devoirs.missionoff': 'true' };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const open = async seed => { const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }); p.on('pageerror', e => bad.push('erreur JavaScript ' + e.message));
  await p.addInitScript(s => { for (const k in s) if (localStorage.getItem(k) == null) localStorage.setItem(k, s[k]); }, seed); await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForFunction(() => typeof pgateAgain === 'function'); await p.waitForTimeout(600);
  await p.evaluate(() => { document.querySelectorAll('.as-lock,#reveal,#ftip,.gtip').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); }); return p; };
// where Tab goes: the id of the window, '' for the browser itself (body), else what was reached behind
const ou = p => p.evaluate(() => { const e = document.activeElement, d = e.closest('[role=dialog]'); return d ? d.id : e === document.body ? '' : 'derrière : ' + (e.id || e.className || e.tagName); });

{ const s = { ...SEED }; for (const k of ['ftue', 'name', 'grade', 'lang', 'langs']) delete s['devoirs.' + k]; const p = await open(s);
  if (!await p.evaluate(() => !!document.getElementById('ftue'))) bad.push('le premier lancement ne s\'ouvre pas, le contrôle ne prouve rien');
  for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); const o = await ou(p); if (o && o !== 'ftue') bad.push(`premier lancement, Tab ${i + 1} : ${o}`); if (!i && o !== 'ftue') bad.push('le premier Tab n\'arrive pas sur le premier lancement'); } await p.close(); }

{ const p = await open(SEED); await p.focus('#parbtn'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
  for (let i = 0; i < 6; i++) { const o = await ou(p); if (o && o !== 'pgate') bad.push(`porte des parents, Tab ${i} : ${o}`); await p.keyboard.press('Tab'); }
  await p.keyboard.press('Escape'); await p.waitForTimeout(50); const r = await p.evaluate(() => [document.activeElement.id, document.querySelectorAll('[data-behind]').length]); if (r[0] !== 'parbtn' || r[1]) bad.push(`porte fermée : le bouton Parents ne reprend pas la main (${r.join(', ')})`);
  // MM5-06: the time is moved back instead of waiting
  const vu = () => p.evaluate(() => [location.hash, !!document.getElementById('pgate'), getComputedStyle(document.querySelector('.wrap')).visibility].join());
  await p.evaluate(() => { sessionStorage.setItem('mm.pgate', String(Date.now())); location.hash = '#suivi/maths'; }); await p.waitForTimeout(300); await p.evaluate(() => { view().firstElementChild.dataset.moi = 1; pgateAgain(); }); if (await vu() !== '#suivi/maths,false,visible') bad.push('la page des parents se ferme avant la fin : ' + await vu());
  await p.evaluate(() => sessionStorage.setItem('mm.pgate', String(Date.now() - 15 * 60e3 - 1))); await p.waitForTimeout(5400); if (await vu() !== '#suivi/maths,true,hidden') bad.push('15 minutes passées : le suivi reste lisible : ' + await vu());
  await p.fill('#pgate input', String(new Date().getFullYear() - 40)); await p.keyboard.press('Enter'); await p.waitForTimeout(100); if (await vu() !== '#suivi/maths,false,visible' || !await p.evaluate(() => !!document.querySelector('[data-moi]'))) bad.push('porte rouverte : la page ne revient pas telle quelle : ' + await vu());
  bad.push(...await p.evaluate(() => { const out = [], n = [0, 1, 2].map(d => hpBoxes(12, d).match(/aria-label="([^"]*)/)[1]); if (n.join('|') !== '0 bonne réponse sur 12|1 bonne réponse sur 12|2 bonnes réponses sur 12') out.push('compteur de cœurs : ' + n.join(' | '));
    const lum = c => { const f = c.match(/[\d.]+/g).slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
    const e = document.createElement('i'); document.body.append(e); for (const v of ['--bad', ...['geo', 'perso', 'pets', 'best', 'themes', 'album', 'wardrobe', 'maths', 'lecture', 'science', 'histoire', 'orthographe'].map(x => '--t-' + x)]) { e.style.background = `var(${v})`; const k = 1.05 / (lum(getComputedStyle(e).backgroundColor) + .05); if (k < 4.5) out.push(`texte blanc sur ${v} : ${k.toFixed(2)} pour 1`); } e.remove(); return out; }));
  // ART-51: every flag of the app, in the box of the right answer
  bad.push(...await p.evaluate(async fl => { const out = []; for (const f of fl) { view().innerHTML = `<div class="fb" id="fb"><div class="corr"><div class="say no">Non</div><div class="bigflag small"><img src="flags/${f}" alt=""></div><div class="good"><b>x</b></div></div><button class="btn main big" id="nx">Suivant</button></div>`; fixCard('geo');
    const i = document.querySelector('.fixc .bg img'); if (!i) { out.push('la correction ne montre pas le drapeau'); break; } await i.decode().catch(() => {}); const r = i.getBoundingClientRect(); if (r.width < 60 || r.height < 60) out.push(`drapeau ${f} : ${Math.round(r.width)}×${Math.round(r.height)} px dans la correction`); } return out; }, readdirSync(resolve(root, 'flags')).filter(f => f.endsWith('.svg'))));
  await p.close(); }
await b.close();
if (bad.length) { console.error('Fenêtres et accès :'); [...new Set(bad)].forEach(x => console.error('  - ' + x)); process.exit(1); }
console.log('Fenêtres : Tab reste dans la fenêtre ouverte, une page des parents se cache après 15 minutes, tuiles et boutons rouges lisibles, compteur de cœurs au singulier.');
