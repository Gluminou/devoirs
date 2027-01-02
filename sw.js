/* Monstres Malins : l'app s'ouvre aussi sans réseau (backlog TEC-08, 4.103).
   Sans ce fichier, un iPad hors ligne qui avait fermé l'app ne pouvait plus l'ouvrir. Règles :
   - la page, les scripts, version.json… : le réseau d'abord, toujours (une nouvelle version arrive comme avant, sans
     attendre) ; sa copie n'est servie que si le réseau ne répond pas ;
   - les dessins et les voix (art/, voix/ avec ?v=…) : la copie d'abord si c'est la même version, sinon le réseau ;
   - la liste des voix (voix/index.json) : le réseau d'abord, comme la page (SON-14, 4.127.1) ;
   - les dessins sans ?v= (icônes de l'accueil, dessins des mots, cadenas… ; backlog JEU-35 et JEU-37, 4.122) : la copie
     tout de suite, puis une seule mise à jour en arrière-plan par ouverture de l'app. Avant, chaque affichage attendait
     le réseau : sur l'iPad, les icônes arrivaient après le reste de la page ;
   - les données (api.github.com) ne passent pas par ici : la progression reste celle de sync.js ; les polices sont
     dans l'app (fonts/, 4.103) et gardées comme le reste.
   Chaque fichier est gardé une seule fois, sous son chemin sans ?…, avec l'adresse complète notée à côté.
   La réserve hors ligne (hors-ligne.json, src/js/59-hors-ligne.js, TEC-62) demande d'avance les voix et les dessins de la classe :
   ils passent par ici et sont gardés comme les autres.
   Les voix lues par une balise audio demandent des morceaux (Range) : hors ligne, le morceau est découpé dans la copie. */
const CACHE = 'mm-1';
const CORE = ['./', 'sync.js', 'updates.js', 'i18n.js', 'pinyin.js', 'geo.js', 'geoq.js', 'stickers.js', 'decors.js',
  'monsters.js', 'newlook.js', 'familiers.js', 'lecture.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'voix/index.json', 'hors-ligne.json',
  ...['andika-latin-400', 'andika-latin-700', 'andika-latin-ext-400', 'andika-latin-ext-700', 'fredoka-latin', 'fredoka-latin-ext',
    'nunito-latin', 'nunito-latin-ext'].map(f => `fonts/${f}.woff2`)];
const SCOPE = () => new URL(self.registration.scope);
// TEC-54: familles.html (the families' test version) is a page of its own, kept under its own name
const FAMILLES = /\/familles\.html$/;
const keyOf = req => { const u = new URL(req.url); return req.mode === 'navigate' && !FAMILLES.test(u.pathname) ? SCOPE().href : u.origin + u.pathname; };

async function keep(cache, req, resp) {
  const h = new Headers(resp.headers); h.set('x-sw-url', req.url);
  const body = await resp.clone().blob();
  await cache.put(keyOf(req), new Response(body, { status: 200, statusText: resp.statusText, headers: h }));
}
async function ranged(resp, range) {
  const m = range && /bytes=(\d*)-(\d*)/.exec(range);
  if (!m) return resp;
  const blob = await resp.blob(), n = blob.size;
  let s = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1], e = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], n - 1) : n - 1;
  if (s >= n) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(blob.slice(s, e + 1), { status: 206, headers: { 'Content-Range': `bytes ${s}-${e}/${n}`,
    'Content-Length': String(e - s + 1), 'Content-Type': resp.headers.get('Content-Type') || '', 'Accept-Ranges': 'bytes' } });
}
const fresh = new Set(); // the art without ?v= already checked on the network since this worker started
async function handle(e, fixed, quick) {
  const req = e.request, cache = await caches.open(CACHE), key = keyOf(req), range = req.headers.get('range');
  if (fixed) { const hit = await cache.match(key); if (hit && hit.headers.get('x-sw-url') === req.url) return ranged(hit, range); }
  // TEC-62 (Glums, 31/12, an iPad without network): Safari asks for a voice in pieces (Range), and a piece was never kept, so
  // a sentence already heard was lost without network. The whole file is fetched and kept, then the piece is cut in it.
  if (fixed && range) try { const r = await fetch(req.url, { credentials: 'same-origin' }); if (r.status === 200) { await keep(cache, req, r).catch(() => {}); return ranged(r, range); } } catch (err) { /* below: the copy, else the error */ }
  if (quick) { const hit = await cache.match(key);
    if (hit && hit.headers.get('x-sw-url') === req.url) {
      if (!fresh.has(key)) { fresh.add(key); e.waitUntil(fetch(req).then(r => r.status === 200 && r.type !== 'opaque' ? keep(cache, req, r) : null).catch(() => {})); }
      return ranged(hit, range); } }
  try {
    let r = await fetch(req);
    // GitHub Pages sends /devoirs to /devoirs/: a page must not be answered with a redirected response
    if (req.mode === 'navigate' && r.redirected) r = new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers });
    if (r.status === 200 && !range && r.type !== 'opaque') e.waitUntil(keep(cache, req, r).catch(() => {}));
    return r;
  } catch (err) {
    const hit = await cache.match(key);
    if (hit) return ranged(hit, range);
    throw err;
  }
}

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => {
    const req = new Request(new URL(u, SCOPE()).href);
    return fetch(req, { cache: 'no-cache' }).then(r => r.status === 200 ? keep(c, req, r) : null).catch(() => {});
  })).then(() => self.clients.matchAll({ type: 'window', includeUncontrolled: true })).then(l => {
    // opened on familles.html: that page too must open without network from the first time
    const f = l.map(x => new URL(x.url)).find(u => FAMILLES.test(u.pathname)); if (!f) return;
    const req = new Request(f.origin + f.pathname);
    return fetch(req, { cache: 'no-cache' }).then(r => r.status === 200 ? keep(c, req, r) : null).catch(() => {});
  })));
});
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('mm-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url); if (u.origin !== location.origin || !u.pathname.startsWith(SCOPE().pathname)) return;
  if (/\/p\/[\w-]+\.mm$/.test(u.pathname)) return; // TEC-78: the encrypted program, kept by the entry page itself (src/coque.js)
  // SON-14 (Glums 22/12, 4.126: Orthographe and the resumed fight said by the iPad's voice): voix/index.json was taken
  // for a drawing without ?v= and served from the copy, so the new clips stayed unknown for one opening or more. The
  // list of the clips now goes to the network first, like the page.
  const art = /\/(art|voix)\//.test(u.pathname) && !u.pathname.endsWith('/voix/index.json'), fixed = art && u.searchParams.has('v');
  e.respondWith(handle(e, fixed, art && !fixed));
});
