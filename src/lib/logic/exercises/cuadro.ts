/**
 * Exercise generation and checking for the square of opposition.
 *
 *  - build: one proposition is given; the student assembles the other three.
 *  - infer: one proposition is given with its truth value; the student says
 *    whether each of the others is true, false or indeterminado.
 */

import { othersOf, SPECIES, type Species } from '../proposition';
import { classifyBuild, type Build, type TermPair, type Terms } from '../render';
import {
	infer,
	relationBetween,
	truthInMateria,
	type Inference,
	type Inferred,
	type Relation,
	type TruthValue
} from '../square';

/** Returns a number in [0, 1). */
export type Rng = () => number;

/** Small seedable generator, so exercises can be reproduced in tests. */
export function mulberry32(seed: number): Rng {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function pick<T>(items: readonly T[], rng: Rng): T {
	if (items.length === 0) throw new Error('Cannot pick from an empty list');
	return items[Math.floor(rng() * items.length)];
}

function pickWeighted<T>(items: readonly T[], weight: (item: T) => number, rng: Rng): T {
	const weights = items.map((item) => Math.max(0, weight(item)));
	const total = weights.reduce((sum, w) => sum + w, 0);
	if (total <= 0) return pick(items, rng);
	let roll = rng() * total;
	for (let i = 0; i < items.length; i++) {
		roll -= weights[i];
		if (roll < 0) return items[i];
	}
	return items[items.length - 1];
}

/** Prefer a term pair other than the last one used, when there is a choice. */
function pickTerms(candidates: readonly TermPair[], avoidId: string | undefined, rng: Rng) {
	const fresh = candidates.filter((pair) => pair.id !== avoidId);
	return pick(fresh.length > 0 ? fresh : candidates, rng);
}

// ----- build -----------------------------------------------------------------

export interface BuildExercise {
	kind: 'build';
	given: Species;
	terms: Terms;
}

export interface GenerateOptions {
	rng: Rng;
	/** Empty or omitted means abstract S and P. */
	bank?: readonly TermPair[];
	/** Relative weight of each case; missing keys count as 1. */
	weights?: Readonly<Record<string, number>>;
	/** The previous exercise, so the next one differs from it. */
	previous?: { caseKey?: string; termsId?: string };
}

export function generateBuild(options: GenerateOptions): BuildExercise {
	const { rng, bank = [], weights = {}, previous } = options;
	const cases = SPECIES.filter((s) => s !== previous?.caseKey);
	const given = pickWeighted(cases, (s) => weights[s] ?? 1, rng);
	const terms = bank.length > 0 ? pickTerms(bank, previous?.termsId, rng) : null;
	return { kind: 'build', given, terms };
}

export type BuildVerdict =
	| { status: 'correct'; relation: Relation }
	| { status: 'missing'; relation: Relation }
	| { status: 'non-canonical'; relation: Relation }
	/** A well-formed proposition, but of another species. */
	| { status: 'wrong'; relation: Relation; built: Species };

export function checkBuild(
	exercise: BuildExercise,
	answers: Partial<Record<Species, Build>>
): Partial<Record<Species, BuildVerdict>> {
	const result: Partial<Record<Species, BuildVerdict>> = {};
	for (const target of othersOf(exercise.given)) {
		const relation = relationBetween(exercise.given, target);
		const answer = answers[target];
		const built = answer ? classifyBuild(answer) : 'incomplete';
		if (built === 'incomplete') result[target] = { status: 'missing', relation };
		else if (built === 'non-canonical') result[target] = { status: 'non-canonical', relation };
		else if (built === target) result[target] = { status: 'correct', relation };
		else result[target] = { status: 'wrong', relation, built };
	}
	return result;
}

// ----- infer -----------------------------------------------------------------

export interface InferCase {
	given: Species;
	value: TruthValue;
}

export const INFER_CASES: readonly InferCase[] = SPECIES.flatMap((given) => [
	{ given, value: 'V' as const },
	{ given, value: 'F' as const }
]);

export function caseKey(c: InferCase): string {
	return `${c.given}${c.value}`;
}

export interface InferExercise extends InferCase {
	kind: 'infer';
	terms: Terms;
}

/**
 * With concrete terms, the pair is chosen so that its materia really gives the
 * stated value: the student is never told that an evidently true sentence is
 * false. Every case has at least one materia that fits; if the bank has no pair
 * of a fitting materia, the exercise falls back to abstract terms.
 */
export function generateInfer(options: GenerateOptions): InferExercise {
	const { rng, bank = [], weights = {}, previous } = options;
	const cases = INFER_CASES.filter((c) => caseKey(c) !== previous?.caseKey);
	const chosen = pickWeighted(cases, (c) => weights[caseKey(c)] ?? 1, rng);
	const fitting = bank.filter(
		(pair) => truthInMateria(pair.materia, chosen.given) === chosen.value
	);
	const terms = fitting.length > 0 ? pickTerms(fitting, previous?.termsId, rng) : null;
	return { kind: 'infer', ...chosen, terms };
}

export interface InferVerdict {
	status: 'correct' | 'wrong' | 'missing';
	expected: Inference;
	answered: Inferred | null;
}

export function checkInfer(
	exercise: InferCase,
	answers: Partial<Record<Species, Inferred>>
): Partial<Record<Species, InferVerdict>> {
	const result: Partial<Record<Species, InferVerdict>> = {};
	for (const target of othersOf(exercise.given)) {
		const expected = infer(exercise.given, exercise.value, target);
		const answered = answers[target] ?? null;
		const status =
			answered === null ? 'missing' : answered === expected.value ? 'correct' : 'wrong';
		result[target] = { status, expected, answered };
	}
	return result;
}

/** True when every one of the three corners is correct. */
export function allCorrect(verdicts: Partial<Record<Species, { status: string }>>): boolean {
	const values = Object.values(verdicts);
	return values.length === 3 && values.every((v) => v.status === 'correct');
}
