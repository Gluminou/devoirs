// CON-77 (Glums 23/12, « Vérifie que les exercices comportent au moins 8 questions et fais-en une obligation ») : dans les
// trois langues, à chaque niveau du CP, chaque exercice proposé est ouvert pour de vrai et ses questions sont comptées.
// Échoue quand une série a moins de EX_MIN questions différentes, quand une question dépasse la classe de l'enfant, ou
// quand un exercice s'affiche avant son niveau, ou quand une question a moins de 4 réponses hors des exceptions (CON-141), ou quand une réponse n'a rien à afficher (« undefined », CON-152). Lancé avant chaque version (tools/release.json).
// CON-197 (photo de Glums, 01/01/2027, « Les océans » qui interrogeait sur l'école) : chaque question d'une série est aussi
// comparée au titre de son exercice. Un thème trop petit repose ses propres questions (q.bis) : seulement ceux de COURTS.
//   node tools/check-series.mjs [content.json]   (défaut : ../devoirs-data/content.json ; s'il est absent, comme sur
//   GitHub, la Géographie et la Lecture, dont les questions sont dans l'app, et un petit contenu inventé pour le reste)
import { chromium } from 'playwright';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), file = process.argv[2] || join(root, '..', 'devoirs-data', 'content.json');
if (process.argv[2] && !existsSync(file)) { console.error(`Contenu introuvable : ${file}`); process.exit(1); }
const real = existsSync(file), content = real ? readFileSync(file, 'utf8') : JSON.stringify({ sections: ['geo', 'lecture', 'maths', 'science'], geo: {}, maths: { exercises: ['count', 'double', 'monnaie', 'add', 'bourses'].map(t => ({ id: t, type: t, title: t })) },
  // deux thèmes presque vides au premier niveau, puis assez de questions : la série doit se compléter dans son propre thème
  science: { themes: ['a', 'b', 'c'].map(t => ({ id: t, title: t, icon: '🐛' })), questions: ['a', 'b', 'c'].flatMap((t, k) => Array.from({ length: 30 }, (_, i) => ({ id: t + i, th: t, lvl: t === 'c' ? 0 : i % 14, q: `${t} ${i} ?`, pic: '🐄',
    ch: [['un', ''], ['deux', ''], ['trois', ''], ['quatre', '']], a: i % 4, why: 'Parce que.' }))) } });
