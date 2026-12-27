-- Comptes des familles de la version vendue (backlog BIZ-03, choix de Glums du 22/12/2026 : Supabase hébergé en Europe).
-- À coller dans Supabase › SQL Editor, une fois, sur un projet neuf. Voir LISEZMOI.md.
--
-- Principe (BIZ-04, choix de Glums du 22/12/2026) :
--   - un compte = une famille, ouvert par l'e-mail d'un parent (code à 6 chiffres reçu par e-mail, pas de mot de passe) ;
--   - les enfants n'ont pas de compte : leur progression est dans les clés de la famille (devoirs.@<id>.…, PAR-02) ;
--   - on garde le prénom ou le pseudonyme que le parent tape, jamais de photo, de date de naissance ni de voix ;
--   - chaque famille ne lit et n'écrit que ses propres lignes (Row Level Security) ;
--   - une famille peut effacer son compte elle-même, à tout moment ;
--   - les achats sont définitifs et valent pour toute la famille (BIZ-16, choix de Glums du 27/12/2026 : chaque classe
--     s'achète une fois, ou un pack jusqu'au CM2) ; ils se retrouvent sur chaque appareil à la connexion (BIZ-21) ;
--   - un compte resté 2 ans sans connexion ni synchronisation n'est plus effacé : il est mis en archive (choix de Glums du
--     27/12/2026, recommandation de la CNIL du 18/09/2025 sur les contenus numériques achetés). Le parent est prévenu
--     un mois avant ; l'e-mail, les achats et la progression sont gardés hors de portée de l'app, les sauvegardes sont
--     effacées, et tout revient à la connexion suivante.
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

