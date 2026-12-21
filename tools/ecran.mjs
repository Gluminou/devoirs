// Captures d'écran de l'app, sur les 4 tailles d'écran, avec un vrai contenu et un vrai profil (backlog TEC-02).
//
// Avant, Claude réécrivait ce genre de script à chaque session dans /tmp, et le perdait au redémarrage.
// Rien n'est jamais écrit dans devoirs-data ni envoyé nulle part : la page tourne en local, sans clé de
// synchronisation, avec le profil copié dans le localStorage d'un navigateur jetable.
//
//   node tools/ecran.mjs [options] [écran ...]
//
//   écran            une adresse de l'app : '#', '#maths', '#maths/test', '#garde-robe', '#parents'... (défaut : '#')
//   --profil F       un profil : data.json de devoirs-data ({data:{...}}) ou un objet {clé: valeur} ; sans profil,
//                    un profil vide (le premier lancement est alors fermé, sauf avec --ftue)
//   --contenu F      content.json (défaut : le contenu du profil, sinon ../devoirs-data/content.json)
//   --tailles L      telephone,ipad,ipad-paysage,ordinateur (défaut : les 4)
//   --sortie D       dossier des images (défaut : /tmp/ecrans)
//   --pleine         toute la page, pas seulement ce qui tient à l'écran
//   --attente MS     temps laissé aux dessins et animations avant la capture (défaut : 1500)
//   --ftue           laisse le premier lancement s'ouvrir
//   --fige           écran figé pour comparer deux versions : mouvements réduits, hasard et date fixes
//   --porte          laisse la porte parentale fermée (PAR-04) ; sans elle, la porte est déjà ouverte, comme pour un
//                    parent qui vient de répondre, et les pages des parents se voient directement
//   --avant JS       code lancé dans la page après le chargement, avant d'aller à l'écran (ex. "store.set('devoirs.lvl.geo',5)")
//
// Chromium : le paquet playwright (npm install --no-save playwright) ; CHROME=<chemin> pour un Chrome installé.
// Les images s'appellent <écran>-<taille>.png. Les erreurs JavaScript de la page sont affichées et font échouer.
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, extname, resolve, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TAILLES = {
  telephone: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  ipad: { width: 820, height: 1180, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  'ipad-paysage': { width: 1180, height: 820, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  ordinateur: { width: 1440, height: 900, deviceScaleFactor: 1 },
};
const fail = m => { console.error('ecran: ' + m); process.exit(1); };

const args = process.argv.slice(2), opt = { ecrans: [] };
for (let i = 0; i < args.length; i++) {
  const a = args[i], val = () => args[++i] ?? fail(`${a} attend une valeur`);
  if (a === '--profil') opt.profil = val();
  else if (a === '--contenu') opt.contenu = val();
  else if (a === '--tailles') opt.tailles = val().split(',');
  else if (a === '--sortie') opt.sortie = val();
  else if (a === '--attente') opt.attente = +val();
  else if (a === '--avant') opt.avant = val();
  else if (a === '--pleine') opt.pleine = true;
  else if (a === '--ftue') opt.ftue = true;
  else if (a === '--fige') opt.fige = true;
  else if (a === '--porte') opt.porte = true;
  else if (a.startsWith('--')) fail(`option inconnue ${a}`);
  else opt.ecrans.push(a);
}
if (!opt.ecrans.length) opt.ecrans = ['#'];
const tailles = opt.tailles || Object.keys(TAILLES);
tailles.forEach(t => TAILLES[t] || fail(`taille inconnue ${t} (${Object.keys(TAILLES).join(', ')})`));
const sortie = resolve(opt.sortie || '/tmp/ecrans');
mkdirSync(sortie, { recursive: true });

// The profile: every value is stored as the string the app keeps in localStorage.
let profil = {};
if (opt.profil) {
  const p = JSON.parse(readFileSync(opt.profil, 'utf8'));
  profil = p && p.data && typeof p.data === 'object' ? p.data : p;
}
const asText = v => typeof v === 'string' ? v : JSON.stringify(v);
const store = Object.fromEntries(Object.entries(profil).map(([k, v]) => [k, asText(v)]));
const fichierContenu = opt.contenu || (store['devoirs-content'] ? null : join(root, '..', 'devoirs-data', 'content.json'));
if (fichierContenu) {
  if (!existsSync(fichierContenu)) fail(`pas de contenu : ${fichierContenu} introuvable (--contenu)`);
  store['devoirs-content'] = readFileSync(fichierContenu, 'utf8');
}

// A local server: art, voices and the drawings load as on GitHub Pages.
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.webmanifest': 'application/manifest+json' };
const serveur = createServer((req, res) => {
  const chemin = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
  const f = join(root, chemin || 'index.html');
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${serveur.address().port}/index.html`;

let pw;
try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const navigateur = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const erreurs = [];
const slug = e => (e.replace(/^#/, '') || 'accueil').replace(/[^a-zA-Z0-9-]+/g, '-');
for (const t of tailles) {
  const { width, height, ...reste } = TAILLES[t];
  const ctx = await navigateur.newContext({ viewport: { width, height }, ...reste, locale: 'fr-FR', ...(opt.fige ? { reducedMotion: 'reduce' } : {}) });
  if (opt.fige) await ctx.addInitScript(() => { // the same « random » numbers on every run
    let a = 20261221; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  });
  if (!opt.porte) await ctx.addInitScript(() => { try { sessionStorage.setItem('mm.pgate', String(Date.now())); } catch (e) {} });
  await ctx.addInitScript(s => {
    if (sessionStorage.getItem('ecran.seme')) return;
    sessionStorage.setItem('ecran.seme', '1'); localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
  }, store);
  const page = await ctx.newPage();
  page.on('pageerror', e => erreurs.push(`${t} : ${e.message}`));
  if (opt.fige) await page.clock.setFixedTime(new Date('2026-12-21T09:00:00+08:00'));
  await page.goto(base);
  await page.waitForTimeout(800);
  // no sync key here: the key screen is taken away, as the real app does once a key is entered
  await page.evaluate(ftue => {
    document.querySelectorAll('.as-lock').forEach(x => x.remove());
    document.documentElement.classList.remove('as-locked');
    if (!ftue) { const f = document.getElementById('ftue'); if (f) f.remove(); document.body.classList.remove('in-ftue'); }
  }, !!opt.ftue);
  if (opt.avant) await page.evaluate(opt.avant);
  for (const e of opt.ecrans) {
    await page.evaluate(h => { if (location.hash === h) route(); else location.hash = h; }, e === '#' ? '' : e);
    await page.waitForTimeout(opt.attente ?? 1500);
    if (opt.fige) await page.evaluate(() => { // every movement stopped at its start: CSS, Web Animations and SVG (SMIL)
      if (!document.getElementById('ecran-fige')) { const st = document.createElement('style'); st.id = 'ecran-fige';
        st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}'; document.head.appendChild(st); }
      document.getAnimations().forEach(a => { try { a.pause(); a.currentTime = 0; } catch (e) {} });
      document.querySelectorAll('svg').forEach(s => { try { s.pauseAnimations(); s.setCurrentTime(0); } catch (e) {} });
      // a drawing used as a background image (album décors: petals, snow...) keeps moving inside its own document: left out
      document.querySelectorAll('*').forEach(el => { const b = getComputedStyle(el).backgroundImage;
        if (b && b.includes('data:image/svg+xml') && /@keyframes|animation/.test(decodeURIComponent(b))) el.style.backgroundImage = b.replace(/url\("data:image\/svg\+xml[^"]*"\)/g, 'none'); });
    });
    const f = join(sortie, `${slug(e)}-${t}.png`);
    await page.screenshot({ path: f, fullPage: !!opt.pleine });
    console.log(f);
  }
  await ctx.close();
}
await navigateur.close();
serveur.close();
if (erreurs.length) { console.error('Erreurs JavaScript :\n' + erreurs.join('\n')); process.exit(1); }
