-- Run once on a database created from an older schema.sql (Supabase SQL editor).
-- Fails without changing anything if existing rows break a constraint.
begin;

alter table watched_movies
  add constraint tmdb_id_positive check (tmdb_id > 0),
  add constraint title_length check (char_length(title) <= 500),
  add constraint poster_path_format
    check (poster_path ~ '^/[A-Za-z0-9._-]{1,100}$');

alter policy "own rows" on watched_movies to authenticated;

revoke all on table watched_movies from anon;

commit;
