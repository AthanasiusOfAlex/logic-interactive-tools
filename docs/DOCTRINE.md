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

## Resolution of syllogisms (notes 4.4, with 4.2 and 4.3)

### Vocabulary

- To **resolver** a syllogism is to find the **conclusión** that follows from two given premises, "o reconocer que no se sigue ninguna". It is the way of *síntesis*; the *análisis* (from the conclusion to the middle) is not studied.
- Premises from which nothing follows are **estériles**; the right answer is then that **no hay conclusión**.
- A term is **tomado universalmente** or **tomado particularmente** (never "distribuido"); an extreme that is wider in the conclusion than in its premise **se amplía**. For the major term that is the **mayor ilícito**, for the minor term the **menor ilícito**. The notes name only the first; the tool names both since 2026-12-04 (the author's decision, to agree with the English and the Italian), and wherever it names the «menor ilícito» it says that it is avoided simply by following step 4.
- The laws are cited by what they say, with the number after: «de dos negativas no se sigue nada (ley 5)».
- The mood is named after the conclusion, in passing: «(Es *Darapti*.)». Nobody is asked for it.

### How a term is taken (4.2 §3)

| | Subject | Predicate |
|---|---|---|
| Affirmatives (A, I) | by the quantity: universal in A, particular in I | **particular** |
| Negatives (E, O) | by the quantity: universal in E, particular in O | **universal** |

### The algorithm (4.4 §2)

1. **The three terms.** The middle (*M*) is the one in both premises; it will not be in the conclusion. By convention the first premise is the **mayor**: its extreme is *P*, the predicate of the conclusion. The second is the **menor**: its extreme is *S*, the subject. The conclusion is «*S* … *P*».
2. **Do the premises conclude?** Four conditions, in the order of the notes:
   - at most one negative premise (ley 5);
   - at most one particular premise (ley 8);
   - the middle taken universally at least once (ley 4);
   - no extreme amplified in the conclusion (ley 2).
3. **Quality.** A negative premise makes the conclusion negative; two affirmatives, affirmative (leyes 6 and 7).
4. **Quantity.** The conclusion has the quantity with which *S* is taken in the minor. *S* is not always the subject of the minor: in the third and fourth figures it is its predicate.

### The rule on the extremes (ley 2), as the user wants it taught

- **The illicit minor (the minor term amplified) cannot arise if the method is followed**, since step 4 reads the quantity of the conclusion off *S* itself. The one thing to watch is *S* as the **predicate of a universal affirmative**: in «Todo *M* es *S*» it is taken particularly, though the premise says «Todo». So Darapti, Felapton, Bamalip and Fesapo conclude in a particular from two universals.
- **The illicit major is the serious trap, and it can only arise when a premise is negative.** The conclusion is then negative; *P* is always its predicate; the predicate of a negative is taken universally. With two affirmative premises there is nothing to check.
- **Where to look: how *P* is taken in the major.** It is easier to see when *P* is the **subject** of the major, where the quantifier says it («Algún *P*…»). It is best disguised when the major is a **universal affirmative with *P* as its predicate** and the minor is negative: the major says «Todo», yet *P* is taken particularly.
- **The shorthand of notes 4.4 §2 is not a rule.** «Si la mayor es afirmativa y alguna premisa es negativa, no hay conclusión» holds only where *P* is the predicate of the major (first and third figures). In the second and fourth *P* is its subject: Camestres, Camenes and Baroco have an affirmative major and a negative minor and are valid, and OA-2 and OA-4 have a negative major and commit the fault. The app always compares how *P* is taken in the major with how it would be taken in the conclusion.

### The 64 pairs of premises

Rows: the major. Columns: the minor. A pair that concludes shows the species of its conclusion and its mood; one that does not shows the conditions it breaks: **N** two negatives, **Pt** two particulars, **M** the middle never universal, **My** the major amplified. Nineteen conclude (the nineteen moods); forty-five do not. An asterisk marks the eight that conclude with the extremes reversed (below).

First figure (*M*–*P*, *S*–*M*):

| | A | E | I | O |
|---|---|---|---|---|
| **A** | A Barbara | My * | I Darii | My |
| **E** | E Celarent | N | O Ferio | N |
| **I** | M | My * | Pt, M | Pt, My |
| **O** | M | N | Pt, M | N, Pt |

Second figure (*P*–*M*, *S*–*M*):

| | A | E | I | O |
|---|---|---|---|---|
| **A** | M | E Camestres | M | O Baroco |
| **E** | E Cesare | N | O Festino | N |
| **I** | M | My * | Pt, M | Pt, My |
| **O** | My * | N, My | Pt, My | N, Pt, My |

Third figure (*M*–*P*, *M*–*S*):

| | A | E | I | O |
|---|---|---|---|---|
| **A** | I Darapti | My * | I Datisi | My * |
| **E** | O Felapton | N | O Ferison | N |
| **I** | I Disamis | My * | Pt, M | Pt, M, My |
| **O** | O Bocardo | N | Pt, M | N, Pt, M |

Fourth figure (*P*–*M*, *M*–*S*):

| | A | E | I | O |
|---|---|---|---|---|
| **A** | I Bamalip | E Camenes | M | M |
| **E** | O Fesapo | N | O Fresison | N |
| **I** | I Dimaris | My * | Pt, M | Pt, M, My |
| **O** | My | N, My | Pt, My | N, Pt, My |

The major is counted as amplified whenever a premise is negative and *P* is taken particularly in the major, also where two negatives already settle the matter.

**Ten pairs break only the rule on the major.** *P* predicate of an A major, the disguised trap: AE-1, AO-1, AE-3, AO-3. *P* predicate of an I major: IE-1, IE-3. *P* subject of a particular major: IE-2, OA-2, IE-4, OA-4.

### The eight pairs that conclude with the extremes reversed

The order of the premises does not matter for validity; by convention it decides which extreme is the subject of the conclusion (4.4, «Nota al margen»). Eight pairs give no conclusion «*S* … *P*», yet with the premises in the other order they are one of the nineteen moods, and conclude «Algún *P* no es *S*»:

| Pair | Transposed, it is |
|---|---|
| AE-1 | Fesapo |
| IE-1 | Fresison |
| IE-2 | Festino |
| OA-2 | Baroco |
| AE-3 | Felapton |
| AO-3 | Bocardo |
| IE-3 | Ferison |
| IE-4 | Ferio |

All eight fail only on the major. The app's answer for them is still «No hay conclusión», since the conclusion asked for has *S* as subject; but it never says of them that nothing follows, and it adds the note. The other thirty-seven are sterile in either order. The two examples of notes 4.4 §4 and its item 6 (AO-1) are of that kind.

### Subaltern and converted conclusions

The nineteen moods conclude all that the premises give: the subaltern moods («Algún *S* es *P*» from the premises of Barbara) are not among them (4.3). A weakened conclusion is true, but it is not the conclusion. Likewise «Ningún *P* es *S*» from the premises of Cesare follows by conversion, but the conclusion has *S* as its subject.

One mood gives more with the extremes reversed than as it stands: **Bamalip**. Its premises («Todo *P* es *M*», «Todo *M* es *S*») are those of Barbara in the other order, so «Todo *P* es *S*» follows, while the conclusion with *S* as subject is only «Algún *S* es *P*». It is what notes 4.3 mean by «una particular donde cabría una universal». In every other mood a proposition with *P* as subject follows only as the converse of the conclusion, simple or *por accidente*.

Seven moods have *S* as the predicate of a universal affirmative minor («Todo *M* es *S*»): Darapti, Felapton, Disamis, Bocardo (third figure) and Bamalip, Fesapo, Dimaris (fourth). In four of them the major is universal too, and the conclusion is particular all the same: Darapti, Felapton, Bamalip, Fesapo.

## Where else to read

- Rules and extension of terms: `04-silogismos-categoricos/4.2-reglas-validez.md` (eight laws; four decisive ones).
- Figures and the 19 moods: `4.3-figuras-modos.md`, `referencia-19-modos.md`. Fourth figure included (Bamalip, Camenes, Dimaris, Fesapo, Fresison); subaltern moods are not.
