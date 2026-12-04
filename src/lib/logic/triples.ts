/**
 * Concrete terms for a syllogism: three nouns in the roles S, M and P, with
 * how their extensions stand to one another. The truth of any proposition
 * over them is computed from those extensions, never asserted by hand, so a
 * concrete syllogism is offered only where its premises are really true.
 */

import { TERMS, type Categorical, type Syllogism, type TermId } from './syllogism';

/**
 * A term that can stand as subject or as predicate: a noun, never an
 * adjective, in its singular and plural forms. The bank of a language may add
 * what its grammar needs (a gender); `recast` passes the nouns through
 * untouched, so those additions survive it.
 */
export interface Noun {
	sg: string;
	pl: string;
}

/**
 * How the extension of a term X stands to that of a term Y:
 *
 *  - within:   every X is Y, and not every Y is X (perro, animal);
 *  - contains: every Y is X, and not every X is Y (animal, perro);
 *  - apart:    no X is Y (perro, gato);
 *  - overlaps: some X are Y, some X are not Y, and some Y are not X.
 *
 * Coextensive terms are left out: both universals would be true of them, and
 * the per accidens conversion would understate what is known.
 */
export type Extension = 'within' | 'contains' | 'apart' | 'overlaps';

export const EXTENSIONS: readonly Extension[] = ['within', 'contains', 'apart', 'overlaps'];

export interface TermTriple {
	id: string;
	terms: Readonly<Record<TermId, Noun>>;
	/** The extension of S to M, of M to P and of S to P. */
	extensions: Readonly<{ SM: Extension; MP: Extension; SP: Extension }>;
}

/**
 * The terms a proposition is written with: null for the abstract S, M and P,
 * or a triple of nouns that stand for them.
 */
export type Lexicon = TermTriple | null;

/** The same two terms, taken in the other order. */
export function inverse(extension: Extension): Extension {
	switch (extension) {
		case 'within':
			return 'contains';
		case 'contains':
			return 'within';
		case 'apart':
		case 'overlaps':
			return extension;
	}
}

/** How the extension of the term `x` stands to that of `y` in a triple. */
export function extensionOf(triple: TermTriple, x: TermId, y: TermId): Extension {
	if (x === y) throw new Error(`Two different terms are needed, got ${x} twice`);
	const { SM, MP, SP } = triple.extensions;
	switch (`${x}${y}`) {
		case 'SM':
			return SM;
		case 'MS':
			return inverse(SM);
		case 'MP':
			return MP;
		case 'PM':
			return inverse(MP);
		case 'SP':
			return SP;
		case 'PS':
			return inverse(SP);
		default:
			throw new Error(`Unknown pair of terms ${x}, ${y}`);
	}
}

/**
 * Whether a proposition is true of the terms of a triple:
 *
 *            within  contains  apart  overlaps
 *   A          V        F        F       F
 *   E          F        F        V       F
 *   I          V        V        F       V
 *   O          F        V        V       V
 */
export function holds(p: Categorical, triple: TermTriple): boolean {
	const extension = extensionOf(triple, p.subject, p.predicate);
	switch (p.species) {
		case 'A':
			return extension === 'within';
		case 'E':
			return extension === 'apart';
		case 'I':
			return extension !== 'apart';
		case 'O':
			return extension !== 'within';
	}
}

/**
 * A particular that is true only because its universal is: «Algunos perros
 * son animales». True, but nobody would say it, so a syllogism is not
 * proposed with such a proposition.
 */
export function understated(p: Categorical, triple: TermTriple): boolean {
	const extension = extensionOf(triple, p.subject, p.predicate);
	return (
		(p.species === 'I' && extension === 'within') || (p.species === 'O' && extension === 'apart')
	);
}

/**
 * Whether a syllogism can be proposed with the terms of a triple: its three
 * propositions are true of them, and none is an understated particular.
 */
