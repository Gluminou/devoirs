// Revue des écrans du 31/12 (TEC-63), sur un petit téléphone (360×640) :
//   JEU-190  la tête d'un grand boss sans salle (Histoire et Lecture en anglais) ne couvre ni son titre ni les points de vie ;
//   JEU-191  « Les prochains diplômes » montre un diplôme encore gagnable, jamais celui d'une classe déjà passée ;
//   LOC-21   la touche espace du clavier est traduite ;
//   JEU-192  en combat de maths, les réponses restent à l'écran (l'image se réduit, jamais le combat ni les mots) ;
//   JEU-193  le nom du monstre ne passe pas sous la flèche et se lit en entier, dans toutes les matières ;
//   JEU-194  l'œuf d'un familier se voit même si son dessin ne se charge pas.
//   MM4-01   (lot 4 de ChatGPT) en combat, le clavier des nombres en lettres montre sa touche ✓ dans une petite fenêtre et sur téléphone ;
//   MM4-02   la bulle de Gribouille ne reçoit aucun toucher destiné à un choix, dans « Moi » et les pages de collection ;
//   CON-186  l'étiquette du point est assez large et la main la montre sur un exemple ; PAR-99 : au dernier niveau, les parents lisent ce qui reste ;
//   MM4-03   « Touche ce qui change » : la terminaison se touche sur au moins 44 px, sans prendre la place du mot.
//   node tools/check-petit-telephone.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), S = JSON.stringify, bad = [];
const TYPES = ['count', 'longueur', 'donnees', 'collection', 'bourses', 'quadrillage', 'alignes', 'heure', 'reperage', 'monnaie'];
const Q = Array.from({ length: 20 * 8 }, (_, i) => ({ id: 'q' + i, th: 'a', lvl: i % 20, q: 'Question ' + i, ch: [['one', ''], ['two', ''], ['three', ''], ['four', '']], a: 0, why: '' }));
const seed = (lang, L, ftue) => ({ 'devoirs-content': S({ sections: ['maths', 'histoire', 'lecture', 'orthographe', 'science'], maths: { exercises: TYPES.map(t => ({ id: t, type: t, title: t })) }, histoire: { themes: [{ id: 'a', title: 'Theme', icon: '✏️' }], questions: Q }, science: { themes: [{ id: 'a', title: 'Theme', icon: '✏️' }], questions: Q } }),
  'devoirs.name': '"Léa"', 'devoirs.grade': '"CP"', 'devoirs.lang': S(lang), 'devoirs.langs': S([L]), 'devoirs.ftue': S({ done: '2026-12-20', ...(ftue || { was: 'x' }) }), 'devoirs.petbonus': S({ i: 1, g: 1 }), 'devoirs.missionoff': 'true', 'devoirs.reset': '"2026-12-18-zero"' });
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const open = async (lang, L, [width, height] = [360, 640], ftue) => { const p = await b.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); p.on('pageerror', e => bad.push(`${lang} : erreur JavaScript ${e.message}`));
  await p.addInitScript(s => { for (const k in s) if (localStorage.getItem(k) == null) localStorage.setItem(k, s[k]); }, seed(lang, L, ftue)); await p.goto(pathToFileURL(resolve(root, 'index.html')).href); await p.waitForFunction(() => typeof testIntro === 'function' && document.getElementById('view')?.firstElementChild);
  // the bundled font, not the wider one shown while it loads; and letters as wide as on a phone: the GitHub machine rounds each one
  // to a whole pixel, which made a name of 195 px measure 215 (seen on 31/12 with Chrome 161)
  await p.addStyleTag({ content: '*{text-rendering:geometricPrecision!important}' });
  await p.evaluate(() => Promise.all(['500', '600', '700'].map(w => document.fonts.load(w + ' 15px Fredoka'))));
  await p.evaluate(() => { window.W = ms => new Promise(f => setTimeout(f, ms)); window.pendingReveals = () => {}; window.OTE = () => { document.querySelectorAll('.as-lock,#ftue,#reveal,#ftip,.gtip').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); }; OTE(); }); return p; };

