/**
 * The Italian wording of a proposition over S, M and P, or over a triple of
 * nouns, and the labels shared by the tools of the syllogism (the reduction
 * and the resolution): the terms, the roles of the rows and the figures.
 *
 * Every function that writes a proposition or a term takes, last, a
 * `lexicon`: null (the default) for S, M and P, or a triple of nouns from the
 * bank (ternas.ts). With letters a proposition is singular («Ogni S è P»);
 * with nouns it follows the house style of the square: plural, except E, the
 * quantifier fitted to the subject noun («Tutti gli animali», «Nessuno
 * studente», «Alcune balene»), and a predicate noun in its own gender and in
 * the number of the proposition, without article («Tutte le balene sono
 * mammiferi»). A term mentioned alone is the singular noun in guillemets. The
 * UI finds the nouns in a message by their forms, so no form of the bank
 * occurs in the fixed wording.
 */

import type { Species } from '../../logic/proposition';
import type { Categorical, Figure, TermId } from '../../logic/syllogism';
import type { Target } from '../../logic/reduction';
import type { Lexicon } from '../../logic/triples';
import type { LegendEntry, PropositionParts, SpeciesWords } from '../types';
import {
	alcuni,
	italianNoun,
	nessun,
	tutti,
	type GrammaticalNumber,
	type ItalianNoun
} from './nouns';

export type { Lexicon };

export const words = {
	A: { quantifier: 'Ogni', copula: 'è' },
	E: { quantifier: 'Nessun', copula: 'è' },
	I: { quantifier: 'Qualche', copula: 'è' },
	O: { quantifier: 'Qualche', copula: 'non è' }
} as const satisfies Record<Species, SpeciesWords>;

/**
 * The same with concrete terms: plural, except E. The quantifier depends on
 * the subject noun (its gender and its first letters), so it is a function of
 * the noun; the copula and the number are fixed by the species.
 */
export const concreteWords = {
	A: { quantifier: tutti, copula: 'sono', number: 'pl' },
	E: { quantifier: nessun, copula: 'è', number: 'sg' },
	I: { quantifier: alcuni, copula: 'sono', number: 'pl' },
	O: { quantifier: alcuni, copula: 'non sono', number: 'pl' }
} as const satisfies Record<
	Species,
	{ quantifier: (noun: ItalianNoun) => string; copula: string; number: GrammaticalNumber }
>;

/** The parts of a proposition, for a component that sets each in its column. */
export function parts(p: Categorical, lexicon: Lexicon = null): PropositionParts {
	let quantifier: string;
	let copula: string;
	let subjectText: string;
	let predicateText: string;
	if (lexicon === null) {
		({ quantifier, copula } = words[p.species]);
		subjectText = p.subject;
		predicateText = p.predicate;
	} else {
		const subject = lexicon.terms[p.subject];
		const predicate = lexicon.terms[p.predicate];
		const concrete = concreteWords[p.species];
		quantifier = concrete.quantifier(italianNoun(subject));
		copula = concrete.copula;
		subjectText = subject[concrete.number];
		predicateText = predicate[concrete.number];
	}
	return {
		quantifier,
		subject: p.subject,
		subjectText,
		copula,
		predicate: p.predicate,
		predicateText
	};
}

/** The proposition as plain text: «Ogni S è P» without the guillemets. */
export function sentence(p: Categorical, lexicon: Lexicon = null): string {
	const { quantifier, subjectText, copula, predicateText } = parts(p, lexicon);
	return `${quantifier} ${subjectText} ${copula} ${predicateText}`;
}

/** The proposition in guillemets, as it is quoted inside a message. */
export function quoted(p: Categorical, lexicon: Lexicon = null): string {
	return `«${sentence(p, lexicon)}»`;
}

/**
 * A term mentioned alone inside a sentence: the letter, or the singular noun
 * in guillemets, as the course mentions a concrete term («il medio
 * «mammifero»»).
 */
export function termName(t: TermId, lexicon: Lexicon = null): string {
	return lexicon === null ? t : `«${lexicon.terms[t].sg}»`;
}

/**
 * A term as the object of «prendere»: «prenderebbe P universalmente», but
 * «prenderebbe il termine «balena» universalmente», so that the participle
 * that follows («preso») agrees whatever the gender of the noun.
 */
export function termTaken(t: TermId, lexicon: Lexicon): string {
	return lexicon === null ? t : `il termine ${termName(t, lexicon)}`;
}

/** A term as a piece of the conclusion builder: the letter, or the singular noun. */
export const piece = (t: TermId, lexicon: Lexicon): string =>
	lexicon === null ? t : lexicon.terms[t].sg;

export const ordinals = { 1: '1ª', 2: '2ª', 3: '3ª', 4: '4ª' } as const satisfies Record<
	Figure,
	string
>;

/** Row labels of a syllogism, as set in the role column. */
export const roles = {
	major: 'Maggiore',
	minor: 'Minore',
	conclusion: 'Concl.'
} as const satisfies Record<Target, string>;

/** The same, written out, for screen readers. */
export const rolesFull = {
	major: 'Maggiore',
	minor: 'Minore',
	conclusion: 'Conclusione'
} as const satisfies Record<Target, string>;

/** The roles inside a sentence. */
export const the = {
	major: 'la maggiore',
	minor: 'la minore',
	conclusion: 'la conclusione'
} as const satisfies Record<Target, string>;

export const terms = {
	S: 'termine minore',
	M: 'medio',
	P: 'termine maggiore'
} as const satisfies Record<TermId, string>;

/** «2ª figura». */
export const figureLabel = (f: Figure): string => `${ordinals[f]} figura`;

/** Headings of the figures in «I modi». */
export const figureNames = {
	1: 'Prima figura',
	2: 'Seconda figura',
	3: 'Terza figura',
	4: 'Quarta figura'
} satisfies Record<Figure, string>;

/** Screen-reader text of the term legend: «S, termine minore», «gatto, termine minore». */
export const termLabel = (t: TermId, lexicon: Lexicon = null): string =>
	`${lexicon === null ? t : lexicon.terms[t].sg}, ${terms[t]}`;

/** The visible legend of a term: «S termine minore», «gatto · termine minore». */
export const legendEntry = (t: TermId, lexicon: Lexicon = null): LegendEntry =>
	lexicon === null
		? { term: t, role: terms[t] }
		: { term: lexicon.terms[t].sg, role: `· ${terms[t]}` };
