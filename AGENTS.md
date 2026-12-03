# AGENTS.md

Personal watched-movies diary: Next.js 16 App Router, Supabase (auth + Postgres), TMDB API.

This Next.js version may differ from your training data: read the relevant guide in `node_modules/next/dist/docs/` before using a Next API.

## Commands

Bun is the package manager. `bun run dev` starts the dev server. Verify with:

- `bun run lint`: Biome lint + import order, then Prettier check. Prettier formats (`bun run format`); Biome's formatter is off.
- `bunx tsc --noEmit`
- `bun run test` (not `bun test`): Vitest + React Testing Library, `*.test.ts(x)` next to the code. `async` Server Components are not supported.
- `bun run build`: also catches Cache Components errors (see Rendering).
- Single test: `bun run test src/features/toggle-watched/model/input.test.ts -t 'rejects date'`
- On a fresh clone, run `bunx next typegen` before `tsc`: route types and `next-env.d.ts` are generated, not committed.

CI (`.github/workflows/ci.yml`) runs on pushes and PRs to `develop`, not `main`: lint, typegen, tsc, test, and a Docker build.

Env variables: `.env.example`. `TMDB_API_KEY` holds the v4 Read Access Token (sent as Bearer). `TMDB_BASE_URL` (optional, not in `.env.example`) overrides the TMDB API base URL.

Docker builds receive only the `NEXT_PUBLIC_*` values, so read `TMDB_API_KEY` at request time, never at module load. `docker compose` reads `.env`.

## Architecture

Feature-Sliced Design, imports go downward only: `app → views → widgets → features → entities → shared`. `views` is the FSD "pages" layer; `src/app` files only render a view. Import files by direct path (no barrel `index.ts`).

Slices split code into `ui/`, `model/`, `api/` and `lib/` segments; Server Actions live in `api/actions.ts`. shadcn components are generated into `src/shared/ui` (Base UI flavour, `base-nova`).

### Auth and data access

- Supabase runs server-side only (no browser client), so session cookies are `httpOnly` (`shared/lib/supabase/cookie-options.ts`).
- `src/proxy.ts` (Next 16 middleware) refreshes the session and redirects. Every route except `/login` and `/register` is protected.
- Verify the user again next to protected work, using the helpers in `shared/lib/supabase/`: `requireUser()` in views that call TMDB, `getSignedInClient()` in Server Actions, `getCurrentUser()` where UI only shows the user. All three share one React `cache()`d Supabase Auth call per render.
- Queries on `watched_movies` rely on RLS to scope rows to the user; `user_id` defaults to `auth.uid()`, so queries and inserts leave it out.
- Server Actions are public endpoints: parse arguments from `unknown` (see `features/toggle-watched/model/input.ts`), return a result object with a generic error message, and log only `error.code`.
- Mutations call `revalidatePath('/movies', 'layout')`, which also covers `/movies/[id]`.
- `watched_movies` stores a movie snapshot, so `/movies` needs no TMDB calls. The snapshot is fetched server-side on insert, never taken from the client.

### TMDB

- Called only from the server through `shared/api/tmdb-client.ts`, whose interceptor strips the Authorization header from errors.
- `searchMovies` and `getMovie` (`entities/movie/api/tmdb.ts`) use `'use cache'`: entries are shared across requests and users, and dedupe `generateMetadata` with the page.
- A `'use cache'` function reads only its arguments: keep cookies, headers and Supabase outside it and pass request data in, so one user's data never lands in a shared entry.

### Database

No migration tool; SQL is run by hand in the Supabase SQL editor. `supabase/schema.sql` creates a fresh database; `supabase/hardening.sql` and `supabase/revoke-update.sql` upgrade one created from an older schema. A schema change needs both an updated `schema.sql` and an upgrade script, and the user must be told to run it.

### Rendering

`next.config.ts` enables `cacheComponents`, `partialPrefetching` and the React Compiler.

- Request-time data (`params`, `searchParams`, cookies, Supabase) sits under a `<Suspense>` boundary or a route `loading.tsx`, or the build fails.
- `createClient()` awaits `connection()` because supabase-js reads `Date.now()`.
- `usePathname` is request-time data on dynamic routes, so it needs `<Suspense>` too (see `widgets/header/header.tsx`).

### Preserved client state

Cache Components keeps a left route mounted but hidden (React `<Activity>`): state and form values survive, and effects re-run on return.

- Trigger navigation and toasts from event handlers or actions; an effect that does so fires again on return (see `features/search-movies/ui/search-input.tsx`, `features/auth/ui/register-form.tsx`).
- Reset state that should not survive in a `useLayoutEffect` cleanup (see `features/auth/ui/auth-form.tsx`).
- A form `action` prop clears the fields after submit; `auth-form.tsx` dispatches from `onSubmit` to keep them.
- Hidden routes stay in the DOM, so browser tests target visible elements.

### Styling

- Tailwind v4 runs through the `@tailwindcss/turbopack` loader (no PostCSS config); theme lives in `src/app/globals.css`.
- Touch targets grow on phones with `max-sm:` classes (e.g. `max-sm:h-10` on buttons and inputs); give new buttons the same.

### Security headers

The CSP in `next.config.ts` allows same-origin resources only. TMDB images work because `next/image` proxies them; any other external script, image or browser fetch needs a CSP change.

## Docs

`docs/plan.md` is the original build plan, useful for product scope and out-of-scope items. Where it disagrees with the code, the code is right.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
