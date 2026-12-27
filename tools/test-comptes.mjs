// Comptes des familles de la version vendue (backlog BIZ-03, Supabase). Deux parties :
//  A. serveur-comptes/schema.sql sur un vrai Postgres, avec un faux schéma « auth » comme celui de Supabase et ses droits
//     par défaut (tout est ouvert à anon et authenticated, comme sur un projet neuf) : chaque famille ne voit et n'écrit
//     que ses lignes, anon ne voit rien, le contenu se lit connecté mais ne s'écrit pas, pas de delete sur kv, les
//     sauvegardes gardent les 30 dernières, « Supprimer mon compte » efface tout, et le ménage des comptes inactifs
//     depuis 12 mois. Postgres : $PGBIN (dossier de initdb/pg_ctl) ou /usr/lib/postgresql/<n>/bin ; sinon la partie
//     est sautée avec un message (elle tourne dans la vérification automatique).
//  B. comptes.js dans Chromium, avec la page vendue (build.mjs --vente --comptes) et un faux Supabase (Auth + PostgREST,
//     mêmes adresses et mêmes réponses) : l'écran de connexion cache l'app, code par e-mail, le contenu arrive et la
//     page se recharge, la progression part au serveur et arrive sur un 2e appareil, un retrait passe d'un appareil à
//     l'autre, une modification hors ligne part au retour, une autre famille sur le même appareil ne voit rien de la
//     première, une sauvegarde s'écrit et se relit, Se déconnecter vide l'appareil, Supprimer le compte efface tout.
//   node tools/test-comptes.mjs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync, mkdtempSync, rmSync, chmodSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, resolve, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';

const root = resolve(new URL('..', import.meta.url).pathname);
const bad = [];
const ok = (c, m) => { if (!c) bad.push(m); };

