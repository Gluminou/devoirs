// Every text of the child's screens is readable in every theme (Glums' photo, 26 December 2026: « Défi du jour » was
// written in white on cream with a dark theme). A box with its own fixed background must also fix its text colour.
// For each of the THEMES and without a theme, light and dark device, opens the main screens and fails when a text has
// less than 2.6:1 of contrast with the flat colour behind it (locked things, dimmed on purpose, are left out).
//   node tools/check-contraste.mjs [--liste]
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), MIN = 2.6;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), bad = new Map();
// a child in the middle of her game; the real content is private, the names of the subjects are enough
const tests = ['maths', 'geo', 'science'].flatMap(a => Array.from({ length: 6 }, (_, lvl) => ({ a, win: true, lvl, ok: 10, n: 10, d: '2026-12-20' })));
const SEED = {
  'devoirs-content': JSON.stringify({ sections: ['dictee', 'lecture', 'maths', 'geo', 'science'], dictee: { langs: ['fr-FR'] }, science: { questions: [] }, geo: {},
    maths: { count: 10, exercises: [['formes', 'Les formes'], ['add', 'Additions'], ['sub', 'Soustractions'], ['compter', 'Compter les objets'], ['mystere', 'Le nombre mystère']].map(([type, title]) => ({ id: type, type, max: 20, title })) } }),
  'devoirs.name': '"Léa"', 'devoirs.avatar': '{"hair":"queue"}', 'devoirs.tests': JSON.stringify(tests), 'devoirs.ftue': JSON.stringify({ done: '2026-12-20', was: 'profil existant' }),
};
const run = async scheme => {
  const p = await b.newPage({ viewport: { width: 820, height: 1180 }, colorScheme: scheme, reducedMotion: 'reduce' });
  p.on('pageerror', e => bad.set(`erreur JavaScript : ${e.message}`, { t: new Set([scheme]), k: 0 }));
  await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, SEED);
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
  const r = await p.evaluate(async MIN => {
    const wait = ms => new Promise(f => setTimeout(f, ms)), out = [];
    document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); document.body.classList.remove('in-ftue');
    window.placeNeeded = () => false; window.firstDirect = () => ''; window.ftuePicking = () => false; window.pendingReveals = () => {};
    window.defiFor = c => ({ ok: c === 'geo', l: '', c });
    const rgb = s => { const m = s.match(/[\d.]+/g); if (!m) return null; let v = m.map(Number); if (/^color\(srgb/.test(s)) v = v.map((x, i) => i < 3 ? x * 255 : x); return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; };
    const lum = c => { const f = c.slice(0, 3).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
    const over = (a, z) => [0, 1, 2].map(i => a[i] * a[3] + z[i] * (1 - a[3])).concat(1);
    const behind = e => { const stack = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage !== 'none' && x !== document.body && x !== document.documentElement) return null; const c = rgb(s.backgroundColor); if (c && c[3] > 0) { stack.push(c); if (c[3] === 1) break; } }
      let z = [255, 255, 255, 1]; for (const c of stack.reverse()) z = over(c, z); return z; };
    const SCREENS = { accueil: () => home(), matiere: () => catHome('maths'), 'défi terminé': () => catHome('geo'), exercices: () => { location.hash = '#maths/exercice'; }, 'fin d\'exercice': () => endCard(7, 10, 'maths', 'add', () => {}, '#maths/exercice'),
      combat: () => { location.hash = '#maths/test'; }, 'garde-robe': () => { location.hash = '#garderobe'; }, effets: () => { location.hash = '#effets'; }, 'affiche d\'un mini-jeu': () => { window._miniTry = 1; location.hash = '#minijeux/bouboules'; }, défis: () => { location.hash = '#defis'; }, 'fin d\'un défi': () => { window._misMsg = { t: Date.now(), i: 0 }; endCard(7, 10, 'maths', 'add', () => {}, '#maths/exercice'); }, familiers: () => { location.hash = '#familiers'; }, bestiaire: () => { location.hash = '#bestiaire'; },
      // ART-43, ART-46: the boxes of some exercises had a white background on a dark device (the content is private: same classes here)
      'nombre mystère': () => { location.hash = '#maths/exercice/mystere'; },
      'cases des exercices': () => { if (window.LECT && LECT.css) LECT.css(); header('Cases', '#'); view().innerHTML = `<div class="chg"><div class="chga">un chat</div><div class="chgb"><button class="chgp">deux</button> <button class="chgp">chats</button></div></div>
        <div class="punct"><button class="pw">le</button><button class="pw">chat</button></div><div class="lsopts"><button class="lsopt"><span class="syl0">la</span><span class="syl1">pi</span><span class="syl0">ne</span></button></div>
        <p class="nextgift"><span>À gagner : un sticker</span></p><div class="pad"><button class="del">⌫</button><button class="go">✓</button></div><div class="row"><button class="btn big ok">✓ Valider</button><button class="btn">Indice suivant ▶</button></div>`; if (window.icoify) icoify(view()); } };
    const themes = [null, ...Object.keys(THEMES).flatMap(cat => THEMES[cat].map((T, i) => ({ cat, i, n: T.name })))];
    for (const [name, open] of Object.entries(SCREENS)) {
      location.hash = '#x'; await wait(30); open(); await wait(250);
      if (name.includes('défi') && name !== 'défi terminé' && !document.querySelector('.dtr,.dtrio')) out.push([`${name} : rien à l'écran, le contrôle ne voit rien`, 'tous', 0]);
      if (name === 'nombre mystère') { await wait(400); if (!document.querySelector('.mysgrid .mc')) out.push(['nombre mystère : aucune case, le contrôle ne voit rien', 'tous', 0]); }
      if (name === 'exercices' && !document.querySelector('.exbox')) out.push(['exercices : aucune case, le contrôle ne voit rien', 'tous', 0]);
      for (const t of themes) {
        window.themePreview = t; themeOn = '?'; applyTheme();
        const w = document.createTreeWalker(document.querySelector('.wrap'), NodeFilter.SHOW_TEXT), seen = new Set(); let x;
        while (x = w.nextNode()) {
          const e = x.parentElement; if (!/[\p{L}\p{N}✓⌫]/u.test(x.nodeValue) || seen.has(e) || e.closest('svg,style,script,.locked,[disabled],#app-updates') || !e.getClientRects().length) continue; seen.add(e);
          const bg = behind(e), s = getComputedStyle(e), fg = rgb(s.color); if (!bg || !fg || +s.opacity < .5) continue;
          const a = lum(over(fg, bg)), z = lum(bg), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05);
          if (k < MIN) out.push([`${name} : « ${x.nodeValue.trim().slice(0, 40)} » <${e.tagName.toLowerCase()} ${String(e.className).slice(0, 30)}> dans ${String((e.closest('[class]') || e).className).slice(0, 30)}`, t ? t.n : 'sans thème', +k.toFixed(2)]);
        }
        // ART-46: the one-colour arrows (◀ ▶ ↩ 🔄) drawn in plum vanished on a dark screen; a sign needs 3:1
        for (const g of document.querySelectorAll('.wrap svg.emi.mk')) { if (!g.getClientRects().length) continue; const bg = behind(g.parentElement), fg = rgb(getComputedStyle(g).color); if (!bg || !fg) continue;
          const a = lum(over(fg, bg)), z = lum(bg), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05);
          if (k < 3) out.push([`${name} : flèche dessinée dans ${String((g.parentElement.closest('[class]') || g).className).slice(0, 30)}`, t ? t.n : 'sans thème', +k.toFixed(2)]); }
      }
    }
    return out;
  }, MIN);
  for (const [w, t, k] of r) { const v = bad.get(w) || { t: new Set(), k: 99 }; v.t.add(t + (scheme === 'dark' && t === 'sans thème' ? ' (appareil sombre)' : '')); v.k = Math.min(v.k, k); bad.set(w, v); }
  await p.close();
};
await Promise.all(['light', 'dark'].map(run));
await b.close();
if (bad.size) { console.error(`Textes illisibles (contraste sous ${MIN}) :`); for (const [w, v] of bad) console.error(`  - ${w} : ${v.k} (${[...v.t].join(', ')})`); process.exit(1); }
console.log('Contraste : les textes de 14 écrans se lisent dans tous les thèmes.');
