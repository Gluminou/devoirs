// Checks the homework content before it goes into the private repo Gluminou/devoirs-data.
//   node tools/check-content.mjs <content.json>
// Fails when: an id is missing or repeated, a Mandarin card has no pinyin (with tone marks),
// a Cantonese card has no jyutping (tone numbers 1 to 6), a language or exercise type is
// unknown, a reading item is empty, or a number range is outside 0 to 1000.
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('node tools/check-content.mjs <content.json>'); process.exit(1); }
const C = JSON.parse(readFileSync(file, 'utf8'));
const LANGS = ['fr-FR', 'zh-CN', 'en-GB', 'zh-HK'];
const TYPES = ['saut35', 'fracq', 'unites', 'duree', 'pair', 'lettres', 'graduations', 'collection', 'motifs', 'encadrer', 'mental', 'metre', 'bourses', 'horloge', 'quadrillage', 'alignes', 'add', 'sub', 'comp', 'count', 'compare', 'next', 'prev', 'double', 'trou', 'dizaines', 'monnaie', 'yuanjiao', 'probleme', 'soustrou', 'droite', 'saut', 'rendu', 'formes', 'mult', 'heure', 'moitie', 'centaines', 'dizsup', 'saut10', 'cents', 'fraction', 'longueur', 'masse', 'partage', 'multpose', 'ordinal', 'reperage', 'solides', 'paquets', 'donnees', 'probleme2', 'addpose', 'division', 'perimetre', 'mystere'];
const KINDS = ['lettres', 'syllabes', 'mots', 'phrases', 'texte'];
// Reading notation: "·" between syllables, [x] around a silent letter. Brackets must pair up and never nest.
const badMarks = t => { let open = false; for (const ch of String(t)) { if (ch === '[') { if (open) return true; open = true; } else if (ch === ']') { if (!open) return true; open = false; } } return open || /\[\]|··/.test(t); };
const HAN = /[㐀-鿿]/;
const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const bad = [];
const ids = (list, where) => {
  const seen = new Set();
  (list || []).forEach((x, i) => {
    if (!x || typeof x.id !== 'string' || !x.id) bad.push(`${where} #${i + 1}: no id`);
    else if (seen.has(x.id)) bad.push(`${where}: id "${x.id}" used twice`);
    else seen.add(x.id);
  });
};

if (!Array.isArray(C.flashcards) || !C.flashcards.length) bad.push('flashcards: none');
ids(C.flashcards, 'flashcards');
let cards = 0;
for (const d of C.flashcards || []) {
  const w = `deck "${d.id}"`;
  if (!LANGS.includes(d.lang)) bad.push(`${w}: unknown language "${d.lang}"`);
  if (!d.title) bad.push(`${w}: no title`);
  if (!Array.isArray(d.cards) || !d.cards.length) { bad.push(`${w}: no cards`); continue; }
  ids(d.cards, w);
  for (const c of d.cards) {
    cards++;
    const cw = `${w}, card "${c.id}"`;
    if (!c.t || !String(c.t).trim()) bad.push(`${cw}: no text`);
    else if (badMarks(c.t)) bad.push(`${cw}: unbalanced [ ] or doubled ·`);
    if (c.list != null && (typeof c.list !== 'string' || !c.list.trim())) bad.push(`${cw}: empty list name`);
    if (d.lang === 'zh-CN') {
      if (!HAN.test(c.t)) bad.push(`${cw}: Mandarin card without characters`);
      if (!c.pron || !TONE.test(c.pron) && !/\b(ma|ba|ge|de|le|zi|men|you|xie|me|ne)\b/.test(c.pron)) bad.push(`${cw}: pinyin missing or without tone marks`);
    }
    if (d.lang === 'zh-HK') {
      if (!HAN.test(c.t)) bad.push(`${cw}: Cantonese card without characters`);
      if (!c.pron || !/^([a-z]+[1-6])( [a-z]+[1-6])*$/.test(c.pron)) bad.push(`${cw}: jyutping missing or malformed ("${c.pron || ''}")`);
      else if (c.pron.split(' ').length !== [...c.t].filter(ch => HAN.test(ch)).length) bad.push(`${cw}: jyutping syllables don't match the characters`);
    }
    if (d.lang === 'zh-CN' && c.pron) {
      const n = c.pron.trim().split(/\s+/).length, h = [...c.t].filter(ch => HAN.test(ch)).length;
      if (n !== h) bad.push(`${cw}: ${n} pinyin syllable(s) for ${h} character(s)`);
    }
  }
}

