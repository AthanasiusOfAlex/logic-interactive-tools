/**
 * Spanish wording of the four species of the square, abstract («Todo S es P»)
 * and concrete («Todos los atenienses son griegos»), following the course's
 * house style: abstract forms are singular; concrete forms are plural, except
 * E.
 *
 * The same machinery renders what a student is assembling in the builder,
 * including the two non-canonical combinations.
 *
 * Also the Spanish noun and pair of terms: the forms of the language-neutral
 * `Noun` and `TermPair` (logic/), with the gender and the copula the Spanish
 * grammar needs.
 */

import type { Species } from '../../logic/proposition';
import {
	buildFor,
	type Build,
	type CopulaChoice,
	type QuantifierChoice,
	type TermPair,
	type Terms
} from '../../logic/render';
import type { TermId } from '../../logic/syllogism';
import type { Noun, TermTriple } from '../../logic/triples';
import type { SentenceParts as NeutralSentenceParts, SquareGrammar } from '../types';

export type Gender = 'm' | 'f';
export type GrammaticalNumber = 'sg' | 'pl';

/** A noun of the Spanish bank: its forms and its gender. */
export interface SpanishNoun extends Noun {
	gender: Gender;
}

/** A subject and predicate with the forms needed to state all four species. */
export interface SpanishPair extends TermPair {
	subject: { sg: string; pl: string; gender: Gender };
	/** Predicate forms agreeing with the subject, without article. */
	predicate: { sg: string; pl: string };
	/** Defaults to 'ser'. */
	copula?: 'ser' | 'estar';
}

/** A triple of Spanish nouns. */
export interface SpanishTriple extends TermTriple {
	terms: Readonly<Record<TermId, SpanishNoun>>;
}

/**
 * A pair of the Spanish bank, as it comes back typed as the neutral
 * `TermPair`: the same object, checked to have its Spanish forms.
 */
export function spanishPair(terms: Terms): SpanishPair | null {
	if (terms === null) return null;
	if (!('subject' in terms)) throw new Error(`The pair ${terms.id} has no Spanish forms`);
	return terms as SpanishPair;
}

/**
 * A noun of the Spanish bank, as it comes back typed as the neutral `Noun`:
 * the same object, checked to have a gender.
 */
export function spanishNoun(noun: Noun): SpanishNoun {
	if (!('gender' in noun)) throw new Error(`The noun ${noun.sg} has no gender`);
	return noun as SpanishNoun;
}

/** Abstract forms are always singular; in concrete forms only «ningún» is. */
export function numberFor(
	quantifier: QuantifierChoice | null,
	terms: SpanishPair | null
): GrammaticalNumber {
	if (terms === null) return 'sg';
	return quantifier === 'ningun' ? 'sg' : 'pl';
}

export function quantifierText(quantifier: QuantifierChoice, terms: SpanishPair | null): string {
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

export function copulaText(
	copula: CopulaChoice,
	number: GrammaticalNumber,
	terms: SpanishPair | null
): string {
	const verb = terms?.copula ?? 'ser';
	const form =
		verb === 'ser' ? (number === 'sg' ? 'es' : 'son') : number === 'sg' ? 'está' : 'están';
	return copula === 'affirmative' ? form : `no ${form}`;
}

export function subjectText(number: GrammaticalNumber, terms: SpanishPair | null): string {
	return terms === null ? 'S' : terms.subject[number];
}

export function predicateText(number: GrammaticalNumber, terms: SpanishPair | null): string {
	return terms === null ? 'P' : terms.predicate[number];
}

/** A sentence split into its four slots; null marks a slot not yet chosen. */
export interface SentenceParts extends NeutralSentenceParts {
	number: GrammaticalNumber;
}

export function partsOfBuild(build: Build, terms: SpanishPair | null): SentenceParts {
	const number = numberFor(build.quantifier, terms);
	return {
		quantifier: build.quantifier === null ? null : quantifierText(build.quantifier, terms),
		subject: subjectText(number, terms),
		copula: build.copula === null ? null : copulaText(build.copula, number, terms),
		predicate: predicateText(number, terms),
		number
	};
}

export function partsOf(species: Species, terms: SpanishPair | null): SentenceParts {
	return partsOfBuild(buildFor(species), terms);
}

/** The plain sentence, without quotation marks or final stop. */
export function sentence(species: Species, terms: SpanishPair | null): string {
	const parts = partsOf(species, terms);
	return `${parts.quantifier} ${parts.subject} ${parts.copula} ${parts.predicate}`;
}

/** The Spanish grammar of the square, over the pairs of the Spanish bank. */
export const grammar: SquareGrammar = {
	partsOf: (species, terms) => partsOf(species, spanishPair(terms)),
	partsOfBuild: (build, terms) => partsOfBuild(build, spanishPair(terms)),
	sentence: (species, terms) => sentence(species, spanishPair(terms)),
	quantifierText: (quantifier, terms) => quantifierText(quantifier, spanishPair(terms)),
	copulaText: (copula, build, terms) => {
		const pair = spanishPair(terms);
		return copulaText(copula, numberFor(build.quantifier, pair), pair);
	}
};
