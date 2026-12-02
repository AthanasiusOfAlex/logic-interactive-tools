# Handoff

**Updated:** 2026-12-02 · **Branch:** `phase-2-reduccion` (from `main`) · **Last commit:** "Add the hub of the reduction (M8)" (see `git log -1`)

## Where we are

**Phase 1 is released** and live on Cloudflare (a Worker named `logic-interactive-tools` serving the static build).

**Phase 2 (Reducción): M0 to M8 are done; only QA and the release (M9) are left.** The plan is in `ROADMAP.md`, the doctrine in `DOCTRINE.md`, the choices in `DECISIONS.md` (2026-12-02: Phase 2 planning, Board design, Spanish content, Reducción directa, Reducción ad absurdum, Los modos, Hub). The three modes work (`/reduccion/directa`, `/reduccion/absurdum`, `/reduccion/modos`) and are reached from the hub at `/reduccion`; the home card and the navigation open it. The mock is deleted.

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
- **Phase 2, M5 Reducción directa** (2026-12-02). The page by an Opus subagent, reviewed and tested in the browser by the arbiter; the engine function and the two new strings by the arbiter. `npm run verify` passes with 192 tests. The arbiter's choices are in `DECISIONS.md` ("Reducción directa (M5)"); the user confirmed them on 2026-12-02 after trying the page.
  - `src/routes/reduccion/directa/+page.svelte`: the exercise. The first mood is drawn in `onMount` (nothing but the intro is prerendered); «Siguiente modo» draws the next with the weights of the progress store; «Elegir otro modo» (a `<details>` with `MoodPicker`) picks any of the thirteen. The board is the approved one, measured equal to the mock.
  - Progress: the flags `clean` and `recorded` of the page. A refusal, a dead end, a failed check, a hint or the solution spoil `clean`; the exercise is recorded once, at the first successful check or at «Ver la solución».
  - «Ver la solución» lays out the traditional reduction (`operationsOf(traditionalReduction(mood).reduction)`) with a neutral message. After a valid reduction that does not end where the traditional one does (`isTraditional`, new in `reduction.ts` with tests; only Darapti and Bamalip allow it), the traditional steps are listed under the panel.
  - A step that brings the board back to an earlier state cuts the history and «Pasos» back to that state (`revisited`, `sameBoard` in `reduction.ts`, with tests). A bug found by the user: reconverting the conclusion simply again and again added a step each time. Fixed in the commit after M5.
  - Focus: a new mood focuses the original card; a claim that holds, the conclusion tile; a complete reduction or the solution, «Siguiente modo»; «Empezar de nuevo» and an undo that removes its own button, the first tile that can take focus.
  - `src/lib/components/MoodPicker.svelte` (`moods`, `current`, `onpick`, `label`): moods as buttons, grouped by whatever figures they have. Meant for «Los modos» too.
  - Small additions to the components: `StepList` is read-only without `onundo` and `onrestart`, and `heading={null}` drops its heading; `SyllogismCard` takes `headId`; `OperationsPanel` takes `nextId`; `WorkingSyllogism` takes `idPrefix` (tile ids `…-major`, `…-minor`, `…-conclusion`).
  - `reduccion.directa.picker` (`toggle`, `label`) in the content; `reduccionModes` marks `directa` available.
  - Checked in the browser: a clean reduction, one with a refusal, the solution, a dead end after the conclusion, Darapti by the other road, the picker and the board by keyboard alone, 1280 px and 320 px, light and dark, no overflow, no console errors.
