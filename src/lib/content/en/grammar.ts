/**
 * English wording of the four species of the square, abstract («All S are P»)
 * and concrete («All dogs are animals»). English propositions are plural
 * throughout, with letters and with nouns, so the words of a proposition do
 * not change with its quantifier or its noun, and a predicate noun needs no
 * article.
 *
 * The same machinery renders what a student is assembling in the builder,
 * including the two non-canonical combinations («All… are not», «No… are
 * not»).
 */

import type { Species } from '../../logic/proposition';
import { buildFor, type Build, type CopulaChoice, type QuantifierChoice } from '../../logic/render';
import type { SentenceParts, SquareGrammar } from '../types';
import { englishPair, type EnglishPair } from './nouns';

export function quantifierText(quantifier: QuantifierChoice): string {
	return { todo: 'All', ningun: 'No', algun: 'Some' }[quantifier];
}

export function copulaText(copula: CopulaChoice): string {
	return copula === 'affirmative' ? 'are' : 'are not';
}

/** The subject as the sentences use it: the plural. */
export function subjectText(terms: EnglishPair | null): string {
	return terms === null ? 'S' : terms.subject.pl;
}

export function predicateText(terms: EnglishPair | null): string {
	return terms === null ? 'P' : terms.predicate;
}

/** A sentence split into its four slots; null marks a slot not yet chosen. */
export function partsOfBuild(build: Build, terms: EnglishPair | null): SentenceParts {
	return {
		quantifier: build.quantifier === null ? null : quantifierText(build.quantifier),
		subject: subjectText(terms),
		copula: build.copula === null ? null : copulaText(build.copula),
		predicate: predicateText(terms)
	};
}

export function partsOf(species: Species, terms: EnglishPair | null): SentenceParts {
	return partsOfBuild(buildFor(species), terms);
}

/** The plain sentence, without quotation marks or final stop. */
export function sentence(species: Species, terms: EnglishPair | null): string {
	const parts = partsOf(species, terms);
	return `${parts.quantifier} ${parts.subject} ${parts.copula} ${parts.predicate}`;
}

/**
 * The English grammar of the square, over the pairs of the English bank.
 * The pieces of the builder do not depend on the pair, but every entry still
 * checks it, so that a pair of another bank is refused wherever it arrives.
 */
export const grammar: SquareGrammar = {
	partsOf: (species, terms) => partsOf(species, englishPair(terms)),
	partsOfBuild: (build, terms) => partsOfBuild(build, englishPair(terms)),
	sentence: (species, terms) => sentence(species, englishPair(terms)),
	quantifierText: (quantifier, terms) => {
		englishPair(terms);
		return quantifierText(quantifier);
	},
	copulaText: (copula, build, terms) => {
		englishPair(terms);
		return copulaText(copula);
	}
};