ids(C.reading, 'reading');
for (const l of C.reading || []) {
  const w = `reading "${l.id}"`;
  if (!LANGS.includes(l.lang)) bad.push(`${w}: unknown language "${l.lang}"`);
  if (!l.title) bad.push(`${w}: no title`);
  if (!Array.isArray(l.sections) || !l.sections.length) { bad.push(`${w}: no sections`); continue; }
  for (const s of l.sections) {
    if (!KINDS.includes(s.kind)) bad.push(`${w}: unknown section "${s.kind}"`);
    if (!Array.isArray(s.items) || !s.items.length || s.items.some(x => !String(x).trim())) bad.push(`${w}, ${s.kind}: empty item`);
    for (const x of s.items || []) if (badMarks(x)) bad.push(`${w}, ${s.kind}: "${x}" has unbalanced [ ] or doubled ·`);
  }
}

const D = C.dictee || {};
for (const l of D.langs || []) if (!['fr-FR', 'zh-CN', 'en-GB'].includes(l)) bad.push(`dictee: language "${l}" has no numbers in words`);
if (D.start && (!Array.isArray(D.start) || D.start.length !== 2 || D.start[0] < 0 || D.start[1] > 1000 || D.start[0] >= D.start[1])) bad.push(`dictee: bad start range ${JSON.stringify(D.start)}`);
for (const r of D.ranges || []) if (!Array.isArray(r) || r.length !== 2 || r[0] < 0 || r[1] > 10000 || r[0] >= r[1]) bad.push(`dictee: bad range ${JSON.stringify(r)}`);

ids((C.maths || {}).exercises, 'maths');
for (const e of (C.maths || {}).exercises || []) {
  if (!TYPES.includes(e.type)) bad.push(`maths "${e.id}": unknown type "${e.type}"`);
  if (!(e.max >= 1 && e.max <= 10000)) bad.push(`maths "${e.id}": max must be 1 to 10000`);
  if (!e.title) bad.push(`maths "${e.id}": no title`);
}
// One exercise per type: results and levels are kept per type.
{ const seen = new Set(); for (const e of (C.maths || {}).exercises || []) { if (seen.has(e.type)) bad.push(`maths: two exercises of type "${e.type}" (keep one, its level grows by itself)`); seen.add(e.type); } }
const SECTIONS = ['flash', 'dictee', 'lecture', 'maths', 'geo', 'science', 'histoire', 'orthographe', 'grammaire'];
if (C.sections !== undefined) {
  if (!Array.isArray(C.sections) || !C.sections.length) bad.push('sections: must be a non-empty list');
  else for (const k of C.sections) if (!SECTIONS.includes(k)) bad.push(`sections: unknown section "${k}"`);
}

