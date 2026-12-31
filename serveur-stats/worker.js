// Serveur des statistiques de la bêta (backlog BIZ-05, étape 2 du Claude Doc « Monstres Malins : statistiques d'usage
// après la sortie »). Un Cloudflare Worker et sa base D1 : rien d'autre, aucune bibliothèque.
//
//   POST /       un lot d'événements du journal de l'app (src/js/29-stats-beta.js) : {app, v, id, ev:[…]}.
//                Chaque événement est vérifié contre CHAMPS (la copie de TRACK de l'app, src/js/01-socle.js) :
//                un événement inconnu est jeté, un champ inconnu aussi, un texte est coupé à 80 caractères.
//                On n'enregistre ni l'adresse IP, ni l'appareil, ni l'heure exacte de réception (le jour seulement).
//   GET /rapport un résumé des 7 derniers jours (familles actives, sessions, combats, réponses), protégé par la clé
//                secrète RAPPORT (en-tête Authorization: Bearer …), pour le compte rendu de la semaine.
//   POST /attente  la liste d'attente de la bêta (BIZ-07, page de présentation) : {email, enfants, classe, langue}.
//                L'adresse sert seulement à inviter à la bêta ; une adresse déjà inscrite n'est pas doublée.
//   GET /attente la liste, pour envoyer les invitations (même clé RAPPORT). DELETE /attente?email=… la retire.
//   chaque nuit  les lignes de plus de 25 mois sont effacées (exemption « mesure d'audience » de la CNIL).
//
// Qui peut envoyer (TEC-68) : seulement les sites écrits dans ORIGINE ; sans ORIGINE, personne. Un programme peut imiter
// un site : chaque envoi compte donc aussi dans une limite par jour (LIMITES), par installation et au total. Les compteurs
// (table compteurs) ne gardent que le numéro au hasard de l'installation, jamais l'adresse IP, et sont effacés chaque nuit.
//
// Les tests : node tools/test-serveur-stats.mjs (sans Cloudflare : une fausse base en mémoire).
export const CHAMPS = {
  session_debut: ['v', 'app', 'j', 'cv', 'en'], arriere_plan: [], ecran: ['p', 'd'], ftue_etape: ['etape'],
  essai_debut: ['c', 'l', 'n'], essai_fin: ['c', 'l', 'n', 'ok', 'q'], essai_quitte: ['c', 'l', 'n'],
  test_debut: ['c', 'l', 'n', 'run'], test_reprise: ['c', 'l', 'n', 'p', 'run'], test_quitte: ['c', 'l', 'n', 'run'],
  test_fin: ['c', 'l', 'n', 'r', 'ok', 'q', 'p', 'z', 'run', 're'], test_perime: ['c', 'l', 'n', 'why', 'run'], voix_appareil: ['w', 'l', 'k'], reveil: ['c', 'l', 'n'], exercice_fin: ['c', 'l', 'ok', 'q', 'sec'],
  exercice_reveil: ['c', 'l', 'ok', 'q', 'r'], correction: ['c', 'sec', 're'],
  premiere_fin: ['r'],
  gratuit_fin: ['c'],
  tuto: ['e', 'r'],
  depart_baisse: ['c', 'l', 'n'], combat_doux: ['n'],
  minijeu_tot: ['c', 'n'],
  fin_classe: ['c', 'l', 'n'],
  bonus_langues: ['n'],
  defi_fini: ['c', 'l', 'n'], defi_bouton: ['c', 'l'], coffre_mission: ['n'], fete_familier: ['c', 'i'], fete_familier_tenue: ['c', 'i', 'on'],
  classe_choisie: ['g'],
  oeuf_choisi: ['c'],
  reponse: ['c', 'k', 'r', 'sec', 'm', 'run', 'cor'], deblocage_vu: ['c', 'v', 'type'], theme_choisi: ['c', 'i'], familier_choisi: ['c', 'i'], familier_forme: ['c', 'i', 'f'], bestiaire_appris: ['c', 'l', 'n'], mini_ferme: ['g', 'v'], habit_mis: ['i'],
  familier_touche: ['c', 'i'], effet_choisi: ['c', 'i'], diplome: ['id'], erreur_js: ['m', 'f', 'ln'], echec_synchro: ['code'],
};
const MAX_CORPS = 100_000, MAX_EV = 500, GARDE_JOURS = 760; // 25 mois

