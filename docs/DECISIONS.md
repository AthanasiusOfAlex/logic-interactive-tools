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
- **Builder labels:** «Cuantificador» and «Cópula». **Short form of «indeterminada»:** «Ind.». Confirmed by the user on 2026-12-02, together with all other wording in `src/lib/content/`.
- **Term bank:** only pairs whose materia is beyond dispute; contingent pairs use true accidents only (place, colour, posture, state, occupation, origin). «atenienses / franceses» and «hombres / blancos» are left out.

## 2026-12-02 — Exercises, progress and explore mode

- **One interaction pattern for both exercises:** tap a corner to select it, answer in the panel below the square, then check. Selection moves on to the next unanswered corner.
- **Truth badges** (V, F, Ind.) are told apart without green or red: V is solid ink, F is outlined, Ind. is dashed in the `--open` colour.
- **Relation lines** follow the course figure without its red: contraries solid, subcontraries dotted, subalternation with arrows, contradictories dashed. Highlight is the accent colour.
- **Progress** counts only the first check of each exercise; using "Ver la solución" counts as an attempt that was not correct. A case never attempted has weight 2; otherwise `1 + 3 × (1 − correct/attempts)`.
- **Explore mode** uses selection where the notes say "al pasar el cursor", since the app must work by tap. Euler diagrams shade the portion of P that the enunciation puts in play, as in the course figure, using the term colours (S blue, P green).

## 2026-12-02 — Release

