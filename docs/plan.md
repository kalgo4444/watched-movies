# Watched Movies — Implementation Plan

> For AI agent: execute tasks in order. Each task ends with a verification step and a commit. Don't add features not listed.

**Goal:** Personal "watched movies" diary. User logs in (email+password), searches TMDB, marks movies as watched with date + personal rating, views them on `/movies`.

**Stack:** Next.js (latest, App Router) · TypeScript · FSD · Tailwind + shadcn/ui · axios · Supabase (Auth + Postgres) · TMDB API v3.

---

## Design decisions (fixes to original idea)

1. **"Wishlist" → "Watched".** Original spec mixes both. One list only: `watched_movies`. The toggle on `/movies/[id]` = "Mark as watched / Remove".
2. **Watched needs data:** `watched_at` (date, default today) and `my_rating` (1–10, optional). Adding opens a small dialog (date picker + rating), not a blind toggle.
3. **Two ratings shown:** TMDB rating (`vote_average`) and my rating. Labeled separately.
4. **TMDB key stays on the server.** Never `NEXT_PUBLIC_`. axios is used only in server code (Server Components / Server Actions).
5. **Store a movie snapshot** (title, poster_path, release_date, vote_average) in Supabase → `/movies` renders without N TMDB calls.
6. **Auth protection:** `@supabase/ssr` + Next middleware (`proxy.ts` in Next 16; `middleware.ts` on older). Plus Row Level Security so users only see their own rows.
7. **Routes:** `/login`, `/register` (public); `/movies`, `/movies/[id]`, `/search` (protected). `/` → redirect to `/movies`.
8. After adding from `/search` → `router.push('/movies')` (as requested).
9. Search uses URL param `?q=` (shareable, works with Server Components), debounced input.

---

## FSD structure

```
src/
  app/                       # Next routing only (thin)
    (auth)/login/page.tsx
    (auth)/register/page.tsx
    (protected)/layout.tsx   # header + logout
    (protected)/movies/page.tsx
    (protected)/movies/[id]/page.tsx
    (protected)/search/page.tsx
    layout.tsx
  proxy.ts                   # auth guard (root of src)
  views/                     # FSD "pages" layer (renamed: Next reserves pages/)
    movies-list/  movie-details/  search/  login/  register/
  widgets/
    header/  movie-grid/
  features/
    auth/          (login-form, register-form, logout-button, actions.ts)
    search-movies/ (search-input)
    toggle-watched/(watched-button, watched-dialog, actions.ts)
  entities/
    movie/         (model/types.ts, ui/movie-card.tsx, api/tmdb.ts)
    watched/       (model/types.ts, api/watched.ts)
  shared/
    api/tmdb-client.ts       # axios instance
    lib/supabase/server.ts, client.ts, middleware.ts
    config/env.ts
    ui/                      # shadcn components
```

Import rule: `app → views → widgets → features → entities → shared` (only downward).

---

## Task 1: Project setup

- `npx create-next-app@latest movie-diary --ts --tailwind --app --src-dir --eslint`
- `npx shadcn@latest init`; add: `button card input label dialog calendar popover badge skeleton sonner`
- `npm i axios @supabase/supabase-js @supabase/ssr date-fns`
- `.env.local`:
  ```
  NEXT_PUBLIC_SUPABASE_URL=
  NEXT_PUBLIC_SUPABASE_ANON_KEY=
  TMDB_API_KEY=          # v4 Read Access Token (Bearer)
  ```
- `shared/config/env.ts`: read + throw if missing.
- `next.config.ts`: `images.remotePatterns` → `image.tmdb.org`.
- **Verify:** `npm run dev` opens. Commit.

## Task 2: Supabase DB

SQL (Supabase SQL editor):

