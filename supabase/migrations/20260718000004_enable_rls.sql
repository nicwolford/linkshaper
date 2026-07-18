alter table profiles enable row level security;
alter table links enable row level security;

-- Profiles: owner can read/write their own row; anyone can read public-facing fields
create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);

-- Links: owner has full CRUD; public can read active links for any profile
create policy "Active links are viewable by everyone"
  on links for select using (is_active = true);

create policy "Owners can view all their own links"
  on links for select using (auth.uid() = profile_id);

create policy "Owners can manage their own links"
  on links for insert with check (auth.uid() = profile_id);

create policy "Owners can update their own links"
  on links for update using (auth.uid() = profile_id);

create policy "Owners can delete their own links"
  on links for delete using (auth.uid() = profile_id);
