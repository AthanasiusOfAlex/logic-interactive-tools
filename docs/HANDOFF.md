# Handoff

**Updated:** 2026-12-02 · **Branch:** `phase-2-reduccion` (from `main`) · **Last commit:** "Plan Phase 2: Reducción" (see `git log -1`)

## Where we are

**Phase 1 is released** and live on Cloudflare (a Worker named `logic-interactive-tools` serving the static build).

**Phase 2 (Reducción) is planned; no code is written yet.** The planning session read notes 4.5, 4.3, 3.6 and the table of the 19 moods, digested the doctrine into `DOCTRINE.md`, settled three choices with the user (`DECISIONS.md`, 2026-12-02, Phase 2 planning) and wrote milestones M0–M9 in `ROADMAP.md`.

The live URL is deliberately **not written anywhere in this repository**: the repository is public and the site is unlisted. Find it in the Cloudflare dashboard (Workers & Pages → `logic-interactive-tools`), or ask the user.

## Done and verified

- **Phase 1, M0–M10**: see `ROADMAP.md`. Released on 2026-12-02.
- **Phase 2, M0 Planning** (2026-12-02). The engine idea was checked with a throwaway search over the legal operations (convert a premise simply or *por accidente*, transpose, reconvert the conclusion): it finds the traditional reduction of each of the 13 directly reducible moods as the shortest one, and none for Baroco and Bocardo. Only Darapti and Bamalip have a second valid reduction. The script was not kept; M1 writes the real engine with tests.

## In progress

Nothing. `main` has one local commit that is not pushed ("Record the Phase 1 release": `wrangler.jsonc` warnings and docs). It can go out with the next push.

## Next actions

1. **M1 Logic core** (arbiter writes; tests go to a Sonnet subagent from the tables in `DOCTRINE.md`). Modules and acceptance tests are listed in `ROADMAP.md`. Read first: `src/lib/logic/proposition.ts`, `square.ts` (contradictories are there already), `progress.ts`, and the store in `src/lib/stores/progress.svelte.ts`, which is hard-wired to `data.cuadro` and must be widened.
2. **M2 Board design**: a mock of the board in the browser for the user, at 320 px and laptop width, light and dark. The arbiter's proposals in `DECISIONS.md` are confirmed with the user at this point. The course figures to follow are `../logic-mooc/images/4.5-reduccion-directa.svg` and `4.5-reduccion-absurdum.svg`.
3. Then M3 (Spanish content, Opus · high, user approves the wording) and the components.

## Waiting on the user

- **GitHub Pages is switched on for the repository** (since June 2026, source: `main`, root). It publishes the repository's files, including the README and the old prototypes, at the account's `github.io` address, without noindex. It is not the app. The user may want to switch it off (GitHub → Settings → Pages).
- Optional, in the course repository (`../logic-mooc`): put the live URL where notes 3.5 say "[insertar enlace]". Ask first; that repository may be public too.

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
- **A push to `main` deploys to the live site.** Every push needs the user's go-ahead. A push of the phase branch produces a preview URL and also needs the go-ahead.
- The copyright line in `LICENSE` uses the GitHub handle `AthanasiusOfAlex`; the user may want their own name there.
- **Phase 2:** `render.ts` and `Proposition.svelte` assume the terms *S* and *P* (a `TermPair` or null). The reduction needs propositions over any two of *S*, *M*, *P*; build that beside the Phase 1 code and do not bend the square's rendering to it.
- **Phase 2:** notes 4.5 §1 and 4.3 §6 speak of "diez modos directos" of the second and third figures as the imperfect ones; the tool also covers the five of the fourth figure (the notes' own figure and item 5 reduce Bamalip). Not a conflict, but do not write "diez" in the app.
- **Phase 2:** the conclusion of the first-figure syllogism has the subject of the new minor and the predicate of the new major. After a transposition that is *P*–*S*, which is why it must be reconverted; the rule falls out of the engine and needs no special case.