{ const p = await open('en', 'en-GB');
  bad.push(...await p.evaluate(async () => { const out = [], box = e => e.getBoundingClientRect();
    for (const [cat, lang, L] of [['histoire', '', 9], ['lecture', 'en-GB', 34]]) {
      const ou = `${cat} niveau ${L + 1}`; store.set(lvlKey(cat, lang), L); store.set(placeKey(cat, lang), { L: 0, d: today() }); testIntro(cat, lang, L, () => {}); await W(900); OTE();
      const t = document.querySelector('.bossban'), m = document.querySelector('.intro .monster.boss svg.mon'); if (!t || !m) { out.push(`${ou} : pas de grand boss, le contrôle ne voit rien`); continue; }
      if (box(m).top < box(t).bottom - 4) out.push(`${ou} : la tête du boss couvre son titre de ${Math.round(box(t).bottom - box(m).top)} px`);
      arenaStart(cat, L, lang); await W(300); OTE(); const h = document.querySelector('#arena .hp'), n = document.querySelector('#arena .monster.boss svg.mon'); if (!h || !n) { out.push(`${ou} : pas de combat`); continue; }
      const c = n.querySelector('.bcrown image') || n; /* beside the hearts is fine */ if (box(c).top < box(h).bottom - 6 && box(c).left < box(h).right - 6) out.push(`${ou} : la tête du boss couvre les points de vie de ${Math.round(box(h).bottom - box(n).top)} px`); arenaStop(); battle = null; }
    // no certificate already out of reach among the next ones
    store.set(lvlKey('lecture', 'en-GB'), 12); location.hash = '#diplomes'; await W(600); OTE();
    const d = [...document.querySelectorAll('.dipnext .dipn *')].map(e => e.textContent.trim()).filter(t => /^\d+ \/ \d+/.test(t)), r = d.filter(t => parseInt(t) >= +t.split('/')[1].match(/\d+/)[0]); if (!d.length) out.push('aucun prochain diplôme, le contrôle ne voit rien'); r.forEach(t => out.push(`prochain diplôme déjà dépassé : ${t}`));
    if (tt('espace') !== 'space') out.push('la touche espace n\'est pas traduite'); if (!/tt\('espace'\)/.test([...document.scripts].map(s => s.textContent).join(''))) out.push('la touche espace n\'est pas passée par tt()');
    return out; })); await p.close(); }