```sql
create table watched_movies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  tmdb_id int not null,
  title text not null,
  poster_path text,
  release_date date,
  vote_average numeric(3,1),
  my_rating smallint check (my_rating between 1 and 10),
  watched_at date not null default current_date,
  created_at timestamptz default now(),
  unique (user_id, tmdb_id)
);
alter table watched_movies enable row level security;
create policy "own rows" on watched_movies
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

- Supabase Auth: enable Email provider. Dev: turn off "Confirm email" (or handle confirm callback).
- **Verify:** table + policy exist. Commit SQL to `supabase/schema.sql`.

## Task 3: Supabase clients + auth guard

- `shared/lib/supabase/server.ts` → `createServerClient` with `cookies()`.
- `shared/lib/supabase/client.ts` → `createBrowserClient`.
- `shared/lib/supabase/middleware.ts` → `updateSession(request)` (official @supabase/ssr pattern; use `supabase.auth.getUser()`, not `getSession()`).
- `src/proxy.ts`: no user + protected path → redirect `/login`; user + `/login|/register` → redirect `/movies`. Matcher excludes `_next`, static, images.
- **Verify:** opening `/movies` logged out → `/login`. Commit.

## Task 4: Auth feature

- `features/auth/actions.ts` (Server Actions): `login`, `register`, `logout` with `supabase.auth.signInWithPassword / signUp / signOut`, then `redirect`.
- Forms: shadcn Input/Button, `useActionState` for errors, min password 6.
- `views/login`, `views/register` + links between them.
- `widgets/header`: nav (Movies, Search) + email + logout.
- **Verify:** register → lands on `/movies`; logout → `/login`. Commit.

## Task 5: TMDB layer

- `shared/api/tmdb-client.ts`: axios instance, `baseURL: https://api.themoviedb.org/3`, header `Authorization: Bearer ${TMDB_API_KEY}`, `import 'server-only'`.
- `entities/movie/api/tmdb.ts`:
  - `searchMovies(q, page=1)` → `/search/movie`
  - `getMovie(id)` → `/movie/{id}`
- `entities/movie/model/types.ts`: `MovieShort`, `MovieDetails`.
- Helper `posterUrl(path, size='w342')` with placeholder fallback.
- **Verify:** temporary log of a search result. Commit.

## Task 6: Watched entity + toggle feature

- `entities/watched/api/watched.ts` (server): `getWatchedList()` (order `watched_at desc`), `getWatchedByTmdbId(id)`.
- `features/toggle-watched/actions.ts`:
  - `addWatched({tmdbId, watchedAt, myRating})` → fetch snapshot via `getMovie`, insert, `revalidatePath('/movies')`.
  - `removeWatched(tmdbId)` → delete, revalidate.
- UI: `WatchedButton` — if watched: "✓ Watched · Remove"; else opens `WatchedDialog` (Calendar date, rating 1–10 select). Prop `redirectTo?: string` → after add, `router.push`.
- Toasts via sonner.
- **Verify:** add/remove works, duplicate blocked by unique. Commit.

## Task 7: `/movies` page

- `entities/movie/ui/movie-card.tsx`: poster (`next/image`), title, year, TMDB rating badge; optional slot for `my_rating` + `watched_at` ("Watched: 12 Nov 2026"). Whole card is `Link` to `/movies/{tmdb_id}`.
- `widgets/movie-grid`: responsive grid (2/3/4/5 cols).
- `views/movies-list`: server component, `getWatchedList()`; empty state with link to `/search`. Show total count.
- `loading.tsx` with Skeletons.
- **Verify:** watched movies render with date + both ratings. Commit.

## Task 8: `/movies/[id]` page

- Server: `getMovie(id)` + `getWatchedByTmdbId(id)` in `Promise.all`. `params` is a Promise in latest Next — `await params`.
- Show: backdrop/poster, title, year, runtime, genres, TMDB rating, overview, (if watched) my rating + date.
- `WatchedButton` (no redirect).
- `notFound()` on TMDB 404.
- **Verify:** works both for watched and unwatched movies. Commit.

## Task 9: `/search` page

- `features/search-movies/search-input.tsx`: client, debounce 400ms, updates `?q=` via `router.replace`.
- `views/search`: server, reads `searchParams.q` (await), calls `searchMovies`; renders `MovieGrid` of cards linking to `/movies/[id]`.
- Each card: `WatchedButton` with `redirectTo="/movies"` (click must not trigger card link: `e.preventDefault(); e.stopPropagation()`).
- Mark already-watched results (fetch user's tmdb_ids once, Set lookup).
- States: empty query hint, no results, loading (Suspense key=q).
- **Verify:** search → add → lands on `/movies` with new item. Commit.

## Task 10: Polish & checks

- `error.tsx` for protected group.
- `npm run lint && npm run build` clean.
- Manual test: two users don't see each other's data (RLS).
- TMDB attribution in footer (required by TMDB terms).
- Commit.

---

## Out of scope (don't build)

Wishlist separate from watched, social features, pagination beyond page 1 of search (add later if needed), OAuth.
