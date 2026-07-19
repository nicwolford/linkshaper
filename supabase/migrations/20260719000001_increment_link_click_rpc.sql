-- Fire-and-forget click tracking from the public (anonymous) profile page.
-- SECURITY DEFINER bypasses RLS to increment click_count only; no data is
-- returned and the caller can't read or modify anything else through it.
create or replace function increment_link_click(link_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update links set click_count = click_count + 1 where id = link_id;
end;
$$;

grant execute on function increment_link_click(uuid) to anon, authenticated;
