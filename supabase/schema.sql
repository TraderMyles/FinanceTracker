create table if not exists transactions (
  id          uuid primary key default gen_random_uuid(),
  date        date not null,
  description text not null,
  amount      numeric not null,
  category    text,
  source      text not null,
  created_at  timestamptz default now()
);
