# Handoff

**Updated:** 2026-12-02 · **Branch:** `phase-2-reduccion` (from `main`) · **Last commit:** "Remove the steps that a return of the board undoes" (see `git log -1`)

## Where we are

**Phase 1 is released** and live on Cloudflare (a Worker named `logic-interactive-tools` serving the static build).

**Phase 2 (Reducción): M0 to M5 are done.** The plan is in `ROADMAP.md`, the doctrine in `DOCTRINE.md`, the choices in `DECISIONS.md` (2026-12-02: Phase 2 planning, Board design, Spanish content, Reducción directa). The first of the three modes works: `/reduccion/directa`. `/reduccion` is still the placeholder page, so the exercise is reached only by its address; the hub comes in M8. The mock is deleted.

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
  - `src/routes/reduccion/boceto/+page.svelte`: the mock, at `/reduccion/boceto`. One throwaway file running on the real engine, with a bar of mock controls and, below the board, a static sketch of *ad absurdum* (Baroco, last step). **Deleted in M5; its last version is in commit 050d5f2** (`git show 050d5f2:src/routes/reduccion/boceto/+page.svelte`). The sketch in it is still the visual specification for M6.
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
  - The components hold no state of the exercise: the page owns the `Board`, the steps, the selection and the feedback, and calls the engine and `reduccion.ts`. `src/routes/reduccion/directa/+page.svelte` is the working example.
  - `ModeCard.svelte` takes `ModeText<string>`.
  - The static sketch of *ad absurdum* in the mock uses `SyllogismCard`, `Syllogism tagged` and `SyllogismRow` with `tag` and `marked`; its stepper, its question panel and its «contradice» box are still local to the mock and become components in M6.
- **Phase 2, M5 Reducción directa** (2026-12-02). The page by an Opus subagent, reviewed and tested in the browser by the arbiter; the engine function and the two new strings by the arbiter. `npm run verify` passes with 192 tests. The arbiter's choices are in `DECISIONS.md` ("Reducción directa (M5)") and **have not been put to the user yet**.
  - `src/routes/reduccion/directa/+page.svelte`: the exercise. The first mood is drawn in `onMount` (nothing but the intro is prerendered); «Siguiente modo» draws the next with the weights of the progress store; «Elegir otro modo» (a `<details>` with `MoodPicker`) picks any of the thirteen. The board is the approved one, measured equal to the mock.
  - Progress: the flags `clean` and `recorded` of the page. A refusal, a dead end, a failed check, a hint or the solution spoil `clean`; the exercise is recorded once, at the first successful check or at «Ver la solución».
  - «Ver la solución» lays out the traditional reduction (`operationsOf(traditionalReduction(mood).reduction)`) with a neutral message. After a valid reduction that does not end where the traditional one does (`isTraditional`, new in `reduction.ts` with tests; only Darapti and Bamalip allow it), the traditional steps are listed under the panel.
  - A step that brings the board back to an earlier state cuts the history and «Pasos» back to that state (`revisited`, `sameBoard` in `reduction.ts`, with tests). A bug found by the user: reconverting the conclusion simply again and again added a step each time. Fixed in the commit after M5.
  - Focus: a new mood focuses the original card; a claim that holds, the conclusion tile; a complete reduction or the solution, «Siguiente modo»; «Empezar de nuevo» and an undo that removes its own button, the first tile that can take focus.
  - `src/lib/components/MoodPicker.svelte` (`moods`, `current`, `onpick`, `label`): moods as buttons, grouped by whatever figures they have. Meant for «Los modos» too.
  - Small additions to the components: `StepList` is read-only without `onundo` and `onrestart`, and `heading={null}` drops its heading; `SyllogismCard` takes `headId`; `OperationsPanel` takes `nextId`; `WorkingSyllogism` takes `idPrefix` (tile ids `…-major`, `…-minor`, `…-conclusion`).
  - `reduccion.directa.picker` (`toggle`, `label`) in the content; `reduccionModes` marks `directa` available.
  - Checked in the browser: a clean reduction, one with a refusal, the solution, a dead end after the conclusion, Darapti by the other road, the picker and the board by keyboard alone, 1280 px and 320 px, light and dark, no overflow, no console errors.
- **Pushed on 2026-12-02** with the user's go-ahead: `main` (commit b1e8bf3; Cloudflare built and deployed it) and `phase-2-reduccion` up to M4 (commit 050d5f2). The M5 commit and the fix after it are local.
- **GitHub Pages is off** (checked through the GitHub API on 2026-12-02; the old `github.io` address returns 404).

## In progress

Nothing.

## Next actions

1. **Get the user's answer on the M5 choices** (`DECISIONS.md`, "Reducción directa (M5)") and the two new strings, «Elegir otro modo» and its accessible name «Modos que se reducen directamente»; they were put to the user on 2026-12-02, who tried the page and reported a bug before answering. Mark them confirmed or change them. Also to confirm: that a return to *any* earlier state of the board cuts the steps back, not only a return to the state just before.
2. **M6 Reducción *ad absurdum*** (Opus · medium): `/reduccion/absurdum`, Baroco and Bocardo in four guided steps. The text is ready (`reduccion.absurdum`), the engine too (`absurdumOf`), and the look is the static sketch at the bottom of the deleted mock (commit 050d5f2): a stepper, the original with its propositions tagged, the Barbara as a second card, the question panel, the «contradice» box in the `--open` colour. Turn the stepper, the question panel and the box into components. The intro of the page (back link, title, lead) is still local to `directa/+page.svelte`, because `ExerciseHeader` differs from it slightly (its lead shrinks below 40rem, not 30rem, and its back link changes colour on hover); with a second page using it, make it a component.
3. Then M7 (Los modos), M8 (hub), M9 (QA and release).

## Waiting on the user

- Approval of the M5 choices (see "Next actions", 1).
- Go-ahead to push the M5 commit and the fix after it on `phase-2-reduccion`.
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
- **Phase 2:** the test origin of the dev server keeps real progress in `localStorage` (`logica-interactiva:v1`). After testing the exercise in the pane, empty `reduccion.directa` again, or the weights of the next test are skewed.
- **Phase 2:** in the pane, a scripted click on «Elegir otro modo» or «Siguiente modo» moves the focus to the original card a tick later, and the page scrolls with it; scroll for a screenshot after that.
- **Phase 2:** on a 320 × 700 screen the working copy, the feedback line and the panel together are about 700 px high. Keep it so: the student should see all three without scrolling once the original has scrolled away.
- **Phase 2:** the pane's screenshots of the mock can catch the 900 ms flash of a changed proposition; wait a second after an operation. `scroll-behavior: smooth` is on, so scroll with `scrollTo` after setting `scrollBehavior = 'auto'`.
- **Phase 2:** `absurdumOf` also finds a reduction for six other imperfect moods (not through Barbara) and none for the other seven, where it would end in a contrary or need a conversion besides. Only Baroco and Bocardo are offered.
