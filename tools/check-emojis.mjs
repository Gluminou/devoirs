// Aucun emoji à l'écran (Glums, 23 décembre 2026, ART-19 : « La DA n'est pas suivie sur cet ecran »).
// icoify (src/js/06-icones-et-themes.js) remplace chaque emoji par un dessin. Ce contrôle échoue :
//  1. si un emoji écrit dans le code (ou dans le contenu, avec --contenu) n'a pas de dessin et n'est pas dans la liste
//     d'attente tools/emojis-sans-dessin.json ;
//  2. si un emoji de cette liste a maintenant un dessin (à retirer de la liste) ;
//  3. si un écran ouvert (accueil, pages de l'enfant, fins de jeu, maths, Lecture, Espace parents) montre encore un emoji
//     hors de cette liste : un endroit que le remplacement ne voit pas (liste déroulante, texte ajouté par la feuille de style...).
//   node tools/check-emojis.mjs [--contenu ../devoirs-data/content.json]     CHROME=<chemin> pour un Chrome installé
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [];
const i = process.argv.indexOf('--contenu'), contenu = i > 0 ? readFileSync(process.argv[i + 1], 'utf8') : '';
const attente = JSON.parse(readFileSync(join(root, 'tools/emojis-sans-dessin.json'), 'utf8')).emojis;
const EMO = /\p{RI}\p{RI}|\p{Extended_Pictographic}(\uFE0F|\p{EMod})?(\u200D\p{Extended_Pictographic}\uFE0F?)*/gu, cle = e => e.replace(/\uFE0F/g, '');
const SIGNE = /^[©®™★☆✓✔✕✖♪♫❄✏]$/u; // des signes de texte, dessinés par la police ou par les monstres

