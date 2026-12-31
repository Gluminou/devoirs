// JEU-181 (31/12, campagne de test du CP, A21) : l'app fermée juste après « Touche pour ouvrir » : le cadeau était donné
// mais sa scène ne revenait jamais, l'enfant pouvait ignorer ce qu'elle avait gagné. Il est maintenant « vu » à la fin de
// sa scène : coupée, elle revient à l'ouverture suivante ; finie, elle ne revient plus.
//   node tools/check-cadeau-coupe.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [], url = pathToFileURL(resolve(root, 'index.html')).href;
const Q = Array.from({ length: 24 * 8 }, (_, i) => ({ id: 'q' + i, th: 'a', lvl: i % 24, q: 'Question ' + i, ch: [['un', ''], ['deux', ''], ['trois', ''], ['quatre', '']], a: 0, why: '' }));
const CONTENT = { sections: ['maths', 'science'], maths: { exercises: [{ id: 'addition', type: 'addition', title: 'Additions' }] }, science: { themes: [{ id: 'a', title: 'Thème', icon: '✏️' }], questions: Q } };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
// On a loaded machine the browser sometimes never passes what a page has written to the next one (seen on GitHub on 31/12,
// 4 to 6 times out of 14 here with 14 checks at once): nothing to do with the app. When a page does not
// find what the one before had written, everything is played again in a new profile.
async function joue() {
const vu = p => p.evaluate(() => localStorage.getItem('devoirs.lvl.science') + ' ' + localStorage.getItem('devoirs.seen.science')); let ecrit = '';
const perdu = async () => { if (await vu(p) === ecrit) return false; await ctx.close(); return true; };
const ctx = await b.newContext({ viewport: { width: 820, height: 1180 }, reducedMotion: 'reduce' });
await ctx.addInitScript(s => { if (localStorage.getItem('devoirs-content')) return; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); },
  { 'devoirs-content': CONTENT, 'devoirs.reset': '2026-12-18-zero', 'devoirs.fusion': 1, 'devoirs.ladder': 17, 'devoirs.ftue': { done: '2026-01-01', was: 'x' }, 'devoirs.petbonus': { i: 0, g: 1 }, 'devoirs.name': 'Léo', 'devoirs.grade': 'CP', 'devoirs.lang': 'fr', 'devoirs.missionoff': true });
const open = async () => { const p = await ctx.newPage(); p.on('pageerror', e => bad.push('erreur ' + e.message)); await p.goto(url); await p.waitForTimeout(900);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); }); return p; };
let p = await open();
// she wins her first science monster: its present is saved, the scene opens
const first = await p.evaluate(async () => { for (let v = 1; v < 9; v++) if (rewardOf('science', v)) { store.set('devoirs.lvl.science', v); store.set('devoirs.seen.science', v - 1); return v; } return 0; });
if (!first) bad.push('aucun cadeau en science, le contrôle ne prouve rien');
await p.evaluate(() => { document.querySelectorAll('#reveal').forEach(x => x.remove()); pendingReveals(); });
if (!(await p.waitForSelector('#reveal', { state: 'attached', timeout: 5000 }).catch(() => null))) bad.push('la scène du cadeau ne s\'ouvre pas');
await p.evaluate(() => { const e = document.getElementById('reveal'); e.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); }); await p.waitForTimeout(300);
ecrit = await vu(p); await p.close({ runBeforeUnload: false }); // the app is shut during the scene
p = await open(); if (first && await perdu()) return false; await p.evaluate(() => { if (!document.getElementById('reveal')) pendingReveals(); });
if (!(await p.waitForSelector('#reveal', { state: 'attached', timeout: 5000 }).catch(() => null))) bad.push('scène coupée : elle ne revient pas à l\'ouverture suivante');
else { await p.evaluate(() => document.getElementById('reveal').dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))); await p.waitForSelector('#rok', { state: 'attached', timeout: 6000 }).catch(() => null); await p.waitForTimeout(1500);
  await p.evaluate(() => document.getElementById('rok').click()); await p.waitForTimeout(800); }
ecrit = await vu(p); await p.close(); p = await open(); if (await perdu()) return false; await p.evaluate(() => { if (!document.getElementById('reveal')) pendingReveals(); }); await p.waitForTimeout(500);
if (await p.$('#reveal')) bad.push('scène finie : elle revient encore');
await ctx.close(); return true;
}
let lu = false; for (let k = 0; k < 6 && !lu; k++) lu = await joue(); if (!lu) bad.push('le navigateur ne garde rien d\'une page à l\'autre, le contrôle ne prouve rien');
await b.close();
if (bad.length) { console.error('Cadeau coupé :'); [...new Set(bad)].forEach(x => console.error('  - ' + x)); process.exit(1); }
console.log('Cadeau coupé : une scène interrompue revient à l\'ouverture suivante, une scène finie ne revient pas.');
