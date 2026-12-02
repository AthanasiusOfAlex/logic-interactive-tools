/**
 * Spanish wording of the four species, abstract («Todo S es P») and concrete
 * («Todos los atenienses son griegos»), following the course's house style:
 * abstract forms are singular; concrete forms are plural, except E.
 *
 * The same machinery renders what a student is assembling in the builder,
 * including the two non-canonical combinations.
 */

import type { Species } from './proposition';
import type { Materia } from './square';

export type Gender = 'm' | 'f';
export type GrammaticalNumber = 'sg' | 'pl';

/** A subject and predicate with the forms needed to state all four species. */
export interface TermPair {
	id: string;
	subject: { sg: string; pl: string; gender: Gender };
	/** Predicate forms agreeing with the subject, without article. */
	predicate: { sg: string; pl: string };
	/** Defaults to 'ser'. */
	copula?: 'ser' | 'estar';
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
 * Which species a finished build states. «Todo… no es» and «Ningún… no es»
 * are equipollent rewordings (notes 3.7), not one of the four forms.
 */
export function classifyBuild(build: Build): Species | 'non-canonical' | 'incomplete' {
	if (build.quantifier === null || build.copula === null) return 'incomplete';
	if (build.copula === 'affirmative') {
		return build.quantifier === 'todo' ? 'A' : build.quantifier === 'ningun' ? 'E' : 'I';
	}
	return build.quantifier === 'algun' ? 'O' : 'non-canonical';
}

/** Abstract forms are always singular; in concrete forms only «ningún» is. */
export function numberFor(quantifier: QuantifierChoice | null, terms: Terms): GrammaticalNumber {
	if (terms === null) return 'sg';
	return quantifier === 'ningun' ? 'sg' : 'pl';
}

export function quantifierText(quantifier: QuantifierChoice, terms: Terms): string {
	if (terms === null) {
		return { todo: 'Todo', ningun: 'Ningún', algun: 'Algún' }[quantifier];
	}
	const feminine = terms.subject.gender === 'f';
	switch (quantifier) {
		case 'todo':
			return feminine ? 'Todas las' : 'Todos los';
		case 'ningun':
			return feminine ? 'Ninguna' : 'Ningún';
		case 'algun':
			return feminine ? 'Algunas' : 'Algunos';
	}
}

export function copulaText(copula: CopulaChoice, number: GrammaticalNumber, terms: Terms): string {
	const verb = terms?.copula ?? 'ser';
	const form =
		verb === 'ser' ? (number === 'sg' ? 'es' : 'son') : number === 'sg' ? 'está' : 'están';
	return copula === 'affirmative' ? form : `no ${form}`;
}

export function subjectText(number: GrammaticalNumber, terms: Terms): string {
	return terms === null ? 'S' : terms.subject[number];
}

export function predicateText(number: GrammaticalNumber, terms: Terms): string {
	return terms === null ? 'P' : terms.predicate[number];
}

/** A sentence split into its four slots; null marks a slot not yet chosen. */
export interface SentenceParts {
	quantifier: string | null;
	subject: string;
	copula: string | null;
	predicate: string;
	number: GrammaticalNumber;
}

export function partsOfBuild(build: Build, terms: Terms): SentenceParts {
	const number = numberFor(build.quantifier, terms);
	return {
		quantifier: build.quantifier === null ? null : quantifierText(build.quantifier, terms),
		subject: subjectText(number, terms),
		copula: build.copula === null ? null : copulaText(build.copula, number, terms),
		predicate: predicateText(number, terms),
		number
	};
}

export function partsOf(species: Species, terms: Terms): SentenceParts {
	return partsOfBuild(buildFor(species), terms);
}

/** The plain sentence, without quotation marks or final stop. */
export function sentence(species: Species, terms: Terms): string {
	const parts = partsOf(species, terms);
	return `${parts.quantifier} ${parts.subject} ${parts.copula} ${parts.predicate}`;
}
