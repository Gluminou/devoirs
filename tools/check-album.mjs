// Mon album (JEU-163, Glums, 28 décembre 2026 : « les boutons en bas de page ne sont plus visibles »). Avec un thème, sur
// un écran couché, Plus grand, Plus petit, Tourner et Enlever passaient sous le sol du thème.
// Sur chaque format, avec et sans thème, en trois langues : les quatre boutons se voient en entier, ne se recouvrent pas et
// ne cachent ni la page ni la liste ; les onglets Stickers, Monstres et Décor montrent chacun leur liste ; un enfant qui
// commence a un album sans onglet vide ; coller, tourner, enlever, changer de décor et supprimer une page marchent.
//   node tools/check-album.mjs        (CHROME=/chemin/de/chrome si besoin)
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const url = pathToFileURL(resolve(root, 'index.html')).href;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const SIZES = [['iPad couché', 1180, 820], ['iPad couché, Safari', 1180, 746], ['petit iPad couché', 1024, 768], ['iPad mini couché', 1133, 744],
  ['iPad debout', 820, 1180], ['iPad debout, Safari', 820, 1106], ['petit iPad debout', 768, 1024], ['téléphone', 390, 844], ['petit téléphone', 375, 667],
  ['ordinateur', 1440, 900], ['petit ordinateur', 1366, 650], ['grand ordinateur', 1920, 1080]];
const open = async (w, h, lang, wins) => {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.addInitScript(([lang, wins]) => { if (localStorage.getItem('devoirs-content')) return; const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    set('devoirs-content', { sections: ['maths'], maths: { count: 10, exercises: [{ id: 'formes', type: 'formes', max: 10, title: 'Les formes' }] }, science: { questions: [] }, geo: {} });
    set('devoirs.reset', '2026-12-18-zero'); set('devoirs.ftue', { done: '2026-01-01' }); set('devoirs.petbonus', 1); set('devoirs.name', 'Léo');
    set('devoirs.lang', lang);
    if (wins) set('devoirs.lvl.maths', wins); }, [lang, wins]);
  await p.goto(url); await p.waitForTimeout(900);
  await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked');
    const st = document.createElement('style'); st.textContent = '#ftip,#eggpick,.reveal{display:none!important}'; document.head.appendChild(st); });
  return p;
};
const album = async (p, hash = '#album') => { await p.evaluate(h => { if (location.hash === h) route(); else location.hash = h; }, hash); await p.waitForTimeout(350); };
// what a child sees: every button whole, above the ground, nothing on top of anything else
const look = p => p.evaluate(() => {
  const out = [], g = document.querySelector('#tframe .ground'), gr = g && g.getBoundingClientRect(), limit = gr && gr.height ? gr.top : innerHeight;
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const over = (a, c) => a.l < c.r - 1 && c.l < a.r - 1 && a.t < c.b - 1 && c.t < a.b - 1;
  const bs = [...document.querySelectorAll('.albtools .btn')], page = R(document.getElementById('albpage')), list = R(document.querySelector('.alblist'));
  if (bs.length !== 4) out.push(`${bs.length} boutons au lieu de 4`);
  bs.forEach((x, i) => { const r = R(x), n = x.textContent.trim(), s = R(x.querySelector('span'));
    if (r.b > limit) out.push(`« ${n} » est caché en bas (${Math.round(r.b)} px, le sol commence à ${Math.round(limit)})`);
    if (r.w < 64 || r.h < 44) out.push(`« ${n} » est trop petit (${Math.round(r.w)} x ${Math.round(r.h)})`);
    if (s.l < r.l - 1 || s.r > r.r + 1) out.push(`« ${n} » déborde de son bouton`);
    if (over(r, page)) out.push(`« ${n} » recouvre la page`);
    if (over(r, list)) out.push(`« ${n} » recouvre la liste`);
    bs.slice(i + 1).forEach(y => { if (over(r, R(y))) out.push(`« ${n} » recouvre « ${y.textContent.trim()} »`); }); });
  document.querySelectorAll('.albkind').forEach(x => { const r = R(x), t = R(x.querySelector('b')); if (t.l < r.l - 1 || t.r > r.r + 1) out.push(`l'onglet « ${x.textContent.trim()} » déborde`); if (r.b > limit) out.push(`l'onglet « ${x.textContent.trim()} » est caché`); });
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('la page déborde à droite');
  if (page.w < 300) out.push(`la page de l'album est trop petite (${Math.round(page.w)} px)`);
  return out; });

