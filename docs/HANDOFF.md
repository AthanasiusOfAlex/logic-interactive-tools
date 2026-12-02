# Handoff

**Updated:** 2026-12-02 · **Branch:** `main` (merged from `phase-1-cuadro`) · **Last commit:** "Add the Wrangler config so Cloudflare deploys the static build" (see `git log -1`)

## Where we are

Phase 1 is built, verified and QA'd (M0–M9, and the QA half of M10). `npm run verify` passes (60 tests). The user has approved the look and all Spanish wording. `main` is pushed to GitHub. What remains is a successful Cloudflare deploy.

## Done and verified

- **M0–M9**: working system, scaffold, design system and shell, logic core, Spanish content, the square diagram, Construir, Inferir, progress tracking, explore mode. See `ROADMAP.md`.
- **M10 QA** (2026-12-02):
  - No horizontal overflow at 320 px on any page.
  - Keyboard only: logical tab order, skip link, arrow keys in choice groups, visible focus; a full exercise can be done without a pointer, and focus follows the selection to the next corner.
  - Production build (`npm run preview`): all pages and deep links return 200, unknown URLs get a Spanish 404 page with status 404, exercises work in the built bundle.
  - Build output: seven pages plus `404.html`, `_headers` (noindex), `robots.txt`, about 1 MB.

## In progress

Release. `main` is pushed to `origin` (the repository is public and MIT-licensed). The user connected the repository in Cloudflare, which created a **Worker** named `logic-interactive-tools` (Workers Builds: build `npm run build`, deploy `npx wrangler deploy`), not a Pages project.

The first build (commit e46e364) failed in the deploy step: with no Wrangler config in the repository, `wrangler deploy` tried to configure the project for SvelteKit's Cloudflare adapter and broke the build ("Types file not found at worker-configuration.d.ts"). Fix: `wrangler.jsonc`, which deploys `build/` as static assets. Checked locally with `npx wrangler deploy --dry-run` and `npx wrangler dev` (pages and deep links 200, unknown URL 404, `X-Robots-Tag: noindex, nofollow` on every response). **The fix is committed but not pushed.**

## Next actions

1. **Push `main`** when the user gives the go-ahead; the push triggers a new Cloudflare build.
2. **Check the build and the live site:** the build log is in the Cloudflare dashboard (Workers & Pages → `logic-interactive-tools` → Deployments). On the live URL check the home page, `/cuadro/inferir` opened directly, an unknown URL (404 page), and that `curl -I <url>` shows `X-Robots-Tag: noindex, nofollow`. Then tick M10 and put the URL in the course notes where 3.5 says "[insertar enlace]".
3. **Phase 2 (Reducción)** starts with its own planning session, on a new branch from `main`.

## Waiting on the user

- **Go-ahead to push** the Wrangler fix.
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
- The user asked for the push of 2026-12-02 explicitly. Later pushes still need the user's go-ahead (a push to `main` deploys once Cloudflare is connected).
- The copyright line in `LICENSE` uses the GitHub handle `AthanasiusOfAlex`; the user may want their own name there.