// 1. les emojis écrits : tout le code affiché, sans les commentaires ni les dessins de secours (stickers.js, decors.js, monsters.js)
const sources = [...readdirSync(join(root, 'src/js')).map(f => 'src/js/' + f), 'lecture.js', 'geoq.js', 'i18n.js', 'comptes.js'].filter(f => f.endsWith('.js'));
const ecrits = new Map(), lire = (nom, t) => { for (const m of t.matchAll(EMO)) { const k = cle(m[0]); if (!SIGNE.test(k) && !ecrits.has(k)) ecrits.set(k, { e: m[0], nom }); } };
for (const f of sources) lire(f, readFileSync(join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}])\/\/.*$/gm, '$1'));
// (le 2e élément d'une réponse du contenu est un emoji que l'app n'affiche pas)
if (contenu) lire('contenu', JSON.stringify(JSON.parse(contenu), (k, v) => k === 'ch' && Array.isArray(v) ? v.map(x => Array.isArray(x) ? x[0] : x) : v));

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => { const f = join(root, normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'Content-Type': types[(/\.\w+$/.exec(f) || [''])[0]] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
let pw; try { pw = await import('playwright'); } catch { pw = await import('playwright-core'); }
const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const Q = n => Array.from({ length: n }, (_, i) => ({ id: 'x' + i, th: 't', lvl: i, q: 'Question ' + i, pic: '🐶', ch: [['a', '🐱'], ['b', '']], a: 0, why: 'Parce que.' }));
const sub = { themes: [{ id: 't', title: 'Thème', icon: '🔤' }], questions: Q(34) };
const faux = JSON.stringify({ maths: { exercises: ['addition', 'count', 'masse', 'rendu', 'donnees', 'reperage', 'mental'].map(type => ({ type, title: type })) }, science: sub, orthographe: sub, geo: { levels: [] }, flashcards: [], reading: [] });
const ctx = await b.newContext({ serviceWorkers: 'block', viewport: { width: 820, height: 1180 }, reducedMotion: 'reduce' }), p = await ctx.newPage(), err = [];
p.on('pageerror', e => err.push(e.message));
await p.route(u => u.hostname !== '127.0.0.1' || u.pathname.endsWith('.mp3'), r => r.abort());
await p.addInitScript(c => { window._miniTry = 1; if (localStorage.getItem('devoirs-content')) return; localStorage.setItem('devoirs-content', c); localStorage.setItem('devoirs.ftue', '{"done":"2026-01-01"}'); }, contenu || faux);
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await p.waitForTimeout(900);
await p.evaluate(() => { document.querySelectorAll('.as-lock').forEach(x => x.remove()); document.documentElement.classList.remove('as-locked'); sessionStorage.setItem('mm.pgate', String(Date.now())); window.speak = () => Promise.resolve(true); });

const dessines = new Set(await p.evaluate(l => l.filter(e => emoHTML(e, false) && emoHTML(e, true)), [...ecrits.values()].map(x => x.e)));
for (const [k, x] of ecrits) if (!dessines.has(x.e) && !attente[k]) bad.push(`${x.e} (${x.nom}) : pas de dessin. En choisir un dans EMOART (06-icones-et-themes.js), ou l'inscrire dans tools/emojis-sans-dessin.json.`);
for (const k of await p.evaluate(l => l.filter(e => emoHTML(e, false)), Object.keys(attente))) bad.push(`${k} : a maintenant un dessin, à retirer de tools/emojis-sans-dessin.json.`);
// chaque dessin choisi existe
for (const f of new Set(await p.evaluate(() => Object.values(EMOART)))) if (!existsSync(join(root, 'art', f + '.webp'))) bad.push(`art/${f}.webp : dessin absent.`);

// 3. les écrans
const vu = new Set();
const regarde = async nom => { for (const [e, ou] of await p.evaluate(s => { const EMO = new RegExp(s, 'gu'), out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
  while ((t = w.nextNode())) { const x = t.parentElement; if (!x || x.closest('script,style,template,[hidden]')) continue; for (const e of t.data.match(EMO) || []) out.push([e, x.className && x.className.baseVal === undefined ? x.className : x.tagName]); }
  document.querySelectorAll('body *').forEach(x => { for (const y of ['::before', '::after']) for (const e of getComputedStyle(x, y).content.match(EMO) || []) out.push([e, x.className + y]); });
  document.querySelectorAll('[placeholder]').forEach(x => { for (const e of x.placeholder.match(EMO) || []) out.push([e, 'placeholder']); }); return out; }, EMO.source)) {
  const k = cle(e); if (SIGNE.test(k) || attente[k] || vu.has(k + ou)) continue; vu.add(k + ou); bad.push(`${e} : visible sur « ${nom} » (${ou}).`); } };
let n = 0;
const va = async h => { await p.evaluate(h => { document.querySelectorAll('#reveal,#wakervl,#ftip').forEach(x => x.remove()); if (location.hash === h) route(); else location.hash = h; }, h); await p.waitForTimeout(120); await regarde(h); n++; };
const fait = async (nom, code) => { try { await p.evaluate(code); } catch (e) { bad.push(nom + ' : ' + e.message.split('\n')[0]); } await p.waitForTimeout(80); await regarde(nom); n++; };
for (const h of ['#', '#perso', '#garderobe', '#familiers', '#themes', '#bestiaire', '#album', '#diplomes', '#minijeux', '#effets', '#maths', '#maths/exercice', '#maths/test', '#science', '#science/exercice', '#orthographe', '#orthographe/exercice', '#lecture', '#lecture/exercice', '#geo', '#geo/exercice',
  '#espace', '#espace/matieres', '#espace/reglages', '#suivi/maths', '#suivi/lecture', '#suivi/geo', '#suivi/orthographe', '#matieres', '#langue', '#sauvegardes', '#enfants', '#admin', '#voix', '#parents', '#journal', '#envoyer']) await va(h);
await fait('Espace parents, monstre endormi, combat à finir et premier lancement rejoué', "store.set(cdKey('maths',''),{L:0,ex:[{id:'addition',ok:0}]});runSave({v:1,cat:'geo',lang:'',L:0,d:today(),t:Date.now(),qs:Array(8).fill({}),i:2,res:'11',ok:2,secs:9,p:0,hp:5,max:25,hits:5});store.set('devoirs.famille',[{id:'abcd',at:'2026-12-20'}]);sessionStorage.setItem('mm.profil','-');espaceScreen('')"); await fait('réglages des parents', "espaceScreen('reglages')");
await fait('porte des parents', "sessionStorage.removeItem('mm.pgate');pgateAsk(()=>{},()=>{})"); await fait('minuteur', "document.querySelector('.pgcard').parentElement.remove();sessionStorage.setItem('mm.pgate',String(Date.now()));window._up=seanceUp;seanceUp=()=>true;seanceScreen()"); await fait('minuteur, date du parent', "$('tfopen').click()"); await fait('minuteur, encore combien', "seanceMore($('tempsfini'))"); await p.evaluate('seanceUp=window._up;seanceClose()'); // temps « écoulé » pendant ces trois écrans : sinon la ronde du minuteur les referme au milieu du contrôle
for (const g of await p.evaluate(() => Object.values(MINI).map(m => m.id))) for (const [f, a] of [['perdu', '1,()=>{},"x",false'], ['gagné', '9,()=>{},"x",true'], ['record', '999,()=>{},"x",true']]) await fait(`fin du mini-jeu ${g}, ${f}`, `miniPick={};miniEnd('${g}',${a})`);
await fait('fin d’exercice', "endCard(9,10,'maths','x',()=>{},'#maths')"); await fait('avant un grand boss', "testIntro('maths','',(dipRanges('maths','')[0]||[0,0,9])[2],()=>{})");
await fait('réveil', "wakeReveal('maths','',2)"); await fait('nouvel objet', "document.querySelectorAll('#wakervl,#reveal').forEach(x=>x.remove());gearReveal('maths',1)"); await fait('fin de classe', "document.querySelectorAll('#reveal').forEach(x=>x.remove());classEnd('maths','')");
for (const t of await p.evaluate(() => Object.keys(MSTEPS))) await fait('maths, ' + t, `{const st=MSTEPS['${t}'];for(const s of [st[0],st[st.length-1]]){const q=make({t:'${t}',m:s[1],lo:0,s:7});if(q)runMaths({id:'x',title:'x'},[q],true)}}`);
if (err.length) bad.push('erreurs : ' + [...new Set(err)].join(' ; '));
await b.close(); srv.close();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`Emojis : ${ecrits.size} écrits, ${dessines.size} dessinés, ${Object.keys(attente).length} en attente d'un dessin ; ${n} écrans sans autre emoji.`);