await Promise.all(['fr', 'en', 'zh'].map(async lang => {
  const p = await open(1180, 820, lang, 20); let where = lang;
  p.on('pageerror', e => bad.push(`${where} : erreur ${e.message}`));
  if (await p.evaluate(() => document.documentElement.lang.slice(0, 2)) !== lang) bad.push(`${lang} : l'app n'est pas dans cette langue`);
  for (const theme of [false, true]) {
    const on = await p.evaluate(t => { store.set('devoirs.theme', t ? { cat: 'maths', i: gearState('maths').themes[0] } : false); applyTheme(); return document.documentElement.classList.contains('themed'); }, theme);
    if (on !== theme) bad.push(`${lang} : le thème ne s'applique pas`);
    for (const [name, w, h] of SIZES) {
      where = `${lang}, ${name}, ${theme ? 'avec' : 'sans'} thème`;
      await p.setViewportSize({ width: w, height: h });
      await p.evaluate(() => { scrollTo(0, 0); store.set('devoirs.album', { v: 2, pages: Array.from({ length: 7 }, () => ({ bg: '', s: [{ k: 'm:maths:1', x: 50, y: 50, s: 20, r: 0 }] })) }); });
      await album(p); (await look(p)).forEach(x => bad.push(`${where} : ${x}`));
    }
  }
  await p.close();
}));

const end = async () => { await b.close(); console.error(bad.join('\n')); process.exit(1); };
if (bad.length) await end();

// everything still works, with a finger on real buttons
{
  const p = await open(1180, 820, 'fr', 20); p.on('pageerror', e => bad.push(`gestes : erreur ${e.message}`)); p.setDefaultTimeout(5000);
  const say = (ok, t) => { if (!ok) bad.push('gestes : ' + t); }, A = () => p.evaluate(() => albumGet());
  await p.evaluate(() => { store.set('devoirs.theme', { cat: 'maths', i: gearState('maths').themes[0] }); applyTheme(); store.set('devoirs.album', { v: 2, pages: [{ bg: '', s: [] }, { bg: '', s: [] }] }); });
  await album(p); await p.waitForTimeout(700);
  const shown = () => p.evaluate(() => [...document.querySelectorAll('[data-box]')].filter(x => x.offsetParent).map(x => x.dataset.box).join());
  say(await shown() === 's', 'les stickers ne sont pas montrés en premier');
  await p.click('[data-box="s"] .tst'); say((await A()).pages[0].s.length === 1, 'un sticker touché ne se colle pas');
  await p.click('[data-t="turn"]'); say((await A()).pages[0].s[0].r === 30, '« Tourner » ne tourne pas');
  const s0 = (await A()).pages[0].s[0].s; await p.click('[data-t="big"]'); say((await A()).pages[0].s[0].s > s0, '« Plus grand » ne grandit pas');
  await p.click('[data-t="small"]'); await p.click('[data-t="small"]'); say((await A()).pages[0].s[0].s < s0, '« Plus petit » ne réduit pas');
  await p.click('[data-t="del"]'); say((await A()).pages[0].s.length === 0, "« Enlever » n'enlève pas");
  await p.click('[data-kind="m"]'); say(await shown() === 'm', "l'onglet Monstres ne montre pas les monstres");
  await p.click('[data-box="m"] .tst'); say((await A()).pages[0].s[0]?.k.startsWith('m:'), 'un monstre touché ne se colle pas');
  await p.click('[data-kind="d"]'); say(await shown() === 'd', "l'onglet Décor ne montre pas les décors");
  const bg = await p.evaluate(() => { const l = document.querySelectorAll('[data-bg]'); return l[l.length - 1].dataset.bg; });
  await p.click(`[data-bg="${bg}"]`); say((await A()).pages[0].bg === bg, 'le décor touché ne se pose pas');
  await p.click('[data-p="2"]'); await p.waitForTimeout(700); say(await shown() === 'd', "changer de page change d'onglet");
  await p.click('#delpage'); await p.waitForTimeout(400); say((await A()).pages.length === 1, '« Supprimer la page » ne supprime pas');
  await p.close();
}
// a child who starts: no monster beaten, so no empty Monstres tab
{
  const p = await open(1180, 820, 'fr', 0); p.on('pageerror', e => bad.push(`débutant : erreur ${e.message}`));
  await album(p); const k = await p.evaluate(() => [...document.querySelectorAll('[data-kind]')].map(x => x.dataset.kind).join());
  if (k !== 's,d') bad.push(`débutant : onglets « ${k} » au lieu de « s,d »`);
  (await look(p)).forEach(x => bad.push(`débutant : ${x}`)); await p.close();
}
if (bad.length) await end();
await b.close();
console.log(`Mon album : les 4 boutons se voient sur ${SIZES.length} écrans, avec et sans thème, en 3 langues, et tout s'y fait.`);
