// Localisation check (Glums 2026-12-21: the app in English and Mandarin, one screen at a time).
// Every text of the app goes through tt('French text'); i18n.js holds the translations, keyed by that French text.
// Fails when:
//   - tt() is called with anything but a written text (a variable or a `${…}` template can never be found in i18n.js);
//   - a translation does not have the same {placeholders} as its French text;
//   - i18n.js does not load;
//   - a run of Chinese characters of a Mandarin text has no pinyin in pinyin.js (tools/pinyin.py writes it).
// Also collects names marked /*i18n*/'…' in tables the code looks up by their French name (shown through tc()).
// Lists, without failing, the texts still to translate in each language and the translations no text uses any more.
// Usage: node tools/check-i18n.mjs [--list]   (--list prints every missing text)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const files = ['index.html', ...fs.readdirSync(root).filter(f => f.endsWith('.js') && !['i18n.js', 'pinyin.js', 'geo.js', 'sync.js', 'updates.js'].includes(f)).sort()];
const errors = [], keys = new Map();

function readLiteral(s, i) { // s[i] is the opening quote; returns [text, index after the closing quote] or null
  const q = s[i]; let out = '';
  for (let j = i + 1; j < s.length; j++) {
    const c = s[j];
    if (c === '\\') { const n = s[++j]; out += n === 'n' ? '\n' : n === 't' ? '\t' : n; continue; }
    if (q === '`' && c === '$' && s[j + 1] === '{') return null;
    if (c === q) return [out, j + 1];
    if (c === '\n' && q !== '`') return null;
    out += c;
  }
  return null;
}
const lineOf = (s, i) => s.slice(0, i).split('\n').length;

for (const f of files) {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  const re = /(?<![\w$.])tt\(\s*/g; let m;
  while ((m = re.exec(s))) {
    const i = m.index + m[0].length;
    if (s[i] === ')') continue; // « tt() » in a comment
    const lit = '\'"`'.includes(s[i]) ? readLiteral(s, i) : null;
    const after = lit ? s.slice(lit[1]).match(/^\s*[,)]/) : null;
    if (!lit || !after) { errors.push(`${f}:${lineOf(s, m.index)}: tt() needs a written French text as its first argument: ${s.slice(m.index, m.index + 60).split('\n')[0]}`); continue; }
    if (!keys.has(lit[0])) keys.set(lit[0], `${f}:${lineOf(s, m.index)}`);
  }
  // names kept in French in a table because the code looks them up by name (EQUIP, SHOES, ROBES, stickers, décors):
  // marked /*i18n*/'name' where they are written, translated where they are shown with tc()
  const mk = /\/\*i18n\*\/\s*/g;
  while ((m = mk.exec(s))) {
    const i = m.index + m[0].length, lit = '\'"`'.includes(s[i]) ? readLiteral(s, i) : null;
    if (!lit) { errors.push(`${f}:${lineOf(s, m.index)}: /*i18n*/ must be followed by a written text`); continue; }
    if (!keys.has(lit[0])) keys.set(lit[0], `${f}:${lineOf(s, m.index)}`);
  }
}

const win = {};
try { vm.runInNewContext(fs.readFileSync(path.join(root, 'i18n.js'), 'utf8'), { window: win }); }
catch (e) { errors.push('i18n.js does not load: ' + e.message); }
const I = win.I18N || {};
const ph = s => [...String(s).matchAll(/\{(\w+)\}/g)].map(x => x[1]).sort().join(',');
const list = process.argv.includes('--list');
console.log(`${keys.size} texts go through tt().`);
for (const lang of ['en', 'zh']) {
  const d = I[lang];
  if (!d || typeof d !== 'object') { errors.push(`i18n.js: I18N.${lang} is missing`); continue; }
  const missing = [...keys.keys()].filter(k => typeof d[k] !== 'string' || !d[k]);
  const unused = Object.keys(d).filter(k => !keys.has(k));
  for (const [k, v] of Object.entries(d)) if (keys.has(k) && typeof v === 'string' && ph(k) !== ph(v)) errors.push(`i18n.js ${lang}: « ${v} » must have the placeholders of « ${k} » (${ph(k) || 'none'})`);
  console.log(`${lang}: ${keys.size - missing.length} of ${keys.size} translated${missing.length ? `, ${missing.length} still in French` : ''}${unused.length ? `, ${unused.length} no longer used` : ''}.`);
  if (list) for (const k of missing) console.log(`  ${keys.get(k)}  ${k}`);
  for (const k of unused) console.log(`  (${lang}, no longer used) ${k}`);
}
// Pinyin (shown above the characters on the child's side): every run of Chinese characters of a Mandarin text needs
// its syllables in pinyin.js, one per character. Written by: python3 tools/pinyin.py (needs pip install pypinyin).
{
  const pw = {};
  try { vm.runInNewContext(fs.readFileSync(path.join(root, 'pinyin.js'), 'utf8'), { window: pw }); }
  catch (e) { errors.push('pinyin.js does not load: ' + e.message); }
  const P = pw.PINYIN || {}, zh = [...Object.values(I.zh || {})];
  for (const v of Object.values((I.geo || {}).zh || {})) zh.push(...[].concat(v).filter(x => typeof x === 'string'));
  zh.push(...Object.values((I.monsters || {}).zh || {}));
  const bad = new Set();
  for (const t of zh) for (const r of String(t).split('|')[0].match(/[\u3400-\u4dbf\u4e00-\u9fff]+/g) || [])
    if (!P[r] || P[r].split(' ').length !== r.length) bad.add(r);
  if (bad.size) errors.push(`pinyin.js lacks ${bad.size} run(s) of Chinese characters (${[...bad].slice(0, 5).join(', ')}…): run python3 tools/pinyin.py`);
  else console.log(`pinyin: ${Object.keys(P).length} runs of Chinese characters, all with their pinyin.`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
