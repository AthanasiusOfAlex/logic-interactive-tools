/**
 * The resolution of a syllogism (course notes 4.4, with the laws of 4.2):
 * from two premises to the conclusion that follows from them, or to the
 * finding that none does.
 *
 * By convention the first premise is the major: its extreme is the major
 * term, the predicate of the conclusion. The second is the minor: its extreme
 * is the minor term, the subject of the conclusion.
 *
 * The algorithm has four steps: the three terms; the four conditions under
 * which the premises conclude; the quality of the conclusion; its quantity.
 * `resolve` runs it and keeps what each step found, so that the app can ask
 * for each step and say where an answer went wrong (`diagnose`).
 */

import {
	SPECIES,
	qualityOf,
	quantityOf,
	speciesOf,
	type Quality,
	type Quantity,
	type Species
} from './proposition';
import {
	FIGURES,
	MIDDLE_PLACES,
	TERMS,
	categorical,
	figureOf,
	moodOf,
	otherTerm,
	placeOf,
	sharedTerm,
	type Categorical,
	type Figure,
	type Mood,
	type Place,
	type TermId
} from './syllogism';

// ----- how a term is taken ------------------------------------------------------------

/** A term is taken universally or particularly: the two quantities. */
export type Taken = Quantity;

/**
 * How a term is taken in a proposition (notes 4.2 §3): the subject by the
 * quantity of the proposition; the predicate by its quality, universally in
 * the negatives and particularly in the affirmatives.
 */
export function takenAs(p: Categorical, term: TermId): Taken {
	const place = placeOf(p, term);
	if (place === null) throw new Error(`The proposition does not have the term ${term}`);
	if (place === 'subject') return quantityOf(p.species);
	return qualityOf(p.species) === 'negative' ? 'universal' : 'particular';
}

// ----- the sixty-four pairs of premises ------------------------------------------------

/** Two premises by their species and the figure they stand in. */
export interface PremisePair {
	/** For instance `AE-1`: the major, the minor, the figure. */
	id: string;
	major: Species;
	minor: Species;
	figure: Figure;
}

export function pairId(major: Species, minor: Species, figure: Figure): string {
	return `${major}${minor}-${figure}`;
}

/** The sixty-four pairs: by figure, then by the major, then by the minor. */
export const PAIRS: readonly PremisePair[] = FIGURES.flatMap((figure) =>
	SPECIES.flatMap((major) =>
		SPECIES.map((minor) => ({ id: pairId(major, minor, figure), major, minor, figure }))
	)
);

export function pairById(id: string): PremisePair {
	const found = PAIRS.find((pair) => pair.id === id);
	if (found === undefined) throw new Error(`Unknown pair of premises ${id}`);
	return found;
}

export interface Premises {
	major: Categorical;
	minor: Categorical;
}

/** A pair written out with S, M and P. */
export function premisesOf(pair: PremisePair): Premises {
	const places = MIDDLE_PLACES[pair.figure];
	const premise = (species: Species, extreme: TermId, middleAt: Place): Categorical =>
		middleAt === 'subject'
			? categorical(species, 'M', extreme)
			: categorical(species, extreme, 'M');
	return {
		major: premise(pair.major, 'P', places.major),
		minor: premise(pair.minor, 'S', places.minor)
	};
}

/** The pair two premises make; null when they do not share exactly one term. */
export function pairOf(major: Categorical, minor: Categorical): PremisePair | null {
	const figure = figureOf(major, minor);
	return figure === null ? null : pairById(pairId(major.species, minor.species, figure));
}

// ----- the four conditions ---------------------------------------------------------------

/**
 * The conditions under which two premises conclude, in the order of the
 * notes: at most one negative (law 5), at most one particular (law 8), the
 * middle taken universally at least once (law 4), no extreme amplified in
 * the conclusion (law 2).
 */
export type ConditionId = 'negatives' | 'particulars' | 'middle' | 'extremes';

export const CONDITIONS: readonly ConditionId[] = [
	'negatives',
	'particulars',
	'middle',
	'extremes'
];

export interface CountCondition {
	/** How many of the two premises are negative, or particular. */
	count: 0 | 1 | 2;
	met: boolean;
}

