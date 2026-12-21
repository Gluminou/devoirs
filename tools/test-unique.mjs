// Glums' rule: a Test never asks the same question twice. This builds many maths Tests at every level and many
// dictation lists at every level from the code in index.html, and fails if one of them repeats a question.
//   node tools/test-unique.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('test-unique: cannot find ' + a); return src.slice(i, j); };
const code = `
const pl=(n,o,m)=>n>1?m:o,UIL='fr',UI_VOICE='fr-FR',tt=(x,v)=>String(x).split('|')[0].replace(/\\{(\\w+)\\}/g,(m,k)=>v&&k in v?v[k]:m),tc=x=>x;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){for(let k=a.length-1;k>0;k--){const j=rnd(0,k);[a[k],a[j]]=[a[j],a[k]]}return a}
const esc=x=>String(x),frames=()=>'',numberLine=()=>'',shapeSVG=()=>'',EMO=['x'];const $=()=>null;
const statOf=()=>({t:0,last:''}),rate=()=>0,missDue=()=>[],NMISS='';let LV=0;const level=()=>LV,nLevel=()=>LV;
${cut('const hitsToWin=', 'function arenaStart')}
${cut('const MSTEPS=', '// A clock face')}
const clockSVG=()=>'';
${cut('const MICON=', 'const dailyKey')}
${cut('const NLADDER=', 'const nKey=')}
${cut('const nRange=', 'const nLevel=')}
${cut('// The numbers of a session', 'function dicteeRound')}
const C={maths:{exercises:Object.keys(GEN).map(t=>({id:t,type:t,title:t}))}};
this.run=()=>{const bad=[];let tests=0;
 const top=Math.max(...Object.values(MSTEPS).map(st=>st[st.length-1][0]))+2;
 for(LV=0;LV<=top;LV++)for(let r=0;r<40;r++){const qs=buildTest(LV);tests++;const keys=qs.map(qKey);if(new Set(keys).size!==keys.length)bad.push('maths level '+LV+': '+keys.filter((k,i)=>keys.indexOf(k)!==i).join(', '));if(qs.length<TEST_N)bad.push('maths level '+LV+': only '+qs.length+' questions')}
 for(const lg of ['fr-FR','zh-CN'])for(LV=0;LV<nLad(lg).length;LV++)for(let r=0;r<40;r++){const ns=dicteeNumbers(lg,null,TEST_N);tests++;if(new Set(ns).size!==ns.length)bad.push('dictation '+lg+' level '+LV+': a number twice')}
 return {bad,tests}};`;
const ctx = {}; vm.createContext(ctx); vm.runInContext(code.replace('const C=', 'var C='), ctx);
const { bad, tests } = ctx.run();
if (bad.length) { console.error('Repeated questions:\n  ' + [...new Set(bad)].slice(0, 20).join('\n  ')); process.exit(1); }
console.log(`No repeated question: ${tests} maths Tests and dictation lists built, every level.`);