- **Cloudflare Pages settings:** preset None, build command `npm run build`, output `build`, Node from `.node-version` (22). The SvelteKit preset is wrong for a static-adapter build.
- **404:** the build ships a `404.html` (adapter fallback) so unknown URLs get a real 404 page in Spanish rather than the home page.
- **Open source:** the repository is public under the MIT license, with a README (user's decision). The site itself stays unlisted and noindexed.
- **Hosting is a Cloudflare Worker with static assets, not a Pages project.** The user created the project through the dashboard's default flow, which makes a Worker (Workers Builds: build `npm run build`, deploy `npx wrangler deploy`). We keep it: Cloudflare recommends it and it needs only `wrangler.jsonc` (assets from `build/`, `not_found_handling: 404-page`). This supersedes "Cloudflare Pages" above; the Pages settings listed here are no longer used.
- **`wrangler.jsonc` is required.** Without a config, `wrangler deploy` auto-configures the project for SvelteKit's Cloudflare adapter (rewrites the build script, points at `.svelte-kit/cloudflare`) and the deploy fails.
- **Cloudflare recommends Workers Builds** for new Git-connected projects; we stay on Pages as the user chose. Revisit only if Pages is retired.

## 2026-12-02 — Phase 2 planning (Reducción)

Decided by the user:

- **Terms are abstract:** *S*, *M*, *P*, coloured as in the figures of notes 4.5. Concrete syllogisms are in the backlog.
- **Free board.** Every legal operation is applied and commented on; an illegal one is refused with its reason. Any valid reduction counts. Where the student's reduction is not the traditional one (possible only for Darapti and Bamalip), the traditional one is shown at the end.
- **The board draws the conclusion.** The student declares that the syllogism is in the first figure; the board checks, names the perfect mood and draws its conclusion. The student must notice whether it is the original conclusion and reconvert it if not.

Settled before this session and kept:

- **Scope:** the fifteen imperfect moods, fourth figure included. Thirteen reduce directly; Baroco and Bocardo only *ad absurdum*, and *ad absurdum* is offered only for those two.
- **No drag-and-drop.** Notes 4.5 imagine dragging terms; the app works by tap and keyboard.

The arbiter's proposals, **confirmed by the user on 2026-12-02** when the board design was shown (M2):

- **Three modes:** «Reducción directa» (the board), «Reducción ad absurdum» (Baroco and Bocardo, guided), «Los modos» (the 19 moods with each reduction step by step; the reference the notes point to).
- **Legal operations follow notes 3.6.** Simple conversion of E and I; *por accidente* of A, and of E too, since the notes say it exists though it is not useful. Refused: any conversion of O, simple conversion of A, *por accidente* of I.
- **Dead ends are said at once.** When an operation leaves a state from which the original conclusion can no longer be reached (for instance a premise weakened *por accidente*), the board says so and offers «Deshacer».
- **The engine searches; it does not follow a script.** The reductions come from a search over the legal operations, and the tests hold them against the table in `DOCTRINE.md` and against the consonants of each name.
- **Names are shown, the mnemonic is optional.** An exercise is headed by the name and figure of its mood, without the target. A switch reveals what the consonants mean.
- **A first attempt is correct** when the reduction is finished with no refused operation, no dead end, no failed check, no hint and without «Ver la solución». A legal detour that still leads to the goal does not count against it.
- **Term colours:** `--term-s/m/p` as in the course. *P* is green there, as it already is in the Euler diagrams of the square. Green and red are otherwise still reserved for correct and incorrect, so the course figure's green and red notes are not copied.
- ***Ad absurdum* steps:** choose the contradictory of the conclusion; say which premise it replaces; place the two propositions as major and minor of the Barbara; the board draws its conclusion and the student says which granted premise it contradicts.

## 2026-12-02 — Board design (M2)

Approved by the user on the mock at `/reduccion/boceto`:

- **Two syllogisms.** The original is printed on the page and never changes. The working copy («Tu reducción») is a card whose propositions are tiles: tap one to select it, and the panel under the card offers the conversions.
- **Columns.** A syllogism is set in columns (role, quantifier, subject, copula, predicate), so that the place of the middle can be seen. Terms are italic, bold and in the term colours.
- **The goal is shown, the state is not.** The working copy is headed «Meta: primera figura» with a small sketch of sub-prae. The board never says which figure the premises stand in now; that is the student's claim. When the claim holds, the heading becomes the perfect mood.
- **Both conversions are always offered** for the selected proposition; the one the species does not admit is refused with its reason.
- **The reconverted conclusion is a row of its own** (the user's correction). The conclusion of the first-figure syllogism stays where it was drawn («Concl.»: «Ningún *P* es *S*» for the Celarent of Camestres), because the reconverted proposition is not the conclusion of that syllogism. Under it, joined by a down arrow that names the conversion, stands the «Conclusión reconvertida». A further conversion acts on that last row. The engine gives both: `drawnConclusion`, `isReconverted`, `reconversionOf`.
- **Feedback line** between the card and the panel: neutral for an operation applied; red for a refusal, a dead end and a failed claim; green for a claim that holds and for the end.
- **Steps** («Pasos») in the accent colour, each with its before and after; «Deshacer» and «Empezar de nuevo» with them; «Pista» and «Ver la solución» as quiet links.
- **Layout.** On a phone: original, working copy, feedback, panel, help, steps. From 54rem: the original and the steps on the left; the working copy, the feedback and the panel on the right.
- ***Ad absurdum*:** a stepper of four steps, the original with its propositions tagged, the Barbara as a second card, and the contradiction in the `--open` colour, not in red.
- **Vocabulary.** The words of the mock (`boceto/draft.ts`) are approved as the vocabulary of the tool: «Tu reducción», «Silogismo original», «Mayor / Menor / Concl.», «Simplemente / Por accidente», «Transponer», «Ya está en primera figura», «Comprobar la reducción», «Pasos», «Deshacer», «Empezar de nuevo», «Pista», «Ver la solución», «Las letras del nombre», «Conclusión reconvertida». The full sentences of M3 still go to the user.

## 2026-12-02 — Spanish content (M3)

The wording of `src/lib/content/reduccion.ts` is approved by the user, with these points put to them expressly:

- **Panel prompt:** «Selecciona una proposición para convertirla.» (not «Toca una premisa…»: the panel also converts the conclusion, and the app works by keyboard).
- **A failed first-figure claim names the figure** the premises stand in and where the middle is. It is the only message that does; no other message says the present figure, and none but the hints gives away the next step.
- ***Ad absurdum* asks one thing at each step:** the contradictory of the conclusion; «¿Qué premisa se refuta?»; «¿Cuál de las dos hace de mayor?»; which granted premise the Barbara contradicts. This replaces "say which premise it replaces, then place the two propositions" of the planning: the supposition always takes the place of the refuted premise, so asking it would answer the next step.
- **A wrong supposition in step 1** is explained by the square: the subcontrary can be true together with the conclusion; the subalternant would make the conclusion true.
- **«Proposición» and «premisa»** in this tool, as notes 4.5 say; the square keeps «enunciación».
- **«Armar el Barbara»**, as the course figure says.
- **Completion** says «… se reduce a Celarent, con los mismos términos», never «con la misma conclusión».

## 2026-12-02 — Reducción directa (M5)

Choices of the arbiter for the real page, **confirmed by the user on 2026-12-02** after trying it:

- **The next mood** is drawn with the weights of the progress store (weaker moods more often), never the same mood twice running. «Elegir otro modo», a closed list between the instructions and the board, lets the student pick any of the thirteen, grouped by figure.
- **Progress is recorded once per exercise**, when the reduction is first checked as complete or when «Ver la solución» is used. The rule for a correct first attempt is the one of the planning. «Empezar de nuevo» does not give a second first attempt; a mood picked again from the list does. An exercise left unfinished is not recorded.
- **«Ver la solución» shows the traditional reduction** (the one the name prescribes), from the start, with the neutral message «Se muestra la solución: repasa sus pasos.»; the green «Reducción completa» is kept for the student's own reduction.
- **A valid reduction that is not the traditional one** is accepted in green like any other, and the traditional steps are listed after it. It is told by where it ends: the same premises in the same places as the traditional reduction (`isTraditional` in `reduction.ts`), so a detour on the traditional road still counts as traditional.
- **Focus.** A new mood puts the focus on the original syllogism, so it is seen and announced. When the first-figure claim holds, the focus goes to the conclusion drawn and not to «Comprobar la reducción»: a keyboard user should look at the conclusion before checking it. When the reduction is complete, to «Siguiente modo».
- **The page shows no statistics**; the hub will (M8), as in the square.

Decided by the user on 2026-12-02, from a bug they found (the conclusion reconverted simply several times left a step for each time):

- **A step that takes the board back to where it stood before removes the steps taken since**, instead of adding one: a simple conversion made twice, the premises transposed twice, or a longer round trip. «Pasos» is then always the road from the original syllogism to the board as it stands, without returns. The feedback line still comments on the operation itself. The arbiter extended the user's case (the step just before) to any earlier state of the board, and the user accepted that; `revisited` and `sameBoard` in `reduction.ts`.

## 2026-12-02 — Reducción ad absurdum (M6)

Choices of the arbiter for the page, **confirmed by the user on 2026-12-02**. The four questions and every sentence were approved in M3, and the look in M2 (the sketch under the mock, commit 050d5f2).

- **One question at a time, and a right answer moves on at once.** The feedback line says why the answer was right while the panel already asks the next thing. A wrong answer is explained in red, and that option can no longer be chosen; there is no hint and no «Ver la solución», since each wrong answer already says what to look at.
- **Step 1 offers the four propositions** over the terms of the conclusion (A, E, I, O), in an order drawn anew each time: in both moods the conclusion is an O and the answer an A.
- **Steps 2 and 4** are answered with «La mayor» or «La menor» of the original; **step 3** with one of the two propositions of the new syllogism.
- **The original is tagged from the start:** the premises «concedida», the conclusion «se supone falsa». When step 2 is answered, the refuted premise becomes «concedida · se refuta» and is marked in the `--open` colour.
- **The new syllogism is built in sight.** Its card appears when step 1 is answered, with the supposition alone; step 2 adds the premise that is kept; neither has a role yet. When step 3 is answered they take their places as major and minor, the board draws the conclusion, and the card is headed «Barbara, 1.ª figura».
- **The end.** The feedback line confirms the contradiction; the two propositions that clash and the closing «Absurdo: …» stand in the `--open` box; under it «Reducción completa: …» and «Siguiente modo».
- **Why not directly** («Baroco no se reduce directamente: …») is said from the start, under the original syllogism.
- **«Siguiente modo» alternates** between Baroco and Bocardo; with only two moods there is no list to pick from. «Empezar de nuevo» begins the same mood again.
- **Progress:** a first attempt is correct when the four questions are answered right at the first try. Recorded once, at the end; «Empezar de nuevo» gives no second first attempt.

## 2026-12-02 — Los modos (M7)

Choices of the arbiter for the page, **confirmed by the user on 2026-12-03** after trying it. The strings of `reduccion.modos` were approved in M3; four small ones were added by the arbiter (`listLabel`, `vowels`, `reduced`, `announce`).

- **A reduction is shown whole, not walked through:** the mood as it is written, the steps of its traditional reduction (the same «Pasos» list as on the board, each conversion with its before and after), and the first-figure syllogism it arrives at, with the reconverted conclusion under its arrow where there is one. It is the view «Ver la solución» gives in the exercise, so the tool has one picture of a reduction. The alternative weighed and set aside: a walk through the boards one step at a time with «Anterior» and «Siguiente»; it shows the transposition happening, but a table of consultation should be read at a glance, and the exercise is where the steps are taken one by one.
- **Index and detail.** The nineteen moods by figure, each figure with its heading («Segunda figura (prae-prae)») and its line from the reference table; the chosen mood beside them from 54rem, under them on a phone. The page opens on Barbara, the first of the table, so it is never empty and is prerendered whole.
- **Every mood has the same card:** the figure, the name, «vocales A-E-E», the syllogism in columns, the legend of the terms and «Las letras del nombre» (closed). Under it: «Modo perfecto» with its note; or «Reducción» with the steps and the «Silogismo reducido»; or «Solo ad absurdum» with why it has no direct reduction, the summary, the Barbara with its tagged premises and the «contradice» box, as at the end of the exercise.
- **Only the traditional reduction is shown**, also for Darapti and Bamalip, which have a second valid one.
- **The consonants twice, both closed:** the general key («Las consonantes») under the list, and the letters of the chosen name in its card.
- **Choosing a mood leaves the focus on its button**, so the list can be gone through by keyboard; a screen reader is told what is now shown («Camestres se reduce a Celarent.»), and on a phone the page scrolls to the mood.
- **No link from a mood to its exercise yet**, and no address for a single mood (`/reduccion/modos#camestres`); both are possible later.

## 2026-12-02 — Hub (M8)

Choice of the arbiter, **confirmed by the user on 2026-12-03**:

- **«Borrar el progreso» stays one reset for the whole app.** Each hub shows only the progress of its own exercises (the square: «Construir» and «Inferir»; the reduction: «Reducción directa» and «Reducción ad absurdum»), but the button clears everything, as its approved question says: «¿Borrar todo el progreso de este dispositivo?». The alternative, a reset for each tool, would need new wording and is easy to add later.

The hub itself follows the square's: the heading and lead of `es.reduccion`, the three mode cards under «Ejercicios y consulta», and «Tu progreso». «Los modos» records nothing and has no line there.

## 2026-12-03 — Concrete terms in the reduction (M9)

Decided by the user, after trying the exercises (it replaces "Terms are abstract … concrete syllogisms are in the backlog" of the Phase 2 planning):

- **The exercises are also given with concrete terms from a term bank**; the user holds this essential.
- **Abstract first, then concrete.** Once the student has gone through all the moods of an exercise with *S*, *M* and *P*, the exercise goes on with concrete terms. For *ad absurdum* that is after Baroco and Bocardo, so the two are not cycled through endlessly.
- **The student can go straight to concrete terms** if he wishes.
- **A note on the longer road** (asked for after the pages were shown): where a mood can be reduced by two roads, as Darapti, the student who takes the longer one is told that there is a simpler way, and that in a mood of this kind the order of the premises does not matter for validity.

Choices of the arbiter. They were shown to the user on 2026-12-03, who answered with the point on the longer road and the go-ahead for QA; the bank and the new wording were **approved by the user on 2026-12-03**, after the release («I approve of the word choice»):

- **Done before the release**, since nothing of Phase 2 is published yet: QA and the release become M10.
- **A triple of nouns with its extensions.** A concrete syllogism is a mood and three nouns in the roles *S*, *M*, *P*, each pair tagged with how the extensions stand (`within`, `contains`, `apart`, `overlaps`; `src/lib/logic/triples.ts`). The truth of every proposition is computed from the tags. A mood is proposed only with a triple that *suits* it: the three propositions are true, and none is a particular that holds only because its universal does («Algunos perros son animales»). The tests check that the tags of a triple are possible together and that every mood has at least four triples.
- **Nouns only**, so that every conversion reads naturally; the house style of the square (plural, except E).
- **«Términos abstractos / Términos concretos»** is a switch on each exercise, as in the square. Untouched, it follows the rule above (`reduccionTerms: 'auto'` in the stored settings); once the student uses it, his choice holds for both exercises. Changing it gives the same mood again with the other terms. While it is untouched, a note under it says how many moods are done with *S*, *M*, *P* and what happens then.
- **The first pass goes through every mood once.** While a mood has not been attempted with the terms in use, the next mood is drawn among those not yet attempted; after that the weights of the progress decide, as before (this refines the M5 choice). A mood counts as gone through when an exercise with it has been recorded: finished, or its solution shown.
- **Progress.** Concrete exercises are counted under their own case keys (`camestres:concrete`), in the same exercise; the hub shows one line for each exercise as before. Stored progress from before is the abstract one.
- **«Los modos» stays abstract**: it is the table of the course.
- **A term mentioned alone** in a message is the singular noun in guillemets («El medio, «olivo», queda sub-prae»), as notes 4.4 write it. The approved abstract wording is unchanged; only the two refusals that speak of a term «tomado» have a concrete variant, so that the participle agrees: «tomaría el término «mamífero» universalmente».
- **The look.** A concrete term is written upright, semi-bold, in the colour of its role; the legend under the original gives each noun with its role. The columns are kept where a proposition fits on one line; where it does not (a phone, the narrow original card), each proposition runs as a sentence after its role. Side by side (from 54rem) the original and the working copy are set in the same size. The green of *P* in the light theme was darkened a little (`#137537`) so that a word in it is legible on every ground.
- **How the longer road is told.** The note is given at the transposition of premises that are alike (the same species, the middle in the same place; `alikePremises` in `reduction.ts`), when it takes them out of the order of the original conclusion. Of the nineteen moods only Darapti has such premises. The feedback line then says: «Premisas transpuestas: la que era la menor hace ahora de mayor, y la mayor de menor. En un modo como este, con las dos premisas de la misma especie y el medio en el mismo lugar, el orden de las premisas no importa para la validez. Desde aquí la reducción sigue siendo posible, pero hay un camino más corto, sin transponer.» It does not say which the shorter road is (the hint does), and the detour does not spoil a correct first attempt. Bamalip's second road (it begins with a conversion, not a transposition) gets no note on the way; at the end both moods still show the traditional steps, as before. The wording is the arbiter's; approved with the rest.
- **The bank** (`src/lib/content/ternas.ts`): 40 triples from geometry, numbers, plants, animals and the sky, at least four for every mood.

## 2026-12-03 — Release of Phase 2

- **Released with the user's go-ahead** («Merge to main and push») after they had the preview of the branch: `phase-2-reduccion` merged into `main` by fast-forward and pushed (commit ba399ec). Cloudflare built and deployed it; on the live site every route answers 200 with the `noindex` header, an unknown address answers 404, and `/reduccion/directa` shows the exercise.
- **Previews of a branch** need an empty `previews` block in `wrangler.jsonc` (`wrangler preview` refuses to run without it). Added before the release; the production deploy is unaffected by it.
- **The bank of triples and the wording added with the concrete terms** (the note on the longer road, the two concrete refusals, the notes under the switch) went out as the arbiter wrote them and were approved by the user the same day, after the release.

## 2026-12-03 — Phase 3 planning (Resolución)

Decided by the user:

- **Three modes:** «Resolución guiada» (the four steps of notes 4.4, one question at a time), «Resolver» (only the two premises: the student builds the conclusion or says there is none, and the feedback points to the step that went wrong), «El algoritmo» (consultation: the steps and the rules, with an explorer of the 64 pairs of premises).
- **Concrete terms only in the exercises**, from the bank of triples, as in every example of notes 4.4: with *S*, *M*, *P* the first step would be given away. The nouns take the colours of their roles only once the student has identified them. The consultation page uses *S*, *M*, *P*.
- **The eight pairs that conclude only with the extremes reversed** (AE-1, IE-1, IE-2, OA-2, AE-3, AO-3, IE-3, IE-4) are in the exercises. The right answer is «No hay conclusión», as the algorithm teaches; the feedback adds that with the premises in the other order they do conclude (the marginal note of 4.4). The tool never says of these eight that nothing follows. A student who builds the reversed conclusion is told that it follows but is not the conclusion asked for. This closes the open point on the reversed pairs.
- **«No hay conclusión» must be justified:** the student then names one of the four conditions; any that the pair really breaks is accepted.
- **How the rule on the extremes is taught** (the user's note on doctrine, given with the approval of the plan). In the explanation of «¿Se amplía algún extremo en la conclusión?», in the hints and in the feedback: the minor cannot be amplified if the method is followed, provided the student reads rightly how *S* is taken, and the case to watch is *S* as the predicate of a universal affirmative; the illicit major is the serious trap and can only arise when a premise is negative, because the conclusion is then negative and *P*, its predicate, is taken universally; it is easier to spot when *P* is the subject of the major, and best disguised when the major is a universal affirmative and the minor is negative. Written out in `DOCTRINE.md`.

Settled by the arbiter with the plan the user approved:

- **The engine checks how *P* is really taken**, not the shorthand of notes 4.4 §2 («mayor afirmativa + una premisa negativa»), which as a rule would condemn Camestres, Camenes and Baroco and miss OA-2 and OA-4. This closes the other open point. The notes themselves may deserve an amendment: to be raised with the user, in `../logic-mooc`.
- **The engine is rewritten on the Phase 2 types**, not ported from `laboratory/SyllogismSolver`, which is in English, uses that shorthand, asks only for the species of the conclusion and has a term bank without truth data. Its enumeration of the 64 pairs and its mix of exercises are what is kept.
- **The three nouns of a triple may take any roles** (`recast`): the facts of a triple are about its nouns, not about who is *S*. With that every one of the 64 pairs has at least six true settings in the present bank, so the bank is not extended for now.
- **The tips on the major must not condemn Camestres, Camenes and Baroco**, where the major is a universal affirmative and the minor negative but *P* is the subject of the major: the disguised trap is an A major with *P* as its **predicate** (AE-1, AO-1, AE-3, AO-3).

The arbiter's proposals, to be confirmed by the user on the mock (M2) and with the wording (M3):

- **Premises in the conventional order**, the major first; the instructions say so.
- **The mix.** About 55 % of the exercises conclude. Among those that do not, the illicit major and the middle never universal come up twice as often as two negatives or two particulars; the four disguised pairs are sure to be met, and so are, among those that conclude, the moods with *S* as predicate of a universal affirmative (Darapti, Felapton, Bamalip, Fesapo). Within each share the pair is drawn by the weights of the progress, never the same pair twice running. The case key is the pair (`AE-1`).
- **A concrete exercise is true:** both premises are true of the nouns and none is an understated particular; where the pair concludes, the conclusion too.
- **The feedback of a sterile pair uses the facts of the triple:** it says whether the conclusion that tempts is false or, though true, does not follow, as notes 4.4 §4 do.
- **Answers that are not the conclusion though something in them is right** are not counted as correct and get their own message: the converse of the conclusion; a weakened conclusion.
- **The other diagnoses:** the middle in the conclusion and the extremes reversed (step 1); the wrong quality (step 3); a quantity too wide (step 4); a conclusion from premises that give none (step 2, with the conditions broken); «No hay conclusión» where there is one; the wrong rule named.
- **The guided mode, in outline:** which term is the middle; which extreme will be the subject of the conclusion; the four conditions in the order of the notes, then whether there is a conclusion; the quality; how *S* is taken in the minor and so the quantity; the tool then writes the conclusion and names the mood. A wrong answer is explained and that option is closed, as in *ad absurdum*.
- **Progress.** In «Resolver» a first attempt is correct when the first check is right, with no hint and without «Ver la solución»; in the guided mode, when every question is answered right at the first try. Recorded once per exercise.
- **The mood is named, never asked for.**

## 2026-12-03 — Resolution mock (M2)

**Approved by the user on 2026-12-03, as it stood**, and with it the arbiter's proposals of the planning (the order of the premises, the mix, the true exercises, the feedback of a sterile pair from the facts of the nouns, the answers that follow without being the conclusion, the outline of the guided mode, the mood named and never asked). The rules of the progress and the naming of a «menor ilícito» go with the wording (M3). The same day the user allowed the amendment of notes 4.4 §2 in `../logic-mooc`: its bullet on the fourth condition now tells how *P* is taken in the major (subject of a particular, predicate of an affirmative, the disguised case under «Todo *M* es *P*», and Camestres, Camenes and Baroco as the cases with nothing amplified); the change is in that working tree, not committed.

What the mock shows:

- **The card.** The two premises as rows (major, minor), a rule, the conclusion row (a dashed placeholder «La conclusión, si la hay», then the conclusion or «No hay conclusión»). The nouns are upright and uncoloured until identified; the middle takes its colour after the first question, the extremes after the second, and the legend lists only what is identified. The mood and the figure appear in the title line only at the end, and the card turns green only for a pair that concludes and was answered right.
- **How a term is taken:** a small mark under the noun, «univ.» (ink) or «part.» (faint), with a key under the legend. In the guided mode a mark appears when its question is answered (the middle, then *P*, then *S*); in the free mode all appear at the end. The line of the mark is kept from the start, so the rows do not move.
- **The four conditions** as a list under the card (after the panel on a phone): pending (number), met (tick, «se cumple») or failed («falla», in the dashed `--open` treatment, not red), each with one line of explanation once settled. Shown from the moment the terms are identified in the guided mode, and at the end in the free mode.
- **The guided questions:** the middle; the subject of the conclusion; how many negative premises (ninguna / una / las dos); how many particular ones; in which premise the middle is taken universally (mayor / menor / las dos / ninguna); how *P* is taken in the major, asked only when a premise is negative; the quality; how *S* is taken in the minor. The run stops at the first condition that fails. Whether there is a conclusion is not a question of its own: the answer to the last condition says it.
- **The free mode:** a sentence built from four groups of chips (cuantificador, sujeto, cópula, predicado; the three nouns in the singular, in alphabetical order, so the order gives nothing away), or «No hay conclusión» and then one of four faults. «Todo… no es» is turned away as in the square. «Pista» and «Ver la solución» (the four steps written out).
- **Tones:** an answer that follows though it is not the conclusion (the converse, the subaltern, the conclusion of the reversed pair, Bamalip's «Todo *P* es *S*») is commented in the neutral tone, not in red; it still does not count as correct.
- **Wording** is a draft (`boceto/draft.ts`), for the vocabulary only; M3 writes it properly.

Done early, at M2 rather than M4, so that the mock shows the true look: `setLexicon(get, known?)` and `shows(term)` in `lexicon.ts`; `Term` without its colour for a term not yet identified; `TermLegend` listing only the identified terms; `marks` on `SyllogismRow` (rows with nouns only; the rows with letters have no marks yet). All inert without the new arguments: the pages of Phase 2 were checked unchanged. M4 reviews them and finishes them.

Left for M4 to settle: on a phone the propositions flow as sentences and the kept line of the marks makes their leading loose; the title line of the card is empty until the end.

## 2026-12-03 — Spanish content of the resolution (M3)

Written by an Opus subagent from the approved draft, reviewed by the arbiter (every distinct message of the 64 pairs read, with nouns and with *S*, *M*, *P*). **Approved by the user on 2026-12-03**, with the arbiter's recommendation on each of the four points put to them (below). The arbiter's choices:

- **The module mirrors the draft**: `questionsFor`, `guidedClosing`, `conditionDetail`, `verdictText`, `solutionSteps`, and the labels under `resolucion.shared`, `.guiada`, `.resolver`. New: `hintTexts` (two hints: the first says whether the premises conclude and recalls the method; the second points at the quality and at where to look for the quantity, or at the condition to examine) and `resolucion.algoritmo` (a first version of the texts of the consultation page; M7 may reshape it).
- **A wrong answer is told what it misread**: which premise is negative or particular and by which words; for the middle, only the premise misjudged. Under a «Todo» the message is always «Aunque la mayor diga «Todos los…», … es su predicado».
- **The guard is in the wording**: where the major is an A with *P* as its subject and the minor is negative, the message says «La mayor es afirmativa, pero … es su sujeto, no su predicado».
- **A reversed pair closes with «No hay conclusión con «…» como sujeto»**, then the note on the other order. «Estériles» is said only of the 37 pairs that conclude in neither order.
- **A correct «No hay conclusión» gets a short reason** (one clause) and the note; the full reason is in the list of conditions.
- **A sterile pair speaks of its conclusion in the conditional** («una conclusión sería afirmativa…»), and only a pair that concludes gets «El término menor queda a salvo si se sigue el paso 4» under the fourth condition.
- **Laws cited**: 3 (the middle stays out of the conclusion), 4, 5, 8, 2, 6 or 7 for the quality.
- **The extraction**: `src/lib/content/silogismo.ts` holds what the two tools of the syllogism share (the wording of a proposition, the roles, the figures, the legend); `reduccion.ts` re-exports it and its 65 tests pass unchanged.

The four points put to the user with the wording, all settled on 2026-12-03 as the arbiter recommended, which is the wording as it stands:

- **No «menor ilícito»:** the notes name only the «mayor ilícito», so an amplified minor is «ampliaría el término menor (ley 2)» (the constant `amplifiesMinor`).
- **The truth of a tempting conclusion** is said plainly, «que además es falso» / «aunque sea verdad», not with the notes' «materialmente».
- **«Ese cuantificador mide a su sujeto»** keeps its verb.
- **The explorer labels the eight reversed pairs «No hay conclusión»**, like the other pairs without a conclusion; the note on the other order says the rest.

## 2026-12-03 — Shared components of the resolution (M4)

Settled by the arbiter; the first two are the points M2 left open, and both change what the approved mock showed. **Confirmed by the user on 2026-12-03.**

- **The header of the card is one line.** «Premisas» stands in the title line until the end; for premises that conclude, the mood and the figure then take its place («Silogismo» stays for screen readers). The empty band under «Premisas» is gone and the card is 24 px shorter; the rows do not move when the name comes. `SyllogismCard` takes `inline` for this; without it, it renders as before.
- **The line of the marks is kept only once it is needed.** In the guided mode it comes with step 2, when the terms are identified (the legend and, on a laptop, the list of the conditions arrive at the same moment); in the free mode it comes with the marks, at the end. Before that the rows are set tight: at 320 px the card starts 81 px shorter (270 against 352). The price is that the card grows once, at the end of step 1; on a phone the panel already moved by as much between answers, with the height of the feedback line. The stacked mark under its noun is kept on a phone as on a laptop: the same reading on every screen.
- **The pages own the state; one plain module says what is shown.** `resolution-view.ts`: `guidedView(r, answered, done)`, `settledView(r)` and `BLANK_VIEW` give a `ResolutionView` (the terms identified, the terms marked or null, the states of the conditions or null); `Draft`, `EMPTY_DRAFT`, `answerOf`, `builtOf` for the conclusion being built; `verdictTone`. Tested over the 64 pairs against `questionsFor`.
- **The reasons after «No hay conclusión» are a real radiogroup**: roving tabindex and arrow keys, as in `PieceChoice`. The mock had plain buttons.
- **In the list of the conditions a screen reader hears the label, then the state, then the explanation**; on screen the order is the mock's.
- **Marks on rows with *S*, *M*, *P* are not built.** Only the explorer of «El algoritmo» could want them; the list of the conditions already says how each term is taken. M7 decides.

## 2026-12-03 — The pages of the resolution (M5 to M7)

Settled by the arbiter; **confirmed by the user on 2026-12-03**, with the three strings added for the consultation page:

- **The two exercises are the two halves of the mock**, unchanged, with the progress added. Neither has a way to pick a pair: the explorer of «El algoritmo» is where a given pair is looked up.
- **Guided mode.** Any wrong answer spoils the first attempt; the exercise is recorded once, at its last question. «Empezar de nuevo» goes back to the first question of the same premises and records nothing more. The card turns green at the end for premises that conclude, whatever the wrong answers on the way, as in the mock.
- **Free mode.** The first attempt is correct when the first «Comprobar» is right: a check that is not (a «Todo… no es» included), a hint or the solution spoils it. Recorded once, at the right answer or at «Ver la solución». A wrong check leaves the builder and the focus where they are.
- **«El algoritmo» is one page to read**, in this order: the four steps (the four conditions in a box under the second), how a term is taken (a table), what to watch, the explorer. Nothing is folded away.
- **The explorer is three groups of chips** (the species of the major, of the minor, the figure; Barbara at first) over the board of the mock: the card with the conclusion and the name of the mood, the closing sentence as the live comment, the solution step by step, and the four conditions, all four judged (the guided mode stops at the first that fails). The card is never green: nothing is answered there. The chips show the bare letter and «1.ª»; a screen reader hears «A · universal afirmativa» and «1.ª figura» (`PieceChoice` options take a `label`).
- **No marks under the letters *S*, *M*, *P*** in the explorer: the conditions and the solution say how each term is taken.
- **Three strings added by the arbiter** for the page, approved with it: «Los cuatro pasos» (the heading of the steps) and the headers of the table, «El término es», «Ejemplos», «Está tomado». `explorer.concludes` and `explorer.sterile` are not used: the closing sentence already says it.

## 2026-12-03 — Hub of the resolution (M8)

No new choice. The hub follows the other two: the heading and lead of `es.resolucion`, the three mode cards under «Ejercicios y consulta», and «Tu progreso» with a line for «Resolución guiada» and one for «Resolver»; «El algoritmo» records nothing and has no line there. «Borrar el progreso» is still the one reset for the whole app (see "Hub (M8)", 2026-12-02).

The placeholder page (`Placeholder.svelte`, `es.placeholder`) is no longer used by any route; it is kept, with the `available` flags, for a tool or mode still to come.

## 2026-12-04 — Phase 4 planning (English and Italian)

Asked for by the user on 2026-12-03: the tools in English and in Italian. This amends "Language: app in Spanish" (2026-12-02): the app is in three languages; Spanish remains the original, and the authority for the doctrine is still the Spanish notes.

The user's decisions (2026-12-03):

- **English terminology:** *concept* / *term* and *enunciation* / *proposition* are kept (the intelligible product against its linguistic expression); otherwise standard English terminology: *distributed* / *undistributed*, the illicit process of a term, and the like. So the English does not mirror the Spanish «tomado universalmente», and the rule of the Spanish against «distribuido» stays a rule of the Spanish.
- **Italian** follows the Spanish terminology closely.
- **The term banks** are translated as they stand, and changed wherever something fits the new language better.
- **Addresses:** Spanish stays at the root; English and Italian under a prefix, with translated paths (`/en/square/build`, `/it/quadrato/costruire`).
- **English propositions are plural throughout**, with letters and with nouns: «All S are P», «No S are P», «Some S are P», «Some S are not P»; «All whales are mammals», «No whales are fish». No article is then needed on a predicate noun.
- **The names of the moods are the course's in every language** (Bamalip, Camenes, Dimaris, Fesapo, Fresison), not the Bramantip and Dimatis of some English textbooks. (Corrected on 2026-12-04: this line had Dimatis and Dimaris the wrong way round; the course and the app say Dimaris.)
- **The references to the course keep the same unit numbers** in every language («Unit 3 · 3.5», «Unità 3 · 3.5»).

The arbiter's choices, approved with the plan:

- **One app, one build, one store of progress.** Stored progress has no language in it (species, mood ids, pair ids), so a student's progress shows in whichever language they use. Nothing is stored about the language: the address carries it.
- **A language is a prefix of the path**, an optional matched parameter (`[[lang=lang]]`); the Spanish slugs remain the internal route ids. The table of paths, a `reroute` hook and a link helper do the rest. Proved by the spike of M1. If it ever fails: Spanish paths under the prefix, or real route directories as wrappers.
- **The switcher loads the page anew** (`data-sveltekit-reload`), so no component has to react to a change of language: each reads the content once.
- **The content of a language is one bundle** that satisfies a `Content` type derived from the Spanish bundle, so a missing string or function does not compile. The Spanish files are moved, not rewritten.
- **Grammar belongs to the content, not to the logic layer.** A proposition reaches the components as four slots (quantifier, subject, copula, predicate) joined by single spaces; each language fills them by its own rules. `Noun` keeps only its forms (`sg`, `pl`) in `logic/`.
- **Each language has its own bank**, not a shared bank of facts with three tables of words: gender, length and the boundaries of concepts differ (*ave* and *pájaro* are one word in English and in Italian; «fruta» is not «fruit»).
- **The messages of the resolution are written anew for each language**; those of the reduction share their dispatch. Parity tests over the real engine hold the languages together.
- **Order:** the refactor with Spanish alone, proved against `main`; then the grammar and the banks of both languages, and only then the messages.
- **A glossary comes first** (`GLOSSARY.md`) and is approved by the user before any translation is written.

## 2026-12-04 — Glossary (Phase 4, M0b)

The points of `GLOSSARY.md` put to the user, as they answered on 2026-12-04:

- **The fault is the "illicit process"** of a term (the request had said "illicit procession"). **English names both** the illicit major and the illicit minor, and explains that the illicit minor is straightforwardly avoided by using the distribution (the quantity) of the minor term in its premise.
- **The Spanish and the Italian are harmonized with the English on this point only:** they too name the «menor ilícito» / «minore illecito», with the same explanation. This reverses, for the Spanish, the decision of 2026-12-03 ("No «menor ilícito»"); nothing else of the released Spanish changes, and it keeps «tomado universalmente». The new Spanish sentences are put to the user before they replace the released ones (M3b). The notes 4.4 of the course name only the «mayor ilícito»: ask the user whether they are to be amended.
- **The third tool in English is «Solving syllogisms»** («Guided solving», «Solve», «The algorithm»), at `/en/solving`: in scholastic English "resolution" is analysis.
- **English keeps the course's words:** «the four species», «law 5» with the course's numbers, «Both premises are negative» said plainly.
- **«Superaltern» / «subaltern»** for «subalternante» / «subalternada».
- **Italian E with nouns has no article:** «Nessun cane è gatto».
- **No feminine noun with an initial vowel in the Italian bank**, so that «Nessun'…» never arises.
- **Where the Spanish notes and Contat differ, the Italian follows the notes:** «quarta figura», «la parte più debole», «trasporre le premesse (mutare)».

Not gone through by the user line by line: the rest of the tables of `GLOSSARY.md`, and the translated paths other than `/en/solving`. They stand as the arbiter proposed them and are open to correction.

**Approved on 2026-12-04:** the user then approved all the vocabulary of `GLOSSARY.md` («I approve of all the vocabulary»). The arbiter takes the approval to cover the translated paths too, which are in the glossary and made of the same words; if the user meant the terms only, the paths are still theirs to correct.

## 2026-12-04 — Routes under a language (Phase 4, M2a)

By a Sonnet subagent with a brief, reviewed by the arbiter. The arbiter's choices:

- **The route key is the Spanish path** (`'cuadro/construir'`, `''` for the home page). The shell's `href` fields are now `route` keys; a link is `link(key)` (`src/lib/i18n/links.ts`), which reads the language of the page from `page.data.lang`.
- **`LANGS` holds the languages that are built** (Spanish alone for now) and `ALL_LANGS` the three; the matcher accepts only the prefixes of `LANGS`, so `/en/…` does not exist until English is released.
- **A translated path has as many segments as the Spanish one**, because the relative links of a prerendered page are computed from its internal path. A test holds the table to it.
- **The ESLint rule `svelte/no-navigation-without-resolve` ignores links** (`ignoreLinks: true`): it only recognises a `resolve()` written in the template, and every link now goes through `link()`, which calls it.

## 2026-12-04 — Content per language (Phase 4, M2b)

The contract, the bundle and the loader by the arbiter; `useContent()` in the importers by four Sonnet subagents on disjoint files, reviewed. The arbiter's choices:

- **One bundle per language**, of type `Content` (`src/lib/content/types.ts`): `locale`, `shell`, `progreso`, `cuadro`, `silogismo`, `reduccion`, `resolucion`, `terminos`, `ternas`. The keys are the Spanish slugs, as the route keys and the ids of the tools are. A language is a directory (`content/es/`) whose `index.ts` assembles the bundle.
- **A tool's group holds its tables and its message functions together:** `reduccion.shared.next` and `reduccion.operationFeedback(…)`; `resolucion.resolver.builder` and `resolucion.questionsFor(…)`. `shell` holds the text of the shell with `tools` and the three lists of modes. `silogismo` is the wording of a proposition (`parts`, `sentence`, `quoted`, `termName`, `ordinals`, `figureLabel`).
- **The tables are derived from the Spanish** by a mapped type that widens the literals (`Widen`): the same keys, a tuple keeps its length (the four steps), any wording. Where the shape of the Spanish is an accident of its wording, the type is written out: a relation of the square may have more or fewer rules and a note; a rule may use the truth value. The functions inside a table are kept as the Spanish declares them; the functions that turn an outcome of the engine into its message are explicit interfaces (`ReduccionMessages`, `ResolucionMessages`).
- **The shared types live in `types.ts`** (`ToolText`, `ModeText`, `RelationText`, `PropositionParts`, `Question`, `OperationFeedback`, `TermMark` and the like), and the Spanish modules import them. Apart from that, their imports and the move, the Spanish files are untouched; their tests changed only in their import paths.
- **The content is read from context**, once, while a component is created: `const { shell, reduccion } = useContent()` (`content/context.ts`). It is a plain object, since a change of language loads the page anew. A plain module cannot read a context, so it takes what it needs as a parameter: `stepOf` and `stepsOf` take `stepLabel`, `marksOf` takes `marks`.
- **The root `load` returns the content beside `lang`** (`contentFor(lang)` in `content/index.ts`). It is a universal `load`, so the content, with its functions, is never serialised. Until the other bundles exist, every language gets the Spanish; they will come by a dynamic import.
- **Only the loader and the tests name a language's directory:** an ESLint rule (`no-restricted-imports`) refuses `content/es/` (and `en`, `it`) anywhere else under `src/`.
- **The whole content of a language loads with the first page**, whichever page it is. Measured on the production build: the home page asks for 69.6 kB of gzipped JavaScript where `main` asks for 44.1 kB; `/cuadro/construir` 77.7 for 56.3; `/reduccion/directa` 82.8 for 70.3; `/resolucion/resolver` 82.3 for 78.2. The total of the build is the same (316 kB raw), and after the first page nothing of it is fetched again. Accepted: it is fetched once and cached, and one bundle keeps `Content` and `useContent()` simple. If it ever matters, the content of each tool can be loaded by the layout of its routes.
- **`scripts/compare-builds.py`** is the gate of the refactor (the prerendered pages of two builds, tag by tag); it is kept in the repository, since the scratch copy of M2a was lost with its session.

## 2026-12-04 — Grammar out of the logic layer (Phase 4, M2c)

The contract by the arbiter; the move by an Opus subagent with a brief, reviewed. The arbiter's choices:

- **The logic knows a pair of the square by its `id` and its `materia`, and a noun by its two forms** (`TermPair` in `logic/render.ts`, `Noun` in `logic/triples.ts`). What a grammar needs besides (the gender, the forms of the predicate, ser or estar) is added by the bank of the language: `SpanishNoun`, `SpanishPair`, `SpanishTriple` in `content/es/grammar.ts`.
- **A pair or a noun crosses the neutral layers and comes back to its grammar typed as neutral.** The components and the generators cannot be generic in the language, so each grammar narrows what it receives with a guard that checks it at run time (`spanishPair`, `spanishNoun`) and throws if the object is not of its bank. `recast` passes the noun objects through, so the gender survives it.
- **`SquareGrammar`** (`cuadro.grammar` in the bundle): `partsOf`, `partsOfBuild`, `sentence`, `quantifierText`, `copulaText`. A proposition of the square is four slots (`SentenceParts` in `types.ts`); the grammatical number is the Spanish grammar's own business, so `copulaText` takes the build so far and not a number.
- **`render.ts` keeps its name** and is now the builder alone (the choices of the student, which species they state). The ids `todo`, `ningun`, `algun` are ids in every language.
- **The wording of the syllogism stays in `es/silogismo.ts`**, not in `grammar.ts` as the plan said: both have a `sentence`, and its tests and importers stay as they are. `SyllogismWording` gains `piece(term, lexicon)`, the term as a piece of the conclusion builder (the singular noun in Spanish; English, with its plural propositions, may choose otherwise).

## 2026-12-04 — Shared dispatch of the reduction (Phase 4, M2d)

The contract by the arbiter; the factory and the plain module by an Opus subagent with a brief, reviewed. The arbiter's choices:

- **`reduccionMessages(phrases)`** (`content/shared/reduccion-messages.ts`) makes the six functions of `ReduccionMessages` for any language: it asks the engine and picks a phrase; the switches keep their `never` checks. A language gives `ReduccionPhrases` (`types.ts`, written out in full, so that a phrase may use a parameter the Spanish one ignores): the steps, the feedback, the hints, and the lines of the letters of a name.
- **The Spanish strings that were written inside the functions are now phrases** of `reduccion.directa`: `steps.firstFigure` («Primera figura») and `letters.lines`. Their text is the same; `es/reduccion.ts` builds and exports its six functions from the factory, so its tests did not change.
- **The messages of the resolution are not shared**: they are written anew for each language, as planned (their sentences are composed in ways that do not carry over).
- **`components/term-prose.ts`** (`splitProse(source, lexicon, locale)`) is the splitting of a message into its terms, out of `TermProse.svelte`, now with tests. It finds a noun by its two forms; whether that is enough for Italian and English is settled with their banks (M4).
- **`CLAUDE.md`** now describes the content per language, `useContent()`, the routes under the language parameter and the rule on links.

## 2026-12-04 — Shell of the languages (Phase 4, M3)

The user chose the place of the switcher (the header, at the right of the navigation); the rest are the arbiter's choices.

- **The language switcher** (`components/LanguageSwitcher.svelte`, in `SiteHeader`) is a second `<nav>` after the tools: one short link for each language of `LANGS` (ES, EN, IT), each with `lang`, `hreflang`, its name in itself as `aria-label` («Español», «English», «Italiano»; `content/shared/languages.ts`, the same on every page) and `data-sveltekit-reload`; the language of the page has `aria-current="true"` and the underline of the current tool. A link goes to the same page in the other language (`keyOf(page.route.id)` in `i18n/links.ts`), and from the error page to that language's home. A hairline sets it apart from the tools; under 34rem it stays on the first line beside the wordmark and the tools go below (by `order`, so the focus goes to the tools first there). Its label for a screen reader is `shell.app.langLabel` («Idioma»).
- **With one language it renders nothing**, so the Spanish pages are as they were until a language is released. Svelte still leaves the markers of an empty block in the HTML, which a student cannot see: `scripts/compare-builds.py --ignore-markers` leaves them out, and with it the pages equal those of `main`.
- **Nothing is remembered about the language** (as planned): the address carries it, and the switcher is the only way from one to another.
- **A path under a language's prefix that is no page of that language answers 404** (`NO_PAGE` in `internalPath`): without it `/en/cuadro/construir`, the internal path, would show the page in the browser.
- **The document takes the language of its path** (`document.documentElement.lang` in the root layout): `404.html` is built once with `lang="es"` and served under every prefix. The error page already had its text from the content of that language (M2b).
- **A pseudo-language for the dev server** (`npm run dev:pseudo`, port 5174 as `pseudo` in `.claude/launch.json`): `VITE_PSEUDO=1` makes `LANGS` the three languages on the dev server only (`PSEUDO` in `routes.ts`; a build ignores it and carries none of its code), and a language that is not written yet is shown as the Spanish with every text in square brackets (`content/testing/pseudo.ts`; ids, the locale and the banks kept). What shows without brackets bypasses the content. It is also how the switcher is seen before a language exists.
- **The checks of a bank that hold in every language** are in `content/testing/bank.ts` (`describeBanks(content, options)`), the harvesters of every message in `content/testing/texts.ts`, and `content/parity.test.ts` holds every other bundle against the Spanish (today the pseudo-language alone). A generic bank needs at least eight pairs of each materia (the Spanish keeps its ten) and may have capitals only where the language asks for them (English: «Greeks»).

## 2026-12-04 — The illicit minor named in Spanish (Phase 4, M3b)

The wording was drafted by the arbiter and **approved by the user on 2026-12-04**, as it stood. It carries out the decision of the glossary (above) and reverses "No «menor ilícito»" of 2026-12-03.

- **The phrase of the messages** (`amplifiesMinor`): «ampliaría el término menor, y eso es el menor ilícito (ley 2)». The name comes after the fact, as with the major («se ampliaría: es el mayor ilícito»), and with «y eso es» rather than a colon because one of its two sentences already has one.
- **The consultation page** names it twice, and each time says how it is avoided: «Ampliar el término menor es el menor ilícito, y se evita con solo seguir el paso 4.» (the rule on the extremes) and «El menor ilícito, que es ampliar el término menor, se evita con solo seguir el paso 4, que da a la conclusión la cantidad con que S está tomado en la menor.» (the first tip).
- **The messages on a wrong answer do not repeat how it is avoided**: they already say how *S* is taken in the minor and that the conclusion can only be particular.
- **The line under the fourth condition** where there is a conclusion (approved by the user the same day, after the first three): «El menor ilícito se evita con solo seguir el paso 4.», where it said «El término menor queda a salvo si se sigue el paso 4.».
- **The translations** are made from this wording (M5): «illicit minor», «minore illecito».

## 2026-12-04 — Grammar and banks, Italian and English (Phase 4, M4)

Drafted by four Opus subagents from one common brief and reviewed by the arbiter. **The banks and the sentence forms were approved by the user on 2026-12-04**, with the answers at the end of this entry.

- **A `nouns.ts` per language**, written by the arbiter before the briefs: the square (`grammar.ts`, `terminos.ts`) and the syllogism (`silogismo.ts`, `ternas.ts`) of a language need the same noun types and guards, and the two halves were written in parallel. The Spanish keeps its own in `es/grammar.ts`, unchanged.
- **Italian, the form of the propositions.** With letters, the singular of the glossary: «Ogni S è P», «Nessun S è P», «Qualche S è P», «Qualche S non è P». With nouns, as the Spanish does: «Tutti i cani sono mammiferi», «Nessun cane è gatto» (singular, no article), «Alcuni gatti (non) sono neri». The quantifier follows the noun: «Tutti i / Tutti gli / Tutte le», «Nessun / Nessuno / Nessuna», «Alcuni / Alcune» (`it/nouns.ts`, with its own tests). «Qualche» with a noun would force a singular I and O beside a plural A; hence «alcuni».
- **No Italian feminine noun that begins with a vowel**: «nessun'ape» would need an elided quantifier that swallows the space between the slots. `nessun` throws for one; the bank avoids them (formiche for abejas, vespa for abeja).
- **English, the form of the propositions**: plural throughout, with letters and with nouns: “All S are P”, “No S are P”, “Some S are P”, “Some S are not P”. So the E has no singular, a pair needs one predicate string, and the pieces of the conclusion builder are plural nouns (put to the user).
- **A term named alone** is singular in both languages (il medio «mammifero», the middle term “mammal”); quotation marks «…» in Italian, “…” in English.
- **The banks are not translated triple by triple.** A triple is kept where its nouns and its facts hold in the other language; otherwise it is replaced by one with the same three extensions, so that every mood keeps its four triples and every pair of the resolution its four settings. Both banks have 30 pairs and 39 triples, as the Spanish.
  - *Italian.* The pair abejas-insectos is formiche-insetti. abeja-insecto-araña is vespa-insetto-ragno. The three triples of fruit are gone («frutto» is wider than «fruta»; «agrume» and «limone» also name the plant; «arancia» begins with a vowel): cono-corpo rotondo-solido, animale-passero-uccello, albero-faggio-olivo. roble is faggio (some oaks are shrubs). carnívoro is predatore («carnivori» is also the order of mammals). astro is corpo celeste.
  - *English.* No pair replaced. Fruit is gone («fruit» is not «fruta»; «citrus» alone usually means the tree): sparrow-bird-vertebrate, carnivore-cobra-snake, celestial body-comet-star. «cuerpo redondo» has no English name: prime number-natural number-negative number, moss-tree-fir. rombo and cuadrado are rectangle (the plural of «rhombus» is unsettled; «square» names the first tool, and many students deny that a square is a rectangle). plant-beech-tree for roble; plant-tree-fir («olive tree» hides «tree»); animal-lion-feline («cat» also covers the big cats); animal-amphibian-frog (a noun in three triples at most).
- **The checks of a bank, split in three** (`content/testing/bank.ts`): `describePairs`, `describeTriples`, `describeBankWording`. The first two need no messages and run for Italian and English now; the third needs a bundle and waits for M5.
- **Two rules of the checks restated for every language**: a bank has at least eight pairs of each materia (the Spanish has ten of each, and so have the other two); a noun whose plural is its singular counts as one form («fish»), where the Spanish check assumed two.
- **The user's answers (2026-12-04)** to the eight questions put with the draft:
  1. English «men» for «hombres»: «fine and traditional».
  2. English «Greeks», the noun («Some philosophers are Greeks»).
  3. English **«seated»**, not «sitting» (the pair is `men-seated`).
  4. **American spelling** for the English («mollusk»; it binds the messages of M5).
  5. The pieces of the English conclusion builder are plural nouns.
  6. English «carnivore» beside Italian «predatore»: either, so long as the logic holds. Kept.
  7. **The odd and the even numbers stand beside positive numbers, not negative ones, in the three languages** («I prefer not to make this a mathematics exam»). In each bank the three triples that set «negative number» beside «odd» or «even» now say «positive number»: positivo-impar-racional, positivo-par-impar (for par-negativo-natural) and positivo-entero-par, with the same extensions as before. **This changes three triples of the Spanish bank**, with the user's leave; «número negativo» is gone from the Spanish and the Italian, and in the English it stays only in prime number-natural number-negative number. What is left of the old difficulty: as a given premise an exercise can still say «Algunos números impares no son números positivos» (true by −3), though no longer «Algunos números negativos son impares». Told to the user; taking the sign away from the odd and the even altogether would need two new triples in each bank.
  8. The Italian as drafted: «sfere rotonde», «corpi rotondi» (the school name of the solids of revolution), «animale volante».
- **Capitals**: the triples of the three languages are lower case (`describeTriples(…, { capitals: false })`; the option is there for a language that would need them). Of the pairs, only the English has capitals, where English requires them (Athenians, Greeks).

## 2026-12-04 — Three answers of the user after the M5 draft

- **The odd and the even numbers meet no sign in a premise** (the user: «your proposal is fine»). Two triples of each bank are replaced, in the three languages; this changes the Spanish bank again, with the user's leave.
  - positivo-impar-racional gives way to **mascota-gato-felino** (overlaps/within/overlaps; Darii, Datisi): `pet-cat-feline`, `animale-domestico-gatto-felino`. Italian has no one word for a pet: «animale domestico» is the pet and the tame animal alike, and it stands only beside nouns of which both readings say the same.
  - positivo-par-impar gives way to **astro-satélite-estrella** (overlaps/apart/contains; Ferio, Festino, Ferison, Fresison): `celestial-body-satellite-star`, `corpo-celeste-satellite-stella`. Not a second triple about pets, because the English bank would then be more than half about animals. The tag says that not every satellite is an «astro» (the ones we launch are not); item 6 of notes 4.4 says «todo satélite es un cuerpo celeste», of the natural ones. No sentence the app shows decides between the two readings (it says «Algunos satélites son astros», «Ningún satélite es estrella»): told to the user.
  - positivo-entero-par stays: its premises set the positive numbers beside the integers, and only its conclusion sets them beside the even ones («Algunos números positivos no son números pares»), which asks nothing about a negative number. Every proposition the three triples can show was printed and read.
  - The counts of the animals in the tests now know «mascota» and «pet»: 18, 18 and 19 of 39.
- **The course notes name the «menor ilícito»** (the user: «you may harmonize them»). In the working tree of `../logic-mooc`, not committed there: notes 4.4 §2 («Ampliar el término menor *S* es el «menor ilícito», y se evita con solo seguir el paso 4…», the app's sentence) and the feedback of its item 5; notes 4.2 §6, rule 4 («el «mayor ilícito» o el «menor ilícito», según el extremo que se amplíe»); and notes 5.5, which said «ilícito mayor / ilícito menor» and now has the order of the rest of the course.
- **The translated paths are approved** (the user: «that is fine»), as `GLOSSARY.md` gives them.

## 2026-12-04 — Messages, Italian and English (Phase 4, M5)

Drafted by six Opus subagents (for each language: the shell with the progress and the square; the reduction; the resolution) from one common brief, and reviewed by the arbiter. **The wording was approved by the user on 2026-12-04, as it stood** («Approved as is»), after reading it side by side with the Spanish; the points put to them with the draft (the last item below) stand as drafted.

- **A translation mirrors the Spanish file**: the same exports, keys, signatures and cases; the table of the shell is exported as `shell`; each table is annotated with its type (`ShellText`, `Progreso`, `CuadroText`, `ReduccionText`, `ResolucionText` in `content/types.ts`), so a missing key fails in the file of the language. The bundles are `italian` and `english` (`it` is Vitest's name).
- **A function of a table may return any wording** (`Widen` in `types.ts` widens the return type of a function, and keeps its parameters): the Spanish `deadEnd` returned a union of Spanish literals, which no translation could satisfy.
- **A build carries a language only once it is released.** `content/index.ts` fetches a language by a dynamic import guarded by `import.meta.env.DEV || __RELEASED_EN__` (and `__RELEASED_IT__`), constants that `vite.config.ts` defines from `RELEASED`. Until then the build has no Italian or English text in it. The dev server of `npm run dev:pseudo` shows the real languages; the pseudo-language is left to the parity test.
- **No proposition is written by hand in a translation**: the forms of the species, the examples of the consultation page and the pieces of the builder come from the grammar of the language. (The Spanish writes some by hand; unchanged.)
- **No article, adjective or participle agrees with an inserted noun.** Italian names a term as «il termine «pianta»» wherever a participle follows («è preso universalmente»); `di` + article is a small table («della maggiore»).
- **English.** *distributed* / *undistributed* throughout; where the Spanish says that an extreme «se amplía», the English says what happens («would be distributed in the conclusion without being distributed in its premise: that is the illicit major (law 2)»). The serial comma («S, M, and P»), as American usage has it, and «on the first attempt» (the glossary said «at»; changed there). No sentence opens with the article «A» or uses the pronoun «I» where a species could be read. «No conclusion follows» is the one sentence for «No hay conclusión»; «There is a conclusion» for «Hay conclusión».
- **Italian.** «ed» before E («A ed E sono contrarie»), the counterpart of the Spanish «e» before I; «È così:» for «Así es:»; a quoted proposition is feminine («benché sia vera»); «Annulla» serves for both «Deshacer» and «Cancelar».
- **The checks.** Each language has `cuadro.test.ts` (with the shell and the progress), `reduccion.test.ts` and `resolucion.test.ts`, the counterparts of the Spanish tests with the rules restated for the language (the English bans «taken universally», the Italian «distribuit»), each with a "for review" printout; `parity.test.ts` holds both languages against the Spanish; the scan of the fixed wording for forms of the bank is split in two (`describeReduccionWording`, `describeResolucionWording`) and passes without a word changed.
- **Put to the user with the draft:** the English and Italian of «porque excluye su razón» (impossible matter: «because it excludes its nature», «perché ne esclude la ragione»); «ese cuantificador mide a su sujeto» («that quantifier measures its subject», «misura il suo soggetto») and «media» («mediates», «media»); the note that the subalterns are no opposition («since there is no difference between affirming and denying»), as ambiguous as the Spanish; «Sin determinar» as the absence of a matter («Unspecified», «Non determinata»); the glossary's names in parentheses in the English faults («(undistributed middle)», «(illicit process)»).

## 2026-12-04 — Release of the languages in the build (Phase 4, M6)

- **Both languages are released together**: both are approved, and the roadmap's leave to release the Italian first was not needed.
- **The table of how a term is taken is tighter on the narrowest phones** (under 22.5rem, `--space-1` between its cells), for every language, rather than a change of the approved Italian words: «un'affermativa» does not break, and the table stood 6 px outside its column at 320 px.
- **Apostrophes stay straight** in the Italian and the English («L'algoritmo», «c'è»), as the writers left them and as the glossary does not say otherwise. A typographic apostrophe would be a change of every string at once; open to the user.

## Open, for later phases

Nothing.
