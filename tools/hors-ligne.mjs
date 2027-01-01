// La réserve hors ligne (TEC-62, Glums 31 décembre 2026 : « is it because we are not online? »). Un iPad sans réseau ne
// connaissait que les voix et les dessins déjà rencontrés : une phrase nouvelle était lue par la voix de l'appareil, un
// dessin nouveau devenait un « ? ». Ce programme écrit hors-ligne.json, la liste de ce que l'app doit garder d'avance
// (src/js/59-hors-ligne.js) : les voix de la classe ouverte, par langue de l'app, matière et niveau, et les dessins.
// Le contenu privé n'y est pas : seulement les noms des fichiers, déjà publics.
//
//   node tools/hors-ligne.mjs [content.json] [--check]    (défaut : ../devoirs-data/content.json ; passé s'il est absent)
//   CHROME=<chemin> pour un Chrome installé. Lancé à chaque sortie (tools/release.json).
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), check = args.includes('--check');
const file = args.find(a => !a.startsWith('--')) || join(root, '..', 'devoirs-data', 'content.json'), out = join(root, 'hors-ligne.json');
if (!existsSync(file)) { console.log(`contenu privé absent (${file}) : hors-ligne.json gardé tel quel.`); process.exit(existsSync(out) ? 0 : 1); }
const content = readFileSync(file, 'utf8');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const srv = createServer((q, r) => { const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const voix = {};
await Promise.all(['fr', 'en'].map(async ui => {
  const p = await (await b.newContext({ serviceWorkers: 'block' })).newPage();
  p.on('pageerror', e => { console.error(ui + ' : ' + e.message); process.exitCode = 1; });
  await p.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.addInitScript(([c, ui]) => { localStorage.setItem('devoirs-content', c); localStorage.setItem('devoirs.lang', JSON.stringify(ui)); }, [content, ui]);
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.waitForFunction(() => VOX && window.LECT && window.GEO, null, { timeout: 30000 });
  voix[ui] = await p.evaluate(() => {
    // the draws of the Lecture are random: always the same ones here, so that the list changes only with the content
    let n = 7; Math.random = () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; };
    const V = UI_VOICE, seen = new Set(), g = {};
    const add = (cat, L, lang, t) => { if (t == null || t === '') return; const x = sayable(hanSay(String(t), lang)); if (!voxHas(x, lang)) return;
      const f = VOX_DIR[lang] + '/' + voxKey(x); if (seen.has(f)) return; seen.add(f); ((g[cat] = g[cat] || {})[L] = g[cat][L] || []).push(f); };
    // what every screen may say: the shapes and written instructions of maths, the objects, the instructions of the Lecture
    mathHearAll().forEach(t => add('*', 0, V, t)); objSayAll().forEach(t => add('*', 0, V, t)); LECT.consignes().forEach(t => add('*', 0, V, t)); tutoNarrSays().forEach(t => add('*', 0, V, t));
    for (const l of ['fr-FR', 'en-GB', 'zh-CN']) for (let i = 0; i <= 100; i++) add(l === V ? '*' : 'orthographe.' + l, 0, l, String(i)); // the numbers of the CP
    for (const [, T] of BOUB_T) T.forEach(i => add('*', 0, V, String(i)));
    // a subject with no level in the open class (Histoire in the French CP) is not shown: not kept either
    for (const cat of QCM_CATS.filter(c => c === 'orthographe' || isFinite(classTop(c)))) for (const Q of sQs(cat)) { const q = makeSci({ id: Q.id, s: 1 }, cat); if (!q) continue; const l = q.lg || V, k = q.lg ? cat + '.' + l : cat, L = +Q.lvl || 0; if (L > classTop(cat, l)) continue;
      add(k, L, l, q.voice || q.say); add(k, L, l, q.fix); if (!q.noHear) q.choices.forEach(c => add(k, L, l, cap(q.labels[c]))); }
    geoAll().forEach((l, i) => { const L = l.at ?? i; if (L > classTop('geo')) return; for (const id of l.items) for (const f of formsOf(l.kind)) for (let s = 1; s <= (GBANK(l.kind) ? 300 : 4); s++) for (const z of [s, s * 7919 + 13]) { const q = makeGeo({ k: l.kind, f, id, s: z, upTo: 99 }); if (!q) continue;
      add('geo', L, V, q.say); add('geo', L, V, q.fix); (q.choices || []).forEach(c => add('geo', L, V, cap(q.labels ? q.labels[c] : gname(c).n))); } });
    for (const e of exList()) (MSTEPS[e.type] || []).forEach(([L, m], j, S) => { if (L > classTop('maths')) return; let calm = 0;
      for (let i = 0; i < 20000 && calm < 1200; i++) { const q = make({ t: e.type, m, lo: i % 2 && j ? S[j - 1][1] : 0, s: i * 7919317 + j * 131 + 7 }); if (!q || !q.say) { if (i > 40) break; continue; } const k = 'x' + q.say; if (seen.has(k)) calm++; else { seen.add(k); calm = 0; add('maths', L, V, q.say); } } });
    // SON-41: what the correction of each step says
    for (const e of exList()) (MSTEPS[e.type] || []).forEach(([L, m], j, S) => { if (L > classTop('maths')) return; for (let i = 0; i < 400; i++) { const q = make({ t: e.type, m, lo: i % 2 && j ? S[j - 1][1] : 0, s: i * 7919317 + j * 131 + 7 }); if (q) corrParts(q).forEach(t => add('maths', L, V, t)); } });
    if (GEN.mystere && GEN.mystere.texts) GEN.mystere.texts().forEach(t => add('maths', classTop('maths'), V, t));
    for (const l of Object.keys(LECT.PACKS)) { const pk = LECT.PACKS[l], c = 'lecture.' + l, top = Math.min(classTop('lecture', l), LECT.levels(l) - 1);
      for (let k = 0; k <= top; k++) for (let r = 0; r < 2; r++) for (const q of LECT.testQs(pk, k, 60)) {
        if (q.g) { [].concat(q.say || []).forEach(t => add(c, k, l, t)); if (q.fix) add(c, k, l, q.fix.say); }
        else if (q.id === 'texte') add(c, k, l, q.Q.q); else if (q.id === 'vocab') add(c, k, l, q.Q); else if (q.t && typeof q.t.w === 'string') add(c, k, l, pk.plain(q.t.w)); }
      LECT.sayAll().forEach(([x, t]) => { if (x === l) add(c, top, l, t); }); }
    learnedSayAll().forEach(([l, t]) => add('*', 1, l, t));
    // [level, « key key … »] by subject; the folder is said once: every clip of a group is in the same language
    const o = {}; for (const c in g) for (const L of Object.keys(g[c]).map(Number).sort((a, b) => a - b)) { const d = {}; g[c][L].sort().forEach(f => { const [k, x] = f.split('/'); (d[k] = d[k] || []).push(x); }); for (const k in d) (o[c] = o[c] || []).push([L, k, d[k].join(' ')]); }
    return o;
  });
}));
await b.close(); srv.close();

// the drawings and sounds of art/ the app shows (the sources, sheets and trial files are not listed)
const art = [], walk = d => readdirSync(join(root, d), { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(`${d}/${e.name}`) : /\.(webp|png|svg|mp3)$/.test(e.name) && art.push(`${d}/${e.name}`.slice(4)));
walk('art'); art.sort();
const grib = { fr: 'gfr', en: 'gen' }, j = { voix, art: art.join(' '), grib }, s = JSON.stringify(j) + '\n';
const size = l => l.reduce((a, f) => a + statSync(join(root, f)).size, 0) / 1e6;
for (const ui in voix) for (const c in voix[ui]) { const l = voix[ui][c].flatMap(([, d, k]) => k.split(' ').map(x => `voix/${d}/${x}.mp3`)); console.log(`${ui} · ${c} : ${l.length} voix, ${size(l).toFixed(1)} Mo, niveaux ${voix[ui][c].map(x => x[0]).filter((x, i, a) => a.indexOf(x) === i).length}`); }
console.log(`dessins et bruitages : ${art.length}, ${size(art.map(f => 'art/' + f)).toFixed(1)} Mo ; hors-ligne.json : ${(s.length / 1000).toFixed(0)} ko`);
if (check) { if (!existsSync(out) || readFileSync(out, 'utf8') !== s) { console.error('hors-ligne.json n’est plus à jour : node tools/hors-ligne.mjs'); process.exit(1); } } else writeFileSync(out, s);
