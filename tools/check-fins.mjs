// JEU-210 (2 janvier) : les écrans de fin (exercice, victoire, « On commence ici ! ») et la carte avant un exercice, avec et sans
// thème, sur tablette, téléphone et ordinateur. Sur l'iPad de Glums, les frises du thème coupaient « Bravo ! » et les boutons.
// Chaque titre, bouton et carte doit être entier à l'écran, et rien d'étranger à la page ne doit être peint dessus.
//   node tools/check-fins.mjs        (CAP=dossier : garde aussi les images)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), S = JSON.stringify, bad = [], CAP = process.env.CAP;
const TAILLES = [[1366, 1024], [1024, 1366], [1180, 820], [820, 1180], [744, 1133], [390, 844], [360, 640], [1920, 1080], [1280, 720], [1024, 640]];
const THEMES = [null, ['lecture', 1], ['maths', 0]]; // sans thème, clair avec deux frises (celui de la photo), sombre
const seed = { 'devoirs-content': S({ sections: ['maths', 'geo', 'science', 'lecture', 'orthographe'], maths: { exercises: ['suites', 'count'].map(t => ({ id: t, type: t, title: t === 'count' ? 'Compter les objets' : 'Compter de 2 en 2' })) } }),
  'devoirs.name': '"Léa"', 'devoirs.grade': '"CP"', 'devoirs.lang': '"fr"', 'devoirs.langs': '["fr-FR"]', 'devoirs.ftue': S({ done: '2026-12-20', was: 'x' }), 'devoirs.petbonus': S({ i: 1, g: 1 }), 'devoirs.pet': S({ cat: 'bonus', i: 1 }),
  'devoirs.avatar': S({ hair: 'queue' }), 'devoirs.reset': '"2026-12-18-zero"', 'devoirs.chrono': 'true', 'devoirs.lvl.maths': '14' };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let vus = 0;
