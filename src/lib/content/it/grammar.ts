/**
 * Italian wording of the four species of the square, abstract («Ogni S è P»)
 * and concrete («Tutti i cani sono animali»), following the course's house
 * style as the Spanish does: abstract forms are singular; concrete forms are
 * plural, except E.
 *
 * The same machinery renders what a student is assembling in the builder,
 * including the two non-canonical combinations.
 *
 * The copula is always «essere»: Italian has no ser/estar, so a pair carries
 * no copula. The quantifiers of a pair depend on its subject (nouns.ts).
 */

import type { Species } from '../../logic/proposition';
import { buildFor, type Build, type CopulaChoice, type QuantifierChoice } from '../../logic/render';
import type { SentenceParts as NeutralSentenceParts, SquareGrammar } from '../types';
import {
	alcuni,
	italianPair,
	nessun,
	tutti,
	type GrammaticalNumber,
	type ItalianPair
} from './nouns';

/** Abstract forms are always singular; in concrete forms only «nessun» is. */
export function numberFor(
	quantifier: QuantifierChoice | null,
	terms: ItalianPair | null
): GrammaticalNumber {
	if (terms === null) return 'sg';
	return quantifier === 'ningun' ? 'sg' : 'pl';
}

export function quantifierText(quantifier: QuantifierChoice, terms: ItalianPair | null): string {
	if (terms === null) {
		return { todo: 'Ogni', ningun: 'Nessun', algun: 'Qualche' }[quantifier];
	}
	switch (quantifier) {
		case 'todo':
			return tutti(terms.subject);
		case 'ningun':
			return nessun(terms.subject);
		case 'algun':
			return alcuni(terms.subject);
	}
}

export function copulaText(copula: CopulaChoice, number: GrammaticalNumber): string {
	const form = number === 'sg' ? 'è' : 'sono';
	return copula === 'affirmative' ? form : `non ${form}`;
}

export function subjectText(number: GrammaticalNumber, terms: ItalianPair | null): string {
	return terms === null ? 'S' : terms.subject[number];
}

export function predicateText(number: GrammaticalNumber, terms: ItalianPair | null): string {
	return terms === null ? 'P' : terms.predicate[number];
}

/** A sentence split into its four slots; null marks a slot not yet chosen. */
export interface SentenceParts extends NeutralSentenceParts {
	number: GrammaticalNumber;
}

export function partsOfBuild(build: Build, terms: ItalianPair | null): SentenceParts {
	const number = numberFor(build.quantifier, terms);
	return {
		quantifier: build.quantifier === null ? null : quantifierText(build.quantifier, terms),
		subject: subjectText(number, terms),
		copula: build.copula === null ? null : copulaText(build.copula, number),
		predicate: predicateText(number, terms),
		number
	};
}

export function partsOf(species: Species, terms: ItalianPair | null): SentenceParts {
	return partsOfBuild(buildFor(species), terms);
}

/** The plain sentence, without quotation marks or final stop. */
export function sentence(species: Species, terms: ItalianPair | null): string {
	const parts = partsOf(species, terms);
	return `${parts.quantifier} ${parts.subject} ${parts.copula} ${parts.predicate}`;
}

/** The Italian grammar of the square, over the pairs of the Italian bank. */
export const grammar: SquareGrammar = {
	partsOf: (species, terms) => partsOf(species, italianPair(terms)),
	partsOfBuild: (build, terms) => partsOfBuild(build, italianPair(terms)),
	sentence: (species, terms) => sentence(species, italianPair(terms)),
	quantifierText: (quantifier, terms) => quantifierText(quantifier, italianPair(terms)),
	copulaText: (copula, build, terms) =>
		copulaText(copula, numberFor(build.quantifier, italianPair(terms)))
};
