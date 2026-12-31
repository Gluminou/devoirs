// Usage journal (Glums, 21 December 2026, step 1 of the Claude Doc « Monstres Malins : statistiques d'usage après la
// sortie »): events stay on the device. Fails when
//  - a track('…') call in the page names an event missing from TRACK (it would be dropped silently),
//  - the journal code could send anything (fetch, XMLHttpRequest, sendBeacon, WebSocket in its block, sendBeacon anywhere),
//  - in Chromium: the journal is written in a synced key (devoirs.*), changes a real devoirs.* key, keeps an event or a
//    field outside TRACK, keeps a value longer than allowed, writes while the parents' switch is off, or the page
//    asks the network for anything on load.
//   node tools/check-track.mjs
import { pageBrute } from './page-brute.mjs';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const html = pageBrute(); // TEC-67: the published page has no comments left
const bad = [];

// 1. static
const start = html.indexOf('/* Usage journal'), end = html.indexOf('function trackBoot(){');
if (start < 0 || end < start) bad.push('the usage journal block (/* Usage journal … function trackBoot) is missing');
else {
  const block = html.slice(start, html.indexOf('\n', end));
  if (/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(block)) bad.push('the usage journal block contains a network call: step 1 sends nothing');
  const names = new Set([...block.slice(block.indexOf('const TRACK={'), block.indexOf('};', block.indexOf('const TRACK={'))).matchAll(/\b([a-z_]+):\[/g)].map(m => m[1]));
  for (const f of ['index.html', 'lecture.js']) {
    const src = f === 'index.html' ? html : readFileSync(resolve(root, f), 'utf8');
    for (const m of src.matchAll(/track\(\s*(?:'([^']+)'|([^,)]+))/g)) {
      if (m[1] && !names.has(m[1])) bad.push(`${f}: track('${m[1]}') is not in TRACK`);
      if (m[2]) for (const n of m[2].matchAll(/'([^']+)'/g)) if (!names.has(n[1])) bad.push(`${f}: track(${m[2].trim()}) names '${n[1]}', not in TRACK`);
    }
  }
}
if (/sendBeacon/.test(html)) bad.push('index.html uses sendBeacon: nothing is sent at step 1');

// 2. in the browser, with a real profile
const REAL = { 'devoirs.name': JSON.stringify('Chloé'), 'devoirs.lvl.maths': '7', 'devoirs.avatar': JSON.stringify({ hair: 'queue' }) };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); // CHROME: a local Chrome where Playwright's own cannot be downloaded
const ctx = await b.newContext();
await ctx.addInitScript(real => { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); for (const [k, v] of Object.entries(real)) localStorage.setItem(k, v); } }, REAL);
const p = await ctx.newPage(), errs = [], net = [];
p.on('pageerror', e => errs.push(String(e)));
p.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) net.push(r.url()); });
await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
await p.waitForTimeout(300);
const r = await p.evaluate(() => {
  track('reponse', { c: 'maths', k: 'add:3+4', r: true, sec: 4, m: 'test', name: 'Chloé', typed: 'sept' });
  track('pas_un_evenement', { c: 'maths' });
  track('ecran', { p: 'x'.repeat(200) });
  const l = JSON.parse(localStorage.getItem('devoirs-local.track') || '[]');
  localStorage.setItem('devoirs-local.track.off', '1'); const n = l.length;
  track('ecran', { p: 'apres-coupure' });
  const off = JSON.parse(localStorage.getItem('devoirs-local.track') || '[]').length;
  localStorage.removeItem('devoirs-local.track.off');
  const synced = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('devoirs.') && /track/.test(k)) synced.push(k); }
  const real = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('devoirs.')) real[k] = localStorage.getItem(k); }
  return { l, n, off, synced, real, TRACK };
});
if (!r.l.some(x => x.e === 'session_debut')) bad.push('no session_debut written');
if (!r.l.some(x => x.e === 'reponse')) bad.push('a valid event (reponse) was not written');
if (r.off !== r.n) bad.push('an event was written while the parents\' switch was off');
if (r.synced.length) bad.push('journal keys in synced storage: ' + r.synced.join(', '));
for (const [k, v] of Object.entries(REAL)) if (r.real[k] !== v) bad.push(`real profile: ${k} changed`);
for (const x of r.l) {
  if (!r.TRACK[x.e]) bad.push('kept an event outside TRACK: ' + x.e);
  for (const [k, v] of Object.entries(x)) {
    if (!['t', 's', 'e', 'x'].includes(k) && !(r.TRACK[x.e] || []).includes(k)) bad.push(`kept a field outside TRACK: ${x.e}.${k}`);
    if (typeof v === 'string' && v.length > 80) bad.push(`kept a value of ${v.length} characters in ${x.e}.${k}`);
  }
}
if (JSON.stringify(r.l).includes('Chlo')) bad.push('a name reached the journal');
// Google Fonts (already there before the journal) is the one request allowed for now: it shows the device's IP to
// Google, so the fonts must be served from this repo before the beta (step 2 of the Doc).
net.filter(u => !/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)).forEach(u => bad.push('network request on load: ' + u));
errs.forEach(e => bad.push('page error: ' + e));
await b.close();
if (bad.length) { console.error('check-track: ' + bad.length + ' problem(s)\n - ' + bad.join('\n - ')); process.exit(1); }
console.log(`check-track: OK (${r.l.length} events written, TRACK has ${Object.keys(r.TRACK).length} events, nothing sent)`);
