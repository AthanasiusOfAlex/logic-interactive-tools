/**
 * The builder of the square: the choices a student makes (a quantifier and a
 * copula) and which species a build states. The wording of the choices and of
 * the propositions belongs to each language (its `SquareGrammar`); the ids
 * below are ids, not words.
 */

import type { Species } from './proposition';
import type { Materia } from './square';

/**
 * A pair of concrete terms of the square, as far as the logic knows it. The
 * bank of each language adds the forms its grammar needs.
 */
export interface TermPair {
	id: string;
	materia: Materia;
}

/** null means the abstract terms S and P. */
export type Terms = TermPair | null;

export type QuantifierChoice = 'todo' | 'ningun' | 'algun';
export type CopulaChoice = 'affirmative' | 'negative';

export const QUANTIFIER_CHOICES: readonly QuantifierChoice[] = ['todo', 'ningun', 'algun'];
export const COPULA_CHOICES: readonly CopulaChoice[] = ['affirmative', 'negative'];

export interface Build {
	quantifier: QuantifierChoice | null;
	copula: CopulaChoice | null;
}

export const EMPTY_BUILD: Build = { quantifier: null, copula: null };

/** The canonical way to build each species. */
export function buildFor(species: Species): { quantifier: QuantifierChoice; copula: CopulaChoice } {
	switch (species) {
		case 'A':
			return { quantifier: 'todo', copula: 'affirmative' };
		case 'E':
			return { quantifier: 'ningun', copula: 'affirmative' };
		case 'I':
			return { quantifier: 'algun', copula: 'affirmative' };
		case 'O':
			return { quantifier: 'algun', copula: 'negative' };
	}
}

/**
 * Which species a finished build states. A universal quantifier with a
 * negative copula ('todo' + negative) and a negative quantifier with a
 * negative copula ('ningun' + negative) are equipollent rewordings
 * (notes 3.7), not one of the four forms.
 */
export function classifyBuild(build: Build): Species | 'non-canonical' | 'incomplete' {
	if (build.quantifier === null || build.copula === null) return 'incomplete';
	if (build.copula === 'affirmative') {
		return build.quantifier === 'todo' ? 'A' : build.quantifier === 'ningun' ? 'E' : 'I';
	}
	return build.quantifier === 'algun' ? 'O' : 'non-canonical';
}