const taille = async ([width, height]) => { const p = await b.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); p.on('pageerror', e => bad.push(`${width}×${height} : erreur JavaScript ${e.message}`));
  await p.addInitScript(s => { for (const k in s) if (localStorage.getItem(k) == null) localStorage.setItem(k, s[k]); }, seed); await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
  await p.waitForFunction(() => typeof endCard === 'function' && typeof victoryEnd === 'function' && document.getElementById('view')?.firstElementChild);
  await p.addStyleTag({ content: '#ftip,.gtip,#endconf,.endconf{display:none!important}*{text-rendering:geometricPrecision!important}' });
  await p.evaluate(() => { window.pendingReveals = () => {}; window.W = ms => new Promise(f => setTimeout(f, ms)); document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked');
    // the painted order decides, so what lets a touch through must answer too
    const st = document.createElement('style'); st.textContent = '#tframe>*,#chrono,.mascot,.cguide{pointer-events:auto!important}'; document.head.append(st);
    const R = (c, k) => { const L = ladderOf(c), i = L.findIndex(e => e[0] === k); return rewardOf(c, i + 1, L[i]); };
    const fin = (ok, avant) => { header('Compter de 2 en 2', '#maths'); document.body.classList.remove('vicpage', 'nocorner'); const E = exList()[0]; if (avant) avant(E); endCard(ok, 10, 'maths', E.id, () => {}, '#maths', exResult('maths', E.type, ok, 10, 1, 4)); };
    const vic = o => { header('x', '#'); document.body.classList.add('nocorner', 'vicpage'); view().innerHTML = ''; victoryEnd({ ok: 9, n: 10, again() {}, done() {}, lang: '', cat: 'maths', ...o }); };
    window.PAGES = {
      'fin d\'exercice': () => fin(9), 'fin d\'exercice, pas encore': () => fin(5),
      'fin d\'un défi, monstre à réveiller': () => fin(9, E => { localStorage.removeItem('devoirs.mission'); const x = missionToday().list[0]; sessionDone(x.c, false, 10, 9, 60, x.l || undefined); store.set(cdKey('maths', ''), { L: level('maths'), d: today(), ex: [{ id: E.type, ok: false }] }); }),
      'victoire avec un cadeau': () => vic({ beat: 7, next: 14, rw: R('maths', 'P') || R('maths', 'S'), rCat: 'maths' }), 'victoire sans cadeau': () => vic({ beat: 7, next: 8, rw: null }),
      'victoire, tout est gagné': () => vic({ beat: 40, next: 41, rw: null, more: allWonHTML('maths') }), 'On commence ici !': () => vic({ beat: null, start: true, next: 0, rw: null }),
      'carte avant un exercice': () => { window.__why = 1; whyCard.still = 1; header('x', '#maths'); document.body.classList.remove('vicpage', 'nocorner'); whyCard('maths', exList()[0].id, 'Compter de 2 en 2', () => {}); } }; });
  for (const th of THEMES) { const noms = await p.evaluate(() => Object.keys(PAGES));
    await p.evaluate(t => { window.themePreview = t ? { cat: t[0], i: t[1] } : null; applyTheme(); }, th);
    for (const n of noms) { const ou = `${width}×${height}, ${th ? 'thème ' + th.join(' ') : 'sans thème'}, ${n}`;
      const r = await p.evaluate(async n => { const out = []; document.querySelectorAll('.whyc').forEach(x => x.remove()); PAGES[n](); chronoPlace(); await W(160);
        const e = document.querySelector('.whyc') || document.querySelector('.exend,.vicend'); if (!e) return ['la page ne se montre pas']; e.scrollTop = 0;
        if (e.scrollHeight > e.clientHeight + 1) out.push(`dépasse de ${e.scrollHeight - e.clientHeight} px en bas`); if (e.scrollWidth > e.clientWidth + 1) out.push(`dépasse de ${e.scrollWidth - e.clientWidth} px sur le côté`);
        const L = [...e.querySelectorAll('.ribbon>span,.btn,.excard,.excard b,.excard em,.vcard,.vcard b,.vlab,.dtrio,.lvlmove,.vmore p,.wgo')].filter(x => x.getClientRects().length); if (L.length < 2) out.push('rien à contrôler');
        // dark theme: the words of the page keep their contrast (its colours are its own, not the theme's)
        const rgb = c => { const m = c.match(/[\d.]+/g).map(Number); return /^color\(/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1]; }, lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
        for (const x of e.querySelectorAll('.gbub,.dtrio,.lvlmove,.vmore p,.btn,.vlab,.vcard b,.excard b,.excard em')) { if (!x.getClientRects().length || !x.textContent.trim()) continue; let f = x; while (f !== e && rgb(getComputedStyle(f).backgroundColor)[3] < .5) f = f.parentElement; if (f === e) continue;
          const a = lum(rgb(getComputedStyle(x).color)), z = lum(rgb(getComputedStyle(f).backgroundColor)), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); if (k < 4.5) out.push(`« ${x.textContent.trim().slice(0, 30)} » se lit mal (contraste ${k.toFixed(1)})`); }
        for (const x of L) { const q = x.getBoundingClientRect(), nom = (x.textContent.trim() || x.className).slice(0, 30); if (q.left < -1 || q.top < -1 || q.right > innerWidth + 1 || q.bottom > innerHeight + 1) { out.push(`« ${nom} » sort de l'écran`); continue; }
          const s = new Set(); for (const i of [.06, .25, .5, .75, .94]) for (const j of [.1, .5, .9]) { const h = document.elementFromPoint(q.left + q.width * i, q.top + q.height * j); if (h && !e.contains(h)) s.add(h.closest('#tframe') ? 'le décor du thème' : h.id ? '#' + h.id : '.' + (h.getAttribute('class') || h.tagName)); }
          if (s.size) out.push(`« ${nom} » est caché par ${[...s].join(', ')}`); }
        return out; }, n);
      vus++; r.forEach(x => bad.push(`${ou} : ${x}`)); if (CAP) await p.screenshot({ path: `${CAP}/fin-${width}x${height}-${th ? th.join('') : 'sans'}-${noms.indexOf(n)}.png` }); } }
  await p.close(); };
for (let i = 0; i < TAILLES.length; i += 4) await Promise.all(TAILLES.slice(i, i + 4).map(taille));
await b.close();
if (vus !== TAILLES.length * THEMES.length * 8) bad.push(`${vus} écrans vus seulement`);
if (bad.length) { console.error(`✗ ${bad.length} défaut(s) sur les écrans de fin :\n  ` + bad.join('\n  ')); process.exit(1); }
console.log(`✓ ${vus} écrans de fin entiers : ${TAILLES.length} tailles, avec et sans thème, rien devant un titre ou un bouton`);