export interface MiddleCondition {
	inMajor: Taken;
	inMinor: Taken;
	met: boolean;
}

/**
 * How the major term comes to be amplified. The conclusion is then negative
 * and takes it universally, while the major takes it particularly:
 *
 *  - as the subject of a particular («Algún P…»): the quantifier says it;
 *  - as the predicate of a particular affirmative («Algún M es P»);
 *  - as the predicate of a universal affirmative («Todo M es P»): the best
 *    disguised, since the major says «Todo».
 */
export type MajorTrap = 'particular-subject' | 'predicate-of-particular' | 'predicate-of-universal';

/**
 * The condition on the extremes. The minor term cannot be amplified, because
 * the conclusion takes its quantity from the way the minor term is taken in
 * its premise (step 4). So the condition bears on the major term alone, and
 * only when a premise is negative: an affirmative conclusion takes its
 * predicate particularly, and nothing can then be amplified.
 */
export interface ExtremesCondition {
	/** False when both premises are affirmative: there is nothing to check. */
	needed: boolean;
	/** Where the major term stands in the major. */
	place: Place;
	inPremise: Taken;
	/** How the conclusion would take it: universally, if it is negative. */
	inConclusion: Taken;
	met: boolean;
	/** The kind of fault; null when the condition is met. */
	trap: MajorTrap | null;
}

export interface Conditions {
	negatives: CountCondition;
	particulars: CountCondition;
	middle: MiddleCondition;
	extremes: ExtremesCondition;
}

// ----- the resolution ---------------------------------------------------------------------

/** What the premises give when they are read in the other order. */
export interface Reversed {
	/** Its subject is the major term of the premises as given. */
	conclusion: Categorical;
	mood: Mood;
}

export interface Resolution {
	major: Categorical;
	minor: Categorical;

	// Step 1.
	/** The term of both premises. */
	middle: TermId;
	/** The extreme of the major: the predicate of the conclusion. */
	majorTerm: TermId;
	/** The extreme of the minor: the subject of the conclusion. */
	minorTerm: TermId;
	figure: Figure;

	// Step 2.
	conditions: Conditions;
	/** The conditions the premises break, in the order of the notes. */
	failed: readonly ConditionId[];

	// Step 3.
	/** Negative if a premise is negative. */
	quality: Quality;

	// Step 4.
	quantity: {
		/** Where the minor term stands in the minor. */
		place: Place;
		/** How it is taken there: the quantity of the conclusion. */
		taken: Taken;
		/**
		 * The minor term is the predicate of a universal affirmative: taken
		 * particularly, though the premise says «Todo». Seven moods have such a
		 * minor; in four of them (Darapti, Felapton, Bamalip, Fesapo) the major
		 * is universal too, and the conclusion is particular all the same.
		 */
		disguised: boolean;
	};

	/**
	 * What steps 3 and 4 give, whether or not the premises conclude: the
	 * conclusion, or the proposition that tempts where there is none.
	 */
	tempting: Categorical;
	/** The conclusion; null when the premises break a condition. */
	conclusion: Categorical | null;
	/** The mood of the syllogism; null when there is no conclusion. */
	mood: Mood | null;
	/**
	 * Where the premises do not conclude as given but do when they are
	 * transposed: that conclusion, whose subject is the major term.
	 */
	reversed: Reversed | null;
}

function count(premises: readonly Categorical[], test: (p: Categorical) => boolean): 0 | 1 | 2 {
	const n = premises.filter(test).length;
	return n === 0 ? 0 : n === 1 ? 1 : 2;
}

function majorTrapOf(major: Categorical, place: Place): MajorTrap {
	if (place === 'subject') return 'particular-subject';
	return quantityOf(major.species) === 'universal'
		? 'predicate-of-universal'
		: 'predicate-of-particular';
}

