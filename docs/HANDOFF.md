# Handoff

**Updated:** 2026-12-02 · **Branch:** `phase-1-cuadro` · **Last commit:** "Add design system, app shell and Spanish content for the square" (see `git log -1`)

## Where we are

Phase 1. M0–M4 are built and pass check, lint, test (47 tests) and build. M2 (look) and M4 (Spanish wording) are **waiting for the user's review** before they are ticked. Next to build: M5, the square component.

## Done and verified

- **M0** Working system: `CLAUDE.md`, `docs/*`.
- **M1** Scaffold: SvelteKit 3, Svelte 5 (runes), TypeScript 6 strict, adapter-static, Vitest, ESLint, Prettier. `.claude/launch.json` has a `dev` server on port 5173.
- **M3** Logic core in `src/lib/logic/`: `proposition.ts`, `square.ts` (relations, `infer` with the rule cited, materia), `render.ts` (Spanish sentences, builder pieces), `exercises/cuadro.ts` (generators and checkers). Tested against the tables in `DOCTRINE.md`.
- **M2** (built, awaiting review) Design tokens `src/lib/styles/tokens.css`, `base.css`; shell components in `src/lib/components/` (SiteHeader, SiteFooter, ToolCard, ToolGlyph, ModeCard, Placeholder); routes `/`, `/cuadro`, placeholders for `/cuadro/{explorar,construir,inferir}`, `/reduccion`, `/resolucion`. Checked in the browser at 375 px and desktop, light and dark: no overflow, no console errors.
- **M4** (built, awaiting review) `src/lib/content/terminos.ts` (30 term pairs, 10 per materia), `src/lib/content/cuadro.ts` (doctrine, rule explanations, exercise text), `content.test.ts`.

## In progress

Nothing half-finished.

## Next actions

1. Apply whatever the user says about the look (M2) and the wording (M4); then tick both in `ROADMAP.md`.
2. **M5 Square component** (Opus · medium; Fable writes the brief and reviews in the browser): `src/lib/components/Square.svelte`. Corners A/E/I/O in the course layout, six labelled relation lines, corner states (given, empty, filled, correct, wrong), tap and keyboard access, usable at 375 px. Relations are told apart by line style and hue, never green or red.
3. **M6 Construir** then **M7 Inferir** (Opus · medium): replace the placeholder routes; set `available: true` for the mode in `src/lib/content/es.ts` as each ships.
4. M8 progress store, M9 explore mode, M10 QA and release.

## Waiting on the user

- **Look (M2):** home and `/cuadro` in the browser, phone and laptop, light and dark.
- **Wording (M4):** `src/lib/content/terminos.ts`, `src/lib/content/cuadro.ts`, `src/lib/content/es.ts`. Points Opus flagged for the teacher:
  - Builder group labels are «Cuantificador» and «Cópula» («Signo» is the scholastic term but already means the linguistic sign in the course).
  - Short form of «indeterminada» is «Ind.».
  - Existential import is stated of the universal as such (the body of the notes' warning box), not only of the universal affirmative (its heading).
  - Materia descriptions in `cuadro.ts` (`materia.*.description`) should be checked against notes 3.2.
  - Pairs to check: `atenienses-griegos` (necessary), `virtudes-buenas`, `pinos-altos`; the bare-noun E form («Ninguna ballena es mamífero»).
  - «atenienses / franceses» and «hombres / blancos» were left out of the bank on purpose (nationality is not per se; «blancos» can be read racially).
- **Leftover folder:** `.scaffold-tmp/` (120 MB, git-ignored) is still on disk. The scaffolding subagent's attempt to delete it was denied by the permission system, so it was left for the user to delete.

## Gotchas

- **SvelteKit 3:** there is no `svelte.config.js`; the adapter is configured in `vite.config.ts`. The `$lib` alias is gone: import with `#lib/...` (package.json `imports`), and with a `.js` suffix for TypeScript modules (`#lib/content/es.js`).
- Internal links must go through `resolve()` from `$app/paths` (lint rule); hrefs from content are cast `as RouteId`.
- Vitest hides console output of passing tests. To read all 120 rendered sentences: `npx vitest run src/lib/content --silent=false`.
- `rules.contradictory` in `cuadro.ts` states both directions because it is not told the given value; consider passing the value when building M7.
- The square is in course unit **3** (`../logic-mooc/course-notes/03-enunciacion/3.5-cuadro-oposiciones.md`), not unit 4.
- Local Node is v26; `.node-version` says 24. Check Cloudflare's supported versions at M10.
- Nothing has been pushed. Do not push or deploy without the user's go-ahead.
