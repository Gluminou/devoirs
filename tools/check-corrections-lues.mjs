// SON-41 (Glums, 1 January 2027): after a mistake in maths, the narrator says the right answer, then a short rule.
//  1. in French and in English, every question of the CP has its answer and its rule in words, without a figure;
//  2. on the screen: « Suivant » waits for the two sentences, in order; « Réécouter » says them again; a right answer says
//     nothing; while the sentences are not recorded, « Suivant » does not wait.
//   node tools/check-corrections-lues.mjs        CHROME=<path> to use an installed Chrome
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const root = resolve(new URL('..', import.meta.url).pathname), url = pathToFileURL(resolve(root, 'index.html')).href, bad = [];
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
await Promise.all(['fr', 'en'].map(async ui => {
  const p = await b.newPage({ viewport: { width: 820, height: 1180 } }); p.on('pageerror', e => bad.push(`${ui} : erreur ${e.message}`));
  await p.addInitScript(ui => { const S = { 'devoirs-content': JSON.stringify({ sections: ['maths'], maths: { exercises: [{ id: 'add', type: 'add', title: 'x' }] }, reset: '2020-01-01' }), 'devoirs.reset': '"2020-01-01"', 'devoirs.name': '"Lina"', 'devoirs.grade': '"CP"', 'devoirs.lang': JSON.stringify(ui), 'devoirs.ftue': '{"done":"2026-12-20"}', 'devoirs.missionoff': 'true', 'devoirs.lvl.maths': '20' }; for (const k in S) localStorage.setItem(k, S[k]); }, ui);
  await p.goto(url); await p.waitForTimeout(800);
  bad.push(...await p.evaluate(ui => { const out = new Set();
    for (const t in MSTEPS) for (const [l, m] of MSTEPS[t]) { if (l > 23 || !GEN[t]) continue;
      for (let s = 0; s < 150; s++) { const q = make({ t, m, s }); if (!q) continue; const a = CORR.phrase(ui, t, q.a), r = CORR.rule(ui, t, q.why);
        if (!a) out.add(`${ui} ${t} : aucune phrase pour la réponse ${q.a}`); else if (/\d|undefined/.test(a)) out.add(`${ui} ${t} : « ${a} »`); if (!r) out.add(`${ui} ${t} : aucune règle pour « ${q.why} »`); } }
    return [...out].slice(0, 12); }, ui));
  await p.evaluate(() => { window.pendingReveals = () => {}; document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); });
  // one addition, answered with the keypad; rec: are the sentences recorded?
  const play = (right, rec) => p.evaluate(async ([right, rec]) => { const W = ms => new Promise(r => setTimeout(r, ms)), said = []; hush();
    const q = make({ t: 'add', m: 10, s: 3 }), L = corrParts(q); window.speak = t => { said.push(t); return W(120); };
    const d = VOX_DIR[UI_VOICE]; VOX = Object.assign({}, VOX); VOX[d] = new Set(rec ? L.map(t => voxKey(sayable(t))) : []);
    runMaths({ id: 'add', type: 'add', title: 'x' }, [q, q], false); await W(350); said.length = 0;
    const key = k => document.querySelector(`.pad [data-k="${k}"]`), v = String(right ? q.a : q.a === 1 ? 2 : 1); for (const c of v) key(c).click(); (key('ok') || document.querySelector('.pad .ok')).click(); await W(60);
    const nx = document.getElementById('nx'), asleep = !!nx && nx.disabled; await W(900); const once = said.slice(), woke = !!nx && !nx.disabled, re = document.getElementById('nxre');
    if (re && !re.hidden) { re.click(); await W(700); } const twice = said.slice(once.length); if (nx) nx.click(); return { L, once, twice, asleep, woke, re: !!re }; }, [right, rec]);
  const w = await play(false, true), n = await play(false, false), r = await play(true, true), same = (a, c) => a.join('|') === c.join('|');
  if (w.L.length !== 2) bad.push(`${ui} : ${w.L.length} phrase(s) au lieu de deux`);
  if (!same(w.once, w.L)) bad.push(`${ui} : après une erreur, dit « ${w.once.join(' / ')} » au lieu de « ${w.L.join(' / ')} »`);
  if (!w.asleep || !w.woke) bad.push(`${ui} : « Suivant » n'attend pas la fin de la correction, ou ne se réveille pas`);
  if (!w.re || !same(w.twice, w.L)) bad.push(`${ui} : « Réécouter » ne redit pas la réponse puis la règle`);
  if (n.once.length || n.asleep) bad.push(`${ui} : sans voix enregistrée, quelque chose est dit ou « Suivant » attend`);
  if (r.once.length) bad.push(`${ui} : une bonne réponse fait parler la correction`);
}));
await b.close();
if (bad.length) { console.error(bad.length + ' problème(s) :\n  - ' + bad.join('\n  - ')); process.exit(1); }
console.log('Corrections de maths : chaque question du CP a sa réponse et sa règle à lire, en français et en anglais ; « Suivant » attend, « Réécouter » redit, rien n’est dit après une bonne réponse.');