function run(major: Categorical, minor: Categorical): Omit<Resolution, 'reversed'> {
	const middle = sharedTerm(major, minor);
	const figure = figureOf(major, minor);
	if (middle === null || figure === null) {
		throw new Error('Two premises must share exactly one term');
	}
	const majorTerm = otherTerm(major, middle);
	const minorTerm = otherTerm(minor, middle);
	const premises = [major, minor];

	const negatives = count(premises, (p) => qualityOf(p.species) === 'negative');
	const particulars = count(premises, (p) => quantityOf(p.species) === 'particular');
	const quality: Quality = negatives > 0 ? 'negative' : 'affirmative';

	const middleInMajor = takenAs(major, middle);
	const middleInMinor = takenAs(minor, middle);

	const place = placeOf(major, majorTerm) ?? 'subject';
	const inPremise = takenAs(major, majorTerm);
	const inConclusion: Taken = quality === 'negative' ? 'universal' : 'particular';
	const amplified = inConclusion === 'universal' && inPremise === 'particular';

	const conditions: Conditions = {
		negatives: { count: negatives, met: negatives < 2 },
		particulars: { count: particulars, met: particulars < 2 },
		middle: {
			inMajor: middleInMajor,
			inMinor: middleInMinor,
			met: middleInMajor === 'universal' || middleInMinor === 'universal'
		},
		extremes: {
			needed: quality === 'negative',
			place,
			inPremise,
			inConclusion,
			met: !amplified,
			trap: amplified ? majorTrapOf(major, place) : null
		}
	};
	const failed = CONDITIONS.filter((id) => !conditions[id].met);

	const minorPlace = placeOf(minor, minorTerm) ?? 'subject';
	const taken = takenAs(minor, minorTerm);
	const tempting = categorical(speciesOf(taken, quality), minorTerm, majorTerm);
	const conclusion = failed.length === 0 ? tempting : null;

	return {
		major,
		minor,
		middle,
		majorTerm,
		minorTerm,
		figure,
		conditions,
		failed,
		quality,
		quantity: {
			place: minorPlace,
			taken,
			disguised: minorPlace === 'predicate' && minor.species === 'A'
		},
		tempting,
		conclusion,
		mood: conclusion === null ? null : moodOf({ major, minor, conclusion })
	};
}

/**
 * Resolves two premises, the first as the major and the second as the minor.
 * They may be written with any of the three letters, as long as they share
 * exactly one.
 */
export function resolve(major: Categorical, minor: Categorical): Resolution {
	const direct = run(major, minor);
	if (direct.conclusion !== null) return { ...direct, reversed: null };
	const other = run(minor, major);
	const reversed =
		other.conclusion !== null && other.mood !== null
			? { conclusion: other.conclusion, mood: other.mood }
			: null;
	return { ...direct, reversed };
}

export function resolvePair(pair: PremisePair): Resolution {
	const { major, minor } = premisesOf(pair);
	return resolve(major, minor);
}

// ----- what follows, whatever the method ---------------------------------------------------

/** A thing falls under some of the three terms: one of the seven regions of three circles. */
const BIT = { S: 1, M: 2, P: 4 } as const satisfies Record<TermId, number>;

/**
 * Every way the things that exist can fall under three terms, none of them
 * empty: the regions that have something in them.
 */
const WORLDS: readonly (readonly number[])[] = (() => {
	const worlds: number[][] = [];
	for (let filled = 1; filled < 1 << 7; filled++) {
		const regions = [1, 2, 3, 4, 5, 6, 7].filter((r) => (filled & (1 << (r - 1))) !== 0);
		if (TERMS.every((term) => regions.some((r) => (r & BIT[term]) !== 0))) worlds.push(regions);
	}
	return worlds;
})();

function trueIn(p: Categorical, regions: readonly number[]): boolean {
	const s = BIT[p.subject];
	const q = BIT[p.predicate];
	const both = regions.some((r) => (r & s) !== 0 && (r & q) !== 0);
	const subjectAlone = regions.some((r) => (r & s) !== 0 && (r & q) === 0);
	switch (p.species) {
		case 'A':
			return !subjectAlone;
		case 'E':
			return !both;
		case 'I':
			return both;
		case 'O':
			return subjectAlone;
	}
}

/**
 * Whether a proposition is true whenever the premises are, the terms being
 * such that each has something under it (so that the subalterns and the
 * conversion por accidente hold, as in the course). It is independent of the
 * algorithm: the tests hold the one against the other, and `diagnose` uses it
 * to tell an answer that is wrong from one that follows but is not the
 * conclusion.
 */
