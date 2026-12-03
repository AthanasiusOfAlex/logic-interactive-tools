/**
 * The wording of a proposition over S, M and P, or over a triple of nouns, and
 * the labels shared by the tools of the syllogism (the reduction and the
 * resolution): the terms, the roles of the rows and the figures.
 *
 * Every function that writes a proposition or a term takes, last, a
 * `lexicon`: null (the default) for S, M and P, or a triple of nouns from the
 * bank (ternas.ts). With nouns, propositions follow the house style of the
 * square, and a term mentioned alone is the singular noun in guillemets. The
 * abstract wording does not change with this parameter; where a sentence
 * cannot carry a noun in place of a letter, the concrete case has its own
 * variant of it. The UI finds the nouns in a message by their forms, so no
 * form of the bank occurs in the fixed wording (ternas.test.ts).
 */

import type { Species } from '../logic/proposition';
import type { Categorical, Figure, TermId } from '../logic/syllogism';
import type { Target } from '../logic/reduction';
import type { Gender, GrammaticalNumber } from '../logic/render';
import type { TermTriple } from '../logic/triples';

/**
 * The terms a proposition is written with: null for the abstract S, M and P,
 * or a triple of nouns that stand for them.
 */
export type Lexicon = TermTriple | null;

export interface SpeciesWords {
	/** «Todo», «Ningún», «Algún». */
	quantifier: string;
	/** «es» or «no es». */
	copula: string;
}

export const words = {
	A: { quantifier: 'Todo', copula: 'es' },
	E: { quantifier: 'Ningún', copula: 'es' },
	I: { quantifier: 'Algún', copula: 'es' },
	O: { quantifier: 'Algún', copula: 'no es' }
} as const satisfies Record<Species, SpeciesWords>;

/**
 * The same with concrete terms, in the house style of the square (render.ts):
 * plural, except E; the quantifier agrees with the gender of the subject.
 */
export const concreteWords = {
	A: { quantifier: { m: 'Todos los', f: 'Todas las' }, copula: 'son', number: 'pl' },
	E: { quantifier: { m: 'Ningún', f: 'Ninguna' }, copula: 'es', number: 'sg' },
	I: { quantifier: { m: 'Algunos', f: 'Algunas' }, copula: 'son', number: 'pl' },
	O: { quantifier: { m: 'Algunos', f: 'Algunas' }, copula: 'no son', number: 'pl' }
} as const satisfies Record<
	Species,
	{ quantifier: Record<Gender, string>; copula: string; number: GrammaticalNumber }
>;

/** The four parts of a proposition, in the order they are written. */
export interface PropositionParts {
	quantifier: string;
	/** The role of the subject, by which a component colours it. */
	subject: TermId;
	copula: string;
	/** The role of the predicate. */
	predicate: TermId;
	/** The subject as written: the letter, or the noun in the number of the proposition. */
	subjectText: string;
	/** The predicate as written: the letter, or the noun in the number of the subject, in its own gender. */
	predicateText: string;
}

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
		quantifier = concrete.quantifier[subject.gender];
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

/** The proposition as plain text: «Todo S es P» without the guillemets. */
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
 * in guillemets, as the course notes mention a concrete term («el medio
 * «mamífero»», notes 4.4).
 */
export function termName(t: TermId, lexicon: Lexicon = null): string {
	return lexicon === null ? t : `«${lexicon.terms[t].sg}»`;
}

/**
 * A term as the object of «tomar»: «tomaría P universalmente», but «tomaría
 * el término «mamífero» universalmente», so that the participle that follows
 * («tomado») agrees whatever the gender of the noun.
 */
export function termTaken(t: TermId, lexicon: Lexicon): string {
	return lexicon === null ? t : `el término ${termName(t, lexicon)}`;
}

export const ordinals = { 1: '1.ª', 2: '2.ª', 3: '3.ª', 4: '4.ª' } as const satisfies Record<
	Figure,
	string
>;

/** Row labels of a syllogism, as set in the role column. */
export const roles = {
	major: 'Mayor',
	minor: 'Menor',
	conclusion: 'Concl.'
} as const satisfies Record<Target, string>;

/** The same, written out, for screen readers. */
export const rolesFull = {
	major: 'Mayor',
	minor: 'Menor',
	conclusion: 'Conclusión'
} as const satisfies Record<Target, string>;

/** The roles inside a sentence. */
export const the = {
	major: 'la mayor',
	minor: 'la menor',
	conclusion: 'la conclusión'
} as const satisfies Record<Target, string>;

export const terms = {
	S: 'término menor',
	M: 'medio',
	P: 'término mayor'
} as const satisfies Record<TermId, string>;

/** One entry of the term legend: the term as shown, and its role after it. */
export interface LegendEntry {
	/** «S», or the noun: «gato». */
	term: string;
	/** «término menor», or with a noun «· término menor». */
	role: string;
}

/** «2.ª figura». */
export const figureLabel = (f: Figure): string => `${ordinals[f]} figura`;

/** Headings of the figures in «Los modos». */
export const figureNames = {
	1: 'Primera figura',
	2: 'Segunda figura',
	3: 'Tercera figura',
	4: 'Cuarta figura'
} satisfies Record<Figure, string>;

/** Screen-reader text of the term legend: «S, término menor», «gato, término menor». */
export const termLabel = (t: TermId, lexicon: Lexicon = null): string =>
	`${lexicon === null ? t : lexicon.terms[t].sg}, ${terms[t]}`;

/** The visible legend of a term: «S término menor», «gato · término menor». */
export const legendEntry = (t: TermId, lexicon: Lexicon = null): LegendEntry =>
	lexicon === null
		? { term: t, role: terms[t] }
		: { term: lexicon.terms[t].sg, role: `· ${terms[t]}` };
