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
// Les tests : node tools/test-serveur-stats.mjs (sans Cloudflare : une fausse base en mémoire).
export const CHAMPS = {
  session_debut: ['v', 'app', 'j'], arriere_plan: [], ecran: ['p', 'd'], ftue_etape: ['etape'],
  essai_debut: ['c', 'l', 'n'], essai_fin: ['c', 'l', 'n', 'ok', 'q'], essai_quitte: ['c', 'l', 'n'],
  test_debut: ['c', 'l', 'n'], test_reprise: ['c', 'l', 'n', 'p'], test_quitte: ['c', 'l', 'n'],
  test_fin: ['c', 'l', 'n', 'r', 'ok', 'q', 'p', 'z'], reveil: ['c', 'l', 'n'], exercice_fin: ['c', 'l', 'ok', 'q', 'sec'],
  premiere_fin: ['r'],
  reponse: ['c', 'k', 'r', 'sec', 'm'], deblocage_vu: ['c', 'v', 'type'], theme_choisi: ['c', 'i'], familier_choisi: ['c', 'i'], familier_forme: ['c', 'i', 'f'],
  familier_touche: ['c', 'i'], effet_choisi: ['c', 'i'], diplome: ['id'], erreur_js: ['m', 'f', 'ln'], echec_synchro: ['code'],
};
const MAX_CORPS = 100_000, MAX_EV = 500, GARDE_JOURS = 760; // 25 mois

// ORIGINE : une adresse ou plusieurs séparées par des virgules (l'app de la bêta, la page de présentation)
const origine = (env, req) => {
  const l = String(env.ORIGINE || '*').split(',').map(x => x.trim()).filter(Boolean), o = req && req.headers.get('Origin');
  return l.includes('*') ? '*' : o && l.includes(o) ? o : l[0];
};
const entetes = (env, req) => ({
  'Access-Control-Allow-Origin': origine(env, req), Vary: 'Origin',
  'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
});
let REQ = null; // la requête en cours (pour l'en-tête CORS)
const reponse = (env, code, corps) => new Response(corps == null ? null : JSON.stringify(corps), {
  status: code, headers: { ...entetes(env, REQ), ...(corps == null ? {} : { 'Content-Type': 'application/json' }) },
});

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
  const texte = await req.text();
  if (texte.length > MAX_CORPS) return reponse(env, 413, { erreur: 'trop gros' });
  let lot; try { lot = JSON.parse(texte); } catch { return reponse(env, 400, { erreur: 'JSON illisible' }); }
  if (!lot || lot.app !== 'devoirs' || typeof lot.id !== 'string' || !/^[0-9a-f]{16}$/.test(lot.id) || !Array.isArray(lot.ev))
    return reponse(env, 400, { erreur: 'lot invalide' });
  const v = typeof lot.v === 'string' ? lot.v.slice(0, 20) : '', jour = new Date().toISOString().slice(0, 10);
  const ev = lot.ev.slice(0, MAX_EV).map(x => nettoie(x, Date.now())).filter(Boolean);
  if (ev.length) {
    const ins = env.DB.prepare('INSERT OR IGNORE INTO evenements (recu, install, version, t, session, e, champs) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)');
    await env.DB.batch(ev.map(x => ins.bind(jour, lot.id, v, x.t, x.s, x.e, JSON.stringify(x.f))));
  }
  return reponse(env, 204);
}

const cleOk = (req, env) => !!env.RAPPORT && (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '') === env.RAPPORT;
const EMAIL = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,100}\.[a-z]{2,24}$/i;
async function attente(req, env, url) {
  if (req.method === 'POST') {
    const texte = await req.text();
    if (texte.length > 2000) return reponse(env, 413, { erreur: 'trop gros' });
    let x; try { x = JSON.parse(texte); } catch { return reponse(env, 400, { erreur: 'JSON illisible' }); }
    const email = String(x && x.email || '').trim().toLowerCase();
    if (!EMAIL.test(email)) return reponse(env, 400, { erreur: 'adresse invalide' });
    const enfants = Math.min(6, Math.max(1, Math.round(+x.enfants) || 1));
    const classe = ['PS-GS', 'CP', 'CE1', 'CE2', 'autre'].includes(x.classe) ? x.classe : 'autre';
    const langue = ['fr', 'en', 'zh'].includes(x.langue) ? x.langue : 'fr';
    await env.DB.prepare('INSERT OR IGNORE INTO attente (email, enfants, classe, langue, jour) VALUES (?1, ?2, ?3, ?4, ?5)')
      .bind(email, enfants, classe, langue, new Date().toISOString().slice(0, 10)).run();
    return reponse(env, 204);
  }
  if (!cleOk(req, env)) return reponse(env, 401, { erreur: 'clé refusée' });
  if (req.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM attente WHERE email = ?1').bind(String(url.searchParams.get('email') || '').trim().toLowerCase()).run();
    return reponse(env, 204);
  }
  const r = await env.DB.prepare('SELECT email, enfants, classe, langue, jour FROM attente ORDER BY jour').all();
  return reponse(env, 200, r.results || []);
}

