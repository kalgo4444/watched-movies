create table watched_movies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  tmdb_id int not null constraint tmdb_id_positive check (tmdb_id > 0),
  title text not null constraint title_length check (char_length(title) <= 500),
  poster_path text constraint poster_path_format
    check (poster_path ~ '^/[A-Za-z0-9._-]{1,100}$'),
  release_date date,
  vote_average numeric(3,1),
  my_rating smallint check (my_rating between 1 and 10),
  watched_at date not null default current_date,
  created_at timestamptz default now(),
  unique (user_id, tmdb_id)
);

alter table watched_movies enable row level security;

create policy "own rows" on watched_movies
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

revoke all on table watched_movies from anon;

-- Table privileges for signed-in users; RLS above still limits them to their own rows.
-- No update: the app never edits a row, so the REST API shouldn't either.
grant select, insert, delete on table watched_movies to authenticated;
