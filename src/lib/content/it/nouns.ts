/**
 * The Italian noun and pair of terms: the forms of the language-neutral
 * `Noun` and `TermPair` (logic/) with the gender the Italian grammar needs,
 * and the quantifiers that depend on the noun they stand before. Both the
 * square (grammar.ts) and the syllogism (silogismo.ts) write their
 * propositions with these.
 */

import type { TermPair, Terms } from '../../logic/render';
import type { TermId } from '../../logic/syllogism';
import type { Noun, TermTriple } from '../../logic/triples';

export type Gender = 'm' | 'f';
export type GrammaticalNumber = 'sg' | 'pl';

/** A noun of the Italian bank: its forms and its gender. */
export interface ItalianNoun extends Noun {
	gender: Gender;
}

/** A subject and predicate with the forms needed to state all four species. */
export interface ItalianPair extends TermPair {
	subject: ItalianNoun;
	/** Predicate forms agreeing with the subject, without article. */
	predicate: { sg: string; pl: string };
}

/** A triple of Italian nouns. */
export interface ItalianTriple extends TermTriple {
	terms: Readonly<Record<TermId, ItalianNoun>>;
}

/**
 * A pair of the Italian bank, as it comes back typed as the neutral
 * `TermPair`: the same object, checked to have its Italian forms.
 */
export function italianPair(terms: Terms): ItalianPair | null {
	if (terms === null) return null;
	if (!('subject' in terms)) throw new Error(`The pair ${terms.id} has no Italian forms`);
	return terms as ItalianPair;
}

/**
 * A noun of the Italian bank, as it comes back typed as the neutral `Noun`:
 * the same object, checked to have a gender.
 */
export function italianNoun(noun: Noun): ItalianNoun {
	if (!('gender' in noun)) throw new Error(`The noun ${noun.sg} has no gender`);
	return noun as ItalianNoun;
}

/** A vowel at the start of a word; an initial h is silent («gli hotel»). */
const VOWEL = /^h?[aeiouàèéìòù]/i;

/**
 * The starts that take «lo», «gli» and «nessuno»: s before a consonant, z,
 * gn, ps, pn, x, y, and i before a vowel («lo iato»).
 */
const IMPURE = /^(s[^aeiouàèéìòù]|z|gn|ps|pn|x|y|i[aeiouàèéìòù])/i;

/** «Tutti i cani», «Tutti gli animali», «Tutti gli studenti», «Tutte le balene». */
export function tutti(noun: ItalianNoun): string {
	if (noun.gender === 'f') return 'Tutte le';
	return VOWEL.test(noun.pl) || IMPURE.test(noun.pl) ? 'Tutti gli' : 'Tutti i';
}

/**
 * «Nessun cane», «Nessun animale», «Nessuno studente», «Nessuna balena».
 * A feminine noun that begins with a vowel would take «Nessun'», with no
 * space after it: the bank has none (GLOSSARY.md), and this refuses one.
 */
export function nessun(noun: ItalianNoun): string {
	if (noun.gender === 'f') {
		if (VOWEL.test(noun.sg)) {
			throw new Error(`«${noun.sg}» is feminine and begins with a vowel: «Nessun'» has no space`);
		}
		return 'Nessuna';
	}
	return IMPURE.test(noun.sg) ? 'Nessuno' : 'Nessun';
}

/** «Alcuni gatti», «Alcune balene». */
export function alcuni(noun: ItalianNoun): string {
	return noun.gender === 'f' ? 'Alcune' : 'Alcuni';
}