const COURTS = ['mot-image', 'image-mot', 'flash', 'phrase-image', 'ecrire', 'ordre', 'texte', 'en-fetes']; // moins de 8 questions à eux, au début
const CLASSE = 'CP', TIRAGES = 3; // le CE1 et le CE2 sont laissés de côté pour l'instant (Glums 23/12)
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), bad = [];
let total = 0;
for (const ui of ['fr', 'en', 'zh']) {
  const ctx = await b.newContext(), p = await ctx.newPage();
  p.on('pageerror', e => bad.push(`${ui} : erreur ${e.message}`));
  await p.addInitScript(([c, ui]) => {
    localStorage.setItem('devoirs-content', c);
    const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('devoirs.lang', ui); set('devoirs.reset', '2026-12-18-zero'); set('devoirs.fusion', 1); set('devoirs.ftue', { done: '2026-01-01' });
  }, [content, ui]);
  await p.goto(pathToFileURL(join(root, 'index.html')).href); await p.waitForTimeout(1500);
  const r = await p.evaluate(([ui, classe, tirages, COURTS]) => {
    const lang = { fr: 'fr-FR', en: 'en-GB', zh: 'zh-CN' }[ui], out = [], seen = {}; let list = [], cap = null;
    store.set('devoirs.grade', classe);
    // les pages s'ouvrent pour de vrai ; seuls la liste et l'écran des questions sont remplacés par un relevé
    exercisePage = (cat, items) => { list = items; }; runChoice = runMaths = (E, qs) => { cap = qs; };
    const lvlOf = q => { const x = ((C[q.catId] || {}).questions || []).find(x => x.id === q.id); return x ? +x.lvl : null; };
    // CON-197 : le thème d'une question, comparé à l'exercice ouvert ; une question d'un autre thème n'entre que si elle en parle (GEO_NEAR)
    const titre = (cat, lg, L, id, title, qs) => { const courts = new Set();
      for (const q of qs) { const src = ((C[q.catId] || {}).questions || []).find(x => x.id === q.id), th = cat === 'maths' ? q.type : cat === 'geo' ? q.kind : cat === 'lecture' ? q.id : q.form === 'num' ? id : src && src.th, mine = cat === 'maths' ? typ(id) : id;
        if (th !== mine && !(cat === 'geo' && (GEO_NEAR[id] || []).includes(q.kind + ':' + q.id) && q.cat === title)) out.push(`${cat} ${lg} niveau ${L}, ${title} : une question d'un autre thème (${th} : ${String(q.say || q.q || q.key || '').slice(0, 60)})`);
        if (q.bis && !COURTS.includes(id)) courts.add(id); }
      if (courts.size) out.push(`${cat} ${lg} niveau ${L}, ${title} : thème trop petit, des questions posées deux fois (à décider avec Glums, puis COURTS)`); };
    const count = (cat, lg, L, id, title, step, run, top) => {
      let min = Infinity;
      for (let z = 0; z < tirages; z++) { cap = null; run(id); const qs = cap || []; titre(cat, lg, L, id, title, qs); four(cat, lg, L, title, qs); blank(cat, lg, L, title, qs); min = Math.min(min, new Set(qs.map(qKeyOf)).size + qs.filter(q => q.bis).length);
        const hard = qs.filter(q => lvlOf(q) > top); if (hard.length) out.push(`${cat} ${lg} niveau ${L}, ${title} : question au-dessus de la classe (${hard[0].id})`); }
      seen[cat] = (seen[cat] || 0) + 1;
      if (min < EX_MIN) out.push(`${cat} ${lg} niveau ${L}, ${title}${step == null ? '' : `, étape ${step + 1}`} : ${min} question(s)`);
    };
    // CON-141 (Glums 25/12, « j'en veux tout le temps 4 ») : quatre réponses partout au CP, sauf là où il n'en existe pas
    // d'autre : la balance à deux plateaux (masse), pair ou impair (pair), main gauche ou droite (Géographie, :main:), la
    // case du son, une par syllabe (Lecture, pos:). Plus petit / plus grand / pareil se touche sans liste (cmp).
    const fewOk = (cat, q) => cat === 'maths' ? ['masse', 'pair'].includes(q.type) : cat === 'geo' ? /:main:/.test(q.k || '') : cat === 'lecture' ? /^pos:/.test(q.key || '') : false;
    const four = (cat, lg, L, title, qs) => { for (const q0 of qs) { let q = q0; try { if (cat === 'geo' && !q.choices && !q.say && q.k) q = makeGeo(q) || q; } catch (e) {}
      const n = (q.choices || q.opts || q.flags || q.ch || []).length; if (n && n < 4 && !fewOk(cat, q)) out.push(`${cat} ${lg} niveau ${L}, ${title} : ${n} réponses au lieu de 4 (${String(q.k || q.key || q.id || '').slice(0, 30)})`); } };
    // CON-152 (photo de Glums, 26/12) : « Écoute et comprends » affichait quatre « undefined », ses réponses n'avaient pas de
    // dessin. Chaque réponse a de quoi s'afficher (les questions génériques de Lecture, q.g ou une clé key, lisent o.h).
    const blank = (cat, lg, L, title, qs) => { for (const q of qs) { const no = x => x == null || x === '' || (Array.isArray(x) ? !x.length : typeof x !== 'object' && /\bundefined\b|\bNaN\b|\[object /.test(String(x)));
      const list = [...(q.choices || []), ...(q.opts || []), ...(q.ch || []), ...(q.flags || [])], gen = cat === 'lecture' && q.key;
      const empty = o => o == null || (typeof o !== 'object' ? no(o) : Array.isArray(o) ? o.every(no) : gen ? no(o.h) : [o.h, o.t, o.e, o.w, o.p].every(no));
      const tiles = q.tiles ? (q.o || []).some(o => !o || !o.x || no(o.x.h || o.x.t)) : false;
      if (list.some(empty) || tiles || Object.values(q).some(v => typeof v === 'string' && /\bundefined\b|\bNaN\b|\[object /.test(v)))
        out.push(`${cat} ${lg} niveau ${L}, ${title} : une réponse n'a rien à afficher (${String(q.k || q.key || q.id || '').slice(0, 40)})`); } };
    const qKeyOf = q => q.k ? qKey(q) : (q.id || '') + ':' + (q.key || (q.src ? q.src.join('|') : q.tx ? q.tx.p + '|' + q.qi : q.t ? q.t.p : JSON.stringify(q)));
    // CON-99: an item with its own line under the title (x.sub, the trip around the world) is not a series of questions
    const subject = (cat, lg, open, run, keyId) => {
      const l = lg || undefined, top = stopTop(cat, l), all = new Map(); if (!Number.isFinite(top)) return;
      for (let L = 0; L <= top; L++) { store.set(lvlKey(cat, l), L); list = []; open(); if (!list.length) out.push(`${cat} ${lg} niveau ${L} : aucun exercice`);
        for (const x of list.filter(x => x.sub == null)) { const id = keyId(x.id), first = exLevels(cat, id)[0];
          if (first > cL(cat, L, l)) out.push(`${cat} ${lg} niveau ${L}, ${x.title} : proposé avant son niveau (${first})`);
          if (!all.has(x.id)) all.set(x.id, [x, L]); count(cat, lg, L, x.id, x.title, null, run, top); } }
      // un enfant qui réussit ses exercices prend de l'avance sur ses Tests : chaque étape, au niveau où l'exercice s'ouvre
      for (const [x, L] of all.values()) { store.set(lvlKey(cat, l), L); const k = exKey(cat, keyId(x.id)), last = exLast(cat, keyId(x.id));
        for (let j = 0; j <= last + 1; j++) { store.set(k, j); count(cat, lg, L, x.id, x.title, j, run, top); } store.set(k, null); }
      store.set(lvlKey(cat, l), 0);
    };
    const typ = id => (exList().find(e => e.id === id) || {}).type;
    if (exList().length) subject('maths', '', () => mathsThemes(), id => maths('exercice', id), typ);
    if (geoLevels().length && !catSoon('geo')) subject('geo', '', () => geoThemes(), id => geo('exercice', id), id => id);
    for (const c of ['science', 'histoire', 'grammaire']) if (sQs(c).length && isShown(c)) subject(c, '', () => qcmSubject(c, 'exercice'), id => qcmSubject(c, 'exercice', id), id => id);
    if (sQs('orthographe', 'fr-FR').length) subject('orthographe', lang, () => orthMenu(lang), id => orthExercise(id), id => id);
    // la Lecture suit ses propres étapes : chaque exercice ouvert, à chaque étape, pour chaque niveau des Tests
    const pk = LECT.PACKS[lang], end = Math.min(stopTop('lecture', lang), LECT.lastOf(lang));
    for (let L = 0; L <= end; L++) { store.set(lvlKey('lecture', lang), L);
      for (const id of LECT.exIds(lang)) { const f = LECT.firstStep(pk, id); if (f > L) continue;
        for (const k of new Set([f, L])) count('lecture', lang, L, id, LECT.exLabel(lang, id)[1], k, () => { cap = LECT.series(lang, id, k); }, Infinity); } }
    // CON-141 : le combat contre Pépin du premier lancement a aussi quatre réponses
    if (ui === 'fr') { for (const q of tutoQs()) if (q.choices && q.choices.length < 4) out.push(`premier lancement, Pépin : ${q.choices.length} réponses au lieu de 4`); }
    // CON-164 (Glums 27/12, « trop long pour un enfant en CP ») : un texte à lire seul a 55 mots au plus (la version longue,
    // « > » dans lecture.js, s'écoute seulement)
    if (ui === 'fr') for (const t of pk.texts || []) { const n = (t.s.map(x => x.p).join(' ').match(/\p{L}+/gu) || []).length; if (n > 55) out.push(`Lecture, texte « ${t.p} » : ${n} mots au lieu de 55 au plus`); }
    return { out: [...new Set(out)], seen };
  }, [ui, CLASSE, TIRAGES, COURTS]);
  bad.push(...r.out.map(x => `${ui} : ${x}`)); total += Object.values(r.seen).reduce((a, n) => a + n, 0);
  console.log(`${ui} : ` + Object.entries(r.seen).map(([c, n]) => `${c} ${n}`).join(', ') + ' séries comptées');
  await ctx.close();
}
await b.close();
if (!real) console.log('devoirs-data absent : vrai contenu des maths, de la science, de l’histoire et de l’orthographe non contrôlé ici, il l’est avant chaque version.');
if (bad.length) { console.error(`${bad.length} problème(s) :\n` + bad.slice(0, 60).join('\n') + (bad.length > 60 ? `\n… et ${bad.length - 60} autres` : '')); process.exit(1); }
console.log(`Au moins 8 questions dans chaque exercice du ${CLASSE} (${total} séries), toutes sur le sujet de leur titre (CON-197), 4 réponses sauf exceptions (CON-141), et chaque réponse a de quoi s'afficher (CON-152).`);
