create table plans (
  id text primary key,              -- 'member' | 'business' | 'pro'
  name text not null,
  link_limit integer,                -- null = unlimited
  price_cents integer default 0,
  features jsonb default '{}',       -- flags for future gating, e.g. {"custom_domain": false}
  created_at timestamptz default now()
);

insert into plans (id, name, link_limit, price_cents, features) values
  ('member', 'Member', 10, 0, '{}'),
  ('business', 'Business', null, 0, '{}'),  -- price TBD, not sold yet
  ('pro', 'Pro', null, 0, '{}');            -- price TBD, not sold yet
