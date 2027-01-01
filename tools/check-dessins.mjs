// Glums' screenshots of 31 December 2026 (phone, dark): the ruler and the clock had white figures on a light shape, the
// robot of the grid left it on the way, the rubber stamp was cut, « Thème / Juste » showed under a victory, the corner
// character hid the end sentence, feather wings were cut flat.
//   node tools/check-dessins.mjs        (CHROME=/path/to/chrome if needed)
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => { const f = join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const c = await b.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, colorScheme: 'dark' }), p = await c.newPage();
p.on('pageerror', e => bad.push('erreur JavaScript : ' + e.message));
await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, {
  'devoirs-content': { sections: ['maths'], dictee: { langs: ['fr-FR'] }, maths: { count: 10, exercises: [{ id: 'reperage', type: 'reperage', title: 'Se repérer' }] }, science: { questions: [] }, geo: {} },
  'devoirs.reset': '2026-12-18-zero', 'devoirs.name': 'Léa', 'devoirs.chrono': true, 'devoirs.ftue': { done: '2026-01-01', place: 1 }, 'devoirs.missionstk': 3, 'devoirs.missionshow': -1, 'devoirs.guide': ['mesdefis', 'rangees'] });
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForTimeout(700);
bad.push(...await p.evaluate(async () => {
  const bad = [], wait = ms => new Promise(f => setTimeout(f, ms)), clean = () => document.querySelectorAll('.as-lock,#ftue,#reveal,#ftip').forEach(x => x.remove());
  clean(); document.documentElement.classList.remove('as-locked'); document.body.classList.remove('in-ftue');
  // the robot: every step of the way stays in the grid, and the good answer is where it arrives
  const D = { '→': [1, 0], '←': [-1, 0], '↑': [0, 1], '↓': [0, -1] }; let robots = 0, out = 0, wrong = 0;
  for (let s = 0; s < 6000; s++) { const q = make({ t: 'reperage', m: 2, s, lo: 1 }), m = q && String(q.k).match(/^m([0-3])([0-3])([→←↑↓]+)$/); if (!m) continue;
    robots++; let x = +m[1], y = +m[2]; if ([...m[3]].some(k => { x += D[k][0]; y += D[k][1]; return x < 0 || x > 3 || y < 0 || y > 3; })) out++; else if ('ABCD'[x] + (y + 1) !== q.a) wrong++; }
  if (robots < 100) bad.push('le robot du quadrillage n’a pas été trouvé'); if (out) bad.push(`le robot sort du quadrillage en chemin (${out} parcours sur ${robots})`); if (wrong) bad.push(`le robot : mauvaise réponse attendue (${wrong})`);
  // ART-50 (Glums, 1/01/2027: « Certaines icones ne suivent pas du tout la DA »): an icon drawn in code goes through V() (one
  // darker shade, one highlight), or it is a picture (ICOART). The names below are signs, not objects: a line is enough.
  { const flat = Object.keys(ICO).filter(k => !ICOART[k] && !String(ICO[k]).includes('ic~')); if (flat.length) bad.push('icônes restées plates, sans ombre ni reflet (fonction V, 06-icones-et-themes.js) : ' + flat.join(', ')); }
  // figures and lines on a light shape never take the page's ink
  for (const [n, s] of [['horloge', clockSVG(4, 0)], ['gâteau', pieSVG(4, 1)], ['bande', fracSVG(4, 1)], ['règle', rulerSVG(3, '#E5484D').replace(/<line[^>]*stroke-dasharray[^>]*>/, '')], ['quadrillage', gridSVG([]).split('</g>')[0]]])
    if (s.includes('currentColor')) bad.push(`${n} : traits ou chiffres de la couleur du texte sur un fond clair (illisible en sombre)`);
  const v = document.getElementById('view'), lum = s => { const m = s.match(/[\d.]+/g).map(Number); return (m[0] * .299 + m[1] * .587 + m[2] * .114); };
  v.innerHTML = '<div class="fstrip"><span class="fcell">4</span></div>'; { const s = getComputedStyle(v.querySelector('.fcell')); if (Math.abs(lum(s.color) - lum(s.backgroundColor)) < 90) bad.push('bande des nombres de la correction illisible en sombre'); }
  // the end sentence of an exercise, long enough to pass under the corner character
  header('Regarde l’image, trouve le mot', '#'); document.body.classList.remove('nocorner', 'battle'); companion('maths'); endCard(9, 10, 'maths', 'x', () => {}, '#', '<p class="lvlmove up">Exercice maîtrisé, tu as lu tout ce qui est prévu ici, bravo !</p>');
  clean(); await wait(300); v.querySelector('.party').style.minHeight = '640px'; await wait(500); // as when Gribouille's picture arrives late
  { const r = v.querySelector('.lvlmove').getBoundingClientRect(), m = document.getElementById('mascot'); if (m.offsetTop > r.bottom) bad.push('contrôle à revoir : la phrase de fin n’est pas sous le personnage'); else if (!m.classList.contains('peek')) bad.push('le personnage du coin cache la phrase de fin'); }
  { const h = document.getElementById('chrono'); if (!h || !h.closest('.top')) bad.push('téléphone : le temps passé n’est pas dans la ligne du titre'); }
  // a won fight: nothing under « Terminer »
  battle = { cat: 'maths', lang: '', L: 0, max: 10, hp: 0, dead: true, hits: 10 }; const keep = window.rewardOf; window.rewardOf = () => null; battleEnd(10, 10, () => {}, '#maths', '<table class="recap"><tr><th>Thème</th></tr></table>', ''); await wait(500); window.rewardOf = keep;
  if (document.querySelector('.recap')) bad.push('un tableau est affiché sous l’écran de victoire'); if (!document.querySelector('.vicend')) bad.push('l’écran de victoire ne s’affiche pas');
  // the stamp scene
  clean(); document.body.classList.remove('vicpage'); store.set('devoirs.missionshow', 3); stampScene(); await wait(900);
  { const st = document.querySelector('.mstage'); if (!st) bad.push('la scène du tampon ne s’ouvre pas'); else if (getComputedStyle(st).overflow !== 'visible') bad.push('le tampon est coupé par le bord de sa carte'); }
  // the feather wings: a layer cut flat has a long full first row
  for (const d of ['', 's/']) { const i = new Image(); i.src = `art/perso/${d}item/orthographe-e3-under-fixed.webp`; await i.decode(); const cv = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), g = cv.getContext('2d'); g.drawImage(i, 0, 0);
    const w = 150, a = g.getImageData(0, 0, w, i.height).data; for (let y = 0; y < i.height; y++) { let n = 0; for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 200) n++; if (n) { if (n > 40) bad.push(`les ailes de plume sont coupées en haut (${d || 'fille'})`); break; } } }
  return bad;
}));
await b.close(); srv.close();
if (bad.length) { console.error('check-dessins :\n' + bad.join('\n')); process.exit(1); }
console.log('check-dessins : robot, règle, horloge, tampon, ailes, fin d’exercice et victoire en ordre');
