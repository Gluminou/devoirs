-- Les bugs signalés par les familles de l'essai (backlog BIZ-60, choix de Glums du 2 janvier 2027 : Supabase, en Europe).
-- Un parent envoie depuis familles.html (bugs.js) ; la fonction « signaler » (index.ts) est la seule porte, et elle ne sait
-- que déposer. Personne ne peut lire ces tables d'ailleurs : aucune règle d'accès, et aucun droit pour anon ni authenticated.
-- Peut être rejoué sans rien perdre. tools/check-bugs.mjs le joue sur un vrai Postgres.

-- 1. Les familles invitées : leur numéro et l'empreinte de leur code, jamais le code (node tools/familles.mjs --empreintes).
create table if not exists public.familles (
  n int primary key,
  h text not null unique check (h ~ '^[0-9a-f]{64}$')
);

-- 2. Ce qui est reçu. Le genre « questionnaire » est prêt pour BIZ-59 (les réponses dans contexte).
create table if not exists public.signalements (
  id bigint generated always as identity primary key,
  cle uuid not null unique,                         -- donnée par l'appareil : un envoi répété ne compte qu'une fois
  genre text not null check (genre in ('bug', 'questionnaire')),
  famille int not null references public.familles (n) on delete cascade,
  recu timestamptz not null default now(),
  vu timestamptz,                                   -- heure de l'appareil quand le bug a été signalé
  version text not null default '' check (char_length(version) <= 20),
  texte text not null default '' check (char_length(texte) <= 4000),
  actions jsonb not null default '[]'::jsonb,
  contexte jsonb not null default '{}'::jsonb,
  photo text check (photo is null or (octet_length(photo) <= 400000 and photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'))
);
create index if not exists signalements_recu on public.signalements (recu);

-- Le suivi, écrit par Claude à la lecture du matin et montré par la page privée « Bugs reçus » : l'état, la carte du backlog, un mot.
alter table public.signalements add column if not exists statut text not null default 'nouveau' check (statut in ('nouveau','etude','attente','corrige','essai','sans-suite'));
alter table public.signalements add column if not exists carte text check (carte is null or carte ~ '^[A-Z]{3}-[0-9]{1,4}$');
alter table public.signalements add column if not exists note text not null default '' check (char_length(note) <= 600);

alter table public.familles enable row level security;
alter table public.signalements enable row level security;
revoke all on public.familles, public.signalements from anon, authenticated;

-- 3. Le dépôt. Renvoie {"ok":true} ou {"erreur":"famille" | "limite" | "invalide"}.
--    Limites par jour : 20 par famille, 150 en tout.
create or replace function public.deposer_signalement(p jsonb) returns jsonb
language plpgsql set search_path = '' as $$
declare f int; c uuid;
begin
  select n into f from public.familles where h = p->>'famille';
  if f is null then return '{"erreur":"famille"}'; end if;
  perform pg_advisory_xact_lock(6060);              -- un dépôt à la fois : les limites ne se contournent pas en parallèle
  begin c := (p->>'cle')::uuid; exception when others then return '{"erreur":"invalide"}'; end;
  if c is null then return '{"erreur":"invalide"}'; end if;
  if exists (select 1 from public.signalements where cle = c) then return '{"ok":true}'; end if;
  if (select count(*) from public.signalements where famille = f and recu > now() - interval '1 day') >= 20
    or (select count(*) from public.signalements where recu > now() - interval '1 day') >= 150 then return '{"erreur":"limite"}'; end if;
  begin
    insert into public.signalements (cle, genre, famille, vu, version, texte, actions, contexte, photo)
    values (c, p->>'genre', f, to_timestamp(least(greatest((p->>'at')::double precision, 0), 4102444800000) / 1000), coalesce(p->>'version', ''), coalesce(p->>'texte', ''),
      coalesce(p->'actions', '[]'), coalesce(p->'contexte', '{}'), p->>'photo');
  exception when check_violation or not_null_violation or invalid_text_representation or numeric_value_out_of_range then return '{"erreur":"invalide"}'; end;
  return '{"ok":true}';
end $$;
revoke all on function public.deposer_signalement(jsonb) from public, anon, authenticated;
grant execute on function public.deposer_signalement(jsonb) to service_role;

-- 4. Le ménage : la photo est effacée après 90 jours, le reste après un an.
create or replace function public.menage_signalements() returns void language sql set search_path = '' as $$
  update public.signalements set photo = null where photo is not null and recu < now() - interval '90 days';
  delete from public.signalements where recu < now() - interval '1 year';
$$;
revoke all on function public.menage_signalements() from public, anon, authenticated;
-- chaque nuit (extension pg_cron, présente chez Supabase ; absente du Postgres de test)
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('menage-signalements', '17 3 * * *', 'select public.menage_signalements()');
  end if;
end $$;