export function follows(premises: readonly Categorical[], conclusion: Categorical): boolean {
	return WORLDS.every(
		(world) => !premises.every((p) => trueIn(p, world)) || trueIn(conclusion, world)
	);
}

// ----- the student's answer ------------------------------------------------------------------

/** A conclusion over two of the three terms, or none, with the condition that fails. */
export type Answer =
	{ kind: 'conclusion'; proposition: Categorical } | { kind: 'none'; reason: ConditionId };

export type Verdict =
	/** The conclusion; or none, for a condition the premises do break. */
	| { kind: 'correct' }
	/** The middle term is in the answer (step 1). */
	| { kind: 'middle-in-conclusion' }
	/**
	 * The premises conclude, and the answer has the major term as its subject
	 * (step 1). It may still follow: as the converse of the conclusion,
	 * equivalent to it (E, I) or weaker (por accidente); or, in Bamalip alone,
	 * as a universal that says more than the conclusion does («Todo P es S»:
	 * the premises are those of Barbara in the other order).
	 */
	| { kind: 'extremes-reversed'; follows: 'no' | 'equivalent' | 'weaker' | 'stronger' }
	/** Affirmative for negative, or the reverse (step 3). */
	| { kind: 'wrong-quality' }
	/** A particular where the premises give the universal (step 4): true, but not all. */
	| { kind: 'weakened' }
	/** A universal where the minor term is taken particularly (step 4). */
	| { kind: 'minor-amplified' }
	/** «None», where the premises conclude; the condition named is in fact met (step 2). */
	| { kind: 'missed-conclusion'; reason: ConditionId }
	/** A conclusion drawn from premises that give none (step 2). */
	| { kind: 'sterile'; failed: readonly ConditionId[] }
	/**
	 * The premises give no conclusion as they stand, and the answer is what
	 * they give when transposed: it follows, with the major term as subject.
	 */
	| { kind: 'reversed-follows' }
	/** «None» is right, but the condition named is one the premises meet (step 2). */
	| { kind: 'wrong-reason'; reason: ConditionId };

export type VerdictKind = Verdict['kind'];

/** Judges an answer against the resolution of the premises: the first step that went wrong. */
export function diagnose(answer: Answer, resolution: Resolution): Verdict {
	const { conclusion, failed } = resolution;
	if (answer.kind === 'none') {
		if (conclusion !== null) return { kind: 'missed-conclusion', reason: answer.reason };
		return failed.includes(answer.reason)
			? { kind: 'correct' }
			: { kind: 'wrong-reason', reason: answer.reason };
	}

	const given = answer.proposition;
	if (placeOf(given, resolution.middle) !== null) return { kind: 'middle-in-conclusion' };
	const premises = [resolution.major, resolution.minor];
	const direct = given.subject === resolution.minorTerm;

	if (conclusion === null) {
		return !direct && follows(premises, given)
			? { kind: 'reversed-follows' }
			: { kind: 'sterile', failed };
	}
	if (!direct) {
		if (!follows(premises, given)) return { kind: 'extremes-reversed', follows: 'no' };
		const givesConclusion = follows([given], conclusion);
		const givenByConclusion = follows([conclusion], given);
		return {
			kind: 'extremes-reversed',
			follows: !givesConclusion ? 'weaker' : givenByConclusion ? 'equivalent' : 'stronger'
		};
	}
	if (given.species === conclusion.species) return { kind: 'correct' };
	if (qualityOf(given.species) !== qualityOf(conclusion.species)) return { kind: 'wrong-quality' };
	return quantityOf(conclusion.species) === 'universal'
		? { kind: 'weakened' }
		: { kind: 'minor-amplified' };
}

/** The step of the algorithm a verdict sends the student back to; null when the answer is right. */
export function stepOf(verdict: Verdict): 1 | 2 | 3 | 4 | null {
	switch (verdict.kind) {
		case 'correct':
			return null;
		case 'middle-in-conclusion':
		case 'extremes-reversed':
		case 'reversed-follows':
			return 1;
		case 'missed-conclusion':
		case 'sterile':
		case 'wrong-reason':
			return 2;
		case 'wrong-quality':
			return 3;
		case 'weakened':
		case 'minor-amplified':
			return 4;
	}
}
