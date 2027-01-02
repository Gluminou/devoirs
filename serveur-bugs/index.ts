// Fonction Supabase « signaler » (backlog BIZ-60) : la seule porte du serveur des bugs, et elle ne sait que recevoir.
// Publiée sans vérification de jeton (verify_jwt = false) : l'app n'a donc aucune clé. Ce qui arrive est contrôlé ici (site,
// taille, forme), puis par public.deposer_signalement (famille connue, limites par jour, doublons). Rien n'est renvoyé
// d'autre qu'un code. Ni adresse IP ni en-tête n'est gardé. Sans bibliothèque ; test : tools/check-bugs.mjs.
const SITES = ['https://gluminou.github.io'], MAX = 420_000;
const base = Deno.env.get('SUPABASE_URL');
// la clé du serveur, donnée par Supabase à ses fonctions : elle ne sort jamais d'ici
const cle = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

const texte = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
// contexte : seulement des valeurs simples et courtes
function simple(o) {
  const s = {};
  if (!o || typeof o !== 'object' || Array.isArray(o)) return s;
  for (const k of Object.keys(o).slice(0, 40)) {
    const v = o[k], n = k.slice(0, 40);
    if (typeof v === 'number' || typeof v === 'boolean') s[n] = v;
    else if (typeof v === 'string') s[n] = v.slice(0, 400);
    else if (Array.isArray(v)) s[n] = v.slice(0, 20).filter(x => typeof x === 'string' || typeof x === 'number').map(x => typeof x === 'string' ? x.slice(0, 400) : x);
  }
  return s;
}

Deno.serve(async req => {
  const site = req.headers.get('Origin') || '', permis = SITES.includes(site);
  const rep = (code) => new Response(null, { status: code, headers: { ...(permis ? { 'Access-Control-Allow-Origin': site } : {}), Vary: 'Origin', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Cache-Control': 'no-store' } });
  if (!permis) return rep(403);
  if (req.method === 'OPTIONS') return rep(204);
  if (req.method !== 'POST') return rep(405);
  // un envoi un peu trop gros est lu puis refusé : chez Supabase, répondre sans le lire laisse l'appareil sans réponse
  if (+(req.headers.get('Content-Length') || 0) > 10 * MAX) return rep(413);
  const corps = await req.text();
  if (corps.length > MAX) return rep(413);
  let x; try { x = JSON.parse(corps); } catch { return rep(400); }
  if (!x || typeof x !== 'object' || !/^[0-9a-f]{64}$/.test(x.famille) || !/^[0-9a-f-]{36}$/.test(x.cle) || !['bug', 'questionnaire'].includes(x.genre)) return rep(400);
  const p = {
    genre: x.genre, cle: x.cle, famille: x.famille, at: Number.isFinite(x.at) ? x.at : Date.now(), version: texte(x.version, 20), texte: texte(x.texte, 4000).replace(/\u0000/g, ''),
    actions: (Array.isArray(x.actions) ? x.actions : []).slice(0, 5).map(a => ({ t: texte(a && a.t, 120), h: texte(a && a.h, 120), s: Number.isFinite(a && a.s) ? a.s : null })),
    contexte: simple(x.contexte), photo: typeof x.photo === 'string' ? x.photo : null,
  };
  try {
    const r = await fetch(`${base}/rest/v1/rpc/deposer_signalement`, { method: 'POST', headers: { apikey: cle, Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p }) });
    if (!r.ok) return rep(503);
    const d = await r.json();
    return rep(d.ok ? 204 : ({ famille: 403, limite: 429 })[d.erreur] || 400);
  } catch { return rep(503); }
});
