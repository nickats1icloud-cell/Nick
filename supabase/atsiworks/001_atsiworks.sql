-- AtsiWorks: περιεχόμενο του site + admin.
-- Δημόσια ανάγνωση για όλους· εγγραφή μόνο από μέλη (aw_members) που έχουν
-- συνδεθεί με 2FA (aal2). Το πρώτο account που θα γραφτεί γίνεται admin·
-- όλα τα επόμενα χρειάζονται πρόσκληση (aw_invites), αλλιώς δεν παίρνουν ρόλο.

-- ── Πίνακες ────────────────────────────────────────────────────────────────
create table public.aw_cars (
  id text primary key,
  name text not null,
  chassis text not null,
  era text,
  jp text,
  paint text not null default '#888888',
  tagline text,
  engine text,
  power text,
  gearbox text,
  mods text,
  story text,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.aw_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date date not null,
  place text,
  summary text,
  created_at timestamptz not null default now()
);

create table public.aw_photos (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  caption text,
  car_id text references public.aw_cars (id) on delete set null,
  event_id uuid references public.aw_events (id) on delete cascade,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create index aw_photos_car_idx on public.aw_photos (car_id);
create index aw_photos_event_idx on public.aw_photos (event_id);

create table public.aw_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.aw_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create table public.aw_invites (
  email text primary key check (email = lower(email)),
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

-- ── Ρόλοι ──────────────────────────────────────────────────────────────────
-- security definer: διαβάζουν το aw_members χωρίς να περνούν από το RLS του.
create function public.aw_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.aw_members where user_id = (select auth.uid())
$$;

-- Επεξεργαστής/admin ΚΑΙ σύνδεση με 2FA.
create function public.aw_is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
     and public.aw_role() in ('admin', 'editor')
$$;

create function public.aw_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
     and public.aw_role() = 'admin'
$$;

-- Νέος λογαριασμός → μέλος, αν έχει πρόσκληση ή αν είναι ο πρώτος.
create function public.aw_on_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  inv_role text;
begin
  select role into inv_role from public.aw_invites where email = lower(new.email);
  if inv_role is not null then
    insert into public.aw_members (user_id, email, role) values (new.id, lower(new.email), inv_role);
    delete from public.aw_invites where email = lower(new.email);
  elsif not exists (select 1 from public.aw_members) then
    insert into public.aw_members (user_id, email, role) values (new.id, lower(new.email), 'admin');
  end if;
  return new;
end;
$$;
create trigger aw_on_signup after insert on auth.users
  for each row execute function public.aw_on_signup();

-- Κανένας admin δεν μένει χωρίς admin: ο τελευταίος admin δεν αφαιρείται/υποβιβάζεται.
create function public.aw_keep_one_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'admin'
     and (tg_op = 'DELETE' or new.role <> 'admin')
     and (select count(*) from public.aw_members where role = 'admin') <= 1 then
    raise exception 'Πρέπει να μείνει τουλάχιστον ένας admin.';
  end if;
  return coalesce(new, old);
end;
$$;
create trigger aw_keep_one_admin before update or delete on public.aw_members
  for each row execute function public.aw_keep_one_admin();

create function public.aw_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger aw_cars_touch before update on public.aw_cars for each row execute function public.aw_touch();
create trigger aw_settings_touch before update on public.aw_settings for each row execute function public.aw_touch();

-- Οι συναρτήσεις δεν καλούνται απευθείας από ανώνυμους· οι triggers ποτέ από χρήστες.
revoke execute on function public.aw_role(), public.aw_is_editor(), public.aw_is_admin() from public, anon;
grant execute on function public.aw_role(), public.aw_is_editor(), public.aw_is_admin() to authenticated;
revoke execute on function public.aw_on_signup(), public.aw_keep_one_admin(), public.aw_touch() from public, anon, authenticated;

-- ── RLS ────────────────────────────────────────────────────────────────────
alter table public.aw_cars enable row level security;
alter table public.aw_events enable row level security;
alter table public.aw_photos enable row level security;
alter table public.aw_settings enable row level security;
alter table public.aw_members enable row level security;
alter table public.aw_invites enable row level security;

create policy "aw_cars read" on public.aw_cars for select to anon, authenticated using (true);
create policy "aw_cars write" on public.aw_cars for all to authenticated
  using ((select public.aw_is_editor())) with check ((select public.aw_is_editor()));

create policy "aw_events read" on public.aw_events for select to anon, authenticated using (true);
create policy "aw_events write" on public.aw_events for all to authenticated
  using ((select public.aw_is_editor())) with check ((select public.aw_is_editor()));

create policy "aw_photos read" on public.aw_photos for select to anon, authenticated using (true);
create policy "aw_photos write" on public.aw_photos for all to authenticated
  using ((select public.aw_is_editor())) with check ((select public.aw_is_editor()));

create policy "aw_settings read" on public.aw_settings for select to anon, authenticated using (true);
create policy "aw_settings write" on public.aw_settings for all to authenticated
  using ((select public.aw_is_editor())) with check ((select public.aw_is_editor()));

-- Κάθε μέλος βλέπει τον εαυτό του· ο admin (με 2FA) βλέπει και αλλάζει όλους.
create policy "aw_members read" on public.aw_members for select to authenticated
  using (user_id = (select auth.uid()) or (select public.aw_is_admin()));
create policy "aw_members admin update" on public.aw_members for update to authenticated
  using ((select public.aw_is_admin())) with check ((select public.aw_is_admin()));
create policy "aw_members admin delete" on public.aw_members for delete to authenticated
  using ((select public.aw_is_admin()));

create policy "aw_invites admin" on public.aw_invites for all to authenticated
  using ((select public.aw_is_admin())) with check ((select public.aw_is_admin()));

-- ── Φωτογραφίες (Storage) ──────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('atsiworks', 'atsiworks', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

-- Το remove() του Storage θέλει και SELECT στα αντικείμενα.
create policy "atsiworks photos select" on storage.objects for select to authenticated
  using (bucket_id = 'atsiworks');
create policy "atsiworks photos insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'atsiworks' and (select public.aw_is_editor()));
create policy "atsiworks photos update" on storage.objects for update to authenticated
  using (bucket_id = 'atsiworks' and (select public.aw_is_editor()));
create policy "atsiworks photos delete" on storage.objects for delete to authenticated
  using (bucket_id = 'atsiworks' and (select public.aw_is_editor()));

-- ── Αρχικά δεδομένα ────────────────────────────────────────────────────────
insert into public.aw_cars (id, name, chassis, era, jp, paint, tagline, sort) values
  ('ke70', 'Toyota Corolla', 'KE70', '1979–1987', 'カローラ', '#c4521d',
   'Boxy, light and rear-wheel drive. Old-school done right.', 1),
  ('eg5', 'Honda Civic', 'EG5', '1991–1995', 'シビック', '#3d5bb5',
   'Short wheelbase, high revs, all attitude.', 2),
  ('e36', 'BMW 3 Series Coupé', 'E36', '1990–2000', 'ビーエム', '#15171b',
   'Long hood, straight six energy, built to go sideways.', 3);

insert into public.aw_settings (key, value) values
  ('eyebrow', '"JDM · Euro · Garage culture"'),
  ('heroTitle', '"Built in the garage."'),
  ('heroSub', '"A KE70, an EG5 and an E36 — our cars, our builds and the events we take them to."'),
  ('socials', '{"instagram":"https://www.instagram.com/atsiworks/","tiktok":"https://www.tiktok.com/@atsiworks","facebook":"https://www.facebook.com/AtsiWorks/"}'),
  ('maintenance', '{"on":false,"message":"We are tuning the site. Back soon."}');
