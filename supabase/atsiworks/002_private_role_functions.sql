-- Οι συναρτήσεις ρόλων χρειάζονται μόνο στις πολιτικές RLS· τις βγάζουμε από
-- το δημόσιο API (schema που δεν εκτίθεται στο REST).
create schema if not exists aw_private;
grant usage on schema aw_private to authenticated;

alter function public.aw_role() set schema aw_private;
alter function public.aw_is_editor() set schema aw_private;
alter function public.aw_is_admin() set schema aw_private;

create or replace function aw_private.aw_is_editor() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
     and aw_private.aw_role() in ('admin', 'editor')
$$;

create or replace function aw_private.aw_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
     and aw_private.aw_role() = 'admin'
$$;

revoke execute on function aw_private.aw_role(), aw_private.aw_is_editor(), aw_private.aw_is_admin() from public, anon;
grant execute on function aw_private.aw_role(), aw_private.aw_is_editor(), aw_private.aw_is_admin() to authenticated;
