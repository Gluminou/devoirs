// LOC-15 (1/1/2027) : le chinois ajouté à l'app (Lecture et Orthographe). Ce contrôle ouvre l'app en français avec le chinois et vérifie :
//   - au moins 8 questions différentes à chaque étape de chaque exercice de Lecture proposé, quatre choix distincts ;
//   - les 16 syllabes apprises d'un bloc à l'école (zhi, shi, yi, yue…) ne sont jamais coupées en deux sons ;
//   - aucune mauvaise réponse n'est un autre caractère du mot entendu ou lu ;
//   - 一 (yī) porte le ton vraiment dit dans un mot (一片 yí piàn, 一群 yì qún), comme dans le manuel officiel ;
//   - chaque nombre demandé en Orthographe s'écrit avec les touches affichées (千 et 万 manquaient au-delà de 999).
//   node tools/check-chinois.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage(), bad = [];
p.on('pageerror', e => bad.push('erreur JavaScript ' + e.message));
await p.addInitScript(() => { localStorage.setItem('devoirs.lang', '"fr"'); localStorage.setItem('devoirs.langs', '["fr-FR","zh-CN"]'); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); });
await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForFunction(() => window.LECT && typeof letterBoard === 'function');
const r = await p.evaluate(() => {
  const e = new Set(), pk = LECT.PACKS['zh-CN'], bare = s => s.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').normalize('NFC');
  const tone = s => { const m = s.normalize('NFD').match(/[\u0304\u0301\u030c\u0300]/); return m ? ' \u0304\u0301\u030c\u0300'.indexOf(m[0]) : 0; };
  const whole = new Set('zhi chi shi ri zi ci si yi wu yu ye yue yuan yin yun ying'.split(' ')); let n = 0, yi = 0, nombres = 0;
  for (const id of LECT.exIds('zh-CN')) for (let k = 0; k < pk.steps.length; k++) {
    const keys = new Set(), at = `Lecture, ${id}, étape ${k}`;
    for (let i = 0; i < 12; i++) for (const q of LECT.build(pk, id, k)) { n++; const key = q.key || (q.t && q.t.w) || q.t || q.s.map(t => t.t).join(''); keys.add(key);
      const t = (q.opts || []).map(o => typeof o === 'string' ? o : o.w ? o.w : typeof o.t === 'string' ? o.t : o.t ? o.t.map(x => x.t).join('') : o.h); if (new Set(t).size !== 4) e.add(`${at}, ${key} : pas quatre choix différents`);
      if (id === 'pinyin') { const [a, s] = key.split(':'); if (a !== 'pt' && whole.has(bare(s))) e.add(`${at} : ${s} est coupé en deux sons`); }
      if (id === 'hanzi') { const d = document.createElement('div'); d.innerHTML = q.fix.h; const w = d.textContent.split('·')[1].trim();
        if (!key.startsWith('hp:')) t.forEach((c, j) => { if (j !== q.r && w.includes(c)) e.add(`${at}, ${key} : « ${c} » est aussi dans ${w}`); });
        if (key.startsWith('hw:') && /^一/.test(w)) { yi++; d.innerHTML = q.stem; const [x, y] = d.querySelector('rt').textContent.split(' '); if (x !== (tone(y) === 4 ? 'yí' : 'yì')) e.add(`${w} : ${x} ${y}`); } } }
    if (keys.size && keys.size < 8) e.add(`${at} : ${keys.size} questions`); }
  for (const [lo, hi] of NZH) { const d = document.createElement('div'); d.innerHTML = letterBoard('zh-CN', () => {}, () => {}, () => {}, hi).html; const on = new Set([...d.querySelectorAll('[data-c]')].map(x => x.dataset.c));
    if ([...d.querySelectorAll('[data-c] small')].some(s => /undefined/.test(s.textContent))) e.add(`clavier jusqu'à ${hi} : pinyin manquant`);
    for (let x = lo; x <= hi; x += hi > 5000 ? 7 : 1) { nombres++; const w = NumWords.say(x, 'zh-CN'); if (![...w].every(c => on.has(c))) { e.add(`nombres jusqu'à ${hi} : ${x} (${w}) ne peut pas s'écrire`); break; } } }
  if (!yi) e.add('aucun mot en 一 vu, le contrôle ne prouve rien');
  return { e: [...e], n, nombres };
});
await b.close(); bad.push(...r.e);
if (bad.length) { console.error(`Chinois, ${bad.length} problème(s) :\n  - ` + bad.slice(0, 30).join('\n  - ')); process.exit(1); }
console.log(`Chinois : ${r.n} questions de Lecture, ${r.nombres} nombres qui s'écrivent avec les touches affichées.`);