/* ---------------- A. le schéma sur un vrai Postgres ---------------- */
function pgBin() {
  if (process.env.PGBIN && existsSync(join(process.env.PGBIN, 'initdb'))) return process.env.PGBIN;
  const d = '/usr/lib/postgresql';
  if (!existsSync(d)) return '';
  const v = readdirSync(d).filter(x => existsSync(join(d, x, 'bin', 'initdb'))).sort((a, b) => b - a)[0];
  return v ? join(d, v, 'bin') : '';
}
const FAKE_AUTH = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text, created_at timestamptz not null default now(), last_sign_in_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated;
-- les droits par défaut d'un projet Supabase neuf : tout est ouvert, c'est à schema.sql de fermer
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;
async function partA() {
  const bin = pgBin();
  if (!bin) { console.log('A. Postgres introuvable ($PGBIN) : partie sautée.'); return; }
  const dir = mkdtempSync(join(tmpdir(), 'mm-pg-')), data = join(dir, 'data'), port = String(54000 + Math.floor(Math.random() * 900));
  const asRoot = process.getuid && process.getuid() === 0;
  const run = (cmd, args) => {
    const r = asRoot ? spawnSync('runuser', ['-u', 'postgres', '--', join(bin, cmd), ...args], { encoding: 'utf8' }) : spawnSync(join(bin, cmd), args, { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`${cmd}: ${r.stderr || r.stdout}`);
    return r.stdout;
  };
  if (asRoot) { chmodSync(dir, 0o777); }
  try {
    run('initdb', ['-D', data, '-A', 'trust', '-U', 'postgres']);
    run('pg_ctl', ['-D', data, '-o', `-p ${port} -k ${dir} -c listen_addresses=''`, '-l', join(dir, 'log'), '-w', 'start']);
    const sql = (q, role, sub) => {
      const pre = (role ? `set role ${role}; ` : '') + (sub ? `select set_config('request.jwt.claim.sub', '${sub}', false); ` : '');
      const r = spawnSync(join(bin, 'psql'), ['-h', dir, '-p', port, '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-qAt', '-c', pre + q], { encoding: 'utf8' });
      return { ok: r.status === 0, out: (r.stdout || '').trim().split('\n').filter(l => l !== '' && !/^[0-9a-f-]{36}$/.test(l)).join('\n'), err: r.stderr || '' };
    };
    const must = (q, role, sub) => { const r = sql(q, role, sub); if (!r.ok) bad.push(`A: refusé à tort (${role || 'postgres'}) : ${q} : ${r.err.trim()}`); return r.out; };
    const never = (q, role, sub, what) => { const r = sql(q, role, sub); if (r.ok) bad.push(`A: ${what} (${q})`); };
    must(FAKE_AUTH);
    const schema = readFileSync(join(root, 'serveur-comptes', 'schema.sql'), 'utf8');
    const r0 = spawnSync(join(bin, 'psql'), ['-h', dir, '-p', port, '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q', '-f', '-'], { input: schema, encoding: 'utf8' });
    if (r0.status !== 0) { bad.push('A: schema.sql ne passe pas : ' + r0.stderr); return; }
    // une 2e fois : le fichier se rejoue sans erreur (mise à jour d'un projet existant)
    const r1 = spawnSync(join(bin, 'psql'), ['-h', dir, '-p', port, '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-q', '-f', '-'], { input: schema, encoding: 'utf8' });
    if (r1.status !== 0) bad.push('A: schema.sql ne se rejoue pas : ' + r1.stderr);
    const A = randomUUID(), B = randomUUID(), OLD = randomUUID();
    must(`insert into auth.users (id, email) values ('${A}', 'a@x.fr'), ('${B}', 'b@x.fr');
          insert into auth.users (id, email, created_at, last_sign_in_at) values ('${OLD}', 'old@x.fr', now() - interval '14 months', now() - interval '13 months')`);
    must(`insert into public.kv (k, v, t) values ('devoirs.lvl.maths', '7', 1), ('devoirs.name', '"Lina"', 1)`, 'authenticated', A);
    must(`insert into public.kv (k, v, t) values ('devoirs.lvl.maths', '2', 1)`, 'authenticated', B);
    ok(must(`select count(*) from public.kv`, 'authenticated', A) === '2', 'A: la famille A ne voit pas exactement ses 2 lignes');
    ok(must(`select v from public.kv`, 'authenticated', B) === '2', 'A: la famille B voit autre chose que sa ligne');
    never(`insert into public.kv (owner, k, v) values ('${A}', 'devoirs.x', '1')`, 'authenticated', B, 'B écrit une ligne au nom de A');
    must(`update public.kv set v = '9' where k = 'devoirs.lvl.maths'`, 'authenticated', B);
    ok(must(`select v from public.kv where owner = '${A}' and k = 'devoirs.lvl.maths'`) === '7', 'A: la mise à jour de B a touché la ligne de A');
    never(`delete from public.kv`, 'authenticated', A, 'une famille peut faire delete sur kv');
    never(`insert into public.kv (k, v) values ('gsync.key', 'x')`, 'authenticated', A, 'une clé hors devoirs.* est acceptée');
    ok(sql(`select count(*) from public.kv`, 'anon').out !== '3', 'A: anon lit la progression');
    never(`select * from public.kv`, 'anon', null, 'anon a le droit de lire kv');
    // upsert comme PostgREST (on_conflict=owner,k, resolution=merge-duplicates), l'heure vient du serveur
    const t1 = must(`select updated_at from public.kv where k = 'devoirs.name'`, 'authenticated', A);
    must(`insert into public.kv (k, v, t) values ('devoirs.name', null, 5) on conflict (owner, k) do update set v = excluded.v, t = excluded.t`, 'authenticated', A);
    ok(must(`select coalesce(v, 'NULL') || ' ' || (updated_at > '${t1}')::text from public.kv where k = 'devoirs.name'`, 'authenticated', A) === 'NULL true', 'A: un retrait (v = null) ne passe pas par l\'upsert, ou l\'heure ne bouge pas');
    // contenu : lu connecté, jamais par anon, jamais écrit par une famille
    must(`insert into public.contenu (id, v) values ('devoirs-content', '{}')`);
    ok(must(`select v from public.contenu`, 'authenticated', A) === '{}', 'A: une famille connectée ne lit pas le contenu');
    never(`select * from public.contenu`, 'anon', null, 'anon lit le contenu');
    never(`update public.contenu set v = 'x'`, 'authenticated', A, 'une famille modifie le contenu');
    // sauvegardes : 30 au plus, chacun les siennes
    for (let i = 0; i < 33; i++) must(`insert into public.sauvegardes (nom, v) values ('2026-12-${String(1 + (i % 28)).padStart(2, '0')}-${String(100000 + i)}-auto.json', '{}')`, 'authenticated', A);
    ok(must(`select count(*) from public.sauvegardes`, 'authenticated', A) === '30', 'A: plus de 30 sauvegardes gardées');
    ok(must(`select count(*) from public.sauvegardes`, 'authenticated', B) === '0', 'A: B voit les sauvegardes de A');
    never(`insert into public.sauvegardes (nom, v) values ('n\\'importe quoi', '{}')`, 'authenticated', A, 'un nom de sauvegarde libre est accepté');
    // achats (BIZ-21) : écrits seulement par le serveur, lus par la famille, un pack ouvre jusqu'au CM2
    never(`insert into public.achats (owner, produit, source, ref) values ('${A}', 'classe:CP', 'web', 'x1')`, 'authenticated', A, 'une famille écrit un achat');
    must(`insert into public.achats (owner, produit, source, ref) values ('${A}', 'classe:CP', 'apple', 't1'), ('${B}', 'pack:CE2', 'google', 'g1')`);
    never(`insert into public.achats (owner, produit, source, ref) values ('${A}', 'classe:CP', 'apple', 't1')`, null, null, 'le même reçu est compté deux fois');
    never(`insert into public.achats (owner, produit, source, ref) values ('${A}', 'abonnement', 'web', 'z')`, null, null, 'un produit inconnu est accepté');
    ok(must(`select public.mes_classes()`, 'authenticated', A) === '{CP}', 'A: mes_classes de A n\'est pas {CP}');
    ok(must(`select public.mes_classes()`, 'authenticated', B) === '{CE2,CM1,CM2}', 'A: le pack CE2 n\'ouvre pas CE2, CM1, CM2');
    ok(must(`select count(*) from public.achats`, 'authenticated', A) === '1', 'A: A voit les achats de B');
    never(`select public.mes_classes()`, 'anon', null, 'anon appelle mes_classes');
    // conservation (choix de Glums du 27/12) : prévenir à 23 mois, archiver à 24, rien n'est effacé, tout revient à la connexion
    for (const f of ['archiver_comptes_inactifs()', 'comptes_a_prevenir()', `compte_prevenu('${A}')`, `derniere_activite('${A}')`])
      never(`select public.${f}`, 'authenticated', A, `une famille appelle ${f}`);
    never(`select * from public.kv_archive`, 'authenticated', A, 'une famille lit kv_archive');
    never(`select * from public.comptes_etat`, 'authenticated', A, 'une famille lit comptes_etat');
    const OLD2 = randomUUID();
    must(`insert into auth.users (id, email, created_at, last_sign_in_at) values ('${OLD2}', 'old2@x.fr', now() - interval '30 months', now() - interval '23 months' - interval '2 days')`);
    must(`update auth.users set created_at = now() - interval '30 months', last_sign_in_at = now() - interval '25 months' where id = '${OLD}'`);
    must(`insert into public.kv (owner, k, v, t) values ('${OLD}', 'devoirs.lvl.maths', '1', 1), ('${OLD}', 'devoirs.name', '"Noé"', 1); insert into public.sauvegardes (owner, nom, v) values ('${OLD}', '2024-01-01-100000-auto.json', '{}')`);
    must(`insert into public.achats (owner, produit, source, ref) values ('${OLD}', 'classe:CP', 'web', 'w-old')`);
    must(`alter table public.kv disable trigger kv_touch; update public.kv set updated_at = now() - interval '25 months' where owner = '${OLD}'; alter table public.kv enable trigger kv_touch`);
    ok(must(`select string_agg(email, ',' order by email) from public.comptes_a_prevenir()`) === 'old2@x.fr,old@x.fr', 'A: la liste à prévenir n\'est pas old2 et old');
    must(`select public.compte_prevenu('${OLD2}')`);
    ok(must(`select string_agg(email, ',') from public.comptes_a_prevenir()`) === 'old@x.fr', 'A: un parent prévenu reste dans la liste');
    ok(must(`select public.archiver_comptes_inactifs()`) === '1', 'A: l\'archivage ne touche pas exactement le compte de plus de 2 ans');
    ok(must(`select count(*) from auth.users`) === '4', 'A: l\'archivage a effacé un compte');
    ok(must(`select count(*) from public.kv where owner = '${OLD}'`) === '0' && must(`select count(*) from public.kv_archive where owner = '${OLD}'`) === '2', 'A: la progression n\'est pas passée dans l\'archive');
    ok(must(`select count(*) from public.sauvegardes where owner = '${OLD}'`) === '0', 'A: les sauvegardes d\'un compte archivé restent');
    ok(must(`select count(*) from public.achats where owner = '${OLD}'`) === '1', 'A: l\'archivage a touché les achats');
    ok(must(`select public.archiver_comptes_inactifs()`) === '0', 'A: un compte archivé est archivé une 2e fois');
    // un appareil resté hors ligne écrit une clé avant la réactivation : sa valeur plus récente est gardée
    must(`insert into public.kv (k, v, t) values ('devoirs.name', '"Noé 2"', 9)`, 'authenticated', OLD);
    ok(must(`select public.reactiver_mon_compte()`, 'authenticated', OLD) === 't', 'A: reactiver_mon_compte ne dit pas que le compte était archivé');
    ok(must(`select string_agg(k || '=' || v, ' ' order by k) from public.kv`, 'authenticated', OLD) === 'devoirs.lvl.maths=1 devoirs.name="Noé 2"', 'A: la réactivation ne remet pas la progression, ou écrase la clé plus récente');
    ok(must(`select count(*) from public.kv_archive where owner = '${OLD}'`) === '0' && must(`select coalesce(archive_le::text, 'actif') from public.comptes_etat where owner = '${OLD}'`) === 'actif', 'A: l\'archive reste après la réactivation');
    ok(must(`select public.reactiver_mon_compte()`, 'authenticated', A) === 'f', 'A: un compte actif se dit réactivé');
    never(`select public.reactiver_mon_compte()`, 'anon', null, 'anon appelle reactiver_mon_compte');
    ok(sql(`select 1 from pg_proc where proname = 'effacer_comptes_inactifs'`).out === '', 'A: l\'ancienne règle des 12 mois existe encore');
    // supprimer mon compte : anon non, B oui, et tout part en cascade
    never(`select public.supprimer_mon_compte()`, 'anon', null, 'anon appelle supprimer_mon_compte');
    must(`select public.supprimer_mon_compte()`, 'authenticated', B);
    ok(must(`select count(*) from auth.users where id = '${B}'`) === '0' && must(`select count(*) from public.kv where owner = '${B}'`) === '0', 'A: supprimer_mon_compte laisse des traces');
    ok(must(`select count(*) from public.kv where owner = '${A}'`) === '2', 'A: supprimer le compte de B a touché A');
    ok(must(`select count(*) from public.achats where owner = '${B}'`) === '0', 'A: les achats d\'un compte supprimé restent');
    console.log('A. schema.sql vérifié sur Postgres ' + bin.split('/').slice(-2, -1)[0] + '.');
  } finally {
    try { run('pg_ctl', ['-D', data, '-m', 'immediate', 'stop']); } catch (e) {}
    rmSync(dir, { recursive: true, force: true });
  }
}

/* ---------------- B. comptes.js contre un faux Supabase ---------------- */
function fakeSupabase() {
  const users = {}, tokens = {}, refresh = {}, kv = {}, saves = {}, codes = {}, achats = {}, reveils = {};
  let clock = Date.parse('2026-12-22T00:00:00Z'), n = 0, offline = false;
  const CONTENU = { v: JSON.stringify({ sections: ['maths'] }), updated_at: new Date(clock).toISOString() };
  const stamp = () => new Date(clock += 1000).toISOString();
  const session = uid => { const at = 'at-' + (++n), rt = 'rt-' + n; tokens[at] = uid; refresh[rt] = uid; return { access_token: at, refresh_token: rt, expires_in: 3600, token_type: 'bearer', user: { id: uid, email: users[uid].email } }; };
  const srv = createServer((q, r) => {
    const u = new URL(q.url, 'http://x'), send = (st, j) => { r.writeHead(st, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); r.end(j === undefined ? '' : JSON.stringify(j)); };
    if (q.method === 'OPTIONS') { r.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, authorization, content-type, prefer', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' }); return r.end(); }
    if (offline) { q.socket.destroy(); return; }
    let body = ''; q.on('data', c => body += c); q.on('end', () => {
      const b = body ? JSON.parse(body) : {}, uid = tokens[(q.headers.authorization || '').replace(/^Bearer /, '')];
      if (q.headers.apikey !== 'cle-publique-de-test-0123456789') return send(401, { message: 'no apikey' });
      const p = u.pathname;
      if (p === '/auth/v1/otp') { codes[b.email] = '123456'; return send(200, {}); }
      if (p === '/auth/v1/verify') {
        if (b.type !== 'email' || codes[b.email] !== b.token) return send(403, { msg: 'Token has expired or is invalid' });
        let id = Object.keys(users).find(i => users[i].email === b.email); if (!id) { id = randomUUID(); users[id] = { email: b.email }; }
        return send(200, session(id));
      }
      if (p === '/auth/v1/token') { const id = refresh[b.refresh_token]; delete refresh[b.refresh_token]; return id && users[id] ? send(200, session(id)) : send(400, { error: 'invalid_grant' }); }
      if (p === '/auth/v1/logout') { delete tokens[(q.headers.authorization || '').replace(/^Bearer /, '')]; return send(204); }
      if (!uid || !users[uid]) return send(401, { message: 'JWT expired' });
      if (p === '/rest/v1/kv' && q.method === 'GET') {
        const gt = (u.searchParams.get('updated_at') || '').replace(/^gt\./, ''), off = +u.searchParams.get('offset') || 0, lim = +u.searchParams.get('limit') || 1000;
        const rows = Object.values(kv[uid] || {}).filter(x => !gt || x.updated_at > gt).sort((a, c) => a.updated_at < c.updated_at ? -1 : a.updated_at > c.updated_at ? 1 : a.k < c.k ? -1 : 1);
        return send(200, rows.slice(off, off + lim));
      }
      if (p === '/rest/v1/kv' && q.method === 'POST') {
        if (u.searchParams.get('on_conflict') !== 'owner,k' || !/merge-duplicates/.test(q.headers.prefer || '')) return send(400, { message: 'upsert attendu' });
        const m = kv[uid] = kv[uid] || {};
        for (const x of [].concat(b)) { if (!/^devoirs\./.test(x.k)) return send(400, { message: 'check' }); m[x.k] = { k: x.k, v: x.v == null ? null : x.v, t: x.t, updated_at: stamp() }; }
        return send(201);
      }
      if (p === '/rest/v1/contenu') { const gt = (u.searchParams.get('updated_at') || '').replace(/^gt\./, ''); return send(200, !gt || CONTENU.updated_at > gt ? [CONTENU] : []); }
      if (p === '/rest/v1/sauvegardes' && q.method === 'POST') { (saves[uid] = saves[uid] || {})[b.nom] = b.v; return send(201); }
      if (p === '/rest/v1/sauvegardes') { const s = saves[uid] || {}, nom = (u.searchParams.get('nom') || '').replace(/^eq\./, '');
        return send(200, nom ? (s[nom] ? [{ v: s[nom] }] : []) : Object.keys(s).sort().reverse().map(x => ({ nom: x }))); }
      if (p === '/rest/v1/rpc/reactiver_mon_compte') { reveils[uid] = (reveils[uid] || 0) + 1; return send(200, false); }
      if (p === '/rest/v1/rpc/mes_classes') return send(200, achats[uid] || []);
      if (p === '/rest/v1/rpc/supprimer_mon_compte') { delete users[uid]; delete kv[uid]; delete saves[uid]; return send(204); }
      send(404, { message: p });
    });
  });
  return { srv, kv, users, codes, saves, achats, reveils, CONTENU, setOffline: v => { offline = v; }, uidOf: e => Object.keys(users).find(i => users[i].email === e) };
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
function statics(page) {
  return createServer((q, r) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (p === '/' || p === '/index.html') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(page); }
    const f = resolve(root, '.' + p);
    if (!f.startsWith(root) || !existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
  });
}
const listen = s => new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s.address().port)));

