// « Un bug ? » (backlog BIZ-60, Glums, 2 janvier 2027) : bugs.js (version des familles) et serveur-bugs/ (Supabase).
//  A. le serveur : schema.sql sur un vrai Postgres, index.ts tel quel avec un faux Deno. Une famille inconnue, un autre site,
//     un envoi trop gros ou mal formé sont refusés ; un envoi répété compte une fois ; 20 par jour et par famille ; rien ne
//     se lit ni ne se dépose sans la fonction ; le ménage efface les vieilles photos ;
//  B. l'app, dans Chromium, reliée à ce serveur : la photo ressemble à l'écran ; « Continuer à jouer » n'envoie rien ; il faut
//     la porte parentale ; sans réseau le bug attend puis part ; la photo retirée ne part pas ; le premier envoi dit ce qui part
//     et attend l'accord du parent, les suivants non (familles seulement) ; le surnom n'est pas dans les
//     actions ; « tout effacer » efface aussi les photos ; sans adresse, et dans index.html, il n'y a pas de bouton.
//   node tools/check-bugs.mjs        (CHROME=/usr/bin/google-chrome hors de la CI ; PGBIN comme tools/test-comptes.mjs)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdtempSync, rmSync, chmodSync, chownSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(new URL('..', import.meta.url).pathname), bad = [], ok = (v, m) => { if (!v) bad.push(m); };
const dir = mkdtempSync(join(tmpdir(), 'mm-bugs-')); chmodSync(dir, 0o755);
const attends = async (f, ms = 15000) => { const fin = Date.now() + ms; for (;;) { const v = await f(); if (v || Date.now() > fin) return v; await new Promise(r => setTimeout(r, 120)); } };

/* ---------- un vrai Postgres, jetable ---------- */
const PG = process.env.PGBIN || (existsSync('/usr/lib/postgresql') ? join('/usr/lib/postgresql', readdirSync('/usr/lib/postgresql').sort((a, b) => b - a)[0], 'bin') : '');
if (!PG || !existsSync(join(PG, 'initdb'))) { console.error('check-bugs : Postgres introuvable (PGBIN).'); process.exit(1); }
const pgdir = join(dir, 'pg'), port = 20000 + Math.floor(Math.random() * 20000), isRoot = process.getuid() === 0;
if (isRoot) { const u = spawnSync('id', ['-u', 'postgres'], { encoding: 'utf8' }).stdout.trim(); chownSync(dir, +u, +u); }
const run = (cmd, args, input) => { const a = isRoot ? ['runuser', ['-u', 'postgres', '--', join(PG, cmd), ...args]] : [join(PG, cmd), args];
  const r = spawnSync(a[0], a[1], { encoding: 'utf8', input, maxBuffer: 1e8 }); if (r.status) throw new Error(`${cmd} : ${r.stderr}`); return r.stdout; };
