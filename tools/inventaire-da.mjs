// Inventaire des icônes qui ne suivent pas la direction artistique (backlog ART-15).
// Parcourt les écrans de l'enfant (iPad portrait, profil donné) et relève ce qui s'affiche encore en emoji brut ou en
// icône dessinée par le code (svg.ico sans image), avec une vignette de chacun et l'écran où il apparaît.
//   CHROME=<chemin> node tools/inventaire-da.mjs --profil data.json [--sortie /tmp/art15]
// Écrit <sortie>/inventaire.json et <sortie>/v/<n>.png. Rien n'est envoyé ni écrit dans devoirs-data.
import { readFileSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = { sortie: '/tmp/art15' };
for (let i = 0; i < args.length; i++) { if (args[i] === '--profil') opt.profil = args[++i]; else if (args[i] === '--sortie') opt.sortie = args[++i]; }
mkdirSync(join(opt.sortie, 'v'), { recursive: true });
let profil = {}; if (opt.profil) { const p = JSON.parse(readFileSync(opt.profil, 'utf8')); profil = p && p.data ? p.data : p; }
const store = Object.fromEntries(Object.entries(profil).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
store['devoirs-content'] = readFileSync(join(root, '..', 'devoirs-data', 'content.json'), 'utf8');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const serveur = createServer((req, res) => { const c = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, ''); const f = join(root, c || 'index.html');
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404).end(); return; } res.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${serveur.address().port}/index.html`;
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const nav = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ctx = await nav.newContext({ viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'fr-FR', reducedMotion: 'reduce' });
await ctx.addInitScript(() => { try { sessionStorage.setItem('mm.pgate', String(Date.now())); } catch (e) {} });
await ctx.addInitScript(s => { if (sessionStorage.getItem('inv.seme')) return; sessionStorage.setItem('inv.seme', '1'); localStorage.clear(); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, store);
const page = await ctx.newPage();
await page.goto(base); await page.waitForTimeout(1200);
await page.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); const f = document.getElementById('ftue'); if (f) f.remove(); document.body.classList.remove('in-ftue'); });
const CATS = ['maths', 'geo', 'science', 'lecture', 'orthographe', 'histoire'];
const steps = ['#', '#perso', '#garderobe', '#familiers', '#themes', '#bestiaire', '#album', '#diplomes', '#minijeux'];
for (const c of CATS) steps.push('#' + c, '#' + c + '/exercice', { first: c }, '#' + c + '/test');
steps.push({ js: "endCard(9,10,'maths','x',()=>{},'#maths')", nom: 'fin d’exercice réussi' }, { js: "endCard(3,10,'maths','x',()=>{},'#maths')", nom: 'fin d’exercice à retravailler' });
const items = new Map(); let n = 0;
for (const s of steps) {
  let nom;
  if (typeof s === 'string') { nom = s; await page.evaluate(h => { if (location.hash === h) route(); else location.hash = h; }, s === '#' ? '' : s); }
  else if (s.first) { nom = await page.evaluate(c => { const b = [...document.querySelectorAll('[data-go],a[href]')].find(x => (x.dataset.go || x.getAttribute('href') || '').startsWith('#' + c + '/exercice/')); if (!b) return null; const h = b.dataset.go || b.getAttribute('href'); location.hash = h; return h; }, s.first); if (!nom) continue; }
  else { nom = s.nom; await page.evaluate(s.js); }
  await page.waitForTimeout(1300);
  const found = await page.evaluate(() => {
    const EM = /(\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*)/gu, out = [];
    const vis = r => r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight * 3;
    const walk = document.createTreeWalker(document.getElementById('view') || document.body, NodeFilter.SHOW_TEXT);
    let t; while ((t = walk.nextNode())) { if (t.parentElement.closest('svg,script,style,[hidden]')) continue; const m = t.data.match(EM); if (!m) continue;
      const r = t.parentElement.getBoundingClientRect(); if (!vis(r)) continue; const fs = parseFloat(getComputedStyle(t.parentElement).fontSize);
      for (const e of new Set(m)) { const i = t.data.indexOf(e), rg = document.createRange(); rg.setStart(t, i); rg.setEnd(t, i + e.length); const b = rg.getBoundingClientRect();
        out.push({ type: 'emoji', key: e, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, fs, ctx: t.parentElement.className || t.parentElement.tagName }); } }
    document.querySelectorAll('#view svg.ico').forEach(s => { if (s.querySelector('image')) return; const r = s.getBoundingClientRect(); if (!vis(r)) return;
      out.push({ type: 'ico', key: s.innerHTML.length + ':' + s.innerHTML.slice(0, 60), x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, ctx: s.parentElement.className }); });
    return out; });
  for (const f of found) {
    const id = f.type + '|' + f.key; let it = items.get(id);
    if (!it) { it = { n: ++n, type: f.type, key: f.key, ecrans: [], ctx: f.ctx, taille: Math.round(f.h) }; items.set(id, it);
      const pad = 6; try { await page.screenshot({ path: join(opt.sortie, 'v', it.n + '.png'), clip: { x: Math.max(0, f.x - pad), y: Math.max(0, f.y - pad), width: f.w + 2 * pad, height: f.h + 2 * pad }, fullPage: true }); } catch (e) { it.pasdimage = 1; } }
    if (!it.ecrans.includes(nom)) it.ecrans.push(nom);
  }
  console.log(nom, found.length);
}
writeFileSync(join(opt.sortie, 'inventaire.json'), JSON.stringify([...items.values()], null, 1));
console.log(items.size, 'éléments distincts');
await nav.close(); serveur.close();
