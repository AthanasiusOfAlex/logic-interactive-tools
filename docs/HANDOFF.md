# Handoff

**Updated:** 2026-12-02 · **Branch:** `main` (merged from `phase-1-cuadro`) · **Last commit:** "Record the Phase 1 release" (see `git log -1`)

## Where we are

**Phase 1 is released.** The app is live on Cloudflare (a Worker named `logic-interactive-tools` serving the static build) and was checked on the live URL on 2026-12-02. `npm run verify` passes (60 tests). The user has approved the look and all Spanish wording.

The live URL is deliberately **not written anywhere in this repository**: the repository is public and the site is unlisted. Find it in the Cloudflare dashboard (Workers & Pages → `logic-interactive-tools`), or ask the user.

## Done and verified

- **M0–M9**: working system, scaffold, design system and shell, logic core, Spanish content, the square diagram, Construir, Inferir, progress tracking, explore mode. See `ROADMAP.md`.
- **M10 QA** (2026-12-02): no overflow at 320 px; a full exercise by keyboard alone; production build with deep links and a Spanish 404 page.
- **M10 release** (2026-12-02): `main` pushed; Cloudflare build of commit c6f747e succeeded. On the live site all seven pages return 200 (deep links included), an unknown URL returns 404 with the Spanish page, every response carries `X-Robots-Tag: noindex, nofollow`, fonts load, an Inferir exercise is generated, and the console is clean.

## How deployment works

- A push to `main` triggers Workers Builds: `npm run build`, then `npx wrangler deploy`, which uploads `build/` as configured in `wrangler.jsonc`.
- Pushes to other branches produce preview URLs, so a phase branch can be reviewed before merging.
- The first build (commit e46e364) failed because the repository had no Wrangler config: `wrangler deploy` then tried to set the project up for SvelteKit's Cloudflare adapter and broke the build. `wrangler.jsonc` fixed it.

## In progress

Nothing. One small commit is local and unpushed: explicit `workers_dev` / `preview_urls` in `wrangler.jsonc` (silences two deploy warnings) and these docs. It can go out with the next push.

## Next actions

1. **Phase 2 (Reducción)** starts with its own planning session, on a new branch from `main`. Sources: course notes 4.5 and `referencia-19-modos.md`; raw material in `laboratory/direct-reduction.html`. See the pointers in `DOCTRINE.md` and the open points in `DECISIONS.md`.
2. Optional, in the course repository (`../logic-mooc`): put the live URL where notes 3.5 say "[insertar enlace]". Ask the user first; that repository may be public too.

## Waiting on the user

- **GitHub Pages is switched on for the repository** (since June 2026, source: `main`, root). It publishes the repository's files, including the README and the old prototypes, at the account's `github.io` address, without noindex. It is not the app. The user may want to switch it off (GitHub → Settings → Pages).

## Gotchas

- **Verify with `npm run verify`.** Piping the individual commands through `tail` in an `&&` chain hid a type error once.
- **SvelteKit 3:** no `svelte.config.js` (adapter is in `vite.config.ts`); import with `#lib/...` and a `.js` suffix for TypeScript modules; internal links through `resolve()` from `$app/paths`, hrefs from content cast `as RouteId`.
- Exercises are generated in `onMount`, never during SSR (pages are prerendered). The store must not touch `localStorage` at module scope.
- Rule texts take `(given, target, value)`; only the contradictory rule uses `value`. The `pair()` helper writes «E e I».
- To read all 120 rendered sentences: `npx vitest run src/lib/content --silent=false`.
- A dev server may already be running on port 5173 (`.claude/launch.json`, name `dev`).
- The square is in course unit **3** (`../logic-mooc/course-notes/03-enunciacion/3.5-cuadro-oposiciones.md`), not unit 4.
- Local Node is v26; `.node-version` says 22 for Cloudflare. SvelteKit 3 requires Node 22.17 or later.
- The site is a Cloudflare **Worker with static assets** (`wrangler.jsonc`), not a Pages project. The Worker name in `wrangler.jsonc` must match the name in the dashboard. Never delete `wrangler.jsonc`: without it `wrangler deploy` reconfigures the project and fails.
- The Cloudflare build log can be read in the browser pane (the user is signed in to dash.cloudflare.com there). Cloudflare reports nothing back to GitHub.
- Unknown URLs get the top-level `404.html` (the adapter's `fallback: '404.html'`) through `not_found_handling: "404-page"`.
- **A push to `main` deploys to the live site.** Every push needs the user's go-ahead.
- The copyright line in `LICENSE` uses the GitHub handle `AthanasiusOfAlex`; the user may want their own name there.
