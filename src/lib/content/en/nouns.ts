/**
 * The English noun and pair of terms. English propositions are plural
 * throughout and their words do not change with the noun, so a noun is no
 * more than its two forms (the language-neutral `Noun`), and a pair adds the
 * forms of its subject and its predicate as it stands after «are».
 */

import type { TermPair, Terms } from '../../logic/render';
import type { Noun, TermTriple } from '../../logic/triples';

/** A noun of the English bank: its singular and its plural. */
export type EnglishNoun = Noun;

/** A triple of English nouns. */
export type EnglishTriple = TermTriple;

/** A subject and predicate with the forms needed to state all four species. */
export interface EnglishPair extends TermPair {
	subject: EnglishNoun;
	/** The predicate as it follows «are»: an adjective («mortal») or a plural noun («animals»). */
	predicate: string;
}

/**
 * A pair of the English bank, as it comes back typed as the neutral
 * `TermPair`: the same object, checked to have its English forms.
 */
export function englishPair(terms: Terms): EnglishPair | null {
	if (terms === null) return null;
	if (!('subject' in terms)) throw new Error(`The pair ${terms.id} has no English forms`);
	return terms as EnglishPair;
}
