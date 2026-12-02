-- Destek Eşleştirme: tablolar ve güvenlik kuralları
-- Supabase > SQL Editor'de bir kez çalıştırın.

create table if not exists public.ekip (
  email text primary key,
  ad text,
  eklendi timestamptz not null default now()
);

create table if not exists public.programlar (
  id text primary key,
  veri jsonb not null,
  guncellendi timestamptz not null default now(),
  guncelleyen text default (auth.jwt() ->> 'email')
);

create table if not exists public.musteriler (
  id uuid primary key default gen_random_uuid(),
  veri jsonb not null,
  olusturan text default (auth.jwt() ->> 'email'),
  olusturuldu timestamptz not null default now(),
  guncellendi timestamptz not null default now()
);

create table if not exists public.takipler (
  musteri_id uuid not null references public.musteriler(id) on delete cascade,
  program_id text not null references public.programlar(id) on delete cascade,
  asama text not null,
  guncellendi timestamptz not null default now(),
  guncelleyen text default (auth.jwt() ->> 'email'),
  primary key (musteri_id, program_id)
);

-- Giriş yapan kişi ekip listesinde mi?
create or replace function public.ekipte_mi()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.ekip e
    where lower(e.email) = lower(auth.jwt() ->> 'email')
  );
$$;

alter table public.ekip enable row level security;
alter table public.programlar enable row level security;
alter table public.musteriler enable row level security;
alter table public.takipler enable row level security;

-- Ekip tablosu: herkes yalnızca kendi satırını görür; değişiklik yalnızca Supabase panelinden.
drop policy if exists "kendi satiri" on public.ekip;
create policy "kendi satiri" on public.ekip for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

-- Diğer tablolar: yalnızca ekip üyeleri okur ve yazar.
drop policy if exists "ekip erisimi" on public.programlar;
create policy "ekip erisimi" on public.programlar for all to authenticated
  using (public.ekipte_mi()) with check (public.ekipte_mi());

drop policy if exists "ekip erisimi" on public.musteriler;
create policy "ekip erisimi" on public.musteriler for all to authenticated
  using (public.ekipte_mi()) with check (public.ekipte_mi());

drop policy if exists "ekip erisimi" on public.takipler;
create policy "ekip erisimi" on public.takipler for all to authenticated
  using (public.ekipte_mi()) with check (public.ekipte_mi());

-- Ekip üyeleri: kendi e-postalarınızı yazın (Authentication > Users'ta açtığınız hesaplarla aynı olmalı).
-- insert into public.ekip (email, ad) values
--   ('sizin@eposta.com', 'Behnan'),
--   ('ekip2@eposta.com', 'Ekip arkadaşı 2'),
--   ('ekip3@eposta.com', 'Ekip arkadaşı 3');
