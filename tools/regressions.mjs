// Captures de chaque écran sur 4 tailles, comparées à celles de la version précédente (backlog TEC-03).
// À lancer avant chaque publication (node tools/release.mjs) : on voit tout de suite un écran qui a changé
// sans qu'on l'ait voulu.
//
//   node tools/regressions.mjs [--dossier D] [--profil F] [--maj]
//
// Le dossier de référence (défaut : /mnt/project-files/captures, sinon /tmp/captures) garde dans base/ les
// captures de la dernière version validée, avec le profil et le contenu utilisés. Ainsi la comparaison ne
// montre que ce que le CODE a changé, pas les progrès de Chloé ni le contenu modifié entre-temps.
//   - sans base : crée la base (profil : --profil, défaut ../devoirs-data/data.json) ;
//   - sinon : capture la version actuelle dans essai/ avec le profil et le contenu de la base, compare chaque
//     image et fabrique pour chaque écran changé une planche avant | après | différences (rouge) dans essai/ ;
//   - --maj : la version actuelle devient la base (après avoir regardé les planches).
// Les captures sont figées (mouvements réduits, hasard et date fixes : tools/ecran.mjs --fige).
// Chromium : le paquet playwright ; CHROME=<chemin> pour un Chrome installé.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, renameSync, readdirSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ECRANS = ['#', '#maths', '#maths/exercice', '#maths/test', '#orthographe', '#orthographe/exercice', '#orthographe/test', '#geo', '#geo/exercice', '#science',
  '#lecture', '#perso', '#garderobe', '#album', '#familiers', '#themes', '#bestiaire', '#espace', '#espace/matieres', '#espace/reglages', '#suivi/maths', '#suivi/lecture', '#matieres', '#voix'];
const SEUIL = 0.001; // part des pixels qui changent au-delà de laquelle un écran est signalé (0,1 %)
const fail = m => { console.error('regressions: ' + m); process.exit(1); };

const args = process.argv.slice(2), opt = {};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--dossier') opt.dossier = args[++i];
  else if (a === '--profil') opt.profil = args[++i];
  else if (a === '--maj') opt.maj = true;
  else fail(`option inconnue ${a}`);
}
const dossier = opt.dossier || (existsSync('/mnt/project-files') ? '/mnt/project-files/captures' : '/tmp/captures');
const base = join(dossier, 'base'), essai = join(dossier, 'essai');
const version = JSON.parse(readFileSync(join(root, 'version.json'), 'utf8')).version;

function capturer(sortie, profil) {
  rmSync(sortie, { recursive: true, force: true }); mkdirSync(sortie, { recursive: true });
  writeFileSync(join(sortie, 'profil.json'), JSON.stringify(profil));
  execFileSync(process.execPath, [join(root, 'tools', 'ecran.mjs'), '--fige', '--profil', join(sortie, 'profil.json'),
    '--sortie', sortie, '--attente', '1200', ...ECRANS], { stdio: ['ignore', 'ignore', 'inherit'] });
  writeFileSync(join(sortie, 'version.txt'), version + '\n');
}

if (opt.maj) {
  if (!existsSync(essai)) fail(`rien à valider : pas de ${essai}`);
  rmSync(base, { recursive: true, force: true }); renameSync(essai, base);
  console.log(`La version ${readFileSync(join(base, 'version.txt'), 'utf8').trim()} est la nouvelle base (${base}).`);
  process.exit(0);
}

if (!existsSync(join(base, 'profil.json'))) {
  const f = opt.profil || join(root, '..', 'devoirs-data', 'data.json');
  if (!existsSync(f)) fail(`pas de profil : ${f} introuvable (--profil)`);
  const p = JSON.parse(readFileSync(f, 'utf8')), profil = p && p.data && typeof p.data === 'object' ? p.data : p;
  if (!profil['devoirs-content']) profil['devoirs-content'] = readFileSync(join(root, '..', 'devoirs-data', 'content.json'), 'utf8');
  capturer(base, profil);
  console.log(`Base créée pour la version ${version} : ${readdirSync(base).filter(f => f.endsWith('.png')).length} captures dans ${base}.`);
  process.exit(0);
}

capturer(essai, JSON.parse(readFileSync(join(base, 'profil.json'), 'utf8')));
const avant = readFileSync(join(base, 'version.txt'), 'utf8').trim();
const images = readdirSync(essai).filter(f => f.endsWith('.png') && !f.startsWith('planche-')).sort();

// Comparison in the browser (canvas): no image library to install.
let pw;
try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const nav = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await nav.newPage();
const url = f => 'data:image/png;base64,' + readFileSync(f).toString('base64');
const changes = [];
for (const f of images) {
  const a = join(base, f), b = join(essai, f);
  if (!existsSync(a)) { changes.push({ f, part: 1, nouveau: true }); continue; }
  const r = await page.evaluate(async ([ua, ub]) => {
    const load = u => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = u; });
    const [A, B] = await Promise.all([load(ua), load(ub)]);
    const w = Math.max(A.width, B.width), h = Math.max(A.height, B.height);
    const px = img => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data; };
    const da = px(A), db = px(B), diff = new ImageData(w, h);
    let n = 0;
    for (let i = 0; i < da.length; i += 4) {
      const d = Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]);
      if (d > 48) { n++; diff.data.set([230, 30, 30, 255], i); } else { const g = 255 - (255 - (da[i] + da[i + 1] + da[i + 2]) / 3) * .25; diff.data.set([g, g, g, 255], i); }
    }
    if (!n) return { part: 0 };
    // the sheet: before | after | differences, side by side
    const s = new OffscreenCanvas(w * 3 + 40, h), x = s.getContext('2d'); x.fillStyle = '#334'; x.fillRect(0, 0, s.width, h);
    x.drawImage(A, 0, 0); x.drawImage(B, w + 20, 0); x.putImageData(diff, 2 * w + 40, 0);
    const blob = await s.convertToBlob({ type: 'image/png' });
    const buf = new Uint8Array(await blob.arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 32768) bin += String.fromCharCode(...buf.subarray(i, i + 32768));
    return { part: n / (w * h), sheet: btoa(bin) };
  }, [url(a), url(b)]);
  if (r.part > SEUIL) {
    const planche = join(essai, 'planche-' + f);
    writeFileSync(planche, Buffer.from(r.sheet, 'base64'));
    changes.push({ f, part: r.part, planche });
  }
}
await nav.close();
const disparus = readdirSync(base).filter(f => f.endsWith('.png') && !images.includes(f));
console.log(`Comparaison ${avant} → ${version} : ${images.length} captures, ${changes.length} écran(s) changé(s).`);
for (const c of changes) console.log(c.nouveau ? `  nouveau   ${c.f}` : `  ${(c.part * 100).toFixed(1).padStart(5)} %  ${c.f}  →  ${c.planche}`);
for (const f of disparus) console.log(`  disparu   ${f}`);
console.log(changes.length || disparus.length
  ? 'Regarder les planches (avant | après | différences en rouge). Si tout est voulu : node tools/regressions.mjs --maj'
  : 'Aucun écran ne bouge. node tools/regressions.mjs --maj pour en faire la base.');
