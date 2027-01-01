// CON-178 (31/12/2026) : les exercices anglais « Les sons et les syllabes » et « Écoute et comprends ». Ce contrôle ouvre l'app
// en anglais et vérifie, à chaque étape : le découpage redonne le mot, la bonne réponse est le son du mot, aucune autre réponse
// n'est défendable (même son, ou paire que beaucoup d'enfants entendent pareil), au moins 8 questions différentes, quatre
// choix distincts, seulement des sons déjà appris.
//   node tools/check-sons-anglais.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage(), bad = [];
p.on('pageerror', e => bad.push('erreur JavaScript ' + e.message));
await p.addInitScript(() => { localStorage.setItem('devoirs.lang', '"en"'); localStorage.setItem('devoirs.langs', '["en-GB"]'); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); });
await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
const r = await p.evaluate(() => {
  const X = LECT.sonsEN(), pk = LECT.PACKS['en-GB'], e = [], by = new Map(X.mots.map(m => [m.w, m.S])), kinds = {}; let n = 0;
  X.mots.forEach(m => { const w = pk.words.find(x => x.w === m.w); if (!w) e.push('mot inconnu : ' + m.w); });
  if (by.size !== X.mots.length) e.push('un mot est découpé deux fois');
  for (let k = 0; k < pk.steps.length; k++) {
    const taught = new Map(); X.mots.forEach(m => { const w = pk.words.find(x => x.w === m.w); if (w && w.k <= k) m.S.forEach(y => { if (!y.odd) taught.set(y.g, y.s); }); });
    const keys = new Set();
    for (let t = 0; t < 6; t++) for (const q of X.questions(k)) { n++; keys.add(q.key); const [kind, w] = q.key.split(':'), S = by.get(w), at = `étape ${k}, ${q.key}`; kinds[kind] = (kinds[kind] || 0) + 1;
      if (pk.words.find(x => x.w === w).k > k) e.push(at + ' : mot pas encore appris');
      if (q.tiles) { if (q.w.map(x => x.t).join() !== S.map(y => y.g).join() || q.o.map(x => x.x.t).sort().join() !== S.map(y => y.g).sort().join()) e.push(at + ' : étiquettes fausses'); if (q.o.map(x => x.x.t).join() === q.w.map(x => x.t).join()) e.push(at + ' : déjà dans l’ordre'); continue; }
      if (q.opts.length !== 4 || new Set(q.opts.map(o => o.t)).size !== 4) e.push(at + ' : pas quatre choix différents');
      if (kind === 'count') { if (+q.opts[q.r].t !== S.length) e.push(at + ' : compte faux'); }
      else if (kind === 'blend') { if (q.opts[q.r].t !== pk.words.find(x => x.w === w).e) e.push(at + ' : mauvais dessin'); }
      else { const y = kind === 'first' ? S[0] : kind === 'last' ? S[S.length - 1] : S[1]; if (q.opts[q.r].t !== y.g) e.push(at + ' : mauvais son');
        if (y.odd && y.g === 's' && q.opts.some(o => /^(ss|se)$/.test(o.t))) e.push(at + ' : deux façons d’écrire la même fin (CON-199)'); // rose, nose
        q.opts.forEach((o, j) => { if (j === q.r) return; const s = taught.get(o.t); if (!s) e.push(at + ` : « ${o.t} » pas encore appris`); else if (s === y.s || X.jamais.includes(y.s + ' ' + s)) e.push(at + ` : « ${o.t} » est défendable`); }); } }
    if (keys.size < 8) e.push(`étape ${k} : ${keys.size} questions sur les sons`);
    const L = new Set(LECT.build(pk, 'ecoute', k).map(q => q.key)); if (L.size < 8) e.push(`étape ${k} : ${L.size} questions à écouter`);
  }
  return { e: [...new Set(e)], n, kinds, mots: X.mots.length };
});
await b.close(); bad.push(...r.e); if (Object.keys(r.kinds).length !== 6) bad.push('il manque une sorte de question : ' + Object.keys(r.kinds));
if (bad.length) { console.error(`Sons en anglais, ${bad.length} problème(s) :\n  - ` + bad.slice(0, 30).join('\n  - ')); process.exit(1); }
console.log(`Sons en anglais : ${r.mots} mots découpés, ${r.n} questions tirées (${Object.entries(r.kinds).map(([a, c]) => a + ' ' + c).join(', ')}), une seule réponse juste à chaque fois.`);
