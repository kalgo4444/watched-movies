# AGENTS.md

Personal watched-movies diary: Next.js 16 App Router, Supabase (auth + Postgres), TMDB API.

This Next.js version may differ from your training data: read the relevant guide in `node_modules/next/dist/docs/` before using a Next API.

## Commands

Package manager is Bun.

- `bun run dev` / `bun run build`
- `bun run lint` (Biome lint + Prettier check), `bun run format` (Prettier write)
- `bunx tsc --noEmit` (type check)
- There is no test runner.

Prettier (`.prettierrc`) formats; Biome only lints and organizes imports (its formatter is off).

Env variables are listed in `.env.example`. `TMDB_API_KEY` holds the v4 Read Access Token (sent as Bearer).

## Architecture

Feature-Sliced Design, imports go downward only: `app → views → widgets → features → entities → shared`. `views` is the FSD "pages" layer. `src/app` files only render a view. Import files by direct path (no barrel `index.ts`). shadcn components are generated into `src/shared/ui` (Base UI flavour, `base-nova`).

### Auth and data access

- Supabase is used server-side only; there is no browser client, so session cookies are `httpOnly` (`shared/lib/supabase/cookie-options.ts`).
- `src/proxy.ts` (Next 16 middleware) refreshes the session and redirects. Every route except `/login` and `/register` is protected.
- Verify the user again next to protected work: `requireUser()` in views that call TMDB, `getSignedInClient()` in Server Actions.
- Queries on `watched_movies` do not filter by `user_id`; RLS scopes rows to the user, and the column defaults to `auth.uid()`.
- Server Actions are public endpoints: parse arguments from `unknown` (see `features/toggle-watched/model/input.ts`), return a result object with a generic error message, and log only `error.code`.
- TMDB is called only from the server through `shared/api/tmdb-client.ts`, whose interceptor strips the Authorization header from errors.
- Mutations call `revalidatePath('/movies', 'layout')`, which also covers `/movies/[id]`.
- `getMovie` is wrapped in React `cache()` so `generateMetadata` and the page share one request.
- `watched_movies` stores a movie snapshot, so `/movies` needs no TMDB calls. The snapshot is fetched server-side on insert, never taken from the client.

### Database

No migration tool; SQL is run by hand in the Supabase SQL editor. `supabase/schema.sql` creates a fresh database; `supabase/hardening.sql` and `supabase/revoke-update.sql` upgrade one created from an older schema. A schema change needs both an updated `schema.sql` and an upgrade script, and the user must be told to run it.

### Rendering

`next.config.ts` enables `cacheComponents`, `partialPrefetching` and the React Compiler.

- Request-time data (`params`, `searchParams`, cookies, Supabase) must sit under a `<Suspense>` boundary or a route `loading.tsx`, or the build fails.
- `createClient()` awaits `connection()` because supabase-js reads `Date.now()`.
- `usePathname` is request-time data on dynamic routes, so it needs `<Suspense>` too (see `widgets/header/header.tsx`).

### Preserved client state

Cache Components keeps a left route mounted but hidden (React `<Activity>`): state and form values survive, and effects re-run on return.

- Trigger navigation and toasts from event handlers or actions; an effect that does so fires again on return (see `features/search-movies/search-input.tsx`, `features/auth/ui/register-form.tsx`).
- Reset state that should not survive in a `useLayoutEffect` cleanup (see `features/auth/ui/auth-form.tsx`).
- A form `action` prop clears the fields after submit; `auth-form.tsx` dispatches from `onSubmit` to keep them.
- Hidden routes stay in the DOM, so browser tests must target visible elements.

### Security headers

The CSP in `next.config.ts` allows same-origin resources only. TMDB images work because `next/image` proxies them; any other external script, image or browser fetch needs a CSP change.

Tailwind v4 runs through the `@tailwindcss/turbopack` loader (no PostCSS config); theme lives in `src/app/globals.css`.

## Docs

`docs/plan.md` is the original build plan, useful for product scope and out-of-scope items. Where it disagrees with the code, the code is right.
