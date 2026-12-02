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
- [ ] **M10 QA and release** [F; user connects Cloudflare]. QA done 2026-12-02; `main` pushed; the first Cloudflare build failed for want of `wrangler.jsonc`, now added. Release pending a successful deploy.

## Phase 2 — Reducción de los modos imperfectos

Starts with its own planning session. The course's algorithmic method with step-by-step feedback (notes 4.5), all imperfect moods of the 19, *ad absurdum* for Baroco and Bocardo, mnemonic letters as an optional aid.

## Phase 3 — Resolución de silogismos

Starts with its own planning session. The course's algorithm (notes 4.4), porting the tested engine from `laboratory/SyllogismSolver/src/logic/syllogism.ts`. Open doctrinal points are listed in `DECISIONS.md`.

## Backlog (unscheduled)

- Harder levels for the square: hide corner letters and relation labels; give the proposition unplaced.
- A "con materia" variant of the inference exercise (legacy exercise part 2).
- Combined exercises with conversion and equipollence.