{ const p = await open('fr', 'fr-FR');
  bad.push(...await p.evaluate(async TYPES => { const out = []; store.set('devoirs.lvl.maths', 13); store.set('devoirs.seen.maths', 99); let vus = 0;
    const niv = k => k % 2 ? 22 : 13;
    for (const t of TYPES) for (let k = 0; k < 6; k++) { let q; try { q = make({ t, m: 23, lo: 0, s: 1000 + k * 37 }); } catch (e) { q = null; } if (!q || q.setclock || q.mystery) continue;
      arenaStart('maths', niv(k), ''); runMaths({ id: 'test', title: 'Test' }, [q, q, q], true); await W(130); OTE(); scrollTo(0, 0);
      const a = [...document.querySelectorAll('#view :is(.pad,.choices,.cmp,#mok)')].filter(e => e.getClientRects().length); if (!a.length || !document.body.classList.contains('battle')) continue; vus++;
      const over = Math.round(Math.max(...a.map(e => e.getBoundingClientRect().bottom)) - innerHeight); if (over > 12) out.push(`combat, ${t} : réponses ${over} px sous le bas de l'écran`);
      const n = document.querySelector('#arena .fname'), f = document.querySelector('.top button, .top .back'); if (n && f) { const g = document.createRange(); g.selectNodeContents(n); if (g.getBoundingClientRect().left < f.getBoundingClientRect().right - 1) out.push(`combat : « ${n.textContent} » passe sous la flèche`); if (n.scrollWidth > n.clientWidth + 1) out.push(`combat : « ${n.textContent} » est coupé (${n.scrollWidth} px pour ${n.clientWidth})`); } }
    // every monster of every subject, as its name is drawn above the fight
    let noms = 0; for (const [c, l] of [['maths', ''], ['lecture', 'fr-FR'], ['orthographe', 'fr-FR'], ['geo', ''], ['science', ''], ['histoire', '']]) for (let L = 0; L < 24; L++) { try { arenaStart(c, L, l); } catch (e) { continue; }
      const n = document.querySelector('#arena:not(.bossar) .fname'); if (!n || !n.getClientRects().length) continue; noms++; if (n.scrollWidth > n.clientWidth + 1) out.push(`combat, ${c} : « ${n.textContent} » est coupé (${n.scrollWidth} px pour ${n.clientWidth})`); }
    if (noms < 80) out.push(`${noms} noms de monstres vus, le contrôle ne prouve rien`);
    if (vus < 25) out.push(`${vus} questions de maths vues en combat, le contrôle ne prouve rien`); arenaStop(); battle = null; return out; }, TYPES)); await p.close(); }

// JEU-194 : opened from a file, the browser refuses the drawings of the familiars to WebGL: the very case to test
{ const p = await open('fr', 'fr-FR');
  bad.push(...await p.evaluate(async () => { const out = []; let v = 0; for (let k = 1; k < 24 && !v; k++) if ((rewardOf('maths', k) || {}).kind === 'pet') v = k; if (!v) return ['aucun familier en maths, le contrôle ne voit rien'];
    const vrai = FAMILIERS.oeuf; FAMILIERS.oeuf = () => Promise.reject(new Error('sans réseau')); gearReveal('maths', v); await W(900); FAMILIERS.oeuf = vrai;
    const e = document.querySelector('#reveal .egg'); if (!e || e.getBoundingClientRect().height < 40) out.push('œuf invisible quand son dessin ne se charge pas'); return out; })); await p.close(); }
