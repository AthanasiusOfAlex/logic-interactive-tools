# Glossary

The vocabulary of the three languages. **Status: the points put to the user were settled on 2026-12-04** (`DECISIONS.md`, "Glossary"); it binds every brief and every review of a translation. The user has not yet read the tables line by line: a change to a single word is still welcome, and is made here first.

- Spanish is the original; its wording is fixed in `DOCTRINE.md` and `DECISIONS.md`.
- Italian follows the Spanish. Its sources are in `../logic-mooc`: Contat's textbook (`resources/contat_alain_logica_ita.docx`) and the legacy slides (`legacy-presentations/*-it.pptx`).
- English keeps *concept* / *term* and *enunciation* / *proposition* and is otherwise standard English textbook terminology.

## Addresses

| Route | English | Italian |
|---|---|---|
| `/` | `/en` | `/it` |
| `/cuadro` | `/en/square` | `/it/quadrato` |
| `/cuadro/construir` | `/en/square/build` | `/it/quadrato/costruire` |
| `/cuadro/inferir` | `/en/square/infer` | `/it/quadrato/inferire` |
| `/cuadro/explorar` | `/en/square/explore` | `/it/quadrato/esplorare` |
| `/reduccion` | `/en/reduction` | `/it/riduzione` |
| `/reduccion/directa` | `/en/reduction/direct` | `/it/riduzione/diretta` |
| `/reduccion/absurdum` | `/en/reduction/absurdum` | `/it/riduzione/absurdum` |
| `/reduccion/modos` | `/en/reduction/moods` | `/it/riduzione/modi` |
| `/resolucion` | `/en/solving` | `/it/risoluzione` |
| `/resolucion/guiada` | `/en/solving/guided` | `/it/risoluzione/guidata` |
| `/resolucion/resolver` | `/en/solving/solve` | `/it/risoluzione/risolvere` |
| `/resolucion/algoritmo` | `/en/solving/algorithm` | `/it/risoluzione/algoritmo` |

The table is in `src/lib/i18n/routes.ts`. A translated path has as many segments as the Spanish one (a test holds it). The paths can change freely until a language is released; the user chose `/en/solving` and has not gone through the others.

## The four forms

| | Spanish | English | Italian |
|---|---|---|---|
| A, letters | Todo S es P | All S are P | Ogni S è P |
| E, letters | Ningún S es P | No S are P | Nessun S è P |
| I, letters | Algún S es P | Some S are P | Qualche S è P |
| O, letters | Algún S no es P | Some S are not P | Qualche S non è P |
| A, nouns | Todos los perros son animales | All dogs are animals | Tutti i cani sono animali |
| E, nouns | Ningún perro es gato | No dogs are cats | Nessun cane è gatto |
| I, nouns | Algunos gatos son blancos | Some cats are white | Alcuni gatti sono bianchi |
| O, nouns | Algunos gatos no son blancos | Some cats are not white | Alcuni gatti non sono bianchi |
| not canonical | «Todo… no es», «Ningún… no es» | “All… are not”, “No… are not” | «Ogni… non è», «Nessun… non è» |
| quotation marks | «…» | “…” | «…» |
| a term named alone | el medio «mamífero» | the middle term “mammal” | il medio «mammifero» |

- English is plural throughout (decided). Italian mirrors the Spanish house style: singular with letters; with nouns plural, except E.
- Italian E with nouns has no article, like the Spanish: «Nessun cane è gatto» (decided), not «è un gatto».
- Italian quantifiers with nouns follow the noun: «Tutti i / Tutti gli / Tutte le», «Alcuni / Alcune», «Nessun / Nessuno / Nessuna».
- **No feminine noun that begins with a vowel in the Italian bank** (ape, aquila, oca, isola…; decided): it would give «Nessun'ape», which has no space and breaks the four slots of a proposition. The Spanish bank keeps out *el ave* in the same way.

## Concept and enunciation

| Spanish | English | Italian |
|---|---|---|
| concepto / término | concept / term | concetto / termine |
| enunciación (the square) | enunciation | enunciazione |
| proposición, premisa (the syllogism) | proposition, premise | proposizione, premessa |
| sujeto / predicado | subject / predicate | soggetto / predicato |
| cuantificador / cópula | quantifier / copula | quantificatore / copula |
| cantidad / cualidad | quantity / quality | quantità / qualità |
| universal / particular | universal / particular | universale / particolare |
| afirmativa / negativa | affirmative / negative | affermativa / negativa |
| las cuatro especies (A, E, I, O) | the four species | le quattro specie |
| términos abstractos / concretos | abstract / concrete terms | termini astratti / concreti |
| extensión | extension | estensione |

As in the Spanish, the square speaks of enunciations and the two tools of the syllogism of propositions and premises.

## The square of opposition

