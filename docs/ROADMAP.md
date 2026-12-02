# Roadmap

Tags: **F** = Fable (arbiter, main session); **O** = Opus subagent; **S** = Sonnet subagent; then the effort level. A box is ticked only after Fable has verified the work.

## Phase 1 — App shell and Cuadro de oposiciones

- [x] **M0 Working system** [F]: `CLAUDE.md`, `docs/*`, branch `phase-1-cuadro`, commit the `laboratory/` move.
- [x] **M1 Scaffold** [S·low]: SvelteKit, TS strict, adapter-static, Vitest, ESLint/Prettier, fonts, `.node-version`, `.claude/launch.json`. Done when check, test and build pass.
- [ ] **M2 Design system and shell** [F designs; S·medium builds]: tokens, layout, header/nav, home with three cards, placeholders, responsive, dark mode. Built and browser-checked; **awaiting the user's review of the look.**
- [x] **M3 Logic core** [F; tests S·low]: propositions, relations, inference, materia, rendering. Done when all 24 inference cases and 12 materia values pass.
- [ ] **M4 Spanish content** [O·high]: about 30 term pairs across the three materias, UI strings, feedback templates. Built and tested; **awaiting the user's review of the wording.**
- [ ] **M5 Square component** [O·medium]: corners, labelled relation lines, states, tap and keyboard access.
- [ ] **M6 Exercise 1, Construir el cuadro** [O·medium].
- [ ] **M7 Exercise 2, Inferir valores** [O·medium].
- [ ] **M8 Progress** [S·low]: local stats, weaker cases more often, reset.
- [ ] **M9 Explore mode** [O·medium]: relation rules, Euler diagrams, materia selector.
- [ ] **M10 QA and release** [F; user connects Cloudflare Pages].

## Phase 2 — Reducción de los modos imperfectos

Starts with its own planning session. The course's algorithmic method with step-by-step feedback (notes 4.5), all imperfect moods of the 19, *ad absurdum* for Baroco and Bocardo, mnemonic letters as an optional aid.

## Phase 3 — Resolución de silogismos

Starts with its own planning session. The course's algorithm (notes 4.4), porting the tested engine from `laboratory/SyllogismSolver/src/logic/syllogism.ts`. Open doctrinal points are listed in `DECISIONS.md`.

## Backlog (unscheduled)

- Harder levels for the square: hide corner letters and relation labels; give the proposition unplaced.
- A "con materia" variant of the inference exercise (legacy exercise part 2).
- Combined exercises with conversion and equipollence.
