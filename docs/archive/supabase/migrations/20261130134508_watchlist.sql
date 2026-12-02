create table public.watchlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tmdb_id integer not null check (tmdb_id > 0),
  media_type text not null check (media_type in ('movie', 'tv')),
  added_at timestamptz not null default now(),
  constraint watchlist_user_title_unique unique (user_id, tmdb_id, media_type)
);

alter table public.watchlist enable row level security;

grant select, delete on public.watchlist to authenticated;
grant insert (user_id, tmdb_id, media_type) on public.watchlist to authenticated;
