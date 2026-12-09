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

- The app is written in **Spanish**, the original, and is offered in **English** and **Italian** too (Phase 4, released). A language is built and offered only once it is in `RELEASED` (`src/lib/i18n/routes.ts`), where all three are since 2026-12-04. The Spanish must not change for its students.
- Everything the student sees comes from the content of the page's language: one bundle of type `Content` (`src/lib/content/types.ts`), assembled in `src/lib/content/<lang>/index.ts`. Each language (`es/`, `it/`, `en/`) has `shell.ts` for the shell, one file per tool (`cuadro.ts`, `reduccion.ts`, `resolucion.ts`), `grammar.ts` and `silogismo.ts` for the sentences, `progreso.ts`, and the term banks `terminos.ts` and `ternas.ts`; Italian and English also have `nouns.ts` (their noun types). The Spanish is the original: a translation has the same keys and the same cases.
- Components read the content with `useContent()` (`src/lib/content/context.ts`). No text is hard-coded in components, and nothing outside `src/lib/content/` imports from a language's directory (ESLint refuses it).
- The vocabulary of the three languages is in `docs/GLOSSARY.md`; it binds every translation.
- Talk to the user in **English**. Code, comments, commit messages and docs are English.
- Doctrine and wording must match the course. `docs/DOCTRINE.md` is the digest; the course notes in `../logic-mooc/course-notes/` (Spanish) are the authority.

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

- `src/lib/logic/`: pure TypeScript, no Svelte imports and no language (no wording, no grammar), unit-tested with Vitest.
- `src/lib/content/`: `types.ts` (what a language must provide), `context.ts` (`useContent()`), `index.ts` (the loader), `shared/` (what every language shares), and one directory per language (`es/`, `it/`, `en/`) with its strings, its grammar and its term banks; `testing/` (the checks of a bank that hold in every language, the harvesters of every message, the pseudo-language) and `parity.test.ts` (every language against the Spanish).
- `src/lib/i18n/`: `routes.ts` (the languages and the translated paths) and `links.ts` (`link(key)`, `href(key, lang)`).
- `src/lib/components/`, `src/lib/stores/`, `src/lib/styles/tokens.css`.
- `src/routes/`: the root layout and error page, and the pages under `[[lang=lang]]/`: `/` home, `/cuadro/{explorar,construir,inferir}`, `/reduccion/{directa,absurdum,modos}`, `/resolucion/{guiada,resolver,algoritmo}`. Spanish is at the root; the other languages are under a prefix with translated paths (`/en/square/build`).
- `static/`: `_headers` (noindex), `robots.txt`.
- `laboratory/`: archived prototypes. Raw material only; never imported, built or linted.

Conventions:

- Hand-written CSS with design tokens; no utility framework. Component styles are scoped.
- No hover-only behaviour; everything works by tap and by keyboard.
- Every internal link goes through `link()` or `href()` of `#lib/i18n/links.js`; a route is named by its Spanish path (`'cuadro/construir'`).
- Green and red are reserved for correct/incorrect feedback.
- Progress is stored in `localStorage` only; there is no backend.

## Commands

```bash
npm run dev         # dev server
npm run dev:pseudo  # dev server with every language, released or not
npm run check       # svelte-check (types)
npm test            # Vitest
npm run build       # static build into build/
npm run verify      # all of the above checks, stopping at the first failure
```

Before committing a milestone run `npm run verify` (check, lint, test and build in a strict chain). Do not pipe the individual commands through `tail` in an `&&` chain: that hides failures.
