// JEU-207 (Glums, 01/01/2027, vidéo sur l'iPad) : quand un exercice s'ouvre, l'enfant doit savoir pourquoi. Ce contrôle ouvre un
// exercice de chaque matière dans ses quatre cas (réveil, défi du jour, libre, déjà réussi), vérifie la carte d'ouverture puis le but au
// bout des points, la carte qui passe seule, « Recommencer » sans carte, le retour pendant la carte, et le défi déjà terminé qui ouvre
// sa matière au lieu d'un exercice qui ne rapporte rien.
//   node tools/check-pourquoi.mjs [content.json]   (CHROME=/chemin/vers/chrome pour un Chrome déjà installé)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readdirSync } from 'node:fs';

const root = resolve(new URL('..', import.meta.url).pathname), url = pathToFileURL(resolve(root, 'index.html')).href, bad = [];
const content = { sections: ['maths', 'geo', 'science', 'orthographe', 'lecture'], geo: { levels: [{ kind: 'oceans', items: ['pac', 'atl', 'ind'] }] }, maths: { exercises: [{ id: 'double', type: 'double', title: 'Les doubles' }] } };
for (const c of ['science', 'orthographe']) content[c] = { themes: [{ id: 'un', title: 'Un thème', icon: '🐛' }], questions: Array.from({ length: 30 }, (_, i) => ({ id: c + i, th: 'un', lvl: i % 6, q: `Question ${i} ?`, pic: '🐄', ch: [['un', ''], ['deux', ''], ['trois', ''], ['quatre', '']], a: i % 4, why: 'Parce que.' })) };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await (await b.newContext({ viewport: { width: 820, height: 1180 } })).newPage();
p.on('pageerror', e => bad.push('erreur JavaScript ' + e.message));
await p.addInitScript(c => { const S = (k, v) => localStorage.setItem(k, JSON.stringify(v)); window.__why = true; if (localStorage.getItem('devoirs.name')) return;
  S('devoirs-content', c); S('devoirs.name', 'Mia'); S('devoirs.ftue', { done: '2026-12-20' }); S('devoirs.langs', ['fr-FR']); S('devoirs.grade', 'CP'); S('devoirs.reset', '2026-12-18-zero'); S('devoirs.fusion', 1);
  for (const k of ['maths', 'geo', 'science', 'orthographe.fr-FR', 'lecture.fr-FR']) S('devoirs.lvl.' + k, k === 'geo' ? 9 : 5); }, content);
await p.goto(url); await p.waitForFunction(() => typeof whyCard === 'function' && window.LECT, null, { timeout: 60000 });
const EX = [['maths', 'double', 'double', ''], ['geo', 'oceans', 'oceans', ''], ['science', 'un', 'un', ''], ['orthographe', 'un', 'un', 'fr-FR'], ['lecture', 'fr-FR|mot-image', 'fr-FR|mot-image', 'fr-FR']];
const say = async (name, f, arg) => { const r = await p.evaluate(f, arg); if (r) bad.push(`${name} : ${r}`); };
for (const [cat, id, route, lang] of EX) for (const k of ['wake', 'defi', 'free', 'top']) {
  await say(`${cat}, ${k}`, async ([cat, id, route, lang, k]) => {
    const wait = async f => { for (let i = 0; i < 80 && !f(); i++) await new Promise(r => setTimeout(r, 50)); return f(); }, q = s => document.querySelector(s);
    document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); location.hash = ''; await new Promise(r => setTimeout(r, 60));
    const day = { v: 2, d: today(), list: [{ c: cat, l: lang || undefined }], done: k === 'defi' ? [] : [0], st: 1 }; missionToday = () => day;
    store.set(cdKey(cat, cdSub(cat, id)), k === 'wake' ? { L: level(cat, lang || undefined), d: today(), ex: [{ id, ok: false }] } : null);
    if (cat === 'lecture') store.set('devoirs.lect.lv.fr-FR.mot-image', 0); store.set(exKey(cat, id), k === 'top' ? 99 : 0);
    if (cat === 'lecture' && k === 'top') return ''; // its own counter: read below
    location.hash = '#' + cat + '/exercice/' + encodeURIComponent(route);
    if (!await wait(() => q('.whyc'))) return 'pas de carte d’ouverture (' + location.hash + ')';
    if (!q('.whyc').classList.contains('w-' + k)) return 'la carte dit ' + q('.whyc').className;
    const b = q('.whyc .excard b').textContent; if (!b) return 'la carte ne nomme pas l’exercice';
    q('.whyc').click(); if (!await wait(() => q('#view .dots.why'))) return 'pas de but au bout des points';
    if (!q('#view .dots.w-' + k + ' .wgoal')) return 'le but ne dit pas ' + k; if (!await wait(() => !q('.whyc'))) return 'la carte reste';
    const d = q('#view .dots.why').getBoundingClientRect(); return d.left < 0 || d.right > innerWidth ? 'le chemin sort de l’écran' : ''; }, [cat, id, route, lang, k]); }
