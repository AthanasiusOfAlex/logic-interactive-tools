# Resume prompt

Paste this into a new session:

```text
Continue the Lógica interactiva project. Read docs/HANDOFF.md and carry on from "Next actions", following the delegation policy and session protocol in CLAUDE.md. Current focus: Phase 4 (English and Italian) on the branch phase-4-idiomas. Done: the plan, the glossary (docs/GLOSSARY.md, all its vocabulary approved by the user), the routing spike, the whole refactor M2, the shell M3 (the language switcher in the header, shown once there is a second language; the generic checks of the banks, the parity test, the pseudo-language of npm run dev:pseudo) and M3b (the Spanish names the «menor ilícito», the wording approved by me). M4 is done (src/lib/content/it and en: nouns, grammar, silogismo, terminos, ternas, with tests; the banks and the sentence forms approved by me; American spelling for the English). M5 is done (the messages of both languages, their bundles, the parity test; the wording approved by me; npm run dev:pseudo shows them). M6 is half done: the QA of both languages passed on the production build and the three languages are released in the build on the branch (RELEASED in src/lib/i18n/routes.ts); the branch is pushed and its preview checked; the live site is still the Spanish of main. Next: with my go-ahead, merge to main and push, which deploys; then check the live site and close Phase 4.
```
