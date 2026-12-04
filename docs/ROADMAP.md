# Roadmap

Tags: **F** = Fable (arbiter, main session); **O** = Opus subagent; **S** = Sonnet subagent; then the effort level. A box is ticked only after Fable has verified the work.

## Phase 1 — App shell and Cuadro de oposiciones

- [x] **M0 Working system** [F]: `CLAUDE.md`, `docs/*`, branch `phase-1-cuadro`, commit the `laboratory/` move.
- [x] **M1 Scaffold** [S·low]: SvelteKit, TS strict, adapter-static, Vitest, ESLint/Prettier, fonts, `.node-version`, `.claude/launch.json`. Done when check, test and build pass.
- [x] **M2 Design system and shell** [F designs; S·medium builds]: tokens, layout, header/nav, home with three cards, placeholders, responsive, dark mode. Look approved by the user on 2026-12-02.
- [x] **M3 Logic core** [F; tests S·low]: propositions, relations, inference, materia, rendering. Done when all 24 inference cases and 12 materia values pass.
- [x] **M4 Spanish content** [O·high]: about 30 term pairs across the three materias, UI strings, feedback templates. Wording approved by the user on 2026-12-02.
- [x] **M5 Square component** [O·medium]: corners, labelled relation lines, states, tap and keyboard access.
- [x] **M6 Exercise 1, Construir el cuadro** [O·medium].
- [x] **M7 Exercise 2, Inferir valores** [O·medium].
- [x] **M8 Progress** [S·low]: local stats, weaker cases more often, reset.
- [x] **M9 Explore mode** [O·medium]: relation rules, Euler diagrams, materia selector.
- [x] **M10 QA and release** [F; user connects Cloudflare]. Live on Cloudflare since 2026-12-02 (a Worker with static assets; see `wrangler.jsonc`).

## Phase 2 — Reducción de los modos imperfectos

Branch `phase-2-reduccion`. The course's algorithmic method with step-by-step feedback (notes 4.5), all fifteen imperfect moods of the 19, *ad absurdum* for Baroco and Bocardo, mnemonic letters as an optional aid. Doctrine in `DOCTRINE.md`; choices in `DECISIONS.md` (2026-12-02, Phase 2 planning).

Routes: `/reduccion` (hub), `/reduccion/directa`, `/reduccion/absurdum`, `/reduccion/modos`.

- [x] **M0 Planning** [F]: doctrine digest, decisions with the user, this list, branch.
- [x] **M1 Logic core** [F; tests S·medium]. Pure TypeScript in `src/lib/logic/`. Verified on 2026-12-02: 121 tests.
  - `syllogism.ts`: terms *S*, *M*, *P*; a categorical proposition with any two of them; figure from the place of the middle; the table of the 19 moods; recognition of the four perfect moods. Written to be shared with Phase 3.
  - `conversion.ts`: simple and *por accidente*, with a reason code when a species does not admit it.
  - `reduction.ts`: board state, the operations (convert a premise, transpose, reconvert the conclusion), the first-figure check with its verdicts, whether the original conclusion can still be reached, the shortest reduction from any state, and the decoding of the mnemonic consonants.
  - `absurdum.ts`: for a mood with a premise in O, the contradictory of the conclusion, the premise to refute, the Barbara and the contradiction, derived and not written out by hand.
  - `exercises/reduccion.ts` and `progress.ts`: case keys are mood ids; stats for `reduccion.directa` and `reduccion.absurdum` added without losing stored Phase 1 data.
  - Done when the tests pass for: the figure and vowels of all 19 moods; the conversion table; the 13 shortest reductions equal to the table in `DOCTRINE.md` and to the decoded consonants of each name; no direct reduction for Baroco and Bocardo; the two Barbaras of notes 4.5 §5; old stored progress still loading.
