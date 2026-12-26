// Planches de la garde-robe (backlog ART-10) : le personnage habillé de toutes les paires d'objets qui peuvent se
// gêner, pour repérer d'un coup d'œil un chapeau sous lequel dépassent les cheveux, une cape qui flotte à côté de la
// tête, des manches de combinaison qui passent devant un objet tenu...
//
//   node tools/planche-garde-robe.mjs [options] planche ...
//
//   planche       tete           chaque objet de tête sur les coiffures, fille puis garçon
//                 dos            chaque objet du dos sur les coiffures, fille puis garçon
//                 A/B            chaque objet de la place A (colonnes) avec chaque objet de la place B (lignes),
//                                sur la fille aux cheveux longs puis le garçon à la brosse (ex. head/face, back/body)
//                 robe/A         chaque robe (lignes) avec chaque objet de la place A (colonnes), fille puis garçon
//   places        head face neck body back lhand rhand (et robe, shoes à gauche du /)
//   --sortie D    dossier des images (défaut : /tmp/planches)
//   --lignes N    lignes par image (défaut : 8)
//   --bras        bras levés (comme quand elle fête une victoire) : manches et objets tenus qui suivent le bras
//
// Rien n'est écrit dans devoirs-data : la page tourne en local, profil vide. CHROME=<chemin> pour un Chrome installé.
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, extname, resolve, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = m => { console.error('planche-garde-robe: ' + m); process.exit(1); };
const args = process.argv.slice(2), opt = { planches: [] };
for (let i = 0; i < args.length; i++) {
  const a = args[i], val = () => args[++i] ?? fail(`${a} attend une valeur`);
  if (a === '--sortie') opt.sortie = val();
  else if (a === '--lignes') opt.lignes = +val();
  else if (a === '--bras') opt.bras = true;
  else if (a.startsWith('--')) fail(`option inconnue ${a}`);
  else opt.planches.push(a);
}
if (!opt.planches.length) fail('dire quelle planche : tete, dos, head/face, robe/rhand...');
const sortie = resolve(opt.sortie || '/tmp/planches');
mkdirSync(sortie, { recursive: true });
const contenu = join(root, '..', 'devoirs-data', 'content.json');

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const serveur = createServer((req, res) => {
  const chemin = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  const f = join(root, chemin || 'index.html');
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(r => serveur.listen(0, '127.0.0.1', r));

let pw;
try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const navigateur = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ctx = await navigateur.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1, locale: 'fr-FR' });
await ctx.addInitScript(c => { localStorage.clear(); if (c) localStorage.setItem('devoirs-content', c); },
  existsSync(contenu) ? readFileSync(contenu, 'utf8') : '');
const page = await ctx.newPage();
const erreurs = [];
page.on('pageerror', e => erreurs.push(e.message));
await page.goto(`http://127.0.0.1:${serveur.address().port}/index.html`);
await page.waitForTimeout(800);
await page.evaluate(() => {
  document.querySelectorAll('.as-lock,#ftue').forEach(x => x.remove());
  document.documentElement.classList.remove('as-locked'); document.body.classList.remove('in-ftue');
});

