-- Run once on a database created before schema.sql dropped the update grant (Supabase SQL editor).
-- Safe to run again.
revoke update on table watched_movies from authenticated;