- **Phase 2, M6 Reducción *ad absurdum*** (2026-12-02). The page and its components by an Opus subagent, reviewed and tested in the browser by the arbiter. `npm run verify` passes with 195 tests. The arbiter's choices are in `DECISIONS.md` ("Reducción ad absurdum (M6)") and were **confirmed by the user on 2026-12-02**.
  - `src/routes/reduccion/absurdum/+page.svelte`: Baroco or Bocardo in four questions, one at a time. State: the mood, its `Absurdum` (from `absurdumOf`), `step` (0 to 3, then 4 for done), the options tried wrongly in the current step, the feedback. The mood is drawn in `onMount`; «Siguiente modo» gives the other one. No new strings were needed.
  - The grid has two children, the original card and a column (`.side`) with the new syllogism, the feedback line, the «contradice» box, the panel and the help link; each carries `data-part` (`original`, `new`, `feedback`, `clash`, `panel`, `help`). The parts that are absent at a given step leave no gap that way.
  - New components: `PageIntro` (`back: { href, label }`, `title`, `lead`; now used by the directa page too, which renders as before), `Stepper` (`steps`, `current`), `QuestionPanel` (`eyebrow`, `question`, `options`, `onchoose`, `questionId`; an option already tried is `aria-disabled`, dimmed and inert, and keeps the focus), `Contradiction` (`first`, `second`, `closing`; the `--open` box).
  - Progress: `clean` and `recorded` as in the directa page; any wrong answer spoils the first attempt; recorded once, at the end.
  - Checked in the browser: both moods to the end with a wrong answer at every step (every message read), a clean run, a restart half-way and after the end (no second record), 1280 px and 320 px, light and dark, no overflow at any step, answers by keyboard (Enter and Space, focus kept on a tried option, moved to the next question), no console errors.
- **Phase 2, M7 Los modos** (2026-12-02). The page by an Opus subagent, reviewed and tested in the browser by the arbiter; four small strings by the arbiter. `npm run verify` passes with 195 tests. The arbiter's choices are in `DECISIONS.md` ("Los modos (M7)") and **have not been confirmed by the user yet**.
  - `src/routes/reduccion/modos/+page.svelte`: the index (the 19 moods by figure, through `MoodPicker`, and «Las consonantes» in a closed `<details>`) and the detail of the chosen mood (`data-part`: `index`, `consonants`, `detail`, `mood`, then `perfect`, or `reduction` and `reduced`, or `absurdum`, `new` and `clash`). The only state is `current` (a `MoodId`, Barbara at first) and the text of the live region; the page is prerendered whole and has no `onMount`.
  - A reduction is shown whole: the mood's card, the steps of the traditional reduction (`StepList` read-only), and the «Silogismo reducido» (the last board, through `WorkingSyllogism` read-only). Baroco and Bocardo show the end state of the *ad absurdum* exercise (the tagged Barbara and `Contradiction`).
  - A pick leaves the focus on the pill, sets the live region (`modos.announce`) and scrolls the detail into view when its top is above the window or below 60 % of its height.
  - `src/lib/components/reduction-steps.ts` (`StepItem`, `stepOf`, `stepsOf`): moved out of the directa page, which now imports them.
  - `MoodPicker` takes `heading(figure)` and `note(figure)`: with them each figure is a section of an index (class `indexed`); without them it renders as before. `WorkingSyllogism` without `onselect` is read-only (plain rows, no buttons); `selected` is optional.
  - Content: `modos.listLabel`, `modos.vowels(mood)` («vocales A-E-E»; it replaced the unused label «Vocales»), `modos.reduced` («Silogismo reducido») and `modos.announce(mood, traditional)`, with tests. `reduccionModes` marks `modos` available.
  - Checked in the browser: the 19 moods one by one against the table in `DOCTRINE.md` (steps, reduced syllogism, reconversion arrow, the two Barbaras), 1024 px and 320 px, light and dark, no overflow for any mood, the focus kept on the pill, the live text, the scroll on a phone, both `<details>`, no console errors; and the directa page after the extraction (picker unchanged, «Ver la solución» for Camestres).