// the rows and columns of a sheet, worked out in the page from EQUIP, ROBES and the hairstyles
const specs = await page.evaluate(noms => {
  const HAIRS_DE = { f: HAIRS_OF.f.concat(['brosse', 'meche']), m: HAIRS_OF.m.concat(['long', 'court', 'boucles']) }; // sa liste, puis des coupes qu'un enfant a pu garder (ART-34)
  const items = s => { const l = []; Object.keys(EQUIP).forEach(c => EQUIP[c].forEach((e, j) => { if (e[1] === s) l.push({ s, c, j, g: 0, n: e[0] }); })); return l; };
  const robes = () => { const l = []; Object.keys(ROBES).forEach(c => ROBES[c].forEach((r, j) => l.push({ s: 'robe', c, j, g: 0, n: r[0] }))); return l; };
  const col = x => ({ label: x.n, outfit: { [x.s]: x } });
  const qui = [['f', 'long'], ['m', 'brosse']];
  return noms.map(nom => {
    if (nom === 'tete' || nom === 'dos') {
      const s = nom === 'tete' ? 'head' : 'back';
      return { nom, cols: items(s).map(col), rows: ['f', 'm'].flatMap(g => HAIRS_DE[g].map(h => ({ label: `${h} ${g === 'f' ? 'fille' : 'garçon'}`, av: { hair: h, genre: g } }))) };
    }
    const [a, b] = nom.split('/');
    if (a === 'robe') return { nom, cols: items(b).map(col), rows: qui.flatMap(([g, h]) => robes().map(r => ({ label: `${r.n} (${g === 'f' ? 'fille' : 'garçon'})`, av: { hair: h, genre: g }, outfit: { robe: r } }))) };
    return { nom, cols: items(a).map(col), rows: qui.flatMap(([g, h]) => items(b).map(x => ({ label: `${x.n} (${g === 'f' ? 'fille' : 'garçon'})`, av: { hair: h, genre: g }, outfit: { [b]: x } }))) };
  });
}, opt.planches);

const parImage = opt.lignes || 8;
for (const sp of specs) {
  if (!sp.cols.length || !sp.rows.length) { console.error(`${sp.nom} : rien à montrer`); continue; }
  for (let k = 0; k * parImage < sp.rows.length; k++) {
    const rows = sp.rows.slice(k * parImage, (k + 1) * parImage);
    await page.evaluate(({ cols, rows, bras }) => {
      document.getElementById('gridbox')?.remove();
      const box = document.createElement('div'); box.id = 'gridbox';
      box.style.cssText = 'position:absolute;left:0;top:0;z-index:99999;background:#e9eef5;padding:6px;font:11px system-ui,sans-serif';
      let h = '<table style="border-collapse:collapse"><tr><td></td>' + cols.map(c => `<td style="text-align:center;width:120px;padding:2px">${c.label}</td>`).join('') + '</tr>';
      rows.forEach(r => {
        h += `<tr><td style="width:80px;padding:2px">${r.label}</td>` + cols.map(c => {
          const a = Object.assign({}, avatar(), r.av || {}); a.body = a.genre === 'm' ? 'short' : 'robe';
          return `<td style="width:120px;background:#fff;border:1px solid #ccd">${avatarSVG('', 0, a, { outfit: Object.assign({}, r.outfit || {}, c.outfit), noPet: true })}</td>`;
        }).join('') + '</tr>';
      });
      box.innerHTML = '<style>#gridbox .h,#gridbox .s{display:none}' + (bras ? '#gridbox .arm.l{transform-box:view-box;transform-origin:34px 94px;transform:rotate(60deg)}#gridbox .arm.r{transform-box:view-box;transform-origin:86px 94px;transform:rotate(-60deg)}' : '') + '</style>' + h + '</table>'; document.body.appendChild(box);
    }, { cols: sp.cols, rows, bras: !!opt.bras });
    // every look painted once (one picture per look instead of its layers)
    await page.waitForFunction(() => [...document.querySelectorAll('#gridbox g[data-nlk]')].every(g => g.querySelector('image[href^="blob:"]')), null, { timeout: 180000, polling: 500 }).catch(() => console.error('certains dessins ne sont pas finis'));
    await page.waitForTimeout(300);
    const f = join(sortie, `${sp.nom.replace('/', '-')}${opt.bras ? '-bras' : ''}-${k + 1}.png`);
    await page.locator('#gridbox').screenshot({ path: f });
    console.log(f);
  }
}
await navigateur.close();
serveur.close();
if (erreurs.length) { console.error('Erreurs JavaScript :\n' + erreurs.join('\n')); process.exit(1); }
