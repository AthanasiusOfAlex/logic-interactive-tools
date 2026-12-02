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

## Later phases: where to read

- Conversion: `03-enunciacion/3.6-conversion.md`. E and I convert simply; A *por accidente*; "O no convierte" (only by contraposition).
- Rules and extension of terms: `04-silogismos-categoricos/4.2-reglas-validez.md` (eight laws; four decisive ones).
- Figures and the 19 moods: `4.3-figuras-modos.md`, `referencia-19-modos.md`. Fourth figure included (Bamalip, Camenes, Dimaris, Fesapo, Fresison); subaltern moods are not.
- Resolution algorithm: `4.4-resolucion-silogismos.md`. Sterile premises: "no hay conclusión".
- Reduction: `4.5-reduccion-modos.md`. Preferred method is algorithmic (middle *sub-prae*, convert, transpose, reconvert the conclusion); mnemonic letters s, p, m, c are optional. Line 166 describes the wanted interactive tool.
- Term colours in the course figures: *S* blue `#1d4ed8`, *M* violet `#7c3aed`, *P* green `#15803d`.
