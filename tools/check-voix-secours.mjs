// Backlog SON-30 (26 December 2026, Glums on the map: « en français, j'ai entendu une voix système »): every sentence has
// its recording, yet the device's voice read some of them when the clip could not play the first time. Here the app runs
// in the situations that did it, and the device's voice must stay silent in each: a list of clips that comes late, a
// request that fails once, the copies in memory lost while the app was aside, a sentence refused before any touch
// (Safari), then what follows it. Last, clips that never come: the device's voice does read, she is never left without.
//   node tools/check-voix-secours.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join, normalize, extname } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [], S = JSON.stringify;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const srv = createServer((q, r) => {
  const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html');
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${srv.address().port}/index.html`;

// half a second of silence as a WAV: the clips themselves are not what is checked
const wav = (() => { const n = 4000, b = Buffer.alloc(44 + n, 128); b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40); return b; })();
const clip = r => r.fulfill({ body: wav, contentType: 'audio/wav' }).catch(() => {});
// two sentences of the narrator recorded for good
const A = 'Regarde, je te montre.', B = 'Regarde le dessin, puis touche la bonne phrase.';

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function run(name, { mp3 = clip, index, ios }, steps, want) {
  const ctx = await browser.newContext({ serviceWorkers: 'block', hasTouch: true, viewport: { width: 1000, height: 800 } }), p = await ctx.newPage();
  await p.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.route(u => /\.mp3$/.test(u.pathname), mp3);
  if (index) await p.route(u => /voix\/index\.json$/.test(u.pathname), index);
  await p.addInitScript(({ ios }) => {
    window.__d = [];
    Object.defineProperty(window, 'speechSynthesis', { value: { speaking: false, getVoices: () => [{ name: 'Amélie', lang: 'fr-FR', voiceURI: 'a', localService: true }], cancel() {}, resume() {}, addEventListener() {},
      speak(u) { if (u.volume === 0) return; __d.push('appareil'); setTimeout(() => u.onend && u.onend(), 300); } } });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; this.volume = 1; };
    // Safari: a sound starts only if its element has been played once during a touch
    const play = HTMLMediaElement.prototype.play; let touch = 0;
    ['touchend', 'click'].forEach(e => window.addEventListener(e, () => { touch = 1; setTimeout(() => { touch = 0; }, 0); }, true));
    HTMLMediaElement.prototype.play = function () {
      if (ios && !this.__ok) { if (!touch) { __d.push('refus'); return Promise.reject(new DOMException('no touch', 'NotAllowedError')); } this.__ok = 1; }
      const q = play.call(this); if (!/^data:/.test(this.src)) q.then(() => __d.push('clip')).catch(() => {}); return q; };
    if (!localStorage.getItem('devoirs.lang')) {
      const set = { 'devoirs.lang': '"fr"', 'devoirs.name': '"Essai"', 'devoirs.avatar': '{"hair":"queue"}', 'devoirs.ftue': '{"done":"2026-12-20","was":"profil existant"}', 'devoirs.reset': '"2026-12-18-zero"' };
      for (const k in set) localStorage.setItem(k, set[k]); }
  }, { ios });
  await p.goto(url); await p.waitForFunction(() => typeof speak === 'function');
  await p.evaluate(() => { hush(); __d.length = 0; const s = document.createElement('style'); s.textContent = 'body>[role=dialog]{display:none!important}'; document.head.appendChild(s); });
  await steps(p);
  const d = await p.evaluate(() => __d), said = d.filter(x => x !== 'refus').join(' ');
  if (said !== want) bad.push(`${name} : attendu « ${want} », entendu « ${said || 'rien'} »`);
  await ctx.close();
}
const say = (p, t) => p.evaluate(t => { speak(t, 'fr-FR', .9); }, t), rest = (p, ms) => p.waitForTimeout(ms), touch = p => p.touchscreen.tap(3, 3);
const ready = p => p.waitForFunction(() => VOX && VOX.fr);
const once = () => { const n = {}; return r => { const f = new URL(r.request().url()).pathname; return (n[f] = (n[f] || 0) + 1) < 2 ? r.abort() : clip(r); }; };

await Promise.all([
  run('liste des voix en retard de 6 s', { index: async r => { await new Promise(x => setTimeout(x, 6000)); r.continue().catch(() => {}); } }, async p => { await touch(p); await say(p, A); await rest(p, 7500); }, 'clip'),
  run('liste des voix en échec la première fois', { index: (n => r => ++n < 2 ? r.abort() : r.continue())(0) }, async p => { await touch(p); await say(p, A); await rest(p, 3500); }, 'clip'),
  run('enregistrement en échec la première fois', { mp3: once() }, async p => { await touch(p); await ready(p); await say(p, A); await rest(p, 2500); }, 'clip'),
  run('copies en mémoire perdues au retour dans l’app', {}, async p => { await touch(p); await ready(p); await p.evaluate(async t => { voxPre([t], 'fr-FR'); await new Promise(r => setTimeout(r, 700)); if (![...VOXMEM.values()].some(Boolean)) __d.push('pas de copie'); for (const v of VOXMEM.values()) if (v) URL.revokeObjectURL(v); }, A); await say(p, A); await rest(p, 1500); }, 'clip'),
  run('phrase refusée avant le premier toucher, puis la suivante', { ios: 1 }, async p => { await ready(p); await say(p, A); await rest(p, 600); await touch(p); await rest(p, 1600); await say(p, B); await rest(p, 1200); }, 'clip clip'),
  run('enregistrements introuvables', { mp3: r => r.fulfill({ status: 404 }) }, async p => { await touch(p); await ready(p); await say(p, A); await rest(p, 3500); }, 'appareil'),
]);
await browser.close(); srv.close();
if (bad.length) { console.error('check-voix-secours: ' + bad.length + ' problème(s)\n' + bad.join('\n')); process.exit(1); }
console.log('check-voix-secours: OK (6 situations, la voix de l’appareil ne parle que si les enregistrements ne viennent jamais)');
