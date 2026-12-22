-- Comptes des familles de la version vendue (backlog BIZ-03, choix de Glums du 22/12/2026 : Supabase hébergé en Europe).
-- À coller dans Supabase › SQL Editor, une fois, sur un projet neuf. Voir LISEZMOI.md.
--
-- Principe (BIZ-04, choix de Glums du 22/12/2026) :
--   - un compte = une famille, ouvert par l'e-mail d'un parent (code à 6 chiffres reçu par e-mail, pas de mot de passe) ;
--   - les enfants n'ont pas de compte : leur progression est dans les clés de la famille (devoirs.@<id>.…, PAR-02) ;
--   - on garde le prénom ou le pseudonyme que le parent tape, jamais de photo, de date de naissance ni de voix ;
--   - chaque famille ne lit et n'écrit que ses propres lignes (Row Level Security) ;
--   - une famille peut effacer son compte elle-même, et un compte inactif depuis 12 mois est effacé chaque nuit
--     (en attendant l'abonnement : 12 mois sans aucune synchronisation = 12 mois après la fin de l'abonnement).
-- tools/test-comptes.mjs rejoue ce fichier sur un vrai Postgres, avec un faux schéma auth, et vérifie ces règles.

-- 1. La progression : une ligne par clé de l'app (exactement les clés localStorage « devoirs.… » de l'appareil).
create table if not exists public.kv (
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  k text not null check (k like 'devoirs.%' and char_length(k) <= 200),
  v text check (v is null or octet_length(v) <= 500000),   -- null : la clé a été retirée (les autres appareils l'effacent)
  t bigint not null default 0,                              -- heure du changement sur l'appareil (ms), pour départager
  updated_at timestamptz not null default clock_timestamp(),
  primary key (owner, k)
);
create index if not exists kv_owner_updated on public.kv (owner, updated_at);

-- l'heure de mise à jour vient toujours du serveur (les appareils demandent « ce qui a changé depuis »)
create or replace function public.kv_touch() returns trigger language plpgsql as $$
begin new.updated_at := clock_timestamp(); return new; end $$;
drop trigger if exists kv_touch on public.kv;
create trigger kv_touch before insert or update on public.kv for each row execute function public.kv_touch();

alter table public.kv enable row level security;
drop policy if exists kv_famille on public.kv;
create policy kv_famille on public.kv for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());
revoke all on public.kv from anon, authenticated;
grant select, insert, update on public.kv to authenticated;   -- pas de delete : une clé retirée garde sa ligne, v = null

-- 2. Le contenu des matières (content.json du dépôt privé devoirs-data), lu par les familles connectées,
--    écrit seulement par nous (clé service_role, jamais dans l'app). Une ligne : id = 'devoirs-content'.
create table if not exists public.contenu (
  id text primary key,
  v text not null,
  updated_at timestamptz not null default clock_timestamp()
);
drop trigger if exists contenu_touch on public.contenu;
create trigger contenu_touch before insert or update on public.contenu for each row execute function public.kv_touch();
alter table public.contenu enable row level security;
drop policy if exists contenu_lecture on public.contenu;
create policy contenu_lecture on public.contenu for select to authenticated using (true);
revoke all on public.contenu from anon, authenticated;
grant select on public.contenu to authenticated;


-- 3. Les sauvegardes de la progression (Espace parents › Restauration des sauvegardes ; avant de retirer un enfant,
--    PAR-02). Les 30 plus récentes de chaque famille sont gardées.
create table if not exists public.sauvegardes (
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nom text not null check (nom ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6}-[a-z-]{1,40}\.json$'),
  v text not null check (octet_length(v) <= 5000000),
  created_at timestamptz not null default now(),
  primary key (owner, nom)
);
alter table public.sauvegardes enable row level security;
drop policy if exists sauvegardes_famille on public.sauvegardes;
create policy sauvegardes_famille on public.sauvegardes for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());
revoke all on public.sauvegardes from anon, authenticated;
grant select, insert on public.sauvegardes to authenticated;
create or replace function public.sauvegardes_garder_30() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  delete from public.sauvegardes s where s.owner = new.owner and s.nom not in
    (select nom from public.sauvegardes where owner = new.owner order by nom desc limit 30);
  return null;
end $$;
drop trigger if exists sauvegardes_garder_30 on public.sauvegardes;
create trigger sauvegardes_garder_30 after insert on public.sauvegardes for each row execute function public.sauvegardes_garder_30();

-- 4. Effacer son compte (Espace parents › Compte › Supprimer) : le compte et toute la progression (cascade).
create or replace function public.supprimer_mon_compte() returns void
  language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'non connecté'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;

-- 5. Conservation : un compte sans aucune synchronisation depuis 12 mois est effacé (avec sa progression).
create or replace function public.effacer_comptes_inactifs() returns integer
  language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  delete from auth.users u
   where u.created_at < now() - interval '12 months'
     and not exists (select 1 from public.kv where kv.owner = u.id and kv.updated_at > now() - interval '12 months')
     and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '12 months';
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.effacer_comptes_inactifs() from public, anon, authenticated;

-- chaque nuit à 3 h 17 (UTC). pg_cron s'active dans Supabase › Database › Extensions (ou Integrations › Cron).
-- Sans pg_cron (test local), cette partie est sautée.
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('effacer-comptes-inactifs', '17 3 * * *', 'select public.effacer_comptes_inactifs()');
  end if;
end $$;
