// CON-184 (31/12/2026, vérification de l'anglais) : le programme anglais du Year 2 demande d'ajouter trois nombres à un
// chiffre et de comparer des mesures avec <, > et =. Ce contrôle construit ces questions dans l'app anglaise et vérifie
// chaque réponse, le pas des niveaux, et que l'app française n'a ni l'un ni l'autre.
//   node tools/check-year2-notions.mjs   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const lang of ['en', 'fr']) {
  const p = await b.newPage(); p.on('pageerror', e => bad.push(`${lang} : erreur JavaScript ${e.message}`));
  await p.addInitScript(l => { localStorage.setItem('devoirs-content', JSON.stringify({ sections: ['maths'], maths: { count: 10, exercises: [{ id: 'm', type: 'mental', max: 1, title: 'A' }, { id: 'c', type: 'compare', max: 100, title: 'B' }] } }));
    localStorage.setItem('devoirs.lang', JSON.stringify(l)); localStorage.setItem('devoirs.ftue', '{"done":"2026-12-20"}'); }, lang);
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const e = [], st = MSTEPS.mental.map(x => x[1]); let three = 0, meas = 0;
    for (let i = 0; i < 300; i++) { const q = GEN.mental(st[st.length - 1], st.length - 1); const m = q.q.match(/^(\d) \+ (\d) \+ (\d) = \?$/); if (m) { three++; if (+m[1] + +m[2] + +m[3] !== q.a) e.push('somme fausse ' + q.q + ' ' + q.a); } }
    for (let i = 0; i < 400; i++) { const q = GEN.compare(100); const m = q.q.match(/^(\d+) ([a-z]+) \? (\d+) ([a-z]+)$/); if (m) { meas++; const s = +m[1] < +m[3] ? '<' : +m[1] > +m[3] ? '>' : '='; if (m[2] !== m[4]) e.push('deux unités ' + q.q); if (q.a !== s) e.push('signe faux ' + q.q + ' ' + q.a); } }
    // CON-184: figures. Each picture is read again from its drawing: the fold is tried on a grid of points, the sides are counted.
    const pts = v => v.match(/<path d="M([^"Z]*)Z"/)[1].split('L').map(p => p.split(' ').map(Number));
    const inside = (P, x, y) => { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) o = !o; return o; };
    const apart = (P, Q) => { let n = 0; for (let x = -57; x < 60; x += 3) for (let y = -57; y < 60; y += 3) if (inside(P, x + .3, y + .2) !== Q(x + .3, y + .2)) n++; return n; };
    const figs = {};
    if (UIL === 'en') for (let i = 0; i < 2500; i++) { const q = GEN.formes(2), c = q.k[0]; if (!q.pics || !'yzwg'.includes(c)) continue; (figs[c] = figs[c] || new Set()).add(q.k);
      if (q.choices.length !== 4 || new Set(q.choices.map(x => pts(q.pics[x]).join())).size !== 4 && c !== 'y') e.push('pas quatre dessins différents ' + q.k);
      const good = q.choices.filter(x => { const P = pts(q.pics[x]);
        if (c === 'y') { const l = q.pics[x].match(/<path d="M(\S+) (\S+)L(\S+) (\S+)" stroke="#D/).slice(1).map(Number), t = 2 * Math.atan2(l[3] - l[1], l[2] - l[0]); const n = apart(P, (X, Y) => inside(P, X * Math.cos(t) + Y * Math.sin(t), X * Math.sin(t) - Y * Math.cos(t))); if (n > 12 && n < 60) e.push(`trop proche pour un enfant ${n} ${q.k} ${x}`); return n <= 12; }
        if (c === 'z') { const R = pts(q.html); return apart(P, (X, Y) => inside(R, -X, Y)) <= 12; }
        const n = +q.html.match(/(\d) sides/)[1]; return c === 'w' ? P.length !== n : P.length === n; });
      if (good.length !== 1 || good[0] !== q.a) e.push(`figure : ${good.length} réponses justes, ${q.k} ${q.a} ${good}`); }
    const figFew = UIL === 'en' ? [...'yzwg'].filter(c => !figs[c] || figs[c].size < 8) : [];
    return { figFew, frFig: UIL !== 'en' && MSTEPS.formes.some(x => x[1] > 1), e: [...new Set(e)], three, meas, st }; });
  if (lang === 'en') { if (r.figFew.length) bad.push('en : figures, moins de 8 questions : ' + r.figFew); if (!r.three) bad.push('en : aucune addition de trois nombres'); if (!r.meas) bad.push('en : aucune comparaison de mesures'); }
  else { if (r.frFig) bad.push(lang + ' : figures du Year 2 apparues'); if (r.three) bad.push('fr : addition de trois nombres apparue en français'); if (r.meas) bad.push('fr : comparaison de mesures apparue en français'); }
  r.e.slice(0, 5).forEach(x => bad.push(`${lang} : ${x}`));
  await p.close();
}
await b.close();
if (bad.length) { console.error(`Notions du Year 2, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log('Notions du Year 2 : trois nombres à ajouter, mesures à comparer et figures, réponses justes, en anglais seulement.');
