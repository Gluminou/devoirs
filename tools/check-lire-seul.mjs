// CON-196 (Glums, 1 January 2027, « Dès qu'il sait lire »): after monster 21 of Lecture (French) or 12 (English), the pictures
// and the loudspeakers of the written answers are not shown; ten seconds without an answer bring both back, without moving the
// answers. CON-203 (2 January 2027): never in the CP. Before that monster nothing changes; the drawings of a plan stay; a parent can keep the help (« Répéter chaque consigne »).
//   node tools/check-lire-seul.mjs        CHROME=<path> to use an installed Chrome ; SHOT=<dossier> keeps pictures
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const root = resolve(new URL('..', import.meta.url).pathname), url = pathToFileURL(resolve(root, 'index.html')).href, bad = [], SHOT = process.env.SHOT;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const SCI = [...Array(12)].map((_, i) => ({ id: 'vivant-' + i, th: 'vivant', lvl: i, q: 'Que mange la vache ?', pic: '🐄', ch: [["de l'herbe", '🌿'], ['de la viande', '🥩'], ['des poissons', '🐟'], ['du pain', '']], a: 0, why: 'La vache mange de l’herbe.' }));
// CON-203 (Glums 2 January 2027): never in the CP; the rule is checked in a class after it (CE1, opened for the check only)
const CAS = [['fr', 20, 0, 'aide', 'CE1'], ['fr', 21, 0, 'seul', 'CE1'], ['fr', 21, 1, 'aide', 'CE1'], ['en', 19, 0, 'aide', 'CE1'], ['en', 20, 0, 'seul', 'CE1'], ['fr', 30, 0, 'aide', 'CP'], ['en', 30, 0, 'aide', 'CP']];
for (const [w, h] of [[820, 1180], [360, 640]]) await Promise.all(CAS.map(async ([ui, lv, all, want, cls]) => {
  const nom = `${ui} ${cls} niveau ${lv}${all ? ' consignes répétées' : ''} ${w}`, p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => bad.push(`${nom} : erreur ${e.message}`));
  await p.addInitScript(([ui, lv, all, SCI, cls]) => { window.ALONE_MS = 2000; const code = ui === 'fr' ? 'fr-FR' : 'en-GB', S = { 'devoirs-content': JSON.stringify({ sections: ['maths', 'science', 'geo', 'lecture'], science: { questions: SCI }, reset: '2020-01-01' }), 'devoirs.reset': '"2020-01-01"', 'devoirs.name': '"Lina"', 'devoirs.grade': JSON.stringify(cls), 'devoirs.lang': JSON.stringify(ui), 'devoirs.langs': JSON.stringify([code]), 'devoirs.ftue': '{"done":"2026-12-20"}', 'devoirs.en35': '1', 'devoirs.missionoff': 'true', 'devoirs.consignes': String(!!all), ['devoirs.lvl.lecture.' + code]: String(lv) }; for (const k in S) if (localStorage.getItem(k) == null) localStorage.setItem(k, S[k]); }, [ui, lv, all, SCI, cls]);
  await p.goto(url); await p.waitForTimeout(900); if (cls !== 'CP') await p.evaluate(c => { if (!CLASSES.includes(c)) CLASSES.push(c); }, cls);
  await p.evaluate(() => { window.pendingReveals = () => {}; window.speak = () => Promise.resolve(); document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); });
  for (const k of ['science', 'lieu', 'plan', 'maths', 'drapeau']) {
    const r = await p.evaluate(async k => { const W = ms => new Promise(r => setTimeout(r, ms)), vu = s => [...document.querySelectorAll('#view ' + s)].filter(e => e.offsetWidth).length; hush(); let q;
      if (k === 'maths') { const d = VOX_DIR[UI_VOICE]; VOX = Object.assign({}, VOX); VOX[d] = { has: () => true }; for (let s = 0; s < 400; s++) { q = make({ t: 'metre', m: 1, s }); if (q && q.choices && q.choices.some(c => chWord(q, c))) break; } runMaths({ id: 'metre', type: 'metre', title: 'x' }, [q, q], false); }
      else { q = k === 'science' ? makeSci({ id: 'vivant-0', s: 2 }, 'science') : k === 'drapeau' ? makeGeo({ k: 'countries', f: 'flag', id: 'fr', s: 1 }) : bankGeo({ k: 'ecole', id: k === 'plan' ? 'trajet' : 'metier', s: 1 }); if (k === 'lieu' && !q) { for (const g in GEOQ) for (const id in GEOQ[g]) { const x = bankGeo({ k: g, id, s: 1 }); if (x && x.pics && /gphoto/.test(Object.values(x.pics)[0])) q = x; } }
        if (!q) return { vide: 1 }; runChoice({ id: 'x', title: 'x', step: 0 }, [q, q], false, { cat: k === 'science' ? 'science' : 'geo' }); }
      const pos = () => [...document.querySelectorAll('#view .gopt>button:first-child')].map(e => { const r = e.getBoundingClientRect(); return [r.left | 0, r.top | 0, r.bottom | 0].join(); }).join(' ');
      await W(250); const a = { hear: vu('.hear'), pic: vu('.cpic'), rep: vu('[data-ch],[data-c]'), pos: pos() }; await W(2200); const z = { hear: vu('.hear'), pic: vu('.cpic'), pos: pos() }; return { a, z }; }, k);
    if (r.vide) { bad.push(`${nom} ${k} : aucune question`); continue; } const { a, z } = r, H = k === 'drapeau' ? 0 : 1;
    if (SHOT && k === 'lieu') await p.screenshot({ path: `${SHOT}/seul-${ui}-${lv}-${w}.png` });
    if (!a.rep) bad.push(`${nom} ${k} : aucune réponse à l'écran`);
    if (want === 'aide') { if (H && !a.hear) bad.push(`${nom} ${k} : plus de bouton pour écouter, trop tôt`); if (['lieu', 'plan'].includes(k) && !a.pic) bad.push(`${nom} ${k} : plus d'image, trop tôt`); }
    else { if (a.hear) bad.push(`${nom} ${k} : ${a.hear} bouton(s) pour écouter encore là`); if (k !== 'plan' && a.pic) bad.push(`${nom} ${k} : ${a.pic} image(s) encore là`); if (k === 'plan' && !a.pic) bad.push(`${nom} plan : les dessins du plan ont disparu`); }
    if (H && !z.hear) bad.push(`${nom} ${k} : le bouton pour écouter ne revient pas`); if (k === 'lieu' && !z.pic) bad.push(`${nom} ${k} : l'image ne revient pas`);
    if (a.pos !== z.pos) bad.push(`${nom} ${k} : les réponses bougent quand l'aide revient (${a.pos} → ${z.pos})`);
  }
  // Lecture, « Écoute et comprends »: the same rule (the questions are drawn at random: a few tries to meet a written answer;
  // two empty pages in a row = no question at all, English before its voices are recorded: 40 tries of 6 s took nine minutes on GitHub)
  const l = await p.evaluate(async ui => { const W = ms => new Promise(r => setTimeout(r, ms)), vu = () => [...document.querySelectorAll('#view .lwords .hear')].filter(e => e.offsetWidth).length;
    for (let n = 0, vide = 0; n < 40 && vide < 2; n++) { location.hash = '#'; await W(60); location.hash = `#lecture/exercice/${ui === 'fr' ? 'fr-FR' : 'en-GB'}|ecoute`; for (let t = 0; t < 120 && !document.querySelector('#view .dots'); t++) await W(50); if (!document.querySelector('#view .dots')) { vide++; continue; } vide = 0; await W(200); if (document.querySelector('#view .lwords .gopt')) { const a = vu(); await W(2200); return { a, z: vu() }; } } return null; }, ui);
  if (ui === 'fr' && !l) bad.push(`${nom} lecture : aucune réponse écrite rencontrée`); if (l && (want === 'aide' ? !l.a : l.a)) bad.push(`${nom} lecture : ${l.a} bouton(s) pour écouter`); if (l && !l.z) bad.push(`${nom} lecture : le bouton pour écouter ne revient pas`);
  await p.close();
}));
await b.close();
if (bad.length) { console.error(bad.length + ' problème(s) :\n  - ' + bad.join('\n  - ')); process.exit(1); }
console.log('Lire seul : au CP l’aide reste toujours ; après le CP, après le monstre 21 (12 en anglais), ni image ni bouton dans les réponses, l’aide revient sans rien bouger ; avant, rien ne change ; plans et drapeaux gardent leurs dessins.');
