# Doctrine digest

What the app must teach, in the course's own terms. The authority is `../logic-mooc/course-notes/`; this file is a digest so that sessions and subagents do not re-derive it. If the two disagree, the course notes win and this file gets fixed.

## Wording rules (from `../logic-mooc/CLAUDE.md`)

- The judgment is an **enunciación**; the four kinds are the **especies** A, E, I, O.
- Abstract forms are singular, with italic *S* and *P*.
- Concrete forms are plural, except E, which is singular.
- Spanish guillemets «» for quoted propositions.
- A value that cannot be inferred is **indeterminado / indeterminada** ("queda indeterminada").
- Truth values abbreviate to **V** and **F**.
- The course says a term is "tomado universalmente / particularmente", not "distribuido".

| Especie | Nombre | Abstract | Concrete |
|---|---|---|---|
| A | universal afirmativa | «Todo *S* es *P*» | «Todos los atenienses son griegos» |
| E | universal negativa | «Ningún *S* es *P*» | «Ningún ateniense es francés» |
| I | particular afirmativa | «Algún *S* es *P*» | «Algunos filósofos son griegos» |
| O | particular negativa | «Algún *S* no es *P*» | «Algunos filósofos no son griegos» |

## Square of opposition (notes 3.5, with 3.3)

Layout: A top-left, E top-right, I bottom-left, O bottom-right. The figure is "el cuadro de oposiciones".

| Relación | Pairs | Rules |
|---|---|---|
| **Contradictorias** | A–O, E–I | Differ in quality and quantity. The strongest opposition. One is necessarily true and the other false; never both true, never both false. |
| **Contrarias** | A–E | Two universals differing in quality. Cannot both be true; can both be false. |
| **Subcontrarias** | I–O | Two particulars differing in quality. Cannot both be false; can both be true. Opposition only in a broad sense. |
| **Subalternas** | A→I, E→O | Differ only in quantity. **Not an opposition.** The universal is the *subalternante*, the particular the *subalternada*. "La verdad desciende, la falsedad asciende." |

### Inference table (form only, "sin considerar la materia")

Given one species and its value, the value of each other. Matches the course's legacy answer key.

| Given | A | E | I | O |
|---|---|---|---|---|
| A V | – | F | V | F |
| A F | – | ind. | ind. | V |
| E V | F | – | F | V |
| E F | ind. | – | V | ind. |
| I V | ind. | F | – | ind. |
| I F | F | V | – | V |
| O V | F | ind. | ind. | – |
| O F | V | F | V | – |

Each cell follows from the single direct relation between the two corners:

- contradictory: the value flips;
- contrary: V → F; F → indeterminado;
- subcontrary: F → V; V → indeterminado;
- subalternation, universal to particular: V → V; F → indeterminado;
- subalternation, particular to universal: F → F; V → indeterminado.

### Truth according to the materia (notes 3.5 §4)

| | Necesaria («hombre / mortal») | Imposible («hombre / alado») | Contingente («hombre / blanco») |
|---|:---:|:---:|:---:|
| A | V | F | F |
| E | F | V | F |
| I | V | F | V |
| O | F | V | V |

Knowing the materia settles what the form leaves indeterminado.

### Related points

- **Existential import.** The universal implies that its subject exists; that is why subalternation holds (warning box in 3.5).
- **Singular enunciations** count as universal for opposition: A if affirmative, E if negative (3.3).
- **Modal propositions** are not covered by the course.
- **Equipollence** (3.7, optional): «Todo *S* no es *P*» and «Ningún *S* no es *P*» are equipollent rewordings, not canonical forms. The app's builder does not accept them as answers.

## Reduction of the imperfect moods (notes 4.5, with 3.6, 4.3 and `referencia-19-modos.md`)

### Vocabulary

- The four moods of the first figure are **perfectos**; the other fifteen of the nineteen are **imperfectos**. To **reducir** a mood is to turn it, "con los mismos términos", into a first-figure mood that gives the same conclusion "o una conclusión equivalente por conversión".
- The premises are **la mayor** and **la menor**; the middle term is **el medio**. First figure is ***sub-prae***: the middle is subject in the major and predicate in the minor. Second *prae-prae*, third *sub-sub*, fourth *prae-sub*.
- *S* is the minor term (subject of the conclusion), *P* the major term (its predicate), *M* the middle. Term colours in the course figures: *S* blue `#1d4ed8`, *M* violet `#7c3aed`, *P* green `#15803d`.
- The two tools are **convertir** (a proposition) and **transponer** (the premises). After a transposition one must **reconvertir la conclusión**.
- **Reducción directa** (or *ostensiva*) and **reducción indirecta** (*ad absurdum*, or *per impossibile*).
- Nobody is asked to memorise the names of the moods. The mnemonic consonants are optional: the initial (B, C, D, F) names the perfect mood; **s** convert the preceding proposition simply; **p** convert it *por accidente*; **m** transpose (*mutare*); **c** only *ad absurdum*.

### Conversion (notes 3.6)