| Spanish | English | Italian |
|---|---|---|
| el cuadro de oposiciones | the square of opposition | il quadrato delle opposizioni |
| contradictorias | contradictories | contraddittorie |
| contrarias | contraries | contrarie |
| subcontrarias | subcontraries | subcontrarie |
| subalternas | subalterns | subalterne |
| subalternante / subalternada | superaltern / subaltern | subalternante / subalternata |
| la verdad desciende, la falsedad asciende | truth descends, falsity ascends | la verità discende, la falsità ascende |
| verdadera / falsa / indeterminada | true / false / undetermined | vera / falsa / indeterminata |
| V / F / Ind. | T / F / Und. | V / F / Ind. |
| queda indeterminada | remains undetermined | resta indeterminata |
| atendiendo solo a la forma, sin considerar la materia | by the form alone, without considering the matter | badando solo alla forma, senza considerare la materia |
| materia necesaria / imposible / contingente | necessary / impossible / contingent matter | materia necessaria / impossibile / contingente |
| per se, per accidens | *per se*, *per accidens* | per se, per accidens |
| la universal supone la existencia del sujeto | the universal presupposes that its subject exists | l'universale suppone l'esistenza del soggetto |
| Construir el cuadro / Inferir valores de verdad / Explorar el cuadro | Build the square / Infer truth values / Explore the square | Costruire il quadrato / Inferire i valori di verità / Esplorare il quadrato |

## The syllogism

| Spanish | English | Italian |
|---|---|---|
| silogismo | syllogism | sillogismo |
| la mayor / la menor / la conclusión | the major / the minor / the conclusion | la maggiore / la minore / la conclusione |
| Mayor / Menor / Concl. | Major / Minor / Concl. | Maggiore / Minore / Concl. |
| término mayor / término menor / medio | major term / minor term / middle term | termine maggiore / termine minore / medio |
| los extremos | the extremes | gli estremi |
| figura; 1.ª figura; Primera figura | figure; 1st figure; First figure | figura; 1ª figura; Prima figura |
| sub-prae, prae-prae, sub-sub, prae-sub | the same | the same |
| modo; modos perfectos / imperfectos | mood; perfect / imperfect moods | modo; modi perfetti / imperfetti |
| Barbara … Fresison | the same names (decided) | the same names |
| tomado universalmente / particularmente | distributed / undistributed | preso universalmente / particolarmente |
| univ. / part. | dist. / undist. | univ. / part. |

- English: a term is *distributed* where the Spanish says «tomado universalmente». The subject of a universal and the predicate of a negative are distributed.
- Italian keeps the app's «quarta figura», as in the Spanish notes (decided), although Contat speaks of the «prima figura indiretta». Where the Spanish notes and Contat differ, the Italian follows the notes.

## The laws and the faults

The laws keep the numbers of the course in every language.

| Spanish | English | Italian |
|---|---|---|
| ley 5 | law 5 | legge 5 |
| A lo sumo una premisa negativa | At most one negative premise | Al massimo una premessa negativa |
| A lo sumo una premisa particular | At most one particular premise | Al massimo una premessa particolare |
| El término medio, tomado universalmente al menos una vez | The middle term distributed at least once | Il termine medio, preso universalmente almeno una volta |
| Ningún extremo se amplía en la conclusión | No term distributed in the conclusion unless it is distributed in its premise | Nessun estremo si amplia nella conclusione |
| Las dos premisas son negativas | Both premises are negative | Le due premesse sono negative |
| Las dos premisas son particulares | Both premises are particular | Le due premesse sono particolari |
| El término medio no está tomado universalmente ninguna vez | The middle term is undistributed (undistributed middle) | Il termine medio non è mai preso universalmente |
| Un extremo se amplía en la conclusión | A term is distributed in the conclusion but not in its premise (illicit process) | Un estremo si amplia nella conclusione |
| el mayor ilícito | illicit major | il maggiore illecito |
| el menor ilícito | illicit minor | il minore illecito |
| de dos negativas no se sigue nada (ley 5) | from two negative premises nothing follows (law 5) | da due premesse negative nulla segue (legge 5) |
| de dos particulares no se sigue nada (ley 8) | from two particular premises nothing follows (law 8) | da due premesse particolari nulla segue (legge 8) |
| la conclusión sigue siempre la parte más débil (ley 7) | the conclusion always follows the weaker part (law 7) | la conclusione segue sempre la parte più debole (legge 7) |
| el medio no entra en la conclusión (ley 3) | the middle term does not enter the conclusion (law 3) | il termine medio non entra nella conclusione (legge 3) |
| premisas estériles | sterile premises | premesse sterili |
| No hay conclusión | No conclusion follows | Non c'è conclusione |
| resolver un silogismo; la resolución de silogismos | to solve a syllogism; Solving syllogisms | risolvere un sillogismo; la risoluzione dei sillogismi |