-- 5. Les achats (BIZ-16, BIZ-21) : écrits seulement par le serveur qui reçoit les reçus d'Apple, de Google ou du paiement
--    web (clé service_role, jamais dans l'app) ; chaque famille lit les siens. Un achat vaut pour toute la famille.
--    produit : « classe:CP » (une classe) ou « pack:CE1 » (de cette classe jusqu'au CM2) ; (source, ref) = le reçu, unique.
create table if not exists public.achats (
  owner uuid not null references auth.users (id) on delete cascade,
  produit text not null check (produit ~ '^(classe|pack):(CP|CE1|CE2|CM1|CM2)$'),
  source text not null check (source in ('apple', 'google', 'web')),
  ref text not null check (char_length(ref) between 1 and 200),
  achete_le timestamptz not null default now(),
  primary key (source, ref)
);
create index if not exists achats_owner on public.achats (owner);
alter table public.achats enable row level security;
drop policy if exists achats_famille on public.achats;
create policy achats_famille on public.achats for select to authenticated using (owner = auth.uid());
revoke all on public.achats from anon, authenticated;
grant select on public.achats to authenticated;

-- les classes ouvertes par les achats de la famille connectée, dans l'ordre de l'école
create or replace function public.mes_classes() returns text[]
  language sql stable security invoker set search_path = '' as $$
  with ordre(c, i) as (values ('CP', 1), ('CE1', 2), ('CE2', 3), ('CM1', 4), ('CM2', 5)),
       a as (select split_part(produit, ':', 1) as genre, (select i from ordre where c = split_part(produit, ':', 2)) as i
               from public.achats where owner = auth.uid())
  select coalesce(array_agg(o.c order by o.i), '{}') from ordre o
   where exists (select 1 from a where (a.genre = 'classe' and a.i = o.i) or (a.genre = 'pack' and o.i >= a.i));
$$;
revoke all on function public.mes_classes() from public, anon;
grant execute on function public.mes_classes() to authenticated;

-- 6. Conservation (choix de Glums du 27/12/2026) : un compte sans connexion ni synchronisation depuis 2 ans est archivé.
--    L'archive : la progression passe dans kv_archive (aucun droit pour l'app), les sauvegardes sont effacées, l'e-mail et
--    les achats restent. reactiver_mon_compte(), appelé par l'app à chaque connexion, remet la progression en place.
create table if not exists public.kv_archive (
  owner uuid not null references auth.users (id) on delete cascade,
  k text not null, v text, t bigint not null default 0, updated_at timestamptz not null,
  primary key (owner, k)
);
alter table public.kv_archive enable row level security;
revoke all on public.kv_archive from anon, authenticated;

create table if not exists public.comptes_etat (
  owner uuid primary key references auth.users (id) on delete cascade,
  prevenu_le timestamptz,     -- e-mail « votre compte sera archivé dans un mois » envoyé
  archive_le timestamptz      -- null : compte actif
);
alter table public.comptes_etat enable row level security;
revoke all on public.comptes_etat from anon, authenticated;

-- dernière activité d'un compte : connexion, synchronisation ou création, la plus récente
create or replace function public.derniere_activite(u uuid) returns timestamptz
  language sql stable security definer set search_path = '' as $$
  select greatest(us.created_at, coalesce(us.last_sign_in_at, us.created_at),
                  coalesce((select max(updated_at) from public.kv where owner = u), us.created_at))
    from auth.users us where us.id = u;
$$;
revoke all on function public.derniere_activite(uuid) from public, anon, authenticated;

-- les parents à prévenir (23 mois sans activité, pas encore prévenus) : lu par l'envoi d'e-mails, qui appelle ensuite
-- compte_prevenu(id). Seulement avec la clé service_role.
create or replace function public.comptes_a_prevenir() returns table (id uuid, email text)
  language sql stable security definer set search_path = '' as $$
  select u.id, u.email from auth.users u left join public.comptes_etat e on e.owner = u.id
   where public.derniere_activite(u.id) < now() - interval '23 months'
     and e.prevenu_le is null and e.archive_le is null;
$$;
revoke all on function public.comptes_a_prevenir() from public, anon, authenticated;
create or replace function public.compte_prevenu(u uuid) returns void
  language sql security definer set search_path = '' as $$
  insert into public.comptes_etat (owner, prevenu_le) values (u, now())
    on conflict (owner) do update set prevenu_le = excluded.prevenu_le;
$$;
revoke all on function public.compte_prevenu(uuid) from public, anon, authenticated;

create or replace function public.archiver_comptes_inactifs() returns integer
  language plpgsql security definer set search_path = '' as $$
declare r record; n integer := 0;
begin
  for r in select u.id from auth.users u left join public.comptes_etat e on e.owner = u.id
            where e.archive_le is null and public.derniere_activite(u.id) < now() - interval '24 months' loop
    insert into public.kv_archive (owner, k, v, t, updated_at) select owner, k, v, t, updated_at from public.kv where owner = r.id
      on conflict (owner, k) do update set v = excluded.v, t = excluded.t, updated_at = excluded.updated_at;
    delete from public.kv where owner = r.id;
    delete from public.sauvegardes where owner = r.id;
    insert into public.comptes_etat (owner, archive_le) values (r.id, now())
      on conflict (owner) do update set archive_le = excluded.archive_le;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.archiver_comptes_inactifs() from public, anon, authenticated;

-- appelé par l'app après chaque connexion : remet la progression archivée ; une clé écrite entre-temps par un appareil
-- garde sa valeur plus récente. Renvoie true si le compte était archivé.
create or replace function public.reactiver_mon_compte() returns boolean
  language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); was boolean;
begin
  if me is null then raise exception 'non connecté'; end if;
  select archive_le is not null into was from public.comptes_etat where owner = me;
  insert into public.kv (owner, k, v, t) select owner, k, v, t from public.kv_archive where owner = me
    on conflict (owner, k) do nothing;
  delete from public.kv_archive where owner = me;
  update public.comptes_etat set archive_le = null, prevenu_le = null where owner = me;
  return coalesce(was, false);
end $$;
revoke all on function public.reactiver_mon_compte() from public, anon;
grant execute on function public.reactiver_mon_compte() to authenticated;

-- l'ancienne règle (effacer après 12 mois) n'existe plus
drop function if exists public.effacer_comptes_inactifs();

-- chaque nuit à 3 h 17 (UTC). pg_cron s'active dans Supabase › Database › Extensions (ou Integrations › Cron).
-- Sans pg_cron (test local), cette partie est sautée.
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    if exists (select 1 from cron.job where jobname = 'effacer-comptes-inactifs') then perform cron.unschedule('effacer-comptes-inactifs'); end if;
    perform cron.schedule('archiver-comptes-inactifs', '17 3 * * *', 'select public.archiver_comptes_inactifs()');
  end if;
end $$;