export function suits(syllogism: Syllogism, triple: TermTriple): boolean {
	return suitsEach([syllogism.major, syllogism.minor, syllogism.conclusion], triple);
}

/**
 * Whether some propositions can be proposed together with the terms of a
 * triple: each is true of them, and none is an understated particular.
 */
export function suitsEach(propositions: readonly Categorical[], triple: TermTriple): boolean {
	return propositions.every((p) => holds(p, triple) && !understated(p, triple));
}

// ----- the same nouns in other roles ------------------------------------------------

/**
 * A casting of the three nouns of a triple: for each role, the role the noun
 * that now plays it has in the triple as it is written in the bank.
 */
export type Cast = Readonly<Record<TermId, TermId>>;

/** The six castings, the one of the bank first. */
export const CASTS: readonly Cast[] = TERMS.flatMap((S) =>
	TERMS.filter((M) => M !== S).map((M) => {
		const P = TERMS.find((term) => term !== S && term !== M) ?? S;
		return { S, M, P };
	})
);

export function castId(cast: Cast): string {
	return `${cast.S}${cast.M}${cast.P}`;
}

/**
 * The nouns of a triple in other roles. What a triple records is how the
 * extensions of three nouns stand to one another, whichever of them is the
 * minor term; recast, the extensions are read off again for the new roles.
 * The casting of the bank gives the triple itself.
 */
export function recast(triple: TermTriple, cast: Cast): TermTriple {
	if (cast.S === 'S' && cast.M === 'M' && cast.P === 'P') return triple;
	return {
		id: `${triple.id}:${castId(cast)}`,
		terms: { S: triple.terms[cast.S], M: triple.terms[cast.M], P: triple.terms[cast.P] },
		extensions: {
			SM: extensionOf(triple, cast.S, cast.M),
			MP: extensionOf(triple, cast.M, cast.P),
			SP: extensionOf(triple, cast.S, cast.P)
		}
	};
}

// ----- which extensions three terms can have together -------------------------------

const BIT = { S: 1, M: 2, P: 4 } as const satisfies Record<TermId, number>;

/**
 * How X stands to Y when the things that exist fall in the given regions (a
 * region is the set of the terms a thing falls under, as bits). Null when a
 * term is empty or the two are coextensive.
 */
function extensionIn(regions: readonly number[], x: number, y: number): Extension | null {
	const both = regions.some((r) => (r & x) !== 0 && (r & y) !== 0);
	const onlyX = regions.some((r) => (r & x) !== 0 && (r & y) === 0);
	const onlyY = regions.some((r) => (r & x) === 0 && (r & y) !== 0);
	if (!both) return onlyX && onlyY ? 'apart' : null;
	if (onlyX && onlyY) return 'overlaps';
	if (onlyX) return 'contains';
	if (onlyY) return 'within';
	return null;
}

/**
 * Every combination of extensions that three terms can really have, found by
 * going through the ways of filling the seven regions of three circles.
 */
const POSSIBLE: ReadonlySet<string> = (() => {
	const found = new Set<string>();
	for (let filled = 1; filled < 1 << 7; filled++) {
		const regions = [1, 2, 3, 4, 5, 6, 7].filter((r) => (filled & (1 << (r - 1))) !== 0);
		const SM = extensionIn(regions, BIT.S, BIT.M);
		const MP = extensionIn(regions, BIT.M, BIT.P);
		const SP = extensionIn(regions, BIT.S, BIT.P);
		if (SM !== null && MP !== null && SP !== null) found.add(`${SM} ${MP} ${SP}`);
	}
	return found;
})();

/**
 * Whether three terms can stand to one another as the extensions say: S
 * within M and M within P, for instance, leave S nothing but to be within P.
 */
export function consistent(extensions: TermTriple['extensions']): boolean {
	return POSSIBLE.has(`${extensions.SM} ${extensions.MP} ${extensions.SP}`);
}
