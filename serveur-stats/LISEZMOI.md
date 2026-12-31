# Serveur des statistiques de la bêta (BIZ-05)

Étape 2 du Claude Doc « Monstres Malins : statistiques d'usage après la sortie » : pendant la bêta avec 20 à 50
familles, le journal d'usage anonyme de l'app (déjà noté sur chaque appareil depuis la 4.66) part vers ce petit
serveur, à nous, pour savoir ce qui marche et ce qui bloque. L'app de la famille (GitHub Pages) n'envoie **jamais**
rien : seule la version bêta, fabriquée avec `node tools/build.mjs --vente --stats https://…`, connaît l'adresse.

## Ce qu'il fait

- `worker.js` : un Cloudflare Worker, sans bibliothèque. Il reçoit les lots d'événements, jette tout ce qui n'est pas
  dans la liste `CHAMPS` (copie de `TRACK` dans `src/js/01-socle.js`, vérifiée par `tools/test-serveur-stats.mjs`),
  n'écrit ni adresse IP, ni appareil, ni heure de réception (le jour seulement), et efface chaque nuit ce qui a plus de
  25 mois. `GET /rapport` donne le résumé des 7 derniers jours pour le compte rendu de la semaine (clé secrète).
- `POST /attente` : la liste d'attente de la page de présentation (BIZ-07, brouillon dans les fichiers du projet,
  presentation/index.html, constante `ATTENTE_URL`). Une adresse e-mail de parent, le nombre d'enfants, la classe et la
  langue ; `GET /attente` la donne pour les invitations, `DELETE /attente?email=…` en retire une (clé RAPPORT).
  La liste est effacée à la fin de la bêta.
- Qui peut envoyer (TEC-68) : seulement les sites de `ORIGINE` ; un autre site reçoit une erreur 403, et `*` n'est pas
  accepté. Un programme peut se faire passer pour un site : `LIMITES` (dans `worker.js`) borne donc chaque jour ce qui
  est gardé, 3 000 événements par installation, 50 000 au total, 300 inscriptions à la liste d'attente. Au-delà, erreur
  429 : l'app garde ses événements et les renvoie plus tard. Reste possible : quelqu'un qui remplit exprès la limite
  totale bloque les statistiques jusqu'au lendemain, sans coût ni perte pour les familles.
- `schema.sql` : les tables `evenements`, `attente` et `compteurs` (les limites du jour, sans adresse IP).
- `wrangler.toml` : la configuration (base D1 dans l'Union européenne, tâche de nuit, pas de journal des requêtes).

## Coût

Gratuit pour une bêta : le plan gratuit de Cloudflare Workers compte 100 000 requêtes par jour, et D1 gratuit
100 000 lignes écrites et 5 millions de lignes lues par jour, 5 Go en tout (pages tarifs Cloudflare, consultées le
21/12/2026). Une famille envoie un lot par séance, environ 100 à 300 lignes : 50 familles restent loin des limites.
Au-delà, le plan payant coûte 5 $ par mois.

## Avant d'ouvrir (dans l'ordre)

1. BIZ-04 : politique de confidentialité et information des parents (l'app dit déjà ce qui est noté, dans
   Espace parents › Journal d'usage ; le texte change tout seul quand l'envoi est actif).
2. Un compte Cloudflare (gratuit), puis sur un ordinateur avec Node :
   ```
   cd serveur-stats
   npx wrangler login
   npx wrangler d1 create monstres-malins-stats --jurisdiction=eu     # recopier database_id dans wrangler.toml
   npx wrangler d1 execute monstres-malins-stats --remote --file=schema.sql
   npx wrangler secret put RAPPORT                                     # une longue clé au hasard, pour /rapport
   # dans wrangler.toml : ORIGINE = l'adresse de la bêta et celle de la page de présentation, séparées par une virgule
   npx wrangler deploy                                                 # donne l'adresse https://monstres-malins-stats.<compte>.workers.dev
   ```
3. Fabriquer la bêta : `node tools/build.mjs --vente --stats https://monstres-malins-stats.<compte>.workers.dev/`
   (jamais dans ce dépôt : la vérification automatique refuse une version vente publiée ici).
4. Vérifier : ouvrir la bêta, jouer une minute, fermer, puis
   `curl -H "Authorization: Bearer <clé>" https://…/rapport`.

Claude peut faire les étapes 2 à 4 avec un jeton d'API Cloudflare limité à Workers et D1, si Glums le lui donne.
