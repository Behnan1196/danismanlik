-- Hızlı soru kayıtları (telefonla gelen ilk talepler)
create table if not exists public.sorular (
  id uuid primary key default gen_random_uuid(),
  soru text not null,
  arayan text,
  iletisim text,
  referans text,
  profil jsonb not null default '{}'::jsonb,
  oneriler text[] not null default '{}',
  musteri_id uuid references public.musteriler(id) on delete set null,
  olusturan text default (auth.jwt() ->> 'email'),
  olusturuldu timestamptz not null default now()
);

alter table public.sorular enable row level security;

drop policy if exists "ekip erisimi" on public.sorular;
create policy "ekip erisimi" on public.sorular for all to authenticated
  using (public.ekipte_mi()) with check (public.ekipte_mi());
