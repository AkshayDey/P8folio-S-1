-- =====================================================================
--  Portfolio site: database tables and security rules
--
--  How to run: Supabase dashboard -> SQL Editor -> New query ->
--  paste this whole file -> Run. It is safe to run more than once.
--
--  Every table has an English column and a Bangla column (_en / _bn).
--  If a Bangla value is left empty, the site shows the English text.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Content tables
-- ---------------------------------------------------------------------

create table if not exists public.practice_areas (
  id           bigint generated always as identity primary key,
  name_en      text not null check (char_length(name_en) <= 200),
  name_bn      text check (char_length(name_bn) <= 200),
  sort_order   int  not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now()
);

create table if not exists public.roles (
  id              bigint generated always as identity primary key,
  period_en       text not null check (char_length(period_en) <= 100),   -- e.g. 2024 - present
  period_bn       text check (char_length(period_bn) <= 100),
  title_en        text not null check (char_length(title_en) <= 300),
  title_bn        text check (char_length(title_bn) <= 300),
  organisation_en text check (char_length(organisation_en) <= 300),
  organisation_bn text check (char_length(organisation_bn) <= 300),
  sort_order      int  not null default 0,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now()
);

create table if not exists public.awards (
  id             bigint generated always as identity primary key,
  year_en        text not null check (char_length(year_en) <= 20),
  year_bn        text check (char_length(year_bn) <= 20),
  name_en        text not null check (char_length(name_en) <= 300),
  name_bn        text check (char_length(name_bn) <= 300),
  description_en text check (char_length(description_en) <= 1000),
  description_bn text check (char_length(description_bn) <= 1000),
  sort_order     int  not null default 0,
  is_published   boolean not null default true,
  created_at     timestamptz not null default now()
);

create table if not exists public.videos (
  id             bigint generated always as identity primary key,
  category_en    text check (char_length(category_en) <= 100),
  category_bn    text check (char_length(category_bn) <= 100),
  title_en       text not null check (char_length(title_en) <= 300),
  title_bn       text check (char_length(title_bn) <= 300),
  description_en text check (char_length(description_en) <= 1000),
  description_bn text check (char_length(description_bn) <= 1000),
  url            text not null check (url ~* '^https?://'),   -- only web links are accepted
  sort_order     int  not null default 0,
  is_published   boolean not null default true,
  created_at     timestamptz not null default now()
);

create table if not exists public.news (
  id           bigint generated always as identity primary key,
  source_en    text check (char_length(source_en) <= 200),    -- newspaper name and date
  source_bn    text check (char_length(source_bn) <= 200),
  headline_en  text not null check (char_length(headline_en) <= 400),
  headline_bn  text check (char_length(headline_bn) <= 400),
  summary_en   text check (char_length(summary_en) <= 1000),
  summary_bn   text check (char_length(summary_bn) <= 1000),
  url          text not null check (url ~* '^https?://'),
  sort_order   int  not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 2. Who is an admin
--    Only people listed here can add, edit or delete content.
--    The table has no policies, so the website cannot read it at all.
-- ---------------------------------------------------------------------

create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;


-- ---------------------------------------------------------------------
-- 3. Security rules for every content table
--    - Visitors (anon) can only read rows marked is_published.
--    - Admins can read, add, change and delete everything.
--    Supabase requires explicit GRANTs for new tables, so they are here too.
-- ---------------------------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array['practice_areas', 'roles', 'awards', 'videos', 'news'] loop
    execute format('alter table public.%I enable row level security', t);

    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);

    execute format('drop policy if exists "Visitors read published rows" on public.%I', t);
    execute format(
      'create policy "Visitors read published rows" on public.%I
         for select to anon, authenticated using (is_published)', t);

    execute format('drop policy if exists "Admins manage everything" on public.%I', t);
    execute format(
      'create policy "Admins manage everything" on public.%I
         for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end
$$;


-- ---------------------------------------------------------------------
-- 4. YOUR ADMIN EMAIL  (change the address, then run again)
--    Use the same email you will create in Authentication -> Users.
-- ---------------------------------------------------------------------

insert into public.admins (email)
values ('akshayshovo@gmail.com')
on conflict (email) do nothing;
