// CON-170 (31/12) : dans « Les sons et les syllabes », ce que l'enfant ENTEND fait foi, jamais les lettres. Trouvé par
// ChatGPT et par Claude : lion compté 2, un « i » dans crayon, un seul « a » dans banane. Ce contrôle relit chaque question :
//  1. chaque mot dessiné a sa prononciation (FR_ORAL, lecture.js), une seule voyelle par syllabe ;
//  2. « Combien de syllabes ? » : la réponse est le nombre de syllabes prononcées ;
//  3. « Où entends-tu le son ? » : le son est dans une seule syllabe, c'est la bonne case, et la syllabe écrite le montre ;
//  4. les mots qui prêtent à discussion ne reviennent jamais ; chaque sorte de question en garde au moins 8.
//   node tools/check-sons.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const x = { console }; x.window = x; x.esc = t => String(t); x.sylHTML = w => String(w); x.shuffle = a => a.slice();
x.tt = (s, o) => o ? s.replace(/\{(\w+)\}/g, (_, k) => o[k]) : s; x.localStorage = { getItem: () => null, setItem() {} }; x.store = { get: (k, d) => d, set() {} };
vm.createContext(x);
vm.runInContext(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'lecture.js'), 'utf8'), x);

const bad = [], N = '\u0303', DERNIER = 34;
// written on its own, not shared with lecture.js: the letter that carries each sound, in the alphabet and in the spelling
const SON = { a: ['aɑ', false, /[aàâ]/], i: ['i', false, /[iîy]/], ou: ['u', false, /ou/], on: ['ɔ', true, /o[nm]/], u: ['y', false, /u/], 'é': ['e', false, /é|er|ez/], o: ['oɔ', false, /o|ô|au/] };
const VOY = 'aɑeɛiyuoɔøœə';
const sons = p => [...p].filter(c => c !== N).length && [...p].map((c, j, L) => VOY.includes(c) ? [c, L[j + 1] === N] : null).filter(Boolean);
const DISCUTE = { syl: ['lion', 'violon', 'diamant', 'biberon', 'cheval', 'melon', 'cerise', 'chenille'],
  pos: ['banane|a', 'crayon|a', 'crayon|i', 'lion|i', 'lion|on', 'violon|i', 'violon|o', 'violon|on', 'diamant|i', 'diamant|a', 'pingouin|ou', 'saxophone|o', 'biberon|i', 'biberon|on', 'araignée|é', 'papillon|i', 'oiseau|ou', 'miroir|a'] };

const { oral, mots } = x.LECT.sons(0);
for (const m of mots) if (!oral[m]) bad.push(`« ${m} » a un dessin mais pas de prononciation dans FR_ORAL`);
for (const [m, p] of Object.entries(oral)) p.forEach(s => { if (sons(s).length !== 1) bad.push(`« ${m} » : la syllabe « ${s} » n'a pas une seule voyelle`); });
let total = 0;
for (let k = 0; k <= DERNIER; k++) {
  const Q = x.LECT.sons(k).questions, n = { syl: 0, pos: 0, mot: 0 };
  for (const q of Q) {
    const type = q.key.slice(0, 3); n[type]++; if (k === 1) total++;
    if (type === 'mot') continue;
    const [m, s] = q.key.slice(4).split('|'), p = oral[m], id = `étape ${k}, ${q.key}`;
    if (!p) { bad.push(`${id} : mot sans prononciation`); continue; }
    if (DISCUTE[type].includes(q.key.slice(4))) bad.push(`${id} : question qui prête à discussion`);
    if (q.show.S.length !== p.length) bad.push(`${id} : ${q.show.S.length} syllabes montrées, ${p.length} prononcées`);
    if (type === 'syl') { if (+q.opts[q.r].t !== p.length) bad.push(`${id} : réponse ${q.opts[q.r].t}, on en entend ${p.length}`); continue; }
    const [V, nasal, ecrit] = SON[s], ou = p.flatMap((y, j) => sons(y).filter(([c, nz]) => V.includes(c) && nz === nasal).map(() => j));
    if (ou.length !== 1 || ou[0] !== q.r) bad.push(`${id} : case ${q.r + 1} attendue, le son est dans ${ou.length ? ou.map(j => j + 1).join(' et ') : 'aucune'}`);
    if (!ecrit.test(q.show.S[q.r])) bad.push(`${id} : la syllabe écrite « ${q.show.S[q.r]} » ne montre pas ce son`);
    if (q.opts.length !== p.length) bad.push(`${id} : ${q.opts.length} cases pour ${p.length} syllabes`);
  }
  for (const t of ['syl', 'pos', 'mot']) if (n[t] < 8 && !(t === 'pos' && k === 0)) bad.push(`étape ${k} : ${n[t]} questions « ${t} », il en faut 8`);
}
if (bad.length) { console.error(`${bad.length} problème(s) de sons :\n` + [...new Set(bad)].slice(0, 40).map(b => '  - ' + b).join('\n')); process.exit(1); }
console.log(`Sons : ${mots.length} mots prononcés, ${total} questions relues à chaque étape, une seule bonne réponse, celle que l'on entend.`);
