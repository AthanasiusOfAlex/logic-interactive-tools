# Handoff

**Updated:** 2026-12-02 · **Branch:** `phase-1-cuadro` · **Last commit:** "Add progress tracking and the explore mode of the square" (see `git log -1`)

## Where we are

Phase 1. Everything buildable for the square is built and verified (M0–M9): shell, logic, content, the square diagram, both exercises, progress tracking and the explore mode. `npm run verify` passes (60 tests). What remains is M10 (final QA and release), plus the user's review of the Spanish wording (M4), which can be applied at any time.

## Done and verified

- **M0–M3**: working system, scaffold, design system and shell (look approved by the user), logic core.
- **M5 Square** `src/lib/components/Square.svelte`, `SquareCorner.svelte`, `Proposition.svelte`, `PieceChoice.svelte`, `TruthBadge.svelte`.
- **M6 Construir** `/cuadro/construir`: tested in the browser at 375 px and desktop, light and dark, concrete and abstract terms; non-canonical hint, feedback, retry, solution and focus handling all work.
- **M7 Inferir** `/cuadro/inferir`: all eight cases answered in the live page from an independent copy of the course table and accepted; wrong answers get the right rule; materia remark appears only for indeterminate corners with concrete terms.
- **M8 Progress** `src/lib/logic/progress.ts`, `src/lib/stores/progress.svelte.ts`, `ProgressSummary.svelte` on `/cuadro`: first-attempt results per case in localStorage (`logica-interactiva:v1`), weaker cases weighted up, terms setting remembered, two-step reset. Tested in the browser.
- **M9 Explorar** `/cuadro/explorar`: materia selector with truth badges, selectable corners and relations, Euler diagrams, existential-import note. Tested in the browser.
- Shared exercise components: `ExerciseHeader`, `AnswerPanel`, `FeedbackList`, `ExerciseActions`.

## In progress

Nothing half-finished.

## Next actions

1. **Wording review (M4)**: apply the user's corrections to `src/lib/content/` (see "Waiting on the user"), then tick M4.
2. **M10 QA** (Fable): keyboard-only pass through both exercises and the explore page; screen-reader labels; check at 320 px; reduced motion; a production build served with `npm run preview`.
3. **M10 Release** (needs the user): merge `phase-1-cuadro` into `main`, push to GitHub, and connect the repo in the Cloudflare Pages dashboard (framework preset SvelteKit, build command `npm run build`, output directory `build`; confirm the Node version against Cloudflare's current docs). Then check the live URL: pages load, deep links work, `X-Robots-Tag: noindex` is served.
4. Phase 2 (Reducción) starts with its own planning session.

## Waiting on the user

- **Spanish wording**, all in `src/lib/content/`: `terminos.ts` (30 term pairs), `cuadro.ts` (doctrine, rules, exercise and explore text), `es.ts` (shell), `progreso.ts` (progress). Points flagged for the teacher:
  - Builder group labels «Cuantificador» and «Cópula» («Signo» is the scholastic term but already means the linguistic sign in the course).
  - Short form of «indeterminada»: «Ind.».
  - Existential import is stated of the universal as such (body of the notes' warning box), not only of the universal affirmative (its heading).
  - Materia descriptions (`cuadro.materia.*.description`) to be checked against notes 3.2.
  - The four readings of the Euler diagrams (`cuadro.explore.euler`) and the diagrams themselves, which shade the portion of P that the enunciation puts in play, following `logic-mooc/images/3.3-extension-aeio.svg`.
  - Pairs to check: `atenienses-griegos` (necessary), `virtudes-buenas`, `pinos-altos`; the bare-noun E form («Ninguna ballena es mamífero»).
  - «atenienses / franceses» and «hombres / blancos» were left out of the bank on purpose.
- **Leftover folder:** `.scaffold-tmp/` (120 MB, git-ignored) is still on disk; a subagent's attempt to delete it was denied by the permission system, so it is left for the user to delete.
- **Release:** go-ahead to push and to connect Cloudflare Pages.

## Gotchas

- **Verify with `npm run verify`.** Piping the individual commands through `tail` in an `&&` chain hid a type error once.
- **SvelteKit 3:** no `svelte.config.js` (adapter is in `vite.config.ts`); import with `#lib/...` and a `.js` suffix for TypeScript modules; internal links through `resolve()` from `$app/paths`, hrefs from content cast `as RouteId`.
- Exercises are generated in `onMount`, never during SSR (pages are prerendered). The store must not touch `localStorage` at module scope.
- Rule texts take `(given, target, value)`; only the contradictory rule uses `value`. The `pair()` helper writes «E e I».
- To read all 120 rendered sentences: `npx vitest run src/lib/content --silent=false`.
- A dev server may already be running on port 5173 (`.claude/launch.json`, name `dev`).
- The square is in course unit **3** (`../logic-mooc/course-notes/03-enunciacion/3.5-cuadro-oposiciones.md`), not unit 4.
- Local Node is v26; `.node-version` says 24. Check Cloudflare's supported versions at M10.
- Nothing has been pushed. Do not push or deploy without the user's go-ahead.