// alone, the card goes on by itself; « Recommencer » does not show it; a back gesture cancels it
await say('carte', async () => { const q = s => document.querySelector(s), w = ms => new Promise(r => setTimeout(r, ms));
  location.hash = ''; await w(80); location.hash = '#maths/exercice/double'; await w(300); if (!q('.whyc')) return 'absente'; await w(3200); if (q('.whyc') || !q('#view .dots')) return 'elle ne passe pas toute seule';
  endCard(8, 10, 'maths', 'double', () => maths('exercice', 'double'), '#maths/exercice'); q('#again').click(); await w(200); if (q('.whyc') || !q('#view .dots')) return '« Recommencer » la montre encore';
  location.hash = ''; await w(80); location.hash = '#maths/exercice/double'; await w(300); location.hash = '#maths'; await w(3000); return q('.whyc') || q('#view .dots') ? 'le retour ne l’annule pas' : ''; });
// a challenge already done: its subject, not an exercise
await say('défi terminé', async () => { const day = { v: 2, d: today(), list: [{ c: 'geo' }, { c: 'maths' }], done: [0] }; missionToday = () => day; location.hash = '#defis'; await new Promise(r => setTimeout(r, 300));
  document.querySelector('[data-df="0"]').click(); await new Promise(r => setTimeout(r, 400)); if (location.hash !== '#geo' || document.querySelector('.whyc')) return 'il ouvre ' + location.hash;
  location.hash = '#defis'; await new Promise(r => setTimeout(r, 300)); document.querySelector('[data-df="1"]').click(); await new Promise(r => setTimeout(r, 500)); return /^#maths\/exercice\/./.test(location.hash) && document.querySelector('.whyc.w-defi') ? '' : 'un défi à faire n’ouvre pas son exercice (' + location.hash + ')'; });
// every monster can sleep: its picture has its closed eyes (67-yeux-fermes.js), they open when it wakes up
const art = d => readdirSync(new URL(`../art/${d}/`, import.meta.url)).map(f => (f.match(/^([a-z]+-\d+)\.webp$/) || [])[1]).filter(Boolean);
await say('yeux fermés', ([mon, boss]) => { const no = [...mon, ...boss.map(x => 'b-' + x)].filter(x => !YEUX[x]); if (no.length) return 'monstres sans yeux fermés : ' + no.join(', ');
  const s = asleep(monsterSVG(3, 'maths')); document.body.insertAdjacentHTML('beforeend', `<div id="yx"><span class="monster sleep">${s}</span><span class="monster">${s}</span>${whyBed(3, 'maths')}</div>`);
  const r = [...document.querySelectorAll('#yx .lids')].map(x => getComputedStyle(x).display !== 'none').join(); document.getElementById('yx').remove(); return r === 'true,false,true' ? '' : 'paupières endormi, éveillé, au lit : ' + r; }, [art('mon'), art('boss')]);
await b.close();
if (bad.length) { console.error(`Pourquoi cet exercice, ${bad.length} problème(s) :\n  - ` + bad.join('\n  - ')); process.exit(1); }
console.log('Pourquoi cet exercice : carte d’ouverture et but au bout des points justes dans les cinq matières ; un défi terminé ouvre sa matière (JEU-207).');