async function partB() {
  const F = fakeSupabase(), sp = await listen(F.srv);
  const dir = mkdtempSync(join(tmpdir(), 'mm-vente-')), out = join(dir, 'vente.html');
  execFileSync(process.execPath, [join(root, 'tools', 'build.mjs'), '--vente', '--comptes', `http://127.0.0.1:${sp}`, '--cle', 'cle-publique-de-test-0123456789', '--sortie', out]);
  const page = readFileSync(out, 'utf8'); rmSync(dir, { recursive: true, force: true });
  ok(page.includes('<script src="comptes.js"></script>') && page.includes('testOnly:true') && page.includes(`url:"http://127.0.0.1:${sp}"`), 'B: la page vendue n\'a pas comptes.js, testOnly ou l\'adresse du serveur');
  const fam = readFileSync(join(root, 'index.html'), 'utf8');
  ok(!fam.includes('comptes.js"></script>') && !fam.includes('MM_COMPTES=') && !fam.includes('testOnly'), 'B: la page de la famille charge comptes.js');
  const st = statics(page), port = await listen(st), url = `http://127.0.0.1:${port}/`;
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const devices = [];
  const device = async () => { const ctx = await b.newContext({ serviceWorkers: 'block', locale: 'fr-FR' }); const p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e))); await p.goto(url); await p.waitForTimeout(400); const d = { ctx, p, errs }; devices.push(d); return d; };
  const locked = p => p.evaluate(() => { const c = document.getElementById('mmlock'); return !!c && !c.hidden; });
  const login = async (p, email) => {
    await p.fill('#mmmail', email); await p.click('#mmsend'); await p.waitForSelector('#mmcode');
    await p.fill('#mmcode', '123456'); await Promise.all([p.waitForNavigation({ timeout: 8000 }).catch(() => {}), p.click('#mmok2')]);
    await p.waitForTimeout(600);
  };
  const LSget = (p, k) => p.evaluate(k => localStorage.getItem(k), k);
  const LSset = (p, k, v) => p.evaluate(([k, v]) => localStorage.setItem(k, v), [k, v]);
  const sync = p => p.evaluate(() => mmCompte.sync());
  try {
    // 1. sans compte : l'écran de connexion couvre tout ; la case est obligatoire ; mauvais code refusé
    const A = await device();
    ok(await locked(A.p), 'B1: pas d\'écran de connexion sans compte');
    await A.p.fill('#mmmail', 'parent@exemple.fr'); await A.p.click('#mmsend'); await A.p.waitForTimeout(200);
    ok(!F.codes['parent@exemple.fr'] && /Cochez/.test(await A.p.textContent('#mmlock .msg')), 'B1: le code part sans la case cochée');
    await A.p.check('#mmok'); await A.p.click('#mmsend'); await A.p.waitForSelector('#mmcode');
    await A.p.fill('#mmcode', '654321'); await A.p.click('#mmok2'); await A.p.waitForTimeout(300);
    ok(/refusé/.test(await A.p.textContent('#mmlock .msg')) && await locked(A.p), 'B1: un mauvais code ouvre l\'app');
    await A.p.fill('#mmcode', '123456'); await Promise.all([A.p.waitForNavigation({ timeout: 8000 }).catch(() => {}), A.p.click('#mmok2')]); await A.p.waitForTimeout(700);
    ok(!(await locked(A.p)), 'B1: l\'app reste fermée après le bon code');
    ok(await LSget(A.p, 'devoirs-content') === F.CONTENU.v, 'B1: le contenu n\'est pas arrivé');
    // BIZ-21 : la connexion réactive un compte archivé, et les achats de la famille se relisent sur l'appareil
    ok(F.reveils[F.uidOf('parent@exemple.fr')] >= 1, 'B1: l\'app n\'appelle pas reactiver_mon_compte à la connexion');
    F.achats[F.uidOf('parent@exemple.fr')] = ['CP'];
    ok(JSON.stringify(await A.p.evaluate(() => mmCompte.achats().then(() => mmCompte.classes()))) === '["CP"]', 'B1: les achats ne se relisent pas');
    // 2. la progression part au serveur et arrive sur un 2e appareil de la même famille
    await LSset(A.p, 'devoirs.lvl.maths', '7'); await LSset(A.p, 'devoirs.name', '"Lina"'); await sync(A.p);
    const uid = F.uidOf('parent@exemple.fr');
    ok(F.kv[uid] && F.kv[uid]['devoirs.lvl.maths'] && F.kv[uid]['devoirs.lvl.maths'].v === '7', 'B2: la progression n\'est pas partie');
    ok(!Object.keys(F.kv[uid] || {}).some(k => !k.startsWith('devoirs.')), 'B2: une clé hors devoirs.* est partie');
    const A2 = await device(); await A2.p.check('#mmok'); await login(A2.p, 'parent@exemple.fr');
    ok(await LSget(A2.p, 'devoirs.lvl.maths') === '7' && await LSget(A2.p, 'devoirs.name') === '"Lina"', 'B2: le 2e appareil n\'a pas la progression');
    // 3. changements des deux côtés sur des champs différents d'une même clé : fusion, rien de perdu
    await LSset(A.p, 'devoirs.zz.fusion', JSON.stringify({ a: 1 })); await sync(A.p); await sync(A2.p);
    await LSset(A.p, 'devoirs.zz.fusion', JSON.stringify({ a: 1, b: 1 })); await LSset(A2.p, 'devoirs.zz.fusion', JSON.stringify({ a: 1, c: 1 }));
    await sync(A.p); await sync(A2.p); await sync(A.p);
    const g1 = JSON.parse(await LSget(A.p, 'devoirs.zz.fusion')), g2 = JSON.parse(await LSget(A2.p, 'devoirs.zz.fusion'));
    ok(g1.a && g1.b && g1.c && g2.a && g2.b && g2.c, 'B3: la fusion a perdu un changement : ' + JSON.stringify([g1, g2]));
    // 4. un retrait passe d'un appareil à l'autre
    await A.p.evaluate(() => localStorage.removeItem('devoirs.name')); await sync(A.p); await sync(A2.p);
    ok(await LSget(A2.p, 'devoirs.name') === null && F.kv[uid]['devoirs.name'].v === null, 'B4: le retrait n\'est pas passé');
    // 5. hors ligne : rien ne se perd, ça part au retour
    F.setOffline(true); await LSset(A2.p, 'devoirs.lvl.maths', '8'); await sync(A2.p);
    ok(F.kv[uid]['devoirs.lvl.maths'].v === '7' && (await A2.p.evaluate(() => mmCompte.status().pending)) > 0, 'B5: hors ligne, le changement n\'attend pas');
    F.setOffline(false); await sync(A2.p); await sync(A.p);
    ok(F.kv[uid]['devoirs.lvl.maths'].v === '8' && await LSget(A.p, 'devoirs.lvl.maths') === '8', 'B5: au retour du réseau, le changement n\'est pas parti');
    // 6. sauvegarde : écrite et relue par les fonctions de l'app (22-matieres-et-sauvegardes.js)
    const nom = await A.p.evaluate(() => bkSave(bkSnap(), 'manuel'));
    const list = await A.p.evaluate(() => bkList()), back = await A.p.evaluate(n => bkRead(n), nom);
    ok(list.length === 1 && list[0].name === nom && back.data['devoirs.lvl.maths'] === '8', 'B6: la sauvegarde ne s\'écrit ou ne se relit pas');
    // 7. Se déconnecter : l'appareil est vidé et l'écran de connexion revient ; une autre famille n'y voit rien
    await A.p.evaluate(() => { location.hash = '#compte'; });
    await A.p.waitForTimeout(200);
    await A.p.evaluate(() => { sessionStorage.setItem('mm.pgate', String(Date.now())); route(); });
    await A.p.waitForSelector('#mcout', { timeout: 3000 }).catch(() => bad.push('B7: pas de page Compte dans l\'Espace parents'));
    // (le premier lancement est ouvert par-dessus sur ce profil neuf : on touche le bouton directement)
    const tap = (p, sel) => p.$eval(sel, x => x.click());
    if (await A.p.$('#mcout')) { await tap(A.p, '#mcout'); await Promise.all([A.p.waitForNavigation({ timeout: 8000 }).catch(() => {}), tap(A.p, '#mcout')]); await A.p.waitForTimeout(500); }
    ok(await locked(A.p) && await LSget(A.p, 'devoirs.lvl.maths') === null && await LSget(A.p, 'devoirs-content') === null && await LSget(A.p, 'mm.compte') === null, 'B7: après déconnexion, l\'appareil garde la progression ou le compte');
    await A.p.check('#mmok'); await login(A.p, 'autre@exemple.fr');
    ok(await LSget(A.p, 'devoirs.lvl.maths') === null, 'B7: une autre famille voit la progression de la première');
    // 8. Supprimer le compte : tout est effacé sur le serveur
    await A2.p.evaluate(() => { sessionStorage.setItem('mm.pgate', String(Date.now())); location.hash = '#compte'; });
    await A2.p.waitForSelector('#mcdel', { timeout: 3000 }).catch(() => {});
    if (await A2.p.$('#mcdel')) { await tap(A2.p, '#mcdel'); await Promise.all([A2.p.waitForNavigation({ timeout: 8000 }).catch(() => {}), tap(A2.p, '#mcdel')]); await A2.p.waitForTimeout(500); }
    ok(!F.users[uid] && !F.kv[uid] && await locked(A2.p) && await LSget(A2.p, 'devoirs.lvl.maths') === null, 'B8: le compte supprimé laisse des traces');
    for (const d of devices) d.errs.forEach(e => bad.push('B: erreur JavaScript : ' + e));
    console.log('B. comptes.js vérifié contre un faux Supabase (' + devices.length + ' appareils).');
  } finally {
    await b.close(); st.close(); F.srv.close();
  }
}

await partA();
await partB();
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('Comptes des familles : tout est bon.');
