# Handoff

**Updated:** 2026-12-02 · **Branch:** `main` (merged from `phase-1-cuadro`) · **Last commit:** "Final QA: keyboard focus, 404 page, release notes" (see `git log -1`)

## Where we are

Phase 1 is built, verified and QA'd (M0–M9, and the QA half of M10). `npm run verify` passes (60 tests). The user has approved the look and all Spanish wording. What remains is the release itself: pushing `main` and connecting Cloudflare Pages.

## Done and verified

- **M0–M9**: working system, scaffold, design system and shell, logic core, Spanish content, the square diagram, Construir, Inferir, progress tracking, explore mode. See `ROADMAP.md`.
- **M10 QA** (2026-12-02):
  - No horizontal overflow at 320 px on any page.
  - Keyboard only: logical tab order, skip link, arrow keys in choice groups, visible focus; a full exercise can be done without a pointer, and focus follows the selection to the next corner.
  - Production build (`npm run preview`): all pages and deep links return 200, unknown URLs get a Spanish 404 page with status 404, exercises work in the built bundle.
  - Build output: seven pages plus `404.html`, `_headers` (noindex), `robots.txt`, about 1 MB.

## In progress

Release. `phase-1-cuadro` is merged into `main` locally. **Not pushed.**

## Next actions

1. **Push `main`** to GitHub once the user has decided about the repository's visibility (see "Waiting on the user").
2. **Connect Cloudflare Pages** (the user does this in their Cloudflare account):
   1. Cloudflare dashboard → **Workers & Pages** → **Create application** → at the bottom, the link to continue to Pages (**Get started** / **Continue to Pages**) → **Import an existing Git repository** → **GitHub** → select `logic-interactive-tools` → **Begin setup**.
   2. Production branch: `main`.
   3. Framework preset: **None**. Do not use the SvelteKit preset: it assumes another adapter and sets the output to `.svelte-kit/cloudflare`.
   4. Build command: `npm run build`. Build output directory: `build`.
   5. Node version comes from `.node-version` (22; SvelteKit 3 needs 22.17 or later, and Cloudflare's default is 22.x).
   6. Optional: Settings → Build → Branch control → set the preview branch to **None** to stop preview deployments for other branches.
3. **Check the live site:** home, `/cuadro/inferir` opened directly, an unknown URL gives the 404 page, and `curl -I <url>` shows `X-Robots-Tag: noindex, nofollow`. Then tick M10 and put the URL in the course notes where 3.5 says "[insertar enlace]".
4. **Phase 2 (Reducción)** starts with its own planning session, on a new branch from `main`.

## Waiting on the user

- **Repository visibility.** `AthanasiusOfAlex/logic-interactive-tools` is **public** on GitHub. Pushing publishes the source, the Spanish content, `docs/` and the prototypes. The site itself stays unlisted either way. The user decides: push as is, or make the repository private first (Cloudflare Pages can deploy from a private repository).
- **Cloudflare:** connecting the repository (step 2 above).
- **Leftover folder:** `.scaffold-tmp/` (120 MB, git-ignored) is still on disk; a subagent's attempt to delete it was denied by the permission system, so it is left for the user to delete.

## Gotchas

- **Verify with `npm run verify`.** Piping the individual commands through `tail` in an `&&` chain hid a type error once.
- **SvelteKit 3:** no `svelte.config.js` (adapter is in `vite.config.ts`); import with `#lib/...` and a `.js` suffix for TypeScript modules; internal links through `resolve()` from `$app/paths`, hrefs from content cast `as RouteId`.
- Exercises are generated in `onMount`, never during SSR (pages are prerendered). The store must not touch `localStorage` at module scope.
- Rule texts take `(given, target, value)`; only the contradictory rule uses `value`. The `pair()` helper writes «E e I».
- To read all 120 rendered sentences: `npx vitest run src/lib/content --silent=false`.
- A dev server may already be running on port 5173 (`.claude/launch.json`, name `dev`).
- The square is in course unit **3** (`../logic-mooc/course-notes/03-enunciacion/3.5-cuadro-oposiciones.md`), not unit 4.
- Local Node is v26; `.node-version` says 22 for Cloudflare. SvelteKit 3 requires Node 22.17 or later.
- Cloudflare now recommends Workers Builds over Pages for new Git-connected projects. Pages still works and is what the user chose; a migration guide exists if it is ever needed.
- Cloudflare Pages falls back to the home page for unknown URLs unless the build has a top-level `404.html`; the adapter's `fallback: '404.html'` provides it.
- Nothing has been pushed. Do not push or deploy without the user's go-ahead.
