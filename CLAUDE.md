# Lógica interactiva

One static web app with three tools for students of the Aristotelian logic course in `../logic-mooc`:

1. **Cuadro de oposiciones** (Phase 1, released)
2. **Reducción de los modos imperfectos** (Phase 2, released)
3. **Resolución de silogismos** (Phase 3, released)

## Session protocol

- **Start of session:** read `docs/HANDOFF.md`, check that `git log -1` matches its commit stamp, and continue from its "Next actions". Do not re-plan what is already decided in `docs/DECISIONS.md`.
- **During:** rewrite `docs/HANDOFF.md` (and the "current focus" line of `docs/RESUME_PROMPT.md`) at every milestone boundary and before every commit. Tick tasks in `docs/ROADMAP.md` only after they are verified.
- **When the user says they are stopping:** update HANDOFF and RESUME_PROMPT, commit, and show the resume prompt.
- **Git:** work on the phase branch (Phase 1 was `phase-1-cuadro`; create a new one for each phase), commit at each verified milestone, merge to `main` at the end of the phase. `main` is what Cloudflare publishes (a Worker serving the static build; see `wrangler.jsonc`). Never push or deploy without the user's go-ahead.

## Language

- Everything the student sees is **Spanish**. All UI strings live in `src/lib/content/`: `es.ts` for the shell, one file per tool (`cuadro.ts`, …), and the term pairs in `terminos.ts`. No Spanish text is hard-coded in components.
- Talk to the user in **English**. Code, comments, commit messages and docs are English.
- Doctrine and wording must match the course. `docs/DOCTRINE.md` is the digest; the course notes in `../logic-mooc/course-notes/` are the authority.

## Delegation policy

The main session runs on Fable and acts as arbiter: it plans, decides, writes briefs, reviews and verifies. Implementation goes to subagents (Agent tool) with an explicit `model` and `effort`.

| Tier | Model · effort | Kind of work |
|---|---|---|
| Arbiter | Fable (main session) | Architecture; doctrine and pedagogy decisions; logic-core types and truth tables; visual direction; briefs; review of every delegated diff; browser verification; handoff docs |
| Builder | Opus · medium (high for Spanish content) | Components with design or interaction subtlety; Spanish term bank and feedback copy |
| Routine | Sonnet · low (medium if multi-file) | Scaffolding and config; shell boilerplate; storage; tests from a supplied truth table; mechanical refactors |
| Lookup | Haiku · low | File searches and inventories only |

Rules:

- Every delegated task gets a brief: goal, files it may create or touch, interfaces it must satisfy, what it must not touch, and the acceptance commands.
- Parallel subagents only on disjoint files.
- A subagent that meets a doctrinal or design ambiguity stops and reports; it does not guess.
- A subagent's report is not proof: read the diff, run the acceptance commands, check in the browser.
- If a delegated task fails review twice, re-scope it or do it directly.
- Write small, critical files directly when the brief would be as long as the code.

## Architecture

SvelteKit (Svelte 5 runes, TypeScript strict), `adapter-static`, fully prerendered. App at the repo root.

- `src/lib/logic/`: pure TypeScript, no Svelte imports, unit-tested with Vitest.
- `src/lib/content/`: Spanish strings and term bank.
- `src/lib/components/`, `src/lib/stores/`, `src/lib/styles/tokens.css`.
- `src/routes/`: `/` home, `/cuadro/{explorar,construir,inferir}`, `/reduccion`, `/resolucion`.
- `static/`: `_headers` (noindex), `robots.txt`.
- `laboratory/`: archived prototypes. Raw material only; never imported, built or linted.

Conventions:

- Hand-written CSS with design tokens; no utility framework. Component styles are scoped.
- No hover-only behaviour; everything works by tap and by keyboard.
- Green and red are reserved for correct/incorrect feedback.
- Progress is stored in `localStorage` only; there is no backend.

## Commands

```bash
npm run dev      # dev server
npm run check    # svelte-check (types)
npm test         # Vitest
npm run build    # static build into build/
npm run verify   # all of the above checks, stopping at the first failure
```

Before committing a milestone run `npm run verify` (check, lint, test and build in a strict chain). Do not pipe the individual commands through `tail` in an `&&` chain: that hides failures.
