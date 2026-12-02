# Handoff

**Updated:** 2026-12-02 · **Branch:** `phase-2-reduccion` (from `main`) · **Last commit:** "Add the shared components of the reduction (M4)" (see `git log -1`)

## Where we are

**Phase 1 is released** and live on Cloudflare (a Worker named `logic-interactive-tools` serving the static build).

**Phase 2 (Reducción): M0 to M4 are done.** The plan is in `ROADMAP.md`, the doctrine in `DOCTRINE.md`, the choices in `DECISIONS.md` (2026-12-02: Phase 2 planning, Board design, Spanish content). The logic core and the Spanish text are written and tested, the user has approved the board on a mock and the wording, and the board now exists as shared components. `/reduccion` is still the placeholder page; the only thing on screen is the mock at `/reduccion/boceto`, rebuilt from those components.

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
  - Its draft wording (`boceto/draft.ts`, in commit 2749f7c) gave the vocabulary the user approved. The file is gone: since M3 the mock reads `src/lib/content/reduccion.ts`.
  - The user's one correction: the reconverted conclusion is a row of its own under the conclusion of the first-figure syllogism, joined by a down arrow. For it the engine gained `drawnConclusion`, `isReconverted` and `reconversionOf` in `reduction.ts`, with five tests.
- **Phase 2, M3 Spanish content** (2026-12-02). Wording approved by the user; the points put to them are in `DECISIONS.md` ("Spanish content (M3)"). `npm run verify` passes with 191 tests.
  - `src/lib/content/reduccion.ts` (by an Opus subagent, reviewed and corrected by the arbiter): `parts`, `sentence`, `quoted` for a proposition over *S*, *M*, *P*; `reduccion.shared`, `.directa`, `.absurdum`, `.modos`; and the dispatch functions `operationFeedback` (returns `{ outcome: 'applied' | 'concluded' | 'refused' | 'dead-end', text }` and calls `canReach` itself), `refusalText`, `completionText`, `hintText`, `stepLabel`, `letterText`. Every switch ends in a `never` check, so a new engine code does not compile without a message.
  - `src/lib/content/reduccion.test.ts`: 65 tests; renders every message from the real engine for the 13 direct moods, Baroco and Bocardo, and the 19 names.
  - `src/lib/content/es.ts`: `ReduccionModeId`, `ModeText<Id>` (default `CuadroModeId`), `reduccionModes` (all `available: false`), `es.reduccion`.
  - The mock now takes every string from `reduccion.ts`; `boceto/draft.ts` is deleted.
  - `src/lib/stores/progress.svelte.ts` (part of M4, done early): `record`, `weightsFor` and `summary` take any `ExerciseId`, through `statsOf` and `withStats`. Checked in the browser: the square still records.
- **Phase 2, M4 Shared components** (2026-12-02). By an Opus subagent, reviewed by the arbiter. `npm run verify` passes with 191 tests. The rebuilt mock was measured in the browser against the approved one (every text box, type style, ground and border, in nine states, at 1280 px and 320 px, light and dark): identical, except that everything under a card title sits 6 px lower, which is the one change asked for (see the title line below). In `src/lib/components/`:
  - Text: `TermProse` (`text`; sets *S*, *M*, *P* inside a message as terms), `Term` (`term`), `CategoricalSentence` (`proposition`; one proposition inline), `TermLegend`.
  - The syllogism in columns: `Syllogism` (`size: 'text' | 'board'`, `tagged`; gives its rows their layout through a context, `syllogism-layout.ts`) and `SyllogismRow` (`label`, `proposition`, `placeholder`, `ruled`, `tag`, `over`, `marked`, `flash`; with `onselect` it is a button with `aria-pressed`). `SyllogismCard` is the frame (`variant: 'printed' | 'card'`, `eyebrow`, `name`, `figure`, `done`, or a `title` snippet). Its title line has a fixed minimum height, so the rows do not move when «Meta: primera figura» gives way to the name of the perfect mood; in the approved mock they jumped by 6 px.
  - The board: `WorkingSyllogism` (`board`, `selected`, `onselect(target | null)`, `locked`, `flash`; draws the reconverted conclusion as its own row under an arrow), `FirstFigureGoal`, `OperationsPanel` (`selected`, `settled`, `done`, `onconvert(kind)`, `ontranspose`, `onconclude`, `oncheck`, `onnext`), `FeedbackLine` (`tone: 'idle' | 'info' | 'ok' | 'bad'`, `text`, `onundo`), `StepList` (`steps`, `onundo`, `onrestart`; exports the type `StepItem`), `BoardHelp` (`onhint`, `onsolution`), `MoodLetters` (`mood`; the letters of the name, in a closed `<details>`), `ActionButton` (`variant: 'primary' | 'secondary' | 'small' | 'link'`).
  - The components hold no state of the exercise: the page owns the `Board`, the steps, the selection and the feedback, and calls the engine and `reduccion.ts`. `src/routes/reduccion/boceto/+page.svelte` is the working example; its script is the starting point for the page of M5.
  - `ModeCard.svelte` takes `ModeText<string>`.
  - The static sketch of *ad absurdum* in the mock uses `SyllogismCard`, `Syllogism tagged` and `SyllogismRow` with `tag` and `marked`; its stepper, its question panel and its «contradice» box are still local to the mock and become components in M6.
