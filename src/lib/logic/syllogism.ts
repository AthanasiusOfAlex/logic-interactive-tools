/**
 * The categorical syllogism (course notes 4.1 and 4.3): three terms,
 * propositions over two of them, the four figures and the nineteen legitimate
 * moods.
 *
 * Identifiers are English. The names of the moods are the traditional Latin
 * words, the same in every language, and the reduction is read off their
 * letters (see reduction.ts), so they are data here and not UI text.
 */

import type { Species } from './proposition';
import { related } from './square';

/** S is the minor term, P the major term, M the middle. */
export type TermId = 'S' | 'M' | 'P';

export const TERMS: readonly TermId[] = ['S', 'M', 'P'];

/** A categorical proposition over two of the three terms. */
export interface Categorical {
	species: Species;
	subject: TermId;
	predicate: TermId;
}

export function categorical(species: Species, subject: TermId, predicate: TermId): Categorical {
	if (subject === predicate) {
		throw new Error(`A proposition needs two different terms, got ${subject} twice`);
	}
	return { species, subject, predicate };
}

export function sameProposition(a: Categorical, b: Categorical): boolean {
	return a.species === b.species && a.subject === b.subject && a.predicate === b.predicate;
}

/** The same terms in the same places, with quantity and quality both changed. */
export function contradictoryOf(p: Categorical): Categorical {
	const species = related(p.species, 'contradictory');
	if (species === null) throw new Error(`No contradictory for ${p.species}`);
	return { ...p, species };
}

export type Place = 'subject' | 'predicate';

/** Where a term stands in a proposition; null if the proposition does not have it. */
export function placeOf(p: Categorical, term: TermId): Place | null {
	if (p.subject === term) return 'subject';
	if (p.predicate === term) return 'predicate';
	return null;
}

/** The term of a proposition that is not the given one. */
export function otherTerm(p: Categorical, term: TermId): TermId {
	if (p.subject === term) return p.predicate;
	if (p.predicate === term) return p.subject;
	throw new Error(`The proposition does not have the term ${term}`);
}

/** The one of the three terms that a proposition lacks. */
export function missingTerm(p: Categorical): TermId {
	const missing = TERMS.find((term) => placeOf(p, term) === null);
	if (missing === undefined) throw new Error('A proposition has only two terms');
	return missing;
}

/**
 * The term two propositions have in common, when they have exactly one: the
 * middle, if they are the premises of a syllogism.
 */
export function sharedTerm(a: Categorical, b: Categorical): TermId | null {
	const common = TERMS.filter((term) => placeOf(a, term) !== null && placeOf(b, term) !== null);
	return common.length === 1 ? common[0] : null;
}

export interface Syllogism {
	major: Categorical;
	minor: Categorical;
	conclusion: Categorical;
}

export type Figure = 1 | 2 | 3 | 4;

export const FIGURES: readonly Figure[] = [1, 2, 3, 4];

/**
 * The place of the middle in the major and in the minor: sub-prae, prae-prae,
 * sub-sub and prae-sub.
 */
export const MIDDLE_PLACES: Readonly<Record<Figure, { major: Place; minor: Place }>> = {
	1: { major: 'subject', minor: 'predicate' },
	2: { major: 'predicate', minor: 'predicate' },
	3: { major: 'subject', minor: 'subject' },
	4: { major: 'predicate', minor: 'subject' }
};

/**
 * The figure two premises stand in, by the place of the term they share.
 * Null when they do not share exactly one term.
 */
export function figureOf(major: Categorical, minor: Categorical): Figure | null {
	const middle = sharedTerm(major, minor);
	if (middle === null) return null;
	const inMajor = placeOf(major, middle);
	const inMinor = placeOf(minor, middle);
	return (
		FIGURES.find(
			(figure) => MIDDLE_PLACES[figure].major === inMajor && MIDDLE_PLACES[figure].minor === inMinor
		) ?? null
	);
}

export type MoodId =
	| 'barbara'
	| 'celarent'
	| 'darii'
	| 'ferio'
	| 'cesare'
	| 'camestres'
	| 'festino'
	| 'baroco'
	| 'darapti'
	| 'felapton'
	| 'disamis'
	| 'datisi'
	| 'bocardo'
	| 'ferison'
	| 'bamalip'
	| 'camenes'
	| 'dimaris'
	| 'fesapo'
	| 'fresison';

export interface Mood {
	id: MoodId;
	/** The traditional name; its three vowels are the species below. */
	name: string;
	figure: Figure;
	/** Species of the major, the minor and the conclusion. */
	vowels: readonly [Species, Species, Species];
}

