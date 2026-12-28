// Battle effects (JEU-150 to JEU-153, SON-33, ART-35, 26 December 2026), in the real app:
//   - the times written in FX2 (48-scenes-effets.js) are those of the scenes: the next question and the end of the fight
//     wait for the blow thanks to them (hitWait), and a last blow leaves time to see the monster fall;
//   - a last blow really makes the monster fall, and a tap in between does not go on before the blow;
//   - every sound an effect asks for exists in art/sfx/fx2, and nothing else is stored there;
//   - every effect of the CP has a scene and an icon with a face;
//   - an effect that is won is hers only after « Je le choisis ! »; « Plus tard » changes nothing; one touch opens, one answers
//     and the screen closes by itself; no character in the scene, no target before the ball is open (JEU-165);
//   - in « Mes effets » a tap tries, only the button chooses.
//   node tools/check-effets.mjs        (CHROME=/path/to/chrome if needed)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const CP = ['maths:0', 'maths:1', 'maths:2', 'lecture:0', 'lecture:1', 'lecture:2', 'orthographe:1', 'orthographe:3', 'orthographe:5', 'geo:0', 'geo:1', 'geo:2', 'science:0', 'science:1', 'science:2'];
const SEED = {
  'devoirs-content': JSON.stringify({ sections: ['lecture', 'maths', 'geo', 'science'], geo: {}, science: { questions: [] },
    maths: { count: 10, exercises: [{ id: 'formes', type: 'formes', max: 20, title: 'Les formes' }] } }),
  'devoirs.name': '"Léa"', 'devoirs.avatar': '{"hair":"queue"}', 'devoirs.tests': '[]', 'devoirs.ladder': '16', 'devoirs.reset': '"2026-12-18-zero"',
  'devoirs.ftue': JSON.stringify({ done: '2026-12-20', was: 'profil existant' }),
  ...Object.fromEntries(['maths', 'geo', 'science'].flatMap(c => [['devoirs.lvl.' + c, '45'], ['devoirs.seen.' + c, '99']])),
};
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function page() {
  const p = await b.newPage({ viewport: { width: 820, height: 1180 } });
  p.on('pageerror', e => bad.push(`erreur JavaScript : ${e.message}`));
  await p.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); window.speechSynthesis && (speechSynthesis.speak = () => {}); }, SEED);
  await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
  await p.evaluate(() => { document.querySelectorAll('.as-lock,#ftue,#reveal').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); document.body.classList.remove('in-ftue'); window.pendingReveals = () => {}; });
  return p;
}
const ok = (v, what) => { if (!v) bad.push(what); };
const chosen = p => p.evaluate(() => String(store.get('devoirs.fx', '') || ''));
const ready = p => p.waitForFunction(() => document.querySelector('#reveal .rbtns.on'), null, { timeout: 15000 });