- **Pushed on 2026-12-02** with the user's go-ahead: `main` (commit b1e8bf3; Cloudflare built and deployed it) and `phase-2-reduccion` up to the planning commit. The M1 to M4 commits are local.
- **GitHub Pages is off** (checked through the GitHub API on 2026-12-02; the old `github.io` address returns 404).

## In progress

Nothing.

## Next actions

1. **M5 Reducción directa** (Opus · medium): the real page at `/reduccion/directa`, built from the components of M4 and the script of the mock. New in it: progress (`progress.record('directa', moodId, firstAttemptCorrect)`; decide what counts as a first attempt and write it in `DECISIONS.md`), the weighted choice of the next mood and a way to pick one, where the focus goes after each operation, «Ver la solución» with the traditional reduction, It deletes `src/routes/reduccion/boceto/`. The mock also holds the static sketch of *ad absurdum* that M6 is built from: before deleting it, write in this file the commit in which M6 can still read it.
2. Then M6 (*ad absurdum*), M7 (Los modos), M8 (hub), M9 (QA and release).

## Waiting on the user

- Go-ahead to push the M1 to M4 commits on `phase-2-reduccion`.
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
- **Phase 2:** to read every message of the reduction: `npx vitest run src/lib/content/reduccion.test.ts --silent=false`.
- **Phase 2:** in `SyllogismRow.svelte` a tile that is not selected has a transparent border and the ground of the paper; the border shows on hover, on selection and during the flash. That is the approved look, not an oversight.
- **Phase 2:** after the conclusion is drawn the page selects it (the next thing to do is usually to reconvert it), so a script that clicks the conclusion tile then unselects it.
- **Phase 2:** to compare a rebuilt page with an earlier one, put the earlier file at a temporary route (`git show <commit>:<path> > src/routes/…/+page.svelte`), measure both in the pane with the same script, and delete the route before `npm run verify`. Call `document.getAnimations().forEach((a) => a.finish())` before reading colours: the pane does not always advance transitions.
- **Phase 2:** the mock route `/reduccion/boceto` is prerendered like any other route, so it is in `build/` while the folder exists. Delete the folder before the phase is merged to `main` (M5 at the latest).
- **Phase 2:** on a 320 × 700 screen the working copy, the feedback line and the panel together are about 700 px high. Keep it so: the student should see all three without scrolling once the original has scrolled away.
- **Phase 2:** the pane's screenshots of the mock can catch the 900 ms flash of a changed proposition; wait a second after an operation. `scroll-behavior: smooth` is on, so scroll with `scrollTo` after setting `scrollBehavior = 'auto'`.
- **Phase 2:** `absurdumOf` also finds a reduction for six other imperfect moods (not through Barbara) and none for the other seven, where it would end in a contrary or need a conversion besides. Only Baroco and Bocardo are offered.