const sql = (q, role) => run('psql', ['-h', dir, '-p', String(port), '-U', 'postgres', '-d', 'postgres', '-qAtX', '-v', 'ON_ERROR_STOP=1', '-f', '-'], (role ? `set role ${role};\n` : '') + q).trim();
const refuse = (q, role) => { try { sql(q, role); return false; } catch (e) { return /permission denied/.test(e.message); } };
const H = code => createHash('sha256').update('mm-bug|' + code).digest('hex');
let b, srv, api;
try {
  run('initdb', ['-D', pgdir, '-A', 'trust', '-U', 'postgres', '-E', 'UTF8', '--no-sync']);
  run('pg_ctl', ['-D', pgdir, '-o', `-p ${port} -k ${dir} -c listen_addresses='' -c fsync=off`, '-l', join(dir, 'log'), '-w', 'start']);
  sql('create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to anon, authenticated, service_role; alter default privileges in schema public grant all on tables to anon, authenticated, service_role; alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;');
  const schema = readFileSync(join(root, 'serveur-bugs/schema.sql'), 'utf8'); sql(schema); sql(schema); // rejouable
  sql(`insert into public.familles (n, h) values (1, '${H('ABCD2345')}'), (2, '${H('WXYZ6789')}'), (0, '${H('CODEPRIVE')}')`);

  /* ---------- la fonction, telle qu'elle est publiée ---------- */
  let porte; const vraiFetch = globalThis.fetch;
  globalThis.Deno = { env: { get: k => ({ SUPABASE_URL: 'http://base', SUPABASE_SERVICE_ROLE_KEY: 'cle' })[k] }, serve: f => { porte = f; } };
  globalThis.fetch = async (u, o) => { if (!String(u).startsWith('http://base/')) return vraiFetch(u, o);
    return new Response(sql(`select public.deposer_signalement((convert_from(decode('${Buffer.from(o.body).toString('base64')}', 'base64'), 'UTF8')::jsonb)->'p');`, 'service_role'), { status: 200 }); };
  writeFileSync(join(dir, 'index.mjs'), readFileSync(join(root, 'serveur-bugs/index.ts'), 'utf8')); await import(pathToFileURL(join(dir, 'index.mjs')).href);
  const SITE = 'https://gluminou.github.io', uuid = () => crypto.randomUUID();
  const lot = x => ({ v: 1, genre: 'bug', cle: uuid(), famille: H('WXYZ6789'), at: Date.now(), version: '1', texte: "l'été", actions: [{ t: 'a', h: '#', s: 1 }], contexte: { page: '#' }, photo: null, ...x });
  const envoie = async (x, { site = SITE, method = 'POST' } = {}) => (await porte(new Request('http://f/signaler', { method, headers: site ? { Origin: site } : {}, body: method === 'POST' ? (typeof x === 'string' ? x : JSON.stringify(x)) : undefined }))).status;
  const combien = (w = 'true') => +sql(`select count(*) from public.signalements where ${w}`);
  ok(await envoie(lot(), { site: 'https://ailleurs.example' }) === 403 && await envoie(lot(), { site: '' }) === 403, 'A: un autre site peut déposer');
  ok(await envoie(null, { method: 'GET' }) === 405, 'A: la porte répond à une lecture');
  ok(await envoie('pas du json') === 400 && await envoie(lot({ genre: 'autre' })) === 400 && await envoie(lot({ cle: 'x' })) === 400, 'A: un envoi mal formé passe');
  ok(await envoie(lot({ famille: H('INCONNU') })) === 403, 'A: une famille inconnue peut déposer');
  ok(await envoie(lot({ photo: 'data:text/html;base64,PGI+' })) === 400, 'A: une photo qui n\'en est pas une passe');
  ok(await envoie('x'.repeat(430000)) === 413, 'A: un envoi trop gros passe');
  ok(combien() === 0, 'A: un envoi refusé est gardé');
  const x = lot({ texte: 'x\u0000\'; drop table public.signalements; --', photo: 'data:image/jpeg;base64,/9j/4AAQ' });
  ok(await envoie(x) === 204 && await envoie(x) === 204 && combien() === 1, 'A: un envoi répété compte deux fois, ou pas du tout');
  ok(sql('select texte from public.signalements').startsWith("x'; drop"), 'A: le texte reçu est changé');
  for (let i = 0; i < 19; i++) ok(await envoie(lot()) === 204, 'A: un envoi sous la limite est refusé');
  ok(await envoie(lot()) === 429 && combien() === 20, 'A: pas de limite par jour et par famille');
  for (const role of ['anon', 'authenticated']) ok(refuse('select * from public.signalements', role) && refuse('select * from public.familles', role) && refuse("select public.deposer_signalement('{}')", role) && refuse('select public.menage_signalements()', role), `A: ${role} lit ou dépose sans passer par la fonction`);
  sql(`update public.signalements set recu = now() - interval '100 days' where photo is not null; update public.signalements set recu = now() - interval '400 days' where id = (select max(id) from public.signalements); select public.menage_signalements()`);
  ok(combien() === 19 && combien('photo is not null') === 0, 'A: le ménage ne fait pas ce qui est promis');
  sql('delete from public.signalements');

  /* ---------- B. l'app reliée à ce serveur ---------- */
  let coupe = false, recus = 0;
  api = createServer(async (q, r) => { if (coupe) return q.socket.destroy(); recus++; let c = ''; for await (const m of q) c += m;
    const s = await porte(new Request('http://f/signaler', { method: q.method, headers: { Origin: q.headers.origin === site ? SITE : 'x' }, body: q.method === 'POST' ? c : undefined }));
    r.writeHead(s.status, { 'Access-Control-Allow-Origin': site }); r.end(); });
  await new Promise(k => api.listen(0, '127.0.0.1', k)); const ADR = `http://127.0.0.1:${api.address().port}`;
  const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  const page0 = readFileSync(join(root, 'familles.html'), 'utf8'), vide = /MM_BUGS=\{url:'[^']*'\}/;
  ok(vide.test(page0) && page0.includes('src="bugs.js"'), 'B: familles.html ne charge pas bugs.js'); const page1 = readFileSync(join(root, 'index.html'), 'utf8'); ok(vide.test(page1) && page1.includes('src="bugs.js"'), 'C: index.html ne charge pas bugs.js');
  const url0 = (/MM_BUGS=\{url:'(https:\/\/[^/']+)?/.exec(page0) || [])[1]; if (url0) ok(page0.includes(`connect-src 'self' data: blob: ${url0};`) && page1.includes(`connect-src 'self' data: blob: https://api.github.com ${url0};`), 'B: la règle d\'accès ne connaît pas l\'adresse des bugs');
  srv = createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (p === '/familles.html' || p === '/sans.html') { const a = p === '/familles.html' ? ADR : ''; r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(page0.replace(vide, `MM_BUGS={url:'${a}'}`).replace(/connect-src 'self' data: blob:[^;]*/, `connect-src 'self' data: blob: ${a}`).replace(/MM_FAMILLES=\{h:"\w*"\}/, 'MM_FAMILLES={h:""}')); }
    if (p === '/index.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(page1.replace(vide, `MM_BUGS={url:'${ADR}'}`).replace(/connect-src 'self' data: blob:[^;]*/, `connect-src 'self' data: blob: https://api.github.com ${ADR}`)); }
    const f = resolve(root, '.' + p); if (!f.startsWith(root) || !existsSync(f) || p === '/') { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const site = `http://127.0.0.1:${srv.address().port}`;
  b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, locale: 'fr-FR', serviceWorkers: 'block' });
  await ctx.addInitScript(() => { if (localStorage.getItem('mm.familles')) return; const S = { 'mm.familles': '{"code":"ABCD2345","h":""}', 'devoirs-content': '{"titre":"x"}', 'devoirs.ftue': '{"done":"2026-01-01"}', 'devoirs.name': '"Zébulon"', 'devoirs.lang': '"fr-FR"', 'devoirs.petbonus': '{"i":0,"g":0}', 'devoirs.tuto': '2' }; for (const k in S) localStorage.setItem(k, S[k]); });
  const p = await ctx.newPage(); p.on('pageerror', e => bad.push('B: erreur dans la page : ' + e.message));
  await p.goto(site + '/familles.html'); await p.waitForSelector('#bugb');
  const clic = s => p.locator(s).click({ timeout: 8000 }), texte = s => p.locator(s).innerText(), garde = () => p.evaluate(() => new Promise(r => { const q = indexedDB.open('mm-bugs', 1); q.onsuccess = () => { const d = q.result; if (!d.objectStoreNames.contains('b')) { d.close(); return r([]); } const g = d.transaction('b').objectStore('b').getAll(); g.onsuccess = () => { d.close(); r(g.result); }; }; q.onerror = () => r([]); }));
  // un bouton qui porte le surnom : il ne doit pas sortir
  await p.evaluate(() => { const z = document.createElement('button'); z.id = 'essai'; z.textContent = 'Bravo Zébulon'; z.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99'; document.body.append(z); });
  await clic('#essai'); await p.evaluate(() => document.getElementById('essai').remove()); await p.waitForTimeout(600);
  const vrai = await p.screenshot({ style: '#bugb{visibility:hidden!important}' });
  await clic('#bugb'); await p.waitForSelector('#bugw img.ph[src^="data:image/jpeg"]', { timeout: 15000 });
  const ecart = await p.evaluate(async ([v, W, H]) => { const lit = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 236; c.height = 164; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 236, 164); return g.getImageData(0, 0, 236, 164).data; };
    const a = await lit('data:image/png;base64,' + v), z = await lit(document.querySelector('#bugw img.ph').src); let n = 0, m = 0; for (let i = 0; i < a.length; i += 4) { const e = Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2]); if (e > 120) n++; if (Math.abs(a[i] - a[0]) > 30) m++; } return [n / (236 * 164), m / (236 * 164)]; }, [vrai.toString('base64'), 1180, 820]);
  ok(ecart[1] > .05, 'B: l\'écran photographié est vide, le contrôle ne prouve rien'); ok(ecart[0] < .04, `B: la photo ne ressemble pas à l'écran (${Math.round(ecart[0] * 100)} % des points)`);
  await clic('#bugnon'); ok(await p.locator('#bugw').count() === 0, 'B: « Continuer à jouer » ne ferme pas'); ok(await attends(async () => (await garde()).length === 1), 'B: la photo de l\'enfant n\'est pas gardée'); ok(recus === 0, 'B: quelque chose est parti sans un parent');
  // un parent
  const ouvre = async () => { await clic('#bugb'); await clic('#bugoui'); if (await p.locator('#pgate').count()) { await p.fill('#pgate input', '1980'); await clic('#pgate [type=submit]'); } await p.waitForSelector('#bugt'); };
  await clic('#bugb'); await clic('#bugoui'); ok(await p.locator('#pgate').count() === 1 && await p.locator('#bugw').count() === 0, 'B: pas de porte parentale'); await p.fill('#pgate input', '1980'); await clic('#pgate [type=submit]'); await p.waitForSelector('#bugt');
  ok(await p.locator('#bugw .gs button').count() === 2, 'B: le parent ne voit pas la photo gardée par l\'enfant');
  await clic('#bugoui'); ok(/quelques mots/.test(await texte('#bugw .er')) && recus === 0, 'B: un bug sans un mot part');
  await p.fill('#bugt', 'Le bouton <b>vert</b> ne répond pas'); coupe = true; await clic('#bugoui');
  // avant le premier envoi : la fenêtre qui dit ce qui part (BIZ-63) ; « Retour » garde le texte, rien ne part avant « Envoyer »
  ok(/sur le point d'envoyer/.test(await texte('#bugw .acc h2')) && /90 jours/.test(await texte('#bugw .ac')), 'B: le premier envoi ne dit pas ce qui part'); await p.waitForTimeout(300); ok(recus === 0 && (await garde()).every(x => x.etat === 'garde'), 'B: un bug part avant l\'accord du parent');
  await clic('#bugnon'); ok(await p.inputValue('#bugt') === 'Le bouton <b>vert</b> ne répond pas', 'B: « Retour » perd le texte du parent'); await clic('#bugoui'); await clic('#bugw .acc #bugoui'); await p.waitForFunction(() => /réseau/.test(document.querySelector('#bugw p').textContent)); ok(combien() === 0, 'B: reçu sans réseau ?');
  await clic('#bugoui'); coupe = false; await p.evaluate(() => dispatchEvent(new Event('online'))); ok(await attends(() => combien() === 1), 'B: le bug gardé sans réseau ne part pas au retour du réseau');
  const l = JSON.parse(sql('select row_to_json(s) from public.signalements s'));
  ok(l.famille === 1 && l.texte === 'Le bouton <b>vert</b> ne répond pas' && /^data:image\/jpeg/.test(l.photo) && l.version, 'B: le bug reçu est incomplet'); ok(l.actions.some(a => a.t === "Touche « Bravo l'enfant »"), 'B: l\'action manque : ' + JSON.stringify(l.actions)); ok(!JSON.stringify(l.actions).includes('Zébulon') && !JSON.stringify(l.contexte).includes('Zébulon'), 'B: le surnom part dans les actions'); ok(l.contexte.ecran === '1180x820', 'B: le contexte manque');
  ok(await attends(async () => (await garde()).length === 1), 'B: le bug parti reste sur l\'appareil, ou la photo gardée a disparu');
  // la photo retirée, puis tout effacer
  await ouvre(); await p.locator('#bugph').uncheck(); await p.fill('#bugt', 'sans photo'); await clic('#bugoui'); await p.waitForFunction(() => /envoyé/.test(document.querySelector('#bugw p').textContent)); ok(combien("texte = 'sans photo' and photo is null") === 1, 'B: la photo retirée part'); await clic('#bugoui');
  await p.evaluate(() => mmBugsEffacer()); ok((await garde()).length === 0 && await p.evaluate(() => !localStorage.getItem('mm.bugs.accord')), 'B: « tout effacer » laisse des photos, ou l\'accord');
  await p.setViewportSize({ width: 360, height: 640 }); await ouvre(); const r = await p.evaluate(() => { const k = document.querySelector('#bugw .k').getBoundingClientRect(); return [k.left, k.right, document.querySelector('#bugw').scrollWidth]; }); ok(r[0] >= 0 && r[1] <= 360 && r[2] <= 360, 'B: la page du parent déborde sur un petit téléphone'); await clic('#bugnon');
  await p.goto(site + '/sans.html'); await p.waitForTimeout(600); ok(await p.locator('#bugb').count() === 0, 'B: un bouton sans serveur');

  /* ---------- C. l'app de tous les jours (BIZ-61) : reconnue par un code de son contenu privé, progression intacte ---------- */
  const tous = async bugs => { const k = await b.newContext({ viewport: { width: 1180, height: 820 }, locale: 'fr-FR', serviceWorkers: 'block' }); await k.route('https://api.github.com/**', r => r.abort());
    await k.addInitScript(bugs => { if (localStorage.getItem('gsync.key')) return; const S = { 'gsync.key': 'essai', 'gsync.state.devoirs': JSON.stringify({ last: Date.now() }), 'devoirs-content': JSON.stringify({ titre: 'x', child: 'Zénobie', ...(bugs ? { bugs } : {}) }), 'devoirs.ftue': '{"done":"2026-01-01"}', 'devoirs.lang': '"fr-FR"', 'devoirs.petbonus': '{"i":0,"g":0}', 'devoirs.tuto': '2' }; for (const c in S) localStorage.setItem(c, S[c]); }, bugs);
    const q = await k.newPage(); q.setDefaultTimeout(9000); q.on('pageerror', e => bad.push('C: erreur dans la page : ' + e.message)); await q.goto(site + '/index.html'); await q.waitForFunction(() => window.MM_BOOTED); await q.waitForTimeout(600); return q; };
  const [q, sans] = await Promise.all([tous('CODEPRIVE'), tous('')]);
  ok(await sans.locator('#bugb').count() === 0, 'C: un bouton alors que le contenu n\'a pas de code (espace de test)');
  await q.evaluate(() => { const z = document.createElement('button'); z.textContent = 'Bravo Zénobie'; z.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99'; document.body.append(z); z.click(); z.remove(); });
  const progres = () => q.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => k.startsWith('devoirs.')).sort().map(k => [k, localStorage.getItem(k)]))), avant = await progres();
  await q.click('#bugb'); await q.click('#bugoui'); await q.fill('#pgate input', '1980'); await q.click('#pgate [type=submit]'); await q.fill('#bugt', 'chez nous'); await q.click('#bugoui'); await q.waitForFunction(() => /envoyé/.test(document.querySelector('#bugw p').textContent));
  const m = JSON.parse(sql("select row_to_json(s) from public.signalements s where texte = 'chez nous'") || '{}'); ok(m.famille === 0 && /^data:image\/jpeg/.test(m.photo), 'C: le bug de l\'app de tous les jours est mal reçu'); ok(m.actions && m.actions.some(a => a.t === "Touche « Bravo l'enfant »") && !JSON.stringify([m.actions, m.contexte]).includes('Zénobie'), 'C: le prénom part dans les actions');
  const apres = await progres(); ok(avant === apres, `C: signaler un bug change la progression : ${JSON.parse(apres).filter(x => !avant.includes(JSON.stringify(x))).join(' | ').slice(0, 300)}`);

  /* ---------- D. la photo arrive toujours (iPad de Glums, 2 janvier 2027 : « La photo n'a pas pu être prise ») ---------- */
  const voit = async nom => { if (await q.locator('#bugw').count()) await q.click('#bugoui'); const vrai = await q.screenshot({ style: '#bugb{visibility:hidden!important}' }); await q.click('#bugb'); await q.waitForSelector('#bugw img.ph[src^="data:image/jpeg"]', { timeout: 14000 }).catch(() => bad.push(`D: ${nom} : pas de photo`));
    const e = await q.evaluate(async v => { const im = document.querySelector('#bugw img.ph'); if (!im) return 1; const lit = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 118; c.height = 82; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 118, 82); return g.getImageData(0, 0, 118, 82).data; }; const a = await lit('data:image/png;base64,' + v), z = await lit(im.src); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - z[i]) + Math.abs(a[i + 1] - z[i + 1]) + Math.abs(a[i + 2] - z[i + 2]) > 120) n++; return n / (118 * 82); }, vrai.toString('base64'));
    await q.click('#bugoui'); if (await q.locator('#pgate').count()) { await q.fill('#pgate input', '1980'); await q.click('#pgate [type=submit]'); } await q.fill('#bugt', nom); await q.click('#bugoui'); await q.waitForFunction(() => /envoyé/.test(document.querySelector('#bugw p').textContent)); await q.click('#bugoui');
    return [e, JSON.parse(sql(`select contexte from public.signalements where texte = '${nom}'`) || '{}')]; };
  await q.evaluate(() => { window.themePreview = { cat: 'lecture', i: 1 }; applyTheme(); }); await q.waitForTimeout(900);
  ok(await q.evaluate(() => document.documentElement.classList.contains('themed')), 'D: pas de thème, le contrôle ne prouve rien');
  const [e1, c1] = await voit('avec un thème'); ok(e1 < .06 && c1.photo === 'fidele', `D: avec un thème, la photo ne ressemble pas à l'écran (${Math.round(e1 * 100)} %, ${JSON.stringify(c1)})`);
  await q.route(u => /\/(art|fonts)\//.test(u.pathname), () => {}); const [, c2] = await voit('un fichier sans réponse'); ok(c2.photo === 'fidele', `D: un dessin sans réponse fait perdre la photo fidèle (${JSON.stringify(c2)})`); await q.unroute(() => true).catch(() => {});
  await q.evaluate(() => { const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', { ...d, set(v) { d.set.call(this, /foreignObject/.test(v) ? 'data:image/png;base64,x' : v); } }); });
  const [e3, c3] = await voit('photo de secours'); ok(e3 < .1 && c3.photo === 'secours' && c3.photoErreur, `D: la photo de secours manque ou ne ressemble pas à l'écran (${Math.round(e3 * 100)} %, ${JSON.stringify(c3)})`);
} catch (e) { bad.push(String(e && e.stack || e).slice(0, 900)); } finally {
  if (b) await b.close(); if (srv) srv.close(); if (api) api.close();
  try { run('pg_ctl', ['-D', pgdir, '-m', 'immediate', 'stop']); } catch {} rmSync(dir, { recursive: true, force: true });
}
if (bad.length) { console.error('« Un bug ? » :\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('« Un bug ? » : la photo ressemble à l\'écran, rien ne part sans un parent, sans réseau le bug attend ; le serveur reçoit, refuse et efface comme promis.');
process.exit(0);