- [x] **M2 Board design** [F designs; user approves]: the look of the syllogism board at 320 px and on a laptop, in light and dark: the original syllogism, the working copy, a selected proposition with its operations, the list of steps taken, the feedback line. Shown to the user in the browser before the components are built. The arbiter's proposals in `DECISIONS.md` are confirmed here. Approved on 2026-12-02 on the mock at `/reduccion/boceto`, with one correction: the reconverted conclusion is a row of its own under the conclusion of the first-figure syllogism.
- [x] **M3 Spanish content** [O·high]: `src/lib/content/reduccion.ts` (mode titles and instructions, operation labels, a message for every verdict and reason code of M1, the steps and prompts of *ad absurdum*, the reference texts on the figures and the consonants) and the `reduccionModes` list in `es.ts`. Wording from notes 4.5, 3.6 and 4.3. Done when a test renders every message for every mood and the user has approved the wording. Approved on 2026-12-02; 65 content tests.
- [x] **M4 Shared components** [O·medium; store S·low]: a syllogism card (major, minor, rule, conclusion; coloured term letters; rows that can be selected by tap and keyboard), the operations panel, the step list; the progress store extended to the new exercises. The mock is rebuilt from them and measured against the approved one.
- [x] **M5 Reducción directa** [O·medium]: the free board for the 13 moods, with undo and restart, the «primera figura» check, the drawn conclusion and its reconversion, hints, «Ver la solución», weighted choice of the next mood and a way to pick one.
- [x] **M6 Reducción *ad absurdum*** [O·medium]: Baroco and Bocardo, guided step by step.
- [x] **M7 Los modos** [O·medium]: the 19 moods by figure; choosing one shows its reduction step by step; the mnemonic consonants explained, as an option. Verified on 2026-12-02.
- [x] **M8 Hub and shell** [S·medium]: `/reduccion` with its mode cards and progress summary; the home card and navigation marked available. Verified on 2026-12-02.
- [x] **M9 Concrete terms** [F logic; bank and wording O·high; tests S·medium; pages O·medium]: asked for by the user on 2026-12-03. `logic/triples.ts` (three nouns and their extensions; truth computed), the bank `content/ternas.ts`, the messages of `content/reduccion.ts` written with the terms of a triple, the switch «Términos abstractos / concretos» on both exercises, abstract first and concrete once every mood of the exercise has been gone through. Choices in `DECISIONS.md` (2026-12-03). Verified on 2026-12-03: 358 tests.
- [x] **M10 QA and release** [F; user gives the go-ahead]: 320 px, keyboard only, dark mode, production build; push the branch for a preview URL; merge to `main`. Released on 2026-12-03: `main` at commit ba399ec, built and deployed by Cloudflare and checked on the live site.

## Phase 3 — Resolución de silogismos

Branch `phase-3-resolucion`. The course's algorithm in four steps (notes 4.4) on all 64 pairs of premises, with concrete terms from the bank of triples. Doctrine in `DOCTRINE.md`; choices in `DECISIONS.md` (2026-12-03, Phase 3 planning).

Routes: `/resolucion` (hub), `/resolucion/guiada`, `/resolucion/resolver`, `/resolucion/algoritmo`.

- [x] **M0 Planning** [F]: doctrine digest, decisions with the user, this list, branch.
- [x] **M1 Logic core** [F; tests S·medium]. Pure TypeScript in `src/lib/logic/`. Verified on 2026-12-03: 1026 tests.
  - `resolution.ts`: how a term is taken; the 64 pairs; `resolve` (the terms, the figure, the four conditions each with its data, the kind of trap on the major and on the minor, the quality, the quantity, the conclusion and its mood, or the conclusion with the extremes reversed); `diagnose` (a verdict for any answer of the student).
  - `triples.ts`: the nouns of a triple in other roles (`recast`); whether a pair can be proposed with a triple.
  - `exercises/resolucion.ts`: case keys, the settings of a pair in the bank, the generator with its mix.
  - `progress.ts`: stats for `guiada` and `resolver`, without losing stored data.
  - Done when the tests pass for: the 19 pairs that conclude equal to the table of the moods; the conditions broken by each of the 45 equal to the tables in `DOCTRINE.md`; the eight reversed pairs and their moods; Camestres, Camenes and Baroco valid, OA-2 and OA-4 not; `diagnose` over every possible answer for the 64 pairs; at least four settings in the bank for every pair; old stored progress still loading.
