// TEC-62 (Glums, 31 décembre 2026) : sans réseau, la voix de l'appareil lisait les exercices et des dessins devenaient des « ? ».
//  1. l'app s'ouvre avec le réseau, garde sa réserve (ici une petite liste), puis le serveur s'arrête et l'app est rouverte :
//     une voix de la réserve se joue ; une voix déjà entendue par morceaux (Range, comme Safari) aussi ; un dessin de la
//     réserve s'affiche ; un dessin jamais vu laisse sa place vide, sans « ? » ;
//  2. avec le contenu privé : chaque phrase de vrais combats du CP, à tous les niveaux, est dans hors-ligne.json.
//   node tools/check-hors-ligne.mjs [content.json]   (défaut ../devoirs-data/content.json, partie 2 passée s'il est absent)
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join, normalize, extname } from 'node:path';
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const root = resolve(new URL('..', import.meta.url).pathname), bad = [], file = process.argv.slice(2).find(a => !a.startsWith('--')) || join(root, '..', 'devoirs-data', 'content.json');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const list = JSON.parse(readFileSync(join(root, 'hors-ligne.json'), 'utf8'));
const IN = 'Regarde et écoute.', HEARD = 'Le son est ici.', NEVER = 'On lit une syllabe après l’autre.';
let few = null; // the short list of part 1, once the page has given the key of its sentence
const srv = createServer((q, r) => {
  const path = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html', f = join(root, path);
  if (path === 'hors-ligne.json' && q.headers.host.startsWith('localhost')) { r.writeHead(few ? 200 : 404, { 'Content-Type': 'application/json' }).end(few ? JSON.stringify(few) : ''); return; }
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end();
  const b = readFileSync(f), m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), h = { 'Content-Type': T[extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  if (!m) return r.writeHead(200, h).end(b);
  const e = m[2] ? Math.min(+m[2], b.length - 1) : b.length - 1; r.writeHead(206, { ...h, 'Content-Range': `bytes ${m[1]}-${e}/${b.length}` }).end(b.subarray(+m[1], e + 1)); });
await new Promise(r => srv.listen(0, r));
const port = srv.address().port, br = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--autoplay-policy=no-user-gesture-required'] });
const base = { 'devoirs.lang': '"fr"', 'devoirs.name': '"Essai"', 'devoirs.avatar': '{"hair":"queue"}', 'devoirs.ftue': '{"done":"2026-12-20","was":"profil existant"}', 'devoirs.reset': '"2026-12-18-zero"' };
const tiny = JSON.stringify({ sections: ['lecture', 'maths', 'geo', 'science'], maths: { count: 10, exercises: [{ id: 'count', type: 'count', max: 20, title: 'count' }] }, science: { themes: [], questions: [] } });

// one page per subject, side by side: a fight takes long to draw at some levels
async function coverage() {
  if (!existsSync(file)) return console.log('contenu privé absent : la liste complète n’est pas comparée aux combats.');
  const c = readFileSync(file, 'utf8'); let n = 0; const out = [];
  await Promise.all(['maths', 'geo', 'science', 'orthographe', 'lecture'].map(async cat => {
    const p = await (await br.newContext({ serviceWorkers: 'block' })).newPage(), t0 = Date.now();
    await p.addInitScript(([s, c]) => { for (const k in s) localStorage.setItem(k, s[k]); localStorage.setItem('devoirs-content', c); }, [base, c]);
    await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForFunction(() => VOX && window.LECT && window.GEO);
    const r = await p.evaluate(([j, z]) => {
      const have = new Set(Object.values(j.voix.fr).flat().flatMap(([, d, k]) => k.split(' ').map(x => d + '/' + x))), out = new Set(), seen = new Set();
      const say = (l, t) => { if (!t) return; const x = sayable(hanSay(String(t), l)), k = VOX_DIR[l] + '/' + voxKey(x); if (!voxHas(x, l) || seen.has(k)) return; seen.add(k); if (!have.has(k)) out.add(`${z} · ${l} : ${x}`); };
      const all = (q, l) => { say(l, q.voice || q.say); if (z !== 'maths') say(l, q.fix); if (!q.noHear) (q.choices || []).forEach(c => q.labels ? say(l, cap(q.labels[c])) : z === 'geo' && say(l, cap(gname(c).n))); };
      const stop = Date.now() + 15000, build = { maths: L => buildTest(L), geo: L => buildGeoTest(L), science: L => buildSciTest(L), orthographe: (L, l) => buildOrthTest(L, l), lecture: (L, l) => LECT.testQs(LECT.PACKS[l], L, 15) };
      let turns = 0; // as many turns of every level as fit in 15 s
      do { for (const l0 of z === 'orthographe' || z === 'lecture' ? catLangs(z) : ['fr-FR']) for (let L = 0; L <= Math.min(classTop(z, l0), levelsOf(z, l0) - 1); L++) { store.set(lvlKey(z, z === 'orthographe' || z === 'lecture' ? l0 : ''), L); for (const q of build[z](L, l0)) {
        if (z === 'lecture') { if (q.g) { [].concat(q.say || []).forEach(t => say(l0, t)); if (q.fix) say(l0, q.fix.say); } } else if (q.n != null && q.say == null) say(l0, String(q.n)); else all(q, q.lg || l0); } } } while (++turns < 10 && Date.now() < stop);
      return { n: seen.size, turns, out: [...out] }; }, [list, cat]);
    console.log(`${cat} : ${r.n} phrases de vrais combats (${r.turns} tours, ${((Date.now() - t0) / 1000).toFixed(0)} s), ${r.out.length} hors de la réserve.`); n += r.n; out.push(...r.out); await p.close(); }));
  // a few rare draws may escape the list; more than one in a hundred means a kind of question it does not know
  out.slice(0, 15).forEach(x => console.log('  ' + x)); if (n < 500 || out.length > n / 100) bad.push('la réserve ne couvre pas les combats du CP');
}
async function offline() {
  const url = `http://localhost:${port}/index.html`, p = await (await br.newContext()).newPage();
  await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); window.__d = [];
    Object.defineProperty(window, 'speechSynthesis', { value: { speaking: false, getVoices: () => [{ name: 'A', lang: 'fr-FR', voiceURI: 'a', localService: true }], cancel() {}, resume() {}, addEventListener() {}, speak(u) { if (u.volume !== 0) __d.push('appareil'); setTimeout(() => u.onend && u.onend(), 100); } } });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; this.volume = 1; }; }, { ...base, 'devoirs-content': tiny });
  const ready = () => p.waitForFunction(() => VOX && VOX.fr && typeof hlGo === 'function' && navigator.serviceWorker.controller, null, { timeout: 20000 });
  const say = t => p.evaluate(async t => { hush(); __d.length = 0; await Promise.race([speak(t, 'fr-FR', .9), new Promise(r => setTimeout(r, 6000))]); return __d.join() || (VA.error || !VA.duration ? 'rien' : 'clip'); }, t);
  await p.goto(url); await ready();
  few = { voix: { fr: { '*': [[0, 'fr', await p.evaluate(t => voxKey(t), IN)]] } }, art: 'lieux/carrefour.webp', grib: {} };
  await say(HEARD); // through the audio element, never asked whole by the page
  await p.evaluate(() => hlGo()); await p.waitForFunction(() => hlAll === 2 && hlHave === 2 && !hlRun, null, { timeout: 15000 });
  srv.closeAllConnections(); await new Promise(r => { srv.close(r); srv.closeAllConnections(); });
  await p.goto(url); await ready();
  for (const [t, want] of [[IN, 'clip'], [HEARD, 'clip'], [NEVER, 'appareil']]) { const got = await say(t); if (got !== want) bad.push(`sans réseau, « ${t} » : ${got} au lieu de ${want}`); }
  const im = await p.evaluate(async () => { const d = document.createElement('div'); d.innerHTML = '<img src="art/lieux/carrefour.webp?v=1"><img src="art/lieux/mairie.webp"><svg width="9" height="9"><image href="art/lieux/carrefour.webp?v=1" width="9" height="9"/></svg><svg width="9" height="9"><image href="art/lieux/parc.webp?v=1" width="9" height="9"/></svg>'; document.body.append(d);
    await new Promise(r => setTimeout(r, 1500)); return [...d.querySelectorAll('img,image')].map(x => getComputedStyle(x).visibility).join(); });
  if (im !== 'visible,hidden,visible,hidden') bad.push('dessins sans réseau : ' + im);
}
const t = setTimeout(() => { console.error('check-hors-ligne: trop long'); process.exit(1); }, 110000);
if (process.argv.includes('--reseau')) await offline(); else { await coverage(); await offline(); } clearTimeout(t);
await br.close(); srv.close();
if (bad.length) { console.error('check-hors-ligne: ' + bad.join('\n')); process.exit(1); }
console.log('check-hors-ligne: OK');
