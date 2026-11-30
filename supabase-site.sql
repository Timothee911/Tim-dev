-- ============================================================
--  Base de données du site Tim-dev (Supabase)
--  À coller UNE FOIS dans Supabase : SQL Editor > New query > Run.
--  Ne touche pas à la table « players » du jeu d'échecs.
-- ============================================================

-- 1. Profils : un pseudo par compte
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  pseudo     text check (pseudo is null or char_length(pseudo) between 2 and 24),
  created_at timestamptz not null default now()
);

-- 2. Favoris : les jeux que chaque compte a mis en cœur
create table if not exists public.favorites (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  game       text not null check (char_length(game) between 1 and 80),
  created_at timestamptz not null default now(),
  primary key (user_id, game)
);

-- 3. Sécurité : chacun ne voit et ne modifie QUE ses propres lignes
alter table public.profiles  enable row level security;
alter table public.favorites enable row level security;

drop policy if exists "profil : lecture"       on public.profiles;
drop policy if exists "profil : création"      on public.profiles;
drop policy if exists "profil : modification"  on public.profiles;
create policy "profil : lecture"      on public.profiles for select using (auth.uid() = id);
create policy "profil : création"     on public.profiles for insert with check (auth.uid() = id);
create policy "profil : modification" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "favoris : lecture"      on public.favorites;
drop policy if exists "favoris : ajout"        on public.favorites;
drop policy if exists "favoris : suppression"  on public.favorites;
create policy "favoris : lecture"     on public.favorites for select using (auth.uid() = user_id);
create policy "favoris : ajout"       on public.favorites for insert with check (auth.uid() = user_id);
create policy "favoris : suppression" on public.favorites for delete using (auth.uid() = user_id);

grant select, insert, update on public.profiles  to authenticated;
grant select, insert, delete on public.favorites to authenticated;

-- 4. Statistiques publiques (aucune donnée personnelle) pour l'admin du site
create or replace function public.site_stats()
returns json
language sql
security definer
set search_path = public
as $$
  select json_build_object(
    'comptes', (select count(*) from public.profiles),
    'favoris', coalesce((select json_object_agg(game, n) from (select game, count(*) n from public.favorites group by game) t), '{}'::json)
  );
$$;
revoke all on function public.site_stats() from public;
grant execute on function public.site_stats() to anon, authenticated;

-- 5. Sauvegardes en ligne : la progression de chaque jeu, par compte
create table if not exists public.saves (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  game       text not null check (char_length(game) between 1 and 80),
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) < 1000000),
  updated_at timestamptz not null default now(),
  primary key (user_id, game)
);
alter table public.saves enable row level security;
drop policy if exists "sauvegardes : lecture"      on public.saves;
drop policy if exists "sauvegardes : ajout"        on public.saves;
drop policy if exists "sauvegardes : modification" on public.saves;
create policy "sauvegardes : lecture"      on public.saves for select using (auth.uid() = user_id);
create policy "sauvegardes : ajout"        on public.saves for insert with check (auth.uid() = user_id);
create policy "sauvegardes : modification" on public.saves for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.saves to authenticated;

-- 6. Photos de profil : dossier « avatars » (public en lecture), chacun n'écrit que dans SON dossier
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 524288, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 524288, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "avatars : lecture"      on storage.objects;
drop policy if exists "avatars : envoi"        on storage.objects;
drop policy if exists "avatars : remplacement" on storage.objects;
drop policy if exists "avatars : suppression"  on storage.objects;
create policy "avatars : lecture"      on storage.objects for select to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars : envoi"        on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars : remplacement" on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars : suppression"  on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- 7. Classement de Galactic Casino
--    Lu dans les sauvegardes en ligne : seuls le pseudo et les records du casino sortent, rien d'autre.
create or replace function public.try_jsonb(t text) returns jsonb language plpgsql immutable as $$
begin return t::jsonb; exception when others then return null; end $$;

create or replace function public.galactic_leaderboard(p_sort text default 'win', p_limit int default 20)
returns table(rang bigint, pseudo text, meilleur_gain numeric, meilleur_mult numeric, niveau int, succes int, moi boolean)
language sql stable security definer set search_path = public
as $$
  with g as (
    select sv.user_id, public.try_jsonb(sv.data->>'gc_prog') j
    from public.saves sv where sv.game = 'galactic-casino'
  ), v as (
    select user_id,
      least(case when jsonb_typeof(j->'bestWin')  = 'number' then (j->>'bestWin')::numeric  else 0 end, 1e9) w,
      least(case when jsonb_typeof(j->'bestMult') = 'number' then (j->>'bestMult')::numeric else 0 end, 1e7) m,
      least(case when jsonb_typeof(j->'lvl')      = 'number' then (j->>'lvl')::numeric      else 1 end, 10000)::int l,
      case when jsonb_typeof(j->'ach') = 'array' then jsonb_array_length(j->'ach') else 0 end a,
      case when jsonb_typeof(j->'rounds') = 'number' then (j->>'rounds')::numeric else 0 end r
    from g where j is not null
  )
  select row_number() over (order by case p_sort when 'mult' then v.m when 'level' then v.l::numeric when 'ach' then v.a::numeric else v.w end desc, v.r desc),
         coalesce(nullif(p.pseudo, ''), 'Joueur'), round(v.w, 2), round(v.m, 2), v.l, v.a, v.user_id = auth.uid()
  from v left join public.profiles p on p.id = v.user_id
  where v.r > 0
  order by 1
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
$$;
revoke all on function public.galactic_leaderboard(text, int) from public;
grant execute on function public.galactic_leaderboard(text, int) to anon, authenticated;
