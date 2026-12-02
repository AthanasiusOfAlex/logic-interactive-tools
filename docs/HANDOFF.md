# Handoff

**Updated:** 2026-12-02 · **Branch:** `phase-1-cuadro` · **Last commit:** the M0 commit (see `git log -1`)

## Where we are

Phase 1, milestone M0 done: the working system exists and the prototypes are archived under `laboratory/`. No app code yet.

## Done and verified

- Plan approved by the user (summarised in `ROADMAP.md` and `DECISIONS.md`).
- `CLAUDE.md`, `docs/DOCTRINE.md`, `docs/DECISIONS.md`, `docs/ROADMAP.md`, `docs/RESUME_PROMPT.md`, this file.

## In progress

Nothing half-finished.

## Next actions

1. **M1 Scaffold** (Sonnet · low): SvelteKit at the repo root with Svelte 5, TypeScript strict, `adapter-static`, Vitest, ESLint, Prettier; self-hosted fonts; `.node-version`; `.claude/launch.json` for the dev server; exclude `laboratory/` from lint and type checks. Accept when `npm run check`, `npm test`, `npm run build` pass.
2. **M2 Design system and shell**: Fable writes `src/lib/styles/tokens.css` and the visual direction; Sonnet builds layout, header, home with three cards, placeholder pages. Then the user reviews the look in the browser.
3. **M3 Logic core** (Fable): `src/lib/logic/`, tested against the tables in `DOCTRINE.md`.
4. **M4 Spanish content** (Opus · high): `src/lib/content/terminos.ts` and `es.ts`. Then the user reviews the wording.

## Waiting on the user

Nothing yet. Coming up: visual review (M2), Spanish wording review (M4), connecting Cloudflare Pages (M10).

## Gotchas

- The square is in course unit **3** (`../logic-mooc/course-notes/03-enunciacion/3.5-cuadro-oposiciones.md`), not unit 4.
- `.gitignore` already ignores `build/` and `dist/`; `.svelte-kit/` must be added by the scaffold.
- Local Node is v26; Cloudflare's build image may default to an older version. Pin an LTS in `.node-version` and check Cloudflare's docs at M10.
- Nothing has been pushed. Do not push or deploy without the user's go-ahead.
