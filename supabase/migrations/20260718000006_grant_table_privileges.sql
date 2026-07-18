-- Local Supabase (and current hosted default) no longer auto-exposes tables created via
-- raw SQL migrations to the anon/authenticated Data API roles. RLS policies (see
-- 20260718000004_enable_rls.sql) narrow access further, but Postgres checks table-level
-- GRANTs before RLS is ever evaluated.

grant select on public.profiles to anon;
grant select, insert, update on public.profiles to authenticated;

grant select on public.links to anon;
grant select, insert, update, delete on public.links to authenticated;

grant select on public.plans to anon, authenticated;