const mood = (
	name: string,
	figure: Figure,
	major: Species,
	minor: Species,
	conclusion: Species
): Mood => ({
	id: name.toLowerCase() as MoodId,
	name,
	figure,
	vowels: [major, minor, conclusion]
});

/**
 * The nineteen legitimate moods, in the order of the course's reference table
 * (referencia-19-modos.md), with the modern names of the fourth figure.
 */
export const MOODS: readonly Mood[] = [
	mood('Barbara', 1, 'A', 'A', 'A'),
	mood('Celarent', 1, 'E', 'A', 'E'),
	mood('Darii', 1, 'A', 'I', 'I'),
	mood('Ferio', 1, 'E', 'I', 'O'),

	mood('Cesare', 2, 'E', 'A', 'E'),
	mood('Camestres', 2, 'A', 'E', 'E'),
	mood('Festino', 2, 'E', 'I', 'O'),
	mood('Baroco', 2, 'A', 'O', 'O'),

	mood('Darapti', 3, 'A', 'A', 'I'),
	mood('Felapton', 3, 'E', 'A', 'O'),
	mood('Disamis', 3, 'I', 'A', 'I'),
	mood('Datisi', 3, 'A', 'I', 'I'),
	mood('Bocardo', 3, 'O', 'A', 'O'),
	mood('Ferison', 3, 'E', 'I', 'O'),

	mood('Bamalip', 4, 'A', 'A', 'I'),
	mood('Camenes', 4, 'A', 'E', 'E'),
	mood('Dimaris', 4, 'I', 'A', 'I'),
	mood('Fesapo', 4, 'E', 'A', 'O'),
	mood('Fresison', 4, 'E', 'I', 'O')
];

/** The four moods of the first figure. */
export const PERFECT_MOODS: readonly Mood[] = MOODS.filter((m) => m.figure === 1);

/** The fifteen moods of the other figures. */
export const IMPERFECT_MOODS: readonly Mood[] = MOODS.filter((m) => m.figure !== 1);

export function moodById(id: MoodId): Mood {
	const found = MOODS.find((m) => m.id === id);
	if (found === undefined) throw new Error(`Unknown mood ${id}`);
	return found;
}

export function moodsOfFigure(figure: Figure): Mood[] {
	return MOODS.filter((m) => m.figure === figure);
}

/** A mood written out with S, M and P, as in the course's reference table. */
export function syllogismOf(mood: Mood): Syllogism {
	const places = MIDDLE_PLACES[mood.figure];
	const premise = (species: Species, extreme: TermId, middleAt: Place): Categorical =>
		middleAt === 'subject'
			? categorical(species, 'M', extreme)
			: categorical(species, extreme, 'M');
	return {
		major: premise(mood.vowels[0], 'P', places.major),
		minor: premise(mood.vowels[1], 'S', places.minor),
		conclusion: categorical(mood.vowels[2], 'S', 'P')
	};
}

/**
 * The mood of a syllogism, whichever letters play the three roles: the
 * conclusion must have the extreme of the minor as subject and the extreme of
 * the major as predicate. Null when it is not one of the nineteen.
 */
export function moodOf(syllogism: Syllogism): Mood | null {
	const { major, minor, conclusion } = syllogism;
	const figure = figureOf(major, minor);
	const middle = sharedTerm(major, minor);
	if (figure === null || middle === null) return null;
	if (
		conclusion.subject !== otherTerm(minor, middle) ||
		conclusion.predicate !== otherTerm(major, middle)
	) {
		return null;
	}
	return (
		MOODS.find(
			(m) =>
				m.figure === figure &&
				m.vowels[0] === major.species &&
				m.vowels[1] === minor.species &&
				m.vowels[2] === conclusion.species
		) ?? null
	);
}

export interface Perfect {
	mood: Mood;
	/** Subject from the minor, predicate from the major. */
	conclusion: Categorical;
}

/**
 * The perfect mood two premises form, with the conclusion it yields, or null
 * when they are not a legitimate mood of the first figure.
 */
export function perfectOf(major: Categorical, minor: Categorical): Perfect | null {
	if (figureOf(major, minor) !== 1) return null;
	const found = PERFECT_MOODS.find(
		(m) => m.vowels[0] === major.species && m.vowels[1] === minor.species
	);
	if (found === undefined) return null;
	return {
		mood: found,
		conclusion: categorical(found.vowels[2], minor.subject, major.predicate)
	};
}
