-- Base D1 du serveur des statistiques de la bêta (BIZ-05). Une seule table, aucune donnée personnelle :
-- install = l'identifiant au hasard du journal de l'appareil (renouvelé tous les 13 mois), session = 4 octets au hasard,
-- t = l'heure de l'événement sur l'appareil (secondes), recu = le jour de réception (pour l'effacement à 25 mois).
-- Le même événement reçu deux fois (envoi répété après une coupure) n'est gardé qu'une fois.
CREATE TABLE IF NOT EXISTS evenements (
  recu TEXT NOT NULL,
  install TEXT NOT NULL,
  version TEXT NOT NULL,
  t INTEGER NOT NULL,
  session TEXT NOT NULL,
  e TEXT NOT NULL,
  champs TEXT NOT NULL,
  UNIQUE (install, session, t, e, champs)
);
CREATE INDEX IF NOT EXISTS evenements_t ON evenements (t);
CREATE INDEX IF NOT EXISTS evenements_recu ON evenements (recu);

-- Liste d'attente de la bêta (BIZ-07) : l'adresse e-mail d'un parent, seulement pour l'inviter ; effacée à la fin de la
-- bêta, ou plus tôt à sa demande (DELETE /attente?email=…).
CREATE TABLE IF NOT EXISTS attente (
  email TEXT PRIMARY KEY,
  enfants INTEGER NOT NULL,
  classe TEXT NOT NULL,
  langue TEXT NOT NULL,
  jour TEXT NOT NULL
);

-- TEC-68 : combien d'envois aujourd'hui (cle = le numéro au hasard d'une installation, « total » ou « attente »).
-- Jamais d'adresse IP. Effacé chaque nuit par la tâche planifiée de worker.js.
CREATE TABLE IF NOT EXISTS compteurs (
  jour TEXT NOT NULL,
  cle  TEXT NOT NULL,
  n    INTEGER NOT NULL,
  PRIMARY KEY (jour, cle)
) WITHOUT ROWID;