- **Phase 2, M8 Hub and shell** (2026-12-02). By the arbiter directly (the brief would have been as long as the code). `npm run verify` passes with 195 tests. The one choice is in `DECISIONS.md` ("Hub (M8)") and **has not been confirmed by the user yet**.
  - `src/lib/components/ToolHub.svelte` (`eyebrow`, `heading`, `intro`, `modesHeading`, `modes`, `exercises`): the page of a tool, taken out of the square's hub; it loads the progress in `onMount`. `src/routes/cuadro/+page.svelte` and `src/routes/reduccion/+page.svelte` are now a few lines each.
  - `ProgressSummary` takes `rows` (`{ id: ExerciseId; title }`); it no longer knows the square. Each hub passes its exercises: the modes but «Explorar el cuadro» and «Los modos».
  - `tools` in `es.ts` marks `reduccion` available: the home card says «Abrir».
  - Checked in the browser: the hub at 1024 px and 320 px (no overflow), its three links, the two lines of progress, the square's hub rendering as before, the home page, no console errors.
- **Pushed on 2026-12-02** with the user's go-ahead: `main` (commit b1e8bf3; Cloudflare built and deployed it) and `phase-2-reduccion` up to M4 (commit 050d5f2). The commits of M5, its fix, M6, M7 and M8 are local.
- **GitHub Pages is off** (checked through the GitHub API on 2026-12-02; the old `github.io` address returns 404).

## In progress

Nothing.

## Next actions

1. **Get the user's answer on the choices of M7 and M8** (`DECISIONS.md`, "Los modos (M7)" and "Hub (M8)"), above all the first of M7: a reduction shown whole (mood, steps, reduced syllogism) and not walked through one board at a time. Mark them confirmed or change them.
2. **M9 QA and release** (arbiter; the user gives the go-ahead): the whole of Phase 2 at 320 px, by keyboard only, in dark mode and in the production build (`npm run build`, then the `preview` server of `.claude/launch.json`); read every page once as a student would, from the home page. Then, with the go-ahead, push `phase-2-reduccion` for a preview URL, and merge to `main` (a push to `main` deploys).
3. After the release: the notes 4.5 of the course can link to the tool (ask first), and Phase 3 starts with its own planning session.

## Waiting on the user

- Approval of the choices of M7 and M8 (see "Next actions", 1).
- Go-ahead to push the commits of M5, its fix, M6, M7 and M8 on `phase-2-reduccion`.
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
- **Phase 2:** the test origin of the dev server keeps real progress in `localStorage` (`logica-interactiva:v1`). After testing an exercise in the pane, empty `reduccion.directa` and `reduccion.absurdum` again, or the weights of the next test are skewed.
- **Phase 2:** in the Barbara of an *ad absurdum* the terms keep their letters and colours but not their roles: for Bocardo its middle is *S*. The legend under the original («*S* término menor…») speaks of the original syllogism only.
- **Phase 2:** in the pane, a scripted click on «Elegir otro modo» or «Siguiente modo» moves the focus to the original card a tick later, and the page scrolls with it; scroll for a screenshot after that.
- **Phase 2:** on a 320 × 700 screen the working copy, the feedback line and the panel together are about 700 px high. Keep it so: the student should see all three without scrolling once the original has scrolled away.
- **Phase 2:** the pane's screenshots of the mock can catch the 900 ms flash of a changed proposition; wait a second after an operation. `scroll-behavior: smooth` is on, so scroll with `scrollTo` after setting `scrollBehavior = 'auto'`.
- **Phase 2:** `absurdumOf` also finds a reduction for six other imperfect moods (not through Barbara) and none for the other seven, where it would end in a contrary or need a conversion besides. Only Baroco and Bocardo are offered.
- **Phase 2:** `/reduccion/modos` shows only the traditional reduction, also for Darapti and Bamalip. A mood has no address of its own yet (no `#camestres`), and the exercises do not link to it.
- **Phase 2:** in the pane, after «Ver la solución» in a test of the directa page, put the saved `localStorage` value back (read it before, write it after): the solution is recorded as a failed first attempt.
- **«Borrar el progreso» clears every tool**, from whichever hub it is pressed (`progress.reset()`); its question says «todo el progreso de este dispositivo».
