// Backlog JEU-46 (22 December 2026): two different monsters had the same name (« Chuchoti », first of the Dictée and
// 9th of the Lecture, with two different drawings). This fails when one name is given to monsters of two different
// subjects, in French, English or Mandarin. The dictation monsters of one language may share a name across the
// dictation languages only through the same subject, which is allowed.
//   node tools/check-noms.mjs
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const url = pathToFileURL(resolve(root, 'index.html')).href;
const bad = [], b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let names = 0;
for (const lang of ['fr', 'en', 'zh']) {
  const SEED = {
    'devoirs-content': JSON.stringify({ sections: ['dictee', 'lecture', 'maths', 'geo', 'science'], dictee: { langs: ['fr-FR', 'en-GB', 'zh-CN'] }, science: { questions: [] }, geo: {} }),
    'devoirs.lang': JSON.stringify(lang), 'devoirs.name': '"Test"', 'devoirs.tests': '[]',
    'devoirs.ftue': JSON.stringify({ done: '2026-12-20', was: 'profil existant' }),
  };
  const ctx = await b.newContext();
  await ctx.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, SEED);
  const p = await ctx.newPage();
  p.on('pageerror', e => bad.push(`${lang}: ${e}`));
  await p.goto(url);
  await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const seen = {};
    for (const cat of SUBJECTS) { // CON-73: « dictee » is no longer a subject (its presents only)
      const langs = catLangs(cat).filter(Boolean);
      for (const lg of langs.length ? langs : [undefined]) for (let L = 0; L < LADDER.length + 2; L++) {
        const n = monsterName(L, cat, lg); (seen[n] = seen[n] || new Set()).add(cat);
      }
    }
    return { n: Object.keys(seen).length, dup: Object.entries(seen).filter(([, s]) => s.size > 1).map(([n, s]) => `« ${n} » : ${[...s].join(', ')}`) };
  });
  names += r.n;
  r.dup.forEach(d => bad.push(`${lang}: ${d}`));
  await ctx.close();
}
await b.close();
if (bad.length) { console.error('Monsters with the same name in two subjects:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log(`Every monster name belongs to one subject: ${names} names in French, English and Mandarin.`);
