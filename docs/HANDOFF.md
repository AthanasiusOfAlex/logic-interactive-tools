# Handoff

**Updated:** 2026-12-02 · **Branch:** `phase-2-reduccion` (from `main`) · **Last commit:** "Add the approved board design of the reduction (M2)" (see `git log -1`)

## Where we are

**Phase 1 is released** and live on Cloudflare (a Worker named `logic-interactive-tools` serving the static build).

**Phase 2 (Reducción): M0, M1 and M2 are done.** The plan is in `ROADMAP.md`, the doctrine in `DOCTRINE.md`, the choices in `DECISIONS.md` (2026-12-02: Phase 2 planning, and Board design). The logic core is written and tested, and the user has approved the board on a mock. `/reduccion` is still the placeholder page; the only thing on screen is the mock at `/reduccion/boceto`.

The live URL is deliberately **not written anywhere in this repository**: the repository is public and the site is unlisted. Find it in the Cloudflare dashboard (Workers & Pages → `logic-interactive-tools`), or ask the user.

## Done and verified

- **Phase 1, M0–M10**: see `ROADMAP.md`. Released on 2026-12-02.
- **Phase 2, M0 Planning** (2026-12-02).
- **Phase 2, M1 Logic core** (2026-12-02). `npm run verify` passes with 121 tests. In `src/lib/logic/`:
  - `syllogism.ts`: terms, `Categorical`, figures, the 19 moods (`MOODS`, `syllogismOf`, `moodOf`), `perfectOf`, `contradictoryOf`. Meant to be shared with Phase 3.
  - `conversion.ts`: `convert(p, 'simple' | 'accidental')` with a refusal code; E *por accidente* succeeds with `degenerate: true`.
  - `reduction.ts`: the `Board` (premises, then the drawn conclusion), `applyOperation` (convert, transpose, conclude) with typed refusals, `checkFirstFigure`, `checkComplete`, the search (`shortestPath`, `canReach`, `hint`), `decodeName` and `traditionalReduction` (the consonants of each name).
  - `absurdum.ts`: `absurdumOf` finds the supposition, the refuted premise and the Barbara.
  - `exercises/reduccion.ts`: `DIRECT_MOODS` (13), `ABSURDUM_MOODS` (2), `generateReduction`. `exercises/random.ts` now holds the seeded generator and the weighted pick, moved out of `exercises/cuadro.ts`.
  - `progress.ts`: `reduccion: { directa, absurdum }`, `statsOf`, `withStats`. Stored Phase 1 data still loads; the storage version is still 1.
  - The tests hold the search against the consonants of the names and both against the table in `DOCTRINE.md`.
- **Phase 2, M2 Board design** (2026-12-02). Approved by the user, with the eight proposals of the arbiter and the vocabulary of the mock; all of it is written out in `DECISIONS.md` ("Board design (M2)"). `npm run verify` passes with 126 tests.
  - `src/routes/reduccion/boceto/+page.svelte`: the mock, at `/reduccion/boceto` (dev server: `npm run dev`). One throwaway file running on the real engine. Its bar of mock controls picks any of the 13 moods and jumps Camestres to nine states. Below the board, a static sketch of *ad absurdum* (Baroco, last step). **It is the visual specification for M4 to M6.**
  - `src/routes/reduccion/boceto/draft.ts`: the arbiter's draft Spanish, whose vocabulary the user approved. The inventory of strings for M3.
  - The user's one correction: the reconverted conclusion is a row of its own under the conclusion of the first-figure syllogism, joined by a down arrow. For it the engine gained `drawnConclusion`, `isReconverted` and `reconversionOf` in `reduction.ts`, with five tests.
- **Pushed on 2026-12-02** with the user's go-ahead: `main` (commit b1e8bf3; Cloudflare built and deployed it) and `phase-2-reduccion` up to the planning commit. The M1 and M2 commits are local.
- **GitHub Pages is off** (checked through the GitHub API on 2026-12-02; the old `github.io` address returns 404).

## In progress

Nothing.

## Next actions

1. **M3 Spanish content** (Opus · high; user approves the wording): `src/lib/content/reduccion.ts` from the inventory in `boceto/draft.ts`, with a message for every verdict and refusal code of `reduction.ts` and `conversion.ts`, the texts of *ad absurdum* and of «Los modos», and the `reduccionModes` list in `es.ts`. A test renders every message for every mood.
2. **M4 Shared components** (Opus · medium; store Sonnet · low), cut out of the mock: the syllogism in columns, the working card with its tiles and the reconverted row, the operations panel, the feedback line, the step list. The progress store widened with `statsOf` and `withStats` (the store in `src/lib/stores/progress.svelte.ts` is still hard-wired to `data.cuadro`).
3. Then M5 (the board for the 13 moods), which deletes `src/routes/reduccion/boceto/`.

## Waiting on the user

- Go-ahead to push the M1 and M2 commits on `phase-2-reduccion`.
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
- **Phase 2:** on the board `major` and `minor` mean whichever premise stands first and second now, not the original ones. `Reduction.conversions` are stated on the original premises, before the transposition.
- **Phase 2:** the search breaks ties by trying conversions before the transposition and the major before the minor (`CANDIDATES` in `reduction.ts`). The test "the search and the mnemonic agree" depends on that order.
- **Phase 2:** `Board.conclusion` is the conclusion as it stands now. The conclusion the perfect mood drew is not stored: `drawnConclusion(board)` reads it off the premises, which no longer change once it is drawn. The board shows both when they differ.
- **Phase 2:** the mock route `/reduccion/boceto` is prerendered like any other route, so it is in `build/` while the folder exists. Delete the folder before the phase is merged to `main` (M5 at the latest).
- **Phase 2:** on a 320 × 700 screen the working copy, the feedback line and the panel together are about 700 px high. Keep it so: the student should see all three without scrolling once the original has scrolled away.
- **Phase 2:** the pane's screenshots of the mock can catch the 900 ms flash of a changed proposition; wait a second after an operation. `scroll-behavior: smooth` is on, so scroll with `scrollTo` after setting `scrollBehavior = 'auto'`.
- **Phase 2:** `absurdumOf` also finds a reduction for six other imperfect moods (not through Barbara) and none for the other seven, where it would end in a contrary or need a conversion besides. Only Baroco and Bocardo are offered.