- [x] **M2 Design mock** [F designs; user approves]: `/resolucion/boceto` on the real engine, with draft wording: the premises card (nouns plain, then coloured by role; how each term is taken; the conclusion filling in), the guided questions, the list of the four conditions, the conclusion builder and «No hay conclusión» with its rules, the feedback line. 320 px and laptop, light and dark. The arbiter's proposals in `DECISIONS.md` are confirmed here. Approved on 2026-12-03 on the mock at `/resolucion/boceto`, as it stood.
- [x] **M3 Spanish content** [O·high; extraction S·low]: first the sentence helpers shared with the reduction move to `src/lib/content/silogismo.ts` (the reduction's wording unchanged to the character). Then `src/lib/content/resolucion.ts`: the modes, the questions of the guided mode, a message for every verdict and every condition (the tips on the major and the minor chosen by the kind of trap), the hints, the solution in four steps, the texts of the consultation page; `resolucionModes` in `es.ts`. Done when a test renders every message for the 64 pairs and the user has approved the wording. Written and reviewed on 2026-12-03 (1117 tests); approved by the user the same day.
- [x] **M4 Shared components** [O·medium, two briefs on disjoint files; the view module and the rebuilt mock F]: terms shown before and after they are identified (`lexicon.ts`, `Term`, `TermLegend`) and the marks of how a term is taken (`SyllogismRow`), done at M2 and reviewed here; `resolution-view.ts` (what a page shows at each moment, the draft of a conclusion); `PremisesCard`; `ConditionList`; `ConclusionBuilder`; `ResultPanel`; `ResolutionSteps`; a one-line header for `SyllogismCard`. The mock is rebuilt from them and measured against the approved one; the pages of Phase 2 are unchanged. Verified on 2026-12-03: 1321 tests. Choices in `DECISIONS.md` ("Shared components of the resolution (M4)").
- [x] **M5 Resolución guiada** [O·medium]: `/resolucion/guiada`. Verified on 2026-12-03.
- [x] **M6 Resolver** [O·medium]: `/resolucion/resolver`, with hints, «Ver la solución» and the weighted choice of the next pair. Verified on 2026-12-03.
- [x] **M7 El algoritmo** [O·medium]: `/resolucion/algoritmo`, the steps and rules and the explorer of the 64 pairs; prerendered whole. Verified on 2026-12-03. Choices in `DECISIONS.md` ("The pages of the resolution (M5 to M7)").
- [x] **M8 Hub and shell** [F]: `/resolucion` with its mode cards and progress summary; the home card and navigation marked available; the mock deleted. Verified on 2026-12-03.
- [x] **M9 QA and release** [F; user gives the go-ahead]: 320 px, keyboard only, dark mode, production build; push the branch for a preview; merge to `main`. The QA was done on 2026-12-03 (one fix: the focus of «Borrar el progreso»). Released on 2026-12-03: the preview of the branch and then the live site were checked.

## Phase 4 — English and Italian

Branch `phase-4-idiomas`. The three tools in English and in Italian beside the Spanish, which does not change for its students (same addresses, same wording, same look, plus a language switcher). Vocabulary in `GLOSSARY.md`; choices in `DECISIONS.md` (2026-12-04, Phase 4 planning).

Routes: Spanish at the root as now; `/en/…` and `/it/…` with translated paths (`/en/square/build`, `/it/quadrato/costruire`; the table is in `GLOSSARY.md`). A language is released by adding it to `LANGS` in `src/lib/i18n/routes.ts`; until then it is not built.

- [x] **M0 Planning** [F]: the decisions with the user, this list, the branch, the draft of `GLOSSARY.md`. Done on 2026-12-04.
- [x] **M1 Routing spike** [F]: on the production build, the pages under `[[lang=lang]]` with a matcher in `src/params.ts`, translated paths through the `reroute` hook, `<html lang>` through `transformPageChunk`, the 404. Passed on 2026-12-04; the throwaway is commit 40febac on the local branch `spike/phase-4-routing`.
- [x] **M0b Glossary** [F; user decides]: the open points of `GLOSSARY.md` settled with the user on 2026-12-04 (`DECISIONS.md`, "Glossary").
- [ ] **M2 Refactor, Spanish only**. Gate after each step: `npm run verify`; the Spanish tests changed only in their import paths; the prerendered Spanish pages equal to those of `main` tag by tag (a build of `main` in a scratch worktree; asset hashes, the bootstrap script and comment nodes normalised).
  - [x] **M2a Routes** [S·medium]: the pages under `src/routes/[[lang=lang]]/`; `src/params.ts`; `src/lib/i18n/routes.ts` (pure data: `ALL_LANGS`, `LANGS` with Spanish alone, the paths, `pathFor`, `parsePath`, `internalPath`, `langOf`, `localizedEntries`) with its test; `src/lib/i18n/links.ts` (`href(key, lang)`, `link(key)`, the compile-time check of the keys against the generated route ids); `src/hooks.ts` (`reroute`); `src/hooks.server.ts` and `%lang%` in `src/app.html`; `prerender.entries` in `vite.config.ts`; the root `load` returning `lang`; `route` keys in the shell in place of `href`; every link through `link()`. Verified on 2026-12-04: 1333 tests; the fourteen prerendered pages equal to those before the change; with the three languages switched on for a trial, 40 pages with the right `lang` and links.
  - [x] **M2b Content per language** [types F; S·medium, in parallel on disjoint files]: `src/lib/content/es/` (today's files moved; `es.ts` becomes `shell.ts`), `content/types.ts` (`Content`: the tables derived from the Spanish bundle, the functions as explicit interfaces), `content/context.ts`, the root `+layout.ts` returning the bundle (Spanish static, the others by dynamic import), `useContent()` in the 54 importers; `reduction-steps.ts` and `resolution-view.ts` take what they need as parameters; `Lexicon` moves to `logic/triples.ts`; `content.locale` in place of `'es'`. The gzipped size of the bundle is measured. Verified on 2026-12-04: 1333 tests; the Spanish tests changed only in their import paths; the fourteen prerendered pages equal to those of `main`; the three tools tried on the production build. The whole Spanish content now loads with the first page: the home page asks for 69.6 kB of gzipped JavaScript (44.1 kB on `main`), an exercise for about 4 to 21 kB more than before. Choices in `DECISIONS.md` ("Content per language").
  - [x] **M2c Grammar out of the logic layer** [O·medium]: `logic/render.ts` keeps `Build`, `classifyBuild`, `buildFor`, the choice ids and a `TermPair` of `id` and `materia`; `logic/triples.ts` keeps `Noun { sg, pl }`; `content/es/grammar.ts` implements `SquareGrammar` and holds the Spanish noun and pair (`SyllogismWording` stays in `es/silogismo.ts`, with `piece`); the three `/cuadro` pages, `Proposition`, `ConclusionBuilder`, the fixtures; the sentence tests moved to `content/es/grammar.test.ts` with their assertions unchanged. Verified on 2026-12-04: 1335 tests (two new, for the guards); the fourteen prerendered pages equal to those of `main`; the two builders tried on the production build. Choices in `DECISIONS.md` ("Grammar out of the logic layer").
  - [ ] **M2d Shared dispatch of the reduction** [O·medium]: `content/shared/reduccion-messages.ts` (the six functions that call the engine, parameterised by a language's phrases); `components/term-prose.ts`. `CLAUDE.md` brought up to date (languages, architecture, routes).
- [ ] **M3 Shell** [F; user approves the switcher]: the language switcher (the one change to the Spanish pages), the error page by the language of its path, `document.documentElement.lang`; the bank checks made generic (`content/testing/bank.ts`); `content/parity.test.ts`; a dev-only pseudo-language that brackets every Spanish string, to exercise the routes, the 404 and overflow and to expose text that bypasses the content.
- [ ] **M3b The illicit minor named in Spanish** [F or O·high; user approves the wording]: asked for by the user on 2026-12-04, to harmonize the three languages. The Spanish names the «menor ilícito» wherever it now says that the minor term «se ampliaría» (the constant `amplifiesMinor` and its neighbours in `resolucion.ts`, the tip of the consultation page), and says that it is avoided by giving the conclusion the quantity of the minor term in its premise; the test that bans «menor ilícito» is turned round; `DOCTRINE.md` amended. Nothing else of the Spanish changes. Done before M5, since the translations are made from the Spanish.
- [ ] **M4 Grammar and banks, Italian and English** [O·high, four in parallel; user approves the banks and the sentence forms]: `content/{it,en}/grammar.ts`, `silogismo.ts`, `terminos.ts`, `ternas.ts`, each with its tests. The extensions of every translated triple are checked again as facts. Then the interfaces are frozen.
- [ ] **M5 Messages, Italian and English** [O·high, one file per subagent; user approves the wording]: `shell.ts`, `cuadro.ts`, `reduccion.ts`, `resolucion.ts`, `progreso.ts`. The arbiter reads every message against the glossary (and Contat's text for the Italian); the doubtful points go to the user.
- [ ] **M6 QA and release** [F; user gives the go-ahead]: per language on the production build: every route 200 with its `lang`, unknown paths 404; each exercise to the end with wrong answers; keyboard only; 320 px and 1280 px sweeps for overflow; dark mode; the switcher from every page; progress shared across languages; Spanish unchanged. Preview of the branch, then the merge to `main`. Italian may be released before English.

## Backlog (unscheduled)

- Harder levels for the square: hide corner letters and relation labels; give the proposition unplaced.
- A "con materia" variant of the inference exercise (legacy exercise part 2).
- Combined exercises with conversion and equipollence.
- Reduction, harder levels: the student builds the conclusion of the first-figure syllogism; the name of the mood is hidden.
- *Ad absurdum* for the other imperfect moods (the notes say it works for all of them; the first-figure mood is then not always Barbara).
