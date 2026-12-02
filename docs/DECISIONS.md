# Decisions

Dated log. Newest at the bottom. Do not reopen these without the user.

## 2026-12-02 — Project setup

- **One app, three tools**, replacing the prototypes in `laboratory/`. The prototypes are raw material only.
- **Language:** app in Spanish; communication with the user in English.
- **Stack:** SvelteKit (Svelte 5, TypeScript strict) with `adapter-static`. Chosen by the user as "Svelte + Vite + TypeScript"; SvelteKit adds file-based routes and prerendering and still outputs a plain static folder.
- **Hosting:** Cloudflare Pages, auto-deploy from the GitHub repo. `main` publishes.
- **Privacy:** unlisted URL with noindex; no login. A login can be put in front later without changing the app.
- **Progress:** stored on the student's device only (localStorage). No backend, no accounts.
- **Devices:** phones and laptops equally. Tap and keyboard; no hover-only behaviour, no drag-and-drop.
- **Styling:** hand-written CSS with design tokens; self-hosted fonts.

## 2026-12-02 — Square of opposition

- **Source is unit 3 (3.5, 3.3)**, not unit 4.
- **Three modes:** Explorar (the "recurso interactivo" promised in notes 3.5), Construir (exercise 1), Inferir (exercise 2).
- **Exercise 1 input:** the student assembles each proposition from a quantifier and a copula. Not typed, not multiple choice.
- **Sentences:** concrete Spanish sentences by default, with an abstract *S/P* option.
- **Materially coherent exercises:** each term pair is tagged with its materia, and the generator only states a truth value that the materia makes true. Reason: students should not be told that an evidently true sentence is false.
- **Inference is by form only.** Where the form leaves a value indeterminado, that is the right answer even if the materia would settle it; feedback may add what the materia would tell us.
- **Non-canonical combinations** («Todo… no es», «Ningún… no es») are rejected by the builder with a hint; they are equipollent rewordings, not one of the four forms.
- **Colour:** green and red are reserved for correct/incorrect. Relations are told apart by line style and other hues.

## 2026-12-02 — Implementation

- **SvelteKit 3** conventions apply: no `svelte.config.js`; imports use the `#lib/...` alias, not `$lib`.
- **Fonts:** EB Garamond (headings, propositions) and Source Sans 3 (interface), self-hosted through Fontsource.
- **Colour scheme** follows the device (`prefers-color-scheme`); there is no manual toggle.
- **Content files:** `es.ts` (shell), `cuadro.ts` (the square), `terminos.ts` (term pairs). No Spanish is hard-coded in components.
- **Builder labels:** «Cuantificador» and «Cópula». **Short form of «indeterminada»:** «Ind.». Both pending the user's confirmation.
- **Term bank:** only pairs whose materia is beyond dispute; contingent pairs use true accidents only (place, colour, posture, state, occupation, origin). «atenienses / franceses» and «hombres / blancos» are left out.

## Open, for later phases

- Phase 3: check the actual extension of *P* rather than the shorthand in notes 4.4 line 18, which misfires in figures 2 and 4.
- Phase 3: how to present premise pairs that yield a conclusion only with the extremes reversed (8 of the prototype's 45 "no conclusion" cases).
