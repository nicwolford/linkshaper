create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  bio text,
  avatar_url text,                   -- Supabase Storage path
  theme jsonb default '{
    "accent_color": "#000000",
    "background": "solid",
    "button_style": "rounded"
  }',
  plan_id text not null default 'member' references plans(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint username_format check (username ~ '^[a-z0-9_-]{3,30}$')
);

create index profiles_username_idx on profiles (lower(username));
