/**
 * The wording of a proposition over S, M and P, or over a triple of nouns, and
 * the labels shared by the tools of the syllogism (the reduction and the
 * resolution): the terms, the roles of the rows and the figures.
 *
 * Every function that writes a proposition or a term takes, last, a
 * `lexicon`: null (the default) for S, M and P, or a triple of nouns from the
 * bank (ternas.ts). English propositions are plural throughout, with letters
 * and with nouns («All S are P», «No whales are fish»), so the words of a
 * species do not change with the terms and there is no separate set of words
 * for nouns (the Spanish `concreteWords`). A term mentioned alone is the
 * singular noun in quotation marks. The UI finds the nouns in a message by
 * their forms, so no form of the bank occurs in the fixed wording.
 */

import type { Species } from '../../logic/proposition';
import type { Categorical, Figure, TermId } from '../../logic/syllogism';
import type { Target } from '../../logic/reduction';
import type { Lexicon } from '../../logic/triples';
import type { LegendEntry, PropositionParts, SpeciesWords } from '../types';

export type { Lexicon };

export const words = {
	A: { quantifier: 'All', copula: 'are' },
	E: { quantifier: 'No', copula: 'are' },
	I: { quantifier: 'Some', copula: 'are' },
	O: { quantifier: 'Some', copula: 'are not' }
} as const satisfies Record<Species, SpeciesWords>;

/** The parts of a proposition, for a component that sets each in its column. */
export function parts(p: Categorical, lexicon: Lexicon = null): PropositionParts {
	const { quantifier, copula } = words[p.species];
	return {
		quantifier,
		subject: p.subject,
		subjectText: lexicon === null ? p.subject : lexicon.terms[p.subject].pl,
		copula,
		predicate: p.predicate,
		predicateText: lexicon === null ? p.predicate : lexicon.terms[p.predicate].pl
	};
}

/** The proposition as plain text: «All S are P» without the quotation marks. */
export function sentence(p: Categorical, lexicon: Lexicon = null): string {
	const { quantifier, subjectText, copula, predicateText } = parts(p, lexicon);
	return `${quantifier} ${subjectText} ${copula} ${predicateText}`;
}

/** The proposition in quotation marks, as it is quoted inside a message. */
export function quoted(p: Categorical, lexicon: Lexicon = null): string {
	return `“${sentence(p, lexicon)}”`;
}

/**
 * A term mentioned alone inside a sentence: the letter, or the singular noun
 * in quotation marks («the middle term “mammal”»).
 */
export function termName(t: TermId, lexicon: Lexicon = null): string {
	return lexicon === null ? t : `“${lexicon.terms[t].sg}”`;
}

/**
 * A term as the object of a verb («would distribute P»): the letter, or «the
 * term “mammal”», so that what is said is plainly said of the term and not of
 * the things («would distribute the term “mammal”»).
 */
export function termTaken(t: TermId, lexicon: Lexicon): string {
	return lexicon === null ? t : `the term ${termName(t, lexicon)}`;
}

/**
 * A term as a piece of the conclusion builder: the letter, or the plural noun,
 * since every English proposition is plural and that is the form that will
 * stand in the conclusion.
 */
export const piece = (t: TermId, lexicon: Lexicon): string =>
	lexicon === null ? t : lexicon.terms[t].pl;

export const ordinals = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' } as const satisfies Record<
	Figure,
	string
>;

/** Row labels of a syllogism, as set in the role column. */
export const roles = {
	major: 'Major',
	minor: 'Minor',
	conclusion: 'Concl.'
} as const satisfies Record<Target, string>;

/** The same, written out, for screen readers. */
export const rolesFull = {
	major: 'Major',
	minor: 'Minor',
	conclusion: 'Conclusion'
} as const satisfies Record<Target, string>;

/** The roles inside a sentence. */
export const the = {
	major: 'the major',
	minor: 'the minor',
	conclusion: 'the conclusion'
} as const satisfies Record<Target, string>;

export const terms = {
	S: 'minor term',
	M: 'middle term',
	P: 'major term'
} as const satisfies Record<TermId, string>;

/** «2nd figure». */
export const figureLabel = (f: Figure): string => `${ordinals[f]} figure`;

/** Headings of the figures in «The moods». */
export const figureNames = {
	1: 'First figure',
	2: 'Second figure',
	3: 'Third figure',
	4: 'Fourth figure'
} satisfies Record<Figure, string>;

/** Screen-reader text of the term legend: «S, minor term», «whale, minor term». */
export const termLabel = (t: TermId, lexicon: Lexicon = null): string =>
	`${lexicon === null ? t : lexicon.terms[t].sg}, ${terms[t]}`;

/** The visible legend of a term: «S minor term», «whale · minor term». */
export const legendEntry = (t: TermId, lexicon: Lexicon = null): LegendEntry =>
	lexicon === null
		? { term: t, role: terms[t] }
		: { term: lexicon.terms[t].sg, role: `· ${terms[t]}` };