| Especie | Simple | Por accidente |
|---|---|---|
| A «Todo *S* es *P*» | no | «Algún *P* es *S*» |
| E «Ningún *S* es *P*» | «Ningún *P* es *S*» | «Algún *P* no es *S*»: exists, but "no es útil" (it weakens) |
| I «Algún *S* es *P*» | «Algún *P* es *S*» | no (it is already particular) |
| O «Algún *S* no es *P*» | no | no |

"O no convierte, ni simplemente ni por accidente": only by contraposition, which the reduction does not use. Simple conversion of O would take *S* universally when it was taken particularly («algunos animales no son perros» is true, «algunos perros no son animales» is false).

### The method of direct reduction (4.5 §3)

1. Remember where the middle must go: *sub-prae*.
2. Make the conversions, and the transposition if it is needed, that take the middle there.
3. Check that the result is a legitimate mood of the first figure.
4. If the premises were transposed, reconvert the conclusion.

### The thirteen direct reductions

Operations in the order the mnemonic gives them. The notes work out Cesare, Camestres, Disamis and Bamalip; the rest follow from the same method and agree with the consonants of each name. A search over all legal operations confirms that each is the shortest reduction of its mood.

| Modo | Fig. | Vocales | Premisas | Modo perfecto | Reconvertir la conclusión |
|---|:---:|---|---|---|---|
| Cesare | 2 | E-A-E | convertir la mayor (simple) | Celarent | no |
| Camestres | 2 | A-E-E | convertir la menor (simple); transponer | Celarent | simple |
| Festino | 2 | E-I-O | convertir la mayor (simple) | Ferio | no |
| Darapti | 3 | A-A-I | convertir la menor (por accidente) | Darii | no |
| Felapton | 3 | E-A-O | convertir la menor (por accidente) | Ferio | no |
| Disamis | 3 | I-A-I | convertir la mayor (simple); transponer | Darii | simple |
| Datisi | 3 | A-I-I | convertir la menor (simple) | Darii | no |
| Ferison | 3 | E-I-O | convertir la menor (simple) | Ferio | no |
| Bamalip | 4 | A-A-I | transponer | Barbara | por accidente |
| Camenes | 4 | A-E-E | transponer | Celarent | simple |
| Dimaris | 4 | I-A-I | transponer | Darii | simple |
| Fesapo | 4 | E-A-O | convertir la mayor (simple); convertir la menor (por accidente) | Ferio | no |
| Fresison | 4 | E-I-O | convertir la mayor (simple); convertir la menor (simple) | Ferio | no |

Two moods also have a second, longer valid reduction: Darapti (convert the major *por accidente*, transpose, reconvert simply: Darii) and Bamalip (convert the major *por accidente* and then simply, transpose, reconvert simply: Darii). The degenerate conversion of E *por accidente* never helps: it leaves an O, which no first-figure mood has as a premise.

### Baroco and Bocardo: only *ad absurdum* (4.5 §4–5)

Both have a premise in O, and O does not convert, so the middle cannot be moved. The method:

1. Suppose the conclusion false: take its **contradictoria**.
2. Join that contradictory with **one of the premises** (granted as true) in a first-figure syllogism; it is always *Barbara*.
3. The result is the **contradictoria de la otra premisa**, which had been granted: **absurdo**. So the conclusion could not be false.

The premise to refute is always the one in O; its contradictory (an A) is the conclusion of the new Barbara, and gives the roles: its predicate is the major term, its subject the minor, and the term it lacks is the new middle.

| | Baroco (2.ª) | Bocardo (3.ª) |
|---|---|---|
| Original | Todo *P* es *M*; Algún *S* no es *M*; ∴ Algún *S* no es *P* | Algún *M* no es *P*; Todo *M* es *S*; ∴ Algún *S* no es *P* |
| Contradictory of the conclusion | Todo *S* es *P* | Todo *S* es *P* |
| It replaces | the minor (and acts as minor) | the major (and acts as major) |
| Barbara | Todo *P* es *M*; Todo *S* es *P*; ∴ Todo *S* es *M* | Todo *S* es *P*; Todo *M* es *S*; ∴ Todo *M* es *P* |
| Contradicts | the minor «Algún *S* no es *M*» | the major «Algún *M* no es *P*» |

*Ad absurdum* works for every imperfect mood, but for these two it is the only way.

### Feedback the notes ask for (4.5, closing note)

«La O no se convierte», «el medio aún no está sub-prae», «falta reconvertir la conclusión». The notes imagine dragging terms; the app uses tap and keyboard instead (see `DECISIONS.md`).

## Later phases: where to read

- Rules and extension of terms: `04-silogismos-categoricos/4.2-reglas-validez.md` (eight laws; four decisive ones).
- Figures and the 19 moods: `4.3-figuras-modos.md`, `referencia-19-modos.md`. Fourth figure included (Bamalip, Camenes, Dimaris, Fesapo, Fresison); subaltern moods are not.
- Resolution algorithm: `4.4-resolucion-silogismos.md`. Sterile premises: "no hay conclusión".