// Geography: every place must exist in geo.js (map shape or flag, and a French name).
if (C.geo) {
  const src = readFileSync(new URL('../geo.js', import.meta.url), 'utf8'), w = {}; new Function('window', src)(w); const G = w.GEO;
  // 4.53: ecole and monde are the drawn questions of geoq.js (their items are question names there, any number);
  // geo.bonus holds flags, countries and capitals (out of the programme, about 1 question in 5 in a Test).
  // since 4.89 geoq.js translates through tt() (i18n.js): here, the French text alone
  globalThis.tt = globalThis.tt || ((t, v) => String(t).split('|')[0].replace(/\{(\w+)\}/g, (m, k) => v && k in v ? v[k] : m));
  const qsrc = readFileSync(new URL('../geoq.js', import.meta.url), 'utf8'), wq = { Math }; new Function('window', qsrc)(wq); const Q = wq.GEOQ;
  const FK = ['villes', 'climats', 'deserts', 'fleuves', 'montagnes', 'agglos', 'fleuvesfr', 'massifs',
    'villesuk', 'fleuvesuk', 'montsuk', 'mersuk', 'villescn', 'fleuvescn', 'montscn', 'merscn'];
  const KINDS = ['continents', 'oceans', 'flags', 'countries', 'continent', 'capitals', 'ecole', 'monde', 'paysages', 'france', 'uk', 'chine', 'nations', 'year2', ...FK], CONTS = ['af', 'am', 'amn', 'ams', 'an', 'as', 'eu', 'oc'];
  // LOC-07: geo.pays.<lang> replaces, one for one and in order, the CE2 levels on France (agglos, fleuvesfr, massifs, france)
  const GEO_FR = ['agglos', 'fleuvesfr', 'massifs', 'france'], pays = C.geo.pays || {};
  for (const [lang, P] of Object.entries(pays)) {
    if (!['en', 'zh'].includes(lang) || !Array.isArray(P)) { bad.push(`geo pays: "${lang}" must be en or zh, with a list of levels`); continue; }
    const nFr = (C.geo.levels || []).filter(l => GEO_FR.includes(l.kind)).length;
    if (P.length !== nFr) bad.push(`geo pays ${lang}: ${P.length} levels for ${nFr} levels on France`);
  }
  // CON-36: geo.debut.<lang> replaces the first levels (those of the CP) in that language; an empty list = no geography at that age
  const debut = C.geo.debut || {};
  for (const [lang, P] of Object.entries(debut)) if (!['en', 'zh'].includes(lang) || !Array.isArray(P) || (P.length && P.length !== 10)) bad.push(`geo debut: "${lang}" must be en or zh, with ten levels or none`);
  const lv = C.geo.levels, bonus = C.geo.bonus || [];
  if (!Array.isArray(lv) || !lv.length) bad.push('geo: levels must be a non-empty list');
  if (!Array.isArray(bonus)) bad.push('geo: bonus must be a list');
  for (const l of bonus) if (['ecole', 'monde', 'continents', 'oceans', 'paysages', 'france', ...FK].includes(l.kind)) bad.push(`geo bonus: "${l.kind}" is in the programme, put it in levels`);
  if (Array.isArray(lv)) [...lv.map((l, i) => [l, `geo level ${i}`]), ...(Array.isArray(bonus) ? bonus : []).map((l, i) => [l, `geo bonus ${i}`]),
    ...Object.entries(pays).flatMap(([lang, P]) => (Array.isArray(P) ? P : []).map((l, i) => [l, `geo pays ${lang} ${i}`])),
    ...Object.entries(debut).flatMap(([lang, P]) => (Array.isArray(P) ? P : []).map((l, i) => [l, `geo debut ${lang} ${i}`]))].forEach(([l, w2]) => {
    if (!KINDS.includes(l.kind)) bad.push(`${w2}: unknown kind "${l.kind}"`);
    if (Q[l.kind]) { if (!Array.isArray(l.items) || !l.items.length) bad.push(`${w2}: no question`);
      for (const id of l.items || []) { if (!Q[l.kind][id]) { bad.push(`${w2}: no question "${id}" in geoq.js`); continue; }
        for (let s = 0; s < 40; s++) { const q = Q[l.kind][id](); if (!q.say || !q.fix || q.a == null) { bad.push(`${w2}: "${id}" builds an incomplete question`); break; }
          if (q.choices && !q.choices.includes(q.a)) { bad.push(`${w2}: "${id}": the right answer is not among the choices`); break; }
          if (q.choices && new Set(q.choices).size !== q.choices.length) { bad.push(`${w2}: "${id}": two choices are the same`); break; }
          for (const c of q.choices || []) if (!(q.labels && q.labels[c]) && !G.names[c]) { bad.push(`${w2}: "${id}": no name for the choice "${c}"`); break; } } }
      return; }
    // 4.57: places drawn on the map (geo.js GEO.feat); a level may bring only 2, the wrong answers come from the levels before
    if (FK.includes(l.kind)) { for (const id of l.items || []) if (!(G.feat || {})[id] || !G.names[id]) bad.push(`${w2}: "${id}" is not a drawn place with a name in geo.js`);
      if (!Array.isArray(l.items) || l.items.length < 2) bad.push(`${w2}: needs at least 2 places`); return; }
    if (!Array.isArray(l.items) || l.items.length < (l.kind === 'flags' ? 4 : 3)) bad.push(`${w2}: needs at least ${l.kind === 'flags' ? 4 : 3} places (for the wrong answers)`);
    for (const id of l.items || []) {
      if (!G.names[id]) bad.push(`${w2}: no French name for "${id}" (add it to tools/build-geo.mjs)`);
      if (l.kind === 'continents' && !CONTS.includes(id)) bad.push(`${w2}: "${id}" is not a continent`);
      if (l.kind === 'oceans' && ![...G.oceans, ...(G.oceans5 || [])].some(o => o.id === id)) bad.push(`${w2}: "${id}" is not an ocean`);
      if (l.kind === 'nations' && !(G.uk50 || []).some(r => r.id === id)) bad.push(`${w2}: "${id}" is not on the United Kingdom map`);
      if (l.kind === 'flags' && !G.flags.includes(id)) bad.push(`${w2}: no flag for "${id}"`);
      if ((l.kind === 'countries' || l.kind === 'continent') && !G.regions.some(r => r.id === id)) bad.push(`${w2}: "${id}" is not on the map`);
      if (l.kind === 'capitals' && !(G.capitals || {})[id]) bad.push(`${w2}: no capital for "${id}" (add it to tools/build-geo.mjs)`);
      if (l.kind === 'continent' && id === 'ru') bad.push(`${w2}: Russia is on two continents, leave it out`);
    }
  });
}
// Science and Histoire (backlog CON-09, same kind of questions): themes, and questions with 4 choices, the right one among them, a level from 0.
for (const cat of ['science', 'histoire', 'orthographe', 'grammaire']) if (C[cat]) {
  const S = C[cat], th = (S.themes || []).map(t => t.id);
  if (!th.length) bad.push(`${cat}: no themes`);
  ids(S.questions, cat);
  for (const q of S.questions || []) {
    const w3 = `${cat} "${q.id}"`;
    if (!th.includes(q.th)) bad.push(`${w3}: unknown theme "${q.th}"`);
    if (!(Number.isInteger(q.lvl) && q.lvl >= 0)) bad.push(`${w3}: bad level`);
    if (!q.q) bad.push(`${w3}: no question`);
    if (!Array.isArray(q.ch) || q.ch.length !== 4) bad.push(`${w3}: needs exactly 4 choices (Glums, 2026-12-19)`);
    else if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.ch.length)) bad.push(`${w3}: the right answer is not among the choices`);
    if (new Set((q.ch || []).map(c => c[0])).size !== (q.ch || []).length) bad.push(`${w3}: two choices are the same`);
  }
  if (cat === 'science') for (const t of th) if (!(S.questions || []).some(q => q.th === t && q.lvl === 0)) bad.push(`science: theme "${t}" has no level 0 question`);
}
// Every victory must unlock something: no more geography or science levels than the unlock ladder (LADDER in index.html).
// tools/check-ladder.mjs checks maths, dictation, the monsters and the rewards themselves.
{
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), m = page.match(/const LADDER=\[([^\]]*)\]/);
  const N = m ? m[1].split(',').length : 0;
  const geoN = ((C.geo || {}).levels || []).length, sciN = new Set(((C.science || {}).questions || []).map(q => q.lvl)).size;
  if (!N) bad.push('index.html: LADDER not found');
  if (geoN > N) bad.push(`geo: ${geoN} levels, the unlock ladder has ${N}: add unlocks (and monsters) first`);
  if (sciN > N) bad.push(`science: ${sciN} levels, the unlock ladder has ${N}: add unlocks (and monsters) first`);
  const hisN = new Set(((C.histoire || {}).questions || []).map(q => q.lvl)).size;
  if (hisN > N) bad.push(`histoire: ${hisN} levels, the unlock ladder has ${N}: add unlocks (and monsters) first`);
  const orN = 1 + Math.max(-1, ...((C.orthographe || {}).questions || []).map(q => q.lvl));
  if (orN > N) bad.push(`orthographe: ${orN} levels, the unlock ladder has ${N}: add unlocks (and monsters) first`);
}
if (C.reset !== undefined && !(typeof C.reset === 'string' && C.reset)) bad.push('reset: must be a non-empty string');
if (C.week) bad.push('week: the week card is no longer shown, remove "week"');

// languages (information only while English is being prepared): science texts with no English yet in i18n.en
if (C.science) { const en = (C.i18n || {}).en || {}, miss = new Set();
  for (const q of C.science.questions || []) for (const t of [q.q, q.why, ...(q.ch || []).map(c => c[0])]) if (t && !en[t]) miss.add(t);
  if (miss.size) console.log(`English: ${miss.size} science texts not translated yet (content.json › i18n.en).`); }
if (bad.length) { console.error('Content check failed:'); bad.forEach(b => console.error('  - ' + b)); process.exit(1); }
console.log(`Content OK: ${(C.flashcards || []).length} decks (${cards} cards), ${(C.reading || []).length} reading lessons, ${((C.maths || {}).exercises || []).length} maths exercises, ${((C.geo || {}).levels || []).length} geography levels, ${((C.science || {}).questions || []).length} science questions, ${((C.histoire || {}).questions || []).length} history questions, ${((C.orthographe || {}).questions || []).length} spelling questions, ${((C.grammaire || {}).questions || []).length} grammar questions.`);
