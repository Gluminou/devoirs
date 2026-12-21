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
