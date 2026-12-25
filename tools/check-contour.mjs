// Le même contour blanc partout (Glums, 25 décembre 2026, ART-21 : « il devrait être le même partout »). Le contour est
// dessiné dans les images (art/bord par tools/contour.py, art/mon, art/pet, art/theme). Ce contrôle ouvre les écrans et échoue :
//  1. si une image reçoit en plus un contour fait d'ombres blanches (contour doublé, petits points autour des étincelles) ;
//  2. si un sticker, un objet ou une icône montre une image sans contour (il faut celle de art/bord) ;
//  3. si une image demandée n'existe pas (lancer python3 tools/contour.py).
//   node tools/check-contour.mjs     CHROME=<chemin> pour un Chrome installé
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = new Set();
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = join(root, normalize(u));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { if (u.startsWith('/art/')) bad.add(`${u.slice(1)} : image absente.`); r.writeHead(404).end(); return; }
  r.writeHead(200, { 'Content-Type': types[(/\.\w+$/.exec(f) || [''])[0]] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const Q = n => Array.from({ length: n }, (_, i) => ({ id: 'x' + i, th: 't', lvl: i, q: 'Question ' + i, pic: '🐶', ch: [['a', ''], ['b', '']], a: 0, why: 'Parce que.' }));
const sub = { themes: [{ id: 't', title: 'Thème', icon: '🔤' }], questions: Q(34) };
const contenu = JSON.stringify({ maths: { exercises: ['addition', 'count'].map(type => ({ type, title: type })) }, science: sub, orthographe: sub, histoire: sub, geo: { levels: [] }, flashcards: [], reading: [] });
const p = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 820, height: 1180 }, reducedMotion: 'reduce' })).newPage(), err = [];
p.on('pageerror', e => err.push(e.message));
await p.route(u => u.hostname !== '127.0.0.1' || u.pathname.endsWith('.mp3'), r => r.abort());
await p.addInitScript(c => { window._miniTry = 1; if (localStorage.getItem('devoirs-content')) return; localStorage.setItem('devoirs-content', c); localStorage.setItem('devoirs.ftue', '{"done":"2026-01-01"}'); }, contenu);
const url = `http://127.0.0.1:${srv.address().port}/index.html`, ouvre = async () => { await p.goto(url); await p.waitForTimeout(700);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); sessionStorage.setItem('mm.pgate', String(Date.now())); window.speak = () => Promise.resolve(true); }); };
await ouvre();
// un enfant qui a presque tout gagné : familiers, stickers, garde-robe, mini-jeux, diplômes
await p.evaluate(() => { Object.keys(CATS).forEach(c => store.set(lvlKey(c, ''), 45)); store.set('devoirs.avatar', {}); store.set('devoirs.pet', { cat: 'science', i: 0 });
  store.set('devoirs.album', { v: 2, pages: [{ bg: null, s: [{ k: 's:lecture:6', x: 40, y: 40, s: 30, r: 0 }, { k: 'm:maths:3', x: 70, y: 60, s: 20, r: 0 }] }] });
  store.set('devoirs.tests', ['maths', 'geo', 'science'].map((a, i) => ({ id: 't' + (1.7e12 + i).toString(36), d: '2026-12-2' + i, a, ok: 9, n: 10, lvl: 5 + i, win: true }))); });
await ouvre();

let n = 0, images = 0;
const regarde = async nom => { n++; const r = await p.evaluate(() => { const out = []; let n = 0;
  document.querySelectorAll('image,img').forEach(x => { const s = x.getAttribute('href') || x.getAttribute('src') || '', m = /^art\/([^?]+)/.exec(s); if (!m) return; n++;
    let blanc = '';
    for (let e = x; e && e !== document.body; e = e.parentElement) if (/rgba?\(255, 255, 255(, 1)?\) -?[\d.]+px -?[\d.]+px 0px/.test(getComputedStyle(e).filter)) { blanc = e.getAttribute('class') || e.localName; break; }
    if (blanc) out.push(`${m[1]} : contour ajouté par le style (${blanc})`);
    else if (/^(stk|item|lw|ui\/(e|ico|lock)-)/.test(m[1]) && x.closest('.stk,.ico,.dipart,.dipseal,.dipth,.dipni,.mart') && !x.closest('.mcf')) out.push(`${m[1]} : image sans contour (${x.closest('.stk,.ico,.dipart,.dipseal,.dipth,.dipni,.mart').getAttribute('class')})`); });
  return [n, [...new Set(out)]]; }); images += r[0]; r[1].forEach(x => bad.add(`« ${nom} », ${x}`)); };
const va = async h => { await p.evaluate(h => { document.querySelectorAll('#reveal,#wakervl,#ftip').forEach(x => x.remove()); if (location.hash === h) route(); else location.hash = h; }, h); await p.waitForTimeout(150); await regarde(h); };
for (const h of ['#', '#perso', '#garderobe', '#familiers', '#themes', '#bestiaire', '#album', '#diplomes', '#minijeux', '#effets', '#maths', '#maths/exercice', '#maths/test', '#science', '#orthographe', '#lecture', '#lecture/exercice', '#suivi', '#matieres', '#parents']) await va(h);
for (let v = 1; v <= 48; v += 1) { await p.evaluate(v => { document.querySelectorAll('#reveal').forEach(x => x.remove()); gearReveal('maths', v); }, v); await p.waitForTimeout(30); await regarde('cadeau ' + v); }
// toutes les icônes et tous les emojis, là où ils portent le contour
await p.evaluate(() => { document.querySelectorAll('#reveal').forEach(x => x.remove()); view().innerHTML = [...new Set([...Object.keys(ICO), ...Object.keys(ICOART)])].map(k => ico(k)).join('') + Object.keys(EMOART).map(k => emoHTML(k, true) || '').join('') + (window.LECT ? ['🐱', '🍎', '🎉'].map(k => emoHTML(k, true) || '').join('') : ''); }); await p.waitForTimeout(900); await regarde('toutes les icônes');
if (err.length) bad.add('erreurs : ' + [...new Set(err)].join(' ; '));
await b.close(); srv.close();
if (images < 300) bad.add(`seulement ${images} images vues : le contrôle ne voit plus les écrans`);
if (bad.size) { console.error([...bad].join('\n')); process.exit(1); }
console.log(`Contour : ${images} images vues sur ${n} écrans, un seul contour chacune.`);
