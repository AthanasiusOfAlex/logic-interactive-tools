# Lógica interactiva

Interactive exercises for students of a course in Aristotelian logic. The app is in Spanish; the code and the documentation are in English.

It is one static web app that will hold three tools:

| Tool                                   | What the student does                                                                | Status      |
| -------------------------------------- | ------------------------------------------------------------------------------------ | ----------- |
| **Cuadro de oposiciones**              | Works with the four propositions A, E, I, O and the relations between them           | Available   |
| **Reducción de los modos imperfectos** | Reduces syllogisms in the imperfect moods to the perfect moods of the first figure   | In planning |
| **Resolución de silogismos**           | Finds the conclusion that follows from two premises, or recognises that none follows | In planning |

## The square of opposition

The square has three modes:

- **Explorar.** Tap a relation to read its rule, tap a corner to see its Euler diagram, and choose a _materia_ (necesaria, imposible, contingente) to see which propositions are true and which are false.
- **Construir.** One proposition is given at its corner. The student builds the other three from a quantifier and a copula.
- **Inferir.** One proposition is given as true or false. The student marks each of the others as verdadera, falsa or indeterminada, and the feedback names the rule that applies.

The exercises use concrete Spanish sentences by default, with an abstract _S_/_P_ option. Progress is kept in the browser's `localStorage`; there is no backend and no account. Cases the student gets wrong come up more often.

## Development

Requires Node 22.17 or later.

```bash
npm install
npm run dev      # dev server
npm run verify   # types, lint, tests and build, stopping at the first failure
```

The individual checks are `npm run check`, `npm run lint`, `npm test` and `npm run build`. `npm run preview` serves the production build.

## How it is built

SvelteKit (Svelte 5, TypeScript strict) with the static adapter. Every page is prerendered, so the build is a plain folder of files.

```text
src/lib/logic/        pure TypeScript: propositions, relations, inference, exercise generators (unit-tested)
src/lib/content/      all Spanish text and the bank of term pairs
src/lib/components/   the square, the answer controls, the shell
src/lib/stores/       progress in localStorage
src/lib/styles/       design tokens and base styles (hand-written CSS)
src/routes/           the pages
static/               _headers and robots.txt (the site asks not to be indexed)
docs/                 roadmap, decisions, doctrine digest, handoff notes
laboratory/           earlier prototypes, kept as an archive; not built or linted
```

No Spanish text is hard-coded in components: it all lives in `src/lib/content/`.

## Deployment

The site is a static build, so any static host works. It is set up for a Cloudflare Worker that serves static assets, built from the Git repository:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

`wrangler.jsonc` tells Wrangler to upload the `build` folder as it is. The Node version is read from `.node-version`.

## License

[MIT](LICENSE)
