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
const TYPES = ['add', 'sub', 'comp', 'count', 'compare', 'next', 'prev', 'double', 'trou', 'dizaines', 'monnaie', 'probleme', 'soustrou', 'droite', 'saut', 'rendu', 'formes'];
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
for (const r of D.ranges || []) if (!Array.isArray(r) || r.length !== 2 || r[0] < 0 || r[1] > 1000 || r[0] >= r[1]) bad.push(`dictee: bad range ${JSON.stringify(r)}`);

ids((C.maths || {}).exercises, 'maths');
for (const e of (C.maths || {}).exercises || []) {
  if (!TYPES.includes(e.type)) bad.push(`maths "${e.id}": unknown type "${e.type}"`);
  if (!(e.max >= 2 && e.max <= 1000)) bad.push(`maths "${e.id}": max must be 2 to 1000`);
  if (!e.title) bad.push(`maths "${e.id}": no title`);
}
// One exercise per type: results and levels are kept per type.
{ const seen = new Set(); for (const e of (C.maths || {}).exercises || []) { if (seen.has(e.type)) bad.push(`maths: two exercises of type "${e.type}" (keep one, its level grows by itself)`); seen.add(e.type); } }
const SECTIONS = ['flash', 'dictee', 'lecture', 'maths', 'geo'];
if (C.sections !== undefined) {
  if (!Array.isArray(C.sections) || !C.sections.length) bad.push('sections: must be a non-empty list');
  else for (const k of C.sections) if (!SECTIONS.includes(k)) bad.push(`sections: unknown section "${k}"`);
}

// Geography: every place must exist in geo.js (map shape or flag, and a French name).
if (C.geo) {
  const src = readFileSync(new URL('../geo.js', import.meta.url), 'utf8'), w = {}; new Function('window', src)(w); const G = w.GEO;
  const KINDS = ['continents', 'oceans', 'flags', 'countries', 'continent'], CONTS = ['af', 'am', 'an', 'as', 'eu', 'oc'];
  const lv = C.geo.levels;
  if (!Array.isArray(lv) || !lv.length) bad.push('geo: levels must be a non-empty list');
  else lv.forEach((l, i) => {
    const w2 = `geo level ${i}`;
    if (!KINDS.includes(l.kind)) bad.push(`${w2}: unknown kind "${l.kind}"`);
    if (!Array.isArray(l.items) || l.items.length < (l.kind === 'flags' ? 4 : 3)) bad.push(`${w2}: needs at least ${l.kind === 'flags' ? 4 : 3} places (for the wrong answers)`);
    for (const id of l.items || []) {
      if (!G.names[id]) bad.push(`${w2}: no French name for "${id}" (add it to tools/build-geo.mjs)`);
      if (l.kind === 'continents' && !CONTS.includes(id)) bad.push(`${w2}: "${id}" is not a continent`);
      if (l.kind === 'oceans' && !G.oceans.some(o => o.id === id)) bad.push(`${w2}: "${id}" is not an ocean`);
      if (l.kind === 'flags' && !G.flags.includes(id)) bad.push(`${w2}: no flag for "${id}"`);
      if ((l.kind === 'countries' || l.kind === 'continent') && !G.regions.some(r => r.id === id)) bad.push(`${w2}: "${id}" is not on the map`);
      if (l.kind === 'continent' && id === 'ru') bad.push(`${w2}: Russia is on two continents, leave it out`);
    }
  });
}
if (C.week) bad.push('week: the week card is no longer shown, remove "week"');

if (bad.length) { console.error('Content check failed:'); bad.forEach(b => console.error('  - ' + b)); process.exit(1); }
console.log(`Content OK: ${(C.flashcards || []).length} decks (${cards} cards), ${(C.reading || []).length} reading lessons, ${((C.maths || {}).exercises || []).length} maths exercises.`);
