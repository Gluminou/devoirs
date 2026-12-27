# Comptes des familles de la version vendue (BIZ-03)

Choix de Glums du 22/12/2026 : **Supabase, hébergé en Europe**. La version de la famille (GitHub Pages, Chloé) ne
change pas : elle garde la clé GitHub et le dépôt privé `devoirs-data`. Seule la version vendue, fabriquée avec
`node tools/build.mjs --vente --comptes …`, charge `comptes.js` et parle à ce serveur.

## Ce qui est en place (code prêt, serveur pas encore ouvert, rien dépensé)

- `schema.sql` : trois tables avec leurs règles d'accès (Row Level Security) :
  - `kv` : la progression, une ligne par clé « devoirs.… » de l'appareil, enfants compris (PAR-02) ;
  - `contenu` : le contenu des matières (content.json), lisible par les familles connectées ;
  - `sauvegardes` : les 30 dernières sauvegardes de chaque famille (Espace parents, et avant de retirer un enfant).
  Une famille ne lit et n'écrit que ses lignes ; personne ne lit quoi que ce soit sans être connecté.
  `supprimer_mon_compte()` efface le compte et tout ce qui va avec. Conservation (choix de Glums du 27/12/2026,
  recommandation de la CNIL du 18/09/2025 pour les contenus achetés) : chaque nuit, un compte sans connexion ni
  synchronisation depuis 2 ans est ARCHIVÉ, pas effacé (`archiver_comptes_inactifs()`) : progression mise à l'écart
  dans `kv_archive`, sauvegardes effacées, e-mail et achats gardés. `reactiver_mon_compte()`, appelé par l'app à la
  connexion, remet tout en place. `comptes_a_prevenir()` donne les parents à prévenir un mois avant (23 mois).
  Achats (BIZ-21) : table `achats` (une ligne par reçu Apple, Google ou web, écrite seulement avec la clé secrète par
  le serveur qui reçoit les reçus), `mes_classes()` donne les classes ouvertes à la famille ; un achat vaut pour toute
  la famille (4 enfants au plus).
- `comptes.js` (à la racine du dépôt) : l'écran de connexion d'un parent (e-mail, puis code à 6 chiffres reçu par
  e-mail, case « je suis le parent ou le tuteur et j'accepte la politique de confidentialité »), la synchronisation
  entre les appareils de la famille, la page Espace parents › Compte (synchroniser, se déconnecter, supprimer).
  Un code plutôt qu'un lien : sur l'iPad, un lien ouvrirait Safari et pas l'app installée sur l'écran d'accueil.
- `tools/envoyer-contenu.mjs` : envoie content.json dans la table `contenu`.
- `tools/test-comptes.mjs` (vérification automatique) : `schema.sql` rejoué sur un vrai Postgres, puis `comptes.js`
  dans Chromium contre un faux Supabase.

Ce qu'on garde (BIZ-04) : l'adresse e-mail du parent, la progression du jeu avec le prénom ou le pseudonyme tapé
pour chaque enfant. Ni photo, ni date de naissance, ni voix.

## Coût (pages Supabase consultées le 21 et le 22/12/2026)

- Plan gratuit : 50 000 utilisateurs actifs par mois, base de 500 Mo, 2 projets. **Un projet gratuit se met en pause
  après une semaine sans activité**, et il n'a pas de sauvegarde automatique : bien pour la bêta, pas pour la vente.
- Plan Pro : à partir de 25 $ par mois, 100 000 utilisateurs actifs par mois et 8 Go compris, sauvegardes quotidiennes.
  À prendre au lancement commercial.
- Les e-mails : le service d'e-mail intégré de Supabase est limité à **2 e-mails par heure**, et un projet gratuit créé
  après le 3 juin 2026 ne peut pas modifier ses modèles d'e-mail sans son propre fournisseur. Il faut donc un
  fournisseur d'e-mails (SMTP) dès la bêta, par exemple Brevo ou Resend, qui ont une offre gratuite (à vérifier le jour
  venu). Sans lui, l'e-mail contient un lien au lieu du code.