// événements par jour pour une installation et pour toutes, inscriptions par jour à la liste d'attente. Une famille envoie
// 100 à 300 événements par séance : un gros retard d'envoi se rattrape les jours suivants, l'app garde ce qui est refusé.
export const LIMITES = { installation: 3000, total: 50_000, attente: 300 };

// ORIGINE : une adresse ou plusieurs séparées par des virgules (l'app de la bêta, la page de présentation), jamais « * »
const permise = (env, req) => {
  const o = req.headers.get('Origin');
  return !!o && o !== 'null' && String(env.ORIGINE || '').split(',').map(x => x.trim().replace(/\/$/, '')).filter(x => x && x !== '*').includes(o);
};
const entetes = (env, req) => ({
  ...(permise(env, req) ? { 'Access-Control-Allow-Origin': req.headers.get('Origin') } : {}), Vary: 'Origin',
  'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
});
const reponse = (code, corps) => new Response(corps == null ? null : JSON.stringify(corps), {
  status: code, headers: corps == null ? {} : { 'Content-Type': 'application/json' },
});
const jourUTC = () => new Date().toISOString().slice(0, 10);
const tropGros = (req, max) => +(req.headers.get('Content-Length') || 0) > max; // refusé avant même d'être lu

// ajoute n au compteur du jour ; false quand la limite est dépassée
async function sousLimite(env, cle, n, max) {
  const r = await env.DB.prepare('INSERT INTO compteurs (jour, cle, n) VALUES (?1, ?2, ?3) ON CONFLICT (jour, cle) DO UPDATE SET n = n + ?3 RETURNING n').bind(jourUTC(), cle, n).first();
  return !!r && r.n <= max;
}

// un événement propre, ou null
export function nettoie(x, maintenant) {
  if (!x || typeof x !== 'object' || !Object.prototype.hasOwnProperty.call(CHAMPS, x.e)) return null;
  const t = Math.floor(+x.t);
  if (!Number.isFinite(t) || t < 1.7e9 || t > maintenant / 1000 + 86400) return null; // pas avant 2023, pas dans le futur
  if (typeof x.s !== 'string' || !/^[0-9a-f]{8}$/.test(x.s)) return null;
  const f = {};
  for (const k of CHAMPS[x.e]) {
    const v = x[k];
    if (v == null || v === '') continue;
    if (typeof v === 'number' && Number.isFinite(v)) f[k] = Math.round(v * 10) / 10;
    else if (typeof v === 'string') f[k] = v.slice(0, 80);
  }
  return { t, s: x.s, e: x.e, f };
}

async function recoit(req, env) {
  const texte = tropGros(req, MAX_CORPS) ? null : await req.text();
  if (texte == null || texte.length > MAX_CORPS) return reponse(413, { erreur: 'trop gros' });
  let lot; try { lot = JSON.parse(texte); } catch { return reponse(400, { erreur: 'JSON illisible' }); }
  if (!lot || lot.app !== 'devoirs' || typeof lot.id !== 'string' || !/^[0-9a-f]{16}$/.test(lot.id) || !Array.isArray(lot.ev))
    return reponse(400, { erreur: 'lot invalide' });
  const v = typeof lot.v === 'string' ? lot.v.slice(0, 20) : '', jour = jourUTC();
  const ev = lot.ev.slice(0, MAX_EV).map(x => nettoie(x, Date.now())).filter(Boolean);
  if (ev.length) {
    if (!await sousLimite(env, lot.id, ev.length, LIMITES.installation) || !await sousLimite(env, 'total', ev.length, LIMITES.total))
      return reponse(429, { erreur: 'trop d\'envois aujourd\'hui' });
    const ins = env.DB.prepare('INSERT OR IGNORE INTO evenements (recu, install, version, t, session, e, champs) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)');
    await env.DB.batch(ev.map(x => ins.bind(jour, lot.id, v, x.t, x.s, x.e, JSON.stringify(x.f))));
  }
  return reponse(204);
}

