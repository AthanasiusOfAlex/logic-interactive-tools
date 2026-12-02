/**
 * Exercise generation for the reduction of the imperfect moods.
 *
 *  - directa: one of the thirteen moods that reduce directly, to be taken to
 *    the first figure on the board.
 *  - absurdum: Baroco or Bocardo, to be proved ad absurdum.
 *
 * The case key of an exercise is the id of its mood.
 */

import { traditionalReduction } from '../reduction';
import { IMPERFECT_MOODS, syllogismOf, type Mood, type Syllogism } from '../syllogism';
import { pickWeighted, type Rng } from './random';

export type ReductionKind = 'directa' | 'absurdum';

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

export interface ReductionExercise {
	kind: ReductionKind;
	mood: Mood;
	/** The mood written out with S, M and P. */
	syllogism: Syllogism;
}

export function exerciseFor(kind: ReductionKind, mood: Mood): ReductionExercise {
	return { kind, mood, syllogism: syllogismOf(mood) };
}

export interface GenerateReductionOptions {
	rng: Rng;
	/** Relative weight of each mood id; missing keys count as 1. */
	weights?: Readonly<Record<string, number>>;
	/** The previous exercise, so the next one differs from it. */
	previous?: { caseKey?: string };
}

export function generateReduction(
	kind: ReductionKind,
	options: GenerateReductionOptions
): ReductionExercise {
	const { rng, weights = {}, previous } = options;
	const moods = moodsFor(kind).filter((mood) => mood.id !== previous?.caseKey);
	const mood = pickWeighted(moods, (m) => weights[m.id] ?? 1, rng);
	return exerciseFor(kind, mood);
}
