// Fabrique le site publié (TEC-78, Glums, 2 janvier 2027 : personne ne doit pouvoir copier le code de l'app).
//
//   node tools/publier.mjs <dossier vide ou à créer>      (npm install --no-save esbuild@0.28.2 avant)
//
// Le dépôt est privé ; seul ce dossier va sur GitHub Pages (.github/workflows/publier.yml). Il contient :
//   index.html, familles.html   la page d'entrée (src/coque.js) : demande la clé ou le code, ouvre le programme ;
//   p/<porte>-<version>.mm      le programme entier, chiffré, un fichier par famille et un pour l'app de tous les jours ;
//   art/, voix/, fonts/, flags/, icônes, manifestes, sw.js, version.json, familles.json (déjà chiffré).
// Pour les contrôles seulement : --familles F (un autre familles.json) et --sans-medias (ni art/ ni voix/).
// Ni src/, ni tools/, ni README, ni scripts lisibles. Dans le programme : les commentaires partent, les noms locaux sont
// raccourcis, et chaque famille a sa marque (la casse des couleurs du style, tirée de sa clé) : tools/marque.mjs la relit.
// Les pages index.html et familles.html du dépôt (tools/build.mjs) restent les mêmes : ce sont elles que les contrôles jouent.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, cpSync, statSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { webcrypto, createHash, randomBytes } from 'node:crypto';
import { join, dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { marquer } from './marque.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), lire = f => readFileSync(join(root, f), 'utf8'), fail = m => { console.error('publier: ' + m); process.exit(1); };
const arg = n => process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : '';
const out = resolve(process.argv[2] || fail('donner le dossier à fabriquer.')), fCoffre = arg('--coffre') || join(root, 'coffre.json'), CLAIR = arg('--clair'); // --clair D : les deux pages avant chiffrement, pour les contrôles
if (existsSync(out) && readdirSync(out).length) fail(`${out} n'est pas vide.`);
if (out === root || out.startsWith(root + '/src') || root.startsWith(out + '/')) fail('pas dans les sources.');
let esbuild; try { esbuild = createRequire(process.env.ESBUILD ? join(resolve(process.env.ESBUILD), 'x.js') : import.meta.url)('esbuild'); } catch (e) { fail('esbuild manque : npm install --no-save esbuild@0.28.2'); }
const coffre = JSON.parse(readFileSync(fCoffre, 'utf8')), fFam = arg('--familles') || join(root, 'familles.json'), hFam = JSON.parse(readFileSync(fFam, 'utf8')).h;

/* ---------- le programme : une page, tous ses scripts dedans ---------- */
const js = (s, nom) => { const r = esbuild.transformSync(s, { loader: 'js', minifyWhitespace: true, minifyIdentifiers: true, legalComments: 'none', charset: 'utf8', sourcefile: nom }).code; if (/<\/script/i.test(r)) fail(`${nom} : « </script » dans le code.`); return r; };
const css = s => esbuild.transformSync(s, { loader: 'css', minifyWhitespace: true, legalComments: 'none', charset: 'utf8' }).code;
const DEDANS = ['hors-ligne.json', 'voix/index.json', 'changelog.json']; // lus par l'app avec fetch : servis de l'intérieur
function programme(nom) {
  let p = lire(nom).replace(/MM_FAMILLES=\{h:"\w*"\}/, `MM_FAMILLES={h:"${hFam}"}`); const mis = [];
  const inclus = f => { mis.push(f); return `<script>${js(lire(f), f)}</script>`; };
  // les deux chargeurs « document.write(<script src=…) » et les scripts à part deviennent des scripts de la page, à leur place
  let n = 0;
  p = p.replace(/<script>(?:\/\*(?:(?!\*\/)[\s\S])*\*\/)?\s*document\.write\(`<script src="sync\.js\?v=[^\n]*<\/script>/, () => { n++; return '\u0001sync.js\u0002'; })
    .replace(/<script>(?:\/\*(?:(?!\*\/)[\s\S])*\*\/)?\s*\(\(\)=>\{const v=[^\n]*for\(const f of(\[[^\]]*\])\)document\.write\(`<script src=[^\n]*<\/script>/, (m, l) => { n++; return JSON.parse(l.replace(/'/g, '"')).map(f => `\u0001${f}.js\u0002`).join(''); })
    .replace(/<script src="([\w.-]+\.js)"><\/script>/g, (m, f) => `\u0001${f}\u0002`);
  if (n !== 2) fail(`${nom} : les chargeurs de scripts ont changé de forme (src/index.html).`);
  p = p.replace(/<script( id="\w+")?>([\s\S]*?)<\/script>/g, (m, id, s) => `<script${id || ''}>${js(s, nom)}</script>`);
  p = p.replace(/<style>([\s\S]*?)<\/style>/g, (m, s) => `<style>${css(s)}</style>`);
  p = p.replace(/\u0001([^\u0002]+)\u0002/g, (m, f) => inclus(f));
  if (/<script[^>]*\ssrc=/.test(p)) fail(`${nom} : un script est encore chargé à part.`);
  const f = JSON.stringify(Object.fromEntries(DEDANS.map(x => [x, lire(x)]))).replace(/</g, '\\u003c');
  const sert = `<script>(function(){var F=${f},V=window.fetch;window.fetch=function(u,o){try{var b=new URL('.',location.href).pathname,x=new URL(typeof u==='string'?u:u.url||u,location.href),n=x.origin===location.origin&&x.pathname.indexOf(b)===0?x.pathname.slice(b.length):'';if(Object.prototype.hasOwnProperty.call(F,n))return Promise.resolve(new Response(F[n],{headers:{'Content-Type':'application/json'}}))}catch(e){}return V.apply(window,arguments)}})()</script>`;
  const i = p.indexOf('<title>'); if (i < 0) fail(`${nom} : pas de <title>.`);
  return { page: p.slice(0, i) + sert + p.slice(i), mis };
}

/* ---------- la page d'entrée ---------- */
function coque(nom, V) {
  const F = nom === 'familles.html', page = lire(nom), k = page.indexOf('\n<style>\n'); if (k < 0) fail(`${nom} : le début de la page est introuvable.`);
  let c = lire('src/coque.js'), mots = {};
  if (F) {
    const ecran = [...lire('familles.js').matchAll(/\/\* @coque \*\/([\s\S]*?)\/\* @fin \*\//g)].map(m => m[1]); if (ecran.length !== 2) fail('familles.js : les passages « @coque » ont disparu.');
    if (!c.includes('/* @@ecran-du-code */')) fail('src/coque.js : « @@ecran-du-code » a disparu.');
    c = c.replace('/* @@ecran-du-code */', () => ecran.join('\n'));
    const bac = { window: {} }; bac.window.window = bac.window; vm.runInNewContext(lire('i18n.js'), bac); const I = bac.window.I18N || bac.I18N;
    for (const l of ['en', 'zh']) { mots[l] = {}; for (const m of ecran.join('\n').matchAll(/tt\((?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')\)/g)) { const s = m[1] != null ? JSON.parse(`"${m[1]}"`) : m[2].replace(/\\'/g, "'"); if (I[l][s]) mots[l][s] = I[l][s]; } }
  }
  const style = lire('src/styles.css'), polices = style.split('\n').filter(l => /^@font-face\{font-family:'(Fredoka|Nunito)'/.test(l)).join('\n');
  const lettres = ['--display', '--body'].map(v => (style.match(new RegExp(`${v}:[^;]+;`)) || fail('src/styles.css : ' + v))[0]).join('');
  const verrou = 'html,body{min-height:100%}.as-lock{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px 18px;background:Canvas;color:CanvasText;color-scheme:light dark;font:16px/1.45 system-ui,sans-serif}.as-lock>div{width:100%;max-width:400px;display:grid;gap:14px}.as-lock h2,.as-lock p{margin:0}.as-lock label{display:grid;gap:4px;font-size:13px}.as-lock input{font:inherit;padding:11px 12px;border-radius:10px;border:1px solid rgba(127,127,127,.5);background:transparent;color:inherit;box-sizing:border-box;width:100%}.as-lock button{font:700 16px system-ui,sans-serif;padding:12px 16px;border:0;border-radius:10px;background:#2B5CC8;color:#fff}.as-lock .e{color:#d0443e}.as-lock .e:empty{display:none}';
  const portes = { v: V, f: F, ...(F ? { s: coffre.s, n: coffre.n, c: coffre.familles.map(({ i, k }) => ({ i, k })), t: mots } : {}) };
  const tete = page.slice(0, k).replace(/<script>([\s\S]*?)<\/script>/g, (m, s) => `<script>${js(s, nom)}</script>`);
  return `${tete}\n<style>${css(polices + '\n:root{' + lettres + '}' + verrou)}</style>\n</head>\n<body>\n<script>const COQUE=${JSON.stringify(portes).replace(/</g, '\\u003c')};\n${js(c, 'coque.js')}</script>\n</body>\n</html>\n`;
}

/* ---------- chiffrer ---------- */
const S = webcrypto.subtle;
async function chiffrer(pub, clair) {
  const e = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']), moi = Buffer.from(await S.exportKey('raw', e.publicKey));
  const bits = await S.deriveBits({ name: 'ECDH', public: await S.importKey('raw', Buffer.from(pub, 'base64'), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, e.privateKey, 256);
  const k = await S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: moi, info: Buffer.from('mm-programme') }, await S.importKey('raw', bits, 'HKDF', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const iv = randomBytes(12); return Buffer.concat([moi, iv, Buffer.from(await S.encrypt({ name: 'AES-GCM', iv }, k, deflateRawSync(Buffer.from(clair, 'utf8'), { level: 9 })))]);
}

const t0 = Date.now(), app = programme('index.html'), fam = programme('familles.html');
const V = createHash('sha256').update(app.page).update(fam.page).update(coffre.h).digest('hex').slice(0, 12); // la même tant que rien ne change
mkdirSync(join(out, 'p'), { recursive: true });
writeFileSync(join(out, 'index.html'), coque('index.html', V)); writeFileSync(join(out, 'familles.html'), coque('familles.html', V));
if (CLAIR) { mkdirSync(CLAIR, { recursive: true }); writeFileSync(join(CLAIR, 'index.html'), app.page); writeFileSync(join(CLAIR, 'familles.html'), fam.page); }
for (const c of [coffre.app, ...coffre.familles]) writeFileSync(join(out, 'p', `${c.id}-${V}.mm`), await chiffrer(c.pub, marquer((c === coffre.app ? app : fam).page, c.pub)));
// les autres fichiers de l'app : ce que le navigateur demande par son adresse, et rien d'autre
const BON = new Set(['.webp', '.png', '.svg', '.mp3', '.woff2']);
for (const d of ['art', 'voix', 'fonts', 'flags'].slice(process.argv.includes('--sans-medias') ? 2 : 0)) cpSync(join(root, d), join(out, d), { recursive: true, filter: f => statSync(f).isDirectory() || BON.has(extname(f)) });
for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-512-android.png', 'manifest.webmanifest', 'familles.webmanifest']) cpSync(join(root, f), join(out, f));
cpSync(fFam, join(out, 'familles.json'));
const { v, version, date } = JSON.parse(lire('version.json')); writeFileSync(join(out, 'version.json'), JSON.stringify({ v, version, date, notes: [] }) + '\n'); // les nouveautés restent dans le programme
const sw = lire('sw.js'), dedans = new Set([...app.mis, ...fam.mis, ...DEDANS]), sw2 = sw.replace(/'([\w./-]+\.(?:js|json))',?\s*/g, (m, f) => dedans.has(f) ? '' : m);
if (sw2 === sw) fail('sw.js : la liste CORE a changé de forme.');
writeFileSync(join(out, 'sw.js'), js(sw2, 'sw.js')); writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log(`Site fabriqué dans ${out} : version ${version}, programme ${V}, ${coffre.familles.length + 1} portes, ${((Date.now() - t0) / 1000).toFixed(1)} s.`);