const cleOk = (req, env) => !!env.RAPPORT && (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '') === env.RAPPORT;
const EMAIL = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,100}\.[a-z]{2,24}$/i;
async function attente(req, env, url) {
  if (req.method === 'POST') {
    const texte = tropGros(req, 2000) ? null : await req.text();
    if (texte == null || texte.length > 2000) return reponse(413, { erreur: 'trop gros' });
    let x; try { x = JSON.parse(texte); } catch { return reponse(400, { erreur: 'JSON illisible' }); }
    const email = String(x && x.email || '').trim().toLowerCase();
    if (!EMAIL.test(email)) return reponse(400, { erreur: 'adresse invalide' });
    const enfants = Math.min(6, Math.max(1, Math.round(+x.enfants) || 1));
    const classe = ['PS-GS', 'CP', 'CE1', 'CE2', 'autre'].includes(x.classe) ? x.classe : 'autre';
    const langue = ['fr', 'en', 'zh'].includes(x.langue) ? x.langue : 'fr';
    if (!await sousLimite(env, 'attente', 1, LIMITES.attente)) return reponse(429, { erreur: 'trop d\'inscriptions aujourd\'hui' });
    await env.DB.prepare('INSERT OR IGNORE INTO attente (email, enfants, classe, langue, jour) VALUES (?1, ?2, ?3, ?4, ?5)')
      .bind(email, enfants, classe, langue, jourUTC()).run();
    return reponse(204);
  }
  if (!cleOk(req, env)) return reponse(401, { erreur: 'clé refusée' });
  if (req.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM attente WHERE email = ?1').bind(String(url.searchParams.get('email') || '').trim().toLowerCase()).run();
    return reponse(204);
  }
  const r = await env.DB.prepare('SELECT email, enfants, classe, langue, jour FROM attente ORDER BY jour').all();
  return reponse(200, r.results || []);
}

async function rapport(req, env) {
  if (!cleOk(req, env)) return reponse(401, { erreur: 'clé refusée' });
  const depuis = Math.floor(Date.now() / 1000) - 7 * 86400, q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const [familles, sessions, parEvenement, combats, reponses] = await env.DB.batch([
    q('SELECT COUNT(DISTINCT install) AS n FROM evenements WHERE t >= ?1', depuis),
    q('SELECT COUNT(DISTINCT install || session) AS n FROM evenements WHERE t >= ?1', depuis),
    q('SELECT e, COUNT(*) AS n FROM evenements WHERE t >= ?1 GROUP BY e ORDER BY n DESC', depuis),
    q("SELECT json_extract(champs, '$.c') AS matiere, json_extract(champs, '$.r') AS resultat, COUNT(*) AS n FROM evenements WHERE t >= ?1 AND e = 'test_fin' GROUP BY matiere, resultat", depuis),
    q("SELECT json_extract(champs, '$.c') AS matiere, ROUND(AVG(json_extract(champs, '$.r')) * 100) AS justes_pct, COUNT(*) AS n FROM evenements WHERE t >= ?1 AND e = 'reponse' GROUP BY matiere", depuis),
  ]);
  return reponse(200, {
    du: new Date(depuis * 1000).toISOString().slice(0, 10), familles: familles.results[0]?.n || 0, sessions: sessions.results[0]?.n || 0,
    evenements: parEvenement.results, combats: combats.results, reponses: reponses.results,
  });
}

async function route(req, env) {
  const url = new URL(req.url);
  if (['POST', 'OPTIONS'].includes(req.method) && !permise(env, req)) return reponse(403, { erreur: 'site non autorisé' });
  if (req.method === 'OPTIONS') return reponse(204);
  if (url.pathname === '/attente' && ['POST', 'GET', 'DELETE'].includes(req.method)) return attente(req, env, url);
  if (req.method === 'POST' && url.pathname === '/') return recoit(req, env);
  if (req.method === 'GET' && url.pathname === '/rapport') return rapport(req, env);
  return reponse(404, { erreur: 'introuvable' });
}

export default {
  async fetch(req, env) {
    const r = await route(req, env);
    for (const [k, v] of Object.entries(entetes(env, req))) r.headers.set(k, v);
    return r;
  },
  async scheduled(_evt, env) {
    const limite = new Date(Date.now() - GARDE_JOURS * 86400e3).toISOString().slice(0, 10);
    await env.DB.prepare('DELETE FROM evenements WHERE recu < ?1').bind(limite).run();
    await env.DB.prepare('DELETE FROM compteurs WHERE jour < ?1').bind(jourUTC()).run();
  },
};
