create table links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  url text not null,
  label text,                        -- optional override; falls back to detected platform name
  platform text default 'generic',   -- 'instagram' | 'x' | 'youtube' | 'tiktok' | 'linkedin' | 'github' | 'generic' | ...
  position integer not null,
  is_active boolean default true,
  click_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index links_profile_id_idx on links (profile_id, position);