// BIZ-14 (Glums 22/12) : où les enfants décrochent au premier lancement. Cohorte = les appareils qui ont commencé le
// premier lancement (écran de la langue) dans les 30 derniers jours ; pour chaque étape, combien l'ont atteinte, et la
// part de la cohorte. Une étape absente des événements d'une version (tutoriel avant PAR-25) compte 0.
const ETAPES = ['ftue:langue', 'ftue:bonjour_enfant', 'ftue:parent_ok', 'ftue:enfant', 'ftue:perso', 'ftue:fini',
  'tuto:fini', 'essai_fin', 'premiere_fin', 'test_fin', 'revenu'];
const SQL_ETAPES = `WITH c AS (SELECT DISTINCT install FROM evenements WHERE e = 'ftue_etape' AND json_extract(champs, '$.etape') = 'langue' AND t >= ?1)
 SELECT etape, COUNT(DISTINCT install) AS n FROM (SELECT install, CASE
  WHEN e = 'ftue_etape' THEN 'ftue:' || json_extract(champs, '$.etape')
  WHEN e = 'tuto' THEN 'tuto:' || json_extract(champs, '$.e')
  WHEN e = 'session_debut' AND json_extract(champs, '$.j') >= 1 THEN 'revenu'
  ELSE e END AS etape FROM evenements WHERE install IN (SELECT install FROM c)) GROUP BY etape`;
function entonnoir(lignes) {
  const par = Object.fromEntries(lignes.map(x => [x.etape, x.n])), cohorte = par['ftue:langue'] || 0;
  return { cohorte, etapes: ETAPES.map(etape => ({ etape, n: par[etape] || 0, pct: cohorte ? Math.round(100 * (par[etape] || 0) / cohorte) : 0 })) };
}

async function rapport(req, env) {
  if (!cleOk(req, env)) return reponse(env, 401, { erreur: 'clé refusée' });
  const depuis = Math.floor(Date.now() / 1000) - 7 * 86400, q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  const depuis30 = Math.floor(Date.now() / 1000) - 30 * 86400;
  const [familles, sessions, parEvenement, combats, reponses, etapes] = await env.DB.batch([
    q('SELECT COUNT(DISTINCT install) AS n FROM evenements WHERE t >= ?1', depuis),
    q('SELECT COUNT(DISTINCT install || session) AS n FROM evenements WHERE t >= ?1', depuis),
    q('SELECT e, COUNT(*) AS n FROM evenements WHERE t >= ?1 GROUP BY e ORDER BY n DESC', depuis),
    q("SELECT json_extract(champs, '$.c') AS matiere, json_extract(champs, '$.r') AS resultat, COUNT(*) AS n FROM evenements WHERE t >= ?1 AND e = 'test_fin' GROUP BY matiere, resultat", depuis),
    q("SELECT json_extract(champs, '$.c') AS matiere, ROUND(AVG(json_extract(champs, '$.r')) * 100) AS justes_pct, COUNT(*) AS n FROM evenements WHERE t >= ?1 AND e = 'reponse' GROUP BY matiere", depuis),
    q(SQL_ETAPES, depuis30),
  ]);
  return reponse(env, 200, {
    du: new Date(depuis * 1000).toISOString().slice(0, 10), familles: familles.results[0]?.n || 0, sessions: sessions.results[0]?.n || 0,
    evenements: parEvenement.results, combats: combats.results, reponses: reponses.results,
    premier_lancement: entonnoir(etapes.results || []),
  });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    REQ = req;
    if (req.method === 'OPTIONS') return reponse(env, 204);
    if (url.pathname === '/attente' && ['POST', 'GET', 'DELETE'].includes(req.method)) return attente(req, env, url);
    if (req.method === 'POST' && url.pathname === '/') return recoit(req, env);
    if (req.method === 'GET' && url.pathname === '/rapport') return rapport(req, env);
    return reponse(env, 404, { erreur: 'introuvable' });
  },
  async scheduled(_evt, env) {
    const limite = new Date(Date.now() - GARDE_JOURS * 86400e3).toISOString().slice(0, 10);
    await env.DB.prepare('DELETE FROM evenements WHERE recu < ?1').bind(limite).run();
  },
};
