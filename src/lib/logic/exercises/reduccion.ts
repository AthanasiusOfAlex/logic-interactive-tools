/**
 * Exercise generation for the reduction of the imperfect moods.
 *
 *  - directa: one of the thirteen moods that reduce directly, to be taken to
 *    the first figure on the board.
 *  - absurdum: Baroco or Bocardo, to be proved ad absurdum.
 *
 * An exercise is set with the abstract terms S, M and P, or with the concrete
 * terms of a triple that suits its mood. The case key of an exercise is the id
 * of its mood, with `:concrete` after it when the terms are concrete; the
 * stats stored before concrete terms existed are therefore the abstract ones.
 */

import type { ExerciseStats, ReductionTermsSetting, TermsSetting } from '../progress';
import { traditionalReduction } from '../reduction';
import { IMPERFECT_MOODS, syllogismOf, type Mood, type MoodId, type Syllogism } from '../syllogism';
import { suits, type TermTriple } from '../triples';
import { pick, pickWeighted, type Rng } from './random';

export type ReductionKind = 'directa' | 'absurdum';

/** The terms of an exercise: S, M and P, or those of a triple. */
export type TermsMode = TermsSetting;

/** The imperfect moods whose name prescribes a direct reduction. */
export const DIRECT_MOODS: readonly Mood[] = IMPERFECT_MOODS.filter(
	(mood) => traditionalReduction(mood).kind === 'direct'
);

/** The imperfect moods that reduce only ad absurdum. */
export const ABSURDUM_MOODS: readonly Mood[] = IMPERFECT_MOODS.filter(
	(mood) => traditionalReduction(mood).kind === 'absurdum'
);

export function moodsFor(kind: ReductionKind): readonly Mood[] {
	return kind === 'directa' ? DIRECT_MOODS : ABSURDUM_MOODS;
}

/** The key under which the stats of a mood are kept, for each kind of terms. */
export function caseKeyOf(mood: MoodId, mode: TermsMode): string {
	return mode === 'concrete' ? `${mood}:concrete` : mood;
}

/** The case keys of every mood of a kind, for one kind of terms. */
export function caseKeysFor(kind: ReductionKind, mode: TermsMode): string[] {
	return moodsFor(kind).map((mood) => caseKeyOf(mood.id, mode));
}

/** The moods of a kind not yet attempted with one kind of terms. */
export function pendingMoods(kind: ReductionKind, stats: ExerciseStats, mode: TermsMode): Mood[] {
	return moodsFor(kind).filter((mood) => (stats[caseKeyOf(mood.id, mode)]?.attempts ?? 0) === 0);
}

/**
 * The terms the next exercise is set with. Left to itself («auto»), an
 * exercise stays abstract until every one of its moods has been attempted
 * with S, M and P, and is concrete from then on; a choice of the student
 * overrides that.
 */
export function termsModeFor(
	setting: ReductionTermsSetting,
	kind: ReductionKind,
	stats: ExerciseStats
): TermsMode {
	if (setting !== 'auto') return setting;
	return pendingMoods(kind, stats, 'abstract').length === 0 ? 'concrete' : 'abstract';
}

/** The triples of a bank with which a mood can be proposed. */
export function triplesFor(mood: Mood, bank: readonly TermTriple[]): TermTriple[] {
	const syllogism = syllogismOf(mood);
	return bank.filter((triple) => suits(syllogism, triple));
}

export interface ReductionExercise {
	kind: ReductionKind;
	mood: Mood;
	/** The mood written out with S, M and P. */
	syllogism: Syllogism;
	/** The concrete terms that stand for S, M and P; null when they are abstract. */
	triple: TermTriple | null;
}

export function exerciseFor(
	kind: ReductionKind,
	mood: Mood,
	triple: TermTriple | null = null
): ReductionExercise {
	return { kind, mood, syllogism: syllogismOf(mood), triple };
}

/** A triple of the bank that suits the mood, other than the one just used when there is a choice. */
export function drawTriple(
	mood: Mood,
	bank: readonly TermTriple[],
	rng: Rng,
	previous?: string
): TermTriple {
	const suited = triplesFor(mood, bank);
	if (suited.length === 0) throw new Error(`No triple of the bank suits ${mood.name}`);
	const fresh = suited.filter((triple) => triple.id !== previous);
	return pick(fresh.length > 0 ? fresh : suited, rng);
}

export interface GenerateReductionOptions {
	rng: Rng;
	/** Relative weight of each case key; missing keys count as 1. */
	weights?: Readonly<Record<string, number>>;
	/** The previous exercise, so the next one differs from it in mood and in terms. */
	previous?: { mood?: MoodId; triple?: string };
	/** With a bank the terms are concrete, drawn from it; without one they are S, M and P. */
	bank?: readonly TermTriple[];
	/**
	 * Moods to go through first (those not yet attempted): while one of them
	 * can be drawn, the next mood is one of them, whatever the weights.
	 */
	pending?: readonly MoodId[];
}

export function generateReduction(
	kind: ReductionKind,
	options: GenerateReductionOptions
): ReductionExercise {
	const { rng, weights = {}, previous, bank, pending = [] } = options;
	const mode: TermsMode = bank ? 'concrete' : 'abstract';
	const moods = moodsFor(kind).filter((mood) => mood.id !== previous?.mood);
	const first = moods.filter((mood) => pending.includes(mood.id));
	const mood =
		first.length > 0
			? pick(first, rng)
			: pickWeighted(moods, (m) => weights[caseKeyOf(m.id, mode)] ?? 1, rng);
	const triple = bank ? drawTriple(mood, bank, rng, previous?.triple) : null;
	return exerciseFor(kind, mood, triple);
}