- The fault is the **illicit process** of a term: «illicit major», «illicit minor» (decided).
- **All three languages name the illicit minor** («menor ilícito», «minore illecito»), and wherever it is named they say that it is avoided simply by giving the conclusion the quantity that the minor term has in its premise (in English: its distribution). This reverses, for the Spanish, the choice of 2026-12-03 not to name it; the released Spanish wording changes there and nowhere else (Phase 4, M3b). The Spanish keeps «tomado universalmente» and does not say «distribuido».
- English says «Solving syllogisms» and not "resolution" (decided): in scholastic English *resolutio* is analysis, which the notes set against what the tool does. The Spanish and the Italian keep «resolución», «risoluzione».
- English keeps the course's words where it has a choice (decided): «the four species», «law 5», «Both premises are negative» said plainly and not "exclusive premises".

## The reduction

| Spanish | English | Italian |
|---|---|---|
| reducir; la reducción de los modos imperfectos | to reduce; the reduction of the imperfect moods | ridurre; la riduzione dei modi imperfetti |
| conversión simple / por accidente | simple conversion / conversion *per accidens* | conversione semplice / per accidens |
| convertir simplemente / por accidente | to convert simply / *per accidens* | convertire semplicemente / per accidens |
| transponer las premisas (mutare) | to transpose the premises (*mutare*) | trasporre le premesse (mutare) |
| reconvertir la conclusión; conclusión reconvertida | to reconvert the conclusion; reconverted conclusion | riconvertire la conclusione; conclusione riconvertita |
| Reducción directa | Direct reduction | Riduzione diretta |
| Reducción ad absurdum | Reduction *ad absurdum* | Riduzione ad absurdum |
| Los modos | The moods | I modi |
| Meta: primera figura | Goal: first figure | Meta: prima figura |
| se supone falsa; concedida; se refuta | supposed false; granted; refuted | si suppone falsa; concessa; si confuta |
| contradice; Absurdo | contradicts; Absurd | contraddice; Assurdo |
| Armar el Barbara | Form the Barbara | Formare il Barbara |
| Las letras del nombre; Las consonantes; vocales A-E-E | The letters of the name; The consonants; vowels A-E-E | Le lettere del nome; Le consonanti; vocali A-E-E |
| La O no se convierte | The O does not convert | La O non si converte |

The Spanish «por accidente» is in Spanish; English and Italian keep the Latin *per accidens*, as their sources do.

## The shell and the exercises

| Spanish | English | Italian |
|---|---|---|
| Lógica interactiva | Interactive Logic | Logica interattiva |
| Lógica aristotélica | Aristotelian logic | Logica aristotelica |
| Herramientas | Tools | Strumenti |
| Unidad 3 · 3.5 | Unit 3 · 3.5 | Unità 3 · 3.5 |
| Ejercicios; Ejercicios y consulta | Exercises; Exercises and reference | Esercizi; Esercizi e consultazione |
| Abrir; Próximamente | Open; Coming soon | Apri; Prossimamente |
| La resolución de silogismos | Solving syllogisms | La risoluzione dei sillogismi |
| Resolución guiada / Resolver / El algoritmo | Guided solving / Solve / The algorithm | Risoluzione guidata / Risolvere / L'algoritmo |
| Paso 2 de 4 | Step 2 of 4 | Passo 2 di 4 |
| Los términos / ¿Hay conclusión? / La cualidad / La cantidad | The terms / Is there a conclusion? / The quality / The quantity | I termini / C'è conclusione? / La qualità / La quantità |
| Las cuatro condiciones; se cumple / falla / por comprobar | The four conditions; met / fails / to be checked | Le quattro condizioni; soddisfatta / non soddisfatta / da verificare |
| Comprobar; Pista; Ver la solución | Check; Hint; Show the solution | Verifica; Suggerimento; Vedi la soluzione |
| Siguiente; Empezar de nuevo; Deshacer; Pasos | Next; Start over; Undo; Steps | Successivo; Ricomincia; Annulla; Passi |
| Correcto | Correct | Corretto |
| Tu progreso; Borrar el progreso | Your progress; Clear progress | Il tuo progresso; Cancella il progresso |
| 3 ejercicios, 2 correctos al primer intento | 3 exercises, 2 correct at the first attempt | 3 esercizi, 2 corretti al primo tentativo |
| Página no encontrada; Volver al inicio | Page not found; Back to the start | Pagina non trovata; Torna all'inizio |
| Material de apoyo para el curso de Lógica | Support material for the Logic course | Materiale di supporto per il corso di Logica |

## Rules of style

- **Spanish:** as now (`DOCTRINE.md`).
- **Italian:** «» for quoted propositions; «tu» for the student, as the Spanish uses «tú»; the vocabulary of Contat's text wherever the Spanish and Contat agree.
- **English:** “ ” for quoted propositions; the student is "you"; plain textbook prose; no «taken universally» where *distributed* is meant; Latin phrases in italics where a component allows it.
- In every language the fixed wording never contains a form of that language's bank (the interface finds the terms of an exercise by their forms), and with *S*, *M*, *P* no lone capital S, M or P stands for anything but a term.
