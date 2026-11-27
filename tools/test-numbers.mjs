// Checks the numbers written in words (the numwords block in index.html) against known answers.
//   node tools/test-numbers.mjs
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const box = {};
const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const block = /<script id="numwords">([\s\S]*?)<\/script>/.exec(page);
if (!block) { console.error('index.html has no <script id="numwords"> block'); process.exit(1); }
runInNewContext(block[1], { globalThis: box });
const N = box.NumWords;
const cases = {
  'fr-FR': { 0: 'zéro', 1: 'un', 16: 'seize', 17: 'dix-sept', 21: 'vingt et un', 22: 'vingt-deux', 30: 'trente',
    61: 'soixante et un', 70: 'soixante-dix', 71: 'soixante et onze', 72: 'soixante-douze', 79: 'soixante-dix-neuf',
    80: 'quatre-vingts', 81: 'quatre-vingt-un', 90: 'quatre-vingt-dix', 91: 'quatre-vingt-onze', 99: 'quatre-vingt-dix-neuf',
    100: 'cent', 101: 'cent un', 200: 'deux cents', 201: 'deux cent un', 280: 'deux cent quatre-vingts', 1000: 'mille' },
  'en-GB': { 0: 'zero', 13: 'thirteen', 21: 'twenty-one', 40: 'forty', 99: 'ninety-nine', 100: 'one hundred',
    105: 'one hundred and five', 342: 'three hundred and forty-two' },
  'zh-CN': { 0: '零', 7: '七', 10: '十', 11: '十一', 20: '二十', 47: '四十七', 99: '九十九', 100: '一百',
    101: '一百零一', 110: '一百一十', 115: '一百一十五', 200: '两百', 345: '三百四十五' }
};
const pinyin = { 0: 'líng', 11: 'shí yī', 47: 'sì shí qī', 100: 'yì bǎi', 101: 'yì bǎi líng yī', 200: 'liǎng bǎi' };
let bad = 0, n = 0;
for (const [lang, list] of Object.entries(cases)) for (const [k, want] of Object.entries(list)) {
  n++; const got = N.say(+k, lang); if (got !== want) { bad++; console.error(`${lang} ${k}: "${got}", expected "${want}"`); }
}
for (const [k, want] of Object.entries(pinyin)) {
  n++; const got = N.pinyin(+k); if (got !== want) { bad++; console.error(`pinyin ${k}: "${got}", expected "${want}"`); }
}
// what the child writes: accepted or not
const writes = [
  [21, 'fr-FR', 'vingt et un', true], [21, 'fr-FR', 'vingt-et-un', true], [21, 'fr-FR', ' Vingt  et un ', true],
  [22, 'fr-FR', 'vingt deux', false], [22, 'fr-FR', 'vingt - deux', true], [0, 'fr-FR', 'zero', false],
  [80, 'fr-FR', 'quatre-vingt', false], [201, 'fr-FR', 'deux-cent-un', true], [17, 'fr-FR', 'dix sept', false],
  [105, 'en-GB', 'one hundred five', true], [21, 'en-GB', 'twenty-one', true], [21, 'en-GB', 'twentyone', false],
  [47, 'zh-CN', '四十七', true], [200, 'zh-CN', '二百', true], [200, 'zh-CN', '两百', true], [12, 'zh-CN', '一十二', false]
];
for (const [k, l, t, want] of writes) { n++; if (N.accepts(k, l, t) !== want) { bad++; console.error(`accepts(${k}, ${l}, "${t}") should be ${want}`); } }
// every number from 0 to 1000 is accepted written exactly as said
for (let i = 0; i <= 1000; i++) for (const l of ['fr-FR', 'en-GB', 'zh-CN']) if (!N.accepts(i, l, N.say(i, l))) { bad++; console.error(`${l} ${i}: own spelling refused`); }
// every number from 0 to 1000 gives something, in every language
for (let i = 0; i <= 1000; i++) for (const l of ['fr-FR', 'en-GB', 'zh-CN']) if (!N.say(i, l)) { bad++; console.error(`${l} ${i}: empty`); }
if (bad) { console.error(`\n${bad} wrong answer(s).`); process.exit(1); }
console.log(`Numbers in words: ${n} known answers right, 0 to 1000 complete in 3 languages.`);
