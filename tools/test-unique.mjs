// Glums' rule: a Test never asks the same question twice. This builds many maths Tests at every level and many
// dictation lists at every level from the code in index.html, and fails if one of them repeats a question.
//   node tools/test-unique.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { pageBrute } from './page-brute.mjs';
const src = pageBrute(); // TEC-67: the published page has no comments left
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('test-unique: cannot find ' + a); return src.slice(i, j); };
const codeFor = UIL => `
const pl=(n,o,m)=>n>1?m:o,UIL='${UIL}',UI_VOICE='fr-FR',tt=(x,v)=>String(x).split('|')[0].replace(/\\{(\\w+)\\}/g,(m,k)=>v&&k in v?v[k]:m),tc=x=>x;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){for(let k=a.length-1;k>0;k--){const j=rnd(0,k);[a[k],a[j]]=[a[j],a[k]]}return a}
const esc=x=>String(x),frames=()=>'',numberLine=()=>'',shapeSVG=()=>'',EMO=['x'],objAdd=()=>undefined; // objAdd: the mat of 38-avec-objets.js (CON-92…), not needed to count questionsconst $=()=>null;
const statOf=()=>({t:0,last:''}),rate=()=>0,missDue=()=>[],NMISS='',TKEY='t',store={get:()=>Array(LV%2?20:0)};let LV=0;const level=()=>LV,cL=(c,L)=>L,newLv=(c,L)=>L===23?[]:[L]; // CON-74: no class cap here, every level is built; 23 = the grand boss (JEU-154)
${cut('function yearPicks', '// Pinyin in the exercises')}
${cut('const hitsToWin=', 'function arenaStart')}
${cut('const MSTEPS=', '// A clock face')}
const window=this,TABLE_ART='',BOX_ART='',BUY_ARROW='',thermoSVG=()=>'',jugSVG=()=>'',clockSVG=()=>'',sayable=x=>x,voxHas=()=>Math.random()<.5; // CON-192, CON-193: some questions come only with their recorded voice: counted with and without
${cut('const TRC_O=', 'function traceLine')}
${cut('const MICON=', 'const dailyKey')}
${cut('const NLADDER=', 'const nKey=')}
${cut('const nRange=', 'const nLevel=')}
${cut('// The numbers of a session', '// One number to write')}
${readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'js', 'nombres-en-lettres.js'), 'utf8')}
const C={maths:{exercises:Object.keys(GEN).map(t=>({id:t,type:t,title:t}))}};
this.run=()=>{const bad=[];let tests=0;
 const top=Math.max(...Object.values(MSTEPS).map(st=>st[st.length-1][0]))+2;
 for(LV=0;LV<=top;LV++)for(let r=0;r<40;r++){const qs=buildTest(LV);tests++;const keys=qs.map(qKey);if(new Set(keys).size!==keys.length)bad.push('maths level '+LV+': '+keys.filter((k,i)=>keys.indexOf(k)!==i).join(', '));if(qs.length<TEST_N)bad.push('maths level '+LV+': only '+qs.length+' questions')}
 for(const lg of ['fr-FR','zh-CN'])for(LV=0;LV<nLad(lg).length;LV++)for(let r=0;r<40;r++){const ns=dicteeNumbers(lg,LV,TEST_N);tests++;if(new Set(ns).size!==ns.length)bad.push('dictation '+lg+' level '+LV+': a number twice')}
 return {bad,tests}};`;
// 4.101 (CON-11): the maths themes come in another order in English and in Mandarin (MSTEPS_PAYS): every language
const bad = []; let tests = 0;
for (const UIL of ['fr', 'en', 'zh']) { const ctx = {}; vm.createContext(ctx); vm.runInContext(codeFor(UIL).replace('const C=', 'var C='), ctx);
  const r = ctx.run(); bad.push(...r.bad.map(b => UIL + ' ' + b)); tests += r.tests; }
// Lecture (lecture.js, 4.80): every language, every step and past the last, 20 Tests each: a word, a picture sentence
// or a sentence to order comes once only.
let ltests = 0;
{ const lx = { window: {}, Math, tt: (t, v) => v ? t.replace(/\{(\w+)\}/g, (_, k) => v[k]) : t, rnd: (a, b) => a + Math.floor(Math.random() * (b - a + 1)) };
  let n = 0; lx.testMix = () => n++ % 2 ? { fresh: 3, miss: 0 } : { fresh: 4, miss: 2 }; // JEU-141
  lx.pick = a => a[Math.floor(Math.random() * a.length)];
  lx.shuffle = a => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  lx.esc = t => String(t); lx.sylHTML = w => String(w); lx.localStorage = { getItem: () => null, setItem() {} }; lx.store = { get: (k, d) => d, set() {} };
  lx.EX_MIN = 8; vm.createContext(lx); vm.runInContext(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'lecture.js'), 'utf8'), lx);
  const L = lx.window.LECT;
  for (const [lg, pk] of Object.entries(L.PACKS)) for (let k = 0; k <= pk.steps.length; k++) for (let r = 0; r < 20; r++) {
    const qs = L.testQs(pk, Math.min(k, pk.steps.length - 1), 15), keys = qs.map(q => q.k); ltests++;
    if (new Set(keys).size !== keys.length) bad.push(`lecture ${lg} step ${k}: ${keys.filter((x, i) => keys.indexOf(x) !== i).join(', ')}`); } }
if (bad.length) { console.error('Repeated questions:\n  ' + [...new Set(bad)].slice(0, 20).join('\n  ')); process.exit(1); }
console.log(`No repeated question: ${tests} maths Tests and dictation lists built, every level; ${ltests} reading Tests.`);