// lot 4 de ChatGPT (31/12)
const TAILLES = [[1024, 640], [360, 740], [360, 640], [390, 844]];
await Promise.all(TAILLES.map(async t => { const p = await open('fr', 'fr-FR', t, { place: 1 }), ou = t.join('×');
  bad.push(...await p.evaluate(async ou => { const out = [];
    for (const [l, L] of [['fr-FR', 23], ['en-GB', 12]]) { arenaStart('orthographe', L, l); const q = makeNum(numSpec(17, l)); runChoice({ id: 'test', title: 'Test' }, [q, q, q], true, { cat: 'orthographe', lang: l }); await W(400); OTE(); scrollTo(0, 0);
      const k = document.querySelector('.kbd .go'); if (!k) { out.push(`${ou}, ${l} : pas de clavier en combat, le contrôle ne voit rien`); continue; } const r = k.getBoundingClientRect(), d = Math.round(r.bottom - innerHeight);
      if (d > 0) out.push(`${ou}, ${l} : la touche ✓ du clavier dépasse de ${d} px`); if (r.height < 44) out.push(`${ou}, ${l} : touches du clavier trop basses (${Math.round(r.height)} px)`);
      const e = document.getElementById('hear').getBoundingClientRect(), w = document.querySelector('.written').getBoundingClientRect(); if (e.right > w.left && e.left < w.right && e.bottom > w.top + 1 && e.top < w.bottom) out.push(`${ou}, ${l} : « Écouter » couvre la ligne où l'enfant écrit`); }
    arenaStop(); battle = null;
    for (const h of ['perso', 'garderobe', 'familiers', 'album']) { document.querySelectorAll('.reveal,#ftip').forEach(x => x.remove()); location.hash = '#' + h; for (let k = 0; k < 25 && !document.getElementById('ftip'); k++) await W(100); await W(100);
      const t = document.getElementById('ftip'); if (!t) { out.push(`${ou}, ${h} : pas de bulle, le contrôle ne voit rien`); continue; }
      const n = [...document.querySelectorAll('#view button')].filter(e => e.getClientRects().length).filter(e => { e.scrollIntoView({ block: 'end' }); const r = e.getBoundingClientRect(); return t.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }).length; if (n) out.push(`${ou}, ${h} : la bulle de Gribouille prend le toucher de ${n} choix`); }
    location.hash = '#'; await W(200); document.getElementById('ftip')?.remove(); view().innerHTML = chgHTML({ chg: ['un petit chat', 'deux petits chats'] }); scrollTo(0, 0); await W(100);
    const e = [...document.querySelectorAll('.chgp[data-c="1"]')].pop(), r = e.getBoundingClientRect(), y = r.top + r.height / 2, at = (x, y) => document.elementFromPoint(x, y) === e; let a = r.left + r.width / 2, z = a, g = y, d = y; while (at(a - 1, y)) a--; while (at(z + 1, y)) z++; while (at(r.left + 5, g - 1)) g--; while (at(r.left + 5, d + 1)) d++;
    if (z - a < 44 || d - g < 44) out.push(`${ou} : le « s » de « chats » se touche sur ${Math.round(z - a)}×${Math.round(d - g)} px seulement`); if (a < r.left - 2) out.push(`${ou} : la zone du « s » prend la place du mot`);
    // CON-186: the full stop is as wide as a finger, and the hand shows it on an example without a word of the sentence
    for (let k = 0; k < 30 && !document.querySelector('.lbank [data-dot]'); k++) { location.hash = '#x'; await W(40); location.hash = '#lecture/exercice/fr|phrases'; await W(250); }
    const dot = document.querySelector('.lbank [data-dot]'); document.querySelectorAll('#ftip,.gtip').forEach(x => x.remove());
    if (!dot) out.push(`${ou} : aucune phrase à écrire avec un point`); else { if (dot.getBoundingClientRect().width < 44) out.push(`${ou} : l'étiquette du point fait moins de 44 px`);
      const g = gestePlan(); if (!g || g.k !== 'point' || g.els.length) out.push(`${ou} : la main ne montre pas le point sur un exemple`); else { gesteShow(g); const x = document.getElementById('gestex'); if (!x || /\p{L}/u.test(x.textContent)) out.push(`${ou} : l'exemple du point manque ou contient des mots`); location.hash = '#'; await W(700); if (document.getElementById('gestex')) out.push(`${ou} : l'exemple du point reste après la page`); } }
    // PAR-99: at the last level of the class, the parents read what is left; and the title of the page is not under the button
    sessionStorage.setItem('mm.pgate', String(Date.now())); store.set('devoirs.lvl.maths', classSize('maths') - 1); store.set('devoirs.seen.maths', 99); location.hash = '#suivi/maths'; await W(500); const f = tt('Un dernier combat à gagner pour finir le {classe}', { classe: 'CP' }), lv = level('maths');
    if (classSize('maths') - 1 === lv && !view().textContent.includes(f)) out.push(`${ou} : dernier niveau, « ${f} » manque`); if (classSize('maths') - 1 !== lv) out.push(`${ou} : le contrôle n'est plus au dernier niveau (${lv})`);
    const h = document.querySelector('.top h1'), R = document.createRange(); R.selectNodeContents(h); const bt = document.querySelector('.top .hand'); if (!bt) out.push(`${ou} : bouton « Rendre à l'enfant » absent`); else if (R.getBoundingClientRect().right > bt.getBoundingClientRect().left) out.push(`${ou} : le titre de la page des parents passe sous le bouton`);
    return out; }, ou)); await p.close(); }
));
// CON-187: after a mistake, the counting boxes show the running total (10, 20, 24). JEU-198: the last exercise comes on top.
{ const p = await open('fr', 'fr-FR');
  bad.push(...await p.evaluate(async () => { const out = []; store.set('devoirs.lvl.maths', 20); store.set('devoirs.seen.maths', 99);
    let q; for (let k = 0; k < 5000 && (!q || q.a !== 24); k++) q = GEN.count(30, 0); q.type = 'count'; if (q.obj) out.push('« Avec des objets » encore proposé dans « Compter les objets » (CON-189)'); if (GEN.collection(10).obj) out.push('« Avec des objets » encore proposé dans « Faire une collection » (CON-190)');
    runMaths({ id: 'count', type: 'count', title: 'Compter' }, [q, q], false); await W(150); if (document.querySelector('.fcum')) out.push('le total des boîtes se voit avant la réponse');
    for (const k of ['1', '7', 'ok']) document.querySelector(`.pad [data-k="${k}"]`).click(); await W(150);
    const t = [...document.querySelectorAll('.frame .fcum')].map(e => e.textContent).join(); if (t !== '10,20,24') out.push(`total des boîtes de 10 après une erreur : « ${t} » au lieu de 10,20,24`);
    // CON-192: a pattern of four, a rank up to the 20th; the answer is the drawing of that place, every drawing of the pattern among the choices
    for (const m of [3, 4]) for (let k = 0; k < 300; k++) { window.MOTIF_RANG = 1; const x = motifRang(m), y = motif4(); window.MOTIF_RANG = 0; for (const z of [x, y]) { const u = z.fixp.unit; if (z.a !== u[(z.fixp.at - 1) % u.length] || z.choices.length !== 4 || new Set(z.choices).size !== 4 || u.some(e => !z.choices.includes(e))) out.push('« Suites et motifs » : question fausse ' + z.k); } if (motifRang(m) && !voxHas(sayable(motifRang(m).say), UI_VOICE)) out.push('« Suites et motifs » : le rang est demandé sans sa voix'); }
    // CON-188: « Avec des objets » on the line of « Écouter », for the first two levels of an exercise only
    const obj = L => { store.set('devoirs.lvl.maths', L); let r; do r = GEN.probleme(10); while (!r.obj); r.type = 'probleme'; runMaths({ id: 'probleme', type: 'probleme', title: 'Problèmes' }, [r, r], false); const g = document.getElementById('obgo'), e = document.getElementById('qsay'); return !g ? 'absent' : e && g.parentNode === e.parentNode && Math.abs(g.getBoundingClientRect().top - e.getBoundingClientRect().top) < 4 ? 'même ligne' : 'autre ligne'; };
    for (const [L, w] of [[7, 'même ligne'], [20, 'absent']]) { const r = obj(L); if (r !== w) out.push(`« Avec des objets », petits problèmes au niveau ${L + 1} : ${r} au lieu de ${w}`); } store.set('devoirs.lvl.maths', 20);
    location.hash = '#maths/exercice'; await W(200); const l = [...document.querySelectorAll('.exbox')]; if (document.querySelector('.lastex')) out.push('dernier exercice montré avant le premier'); const r = l[l.length - 1].dataset.go;
    go(r); await W(200); go('#maths/exercice'); await W(200); const e = document.querySelector('.lastex [data-go]'); if (!e || e.dataset.go !== r) out.push('le dernier exercice ne revient pas en haut de la liste');
    return out; })); await p.close(); }
await b.close();
if (bad.length) { console.error('Petit téléphone :'); [...new Set(bad)].forEach(x => console.error('  - ' + x)); process.exit(1); }
console.log('Petit téléphone : boss, diplômes, réponses de maths, nom du monstre et œuf se voient en entier (360×640) ; clavier des nombres, bulle de Gribouille et terminaisons sur 4 petits formats.');
