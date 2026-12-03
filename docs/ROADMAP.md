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

Starts with its own planning session. The course's algorithm (notes 4.4), porting the tested engine from `laboratory/SyllogismSolver/src/logic/syllogism.ts`. Open doctrinal points are listed in `DECISIONS.md`.

## Backlog (unscheduled)

- Harder levels for the square: hide corner letters and relation labels; give the proposition unplaced.
- A "con materia" variant of the inference exercise (legacy exercise part 2).
- Combined exercises with conversion and equipollence.
- Reduction, harder levels: the student builds the conclusion of the first-figure syllogism; the name of the mood is hidden.
- *Ad absurdum* for the other imperfect moods (the notes say it works for all of them; the first-figure mood is then not always Barbara).