- Contrat de sous-traitance (DPA) : il fait partie des conditions de Supabase, avec les clauses contractuelles types
  de l'Union européenne ; la base et ses sauvegardes restent dans la région choisie (DPA, section 6.1). Les journaux
  et la télémétrie peuvent être traités ailleurs : à citer dans la politique de confidentialité.

Sources : https://supabase.com/pricing , https://supabase.com/docs/guides/auth/rate-limits ,
https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier ,
https://supabase.com/docs/guides/auth/auth-email-passwordless , https://supabase.com/legal/dpa

## Ouvrir le serveur (Glums, dans l'ordre, le moment venu)

1. Avant : BIZ-04 (politique de confidentialité, mentions légales, relecture par un avocat). Son adresse se donne à la
   fabrication avec `--confidentialite https://…` (lien sous la case à cocher de l'écran de connexion).
2. Créer un compte sur supabase.com, puis un projet **dans une région européenne** (par exemple Frankfurt). Noter
   l'adresse du projet (`https://<projet>.supabase.co`), la clé publique (anon ou publishable) et la clé secrète
   (service_role ou secret, à garder pour soi).
3. Database › Extensions : activer `pg_cron` (le ménage de nuit). Puis SQL Editor : coller `schema.sql`, Run.
   Le fichier se rejoue sans risque pour une mise à jour.
4. Authentication › Sign In / Providers › Email : activé ; durée du code (Email OTP Expiration) : 600 secondes.
   Authentication › Emails › SMTP Settings : le fournisseur d'e-mails (adresse d'envoi de Monstres Malins).
   Authentication › Emails › Templates : dans « Magic Link » et dans « Confirm signup », remplacer le lien par le code :
   `<p>Votre code pour Monstres Malins : <b>{{ .Token }}</b></p><p>Il marche 10 minutes.</p>` (en trois langues si
   on veut).
5. Envoyer le contenu (et à chaque changement de content.json) :
   `SUPABASE_URL=https://<projet>.supabase.co SUPABASE_SECRET=<clé secrète> node tools/envoyer-contenu.mjs ../devoirs-data/content.json`
6. Fabriquer la version vendue, ailleurs que dans ce dépôt (GitHub Pages publierait tout ce qui y est) :
   `node tools/build.mjs --vente --comptes https://<projet>.supabase.co --cle <clé publique> --sortie ../vente/index.html`
   (ajouter `--stats https://…` pour les statistiques de la bêta, serveur-stats/LISEZMOI.md). Le site de la bêta
   sert cette page avec les autres fichiers du dépôt (scripts, dessins, voix).

## Limites connues

- La synchronisation demande ce qui a changé toutes les 30 secondes quand l'app est ouverte, et à chaque retour dans
  l'app (pas de temps réel). Deux appareils qui changent la même clé en même temps : fusion champ par champ comme
  sync.js, sinon le dernier changement gagne.
- Pas encore de paiement : rien n'écrit encore dans `achats` (le serveur qui reçoit les reçus d'Apple, de Google et du
  paiement web viendra avec le choix du moyen de paiement), et tout compte connecté lit le contenu. La version gratuite
  (BIZ-17 : 10 monstres puis les défis du jour) lira `mmCompte.classes()` à la place de `devoirs.achat`.
- L'e-mail « votre compte sera archivé dans un mois » n'est pas encore envoyé : il faut un petit envoi quotidien
  (fonction Edge de Supabase avec le service d'e-mails de l'étape 4) qui lit `comptes_a_prevenir()`, écrit à chaque
  parent, puis appelle `compte_prevenu(id)`. À faire avant que le premier compte atteigne 23 mois.
- Le consentement parental (case à cocher + e-mail vérifié du parent) est à faire valider par l'avocat de BIZ-04,
  surtout pour les États-Unis (COPPA).