async function times() {
  const p = await page();
  const r = await p.evaluate(CP => {
    const out = []; arenaStart('maths', 5, ''); const m = $('mon'), me = document.querySelector('.arena .me'), pic = m.querySelector('svg,img');
    for (const k of new Set([...CP, ...FX2.cles])) {
      const [c, j] = k.split(':'), f = fxOf(c, +j); if (!f || !FX2.has(f)) { out.push(`${k} : pas de scène`); continue; }
      if (!FX2.dessine(f)) out.push(`${k} : pas d'icône`);
      let reste = 0;
      for (const big of [false, true]) {
        let hit = 0; FX2.joue(f, $('arena'), fxMid(me, .45), fxMid(pic, .5), { me, mon: m, pic, big, ev: (n, ms) => { if (n === 'hit') hit = ms; } });
        const an = [m, m.firstElementChild].filter(Boolean).flatMap(e => e.getAnimations()).filter(a => !(a instanceof CSSAnimation));
        reste = Math.max(reste, ...an.map(a => a.effect.getComputedTiming().endTime - hit)); an.concat(me.getAnimations()).forEach(a => a.cancel()); document.querySelectorAll('.fx2layer').forEach(e => e.remove());
        if (Math.abs(FX2.coup(f, big) - hit) > 15) out.push(`${k} : le coup${big ? ' final' : ''} arrive à ${Math.round(hit)} ms, la table dit ${FX2.coup(f, big)}`);
        window.fxCur = () => f; battle.hp = big ? 0 : 5;
        for (const base of [1100, 1300, 2300]) { const w = base + hitWait(base), need = FX_AFTER_BIP + hit + (big ? 900 : 200); if (w < need) out.push(`${k} : la suite vient ${Math.round(need - w)} ms trop tôt${big ? ' (dernier coup)' : ''}`); }
      }
      if (Math.abs(FX2.reste(f) - reste) > 15) out.push(`${k} : le monstre réagit ${Math.round(reste)} ms, la table dit ${FX2.reste(f)}`);
    }
    return { out, noms: [...new Set(FX2.cles.flatMap(k => { const [c, j] = k.split(':'); return FX2.noms(fxOf(c, +j)); }))] };
  }, CP);
  bad.push(...r.out);
  const files = readdirSync(resolve(root, 'art/sfx/fx2')).map(f => f.replace(/\.mp3$/, '')), names = new Set([...r.noms, 'gros-pop', 'sortilege', 'bois-toc', 'tampon']); // the last ones: the ball (49-effet-gagne.js)
  for (const n of names) ok(files.includes(n), `son absent : art/sfx/fx2/${n}.mp3`);
  for (const n of files) ok(names.has(n), `son inutile : art/sfx/fx2/${n}.mp3`);
  await p.close();
}
async function lastBlow() {
  const p = await page();
  const r = await p.evaluate(async () => {
    window.fxCur = () => fxOf('science', 0); arenaStart('maths', 5, ''); const m = $('mon'), out = []; battle.hp = battle.dmg; const end = 1300 + (battleHit(), hitWait(1300)), t = performance.now();
    await new Promise(f => setTimeout(f, 900)); if (tapLate(t)) out.push('un toucher passe à la suite avant le coup');
    await new Promise(f => setTimeout(f, end - 900 - 150)); if (!battle.dead || !m.classList.contains('ko') || getComputedStyle(m.querySelector('svg')).animationName !== 'mo-ko') out.push('dernier coup : le monstre ne tombe pas avant la fin du combat');
    return out;
  });
  bad.push(...r); await p.close();
}
async function won(keep) {
  const p = await page();
  await p.evaluate(() => gearReveal('science', 12, { kind: 'fx', j: 0, rare: 2, title: 'x', name: 'les bulles', say: 'x' }));
  ok(!await p.$('#reveal .mascot'), 'effet gagné : le personnage est dans la scène');
  ok(!await p.isVisible('.fxgw'), "effet gagné : la cible se voit avant l'ouverture");
  const t = Date.now(); await p.click('.fxgb'); await ready(p); ok(Date.now() - t < 7500, `effet gagné : ${Date.now() - t} ms avant de pouvoir répondre`);
  ok(await chosen(p) === '', "effet gagné : il est déjà choisi avant sa réponse");
  await p.click(keep ? '#rtry' : '#rok'); await p.waitForTimeout(keep ? 2400 : 700);
  ok(await chosen(p) === (keep ? 'science:0' : ''), keep ? "effet gagné : « Je le choisis ! » ne le choisit pas" : "effet gagné : « Plus tard » a changé son effet");
  ok(!await p.$('.reveal'), "effet gagné : l'écran ne se ferme pas"); await p.close();
}
async function list() {
  const p = await page(); await p.evaluate(() => { location.hash = '#effets'; }); await p.waitForSelector('[data-fx="geo:0"]');
  await p.click('[data-fx="geo:0"]'); await p.waitForTimeout(900);
  ok(await chosen(p) === '', '« Mes effets » : toucher un effet le choisit déjà'); ok(await p.$('.fxstage .fx2layer'), "« Mes effets » : l'effet touché ne se joue pas");
  await p.click('#fxkeep'); ok(await chosen(p) === 'geo:0', '« Mes effets » : le bouton ne choisit pas l\'effet'); ok(await p.$('[data-fx="geo:0"].own .fxtick'), '« Mes effets » : la coche manque'); await p.close();
}
await Promise.all([times(), lastBlow(), won(true), won(false), list()]);
await b.close();
if (bad.length) { console.error('Effets de combat :'); for (const x of [...new Set(bad)]) console.error('  - ' + x); process.exit(1); }
console.log(`Effets de combat : ${CP.length} scènes, leurs temps, leurs sons, leurs icônes, le déblocage et « Mes effets ».`);
